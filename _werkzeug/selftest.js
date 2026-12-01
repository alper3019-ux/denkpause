// Selbsttest der Aufgaben-Generatoren. Im Browser auf der App-Seite laden:
//   const s=document.createElement('script');s.src='_werkzeug/selftest.js';document.body.appendChild(s)
// Ergebnis steht danach in document.body.dataset.test (JSON). Ändert den gespeicherten Fortschritt nicht.
(function () {
  const errs = [];
  const bad = s => /undefined|NaN|\[object/.test(s); // „null“ fehlt absichtlich: „null Grad“ ist echter Text
  function chk(q, src) {
    if (!q) { errs.push(src + ': null'); return; }
    const why = typeof q.why === 'function' ? q.why(0) + q.why(q.ok) : q.why;
    const txt = q.q + JSON.stringify(q.opts) + why;
    if (bad(txt)) errs.push(src + ': bad ' + txt.slice(0, 160));
    if (!(q.ok >= 0 && q.ok < q.opts.length)) errs.push(src + ': ok idx ' + q.ok);
    if (new Set(q.opts).size !== q.opts.length) errs.push(src + ': dup ' + JSON.stringify(q.opts));
  }
  const saved = JSON.stringify(S); canSave = false;
  try {
    for (let L = 1; L <= 5; L++) {
      S.lvl.logik = L; S.lvl.ent = L;
      const gens = [['logik', logikQ], ['ent', entQ], ['ev', () => evQ(L)], ['bayes', () => bayesQ(L)], ['trap', () => trapQ(L)]];
      for (let i = 0; i < 200; i++) for (const [n, f] of gens) { try { chk(f(), n + L); } catch (e) { errs.push(n + L + ': ' + e.message); } }
    }
    for (let i = 0; i < 300; i++) {
      try { const c = calQ(); if (bad(c.st + c.why) || typeof c.truth !== 'boolean') errs.push('cal: ' + c.st); } catch (e) { errs.push('cal: ' + e.message); }
    }
    for (const w of WORDS) {
      try {
        chk(wordQ(w.id, true), 'w ' + w.w);
        const re = new RegExp(w.w.slice(0, Math.max(4, w.w.length - 2)) + '\\p{L}*', 'iu');
        if (!re.test(w.e)) errs.push('Lücke fehlt: ' + w.w);
      } catch (e) { errs.push('w ' + w.w + ': ' + e.message); }
    }
    for (const s of SPR) {
      try { chk(sprQ(s.id, true), 's ' + s.id); if (!s.stil && !s.s.includes('___')) errs.push('keine Lücke ' + s.id); } catch (e) { errs.push('s: ' + e.message); }
    }
    const ids = [...WORDS, ...SPR, ...FACTS].map(x => x.id);
    if (new Set(ids).size !== ids.length) errs.push('doppelte IDs');
    for (let L = 1; L <= 5; L++) for (const M of DSETS[L]) {
      const [lo, hi] = DRANGE[L], W = [];
      for (let k = 0; k <= hi; k++) W[k] = M.some(m => m <= k && !W[k - m]);
      let any = false; for (let k = lo; k <= hi; k++) if (W[k]) any = true;
      if (!any) errs.push('Duell ohne Gewinnstart ' + L + ' ' + M);
    }
    if (JSON.stringify(score('1234', '1243')) !== '[2,2]' || JSON.stringify(score('1123', '1111')) !== '[2,0]') errs.push('score falsch');
    if (calPts(50, true) !== 75 || calPts(99, false) !== 2 || calPts(99, true) !== 100) errs.push('calPts falsch');
  } catch (e) { errs.push('Abbruch: ' + e.message); }
  S = JSON.parse(saved); canSave = true;
  document.body.dataset.test = JSON.stringify({ fehler: errs.length, liste: errs.slice(0, 20), woerter: WORDS.length, sprache: SPR.length, fakten: FACTS.length, codes: CL.slice(1).map(c => allCodes(c).length) });
})();
