// v0.5-Statistik: Ticker, Schlagzeilen, Entscheidungen, Justiz, Bestechung
const SIM = require('../web/sim.js');
const seeds = +process.argv[2] || 10, days = +process.argv[3] || 300;
const A = { live: 0, all: 0, days: 0, heads: 0, headT: {}, dec: 0, decK: {}, arr: 0, wf: 0, af: 0, cf: 0, drop: 0, acq: 0, conv: 0, raids: 0, raidFail: 0, bt: 0, bo: 0, bf: 0, br: 0, sc: 0, hunt: 0, turn: 0, killed: 0, maxLive: 0, errs: 0 };
for (let s = 1; s <= seeds; s++) {
  const S = SIM.newGame(s * 4241 + 7); const perDay = {};
  let lastId = 0;
  for (let d = 0; d < days; d++) { try { SIM.tick(S); } catch (e) { A.errs++; console.log('FEHLER', s, d, e.stack); break; }
    // offene Entscheidungen in jedem 2. Fall „vom Spieler“ beantworten
    (S.decisions || []).filter(x => !x.done && x.day === S.day && x.id % 2).forEach(x => SIM.decide(S, x.id, x.id % x.opts.length));
    S.events.filter(e => e.id >= lastId).forEach(e => { A.all++; if (e.live && e.type !== 'spieler' && !e.decRes) { perDay[e.day] = (perDay[e.day] || 0) + 1; A.live++; } });
    lastId = S.evId;
  }
  A.days += S.day; A.maxLive = Math.max(A.maxLive, ...Object.values(perDay));
  S.news.forEach(n => { A.heads++; A.headT[n.title] = (A.headT[n.title] || 0) + 1; });
  const t = S.stats; A.dec += t.decisions || 0; Object.keys(t.decK || {}).forEach(k => A.decK[k] = (A.decK[k] || 0) + t.decK[k]);
  A.arr += t.arrests || 0; A.wf += t.warrantFail || 0; A.af += t.arrestFail || 0; A.cf += t.chargeFail || 0; A.drop += t.dropped || 0; A.acq += t.acq || 0; A.conv += t.conv || 0; A.raids += t.raids || 0; A.raidFail += t.raidFail || 0;
  A.bt += t.bribeTry || 0; A.bo += t.bribeOk || 0; A.bf += t.bribeFail || 0; A.br += t.bribeRep || 0; A.sc += t.offScandal || 0; A.hunt += t.offHunt || 0; A.turn += t.offTurn || 0; A.killed += t.offKilled || 0;
}
const g = seeds, D = A.days;
console.log(`Spiele ${g} × ${days} Tage, Fehler: ${A.errs}`);
console.log(`Ticker: ${(A.live / D).toFixed(2)} Live-Meldungen/Tag (max ${A.maxLive} an einem Tag), Archiv gesamt ${(A.all / D).toFixed(1)}/Tag`);
console.log(`Schlagzeilen: ${(A.heads / g).toFixed(1)} pro Spiel (${(A.heads / D * 30).toFixed(1)} pro 30 Tage) – Typen: ` + Object.entries(A.headT).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + (v / g).toFixed(1)).join(', '));
console.log(`Entscheidungen: ${(A.dec / D).toFixed(2)}/Tag, verschiedene: ${Object.keys(A.decK).length}`);
console.log(`Justiz pro Spiel: Festnahmen ${(A.arr / g).toFixed(1)}, Haftbefehl abgelehnt ${(A.wf / g).toFixed(1)}, Zugriff gescheitert ${(A.af / g).toFixed(1)}, Anklage geplatzt ${(A.cf / g).toFixed(1)}, eingestellt ${(A.drop / g).toFixed(1)}, Freisprüche ${(A.acq / g).toFixed(1)}, Verurteilungen ${(A.conv / g).toFixed(1)}; Razzien ${(A.raids / g).toFixed(1)} (gescheitert ${(A.raidFail / g).toFixed(1)})`);
console.log(`Beamte pro Spiel: Bestechungsversuche ${(A.bt / g).toFixed(1)}, gekauft ${(A.bo / g).toFixed(1)} (${(A.bo / Math.max(1, A.bt) * 100).toFixed(0)} %), abgelehnt ${(A.bf / g).toFixed(1)}, davon angezeigt ${(A.br / g).toFixed(1)}, Skandale ${(A.sc / g).toFixed(1)}, Jagd-Aktionen ${(A.hunt / g).toFixed(1)}, Wechsel im Amt ${(A.turn / g).toFixed(1)}, ermordet ${(A.killed / g).toFixed(2)}`);
