/* KALENDAR MALAYSIA service worker, offline app shell.
   Prayer schedules are cached by the app itself (localStorage) with
   timestamps; this worker only caches the static shell so stale prayer
   data is never presented as fresh. */
const CACHE = 'kalendar-malaysia-v8-yellow-school';
const CORE = ['./', 'index.html', 'manifest.json'];
const OPTIONAL = [
  'icon-192.png', 'icon-512.png', 'maskable-512.png',
  'apple-touch-icon.png', 'favicon-32.png', 'favicon-16.png',
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE)
    .then(cache => cache.addAll(CORE)
      .then(() => Promise.allSettled(OPTIONAL.map(url => cache.add(url)))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return; // e-Solat: network only
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request)
      .then(res => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put('index.html', copy));
        }
        return res;
      })
      .catch(() => caches.match('index.html').then(hit => hit || caches.match('./'))));
    return;
  }
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(res => {
    if (res.ok) {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy));
    }
    return res;
  })));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(clients.matchAll({ type: 'window' }).then(list => {
    if (list.length) return list[0].focus();
    return clients.openWindow('./index.html');
  }));
});
