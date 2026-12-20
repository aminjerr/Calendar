# Changelog

## 1.2.0, 2026-12-20
- Added personal Payday (Hari Gaji) setting, off by default and stored only on the device. No salary amount is asked.
- Patterns: government salary (JANM 2026 incl. amendments and 2027), fixed date, month end, first/last working day, weekly and every 2 weeks.
- Weekend/public-holiday rule: bring forward, keep, or move to the next working day, using the selected state's weekend and holidays.
- Payday shows as a dashboard countdown, a money marker in the calendar, in Agenda/upcoming, My Events (next 6) and search.
- Optional custom display label. Service worker cache version bumped.

## 1.1.1, 2026-12-20
- Added Cloudflare Web Analytics (cookieless) to measure app traffic.
- Added a short analytics disclosure in the About section.
- Service worker cache version bumped so installed users receive the update.

## 1.1.0, 2026-12-20
UI/UX refinement release. Holiday/school data, JAKIM endpoint, storage keys,
swipe navigation and donate flow unchanged.

### Fixed
- Waktu Solat page countdown stuck at `--:--:--` (duplicate element IDs).
- Swipe page indicator showed raw SVG markup instead of the page name.
- Monthly/yearly personal events drifting (31 Jan became 3 Mar, then 3 Apr).
- Bottom navigation and header labels truncating/overlapping on small phones.
- Ramadan countdown using the next-prayer time instead of Imsak/Maghrib,
  and stopping after Maghrib.
- English event-form options and theme options staying in Malay.

### Improved
- Countdown and current-prayer highlight update by themselves at prayer
  boundaries; recovery on tab/app resume, midnight rollover and reconnect.
- Settings grouped with state-vs-zone explanation, selected-location
  summary, notification permission status and install status.
- Accessibility: aria-current navigation, aria-pressed filters, dialog
  roles, skip link, keyboard activation for shortcut cards, drawer inert
  state, larger touch targets, 16px form fields (no iOS focus zoom).
- Prayer table sticky header and date column; tablet layouts use the width.
- Deep links `?view=...` plus manifest shortcuts; service worker update
  reloads once so users do not stay on a stale page.
- Performance: cached Malaysia-time formatter and memoised holiday, school
  and festival expansion; debounced search.

### Known limits (unchanged, stated honestly in the app)
- Prayer reminders need the app open or a supported PWA background.
- JAKIM e-Solat is fetched live; cached times are labelled with their
  timestamp and never replaced by estimates.
- Holiday data covers 2026-2027.
