const CACHE_NAME = 'astromath-v1';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  'https://cdn.tailwindcss.com',
  'https://fonts.googleapis.com/css2?family=Fredoka:wght@300;400;500;600;700&display=swap',
  'https://www.transparenttextures.com/patterns/stardust.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      // We attempt to cache core assets. 
      // Note: Some cross-origin assets might be opaque, but for a simple app this is often sufficient.
      return cache.addAll(ASSETS_TO_CACHE);
    })
  );
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  // 1. IGNORE API calls: Always go to network, let them fail if offline (handled by app logic)
  if (url.hostname.includes('generativelanguage.googleapis.com')) {
    return;
  }

  // 2. HANDLE APP ASSETS
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        // Return cached response immediately
        
        // Optional: Implement Stale-While-Revalidate logic here for specific assets like esm.sh
        // to ensure we update to new versions eventually
        if (url.hostname === 'esm.sh') {
             fetch(event.request).then(networkResponse => {
                 if(networkResponse && networkResponse.status === 200) {
                     caches.open(CACHE_NAME).then(cache => {
                         cache.put(event.request, networkResponse);
                     });
                 }
             }).catch(() => {});
        }
        
        return cachedResponse;
      }

      // Not in cache, fetch from network
      return fetch(event.request).then((networkResponse) => {
        // Check if valid response
        if (!networkResponse || networkResponse.status !== 200 || networkResponse.type !== 'basic' && networkResponse.type !== 'cors' && networkResponse.type !== 'opaque') {
          return networkResponse;
        }

        // Cache the new resource (e.g. JS chunks, other images)
        const responseToCache = networkResponse.clone();
        caches.open(CACHE_NAME).then((cache) => {
          cache.put(event.request, responseToCache);
        });

        return networkResponse;
      }).catch(() => {
          // If both cache and network fail (offline), we could return a fallback here
          // For now, the app logic handles missing data well.
      });
    })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});