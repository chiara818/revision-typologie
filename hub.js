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
  {e:'📔',t:'Mes fiches de typo',s:'Résumé par chapitre, chronologie, 118 flashcards, 104 vrai ou faux et tes 10 PDF',u:'fiches.html'},
  {e:'🔎',t:'Le jeu « Affaire Reiss »',s:'905 défis, 12 dossiers, examens blancs, schémas à compléter, FuretTok',u:'jeu/',k:'reiss',tot:905}],
 methodo:[
  {e:'🧪',t:'Le jeu « Affaire Sans Trace »',s:'550 défis, 15 schémas à compléter, 4 examens blancs, FuretTok',u:'methodo/',k:'furetmeth',tot:550}],
 info:[
  {e:'💻',t:'Le jeu « Affaire Null »',s:'554 défis, les 4 examens 2023-2026 corrigés, 72 exercices de code',u:'info/',k:'furetcode',tot:554}],
 crimino:[
  {e:'⚖️',t:'S\'entraîner à l\'examen',s:'202 affirmations, examens blancs chronométrés au barème réel',u:'crimino/',k:'crimino.v1',tot:202},
  {e:'📄',t:'Mes 5 résumés de criminologie',s:'Chapitres 1 à 5, 47 pages, à lire dans l\'app',u:'crimino/'}],
 maths:[
  {e:'📝',t:'Ma fiche de 2 pages A4',s:'Le résumé manuscrit à recopier : tout le cours, sans ce qui est déjà dans le formulaire',u:'pdf/maths-resume-2-pages.pdf'}],
 chimie:[],physique:[],pause:[]
};
const PDFS_TYPO=[
 ["01-Science-forensique-et-traces-et-individus","01","Science forensique, traces et individus"],
 ["05-Lophoscopie","05","Lophoscopie"],
 ["06-Traces-biologiques-et-ADN","06","Traces biologiques et ADN"],
 ["07-Incendie-et-explosion","07","Incendie et explosion"],
 ["08-Visage","08","Visage"],
 ["09-Documents-d-identite","09","Documents d'identité"],
 ["10-Stupefiants","10","Stupéfiants"],
 ["11-Objets-et-outils","11","Objets et outils"],
 ["12-Armes-a-feu","12","Armes à feu"],
 ["13-Traces-de-semelles","13","Traces de semelles"]];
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
   <p class="sm mut" style="margin:5px 0 0">Du 29 décembre au 28 janvier. Touche un bloc pour le cocher : ça se met aussi à jour dans ton carnet.</p>
   <a class="mod" href="planning/" style="margin:10px 0 0"><span class="em">📓</span><span class="tx"><b>Mon carnet détaillé</b><span>La même chose, avec les humeurs et les notes du jour</span></span><span class="fl">›</span></a></div>`;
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
      h+=`<a class="mod" href="${x.u}"><span class="em">${x.e}</span><span class="tx"><b>${esc(x.t)}</b><span>${esc(x.s)}</span>${d}</span><span class="fl">›</span></a>`;
    });
  }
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
  let tot=0,err=0,ajd=0;
  items.forEach(({x})=>{const a=x.k==='crimino.v1'?criminoAvance():jeuAvance(x.k,x.tot);
    if(a){tot+=a.vus;err+=a.err;ajd+=a.auj||0}});
  let h=`<div class="card r cen"><h2>Réviser maintenant</h2>
    <p class="sm mut" style="margin:5px 0 10px">Pas le temps de réfléchir à quoi faire ? Choisis juste une case.</p>
    <div class="row row2"><div class="card" style="margin:0;padding:11px"><b style="font-size:24px;color:var(--v4)">${ajd}</b><div class="xs mut">défis aujourd'hui</div></div>
    <div class="card" style="margin:0;padding:11px"><b style="font-size:24px;color:var(--r4)">${err}</b><div class="xs mut">à reprendre</div></div></div></div>`;
  h+=`<div class="tt" style="margin:18px 0 2px"><span class="pil r">5 minutes chrono</span></div>`;
  items.forEach(({m,x})=>{
    const a=x.k==='crimino.v1'?criminoAvance():jeuAvance(x.k,x.tot);
    h+=`<a class="mod" href="${x.u}" style="border-left:6px solid ${MAT[m].c}"><span class="em">${x.e}</span>
      <span class="tx"><b>${esc(MAT[m].nom)}</b><span>${a?Math.round(a.mast*100)+' % su · '+(a.err?a.err+' à reprendre':'rien à reprendre'):'jamais ouvert — on commence ?'}</span></span><span class="fl">›</span></a>`;
  });
  h+=`<div class="tt" style="margin:18px 0 2px"><span class="pil">Apprendre par cœur</span></div>
   <a class="mod" href="fiches.html#flashcards"><span class="em">🗂</span><span class="tx"><b>118 flashcards de typo</b><span>Les définitions mot pour mot</span></span><span class="fl">›</span></a>
   <a class="mod" href="fiches.html#vf"><span class="em">✅</span><span class="tx"><b>104 vrai ou faux de typo</b><span>Pour vérifier vite</span></span><span class="fl">›</span></a>
   <a class="mod" href="fiches.html#chronologie"><span class="em">🕰</span><span class="tx"><b>La chronologie</b><span>Les personnages par siècle</span></span><span class="fl">›</span></a>
   <div class="tt" style="margin:18px 0 2px"><span class="pil">Comme à l'examen</span></div>
   <a class="mod" href="crimino/"><span class="em">⚖️</span><span class="tx"><b>Examen blanc de criminologie</b><span>100 affirmations, 110 minutes, barème réel</span></span><span class="fl">›</span></a>
   <a class="mod" href="methodo/"><span class="em">🧪</span><span class="tx"><b>Examens blancs de méthodo</b><span>4 examens, points négatifs</span></span><span class="fl">›</span></a>
   <a class="mod" href="info/"><span class="em">💻</span><span class="tx"><b>Anciens examens d'info</b><span>2023 à 2026, corrigés</span></span><span class="fl">›</span></a>
   <a class="mod" href="jeu/"><span class="em">🔎</span><span class="tx"><b>Examens blancs de typo</b><span>Dans le jeu « Affaire Reiss »</span></span><span class="fl">›</span></a>`;
  V.innerHTML=h;
}

/* ---------- onglet : fiches ---------- */
function vueFiches(){
  let h=`<div class="card v"><div class="tt"><h2>Toutes mes fiches</h2></div>
   <p class="sm mut" style="margin:-4px 0 0">Tes résumés, par matière. Touche pour ouvrir.</p></div>`;
  h+=`<div class="tt" style="margin:16px 0 2px"><span class="pil r">Criminologie</span></div><div class="vg">`;
  PDFS_CRIM.forEach(p=>{h+=`<a href="crimino/pdf/ch${p[0]}.pdf" target="_blank" rel="noopener">
    <img src="crimino/vig/ch${p[0]}.jpg" alt="" loading="lazy"><span class="lg"><b>Chapitre ${p[0]}</b>${esc(p[1])}</span></a>`});
  h+=`</div>`;
  h+=`<div class="tt" style="margin:16px 0 2px"><span class="pil r">Typologie des traces</span></div>
   <a class="mod" href="fiches.html#resume"><span class="em">📔</span><span class="tx"><b>Le résumé complet</b><span>Les 13 chapitres en une fiche</span></span><span class="fl">›</span></a>`;
  PDFS_TYPO.forEach(p=>{h+=`<a class="mod" href="pdf/${p[0]}.pdf" target="_blank" rel="noopener"><span class="em">📄</span><span class="tx"><b>${esc(p[1])} — ${esc(p[2])}</b></span><span class="fl">›</span></a>`});
  h+=`<div class="tt" style="margin:16px 0 2px"><span class="pil r">Maths</span></div>
   <a class="mod" href="pdf/maths-resume-2-pages.pdf" target="_blank" rel="noopener"><span class="em">📝</span><span class="tx"><b>Ma fiche de 2 pages A4</b><span>Celle à recopier à la main pour l'examen</span></span><span class="fl">›</span></a>`;
  ORDRE.forEach(m=>{
    const l=(FICHES[m].liens||[]).filter(x=>x[1].includes('claude.ai'));
    if(!l.length)return;
    h+=`<div class="tt" style="margin:16px 0 2px"><span class="pil">${esc(MAT[m].nom)}</span></div>`;
    l.forEach(x=>{h+=`<a class="mod" href="${esc(x[1])}" target="_blank" rel="noopener"><span class="em">📄</span><span class="tx"><b>${esc(x[0])}</b>${x[2]?`<span>${esc(x[2])}</span>`:''}</span><span class="fl">›</span></a>`});
  });
  V.innerHTML=h;
}

/* ---------- navigation ---------- */
const ONGLETS=[['auj','🎀','Aujourd\'hui',vueAuj],['plan','📅','Planning',vuePlanning],
 ['mat','📚','Matières',vueMatieres],['rev','✨','Réviser',vueReviser],['fic','📄','Fiches',vueFiches]];
let courant='auj';
function nav(){
  $('#nav').innerHTML=ONGLETS.map(o=>`<button data-o="${o[0]}" class="${courant===o[0]?'on':''}"><span class="i">${o[1]}</span>${o[2]}</button>`).join('');
  $('#nav').querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>aller(b.dataset.o));
}
function aller(o){
  courant=o;nav();location.hash=o;
  const f=ONGLETS.find(x=>x[0]===o);if(f)f[3]();
  V.focus({preventScroll:true});scrollTo(0,0);
}
addEventListener('hashchange',()=>{const o=location.hash.slice(1);if(o&&o!==courant&&ONGLETS.some(x=>x[0]===o))aller(o)});
entete();
const dep=location.hash.slice(1);
aller(ONGLETS.some(x=>x[0]===dep)?dep:'auj');
if('serviceWorker' in navigator && location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
