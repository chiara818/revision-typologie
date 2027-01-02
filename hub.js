/* « Mes révisions » — l'application qui rassemble le planning, les 7 matières,
   les jeux de révision, les quiz et toutes les fiches. */
(function(){
"use strict";
const {MAT,ORDRE,EXAMS,HEURES,J,PHASES,FICHES}=window.PLAN;
const $=s=>document.querySelector(s), V=$('#vue');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const JOURS=["dimanche","lundi","mardi","mercredi","jeudi","vendredi","samedi"];
const MOIS=["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];
const auj=()=>new Date().toLocaleDateString('sv');
const joursAvant=d=>Math.round((new Date(new Date(d).toLocaleDateString('sv'))-new Date(auj()))/864e5);
const pluri=(n,m,p)=>n+' '+(n>1?(p||m+'s'):m);

/* ---------- mémoire partagée avec le carnet /planning/ ---------- */
const CLE="carnet-revisions-v1";
let S={};try{S=JSON.parse(localStorage.getItem(CLE))||{}}catch(e){S={}}
S.blocs=S.blocs||{};S.laisse=S.laisse||{};S.coches=S.coches||{};S.eau=S.eau||{};S.humeur=S.humeur||{};S.tomates=S.tomates||{};
if(!S.init){ORDRE.forEach(m=>FICHES[m].groupes.forEach((g,gi)=>g[2].forEach(n=>S.coches[m+"|"+gi+"|"+n]=true)));S.init=1}
const sauver=()=>{try{localStorage.setItem(CLE,JSON.stringify(S))}catch(e){}};

/* ---------- progression des jeux (leur propre mémoire) ---------- */
function lire(k){try{return JSON.parse(localStorage.getItem(k))||null}catch(e){return null}}
function jeuAvance(k,tot){
  const o=lire(k);if(!o||!o.it)return null;
  const ids=Object.keys(o.it);
  const mast=ids.reduce((s,i)=>s+Math.min(3,o.it[i][0]||0),0)/(3*tot);
  return {vus:ids.length,tot,mast:Math.min(1,mast),xp:o.xp||0,auj:(o.days||{})[auj()]||0,
          err:ids.filter(i=>!o.it[i][0]).length};
}
function criminoAvance(){
  const o=lire('crimino.v1');if(!o||!o.st)return null;
  const ids=Object.keys(o.st),tot=202;
  const sus=ids.filter(i=>o.st[i].o>o.st[i].x).length;
  const ex=o.exams||[];
  return {vus:ids.length,tot,mast:sus/tot,blanc:ex.length,note:ex.length?ex[ex.length-1].note:null,
          err:ids.filter(i=>o.st[i].x>0&&o.st[i].x>=o.st[i].o).length};
}

/* ---------- les modules de chaque matière ---------- */
const MODS={
 typo:[
  {e:'🔎',t:'Mes 12 dossiers de typo',s:'905 défis : QCM, vrai ou faux, listes à réciter, remises en ordre, paires à relier',go:'dossiers|typo',k:'reiss',tot:905},
  {e:'🗂',t:'Mes fiches de typo',s:'Résumé par chapitre, chronologie, 118 flashcards, 104 vrai ou faux',go:'fichestypo'}],
 methodo:[
  {e:'🧪',t:'Mes 12 dossiers de méthodo',s:'550 défis, leçon par dossier, questions d\'examens blancs',go:'dossiers|methodo',k:'furetmeth',tot:550}],
 info:[
  {e:'💻',t:'Mes 13 dossiers d\'info',s:'554 défis, leçon par dossier, les examens 2023-2026 corrigés',go:'dossiers|info',k:'furetcode',tot:554}],
 crimino:[
  {e:'⚖️',t:'S\'entraîner à l\'examen',s:'202 affirmations par chapitre et examens blancs au barème réel',go:'crim',k:'crimino.v1',tot:202}],
 maths:[
  {e:'📝',t:'Ma fiche d’examen recto verso',s:'Une feuille A4 recto verso, à recopier à la main pour l’examen',u:'pdf/maths/a4.pdf'}],
 chimie:[],
 physique:[
  {e:'📝',t:'Ma fiche à savoir par cœur',s:'Une feuille recto verso. Aucun document n\'est autorisé à l\'examen : tout est à mémoriser',u:'pdf/physique/a4.pdf'}],
 pause:[]
};
const PDFS_CRIM=[[1,"Conceptions et méthodes"],[2,"Les indicateurs"],[3,"Le crime dans différentes sociétés"],[4,"Pluralisme culturel"],[5,"Facteurs démographiques"]];

/* ---------- petits dessins ---------- */
const DESSIN={
 noeud:'<svg width="42" height="42" viewBox="0 0 42 42"><g><path d="M21 21c-5-7-15-9-16-2s9 8 16 2z" fill="#f9b6d8" stroke="#e87ab4" stroke-width="1.6" stroke-linejoin="round"/><path d="M21 21c5-7 15-9 16-2s-9 8-16 2z" fill="#f9b6d8" stroke="#e87ab4" stroke-width="1.6" stroke-linejoin="round"/><path d="M19 22c-2 5-5 9-4 11s4-4 6-7" fill="#fbcde4" stroke="#e87ab4" stroke-width="1.4" stroke-linejoin="round"/><path d="M23 22c2 5 5 9 4 11s-4-4-6-7" fill="#fbcde4" stroke="#e87ab4" stroke-width="1.4" stroke-linejoin="round"/><circle cx="21" cy="21" r="3.4" fill="#c7a4ef" stroke="#8b6fd6" stroke-width="1.5"/></g></svg>',
 etoile:'<svg width="15" height="15" viewBox="0 0 24 24"><path d="M12 2l2.4 6.6L21 11l-6.6 2.4L12 20l-2.4-6.6L3 11l6.6-2.4z" fill="#f7cf6a"/></svg>'
};

/* ---------- animations ---------- */
const calme=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
function coeurs(x,y,n){
  if(calme())return;
  const em=['💖','✨','🌸','💜','⭐️','🎀'];
  for(let i=0;i<(n||7);i++){
    const d=document.createElement('span');d.className='coeur';
    d.textContent=em[Math.random()*em.length|0];
    d.style.left=(x+(Math.random()*44-22))+'px';d.style.top=y+'px';
    d.style.setProperty('--dx',(Math.random()*70-35)+'px');
    d.style.animationDelay=(i*55)+'ms';
    document.body.appendChild(d);setTimeout(()=>d.remove(),1400);
  }
}
function danse(){const n=$('#noeud');if(calme())return;n.classList.remove('danse');void n.offsetWidth;n.classList.add('danse')}
let tt;function toast(t){const x=$('#toast');x.textContent=t;x.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>x.classList.remove('on'),2300)}
let nAnneau=0;
function anneau(p,taille,epais){
  const r=(taille-epais)/2,c=2*Math.PI*r,g='dg'+(++nAnneau);
  return `<span class="ring" style="width:${taille}px;height:${taille}px">
   <svg width="${taille}" height="${taille}"><circle cx="${taille/2}" cy="${taille/2}" r="${r}" stroke="#ece4f7" stroke-width="${epais}"/>
   <circle cx="${taille/2}" cy="${taille/2}" r="${r}" stroke="url(#${g})" stroke-width="${epais}" stroke-dasharray="${c}" stroke-dashoffset="${c*(1-p)}"/>
   <defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a98cf0"/><stop offset="1" stop-color="#f7a2cd"/></linearGradient></defs></svg>
   <span class="num">${Math.round(p*100)}%</span></span>`;
}

/* ---------- calculs ---------- */
const items=g=>typeof g[1]==="number"?Array.from({length:g[1]},(_,k)=>k+1):g[1];
function avanceFiche(m){let t=0,f=0;FICHES[m].groupes.forEach((g,gi)=>items(g).forEach(n=>{t++;if(S.coches[m+"|"+gi+"|"+n])f++}));return t?f/t:0}
function avanceJeu(m){
  const ms=(MODS[m]||[]).filter(x=>x.k);
  if(!ms.length)return null;
  let s=0,n=0;
  ms.forEach(x=>{const a=x.k==='crimino.v1'?criminoAvance():jeuAvance(x.k,x.tot);if(a){s+=a.mast;n++}});
  return n?s/n:0;
}
function avance(m){
  const f=avanceFiche(m),j=avanceJeu(m);
  return j===null?f:(f+j)/2;
}
function avanceGlobale(){let s=0;ORDRE.forEach(m=>s+=avance(m));return s/ORDRE.length}
function jourIndex(){const a=auj(),i=J.findIndex(j=>j[0]===a);return i>=0?i:(a<J[0][0]?0:J.length-1)}
function prochainExam(){const n=Date.now();return EXAMS.find(e=>new Date(e.d)>n)||null}
function blocsDuJour(j){return [2,3,4].map(i=>({i,b:J[j][i],k:J[j][0]+"|"+i})).filter(x=>x.b[0]!=="pause")}
function retards(){
  const a=auj(),r=[];
  J.forEach((j,ji)=>{if(j[0]>=a)return;[2,3,4].forEach(i=>{
    if(j[i][0]==="pause"||j[i][3]===true)return;
    const k=j[0]+"|"+i;if(!S.blocs[k]&&!S.laisse[k])r.push({j:ji,i,k,b:j[i],d:j[0]});});});
  return r;
}

function laisses(){
  const r=[];
  J.forEach((j,ji)=>[2,3,4].forEach(i=>{const k=j[0]+"|"+i;
    if(S.laisse[k]&&!S.blocs[k]&&j[i][0]!=="pause")r.push({j:ji,i,k,b:j[i],d:j[0]});}));
  return r;
}

/* ---------- entête ---------- */
function entete(){
  $('#noeud').innerHTML=DESSIN.noeud;
  const h=new Date().getHours();
  const sal=h<5?"Bonne nuit":h<12?"Bonjour":h<18?"Coucou":"Bonsoir";
  $('#titre').textContent=sal+(S.prenom?" "+S.prenom:" Chiara")+" 🎀";
  const d=new Date();
  $('#sur').textContent=JOURS[d.getDay()]+" "+d.getDate()+" "+MOIS[d.getMonth()];
  $('#anneau').innerHTML=anneau(avanceGlobale(),54,7);
}

/* ---------- onglet : aujourd'hui ---------- */
function vueAuj(){
  const ji=jourIndex(),jo=J[ji],bl=blocsDuJour(ji);
  const faits=bl.filter(x=>S.blocs[x.k]).length;
  const ex=prochainExam(),rt=retards();
  let h='';
  if(ex){
    const jrs=joursAvant(ex.d);
    h+=`<div class="card r"><div class="tt"><span class="pil r">Prochain examen</span></div>
      <h2 style="font-size:21px">${esc(MAT[ex.m].nom)}</h2>
      <p class="sm mut" style="margin:3px 0 0">${esc(ex.txt)}</p>
      <p style="margin:8px 0 0;font-size:15px"><b style="color:var(--r4);font-size:25px">${jrs>0?jrs:0}</b> ${jrs===1?'jour':'jours'} — ${jrs>7?'tu as le temps, avance tranquille 🌸':jrs>2?'ça approche, tu gères 💪':jrs>0?'dernière ligne droite ✨':'c\'est le grand jour 🍀'}</p></div>`;
  }
  h+=`<div class="card"><div class="tt"><h2>Mon programme du jour</h2>
      ${bl.length?`<span class="pil">${faits}/${bl.length}</span>`:''}</div>
      <p class="sm mut" style="margin:-4px 0 8px">${esc(PHASES[jo[1]])}</p>`;
  if(!bl.length)h+=`<p class="sm">Journée de repos 🛁 Profites-en vraiment, ça fait partie du plan.</p>`;
  bl.forEach(x=>{
    const m=MAT[x.b[0]],fait=!!S.blocs[x.k],exa=x.b[3]===true;
    h+=`<button class="bloc${fait?' fait':''}${exa?' exa':''}" data-bl="${x.k}" style="--c:${m.c}">
      <span class="ck">${fait?'✓':''}</span>
      <span class="co"><span class="h">${esc(exa?x.b[1].match(/\d+h\d*–\d+h\d*/)?.[0]||'Examen':HEURES[x.i-2])}</span>
      <span class="m">${esc(m.nom)}</span>
      <span class="txt">${esc(x.b[1])}</span>
      ${x.b[2]?`<span class="ech">☕️ ${esc(x.b[2])}</span>`:''}</span></button>`;
  });
  h+=`</div>`;
  if(faits&&faits===bl.length)h+=`<div class="card v cen"><h2>Journée bouclée ✨</h2><p class="sm mut" style="margin:5px 0 0">Tu as fait tout ce qui était prévu. Repose-toi sans culpabiliser.</p></div>`;
  if(rt.length)h+=`<div class="card"><div class="tt"><h2>À rattraper</h2><span class="pil o">${rt.length}</span></div>
    <p class="sm mut" style="margin:-4px 0 8px">Pas grave. Choisis : tu le refais, ou tu le laisses tomber.</p>`+
    rt.slice(0,4).map(x=>{const m=MAT[x.b[0]],d=new Date(x.d+'T12:00');
      return `<div class="bloc" style="--c:${m.c}"><span class="co">
        <span class="h">${JOURS[d.getDay()]} ${d.getDate()} ${MOIS[d.getMonth()].slice(0,3)}.</span>
        <span class="m">${esc(m.nom)}</span><span class="txt">${esc(x.b[1])}</span>
        <span class="row row2" style="margin-top:7px"><button class="b l" style="min-height:38px;font-size:13.5px" data-ok="${x.k}">Rattrapé ✓</button>
        <button class="b l" style="min-height:38px;font-size:13.5px" data-non="${x.k}">Laisser</button></span></span></div>`}).join('')+
    (rt.length>4?`<p class="xs mut cen">et ${rt.length-4} de plus…</p>`:'')+`</div>`;
  const ls=laisses();
  if(ls.length)h+=`<details class="card"><summary class="tt" style="cursor:pointer;list-style:none"><h2>Laissés tomber</h2><span class="pil">${ls.length} · voir ▾</span></summary>
    <p class="sm mut" style="margin:2px 0 8px">Ce que tu as choisi de ne pas faire. Tu peux toujours changer d'avis.</p>`+
    ls.map(x=>{const m=MAT[x.b[0]],d=new Date(x.d+'T12:00');
      return `<div class="bloc" style="--c:${m.c};opacity:.85"><span class="co">
        <span class="h">${JOURS[d.getDay()]} ${d.getDate()} ${MOIS[d.getMonth()].slice(0,3)}. · ${HEURES[x.i-2]}</span>
        <span class="m">${esc(m.nom)}</span><span class="txt" style="text-decoration:line-through;text-decoration-color:var(--r4)">${esc(x.b[1])}</span>
        <span class="row row2" style="margin-top:7px"><button class="b l" style="min-height:38px;font-size:13.5px" data-fin="${x.k}">Je l'ai fait ✓</button>
        <button class="b l" style="min-height:38px;font-size:13.5px" data-re="${x.k}">Remettre à rattraper</button></span></span></div>`}).join('')+`</details>`;
  h+=minuteur();
  h+=`<div class="card"><div class="tt"><h2>Mon petit bilan</h2></div>
    <p class="sm mut" style="margin:-4px 0 7px">Comment tu te sens là, maintenant ?</p>
    <div>${['😄','🙂','😐','😟','😭'].map(e=>`<button class="ck2${S.humeur[auj()]===e?' on':''}" data-hu="${e}" style="font-size:19px;padding:5px 11px">${e}</button>`).join('')}</div>
    <hr class="sep">
    <p class="sm" style="margin:0 0 6px">Verres d'eau aujourd'hui : <b>${S.eau[auj()]||0}</b></p>
    <div class="row row2"><button class="b l" data-eau="1">＋ un verre 💧</button><button class="b l" data-eau="-1">− un verre</button></div></div>`;
  V.innerHTML=h;
  V.querySelectorAll('[data-bl]').forEach(b=>b.onclick=e=>{
    const k=b.dataset.bl;S.blocs[k]=!S.blocs[k];if(S.blocs[k]){const r=b.getBoundingClientRect();coeurs(r.left+r.width/2,r.top+12);danse();toast("Bravo ! ✨")}
    sauver();entete();vueAuj();});
  V.querySelectorAll('[data-ok]').forEach(b=>b.onclick=()=>{S.blocs[b.dataset.ok]=true;sauver();toast("Rattrapé 💪");entete();vueAuj()});
  V.querySelectorAll('[data-non]').forEach(b=>b.onclick=()=>{S.laisse[b.dataset.non]=true;sauver();toast("Laissé, et c'est très bien");vueAuj()});
  V.querySelectorAll('[data-fin]').forEach(b=>b.onclick=()=>{S.blocs[b.dataset.fin]=true;delete S.laisse[b.dataset.fin];sauver();toast("Fait, bravo ✨");entete();vueAuj()});
  V.querySelectorAll('[data-re]').forEach(b=>b.onclick=()=>{delete S.laisse[b.dataset.re];sauver();toast("Remis dans « À rattraper »");vueAuj()});
  V.querySelectorAll('[data-hu]').forEach(b=>b.onclick=()=>{S.humeur[auj()]=S.humeur[auj()]===b.dataset.hu?null:b.dataset.hu;sauver();vueAuj()});
  V.querySelectorAll('[data-eau]').forEach(b=>b.onclick=()=>{S.eau[auj()]=Math.max(0,(S.eau[auj()]||0)+(+b.dataset.eau));sauver();vueAuj()});
  brancherMinuteur();
}

/* ---------- minuteur ---------- */
const DUREES={travail:25,pause:5,longue:15};
let mode="travail",fin=null,reste=DUREES.travail*60,tic=null;
function minuteur(){
  const m=Math.floor(reste/60),s=reste%60;
  return `<div class="card v"><div class="tt"><h2>Minuteur</h2><span class="pil">${pluri(S.tomates[auj()]||0,'session')} aujourd'hui</span></div>
   <div class="tim"><div class="seg">
     ${Object.keys(DUREES).map(k=>`<button data-md="${k}" class="${mode===k?'on':''}">${k==='travail'?'Travail 25':k==='pause'?'Pause 5':'Pause 15'}</button>`).join('')}
   </div><div class="cl" id="cl">${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}</div>
   <div class="row row2" style="width:100%"><button class="b" id="go">${tic?'Pause':'Lancer'}</button><button class="b l" id="rz">Remettre</button></div></div></div>`;
}
function majCl(){const e=$('#cl');if(!e)return;e.textContent=String(Math.floor(reste/60)).padStart(2,'0')+':'+String(reste%60).padStart(2,'0')}
function boucle(){
  reste=Math.max(0,Math.round((fin-Date.now())/1000));majCl();
  if(reste<=0){clearInterval(tic);tic=null;fin=null;
    if(mode==='travail'){S.tomates[auj()]=(S.tomates[auj()]||0)+1;sauver();toast("Session finie ! Fais une vraie pause 🌸");coeurs(innerWidth/2,innerHeight/2,10)}
    else toast("Pause finie, on y retourne 💪");
    reste=DUREES[mode]*60;if($('#onglet-auj'))vueAuj();}
}
function brancherMinuteur(){
  V.querySelectorAll('[data-md]').forEach(b=>b.onclick=()=>{
    mode=b.dataset.md;reste=DUREES[mode]*60;if(tic){clearInterval(tic);tic=null;fin=null}vueAuj()});
  const g=$('#go');if(g)g.onclick=()=>{
    if(tic){clearInterval(tic);tic=null;fin=null;g.textContent='Lancer'}
    else{fin=Date.now()+reste*1000;tic=setInterval(boucle,250);g.textContent='Pause';danse()}};
  const r=$('#rz');if(r)r.onclick=()=>{if(tic){clearInterval(tic);tic=null}fin=null;reste=DUREES[mode]*60;vueAuj()};
}

/* ---------- onglet : planning ---------- */
function vuePlanning(){
  const a=auj();
  let tot=0,fts=0;J.forEach((j,ji)=>blocsDuJour(ji).forEach(x=>{tot++;if(S.blocs[x.k])fts++}));
  const rt=retards().length;
  let h=`<div class="card v"><div class="tt"><h2>Tout mon planning</h2>${anneau(tot?fts/tot:0,44,6)}</div>
   <div class="bar"><i style="width:${tot?fts/tot*100:0}%"></i></div>
   <p class="sm" style="margin:4px 0 0"><b>${fts}</b> blocs faits sur ${tot} · <b>${tot-fts}</b> restants${rt?` · <span style="color:var(--r4)">${rt} à rattraper</span>`:''}</p>
   <p class="sm mut" style="margin:5px 0 0">Du 29 décembre au 28 janvier. Touche un bloc pour le cocher : ça se met aussi à jour dans ton carnet.</p></div>`;
  let phase=-1;
  J.forEach((j,ji)=>{
    if(j[1]!==phase){phase=j[1];h+=`<div class="tt" style="margin:18px 0 2px"><span class="pil r">${esc(PHASES[phase])}</span></div>`}
    const d=new Date(j[0]+'T12:00'),bl=blocsDuJour(ji);
    const faits=bl.filter(x=>S.blocs[x.k]).length;
    const dj=j[0]===a;
    h+=`<div class="card" style="${dj?'border:2px solid var(--r1);box-shadow:var(--sh2)':''}">
      <div class="tt"><h3>${dj?'🎀 ':''}${JOURS[d.getDay()]} ${d.getDate()} ${MOIS[d.getMonth()]}</h3>
      ${bl.length?`<span class="pil${faits===bl.length?' r':''}">${faits}/${bl.length}</span>`:'<span class="pil">repos</span>'}</div>`;
    [2,3,4].forEach(i=>{
      const b=j[i],m=MAT[b[0]],k=j[0]+"|"+i,fait=!!S.blocs[k],exa=b[3]===true;
      if(b[0]==='pause'){h+=`<div class="bloc" style="--c:${m.c};opacity:.75"><span class="co"><span class="h">${esc(HEURES[i-2])}</span><span class="txt">🌿 ${esc(b[1])}</span></span></div>`;return}
      h+=`<button class="bloc${fait?' fait':''}${exa?' exa':''}" data-bl="${k}" style="--c:${m.c}">
        <span class="ck">${fait?'✓':''}</span><span class="co">
        <span class="h">${esc(exa?'':HEURES[i-2])}</span><span class="m">${esc(m.nom)}</span>
        <span class="txt">${esc(b[1])}</span>${b[2]?`<span class="ech">☕️ ${esc(b[2])}</span>`:''}</span></button>`;
    });
    h+=`</div>`;
  });
  V.innerHTML=h;
  V.querySelectorAll('[data-bl]').forEach(b=>b.onclick=()=>{
    const k=b.dataset.bl;S.blocs[k]=!S.blocs[k];
    if(S.blocs[k]){const r=b.getBoundingClientRect();coeurs(r.left+r.width/2,r.top+12,5)}
    sauver();entete();const y=scrollY;vuePlanning();scrollTo(0,y);});
  const cur=V.querySelector('[style*="var(--r1)"]');if(cur)setTimeout(()=>cur.scrollIntoView({block:'center',behavior:calme()?'auto':'smooth'}),60);
}

/* ---------- onglet : matières ---------- */
function vueMatieres(){
  let h=`<div class="card v"><div class="tt"><h2>Mes 7 matières</h2></div>
    <p class="sm mut" style="margin:-4px 0 0">Tout ce que tu as préparé pour chacune, au même endroit.</p></div><div class="mg">`;
  ORDRE.forEach(m=>{
    const f=MAT[m],p=avance(m),ex=EXAMS.find(e=>e.m===m);
    const jrs=ex?joursAvant(ex.d):null;
    h+=`<button class="mc" data-m="${m}" style="--c:${f.c}">
      <span style="display:flex;align-items:center;gap:8px">
      <span class="ic"><svg width="26" height="26" viewBox="0 0 34 34">${f.dessin||''}</svg></span>
      ${anneau(p,40,5)}</span>
      <span class="n">${esc(f.nom)}</span>
      <span class="d">${jrs>0?'dans '+pluri(jrs,'jour'):(jrs===0?"aujourd'hui !":'fait ✓')}</span></button>`;
  });
  h+=`</div>`;
  V.innerHTML=h;
  V.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>ouvrir(b.dataset.m));
}
function ouvrir(m){
  const f=FICHES[m],inf=MAT[m],ex=EXAMS.find(e=>e.m===m);
  let h=`<button class="b l" id="ret" style="width:auto;padding:8px 15px;min-height:40px;margin:0 0 10px">← Mes matières</button>
   <div class="card" style="border-top:6px solid ${inf.c}">
    <div class="tt"><span class="ic" style="background:${inf.c};width:42px;height:42px;border-radius:13px;display:grid;place-items:center"><svg width="28" height="28" viewBox="0 0 34 34">${inf.dessin||''}</svg></span>
    <span style="flex:1"><h2 style="font-size:23px">${esc(inf.nom)}</h2>
    ${ex?`<span class="xs mut">${(()=>{const d=joursAvant(ex.d);return d>0?'dans '+pluri(d,'jour'):(d===0?"c'est aujourd'hui !":'c\'est passé ✓')})()}</span>`:''}</span>${anneau(avance(m),48,6)}</div>
    <div class="inf">${f.infos.map(i=>`<b>${esc(i[0])}</b><span>${esc(i[1])}</span>`).join('')}</div>
    <div class="astu">💡 ${esc(f.astuce)}</div></div>`;
  const mods=MODS[m]||[];
  if(mods.length){
    h+=`<div class="tt" style="margin:18px 0 2px"><span class="pil r">Mes outils</span></div>`;
    mods.forEach(x=>{
      let d='';
      if(x.k){const a=x.k==='crimino.v1'?criminoAvance():jeuAvance(x.k,x.tot);
        if(a)d=`<span class="pil" style="margin-top:4px;display:inline-block">${Math.round(a.mast*100)} % su · ${a.vus}/${a.tot} vues${a.err?' · '+a.err+' à revoir':''}</span>`;}
      h+=`<a class="mod"${x.go?` data-go="${x.go}" href="#"`:` href="${x.u}" target="_blank" rel="noopener"`}><span class="em">${x.e}</span><span class="tx"><b>${esc(x.t)}</b><span>${esc(x.s)}</span>${d}</span><span class="fl">›</span></a>`;
    });
  }
  const gr=grille(m);
  if(gr){const n=((window.FICHIERS||{})[m]||[]).length;
    h+=`<div class="tt" style="margin:18px 0 2px"><span class="pil r">Mes ${n} résumés</span></div>`+gr;}
  const liensDocs=(f.liens||[]).filter(l=>!/chiara818\.github\.io/.test(l[1]));
  if(liensDocs.length){
    h+=`<div class="tt" style="margin:18px 0 2px"><span class="pil">Mes résumés en ligne</span></div>`;
    liensDocs.forEach(l=>{h+=`<a class="mod" href="${esc(l[1])}" target="_blank" rel="noopener"><span class="em">📄</span><span class="tx"><b>${esc(l[0])}</b>${l[2]?`<span>${esc(l[2])}</span>`:''}</span><span class="fl">›</span></a>`});
  }
  h+=`<div class="card"><div class="tt"><h2>Où j'en suis</h2><span class="pil">${Math.round(avanceFiche(m)*100)} %</span></div>
   <div class="bar"><i style="width:${avanceFiche(m)*100}%"></i></div>`;
  f.groupes.forEach((g,gi)=>{
    h+=`<p class="sm" style="margin:11px 0 3px;font-weight:700">${esc(g[0])}</p><div>`;
    items(g).forEach(n=>{const k=m+"|"+gi+"|"+n;
      h+=`<button class="ck2${S.coches[k]?' on':''}" data-ck="${esc(k)}"><i>${S.coches[k]?'✓':'○'}</i>${esc(n)}</button>`});
    h+=`</div>`;
  });
  h+=`</div>`;
  V.innerHTML=h;scrollTo(0,0);
  $('#ret').onclick=vueMatieres;
  V.querySelectorAll('[data-ck]').forEach(b=>b.onclick=()=>{
    const k=b.dataset.ck;S.coches[k]=!S.coches[k];
    if(S.coches[k]){const r=b.getBoundingClientRect();coeurs(r.left+r.width/2,r.top,4)}
    sauver();entete();const y=scrollY;ouvrir(m);scrollTo(0,y);});
}

/* ---------- onglet : réviser ---------- */
function vueReviser(){
  const items=[];
  ORDRE.forEach(m=>(MODS[m]||[]).forEach(x=>{if(x.k)items.push({m,x})}));
  let err=0,ajd=0;
  items.forEach(({x})=>{const a=x.k==='crimino.v1'?criminoAvance():jeuAvance(x.k,x.tot);
    if(a){err+=a.err;ajd+=a.auj||0}});
  let h=`<div class="card r cen"><h2>Réviser maintenant</h2>
    <p class="sm mut" style="margin:5px 0 10px">Pas le temps de réfléchir à quoi faire ? Choisis juste une case.</p>
    <div class="row row2"><div class="card" style="margin:0;padding:11px"><b style="font-size:24px;color:var(--v4)">${ajd}</b><div class="xs mut">défis aujourd'hui</div></div>
    <div class="card" style="margin:0;padding:11px"><b style="font-size:24px;color:var(--r4)">${err}</b><div class="xs mut">à reprendre</div></div></div></div>`;
  h+=`<div class="tt" style="margin:18px 0 2px"><span class="pil r">5 minutes chrono</span></div>`;
  items.forEach(({m,x})=>{
    const a=x.k==='crimino.v1'?criminoAvance():jeuAvance(x.k,x.tot);
    const go=m==='crimino'?'crimexp':'express|'+m;
    h+=`<a class="mod" href="#" data-go="${go}" style="border-left:6px solid ${MAT[m].c}"><span class="em">${x.e}</span>
      <span class="tx"><b>${esc(MAT[m].nom)}</b><span>${a?'10 défis mélangés · '+Math.round(a.mast*100)+' % su':'10 défis pour commencer'}</span></span><span class="fl">›</span></a>`;
  });
  if(err){
    h+=`<div class="tt" style="margin:18px 0 2px"><span class="pil">Reprendre mes erreurs</span></div>`;
    items.forEach(({m,x})=>{
      const a=x.k==='crimino.v1'?criminoAvance():jeuAvance(x.k,x.tot);
      if(!a||!a.err)return;
      h+=`<a class="mod" href="#" data-go="${m==='crimino'?'crimrates':'erreurs|'+m}" style="border-left:6px solid ${MAT[m].c}"><span class="em">🔁</span>
        <span class="tx"><b>${esc(MAT[m].nom)}</b><span>${pluri(a.err,'défi')} à reprendre</span></span><span class="fl">›</span></a>`;
    });
  }
  h+=`<div class="tt" style="margin:18px 0 2px"><span class="pil">Apprendre par cœur</span></div>
   <a class="mod" href="#" data-go="flash"><span class="em">🗂</span><span class="tx"><b>118 flashcards de typo</b><span>Les définitions mot pour mot</span></span><span class="fl">›</span></a>
   <a class="mod" href="#" data-go="vf"><span class="em">✅</span><span class="tx"><b>104 vrai ou faux de typo</b><span>Pour vérifier vite</span></span><span class="fl">›</span></a>
   <a class="mod" href="#" data-go="doc|chrono"><span class="em">🕰</span><span class="tx"><b>La chronologie</b><span>Les personnages par siècle</span></span><span class="fl">›</span></a>
   <a class="mod" href="#" data-go="reciter"><span class="em">📜</span><span class="tx"><b>Les listes à réciter</b><span>Typo, méthodo et info mélangés</span></span><span class="fl">›</span></a>
   <div class="tt" style="margin:18px 0 2px"><span class="pil">Comme à l'examen</span></div>
   <a class="mod" href="#" data-go="crimexam"><span class="em">⚖️</span><span class="tx"><b>Examen blanc de criminologie</b><span>100 affirmations, 110 minutes, barème réel</span></span><span class="fl">›</span></a>
   <a class="mod" href="#" data-go="annales|methodo"><span class="em">🧪</span><span class="tx"><b>Questions d'examens de méthodo</b><span>Les annales, dans le désordre</span></span><span class="fl">›</span></a>
   <a class="mod" href="#" data-go="annales|info"><span class="em">💻</span><span class="tx"><b>Anciens examens d'info</b><span>2023 à 2026, corrigés</span></span><span class="fl">›</span></a>
   <a class="mod" href="#" data-go="annales|typo"><span class="em">🔎</span><span class="tx"><b>Questions d'examens de typo</b><span>Les annales, dans le désordre</span></span><span class="fl">›</span></a>`;
  V.innerHTML=h;
}

/* ---------- onglet : fiches ---------- */
function grille(mat){
  const L=(window.FICHIERS&&window.FICHIERS[mat])||[];
  if(!L.length)return '';
  const cr=mat==='crimino';
  const lib=n=>n==='★'?'Article':n==='∑'?'Tout':n==='✎'?'Fiche A4':'Chapitre '+String(n).replace(/^0+/,'').replace('-',' et ');
  return `<div class="vg">`+L.map(p=>`<a href="${cr?'crimino/pdf/ch'+p[0]:'pdf/'+mat+'/'+p[0]}.pdf" target="_blank" rel="noopener">
    <img src="${cr?'crimino/vig/ch'+p[0]:'vig/'+mat+'/'+p[0]}.jpg" alt="" loading="lazy">
    <span class="lg"><b>${lib(p[1])}</b>${esc(p[2])}</span></a>`).join('')+`</div>`;
}

function vueFiches(){
  const nb=Object.values(window.FICHIERS||{}).reduce((a,l)=>a+l.length,0);
  let h=`<div class="card v"><div class="tt"><h2>Toutes mes fiches</h2><span class="pil">${nb}</span></div>
   <p class="sm mut" style="margin:-4px 0 0">Mes derniers résumés, par matière. Touche une vignette pour ouvrir le PDF.</p></div>`;
  [['typo','Typologie des traces'],['methodo','Méthodologie'],['info','Informatique'],
   ['maths','Mathématiques I'],['physique','Physique expérimentale'],['crimino','Criminologie']].forEach(([m,n])=>{
    const g=grille(m);if(!g)return;
    h+=`<div class="tt" style="margin:16px 0 2px"><span class="pil r">${esc(n)}</span></div>`+g;
  });
  h+=`<div class="tt" style="margin:18px 0 2px"><span class="pil">Typologie — à lire ici</span></div>
   <a class="mod" href="#" data-go="doc|resume"><span class="em">📔</span><span class="tx"><b>Le résumé complet</b><span>Les 13 chapitres en une fiche, dans l'app</span></span><span class="fl">›</span></a>
   <a class="mod" href="#" data-go="doc|chrono"><span class="em">🕰</span><span class="tx"><b>La chronologie</b><span>Les personnages par siècle</span></span><span class="fl">›</span></a>
   <a class="mod" href="#" data-go="doc|plan"><span class="em">🗓</span><span class="tx"><b>Mon plan de révision</b><span>Les 10 séances</span></span><span class="fl">›</span></a>`;
  V.innerHTML=h;
}

/* ---------- le contenu, rendu ici même ---------- */
const btnRet=t=>`<button class="b l" data-back="1" style="width:auto;padding:8px 15px;min-height:40px;margin:0 0 10px">← ${esc(t)}</button>`;
function patiente(t){V.innerHTML=`<div class="card cen"><p class="sm mut">${esc(t||'Un instant…')}</p></div>`}
function raté(){V.innerHTML=btnRet('Retour')+`<div class="card cen"><p class="sm">Je n'arrive pas à charger ce contenu. Réessaie dans un instant.</p></div>`}
const nomsDos=m=>((window.DOSSIERS&&window.DOSSIERS[m])||[]).map(x=>x[0]);
const couleurDos=(m,i)=>{const d=(window.DOSSIERS&&window.DOSSIERS[m])||[];return d[i]?d[i][1]:MAT[m].c};

async function vueDossiers(m){
  patiente('Je charge tes dossiers…');
  let d;try{d=await PLAY.charge(m)}catch(e){return raté()}
  const noms=nomsDos(m);
  let h=btnRet(MAT[m].nom);
  const pMat=PLAY.maitrise(d.cle,d.ALL);
  h+=`<div class="card v"><div class="tt"><h2>${esc(MAT[m].nom)}</h2>${anneau(pMat,44,6)}</div>
   <p class="sm mut" style="margin:-2px 0 8px">${d.BANK.length} dossiers · ${d.ALL.length} défis. Chaque dossier a sa leçon.</p>
   <button class="b" data-run="express|${m}">✨ 10 défis mélangés</button></div>`;
  d.BANK.forEach((dd,i)=>{
    const pool=d.ALL.filter(x=>x.d===i),ma=PLAY.maitrise(d.cle,pool);
    h+=`<a class="mod" href="#" data-go="dossier|${m}|${i}" style="border-left:6px solid ${couleurDos(m,i)}">
      <span class="em">${i+1}</span><span class="tx"><b>${esc(noms[i]||'Dossier '+(i+1))}</b>
      <span>${pool.length} défis · ${Math.round(ma*100)} % su</span>
      <span class="bar"><i style="width:${ma*100}%"></i></span></span><span class="fl">›</span></a>`;
  });
  V.innerHTML=h;
}

async function vueDossier(m,i){
  i=+i;patiente();
  let d;try{d=await PLAY.charge(m)}catch(e){return raté()}
  const noms=nomsDos(m),pool=d.ALL.filter(x=>x.d===i),ma=PLAY.maitrise(d.cle,pool);
  const S2=PLAY.etat(d.cle);
  const t={};pool.forEach(x=>t[x.k]=(t[x.k]||0)+1);
  const lib={Q:'QCM',M:'à choix multiples',V:'vrai',F:'faux',L:'listes à réciter',O:'à remettre en ordre',P:'paires à relier'};
  const err=pool.filter(x=>S2.it[x.id]&&!S2.it[x.id][0]).length;
  let h=btnRet('Mes dossiers');
  h+=`<div class="card" style="border-top:6px solid ${couleurDos(m,i)}">
   <div class="tt"><h2>${i+1}. ${esc(noms[i]||'Dossier '+(i+1))}</h2>${anneau(ma,44,6)}</div>
   <div class="bar"><i style="width:${ma*100}%"></i></div>
   <p class="sm mut" style="margin:6px 0 0">${pool.length} défis : ${Object.keys(t).map(k=>t[k]+' '+(lib[k]||k)).join(', ')}.</p></div>`;
  if(d.LECON&&d.LECON[i])h+=`<a class="mod" href="#" data-go="lecon|${m}|${i}"><span class="em">📖</span><span class="tx"><b>Lire la leçon</b><span>${d.LECON[i].length} parties, avant de t'entraîner</span></span><span class="fl">›</span></a>`;
  h+=`<a class="mod" href="#" data-run="dossier|${m}|${i}|10"><span class="em">✨</span><span class="tx"><b>S'entraîner</b><span>10 défis de ce dossier</span></span><span class="fl">›</span></a>
   <a class="mod" href="#" data-run="dossier|${m}|${i}|25"><span class="em">💪</span><span class="tx"><b>Session longue</b><span>25 défis d'affilée</span></span><span class="fl">›</span></a>`;
  if(err)h+=`<a class="mod" href="#" data-run="erreursdos|${m}|${i}"><span class="em">🔁</span><span class="tx"><b>Reprendre mes erreurs</b><span>${pluri(err,'défi')} ratés ici</span></span><span class="fl">›</span></a>`;
  const rec=pool.filter(x=>'LO'.includes(x.k)).length;
  if(rec)h+=`<a class="mod" href="#" data-run="reciterdos|${m}|${i}"><span class="em">📜</span><span class="tx"><b>Réciter par cœur</b><span>${pluri(rec,'liste')} et remises en ordre</span></span><span class="fl">›</span></a>`;
  V.innerHTML=h;
}

async function vueLecon(m,i){
  i=+i;patiente('Je charge la leçon…');
  let d;try{d=await PLAY.charge(m)}catch(e){return raté()}
  const L=d.LECON&&d.LECON[i];if(!L)return raté();
  const noms=nomsDos(m);
  let h=btnRet('Le dossier')+`<div class="card v"><h2>${i+1}. ${esc(noms[i]||'Dossier '+(i+1))}</h2>
   <p class="sm mut" style="margin:4px 0 0">La leçon, en ${pluri(L.length,'partie')}.</p></div><div class="card lec">`;
  L.forEach(sec=>{h+=`<h2>${esc(sec.h)}</h2>`+(sec.b||[]).map(p=>`<p>${esc(p)}</p>`).join('')});
  h+=`</div><button class="b" data-run="dossier|${m}|${i}|10" style="margin-top:4px">✨ Maintenant, 10 défis</button>`;
  V.innerHTML=h;
}

/* --- fiches de typo : flashcards, vrai ou faux, documents --- */
let TYPO=null;
async function typo(){
  if(TYPO)return TYPO;
  const t=await fetch('data/content.js').then(r=>r.text());
  const w={};new Function('window',t)(w);TYPO=w;return w;
}
function vueFichesTypo(){
  V.innerHTML=btnRet('Typologie')+`<div class="card v"><h2>Mes fiches de typo</h2>
   <p class="sm mut" style="margin:4px 0 0">Tout ce que tu avais préparé, ici.</p></div>
   <a class="mod" href="#" data-go="doc|resume"><span class="em">📔</span><span class="tx"><b>Le résumé complet</b><span>Les 13 chapitres en une fiche</span></span><span class="fl">›</span></a>
   <a class="mod" href="#" data-go="doc|chrono"><span class="em">🕰</span><span class="tx"><b>La chronologie</b><span>Les personnages par siècle</span></span><span class="fl">›</span></a>
   <a class="mod" href="#" data-go="doc|plan"><span class="em">🗓</span><span class="tx"><b>Mon plan de révision</b><span>Les 10 séances</span></span><span class="fl">›</span></a>
   <a class="mod" href="#" data-go="flash"><span class="em">🗂</span><span class="tx"><b>118 flashcards</b><span>Les définitions mot pour mot</span></span><span class="fl">›</span></a>
   <a class="mod" href="#" data-go="vf"><span class="em">✅</span><span class="tx"><b>104 vrai ou faux</b><span>Pour vérifier vite</span></span><span class="fl">›</span></a>
   <div class="tt" style="margin:16px 0 2px"><span class="pil r">Mes résumés en PDF</span></div>`+grille('typo');
}
async function vueDoc(k){
  patiente();const w=await typo();const D=w.DOCS&&w.DOCS[k];if(!D)return raté();
  const tt={resume:'Le résumé complet',chrono:'La chronologie',plan:'Mon plan de révision'}[k]||'Document';
  let h=btnRet('Retour')+`<div class="card v"><h2>${esc(tt)}</h2></div><div class="card lec">${D.intro||''}`;
  (D.secs||[]).forEach(x=>{h+=`<h2>${esc(x.t)}</h2>${x.h||''}`});
  V.innerHTML=h+'</div>';
}
async function vueFlash(){
  patiente();const w=await typo();const C=w.CARDS;if(!C)return raté();
  const o=PLAY.shuf(C);let i=0,vu=0;
  const peint=()=>{
    const c=o[i];
    V.innerHTML=btnRet('Retour')+`<div class="card v cen"><h2>Flashcards de typo</h2>
      <p class="sm mut" style="margin:4px 0 0">${i+1} / ${o.length}</p></div>
     <div class="card cen" id="fc" style="min-height:220px;display:flex;flex-direction:column;justify-content:center;cursor:pointer">
      <span class="pil r" style="align-self:center">${esc(c[0])}</span>
      <p style="font:800 20px/1.35 Fig,system-ui,sans-serif;color:var(--ink);margin:12px 0 0">${esc(c[1])}</p>
      <p class="sm mut" style="margin:14px 0 0" id="fr">Touche pour voir la définition</p></div>
     <div class="row row2"><button class="b l" id="fp">← Précédente</button><button class="b" id="fn">Suivante →</button></div>`;
    $('#fc').onclick=()=>{$('#fr').outerHTML=`<p class="lec" style="margin:14px 0 0;text-align:left">${esc(c[2])}</p>`};
    $('#fn').onclick=()=>{i=(i+1)%o.length;peint()};
    $('#fp').onclick=()=>{i=(i-1+o.length)%o.length;peint()};
  };peint();
}
async function vueVF(){
  patiente();const w=await typo();const Q=w.QUIZ;if(!Q)return raté();
  const o=PLAY.shuf(Q).slice(0,20);let i=0,ok=0;
  const peint=()=>{
    if(i>=o.length){V.innerHTML=btnRet('Retour')+`<div class="card cen"><div class="jscore">${ok}<span>/${o.length}</span></div>
      <p class="jmot">${ok===o.length?'Sans faute ✨':ok>=o.length*.7?'Joli 🌸':'Ça rentre 💜'}</p>
      <button class="b" id="again" style="margin-top:14px">Encore 20</button></div>`;
      $('#again').onclick=vueVF;return}
    const q=o[i];
    V.innerHTML=btnRet('Retour')+`<div class="card v cen"><h2>Vrai ou faux</h2><p class="sm mut" style="margin:4px 0 0">${i+1} / ${o.length} · ${ok} bonnes</p></div>
     <div class="card"><span class="pil r">${esc(q[0])}</span><p class="jaff" style="box-shadow:none;padding:12px 0 0">${esc(q[1])}</p></div>
     <div class="row row2"><button class="b l" data-v="0">Faux</button><button class="b" data-v="1">Vrai</button></div>
     <div id="fb"></div>`;
    V.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{
      const bon=(b.dataset.v==='1')===!!q[2];if(bon)ok++;
      $('#fb').innerHTML=`<div class="card" style="border-left:6px solid ${bon?'#6fcf9b':'#f2969c'}">
        <b style="color:${bon?'#2f8f5f':'#c1455c'}">${bon?'Bravo ✨':'Non'} — c'est ${q[2]?'vrai':'faux'}.</b>
        <p class="sm" style="margin:6px 0 10px">${esc(q[3]||'')}</p>
        <button class="b" id="sv">Continuer</button></div>`;
      $('#sv').onclick=()=>{i++;peint()};$('#sv').scrollIntoView({block:'nearest',behavior:'smooth'});
    });
  };peint();
}

/* --- criminologie --- */
let CRIM=null;
async function crim(){
  if(CRIM)return CRIM;
  const t=await fetch('crimino/bank.js').then(r=>r.text());
  const w={};new Function('window',t)(w);w.BANK.forEach((q,i)=>q.id=i);CRIM=w;return w;
}
const cNote=p=>p<=12?1:p<=17?1.5:p<=22?2:p<=27?2.5:p<=32?3:p<=39?3.5:p<=42?4:p<=47?4.5:p<=52?5:p<=57?5.5:6;
function cEtat(){const o=PLAY.lire('crimino.v1')||{};o.st=o.st||{};o.exams=o.exams||[];return o}
function cNoter(id,ok){const S2=cEtat(),r=S2.st[id]||{o:0,x:0};ok?r.o++:r.x++;S2.st[id]=r;PLAY.ecrire('crimino.v1',S2)}
async function vueCrim(){
  patiente();const w=await crim();const S2=cEtat();
  const sus=w.BANK.filter(q=>{const r=S2.st[q.id];return r&&r.o>r.x}).length;
  const rat=w.BANK.filter(q=>{const r=S2.st[q.id];return r&&r.x>0&&r.x>=r.o}).length;
  let h=btnRet('Criminologie')+`<div class="card v"><div class="tt"><h2>M'entraîner</h2>${anneau(sus/w.BANK.length,44,6)}</div>
   <p class="sm mut" style="margin:-2px 0 8px">${sus} affirmations sues sur ${w.BANK.length}${rat?' · '+rat+' à revoir':''}</p>
   <button class="b" data-run="crimexp">✨ 15 affirmations mélangées</button></div>`;
  if(rat)h+=`<a class="mod" href="#" data-run="crimrates"><span class="em">🔁</span><span class="tx"><b>Reprendre mes erreurs</b><span>${pluri(rat,'affirmation')}</span></span><span class="fl">›</span></a>`;
  h+=`<a class="mod" href="#" data-run="crimexam"><span class="em">⚖️</span><span class="tx"><b>Examen blanc</b><span>100 affirmations, 10 blocs, barème réel</span></span><span class="fl">›</span></a>`;
  if(S2.exams.length){const e=S2.exams[S2.exams.length-1];
    h+=`<div class="card"><div class="tt"><h2>Mon dernier blanc</h2><span class="pil r">${e.note}</span></div>
     <p class="sm mut" style="margin:-2px 0 0">${e.o} justes, ${e.x} fausses cochées · ${e.pts} points</p></div>`;}
  h+=`<div class="tt" style="margin:18px 0 2px"><span class="pil">Par chapitre</span></div>`;
  Object.keys(w.CHAPS).forEach(c=>{
    const qs=w.BANK.filter(q=>q.c==+c);
    const s=qs.filter(q=>{const r=S2.st[q.id];return r&&r.o>r.x}).length;
    h+=`<a class="mod" href="#" data-run="crimchap|${c}"><span class="em">${c}</span><span class="tx"><b>${esc(w.CHAPS[c])}</b>
     <span>${qs.length} affirmations · ${Math.round(s/qs.length*100)} % sues</span>
     <span class="bar"><i style="width:${s/qs.length*100}%"></i></span></span><span class="fl">›</span></a>`;
  });
  V.innerHTML=h;
}
async function crimSession(liste,titre){
  const o=PLAY.shuf(liste);if(!o.length)return;
  let i=0,ok=0;
  const b=PLAY.boite();
  const peint=()=>{
    if(i>=o.length){
      b.innerHTML=`<div class="jtop"><button class="jx" id="jq">×</button><div class="jbar"><i style="width:100%"></i></div></div>
       <div class="jcorps"><div class="jfin"><div class="jscore">${ok}<span>/${o.length}</span></div>
       <p class="jmot">${ok===o.length?'Sans faute ✨':ok>=o.length*.7?'Joli travail 🌸':'Tu sais quoi relire 💜'}</p></div></div>
       <div class="jbas"><button class="jb" id="jf">Terminer</button></div>`;
      b.querySelector('#jq').onclick=b.querySelector('#jf').onclick=()=>{PLAY.ferme();vueCrim()};return}
    const q=o[i];
    b.innerHTML=`<div class="jtop"><button class="jx" id="jq">×</button><div class="jbar"><i style="width:${i/o.length*100}%"></i></div><span class="jn">${i+1} / ${o.length}</span></div>
     <div class="jcorps"><span class="jd">${esc(titre)} · ch. ${q.c}</span><p class="jaff">${esc(q.t)}</p></div>
     <div class="jbas"><div class="jdeux"><button class="jb l" data-v="0">Fausse</button><button class="jb" data-v="1">Vraie</button></div></div>`;
    b.querySelector('#jq').onclick=()=>{PLAY.ferme();vueCrim()};
    b.querySelectorAll('[data-v]').forEach(z=>z.onclick=()=>{
      const bon=(z.dataset.v==='1')===!!q.v;if(bon)ok++;cNoter(q.id,bon);
      const e=b.querySelector('.jbas');e.className='jbas '+(bon?'bon':'rate');
      e.innerHTML=`<p class="jv">${bon?'Bravo ✨':'Non'} — elle est ${q.v?'vraie':'fausse'}.</p>
       <p class="je">${esc(q.e||'')}</p><button class="jb" id="js">${i+1>=o.length?'Voir mon résultat':'Continuer'}</button>`;
      b.querySelector('#js').onclick=()=>{i++;peint()};
      e.scrollIntoView({block:'nearest',behavior:'smooth'});
    });
    b.scrollTop=0;
  };peint();
}
async function crimExamen(){
  const w=await crim();
  const vraies=PLAY.shuf(w.BANK.filter(q=>q.v)),fausses=PLAY.shuf(w.BANK.filter(q=>!q.v));
  const blocs=[];
  for(let i=0;i<10;i++){
    const v=vraies.slice(i*5,i*5+5),f=fausses.slice(i*5,i*5+5);
    blocs.push(PLAY.shuf([...v,...f]));
  }
  const cochees={};let bi=0;
  const t0=Date.now(),LIM=110*60;
  const b=PLAY.boite();
  let tic=null;
  const stop=()=>{clearInterval(tic);tic=null};
  const peint=()=>{
    if(bi>=10)return fin();
    const qs=blocs[bi];
    b.innerHTML=`<div class="jtop"><button class="jx" id="jq">×</button><div class="jbar"><i style="width:${bi/10*100}%"></i></div><span class="jn" id="chr">—</span></div>
     <div class="jcorps"><span class="jd">Examen blanc · bloc ${bi+1} sur 10</span>
      <p class="jh">Coche seulement les affirmations vraies. Une fausse cochée enlève un point ; laisser vide ne coûte rien.</p>
      <div class="jop" id="jop">${qs.map((q,i)=>`<button data-i="${i}" class="${cochees[q.id]?'pris':''}">${esc(q.t)}</button>`).join('')}</div></div>
     <div class="jbas"><button class="jb" id="jn2">${bi===9?'Terminer l\'examen':'Bloc suivant →'}</button></div>`;
    b.querySelector('#jq').onclick=()=>{if(confirm('Abandonner l\'examen blanc ?')){stop();PLAY.ferme();vueCrim()}};
    b.querySelector('#jop').onclick=ev=>{const z=ev.target.closest('button');if(!z)return;
      const q=qs[+z.dataset.i];cochees[q.id]=!cochees[q.id];z.classList.toggle('pris')};
    b.querySelector('#jn2').onclick=()=>{bi++;peint()};
    b.scrollTop=0;
    if(!tic)tic=setInterval(()=>{
      const r=LIM-((Date.now()-t0)/1000|0),e=b.querySelector('#chr');
      if(!e)return;
      if(r<=0){stop();fin();return}
      e.textContent=Math.floor(r/60)+':'+String(r%60).padStart(2,'0');
    },1000);
  };
  const fin=()=>{
    stop();
    let o=0,x=0;
    blocs.flat().forEach(q=>{if(cochees[q.id]){q.v?o++:x++;cNoter(q.id,!!q.v)}else if(q.v)cNoter(q.id,false)});
    const pts=Math.max(0,o-x)+10,nt=cNote(pts);
    const S2=cEtat();S2.exams.push({d:Date.now(),o,x,pts,note:nt});PLAY.ecrire('crimino.v1',S2);
    b.innerHTML=`<div class="jtop"><button class="jx" id="jq">×</button><div class="jbar"><i style="width:100%"></i></div></div>
     <div class="jcorps"><div class="jfin"><div class="jscore">${nt}</div>
      <p class="jmot">${nt>=4?'C\'est réussi 🌸':'Pas encore 4, mais tu sais où creuser 💜'}</p>
      <p class="sm mut" style="margin-top:10px">${o} vraies cochées, ${x} fausses cochées, +10 de présence = <b>${pts} points</b> sur 60.<br>Il faut 40 points pour un 4.</p></div></div>
     <div class="jbas"><button class="jb" id="jf">Terminer</button></div>`;
    b.querySelector('#jq').onclick=b.querySelector('#jf').onclick=()=>{PLAY.ferme();vueCrim()};
    b.scrollTop=0;
  };
  peint();
}

/* --- annales --- */
async function vueAnnales(m){
  patiente();let d;try{d=await PLAY.charge(m)}catch(e){return raté()}
  const pool=d.ALL.filter(x=>x.ann);
  if(!pool.length){V.innerHTML=btnRet('Retour')+`<div class="card cen"><p class="sm">Pas d'annales enregistrées pour cette matière.</p></div>`;return}
  const ans=[...new Set(pool.flatMap(x=>x.y||[]))].sort();
  let h=btnRet('Retour')+`<div class="card v"><h2>Questions d'examens</h2>
   <p class="sm mut" style="margin:4px 0 8px">${pluri(pool.length,'question')} tirée${pool.length>1?'s':''} des examens${ans.length?' '+ans.join(', '):''}.</p>
   <button class="b" data-run="ann|${m}|10">✨ 10 questions</button></div>`;
  ans.forEach(a=>{const n=pool.filter(x=>(x.y||[]).includes(a)).length;
    h+=`<a class="mod" href="#" data-run="annan|${m}|${a}"><span class="em">📄</span><span class="tx"><b>Examen ${a}</b><span>${pluri(n,'question')}</span></span><span class="fl">›</span></a>`});
  V.innerHTML=h;
}

/* --- lancement des sessions --- */
const RUN={
  async express(m){const d=await PLAY.charge(m);PLAY.demarre(m,d.ALL,10,nomsDos(m))},
  async dossier(m,i,n){const d=await PLAY.charge(m);PLAY.demarre(m,d.ALL.filter(x=>x.d===+i),+n,nomsDos(m))},
  async erreurs(m){const d=await PLAY.charge(m),S2=PLAY.etat(d.cle);
    PLAY.demarre(m,d.ALL.filter(x=>S2.it[x.id]&&!S2.it[x.id][0]),10,nomsDos(m))},
  async erreursdos(m,i){const d=await PLAY.charge(m),S2=PLAY.etat(d.cle);
    PLAY.demarre(m,d.ALL.filter(x=>x.d===+i&&S2.it[x.id]&&!S2.it[x.id][0]),10,nomsDos(m))},
  async reciterdos(m,i){const d=await PLAY.charge(m);PLAY.demarre(m,d.ALL.filter(x=>x.d===+i&&'LO'.includes(x.k)),8,nomsDos(m))},
  async reciter(){const m=['typo','methodo','info'][Math.random()*3|0];const d=await PLAY.charge(m);
    PLAY.demarre(m,d.ALL.filter(x=>'LO'.includes(x.k)),8,nomsDos(m))},
  async ann(m,n){const d=await PLAY.charge(m);PLAY.demarre(m,d.ALL.filter(x=>x.ann),+n,nomsDos(m))},
  async annan(m,a){const d=await PLAY.charge(m);PLAY.demarre(m,d.ALL.filter(x=>(x.y||[]).includes(+a)),10,nomsDos(m))},
  async crimexp(){const w=await crim();crimSession(PLAY.shuf(w.BANK).slice(0,15),'Entraînement')},
  async crimchap(c){const w=await crim();crimSession(w.BANK.filter(q=>q.c==+c),w.CHAPS[c])},
  async crimrates(){const w=await crim(),S2=cEtat();
    crimSession(w.BANK.filter(q=>{const r=S2.st[q.id];return r&&r.x>0&&r.x>=r.o}),'Mes erreurs')},
  async crimexam(){crimExamen()}
};
const SOUS={dossiers:vueDossiers,dossier:vueDossier,lecon:vueLecon,fichestypo:vueFichesTypo,
  doc:vueDoc,flash:vueFlash,vf:vueVF,crim:vueCrim,annales:vueAnnales};
let pile=[];
function sous(n,...a){if(!SOUS[n])return;pile.push([n,a]);SOUS[n](...a);scrollTo(0,0)}
function retour(){pile.pop();const p=pile[pile.length-1];
  if(p)SOUS[p[0]](...p[1]);else{const f=ONGLETS.find(x=>x[0]===courant);if(f)f[3]()}
  scrollTo(0,0)}
V.addEventListener('click',e=>{
  const g=e.target.closest('[data-go]');
  if(g){e.preventDefault();const p=g.dataset.go.split('|');sous(p[0],...p.slice(1));return}
  const r=e.target.closest('[data-run]');
  if(r){e.preventDefault();const p=r.dataset.run.split('|');if(RUN[p[0]])RUN[p[0]](...p.slice(1));return}
  const b=e.target.closest('[data-back]');
  if(b){e.preventDefault();retour()}
});
window.HUB={rafraichir(){const p=pile[pile.length-1];
  if(p)SOUS[p[0]](...p[1]);else{const f=ONGLETS.find(x=>x[0]===courant);if(f)f[3]()}}};

/* ---------- navigation ---------- */
const ONGLETS=[['auj','🎀','Aujourd\'hui',vueAuj],['plan','📅','Planning',vuePlanning],
 ['mat','📚','Matières',vueMatieres],['rev','✨','Réviser',vueReviser],['fic','📄','Fiches',vueFiches]];
let courant='auj';
function nav(){
  $('#nav').innerHTML=ONGLETS.map(o=>`<button data-o="${o[0]}" class="${courant===o[0]?'on':''}"><span class="i">${o[1]}</span>${o[2]}</button>`).join('');
  $('#nav').querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>aller(b.dataset.o));
}
function aller(o){
  courant=o;pile=[];nav();location.hash=o;
  const f=ONGLETS.find(x=>x[0]===o);if(f)f[3]();
  V.focus({preventScroll:true});scrollTo(0,0);
}
addEventListener('hashchange',()=>{const o=location.hash.slice(1);if(o&&o!==courant&&ONGLETS.some(x=>x[0]===o))aller(o)});
entete();
const dep=location.hash.slice(1);
aller(ONGLETS.some(x=>x[0]===dep)?dep:'auj');
if('serviceWorker' in navigator && location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
