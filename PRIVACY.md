# Privacy Policy — Cadence

Effective date: November 26, 2026

Cadence does not collect, sell, track, or transmit personal browsing history, YouTube Music account credentials, or analytics.

## Data Stored Locally
- **Preferences (`chrome.storage.sync`)**: Visual settings (background theme, lyric size, performance preset, etc.).
- **Caches (`chrome.storage.local`)**: Lyrics, genre tags, translation caches, and per-track timing offsets (up to 300 entries per cache bucket) stored locally on your device so repeat plays load instantly.

## Network Requests
Cadence only contacts third-party hosts directly when a corresponding feature is active:
1. `lrclib.net` — fetches and searches song lyrics by track title, artist, album, and duration.
2. `itunes.apple.com` — looks up track genre (only when **Lyric style** is set to **Auto**).
3. `translate.googleapis.com` — translates lyric lines (only when **Translation** is set to a target language; **Romanize** runs completely offline).
4. `*.googleusercontent.com`, `*.ggpht.com`, `i.ytimg.com` — fetches high-resolution album artwork shown on the YouTube Music player page.

## Permissions Justification
- `storage`: Saves your settings, per-track timing offsets, and local lyric caches.
- `host_permissions` (`music.youtube.com` and the endpoints above): Injects the Cadence overlay on YouTube Music and fetches artwork, lyrics, genre tags, and translations from the background service worker.
