/* play.js — tout le contenu des anciennes apps, rendu dans le hub.
   Mêmes identifiants et mêmes clés localStorage que les apps d'origine :
   la progression est partagée dans les deux sens. */
(function(){
'use strict';
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const DAY=864e5, GAP=[0,1,2,4,7,12];
const mid=()=>{const t=new Date();t.setHours(0,0,0,0);return +t};
const today=(t=new Date())=>`${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,0)}-${String(t.getDate()).padStart(2,0)}`;
const hash=s=>{let h=5381;for(const c of s)h=(h*33^c.charCodeAt(0))>>>0;return h.toString(36)};
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};

/* ---- sources ---- */
const SRC={
 typo    :{cle:'reiss',    dir:'jeu/',     fich:['bank.js','lecon.js','annales.js'], nom:'Typologie des traces'},
 methodo :{cle:'furetmeth',dir:'methodo/', fich:['bank.js','lecon.js','annales.js'], nom:'Méthodologie'},
 info    :{cle:'furetcode',dir:'info/',    fich:['bank.js','lecon.js','annales.js'], nom:'Informatique'},
 crimino :{cle:'crimino.v1',dir:'crimino/',fich:['bank.js'],                         nom:'Criminologie'}
};
const cache={};

async function charge(m){
 if(cache[m])return cache[m];
 const s=SRC[m];if(!s)throw new Error('pas de contenu pour '+m);
 const txt=await Promise.all(s.fich.map(f=>fetch(s.dir+f).then(r=>{if(!r.ok)throw new Error(f);return r.text()})));
 const noms=['BANK','LECON','ANN','CHAPS'];
 const ret=new Function(txt.join('\n;\n')+'\n;return {'+noms.map(n=>`${n}:typeof ${n}!=="undefined"?${n}:null`).join(',')+'}')();
 const ALL=[];
 if(ret.BANK&&m!=='crimino'){
  ret.BANK.forEach((d,i)=>d.forEach(x=>ALL.push({
    d:i,k:x[0],q:x[1],a:x[2],e:x[3]||'',c:x[4]&&x[4].c,
    id:i+1+hash(x[0]+x[1]+((x[4]&&x[4].c)||''))})));
  const I=ret.ANN&&ret.ANN.I;
  if(I)for(const k in I){const x=I[k],b={d:x.d,q:x.q,e:x.e||'',c:x.c,id:'a_'+k,y:x.y,mo:x.mo,ann:1};
    if(x.k==='M'){ if(x.m) ALL.push({...b,k:'M',a:x.o,g:x.g});
                   else ALL.push({...b,k:'Q',a:[x.o[x.g[0]],...x.o.filter((_,i)=>i!==x.g[0])]}); }
    else ALL.push({...b,k:'Q',a:['Voir le modèle'],ac:x.a,av:x.w,op:1});}
 }
 cache[m]={...ret,ALL,cle:s.cle,dir:s.dir,nom:s.nom};
 return cache[m];
}

/* ---- progression (format identique aux apps d'origine) ---- */
function lire(cle){try{const o=JSON.parse(localStorage.getItem(cle)||'null');return o&&typeof o==='object'?o:null}catch(e){return null}}
function etat(cle){
 const d={v:1,it:{},xp:0,days:{},ex:[],vt:{},vf:0,snd:1},o=lire(cle);
 return o?{...d,...o,it:{...(o.it||{})},days:{...(o.days||{})}}:d;
}
function ecrire(cle,S){try{localStorage.setItem(cle,JSON.stringify(S))}catch(e){}}
function noter(cle,x,ok){
 const S=etat(cle),o=S.it[x.id]||[0,0,0],m=mid();
 let b=o[0];
 if(ok) b=(o[1]<=m||!b)?Math.min(5,b+1):b; else b=0;
 S.it[x.id]=[b,ok?m+GAP[b]*DAY:m,Date.now()];
 S.days[today()]=(S.days[today()]||0)+1;
 ecrire(cle,S);
}
function tirer(cle,pool,n){
 const S=etat(cle),m=mid(),w=[],due=[],nw=[],rest=[];
 for(const x of pool){const s=S.it[x.id];
   if(!s)nw.push(x); else if(!s[0])w.push(x); else if(s[1]<=m)due.push(x); else rest.push(x)}
 const vus=d=>{const l=pool.filter(y=>y.d===d);return l.length?l.filter(y=>(S.it[y.id]||[0])[0]>0).length/l.length:1};
 let c=nw;
 if(nw.length&&new Set(pool.map(x=>x.d)).size>1){
   const open=[...new Set(nw.map(x=>x.d))].sort((a,b)=>a-b);
   const cur=open.find(d=>vus(d)<.6);
   c=nw.filter(x=>x.d===(cur===undefined?open[0]:cur));
 }
 const old=[...shuf(w),...shuf(due)].slice(0,Math.ceil(n*.6));
 let r=[...old,...shuf(c).slice(0,n-old.length)];
 if(r.length<n)r.push(...[...shuf(w),...shuf(due),...shuf(rest)].filter(x=>!r.includes(x)).slice(0,n-r.length));
 return shuf(r);
}
const maitrise=(cle,pool)=>{const S=etat(cle);return pool.length?pool.reduce((s,x)=>s+Math.min(3,(S.it[x.id]||[0])[0]),0)/(3*pool.length):0};

window.PLAY={charge,etat,noter,tirer,maitrise,SRC,esc,shuf,today,mid,hash,lire,ecrire};
})();

/* ===== Le joueur de défis, en pastel ===== */
(function(){
'use strict';
const P=window.PLAY,esc=P.esc,shuf=P.shuf;
let ses=null;

const el=id=>document.getElementById(id);
function boite(){
 let b=el('jeu');
 if(!b){b=document.createElement('div');b.id='jeu';b.className='jeu';document.body.appendChild(b);}
 b.hidden=false;document.body.classList.add('nofond');return b;
}
function ferme(){
 const b=el('jeu');if(b){b.hidden=true;b.innerHTML=''}
 document.body.classList.remove('nofond');ses=null;
 if(window.HUB&&HUB.rafraichir)HUB.rafraichir();
}
window.PLAY.ferme=ferme;

/* Mélange les propositions d'un QCM en gardant la bonne repérée */
function props(x){
 const t=x.a.map((v,i)=>({v,ok:x.k==='M'?x.g.includes(i):i===0}));
 return shuf(t);
}

function cadre(corps,bas){
 const b=boite(),s=ses;
 const p=s?Math.round(s.i/s.q.length*100):0;
 b.innerHTML=`<div class="jtop"><button class="jx" id="jq" aria-label="Fermer">×</button>
   <div class="jbar"><i style="width:${p}%"></i></div>
   <span class="jn">${s&&s.i<s.q.length?s.i+1+' / '+s.q.length:''}</span></div>
  <div class="jcorps">${corps}</div><div class="jbas" id="jbas">${bas||''}</div>`;
 el('jq').onclick=()=>{ if(!ses||ses.i>=ses.q.length||confirm('Tu veux arrêter là ? Ce qui est déjà répondu est gardé.')) ferme(); };
 b.scrollTop=0;
}

function suite(x,ok,mot){
 P.noter(ses.cle,x,ok);
 ses.rep.push({x,ok}); if(ok)ses.ok++;
 const e=el('jbas');
 e.className='jbas '+(ok?'bon':'rate');
 e.innerHTML=`<p class="jv">${ok?'Bravo ✨':'Pas cette fois'}</p>${mot?`<p class="je">${mot}</p>`:''}
   <button class="jb" id="jsuiv">${ses.i+1>=ses.q.length?'Voir mon résultat':'Continuer'}</button>`;
 el('jsuiv').onclick=()=>{ses.i++;jouer()};
 el('jsuiv').focus({preventScroll:true});
 e.scrollIntoView({block:'nearest',behavior:'smooth'});
}

function titre(x){
 const d=ses.noms&&ses.noms[x.d]?ses.noms[x.d]:'Dossier '+(x.d+1);
 return `<span class="jd">${esc(d)}${x.ann?' · annale'+(x.y&&x.y.length?' '+x.y[0]:''):''}</span>`;
}

function jouer(){
 if(!ses)return;
 if(ses.i>=ses.q.length)return bilan();
 const x=ses.q[ses.i];
 if(x.k==='V'||x.k==='F')return vraiFaux(x);
 if(x.k==='L')return reciter(x);
 if(x.k==='O')return ordonner(x);
 if(x.k==='P')return relier(x);
 if(x.op)return ouverte(x);
 return qcm(x);
}

function qcm(x){
 const o=props(x),multi=x.k==='M';
 cadre(`${titre(x)}<h2>${esc(x.q)}</h2>
  <div class="jop" id="jop">${o.map((t,i)=>`<button data-i="${i}">${esc(t.v)}</button>`).join('')}</div>`,
  multi?'<p class="jh">Plusieurs réponses. Coche puis valide.</p><button class="jb" id="jval">Valider</button>':'');
 const choix=new Set();
 el('jop').onclick=ev=>{
   const b=ev.target.closest('button');if(!b||el('jop').classList.contains('fini'))return;
   const i=+b.dataset.i;
   if(multi){ b.classList.toggle('pris'); choix.has(i)?choix.delete(i):choix.add(i); return; }
   fin([i]);
 };
 if(multi)el('jval').onclick=()=>{if(choix.size)fin([...choix])};
 function fin(sel){
   el('jop').classList.add('fini');
   [...el('jop').children].forEach((b,i)=>{
     if(o[i].ok)b.classList.add('bon');
     else if(sel.includes(i))b.classList.add('mal');
   });
   const ok=o.every((t,i)=>t.ok===sel.includes(i));
   const bonnes=o.filter(t=>t.ok).map(t=>t.v).join(', ');
   suite(x,ok,(ok?'':`Réponse : <b>${esc(bonnes)}</b>. `)+esc(x.e||''));
 }
}

function vraiFaux(x){
 const vrai=x.k==='V';
 cadre(`${titre(x)}<p class="jaff">${esc(x.q)}</p>`,
  `<div class="jdeux"><button class="jb l" data-v="0">Faux</button><button class="jb" data-v="1">Vrai</button></div>`);
 el('jbas').onclick=ev=>{
   const b=ev.target.closest('button[data-v]');if(!b)return;
   const ok=(b.dataset.v==='1')===vrai;
   suite(x,ok,`C'est <b>${vrai?'vrai':'faux'}</b>. `+esc(x.a||x.e||''));
 };
}

function reciter(x){
 const l=Array.isArray(x.a)?x.a:[x.a];
 cadre(`${titre(x)}<h2>${esc(x.q)}</h2><p class="jh">Récite de tête, puis vérifie.</p>
  <div class="jliste cache" id="jl">${l.map(i=>`<div>${esc(i)}</div>`).join('')}</div>`,
  `<button class="jb" id="jvoir">Voir la réponse</button>`);
 el('jvoir').onclick=()=>{
   el('jl').classList.remove('cache');
   el('jbas').innerHTML=`<p class="jh">Tu avais tout ?</p><div class="jdeux">
     <button class="jb l" id="jn">Pas tout</button><button class="jb" id="jy">Je savais</button></div>`;
   el('jy').onclick=()=>suite(x,true,'');
   el('jn').onclick=()=>suite(x,false,'Relis-la, tu la reverras bientôt.');
 };
}

function ordonner(x){
 const bon=x.a,mel=shuf(bon.map((v,i)=>({v,i}))),pris=[];
 cadre(`${titre(x)}<h2>${esc(x.q)}</h2><p class="jh">Touche dans le bon ordre.</p>
  <ol class="jord" id="jo"></ol><div class="jchips" id="jc">${mel.map((t,i)=>`<button data-i="${i}">${esc(t.v)}</button>`).join('')}</div>`,'');
 el('jc').onclick=ev=>{
  const b=ev.target.closest('button');if(!b||b.disabled)return;
  b.disabled=true;const t=mel[+b.dataset.i];pris.push(t);
  el('jo').insertAdjacentHTML('beforeend',`<li>${esc(t.v)}</li>`);
  if(pris.length===bon.length){
    const ok=pris.every((t,i)=>t.i===i);
    [...el('jo').children].forEach((li,i)=>li.classList.add(pris[i].i===i?'bon':'mal'));
    suite(x,ok,ok?'':'Le bon ordre : <b>'+esc(bon.join(' → '))+'</b>');
  }
 };
}

function relier(x){
 const pr=x.a,g=shuf(pr.map((p,i)=>({t:p[0],i}))),d=shuf(pr.map((p,i)=>({t:p[1],i})));
 let sel=null,faits=0,faux=0;
 cadre(`${titre(x)}<h2>${esc(x.q)}</h2><p class="jh">Touche à gauche, puis sa paire à droite.</p>
  <div class="jpair"><div id="jg">${g.map((t,i)=>`<button data-c="g" data-i="${i}">${esc(t.t)}</button>`).join('')}</div>
  <div id="jdt">${d.map((t,i)=>`<button data-c="d" data-i="${i}">${esc(t.t)}</button>`).join('')}</div></div>`,'');
 document.querySelector('.jpair').onclick=ev=>{
  const b=ev.target.closest('button');if(!b||b.disabled)return;
  if(b.dataset.c==='g'){ if(sel)sel.classList.remove('pris'); sel=b; b.classList.add('pris'); return; }
  if(!sel)return;
  const a=g[+sel.dataset.i],z=d[+b.dataset.i];
  if(a.i===z.i){ sel.disabled=b.disabled=true; sel.classList.remove('pris');
    sel.classList.add('bon');b.classList.add('bon');faits++;
    if(faits===pr.length) suite(x,faux===0,faux?'Les bonnes paires : <b>'+esc(pr.map(p=>p[0]+' → '+p[1]).join(' ; '))+'</b>':'');
  } else { faux++; b.classList.add('mal'); setTimeout(()=>b.classList.remove('mal'),420); }
  if(sel){sel.classList.remove('pris');sel=null}
 };
}

function ouverte(x){
 cadre(`${titre(x)}<h2>${esc(x.q)}</h2><p class="jh">Fais-la sur papier, puis compare.</p>`,
  `<button class="jb" id="jvoir">Voir le modèle</button>`);
 el('jvoir').onclick=()=>{
  el('jbas').insertAdjacentHTML('beforebegin','');
  document.querySelector('.jcorps').insertAdjacentHTML('beforeend',
    `<div class="jmod">${x.ac?esc(x.ac):''}${x.e?`<p>${esc(x.e)}</p>`:''}</div>`);
  el('jbas').innerHTML=`<p class="jh">Tu l'avais ?</p><div class="jdeux">
    <button class="jb l" id="jn">Pas vraiment</button><button class="jb" id="jy">Oui</button></div>`;
  el('jy').onclick=()=>suite(x,true,'');
  el('jn').onclick=()=>suite(x,false,'Refais-la demain, sans regarder.');
 };
}

function bilan(){
 const n=ses.q.length,ok=ses.ok,pc=Math.round(ok/n*100);
 const rates=ses.rep.filter(r=>!r.ok);
 const mot=pc===100?'Sans faute ✨':pc>=70?'Joli travail 🌸':pc>=40?'Ça rentre, continue 💜':'Tu viens de repérer ce qu’il faut revoir 🎀';
 cadre(`<div class="jfin"><div class="jscore">${ok}<span>/${n}</span></div><p class="jmot">${mot}</p>
  ${rates.length?`<div class="jrev"><h3>À revoir</h3>${rates.map(r=>`<p><b>${esc(r.x.q)}</b></p>`).join('')}</div>`:''}</div>`,
  `<div class="jdeux"><button class="jb l" id="jfin">Terminer</button><button class="jb" id="jenc">Encore ${Math.min(10,ses.pool.length)}</button></div>`);
 el('jfin').onclick=ferme;
 el('jenc').onclick=()=>demarre(ses.mat,ses.pool,Math.min(10,ses.pool.length),ses.noms);
}

async function demarre(mat,pool,n,noms){
 const d=await P.charge(mat);
 const q=P.tirer(d.cle,pool,Math.min(n,pool.length));
 if(!q.length){cadre('<div class="jfin"><p class="jmot">Rien à réviser ici pour l’instant 🌸</p></div>','<button class="jb" id="jfin">Fermer</button>');el('jfin').onclick=ferme;return}
 ses={mat,cle:d.cle,q,pool,i:0,ok:0,rep:[],noms:noms||null};
 jouer();
}

window.PLAY.demarre=demarre;
window.PLAY.cadre=cadre;
window.PLAY.boite=boite;
})();
