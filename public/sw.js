const CACHE = 'foodworld-v1';
const ASSETS = ['/', '/css/main.css', '/js/main.js', '/explore'];

self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS))));
self.addEventListener('fetch', e => e.respondWith(
  caches.match(e.request).then(r => r || fetch(e.request))
));
