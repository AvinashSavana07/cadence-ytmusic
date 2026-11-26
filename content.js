(() => {
  if (window.__cadenceLoaded) return;
  window.__cadenceLoaded = true;

  const DEFAULTS = {
    bg: 'mesh',
    coverStyle: 'card',
    visualizer: 'off',
    blur: 60,
    lyricSize: 1,
    motion: 1,
    perf: 'high',
    mode: 'split',
    autoFull: '1',
    awake: '1',
    lyricStyle: 'auto',
    lyricBlur: '1',
    lyricTrans: 'off',
    audioReact: '1'
  };
  const PERF = {
    high: { fps: 60, scale: 0.6, cap: 120 },
    balanced: { fps: 30, scale: 0.4, cap: 60 },
    low: { fps: 15, scale: 0.25, cap: 24 }
  };
  const LYRIC_STYLES = {
    modern: { label: 'Modern', lf: '"SF Pro Display","Segoe UI Variable Display","Helvetica Neue",Inter,system-ui,sans-serif', lw: '800', ll: '1.18', ls: '-.025em', lt: 'none', fs: '1' },
    editorial: { label: 'Editorial', lf: '"New York","Iowan Old Style","Palatino Linotype",Georgia,serif', lw: '700', ll: '1.22', ls: '-.01em', lt: 'none', fs: '1.02' },
    bold: { label: 'Bold', lf: '"SF Pro Display","Arial Narrow","Impact","Segoe UI",sans-serif', lw: '900', ll: '1.10', ls: '.01em', lt: 'uppercase', fs: '0.94' },
    mono: { label: 'Typewriter', lf: '"SF Mono","Cascadia Code","JetBrains Mono",Consolas,monospace', lw: '650', ll: '1.26', ls: '-.02em', lt: 'none', fs: '0.88' },
    soft: { label: 'Soft', lf: '"SF Pro Rounded","Nunito","Segoe UI",system-ui,sans-serif', lw: '650', ll: '1.25', ls: '-.015em', lt: 'none', fs: '0.98' }
  };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const S = { ...DEFAULTS };
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  const svg = (d, cls = '') => `<svg viewBox="0 0 24 24" class="${cls}">${d}</svg>`;
  const I = {
    play: svg('<path d="M8 5.5v13a1 1 0 001.5.9l10.5-6.5a1 1 0 000-1.8L9.5 4.6A1 1 0 008 5.5z"/>'),
    pause: svg('<rect x="6" y="5" width="4.2" height="14" rx="1.4"/><rect x="13.8" y="5" width="4.2" height="14" rx="1.4"/>'),
    next: svg('<path d="M13 6v12l9-6zM2 6v12l9-6z"/>'),
    prev: svg('<path d="M11 6v12L2 12zM22 6v12l-9-6z"/>'),
    shuffle: svg('<path d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>'),
    repeat: svg('<path d="M17 2l4 4-4 4"/><path d="M3 11v-1a4 4 0 014-4h14"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v1a4 4 0 01-4 4H3"/>'),
    vol: svg('<path d="M11 5L6 9H2v6h4l5 4zM15.5 8.5a5 5 0 010 7M19 5a10 10 0 010 14"/>'),
    mute: svg('<path d="M11 5L6 9H2v6h4l5 4zM23 9l-6 6M17 9l6 6"/>'),
    note: svg('<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>'),
    split: svg('<rect x="3" y="4" width="8" height="16" rx="2"/><path d="M15 8h6M15 12h6M15 16h4"/>'),
    cover: svg('<rect x="4" y="4" width="16" height="16" rx="3"/>'),
    lyrics: svg('<path d="M4 6h16M4 10h12M4 14h16M4 18h9"/>'),
    tune: svg('<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>'),
    gear: svg('<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>'),
    full: svg('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'),
    close: svg('<path d="M6 9l6 6 6-6"/>'),
    like: svg('<path d="M7 10v11H3V10zM7 10l4-7c1.8 0 2.8 1.4 2.4 3.1L13 9h6.3a2 2 0 011.95 2.5l-1.8 7.5A2 2 0 0117.5 20.5H7"/>'),
    dislike: svg('<path d="M7 10v11H3V10zM7 10l4-7c1.8 0 2.8 1.4 2.4 3.1L13 9h6.3a2 2 0 011.95 2.5l-1.8 7.5A2 2 0 0117.5 20.5H7"/>', 'flip'),
    save: svg('<path d="M3 6h12M3 11h12M3 16h7M18 13v8M14 17h8"/>'),
    queue: svg('<path d="M3 6h13M3 11h13M3 16h7"/><path d="M16 14v7l6-3.5z"/>'),
    check: svg('<path d="M5 12.5l4.5 4.5L19 7"/>'),
    x: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
    lists: svg('<rect x="3" y="8" width="14" height="12" rx="2"/><path d="M7 4.5h10a2 2 0 012 2V16"/>'),
    back: svg('<path d="M15 5l-7 7 7 7"/>'),
    pip: svg('<rect x="3" y="4" width="18" height="14" rx="2.5"/><rect x="11" y="10" width="8" height="6" rx="1.2" fill="currentColor" stroke="none"/>')
  };

  const TEMPLATE = `
<div class="root" tabindex="-1" role="dialog" aria-modal="true" aria-label="Cadence Now Playing">
  <canvas class="bg"></canvas><div class="artbg"></div><div class="scrim"></div>
  <div class="stage">
    <div class="left"><div class="lc">
      <div class="tilt"><div class="art noart"><div class="art-disc"><img class="art-base" alt="Album art"><img class="art-hi" alt=""><div class="art-ph">${I.note}</div></div></div></div>
      <div class="meta">
        <div class="mq t"><span class="in title"></span></div>
        <div class="mq a"><span class="in artist"></span></div>
        <div class="mq al empty-al"><span class="in album"></span></div>
      </div>
      <canvas class="viz" width="336" height="36"></canvas>
      <div class="controls">
        <div class="seek">
          <span class="cur">0:00</span>
          <div class="bar" tabindex="0" role="slider" aria-label="Seek" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
            <div class="fill"></div><div class="thumb-track"><div class="thumb"></div></div><div class="seek-tip">0:00</div>
          </div>
          <span class="rem">-0:00</span>
        </div>
        <div class="btns">
          <button class="sub" data-act="shuffle" aria-label="Shuffle" title="Shuffle">${I.shuffle}</button>
          <button data-act="prev" aria-label="Previous (P)" title="Previous (P)">${I.prev}</button>
          <button data-act="play" class="pp" aria-label="Play or pause (Space)" title="Play or pause (Space)">${I.play}</button>
          <button data-act="next" aria-label="Next (N)" title="Next (N)">${I.next}</button>
          <button class="sub" data-act="repeat" aria-label="Repeat" title="Repeat">${I.repeat}<span class="r1">1</span></button>
        </div>
        <div class="acts">
          <button data-act="dislike" aria-label="Dislike" title="Dislike">${I.dislike}</button>
          <button data-act="like" aria-label="Like" title="Like">${I.like}</button>
          <button data-act="save" aria-label="Save to playlist (S)" title="Save to playlist (S)">${I.save}</button>
          <button data-act="queue" aria-label="Up Next (U)" title="Up Next (U)">${I.queue}</button>
          <button data-act="lists" aria-label="Your playlists (B)" title="Your playlists (B)">${I.lists}</button>
          <div class="vol">
            <button data-act="mute" aria-label="Mute (M)" title="Mute (M)">${I.vol}</button>
            <input type="range" class="vol-sl" min="0" max="1" step="0.02" value="1" aria-label="Volume">
          </div>
        </div>
      </div>
    </div></div>
    <div class="right">
      <div class="lyrics none">
        <div class="lines"></div>
        <div class="empty"><span class="empty-msg"></span><button class="empty-btn" data-act="lyr-tools" style="display:none">Search lyrics</button></div>
      </div>
      <button class="lyr-sync-pill" data-act="lyr-sync">Sync to current</button>
      <div class="queue">
        <div class="qh"><div class="tabs"><button class="tab" data-act="tab-queue">Up Next</button><button class="tab" data-act="tab-lists">Playlists</button></div><button data-act="side-close" aria-label="Close" title="Close">${I.x}</button></div>
        <div class="qsub"><button data-act="tab-lists" aria-label="Back to playlists" title="Back to playlists">${I.back}</button><span class="qsn"></span><button class="qplay" data-act="pl-play">Play</button></div>
        <input type="search" class="qfilter" placeholder="Filter…" aria-label="Filter list">
        <div class="ql"></div>
      </div>
    </div>
  </div>
  <div class="idle"><div class="logo"><i></i><i></i><i></i><svg class="star" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1Q12.48 7.6 13.2 9.15Q14.4 8.7 16.75 7.25Q15.3 9.6 14.85 10.8Q16.4 11.52 23 12Q16.4 12.48 14.85 13.2Q15.3 14.4 16.75 16.75Q14.4 15.3 13.2 14.85Q12.48 16.4 12 23Q11.52 16.4 10.8 14.85Q9.6 15.3 7.25 16.75Q8.7 14.4 9.15 13.2Q7.6 12.48 1 12Q7.6 11.52 9.15 10.8Q8.7 9.6 7.25 7.25Q9.6 8.7 10.8 9.15Q11.52 7.6 12 1Z"/></svg></div><div>Play something on YouTube Music</div></div>
  <div class="topleft"><button data-act="close" aria-label="Back to page (Esc)" title="Back to page (Esc)">${I.close}</button></div>
  <div class="topbar">
    <button data-act="mode-split" aria-label="Split view" title="Split view">${I.split}</button>
    <button data-act="mode-cover" aria-label="Cover mode (C)" title="Cover mode (C)">${I.cover}</button>
    <button data-act="mode-lyrics" aria-label="Lyrics mode (L)" title="Lyrics mode (L)">${I.lyrics}</button>
    <button data-act="queue" aria-label="Up Next (U)" title="Up Next (U)">${I.queue}</button>
    <button data-act="lyr-tools" aria-label="Lyrics search & timing (T)" title="Lyrics search & timing (T)">${I.tune}</button>
    <button data-act="pip" aria-label="Mini player (W)" title="Mini player (W)">${I.pip}</button>
    <button data-act="settings" aria-label="Settings" title="Settings">${I.gear}</button>
    <button data-act="full" aria-label="Full screen (F or Ctrl+L)" title="Full screen (F or Ctrl+L)">${I.full}</button>
  </div>
  <div class="modal pl"><div class="mbox" role="dialog" aria-label="Save to playlist">
    <div class="mh"><span>Save to playlist</span><button data-act="pl-close" aria-label="Close" title="Close">${I.x}</button></div>
    <div class="plm"></div><div class="pll"></div>
  </div></div>
  <div class="modal lm"><div class="mbox" role="dialog" aria-label="Lyrics search and timing">
    <div class="mh"><span>Lyrics & Timing</span><button data-act="lm-close" aria-label="Close" title="Close">${I.x}</button></div>
    <div class="lm-sync">
      <span>Timing offset</span>
      <div class="lm-btns">
        <button data-act="off-m5" title="0.5s earlier">-0.5s</button>
        <button data-act="off-m1" title="0.1s earlier">-0.1s</button>
        <button class="lm-val" data-act="off-0" title="Reset timing offset">0.00s</button>
        <button data-act="off-p1" title="0.1s later">+0.1s</button>
        <button data-act="off-p5" title="0.5s later">+0.5s</button>
      </div>
    </div>
    <div class="lm-meta"><span class="lm-style">Style: Modern</span><button class="lm-retry" data-act="lm-retry">Retry auto-match</button></div>
    <form class="lm-form"><input type="search" class="lm-q" placeholder="Search song or artist on LRCLIB…" aria-label="Search LRCLIB"><button type="submit">Search</button></form>
    <div class="lml"></div>
  </div></div>
  <div class="modal km"><div class="mbox" role="dialog" aria-label="Keyboard shortcuts">
    <div class="mh"><span>Keyboard Shortcuts</span><button data-act="km-close" aria-label="Close" title="Close">${I.x}</button></div>
    <div class="km-grid">
      <div class="km-row"><span>Play / Pause</span><kbd>Space / K</kbd></div>
      <div class="km-row"><span>Seek ±5s</span><kbd>← / →</kbd></div>
      <div class="km-row"><span>Next / Previous</span><kbd>N / P</kbd></div>
      <div class="km-row"><span>Mute / Unmute</span><kbd>M</kbd></div>
      <div class="km-row"><span>Up Next / Playlists</span><kbd>U / B</kbd></div>
      <div class="km-row"><span>Save to playlist</span><kbd>S</kbd></div>
      <div class="km-row"><span>Lyrics & Timing</span><kbd>T</kbd></div>
      <div class="km-row"><span>Offset ±0.25s</span><kbd>[ / ]</kbd></div>
      <div class="km-row"><span>Lyrics / Cover mode</span><kbd>L / C</kbd></div>
      <div class="km-row"><span>Scroll lyrics</span><kbd>↑ / ↓</kbd></div>
      <div class="km-row"><span>Full screen</span><kbd>F / Ctrl+L</kbd></div>
      <div class="km-row"><span>Mini player</span><kbd>W</kbd></div>
      <div class="km-row"><span>Close Cadence</span><kbd>Esc</kbd></div>
    </div>
  </div></div>
  <div class="panel">
    <label>Background <select name="bg"><option value="mesh">Mesh gradient</option><option value="aurora">Aurora</option><option value="art">Blurred art</option><option value="solid">Solid</option><option value="oled">OLED Black</option></select></label>
    <label>Cover style <select name="coverStyle"><option value="card">Card</option><option value="vinyl">Vinyl disc</option></select></label>
    <label>Visualizer <select name="visualizer"><option value="off">Off</option><option value="bars">Bars</option><option value="wave">Wave</option></select></label>
    <label>Blur <input type="range" name="blur" min="10" max="120" step="5"></label>
    <label>Lyric size <input type="range" name="lyricSize" min="0.8" max="1.5" step="0.05"></label>
    <label>Lyric style <select name="lyricStyle"><option value="auto">Auto (genre)</option><option value="modern">Modern</option><option value="editorial">Editorial</option><option value="bold">Bold</option><option value="mono">Typewriter</option><option value="soft">Soft</option></select></label>
    <label>Translation <select name="lyricTrans"><option value="off">Off</option><option value="romanize">Romanize</option><option value="en">English</option><option value="es">Spanish</option><option value="fr">French</option><option value="de">German</option><option value="hi">Hindi</option><option value="ja">Japanese</option><option value="ko">Korean</option></select></label>
    <label>Depth blur <select name="lyricBlur"><option value="1">On</option><option value="0">Off</option></select></label>
    <label>Animation <input type="range" name="motion" min="0" max="1.5" step="0.1"></label>
    <label>Audio pulse <select name="audioReact"><option value="1">On</option><option value="0">Off</option></select></label>
    <label>Performance <select name="perf"><option value="high">High</option><option value="balanced">Balanced</option><option value="low">Low</option></select></label>
    <label>Open in full screen <select name="autoFull"><option value="1">On</option><option value="0">Off</option></select></label>
    <label>Keep screen awake <select name="awake"><option value="1">On</option><option value="0">Off</option></select></label>
    <div class="panel-foot"><span>Cadence v1.6</span><button data-act="keys">Shortcuts (?)</button></div>
  </div>
</div>`;

  let host, sh, root, bg, el = {};
  let open = false, raf = 0, lastFrame = 0, prevFrame = 0, tok = 0, pollTimer = 0, hideTimer = 0;
  let track = null, trackKey = '', playing = null, pulseAmp = 0, lastSec = -1, lastBgAt = 0;
  let lastRatio = -1, lastTiltTx = '', cachedCenterY = 0, cachedScrollH = 0, cachedClientH = 0;
  let artShownKey = '', pending = null, mo = null, vidRefs = [], pollSoon = 0, prevFocus = null, prevOverflow = '';
  const artCache = new Map(), lyrCache = new Map(), genreCache = new Map(), offCache = new Map(), transCache = new Map();
  let lyr = { type: 'none', lines: [], els: [], wordRows: [] }, idx = -2, activeWord = -1, lyrOffset = 0;
  let lyrHold = 0, lyrScrollOff = 0, plainHold = 0, activeGenre = '';
  let dragging = false, dragRatio = 0;
  let winFS = false, weEntered = false, prevState = 'normal';
  let qOpen = false, qSig = '', qCur = '', qQuery = '', plBusy = false, plToggling = false, plOpts = [], synth = false;
  let sView = 'queue', sList = null, sNavAt = 0, qLists = [], warming = false, warmKey = '', qlScrollUntil = 0;
  let guideLoading = false, queueLoading = false, weOpenedPlayer = false;
  let lmResults = [], lmBusy = false, accentRGB = '255,255,255', pipWin = null, pipEls = null, lastRes = null, appliedTrans = 'off', transTok = 0;
  const vizBars = new Float32Array(28);
  const tilt = { x: 0, y: 0, cx: 0, cy: 0 };
  const q = (s) => sh.querySelector(s);

  // ---------- safe non-destructive audio reactivity ----------
  let audioCtx = null, analyser = null, freqBuf = null, tappedVid = null, zeroFrames = 0;
  const badVids = new WeakSet();
  function releaseAudioTap() {
    if (audioCtx && audioCtx.state === 'running') audioCtx.suspend().catch(() => {});
  }
  function sampleAudio(v, isPlaying) {
    if (!isPlaying || (S.audioReact !== '1' && S.visualizer === 'off') || motion() === 0 || !v || badVids.has(v)) {
      releaseAudioTap();
      return null;
    }
    if (v !== tappedVid) {
      if (typeof v.captureStream !== 'function') { badVids.add(v); return null; }
      try {
        const stream = v.captureStream();
        if (!stream || !stream.getAudioTracks().length) return null;
        if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const src = audioCtx.createMediaStreamSource(stream);
        analyser = audioCtx.createAnalyser();
        analyser.fftSize = 128;
        analyser.smoothingTimeConstant = 0.8;
        src.connect(analyser); // never connected to destination so playback is untouched
        freqBuf = new Uint8Array(analyser.frequencyBinCount);
        tappedVid = v;
        zeroFrames = 0;
      } catch (_) {
        badVids.add(v);
        tappedVid = null;
        return null;
      }
    }
    if (!analyser || !audioCtx) return null;
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
      return null;
    }
    analyser.getByteFrequencyData(freqBuf);
    let bass = 0, mid = 0;
    for (let i = 0; i < 6; i++) bass += freqBuf[i];
    for (let i = 6; i < 20; i++) mid += freqBuf[i];
    bass /= 6 * 255;
    mid /= 14 * 255;
    if (bass === 0 && mid === 0) {
      if (++zeroFrames > 90) { badVids.add(v); tappedVid = null; releaseAudioTap(); return null; }
      return null;
    }
    zeroFrames = 0;
    return { bass: Math.min(1, bass * 1.35), mid: Math.min(1, mid * 1.45) };
  }

  // ---------- playback clock ----------
  let vPick = null, vAt = 0, bMemo = null, bAt = 0, barPos = NaN, barAt = 0, graceUntil = 0;
  let barRef = null, slRef = null, tiRef = null;
  const clock = { t: 0, dur: 0 };
  const hms = (h, m, sec) => (+(h || 0)) * 3600 + (+m) * 60 + (+sec);
  function readBar() {
    const now = performance.now();
    if (now - bAt < 100) return bMemo;
    bAt = now;
    if (!barRef || !barRef.isConnected) {
      barRef = document.querySelector('ytmusic-player-bar');
      slRef = barRef && barRef.querySelector('#progress-bar');
      tiRef = barRef && barRef.querySelector('.time-info');
    }
    let pos = NaN, dur = NaN;
    if (slRef && slRef.isConnected) { pos = parseFloat(slRef.getAttribute('aria-valuenow')); dur = parseFloat(slRef.getAttribute('aria-valuemax')); }
    else slRef = barRef && barRef.querySelector('#progress-bar');
    const ti = tiRef && tiRef.isConnected ? tiRef : (tiRef = barRef && barRef.querySelector('.time-info'));
    const m = ti && /^\s*(?:(\d+):)?(\d+):(\d{2})\s*\/\s*(?:(\d+):)?(\d+):(\d{2})/.exec(ti.textContent);
    if (m) {
      const tp = hms(m[1], m[2], m[3]), td = hms(m[4], m[5], m[6]);
      if (!isFinite(pos) || Math.abs(pos - tp) > 2) pos = tp;
      if (!isFinite(dur) || dur <= 0 || Math.abs(dur - td) > 2) dur = td;
    }
    return (bMemo = isFinite(pos) && isFinite(dur) && dur > 0 ? { pos, dur } : null);
  }
  function video() {
    const now = performance.now();
    if (now < graceUntil && vPick && vPick.isConnected) return vPick;
    if (now - vAt < 300) return vPick;
    vAt = now;
    const b = readBar();
    let best = null, bs = Infinity;
    for (const v of document.querySelectorAll('video')) {
      if (!isFinite(v.duration) || v.duration <= 0) continue;
      const sc = b ? Math.abs(v.duration - b.dur) * 2 + Math.abs(v.currentTime - b.pos) : (v.paused ? 1 : 0);
      if (sc < bs) { bs = sc; best = v; }
    }
    const ok = best && (!b || (Math.abs(best.duration - b.dur) <= 2.5 && Math.abs(best.currentTime - b.pos) <= 2.5));
    return (vPick = ok ? best : null);
  }
  function seekTo(sec) {
    sec = Math.max(0, Math.min(clock.dur || sec, sec));
    const v = video();
    if (v) { v.currentTime = sec; graceUntil = performance.now() + 1500; return; }
    const sl = document.querySelector('ytmusic-player-bar #progress-bar'), b = readBar();
    if (!sl || !b) return;
    const r = sl.getBoundingClientRect();
    const x = r.left + r.width * (sec / b.dur), y = r.top + r.height / 2;
    for (const type of ['mousedown', 'mouseup', 'click']) sl.dispatchEvent(new MouseEvent(type, { bubbles: true, composed: true, clientX: x, clientY: y, button: 0 }));
  }

  // ---------- settings & genre styles ----------
  function save() { try { chrome.storage.sync.set({ cadence: S }); } catch (_) {} }
  function motion() { return reduce.matches ? 0 : S.motion; }
  function genreToStyle(genre) {
    const g = (genre || '').toLowerCase();
    if (/classical|opera|jazz|blues|folk|singer-songwriter|soul|r&b|country/.test(g)) return 'editorial';
    if (/rock|metal|punk|hip-hop|hip hop|rap|grunge/.test(g)) return 'bold';
    if (/electronic|techno|house|ambient|idm|lo-fi|lofi|synth|dance/.test(g)) return 'mono';
    if (/acoustic|chill|lullaby|soundtrack|new age|indie|alternative/.test(g)) return 'soft';
    return 'modern';
  }
  function applyLyricStyle() {
    if (!root) return;
    const key = S.lyricStyle === 'auto' ? genreToStyle(activeGenre) : (LYRIC_STYLES[S.lyricStyle] ? S.lyricStyle : 'modern');
    const st = LYRIC_STYLES[key] || LYRIC_STYLES.modern;
    root.style.setProperty('--lf', st.lf);
    root.style.setProperty('--lw', st.lw);
    root.style.setProperty('--ll', st.ll);
    root.style.setProperty('--ls', st.ls);
    root.style.setProperty('--lt', st.lt);
    root.style.setProperty('--fs', st.fs);
    if (el.lmStyle) el.lmStyle.textContent = `Style: ${st.label}${S.lyricStyle === 'auto' && activeGenre ? ` (${activeGenre})` : ''}`;
  }
  function applySettings() {
    if (!root) return;
    const p = PERF[S.perf] || PERF.high;
    const bgVal = S.bg;
    const covVal = S.coverStyle;
    const vizVal = S.visualizer;
    const trVal = S.lyricTrans;

    root.classList.remove('bg-mesh', 'bg-art', 'bg-solid', 'bg-aurora', 'bg-oled', 'cover-card', 'cover-vinyl');
    root.classList.add('bg-' + bgVal, 'cover-' + covVal);
    root.classList.toggle('calm', motion() === 0 || S.perf === 'low');
    root.style.setProperty('--blur', Math.min(S.blur, p.cap) + 'px');
    root.style.setProperty('--lyric', S.lyricSize);
    if (bg) {
      bg.setScale(p.scale);
      const modeNum = bgVal === 'oled' ? 3 : bgVal === 'aurora' ? 2 : bgVal === 'solid' ? 1 : 0;
      bg.setMode(modeNum);
    }
    el.canvas.style.display = bgVal === 'art' || !bg ? 'none' : 'block';
    if (el.viz) el.viz.classList.toggle('on', vizVal !== 'off');
    for (const inp of sh.querySelectorAll('.panel [name]')) inp.value = S[inp.name];
    ['split', 'cover', 'lyrics'].forEach((m) => {
      root.classList.toggle('mode-' + m, S.mode === m);
      q(`[data-act="mode-${m}"]`).classList.toggle('on', S.mode === m);
    });
    applyLyricStyle();
    if (S.lyricStyle === 'auto' && track && track.title && !activeGenre) fetchGenre(track, tok);
    if (S.audioReact !== '1' && vizVal === 'off') releaseAudioTap();
    if (trVal === 'off') {
      if (appliedTrans !== 'off' || (el.lines && el.lines.querySelector('.lsub'))) applyTranslations('off');
      else applyIdx();
    } else {
      applyIdx();
      if (lastRes && lyr.type !== 'none' && trVal !== appliedTrans) applyTranslations(trVal);
    }
    if (S.awake === '1') holdAwake(); else releaseAwake();
  }

  // ---------- build ----------
  function build() {
    host = document.createElement('div');
    host.id = 'cadence-host';
    sh = host.attachShadow({ mode: 'open' });
    sh.innerHTML = `<style>${self.CADENCE_CSS}</style>` + TEMPLATE;
    document.documentElement.appendChild(host);
    root = q('.root');
    el = {
      canvas: q('canvas.bg'), viz: q('canvas.viz'), artbg: q('.artbg'), art: q('.art'), artImg: q('.art-base'), artHi: q('.art-hi'),
      tilt: q('.tilt'), title: q('.title'), artist: q('.artist'), album: q('.album'), alWrap: q('.mq.al'),
      bar: q('.bar'), fill: q('.fill'), thumbTrack: q('.thumb-track'), tip: q('.seek-tip'), cur: q('.cur'), rem: q('.rem'),
      play: q('[data-act="play"]'), shuffle: q('[data-act="shuffle"]'), repeat: q('[data-act="repeat"]'),
      like: q('[data-act="like"]'), dislike: q('[data-act="dislike"]'),
      mute: q('[data-act="mute"]'), volSl: q('.vol-sl'),
      lyrics: q('.lyrics'), lines: q('.lines'), emptyMsg: q('.empty-msg'), emptyBtn: q('.empty-btn'),
      syncPill: q('.lyr-sync-pill'), panel: q('.panel'),
      pl: q('.pl'), lm: q('.lm'), km: q('.km'),
      lmStyle: q('.lm-style'), lmVal: q('.lm-val'), lmQ: q('.lm-q'), lml: q('.lml'),
      qfilter: q('.qfilter'), ql: q('.ql'), lc: q('.lc')
    };
    bg = self.CadenceBG(el.canvas);
    if (!bg) root.classList.add('nogl');

    root.addEventListener('mousemove', (e) => {
      tilt.x = (e.clientX / innerWidth - 0.5) * 2;
      tilt.y = (e.clientY / innerHeight - 0.5) * 2;
      showUI();
    });
    const resetTilt = () => { tilt.x = 0; tilt.y = 0; };
    root.addEventListener('mouseleave', resetTilt);
    addEventListener('blur', resetTilt);
    el.ql.addEventListener('scroll', () => { qlScrollUntil = performance.now() + 350; }, { passive: true });
    el.ql.addEventListener('wheel', () => { qlScrollUntil = performance.now() + 350; }, { passive: true });
    root.addEventListener('pointerdown', (e) => {
      showUI();
      if (el.panel.classList.contains('show') && !e.target.closest('.panel') && !e.target.closest('[data-act="settings"]')) {
        togglePanel(false);
      }
    });
    root.addEventListener('click', (e) => {
      const b = e.target.closest('[data-act]');
      if (b) { act(b.dataset.act); return; }
      const qi = e.target.closest('.qi');
      if (qi) {
        if (qi.dataset.l !== undefined) openList(+qi.dataset.l);
        else if (qi.dataset.s !== undefined) playSong(+qi.dataset.s);
        else playQueueItem(+qi.dataset.i);
        return;
      }
      const pi = e.target.closest('.pli');
      if (pi) { togglePl(+pi.dataset.i); return; }
      const li = e.target.closest('.lmi');
      if (li) { pickLyricMatch(+li.dataset.i); return; }
      if (e.target.classList && e.target.classList.contains('modal')) closeModals();
    });
    root.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && e.target.classList && e.target.classList.contains('qi')) {
        e.target.click();
      }
    });

    if (!document.getElementById('cadence-quiet-css')) {
      const st = document.createElement('style');
      st.id = 'cadence-quiet-css';
      // Keep pointer-events active on YTM popups (they are covered by Cadence's fullscreen z-index) so Polymer gestures never drop synthetic clicks
      st.textContent = 'html.cadence-quiet ytmusic-popup-container,html.cadence-quiet tp-yt-iron-dropdown,html.cadence-quiet tp-yt-iron-overlay-backdrop{opacity:0!important;transition:none!important}html.cadence-quiet tp-yt-app-drawer{transition:none!important}';
      (document.head || document.documentElement).appendChild(st);
    }

    const onPanelControl = (e) => {
      const inp = e.target;
      if (!inp.name) return;
      const nextVal = inp.type === 'range' ? parseFloat(inp.value) : inp.value;
      if (S[inp.name] === nextVal) {
        if (inp.name === 'lyricTrans' && nextVal === 'off') applyTranslations('off');
        return;
      }
      S[inp.name] = nextVal;
      applySettings(); save();
    };
    el.panel.addEventListener('input', onPanelControl);
    el.panel.addEventListener('change', onPanelControl);

    // Seek bar interactions + instant scrub feedback & hover timestamp preview
    const ratioAt = (e) => { const r = el.bar.getBoundingClientRect(); return Math.min(1, Math.max(0, (e.clientX - r.left) / (r.width || 1))); };
    const paintSeek = (ratio) => {
      lastRatio = ratio;
      el.fill.style.transform = `scaleX(${ratio})`;
      el.thumbTrack.style.transform = `translate3d(${ratio * 100}%,0,0)`;
      if (clock.dur) {
        const tShown = ratio * clock.dur;
        el.cur.textContent = fmt(tShown);
        el.rem.textContent = '-' + fmt(Math.max(0, clock.dur - tShown));
        lastSec = Math.floor(tShown);
      }
    };
    const updateTip = (ratio) => {
      if (!clock.dur) { el.tip.classList.remove('on'); return; }
      el.tip.textContent = fmt(ratio * clock.dur);
      el.tip.style.left = (ratio * 100).toFixed(2) + '%';
      el.tip.classList.add('on');
    };
    el.bar.addEventListener('pointerdown', (e) => {
      dragging = true;
      el.bar.classList.add('drag');
      el.bar.setPointerCapture(e.pointerId);
      dragRatio = ratioAt(e);
      paintSeek(dragRatio);
      updateTip(dragRatio);
    });
    el.bar.addEventListener('pointermove', (e) => {
      const r = ratioAt(e);
      if (dragging) { dragRatio = r; paintSeek(r); }
      updateTip(r);
    });
    el.bar.addEventListener('pointerleave', () => { if (!dragging) el.tip.classList.remove('on'); });
    el.bar.addEventListener('pointerup', () => {
      if (!dragging) return;
      dragging = false;
      el.bar.classList.remove('drag');
      el.tip.classList.remove('on');
      seekTo(dragRatio * clock.dur);
    });
    el.bar.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') seekBy(-5);
      else if (e.key === 'ArrowRight') seekBy(5);
      else return;
      e.preventDefault(); e.stopPropagation();
    });

    // Volume slider
    el.volSl.addEventListener('input', () => setVolume(parseFloat(el.volSl.value)));

    // Side list filter
    el.qfilter.addEventListener('input', () => { qQuery = el.qfilter.value.trim().toLowerCase(); filterSideRows(); });

    // Lyrics search form
    q('.lm-form').addEventListener('submit', (e) => { e.preventDefault(); searchLyricsModal(el.lmQ.value); });

    // Lyrics wheel & touch scrolling for both synced and plain modes
    let touchY = null;
    const scrollSyncedBy = (dy) => {
      if (cachedScrollH <= cachedClientH * 0.5) {
        cachedScrollH = el.lines.scrollHeight;
        cachedClientH = el.lyrics.clientHeight;
      }
      if (cachedScrollH <= cachedClientH * 0.5) return false;
      const baseY = cachedClientH * 0.36 - cachedCenterY;
      const minOff = -(cachedScrollH - cachedClientH * 0.4) - baseY;
      const maxOff = cachedClientH * 0.3 - baseY;
      lyrScrollOff = Math.max(Math.min(0, minOff), Math.min(Math.max(0, maxOff), lyrScrollOff - dy));
      lyrHold = performance.now() + 4500;
      el.lyrics.classList.add('scrolling');
      el.syncPill.classList.add('show');
      applyLinesTransform();
      return true;
    };
    el.lyrics.addEventListener('wheel', (e) => {
      const dy = e.deltaY * (e.deltaMode === 1 ? 16 : 1);
      if (lyr.type === 'plain') {
        el.lyrics.scrollTop += dy;
        plainHold = performance.now() + 8000;
        e.preventDefault(); e.stopPropagation();
      } else if (lyr.type === 'synced' && scrollSyncedBy(dy)) {
        e.preventDefault(); e.stopPropagation();
      }
    }, { passive: false });
    el.lyrics.addEventListener('touchstart', (e) => {
      touchY = e.touches && e.touches[0] ? e.touches[0].clientY : null;
    }, { passive: true });
    el.lyrics.addEventListener('touchmove', (e) => {
      if (lyr.type === 'plain') { plainHold = performance.now() + 8000; return; }
      if (lyr.type === 'synced' && touchY !== null && e.touches && e.touches[0]) {
        const y = e.touches[0].clientY;
        scrollSyncedBy(touchY - y);
        touchY = y;
      }
    }, { passive: true });
    el.lyrics.addEventListener('touchend', () => { touchY = null; }, { passive: true });

    // Keep lyrics centered & marquee widths accurate across mode transitions and window resizes
    if (typeof ResizeObserver === 'function') {
      const ro = new ResizeObserver(() => {
        if (!open) return;
        applyIdx();
        sh.querySelectorAll('.mq').forEach(fit);
      });
      ro.observe(el.lyrics);
      ro.observe(el.lc);
    }
    q('.stage').addEventListener('transitionend', (e) => {
      if (e.propertyName === 'grid-template-columns') { applyIdx(); sh.querySelectorAll('.mq').forEach(fit); }
    });
    addEventListener('resize', () => { applyIdx(); sh.querySelectorAll('.mq').forEach(fit); });
    reduce.addEventListener('change', applySettings);
  }

  // ---------- actions ----------
  const clickBar = (sel) => { const b = document.querySelector('ytmusic-player-bar ' + sel); if (b) { b.click(); return true; } return false; };
  const barFind = (list) => { for (const s of list) { const e = document.querySelector('ytmusic-player-bar ' + s); if (e) return e; } return null; };
  const barClick = (list) => { const e = barFind(list); if (e) e.click(); return !!e; };
  const LIKE = ['ytmusic-like-button-renderer #button-shape-like button', 'ytmusic-like-button-renderer #button-shape-like', 'ytmusic-like-button-renderer .like'];
  const DISLIKE = ['ytmusic-like-button-renderer #button-shape-dislike button', 'ytmusic-like-button-renderer #button-shape-dislike', 'ytmusic-like-button-renderer .dislike'];
  const MENU = ['ytmusic-menu-renderer #button-shape button', 'ytmusic-menu-renderer tp-yt-paper-icon-button', 'ytmusic-menu-renderer button'];
  const SHUFFLE = ['.shuffle button', '.shuffle', 'button[aria-label*="shuffle" i]', 'tp-yt-paper-icon-button.shuffle'];
  const REPEAT = ['.repeat button', '.repeat', 'button[aria-label*="repeat" i]', 'tp-yt-paper-icon-button.repeat'];
  const VOL_BTN = ['.volume button', '.volume', 'button[aria-label*="mute" i]', 'button[aria-label*="volume" i]', 'tp-yt-paper-icon-button.volume'];

  function seekBy(s) { seekTo(clock.t + s); }
  function scrollLyrics(d) {
    if (lyr.type === 'plain') {
      el.lyrics.scrollBy({ top: d, behavior: 'smooth' });
      plainHold = performance.now() + 8000;
    } else if (lyr.type === 'synced') {
      lyrScrollOff -= d;
      lyrHold = performance.now() + 4500;
      el.lyrics.classList.add('scrolling');
      el.syncPill.classList.add('show');
      applyLinesTransform();
    }
  }
  function snapLyricsSync() {
    lyrHold = 0;
    lyrScrollOff = 0;
    el.lyrics.classList.remove('scrolling');
    el.syncPill.classList.remove('show');
    applyIdx();
  }
  function togglePlay() {
    const nextPlay = playing === null ? true : !playing;
    playing = nextPlay;
    el.play.innerHTML = playing ? I.pause : I.play;
    root.classList.toggle('paused', !playing);
    if (!clickBar('.play-pause-button')) { const v = video(); if (v) v.paused ? v.play() : v.pause(); }
  }
  function setVolume(val) {
    val = Math.max(0, Math.min(1, val));
    const v = video();
    if (v) { v.volume = val; v.muted = val === 0; }
    const sl = document.querySelector('ytmusic-player-bar #volume-slider');
    if (sl) {
      sl.value = Math.round(val * 100);
      sl.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
      sl.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
    }
    syncActs();
  }
  function toggleMute() {
    if (!barClick(VOL_BTN)) {
      const v = video();
      if (v) v.muted = !v.muted;
    }
    setTimeout(syncActs, 80);
  }
  function setMode(m) { S.mode = m; applySettings(); save(); }
  function togglePanel(force) {
    el.panel.classList.toggle('show', force);
    q('[data-act="settings"]').classList.toggle('on', el.panel.classList.contains('show'));
  }
  function closeModals() {
    closePicker();
    el.lm.classList.remove('show');
    el.km.classList.remove('show');
  }
  async function setFull(on) {
    let r = null;
    try { r = await chrome.runtime.sendMessage({ type: 'fs', on, prev: prevState }); } catch (_) {}
    if (!r) return;
    if (r.full) { weEntered = r.prev !== 'fullscreen'; if (weEntered) prevState = r.prev || 'normal'; }
    winFS = r.full;
    if (root) q('[data-act="full"]').classList.toggle('on', winFS);
  }
  const toggleFull = () => setFull(!winFS);
  function act(a) {
    if (a === 'play') togglePlay();
    else if (a === 'next') { clickBar('.next-button'); setTimeout(poll, 40); setTimeout(poll, 180); }
    else if (a === 'prev') { clickBar('.previous-button'); setTimeout(poll, 40); setTimeout(poll, 180); }
    else if (a === 'shuffle') { el.shuffle.classList.toggle('on'); barClick(SHUFFLE); setTimeout(syncActs, 45); setTimeout(syncActs, 180); }
    else if (a === 'repeat') { barClick(REPEAT); setTimeout(syncActs, 45); setTimeout(syncActs, 180); }
    else if (a === 'mute') toggleMute();
    else if (a === 'full') toggleFull();
    else if (a === 'close') closeOverlay();
    else if (a === 'pip') togglePiP();
    else if (a === 'settings') togglePanel();
    else if (a === 'keys') { closeModals(); togglePanel(false); el.km.classList.add('show'); }
    else if (a === 'km-close') el.km.classList.remove('show');
    else if (a === 'like') { el.like.classList.toggle('on'); el.dislike.classList.remove('on'); barClick(LIKE); setTimeout(syncActs, 45); setTimeout(syncActs, 180); }
    else if (a === 'dislike') { el.dislike.classList.toggle('on'); el.like.classList.remove('on'); barClick(DISLIKE); setTimeout(syncActs, 45); setTimeout(syncActs, 180); }
    else if (a === 'queue') toggleQueue();
    else if (a === 'lists') toggleLists();
    else if (a === 'tab-queue') openSide('queue');
    else if (a === 'tab-lists') openSide('lists');
    else if (a === 'side-close') closeSide();
    else if (a === 'pl-play') playSong(0);
    else if (a === 'save') openPicker();
    else if (a === 'pl-close') closePicker();
    else if (a === 'pl-native') nativeSave();
    else if (a === 'lyr-sync') snapLyricsSync();
    else if (a === 'lyr-tools') openLyricsModal();
    else if (a === 'lm-close') el.lm.classList.remove('show');
    else if (a === 'lm-retry') retryLyrics();
    else if (a === 'off-m5') nudgeOffset(-0.5);
    else if (a === 'off-m1') nudgeOffset(-0.1);
    else if (a === 'off-0') setOffset(0);
    else if (a === 'off-p1') nudgeOffset(0.1);
    else if (a === 'off-p5') nudgeOffset(0.5);
    else if (a.startsWith('mode-')) { if (qOpen) closeSide(); setMode(a.slice(5)); }
  }

  function trapTab(e) {
    const scope = [el.pl, el.lm, el.km, el.panel].find((x) => x.classList.contains('show')) || root;
    const focusables = [...scope.querySelectorAll('button:not([disabled]),input:not([disabled]),select:not([disabled]),[tabindex="0"]')].filter((n) => n.offsetParent !== null && (scope !== root || !n.closest('.modal:not(.show),.panel:not(.show)')));
    if (!focusables.length) return;
    const cur = sh.activeElement;
    const i = focusables.indexOf(cur);
    const next = e.shiftKey ? (i <= 0 ? focusables.length - 1 : i - 1) : (i < 0 || i >= focusables.length - 1 ? 0 : i + 1);
    e.preventDefault();
    e.stopImmediatePropagation();
    focusables[next].focus();
  }

  function onKey(e) {
    if (synth) return;
    const t = e.composedPath()[0];
    const typing = t && (/^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName) || t.isContentEditable);
    showUI();
    if (e.key === 'Tab') { trapTab(e); return; }
    if (e.key === 'Escape') {
      if (el.panel.classList.contains('show')) togglePanel(false);
      else if (el.km.classList.contains('show')) el.km.classList.remove('show');
      else if (el.lm.classList.contains('show')) el.lm.classList.remove('show');
      else if (el.pl.classList.contains('show')) closePicker();
      else closeOverlay();
      e.preventDefault(); e.stopImmediatePropagation(); return;
    }
    if (typing || e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key.toLowerCase();
    const map = {
      ' ': togglePlay, k: togglePlay, arrowleft: () => seekBy(-5), arrowright: () => seekBy(5),
      arrowup: () => scrollLyrics(-100), arrowdown: () => scrollLyrics(100), pageup: () => scrollLyrics(-400), pagedown: () => scrollLyrics(400),
      n: () => act('next'), p: () => act('prev'), m: toggleMute, z: () => act('shuffle'), r: () => act('repeat'),
      f: toggleFull, w: togglePiP, u: () => toggleQueue(), b: () => toggleLists(), s: () => openPicker(), t: () => openLyricsModal(),
      '[': () => nudgeOffset(-0.25), ']': () => nudgeOffset(0.25),
      '?': () => { const was = el.km.classList.contains('show'); closeModals(); togglePanel(false); if (!was) el.km.classList.add('show'); },
      '/': () => { const was = el.km.classList.contains('show'); closeModals(); togglePanel(false); if (!was) el.km.classList.add('show'); },
      l: () => { if (qOpen) { closeSide(); setMode('lyrics'); } else setMode(S.mode === 'lyrics' ? 'split' : 'lyrics'); },
      c: () => { if (qOpen) { closeSide(); setMode('cover'); } else setMode(S.mode === 'cover' ? 'split' : 'cover'); }
    };
    if (map[k]) { map[k](); e.preventDefault(); e.stopImmediatePropagation(); }
  }
  function showUI() {
    root.classList.remove('hide-ui');
    clearTimeout(hideTimer);
    if (el.panel && [el.pl, el.lm, el.km, el.panel].some((x) => x.classList.contains('show'))) return;
    hideTimer = setTimeout(() => { root.classList.add('hide-ui'); tilt.x = 0; tilt.y = 0; }, 3000);
  }

  // ---------- like / dislike, transport flags, Up Next, playlists ----------
  const $$ = (sel, root0 = document) => [...root0.querySelectorAll(sel)];
  const waitFor = async (fn, ms = 3000, step = 25) => {
    const end = performance.now() + ms;
    while (performance.now() < end) { const v = fn(); if (v && (!Array.isArray(v) || v.length)) return v; await sleep(step); }
    return null;
  };
  function press(node) {
    const r = node.getBoundingClientRect();
    const o = { bubbles: true, composed: true, cancelable: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2, button: 0, view: window };
    for (const t of ['pointerdown', 'mousedown', 'pointerup', 'mouseup']) {
      const ev = t.startsWith('pointer') && typeof PointerEvent === 'function'
        ? new PointerEvent(t, { ...o, pointerId: 1, pointerType: 'mouse', isPrimary: true })
        : new MouseEvent(t, { ...o, detail: 1 });
      node.dispatchEvent(ev);
    }
    if (typeof node.click === 'function') node.click();
    else node.dispatchEvent(new MouseEvent('click', { ...o, detail: 1 }));
  }
  function deepAll(roots, sel) {
    const res = [], seen = new Set();
    const walk = (rootNode) => {
      if (!rootNode || !rootNode.querySelectorAll) return;
      rootNode.querySelectorAll(sel).forEach((x) => { if (!seen.has(x)) { seen.add(x); res.push(x); } });
      rootNode.querySelectorAll('*').forEach((n) => { if (n.shadowRoot) walk(n.shadowRoot); });
    };
    roots.forEach(walk);
    return res;
  }
  function labelOf(node) {
    if (!node) return '';
    let out = '';
    const walkChild = (c) => {
      if (!c) return;
      if (c.nodeType === 3) out += c.nodeValue;
      else if (c.nodeType === 1) {
        if (c.tagName === 'IMG') out += c.getAttribute('alt') || '';
        else if (c.tagName === 'SLOT' && typeof c.assignedNodes === 'function') c.assignedNodes({ flatten: true }).forEach(walkChild);
        else walk(c);
      }
    };
    const walk = (n) => {
      if (!n) return;
      if (n.nodeType === 1 && n.shadowRoot && typeof n.shadowRoot.querySelector === 'function' && n.shadowRoot.querySelector('slot')) {
        walk(n.shadowRoot);
        return;
      }
      for (const c of n.childNodes || []) walkChild(c);
      if (n.nodeType === 1 && n.shadowRoot) walk(n.shadowRoot);
    };
    walk(node);
    return out.replace(/\s+/g, ' ').trim();
  }
  function thumbUrl(node) {
    const c = [];
    const imgs = deepAll([node], 'img:not(.emoji):not(.small-emoji)');
    imgs.forEach((im) => c.push(im.currentSrc, im.src, im.getAttribute('data-src'), (im.getAttribute('srcset') || '').split(/[ ,]/)[0]));
    deepAll([node], 'yt-img-shadow').forEach((y) => c.push(y.getAttribute('src')));
    let u = c.find((x) => x && /^https?:/.test(x)) || '';
    if (/googleusercontent\.com|ggpht\.com/.test(u)) u = u.replace(/=[wsh]\d+[^?#]*$/, '=w120-h120-l90-rj');
    return u;
  }
  function scrollerOf(node) {
    for (let n = node.parentElement || (node.getRootNode && node.getRootNode().host); n; n = n.parentElement || (n.getRootNode && n.getRootNode().host)) {
      if (n.nodeType !== 1) continue;
      const st = getComputedStyle(n);
      if (/(auto|scroll)/.test(st.overflowY) && n.scrollHeight > n.clientHeight + 4) return n;
    }
    return document.scrollingElement;
  }
  async function warmThumbs(els) {
    if (warming) return;
    const miss = els.filter((e) => e.isConnected && !thumbUrl(e));
    if (!miss.length) return;
    warming = true;
    try {
      const sc = scrollerOf(miss[0]);
      if (!sc) return;
      const st = sc.scrollTop;
      const step = Math.max(140, (sc === document.scrollingElement ? innerHeight : sc.clientHeight) * 0.72);
      const maxScroll = sc.scrollHeight - (sc === document.scrollingElement ? innerHeight : sc.clientHeight);
      if (maxScroll > 0 && miss[0].getBoundingClientRect().height > 0) {
        for (let y = 0; y <= maxScroll + step; y += step) {
          if (!open || !qOpen) break;
          sc.scrollTop = Math.min(maxScroll, y);
          await sleep(75);
          if (y >= maxScroll) break;
        }
        sc.scrollTop = st;
        await sleep(80);
        qSig = '';
        renderSide(false);
      }
    } catch (_) { /* optional */ } finally { warming = false; }
  }
  function warmOnce(key, els) {
    if (warmKey === key) return;
    warmKey = key;
    warmThumbs(els);
  }

  function syncActs() {
    if (!root) return;
    const bar = document.querySelector('ytmusic-player-bar');
    const r = bar && bar.querySelector('ytmusic-like-button-renderer');
    let st = r ? (r.getAttribute('like-status') || '').toUpperCase() : '';
    const pressed = (list) => { const e = barFind(list); return !!e && (e.getAttribute('aria-pressed') === 'true' || e.hasAttribute('active')); };
    if (!st) st = pressed(LIKE) ? 'LIKE' : pressed(DISLIKE) ? 'DISLIKE' : '';
    el.like.classList.toggle('on', st === 'LIKE'); el.dislike.classList.toggle('on', st === 'DISLIKE');
    el.like.setAttribute('aria-pressed', st === 'LIKE'); el.dislike.setAttribute('aria-pressed', st === 'DISLIKE');

    // Shuffle state
    const shufEl = barFind(SHUFFLE);
    const shufLbl = (shufEl && (shufEl.getAttribute('aria-label') || shufEl.title) || '').toLowerCase();
    const shufOn = !!(bar && bar.hasAttribute('shuffle-on')) || !!(shufEl && (shufEl.getAttribute('aria-pressed') === 'true' || shufEl.hasAttribute('active') || /turn\s+off\s+shuffle|shuffle\s+(?:is\s+)?on/.test(shufLbl)));
    el.shuffle.classList.toggle('on', shufOn);
    el.shuffle.setAttribute('aria-pressed', shufOn);

    // Repeat state (OFF / ALL / ONE)
    const repMode = ((bar && bar.getAttribute('repeat-mode')) || '').toUpperCase();
    const repEl = barFind(REPEAT);
    const repLbl = (repEl && (repEl.getAttribute('aria-label') || repEl.title) || '').toLowerCase();
    const isOne = repMode === 'ONE' || /repeat\s*one|1/.test(repLbl);
    const isAll = !isOne && (repMode === 'ALL' || /repeat\s*all|repeat\s*on/.test(repLbl) || (repEl && repEl.getAttribute('aria-pressed') === 'true'));
    el.repeat.classList.toggle('on', isOne || isAll);
    el.repeat.classList.toggle('one', isOne);

    // Volume & mute state
    const v = video();
    const vSl = bar && bar.querySelector('#volume-slider');
    const muted = v ? v.muted || v.volume === 0 : (vSl ? Number(vSl.value) === 0 : false);
    const vol = v ? (v.muted ? 0 : v.volume) : (vSl ? Number(vSl.value) / 100 : 1);
    el.mute.innerHTML = muted ? I.mute : I.vol;
    if (!el.volSl.matches(':active') && sh.activeElement !== el.volSl) el.volSl.value = vol;
  }

  // ----- side panel: Up Next, Playlists, songs of one playlist -----
  function makeImgEl(art, phFn) {
    const im = document.createElement('img');
    im.alt = '';
    im.loading = 'lazy';
    im.decoding = 'async';
    im.onload = () => im.classList.add('in');
    im.onerror = () => { im.replaceWith(phFn()); };
    im.src = art;
    if (im.complete && im.naturalWidth > 0) im.classList.add('in');
    return im;
  }
  function row(cls, data, { title, sub, right, art, isCur }) {
    const r = document.createElement('div');
    r.className = cls;
    r.tabIndex = 0;
    Object.assign(r.dataset, data);
    const ph = () => { const d = document.createElement('div'); d.className = 'ph'; d.textContent = ([...(title || '?')][0] || '?').toUpperCase(); return d; };
    const im = art ? makeImgEl(art, ph) : ph();
    const t = document.createElement('div'); t.className = 'qt';
    const b = document.createElement('b'); b.textContent = title;
    const a = document.createElement('span'); a.textContent = sub || '';
    t.append(b, a);
    const d = document.createElement('div'); d.className = 'qd';
    if (isCur) d.innerHTML = '<span class="eq" aria-label="Playing"><i></i><i></i><i></i></span>';
    else d.textContent = right || '';
    r.append(im, t, d);
    return r;
  }
  function patchArts(items) {
    const rows = el.ql.children;
    if (rows.length !== items.length) return;
    for (let i = 0; i < items.length; i++) {
      const art = items[i].art;
      if (!art) continue;
      const rowEl = rows[i];
      const existingPh = rowEl.firstElementChild;
      if (existingPh && existingPh.classList.contains('ph')) {
        const title = items[i].title;
        const ph = () => { const d = document.createElement('div'); d.className = 'ph'; d.textContent = ([...(title || '?')][0] || '?').toUpperCase(); return d; };
        existingPh.replaceWith(makeImgEl(art, ph));
      }
    }
  }
  function sideMsg(text) {
    el.qfilter.classList.remove('show');
    el.ql.textContent = '';
    const d = document.createElement('div'); d.className = 'qe'; d.textContent = text; el.ql.appendChild(d);
  }
  function filterSideRows() {
    for (const r of el.ql.querySelectorAll('.qi')) {
      if (!qQuery) { r.style.display = ''; continue; }
      const txt = r.textContent.toLowerCase();
      r.style.display = txt.includes(qQuery) ? '' : 'none';
    }
  }
  function setFilterVisibility(count) {
    const show = count >= 10;
    el.qfilter.classList.toggle('show', show);
    if (!show && qQuery) { qQuery = ''; el.qfilter.value = ''; }
    else if (show) filterSideRows();
  }
  function renderSide(force) {
    if (!qOpen || !root) return;
    if (sView === 'queue') renderQueue(force); else if (sView === 'lists') renderLists(force); else renderSongs(force);
  }
  function syncSide() {
    root.classList.toggle('qopen', qOpen);
    root.classList.toggle('sview', qOpen && sView === 'songs');
    const on = (sel, v) => { const e = q(sel); if (e) e.classList.toggle('on', v); };
    on('.topbar [data-act="queue"]', qOpen && sView === 'queue');
    on('.acts [data-act="queue"]', qOpen && sView === 'queue');
    on('.acts [data-act="lists"]', qOpen && sView !== 'queue');
    on('.tabs [data-act="tab-queue"]', sView === 'queue');
    on('.tabs [data-act="tab-lists"]', sView !== 'queue');
  }
  function openSide(view) {
    sView = view; qOpen = true; qSig = ''; qQuery = ''; el.qfilter.value = '';
    if (view !== 'songs') sList = null;
    syncSide();
    if (view === 'queue') ensureQueueReady();
    if (view === 'lists') ensureGuideLists();
    renderSide(true);
    showUI();
  }
  function closeSide() { qOpen = false; syncSide(); }
  const toggleQueue = () => (qOpen && sView === 'queue' ? closeSide() : openSide('queue'));
  const toggleLists = () => (qOpen && sView !== 'queue' ? closeSide() : openSide('lists'));

  const normQueueTitle = (s) => (s || '').replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').toLowerCase().replace(/\s+/g, ' ').trim();
  const isPlayerPageOpen = () => {
    const app = document.querySelector('ytmusic-app');
    if (app && app.hasAttribute('player-page-open_')) return true;
    const pp = document.querySelector('ytmusic-player-page');
    if (!pp) return false;
    if (pp.hasAttribute('player-page-open_')) return true;
    const r = pp.getBoundingClientRect();
    return r.height > 100 && r.top < innerHeight - 80 && getComputedStyle(pp).visibility !== 'hidden';
  };
  async function ensureQueueReady() {
    if (queueLoading) return;
    const first = document.querySelector('ytmusic-player-page ytmusic-player-queue ytmusic-player-queue-item, ytmusic-player-queue ytmusic-player-queue-item');
    if (isPlayerPageOpen() && first && first.getBoundingClientRect().height > 0) return;
    const tog = document.querySelector('ytmusic-player-bar .toggle-player-page-button, ytmusic-player-bar button[aria-label*="player page" i]');
    if (!tog) return;
    queueLoading = true;
    try {
      if (!isPlayerPageOpen()) {
        tog.click();
        weOpenedPlayer = true;
      }
      await waitFor(() => {
        const it = document.querySelector('ytmusic-player-page ytmusic-player-queue ytmusic-player-queue-item, ytmusic-player-queue ytmusic-player-queue-item');
        return it && it.getBoundingClientRect().height > 0 ? it : null;
      }, 1800);
      await sleep(120);
      if (open && qOpen && sView === 'queue') { warmKey = ''; qSig = ''; renderSide(true); }
    } finally { queueLoading = false; }
  }

  function readQueue() {
    const queues = $$('ytmusic-player-queue');
    const qRoot = queues.find((x) => x.closest('ytmusic-player-page')) || queues[0];
    const scoped = qRoot ? $$('#contents > ytmusic-player-queue-item, #automix-contents > ytmusic-player-queue-item', qRoot) : [];
    const nodes = scoped.length ? scoped : (qRoot ? $$('ytmusic-player-queue-item', qRoot) : $$('ytmusic-player-queue-item'));
    const curTitle = track ? normQueueTitle(track.title) : '';
    const curArtist = track ? normQueueTitle(track.artist) : '';

    const rows = nodes.map((node) => {
      const tx = (s) => { const n = node.querySelector(s); return n ? n.textContent.replace(/\s+/g, ' ').trim() : ''; };
      let artist = '';
      const by = node.querySelector('.byline');
      if (by) { const c = by.cloneNode(true); c.querySelectorAll('ytmusic-badge,[class*="badge"]').forEach((x) => x.remove()); artist = c.textContent.replace(/\s+/g, ' ').trim().split('\u2022')[0].trim(); }
      const title = tx('.song-title');
      let art = thumbUrl(node);
      if (!art && track && track.art && curTitle && normQueueTitle(title) === curTitle) art = track.art;
      const isSel = node.hasAttribute('selected') || !!node.querySelector('[play-button-state="playing"],[play-button-state="paused"],[state="playing"],[state="paused"]');
      return { el: node, title, artist, dur: tx('.duration'), art, cur: isSel };
    }).filter((x) => x.title);

    if (curTitle && rows.length) {
      const marked = rows.find((x) => x.cur);
      if (!marked || normQueueTitle(marked.title) !== curTitle) {
        rows.forEach((x) => (x.cur = false));
        const a0 = curArtist.split(',')[0].trim();
        const match = rows.find((x) => normQueueTitle(x.title) === curTitle && (!a0 || normQueueTitle(x.artist).includes(a0) || a0.includes(normQueueTitle(x.artist))))
          || rows.find((x) => normQueueTitle(x.title) === curTitle);
        if (match) match.cur = true;
      }
    }
    return rows;
  }
  function renderQueue(force) {
    const items = readQueue();
    const sig = 'Q' + items.map((x) => `${x.title}|${x.artist}|${x.cur ? 1 : 0}`).join('\n');
    if (!force && sig === qSig) { patchArts(items); return; }
    qSig = sig;
    const list = el.ql, curKey = (items.find((x) => x.cur) || {}).title || '';
    const keep = !force && curKey === qCur, st = list.scrollTop;
    qCur = curKey;
    if (!items.length) {
      sideMsg(queueLoading ? 'Loading Up Next\u2026' : 'Nothing in the queue yet. Play a track or open the YouTube Music player once so it can load it.');
      return;
    }
    list.textContent = '';
    let curRow = null;
    const frag = document.createDocumentFragment();
    items.forEach((it, i) => {
      const r = row('qi' + (it.cur ? ' cur' : ''), { i }, { title: it.title, sub: it.artist, right: it.dur, art: it.art, isCur: it.cur });
      frag.appendChild(r);
      if (it.cur) curRow = r;
    });
    list.appendChild(frag);
    setFilterVisibility(items.length);
    list.scrollTop = keep ? st : (curRow ? Math.max(0, curRow.offsetTop - 6) : 0);
    warmOnce('Q' + items.map((x) => x.title).join('|'), items.map((x) => x.el));
  }
  function playQueueItem(i) {
    const it = readQueue()[i];
    if (!it || it.cur) return;
    startRow(it.el);
    setTimeout(() => { poll(); renderSide(true); }, 450);
  }
  function startRow(node) {
    const pb = node.querySelector('ytmusic-play-button-renderer #button, ytmusic-play-button-renderer button, ytmusic-play-button-renderer, #play-button, .play-button')
      || (node.shadowRoot && node.shadowRoot.querySelector('ytmusic-play-button-renderer, #play-button, button'));
    if (pb) press(pb); else node.dispatchEvent(new MouseEvent('dblclick', { bubbles: true, composed: true }));
  }

  function extractListId(href) {
    if (!href) return '';
    const ml = /[?&]list=([^&]+)/.exec(href);
    if (ml && !/watch\?/.test(href)) return ml[1];
    const mb = /\/?browse\/(VL[^/?#]+)/.exec(href);
    if (mb) return mb[1].slice(2);
    return '';
  }
  function readLists() {
    const seen = new Set(), out = [];
    const NAV = /^(home|samples|explore|library|upgrade|new playlist|create playlist|podcasts|history|downloads)$/i;
    const guideRoots = $$('ytmusic-guide-renderer, tp-yt-app-drawer');
    const sections = deepAll(guideRoots, 'ytmusic-guide-section-renderer');
    const entries = sections.length > 1
      ? sections.slice(1).flatMap((sec) => deepAll([sec], 'ytmusic-guide-entry-renderer'))
      : deepAll(guideRoots.length ? guideRoots : [document], 'ytmusic-guide-entry-renderer');

    const pickChild = (node, sels) => {
      for (const s of sels) {
        const hit = node.querySelector(s) || (node.shadowRoot && node.shadowRoot.querySelector(s));
        if (hit) return hit;
      }
      return null;
    };

    entries.forEach((entry) => {
      const a = pickChild(entry, ['a[href]']);
      const href = (a && a.getAttribute('href')) || '';
      const id = extractListId(href);
      const tn = pickChild(entry, ['.title', 'yt-formatted-string.title', '#title', 'yt-formatted-string']);
      const sn = pickChild(entry, ['.subtitle', 'yt-formatted-string.subtitle', '#subtitle']);
      const name = (tn ? labelOf(tn) : '') || (a ? labelOf(a) : '') || labelOf(entry);
      const sub = sn ? labelOf(sn) : '';
      if (!name || NAV.test(name)) return;
      if (!id && sections.length <= 1 && !sub && !pickChild(entry, ['ytmusic-play-button-renderer'])) return;
      const key = id || ('n:' + name.toLowerCase());
      if (seen.has(key)) return;
      seen.add(key);
      const clickEl = a || pickChild(entry, ['tp-yt-paper-item', 'button', '[role="link"]']) || entry;
      out.push({ a: clickEl, entry, id, name, sub, art: thumbUrl(entry) });
    });

    if (!out.length) {
      deepAll(guideRoots, 'a[href]').forEach((a) => {
        const id = extractListId(a.getAttribute('href') || '');
        if (!id || seen.has(id)) return;
        const entry = (a.closest && a.closest('ytmusic-guide-entry-renderer')) || a;
        const tn = pickChild(entry, ['.title', 'yt-formatted-string.title', 'yt-formatted-string']);
        const sn = pickChild(entry, ['.subtitle', 'yt-formatted-string.subtitle']);
        const name = (tn ? labelOf(tn) : '') || labelOf(a) || 'Playlist';
        if (NAV.test(name)) return;
        seen.add(id);
        out.push({ a, entry, id, name, sub: sn ? labelOf(sn) : '', art: thumbUrl(entry) });
      });
    }
    return out;
  }
  const isGuideOpen = () => {
    const gd = document.querySelector('ytmusic-app tp-yt-app-drawer#guide, tp-yt-app-drawer#guide, ytmusic-guide-renderer');
    if (gd) {
      const r = gd.getBoundingClientRect();
      if (r.width > 120 && r.right > 120 && getComputedStyle(gd).visibility !== 'hidden') return true;
    }
    return !!document.querySelector('tp-yt-app-drawer[opened], ytmusic-app[guide-opened], ytmusic-app[is-guide-opened]');
  };
  async function ensureGuideLists() {
    if (guideLoading || readLists().length) return;
    const btn = document.querySelector('ytmusic-nav-bar #guide-button button, ytmusic-nav-bar #guide-button, #guide-button button, #guide-button, tp-yt-paper-icon-button.guide-icon, ytmusic-nav-bar button[aria-label*="guide" i], ytmusic-nav-bar button[aria-label*="menu" i]');
    if (!btn) return;
    guideLoading = true;
    qSig = '';
    renderSide(true);
    const wasOpen = isGuideOpen();
    quiet(true);
    try {
      if (!wasOpen) btn.click();
      await waitFor(() => readLists(), 2500);
      if (!wasOpen && isGuideOpen()) btn.click();
    } catch (_) { /* ignore */ } finally {
      guideLoading = false;
      setTimeout(() => { if (!el.pl.classList.contains('show')) quiet(false); }, 250);
      if (open && qOpen && sView === 'lists') { qSig = ''; renderSide(true); }
    }
  }
  function renderLists(force) {
    const items = readLists();
    const sig = 'L' + (guideLoading ? '1' : '0') + items.map((x) => `${x.id}|${x.name}`).join('\n');
    if (!force && sig === qSig) { patchArts(items); return; }
    qSig = sig; qLists = items;
    const list = el.ql, st = list.scrollTop;
    if (!items.length) {
      sideMsg(guideLoading ? 'Loading your playlists\u2026' : 'Couldn\u2019t find your playlists. Open YouTube Music\u2019s left menu (the \u2630 button) once so it loads them, then reopen this.');
      return;
    }
    list.textContent = '';
    const frag = document.createDocumentFragment();
    items.forEach((it, l) => frag.appendChild(row('qi', { l }, { title: it.name, sub: it.sub || 'Playlist', art: it.art })));
    list.appendChild(frag);
    setFilterVisibility(items.length);
    list.scrollTop = force ? 0 : st;
    warmOnce('L' + items.map((x) => x.id || x.name).join('|'), items.map((x) => x.entry || x.a));
  }
  function openList(l) {
    const it = qLists[l];
    if (!it) return;
    sList = { id: it.id, name: it.name, fromHref: location.href }; sNavAt = performance.now();
    q('.qsn').textContent = it.name;
    sView = 'songs'; qSig = ''; qQuery = ''; el.qfilter.value = '';
    syncSide(); sideMsg('Loading songs\u2026');
    press(it.a);
    setTimeout(() => {
      if (sList && sList.name === it.name && !isOnPlaylistPage() && it.entry && it.entry !== it.a) {
        it.entry.click();
      }
    }, 220);
  }
  function isOnPlaylistPage() {
    if (!sList) return false;
    if (sList.id && decodeURIComponent(location.href).includes(sList.id)) return true;
    const hdr = document.querySelector('ytmusic-detail-header-renderer .title, ytmusic-responsive-header-renderer .title, ytmusic-editable-playlist-detail-header-renderer .title, ytmusic-detail-header-renderer yt-formatted-string.title');
    if (hdr && labelOf(hdr) === sList.name) return true;
    return /[?&]list=|\/browse\/VL|\/playlist/.test(location.href) && location.href !== sList.fromHref;
  }
  function readSongs() {
    const sel = 'ytmusic-playlist-shelf-renderer ytmusic-responsive-list-item-renderer,ytmusic-responsive-list-item-renderer';
    let els = $$('ytmusic-playlist-shelf-renderer ytmusic-responsive-list-item-renderer');
    if (!els.length) els = $$(sel);
    return els.map((node) => {
      const tn = node.querySelector('.title-column .title,yt-formatted-string.title,.title');
      const title = tn ? labelOf(tn) : '';
      const sc = node.querySelector('.secondary-flex-columns .flex-column,.secondary-flex-columns yt-formatted-string,.secondary-flex-columns');
      const artist = sc ? labelOf(sc).split('\u2022')[0].trim() : '';
      const fc = node.querySelector('.fixed-columns');
      const dm = fc && /\d+(?::\d{2}){1,2}/.exec(fc.textContent);
      return { el: node, title, artist, dur: dm ? dm[0] : '', art: thumbUrl(node) };
    }).filter((x) => x.title);
  }
  function renderSongs(force) {
    if (!sList) return;
    const onPage = isOnPlaylistPage();
    const rows = onPage ? readSongs() : [];
    if (!rows.length) {
      const late = performance.now() - sNavAt > 9000;
      const sig = 'S0' + late;
      if (!force && sig === qSig) return;
      qSig = sig;
      sideMsg(late ? 'Couldn\u2019t read the songs of this playlist from YouTube Music.' : 'Loading songs\u2026');
      return;
    }
    const sig = 'S' + rows.map((x) => `${x.title}|${x.artist}`).join('\n');
    if (!force && sig === qSig) { patchArts(rows); return; }
    const keep = qSig.startsWith('S') && qSig !== 'S0false' && qSig !== 'S0true';
    qSig = sig;
    const list = el.ql, st = list.scrollTop;
    list.textContent = '';
    const frag = document.createDocumentFragment();
    rows.forEach((it, s) => frag.appendChild(row('qi', { s }, { title: it.title, sub: it.artist, right: it.dur, art: it.art })));
    list.appendChild(frag);
    setFilterVisibility(rows.length);
    list.scrollTop = keep ? st : 0;
    warmOnce('S' + (sList.id || sList.name) + '|' + rows.length, rows.map((x) => x.el));
  }
  function playSong(s) {
    if (!isOnPlaylistPage()) return;
    const it = readSongs()[s];
    if (!it) return;
    startRow(it.el);
    setTimeout(() => { poll(); openSide('queue'); }, 900);
  }

  // Save to playlist
  const quiet = (on) => document.documentElement.classList.toggle('cadence-quiet', on);
  const MENU_ITEMS = 'ytmusic-menu-popup-renderer ytmusic-menu-service-item-renderer,ytmusic-menu-popup-renderer ytmusic-menu-navigation-item-renderer,ytmusic-menu-popup-renderer ytmusic-toggle-menu-service-item-renderer,ytmusic-menu-popup-renderer tp-yt-paper-item,tp-yt-iron-dropdown ytmusic-menu-service-item-renderer';
  const OPT_SELS = ['ytmusic-add-to-playlist-renderer ytmusic-playlist-add-to-option-renderer', 'ytmusic-add-to-playlist-renderer [role="listitem"]', 'ytmusic-add-to-playlist-renderer tp-yt-paper-item', 'ytmusic-playlist-add-to-option-renderer'];
  const optEls = () => { for (const s of OPT_SELS) { const l = $$(s); if (l.length) return l; } return []; };
  const findSaveItem = () => $$(MENU_ITEMS).filter((e) => /playlist/i.test(e.textContent) && !/new playlist/i.test(e.textContent)).sort((a, b) => a.textContent.length - b.textContent.length)[0] || null;
  function dismissYT() {
    synth = true;
    try {
      const t = document.querySelector('ytmusic-add-to-playlist-renderer') || document.querySelector('ytmusic-popup-container') || document.body;
      for (const type of ['keydown', 'keyup']) t.dispatchEvent(new KeyboardEvent(type, { key: 'Escape', code: 'Escape', keyCode: 27, which: 27, bubbles: true, composed: true, cancelable: true }));
    } catch (_) {}
    synth = false;
    const bd = document.querySelector('tp-yt-iron-overlay-backdrop.opened');
    if (bd) bd.click();
  }
  function plMsg(text, native) {
    const m = q('.plm'); m.textContent = text;
    if (native) {
      const b = document.createElement('button'); b.className = 'plnat'; b.dataset.act = 'pl-native';
      b.textContent = 'Close Cadence and use YouTube Music\u2019s own menu'; m.appendChild(document.createElement('br')); m.appendChild(b);
    }
    m.style.display = text ? 'block' : 'none';
  }
  function isPlChecked(node) {
    if (!node) return false;
    const cs = (node.getAttribute('contains-selected') || '').toUpperCase();
    if (cs === 'ALL' || cs === 'SOME') return true;
    if (node.getAttribute('aria-checked') === 'true' || node.getAttribute('aria-pressed') === 'true') return true;
    if (node.hasAttribute('checked') || node.hasAttribute('selected')) return true;
    const qSel = '[aria-checked="true"],[checked],[aria-pressed="true"],[selected],[contains-selected="ALL"],yt-icon[icon*="check" i]:not([hidden])';
    return !!(node.querySelector(qSel) || (node.shadowRoot && node.shadowRoot.querySelector(qSel)));
  }
  function pickPlTarget(node) {
    const order = ['tp-yt-paper-checkbox', '[role="checkbox"]', 'button#button', '#button', 'tp-yt-paper-item', '#checkbox', 'button', 'a'];
    for (const s of order) {
      const hit = node.querySelector(s) || (node.shadowRoot && node.shadowRoot.querySelector(s));
      if (hit) return hit;
    }
    return node;
  }
  function readToastText() {
    const ts = $$('tp-yt-paper-toast[opened], ytmusic-toast-renderer[opened], yt-notification-action-renderer, tp-yt-paper-toast');
    for (const t of ts) {
      if (t.hasAttribute('opened') || (t.getBoundingClientRect && t.getBoundingClientRect().height > 0)) {
        const txt = labelOf(t);
        if (txt) return txt;
      }
    }
    return '';
  }
  function plOptionTitle(node) {
    const picks = ['#title', '.title', '#label', 'yt-formatted-string.title', 'yt-formatted-string'];
    for (const s of picks) {
      const el0 = node.querySelector(s) || (node.shadowRoot && node.shadowRoot.querySelector(s));
      if (el0) {
        const txt = labelOf(el0);
        if (txt) return txt;
      }
    }
    return (node.getAttribute('aria-label') || labelOf(node) || '').trim();
  }
  function readPl() {
    plOpts = optEls().map((node) => ({
      el: node,
      title: plOptionTitle(node),
      on: isPlChecked(node)
    })).filter((o) => o.title);
    const list = q('.pll'); list.textContent = '';
    plOpts.forEach((o, i) => {
      const b = document.createElement('button'); b.className = 'pli' + (o.on ? ' on' : ''); b.dataset.i = i;
      const n = document.createElement('span'); n.textContent = o.title;
      const c = document.createElement('i'); c.innerHTML = I.check;
      b.append(n, c); list.appendChild(b);
    });
    return plOpts.length;
  }
  async function togglePl(i) {
    if (plToggling) return;
    const o = plOpts[i];
    if (!o || !o.el.isConnected) return;
    plToggling = true;
    const wasOn = o.on;
    const prevToast = readToastText();
    const btn = q(`.pll .pli[data-i="${i}"]`);
    if (btn) btn.classList.toggle('on', !wasOn);
    try {
      const target = pickPlTarget(o.el);
      // Use a single native click when targeting a button/checkbox/item so Polymer on-tap + on-click never double-toggle
      if (target !== o.el && typeof target.click === 'function') target.click();
      else press(target);

      let settled = false;
      const end = performance.now() + 2400;
      while (performance.now() < end) {
        await sleep(90);
        if (!optEls().length) {
          settled = true;
          plMsg(`Saved to \u201C${o.title}\u201D`);
          setTimeout(() => { if (el.pl.classList.contains('show')) closePicker(); }, 450);
          break;
        }
        if (o.el.isConnected && isPlChecked(o.el) !== wasOn) {
          settled = true;
          readPl();
          break;
        }
        const toast = readToastText();
        if (toast && toast !== prevToast && /(saved|added|removed|playlist|already)/i.test(toast)) {
          settled = true;
          plMsg(toast);
          if (!/removed/i.test(toast) && btn) btn.classList.add('on');
          setTimeout(() => { if (el.pl.classList.contains('show')) closePicker(); }, 650);
          break;
        }
      }
      if (!settled && optEls().length) {
        readPl();
        if (o.el.isConnected && isPlChecked(o.el) === wasOn) {
          plMsg(`YouTube Music didn\u2019t confirm \u201C${o.title}\u201D.`, true);
        }
      }
    } finally { plToggling = false; }
  }
  async function openPicker() {
    if (plBusy || !open || !el.title.textContent) return;
    closeModals(); togglePanel(false);
    plBusy = true;
    q('.pll').textContent = ''; plOpts = [];
    plMsg('Loading your playlists\u2026');
    el.pl.classList.add('show');
    quiet(true);
    let stage = 'menu button', seen = '';
    try {
      if (document.querySelector('ytmusic-menu-popup-renderer, ytmusic-add-to-playlist-renderer')) {
        dismissYT();
        await sleep(120);
      }
      const trig = barFind(MENU);
      if (!trig) throw new Error(stage);
      trig.click();
      stage = 'Save to playlist item';
      const item = await waitFor(findSaveItem, 3000);
      if (!item) { seen = $$(MENU_ITEMS).map(labelOf).filter(Boolean).slice(0, 8).join(' \u00B7 '); throw new Error(stage); }
      press(item);
      stage = 'playlist list';
      const n = await waitFor(() => { readPl(); return plOpts; }, 5000);
      if (!n) throw new Error(stage);
      plMsg('');
    } catch (_) {
      dismissYT();
      plMsg(`Couldn\u2019t read your playlists from YouTube Music (it stopped at the ${stage}${seen ? '; the menu had: ' + seen : ''}).`, true);
    }
    plBusy = false;
  }
  function closePicker() {
    if (!el.pl.classList.contains('show')) return;
    el.pl.classList.remove('show');
    dismissYT();
    setTimeout(() => quiet(false), 500);
  }
  function nativeSave() {
    el.pl.classList.remove('show');
    quiet(false); dismissYT();
    closeOverlay();
    setTimeout(() => { const t = barFind(MENU); if (t) t.click(); }, 450);
  }

  // ---------- reading the player ----------
  function readTrack() {
    const bar = document.querySelector('ytmusic-player-bar');
    const ms = navigator.mediaSession && navigator.mediaSession.metadata;
    const txt = (s) => ((bar && bar.querySelector(s) && bar.querySelector(s).textContent) || '').trim();
    const title = txt('.title') || (ms && ms.title) || '';
    let artist = '', album = '';
    const by = bar && bar.querySelector('.byline');
    if (by) {
      const links = [...by.querySelectorAll('a')];
      const alb = links.find((a) => /browse\/MPREb/.test(a.getAttribute('href') || ''));
      if (alb) album = alb.textContent.trim();
      artist = links.filter((a) => a !== alb).map((a) => a.textContent.trim()).join(', ');
      if (!artist) { const parts = by.textContent.split('\u2022').map((s) => s.trim()); artist = parts[0] || ''; album = album || parts[1] || ''; }
    }
    if (!artist && ms) artist = ms.artist || '';
    if (!album && ms) album = ms.album || '';
    const img = bar && bar.querySelector('img.image');
    let art = (img && img.src && !/^data:/i.test(img.src)) ? img.src : '';
    if (!art && ms && ms.artwork && ms.artwork.length) art = ms.artwork[ms.artwork.length - 1].src;
    if (/^data:/i.test(art)) art = '';
    const ad = /^advertisement$/i.test(title) || !!document.querySelector('.ad-showing');
    const ti = bar && bar.querySelector('.time-info');
    const tm = ti && /\/\s*(?:(\d+):)?(\d+):(\d{2})\s*$/.exec(ti.textContent.trim());
    const dur = tm ? (+(tm[1] || 0)) * 3600 + (+tm[2]) * 60 + (+tm[3]) : 0;
    return { title, artist, album, art, ad, dur };
  }
  function hiRes(u) {
    if (/googleusercontent\.com|ggpht\.com/.test(u)) return u.replace(/=[wsh]\d+[^?#]*$/, '=w1000-h1000-l90-rj');
    if (/i\.ytimg\.com\/vi(?:_webp)?\//.test(u)) {
      return u.split('?')[0].replace(/\/(default|mqdefault|hqdefault|sddefault)\.(jpg|webp)/, '/maxresdefault.$2');
    }
    return u;
  }
  function artKey(u) { return /googleusercontent\.com|ggpht\.com/.test(u) ? u.split('=')[0] : u.split('?')[0]; }
  function poll() {
    if (!open) return;
    const t = readTrack();
    const key = t.title ? `${t.title}|${t.artist}|${t.album}` : '';
    if (key !== trackKey) {
      const now = performance.now();
      if (!pending || pending.key !== key) { pending = { key, at: now }; setTimeout(poll, 28); return; }
      if (now - pending.at < 20) { setTimeout(poll, 16); return; }
      pending = null; trackKey = key; track = t; onTrack(t);
    } else {
      pending = null;
      if (track && t.art && t.art !== track.art) { track.art = t.art; loadArt(track, tok); }
    }
  }
  const VEV = ['loadstart', 'emptied', 'loadedmetadata', 'durationchange', 'playing'];
  const onVid = () => { vAt = 0; schedulePoll(); };
  const schedulePoll = () => { if (!pollSoon) pollSoon = setTimeout(() => { pollSoon = 0; poll(); }, 20); };
  function watch() {
    unwatch();
    const bar = document.querySelector('ytmusic-player-bar');
    if (bar) {
      mo = new MutationObserver(schedulePoll);
      mo.observe(bar, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['src', 'title', 'like-status', 'repeat-mode', 'shuffle-on'] });
    }
    vidRefs = [...document.querySelectorAll('video')];
    vidRefs.forEach((v) => VEV.forEach((e) => v.addEventListener(e, onVid)));
  }
  function unwatch() {
    if (mo) { mo.disconnect(); mo = null; }
    vidRefs.forEach((v) => VEV.forEach((e) => v.removeEventListener(e, onVid)));
    vidRefs = [];
    clearTimeout(pollSoon); pollSoon = 0; pending = null;
  }

  // ---------- track change ----------
  function restart(node, cls) { node.classList.remove(cls); void node.offsetWidth; node.classList.add(cls); }
  function fit(box) {
    box.classList.remove('run');
    const inner = box.firstElementChild;
    if (!inner) return;
    requestAnimationFrame(() => {
      const over = inner.scrollWidth - box.clientWidth;
      if (over > 2) {
        inner.style.setProperty('--dist', `-${over + 24}px`);
        inner.style.setProperty('--dur', `${Math.max(5, over / 35 + 4)}s`);
        box.classList.add('run');
      }
    });
  }
  function setText(t) {
    el.title.textContent = t.title;
    el.artist.textContent = t.artist;
    el.album.textContent = t.album || '';
    el.alWrap.classList.toggle('empty-al', !t.album);
    restart(q('.meta'), 'swap');
    sh.querySelectorAll('.mq').forEach(fit);
    syncPiP();
  }
  async function ask(m) { try { return await chrome.runtime.sendMessage(m); } catch (_) { return null; } }

  function onTrack(t) {
    const my = ++tok;
    vAt = 0;
    barPos = NaN; barAt = 0;
    activeGenre = '';
    lmResults = []; if (el.lml) el.lml.textContent = '';
    lyrHold = 0; lyrScrollOff = 0;
    el.lyrics.classList.remove('scrolling');
    el.syncPill.classList.remove('show');
    root.classList.toggle('nothing', !t.title);
    idx = -2; activeWord = -1;
    if (!t.title) { setLyricsNone('', false); return; }
    setText(t);

    if (t.art) {
      if (artKey(t.art) !== artShownKey) { el.art.classList.add('out'); el.artHi.classList.remove('on'); loadArt(t, my); }
    } else {
      artShownKey = '';
      el.artImg.removeAttribute('src');
      el.artHi.removeAttribute('src');
      el.artHi.classList.remove('on');
      el.artbg.style.backgroundImage = '';
      el.art.classList.remove('out');
      el.art.classList.add('noart');
    }

    setTimeout(() => {
      if (my !== tok) return;
      const cur = readTrack();
      if (cur.art && artKey(cur.art) !== artShownKey) { track.art = cur.art; loadArt(track, my); }
    }, 700);

    if (t.ad) { setLyricsNone('', true); return; }
    loadTrackOffset(lk(t.title, t.artist)).then((v) => { if (my === tok) setOffsetUI(v); });
    if (S.lyricStyle === 'auto') fetchGenre(t, my); else applyLyricStyle();

    setLyricsNone('Loading lyrics\u2026', false);
    fetchLyrics(t, my);
    setTimeout(() => { if (my === tok) prefetchNext(); }, 1500);
  }

  async function fetchGenre(t, my) {
    const key = lk(t.title, t.artist);
    let p = genreCache.get(key);
    if (!p) {
      p = ask({ type: 'genre', key, title: t.title, artist: t.artist }).then((r) => (r && r.genre) || '');
      genreCache.set(key, p);
      if (genreCache.size > 40) genreCache.delete(genreCache.keys().next().value);
    }
    const g = await p;
    if (my !== tok) return;
    activeGenre = g;
    applyLyricStyle();
  }

  function decodeImg(data) {
    if (!data) return Promise.resolve(null);
    const im = new Image();
    im.src = data;
    return (typeof im.decode === 'function' ? im.decode() : Promise.resolve()).then(() => data, () => data);
  }
  function getArt(u) {
    const k = artKey(u);
    let e = artCache.get(k);
    if (!e) {
      const hiU = hiRes(u);
      const hi = ask({ type: 'art', urls: hiU !== u ? [hiU, u] : [u] }).then(decodeImg);
      const smallRaw = hiU !== u ? ask({ type: 'art', urls: [u] }) : hi;
      const small = smallRaw.then(async (d) => (d ? { data: await decodeImg(d), pal: await self.CadencePalette.fromImage(d).catch(() => null) } : null));
      e = { hi, small };
      artCache.set(k, e);
      hi.then((d) => { if (!d) artCache.delete(k); });
      if (artCache.size > 28) artCache.delete(artCache.keys().next().value);
    }
    return e;
  }
  function loadArt(t, my) {
    if (!t.art) return;
    const art = el.art, img = el.artImg, hiImg = el.artHi;
    const k = artKey(t.art);
    if (k === artShownKey) { art.classList.remove('out'); return; }
    const e = getArt(t.art);
    let shown = false, hiDone = false, palDone = false;
    const showBase = (data) => {
      if (!data) return;
      img.src = data;
      el.artbg.style.backgroundImage = `url("${data}")`;
      if (!shown) { shown = true; artShownKey = k; art.classList.remove('out', 'noart'); restart(art, 'swap'); }
    syncPiP();
    };
    const applyPal = (p) => {
      if (my !== tok || !p || palDone) return;
      palDone = true;
      if (bg) bg.setColors(p.colors);
      art.style.setProperty('--glow', `rgba(${p.glow.join(',')},.42)`);
      if (p.accent) { accentRGB = p.accent.join(','); root.style.setProperty('--accent', accentRGB); }
      syncPiP();
    };
    e.small.then((r) => {
      if (my !== tok || !r) return;
      if (!hiDone) showBase(r.data);
      else if (r.data) el.artbg.style.backgroundImage = `url("${r.data}")`;
      applyPal(r.pal);
    });
    e.hi.then((d) => {
      if (my !== tok) return;
      if (!d) { if (!shown) { art.classList.remove('out'); art.classList.add('noart'); } return; }
      hiDone = true;
      if (!shown) {
        showBase(d);
      } else {
        hiImg.src = d;
        hiImg.classList.add('on');
        syncPiP();
      }
      e.small.then((r) => { if (!(r && r.pal) && !palDone) self.CadencePalette.fromImage(d).then(applyPal).catch(() => {}); });
    });
  }

  function prefetchNext() {
    try {
      const items = [...document.querySelectorAll('ytmusic-player-queue-item')];
      const i = items.findIndex((x) => x.hasAttribute('selected'));
      for (const offset of [1, 2]) {
        const nx = i >= 0 ? items[i + offset] : null;
        if (!nx) continue;
        if (offset === 1) {
          const tx = (s) => ((nx.querySelector(s) || {}).textContent || '').trim();
          const title = tx('.song-title'), artist = tx('.byline').split('\u2022')[0].trim();
          const m = /(?:(\d+):)?(\d+):(\d{2})/.exec(tx('.duration'));
          const dur = m ? (+(m[1] || 0)) * 3600 + (+m[2]) * 60 + (+m[3]) : 0;
          if (title && artist) {
            getLyrics({ title, artist, album: '', dur }).then((r) => {
              if (S.lyricTrans !== 'off' && S.lyricTrans !== 'romanize' && r && r.found) {
                const lines = r.synced ? parseLRC(r.synced).map((l) => l.text) : (r.plain ? r.plain.split(/\r?\n/) : []);
                if (lines.length) ask({ type: 'translate', key: lk(title, artist), lines, target: S.lyricTrans });
              }
            });
          }
        }
        const img = nx.querySelector('img');
        if (img && /^https?:/.test(img.src)) getArt(img.src);
      }
    } catch (_) { /* optional */ }
  }

  // ---------- lyrics + enhanced LRC + timing offset + search modal ----------
  function parseTimestamp(m1, m2) {
    return +m1 * 60 + parseFloat(m2.replace(':', '.'));
  }
  function parseWords(rawText, lineTime, offsetSec) {
    const wre = /<(\d{1,3}):(\d{2}(?:[.:]\d{1,3})?)>/g;
    if (!wre.test(rawText)) return null;
    wre.lastIndex = 0;
    const words = [];
    let lastIdx = 0, curT = lineTime, m;
    while ((m = wre.exec(rawText))) {
      const chunk = rawText.slice(lastIdx, m.index);
      if (chunk) words.push({ t: curT, text: chunk });
      curT = Math.max(0, parseTimestamp(m[1], m[2]) + offsetSec);
      lastIdx = wre.lastIndex;
    }
    const tail = rawText.slice(lastIdx);
    if (tail) words.push({ t: curT, text: tail });
    return words.length ? words : null;
  }
  function parseLRC(s) {
    const offM = /\[offset:\s*([+-]?\d+)\s*\]/i.exec(s);
    const offsetSec = offM ? Math.max(-15, Math.min(15, parseInt(offM[1], 10) / 1000)) : 0;
    const out = [];
    for (const raw of s.split(/\r?\n/)) {
      const re = /\[(\d{1,3}):(\d{2}(?:[.:]\d{1,3})?)\]/g;
      let m, end = 0; const times = [];
      while ((m = re.exec(raw))) { times.push(Math.max(0, parseTimestamp(m[1], m[2]) + offsetSec)); end = re.lastIndex; }
      if (!times.length) continue;
      const body = raw.slice(end).trim();
      const plain = body.replace(/<\d{1,3}:\d{2}(?:[.:]\d{1,3})?>/g, '').replace(/\s+/g, ' ').trim();
      for (const t of times) {
        const words = body.includes('<') ? parseWords(body, t, offsetSec) : null;
        out.push({ t, text: plain, words });
      }
    }
    out.sort((a, b) => a.t - b.t);
    while (out.length && !out[out.length - 1].text) out.pop();
    return out;
  }
  function setLyricsNone(msg, showSearch) {
    lyr = { type: 'none', lines: [], els: [], wordRows: [] };
    if (showSearch !== undefined) root.classList.toggle('nolyrics', !!showSearch && !msg.startsWith('Loading'));
    el.lyrics.className = 'lyrics none';
    el.emptyMsg.textContent = msg;
    el.emptyBtn.style.display = showSearch && track && track.title && !track.ad ? 'inline-block' : 'none';
    el.lines.textContent = '';
  }
  const lk = (title, artist) => `${title}|${(artist || '').split('\u2022')[0].split(',')[0]}`.toLowerCase().trim();

  async function loadTrackOffset(key) {
    if (offCache.has(key)) return offCache.get(key);
    try {
      const sk = 'off:' + key;
      const got = (await chrome.storage.local.get(sk))[sk];
      const v = typeof got === 'number' && isFinite(got) ? got : 0;
      offCache.set(key, v);
      return v;
    } catch (_) { return 0; }
  }
  function setOffsetUI(v) {
    lyrOffset = Math.round(v * 100) / 100;
    if (el.lmVal) el.lmVal.textContent = (lyrOffset >= 0 ? '+' : '') + lyrOffset.toFixed(2) + 's';
  }
  function setOffset(v) {
    v = Math.max(-10, Math.min(10, Math.round(v * 100) / 100));
    setOffsetUI(v);
    if (track && track.title) {
      const key = lk(track.title, track.artist);
      offCache.set(key, v);
      const sk = 'off:' + key;
      if (v === 0) chrome.storage.local.remove(sk).catch(() => {});
      else chrome.storage.local.set({ [sk]: v }).catch(() => {});
    }
    idx = -2; activeWord = -1;
  }
  const nudgeOffset = (d) => setOffset(lyrOffset + d);

  function getLyrics(t, force = false) {
    const key = lk(t.title, t.artist);
    let p = force ? null : lyrCache.get(key);
    if (!p) {
      const v = video();
      const duration = t.dur || (v && isFinite(v.duration) && v.duration > 0 ? v.duration : 0);
      p = ask({ type: 'lyrics', key, title: t.title, artist: t.artist, album: t.album, duration, force })
        .then((r) => r || { found: false, offline: true });
      lyrCache.set(key, p);
      p.then((r) => { if (r.offline) lyrCache.delete(key); });
      if (lyrCache.size > 40) lyrCache.delete(lyrCache.keys().next().value);
    }
    return p;
  }
  async function fetchLyrics(t, my, force = false) {
    const res = await getLyrics(t, force);
    if (my !== tok) return;
    renderLyrics(res || { found: false });
  }
  // ---------- Romanization, Translation & PiP Mini Player ----------
  const HANGUL_CHO = ['g','kk','n','d','tt','r','m','b','pp','s','ss','','j','jj','ch','k','t','p','h'];
  const HANGUL_JUNG = ['a','ae','ya','yae','eo','e','yeo','ye','o','wa','wae','oe','yo','u','wo','we','wi','yu','eu','ui','i'];
  const HANGUL_JONG = ['','k','k','ks','n','nj','nh','t','l','lk','lm','lb','ls','lt','lp','lh','m','p','ps','s','ss','ng','j','ch','k','t','p','h'];
  const CYR_MAP = {а:'a',б:'b',в:'v',г:'g',д:'d',е:'e',ё:'yo',ж:'zh',з:'z',и:'i',й:'y',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'kh',ц:'ts',ч:'ch',ш:'sh',щ:'shch',ъ:'',ы:'y',ь:'',э:'e',ю:'yu',я:'ya',і:'i',ї:'yi',є:'ye',ґ:'g'};
  const GRK_MAP = {α:'a',β:'v',γ:'g',δ:'d',ε:'e',ζ:'z',η:'i',θ:'th',ι:'i',κ:'k',λ:'l',μ:'m',ν:'n',ξ:'x',ο:'o',π:'p',ρ:'r',σ:'s',ς:'s',τ:'t',υ:'y',φ:'f',χ:'ch',ψ:'ps',ω:'o'};

  function romanizeLine(str) {
    if (!str) return '';
    let out = '', changed = false;
    for (const ch of str) {
      const code = ch.charCodeAt(0);
      if (code >= 0xAC00 && code <= 0xD7A3) {
        const s = code - 0xAC00;
        const jong = s % 28;
        const jung = ((s - jong) / 28) % 21;
        const cho = Math.floor(s / 588);
        out += HANGUL_CHO[cho] + HANGUL_JUNG[jung] + HANGUL_JONG[jong];
        changed = true;
      } else {
        const lo = ch.toLowerCase();
        const rep = CYR_MAP[lo] !== undefined ? CYR_MAP[lo] : GRK_MAP[lo];
        if (rep !== undefined) {
          out += ch !== lo && rep ? rep[0].toUpperCase() + rep.slice(1) : rep;
          changed = true;
        } else {
          out += ch;
        }
      }
    }
    return changed ? out.replace(/\s+/g, ' ').trim() : '';
  }

  function clearSubs() {
    if (!el.lines) return;
    el.lines.querySelectorAll('.lsub').forEach((n) => n.remove());
  }
  async function applyTranslations(mode) {
    const myTrans = ++transTok;
    appliedTrans = mode || 'off';
    clearSubs();
    if (!mode || mode === 'off' || lyr.type === 'none') {
      if (lyr.type === 'synced') applyIdx();
      return;
    }
    const my = tok;
    const rowEls = lyr.type === 'synced' ? lyr.els : [...el.lines.querySelectorAll('.line')];
    const rawTexts = lyr.type === 'synced' ? lyr.lines.map((l) => l.text) : rowEls.map((n) => n.textContent.trim());
    if (!rowEls.length) return;

    const attach = (subs) => {
      if (my !== tok || myTrans !== transTok || S.lyricTrans !== mode) return;
      clearSubs();
      rowEls.forEach((node, i) => {
        const txt = subs[i];
        if (!txt || node.classList.contains('interlude')) return;
        const s = document.createElement('span');
        s.className = 'lsub';
        s.textContent = txt;
        node.appendChild(s);
      });
      if (lyr.type === 'synced') applyIdx();
    };

    if (mode === 'romanize') {
      attach(rawTexts.map(romanizeLine));
      return;
    }
    const key = track && track.title ? lk(track.title, track.artist) : '';
    const firstNonEmpty = rawTexts.find((s) => s && s.trim()) || '';
    const tKey = `${key}|${mode}|${rawTexts.length}|${firstNonEmpty}`;
    let subs = transCache.get(tKey);
    if (!subs) {
      const r = await ask({ type: 'translate', key, lines: rawTexts, target: mode });
      if (my !== tok || myTrans !== transTok || S.lyricTrans !== mode || !r || !r.ok || !Array.isArray(r.lines)) return;
      subs = r.lines;
      transCache.set(tKey, subs);
      if (transCache.size > 24) transCache.delete(transCache.keys().next().value);
    }
    attach(subs);
  }

  function syncPiP() {
    if (!pipWin || pipWin.closed || !pipEls) return;
    pipEls.title.textContent = (track && track.title) || 'Nothing playing';
    pipEls.artist.textContent = (track && track.artist) || '';
    const artUrl = (el.artHi && el.artHi.classList.contains('on') && el.artHi.src) || (el.artImg && el.artImg.src) || '';
    if (artUrl) { pipEls.art.src = artUrl; pipEls.art.style.display = 'block'; }
    else pipEls.art.style.display = 'none';
    pipEls.play.innerHTML = playing ? I.pause : I.play;
    const curLine = lyr.type === 'synced' && idx >= 0 && lyr.lines[idx] ? (lyr.lines[idx].text || '\u266A') : '';
    pipEls.lyric.textContent = curLine;
    pipEls.root.style.setProperty('--acc', accentRGB);
  }
  async function togglePiP() {
    if (pipWin && !pipWin.closed) { pipWin.close(); pipWin = null; pipEls = null; return; }
    if (!window.documentPictureInPicture || typeof window.documentPictureInPicture.requestWindow !== 'function') return;
    try {
      pipWin = await window.documentPictureInPicture.requestWindow({ width: 390, height: 220 });
      const doc = pipWin.document;
      doc.head.innerHTML = `<style>
        *{box-sizing:border-box;margin:0}
        body{font-family:"SF Pro Display","Segoe UI",system-ui,sans-serif;background:#0c0c10;color:#fff;height:100vh;display:flex;align-items:center;padding:16px;overflow:hidden;
          background-image:radial-gradient(circle at 20% 20%,rgba(var(--acc,130,110,255),.28),transparent 70%)}
        .wrap{display:flex;gap:14px;align-items:center;width:100%}
        img{width:84px;height:84px;border-radius:10px;object-fit:cover;flex:none;background:rgba(255,255,255,.08);box-shadow:0 8px 24px rgba(0,0,0,.45)}
        .info{flex:1;min-width:0;display:flex;flex-direction:column;gap:4px}
        b{font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
        span{font-size:12px;opacity:.68;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
        .lyr{font-size:13px;font-weight:600;color:rgba(255,255,255,.92);margin-top:4px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-height:18px}
        .ctrl{display:flex;gap:10px;align-items:center;margin-top:6px}
        button{background:rgba(255,255,255,.12);border:0;color:#fff;width:32px;height:32px;border-radius:50%;display:grid;place-items:center;cursor:pointer}
        button:hover{background:rgba(255,255,255,.24)}
        svg{width:15px;height:15px;fill:currentColor}
      </style>`;
      doc.body.innerHTML = `<div class="wrap"><img alt=""><div class="info"><b></b><span></span><div class="lyr"></div><div class="ctrl"><button data-a="prev">${I.prev}</button><button data-a="play">${I.play}</button><button data-a="next">${I.next}</button></div></div></div>`;
      pipEls = {
        root: doc.body, art: doc.querySelector('img'), title: doc.querySelector('b'),
        artist: doc.querySelector('span'), lyric: doc.querySelector('.lyr'), play: doc.querySelector('[data-a="play"]')
      };
      doc.body.addEventListener('click', (e) => {
        const b = e.target.closest('[data-a]');
        if (b) act(b.dataset.a);
      });
      pipWin.addEventListener('pagehide', () => { pipWin = null; pipEls = null; });
      syncPiP();
    } catch (_) { pipWin = null; pipEls = null; }
  }

  function drawViz(dt, isPlaying, m) {
    if (!el.viz || S.visualizer === 'off') return;
    const cv = el.viz;
    const cx = cv.getContext('2d');
    if (!cx) return;
    const w = cv.width, h = cv.height, n = vizBars.length;
    cx.clearRect(0, 0, w, h);
    const liveAudio = !!(analyser && freqBuf && zeroFrames === 0 && isPlaying);
    const nowS = performance.now() / 1000;
    const rise = 1 - Math.exp(-18 * dt), fall = 1 - Math.exp(-8 * dt);
    for (let i = 0; i < n; i++) {
      let target = 0;
      if (isPlaying && m > 0) {
        if (liveAudio) {
          const bin = Math.min(freqBuf.length - 1, Math.floor((i / n) * 28));
          target = freqBuf[bin] / 255;
        } else {
          target = 0.25 + 0.55 * Math.pow(Math.max(0, Math.sin(nowS * 3.1 + i * 0.45) * 0.6 + Math.cos(nowS * 5.4 - i * 0.28) * 0.4), 1.4);
        }
      }
      const k = target > vizBars[i] ? rise : fall;
      vizBars[i] += (target - vizBars[i]) * k;
    }
    cx.fillStyle = `rgba(${accentRGB},0.88)`;
    cx.strokeStyle = `rgba(${accentRGB},0.92)`;
    if (S.visualizer === 'wave') {
      cx.lineWidth = 2.4;
      cx.lineCap = 'round';
      cx.beginPath();
      for (let i = 0; i < n; i++) {
        const x = (i / (n - 1)) * w;
        const amp = vizBars[i] * (h * 0.44);
        const y = h * 0.5 + (i % 2 ? -amp : amp);
        if (i === 0) cx.moveTo(x, y); else cx.lineTo(x, y);
      }
      cx.stroke();
    } else {
      const slot = w / n, bw = Math.max(3, slot * 0.56);
      for (let i = 0; i < n; i++) {
        const bh = Math.max(3, vizBars[i] * (h - 4));
        const x = i * slot + (slot - bw) * 0.5;
        const y = (h - bh) * 0.5;
        cx.beginPath();
        if (cx.roundRect) cx.roundRect(x, y, bw, bh, bw * 0.5);
        else cx.rect(x, y, bw, bh);
        cx.fill();
      }
    }
  }

  function renderLyrics(res) {
    lastRes = res;
    ++transTok;
    appliedTrans = 'off';
    const synced = res.synced ? parseLRC(res.synced) : [];
    const box = el.lyrics, lines = el.lines;
    lines.textContent = '';
    root.classList.remove('nolyrics');
    if (synced.length >= 2) {
      const dots = document.createElement('div');
      dots.className = 'dots'; dots.innerHTML = '<i></i><i></i><i></i>';
      lines.appendChild(dots);
      lyr = { type: 'synced', lines: synced, els: [], wordRows: [], dots };
      synced.forEach((l, i) => {
        const d = document.createElement('div');
        const nextT = synced[i + 1] ? synced[i + 1].t : l.t + 5;
        const isInterlude = !l.text && nextT - l.t >= 4;
        if (isInterlude) {
          d.className = 'line interlude';
          d.innerHTML = '<i></i><i></i><i></i>';
          lyr.wordRows.push(null);
        } else {
          d.className = 'line';
          if (l.words) {
            const wEls = [];
            l.words.forEach((w) => {
              const sp = document.createElement('span');
              sp.className = 'w';
              sp.textContent = w.text;
              d.appendChild(sp);
              wEls.push({ el: sp, t: w.t });
            });
            lyr.wordRows.push(wEls);
          } else {
            d.textContent = l.text || '\u266A';
            lyr.wordRows.push(null);
          }
        }
        d.addEventListener('click', () => { snapLyricsSync(); seekTo(Math.max(0, l.t - lyrOffset)); });
        lines.appendChild(d); lyr.els.push(d);
      });
      box.className = 'lyrics';
      idx = -2; activeWord = -1; applyIdx();
    } else if (res.plain) {
      lyr = { type: 'plain', lines: [], els: [], wordRows: [] };
      res.plain.split(/\r?\n/).forEach((s) => { const d = document.createElement('div'); d.className = 'line'; d.textContent = s || '\u00A0'; lines.appendChild(d); });
      box.className = 'lyrics plain';
      box.scrollTop = 0; plainHold = 0;
    } else {
      const msg = res.instrumental ? 'Instrumental' : res.offline ? 'Lyrics unavailable offline' : 'No lyrics found';
      setLyricsNone(msg, true);
    }
    if (S.lyricTrans !== 'off' && lyr.type !== 'none') applyTranslations(S.lyricTrans);
    syncPiP();
  }
  function findIdx(t) {
    const L = lyr.lines; let lo = 0, hi = L.length - 1, r = -1;
    while (lo <= hi) { const m = (lo + hi) >> 1; if (L[m].t <= t) { r = m; lo = m + 1; } else hi = m - 1; }
    return r;
  }
  function centerTargetY() {
    if (lyr.type !== 'synced' || !lyr.els.length) return 0;
    const target = idx < 0 && lyr.dots ? lyr.dots : lyr.els[Math.max(0, idx)];
    return (cachedCenterY = target.offsetTop + target.offsetHeight / 2);
  }
  function applyLinesTransform() {
    if (lyr.type !== 'synced' || !lyr.els.length) return;
    const base = cachedClientH * 0.36 - cachedCenterY;
    el.lines.style.transform = `translate3d(0,${base + lyrScrollOff}px,0)`;
  }
  function applyIdx() {
    if (lyr.type !== 'synced' || !lyr.els.length) return;
    const { els } = lyr;
    const dof = S.lyricBlur === '1' && S.perf !== 'low' && motion() > 0;
    els.forEach((node, k) => {
      const d = k - idx;
      const ad = Math.abs(d);
      node.classList.toggle('cur', d === 0);
      node.style.opacity = d === 0 ? 1 : Math.max(0.14, 0.52 - 0.13 * (ad - 1));
      if (dof && ad > 0 && ad <= 8) {
        node.style.filter = `blur(${Math.min(2.8, ad * 0.8).toFixed(1)}px)`;
      } else {
        node.style.filter = '';
      }
      if (d !== 0 && lyr.wordRows[k]) {
        for (const w of lyr.wordRows[k]) w.el.classList.remove('sung', 'wcur');
      }
    });
    if (lyr.dots) lyr.dots.classList.toggle('on', idx < 0);
    if (performance.now() > lyrHold) {
      lyrScrollOff = 0;
      el.lyrics.classList.remove('scrolling');
      el.syncPill.classList.remove('show');
    }
    cachedClientH = el.lyrics.clientHeight;
    cachedScrollH = el.lines.scrollHeight;
    centerTargetY();
    applyLinesTransform();
  }
  function updateWords(adjT) {
    if (idx < 0 || lyr.type !== 'synced') return;
    const rowWords = lyr.wordRows[idx];
    if (!rowWords) return;
    let wi = -1;
    for (let i = 0; i < rowWords.length; i++) {
      if (rowWords[i].t <= adjT) wi = i; else break;
    }
    if (wi === activeWord) return;
    activeWord = wi;
    for (let i = 0; i < rowWords.length; i++) {
      rowWords[i].el.classList.toggle('sung', i <= wi);
      rowWords[i].el.classList.toggle('wcur', i === wi);
    }
  }

  // Lyrics modal (offset + search LRCLIB)
  function openLyricsModal() {
    if (!open || !track || !track.title) return;
    closeModals(); togglePanel(false);
    el.lm.classList.add('show');
    const qStr = [track.title, track.artist].filter(Boolean).join(' ');
    if (el.lmQ.value !== qStr || !lmResults.length) {
      el.lmQ.value = qStr;
      searchLyricsModal(qStr);
    }
  }
  async function retryLyrics() {
    if (!track || !track.title) return;
    el.lm.classList.remove('show');
    const my = tok;
    setLyricsNone('Retrying lyrics\u2026', false);
    await fetchLyrics(track, my, true);
  }
  async function searchLyricsModal(query) {
    if (lmBusy) return;
    lmBusy = true;
    el.lml.innerHTML = '<div class="qe">Searching LRCLIB\u2026</div>';
    const res = await ask({ type: 'lyricsSearch', q: query, duration: clock.dur || track?.dur || 0 });
    lmBusy = false;
    lmResults = (res && res.items) || [];
    el.lml.textContent = '';
    if (!lmResults.length) {
      el.lml.innerHTML = `<div class="qe">${res && res.offline ? 'Offline — could not reach LRCLIB.' : 'No matches found.'}</div>`;
      return;
    }
    const frag = document.createDocumentFragment();
    lmResults.forEach((item, i) => {
      const b = document.createElement('button');
      b.className = 'lmi';
      b.dataset.i = i;
      const info = document.createElement('div');
      info.className = 'lmi-info';
      const ttl = document.createElement('b');
      ttl.textContent = item.title || 'Untitled';
      const sub = document.createElement('span');
      sub.textContent = [item.artist, item.album, item.duration ? fmt(item.duration) : ''].filter(Boolean).join(' \u2022 ');
      info.append(ttl, sub);
      const tag = document.createElement('span');
      tag.className = 'lmi-tag' + (item.synced ? ' sync' : '');
      tag.textContent = item.synced ? 'Synced' : item.instrumental ? 'Inst.' : 'Plain';
      b.append(info, tag);
      frag.appendChild(b);
    });
    el.lml.appendChild(frag);
  }
  function pickLyricMatch(i) {
    const it = lmResults[i];
    if (!it || !track) return;
    const picked = { found: true, synced: it.synced, plain: it.plain, instrumental: it.instrumental };
    const key = lk(track.title, track.artist);
    lyrCache.set(key, Promise.resolve(picked));
    ask({ type: 'lyricsOverride', key, value: picked });
    renderLyrics(picked);
    el.lm.classList.remove('show');
  }

  // ---------- frame loop ----------
  const fmt = (s) => { s = Math.max(0, Math.floor(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  function frame(now) {
    if (!open) { raf = 0; return; }
    raf = requestAnimationFrame(frame);
    const fps = (PERF[S.perf] || PERF.high).fps;
    if (fps < 60 && now - lastFrame < 1000 / fps - 2) return;
    const dt = prevFrame ? Math.min(0.05, Math.max(0.001, (now - prevFrame) / 1000)) : 1 / 60;
    prevFrame = now;
    lastFrame = now;

    const v = video(), b = readBar();
    let t = 0, dur = 0, isPlaying = false;
    if (v) { dur = v.duration; t = v.currentTime; isPlaying = !v.paused && !v.ended; }
    else if (b) {
      const ms = performance.now();
      if (b.pos !== barPos) { barPos = b.pos; barAt = ms; }
      isPlaying = ms - barAt < 1600;
      dur = b.dur; t = Math.min(b.dur, b.pos + (isPlaying ? (ms - barAt) / 1000 : 0));
    }
    clock.t = t; clock.dur = dur;

    if (lyr.type === 'plain' && dur && performance.now() > plainHold) {
      const box = el.lyrics, max = box.scrollHeight - box.clientHeight;
      if (max > 0) {
        const frac = Math.min(1, Math.max(0, (t / dur - 0.06) / 0.84));
        const diff = frac * max - box.scrollTop;
        if (Math.abs(diff) > 0.5) box.scrollTop += diff * (1 - Math.exp(-5 * dt));
      }
    }

    if (isPlaying !== playing) {
      playing = isPlaying;
      el.play.innerHTML = playing ? I.pause : I.play;
      root.classList.toggle('paused', !playing);
      syncPiP();
    }

    const ratio = dragging ? dragRatio : dur ? t / dur : 0;
    if (Math.abs(ratio - lastRatio) > 0.0001) {
      lastRatio = ratio;
      el.fill.style.transform = `scaleX(${ratio})`;
      el.thumbTrack.style.transform = `translate3d(${ratio * 100}%,0,0)`;
    }
    const shown = dragging ? dragRatio * dur : t;
    const sec = Math.floor(shown);
    if (sec !== lastSec) {
      lastSec = sec;
      el.cur.textContent = fmt(shown);
      el.rem.textContent = '-' + fmt(Math.max(0, dur - shown));
      el.bar.setAttribute('aria-valuenow', Math.round(ratio * 100));
    }

    if (lyr.type === 'synced') {
      if (lyrHold && performance.now() > lyrHold) snapLyricsSync();
      const adjT = t + 0.2 - lyrOffset;
      const i = findIdx(adjT);
      if (i !== idx) { idx = i; activeWord = -1; applyIdx(); syncPiP(); }
      updateWords(adjT);
    }

    const m = motion();
    const audio = sampleAudio(v, isPlaying);
    drawViz(dt, isPlaying, m);
    let pulse = 0, energy = 0;
    if (audio) {
      pulseAmp += (audio.bass * m - pulseAmp) * (1 - Math.exp(-14 * dt));
      pulse = pulseAmp;
      energy = audio.mid * m;
    } else {
      pulseAmp += ((isPlaying ? m : 0) - pulseAmp) * (1 - Math.exp(-5.5 * dt));
      const s = now / 1000;
      const wave = (Math.sin(s * 2.1) + 0.6 * Math.sin(s * 3.3 + 1.7) + 0.3 * Math.sin(s * 5.1 + 0.4)) / 1.9;
      pulse = Math.pow(Math.max(0, wave), 2) * pulseAmp;
    }

    if (bg && S.bg !== 'art') {
      const staticFrame = m === 0 && bg.isSettled();
      if (!staticFrame || now - lastBgAt > 1000) {
        bg.draw(m ? now / 1000 : 12.5, pulse, energy);
        lastBgAt = now;
      }
    }

    const kt = 1 - Math.exp(-9.5 * dt);
    tilt.cx += (tilt.x - tilt.cx) * kt;
    tilt.cy += (tilt.y - tilt.cy) * kt;
    const tm = m * 6;
    const nextTx = `translate3d(0,0,0) rotateY(${tilt.cx * tm}deg) rotateX(${-tilt.cy * tm}deg) scale(${1 + pulse * 0.014})`;
    if (nextTx !== lastTiltTx) {
      lastTiltTx = nextTx;
      el.tilt.style.transform = nextTx;
    }
  }

  // ---------- wake lock & open / close ----------
  let wake = null, wakePending = false;
  async function holdAwake() {
    if (wake || wakePending || !open || document.visibilityState !== 'visible' || !navigator.wakeLock) return;
    wakePending = true;
    try {
      wake = await navigator.wakeLock.request('screen');
      wake.addEventListener('release', () => { wake = null; });
      if (!open || S.awake !== '1') releaseAwake();
    } catch (_) { wake = null; }
    wakePending = false;
  }
  function releaseAwake() { if (wake) { wake.release().catch(() => {}); wake = null; } }
  document.addEventListener('visibilitychange', () => { if (open && S.awake === '1') holdAwake(); });

  function openOverlay(forceFull) {
    if (!root) build();
    prevFocus = document.activeElement;
    prevOverflow = document.documentElement.style.overflow;
    open = true; playing = null; lastSec = -1; lastRatio = -1; prevFrame = 0; lastTiltTx = ''; trackKey = '\u0000';
    root.classList.add('open');
    document.documentElement.style.overflow = 'hidden';
    applySettings();
    addEventListener('keydown', onKey, true);
    poll(); syncActs(); pollTimer = setInterval(() => { poll(); syncActs(); if (performance.now() > qlScrollUntil) renderSide(false); }, 400); watch();
    showUI();
    if (forceFull || S.autoFull === '1') setFull(true);
    if (!raf) raf = requestAnimationFrame(frame);
    root.focus({ preventScroll: true });
  }
  function closeOverlay() {
    closeModals();
    togglePanel(false);
    open = false;
    root.classList.remove('open');
    document.documentElement.style.overflow = prevOverflow;
    releaseAwake();
    releaseAudioTap();
    if (weOpenedPlayer) {
      weOpenedPlayer = false;
      const tog = document.querySelector('ytmusic-player-bar .toggle-player-page-button, ytmusic-player-bar button[aria-label*="player page" i]');
      if (tog && isPlayerPageOpen()) tog.click();
    }
    if (winFS && weEntered) setFull(false);
    removeEventListener('keydown', onKey, true);
    unwatch(); clearInterval(pollTimer); clearTimeout(hideTimer); cancelAnimationFrame(raf); raf = 0;
    if (prevFocus && prevFocus.isConnected && typeof prevFocus.focus === 'function') prevFocus.focus({ preventScroll: true });
  }
  const toggle = () => (open ? closeOverlay() : openOverlay());

  function ctrlL() {
    if (!open) openOverlay(true);
    else if (!winFS) setFull(true);
    else closeOverlay();
  }
  addEventListener('keydown', (e) => {
    if (!(e.ctrlKey && !e.shiftKey && !e.altKey && !e.metaKey && (e.code === 'KeyL' || e.key.toLowerCase() === 'l'))) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (!e.repeat) ctrlL();
  }, true);

  // ---------- launcher button + messages ----------
  function injectLauncher() {
    if (document.getElementById('cadence-launch')) return;
    const slot = document.querySelector('ytmusic-player-bar .right-controls-buttons');
    if (!slot) return;
    const b = document.createElement('button');
    b.id = 'cadence-launch';
    b.title = 'Open Cadence full screen (Ctrl+L)';
    b.setAttribute('aria-label', 'Open Cadence');
    b.style.cssText = 'background:none;border:0;cursor:pointer;width:40px;height:40px;color:#aaa;display:inline-flex;align-items:center;justify-content:center;padding:0';
    b.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M12 1Q12.48 7.6 13.2 9.15Q14.4 8.7 16.75 7.25Q15.3 9.6 14.85 10.8Q16.4 11.52 23 12Q16.4 12.48 14.85 13.2Q15.3 14.4 16.75 16.75Q14.4 15.3 13.2 14.85Q12.48 16.4 12 23Q11.52 16.4 10.8 14.85Q9.6 15.3 7.25 16.75Q8.7 14.4 9.15 13.2Q7.6 12.48 1 12Q7.6 11.52 9.15 10.8Q8.7 9.6 7.25 7.25Q9.6 8.7 10.8 9.15Q11.52 7.6 12 1Z"/></svg>';
    b.onmouseenter = () => (b.style.color = '#fff');
    b.onmouseleave = () => (b.style.color = '#aaa');
    b.addEventListener('click', (e) => { e.stopPropagation(); toggle(); });
    slot.prepend(b);
  }
  setInterval(injectLauncher, 2000);
  injectLauncher();

  chrome.runtime.onMessage.addListener((m) => { if (m && m.type === 'toggle') toggle(); });
  chrome.storage.sync.get(['cadence', 'auralis']).then((o) => {
    Object.assign(S, o.auralis || {}, o.cadence || {}); applySettings();
  }).catch(() => {});
})();
