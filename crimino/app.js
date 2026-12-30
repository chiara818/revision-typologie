(function(){
'use strict';
var V=document.getElementById('v'), NAV=document.getElementById('nav'), B=window.BANK, CH=window.CHAPS;
B.forEach(function(q,i){q.id=i});
var EXAM=new Date('2027-01-28T08:00:00+01:00');
var PAGES={1:9,2:9,3:10,4:9,5:10};

/* ---------- stockage ---------- */
var KEY='crimino.v1';
function load(){try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return{}}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
var S=load(); S.st=S.st||{}; S.exams=S.exams||[];
function rec(id,ok){var r=S.st[id]||{o:0,x:0};ok?r.o++:r.x++;S.st[id]=r;}
function rates(){return B.filter(function(q){var r=S.st[q.id];return r&&r.x>0&&r.x>=r.o})}

/* ---------- utilitaires ---------- */
function esc(s){return String(s).replace(/[&<>]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;'}[c]})}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=a[i];a[i]=a[j];a[j]=t}return a}
function note(p){if(p<=12)return 1;if(p<=17)return 1.5;if(p<=22)return 2;if(p<=27)return 2.5;
 if(p<=32)return 3;if(p<=39)return 3.5;if(p<=42)return 4;if(p<=47)return 4.5;
 if(p<=52)return 5;if(p<=57)return 5.5;return 6}
function jours(){return Math.ceil((EXAM-new Date())/864e5)}
function s_(n,a,b){return n+' '+(n>1?(b||a+'s'):a)}
function h(html){V.innerHTML=html;window.scrollTo(0,0)}
function on(sel,fn){Array.prototype.forEach.call(V.querySelectorAll(sel),function(e){e.addEventListener('click',fn)})}

/* ---------- navigation ---------- */
var TABS=[['home','Accueil'],['exam','Examen'],['chap','Chapitres'],['err','Erreurs'],['pdf','Résumés']];
var cur='home';
function nav(){
  NAV.innerHTML=TABS.map(function(t){return '<button data-t="'+t[0]+'"'+(cur===t[0]?' class="on"':'')+'>'+t[1]+'</button>'}).join('');
  Array.prototype.forEach.call(NAV.children,function(e){e.addEventListener('click',function(){go(this.dataset.t)})});
}
function go(t){
  cur=t; nav();
  if(t==='home')home();
  else if(t==='exam')examIntro();
  else if(t==='chap')chapMenu();
  else if(t==='err'){var r=rates();r.length?startTrain(r,'Mes erreurs'):h('<div class="sec"><h2>Mes erreurs</h2></div><div class="box g"><p>Rien à revoir pour l\'instant. Fais un bloc d\'entraînement ou un examen blanc, et ce que tu rates viendra se ranger ici.</p></div>')}
  else if(t==='pdf')pdfs();
}

/* ---------- accueil ---------- */
function home(){
  var tot=B.length, vus=Object.keys(S.st).length, sues=B.filter(function(q){var r=S.st[q.id];return r&&r.o>r.x}).length;
  var d=jours(), last=S.exams.length?S.exams[S.exams.length-1]:null;
  h('<h1>S\'entraîner à l\'examen</h1>'+
    '<p class="mut sm">'+(d>0?'Écrit dans <mark class="my">'+s_(d,'jour')+'</mark> — jeudi 28 janvier 2027, 8h00–10h40, 110 minutes.':'C\'est aujourd\'hui. Bonne chance.')+'</p>'+
    '<div class="box g"><div class="sub">Le barème, en clair</div>'+
      '<table><tr><th>Ce que tu fais</th><th>Points</th></tr>'+
      '<tr><td>Tu coches une affirmation <mark class="mg">correcte</mark></td><td>+1</td></tr>'+
      '<tr><td>Tu coches une affirmation <mark class="mp">fausse</mark></td><td>−1</td></tr>'+
      '<tr><td>Tu ne coches pas</td><td>0</td></tr></table>'+
      '<p class="sm">100 affirmations dont <mark class="my">50 correctes</mark>, en 10 blocs de 10, au moins une correcte par bloc. Bonus de 10 points pour la présence, maximum 60. <mark class="mc">Ne pas cocher ne coûte rien.</mark> Il faut <mark class="my">40 points</mark> pour réussir.</p>'+
    '</div>'+
    '<div class="sec"><h2>Par où commencer</h2></div>'+
    '<button class="b rose" data-go="exam">Examen blanc chronométré</button>'+
    '<button class="b" data-go="chap">M\'entraîner chapitre par chapitre</button>'+
    '<button class="b" data-go="err"'+(rates().length?'':' disabled')+'>Revoir mes erreurs'+(rates().length?' ('+rates().length+')':'')+'</button>'+
    '<button class="b v" data-go="pdf">Mes résumés de cours</button>'+
    '<div class="sec"><h2>Ma progression</h2></div>'+
    '<div class="bar"><i style="width:'+Math.round(sues/tot*100)+'%"></i></div>'+
    '<p class="sm mut">'+sues+' affirmations maîtrisées sur '+tot+' · '+vus+' déjà vues.</p>'+
    (last?'<p class="sm">Dernier examen blanc : <mark class="my">'+last.pts+' points, note '+last.note+'</mark>.</p>':'<p class="sm mut">Aucun examen blanc pour l\'instant.</p>')+
    (S.exams.length>1?'<table><tr><th>Essai</th><th>Correctes</th><th>Fausses</th><th>Points</th><th>Note</th></tr>'+
      S.exams.slice(-6).map(function(e,i){return '<tr><td>'+(S.exams.length-Math.min(6,S.exams.length)+i+1)+'</td><td>'+e.o+'</td><td>'+e.x+'</td><td>'+e.pts+'</td><td><mark class="my">'+e.note+'</mark></td></tr>'}).join('')+'</table>':'')+
    (vus?'<button class="b sm" data-go="raz" style="min-height:42px;font-size:17px">Tout remettre à zéro</button>':''));
  on('[data-go]',function(){
    var g=this.dataset.go;
    if(g==='raz'){if(confirm('Effacer toute ta progression ?')){S={st:{},exams:[]};save();home()}}
    else go(g);
  });
}

/* ---------- mes résumés ---------- */
function pdfs(){
  h('<div class="sec"><h2>Mes résumés de cours</h2></div>'+
    '<p class="sm mut">Les 5 chapitres lus, '+Object.keys(PAGES).reduce(function(a,k){return a+PAGES[k]},0)+' pages. Touche une fiche pour l\'ouvrir en grand.</p>'+
    '<div class="pdfs">'+Object.keys(CH).map(function(c){
      return '<a href="pdf/ch'+c+'.pdf" target="_blank" rel="noopener">'+
        '<img src="vig/ch'+c+'.jpg" alt="Aperçu du résumé du chapitre '+c+'" loading="lazy">'+
        '<span class="t"><b>Chapitre '+c+'</b>'+esc(CH[c])+'<br><span class="tag">'+PAGES[c]+' pages</span></span></a>';
    }).join('')+'</div>'+
    '<div class="box c"><p class="sm">Chaque fiche porte une étoile <span class="exm">★exam</span> à côté des points qui ressemblent le plus à une affirmation d\'examen. Les chapitres 6 à 11 viendront s\'ajouter ici quand tu les auras lus.</p></div>'+
    '<div class="sec"><h2>Réviser un chapitre</h2></div>'+
    '<p class="sm mut">Tu viens de relire une fiche ? Teste-la tout de suite.</p>'+
    Object.keys(CH).map(function(c){
      var qs=B.filter(function(q){return q.c==c});
      var ok=qs.filter(function(q){var r=S.st[q.id];return r&&r.o>r.x}).length;
      return '<button class="b ls" data-c="'+c+'">Chapitre '+c+' — <span class="tag">'+ok+' / '+qs.length+' maîtrisées</span></button>';
    }).join(''));
  on('[data-c]',function(){var c=this.dataset.c;startTrain(B.filter(function(q){return q.c==c}),'Chapitre '+c)});
}

/* ---------- menu chapitres ---------- */
function chapMenu(){
  h('<div class="sec"><h2>Chapitre par chapitre</h2></div>'+
    '<p class="sm mut">Blocs de 10 affirmations, avec la correction et l\'explication juste après.</p>'+
    Object.keys(CH).map(function(c){
      var qs=B.filter(function(q){return q.c==c});
      var ok=qs.filter(function(q){var r=S.st[q.id];return r&&r.o>r.x}).length;
      return '<button class="b ls" data-c="'+c+'"><mark class="mv">Ch. '+c+'</mark> '+esc(CH[c])+'<br><span class="tag">'+ok+' / '+qs.length+' maîtrisées</span></button>';
    }).join('')+
    '<button class="b rose" data-c="all">Mélange des 5 chapitres</button>');
  on('[data-c]',function(){
    var c=this.dataset.c, pool=c==='all'?B:B.filter(function(q){return q.c==c});
    startTrain(pool,c==='all'?'Les 5 chapitres':'Chapitre '+c);
  });
}

/* ---------- entraînement ---------- */
function startTrain(pool,titre){
  if(!pool.length)return go('home');
  var qs=shuffle(pool).slice(0,10), picked={};
  function draw(corrige){
    var html='<div class="bloc"><span>'+esc(titre)+'</span><span class="chip">'+qs.length+' affirmations</span></div>'+
      (corrige?'':'<p class="sm mut">Coche les affirmations <mark class="mg">correctes</mark>. Laisse les autres de côté.</p>');
    qs.forEach(function(q,i){
      var on_=!!picked[q.id], cls=corrige?(on_===!!q.v?'good':'bad'):(on_?'on':'');
      html+='<button class="aff '+cls+'" data-q="'+q.id+'"'+(corrige?' disabled':'')+'>'+
        '<span class="n">'+(i+1)+'</span><span class="bx">'+(on_?'✓':'')+'</span><span>'+esc(q.t)+'</span></button>';
      if(corrige){
        var bon=!!q.v, just=(on_===bon);
        html+='<div class="fb '+(just?'ok':'no')+'"><span class="'+(just?'v':'x')+'">'+
          (just?(bon?'Correcte, bien cochée : +1.':'Fausse, bien laissée : 0 point et aucune perte.')
               :(bon?'Elle était CORRECTE : en la laissant, tu perds le +1.':'Elle était FAUSSE : en la cochant, tu perds 1 point.'))+
          '</span> '+esc(q.e)+' <span class="tag">Ch. '+q.c+'</span></div>';
      }
    });
    if(!corrige)html+='<button class="b rose" id="val">Corriger ce bloc</button>';
    else{
      var o=qs.filter(function(q){return picked[q.id]&&q.v}).length;
      var x=qs.filter(function(q){return picked[q.id]&&!q.v}).length;
      var m=qs.filter(function(q){return !picked[q.id]&&q.v}).length;
      html+='<div class="box '+(o-x>=4?'g':(o-x>=0?'y':''))+' mid"><div class="score">'+(o>x?'+':'')+(o-x)+'</div>'+
        '<p class="sm">'+o+' correcte'+(o>1?'s':'')+' cochée'+(o>1?'s':'')+' · '+x+' fausse'+(x>1?'s':'')+' cochée'+(x>1?'s':'')+' · '+m+' correcte'+(m>1?'s':'')+' oubliée'+(m>1?'s':'')+'</p></div>'+
        '<div class="g2"><button class="b rose" id="again">Un autre bloc</button><button class="b" id="back">Accueil</button></div>';
    }
    h(html);
    if(!corrige){
      on('[data-q]',function(){picked[+this.dataset.q]=!picked[+this.dataset.q];draw(false)});
      document.getElementById('val').addEventListener('click',function(){
        qs.forEach(function(q){rec(q.id,(!!picked[q.id])===(!!q.v))});save();draw(true);
      });
    }else{
      document.getElementById('again').addEventListener('click',function(){startTrain(pool,titre)});
      document.getElementById('back').addEventListener('click',function(){go('home')});
    }
  }
  draw(false);
}

/* ---------- examen blanc ---------- */
function examIntro(){
  h('<div class="sec"><h2>Examen blanc</h2></div>'+
    '<div class="box y"><p class="sm">100 affirmations tirées au sort, <mark class="my">50 correctes et 50 fausses</mark>, en 10 blocs de 10 avec au moins une correcte par bloc. <mark class="mc">110 minutes</mark>. Le barème et la note sont ceux de l\'examen.</p>'+
    '<p class="sm mut">Tu peux revenir en arrière d\'un bloc à l\'autre tant que tu n\'as pas terminé.</p></div>'+
    '<button class="b rose" id="start">Commencer les 110 minutes</button>'+
    '<button class="b" id="bk">Retour</button>'+
    '<div class="sec"><h2>Des points à la note</h2></div>'+
    '<table><tr><th>Points</th><th>Note</th><th>Points</th><th>Note</th></tr>'+
    '<tr><td>≤ 12</td><td>1</td><td>33–39</td><td>3.5</td></tr>'+
    '<tr><td>13–17</td><td>1.5</td><td><mark class="mg">40–42</mark></td><td><mark class="mg">4</mark></td></tr>'+
    '<tr><td>18–22</td><td>2</td><td>43–47</td><td>4.5</td></tr>'+
    '<tr><td>23–27</td><td>2.5</td><td>48–52</td><td>5</td></tr>'+
    '<tr><td>28–32</td><td>3</td><td>53–57</td><td>5.5</td></tr>'+
    '<tr><td></td><td></td><td>58–60</td><td>6</td></tr></table>');
  document.getElementById('start').addEventListener('click',startExam);
  document.getElementById('bk').addEventListener('click',function(){go('home')});
}
function buildExam(){
  var V5=shuffle(B.filter(function(q){return q.v})).slice(0,50);
  var F5=shuffle(B.filter(function(q){return !q.v})).slice(0,50);
  var blocs=[],i,j;
  for(i=0;i<10;i++)blocs.push([V5[i]]);
  var reste=shuffle(V5.slice(10).concat(F5));
  for(j=0;j<reste.length;j++)blocs[j%10].push(reste[j]);
  return blocs.map(function(b){return shuffle(b)});
}
function startExam(){
  var blocs=buildExam(), picked={}, bi=0, t0=Date.now(), fin=t0+110*60000, timer;
  function stop(){clearInterval(timer)}
  function fmt(ms){var s=Math.max(0,Math.round(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
  function draw(){
    var qs=blocs[bi];
    var html='<div class="bloc"><span>Bloc '+(bi+1)+' / 10</span><span class="chip" id="t">—</span></div>'+
      '<div class="dots">'+blocs.map(function(b,i){
        var done=b.some(function(q){return picked[q.id]});
        return '<i class="'+(i===bi?'c':(done?'d':''))+'"></i>'}).join('')+'</div>';
    qs.forEach(function(q,i){
      var on_=!!picked[q.id];
      html+='<button class="aff '+(on_?'on':'')+'" data-q="'+q.id+'"><span class="n">'+(bi*10+i+1)+
        '</span><span class="bx">'+(on_?'✓':'')+'</span><span>'+esc(q.t)+'</span></button>';
    });
    html+='<div class="g2" style="margin-top:12px">'+
      '<button class="b" id="prev"'+(bi?'':' disabled')+'>← Bloc '+(bi||1)+'</button>'+
      (bi<9?'<button class="b rose" id="next">Bloc '+(bi+2)+' →</button>':'<button class="b y" id="done">Terminer</button>')+'</div>'+
      (bi===9?'':'<button class="b sm" id="done2" style="min-height:42px;font-size:17px">Terminer maintenant</button>');
    h(html);
    on('[data-q]',function(){var id=+this.dataset.q;picked[id]=!picked[id];draw()});
    var p=document.getElementById('prev');if(p)p.addEventListener('click',function(){bi--;draw()});
    var n=document.getElementById('next');if(n)n.addEventListener('click',function(){bi++;draw()});
    ['done','done2'].forEach(function(k){var e=document.getElementById(k);if(e)e.addEventListener('click',function(){
      if(confirm('Terminer l\'examen et voir le résultat ?')){stop();fini()}})});
    tick();
  }
  function tick(){
    var e=document.getElementById('t');if(!e)return;
    var r=fin-Date.now();
    e.textContent=fmt(r)+' restant';
    e.className='chip'+(r<10*60000?' hot':'');
    if(r<=0){stop();alert('Les 110 minutes sont écoulées.');fini()}
  }
  timer=setInterval(tick,1000);
  function fini(){
    stop();
    var all=[].concat.apply([],blocs), o=0,x=0,m=0;
    all.forEach(function(q){
      var c=!!picked[q.id];
      if(c&&q.v)o++;else if(c&&!q.v)x++;else if(!c&&q.v)m++;
      rec(q.id,c===!!q.v);
    });
    var pts=o-x+10, nt=note(pts), mins=Math.round((Date.now()-t0)/60000);
    S.exams.push({d:Date.now(),o:o,x:x,pts:pts,note:nt});save();
    var rat=all.filter(function(q){return (!!picked[q.id])!==(!!q.v)});
    var parch={};rat.forEach(function(q){parch[q.c]=(parch[q.c]||0)+1});
    h('<div class="sec"><h2>Résultat</h2></div>'+
      '<div class="box '+(pts>=40?'g':'')+' mid"><div class="note">'+nt+'</div>'+
      '<p class="sm">'+pts+' points sur 60</p>'+
      '<div class="cd"><div><b>'+o+'</b><span>correctes cochées</span></div><div><b>'+x+'</b><span>fausses cochées</span></div>'+
      '<div><b>'+m+'</b><span>correctes oubliées</span></div><div><b>'+mins+'</b><span>minutes</span></div></div>'+
      '<p class="sm">'+o+' − '+x+' + 10 = <mark class="my">'+pts+'</mark>. Il faut 40 points pour réussir.</p>'+
      (pts>=40?'<p><mark class="mg">Réussi.</mark></p>':'<p><mark class="mp">Il manque '+s_(40-pts,'point')+'.</mark></p>')+
      '</div>'+
      (rat.length?'<div class="sec"><h2>Où tu perds des points</h2></div>'+
        '<table><tr><th>Chapitre</th><th>Erreurs</th></tr>'+
        Object.keys(parch).sort(function(a,b){return parch[b]-parch[a]}).map(function(c){
          return '<tr><td>Ch. '+c+' — '+esc(CH[c])+'</td><td>'+parch[c]+'</td></tr>'}).join('')+'</table>':'')+
      '<button class="b rose" id="rev">Revoir les '+s_(rat.length,'affirmation')+' ratée'+(rat.length>1?'s':'')+'</button>'+
      '<button class="b" id="again">Refaire un examen blanc</button>'+
      '<button class="b" id="back">Accueil</button>');
    document.getElementById('again').addEventListener('click',startExam);
    document.getElementById('back').addEventListener('click',function(){go('home')});
    document.getElementById('rev').addEventListener('click',function(){correction(rat,picked)});
  }
  function correction(list,pick){
    if(!list.length){h('<div class="sec"><h2>Mes erreurs</h2></div><div class="box g"><p>Aucune erreur. Rien à revoir.</p></div><button class="b" id="back2">Accueil</button>');
      document.getElementById('back2').addEventListener('click',function(){go('home')});return}
    var html='<div class="sec"><h2>Mes erreurs</h2></div><p class="sm mut">'+s_(list.length,'affirmation')+' à retravailler.</p>';
    list.forEach(function(q){
      html+='<button class="aff bad" disabled><span class="n"></span><span class="bx">'+(pick[q.id]?'✓':'')+'</span><span>'+esc(q.t)+'</span></button>'+
        '<div class="fb no"><span class="x">'+(q.v?'Elle était CORRECTE : il fallait la cocher.':'Elle était FAUSSE : il ne fallait pas la cocher.')+
        '</span> '+esc(q.e)+' <span class="tag">Ch. '+q.c+'</span></div>';
    });
    html+='<button class="b" id="back2">Accueil</button>';
    h(html);
    document.getElementById('back2').addEventListener('click',function(){go('home')});
  }
  draw();
}
nav();home();
})();
