// v1.5: Event-Sieger erhalten Auszeichnungen (keine Trophäen mehr), Serien, kein doppelter Event-Schatz, Schatz-Rückgewinn, gedeckelte Boni. node tools/trophtest.js
const SIM = require('../web/sim.js'); let fail = 0; const ok = (c, m) => { if (!c) fail++; console.log((c ? 'ok   ' : 'FEHL ') + m); };
{ const S = SIM.newGame(31); for (let d = 0; d < 5; d++) SIM.tick(S); const g = SIM.alive(S)[0], o = SIM.alive(S)[1]; const a0 = (g.aw || []).length; const n0 = S.events.length; const r0 = g.respect;
  for (let i = 1; i <= 10; i++) SIM.trophy(S, g, 'revier', 'Test ' + i, {});
  ok((g.aw || []).length === a0 + 10 && !(g.troph || []).length, 'v1.5: Event-Siege vergeben Auszeichnungen statt Trophäen (' + ((g.aw || []).length - a0) + ')');
  ok(g.aw.slice(-10).every(a => a.ev && a.aw && S.ch[a.cid] && S.ch[a.cid].gang === g.id) && g.chron.filter(c => c.k === 'aw').length >= 10, 'Auszeichnung an ein Mitglied, Eintrag in der Gang-Chronik');
  const dyn = S.events.slice(n0).filter(e => /^Serie!/.test(e.text)); ok(dyn.length === 3, 'Serie bei 3, 6, 9 Siegen in Folge: ' + dyn.length + '×');
  ok(g.respect - r0 <= 10 + 1e-6, 'Ansehen je Sieg höchstens +1 (' + (g.respect - r0) + ')');
  ok(SIM.evMot(S, 'revier', o) > 0 && SIM.evMot(S, 'revier', g) === 0, 'Motivation gegen den Seriensieger: +' + SIM.evMot(S, 'revier', o));
  ok(Object.values(S.grv || {}).flat().some(x => x.k === 'serie'), 'Etwas Groll gegen den Seriensieger');
  SIM.trophy(S, o, 'revier', 'Serie gebrochen', {}); ok(S.evStreak.revier.g === o.id && S.evStreak.revier.n === 1, 'Serie bricht, sobald eine andere Gang gewinnt'); }
// Event-Schätze: nie doppelt, Rückgewinn nach Raub
{ const key = 'c_tresor'; /* 2.6: Boxkampf ist Paten-Veranstaltung (pate.js), die Stadt-Serie c_box läuft nicht mehr */ const tks = SIM.EV_TKEY[key]; let back = false, dup = false, ers = 0, nT = 0, tb = 0, sds = [];
  for (const sd of [44, 5, 9, 77, 4242]) { if (back && tb > 0) break; sds.push(sd); back = false; /* v1.0: mehrere Seeds, bis der bestohlene Besitzer wieder gewinnt (RNG-robust) */ const S = SIM.newGame(sd); for (let d = 0; d < 20; d++) SIM.tick(S);
  for (let i = 0; i < 60; i++) { nT++; S.evs.td = -1; const tr = Object.keys(S.tres); const r = SIM.evRun(S, key); if (!r) continue;
    S.gangs.forEach(g => { const own = tks.filter(tk => S.tres[tk] && S.tres[tk].o === g.id); if (own.length > 1) dup = true; });
    const t0 = tks.find(tk => S.tres[tk]); if (t0 && S.tres[t0].thief != null && S.tres[t0].h === S.tres[t0].o) back = !Object.keys(S.tres).some(k => k === t0 && S.tres[k].h === S.tres[t0].thief); if (t0 && !back) { const T = S.tres[t0]; if (T.h === T.o) { const th = SIM.alive(S).find(x => x.id !== T.o); T.h = th.id; T.thief = th.id; } else if (T.thief != null && T.h === T.o) back = true; }
    if (t0 && S.tres[t0].thief != null && S.tres[t0].h === S.tres[t0].o) back = true; }
  ers += S.stats.evErs || 0; tb = S.stats.evTresBack || 0; }
  ok(!dup, 'Kein Event-Schatz doppelt bei derselben Gang (' + nT + ' Boxturniere)');
  ok(back && tb > 0, 'Geraubter Schatz kommt beim erneuten Sieg zurück (' + tb + '×, Seeds ' + sds.join('/') + '), der Dieb verliert ihn');
  ok(ers > 0, 'Ersatzpreis statt doppeltem Schatz: ' + ers + '×'); }
// Balance: 4 × 300 Tage
let top = [], hat = 0, gN = 0, trM = 0, inc = 0;
for (const seed of [5, 9, 4242, 77]) { const S = SIM.newGame(seed); for (let d = 0; d < 300; d++) SIM.tick(S); const al = SIM.alive(S); const ext = g => (g.aw || []).filter(a => !Object.values(SIM.GCH.IEV).some(e => e.aw === a.aw)).length;
  const tot = al.reduce((a, g) => a + ext(g), 0); top.push(Math.max(...al.map(ext)) / Math.max(1, tot)); hat += S.stats.hattrick || 0; trM += S.stats.trMoney || 0; inc += S.stats.incAll || 0; gN += al.length; }
const ts = top.reduce((a, b) => a + b) / 4 * 100; ok(ts < 35, 'Seriensieger ziehen nicht davon: erfolgreichste Gang hält Ø ' + ts.toFixed(1) + ' % der Event-Auszeichnungen (Ziel < 35 %)');
ok(hat / 4 <= 4, 'Serien (3× in Folge) pro 300 Tage: ' + (hat / 4).toFixed(1));
const ms = trM / Math.max(1, inc) * 100; ok(ms < 1, 'Ersatzpreise: ' + ms.toFixed(2) + ' % der Gang-Einnahmen (Ziel < 1 %)');
console.log('FEHLER', fail); process.exit(fail ? 1 : 0);
