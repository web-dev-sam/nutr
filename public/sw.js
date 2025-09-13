const CACHE_NAME = 'nutr-v1';
const urlsToCache = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/favicon.ico'
];

// Install event - cache minimal resources for offline fallback
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('Service Worker: Caching minimal files for offline fallback');
        return cache.addAll(urlsToCache);
      })
      .then(() => {
        console.log('Service Worker: Minimal files cached');
        return self.skipWaiting();
      })
  );
});

// Activate event - clean old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log('Service Worker: Deleting old cache', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => {
      console.log('Service Worker: Activated');
      return self.clients.claim();
    })
  );
});

// Network-first strategy: Always try network, fallback to cache only when offline
self.addEventListener('fetch', (event) => {
  event.respondWith(
    fetch(event.request)
      .then((networkResponse) => {
        // If network request succeeds, return it directly
        // Don't cache anything - always fresh from network
        console.log('Service Worker: Serving fresh from network:', event.request.url);
        return networkResponse;
      })
      .catch(() => {
        // Network failed - try cache as fallback for offline access
        console.log('Service Worker: Network failed, trying cache for:', event.request.url);
        return caches.match(event.request)
          .then((cachedResponse) => {
            if (cachedResponse) {
              console.log('Service Worker: Serving from cache:', event.request.url);
              return cachedResponse;
            }
            // If nothing in cache either, let it fail
            throw new Error('No network and no cache available');
          });
      })
  );
});