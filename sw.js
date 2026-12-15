/* SymChange bird capture: copy of the page for work without a connection.
   Keeps the page, its lists and icons on the device so that it starts anywhere.
   Uploads to GitHub never pass through this file. */
'use strict';

const CACHE = 'symchange-capture-v1';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'lists.json', 'icon-180.png', 'icon-192.png', 'icon-512.png'];

/* one entry per file, whatever query string the address carries */
function keyFor(u) {
  const x = new URL(u, self.location.href);
  return x.origin + x.pathname;
}

/* Safari refuses to open a page from a stored answer that came through a redirect: rebuild it without that mark */
async function clean(res) {
  if (!res.redirected) return res;
  const body = await res.blob();
  return new Response(body, { status: res.status, statusText: res.statusText, headers: res.headers });
}

async function fetchFresh(key) {
  const res = await fetch(new Request(key, { cache: 'no-cache' }));
  if (!res || !res.ok || res.type !== 'basic') return res;
  return clean(res);
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await Promise.all(SHELL.map(async u => {
      try {
        const key = keyFor(u);
        const res = await fetchFresh(key);
        if (res && res.ok) await cache.put(key, res);
      } catch (e) { /* a missing file must not stop the installation */ }
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(n => n.startsWith('symchange-capture-') && n !== CACHE).map(n => caches.delete(n)));
    await self.clients.claim();
    /* keep a copy of the page under the exact address it was opened from */
    const cache = await caches.open(CACHE);
    const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    await Promise.all(wins.map(async w => {
      try {
        const key = keyFor(w.url);
        if (await cache.match(key)) return;
        const res = await fetchFresh(key);
        if (res && res.ok) await cache.put(key, res);
      } catch (e) { /* without a connection at this moment: the next start stores it */ }
    }));
  })());
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;                       /* uploads go straight to the network */
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;        /* other sites are not touched */
  const key = url.origin + url.pathname;
  const wantFresh = url.searchParams.has('fresh');        /* "Reload lists": network first */

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(key);
    const refresh = fetchFresh(key)
      .then(async res => {
        if (res && res.ok && res.type !== 'opaque') await cache.put(key, res.clone());
        return res;
      })
      .catch(() => null);
    if (wantFresh) {
      const res = await refresh;
      if (res && res.ok) return res;
      if (hit) return hit;
    }
    /* answer from the device at once, fetch a newer version in the background for the next start */
    if (hit) { event.waitUntil(refresh); return hit; }
    const res = await refresh;
    if (res) return res;
    if (req.mode === 'navigate') {
      const page = (await cache.match(keyFor('index.html'))) || (await cache.match(keyFor('./')));
      if (page) return page;
    }
    return new Response('No connection, and this file is not stored on the device yet.',
      { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  })());
});
