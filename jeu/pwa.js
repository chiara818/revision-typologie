if('serviceWorker' in navigator&&'caches' in self){
navigator.serviceWorker.register('sw.js').catch(()=>{});
const N=12,url=i=>new URL(`episode-${String(i).padStart(2,'0')}.mp4`,location.href.split('#')[0]).href;
const box=document.createElement('p'),b=document.createElement('button');b.className='b y';box.append(b);document.getElementById('foot').after(box);
const have=async()=>{const c=await caches.open('reiss-film-2');let n=0;for(let i=1;i<=N;i++)if(await c.match(url(i)))n++;return n};
const show=async()=>{const n=await have();b.disabled=n===N;b.textContent=n===N?'Film disponible hors ligne':n?`Continuer le téléchargement (${n} sur ${N})`:'Télécharger le film hors ligne (141 Mo)'};
b.onclick=async()=>{b.disabled=true;try{navigator.storage?.persist?.();const c=await caches.open('reiss-film-2');for(let i=1;i<=N;i++){if(await c.match(url(i)))continue;b.textContent=`Téléchargement : épisode ${i} sur ${N}`;const r=await fetch(url(i));if(r.status!==200)throw 0;await c.put(url(i),r)}await show()}catch(e){b.disabled=false;b.textContent='Interrompu. Toucher pour reprendre'}};
show().catch(()=>box.remove())}
