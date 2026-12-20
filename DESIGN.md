# KALENDAR MALAYSIA, design direction

Dials: ENERGY 2, RHYTHM 2, MOTION 1.
Reason: a daily utility for Malaysian families. Calm and scannable first,
festive only where the content itself is a festival.

## Decisions and reasons
- Navy and amber: Jalur Gemilang colors, used solid for header and hero.
- Green gradient kept only on the prayer card, so prayer time is the one
  focal surface on the home screen. No crescent artwork on logo or prayer
  card background, by owner request.
- Category colors (red federal, orange state, blue school, green Islamic,
  purple cultural) are a data legend, darkened to pass WCAG AA 4.5:1 for
  small calendar labels in both themes.
- Emoji only inside calendar cells, where each one names a specific
  festival. Navigation, search and settings use one SVG stroke icon set.
- Radius 16px on cards, pill only for chips and badges that label status.
- System font stack: zero webfont download, native feel on Android and iOS,
  full Malay and English coverage.
- Motion: page swipe and popup only, both tied to navigation. No decorative
  entrance animation.

## v1.1.0 refinement notes
- No new identity: same navy header/hero, amber accent, green prayer card,
  same category colors and radius. Changes are spacing, touch targets
  (44px header buttons, 40px chips), label fit and state clarity.
- Bottom navigation stays six items: Utama, Kalendar, Agenda, Cuti Umum,
  Sekolah KPM, Lagi. Lagi shows the active state on Waktu Solat, Ramadan
  and Acara Saya. English shortens to Holidays so nothing truncates.
- Settings explain the one confusing idea in the app: state decides
  holidays and school group, JAKIM zone decides prayer times, and the two
  may differ. The selected pair is summarised before the selectors.
- Theme and language are applied before first paint from saved settings,
  so dark-mode users no longer see a light flash.
