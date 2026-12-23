const CACHE="esat-superstars-v1-d7b26c215e81";
const FILES=["./index.html", "./manifest.webmanifest", "./pwa.js", "./icon-192.png", "./icon-512.png", "./apple-touch-icon.png"];
// Keep this cache isolated from other Emporium apps.
const PREFIX='esat-superstars-v1-';
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(p=>new Request(new URL(p,self.registration.scope),{cache:'reload'})))));
});
self.addEventListener('activate',e=>{
  e.waitUntil((async()=>{
    for(const name of await caches.keys())if(name.startsWith(PREFIX)&&name!==CACHE)await caches.delete(name);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const url=new URL(e.request.url),scope=new URL(self.registration.scope);
  if(url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname))return;
  const path=url.pathname.slice(scope.pathname.length);
  if(e.request.mode==='navigate'&&(path===''||path==='index.html')){
    e.respondWith(caches.open(CACHE).then(async c=>await c.match(new URL('index.html',scope))||fetch(e.request)));
  }else if(FILES.includes('./'+path)){
    e.respondWith(caches.open(CACHE).then(async c=>await c.match(new URL(path,scope))||fetch(e.request)));
  }
});