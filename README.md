# KALENDAR MALAYSIA, One Folder Version

Everything is in this ONE folder. No subfolders.

## Run it
- **Just open `index.html`** in any browser. All CSS and JavaScript (data,
  core, prayer, app) are inlined inside `index.html`.
- Prayer times need internet (official JAKIM e-Solat). Everything else works
  offline after the hosted version has loaded once.

## Install as app (PWA)
Upload this whole folder to any HTTPS static host (GitHub Pages, Cloudflare
Pages, Netlify). Keep `manifest.json`, `sw.js` and every icon PNG beside
`index.html` in the same folder. Do not send only the HTML file through
WhatsApp or Files and expect it to install.

### iPhone / iPad
iOS does not let a website open an automatic install prompt. The app now
shows these steps automatically on iOS:

1. Open the HTTPS link in **Safari**. If it opened inside Facebook,
   Instagram, TikTok, WhatsApp or another app, open the same link in Safari.
2. Tap **•••** beside the web address, then **Share**. If the Share icon is
   visible, tap it directly.
3. Scroll and choose **Add to Home Screen**.
4. Make sure **Open as Web App** is on, then tap **Add**.
5. If **Add to Home Screen** is missing, scroll to the bottom of the Share
   list, tap **Edit Actions**, then add it.

### Android / computer
Use the install button in the app when Chrome offers it, or open the browser
menu and choose **Install app / Add to Home Screen**.

## Files
- `index.html`, the complete app
- `manifest.json` + `sw.js`, PWA install and offline support
- `apple-touch-icon.png`, the 180 x 180 iPhone/iPad home screen icon
- `icon-192.png`, `icon-512.png`, `maskable-512.png`, Android/PWA icons
- `favicon-32.png`, `favicon-16.png`, browser tab icons

## Version 1.0.3
- Fixed iPhone Dynamic Island / notch overlap: header, drawers, popups and
  bottom navigation now respect the iOS safe-area insets on all four sides.
