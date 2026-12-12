// Explorer Club offline cache. Change VERSION whenever any file changes.
const VERSION = 'explorer-club-1.0.0';
const FILES = [
  './',
  'index.html',
  'privacy.html',
  'manifest.webmanifest',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'fonts/fonts.css',
  'fonts/baloo-2-latin-500-normal.woff2',
  'fonts/baloo-2-latin-700-normal.woff2',
  'fonts/baloo-2-latin-800-normal.woff2',
  'fonts/baloo-2-latin-ext-500-normal.woff2',
  'fonts/baloo-2-latin-ext-700-normal.woff2',
  'fonts/baloo-2-latin-ext-800-normal.woff2',
  'fonts/baloo-2-vietnamese-500-normal.woff2',
  'fonts/baloo-2-vietnamese-700-normal.woff2',
  'fonts/baloo-2-vietnamese-800-normal.woff2'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Cache first, then network; pages fall back to the cached home page when offline.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(hit => {
      if (hit) return hit;
      return fetch(req).then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
        return res;
      }).catch(() => req.mode === 'navigate' ? caches.match('index.html') : Response.error());
    })
  );
});
