// Denkpause, Offline-Speicher.
// Seite: zuerst Netz mit 3 Sekunden Frist, am HTTP-Zwischenspeicher vorbei, damit Updates ankommen; sonst aus dem Speicher.
// Übrige Dateien (Schriften, Symbole): zuerst Speicher, im Hintergrund auffrischen.
const C='denkpause-v3';
const FILES=['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png',
 'fonts/barlow-400-latin.woff2','fonts/barlow-400-latin-ext.woff2','fonts/barlow-600-latin.woff2','fonts/barlow-600-latin-ext.woff2',
 'fonts/barlow-semi-condensed-600-latin.woff2','fonts/barlow-semi-condensed-600-latin-ext.woff2',
 'fonts/barlow-semi-condensed-700-latin.woff2','fonts/barlow-semi-condensed-700-latin-ext.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('denkpause-')&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const put=(req,res)=>{if(res&&res.ok){const cl=res.clone();caches.open(C).then(c=>c.put(req,cl))}return res};
const fromCache=r=>caches.match(r).then(h=>h||caches.match('./'));
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET'||!r.url.startsWith(self.location.origin))return;
 if(r.mode==='navigate'){
  e.respondWith(new Promise(done=>{
   let settled=false;const fin=p=>{if(!settled){settled=true;done(p)}};
   const t=setTimeout(()=>fromCache(r).then(h=>{if(h)fin(h)}),3000);
   fetch(r.url,{cache:'no-cache',credentials:'same-origin'}).then(res=>{clearTimeout(t);fin(put(r,res))}).catch(()=>{clearTimeout(t);fin(fromCache(r).then(h=>h||Response.error()))});
  }));
  return;
 }
 e.respondWith(caches.match(r).then(hit=>{const net=fetch(r).then(res=>put(r,res)).catch(()=>hit);return hit||net}));
});
