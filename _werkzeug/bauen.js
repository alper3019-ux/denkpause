// Baut den Datenblock der App aus den Inhaltsdateien und prüft sie mechanisch.
//   node _werkzeug/bauen.js          prüft und schreibt index.html
//   node _werkzeug/bauen.js --pruef  prüft nur
//   node _werkzeug/bauen.js --lax    schreibt auch, wenn Inhaltsdateien fehlen (Ersatz aus der alten App)
// Quellen: _entwurf/*.json (nicht im öffentlichen Repo). Ziel: index.html zwischen /*DATA:START*/ und /*DATA:END*/.
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const E = path.join(ROOT, '_entwurf');
const ARGS = process.argv.slice(2);
const LAX = ARGS.includes('--lax'), NUR_PRUEFEN = ARGS.includes('--pruef');

const fehler = [], hinweise = [];
const err = m => fehler.push(m), warn = m => hinweise.push(m);
const lies = f => { const p = path.join(E, f); return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : null; };

const BANNED = ['–', '—', '!', 'Stell dir vor', 'Wusstest du', 'Tipp:', 'Merke:', 'Achtung', 'Fun Fact', 'spannend', 'Kurz gesagt', 'Im Grunde', 'letztendlich', 'schlichtweg', 'durchaus', 'regelrecht', 'tatsächlich', 'Es ist wichtig', 'nicht nur', 'eintauchen', 'Reise', 'meistern', 'Herausforderung', 'facettenreich', 'vielschichtig', 'nahtlos', 'maßgeschneidert', 'Schlüssel zu', 'Gamechanger', 'spielend leicht', 'Handumdrehen', 'ehrlich gesagt', 'Es lohnt sich', 'Man sollte'];
// Einzelwörter gelten ab Wortanfang (sonst träfe „Reise“ auch „Preise“), Wendungen und Zeichen als Teilstring.
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const BANNED_RE = BANNED.map(b => [b, /^\p{L}+$/u.test(b) ? new RegExp('(?<!\\p{L})' + esc(b), 'iu') : new RegExp(esc(b), 'iu')]);
const EMOJI = /\p{Extended_Pictographic}/u;
function text(ort, s) {
  if (typeof s !== 'string' || !s.trim()) { err(`${ort}: leerer Text`); return; }
  for (const [b, re] of BANNED_RE) if (re.test(s)) err(`${ort}: verboten „${b}“ in: ${s.slice(0, 90)}`);
  if (EMOJI.test(s)) err(`${ort}: Emoji`);
  if (/'/.test(s)) warn(`${ort}: gerader Apostroph in: ${s.slice(0, 70)}`);
  if (/"/.test(s)) err(`${ort}: gerades Anführungszeichen in: ${s.slice(0, 70)}`);
  if (/undefined|NaN|\[object/.test(s)) err(`${ort}: kaputter Text`);
  const auf = (s.match(/„/g) || []).length, zu = (s.match(/“/g) || []).length;
  if (auf !== zu) warn(`${ort}: „ und “ ungleich oft (${auf}/${zu})`);
}
const stamm = w => new RegExp(w.slice(0, Math.max(4, w.length - 2)).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\p{L}*', 'iu');
const kurzQuelle = q => {
  const m = String(q || '').match(/https?:\/\/(?:www\.)?([^/\s)]+)/);
  if (m) return m[1];
  if (/^Rechnung/i.test(q || '')) return 'eigene Rechnung';
  return '';
};

// ---------- alte App (für Ersatz und Umbenennungen) ----------
const ALT = fs.readFileSync(path.join(E, 'hilfsdateien', 'index.alt.html'), 'utf8');
const block = name => { const m = ALT.match(new RegExp('const ' + name + '=`([\\s\\S]*?)`')); return m ? m[1].trim().split('\n') : []; };
const ALT_WORDS = block('WORDS').map(l => { const [w, d, e] = l.split('|'); return { wort: w, bedeutung: d, beispielsatz: e }; });
const ALT_SPR = block('SPR').map(l => { const st = l[0] === '=', p = (st ? l.slice(1) : l).split('|'); return { id: 's:' + p[0].slice(0, 40), text: p[0], stil: st }; });
const ALT_SPR_IDS = new Set(ALT_SPR.map(x => x.id));
if (ALT_WORDS.length < 100 || ALT_SPR.length < 40) err(`alte App nicht gelesen (${ALT_WORDS.length} Wörter, ${ALT_SPR.length} Feinheiten)`);

const probe = lies('probe.json');
if (!probe) err('probe.json fehlt');

// ---------- Wörter ----------
let woerter = lies('woerter.json');
if (!woerter) {
  if (!LAX) err('woerter.json fehlt');
  const neu = lies('woerter-neu.json') || [];
  warn('woerter.json fehlt: Ersatz aus alter App, Probe und woerter-neu.json (ohne Wortart der alten Wörter)');
  woerter = [
    ...ALT_WORDS.map(w => ({ ...w, wortart: '', kontext: '', gruppe: '', herkunft: 'alt' })),
    ...probe.wort.map(w => ({ ...w, gruppe: '', herkunft: 'probe' })),
    ...neu.map(w => ({ ...w, gruppe: '' })),
  ];
}
const WA = ['Nomen', 'Verb', 'Adjektiv', 'Adverb'];
const wortSet = new Set();
const D_WOERTER = [];
woerter.forEach((w, i) => {
  const ort = `Wort ${i + 1} ${w.wort}`;
  if (!w.wort) { err(ort + ': ohne wort'); return; }
  if (wortSet.has(w.wort)) err(ort + ': doppelt');
  wortSet.add(w.wort);
  if (w.wortart && !WA.includes(w.wortart)) err(ort + ': Wortart ' + w.wortart);
  if (!w.wortart && !LAX) err(ort + ': ohne Wortart');
  text(ort + ' bedeutung', w.bedeutung);
  text(ort + ' beispielsatz', w.beispielsatz);
  if (w.bedeutung && w.bedeutung.length > 90) warn(`${ort}: Bedeutung ${w.bedeutung.length} Zeichen`);
  if (w.beispielsatz && !stamm(w.wort).test(w.beispielsatz)) err(ort + ': Wortstamm fehlt im Beispielsatz');
  D_WOERTER.push([w.wort, w.wortart || '', w.bedeutung, w.beispielsatz, w.kontext || '', w.gruppe || '']);
});
for (const a of ALT_WORDS) if (!wortSet.has(a.wort)) warn(`altes Wort fehlt (Lernstand geht verloren): ${a.wort}`);
// Gruppen: Mitglieder zählen
const gruppen = {};
for (const w of D_WOERTER) if (w[5]) (gruppen[w[5]] = gruppen[w[5]] || []).push(w[0]);
for (const [g, l] of Object.entries(gruppen)) if (l.length < 2) warn(`Gruppe ${g} hat nur ${l[0]}`);
// genug Ablenker je Wortart
for (const wa of WA) { const n = D_WOERTER.filter(w => w[1] === wa).length; if (n && n < 8) warn(`nur ${n} Wörter der Wortart ${wa}`); }

// ---------- Feinheiten ----------
const fein = lies('fein.json') || [];
if (!fein.length) err('fein.json fehlt');
const probeFein = (probe ? probe.fein : []).map(f => ({ ...f, typ: f.typ || 'luecke', falsch: Array.isArray(f.falsch) ? f.falsch : [f.falsch], req: Array.isArray(f.req) ? f.req : String(f.req || '').split(/,\s*/).filter(Boolean), herkunft: 'probe' }));
const feinAlle = fein.some(f => f.herkunft === 'probe') ? fein : [...fein, ...probeFein];
const D_FEIN = [], MIG = { rename: {}, reset: [] };
const feinIds = new Set();
feinAlle.forEach((f, i) => {
  const ort = `Feinheit ${i + 1}`;
  const stil = f.typ === 'stil';
  if (!stil && f.typ !== 'luecke') err(ort + ': typ ' + f.typ);
  const falsch = Array.isArray(f.falsch) ? f.falsch : [f.falsch];
  if (!stil) { text(ort + ' satz', f.satz); if (!/___/.test(f.satz)) err(ort + ': ohne ___'); if ((f.satz.match(/___/g) || []).length > 1) err(ort + ': mehrere ___'); }
  text(ort + ' richtig', f.richtig); falsch.forEach(x => text(ort + ' falsch', x)); text(ort + ' erklaerung', f.erklaerung);
  if (!falsch.length) err(ort + ': keine falsche Option');
  if (new Set([f.richtig, ...falsch]).size !== falsch.length + 1) err(ort + ': Optionen doppelt');
  const id = 's:' + (stil ? f.richtig : f.satz).slice(0, 40);
  if (feinIds.has(id)) err(ort + ': ID doppelt ' + id);
  feinIds.add(id);
  const req = (Array.isArray(f.req) ? f.req : String(f.req || '').split(/,\s*/).filter(Boolean)).filter(w => {
    if (wortSet.has(w)) return true;
    warn(`${ort}: req „${w}“ steht nicht in der Wortliste, entfernt`); return false;
  });
  if (['alt', 'alt-geaendert', 'ersetzt'].includes(f.herkunft)) {
    const altId = 's:' + String(f.alt_satz || '').replace(/^=/, '').slice(0, 40);
    if (!ALT_SPR_IDS.has(altId)) err(`${ort}: alt_satz passt zu keiner alten Karte: ${String(f.alt_satz).slice(0, 50)}`);
    else if (f.herkunft === 'ersetzt') MIG.reset.push(altId);
    else if (altId !== id) MIG.rename[altId] = id;
  }
  D_FEIN.push([stil ? 's' : 'l', stil ? '' : f.satz, f.richtig, falsch, f.erklaerung, f.kontext || '', req.map(w => 'w:' + w)]);
});
const altAbgedeckt = new Set([...Object.keys(MIG.rename), ...MIG.reset, ...[...feinIds].filter(x => ALT_SPR_IDS.has(x))]);
for (const a of ALT_SPR) if (!altAbgedeckt.has(a.id)) warn(`alte Feinheit ohne Nachfolger: ${a.text.slice(0, 50)}`);

// ---------- Was ist faul? ----------
const FEHLER = ['Strohmann', 'Schwarz-Weiß', 'Angriff auf die Person', 'Dammbruch', 'Scheinursache', 'Einzelfall als Regel', 'Falsche Autorität', 'Alle machen das'];
const f1 = lies('faul-1.json'), f2 = lies('faul-2.json');
if (!f1 || !f2) err('faul-1.json oder faul-2.json fehlt');
const karten = [
  ...(probe ? probe.faul.map(k => ({ ...k, naheliegend: k.naheliegend || (k.optionen || []).find(o => o !== 'Passt so' && o !== k.loesung) || '' })) : []),
  ...((f1 && f1.karten) || []), ...((f2 && f2.karten) || []),
];
const D_FAUL = [], aIds = new Set(), verteilung = {};
karten.forEach((k, i) => {
  const ort = `faul ${i + 1}`;
  const l = k.loesung === 'Passt so' ? '' : k.loesung;
  if (l && !FEHLER.includes(l)) err(`${ort}: Lösung ${k.loesung}`);
  if (k.naheliegend && !FEHLER.includes(k.naheliegend)) err(`${ort}: naheliegend ${k.naheliegend}`);
  if (l && k.naheliegend === l) err(`${ort}: naheliegend = Lösung`);
  text(ort + ' aussage', k.aussage); text(ort + ' erklaerung', k.erklaerung); text(ort + ' kontext', k.kontext);
  const id = 'a:' + k.aussage.slice(0, 40);
  if (aIds.has(id)) err(`${ort}: ID doppelt`);
  aIds.add(id);
  verteilung[k.loesung] = (verteilung[k.loesung] || 0) + 1;
  D_FAUL.push([k.kontext, k.aussage, l, k.naheliegend || '', k.erklaerung]);
});
for (const f of FEHLER) if ((verteilung[f] || 0) < 4) err(`Denkfehler ${f}: nur ${verteilung[f] || 0} Beispiele`);
const merkRoh = [...(probe ? probe.merk : []), ...((f1 && f1.merk) || []), ...((f2 && f2.merk) || [])];
const heute = { ...((f1 && f1.heute) || {}), ...((f2 && f2.heute) || {}) };
const D_MERK = {};
merkRoh.forEach(m => {
  const ort = 'Merkkarte ' + m.fehler;
  if (!FEHLER.includes(m.fehler)) { err(ort + ': unbekannt'); return; }
  let b = m.beispiel, k = m.beispiel_kontext || '';
  if (!k) { const mm = b.match(/^([\s\S]*?)\s*\(([^()]+)\)\s*$/); if (mm) { b = mm[1]; k = mm[2]; } }
  for (const f of ['erklaerung', 'frage', 'loesung', 'rueckmeldung']) text(ort + ' ' + f, m[f]);
  text(ort + ' beispiel', b); m.optionen.forEach(o => text(ort + ' option', o));
  if (!m.optionen.includes(m.loesung)) err(ort + ': Lösung nicht unter den Optionen');
  if (m.optionen.length !== 3) warn(ort + ': ' + m.optionen.length + ' Optionen');
  if (!heute[m.fehler]) err(ort + ': ohne heute-Satz');
  else text(ort + ' heute', heute[m.fehler]);
  D_MERK[m.fehler] = { e: m.erklaerung, b, k, q: m.frage, o: m.optionen, l: m.loesung, r: m.rueckmeldung, h: heute[m.fehler] || '' };
});
for (const f of FEHLER) if (!D_MERK[f]) err('Merkkarte fehlt: ' + f);

// ---------- Überschlagen ----------
let ueber = lies('ueber.json');
if (!ueber) {
  if (!LAX) err('ueber.json fehlt');
  warn('ueber.json fehlt: nur die festen Probekarten');
  ueber = { fest: (probe ? probe.ueber : []).filter(u => u.art === 'fest').map(u => ({ ...u, frage: u.frage.replace(/^Im WG-Chat:\s*/, '') })), berechnet: [] };
}
const D_UEBER = [], uIds = new Set();
(ueber.fest || []).forEach((u, i) => {
  const ort = `Überschlagen ${i + 1}`;
  text(ort + ' frage', u.frage); text(ort + ' erklaerung', u.erklaerung); text(ort + ' einheit', u.einheit);
  if (!(typeof u.wert === 'number' && u.wert > 0)) err(ort + ': Wert ' + u.wert);
  if (!u.quelle) err(ort + ': ohne Quelle');
  const id = 'u:' + u.frage.slice(0, 40);
  if (uIds.has(id)) err(ort + ': ID doppelt');
  uIds.add(id);
  D_UEBER.push([u.kontext || '', u.frage, u.wert, u.einheit, u.erklaerung, kurzQuelle(u.quelle)]);
});
const calcSrc = [];
(ueber.berechnet || []).forEach((c, i) => {
  const ort = `Vorlage ${i + 1} ${c.name}`;
  text(ort + ' text', c.text.replace(/\{\w+\}/g, '1')); text(ort + ' erklaerung', c.erklaerung.replace(/\{\w+\}/g, '1'));
  const vars = Object.keys(c.werte || {});
  if (!vars.length) err(ort + ': ohne Werte');
  if (!/^[\w\s.+\-*/()]+$/.test(c.formel) || /[a-z]{2,}/i.test(c.formel.replace(/Math\.(PI|sqrt|pow|log10|round)/g, ''))) err(ort + ': Formel unzulässig: ' + c.formel);
  let f;
  try { f = new Function(...vars, 'return (' + c.formel + ')'); } catch (e) { err(ort + ': Formel ' + e.message); return; }
  for (const k of ['min', 'max']) {
    const v = f(...vars.map(x => c.werte[x][k]));
    if (!(Number.isFinite(v) && v > 0)) err(`${ort}: Ergebnis bei ${k} = ${v}`);
  }
  for (const x of vars) { const w = c.werte[x]; if (!(w.min > 0 && w.max >= w.min && w.schritt > 0)) err(`${ort}: Wertebereich ${x}`); }
  for (const x of (c.text.match(/\{(\w+)\}/g) || [])) { const k = x.slice(1, -1); if (!vars.includes(k)) err(`${ort}: Platzhalter ${x} ohne Wert`); }
  calcSrc.push(`{k:${JSON.stringify(c.kontext || '')},t:${JSON.stringify(c.text)},w:${JSON.stringify(Object.fromEntries(vars.map(x => [x, [c.werte[x].min, c.werte[x].max, c.werte[x].schritt, c.werte[x].einheit || '']])))},f:(${vars.join(',')})=>(${c.formel}),e:${JSON.stringify(c.einheit)},r:${Number(c.runden) || 0},x:${JSON.stringify(c.erklaerung)},q:${JSON.stringify(kurzQuelle(c.quelle) || 'eigene Rechnung')}}`);
});
if (D_UEBER.length < 30 && !LAX) err(`nur ${D_UEBER.length} feste Überschlagen-Mengen`);

// ---------- Texte ----------
const texte = lies('texte.json');
if (!texte) err('texte.json fehlt');
const D_BB = texte ? texte.bb : [];
D_BB.forEach((b, i) => { b[0].forEach(p => text(`bb ${i + 1}`, p)); text(`bb ${i + 1}`, b[1]); text(`bb ${i + 1}`, b[3]); if (b[2] !== 0 && b[2] !== 1) err(`bb ${i + 1}: gültig ${b[2]}`); });
const D_FACTS = texte ? texte.facts : [];
const fIds = new Set();
D_FACTS.forEach((l, i) => {
  const p = l.split('|');
  if (p.length !== 3 || !['W', 'F'].includes(p[0])) err(`Fakt ${i + 1}: Format ${l.slice(0, 60)}`);
  text(`Fakt ${i + 1}`, p[1]); text(`Fakt ${i + 1}`, p[2]);
  const id = 'f:' + p[1].slice(0, 40);
  if (fIds.has(id)) err(`Fakt ${i + 1}: ID doppelt`);
  fIds.add(id);
});
const D_WARUM = texte ? texte.warum : { einleitung: '', zeilen: [] };
text('warum einleitung', D_WARUM.einleitung);
D_WARUM.zeilen.forEach((z, i) => { text(`warum ${i + 1}`, z.text); if (!['belegt', 'eingeschränkt', 'nicht belegt'].some(u => z.urteil.startsWith(u))) warn(`warum ${i + 1}: Urteil ${z.urteil}`); });

// ---------- Datenblock ----------
const J = x => JSON.stringify(x);
const DATA = `const DATA={
woerter:${J(D_WOERTER)},
fein:${J(D_FEIN)},
faul:${J(D_FAUL)},
merk:${J(D_MERK)},
ueber:${J(D_UEBER)},
calc:[${calcSrc.join(',\n')}],
bb:${J(D_BB)},
facts:${J(D_FACTS)},
warum:${J(D_WARUM)},
migrate:${J(MIG)}
};`;

const zahlen = `${D_WOERTER.length} Wörter, ${D_FEIN.length} Feinheiten, ${D_FAUL.length} Was-ist-faul-Karten (${Object.entries(verteilung).map(([k, v]) => k + ' ' + v).join(', ')}), ${Object.keys(D_MERK).length} Merkkarten, ${D_UEBER.length} Mengen, ${calcSrc.length} Vorlagen, ${D_BB.length} Glaube-gegen-Logik, ${D_FACTS.length} Fakten, Umbenennungen ${Object.keys(MIG.rename).length}, zurückgesetzt ${MIG.reset.length}`;
console.log(zahlen);
for (const h of hinweise) console.log('HINWEIS ' + h);
for (const f of fehler) console.log('FEHLER  ' + f);
console.log(`${fehler.length} Fehler, ${hinweise.length} Hinweise`);
if (NUR_PRUEFEN) process.exit(fehler.length ? 1 : 0);
if (fehler.length && !LAX) { console.log('Nichts geschrieben.'); process.exit(1); }

const IDX = path.join(ROOT, 'index.html');
const html = fs.readFileSync(IDX, 'utf8');
const a = html.indexOf('/*DATA:START*/'), b = html.indexOf('/*DATA:END*/');
if (a < 0 || b < a) { console.log('Marker /*DATA:START*/ … /*DATA:END*/ fehlen in index.html'); process.exit(1); }
fs.writeFileSync(IDX, html.slice(0, a + 14) + '\n' + DATA + '\n' + html.slice(b));
console.log('index.html geschrieben' + (fehler.length ? ' (mit --lax trotz Fehlern)' : ''));
