// Garde le jeu hors ligne ; les épisodes sont ajoutés par le bouton de la page.
const APP='reiss-app-1',FILM='reiss-film-1',FILES=['./','index.html','app.js','art.js','bank.js','pwa.js','lil.woff2','fig.woff2','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(APP).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('reiss-app')&&x!==APP).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
async function film(r){const c=await (await caches.open(FILM)).match(r.url);if(!c)return fetch(r);const m=/bytes=(\d+)-(\d*)/.exec(r.headers.get('range')||'');if(!m)return c;
 const b=await c.blob(),s=+m[1],n=m[2]?Math.min(+m[2],b.size-1):b.size-1;return new Response(b.slice(s,n+1,'video/mp4'),{status:206,headers:{'Content-Type':'video/mp4','Accept-Ranges':'bytes','Content-Range':`bytes ${s}-${n}/${b.size}`,'Content-Length':String(n-s+1)}})}
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 if(u.pathname.endsWith('.mp4'))return e.respondWith(film(e.request));
 e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();e.waitUntil(caches.open(APP).then(k=>k.put(e.request,c)))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
