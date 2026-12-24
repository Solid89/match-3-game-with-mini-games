// Written by tools/pack.mjs. Keeps a full copy of the game on the phone.
// A new version is fetched whole in the background, waits until the game is closed, and is used the next time it opens.
const V = 'lane ' + 'VERSION', FILES = ['FILES'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(async c => {
  const old = (await caches.keys()).filter(k => k.startsWith('lane ') && k !== V);
  for (let i = 0; i < FILES.length; i += 8) await Promise.all(FILES.slice(i, i + 8).map(f => c.add(new Request(f, { cache: 'no-cache' }))));   // unchanged files answer "not modified" and cost almost nothing
  if (!old.length) await self.skipWaiting();
})));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('lane ') && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { if (e.request.method === 'GET' && new URL(e.request.url).origin === location.origin) e.respondWith(caches.open(V).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request))); });
