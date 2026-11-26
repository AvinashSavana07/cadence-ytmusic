// Palette extraction: k-means on a 48x48 downsample, then lightness is lowered until
// white text reaches WCAG AA (4.5:1) on every background color.
(() => {
  const lin = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
  const lum = (r, g, b) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  const contrastWhite = (r, g, b) => 1.05 / (lum(r, g, b) + 0.05);

  function rgb2hsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
    let h = 0, s = 0;
    if (mx !== mn) {
      const d = mx - mn;
      s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
      h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
      h /= 6;
    }
    return [h, s, l];
  }
  function hsl2rgb(h, s, l) {
    const f = (p, q, t) => {
      if (t < 0) t += 1; if (t > 1) t -= 1;
      return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p;
    };
    if (s === 0) { const v = Math.round(l * 255); return [v, v, v]; }
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
    return [f(p, q, h + 1 / 3), f(p, q, h), f(p, q, h - 1 / 3)].map((v) => Math.round(v * 255));
  }
  const dist = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;

  function kmeans(px, k, iters) {
    const cs = [px[0].slice()];
    while (cs.length < k) {
      let best = px[0], bd = -1;
      for (const p of px) {
        let md = Infinity;
        for (const c of cs) { const d = dist(p, c); if (d < md) md = d; }
        if (md > bd) { bd = md; best = p; }
      }
      cs.push(best.slice());
    }
    let counts = new Array(k).fill(0);
    for (let it = 0; it < iters; it++) {
      const sum = cs.map(() => [0, 0, 0]);
      counts = new Array(k).fill(0);
      for (const p of px) {
        let bi = 0, bd = Infinity;
        for (let i = 0; i < k; i++) { const d = dist(p, cs[i]); if (d < bd) { bd = d; bi = i; } }
        sum[bi][0] += p[0]; sum[bi][1] += p[1]; sum[bi][2] += p[2]; counts[bi]++;
      }
      for (let i = 0; i < k; i++) if (counts[i]) cs[i] = sum[i].map((v) => v / counts[i]);
    }
    return cs.map((c, i) => ({ c, n: counts[i] })).filter((x) => x.n > 0);
  }

  function clampContrast(h, s, l) {
    let rgb = hsl2rgb(h, s, l);
    if (contrastWhite(...rgb) >= 4.5) return rgb;
    let lo = 0.03, hi = l;
    for (let i = 0; i < 9; i++) {
      const mid = (lo + hi) / 2;
      const cand = hsl2rgb(h, s, mid);
      if (contrastWhite(...cand) >= 4.5) { lo = mid; rgb = cand; }
      else hi = mid;
    }
    return contrastWhite(...rgb) >= 4.5 ? rgb : hsl2rgb(h, s, lo);
  }

  function load(src) {
    return new Promise((res, rej) => {
      const img = new Image();
      img.onload = () => res(img);
      img.onerror = rej;
      img.src = src;
    });
  }

  async function fromImage(src) {
    const img = await load(src);
    const cv = document.createElement('canvas');
    cv.width = cv.height = 48;
    const cx = cv.getContext('2d', { willReadFrequently: true });
    cx.drawImage(img, 0, 0, 48, 48);
    const d = cx.getImageData(0, 0, 48, 48).data;
    let px = [], all = [];
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 200) continue;
      const p = [d[i], d[i + 1], d[i + 2]];
      all.push(p);
      const s = p[0] + p[1] + p[2];
      if (s > 45 && s < 720) px.push(p);
    }
    if (px.length < 30) px = all;
    if (!px.length) throw new Error('empty image');

    const groups = kmeans(px, 6, 8).map(({ c, n }) => {
      const [h, s, l] = rgb2hsl(...c);
      return { c: c.map(Math.round), h, s, l, score: Math.sqrt(n) * (0.25 + s * 1.15) };
    }).sort((a, b) => b.score - a.score);

    const chosen = [];
    for (const g of groups) if (chosen.every((o) => dist(o.c, g.c) > 1500)) chosen.push(g);
    const base = chosen[0];
    while (chosen.length < 4) {
      const i = chosen.length;
      const mono = base.s < 0.08;
      const h = mono ? base.h : (base.h + (i % 2 ? 0.075 : -0.075) * i + 1) % 1;
      const l = mono ? Math.min(0.32, Math.max(0.08, 0.1 + i * 0.065)) : Math.min(0.6, Math.max(0.18, base.l + (i % 2 ? 0.1 : -0.08)));
      chosen.push({ c: hsl2rgb(h, base.s, l), h, s: base.s, l });
    }
    const glowHSL = chosen.slice().sort((a, b) => b.s - a.s)[0];
    const glow = hsl2rgb(glowHSL.h, Math.max(0.5, glowHSL.s), Math.min(0.62, Math.max(0.42, glowHSL.l)));
    const accent = hsl2rgb(glowHSL.h, glowHSL.s < 0.12 ? glowHSL.s : Math.max(0.65, glowHSL.s), Math.min(0.76, Math.max(0.58, glowHSL.l + 0.14)));

    const colors = chosen.slice(0, 4).map(({ h, s, l }) => {
      const ss = s < 0.12 ? s : Math.min(1, s * 1.14);
      const ll = Math.max(l, 0.18);
      return clampContrast(h, ss, ll);
    });
    return { colors, glow, accent };
  }

  self.CadencePalette = { fromImage, contrastWhite };
})();
