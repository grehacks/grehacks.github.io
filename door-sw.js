// Copyright (c) 2026 Juan Vega. All rights reserved.
// Lets the door page open with no connection, at the short address and at the app's own (server/index.js gives it from here). It only
// looks after /door: every other page goes straight to the server. The page itself puts its files in the cache (door-sync.js), under
// their name alone, because the app's address changes; here they are handed back when it can't be reached.
const CACHE = 'gl-door';
const PATIENCE = 2500; // weak signal can hang for a minute: past this, the saved copy is better
let downUntil = 0; // one file that didn't come is enough to stop waiting for each of the others

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.pathname.startsWith('/api/') || url.pathname === '/go.json') return; // go.json: where the app is now
  e.respondWith(answer(e.request, url.pathname));
});

async function answer(request, pathname) {
  const saved = await (await caches.open(CACHE)).match(pathname);
  if (!saved) return fetch(request);
  if (Date.now() < downUntil) return saved;
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), PATIENCE);
  try {
    const res = await fetch(request.url, { signal: stop.signal, cache: 'no-cache' });
    // A tunnel with nothing behind it answers with an error page of its own.
    if (res.ok) return res;
  } catch {
  } finally {
    clearTimeout(timer);
  }
  downUntil = Date.now() + 15_000;
  return saved;
}
