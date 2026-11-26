// Service worker: LRCLIB lyrics (cached + smart matching), iTunes genre lookup, and artwork fetching.
const MAX_CACHE = 300;
const sig = () => ({ signal: AbortSignal.timeout(7000) });
chrome.storage.local.remove('lyricsCache'); // old single-blob cache

const b64 = (buf) => {
  const a = new Uint8Array(buf);
  let s = '';
  for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode.apply(null, a.subarray(i, i + 0x8000));
  return btoa(s);
};

async function fetchArt(urls) {
  for (const u of urls) {
    if (!u || !/^https?:\/\//i.test(u)) continue;
    try {
      const r = await fetch(u, sig());
      const type = (r.headers.get('content-type') || '').split(';')[0].trim();
      if (!r.ok || !type.startsWith('image/')) continue;
      const buf = await r.arrayBuffer();
      // YouTube returns a ~1KB 120x90 grey placeholder with 200 OK when maxresdefault does not exist
      if (/maxresdefault\./i.test(u) && buf.byteLength < 3000) continue;
      if (!buf.byteLength) continue;
      return `data:${type};base64,` + b64(buf);
    } catch (_) { /* try next candidate */ }
  }
  return null;
}

// ---------- text cleanup & similarity scoring ----------
const cleanArtist = (s) => (s || '').replace(/\s*-\s*Topic$/i, '').replace(/\s+VEVO$/i, '').trim();
const primaryArtist = (s) => cleanArtist(s).split(/\s*(?:,|•|&|\bfeat\.?|\bft\.?|\bfeaturing\b|\bwith\b|\bx\b|×)\s*/i)[0].trim();
function cleanTitle(s) {
  let out = (s || '').trim();
  const noise = '(?:official\\s*(?:music\\s*)?(?:video|audio|lyric\\s*video|lyrics|visualizer|hd|4k)|music\\s*video|lyric\\s*video|lyrics|audio\\s*only|audio|visualizer|explicit|clean|hq|hd|4k|live(?:\\s+at\\s+[^)\\]]+)?|\\d{4}\\s*remaster(?:ed)?|remaster(?:ed)?(?:\\s*\\d{4})?|single\\s*version|radio\\s*edit|(?:feat\\.?|ft\\.?|featuring|with)\\s+[^)\\]]+)';
  const re = new RegExp(`\\s*(?:\\(${noise}\\)|\\[${noise}\\])\\s*`, 'ig');
  for (let i = 0; i < 4; i++) {
    const next = out.replace(re, ' ').trim();
    if (next === out) break;
    out = next;
  }
  out = out.replace(/\s*-\s*(?:official\s*(?:music\s*)?(?:video|audio)|topic|remaster(?:ed)?(?:\s*\d{4})?)\s*$/i, '').trim();
  return out || (s || '').trim();
}
const norm = (s) => (s || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim();
function tokenSim(a, b) {
  const ta = new Set(norm(a).split(' ').filter(Boolean));
  const tb = new Set(norm(b).split(' ').filter(Boolean));
  if (!ta.size || !tb.size) return 0;
  let hit = 0;
  for (const t of ta) if (tb.has(t)) hit++;
  return hit / Math.max(ta.size, tb.size);
}

const hasUsableLyrics = (d) => !!(
  d && (
    (d.syncedLyrics && /\[\d{1,3}:\d{2}/.test(d.syncedLyrics)) ||
    (d.plainLyrics && d.plainLyrics.trim()) ||
    d.instrumental
  )
);

const pick = (d) => ({
  found: true,
  synced: d.syncedLyrics || '',
  plain: d.plainLyrics || '',
  instrumental: !!d.instrumental
});

function scoreCandidate(x, title, artist, dur) {
  if (!hasUsableLyrics(x)) return Infinity;
  const xDur = Number(x.duration) || 0;
  if (dur && xDur && Math.abs(xDur - dur) > 25) return Infinity;
  const ts = tokenSim(title, x.trackName || '');
  const as = tokenSim(artist, x.artistName || '');
  let sc = dur && xDur ? Math.abs(xDur - dur) * 0.5 : 4;
  if (title && ts === 0) sc += 40;
  else sc += (1 - ts) * 14;
  if (artist && as === 0) sc += 25;
  else sc += (1 - as) * 10;
  if (x.syncedLyrics && /\[\d{1,3}:\d{2}/.test(x.syncedLyrics)) sc -= 6;
  return sc;
}

async function queryLrclib(title, artist, album, dur) {
  if (!title) return { res: null, offline: false };
  const q = new URLSearchParams({ track_name: title, artist_name: artist || '' });
  if (album) q.set('album_name', album);
  if (dur) q.set('duration', String(dur));

  const sq = new URLSearchParams({ track_name: title });
  if (artist) sq.set('artist_name', artist);

  const exactP = fetch('https://lrclib.net/api/get?' + q, sig())
    .then(async (r) => {
      if (!r.ok) return null;
      const d = await r.json();
      return hasUsableLyrics(d) ? pick(d) : null;
    }).catch(() => 'err');

  const fuzzyP = fetch('https://lrclib.net/api/search?' + sq, sig())
    .then(async (r) => {
      if (!r.ok) return null;
      const raw = await r.json();
      if (!Array.isArray(raw)) return null;
      let best = null, bs = Infinity;
      for (const x of raw) {
        const sc = scoreCandidate(x, title, artist, dur);
        if (sc < bs) { bs = sc; best = x; }
      }
      return best && bs < 35 ? pick(best) : null;
    }).catch(() => 'err');

  const [e, f] = await Promise.all([exactP, fuzzyP]);
  if (e && e !== 'err' && e.synced) return { res: e, offline: false };
  if (f && f !== 'err' && f.synced) return { res: f, offline: false };
  if (e && e !== 'err') return { res: e, offline: false };
  if (f && f !== 'err') return { res: f, offline: false };
  return { res: null, offline: e === 'err' && f === 'err' };
}

async function lookup({ title, artist, album, duration }) {
  const dur = Math.round(duration || 0);
  const rawArtist = cleanArtist(artist);
  const p1 = await queryLrclib(title, rawArtist, album || '', dur);
  if (p1.res && p1.res.synced) return p1.res;

  const ct = cleanTitle(title);
  const ca = primaryArtist(artist);
  if (ct !== title || ca !== rawArtist) {
    const p2 = await queryLrclib(ct, ca, '', dur);
    if (p2.res && (p2.res.synced || !p1.res)) return p2.res;
    if (!p1.res && p1.offline && p2.offline) throw new Error('offline');
  } else if (p1.offline) {
    throw new Error('offline');
  }

  return p1.res || { found: false };
}

async function searchLyricsList({ q, title, artist, duration }) {
  const dur = Math.round(duration || 0);
  const params = new URLSearchParams();
  if (q && q.trim()) params.set('q', q.trim());
  else {
    if (title) params.set('track_name', title);
    if (artist) params.set('artist_name', artist);
  }
  if (![...params.keys()].length) return { items: [] };
  try {
    const r = await fetch('https://lrclib.net/api/search?' + params, sig());
    if (!r.ok) return { items: [] };
    const list = (await r.json()).filter(hasUsableLyrics);
    list.sort((a, b) => {
      const sa = (a.syncedLyrics ? 0 : 100) + (dur && a.duration ? Math.abs(a.duration - dur) : 0);
      const sb = (b.syncedLyrics ? 0 : 100) + (dur && b.duration ? Math.abs(b.duration - dur) : 0);
      return sa - sb;
    });
    return {
      items: list.slice(0, 20).map((x) => ({
        id: x.id,
        title: x.trackName || '',
        artist: x.artistName || '',
        album: x.albumName || '',
        duration: Math.round(x.duration || 0),
        synced: x.syncedLyrics || '',
        plain: x.plainLyrics || '',
        instrumental: !!x.instrumental
      }))
    };
  } catch (_) {
    return { items: [], offline: true };
  }
}

// ---------- bounded per-key LRU cache in chrome.storage.local ----------
let persistChain = Promise.resolve();
function persist(idxKey, key, v) {
  persistChain = persistChain.then(async () => {
    const idx = (await chrome.storage.local.get(idxKey))[idxKey] || {};
    idx[key] = Date.now();
    const keys = Object.keys(idx);
    const drop = keys.length > MAX_CACHE ? keys.sort((a, c) => idx[a] - idx[c]).slice(0, 40) : [];
    drop.forEach((k) => delete idx[k]);
    await chrome.storage.local.set({ [key]: { t: Date.now(), v }, [idxKey]: idx });
    if (drop.length) await chrome.storage.local.remove(drop);
  }).catch(() => {});
  return persistChain;
}

async function lyrics(req) {
  const key = 'ly:' + (req.key || [req.title, req.artist].join('|').toLowerCase());
  if (!req.force) {
    const hit = (await chrome.storage.local.get(key))[key];
    if (hit && (hit.v.found || Date.now() - hit.t < 36e5)) return hit.v;
  }
  let v;
  try { v = await lookup(req); } catch (_) { return { found: false, offline: true }; }
  persist('lyIdx', key, v);
  return v;
}

async function lookupGenre({ key: rawKey, title, artist }) {
  const ct = cleanTitle(title);
  const ca = primaryArtist(artist);
  if (!ct) return { genre: '' };
  const key = 'gn:' + (rawKey || `${ct}|${ca}`.toLowerCase());
  const hit = (await chrome.storage.local.get(key))[key];
  if (hit && Date.now() - hit.t < 30 * 864e5) return hit.v;

  try {
    const term = [ct, ca].filter(Boolean).join(' ');
    const r = await fetch('https://itunes.apple.com/search?' + new URLSearchParams({ term, media: 'music', entity: 'song', limit: '5' }), sig());
    if (!r.ok) return { genre: '' };
    const data = await r.json();
    const results = Array.isArray(data.results) ? data.results : [];
    let best = null, bs = -1;
    for (const item of results) {
      const sc = tokenSim(ct, item.trackName || '') * 2 + tokenSim(ca, item.artistName || '');
      if (sc > bs) { bs = sc; best = item; }
    }
    const genre = best && bs > 0.4 ? (best.primaryGenreName || '') : (results[0]?.primaryGenreName || '');
    const v = { genre };
    if (genre) persist('gnIdx', key, v);
    return v;
  } catch (_) {
    return { genre: '' };
  }
}

const trInflight = new Map(), trMem = new Map();

function hashLines(lines) {
  let h = lines.length;
  for (let i = 0; i < lines.length; i++) {
    const s = lines[i] || '';
    for (let j = 0; j < s.length; j++) h = (Math.imul(h, 31) + s.charCodeAt(j)) | 0;
  }
  return (h >>> 0).toString(36);
}

async function translateBatch(batch, target) {
  const joined = batch.map((b) => b.norm).join('\n');
  const u = 'https://translate.googleapis.com/translate_a/single?' + new URLSearchParams({
    client: 'gtx', sl: 'auto', tl: target, dt: 't', q: joined
  });
  const r = await fetch(u, sig());
  if (!r.ok) return null;
  const data = await r.json();
  const translated = Array.isArray(data && data[0]) ? data[0].map((seg) => seg[0] || '').join('') : '';
  return { batch, parts: translated.split(/\r?\n/) };
}

async function translateLines({ key: rawKey, lines, target }) {
  if (!Array.isArray(lines) || !lines.length || !target) return { ok: false, lines: [] };
  const key = `tr:${rawKey || ''}:${target}:${hashLines(lines)}`;
  if (trMem.has(key)) return trMem.get(key);
  const hit = (await chrome.storage.local.get(key))[key];
  if (hit && hit.v && Array.isArray(hit.v.lines) && hit.v.lines.length === lines.length) {
    trMem.set(key, hit.v);
    return hit.v;
  }
  if (trInflight.has(key)) return trInflight.get(key);

  const p = (async () => {
    // Deduplicate identical non-empty lines and collect original indices
    const out = new Array(lines.length).fill('');
    const uniqueLines = [];
    const seen = new Map();
    for (let i = 0; i < lines.length; i++) {
      const norm = typeof lines[i] === 'string' ? lines[i].replace(/\r?\n/g, ' ').trim() : '';
      if (!norm) continue;
      let bucket = seen.get(norm);
      if (!bucket) {
        bucket = { norm, indices: [] };
        seen.set(norm, bucket);
        uniqueLines.push(bucket);
      }
      bucket.indices.push(i);
    }
    if (!uniqueLines.length) return { ok: true, lines: out };

    // Batch unique lines by encoded URL budget and line cap, then translate chunks concurrently
    const batches = [];
    let cur = [], encLen = 0;
    for (const item of uniqueLines) {
      const itemLen = encodeURIComponent(item.norm).length + 3;
      if (cur.length && (cur.length >= 35 || encLen + itemLen > 1750)) {
        batches.push(cur);
        cur = [];
        encLen = 0;
      }
      cur.push(item);
      encLen += itemLen;
    }
    if (cur.length) batches.push(cur);

    try {
      const CONC = 4;
      for (let i = 0; i < batches.length; i += CONC) {
        const results = await Promise.all(batches.slice(i, i + CONC).map((b) => translateBatch(b, target)));
        for (const res of results) {
          if (!res) return { ok: false, lines: [] };
          res.batch.forEach((bucket, j) => {
            const tr = (res.parts[j] || '').trim();
            const val = tr && tr.toLowerCase() !== bucket.norm.toLowerCase() ? tr : '';
            for (const origIdx of bucket.indices) out[origIdx] = val;
          });
        }
      }
      const v = { ok: true, lines: out };
      trMem.set(key, v);
      if (trMem.size > 40) trMem.delete(trMem.keys().next().value);
      persist('trIdx', key, v);
      return v;
    } catch (_) {
      return { ok: false, lines: [] };
    }
  })();

  trInflight.set(key, p);
  p.finally(() => trInflight.delete(key));
  return p;
}

async function fs(msg, sender) {
  const id = sender.tab.windowId;
  const w = await chrome.windows.get(id);
  const want = msg.on === 'toggle' ? w.state !== 'fullscreen' : !!msg.on;
  if (want) {
    if (w.state !== 'fullscreen') await chrome.windows.update(id, { state: 'fullscreen' });
    return { full: true, prev: w.state };
  }
  if (w.state === 'fullscreen') {
    await chrome.windows.update(id, { state: msg.prev && msg.prev !== 'fullscreen' ? msg.prev : 'maximized' });
  }
  return { full: false, prev: w.state };
}

chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  if (msg.type === 'lyrics') lyrics(msg).then(reply, () => reply({ found: false, offline: true }));
  else if (msg.type === 'lyricsSearch') searchLyricsList(msg).then(reply, () => reply({ items: [], offline: true }));
  else if (msg.type === 'lyricsOverride' && msg.key && msg.value) {
    persist('lyIdx', 'ly:' + msg.key, msg.value).then(() => reply({ ok: true }), () => reply({ ok: false }));
  }
  else if (msg.type === 'genre') lookupGenre(msg).then(reply, () => reply({ genre: '' }));
  else if (msg.type === 'translate') translateLines(msg).then(reply, () => reply({ ok: false, lines: [] }));
  else if (msg.type === 'fs') fs(msg, sender).then(reply, () => reply(null));
  else if (msg.type === 'art') fetchArt(msg.urls || []).then(reply, () => reply(null));
  else return false;
  return true;
});

async function toggle(tab) {
  if (tab && tab.id && tab.url && tab.url.startsWith('https://music.youtube.com')) {
    chrome.tabs.sendMessage(tab.id, { type: 'toggle' }).catch(() => {});
  } else {
    chrome.tabs.create({ url: 'https://music.youtube.com' });
  }
}
chrome.action.onClicked.addListener(toggle);
chrome.commands.onCommand.addListener(async (cmd) => {
  if (cmd !== 'toggle-overlay') return;
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  toggle(tab);
});
