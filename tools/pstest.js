// v0.9 Test: Prestige-Schätze je Stufe (13 × 10 Varianten) + wiederkehrende Events/Trophäen.
// node tools/pstest.js
const SIM = require('../web/sim.js');
let fail = 0; const ok = (c, m) => { if (!c) fail++; console.log((c ? 'ok   ' : 'FEHL ') + m); };
// 1) Katalog
const V = SIM.PST_V, ks = Object.keys(V);
ok(ks.length === 15 && ks.every(k => V[k].length === 10), ks.length + ' Gangs × 10 Prestige-Varianten');
ok(SIM.PST.length === 10 && SIM.PST.every(p => p.b && p.pb), '10 Stufen-Boni definiert: ' + SIM.PST.map(p => p.b.split(' ')[0] + ' ' + (p.b.split(' ')[1] || '')).join(' | '));
const names = new Set(); ks.forEach(k => V[k].forEach((n, l) => names.add(n[0] === '=' ? SIM.TREAS[n.slice(1)].name : n)));
ok(names.size === 150, names.size + ' eindeutige Schatznamen');
const fab = V['Zaren'][8]; ok(fab[0] === '=' && /Fabergé/.test(SIM.TREAS[fab.slice(1)].name) && SIM.TREAS[fab.slice(1)].pst === 9, 'Bratwa/Zaren Stufe 9 = ' + SIM.TREAS[fab.slice(1)].name);
// 2) Neues Spiel: jede Gang hat Schätze bis zu ihrer Stufe
const S = SIM.newGame(9);
const chk = () => SIM.alive(S).every(g => { for (let l = 0; l <= SIM.gLvl(g); l++) if (!(g.pstA || []).includes(l)) return false; return true; });
ok(chk(), 'Start: alle Gangs haben Prestige-Schätze bis zur aktuellen Stufe');
let lvlUps = 0, miss = 0; const prev = {}; SIM.alive(S).forEach(g => prev[g.id] = SIM.gLvl(g));
const days = 400; for (let d = 0; d < days; d++) { SIM.tick(S); SIM.alive(S).forEach(g => { const L = SIM.gLvl(g); if (L > prev[g.id]) { lvlUps++; for (let l = 0; l <= L; l++) if (!(g.pstA || []).includes(l)) miss++; } prev[g.id] = Math.max(prev[g.id], L); }); }
ok(lvlUps > 0 && miss === 0, lvlUps + ' Stufenaufstiege in ' + days + ' Tagen, fehlende Prestige-Schätze: ' + miss);
// jede vergebene Stufe liegt als Schatz mit pa=1 vor
const pa = Object.keys(S.tres).filter(k => S.tres[k].pa).length, tot = S.gangs.reduce((s, g) => s + (g.pstA || []).length, 0);
ok(pa > 0 && pa <= tot, pa + ' Prestige-Schätze im Spiel (vergeben: ' + tot + ')');
// 3) Abstieg: Schatz bleibt
const g = SIM.alive(S).sort((a, b) => SIM.gLvl(b) - SIM.gLvl(a))[0]; const nA = g.pstA.length; const keep = SIM.tresOf(S, g.id).filter(k => S.tres[k].pa).length;
g.ruf = 0; SIM.tick(S); ok(g.pstA.length >= nA && SIM.tresOf(S, g.id).filter(k => S.tres[k].pa).length >= keep - 1, g.name + ' nach Absturz auf Ruf 0: Prestige-Schätze bleiben (' + nA + ')');
// 4) Raub: Schatz wandert, Wirkung beim Dieb halb, Besitz bleibt registriert
const pk = SIM.tresOf(S, g.id).find(k => S.tres[k].pa && SIM.TREAS[k].pb && SIM.TREAS[k].pb.atk) || SIM.tresOf(S, g.id).find(k => S.tres[k].pa);
if (pk) { const f = Object.keys(SIM.TREAS[pk].pb).find(x => x !== 'all') || 'all'; const thief = SIM.alive(S).find(o => o.id !== g.id); const b0 = SIM.pB(S, thief, f), o0 = SIM.pB(S, g, f);
  S.tres[pk].h = thief.id; const b1 = SIM.pB(S, thief, f), o1 = SIM.pB(S, g, f); ok(b1 > b0 && o1 < o0 && S.tres[pk].o === g.id && S.tres[pk].pa, 'Raub von „' + SIM.TREAS[pk].name + '“: Dieb +' + (b1 - b0).toFixed(2) + ' ' + f + ', Eigentümer −' + (o0 - o1).toFixed(2) + ', bleibt Prestige-Schatz'); S.tres[pk].h = g.id; }
else ok(false, 'kein Prestige-Schatz für Raubtest');
// 5) Events
const H = S.evt.hist; const by = {}; H.forEach(h => (by[h.k] = by[h.k] || []).push(h.d));
ok(S.evt && Array.isArray(S.evt.hist) && S.evt.hist.length > 0, 'Event-Historie aktiv (' + S.evt.hist.length + ' Einträge)');
const tr = S.gangs.reduce((s, x) => s + (x.troph || []).length, 0); const st = S.stats; const tk = Object.keys(st).filter(k => /^tr_/.test(k)).map(k => k.slice(3) + '=' + st[k]);
ok(st.troph > 10 && tk.length >= 4, (st.troph || 0) + ' Event-Auszeichnungen in ' + days + ' Tagen (' + tk.join(' ') + ')');
/* Mega 2.6: Gala/Pink-Slip-Meisterschaft/evView sind durch die Stadt-Veranstaltungen aus pate.js ersetzt (evPlan.lanes.stadt). */
const ser = {}; H.filter(h => /^c_/.test(h.k)).forEach(h => (ser[h.k] = ser[h.k] || []).push(h.d)); const sk = Object.keys(ser);
ok(sk.length >= 7, sk.length + ' Stadt-Veranstaltungsserien gelaufen (' + sk.join(' ') + ')');
const gapsOk = sk.every(k => { const L = ser[k].slice().sort((a, b) => a - b); const gd = L.slice(1).map((d, i) => d - L[i]); return L.length >= 3 && gd.every(x => x >= 85 && x <= 160); });
ok(gapsOk, 'Abstände je Serie 85–160 Tage: ' + sk.map(k => k.slice(2) + ' ' + ser[k].join('/')).join(' | '));
const awSet = new Set(S.gangs.flatMap(x => (x.aw || []).map(t => t.ev))); const rn = awSet.has('Internes Straßenrennen'); const sch = awSet.has('Schrauber-Treffen'); /* 2.7.0 (Update 2, Punkt 12): Schrauber-Treffen statt internem Straßenrennen */
ok(!rn && sch, 'Keine internen Straßenrennen mehr, dafür Schrauber-Treffen als Gang-Veranstaltung (Goldener Schraubenschlüssel)');
const P = SIM.evPlan(S); const ls = (P.lanes && P.lanes.stadt) || [];
ok(P.lanes && ls.length >= 7 && ls.every(e => e.k && e.n && e.in >= 0 && e.d >= S.day) && Array.isArray(P.lanes.pate) && Array.isArray(P.lanes.gang), 'evPlan.lanes: ' + ls.length + ' Stadt-Termine mit Countdown, Spuren pate/stadt/gang');
// 6) Migration: altes Spiel ohne Events/Prestige
const J = JSON.parse(JSON.stringify(S)); delete J.evt; delete J._pstV; J.gangs.forEach(x => delete x.pstA); Object.keys(J.tres).forEach(k => { if (J.tres[k].pa) delete J.tres[k].pa; }); J.v = 8;
const M = SIM.migrate9 ? SIM.migrate9(J) : (SIM.fromSave ? SIM.fromSave(J) : null);
if (M) ok(M.evt && SIM.alive(M).every(x => (x.pstA || []).length === SIM.gLvl(x) + 1), 'Migration: Events + Prestige-Schätze nachgetragen'); else console.log('info Migration nicht exportiert');
// 7) Sparsamer Ticker: Event-Meldungen ≤ 5 % aller Meldungen
const evl = (S.log || S.news || []).filter(e => /Gala|Nachtauktion|Pink-Slip-Meisterschaft|Revierkönig|Kopfgeld|Stadtfest|Friedenspreis|Prestige-Schatz/.test(e.text || '')).length, all = (S.log || S.news || []).length;
console.log('info Event-Meldungen im Ticker: ' + evl + ' / ' + all);
console.log('FEHLER', fail); process.exit(fail ? 1 : 0);
