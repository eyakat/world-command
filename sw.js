const CACHE='world-command-static-2';
const SHELL=['./','./index.html','./play.html','./mark.svg','./icon-192.png','./icon-512.png','./manifest.webmanifest','./ui.css','./game.js','./map.js','./motion.js','./sensors.js','./models.js','./instruments.js','./sim.js','./atlas.webp','./map-dark.webp','./map-light.webp'];
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);await cache.addAll(SHELL.map(p=>new Request(new URL(p,self.registration.scope),{cache:'reload'})));await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith('world-command-static-')&&key!==CACHE)await caches.delete(key);await self.clients.claim()})()));
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);if(request.method!=='GET'||url.origin!==location.origin||!url.href.startsWith(self.registration.scope))return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  if(request.mode!=='navigate'){const old=await cache.match(request);if(old)return old}
  try{const response=await fetch(request);if(response.ok&&!response.redirected)await cache.put(request,response.clone());return response}
  catch(e){return await cache.match(request,{ignoreSearch:true})||Response.error()}
 })());
});
