// Bump the version whenever a bundled resource changes.
const prefix = 'kana-offline:' + self.registration.scope + ':';
const cacheName = prefix + '2026-12-11.23';
const resources = ['kana-start.html', 'kana.webmanifest', 'kana-icon.png']
  .map(name => new URL(name, self.registration.scope).href);

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    try {
      const [documentUrl, ...assets] = resources;
      for (const url of [...assets, documentUrl]) {
        const response = await fetch(url, {cache:'no-cache'});
        if (!response.ok) throw new Error('Offline resource unavailable: ' + url);
        if (url === documentUrl) {
          // Persistent Chromium may fail to cache a large network-backed Blob.
          const body = await response.arrayBuffer();
          const contentType = response.headers.get('Content-Type') || 'text/html; charset=utf-8';
          await cache.put(url, new Response(body, {headers:{'Content-Type':contentType}}));
        } else {
          await cache.put(url, response);
        }
      }
    } catch (error) {
      await caches.delete(cacheName);
      throw error;
    }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(prefix) && key !== cacheName) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  url.hash = '';
  const target = request.mode === 'navigate' && url.href === self.registration.scope
    ? resources[0] : url.href;
  if (!resources.includes(target)) return;
  event.respondWith(caches.open(cacheName).then(async cache =>
    (await cache.match(target)) || fetch(request)));
});
