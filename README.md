# KALENDAR MALAYSIA — One Folder Version

Everything is in this ONE folder. No subfolders.

## Run it
- **Just open `index.html`** in any browser (double-click / tap). All CSS and
  JavaScript (data, core, prayer, app) are inlined inside `index.html`, and the
  app icon is embedded, so `index.html` even runs on its own if copied alone.
- Prayer times need internet (official JAKIM e-Solat). Everything else works offline.

## Install as app (PWA)
Upload this whole folder to any HTTPS static host (GitHub Pages, Cloudflare
Pages, Netlify). Keep `manifest.json`, `sw.js` and the icon PNGs beside
`index.html` in the same folder — that enables Install / Add to Home Screen
and offline mode.

## Files
- `index.html` — the complete app (single file)
- `manifest.json` + `sw.js` + `*.png` — PWA install/offline support

## Navigation
- **Swipe left** = next page, **swipe right** = previous page
  (Utama → Kalendar → Agenda → Cuti Umum → Sekolah → Solat → Ramadan → Acara Saya).
- Tap any date on the calendar to open the day view popup; swipe inside the
  popup to move to the previous/next day.
- Holiday dates on the calendar show a small holiday title with a matching icon.
