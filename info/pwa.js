if('serviceWorker' in navigator&&'caches' in self){
navigator.serviceWorker.register('sw.js').catch(()=>{});
const N=13,url=i=>new URL(`episode-${String(i).padStart(2,'0')}.mp4`,location.href.split('#')[0]).href;
const box=document.createElement('p'),b=document.createElement('button');b.className='b y';box.append(b);document.getElementById('foot').after(box);
const have=async()=>{const c=await caches.open('furetcode-film-1');let n=0;for(let i=1;i<=N;i++)if(await c.match(url(i)))n++;return n};
const show=async()=>{const n=await have();b.disabled=n===N;b.textContent=n===N?'Film disponible hors ligne':n?`Continuer le téléchargement (${n} sur ${N})`:'Télécharger le film hors ligne (148 Mo)'};
b.onclick=async()=>{b.disabled=true;try{navigator.storage?.persist?.();const c=await caches.open('furetcode-film-1');for(let i=1;i<=N;i++){if(await c.match(url(i)))continue;b.textContent=`Téléchargement : épisode ${i} sur ${N}`;const r=await fetch(url(i));if(r.status!==200)throw 0;await c.put(url(i),r)}await show()}catch(e){b.disabled=false;b.textContent='Interrompu. Toucher pour reprendre'}};
show().catch(()=>box.remove());
// Voix des FuretTok
const p2=document.createElement('p'),d=document.createElement('button');d.className='b y';p2.append(d);box.after(p2);const L=TOK.map(t=>new URL(`tk/${t.d+1}-${t.s}.mp3`,location.href.split('#')[0]).href);
const left=async()=>{const h=new Set((await (await caches.open('furetcode-tok-1')).keys()).map(r=>r.url));return L.filter(u=>!h.has(u))},sh=async()=>{const n=(await left()).length;d.disabled=!n;d.textContent=n?'Télécharger les FuretTok hors ligne (23 Mo)':'FuretTok disponibles hors ligne'};
d.onclick=async()=>{d.disabled=true;try{navigator.storage?.persist?.();const c=await caches.open('furetcode-tok-1'),l=await left();let n=L.length-l.length;await Promise.all([0,1,2,3].map(async()=>{for(let u;u=l.pop();){const r=await fetch(u);if(r.status!==200)throw 0;await c.put(u,r);d.textContent=`Téléchargement : ${++n} sur ${L.length}`}}));await sh()}catch(e){d.disabled=false;d.textContent='Interrompu. Toucher pour reprendre'}};
sh().catch(()=>p2.remove())
// Python
const p3=document.createElement('p'),y=document.createElement('button');y.className='b y';p3.append(y);p2.after(p3);const PF=['pyodide.js','pyodide.asm.js','pyodide.asm.wasm','python_stdlib.zip','pyodide-lock.json'].map(f=>new URL('py/'+f,location.href.split('#')[0]).href);
const pl=async()=>{const c=await caches.open('furetcode-py-1'),o=[];for(const u of PF)if(!await c.match(u))o.push(u);return o},ps=async()=>{const n=(await pl()).length;y.disabled=!n;y.textContent=n?'Télécharger Python hors ligne (14 Mo)':'Python disponible hors ligne'};
y.onclick=async()=>{y.disabled=true;y.textContent='Téléchargement de Python…';try{navigator.storage?.persist?.();const c=await caches.open('furetcode-py-1');for(const u of await pl()){const r=await fetch(u);if(r.status!==200)throw 0;if(!await c.match(u))await c.put(u,r)}await ps()}catch(e){y.disabled=false;y.textContent='Interrompu. Toucher pour reprendre'}};
ps().catch(()=>p3.remove())}
