// Correction mot pour mot. Accents, majuscules, ponctuation et symboles sont ignorés.
// Ce qui est entre parenthèses est un détail : accepté, mais pas obligatoire.
const norm = s => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/œ/g, 'oe').replace(/æ/g, 'ae').replace(/α/g, 'alpha').replace(/[μµ]/g, 'u')
  .replace(/(\d)[\s'’](?=\d{3}(?!\d))/g, '$1').replace(/(\d)[.,](?=\d)/g, '$1v')
  .replace(/(\d)(g|mg|cm|um|nm|pb|h|c|ans|jours|mois)\b/g, '$1 $2').replace(/[^a-z0-9]+/g, ' ').trim()
  .replace(/\b(premiere|1ere)\b/g, '1re').replace(/\bpremier\b/g, '1er').replace(/\b(deuxieme|2eme)\b/g, '2e')
  .replace(/\b([xvi]+)i?eme\b/g, '$1e').replace(/\bpour ?cent\b/g, '').trim();
const words = s => { // [{t: mot affiché, n: normalisé, o: facultatif}]
  const out = []; let d = 0;
  s = s.replace(/(\d)[\s\u00a0\u202f'’](?=\d{3}(?!\d))/g, '$1');
  for (const p of s.split(/([()])/)) {
    if (p === '(') { d++; continue } if (p === ')') { d = Math.max(0, d - 1); continue }
    for (const w of p.split(/\s+/).flatMap(w => w.match(/[^'’\-–—\/→]+['’\-–—\/→]*/g) || [])) for (const n of norm(w).split(' ')) if (n) out.push({t: w, n, o: d > 0});
  }
  return out;
};
const lev = (a, b) => { let p = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = c }
  return p[b.length] };
const near = (a, b) => b.length > 3 && !/\d/.test(a + b) && lev(a, b) <= (b.length > 7 ? 2 : 1);
// Alignement : ops = ok, typo, miss (mot oublié), opt (détail oublié), extra (mot en trop)
function align(exp, usr) {
  const n = exp.length, m = usr.length, D = Array.from({length: n + 1}, () => Array(m + 1).fill(0));
  const del = i => exp[i].o ? .01 : 1, sub = (i, j) => exp[i].n === usr[j].n ? 0 : near(usr[j].n, exp[i].n) ? .5 : 3;
  for (let i = n; i >= 0; i--) for (let j = m; j >= 0; j--) {
    if (i === n && j === m) continue;
    D[i][j] = Math.min(i < n ? D[i + 1][j] + del(i) : 1e9, j < m ? D[i][j + 1] + 1 : 1e9, i < n && j < m ? D[i + 1][j + 1] + sub(i, j) : 1e9);
  }
  const ops = []; let i = 0, j = 0; const eq = (a, b) => Math.abs(a - b) < 1e-6;
  while (i < n || j < m) {
    if (i < n && j < m && sub(i, j) < 3 && eq(D[i][j], D[i + 1][j + 1] + sub(i, j))) { ops.push([sub(i, j) ? 'typo' : 'ok', exp[i].t, usr[j].t]); i++; j++ }
    else if (i < n && eq(D[i][j], D[i + 1][j] + del(i))) { ops.push([exp[i].o ? 'opt' : 'miss', exp[i].t]); i++ }
    else { ops.push(['extra', '', usr[j].t]); j++ }
  }
  return ops;
}
const math = s => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[−–—]/g, '-').replace(/ecart-type/g, 'ecart type')
  .replace(/\sx\s(?=[\w(\[])/g, ' ').replace(/(\d)x(?=\d)/g, '$1').replace(/[×*·]/g, '').replace(/÷/g, '/').replace(/[\[{]/g, '(').replace(/[\]}]/g, ')')
  .replace(/(\d)[.,](?=\d)/g, '$1v').replace(/[\s'’%]+/g, '');
const parts = s => { s = s.replace(/ (et|ou) /g, ' , '); const o = []; let d = 0, c = ''; for (const ch of s) { if (ch === '(') d++; if (ch === ')') d--; if (!d && /[,;/]/.test(ch) ) { o.push(c); c = '' } else c += ch } o.push(c); return o.filter(x => norm(x)) };
const bad = ops => ops.filter(o => o[0] === 'miss' || o[0] === 'extra').length, typ = ops => ops.filter(o => o[0] === 'typo').length;
// Une ligne : {ok, typo, ops, miss}
function line(f, u) {
  const strip = f.l ? norm(f.l) : '';
  if (f.m) { const v = u.replace(/^\s*(pd|lr|rsd|biais)\s*=\s*/i, ''), k = math(v), ok = [f.a, ...(f.alt || [])].some(a => math(a) === k || (a === f.a && math(a.replace(/^.*=\s*/, '')) === k && !/=/.test(f.a)));
    return {ok, typo: false, cost: ok ? 0 : 9, ops: ok ? [['ok', f.a, u]] : [['miss', f.a], ...(u.trim() ? [['extra', '', u]] : [])]} }
  const uw = words(u.replace(/^\s*(\d+|[a-d])[.)]\s+/, ''));
  const run = e => align(e, uw);
  let ops = run(words(f.a));
  if (strip && bad(ops)) { const o2 = align([...words(f.l).map(w => ({...w, o: true})), ...words(f.a)], uw); if (bad(o2) < bad(ops)) ops = o2.filter((o, i) => !(i < words(f.l).length && o[0] === 'opt')) }
  if (bad(ops)) { // même énumération dans un autre ordre
    const ep = parts(f.a), up = parts(u);
    if (ep.length > 1 && ep.length === up.length) {
      const left = [...up], all = [];
      for (const e of ep) { let b = -1, bo = null; left.forEach((x, i) => { const o = align(words(e), words(x)); if (!bo || bad(o) + typ(o) / 2 < bad(bo) + typ(bo) / 2) { bo = o; b = i } }); left.splice(b, 1); all.push(...bo) }
      if (bad(all) < bad(ops)) ops = all;
    }
  }
  return {ok: !bad(ops) && !typ(ops), typo: !bad(ops) && typ(ops) > 0, cost: bad(ops) + typ(ops) / 2, ops};
}
// Une carte : associe les lignes, dans n'importe quel ordre sauf si l'ordre compte (c.o) ou si le début est donné
function grade(c, L) {
  const n = c.f.length, res = Array(n), used = new Set();
  const fixed = i => c.o || c.f[i].l;
  for (let i = 0; i < n; i++) if (fixed(i)) { res[i] = line(c.f[i], L[i] || ''); used.add(i) }
  const free = [...Array(n).keys()].filter(i => !fixed(i)), pairs = [];
  for (const i of free) for (const j of free) { const r = line(c.f[i], L[j] || ''); pairs.push([r.cost + ((L[j] || '').trim() ? 0 : 50) + (i === j ? 0 : .01), i, j, r]) }
  pairs.sort((a, b) => a[0] - b[0]);
  for (const [, i, j, r] of pairs) if (!res[i] && !used.has('u' + j)) { res[i] = r; used.add('u' + j) }
  return {lines: res, ok: res.every(r => r.ok), typo: !res.every(r => r.ok) && res.every(r => r.ok || r.typo)};
}
if (typeof module !== 'undefined') module.exports = {grade, line, norm, math};
