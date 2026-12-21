// Bump the version whenever a bundled resource changes.
const prefix = 'kana-offline:' + self.registration.scope + ':';
const cacheName = prefix + 'n5-v1.0-12';
const resources = ['kana-start.html', 'kana.webmanifest', 'kana-icon.png']
  .map(name => new URL(name, self.registration.scope).href);

// A transient gateway failure should not abort an entire offline download.
async function installAsset(url) {
  for (let attempt = 0; ; attempt++) {
    try {
      const response = await fetch(url, {cache:attempt ? 'reload' : 'no-cache'});
      if (attempt === 2 || ![408, 500, 502, 503, 504].includes(response.status)) return response;
    } catch (error) {
      if (attempt === 2) throw error;
    }
    await new Promise(resolve => setTimeout(resolve, 600 * (attempt + 1)));
  }
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    try {
      const [documentUrl, ...assets] = resources;
      for (const url of [...assets, documentUrl]) {
        const response = await installAsset(url);
        if (!response.ok) throw new Error('Offline resource unavailable: ' + url);
        const pack = url.match(/speech-([a-f0-9]{16})[.]json$/);
        if (pack) {
          const body = await response.arrayBuffer();
          const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', body));
          const prefix = Array.from(hash.slice(0,8), b => b.toString(16).padStart(2,'0')).join('');
          if (prefix !== pack[1]) throw new Error('Incomplete audio download');
          await cache.put(url, new Response(body, {headers:{'Content-Type':'application/json'}}));
        } else if (url === documentUrl) {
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
