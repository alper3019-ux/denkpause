// Selbsttest für Denkpause. Aufruf im Repo: node _werkzeug/selftest.js
// Lädt das Skript aus index.html mit einer kleinen DOM-Attrappe in eine eigene
// Umgebung und prüft Generatoren, IDs, Kartei-Planung, Migration und Rätsel.
// Ändert keine Datei. Ausgabe: Fehlerliste, Exit-Code 1 bei Fehlern.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const code = html.match(/<script>([\s\S]*?)<\/script>/)[1];

// ---------- DOM-Attrappe ----------
function el() {
  return {
    innerHTML: '', textContent: '', value: '', disabled: false, readOnly: false, dataset: {}, style: { setProperty() {} },
    classList: { add() {}, remove() {}, toggle() {}, contains() { return false } },
    focus() {}, select() {}, remove() {}, appendChild() {}, setAttribute() {}, insertAdjacentHTML() {}, scrollIntoView() {},
    getBoundingClientRect() { return { top: 100 } }, querySelector() { return el() }, querySelectorAll() { return [] },
  };
}
const store = new Map();
const app = el();
const ctx = {
  console, setTimeout: () => 0, clearTimeout() {}, requestAnimationFrame: () => 0, performance: { now: () => Date.now() },
  innerHeight: 800, scrollTo() {}, addEventListener() {}, confirm: () => true, matchMedia: () => ({ matches: false }),
  location: { protocol: 'file:' }, navigator: { userAgent: 'node', platform: 'node', maxTouchPoints: 0 },
  localStorage: { getItem: k => store.has(k) ? store.get(k) : null, setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) },
  document: { hidden: false, getElementById: id => id === 'app' ? app : el(), createElement: el, body: el(), addEventListener() {} },
};
ctx.window = ctx;
vm.createContext(ctx);
vm.runInContext(code, ctx, { filename: 'index.html' });

// ---------- Tests (laufen im selben Kontext, sehen alle const der App) ----------
const tests = String.raw`
(() => {
const E = [], note = (m) => { if (E.length < 400) E.push(m) };
const BAD = /undefined|NaN|\[object/;
const GLYPH = /[≈→⇒⌫●○✕⚠≥≤–—!]/;
const txt = (q) => { if (!q) return ''; const w = typeof q.why === 'function' ? q.opts.map((_, k) => q.why(k)).join(' ') : (q.why || ''); return [q.q, (q.opts || []).join(' '), w, q.st || '', q.ans || ''].join(' ') };
const chkMC = (q, src) => {
  if (!q) return note(src + ': kein Ergebnis');
  const t = txt(q); if (BAD.test(t)) note(src + ': kaputter Text ' + t.slice(0, 140));
  if (GLYPH.test(t.replace(/<[^>]*>/g, ''))) note(src + ': verbotenes Zeichen ' + t.replace(/<[^>]*>/g, '').match(GLYPH)[0] + ' in ' + t.slice(0, 100));
  if (!q.opts) return;
  if (!(q.ok >= 0 && q.ok < q.opts.length)) note(src + ': ok-Index ' + q.ok);
  if (new Set(q.opts).size !== q.opts.length) note(src + ': doppelte Optionen ' + JSON.stringify(q.opts));
};
const fresh0 = JSON.stringify(fresh());
const reset = () => { S = migrate(JSON.parse(fresh0)); run = null };
canSave = false;
const T0 = Date.now(); let n = 0;

// 1. IDs eindeutig, Bezüge gültig
for (const [name, list] of [['Wörter', WORDS], ['Feinheiten', FEIN], ['faul', FAUL], ['Mengen', UEBER], ['Fakten', FACTS]]) {
  const ids = list.map(x => x.id), d = ids.filter((x, i) => ids.indexOf(x) !== i);
  if (d.length) note(name + ': doppelte IDs ' + d.slice(0, 5).join(', '));
}
for (const x of FEIN) for (const r of x.req) if (!CARD[r]) note('Feinheit ' + x.id + ': req ' + r + ' fehlt');
for (const f of FEHLER) if (!MERK[f]) note('Merkkarte fehlt: ' + f);
const t2m = new Set(Object.values(T2M)); for (const k of Object.keys(MODS)) if (!t2m.has(k)) note('MODS ' + k + ' ohne Aufgabentyp');
for (const m of t2m) if (!MODS[m]) note('T2M zeigt auf ' + m);
for (const t of Object.keys(T2M)) { if (!BUILD[t]) note('BUILD fehlt für ' + t); if (!(TK[t] in DEF)) note('Zeit-Standard fehlt für ' + t) }
for (const [o, nw] of Object.entries(DATA.migrate.rename)) if (!CARD[nw]) note('Umbenennung zeigt ins Leere: ' + o + ' > ' + nw);

// 2. Wörter: jede Form, Lücke muss greifen
reset();
for (const x of WORDS) {
  if (!stemRe(x.w).test(x.e)) note('Wort ' + x.w + ': Stamm nicht im Beispielsatz');
  if (wordOpts(x).length < 3) note('Wort ' + x.w + ': zu wenig Ablenker');
  for (const [b, r] of [[0, 0], [1, 0], [1, 2], [3, 0], [3, 2]]) {
    S.cards[x.id] = { b, due: day(), r };
    R = mulberry32(n++); const q = wordQ({ id: x.id }, false); R = Math.random;
    chkMC(q, 'Wort ' + x.w + ' b' + b + 'r' + r);
    if (q && q.opts) {
      const okTxt = q.opts[q.ok];
      if (q.opts.filter(o => o === okTxt).length !== 1) note('Wort ' + x.w + ': Lösung mehrfach');
    }
    if (q && /class="gap"/.test(q.q) === false && /Welches Wort fehlt|Welches Wort ist gemeint/.test(q.q)) note('Wort ' + x.w + ': Lücke fehlt');
  }
}
// 3. Feinheiten
reset();
for (const x of FEIN) {
  R = mulberry32(n++); const q = feinQ({ id: x.id }, false); R = Math.random;
  chkMC(q, 'Feinheit ' + x.id);
  if (!x.stil && !x.s.includes('___')) note('Feinheit ' + x.id + ': keine Lücke');
  if (x.f.includes(x.r)) note('Feinheit ' + x.id + ': Lösung auch unter falsch');
}
// 4. Was ist faul? mit verschiedenen Ständen
for (let k = 0; k <= FEHLER.length; k++) {
  reset(); FEHLER.slice(0, k).forEach(f => S.cards['d:' + f] = { b: 1, due: day() + 1, r: 1 });
  for (const c of FAUL) {
    R = mulberry32(n++); const q = faulQ({}, c, ''); R = Math.random;
    chkMC(q, 'faul ' + c.id);
    if (!q) continue;
    if (q.opts[q.opts.length - 1] !== 'Passt so') note('faul ' + c.id + ': Passt so nicht zuletzt');
    if (q.opts.length < 3) note('faul ' + c.id + ': nur ' + q.opts.length + ' Optionen');
    if (q.opts[q.ok] !== esc(c.l || 'Passt so')) note('faul ' + c.id + ': falsche Lösung markiert');
  }
}
for (const f of FEHLER) { reset(); R = mulberry32(n++); const q = merkQ({ id: f }); R = Math.random; chkMC(q, 'Merkkarte ' + f); if (q && MERK[f].o.filter(o => o === MERK[f].l).length !== 1) note('Merkkarte ' + f + ': Lösung nicht genau einmal') }

// 5. Generatoren über alle Stufen
for (let L = 1; L <= 5; L++) {
  reset(); S.lvl.logik = L; S.lvl.ent = L;
  const gens = [['logik', logikQ], ['ent', entQ], ['ev', () => evQ(L)], ['bayes', () => bayesQ(L)], ['falle', () => trapQ(L)], ['pp', ppQ], ['risk', riskQ], ['coin', coinQ]];
  for (let i = 0; i < 200; i++) for (const [nm, f] of gens) { R = mulberry32(n++); try { chkMC(f(), nm + L) } catch (e) { note(nm + L + ': ' + e.message) } R = Math.random }
}
reset();
for (let i = 0; i < 400; i++) { R = mulberry32(n++); const c = calQ(); R = Math.random; if (BAD.test(c.st + c.why) || typeof c.truth !== 'boolean') note('sicher: ' + c.st); if (GLYPH.test(c.st + c.why)) note('sicher Zeichen ' + (c.st + c.why).match(GLYPH)[0] + ': ' + c.st) }
if (calPts(50, true) !== 75 || calPts(50, false) !== 75 || calPts(99, true) !== 100) note('calPts');

// 6. Überschlagen
const chkUe = (q, src) => {
  if (!q) return note(src + ': kein Ergebnis');
  const lab = binLabels(q.b), t = [q.q, q.y, q.u, lab.join(' ')].join(' ');
  if (BAD.test(t)) note(src + ': kaputter Text ' + t.slice(0, 120));
  if (/\{\w+\}/.test(t)) note(src + ': Platzhalter übrig ' + t.slice(0, 120));
  if (binOf(q.v, q.b) !== q.t) note(src + ': Bereich falsch');
  for (let i = 0; i < 3; i++) { const r = q.b[i + 1] / q.b[i]; if (r < 1.8 || r > 3.4) { note(src + ': Bereichsverhältnis ' + r.toFixed(2) + ' bei ' + q.v); break } }
  const lo = q.t === 0 ? q.b[0] * q.b[0] / q.b[1] : q.b[q.t - 1], hi = q.t === 4 ? q.b[3] * q.b[3] / q.b[2] : q.b[q.t];
  const pos = (Math.log(q.v) - Math.log(lo)) / (Math.log(hi) - Math.log(lo));
  if (pos < .149 || pos > .851) note(src + ': Wert zu nah am Rand (' + pos.toFixed(2) + ')');
  if (new Set(lab).size !== 5) note(src + ': gleiche Beschriftungen ' + lab.join(' | '));
};
reset();
for (const u of UEBER) for (let i = 0; i < 40; i++) { R = mulberry32(n++); const q = ueQ({ id: u.id }); R = Math.random; chkUe(q, 'Menge ' + u.id) }
CALC.forEach((c, ci) => { for (let i = 0; i < 80; i++) { R = mulberry32(n++); const q = ueQ({ c: ci }); R = Math.random; chkUe(q, 'Vorlage ' + c.k) } });
if (uePts([2, 2, 2, 2, 2], 2) !== 60) note('uePts gleichverteilt ' + uePts([2, 2, 2, 2, 2], 2));
if (uePts([0, 0, 10, 0, 0], 2) !== 100) note('uePts alles richtig');
if (uePts([10, 0, 0, 0, 0], 2) !== 0) note('uePts alles falsch ' + uePts([10, 0, 0, 0, 0], 2));
if (!set80([0, 4, 4, 2, 0]).includes(1) || set80([0, 0, 10, 0, 0]).join() !== '2') note('set80');

// 7. Detektiv: Eindeutigkeit per Durchprobieren, Zeit
let tMax = 0, nDet = 0;
for (const [P, C] of [[3, 2], [3, 3], [4, 3]]) for (let L = 1; L <= 5; L++) for (let i = 0; i < 200; i++) {
  R = mulberry32(n++); const t0 = Date.now(); const pz = genDet(P, C, L); const dt = Date.now() - t0; R = Math.random;
  tMax = Math.max(tMax, dt); nDet++;
  const fit = cands(P, C).filter(a => pz.clues.every(cl => holds(cl, a)));
  if (fit.length !== 1) { note('Detektiv ' + P + 'x' + C + ' L' + L + ': ' + fit.length + ' Lösungen'); continue }
  if (JSON.stringify(fit[0]) !== JSON.stringify(pz.sol)) note('Detektiv: Lösung weicht ab');
  if (!ruleSolve(pz.clues, P, C).ok) note('Detektiv: nicht regelbasiert lösbar');
  for (const cl of pz.clues) { const s = clueText(cl, pz.cats, pz.names); if (BAD.test(s) || GLYPH.test(s)) note('Hinweis kaputt: ' + s) }
  if (i === 0 && L === 3 && P === 4) note.sample = pz.clues.map(cl => clueText(cl, pz.cats, pz.names));
}
if (tMax > 100) note('Detektiv zu langsam: ' + tMax + ' ms');

// 8. Planung für alle Längen, neu und mit Bestand; jede Aufgabe bauen und darstellen
const types = new Set();
const renderAll = (p, src) => {
  run = { daily: 1, d: day(), len: S.len, items: p.items.map(x => Object.assign({}, x)), i: 0, res: {}, ms: 0, neu: { w: [], f: '' } };
  const order = 'wdes'; let last = 0;
  for (const it of run.items) { const o = order.indexOf(it.b); if (o < last) note(src + ': Blockreihenfolge'); last = o; types.add(it.t) }
  for (let i = 0; i < run.items.length; i++) {
    run.i = i; const it = run.items[i];
    R = mulberry32(it.seed); let q; try { q = BUILD[it.t](it) } catch (e) { note(src + ' ' + it.t + ': ' + e.message) } R = Math.random;
    if (!q) { note(src + ': ' + it.t + ' ergibt nichts'); continue }
    try {
      if (q.render) q.render(); else if (q.type === 'cal') renderCal(q, it); else if (q.type === 'ue') renderUe(q, it); else if (q.rev) renderReveal(q, it); else renderMC(q, it);
    } catch (e) { note(src + ' ' + it.t + ' Darstellung: ' + e.message) }
    if (/undefined|NaN|\[object/.test(app.innerHTML)) note(src + ' ' + it.t + ': kaputtes HTML ' + app.innerHTML.match(/.{60}(undefined|NaN|\[object).{20}/s));
  }
  run = null;
};
for (const len of ['k', 'n', 'l']) {
  reset(); S.len = len; const p = plan(len);
  const L = LEN[len], c = { w: 0, d: 0, e: 0, s: 0 }; p.items.forEach(x => c[x.b]++);
  if (c.s !== 1) note(len + ': Spiel ' + c.s);
  if (c.e < 2) note(len + ': Einschätzen ' + c.e);
  if (p.items.filter(x => x.t === 'fm').length !== 1) note(len + ': neuer Denkfehler fehlt am ersten Tag');
  renderAll(p, 'neu-' + len);
  // Bestand: viele Karten in allen Fächern, Hälfte fällig, einige Denkfehler bekannt
  reset(); S.len = len;
  WORDS.forEach((x, i) => { if (i % 3) S.cards[x.id] = { b: i % 7, due: day() - (i % 2), r: i % 5 } });
  FEIN.forEach((x, i) => { if (i % 2) S.cards[x.id] = { b: i % 7, due: day() - (i % 2), r: 1 } });
  FEHLER.slice(0, 4).forEach((f, i) => S.cards['d:' + f] = { b: i, due: day() - 1 + 2 * (i % 2), r: 2 });
  S.days = [day() - 3, day() - 2, day() - 1];
  for (let rep = 0; rep < 6; rep++) { const q = plan(len); renderAll(q, 'bestand-' + len); S.days.push(day() - 10 - rep) }
  // Wiederholung: Aufgabe nach Fehler einreihen
  run = { daily: 1, d: day(), len, items: plan(len).items, i: 0, res: {}, ms: 0, neu: { w: [], f: '' } };
  const before = run.items.length, it0 = run.items[0]; again(it0);
  if (run.items.length !== before + 1 || !run.items.slice(1, 6).some(x => x.re)) note(len + ': again');
  run = null;
}
for (const t of Object.keys(T2M)) if (!types.has(t) && !['wp', 'sp', 'fp', 'du', 'co', 'det'].includes(t)) note('Typ nie geplant: ' + t);
// Einzelübung jedes Bereichs
for (const m of Object.keys(MODS)) {
  reset(); WORDS.slice(0, 20).forEach(x => S.cards[x.id] = { b: 3, due: day() + 5, r: 3 });
  single(m); if (!run) { note('einzeln ' + m + ': nichts'); continue }
  const p = { items: run.items.map(x => Object.assign({}, x, { b: 'x' })) }; run = null;
  for (const it of p.items) { R = mulberry32(it.seed); let q; try { q = BUILD[it.t](it) } catch (e) { note('einzeln ' + m + ': ' + e.message) } R = Math.random; if (!q) note('einzeln ' + m + ': ' + it.t + ' leer') }
}
// Vor und zurück: Rückblick zeigt nur, wertet nichts neu und verschiebt die Runde nicht
try {
  reset(); single('logik');
  const r0 = JSON.stringify(run.res);
  run.items[0].a = 1; next(true); run.items[1].a = 1; next(true);
  if (hist.length !== 2 || run.i !== 2) note('Navigation: Schnappschüsse ' + hist.length + ', Position ' + run.i);
  goBack(); if (view !== 1) note('Navigation: zurück zeigt ' + view);
  goBack(); if (view !== 0) note('Navigation: zweimal zurück zeigt ' + view);
  if (canBack()) note('Navigation: vor der ersten Aufgabe geht es nicht weiter zurück');
  goFwd(); goFwd(); if (view !== null || run.i !== 2) note('Navigation: vor bis zur aktuellen Aufgabe');
  run.items[2].a = 1; goBack();
  if (hist.length !== 3 || run.i !== 3 || view !== 1) note('Navigation: zurück von beantworteter Aufgabe ' + [hist.length, run.i, view]);
  if (JSON.stringify(run.res) !== r0) note('Navigation: Rückblick hat gewertet');
  goFwd(); goFwd(); run.items[run.i].t = 'du'; if (canBack()) note('Navigation: laufendes Duell darf nicht verlassen werden');
} catch (e) { note('Navigation: ' + e.message) }
reset(); navReset();

// 9. Migration eines alten Stands
const old = { cards: {}, lvl: { logik: 3, ent: 9, duell: 2, code: 1 }, log: [[day() - 1, 'wort', 1]], cal: [[70, 1]], days: [day() - 5, day() - 1], nw: { d: day(), n: 3 }, fs: {}, seen: {}, code: [5], duell: [1, 2] };
const ren = Object.entries(DATA.migrate.rename), rs = DATA.migrate.reset;
ren.forEach(([a], i) => old.cards[a] = { b: 4, due: day() + 3 });
rs.forEach(a => old.cards[a] = { b: 5, due: day() + 9 });
old.cards['w:gibtsnicht'] = { b: 2, due: day() };
old.cards[WORDS[0].id] = { b: 6, due: day() + 50 };
localStorage.setItem('denkpause.v1', JSON.stringify(old));
S = migrate(JSON.parse(localStorage.getItem('denkpause.v1')));
if (S.v !== 2) note('Migration: Version');
ren.forEach(([a, b]) => { if (S.cards[a]) note('Migration: alter Name bleibt ' + a); if (!S.cards[b] || S.cards[b].b !== 4) note('Migration: neuer Name fehlt ' + b) });
rs.forEach(a => { if (S.cards[a] && !ren.some(([, b]) => b === a)) note('Migration: nicht zurückgesetzt ' + a) });
if (S.cards['w:gibtsnicht']) note('Migration: Waise bleibt');
if (!S.cards[WORDS[0].id] || S.cards[WORDS[0].id].b !== 6) note('Migration: Karte verloren');
if (S.lvl.ent !== 5 || S.lvl.det !== 1) note('Migration: Stufen ' + JSON.stringify(S.lvl));
if (S.first !== day() - 5) note('Migration: erster Tag');
if (S.duell.join() !== '1,2' || S.cal.length !== 1) note('Migration: Werte verloren');
if (S.nw.w !== 0 || !Array.isArray(S.nw.g)) note('Migration: nw');
const again2 = migrate(JSON.parse(JSON.stringify(S)));
if (JSON.stringify(again2.cards) !== JSON.stringify(S.cards)) note('Migration nicht stabil');
if (migrate(null).v !== 2 || migrate('x').v !== 2 || migrate([1]).v !== 2) note('Migration: Müll');

// 10. Kartei-Stufen
reset(); const id = WORDS[0].id; S.cards[id] = { b: 0, due: day(), r: 0 };
const seq = [true, true, true, false, true, false, false].map(ok => grade(id, ok)[1]);
if (seq.join() !== '1,2,3,1,2,0,0') note('Leitner ' + seq.join());

// 11. Zahl und Einheit bleiben zusammen, normale Wörter nicht
const nbIn = '50 % von 2.500 W an 230 V, 30 Mio. bis 60 Mio., 10 Chips, 2 hoch 10, 3 sind, 5 Minuten', nbOut = nbfix(nbIn).replace(/ /g, '_');
if (nbOut !== '50_% von 2.500_W an 230_V, 30_Mio. bis 60_Mio., 10_Chips, 2 hoch 10, 3 sind, 5 Minuten') note('Geschützte Leerzeichen: ' + nbOut);

return { fehler: E, aufgaben: n, detektiv: nDet, detMaxMs: tMax, typen: [...types].sort().join(' '), ms: Date.now() - T0, probe: note.sample };
})()`;
const r = vm.runInContext(tests, ctx, { filename: 'selftest' });

// 11. Zeichen: Jedes Nicht-ASCII-Zeichen der Seite muss in der Schrift stehen.
// WOFF2: Tabellenverzeichnis lesen, Brotli-Strom entpacken, cmap (nie transformiert) auswerten.
function woff2Cmap(file) {
  const b = fs.readFileSync(file); let o = 48; const n = b.readUInt16BE(12), tags = [];
  const KNOWN = ['cmap','head','hhea','hmtx','maxp','name','OS/2','post','cvt ','fpgm','glyf','loca','prep','CFF ','VORG','EBDT','EBLC','gasp','hdmx','kern','LTSH','PCLT','VDMX','vhea','vmtx','BASE','GDEF','GPOS','GSUB','EBSC','JSTF','MATH','CBDT','CBLC','COLR','CPAL','SVG ','sbix','acnt','avar','bdat','bloc','bsln','cvar','fdsc','feat','fmtx','fvar','gvar','hsty','just','lcar','mort','morx','opbd','prop','trak','Zapf','Silf','Glat','Gloc','Feat','Sill'];
  const b128 = () => { let v = 0; for (let i = 0; i < 5; i++) { const x = b[o++]; v = (v << 7) | (x & 127); if (!(x & 128)) return v >>> 0 } };
  for (let i = 0; i < n; i++) {
    const fl = b[o++], t = fl & 63, tag = t === 63 ? b.toString('latin1', o, o += 4) : KNOWN[t], tv = (fl >> 6) & 3;
    const len = b128(); const transformed = (tag === 'glyf' || tag === 'loca') ? tv === 0 : tv !== 0;
    tags.push({ tag, len: transformed ? b128() : len });
  }
  const data = zlib.brotliDecompressSync(b.subarray(o, o + b.readUInt32BE(20)));
  let off = 0, cm = null; for (const t of tags) { if (t.tag === 'cmap') cm = data.subarray(off, off + t.len); off += t.len }
  const set = new Set(), nt = cm.readUInt16BE(2);
  for (let i = 0; i < nt; i++) {
    const so = cm.readUInt32BE(4 + i * 8 + 4), f = cm.readUInt16BE(so);
    if (f === 4) { const sc = cm.readUInt16BE(so + 6) / 2, e = so + 14, s = e + sc * 2 + 2; for (let k = 0; k < sc; k++) { const a = cm.readUInt16BE(s + k * 2), z = cm.readUInt16BE(e + k * 2); for (let c = a; c <= z && c !== 0xFFFF; c++) set.add(c) } }
    if (f === 12) { const g = cm.readUInt32BE(so + 12); for (let k = 0; k < g; k++) { const a = cm.readUInt32BE(so + 16 + k * 12), z = cm.readUInt32BE(so + 20 + k * 12); for (let c = a; c <= z; c++) set.add(c) } }
  }
  return set;
}
const zlib = require('zlib'), fdir = path.join(__dirname, '..', 'fonts');
const fontFiles = fs.readdirSync(fdir).filter(f => f.endsWith('.woff2'));
for (const fam of ['barlow-400', 'barlow-600', 'barlow-semi-condensed-600', 'barlow-semi-condensed-700']) {
  const have = new Set(); fontFiles.filter(f => f.startsWith(fam + '-latin')).forEach(f => woff2Cmap(path.join(fdir, f)).forEach(c => have.add(c)));
  if (!have.size) { r.fehler.push('Schrift fehlt: ' + fam); continue }
  const miss = new Set(); for (const ch of html) { const c = ch.codePointAt(0); if (c > 126 && !have.has(c)) miss.add(ch) }
  if (miss.size) r.fehler.push(`Zeichen nicht in ${fam}: ${[...miss].map(c => c + ' U+' + c.codePointAt(0).toString(16).toUpperCase()).join(', ')}`);
}

console.log(`Geprüft: ${r.aufgaben} Aufgaben, ${r.detektiv} Detektiv-Rätsel (langsamstes ${r.detMaxMs} ms), ${r.ms} ms`);
console.log('Geplante Typen: ' + r.typen);
if (r.probe) console.log('Beispiel 4x3 Stufe 3:\n  ' + r.probe.join('\n  '));
if (r.fehler.length) { console.log(`\n${r.fehler.length} Fehler:`); r.fehler.forEach(e => console.log('  ' + e)); process.exit(1) }
console.log('Alles in Ordnung.');
