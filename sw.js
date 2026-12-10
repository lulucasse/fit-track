const C='fit-v2';
const F=['./','index.html','app.js','data.js','manifest.webmanifest','icon-180.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==C).map(k=>caches.delete(k))))));
self.addEventListener('fetch',e=>e.respondWith(fetch(e.request).then(r=>{
  if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}
  return r;
}).catch(()=>caches.match(e.request,{ignoreSearch:true}))));
