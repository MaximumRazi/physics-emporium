/* Revisio Perpetua: service worker.
 * Network first, cache as the fallback: online, a student always gets the newest files;
 * with no signal, the last copy that loaded. The worker never reloads a page: the app itself offers
 * "Update ready" on its home screen, between sessions (app.js section 11).
 * It shares the Emporium's address with the Superstars apps, so it touches only its own folder and
 * only caches whose names start with "perpetua-". */
const PREFIX = 'perpetua-', CACHE = PREFIX + 'v5';
const SHELL = ['./', 'emporium-ui.css', 'app.css', 'app.js',
  'fonts/cinzel-latin-wght-normal.woff2', 'fonts/inter-latin-wght-normal.woff2',
  'fonts/libre-baskerville-latin-400-normal.woff2', 'fonts/libre-baskerville-latin-700-normal.woff2', 'data/bank.json', 'data/cards.json', 'version.json',
  'manifest.webmanifest', 'icons/icon-192.png', 'background.webp', 'background-phone.webp'];
// Cloudflare redirects index.html to the folder address, and a browser refuses to open a page from a
// saved redirected response, so always save a clean copy.
const clean = async r => r.redirected ? new Response(await r.blob(), { status: 200, headers: { 'Content-Type': r.headers.get('Content-Type') || 'text/html; charset=utf-8' } }) : r;
const at = path => new URL(path, self.registration.scope).href;

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await Promise.all(SHELL.map(async path => {
      const response = await fetch(at(path), { cache: 'reload' });
      if (!response.ok) throw Error('Could not save ' + path);
      await cache.put(at(path), await clean(response));
    }));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) if (name.startsWith(PREFIX) && name !== CACHE) await caches.delete(name);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const request = event.request, url = new URL(request.url), scope = new URL(self.registration.scope);
  if (request.method !== 'GET' || url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return;
  const path = url.pathname.slice(scope.pathname.length);
  const key = at(path === 'index.html' ? './' : path || './');
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(request);
      if (response.ok && response.type === 'basic') event.waitUntil(clean(response.clone()).then(copy => cache.put(key, copy)));
      return response;
    } catch (e) {
      return await cache.match(key) || (request.mode === 'navigate' && await cache.match(at('./'))) || Response.error();
    }
  })());
});
