// Hors ligne : réseau d'abord (pour les mises à jour), copie gardée sinon
const APP='motpourmot-1',FILES=['./','index.html','app.js','check.js','data.js','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png',...['can','gland','gren','lc','lum','min','motif','peau','pist','tir'].map(n=>`img/s_${n}.jpg`)];
self.addEventListener('install',e=>e.waitUntil(caches.open(APP).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('motpourmot-')&&x!==APP).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();e.waitUntil(caches.open(APP).then(k=>k.put(e.request,c)))}return r}).catch(()=>caches.open(APP).then(k=>k.match(e.request,{ignoreSearch:true}))))});
