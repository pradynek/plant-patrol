const CACHE_NAME = 'plant-patrol-v22';
const CORE_ASSETS = [
  './',
  './index.html',
  './index.css?v=22',
  './config.js?v=22',
  './app.js?v=22',
  './manifest.json',
  './assets/vendor/leaflet.css',
  './assets/vendor/leaflet.js',
  './assets/vendor/lucide.min.js',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/apple-touch-icon.png',
  './assets/rose.svg',
  './assets/sunflower.svg',
  './assets/monstera.svg',
  './assets/basil.svg',
  './assets/kudzu.webp',
  './assets/knotweed.webp',
  './assets/hogweed.webp',
  './assets/milkweed.webp',
  './assets/wineberry.webp'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  // Skip external APIs, map tiles, and zip downloads
  if (url.origin !== self.location.origin || url.pathname.endsWith('.zip')) {
    return;
  }

  // Network-first for HTML/JS/CSS so updates arrive fast, cache fallback offline
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response && response.status === 200 && response.type === 'basic') {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      })
      .catch(() => caches.match(request).then((cached) => cached || caches.match('./index.html')))
  );
});
