// v0.9 Test: Pink-Slip – gewonnenes Auto wechselt korrekt den Besitzer.
// Mega 2.6: Das Gott-Werkzeug „Rennen ansetzen“ gibt es nicht mehr (WERKZEUGE.md → Paten-Veranstaltung „Rennen“, pate.js).
// 2.7.0 (Update 2, Punkt 12): Die Stadt fährt keine Pink-Slip-Duelle mehr von selbst – erwartet werden 0 Duelle.
// Früher geprüft: die Duelle, die die Stadt von selbst fährt (pinkDaily), und dass das Rennen als Paten-Veranstaltung planbar ist.
const SIM = require('../web/sim.js'); let fail = 0, n = 0, own = 0, loan = 0;
const cnt = (c, k) => c.items.filter(x => x === k).length;
{ const S = SIM.newGame(7); const st = SIM.toolState(S, 'rennen', {}); if (!/nicht mehr/.test(st.reason || '')) { fail++; console.log('FEHL altes Werkzeug „rennen“ noch vorhanden'); }
  const c = SIM.evCost ? SIM.evCost(S, { typ: 'rennen', prize: { art: 'geld', amt: 20000 }, invited: [0, 1] }) : 0; if (!(c > 0)) { fail++; console.log('FEHL Rennen als Paten-Veranstaltung nicht planbar (evCost ' + c + ')'); } else console.log('ok   Rennen als Paten-Veranstaltung planbar (Kosten ' + c + ' $)'); }
for (let seed = 1; seed <= 8; seed++) {
  const S = SIM.newGame(seed * 101); for (let d = 0; d < 40; d++) SIM.tick(S);
  for (let d = 0; d < 140; d++) { const before = {}; SIM.chars(S).forEach(c => { before[c.id] = c.items.slice(); }); const w0 = {}; SIM.chars(S).forEach(c => { w0[c.id] = (c.won || []).length; });
    SIM.tick(S);
    SIM.chars(S).forEach(win => { const W = win.won || []; for (let i = w0[win.id] || 0; i < W.length; i++) { const e = W[i]; if (e.d !== S.day && e.d !== S.day - 1) continue; const los = S.ch[e.from]; if (!los || !before[win.id] || !before[los.id]) continue; n++;
      const lostOk = (los.lostCar || []).some(x => x.k === e.k && x.to === win.id && x.d === e.d); const okL = cnt(los, e.k) <= before[los.id].filter(x => x === e.k).length - 1 || los.st === 'tot';
      const okW = cnt(win, e.k) >= before[win.id].filter(x => x === e.k).length + 1 || win.items.length >= 9 || win.st === 'tot';
      if (!lostOk || !okL || !okW) { fail++; console.log('FEHL Besitzwechsel', SIM.CATALOG[e.k] ? SIM.CATALOG[e.k].name : e.k, 'Verlierer ok', okL, 'Gewinner ok', okW, 'Eintrag', lostOk); } else own++; } }); }
  loan += S.events.filter(e => /Leihwagen/.test(e.text || '')).length;
}
console.log('Duelle mit Autowechsel geprüft', own, '| Leihwagen-Meldungen', loan, '| Fehler', fail);
if (own) { fail++; console.log('FEHL Stadt fährt noch Pink-Slip-Duelle von selbst (' + own + ')'); }
if (fail) { console.log('PINKTEST: FEHLER'); process.exit(1); } console.log('PINKTEST: alles OK');
