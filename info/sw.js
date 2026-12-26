// Garde l'application hors ligne ; les épisodes et les voix sont ajoutés par les boutons de la page.
const APP='furetcode-app-2',FILM='furetcode-film-1',TK='furetcode-tok-1',PY='furetcode-py-1',FILES=['./','index.html','viz.js','art.js','lecon.js','bank.js','annales.js','gen.js','app.js','exa.js','exa.css','exos.js','code.js','code.css','jv.js','jvw.js','pyw.js','pix.js','tokdata.js','tok.js','tok.css','pwa.js','pix.woff2','lil.woff2','fig.woff2','mono.woff2','vt.woff2','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(APP).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('furetcode-')&&x!==APP&&x!==FILM&&x!==TK&&x!==PY).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
async function film(r){const c=await (await caches.open(FILM)).match(r.url);if(!c)return fetch(r);const m=/bytes=(\d+)-(\d*)/.exec(r.headers.get('range')||'');if(!m)return c;
 const b=await c.blob(),s=+m[1],n=m[2]?Math.min(+m[2],b.size-1):b.size-1;return new Response(b.slice(s,n+1,'video/mp4'),{status:206,headers:{'Content-Type':'video/mp4','Accept-Ranges':'bytes','Content-Range':`bytes ${s}-${n}/${b.size}`,'Content-Length':String(n-s+1)}})}
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 if(u.pathname.endsWith('.mp4'))return e.respondWith(film(e.request));
 if(u.pathname.includes('/py/'))return e.respondWith(caches.open(PY).then(k=>k.match(u.href).then(h=>h||fetch(e.request).then(r=>{if(r.status===200)e.waitUntil(k.put(u.href,r.clone()));return r}))));
 if(u.pathname.endsWith('.mp3'))return e.respondWith(caches.open(TK).then(k=>k.match(u.href).then(h=>h||fetch(e.request).then(r=>{if(r.status===200)e.waitUntil(k.put(u.href,r.clone()));return r}))));
 e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();e.waitUntil(caches.open(APP).then(k=>k.put(e.request,c)))}return r}).catch(()=>caches.open(APP).then(k=>k.match(e.request,{ignoreSearch:true}))))});
