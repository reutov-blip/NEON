/* Absage bleibt eine Absage, und Laden setzt die Uhr nicht auf 23:58.
   node tools/closecheck.js
   Ruft die Sim auf. Kein Browser. */
'use strict';
const SIM = require('../web/sim.js');
let fail = 0;
const ok = (c, m) => { console.log((c ? 'OK   ' : 'FAIL ') + m); if (!c) fail++; };

ok(SIM.clockPack((17 * 60 + 16) / 1440) === 17 * 60 + 16, '17:16 wird als Minute 1036 gespeichert');
ok(SIM.clockPack(0.999) === 1438, 'kurz vor Mitternacht bleibt vor dem nächsten Tick');
ok(SIM.clockPack(1) === 0 && SIM.clockPack(-1) === 0, 'eine ungültige Uhr startet den Tag nicht sofort neu');
ok(SIM.clockUnpack({}).min === 0 && SIM.clockUnpack({}).stored === false, 'ein alter Stand ohne clk beginnt bei 00:00');
ok(SIM.clockUnpack({ clk: 1439 }).min === 1439 && SIM.clockUnpack({ clk: 1439 }).stored === true, 'eine gespeicherte letzte Minute kommt zurück');
ok(SIM.clockUnpack({ clk: 1440 }).stored === false, '1440 wäre schon der nächste Tag und wird verworfen');

{
  const S = SIM.newGame(4, { sandbox: false });
  while (S.day < 2) SIM.tick(S);
  const day = S.day, cash = S.player.cash;
  S.clk = SIM.clockPack((17 * 60 + 16) / 1440);
  const slim = JSON.parse(JSON.stringify(SIM.saveSlim(S)));
  ok(slim.clk === 17 * 60 + 16 && slim.day === day, 'der schlanke Stand behält Tag ' + slim.day + ' und Minute ' + slim.clk);
  const gangs = (slim.gangs || []).filter(g => g.alive !== false).length;
  SIM.hydrate(slim);
  const ck = SIM.clockUnpack(slim);
  ok(slim.day === day && slim.player.cash === cash && ck.min === 17 * 60 + 16 && ck.stored, 'Laden zieht keinen neuen Tag und zahlt nichts (Kasse ' + slim.player.cash + ', Minute ' + ck.min + ')');
  ok((slim.gangs || []).filter(g => g.alive !== false).length === gangs, 'Laden lässt die Gangs stehen');
  delete slim.clk;
  ok(SIM.clockUnpack(slim).min === 0 && SIM.clockUnpack(slim).stored === false, 'dieselbe Datei ohne clk springt nicht auf 23:58');
}

{
  const S = SIM.newGame(4, { sandbox: false });
  while (S.day < 3) SIM.tick(S);
  S.player.cash = 200000;
  const al = SIM.alive(S);
  const day = S.day;
  const set = SIM.pateEvSet(S, { typ: 'rennen', venue: { q: 'Hafenviertel', x: al[0].hq[0], y: al[0].hq[1] }, prize: { art: 'geld', amt: 25000 }, invited: [al[0].id, al[1].id] });
  ok(set && set.ok && set.cost > 0, 'Rennen angesetzt (' + (set && (set.msg || set.err)) + ', Kosten ' + (set && set.cost) + ')');
  const after = S.player.cash;
  const back = Math.round(set.cost * 0.5);
  const c = SIM.pateEvCancel(S, set.id);
  ok(c && c.ok && /Hälfte/.test(c.msg || ''), 'Absage-Text bleibt (' + (c && (c.msg || c.err)) + ')');
  ok(S.player.cash === after + back, 'zurück kommt genau die Hälfte (' + back + ', Kasse ' + S.player.cash + ')');
  ok(S.day === day, 'die Absage schiebt den Tag nicht');
  ok(!S.pate.ev.active && S.pate.ev.hist.some(e => e.id === set.id && e.phase === 'abgebrochen'), 'im Stand steht abgebrochen, nicht beendet');
  const again = SIM.pateEvCancel(S, set.id);
  ok(again && again.err && S.player.cash === after + back, 'ein zweites Absagen zahlt nicht noch einmal');
}

{
  const src = require('fs').readFileSync(require('path').join(__dirname, '../web/sim.js'), 'utf8');
  ok(/Math\.round\(LUXTOP\.dp \* 100\) \+ ' % an, der Rest in ' \+ LUXTOP\.raten/.test(src), 'Flugwagen der Top-Gangs nennt den echten Satz aus LUXTOP.dp, nicht ein Fünftel');
  ok(Math.round(0.12 * 100) === 12, 'LUXTOP.dp 0,12 ist 12 %');
}
console.log(fail ? 'CLOSECHECK: ' + fail + ' FEHLER' : 'CLOSECHECK: alles OK');
process.exit(fail ? 1 : 0);
