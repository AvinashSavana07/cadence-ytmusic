# Cadence

<p align="center">
  <img src="store/marquee-1400x560.png" alt="Cadence — WebGL shaders, spinning vinyl and synced lyrics for YouTube Music" width="100%" />
</p>

A full-screen "Now Playing" view for YouTube Music, packaged as a zero-dependency Chrome extension (Manifest V3).

## Preview

![Cadence full-screen Now Playing split view with synced lyrics and adaptive WebGL background](assets/split-lyrics.png)

| Cover Mode (OLED Black) | Synced Lyrics (OLED Black) |
| :---: | :---: |
| ![Cover Mode with OLED Black shader](assets/cover-mode.png) | ![Synced Lyrics with depth-of-field blur](assets/oled-lyrics.png) |

| Up Next Queue & Search | Settings & Customization |
| :---: | :---: |
| ![Up Next queue with hydrated thumbnails](assets/up-next.png) | ![Settings panel with themes and audio controls](assets/settings.png) |

## Install
1. Unzip or clone this folder.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and choose the extension folder.
4. Open https://music.youtube.com, play a song, then open Cadence from the toolbar icon, the button in the player bar, **Ctrl+L** (opens Cadence in full screen), or **Alt+Shift+L**. Change the shortcut at `chrome://extensions/shortcuts`.

## Controls
- **Playback**: `Space` / `K` play-pause, `←` / `→` seek 5 s (hover the progress bar to preview time), `N` / `P` next/previous, `Z` shuffle, `R` repeat, `M` mute/unmute (hover the speaker icon for the volume slider).
- **Lyrics & Timing**: Click any synced lyric line to seek, scroll or use `↑` / `↓` / `PageUp` / `PageDown` to look ahead (synced lyrics snap back automatically or via **Sync to current**), `T` opens **Lyrics & Timing** (search LRCLIB manually or adjust per-track timing offset), `[` / `]` nudges timing offset ±0.25 s.
- **Panels & Modes**: `U` Up Next, `B` your playlists, `S` save to playlist, `W` floating Document PiP mini-player, `L` lyrics mode, `C` cover mode, `F` full screen on or off, `Ctrl+L` open in full screen / toggle, `?` keyboard shortcuts, `Esc` closes open panels or returns straight to YouTube Music.
- Mouse and controls hide after 3 s of inactivity. Hardware media keys keep working through Chrome.

## Like, Up Next and playlists
- Thumbs up / thumbs down, shuffle, repeat, and volume controls mirror YouTube Music's own player bar.
- **Up Next** (`U`) and **Playlists** (`B`) list the queue and playlists from YouTube Music, with live filtering when a list has 10 or more items. Missing thumbnails are warmed lazily behind Cadence and hydrated in place.
- **Save to playlist** (`S`) drives YouTube Music's own dialog behind the scenes so you can add or update playlists without leaving Cadence.

## What it does
- Reads title, artist, album, artwork, and playback position directly from the YouTube Music page. No private APIs, no accounts, no credentials.
- Requests the highest-resolution artwork available (skipping YouTube's placeholder thumbnails) and pre-decodes images off-thread for smooth dual-layer crossfading.
- Extracts a 4-color palette via k-means and adjusts lightness until white text reaches WCAG AA (4.5:1), crossfading over 1.3 s.
- **Visuals & Themes**: WebGL backgrounds (**Mesh gradient**, **Aurora**, **OLED Black**, **Blurred art**, **Solid**), **Card** or **Spinning Vinyl** cover styles, real-time **Bars / Wave** audio visualizer, optional audio-reactive background pulse, parallax cover tilt, and depth-of-field blur on synced lyrics.
- **Smart Lyrics**: LRCLIB matching (with fallback cleanup for `- Topic` / `(Official Video)` tags), `[offset:]` support, enhanced word-by-word `<mm:ss.xx>` karaoke highlighting, instrumental interlude dots, manual search/override, per-track timing offsets, offline Romanization (Korean Hangul, Cyrillic, Greek), and optional lyric translation.
- **Typography & Settings**: Genre-aware lyric styles (`Auto` via `itunes.apple.com`, or fixed `Modern`, `Editorial`, `Bold`, `Typewriter`, `Soft`), performance presets (`High` native refresh / `Balanced` 30 fps / `Low` 15 fps), screen wake lock, and OS reduced-motion support.

## Packaging
- See [STORE_LISTING.md](STORE_LISTING.md) for Chrome Web Store copy and permission justifications.
- See [PRIVACY.md](PRIVACY.md) for the privacy policy.
- Run `powershell -ExecutionPolicy Bypass -File package.ps1` to generate a clean `dist/cadence-v1.6.0.zip` package.

## Network
- `lrclib.net` (lyrics lookup & search)
- `itunes.apple.com` (genre lookup, only when Lyric style is Auto)
- `translate.googleapis.com` (lyric translation, only when a translation language is selected)
- Google/YouTube image hosts (artwork)

## Files
`manifest.json`, `background.js`, `bg.js`, `palette.js`, `styles.js`, `content.js`, `icons/`, `assets/`, `store/`, `site/`, `package.ps1`, `PRIVACY.md`, `STORE_LISTING.md`.
