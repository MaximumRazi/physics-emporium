const CACHE="esat-superstars-v1-a8e86f40a891-r3";
const FILES=["./index.html", "./manifest.webmanifest", "./pwa.js", "./icon-192.png", "./icon-512.png", "./apple-touch-icon.png", "./background.webp"];
// Keep this cache isolated from other Emporium apps.
const PREFIX='esat-superstars-v1-';
const clean=async r=>r.redirected?new Response(await r.blob(),{status:200,headers:{'Content-Type':r.headers.get('Content-Type')||'text/html; charset=utf-8'}}):r;
self.addEventListener('install',e=>{
  // Cloudflare redirects index.html to the folder address. A browser refuses to open a page from a
  // saved redirected response ("This site can't be reached"), so save a clean copy of each file instead.
  e.waitUntil((async()=>{
    const c=await caches.open(CACHE);
    await Promise.all(FILES.map(async p=>{
      const url=new URL(p,self.registration.scope),r=await fetch(new Request(url,{cache:'reload'}));
      if(!r.ok)throw Error('Could not save '+p);
      await c.put(url,await clean(r));
    }));
    await self.skipWaiting(); // replace a broken earlier version straight away
  })());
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