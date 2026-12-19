// v0.9 t42u: Ticker-Kriegsereignisse ⊆ Kriegsverlauf, Verluste-Tabelle = Verlust-Einträge, Migration alter Saves.
// node tools/warlogtest.js
const SIM = require('../web/sim.js');
let fail = 0; const ok = (c, m) => { if (!c) fail++; console.log((c ? 'ok   ' : 'FEHL ') + m); };
for (const seed of [9, 4242]) {
  const S = SIM.newGame(seed); let miss = [], tot = 0;
  for (let d = 0; d < 240; d++) { const from = S.evId; SIM.tick(S);
    S.events.filter(e => e.id >= from).forEach(e => { if (e.war == null || e.wh) return; tot++; const w = S.wars.find(x => x.id === e.war); if (!w || !(w.ev || []).some(x => x.e === e.id)) miss.push(e); });
    // Text-Zuordnung: Meldung nennt einen laufenden Krieg → muss zugeordnet sein
    S.events.filter(e => e.id >= from && e.war == null && e.text).forEach(e => { if (S.wars.some(w => !w.result && e.text.includes('(' + w.name + ')'))) miss.push(e); }); }
  ok(tot > 50 && miss.length === 0, 'Seed ' + seed + ': ' + tot + ' Kriegs-Meldungen im Ticker, fehlend im Verlauf: ' + miss.length + (miss[0] ? ' z.B. ' + miss[0].text.slice(0, 80) : ''));
  // Verluste konsistent
  let bad = 0, nW = 0, sum = { tot: 0, verl: 0, knast: 0 };
  S.wars.forEach(w => { nW++; Object.keys(w.loss).forEach(g => ['tot', 'verl', 'knast'].forEach(k => { const n = (w.ev || []).filter(x => x.ty === 'cas' && x.k === k && x.g[0] === +g).length; sum[k] += n; if (n !== w.loss[g][k]) bad++; })); });
  ok(bad === 0, 'Seed ' + seed + ': Verluste-Tabelle = Verlust-Einträge im Verlauf in ' + nW + ' Kriegen (Tote ' + sum.tot + ', Verletzte ' + sum.verl + ', Knast ' + sum.knast + ', Abweichungen ' + bad + ')');
  // Zeiten gesetzt, Einträge chronologisch
  const noT = S.wars.reduce((n, w) => n + (w.ev || []).filter(x => !x.t || x.t === '00:00').length, 0); ok(noT < 5, 'Einträge ohne Uhrzeit: ' + noT);
  const esc = S.wars.reduce((n, w) => n + w.hist.filter(h => h.e != null).length, 0), hs = S.wars.reduce((n, w) => n + w.hist.length, 0); ok(esc / hs > 0.75, 'Stufenwechsel mit Ticker-Verknüpfung (Rest ohne eigene Meldung, z.B. Beistandspflicht): ' + esc + ' / ' + hs);
  // Migration
  const J = JSON.parse(JSON.stringify(S)); J.wars.forEach(w => delete w.ev); delete J._wevV; SIM.wevMigrate(J);
  const live = new Set(J.events.map(e => e.id)); let lost = 0, have = 0;
  J.wars.forEach(w => { const o = S.wars.find(x => x.id === w.id); (o.ev || []).filter(x => x.e != null && x.e >= 0 && live.has(x.e)).forEach(x => { have++; if (!w.ev.some(y => y.e === x.e)) lost++; }); });
  ok(J.wars.every(w => Array.isArray(w.ev) && w.evOld) && lost === 0, 'Migration alter Spielstand: ' + have + ' Ticker-Kriegsmeldungen nachgetragen, fehlend ' + lost);
}
console.log('FEHLER', fail); process.exit(fail ? 1 : 0);
