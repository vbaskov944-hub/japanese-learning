// Bump the version whenever a bundled resource changes.
const prefix = 'kana-offline:' + self.registration.scope + ':';
const cacheName = prefix + '2026-12-11.15';
const resources = ['kana-start.html', 'kana.webmanifest', 'kana-icon.png']
  .map(name => new URL(name, self.registration.scope).href);

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    try {
      await cache.addAll(resources.map(url => new Request(url, {cache:'no-cache'})));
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
