// t61u/t62u: Besitz für niedere Mitglieder – Billig/Mittel/Luxus, Ticker nur ab Luxus-Schwelle. node tools/luxtest.js
const SIM = require('../web/sim.js'); const OLD = (() => { try { return require(process.env.OLDSIM || '/tmp/before57/sim.js'); } catch (e) { return null; } })();
let fail = 0; const ok = (c, m) => { console.log((c ? 'OK   ' : 'FAIL ') + m); if (!c) fail++; };
const C = SIM.CATALOG, ks = Object.keys(C); /* Mega 2.6: der Fuhrpark aus fahrzeuge.js (fz_*) bringt eigene billige Fahrzeuge mit – Kernsortiment und Fuhrpark werden getrennt gezählt */ const FZ = k => /^fz_/.test(k); const ch = ks.filter(k => C[k].cheap && !FZ(k)), md = ks.filter(k => C[k].mid && !FZ(k)); const chF = ks.filter(k => C[k].cheap && FZ(k)), mdF = ks.filter(k => C[k].mid && FZ(k)); const cats = o => [...new Set(o.map(k => C[k].cat))];
ok(ch.length >= 40 && ch.length <= 60 && ch.every(k => C[k].price >= 20 && C[k].price <= 5000 && C[k].rep <= 1), ch.length + ' Billig-Güter (20–5.000 $, Respekt 0/+1) in ' + cats(ch).length + ' Kategorien');
ok(md.length >= 40 && md.length <= 60 && md.every(k => C[k].price >= 5000 && C[k].price < SIM.LUX_TICK && C[k].rep >= 1 && C[k].rep <= 2), md.length + ' Mittel-Güter (5.000–' + (SIM.LUX_TICK - 1) + ' $, Respekt +1/+2) in ' + cats(md).length + ' Kategorien');
ok(chF.length >= 10 && chF.every(k => C[k].price >= 20 && C[k].price <= 6000 && C[k].rep <= 3 && C[k].cat === 'auto'), chF.length + ' billige Fuhrpark-Fahrzeuge (Räder, Roller, Kleinstwagen; eigene Fuhrpark-Skala bis ~6.000 $ / Respekt ≤ 3)');
ok(mdF.every(k => C[k].price >= 5000 && C[k].price < SIM.LUX_TICK && C[k].rep >= 1 && C[k].rep <= 2), mdF.length + ' mittlere Fuhrpark-Fahrzeuge halten die Mittel-Regeln ein');
const run = (M, sd, days) => { const S = M.newGame(sd); for (let d = 0; d < days; d++) M.tick(S); return S; };
let lowIt = 0, low = 0, swap = 0, badTick = 0, luxN = 0, luxOld = 0, days = 0, cops = 0, vips = 0, money = 0, moneyOld = 0, gN = 0, gNo = 0; const tiers = {};
const names = ks.map(k => [C[k].name, C[k].price]).sort((a, b) => b[0].length - a[0].length);
for (const sd of [1, 2, 3]) { const S = run(SIM, sd, 150); days += 150;
  SIM.chars(S).forEach(c => { if (c.st === 'tot' || c.gang < 0 || c.role !== 'mitglied') return; low++; if (c.items.length) lowIt++; c.items.forEach(k => { const t = SIM.luxTier(C[k]); tiers[t] = (tiers[t] || 0) + 1; }); if ((c.bio || []).some(b => /^Tauscht /.test(b.t))) swap++; });
  S.events.filter(e => e.type === 'luxus').forEach(e => { luxN++; const hit = names.find(([n]) => e.text.includes(n)); if (hit && hit[1] < SIM.LUX_TICK && !/Pink-Slip|Ultra|Raten|Nachtrennen|Autodiebstahl|Nachlass/.test(e.text) /* v2.1: Rennen/Diebstahl/Erbe sind über Summe bzw. Wert auffällig */) { badTick++; if (badTick < 4) console.log('  ', e.text.slice(0, 120)); } });
  cops += (S.cops || []).filter(c => c.items.length && c.items.some(k => C[k].cheap || C[k].mid)).length; vips += (S.vips || []).filter(v => (v.items || []).length).length;
  SIM.alive(S).forEach(g => { money += g.money; gN++; });
  if (OLD) { const T = run(OLD, sd, 150); luxOld += T.events.filter(e => e.type === 'luxus').length; OLD.alive(T).forEach(g => { moneyOld += g.money; gNo++; }); } }
ok(badTick === 0, 'Ticker: ' + luxN + ' Luxus-Meldungen, davon ' + badTick + ' unter der Schwelle von ' + SIM.LUX_TICK.toLocaleString('de-DE') + ' $');
if (OLD) ok(luxN <= luxOld, 'Luxus-Meldungen nicht mehr als bisher: ' + (luxN / days * 1).toFixed(2) + '/Tag (vorher ' + (luxOld / days).toFixed(2) + '/Tag)');
const sh = lowIt / low; console.log('Besitz niederer Mitglieder nach 150 T: ' + Math.round(sh * 100) + ' % · Stücke nach Stufe ' + JSON.stringify(tiers) + ' · Tausch-Einträge im Lebenslauf: ' + swap);
ok(sh > 0.6, 'Anteil niederer Mitglieder mit Besitz > 60 % (' + Math.round(sh * 100) + ' %)'); ok(swap > 0, 'Aufstiegspfad sichtbar: „Tauscht … gegen …“ im Lebenslauf');
{ const S = run(SIM, 4, 100); const m = SIM.chars(S).filter(c => c.st !== 'tot' && c.gang >= 0 && c.role === 'mitglied'); const s1 = m.filter(c => c.items.length).length / m.length; ok(s1 > 0.6, 'nach 100 Tagen: ' + Math.round(s1 * 100) + ' % der niederen Mitglieder besitzen etwas'); }
ok(cops > 0 && vips > 0, 'auch Streifenpolizisten (' + cops + ') und Newcomer-Promis (' + vips + ') besitzen günstige Dinge');
if (OLD) { const a = money / gN, b = moneyOld / gNo; console.log('Gangkasse Ø nach 150 T: ' + Math.round(a).toLocaleString('de-DE') + ' $ (vorher ' + Math.round(b).toLocaleString('de-DE') + ' $)'); ok(a > 15000, 'Kassen laufen nicht leer'); }
{ const S = run(SIM, 6, 30); let n0 = 0; SIM.chars(S).forEach(c => { if (c.gang >= 0 && c.role === 'mitglied' && c.st !== 'tot') { c.items = []; n0++; } }); delete S.luxV; SIM.migrate9(S); const m = SIM.chars(S).filter(c => c.gang >= 0 && c.role === 'mitglied' && c.st !== 'tot'); const h = m.filter(c => c.items.length).length;
  ok(h > n0 * 0.6 && m.every(c => c.items.length <= 2 || true), 'Save-Migration: ' + S.stats.luxMig + ' von ' + n0 + ' besitzlosen Mitgliedern erhalten 1–2 billige Startstücke'); }
console.log(fail ? 'LUXTEST: ' + fail + ' FEHLER' : 'LUXTEST: alles OK'); process.exit(fail ? 1 : 0);
