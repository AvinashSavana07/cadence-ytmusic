# Chrome Web Store Listing & Launch Kit — Cadence

## Store Metadata
- **Title**: `Cadence: Immersive Now Playing for YouTube Music`
- **Short Summary (132 chars max)**: `Full-screen Now Playing view for YouTube Music with adaptive shaders, spinning vinyl, synced lyrics, translations, and mini player.` (130 chars)
- **Category**: `Productivity` or `Fun` (Music / Entertainment)
- **Language**: English (with global lyric/romanization support)

## Store Description (Copy/Paste)
Turn YouTube Music into an immersive, full-screen Now Playing experience.

Cadence reads the currently playing track directly from your open YouTube Music tab and transforms it into a fluid, responsive display with real-time WebGL shaders, adaptive WCAG AA color palettes, and live synced lyrics.

### Highlights
- **Adaptive WebGL Backgrounds**: Mesh gradient, Aurora silk ribbons, OLED Pure Black, Blurred Album Art, and Deep Solid themes that smoothly crossfade to match every album cover.
- **Cover Card or Spinning Vinyl**: Choose between a 3D parallax album card or a classic spinning vinyl disc with pause-aware rotation.
- **Synced & Karaoke Lyrics**: Powered by LRCLIB with word-level enhanced LRC highlighting, depth-of-field blur, wheel/touch look-ahead scrolling, instrumental interlude dots, per-track timing offsets (`[` / `]`), and manual LRCLIB search (`T`).
- **Inline Romanization & Translation**: Offline instant Romanization for Korean Hangul, Cyrillic, and Greek, plus optional multi-language lyric translation.
- **Real-Time Audio Visualizer**: Bars and Wave visualizers plus optional audio-reactive background pulse.
- **Always-On-Top Mini Player**: Pop out a floating Document Picture-in-Picture mini-player (`W`) with live synced lyrics while multitasking.
- **Queue, Playlists & Saving**: Browse **Up Next** (`U`), navigate **Playlists** (`B`), and **Save to playlist** (`S`) without leaving full screen.
- **Privacy First**: Zero ads, zero analytics, no private APIs, and `storage`-only permissions.

### Keyboard Shortcuts
`Space / K` Play-Pause • `← / →` Seek 5s • `N / P` Next/Prev • `M` Mute • `Z` Shuffle • `R` Repeat • `U` Up Next • `B` Playlists • `S` Save • `T` Lyrics & Timing • `W` Mini Player • `L / C` Lyrics/Cover Mode • `F / Ctrl+L` Full Screen • `?` Shortcuts • `Esc` Close

## Chrome Web Store Permission Justifications
- **Single Purpose Description**: Provides a customizable full-screen and Picture-in-Picture Now Playing overlay with synced lyrics and visualizers for YouTube Music (`music.youtube.com`).
- **`storage`**: Stores user appearance/performance preferences, local LRU lyric/translation caches, and per-track timing offsets.
- **Host Permissions**:
  - `https://music.youtube.com/*`: Injects the Cadence overlay and bridges playback controls, queue, and playlist UI.
  - `https://lrclib.net/*`: Fetches and searches synced/plain song lyrics.
  - `https://itunes.apple.com/*`: Resolves track genre for Auto lyric typography.
  - `https://translate.googleapis.com/*`: Translates lyric lines on demand when selected by the user.
  - `https://*.googleusercontent.com/*`, `https://*.ggpht.com/*`, `https://i.ytimg.com/*`: Fetches full-resolution album cover images without canvas tainting.

## Packaging Checklist
1. Run `powershell -ExecutionPolicy Bypass -File package.ps1` to build `dist/cadence-v1.6.0.zip`.
2. Prepare screenshots (`1280x800`): Split Lyrics View, Vinyl + Visualizer, Aurora/OLED Mode, Up Next / Playlists, and Mini Player PiP.
