/* Mise en cache de « Mes révisions » pour fonctionner hors connexion. */
const V='revisions-v4';
const SHELL=['./','index.html','hub.css','hub.js','data/plan.js','data/dossiers.js','data/resumes.js','play.js','data/content.js','data/dossiers.js','play.js','data/content.js','fig.woff2','lil.woff2',
 'manifest.webmanifest','icons/icon-192.png','icons/icon-512.png',
 'style.css','app.js','data/content.js'];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(V).then(c=>Promise.allSettled(SHELL.map(u=>c.add(u)))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith(
    fetch(e.request).then(r=>{
      if(r&&r.ok){const c=r.clone();caches.open(V).then(k=>k.put(e.request,c))}
      return r;
    }).catch(()=>caches.match(e.request).then(r=>r||caches.match('index.html')))
  );
});
