// Copy native widget modules into the Capacitor-generated android/ and
// ios/ projects. Run AFTER: npm i && npx cap add android && npx cap add ios
// Android manifest/gradle are patched automatically (idempotent).
// iOS still needs the Widget Extension target created in Xcode (printed).
import { cpSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

function patch(file, marker, insert, before) {
  let s = readFileSync(file, 'utf8');
  if (s.includes(marker)) { console.log('already patched:', file); return; }
  s = before ? s.replace(before, insert + '\n' + before) : s + '\n' + insert + '\n';
  writeFileSync(file, s);
  console.log('patched:', file);
}

if (existsSync('android')) {
  cpSync('native/android/app/src/main/java', 'android/app/src/main/java', { recursive: true });
  cpSync('native/android/app/src/main/res', 'android/app/src/main/res', { recursive: true });
  const manifest = 'android/app/src/main/AndroidManifest.xml';
  const snippet = readFileSync('native/android/AndroidManifest.snippet.xml', 'utf8');
  patch(manifest, 'DailyWidgetReceiver', snippet, '</application>');
  patch('android/app/build.gradle', 'glance-appwidget',
    readFileSync('native/android/build.gradle.snippet', 'utf8'));
  console.log('Android: set MainActivity from native/android/MainActivity.kt.snippet');
} else {
  console.log('android/ not found. Run: npx cap add android');
}

if (existsSync('ios')) {
  cpSync('native/ios/App/App/KalendarWidgetPlugin.swift',
         'ios/App/App/KalendarWidgetPlugin.swift');
  console.log([
    'iOS manual steps in Xcode (cannot be scripted reliably):',
    '1. File > New > Target > Widget Extension, name: KalendarWidgets,',
    '   bundle id: my.kalendarmalaysia.app.widgets, uncheck Live Activity.',
    '2. Replace the generated Swift files with native/ios/KalendarWidgets/*.swift',
    '   (add all to the KalendarWidgets target, none to the App target).',
    '3. Signing & Capabilities: add App Groups',
    '   group.my.kalendarmalaysia.app to BOTH App and KalendarWidgets.',
    '4. App target Info: add URL scheme "kalendar" (see native/ios/Info.plist.snippet.xml).',
    '5. Deployment target iOS 17+ (containerBackground) for both targets.',
  ].join('\n'));
} else {
  console.log('ios/ not found. Run on a Mac: npx cap add ios');
}
