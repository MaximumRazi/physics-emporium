// Physics Superstars: works offline. Only this folder is touched.
// The cache name changes whenever a file changes (written by build/build_site.py).
const PREFIX = "physics-superstars-", CACHE = PREFIX + "dc0cb669c2d8";
const FILES = ["./", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./apple-touch-icon.png", "./background.webp"];
// A browser refuses to open a page from a saved redirected response, so always save a clean copy.
const clean = async r => r.redirected ? new Response(await r.blob(), { status: 200, headers: { "Content-Type": r.headers.get("Content-Type") || "text/html; charset=utf-8" } }) : r;
self.addEventListener("install", e => e.waitUntil((async () => {
  const c = await caches.open(CACHE);
  await Promise.all(FILES.map(async p => {
    const url = new URL(p, self.registration.scope), r = await fetch(new Request(url, { cache: "reload" }));
    if (!r.ok) throw Error("Could not save " + p);
    await c.put(url, await clean(r));
  }));
  await self.skipWaiting();
})()));
self.addEventListener("activate", e => e.waitUntil((async () => {
  for (const n of await caches.keys()) if (n.startsWith(PREFIX) && n !== CACHE) await caches.delete(n);
  await self.clients.claim();
})()));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url), scope = new URL(self.registration.scope);
  if (url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return;
  let path = url.pathname.slice(scope.pathname.length); if (path === "index.html") path = "";
  if (FILES.includes("./" + path)) e.respondWith(caches.open(CACHE).then(async c => await c.match(new URL("./" + path, scope)) || fetch(e.request)));
});
