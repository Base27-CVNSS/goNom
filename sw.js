'use strict';
const prefix='goNom:'+self.registration.scope+':';
const cacheName=prefix+'be86cb290a5b3e7';
const paths=["index.html", "web/app.js", "web/codes.js", "web/cv.js", "web/cvnss.js", "web/dongson.svg", "web/engine.js", "web/evidence.js", "web/fonts/BeVietnamPro-Regular.ttf", "web/fonts/BeVietnamPro-SemiBold.ttf", "web/fonts/GoNomSerif.woff2", "web/fonts/Lora.ttf", "web/fonts/NNVKhaiNom.woff2", "web/fonts/NNVKhaiNomExt.woff2", "web/fonts/NomNaTong-ExtBG.woff2", "web/fonts/PlayfairDisplay.ttf", "web/grid.svg", "web/icon128.png", "web/icon16.png", "web/icon48.png", "web/meta.js", "web/parts.js", "web/resources.js", "web/river.svg", "web/seal.svg", "web/style.css", "web/words.js", "web/works.js"];
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(cacheName);
 await cache.addAll(paths.map(p=>new Request(new URL(p,self.registration.scope),{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==cacheName)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url);
 if(e.request.method!=='GET'||!url.href.startsWith(self.registration.scope))return;
 const localPath=url.pathname.slice(new URL(self.registration.scope).pathname.length);
 const file=localPath||'index.html';
 if(paths.includes(file))e.respondWith(caches.open(cacheName).then(async c=>(await c.match(new URL(file,self.registration.scope).href))||fetch(e.request)));
});
