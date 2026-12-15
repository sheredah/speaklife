const CACHE_NAME = 'speaklife-v2-core';
const CORE_PATHS = [
  '',
  'dashboard/',
  'situations/',
  'vocabulary/',
  'sentences/',
  'reader/',
  'library/',
  'review/',
  'simulator/',
  'mistakes/',
  'shadowing/',
  'quality/',
  'manifest.webmanifest',
];

function resolveScopedUrls() {
  const scope = self.registration?.scope || '/';
  return CORE_PATHS.map((p) => new URL(p, scope).toString());
}

self.addEventListener('install', (event) => {
  self.skipWaiting();
  const urls = resolveScopedUrls();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return Promise.allSettled(urls.map((url) => cache.add(url)));
    })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Navigation requests: network first, cache fallback
  if (req.mode === 'navigate') {
    const scope = self.registration?.scope || '/';
    const fallbackUrl = new URL('dashboard/', scope).toString();
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          return res;
        })
        .catch(() => caches.match(req).then((cached) => cached || caches.match(fallbackUrl)))
    );
    return;
  }

  // Static JS/CSS/icons: stale-while-revalidate
  event.respondWith(
    caches.match(req).then((cached) => {
      const networkFetch = fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => cached);
      return cached || networkFetch;
    })
  );
});
