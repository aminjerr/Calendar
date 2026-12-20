# KALENDAR MALAYSIA, One Folder Version

Everything is in this ONE folder. No subfolders.

## Run it
- **Just open `index.html`** in any browser (double-click / tap). All CSS and
  JavaScript (data, core, prayer, app) are inlined inside `index.html`, and the
  app icon is embedded, so `index.html` even runs on its own if copied alone.
- Prayer times need internet (official JAKIM e-Solat). Everything else works offline.

## Install as app (PWA)
Upload this whole folder to any HTTPS static host (GitHub Pages, Cloudflare
Pages, Netlify). Keep `manifest.json`, `sw.js` and the icon PNGs beside
`index.html` in the same folder, that enables Install / Add to Home Screen
and offline mode.

## Files
- `index.html`, the complete app (single file)
- `manifest.json` + `sw.js` + `*.png`, PWA install/offline support

- UI audited against antislop rules: SVG nav icons, keyboard focus ring, WCAG AA calendar label colors, solid header, logo without crescent and star.
