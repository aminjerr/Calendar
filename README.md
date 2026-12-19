# KALENDAR MALAYSIA

Complete Malaysian calendar PWA: Gregorian + Hijri calendar, federal & state
public holidays, KPM school holidays, religious/cultural festivals, official
JAKIM e-Solat prayer times, Ramadan mode, and personal events.

Independent project — no shared data, branding or code with MYCUTI / MYTIMESHEET.

## Run / deploy

No build step, no dependencies, no paid backend. Serve the folder over HTTPS
(GitHub Pages, Cloudflare Pages, Netlify, any static host) and open `index.html`.
Service workers / PWA install require HTTPS (or `localhost`).

```bash
# local preview
python3 -m http.server 8000
# then open http://localhost:8000
```

Suggested commit message:

```
feat: KALENDAR MALAYSIA PWA — holidays, KPM school calendar, JAKIM prayer times
```

## Structure

```
index.html              App shell / markup
css/styles.css          Design system (light/dark, mobile-first, drawers)
js/data.js              Official datasets: states, 60 JAKIM zones, holidays
                        2026–2027, KPM school calendar, festivals, metadata
js/core.js              Pure logic: cuti ganti rules, school groups, Hijri,
                        personal-event repeats, search, MYT clock
js/prayer.js            JAKIM e-Solat adapter (validation, next-prayer logic)
js/app.js               UI: dashboard, month/year/agenda, holidays, school,
                        prayer, Ramadan, events, search, settings, install
manifest.json           PWA manifest
sw.js                   Service worker (offline shell; prayer data cached by
                        the app with timestamps, never faked as fresh)
icons/                  App icons (192 / 512 / maskable / apple / favicon)
proxy/                  OPTIONAL Cloudflare Worker if CORS blocks e-Solat
DATA_SOURCES.md         Source register + annual update procedure
brand-preview.png       Brand / social preview
```

## Key behaviour

- **Default prayer location: Kuala Lumpur · WLY01** (Asia/Kuala_Lumpur).
  GPS is optional, permission-first, and never changes the saved zone without
  confirmation.
- **Prayer times are never estimated.** Data comes from the official JAKIM
  e-Solat endpoint via `js/prayer.js`. On failure the app shows the last valid
  cached schedule with its timestamp, or a clear error with retry.
- **Cuti ganti** is computed per state weekend rule (Sat–Sun states: Sunday →
  next working day; Kedah: Friday → Sunday, Saturday not replaced;
  Kelantan/Terengganu: Fri/Sat → next working day, labelled *expected*
  pending state announcement).
- **School groups (current KPM):** Group A = Kedah, Kelantan, Terengganu.
  Group B = all others **including Johor** (Sat–Sun weekend since 2025).
- Hijri dates use the JAKIM `hijri` field when prayer data is loaded;
  otherwise a tabular calculation clearly marked as subject to official
  announcement. Provisional Islamic holiday dates are marked `*`.
- Personal events, settings and prayer cache live in `localStorage`
  (offline-ready; structure ready for future cloud sync).
- Bahasa Melayu / English, light / dark / system theme, install prompt with
  30-day dismissal memory, offline indicator.

## Limitations (honest list)

- e-Solat's JSON endpoint is the one e-solat.gov.my itself uses; JAKIM does
  not publish it as a guaranteed public API, so all access is isolated in
  `js/prayer.js`. If your origin is CORS-blocked, deploy
  `proxy/cloudflare-worker.js` (free tier) and set `KM_PRAYER_PROXY`.
- Prayer/event notifications fire while the app is open or in supported PWA
  background contexts; guaranteed closed-app background push would need a
  push server (not included, would be a paid/operated backend).
- Official datasets currently cover **2026–2027**. Add each new year in
  `js/data.js` when BKPP/KPM publish (see DATA_SOURCES.md) — no code changes
  needed elsewhere.
- GPS nearest-zone uses approximate zone centroids; always confirm the zone
  manually for border areas.

## Annual update

1. BKPP publishes next year's *Jadual Hari Kelepasan Am* → append entries to
   `KM_HOLIDAYS` in `js/data.js`, mark Islamic dates `prov:1` until confirmed.
2. KPM publishes the academic calendar → add a year block to `KM_SCHOOL`.
3. Check JAKIM zone changes → update `KM_ZONES`.
4. Bump `KM_META.version` / `dataUpdated` and the `CACHE` name in `sw.js`.
