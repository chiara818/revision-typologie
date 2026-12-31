const V='bio-v202612311653',Q='v202612311653';
const FILES=['./','style.css?'+Q,'figs.js?'+Q,'data.js?'+Q,'app.js?'+Q,'yeseva.woff2','figtree.woff2','manifest.webmanifest','icon-192.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('bio-v202612311653'.split('-')[0]+'-v')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
 if(e.request.mode==='navigate'){e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();e.waitUntil(caches.open(V).then(k=>k.put('./',c)))}return r}).catch(()=>caches.open(V).then(c=>c.match('./'))));return}
 e.respondWith(caches.open(V).then(c=>c.match(e.request)).then(r=>r||fetch(e.request).then(n=>{if(n.ok){const c=n.clone();e.waitUntil(caches.open(V).then(k=>k.put(e.request,c)))}return n})))});
