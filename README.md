# KALENDAR MALAYSIA, Native Home Screen Widgets

Companion native (Capacitor) untuk PWA KALENDAR MALAYSIA sedia ada.
PWA kekal aplikasi utama dan deployment GitHub Pages tidak diubah.
Widget hanya tersedia selepas companion app ini dipasang.

Empat widget, Android (Kotlin + Jetpack Glance) dan iOS/iPadOS
(SwiftUI + WidgetKit): Kalendar Harian, Waktu Solat, Kalendar Bulanan,
Cuti Akan Datang. Satu snapshot JSON (`src/widget-data.schema.json`)
dibina oleh bridge web dari data app sebenar, disimpan dalam DataStore
(Android) / App Group (iOS). Widget tidak membaca localStorage dan
tidak menggunakan data dummy; sebelum app dibuka sekali, empty state
dipaparkan.

## Status jujur
Kod lengkap disediakan dan bahagian web (bridge, snapshot, skrip) telah
diuji terhadap app sebenar. Build native BELUM dijalankan: persekitaran
ini tiada Android SDK, Xcode/Mac atau akaun developer. Ikut
`docs/BUILD-ANDROID.md` dan `docs/BUILD-IOS.md`, kemudian senarai ujian
dalam `docs/TESTING.md` sebelum mendakwa widget berfungsi pada peranti.

## Mula pantas
```bash
npm install
node scripts/sync-pwa.mjs /path/ke/folder-pwa
npx cap add android   # dan/atau, pada Mac: npx cap add ios
node scripts/install-native.mjs
npx cap sync
```

## Struktur
- `docs/` audit, pelan fail, kontrak data, build, ujian
- `pwa/widget-bridge.js` snapshot + deep link, disuntik ke salinan native
- `src/` jenis TypeScript, JSON Schema, contoh snapshot
- `native/android/` modul Glance, repository DataStore, WorkManager JAKIM refresh
- `native/ios/` plugin Capacitor, WidgetKit extension, entitlements
- `scripts/` sync PWA, pasang modul native, sahkan snapshot

ONE APP. ONE DATA SOURCE. FOUR WIDGETS. TWO ECOSYSTEMS.
