// t54u: Keine Entscheidungs-Abwägungen im Ticker (alle Tabs), Ticker-Volumen bleibt gesund, „Entschied: …“ in der Gang-Ansicht.
// node tools/tickertest.js
const SIM = require('../web/sim.js');
let fail = 0; const ok = (c, m) => { if (!c) fail++; console.log((c ? 'ok   ' : 'FEHL ') + m); };
const BAD = e => e.type === 'abwaegung' || !!e.opts || /Optionen:|engsten Vertrauten|Optionen durch|\d+ % · .*\d+ %/.test(e.text || '');
let bad = 0, tot = 0, live = 0, story = 0, krieg = 0, dl = 0, muse = 0; const D = 200, seeds = [3, 77, 4242];
for (const sd of seeds) { const S = SIM.newGame(sd); const E = []; let last = S.events.length ? S.events[S.events.length - 1].id : -1;
  for (let d = 0; d < D; d++) { SIM.tick(S); for (const e of S.events) if (e.id > last) E.push(e); if (S.events.length) last = Math.max(last, S.events[S.events.length - 1].id); } tot += E.length; bad += E.filter(BAD).length;
  live += E.filter(e => e.live || e.big || e.dec).length; story += E.filter(e => ['story', 'ruhm', 'luxus', 'turf', 'buerger', 'besitz'].includes(e.type)).length;
  krieg += E.filter(e => ['krieg', 'verhandlung', 'spannung', 'kampf'].includes(e.type) || e.war || e.talk).length;
  dl += S.gangs.reduce((a, g) => a + (g.dlog || []).length, 0); muse += S.stats.muse || 0;
  if (sd === seeds[0]) { const ex = S.events.filter(BAD).slice(0, 2).map(e => e.text); if (ex.length) console.log('  Beispiel:', ex.join(' | ')); } }
const n = seeds.length, pd = x => (x / n / D).toFixed(1);
ok(bad === 0, 'Abwägungs-Einträge im Ticker über ' + n + ' × ' + D + ' Tage: ' + bad + ' (Ziel 0; gilt für Live, Krieg, Geschichten, Alle – inkl. Polizei/Promi)');
ok(tot / n / D >= 8, 'Ticker-Volumen: ' + pd(tot) + ' Meldungen/Tag gesamt · Live ' + pd(live) + ' · Krieg ' + pd(krieg) + ' · Geschichten ' + pd(story) + ' (Ziel ≥ 8 gesamt, Live ≥ 2)');
ok(live / n / D >= 2, 'Live-Tab bleibt gefüllt (' + pd(live) + '/Tag)');
ok(muse > 0 && dl > 0, 'Entscheidungen laufen weiter: ' + (muse / n).toFixed(1) + ' Abwägungen je Spiel, ' + (dl / n).toFixed(1) + ' kurze „Entschied: …“-Einträge in den Gang-Ansichten');
// Migration: alter Spielstand mit Abwägungs-Einträgen
{ const S = SIM.newGame(5); for (let d = 0; d < 5; d++) SIM.tick(S); S.events.push({ id: 99999, day: S.day, time: '12:00', type: 'abwaegung', text: '„X“ geht mit dem engsten Vertrauten die Optionen durch. Optionen: A 42 % · B 40 % · C 18 %.', opts: [{ l: 'A', p: 42 }] });
  SIM.migrate9(S); ok(!S.events.some(BAD), 'Alter Spielstand: Abwägungs-Einträge werden beim Laden entfernt'); }
console.log(fail ? 'FEHLER ' + fail : 'TICKERTEST: alles OK'); process.exit(fail ? 1 : 0);
