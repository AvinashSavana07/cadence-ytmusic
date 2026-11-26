# Marketing & Launch Playbook — Cadence

## 1. Chrome Web Store Screenshot Checklist (`1280×800`)
Capture 5 clean screenshots on `music.youtube.com` with Cadence open:
1. **Hero Split View**: Vibrant cover art + adaptive Mesh background + synced lyrics centered.
2. **Vinyl + Audio Visualizer**: `Cover style: Vinyl disc`, `Background: Aurora`, `Visualizer: Bars`.
3. **OLED Pure Black Mode**: `Background: OLED Black` with depth-blurred synced lyrics.
4. **Romanize / Translate**: Non-English song (e.g. Korean/Japanese/Spanish) with `Translation: Romanize` or `English`.
5. **Up Next / Mini Player**: Side panel Up Next with thumbnails loaded, plus the floating `W` Picture-in-Picture window.

Promo tiles are already generated in `store/`:
- `store/promo-440x280.png` (Small Promo Tile — required)
- `store/marquee-1400x560.png` (Marquee Promo Tile — optional feature banner)

---

## 2. Ready-to-Post Copy

### Reddit — `r/YoutubeMusic`
**Title**: `I built a free full-screen Now Playing & synced lyrics overlay for YouTube Music (with spinning vinyl, OLED mode & floating mini-player)`

**Body**:
> I missed having a proper Apple Music / Spotify-style full-screen Now Playing view on desktop YouTube Music, so I built **Cadence**.
>
> **What it does:**
> - **Ctrl+L** (or the star icon in the player bar) launches a full-screen view with adaptive WebGL gradients (`Mesh`, `Aurora`, `OLED Pure Black`, or `Blurred Art`) pulled from the album cover
> - **Synced & word-level lyrics** via LRCLIB with depth-of-field blur, wheel look-ahead, per-track timing offset (`[` / `]`), offline Romanization, and translation
> - **Spinning Vinyl** cover mode + real-time **Bars/Wave** audio visualizer
> - **Always-on-top Mini Player (`W`)** using Chrome's Document Picture-in-Picture with live synced lyrics
> - **Up Next (`U`)**, **Playlists (`B`)**, **Save to playlist (`S`)**, shuffle/repeat/volume all mirrored right inside
>
> **Privacy:** Storage-only permission, zero ads, zero tracking, no YouTube credentials.
>
> Link: [Chrome Web Store]
> Would love feedback on what themes or shortcuts you'd want next!

---

### Reddit — `r/oled_gaming` / `r/desksetup`
**Title**: `Turned YouTube Music into an OLED Pure Black full-screen vinyl & synced lyrics display for my desk setup`

**Body**:
> Built a lightweight Chrome extension called **Cadence** that transforms YouTube Music into a pure `#000` OLED-friendly Now Playing view (plus Aurora shaders, spinning vinyl, and live synced lyrics) with `Ctrl+L`. Zero tracking, storage-only permission. Happy to share the link in comments!

---

### Product Hunt Launch
- **Tagline (60 chars)**: `Full-screen Now Playing, shaders & synced lyrics for YTM`
- **Maker Comment**:
  > Hey Product Hunt! I built **Cadence** to give YouTube Music the immersive full-screen Now Playing experience it deserves on desktop.
  >
  > Under the hood it's pure zero-dependency JavaScript + custom WebGL fragment shaders + WCAG AA (4.5:1) k-means palette extraction + non-destructive `captureStream()` audio reactivity + LRCLIB synced/karaoke lyrics + Document PiP mini-player.
  >
  > Try pressing `Ctrl+L` on YouTube Music and let me know what you think!

---

### Hacker News (`Show HN`)
- **Title**: `Show HN: Cadence – Zero-dependency WebGL Now Playing & synced lyrics overlay for YouTube Music`
- **Text**: Explain the technical architecture (Shadow DOM isolation, custom WebGL mesh/aurora/OLED shader with zero per-frame allocations, k-means WCAG AA 4.5:1 contrast clamping, non-destructive `video.captureStream()` audio tap fallback, Enhanced LRC `<mm:ss.xx>` parser, and offline Hangul/Cyrillic/Greek romanizer).

---

## 3. Short-Form Video Scripts (TikTok / YouTube Shorts / Reels)

### Script A — 12s Before/After Hook
- **0:00–0:02**: Film YouTube Music default screen. Caption: *"YouTube Music looks like this by default..."*
- **0:02–0:03**: Finger hits `Ctrl+L` on keyboard on the beat drop.
- **0:03–0:12**: Cut to full-screen Cadence (`Aurora` + `Vinyl disc` + `Bars` visualizer + synced lyrics glowing). Caption: *"Meet Cadence — free Chrome extension."*

### Script B — 15s Productivity / Mini-Player Hook
- **0:00–0:03**: Coding/working with music playing. Caption: *"Stop switching tabs just to check lyrics."*
- **0:03–0:10**: Hit `W` to pop out Cadence's floating Picture-in-Picture mini-player over VS Code / browser.
- **0:10–0:15**: Show live synced lyrics updating in the corner + cover spin. Caption: *"Cadence for YouTube Music."*

### Script C — 15s Translation / Romanization Hook
- **0:00–0:04**: Play a Korean/Japanese/Spanish song on YouTube Music.
- **0:04–0:12**: Open Settings → `Translation: Romanize` (or `English`) — show translated/romanized sub-lines appearing cleanly beneath synced lyrics.
- **0:12–0:15**: Show `Ctrl+L` URL / extension badge.

---

## 4. Going Live Checklist
1. Publish `dist/cadence-v1.6.0.zip` to the Chrome Web Store Developer Dashboard using [STORE_LISTING.md](STORE_LISTING.md), [PRIVACY.md](PRIVACY.md), and `store/promo-440x280.png`.
2. Deploy `site/index.html` to GitHub Pages / Vercel / Cloudflare Pages and replace `https://chromewebstore.google.com/` placeholder links with your published extension URL.
