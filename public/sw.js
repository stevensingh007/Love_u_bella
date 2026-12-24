const CACHE_NAME = 'connected-v3';
const RELATIVE_STATIC_ASSETS = [
  './',
  'manifest.webmanifest',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable.png',
  'icons/apple-touch-icon.png',
  'icons/icon.svg',
];

const getStaticAssets = () =>
  RELATIVE_STATIC_ASSETS.map((asset) => new URL(asset, self.registration.scope).href);

// Install: pre-cache critical shell assets
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(getStaticAssets()).catch((err) => {
        console.warn('Pre-caching partial failure:', err);
      });
    })
  );
  self.skipWaiting();
});

// Activate: clean up older caches and claim clients immediately
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch: Network-first for navigation, stale-while-revalidate for static assets
self.addEventListener('fetch', (event) => {
  const req = event.request;
  const url = new URL(req.url);

  // Skip non-GET, external requests, and all /api/ routes
  if (
    req.method !== 'GET' ||
    url.origin !== self.location.origin ||
    url.pathname.includes('/api/')
  ) {
    return;
  }

  // Audio / Video streaming requests (range requests) — pass directly to network
  if (req.headers.has('range') || /\.(mp4|m4a|mp3|webm)$/i.test(url.pathname)) {
    return;
  }

  const canCacheResponse = (response) =>
    Boolean(
      response &&
        response.status === 200 &&
        response.status !== 206 &&
        !req.headers.has('range')
    );

  // HTML Page Navigation: Network first (no-store), fallback to cached page
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req, { cache: 'no-store' })
        .then((response) => {
          if (canCacheResponse(response)) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return response;
        })
        .catch(() => {
          return caches
            .match(req)
            .then((cached) => cached || caches.match(self.registration.scope));
        })
    );
    return;
  }

  // Static Assets (fonts, images, icons, scripts, styles): Cache-first with background revalidation
  event.respondWith(
    caches.match(req).then((cachedResponse) => {
      const fetchPromise = fetch(req)
        .then((networkResponse) => {
          if (canCacheResponse(networkResponse)) {
            const responseToCache = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, responseToCache));
          }
          return networkResponse;
        })
        .catch(() => cachedResponse);

      return cachedResponse || fetchPromise;
    })
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
