(function(){
'use strict';
var V=document.getElementById('v'), B=window.BANK, CH=window.CHAPS;
B.forEach(function(q,i){q.id=i});
var EXAM=new Date('2027-01-28T08:00:00+01:00');

/* ---------- stockage ---------- */
var KEY='crimino.v1';
function load(){try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return{}}}
function save(s){try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}}
var S=load();
S.st=S.st||{};            // id -> {o:bonnes, x:erreurs}
S.exams=S.exams||[];      // historique des examens blancs
function rec(id,ok){var r=S.st[id]||{o:0,x:0};ok?r.o++:r.x++;S.st[id]=r;}

/* ---------- utilitaires ---------- */
function esc(s){return String(s).replace(/[&<>]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;'}[c]})}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=a[i];a[i]=a[j];a[j]=t}return a}
function note(p){ // barème officiel
  if(p<=12)return 1; if(p<=17)return 1.5; if(p<=22)return 2; if(p<=27)return 2.5;
  if(p<=32)return 3; if(p<=39)return 3.5; if(p<=42)return 4; if(p<=47)return 4.5;
  if(p<=52)return 5; if(p<=57)return 5.5; return 6;
}
function jours(){return Math.ceil((EXAM-new Date())/864e5)}
function h(html){V.innerHTML=html;V.focus();window.scrollTo(0,0)}
function on(sel,fn){Array.prototype.forEach.call(V.querySelectorAll(sel),function(e){e.addEventListener('click',fn)})}

/* ---------- accueil ---------- */
function home(){
  var tot=B.length, vus=Object.keys(S.st).length;
  var fautes=B.filter(function(q){var r=S.st[q.id];return r&&r.x>0&&r.x>=r.o}).length;
  var d=jours();
  var last=S.exams.length?S.exams[S.exams.length-1]:null;
  h('<h1>S\'entraîner à l\'examen de criminologie</h1>'+
    '<p class="mut">'+(d>0?'Examen écrit dans <b>'+d+' jour'+(d>1?'s':'')+'</b> — jeudi 28 janvier 2027, 8h00-10h40.':'Bonne chance !')+'</p>'+
    '<div class="card"><h3>Le barème, en clair</h3>'+
      '<table><tr><th>Ce que tu fais</th><th>Points</th></tr>'+
      '<tr><td>Tu coches une affirmation <b>correcte</b></td><td><b style="color:var(--ok)">+1</b></td></tr>'+
      '<tr><td>Tu coches une affirmation <b>fausse</b></td><td><b style="color:var(--no)">−1</b></td></tr>'+
      '<tr><td>Tu ne coches pas</td><td><b>0</b></td></tr></table>'+
      '<p class="sm mut" style="margin:10px 0 0">100 affirmations, dont 50 correctes, en 10 blocs de 10 (au moins une correcte par bloc). 110 minutes. Bonus de 10 points pour la présence, maximum 60 points. <b>Ne pas cocher ne coûte rien.</b></p>'+
    '</div>'+
    '<div class="grid">'+
      '<button class="b" data-go="exam">Examen blanc chronométré (100 affirmations)</button>'+
      '<button class="b l" data-go="chap">M\'entraîner chapitre par chapitre</button>'+
      '<button class="b l" data-go="err"'+(fautes?'':' disabled')+'>Revoir mes erreurs'+(fautes?' ('+fautes+')':'')+'</button>'+
    '</div>'+
    '<div class="card"><h3>Ma progression</h3>'+
      '<div class="bar"><i style="width:'+Math.round(vus/tot*100)+'%"></i></div>'+
      '<p class="sm mut">'+vus+' affirmations vues sur '+tot+'.'+
      (last?' Dernier examen blanc : <b>'+last.pts+' points, note '+last.note+'</b>.':' Aucun examen blanc pour l\'instant.')+'</p>'+
      (S.exams.length>1?'<table style="margin-top:8px"><tr><th>Essai</th><th>Correctes</th><th>Fausses</th><th>Points</th><th>Note</th></tr>'+
        S.exams.slice(-6).map(function(e,i){return '<tr><td>'+(S.exams.length-Math.min(6,S.exams.length)+i+1)+'</td><td>'+e.o+'</td><td>'+e.x+'</td><td>'+e.pts+'</td><td><b>'+e.note+'</b></td></tr>'}).join('')+'</table>':'')+
      (vus?'<button class="b l sm" data-go="raz" style="margin-top:12px;min-height:40px">Tout remettre à zéro</button>':'')+
    '</div>');
  on('[data-go]',function(){
    var g=this.dataset.go;
    if(g==='exam')startExam();
    else if(g==='chap')chapMenu();
    else if(g==='err')startTrain(B.filter(function(q){var r=S.st[q.id];return r&&r.x>0&&r.x>=r.o}),'Mes erreurs');
    else if(g==='raz'){if(confirm('Effacer toute ta progression ?')){S={st:{},exams:[]};save(S);home()}}
  });
}

/* ---------- menu chapitres ---------- */
function chapMenu(){
  var rows=Object.keys(CH).map(function(c){
    var qs=B.filter(function(q){return q.c==c});
    var ok=qs.filter(function(q){var r=S.st[q.id];return r&&r.o>0&&r.o>r.x}).length;
    return '<button class="b l" data-c="'+c+'" style="justify-content:space-between;text-align:left">'+
      '<span><b>Ch. '+c+'</b> — '+esc(CH[c])+'<br><span class="sm mut">'+ok+' / '+qs.length+' maîtrisées</span></span></button>';
  }).join('');
  h('<h1>Chapitre par chapitre</h1><p class="mut">Blocs de 10 affirmations, correction et explication après chaque bloc.</p>'+
    '<div class="grid">'+rows+'<button class="b" data-c="all">Mélange des 5 chapitres</button>'+
    '<button class="b l" data-back="1">Retour</button></div>');
  on('[data-c]',function(){
    var c=this.dataset.c;
    var pool=c==='all'?B:B.filter(function(q){return q.c==c});
    startTrain(pool,c==='all'?'Les 5 chapitres':'Chapitre '+c);
  });
  on('[data-back]',home);
}

/* ---------- entraînement (correction immédiate par bloc de 10) ---------- */
function startTrain(pool,titre){
  if(!pool.length){alert('Rien à réviser ici.');return home()}
  var qs=shuffle(pool).slice(0,10), picked={};
  function draw(corrige){
    var html='<div class="bloc"><b>'+esc(titre)+'</b><span class="chip">'+qs.length+' affirmations</span></div>'+
      '<p class="sm mut">Coche les affirmations <b>correctes</b>. Laisse les autres.</p>';
    qs.forEach(function(q,i){
      var on_=!!picked[q.id], cls='aff'+(on_?' on':'');
      if(corrige)cls='aff'+(on_===!!q.v?' good':' bad');
      html+='<button class="aff '+cls.replace('aff','')+'" data-q="'+q.id+'"'+(corrige?' disabled':'')+
        '><span class="n">'+(i+1)+'</span><span class="bx">'+(on_?'✓':'')+'</span><span>'+esc(q.t)+'</span></button>';
      if(corrige){
        var bon=!!q.v, just=(on_===bon);
        html+='<div class="fb"><b class="'+(just?'ok':'no')+'">'+
          (just?(bon?'Correcte, bien cochée : +1 point.':'Fausse, bien laissée : 0 point, et aucune perte.'):(bon?'Elle était CORRECTE : en la laissant tu perds le +1.':'Elle était FAUSSE : en la cochant tu perds 1 point.'))+
          '</b> '+esc(q.e)+'<span class="tag">Ch. '+q.c+'</span></div>';
      }
    });
    if(!corrige)html+='<button class="b" id="val" style="margin-top:14px">Corriger ce bloc</button>';
    else{
      var o=qs.filter(function(q){return picked[q.id]&&q.v}).length;
      var x=qs.filter(function(q){return picked[q.id]&&!q.v}).length;
      var m=qs.filter(function(q){return !picked[q.id]&&q.v}).length;
      html+='<div class="card c"><div class="score">'+(o-x)+'</div><p class="sm mut">'+o+' correcte'+(o>1?'s':'')+' cochée'+(o>1?'s':'')+' · '+x+' fausse'+(x>1?'s':'')+' cochée'+(x>1?'s':'')+' · '+m+' correcte'+(m>1?'s':'')+' oubliée'+(m>1?'s':'')+'</p></div>'+
        '<div class="grid g2"><button class="b" id="again">Un autre bloc</button><button class="b l" id="back">Retour</button></div>';
    }
    h(html);
    if(!corrige){
      on('[data-q]',function(){var id=+this.dataset.q;picked[id]=!picked[id];draw(false)});
      document.getElementById('val').addEventListener('click',function(){
        qs.forEach(function(q){rec(q.id,(!!picked[q.id])===(!!q.v))});save(S);draw(true);
      });
    }else{
      document.getElementById('again').addEventListener('click',function(){startTrain(pool,titre)});
      document.getElementById('back').addEventListener('click',home);
    }
  }
  draw(false);
}

/* ---------- examen blanc ---------- */
function buildExam(){
  // 50 correctes + 50 fausses, réparties en 10 blocs de 10 avec au moins 1 correcte par bloc
  var V5=shuffle(B.filter(function(q){return q.v})).slice(0,50);
  var F5=shuffle(B.filter(function(q){return !q.v})).slice(0,50);
  var blocs=[];
  for(var i=0;i<10;i++)blocs.push([V5[i]]);          // 1 correcte garantie par bloc
  var reste=shuffle(V5.slice(10).concat(F5));
  for(var j=0;j<reste.length;j++)blocs[j%10].push(reste[j]);
  return blocs.map(function(b){return shuffle(b)});
}
function startExam(){
  if(!confirm('Examen blanc : 100 affirmations, 110 minutes, barème réel. On y va ?'))return;
  var blocs=buildExam(), picked={}, bi=0, t0=Date.now(), fin=t0+110*60000, timer;
  function stop(){clearInterval(timer)}
  function fmt(ms){var s=Math.max(0,Math.round(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
  function draw(){
    var qs=blocs[bi];
    var html='<div class="bloc"><b>Bloc '+(bi+1)+' / 10</b><span class="chip" id="t">—</span></div>'+
      '<div class="dots">'+blocs.map(function(b,i){
        var done=b.some(function(q){return picked[q.id]!==undefined});
        return '<i class="'+(i===bi?'c':(done?'d':''))+'"></i>'}).join('')+'</div>';
    qs.forEach(function(q,i){
      var on_=!!picked[q.id];
      html+='<button class="aff'+(on_?' on':'')+'" data-q="'+q.id+'"><span class="n">'+(bi*10+i+1)+'</span><span class="bx">'+(on_?'✓':'')+'</span><span>'+esc(q.t)+'</span></button>';
    });
    html+='<div class="grid g2" style="margin-top:14px">'+
      '<button class="b l" id="prev"'+(bi?'':' disabled')+'>Bloc précédent</button>'+
      (bi<9?'<button class="b" id="next">Bloc suivant</button>':'<button class="b y" id="done">Terminer et corriger</button>')+
      '</div>'+
      (bi===9?'':'<button class="b l sm" id="done2" style="margin-top:10px;min-height:42px">Terminer maintenant</button>');
    h(html);
    on('[data-q]',function(){var id=+this.dataset.q;picked[id]=picked[id]?0:1;draw()});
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
    var all=[].concat.apply([],blocs);
    var o=0,x=0,m=0;
    all.forEach(function(q){
      var c=!!picked[q.id];
      if(c&&q.v)o++; else if(c&&!q.v)x++; else if(!c&&q.v)m++;
      rec(q.id,c===!!q.v);
    });
    var pts=o-x+10, nt=note(pts);
    S.exams.push({d:Date.now(),o:o,x:x,pts:pts,note:nt});save(S);
    var mins=Math.round((Date.now()-t0)/60000);
    var rat=all.filter(function(q){return (!!picked[q.id])!==(!!q.v)});
    var parch={};rat.forEach(function(q){parch[q.c]=(parch[q.c]||0)+1});
    h('<h1>Résultat</h1>'+
      '<div class="card c"><div class="note">'+nt+'</div><p class="mut sm">'+pts+' points sur 60</p>'+
      '<div class="cd"><div><b>'+o+'</b><span>correctes cochées</span></div><div><b>'+x+'</b><span>fausses cochées</span></div>'+
      '<div><b>'+m+'</b><span>correctes oubliées</span></div><div><b>'+mins+'</b><span>minutes</span></div></div>'+
      '<p class="sm mut">Calcul : '+o+' − '+x+' + 10 = '+pts+'. Il faut <b>40 points</b> pour réussir.</p>'+
      (pts>=40?'<p style="color:var(--ok)"><b>Réussi.</b></p>':'<p style="color:var(--no)"><b>Pas encore : il manque '+(40-pts)+' point'+((40-pts)>1?'s':'')+'.</b></p>')+
      '</div>'+
      (rat.length?'<div class="card"><h3>Où tu perds des points</h3><table><tr><th>Chapitre</th><th>Erreurs</th></tr>'+
        Object.keys(parch).sort(function(a,b){return parch[b]-parch[a]}).map(function(c){
          return '<tr><td>Ch. '+c+' — '+esc(CH[c])+'</td><td><b>'+parch[c]+'</b></td></tr>'}).join('')+'</table></div>':'')+
      '<div class="grid"><button class="b" id="rev">Revoir les '+rat.length+' affirmations ratées</button>'+
      '<button class="b l" id="again">Refaire un examen blanc</button>'+
      '<button class="b l" id="back">Retour à l\'accueil</button></div>');
    document.getElementById('again').addEventListener('click',startExam);
    document.getElementById('back').addEventListener('click',home);
    document.getElementById('rev').addEventListener('click',function(){correction(rat,picked)});
  }
  function correction(list,pick){
    if(!list.length){alert('Aucune erreur : rien à revoir.');return home()}
    var html='<h1>Mes erreurs</h1><p class="mut sm">'+list.length+' affirmation'+(list.length>1?'s':'')+' à retravailler.</p>';
    list.forEach(function(q){
      html+='<button class="aff bad" disabled><span class="n"></span><span class="bx">'+(pick[q.id]?'✓':'')+'</span><span>'+esc(q.t)+'</span></button>'+
        '<div class="fb"><b class="no">'+(q.v?'Elle était CORRECTE : il fallait la cocher.':'Elle était FAUSSE : il ne fallait pas la cocher.')+'</b> '+esc(q.e)+'<span class="tag">Ch. '+q.c+'</span></div>';
    });
    html+='<button class="b" id="back2" style="margin-top:12px">Retour à l\'accueil</button>';
    h(html);
    document.getElementById('back2').addEventListener('click',home);
  }
  draw();
}
home();
})();
