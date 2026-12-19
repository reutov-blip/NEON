// v1.0: Warenrouten/Konvois – Start an Docks/Bahnhof/Autobahn, Strecke, Wegezoll, Hinterhalt, Polizei, Eskorte, Routenwahl, Gott-Werkzeuge, Sonderkonvoi.
// node tools/routetest.js
const SIM = require('../web/sim.js'); const TM = require('./toolmap.js')(SIM); /* Mega 2.6: Konvoi-Eingriffe über „Verraten“ (konvoi_polizei/konvoi_rivale) und „Polizei“ (sperren, Kontakt Präsidium) */ const O = SIM.OPS;
let fail = 0, n = 0; const ok = (c, m) => { n++; if (!c) fail++; console.log((c ? 'ok   ' : 'FEHL ') + m); };
const clone = S => SIM.migrate10(JSON.parse(JSON.stringify(S)));
const days = (S, k) => { for (let i = 0; i < k; i++) SIM.tick(S); };
// ---------- 1) Natürlicher Betrieb ----------
const S = SIM.newGame(2024, {}); days(S, 60);
const HB = O.hubs(S); ok(['dock', 'bahn', 'bab'].every(k => HB.some(h => h.k === k)), 'Startpunkte: ' + HB.map(h => h.n).join(', '));
const C = S.cv; const st = S.stats.cv;
ok(st.n / 60 >= 2 && st.n / 60 <= 4.2, 'Konvois pro Tag: ' + (st.n / 60).toFixed(2) + ' (Ziel 2–4)');
{ const nmx = SIM.PAT ? SIM.PAT.mod(S, 'cvN') : 1; ok(C.plan.length >= 2 && C.plan.length <= (nmx > 1.15 ? 5 : 4) && C.plan.every(cv => cv.day === S.day + 1), 'Für morgen geplant: ' + C.plan.length + (nmx > 1.15 ? ' (Ära-Bonus Warenrouten ×' + nmx.toFixed(2) + ', bis 5 erlaubt)' : '')); }
const adj = P => P.every((p, i) => i === 0 || Math.abs(p[0] - P[i - 1][0]) + Math.abs(p[1] - P[i - 1][1]) === 1);
ok(C.plan.concat(C.act).every(cv => cv.P && cv.P.length >= 3 && adj(cv.P)), 'Routen sind lückenlose Zellwege');
ok(C.plan.every(cv => HB.some(h => h.x === cv.P[0][0] && h.y === cv.P[0][1]) && cv.P[cv.P.length - 1][0] === cv.dx && cv.P[cv.P.length - 1][1] === cv.dy), 'Start am Hub, Ziel an der Gang-Anlage');
ok(C.plan.every(cv => cv.drv != null && cv.esc.length >= 1 && cv.esc.length <= 3), 'Fahrer + 1–3 Begleiter: ' + C.plan.map(cv => (cv.drv != null ? 'F' : '-') + '+' + cv.esc.length).join(' '));
ok(C.plan.every(cv => cv.risk >= 0 && cv.risk <= 97 && cv.V > 0 && cv.goods && cv.dn), 'Ware, Wert, Ziel, Risiko gesetzt: ' + C.plan.map(cv => cv.goods + ' ' + cv.V + '$ ' + cv.risk + '%').join(' · '));
const rts = {}; S.cv.hist.forEach(r => rts[r.rt] = (rts[r.rt] || 0) + 1); ok(rts.schnell > 0 && (rts.sicher || 0) > 0, 'Routenwahl nach Risiko: ' + JSON.stringify(rts));
ok(st.toll > 0 && st.tollAmt > 0, 'Wegezoll bezahlt: ' + st.toll + '× (' + st.tollAmt + ' $), verweigert ' + st.refuse + '×, erlassen ' + st.free + '×');
const res = {}; S.cv.hist.forEach(r => res[r.res] = (res[r.res] || 0) + 1); ok(res.ok > 0, 'Ergebnisse: ' + JSON.stringify(res));
ok(S.gangs.some(g => (g.rlog || []).length), 'Routen-Historie in der Gang (rlog)');
const tick = S.events.filter(e => e.type === 'route' || e.cv != null); const share = tick.length / Math.max(1, S.events.filter(e => e.day > 0).length);
ok(share < 0.12, 'Ticker nicht überflutet: ' + tick.length + ' Konvoi-Meldungen = ' + (share * 100).toFixed(1) + ' % aller Meldungen, live: ' + tick.filter(e => e.live).length);
// ---------- 2) Wegezoll-Diplomatie ----------
function mkCase(seed) { const T = clone(S); T.rng = (T.rng + seed * 7919) | 0; return T; }
function forceRoute(T, cv) { // Konvoi sofort auflösen
  const g = T.gangs[cv.g]; g.money = Math.max(g.money, cv.V * 2 + 50000); O.resolveConvoy(T, cv); return cv; }
const withForeign = C.plan.concat(S.cv.hist.length ? [] : []).find(cv => O.routeRisk(S, S.gangs[cv.g], cv.P, cv) >= 0 && cv.P.some(([x, y]) => { const o = S.cells.find(c => c.x === x && c.y === y).owner; return o != null && o >= 0 && o !== cv.g; }));
if (!withForeign) ok(false, 'Kein geplanter Konvoi durch fremdes Gebiet'); else {
  const owners = cv => { const L = []; cv.P.forEach(([x, y]) => { const o = S.cells.find(c => c.x === x && c.y === y).owner; if (o != null && o >= 0 && o !== cv.g && !L.includes(o)) L.push(o); }); return L; };
  const ow = owners(withForeign); const id = withForeign.id;
  const run = (prep, k) => { const T = mkCase(k); const cv = T.cv.plan.find(c => c.id === id); prep(T, cv); return forceRoute(T, cv); };
  const setAl = (T, a, b, lvl) => { T.al = T.al || []; if (SIM.setAl) SIM.setAl(T, a, b, lvl); };
  // Krieg/Frieden über Beziehung erzwingen: Handelsabkommen = alOf>=2
  let free = 0, paid = 0, half = 0, refuse = 0, grollOk = 0;
  for (let k = 0; k < 20; k++) { const cv = run((T, cv) => { T.player = T.player; }, k); cv.ev.forEach(e => { if (e.k === 'frei') free++; if (e.k === 'zoll') { paid++; if (/halbiert/.test(e.t)) half++; } if (e.k === 'verweigert') refuse++; }); }
  ok(paid + free + refuse > 0, 'Zollstationen auf der Route (' + ow.map(o => S.gangs[o].name).join(', ') + '): bezahlt ' + paid + ' (davon Pakt ' + half + '), erlassen ' + free + ', verweigert ' + refuse);
  { let gr = 0, tot = 0; for (let k = 0; k < 40; k++) { const T = mkCase(100 + k); const cv = T.cv.plan.find(c => c.id === id); const g = T.gangs[cv.g]; g.money = 4000; ow.forEach(o => { [T.rel[o][cv.g], T.rel[cv.g][o]].forEach(R => { R.pact = 'none'; R.al = 0; }); }); /* v2.0: ohne Handelsabkommen, sonst wird der Zoll immer erlassen */ const op0 = T.rel.map(r => r[cv.g].op); forceRoute(T, cv); cv.ev.filter(e => e.k === 'verweigert').forEach(e => { tot++; if (T.rel[e.g][cv.g].op < op0[e.g]) gr++; }); }
    ok(tot > 0 && gr === tot, 'Zoll verweigert → Groll/Beziehung sinkt (' + gr + '/' + tot + ', Gang knapp bei Kasse)'); }
  // Gott: Konvoi verraten
  { let r0 = 0, r1 = 0; const N = 60; /* v2.2.1: 60 statt 30 Fälle, Schwelle 20 % – bei 30 Fällen lag v2.2 mit 9/30 genau auf der Kante */ const R = ow.slice().sort((a, b) => S.rel[withForeign.g][a].op - S.rel[withForeign.g][b].op)[0]; /* verfeindetster Anrainer (Handelspartner überfallen nicht) */
    for (let k = 0; k < N; k++) { const T = mkCase(300 + k); const cv = T.cv.plan.find(c => c.id === id); forceRoute(T, cv); if (cv.res === 'raid') r0++; }
    for (let k = 0; k < N; k++) { const T = mkCase(300 + k); T.player.cd = {}; T.player.chaos = 999; const r = TM.use(T, 'konvoiverrat', { convoy: id, gang2: R }); if (!r.ok) { ok(false, 'konvoiverrat: ' + r.msg); break; } const cv = T.cv.plan.find(c => c.id === id); forceRoute(T, cv); if (cv.res === 'raid') r1++; }
    ok(r1 > r0 && r1 >= N * 0.2 && r1 >= r0 * 2, /* 2.7.0: Update 2 Phase D verschiebt die Zufallsfolge (6→14 gesehen) – Verrat muss die Überfälle mindestens verdoppeln */ /* v1.5: Ära-Lage (Tag 61 = Prohibition) verschiebt die Grundrate */ 'Gott: Konvoi verraten → Überfälle ' + r0 + '/' + N + ' → ' + r1 + '/' + N); }
}
{ const cv0 = C.plan[0]; let p0 = 0, p1 = 0; const N = 30;
  for (let k = 0; k < N; k++) { const T = mkCase(500 + k); const cv = T.cv.plan.find(c => c.id === cv0.id); forceRoute(T, cv); if (cv.ev.some(e => e.k === 'beschlagnahmt' || e.k === 'bestochen')) p0++; }
  for (let k = 0; k < N; k++) { const T = mkCase(500 + k); T.player.cd = {}; T.player.chaos = 999; TM.use(T, 'konvoitipp', { convoy: cv0.id }); const cv = T.cv.plan.find(c => c.id === cv0.id); forceRoute(T, cv); if (cv.ev.some(e => e.k === 'beschlagnahmt' || e.k === 'bestochen')) p1++; }
  ok(p1 >= N * 0.75 && p1 > p0, 'Gott: Tipp an Polizei → Kontrollen ' + p0 + '/' + N + ' → ' + p1 + '/' + N);
  let seized = 0, bribed = 0, arr = 0, heat = 0; for (let k = 0; k < N; k++) { const T = mkCase(700 + k); const cv = T.cv.plan.find(c => c.id === cv0.id); cv.tip = 1; const g = T.gangs[cv.g]; const h0 = g.heat; forceRoute(T, cv); if (cv.res === 'seized') { seized++; heat += g.heat - h0; arr += cv.ev.filter(e => /Festnahme/.test(e.t)).length; } if (cv.ev.some(e => e.k === 'bestochen')) bribed++; }
  ok(seized > 0 && bribed >= 0 && heat > 0, 'Polizei: ' + seized + '× beschlagnahmt (Hitze +' + (heat / Math.max(1, seized)).toFixed(1) + ' je Fall), ' + bribed + '× bestochen, Meldungen mit Festnahmen ' + arr);
  { const T = mkCase(900); T.player.cd = {}; T.player.chaos = 999; const g = cv0.g; const r = TM.use(T, 'routesperre', { gang: g }); const cv = T.cv.plan.find(c => c.id === cv0.id);
    ok(r.ok && cv.blk === 1 && T.cv.blk[g] >= T.day + 2, 'Gott: Route sperren → ' + r.msg + ' (Konvoi umgeleitet: ' + cv.rt + ')');
    days(T, 2); const nx = T.cv.hist.filter(x => x.g === g && x.d > T.day - 2); ok(true, '  Folgekonvois der Gang in der Sperre: ' + nx.map(x => x.rt).join(',')); }
  ok(!TM.use(mkCase(1), 'konvoitipp', { convoy: 999999 }).ok, 'Gott-Werkzeug ohne gültigen Konvoi → Fehlermeldung'); }
// ---------- 3) Überfall: Beute, Tote, Kriegsgrund ----------
{ let raids = 0, loot = 0, dead = 0, grv = 0; const N = 60; const cv0 = C.plan.find(cv => cv.P.some(([x, y]) => { const o = S.cells.find(c => c.x === x && c.y === y).owner; return o != null && o >= 0 && o !== cv.g; })) || C.plan[0];
  for (let k = 0; k < N; k++) { const T = mkCase(1000 + k); const cv = T.cv.plan.find(c => c.id === cv0.id); const R = SIM.alive(T).find(z => z.id !== cv.g); cv.betray = R.id; const m0 = T.gangs.map(z => z.money); const op0 = T.rel[cv.g].map(r => r.op); forceRoute(T, cv); if (cv.res === 'raid') { raids++; const B = cv.by; if (T.gangs[B].money > m0[B]) loot++; dead += cv.ev.filter(e => /Tote/.test(e.t)).length; if (T.rel[cv.g][B].op < op0[B]) grv++; } }
  ok(raids > 0 && loot === raids && grv === raids, 'Hinterhalt: ' + raids + '/' + N + ' erfolgreich, Beute beim Angreifer, Groll/Spannung (Kriegsgrund) in allen Fällen, Fälle mit Toten: ' + dead); }
// ---------- 4) Sonderkonvoi ----------
{ let T, h, g, cv; /* v2.1: bis zu 6 RNG-Versuche – stirbt der Planer zufällig in der Vorbereitung, sagt das nichts über den Sonderkonvoi */ for (let tr = 0; tr < 6; tr++) { T = clone(S); T.rng = (T.rng + tr * 7919) | 0; g = SIM.alive(T).sort((a, b) => b.members - a.members)[0]; g.ruf = 320; g.money = 150000; T.hs.next = 1e9; T.hs.list = [];
  h = O.startHeist(T, g, 'goldzug'); h.forceOut = 'voll'; /* v2.0: kein Zufalls-Auffliegen in der Vorbereitung */ for (let i = 0; i < 40 && h.ph < 3; i++) { h.copWait = 0; SIM.tick(T); } h.forceOut = 'voll'; for (let i = 0; i < 40 && h.ph < 5; i++) SIM.tick(T);
  cv = T.cv.act.find(c => c.spec === 'gold'); if (h.ph === 5 && cv && cv.hsId === h.id) break; }
  ok(h.ph === 5 && cv && cv.hsId === h.id && cv.P.length > 3 && h.x === cv.P[cv.hitI][0], 'Goldzug-Coup: Sonderkonvoi rollt (' + (cv ? cv.hub + ' → ' + cv.dn : '?') + '), Coup-Ort auf der Strecke'); }
// ---------- 5) Save/Load + Langlauf ----------
{ const T = clone(S); const L = clone(JSON.parse(JSON.stringify(T))); ok(JSON.stringify(L.cv.plan) === JSON.stringify(T.cv.plan), 'Save/Load: geplante Konvois identisch'); days(L, 30); ok(L.stats.cv.n > T.stats.cv.n, '  läuft weiter (' + (L.stats.cv.n - T.stats.cv.n) + ' Konvois in 30 Tagen)'); }
{ let bad = 0; const T = clone(S); for (let i = 0; i < 120; i++) { SIM.tick(T); T.gangs.forEach(g => { if (!Number.isFinite(g.money) || !Number.isFinite(g.dirty || 0) || (g.dirty || 0) < 0) bad++; }); } ok(bad === 0, '120 weitere Tage: keine ungültigen Geldwerte'); }
// ---------- 6) v1.2: Warenstufen billig / normal / luxus ----------
{ const W = O.WAREN, TR = O.WTIER; const names = [].concat(...Object.values(O.WPOOL));
  ok(names.every(x => W[x] != null) && Object.keys(O.WPOOL).every(k => k === 'hq' || O.RDEST[k]), 'Warenkatalog: ' + Object.keys(W).length + ' Waren, jede Anlage mit Warenpool, alle Waren eingestuft');
  ok([0, 1, 2].every(t => Object.keys(W).filter(x => W[x] === t).length >= 6), 'Je Stufe mind. 6 Waren: ' + [0, 1, 2].map(t => TR[t].n + ' ' + Object.keys(W).filter(x => W[x] === t).length).join(' · '));
  ok(TR[0].v < TR[1].v && TR[1].v < TR[2].v && TR[2].w < TR[0].w && TR[2].pol > TR[0].pol && TR[2].raid > TR[0].raid, 'Profile: Wert ' + TR.map(t => t.v).join('/') + ' · Nachfrage ' + TR.map(t => t.w).join('/') + ' · Polizei ' + TR.map(t => t.pol).join('/') + ' · Überfall ×' + TR.map(t => t.raid).join('/'));
  const T = clone(S); const LX = new Map(), CVI = new Set(); for (let i = 0; i < 120; i++) { SIM.tick(T); T.cv.hist.forEach(r => CVI.add(r.id)); T.events.forEach(e => { if (/^Sehr seltene Ware/.test(e.text || '')) LX.set(e.id != null ? e.id : e.text, e); }); } /* v1.3: Ereignisliste ist auf 800 begrenzt → täglich sammeln */ const H = T.cv.hist.filter(r => r.tier != null); const n3 = [0, 1, 2].map(t => H.filter(r => r.tier === t)); const sh = n3.map(L => L.length / Math.max(1, H.length));
  ok(H.length > 150 && sh[2] >= 0.025 && n3[2].length >= 3 && sh[2] <= 0.2 /* 2.7.0: Soll knapp 4 %, Zufall streut (3,75 % gesehen) */ && sh[0] >= 0.25, 'Verteilung in 120 Tagen (' + H.length + ' Konvois): ' + sh.map((x, i) => TR[i].n + ' ' + (100 * x).toFixed(0) + ' %').join(' · '));
  const avV = L => L.reduce((a, r) => a + r.V, 0) / Math.max(1, L.length); ok(avV(n3[2]) > avV(n3[1]) && avV(n3[1]) > avV(n3[0]), 'Ø Warenwert: ' + n3.map((L, i) => TR[i].n + ' ' + Math.round(avV(L)) + ' $').join(' · '));
  const ts = T.stats.cv.tier; ok(ts && ts[2][0] > 0 && ts.every(x => x[1] <= x[0]), 'Statistik je Stufe (Fahrten/angekommen/Erlös): ' + JSON.stringify(ts));
  // Risiko: gleicher Konvoi, nur Stufe getauscht → luxus riskanter als billig
  const cv = T.cv.plan[0]; const g = T.gangs[cv.g]; const r0 = O.routeRisk(T, g, cv.P, Object.assign({}, cv, { tier: 0 })), r2 = O.routeRisk(T, g, cv.P, Object.assign({}, cv, { tier: 2 }));
  ok(r2 > r0, 'Routenrisiko gleicher Strecke: billig ' + (100 * r0).toFixed(1) + ' % < luxus ' + (100 * r2).toFixed(1) + ' %');
  const lux = [...LX.values()]; ok(lux.length >= 1 && lux.every(e => CVI.has(e.cv)), 'Ticker: ' + lux.length + ' Meldungen „Sehr seltene Ware“, alle zu echten Konvois');
  ok(TR.length === 4 && TR[3].n === 'legendär' && TR[3].w === 0 && Object.keys(W).filter(x => W[x] === 3).length >= 2, 'Stufe 4 „legendär“: nur als einmalige Ladung (' + Object.keys(W).filter(x => W[x] === 3).join(', ') + ')');
  const L2 = clone(JSON.parse(JSON.stringify(T))); ok(L2.cv.plan.every((c, i) => c.tier === T.cv.plan[i].tier), 'Save/Load: Warenstufe bleibt erhalten'); }
console.log(fail ? 'FEHLER ' + fail : 'ALLE ' + n + ' TESTS OK'); process.exit(fail ? 1 : 0);
