// Révisions – Typologie des traces
// Application sans serveur : tout le contenu est dans data/content.js
{
const D = window.DOCS, CARDS = window.CARDS, QUIZ = window.QUIZ;
const view = document.getElementById('view');
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
let onKey = null;

const CARD_CH = {SF:'Science forensique',TI:'Traces et individus',LO:'Lophoscopie',BIO:'Biologie et ADN',VI:'Visage',DOC:'Documents',INC:'Incendie',STUP:'Stupéfiants',OBJ:'Objets, armes, semelles'};
const QUIZ_CH = {SF:'Science forensique',TI:'Traces et individus',LO:'Lophoscopie',BIO:'Traces biologiques',ADN:'ADN',VI:'Visage',DOC:'Documents',INC:'Incendie',STUP:'Stupéfiants',OBJ:'Objets, armes, semelles'};
const PDFS = [
  ['01-Science-forensique-et-traces-et-individus.pdf','Science forensique, processus investigatif, traces et individus','Semaines 1 à 4 (notes manuscrites + Bertillon)',[0,1]],
  ['05-Lophoscopie.pdf','Focus lophoscopie','Résumé 5',[2]],
  ['06-Traces-biologiques-et-ADN.pdf','Focus traces biologiques et ADN','Résumé 6',[3,4]],
  ['07-Incendie-et-explosion.pdf','Incendie et explosion','Résumé 7',[7]],
  ['08-Visage.pdf','Focus visage','Résumé 8',[5]],
  ['09-Documents-d-identite.pdf',"Documents d'identité",'Résumé 9',[6]],
  ['10-Stupefiants.pdf','Stupéfiants','Résumé 10',[8]],
  ['11-Objets-et-outils.pdf','Objets et outils','Résumé 11',[9]],
  ['12-Armes-a-feu.pdf','Armes à feu','Résumé 12',[10]],
  ['13-Traces-de-semelles.pdf','Traces de semelles','Résumé 13',[11]]
];

/* ---------- progression ---------- */
const cardState = () => load('tdt-cards-v1', {});
const quizErr = () => load('tdt-vf-err-v1', {});
const planState = () => load('tdt-plan-v1', {});
function planRows() {
  const tmp = document.createElement('div');
  tmp.innerHTML = D.plan.secs[0].h;
  return $$('tbody tr', tmp).map(tr => [...tr.cells].map(td => td.textContent.trim()));
}

/* ---------- accueil ---------- */
function home() {
  const cs = cardState(), known = Object.values(cs).filter(v => v === 'y').length;
  const errs = Object.keys(quizErr()).length;
  const rows = planRows(), ps = planState(), done = rows.filter((_, i) => ps[i]).length;
  const nextI = rows.findIndex((_, i) => !ps[i]);
  const next = nextI >= 0 ? rows[nextI] : null;
  view.innerHTML = `
  <h1>Salut Chiara, on révise ?</h1>
  <p class="lead">Tout ton cours de typologie des traces au même endroit : tes résumés, la synthèse, la chronologie, les flashcards et le vrai ou faux.</p>
  ${next ? `<div class="next"><small>Prochaine séance du plan</small><strong>Séance ${esc(next[0])} · ${esc(next[1])}</strong><div>${esc(next[2])}</div><div style="opacity:.85;margin-top:4px">Test : ${esc(next[3])}</div></div>`
         : `<div class="next"><strong>Toutes les séances du plan sont faites. Bravo !</strong></div>`}
  <div class="stats">
    <div class="stat"><b>${known} / ${CARDS.length}</b><span>flashcards sues</span><div class="bar"><i style="width:${known / CARDS.length * 100}%"></i></div></div>
    <div class="stat"><b>${errs}</b><span>affirmations vrai ou faux à retravailler</span></div>
    <div class="stat"><b>${done} / ${rows.length}</b><span>séances du plan faites</span><div class="bar"><i style="width:${rows.length ? done / rows.length * 100 : 0}%"></i></div></div>
  </div>
  <div class="tiles">
    <a class="tile" href="#plan"><b>Plan de révision</b><span>10 séances du 20 décembre au 9 janvier, à cocher</span></a>
    <a class="tile" href="#resume"><b>Résumé de révision</b><span>Une fiche par chapitre, avec recherche</span></a>
    <a class="tile" href="#chrono"><b>Chronologie</b><span>Personnages par siècle : début, milieu, fin</span></a>
    <a class="tile" href="#cartes"><b>Flashcards</b><span>${CARDS.length} définitions à retourner</span></a>
    <a class="tile" href="#quiz"><b>Vrai ou faux</b><span>${QUIZ.length} affirmations corrigées</span></a>
    <a class="tile" href="#pdf"><b>Mes résumés</b><span>Tes 10 résumés de cours en PDF</span></a>
  </div>`;
}

/* ---------- documents (plan, résumé, chronologie) ---------- */
function doc(key, title, lead) {
  const d = D[key];
  view.innerHTML = `<h1>${title}</h1><p class="lead">${lead}</p>
    <div class="tools"><input type="search" id="q" placeholder="Rechercher (ex. Galton, ninhydrine, PSA…)" aria-label="Rechercher"></div>
    <nav class="toc">${d.secs.map((s, i) => `<a href="#${key}-${i}">${esc(s.t)}</a>`).join('')}</nav>
    <div class="doc">${d.intro ? `<div class="intro">${d.intro}</div>` : ''}
    ${d.secs.map((s, i) => `<section id="${key}-${i}"><h2>${esc(s.t)}</h2>${s.h}</section>`).join('')}
    <p class="empty hide" id="none">Aucun résultat.</p></div>`;
  $$('.doc table', view).forEach(t => {
    t.classList.add('stack');
    const heads = [...t.rows[0].cells].map(c => c.textContent);
    $$('tbody tr', t).forEach(tr => [...tr.cells].forEach((c, i) => c.dataset.l = heads[i] || ''));
    const w = document.createElement('div'); w.className = 'scroll'; t.before(w); w.append(t);
  });
  $$('.toc a', view).forEach(a => a.onclick = e => { e.preventDefault(); document.getElementById(a.getAttribute('href').slice(1)).scrollIntoView({behavior:'smooth'}); });
  if (key === 'plan') planChecks();
  const q = $('#q', view);
  q.oninput = () => {
    const v = norm(q.value.trim());
    let any = false;
    $$('.doc section', view).forEach(sec => {
      const rows = $$('tbody tr', sec);
      rows.forEach(r => r.classList.toggle('hide', !!v && !norm(r.textContent).includes(v)));
      const hit = !v || norm(sec.textContent.replace(/\s+/g, ' ')).includes(v) && (rows.length === 0 || rows.some(r => !r.classList.contains('hide')) || norm($('h2', sec).textContent + [...sec.querySelectorAll('p,li')].map(e => e.textContent).join(' ')).includes(v));
      sec.classList.toggle('hide', !hit);
      if (hit) any = true;
    });
    $('#none', view).classList.toggle('hide', any);
    $('.intro', view)?.classList.toggle('hide', !!v);
  };
}
function planChecks() {
  const t = $('.doc section table', view); if (!t) return;
  const st = planState();
  $$('tbody tr', t).forEach((tr, i) => {
    const c = tr.cells[tr.cells.length - 1];
    c.innerHTML = `<input type="checkbox" aria-label="Séance faite" ${st[i] ? 'checked' : ''}>`;
    $('input', c).onchange = e => { const s = planState(); if (e.target.checked) s[i] = 1; else delete s[i]; store('tdt-plan-v1', s); };
  });
}

/* ---------- flashcards ---------- */
function cards() {
  let st = cardState(), ch = 'ALL', rev = false, only = false, flip = false, order = CARDS.map((_, i) => i), list = [], k = 0;
  view.innerHTML = `<h1>Flashcards</h1><p class="lead">${CARDS.length} définitions. Touche la carte pour la retourner, puis dis honnêtement si tu savais.</p>
  <div class="chips" id="chips"></div>
  <div class="row"><div id="stats"></div><div id="pos"></div></div>
  <div class="bar" style="margin-bottom:16px"><i id="meter"></i></div>
  <div class="flash" id="card" role="button" tabindex="0" aria-live="polite"><div class="tag" id="tag"></div><div class="txt" id="txt"></div><div class="hint" id="hint"></div></div>
  <p class="empty hide" id="empty">Aucune carte à revoir ici. Désactive « Seulement à revoir » pour tout revoir.</p>
  <div class="ctrl"><button id="prev">← Précédente</button><button class="b-no" id="no">À revoir</button><button class="b-ok" id="yes">Je sais</button><button id="next">Suivante →</button></div>
  <div class="tools"><button id="shuffle">Mélanger</button><button id="rev" aria-pressed="false">Définition d'abord</button><button id="only" aria-pressed="false">Seulement à revoir</button><button id="reset">Remettre à zéro</button></div>
  <p class="keys">Clavier : Espace = retourner · ← → = naviguer · 1 = à revoir · 2 = je sais.</p>`;
  const build = () => { list = order.filter(i => (ch === 'ALL' || CARDS[i][0] === ch) && (!only || st[i] !== 'y')); if (k >= list.length) k = 0; flip = false; show(); };
  const show = () => {
    const pool = CARDS.map((_, i) => i).filter(i => ch === 'ALL' || CARDS[i][0] === ch);
    const y = pool.filter(i => st[i] === 'y').length, n = pool.filter(i => st[i] === 'n').length;
    $('#stats').innerHTML = `<b>${y}</b> sues · <b>${n}</b> à revoir · ${pool.length} cartes`;
    $('#meter').style.width = (pool.length ? y / pool.length * 100 : 0) + '%';
    const card = $('#card');
    const emptyNow = !list.length;
    card.classList.toggle('hide', emptyNow); $('#empty').classList.toggle('hide', !emptyNow);
    if (emptyNow) { $('#pos').textContent = ''; return; }
    const c = CARDS[list[k]], showTerm = rev ? flip : !flip;
    card.classList.toggle('back', flip);
    $('#tag').textContent = CARD_CH[c[0]] + (st[list[k]] === 'y' ? ' · sue' : st[list[k]] === 'n' ? ' · à revoir' : '');
    $('#txt').textContent = showTerm ? c[1] : c[2];
    $('#hint').textContent = flip ? '' : 'Touche pour voir ' + (rev ? 'le terme' : 'la définition');
    $('#pos').textContent = (k + 1) + ' / ' + list.length;
  };
  const go = d => { if (!list.length) return; k = (k + d + list.length) % list.length; flip = false; show(); };
  const mark = v => { if (!list.length) return; st[list[k]] = v; store('tdt-cards-v1', st); if (only && v === 'y') build(); else go(1); };
  const turn = () => { flip = !flip; show(); };
  $('#chips').innerHTML = [['ALL', 'Tout']].concat(Object.entries(CARD_CH)).map(([id, l]) => `<button data-c="${id}" aria-pressed="${id === 'ALL'}">${l}</button>`).join('');
  $('#chips').onclick = e => { const b = e.target.closest('button'); if (!b) return; ch = b.dataset.c; $$('#chips button').forEach(x => x.setAttribute('aria-pressed', x === b)); k = 0; build(); };
  $('#card').onclick = turn;
  $('#card').onkeydown = e => { if (e.key === 'Enter') turn(); };
  $('#prev').onclick = () => go(-1); $('#next').onclick = () => go(1);
  $('#yes').onclick = () => mark('y'); $('#no').onclick = () => mark('n');
  $('#shuffle').onclick = () => { shuffle(order); k = 0; build(); };
  $('#rev').onclick = e => { rev = !rev; e.currentTarget.setAttribute('aria-pressed', rev); flip = false; show(); };
  $('#only').onclick = e => { only = !only; e.currentTarget.setAttribute('aria-pressed', only); k = 0; build(); };
  $('#reset').onclick = e => { const b = e.currentTarget; if (b.dataset.sure) { st = {}; store('tdt-cards-v1', st); delete b.dataset.sure; b.textContent = 'Remettre à zéro'; build(); } else { b.dataset.sure = 1; b.textContent = 'Confirmer ?'; } };
  onKey = e => { if (e.key === ' ') { e.preventDefault(); turn(); } else if (e.key === 'ArrowRight') go(1); else if (e.key === 'ArrowLeft') go(-1); else if (e.key === '1') mark('n'); else if (e.key === '2') mark('y'); };
  build();
}

/* ---------- vrai ou faux ---------- */
function quiz() {
  let wrong = quizErr(), ch = 'ALL', errOnly = false, order = QUIZ.map((_, i) => i), list = [], k = 0, ans = {};
  view.innerHTML = `<h1>Vrai ou faux</h1><p class="lead">${QUIZ.length} affirmations sur tout le cours. Réponds, lis la correction, passe à la suivante.</p>
  <div class="chips" id="chips"></div>
  <div class="row"><div id="score"></div><div id="pos"></div></div>
  <div class="bar" style="margin-bottom:16px"><i id="mOk"></i><i class="no" id="mNo"></i></div>
  <section class="qcard" id="card" aria-live="polite">
    <div class="tag" id="tag"></div><p class="q" id="q"></p>
    <div class="ans"><button class="b-ok" id="bV">Vrai</button><button class="b-no" id="bF">Faux</button></div>
    <div class="fb hide" id="fb"><strong id="fbT"></strong><span id="fbX"></span></div>
    <div class="navq"><button id="prev">← Précédente</button><button class="b-main" id="next">Suivante →</button></div>
  </section>
  <section class="endbox hide" id="end"><h2 id="endT"></h2><p id="endP"></p>
    <div class="tools" style="justify-content:center"><button id="redoErr">Refaire mes erreurs</button><button id="redoAll">Tout recommencer</button></div><ol id="errs"></ol></section>
  <div class="tools"><button id="shuffle">Mélanger</button><button id="errMode">Refaire mes erreurs</button><button id="restart">Recommencer</button></div>
  <p class="keys">Clavier : V = vrai · F = faux · Entrée ou → = suivante · ← = précédente.</p>`;
  const build = () => { list = order.filter(i => (ch === 'ALL' || QUIZ[i][0] === ch) && (!errOnly || wrong[i])); k = 0; ans = {}; show(); };
  const score = () => { const v = Object.values(ans), ok = v.filter(Boolean).length; return [ok, v.length - ok]; };
  const show = () => {
    const [ok, no] = score(), n = list.length;
    $('#score').innerHTML = `Score : <b>${ok}</b> juste${ok > 1 ? 's' : ''} · <b>${no}</b> faute${no > 1 ? 's' : ''}`;
    $('#mOk').style.width = (n ? ok / n * 100 : 0) + '%'; $('#mNo').style.width = (n ? no / n * 100 : 0) + '%';
    if (!n) { $('#card').classList.add('hide'); $('#end').classList.remove('hide'); $('#endT').textContent = 'Aucune question ici'; $('#endP').textContent = errOnly ? "Tu n'as aucune erreur enregistrée pour cette sélection." : ''; $('#errs').innerHTML = ''; $('#pos').textContent = ''; return; }
    $('#card').classList.remove('hide'); $('#end').classList.add('hide');
    $('#pos').textContent = `Question ${k + 1} / ${n}`;
    const i = list[k], q = QUIZ[i], a = ans[i], done = a !== undefined;
    $('#tag').textContent = `Q${i + 1} · ${QUIZ_CH[q[0]]}`;
    $('#q').textContent = q[1];
    $('#bV').disabled = $('#bF').disabled = done;
    $('#bV').classList.toggle('pick', done && q[2] === 1); $('#bF').classList.toggle('pick', done && q[2] === 0);
    const fb = $('#fb'); fb.className = 'fb' + (done ? (a ? ' ok' : ' no') : ' hide');
    if (done) { $('#fbT').textContent = (a ? 'Juste ! ' : 'Raté. ') + "C'est " + (q[2] ? 'VRAI.' : 'FAUX.'); $('#fbX').textContent = q[3]; }
    $('#prev').disabled = k === 0;
    $('#next').textContent = k === n - 1 && Object.keys(ans).length === n ? 'Voir le bilan' : 'Suivante →';
  };
  const end = () => {
    const [ok] = score(), n = list.length;
    $('#card').classList.add('hide'); $('#end').classList.remove('hide');
    $('#endT').textContent = `${ok} / ${n}`;
    $('#endP').textContent = ok === n ? 'Parfait, aucune erreur.' : 'Voici les affirmations à retravailler :';
    $('#errs').innerHTML = list.filter(i => ans[i] === false).map(i => `<li><b>${QUIZ[i][2] ? 'Vrai' : 'Faux'}</b> – ${esc(QUIZ[i][1])}<br><span style="color:var(--mute)">${esc(QUIZ[i][3])}</span></li>`).join('');
    window.scrollTo({top: 0});
  };
  const answer = v => { if (!list.length || $('#card').classList.contains('hide')) return; const i = list[k]; if (ans[i] !== undefined) return; const r = v === QUIZ[i][2]; ans[i] = r; if (r) delete wrong[i]; else wrong[i] = 1; store('tdt-vf-err-v1', wrong); show(); };
  const next = () => { if (!list.length) return; if (k < list.length - 1) { k++; show(); } else if (Object.keys(ans).length === list.length) end(); else { k = list.findIndex(i => ans[i] === undefined); show(); } };
  $('#chips').innerHTML = [['ALL', 'Tout']].concat(Object.entries(QUIZ_CH)).map(([id, l]) => `<button data-c="${id}" aria-pressed="${id === 'ALL'}">${l}</button>`).join('');
  $('#chips').onclick = e => { const b = e.target.closest('button'); if (!b) return; ch = b.dataset.c; $$('#chips button').forEach(x => x.setAttribute('aria-pressed', x === b)); build(); };
  $('#bV').onclick = () => answer(1); $('#bF').onclick = () => answer(0);
  $('#next').onclick = next; $('#prev').onclick = () => { if (k > 0) { k--; show(); } };
  $('#shuffle').onclick = () => { shuffle(order); build(); };
  const setErr = v => { errOnly = v; $('#errMode').textContent = v ? 'Toutes les questions' : 'Refaire mes erreurs'; build(); };
  $('#errMode').onclick = () => setErr(!errOnly); $('#redoErr').onclick = () => setErr(true); $('#redoAll').onclick = () => setErr(false);
  $('#restart').onclick = build;
  onKey = e => { const key = e.key.toLowerCase(); if (key === 'v') answer(1); else if (key === 'f') answer(0); else if (e.key === 'Enter' || e.key === 'ArrowRight') next(); else if (e.key === 'ArrowLeft' && k > 0) { k--; show(); } };
  build();
}

/* ---------- PDF ---------- */
function pdfs() {
  view.innerHTML = `<h1>Mes résumés</h1><p class="lead">Tes 10 résumés de cours complets, slide par slide. Ils s'ouvrent dans le lecteur PDF de ton appareil.</p>
  <div class="pdfs">${PDFS.map(([f, t, s, secs]) => `<div class="pdf"><div><b>${esc(t)}</b><span>${esc(s)}</span></div>
    <div class="acts"><a class="btn main" href="pdf/${f}" target="_blank" rel="noopener">Ouvrir le PDF</a>${secs.map(i => `<a class="btn" href="#resume-${i}">Fiche ${i + 1}</a>`).join('')}</div></div>`).join('')}</div>`;
}

/* ---------- routeur ---------- */
const routes = {
  accueil: home,
  plan: () => doc('plan', 'Plan de révision', 'Coche chaque séance quand elle est faite : la page d\'accueil t\'indique la suivante.'),
  resume: () => doc('resume', 'Résumé de révision', 'Une fiche par chapitre. Les notions en gras sont celles qui reviennent le plus.'),
  chrono: () => doc('chrono', 'Chronologie et personnes clés', "À l'examen : le siècle et début / milieu / fin, jamais la date exacte."),
  cartes: cards, quiz: quiz, pdf: pdfs
};
function route() {
  const h = location.hash.slice(1);
  const [name, ...rest] = h.split('-');
  const r = routes[name] ? name : 'accueil';
  onKey = null;
  routes[r]();
  $$('#nav a').forEach(a => { if (a.getAttribute('href') === '#' + r) { a.setAttribute('aria-current', 'page'); a.scrollIntoView({inline: 'nearest', block: 'nearest'}); } else a.removeAttribute('aria-current'); });
  const target = rest.length ? document.getElementById(h) : null;
  if (target) target.scrollIntoView(); else window.scrollTo(0, 0);
  document.title = ($('h1', view)?.textContent || 'Accueil') + ' – Typologie des traces';
}
addEventListener('hashchange', route);
addEventListener('keydown', e => {
  if (!onKey || e.metaKey || e.ctrlKey || e.altKey) return;
  const t = e.target.tagName;
  if (t === 'INPUT' || t === 'TEXTAREA') return;
  if (t === 'BUTTON' && (e.key === ' ' || e.key === 'Enter')) return;
  onKey(e);
});
route();

/* hors ligne (seulement sur un vrai site, pas en ouvrant le fichier) */
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
}
