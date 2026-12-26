const CACHE='tdb-v7';
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{const keys=await caches.keys();await Promise.all(keys.filter(k=>/^tdb-v\d+$/.test(k)&&k!==CACHE).map(k=>caches.delete(k)));await self.clients.claim()})()));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url),scope=new URL(self.registration.scope);
 if(e.request.method!=='GET'||u.origin!==scope.origin||!u.pathname.startsWith(scope.pathname))return;
 // Edition index and dated JSON are always fetched by app.js with no-store,
 // a unique query parameter and an explicit labelled local offline fallback.
 if(u.pathname.endsWith('.json'))return;
 const asset=/\.(css|js|png|svg)$/.test(u.pathname)&&u.searchParams.has('v');
 const page=e.request.mode==='navigate'||u.pathname.endsWith('.html')||u.pathname===scope.pathname;
 if(!asset&&!page)return;
 e.respondWith((async()=>{
 const cache=await caches.open(CACHE),cached=await cache.match(e.request);
 if(asset&&cached)return cached;
 try{
  let request=e.request;
  if(page){const fresh=new URL(e.request.url);fresh.searchParams.set('_tdb_shell',Date.now().toString(36));request=new Request(fresh.href,{cache:'no-store',credentials:'same-origin',redirect:'follow'})}
  const response=await fetch(request,{cache:'no-store'});
  if(response.ok){try{await cache.put(e.request,response.clone())}catch{}return response}
  if(page&&response.status>=500&&cached)return cached;return response
 }catch(err){if(cached)return cached;throw err}
 })())
});