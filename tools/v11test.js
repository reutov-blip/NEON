// v1.1 Test: Auftakt „Alte Rechnung“, Regisseur, Presse-Image, Wahlkampf, Aufstieg & Fall, Eingriffs-Bilanz – jeweils Text = Wirkung
const SIM = require('../web/sim.js'); let fail = 0; const F = (ok, msg) => { if (!ok) { fail++; console.log('FEHL ' + msg); } else console.log('ok   ' + msg); };
let pro = 0, proWar = 0, dir = 0, dirOk = 0, dirN = 0, el = 0, elNews = 0, elOk = 0, press = 0, pressEv = 0, krise = 0, neu = 0, schl = 0, firstWar = [];
for (let seed = 1; seed <= 8; seed++) { const S = SIM.newGame(seed * 911); let fw = 0;
  for (let d = 0; d < 300; d++) { SIM.tick(S); if (!fw && S.wars.length) fw = S.day;
    if (S.elecHist && S.elecHist.length && S.elecHist[S.elecHist.length - 1].d === S.day) { const h = S.elecHist[S.elecHist.length - 1]; const m = S.elecPol && S.elecPol.m; if ((h.law && m === 1.15) || (!h.law && m === 0.9)) elOk++; } }
  firstWar.push(fw || 999); const P = S.v11pro; if (P && P.a != null) { pro++; if (S.wars.some(w => w.reason === 'Alte Rechnung' || (w.A.includes(P.a) && w.B.includes(P.b)) || (w.A.includes(P.b) && w.B.includes(P.a)))) proWar++; }
  const st = S.stats.v11 || {}; dir += st.dir || 0; krise += st.krise || 0; neu += st.neu || 0; schl += st.schluck || 0;
  S.events.filter(e => /^Grenzzwischenfall:/.test(e.text)).forEach(e => { dirN++; if (S.wars.some(w => w.start === e.day && w.reason === 'Grenzzwischenfall')) dirOk++; });
  el += (S.elecHist || []).length; elNews += (S.news || []).filter(n => n.title === 'Wahlnacht').length;
  press += SIM.alive(S).filter(g => Math.abs(SIM.pressOf(g)) > 1).length; pressEv += S.events.filter(e => e.press).length; }
const fwS = firstWar.slice().sort((a, b) => a - b);
F(pro === 8 && proWar >= 6, 'Auftakt: alte Rechnung in ' + pro + '/8 Spielen, daraus Krieg in ' + proWar);
F(fwS[Math.floor(fwS.length / 2)] <= 20, 'Erster Krieg früh (Median Tag ' + fwS[Math.floor(fwS.length / 2)] + ', alle: ' + firstWar.join(',') + ')');
F(dirN === dirOk, 'Regisseur: ' + dir + ' Eingriffe, ' + dirN + ' Grenzzwischenfälle – jeder mit echtem Krieg (' + dirOk + ')');
F(el >= 8 * 3 && elNews >= el * 0.9 && elOk >= 1, 'Wahlen: ' + el + ' Wahlen, ' + elNews + ' Wahlnacht-Titel, Polizei-Kurs gesetzt (' + elOk + ' geprüft)');
F(press > 8, 'Presse-Image: ' + press + ' Gangs mit Ruf in der Presse, ' + pressEv + ' Barometer-Meldungen');
// Presse wirkt: schlechte Presse → Hitze steigt
{ const S = SIM.newGame(5); for (let d = 0; d < 10; d++) SIM.tick(S); const g = SIM.alive(S)[0], h = SIM.alive(S)[1]; g.arm = null; g.weapons = 0; h.arm = null; h.weapons = 0; SIM.armSync(g); SIM.armSync(h); g.press = -40; h.press = 40; g.heat = 30; h.heat = 30; SIM.v11Daily(S);
  F(g.heat > 30 && h.heat < 30, 'Presse wirkt: schlechte Presse Hitze ' + g.heat.toFixed(2) + ', gute Presse ' + h.heat.toFixed(2)); }
// Imperiums-Krise erzwingen
{ let ok = 0, txt = 0; for (let seed = 1; seed <= 10 && !ok; seed++) { const S = SIM.newGame(seed * 37); for (let d = 0; d < 95; d++) SIM.tick(S); while (S.day % 5) SIM.tick(S); const al = SIM.alive(S); const g = al[0];
    S.cells.filter(c => c.owner >= 0 && c.owner !== g.id).slice(0, 60).forEach(c => { if (!SIM.alive(S).some(o => o.hq[0] === c.x && o.hq[1] === c.y)) c.owner = g.id; }); g.members = 60; g.money = 1000; g.crisisCd = 0;
    while (SIM.alive(S).length > 12) { const v = SIM.alive(S).filter(o => o.id !== g.id).pop(); v.alive = false; }
    const b0 = SIM.owned(S, g.id).length, n0 = SIM.alive(S).length; for (let i = 0; i < 30 && !ok; i++) { g.crisisCd = 0; S.day += 5; SIM.v11Fall(S); if (((S.stats.v11 || {}).krise || 0) > 0) { ok = 1; const b1 = SIM.owned(S, g.id).length; const e = S.events.filter(e => /Imperium in der Krise/.test(e.text)).pop(); txt = e && e.text.includes(b0 + ' Blocks') || (e && b1 < b0) ? 1 : 0; F(b1 < b0 && SIM.alive(S).length > n0 - 1, 'Imperiums-Krise: ' + b0 + ' → ' + b1 + ' Blocks, neue Gang entsteht'); } } }
  F(ok && txt, 'Imperiums-Krise tritt ein und der Ticker nennt sie'); }
console.log('info Aufstieg & Fall im Spielverlauf (Zufall, ab Tag 90; 500-Tage-Messung siehe funtest): ' + krise + ' Krisen, ' + schl + ' Übernahmen, ' + neu + ' neue Gangs (8 × 300 Tage)');
// Übernahme erzwingen: ausgeblutete Gang neben starkem Nachbarn
{ let ok = 0, msg = 'keine'; for (let seed = 1; seed <= 10 && !ok; seed++) { const S = SIM.newGame(seed * 53); for (let d = 0; d < 95; d++) SIM.tick(S); const al = SIM.alive(S);
    for (const g of al) { const own = SIM.owned(S, g.id); if (own.length < 2) continue; const nb = new Set(); own.forEach(c => S.cells.forEach(n => { if (Math.abs(n.x - c.x) + Math.abs(n.y - c.y) === 1 && n.owner >= 0 && n.owner !== g.id) nb.add(n.owner); })); const big = [...nb].map(i => S.gangs[i]).find(o => o.alive); if (!big) continue;
      g.members = 6; g.money = 500; big.members = 200; g.born = 0; const b0 = SIM.owned(S, g.id).length, m0 = big.members;
      for (let i = 0; i < 40 && g.alive; i++) { S.day += 5 - (S.day % 5); SIM.v11Fall(S); }
      if (!g.alive) { const e = S.events.filter(e => e.title === 'Geschluckt!').pop(); ok = e && SIM.owned(S, g.id).length === 0 && big.members > m0 && e.text.includes(b0 + ' Blocks') ? 1 : 0; msg = e ? e.text.slice(0, 120) : 'kein Ticker'; } break; } }
  F(ok, 'Übernahme: Gang wird geschluckt, Blocks und Leute wechseln wie im Ticker (' + msg + ')'); }
// Eingriffs-Bilanz
{ const S = SIM.newGame(42); for (let d = 0; d < 30; d++) SIM.tick(S); S.player.shadow = 99999; S.player.cd = {}; const g = SIM.alive(S)[0]; const c = SIM.owned(S, g.id)[0];
  const TM = require('./toolmap.js')(SIM); /* Mega 2.6: „Cops hetzen“ = Werkzeug „Polizei“, Option Streifen (Kontakt Präsidium) */ const r = TM.use(S, 'cops', { district: [c.x, c.y] }); for (let d = 0; d < 4; d++) SIM.tick(S); const e = S.events.find(e => e.trace && /Bilanz deines Eingriffs/.test(e.text));
  F(r.ok && e, 'Eingriffs-Bilanz nach „Polizei · Streifen“: ' + (e ? e.text.slice(0, 160) : 'fehlt')); }
console.log(fail ? 'V11TEST: FEHLER (' + fail + ')' : 'V11TEST: alles OK'); process.exit(fail ? 1 : 0);
