const CACHE='tdb-v11';
const base=()=>new URL(self.registration.scope);
const url=path=>new URL(path,base()).href;
const shellPaths=['index.html','reader.html','style.css?v=11','app.js?v=11'];
self.addEventListener('install',e=>e.waitUntil((async()=>{
 // Prepare both app shells, including reader, so any cached edition can be read offline.
 const cache=await caches.open(CACHE);
 for(const path of shellPaths){const response=await fetch(url(path),{cache:'no-store'});if(!response.ok)throw Error('Shell fetch failed: '+path);await cache.put(url(path),response)}
 await self.skipWaiting()
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{const keys=await caches.keys();await Promise.all(keys.filter(k=>/^tdb-v\d+$/.test(k)&&k!==CACHE).map(k=>caches.delete(k)));await self.clients.claim()})()));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url),scope=base();
 if(e.request.method!=='GET'||u.origin!==scope.origin||!u.pathname.startsWith(scope.pathname))return;
 if(u.pathname.endsWith('.json'))return;
 const asset=/\.(css|js|png|svg)$/.test(u.pathname)&&u.searchParams.has('v');
 const isReader=u.pathname===new URL('reader.html',scope).pathname;
 const isHome=u.pathname===scope.pathname||u.pathname===new URL('index.html',scope).pathname;
 const page=isReader||isHome;
 if(!asset&&!page)return;
 e.respondWith((async()=>{
 const cache=await caches.open(CACHE),key=isReader?url('reader.html'):isHome?url('index.html'):e.request,cached=await cache.match(key);
 // Reader content lives in edition JSON, not in its static template. The
 // versioned template is ready immediately and the SW upgrade refreshes it.
 if((isReader||asset)&&cached)return cached;
 try{
  let request=e.request;
  if(page){const fresh=new URL(e.request.url);fresh.searchParams.set('_tdb_shell',Date.now().toString(36));request=new Request(fresh.href,{cache:'no-store',credentials:'same-origin',redirect:'follow'})}
  const response=await fetch(request,{cache:'no-store'});
  if(response.ok){try{await cache.put(key,response.clone())}catch{}return response}
  if(page&&response.status>=500&&cached)return cached;return response
 }catch(err){if(cached)return cached;throw err}
 })())
});
