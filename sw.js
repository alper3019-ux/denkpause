// Denkpause – Offline-Cache. Seite: zuerst Netz (Updates kommen sofort), offline aus dem Cache.
// Übrige Dateien: zuerst Cache, im Hintergrund aktualisieren.
const C='denkpause-v2';
const FILES=['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const put=(req,res)=>{if(res.ok){const cl=res.clone();caches.open(C).then(c=>c.put(req,cl))}return res};
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  if(r.mode==='navigate'){e.respondWith(fetch(r).then(res=>put(r,res)).catch(()=>caches.match(r).then(h=>h||caches.match('./'))));return}
  e.respondWith(caches.match(r).then(hit=>{const net=fetch(r).then(res=>put(r,res)).catch(()=>hit);return hit||net}));
});
