{
const $ = s => document.querySelector(s), app = $('#app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const M = {typo: {n: 'Typologie', ex: new Date(2027, 0, 15, 13)}, methodo: {n: 'Méthodologie', ex: new Date(2027, 0, 18, 13)}};
const CARD = {}, CHAP = {}; for (const h of CH) { CHAP[h.k] = h; for (const c of h.c) { c.k = h.k; c.m = h.m; CARD[c.id] = c } }
const chaps = m => CH.filter(h => h.m === m), cards = m => chaps(m).flatMap(h => h.c);

/* Progression. Par carte : f (flashcard) 1 à revoir, 2 sue ; w (écrit) 1 faux, 2 juste ; n nombre d'erreurs ; l dernière réponse ; t date */
const KEY = 'mpm-v1'; let P = {}; try { P = JSON.parse(localStorage.getItem(KEY)) || {} } catch {}
const g = id => P[id] || {}, keep = () => { try { localStorage.setItem(KEY, JSON.stringify(P)) } catch {} };
let col = null; const dirty = new Set(), seen = new Set(), busy = new Set();
const net = t => $('#net').textContent = t;
function put(id, o) { P[id] = {...g(id), ...o, t: Date.now()}; keep(); dirty.add(CARD[id].k); flush() }
async function flush() {
  if (!col) return;
  for (const k of [...dirty]) {
    if (!seen.has(k) || busy.has(k)) continue;
    dirty.delete(k); busy.add(k);
    const c = {}; for (const x of CHAP[k].c) if (P[x.id]) c[x.id] = P[x.id];
    try { await col.doc(k).set({c}); net('') } catch { dirty.add(k); net('Sauvegarde en attente, nouvel essai bientôt'); setTimeout(flush, 8000); busy.delete(k); continue }
    busy.delete(k); if (dirty.has(k)) flush();
  }
}
async function connect() {
  const c = window.claude; if (!c?.use) return;
  const [db, user] = await Promise.all([c.use('db'), c.use('user')]); if (!db || !user) return;
  const id = await user.id(); if (!id) return;
  col = db.collection('data/users/' + id);
  col.onSnapshot(s => {
    const cache = s.metadata?.fromCache; let ch = false; const remote = {};
    for (const d of s.docs) { const v = d.data()?.c || {}; remote[d.id] = v; for (const i in v) if (CARD[i] && (v[i].t || 0) > (g(i).t || 0)) { P[i] = {...v[i]}; ch = true } }
    if (!cache) for (const h of CH) { seen.add(h.k); if (h.c.some(x => P[x.id] && P[x.id].t > (remote[h.k]?.[x.id]?.t || 0))) dirty.add(h.k) }
    if (ch) { keep(); if (V.p !== 'ses') draw() }
    if (!cache) flush();
  }, () => net('Progression gardée sur cet appareil seulement'));
}

/* Calculs */
const pc = L => L.length ? L.reduce((a, c) => a + (g(c.id).f === 2) + (g(c.id).w === 2), 0) / L.length / 2 : 0;
const cnt = (L, k, v) => L.filter(c => (g(c.id)[k] || 0) === v).length;
const s = (n, a, b = a + 's') => n + ' ' + (n > 1 ? b : a);
const days = m => { const n = new Date(), e = M[m].ex; return Math.round((new Date(e.getFullYear(), e.getMonth(), e.getDate()) - new Date(n.getFullYear(), n.getMonth(), n.getDate())) / 864e5) };
const today = m => { const d = new Date(); d.setHours(0, 0, 0, 0); return cards(m).filter(c => (g(c.id).wt || 0) >= d).length };
function plan(m) {
  const d = days(m), r = cards(m).length - cnt(cards(m), 'w', 2);
  if (d < 0) return 'Examen passé'; if (d === 0) return 'C’est aujourd’hui. Tu as fait le travail, respire.';
  if (!r) return `Examen dans ${s(d, 'jour')}. Tout est juste à l’écrit.`;
  return `Examen dans ${s(d, 'jour')}. ${s(Math.ceil(r / d), 'carte')} par jour à l’écrit et tout est prêt.`;
}
function finger(m) { // une ligne de l'empreinte = un chapitre
  const H = chaps(m), n = H.length, a = m === 'typo' ? ['#cdb9ef', '#7450b5'] : ['#f0b4cd', '#b8336f'], R = 122; let o = '';
  H.forEach((h, i) => {
    const r = 9 + i * (108 / (n - 1)), y = 138, b = y + Math.sqrt(1 - (r / R) ** 2) * 128, p = pc(h.c) * 100;
    const d = `M${130 - r * .9} ${b.toFixed(1)}Q${130 - r * 1.04} ${(y + (b - y) * .3).toFixed(1)} ${130 - r} ${y}A${r} ${r * 1.1} 0 0 1 ${130 + r} ${y}Q${130 + r * 1.04} ${(y + (b - y) * .3).toFixed(1)} ${130 + r * .9} ${b.toFixed(1)}`;
    o += `<path d="${d}" stroke="${a[0]}"/>` + (p ? `<path d="${d}" stroke="${a[1]}" pathLength="100" stroke-dasharray="${p} 200"/>` : '');
  });
  return `<svg class="fp" viewBox="0 0 260 280" aria-hidden="true">${o}</svg>`;
}

/* Vues */
let V = {p: 'home'}, F = {f: 'all', mix: false, st: 'x', ch: ''};
const seg = (L, v, a) => `<div class="seg" role="group">${L.map(([k, t]) => `<button data-${a}="${k}" aria-pressed="${k === v}">${t}</button>`).join('')}</div>`;
const vis = (c, back) => c.sch != null ? SV[c.sch][back ? 1 : 0] : c.img ? `<img src="${c.img}" alt="Schéma numéroté">` : '';
const legend = c => `<ol class="leg">${c.f.map(f => `<li>${f.l ? esc(f.l) + ' ' : ''}<b>${esc(f.a)}</b></li>`).join('')}</ol>`;
const answer = c => c.a ? `<div class="ans">${c.a}</div>` : legend(c);

function home() {
  app.innerHTML = `<div class="head"><h1>Mot pour mot</h1><p>Chaque ligne d’empreinte est un chapitre. Elle se remplit quand tu sais la carte et que tu l’écris juste.</p></div>
  <div class="home">${['typo', 'methodo'].map(m => { const L = cards(m); return `<button class="${m}" data-go="${m}">${finger(m)}<h2>${M[m].n}</h2><span>${s(cnt(L, 'w', 2), 'carte juste', 'cartes justes')} à l’écrit sur ${L.length}</span><span class="small">${plan(m)}</span><span class="go">${pc(L) ? 'Continuer' : 'Commencer'}</span></button>` }).join('')}</div>
  <div class="wrap how"><h3>Comment réviser un chapitre</h3><dl><div><dt>Flashcards</dt><dd>Réponds dans ta tête, retourne la carte, dis si tu la savais.</dd></div><div><dt>Écrire</dt><dd>Note la réponse exacte. L’app compare chaque mot avec celle du cours.</dd></div><div><dt>Suivi</dt><dd>Retrouve tes erreurs, ce que tu as fait et ce qu’il te reste.</dd></div></dl></div>`;
}
const FL = {flash: [['all', 'Toutes les cartes'], ['new', 'Pas encore vues'], ['bad', 'À revoir'], ['ex', 'Tombées à l’examen'], ['s', 'Prioritaires ★']], write: [['all', 'Toutes les cartes'], ['new', 'Pas encore faites'], ['bad', 'Fausses'], ['ex', 'Tombées à l’examen'], ['s', 'Prioritaires ★']]};
const pick = (L, tab) => { const k = tab === 'flash' ? 'f' : 'w'; return L.filter(c => F.f === 'all' || (F.f === 'new' && !g(c.id)[k]) || (F.f === 'bad' && g(c.id)[k] === 1) || (F.f === 'ex' && c.ex) || (F.f === 's' && c.s)) };
function matter() {
  const {m, tab} = V, L = cards(m); let b = '';
  if (tab === 'suivi') b = suivi(m);
  else {
    const k = tab === 'flash' ? 'f' : 'w', all = pick(L, tab), td = today(m);
    if (m === 'methodo' && F.f === 'ex') { F.f = 'all'; return matter() }
    b = `<p style="margin:0 0 14px">${tab === 'flash' ? `${s(cnt(L, 'f', 2), 'carte sue', 'cartes sues')} sur ${L.length}.` : `${s(cnt(L, 'w', 2), 'carte juste', 'cartes justes')} sur ${L.length}.${td ? ` ${s(td, 'écrite')} aujourd’hui.` : ''}`}</p>
    <div class="row"><select id="flt" aria-label="Quelles cartes">${FL[tab].filter(x => m === 'typo' || x[0] !== 'ex').map(([v, t]) => `<option value="${v}"${F.f === v ? ' selected' : ''}>${t}</option>`).join('')}</select><label class="opt"><input type="checkbox" id="mix"${F.mix ? ' checked' : ''}>Mélanger</label><button class="btn" style="background:var(--c)" data-play="*"${all.length ? '' : ' disabled hidden'}>${all.length === L.length ? 'Tout réviser' : 'Réviser ces ' + s(all.length, 'carte')}</button></div>
    ${all.length ? '' : `<div class="empty"><h3>Rien ici</h3>Aucune carte ne correspond à ce choix pour l’instant.</div>`}
    <div class="chs">${chaps(m).map((h, i) => { const n = pick(h.c, tab).length, ok = cnt(h.c, k, 2), ko = cnt(h.c, k, 1); return `<button data-play="${h.k}"${n ? '' : ' disabled'}><span class="small">Chapitre ${i + 1}</span><h3>${esc(h.t)}</h3><span class="bar"><i style="width:${ok / h.c.length * 100}%"></i></span><span class="small">${s(ok, tab === 'flash' ? 'sue' : 'juste')} sur ${h.c.length}${ko ? ', ' + ko + (tab === 'flash' ? ' à revoir' : ko > 1 ? ' fausses' : ' fausse') : ''}${F.f !== 'all' ? `. ${n} à réviser ici` : ''}</span></button>` }).join('')}</div>`;
  }
  app.innerHTML = `<div class="${m}"><div class="top"><div><button class="back" data-go="home">← Accueil</button><h1>${M[m].n}</h1>${seg([['flash', 'Flashcards'], ['write', 'Écrire'], ['suivi', 'Suivi']], tab, 'tab')}</div></div><div class="wrap">${b}</div></div>`;
}
const isBad = c => g(c.id).w === 1 || g(c.id).f === 1, isDone = c => g(c.id).w === 2 || g(c.id).f === 2, isTodo = c => !g(c.id).w || !g(c.id).f;
function suivi(m) {
  const L = cards(m), S = {x: ['Fait faux', isBad], ok: ['Réussi', isDone], todo: ['Reste à faire', isTodo]}, fn = S[F.st][1], H = chaps(m).filter(h => !F.ch || F.ch === h.k), T = H.flatMap(h => h.c).filter(fn);
  const chip = c => { const p = g(c.id), o = [];
    if (F.st !== 'todo') { if (p.f === 1) o.push('<span class="chip r">Flashcard à revoir</span>'); if (p.f === 2) o.push('<span class="chip">Flashcard sue</span>'); if (p.w === 1) o.push('<span class="chip r">Écrit faux</span>'); if (p.w === 2) o.push('<span class="chip">Écrit juste</span>'); if (p.n > 1) o.push(`<span class="chip n">Ratée ${p.n} fois</span>`) }
    else { if (!p.f) o.push('<span class="chip n">Flashcard à faire</span>'); if (!p.w) o.push('<span class="chip n">Écrit à faire</span>') } return o.join(' ') };
  const act = F.st === 'x' ? 'Refaire' : F.st === 'todo' ? 'Faire' : 'Revoir', empt = {x: ['Aucune erreur', 'Les cartes que tu rates arrivent ici, avec ta réponse et la bonne.'], ok: ['Ça commence ici', 'Ta première carte réussie s’affichera dans cette liste.'], todo: ['Tout est fait', 'Tu as vu et écrit toutes les cartes. Il ne reste que les erreurs à reprendre.']}[F.st];
  return `<div class="tiles">${Object.entries(S).map(([k, [t, f]]) => `<button data-st="${k}" aria-pressed="${k === F.st}"><b>${L.filter(f).length}</b><span>${t}</span></button>`).join('')}</div>
  <p class="small">Une carte se fait deux fois, en flashcard puis à l’écrit. Elle peut donc être dans deux listes à la fois.</p>
  <div class="row"><select id="chf" aria-label="Chapitre"><option value="">Tous les chapitres</option>${chaps(m).map((h, i) => `<option value="${h.k}"${F.ch === h.k ? ' selected' : ''}>${i + 1}. ${esc(h.t)}</option>`).join('')}</select>${T.length ? `<button class="btn" style="background:var(--c)" data-again="write">${act} à l’écrit</button><button class="btn g" data-again="flash">${act} en flashcards</button>` : ''}</div>
  ${T.length ? H.map(h => { const l = h.c.filter(fn); return l.length ? `<section class="grp"><h3>${esc(h.t)}</h3><p class="small" style="margin:0 0 8px">${s(l.length, 'carte')} sur ${h.c.length}</p>${l.map(c => `<div class="it"><div><p class="q1">${c.q.replace('\n', ' ')}</p><p>${chip(c)}</p></div><button class="lnk" data-one="${c.id}">${act}</button>${F.st === 'todo' ? '' : `<details data-d="${c.id}"><summary>${g(c.id).w === 1 ? 'Ma réponse et la bonne' : 'Voir la réponse'}</summary></details>`}</div>`).join('')}</section>` : '' }).join('') : `<div class="empty"><h3>${empt[0]}</h3>${empt[1]}</div>`}
  <p style="margin-top:40px"><button class="lnk" id="rst">Recommencer ${M[m].n} à zéro</button></p>`;
}

/* Séance */
const shuf = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]] } return a };
function play(m, mode, L) { if (!L.length) return; V = {p: 'ses', m, mode, q: (F.mix ? shuf(L) : L).map(c => c.id), i: 0, back: V.p === 'ses' ? V.back : V.tab || mode, ko: [], ok: 0, show: 0, L: []}; draw(); scrollTo(0, 0) }
const size = t => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 3 + 'px' };
function ses(anim) {
  const {m, mode, q, i} = V, N = q.length;
  if (i >= N) {
    const k = V.ko.length, all = !k;
    app.innerHTML = `<div class="${m} ses"><div class="card" style="text-align:center;background:var(--c2);box-shadow:none"><div class="mid"><h1 style="font-size:48px">${all ? 'Sans faute' : 'Séance terminée'}</h1><p>${s(V.ok, mode === 'flash' ? 'sue' : 'juste')} sur ${N}. ${all ? 'Tu avances vraiment bien.' : k > 1 ? `Reprends les ${k} autres maintenant, tant que c’est frais.` : 'Reprends la dernière maintenant, tant que c’est frais.'}</p></div></div><div class="acts">${k ? `<button class="btn one" style="background:var(--c)" data-a="ko">Refaire ${k > 1 ? 'mes erreurs' : 'mon erreur'}</button>` : mode === 'flash' ? '<button class="btn one" style="background:var(--c)" data-a="towrite">Les écrire maintenant</button>' : ''}<button class="btn g one" data-a="quit">Retour aux chapitres</button></div></div>`; return;
  }
  const c = CARD[q[i]], h = CHAP[c.k], tags = `<div class="row" style="gap:6px"><span class="chip n">${esc(h.t)}</span>${c.s ? '<span class="chip">★ Prioritaire</span>' : ''}${c.ex ? `<span class="chip r">Examen ${esc(c.ex)}</span>` : ''}</div>`;
  let b = '', a = '';
  if (mode === 'flash') {
    b = V.show ? `${tags}<div style="font-weight:600">${c.q}</div><div class="mid">${vis(c, 1)}${c.sch != null ? (c.n ? `<p class="small">${esc(c.n)}</p>` : '') : answer(c)}</div>` : `${tags}<div class="mid"><div class="q">${c.q}</div>${vis(c, 0)}</div>`;
    a = V.show ? '<button class="btn p" data-a="no">À revoir</button><button class="btn" data-a="yes">Je savais</button>' : '<button class="btn one" style="background:var(--c)" data-a="show">Voir la réponse</button>';
  } else if (!V.show) {
    b = `${tags}<div class="q">${c.q}</div>${vis(c, 0)}${c.o && !c.img && c.sch == null ? '<div class="small">L’ordre compte.</div>' : ''}${c.f.map((f, j) => `<div class="fld"><label for="w${j}">${f.l ? esc(f.l) : c.f.length > 1 ? (c.sch != null || c.img ? 'Numéro ' : 'Ligne ') + (j + 1) : 'Ta réponse'}</label><textarea id="w${j}" rows="1" spellcheck="false" autocapitalize="off" autocomplete="off">${esc(V.L[j])}</textarea></div>`).join('')}<div class="small">Accents, majuscules et ponctuation ne comptent pas. Les parenthèses sont facultatives.</div>`;
    a = '<button class="btn one" style="background:var(--c)" data-a="check">Vérifier</button><button class="btn g one" data-a="idk">Je ne sais pas</button>';
  } else {
    const r = V.r, W = o => o.map(([k, e, u]) => k === 'ok' ? esc(e) : k === 'miss' ? `<span class="miss">${esc(e)}</span>` : k === 'typo' ? `<span class="typoo">${esc(e)}</span>` : k === 'opt' ? `<span class="optt">${esc(e)}</span>` : '').filter(Boolean).reduce((s, x) => s + (/['’\/-](<\/span>)?$/.test(s) && !/<\/?$/.test(s) ? '' : ' ') + x, '').trim().replace(/<\/span>( ?)<span class="miss">/g, (m, a, i, t) => t.lastIndexOf('<span class="miss">', i) > t.lastIndexOf('</span>', i - 1) ? a : m);
    const n = r.lines.filter(l => l.ok).length;
    b = `${tags}<p class="ver">${r.ok ? 'Juste, mot pour mot' : V.show === 3 ? 'Voici la réponse' : r.typo ? 'Presque, une faute de frappe' : c.f.length > 1 ? `${n} sur ${c.f.length}, encore un effort` : 'Pas encore exact'}</p><div style="font-weight:600">${c.q}</div>${c.sch != null || c.img ? vis(c, 1) : ''}
    ${r.lines.map((l, j) => { const x = l.ops.filter(o => o[0] === 'extra').map(o => o[2]), t = l.ops.filter(o => o[0] === 'typo').map(o => o[2]); return `<div class="res${l.ok || V.show === 3 ? '' : ' x'}"><p>${c.sch != null || c.img ? j + 1 + '. ' : ''}${c.f[j].l ? `<b>${esc(c.f[j].l)}</b> ` : ''}${c.f[j].m ? (l.ok || V.show === 3 ? esc(c.f[j].a) : `<span class="miss">${esc(c.f[j].a)}</span>`) : V.show === 3 ? esc(c.f[j].a) : W(l.ops)}</p>${x.length ? `<small>En trop : <span class="extra">${esc(x.join(' '))}</span></small>` : ''}${t.length ? `<small>Tu as écrit : ${esc(t.join(', '))}</small>` : ''}</div>` }).join('')}
    ${r.ok && V.n > 1 ? '<div class="small">Bien repris. La carte reste dans tes erreurs jusqu’à ce que tu la réussisses du premier coup.</div>' : ''}${r.ok || V.show === 3 ? '' : '<div class="small">En rose foncé, les mots qui manquent. En gris, les détails facultatifs.</div>'}`;
    a = r.ok ? '<button class="btn one" data-a="next">Suivante</button>' : `<button class="btn" style="background:var(--c)" data-a="retry">Réécrire</button><button class="btn g" data-a="next">Suivante</button>${r.typo && V.n === 1 ? '<button class="btn g one" data-a="force">C’était juste une faute de frappe, compter juste</button>' : ''}`;
  }
  app.innerHTML = `<div class="${m} ses"><div class="row" style="flex-wrap:nowrap"><button class="back" data-a="quit">← Quitter</button><div class="bar"><i style="width:${i / N * 100}%"></i></div><span class="small" style="white-space:nowrap">${i + 1} / ${N}</span></div><div class="card ${anim || ''}">${b}</div><div class="acts">${a}</div></div>`;
  if (mode === 'write' && !V.show) { document.querySelectorAll('textarea').forEach(size); if (matchMedia('(pointer:fine)').matches) $('#w0')?.focus({preventScroll: true}) }
}
function act(a) {
  const c = CARD[V.q[V.i]], next = () => { V.i++; V.show = 0; V.L = []; V.r = null; V.first = 0; V.n = 0; ses('in'); scrollTo(0, 0) };
  const miss = () => { if (!V.ko.includes(c.id)) V.ko.push(c.id) };
  if (a === 'show') { V.show = 1; ses('flip'); scrollTo(0, 0) }
  if (a === 'yes') { put(c.id, {f: 2, ft: Date.now()}); V.ok++; next() }
  if (a === 'no') { put(c.id, {f: 1, ft: Date.now(), n: (g(c.id).n || 0) + 1}); miss(); next() }
  if (a === 'check' || a === 'idk') {
    if (a === 'check' && !V.L.some(x => x?.trim())) { $('#w0').focus(); return }
    V.r = grade(c, a === 'idk' ? [] : V.L); V.show = a === 'idk' ? 3 : 2; V.n = (V.n || 0) + 1;
    if (V.first) { if (V.r.ok) put(c.id, {w: 1, wt: Date.now()}) } // réécriture juste après avoir vu la réponse : entraînement, la carte reste à refaire
    else if (V.r.ok) { put(c.id, {w: 2, wt: Date.now(), l: []}); V.ok++ }
    else { put(c.id, {w: 1, wt: Date.now(), n: (g(c.id).n || 0) + 1, l: a === 'idk' ? [] : c.f.map((_, j) => V.L[j] || '')}); miss() }
    if (!V.r.ok) V.first = 1; ses(V.r.ok ? 'flip' : ''); scrollTo(0, 0);
  }
  if (a === 'force') { put(c.id, {w: 2, wt: Date.now(), l: [], n: Math.max(0, (g(c.id).n || 1) - 1)}); V.ko = V.ko.filter(x => x !== c.id); V.ok++; next() }
  if (a === 'retry') { V.show = 0; V.L = []; ses(); scrollTo(0, 0) }
  if (a === 'next') next();
  if (a === 'ko') play(V.m, V.mode, V.ko.map(i => CARD[i]));
  if (a === 'towrite') { V.back = 'write'; play(V.m, 'write', V.q.map(i => CARD[i])) }
  if (a === 'quit') { V = {p: 'mat', m: V.m, tab: V.back}; nav(); draw(); scrollTo(0, 0) }
}

/* Navigation */
const nav = () => { const h = V.p === 'mat' ? '#' + V.m + '-' + V.tab : '#accueil'; if (location.hash !== h) location.hash = h };
const draw = () => V.p === 'ses' ? ses() : V.p === 'mat' ? matter() : home();
function route() { const x = location.hash.slice(1).split('-'); if (M[x[0]]) { if (V.p !== 'ses' || V.m !== x[0]) V = {p: 'mat', m: x[0], tab: ['flash', 'write', 'suivi'].includes(x[1]) ? x[1] : 'flash'} } else V = {p: 'home'}; draw() }
addEventListener('hashchange', () => { const h = V.p === 'mat' ? '#' + V.m + '-' + V.tab : V.p === 'home' ? '#accueil' : null; if (location.hash !== h) route() });
app.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset;
  if (d.a) return act(d.a);
  if (d.go) { V = d.go === 'home' ? {p: 'home'} : {p: 'mat', m: d.go, tab: 'flash'}; F.f = 'all'; F.ch = ''; nav(); draw(); return scrollTo(0, 0) }
  if (d.tab) { V.tab = d.tab; F.f = 'all'; nav(); return draw() }
  if (d.play) return play(V.m, V.tab, pick(d.play === '*' ? cards(V.m) : CHAP[d.play].c, V.tab));
  if (d.st) { F.st = d.st; return draw() }
  if (d.one) { const c = CARD[d.one]; return play(V.m, F.st === 'x' ? (g(c.id).w === 1 ? 'write' : 'flash') : !g(c.id).f ? 'flash' : 'write', [c]) }
  if (d.again) { const fn = {x: isBad, ok: isDone, todo: d.again === 'write' ? c => !g(c.id).w : c => !g(c.id).f}[F.st], L = cards(V.m).filter(c => (!F.ch || c.k === F.ch) && fn(c)); return L.length ? play(V.m, d.again, L) : (b.textContent = 'Déjà fait') }
  if (b.id === 'rst') { if (b.dataset.y) { for (const c of cards(V.m)) if (P[c.id]) { P[c.id] = {t: Date.now()}; dirty.add(c.k) } keep(); flush(); draw(); scrollTo(0, 0) } else { b.dataset.y = 1; b.textContent = 'Tout effacer pour cette matière ? Appuie encore pour confirmer' } }
});
app.addEventListener('toggle', e => { const d = e.target; if (!d.open || !d.dataset.d || d.dataset.ok) return; d.dataset.ok = 1; const c = CARD[d.dataset.d], p = g(c.id);
  d.insertAdjacentHTML('beforeend', (p.w === 1 ? `<p class="small" style="margin:6px 0 2px">Ma réponse</p>${p.l?.some(x => x) ? `<div class="ans">${esc(p.l.map((x, i) => (c.f[i]?.l ? c.f[i].l + ' ' : '') + (x || '(vide)')).join('\n'))}</div>` : '<div>Je ne savais pas.</div>'}<p class="small" style="margin:10px 0 2px">La réponse du cours</p>` : '') + vis(c, 1) + (c.sch != null ? '' : answer(c))) }, true);
app.addEventListener('change', e => { if (e.target.id === 'flt') { F.f = e.target.value; draw() } if (e.target.id === 'mix') F.mix = e.target.checked; if (e.target.id === 'chf') { F.ch = e.target.value; draw() } });
app.addEventListener('input', e => { if (e.target.tagName === 'TEXTAREA') { V.L[+e.target.id.slice(1)] = e.target.value; size(e.target) } });
addEventListener('keydown', e => {
  if (V.p !== 'ses' || V.i >= V.q.length || e.isComposing) return;
  if (e.target.tagName === 'TEXTAREA') { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); const n = $('#w' + (+e.target.id.slice(1) + 1)); n ? n.focus() : act('check') } return }
  if (e.target.tagName === 'BUTTON' && (e.key === ' ' || e.key === 'Enter')) return;
  if (V.mode === 'flash') { if (!V.show && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); act('show') } else if (V.show && e.key === 'ArrowRight') act('yes'); else if (V.show && e.key === 'ArrowLeft') act('no') }
  else if (V.show && e.key === 'Enter') { e.preventDefault(); act('next') }
});
const start = d => { if (d?.V?.p === 'ses' && d.V.q?.every(i => CARD[i])) { V = d.V; F = {...F, ...d.F}; draw() } else route(); connect().catch(() => {}) };
const hot = window.claude?.hot; hot?.snapshot?.(() => ({V, F}));
hot?.ready ? hot.ready(start) : start(hot?.data);
}
