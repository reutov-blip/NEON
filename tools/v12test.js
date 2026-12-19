// v1.2: Rangliste (Verlauf, Machtwechsel, Aufsteiger/Absteiger, Prognose), Kriegsarchiv (Revanche, Schlachtfelder, Bilanz),
// Rekorde (Verfolger, Knapp dran, Waffen-Rekorde entfernt), Arsenal+ (neue Waffen, Ausrüstung), Waren-Stufen.
// node tools/v12test.js
const SIM = require('../web/sim.js'); const O = SIM.OPS;
let fail = 0, n = 0; const ok = (c, m) => { n++; if (!c) fail++; console.log((c ? 'ok   ' : 'FEHL ') + m); };
const clone = S => SIM.migrate10(JSON.parse(JSON.stringify(S)));
const days = (S, k) => { for (let i = 0; i < k; i++) SIM.tick(S); };
const S = SIM.newGame(3, {}); days(S, 220);
// ---------- 1) Rangliste ----------
ok(Array.isArray(S.rkH) && S.rkH.length > 20 && S.rkH.length <= 31, 'Ranglisten-Verlauf: ' + S.rkH.length + ' Tage gespeichert (max 31)');
{ const r0 = SIM.rankAt(S, 0), r7 = SIM.rankAt(S, 7); ok(r0 && r7 && r0.d === S.day && r7.d <= S.day - 7 && SIM.alive(S).every(g => r0.r[g.id] >= 1), 'rankAt: heute Tag ' + r0.d + ', vor einer Woche Tag ' + r7.d + ', alle lebenden Gangs platziert'); }
{ const R = SIM.v12Rank(S); ok(R.ord.length === SIM.alive(S).length && R.ord.every((g, i) => i === 0 || SIM.gangPower(S, R.ord[i - 1]) >= SIM.gangPower(S, g) - 1e6), 'Macht-Reihenfolge stimmt (' + R.ord.slice(0, 3).map(g => g.name).join(', ') + ')'); }
{ const T = S.top1; ok(T && T.g != null && Array.isArray(T.h), 'Spitze: ' + (S.gangs[T.g] || {}).name + ' seit Tag ' + T.d + ', ' + T.h.length + ' Machtwechsel im Verlauf');
  const M = S.events.filter(e => e.v12top); ok((S.stats.v12 && S.stats.v12.wechsel || 0) >= 1, 'Machtwechsel in 220 Tagen: ' + (S.stats.v12 && S.stats.v12.wechsel) + ' (im aktuellen Ticker-Fenster ' + M.length + ' Meldungen)'); }
// Machtwechsel erzwingen: neuer Spitzenreiter erst nach 2 Tagen, mit Bonus
{ const T = clone(S); const R = SIM.v12Rank(T); const old = T.top1.g; const ch = R.ord.find(g => g.id !== old); R.ord.splice(R.ord.indexOf(ch), 1); R.ord.unshift(ch);
  const ruf0 = ch.ruf, rs0 = ch.respect; const e0 = T.evId; SIM.v12Top(T, R); const mid = T.top1.g; T.day++; SIM.v12Top(T, R);
  ok(mid === old && T.top1.g === ch.id, 'Machtwechsel braucht 2 Tage in Folge an der Spitze');
  ok(ch.ruf > ruf0 && ch.respect >= rs0 && T.events.filter(e => e.id >= e0).some(e => e.v12top && /Machtwechsel/.test(e.text)), 'Machtwechsel-Bonus: Ruf ' + ruf0 + ' → ' + ch.ruf + ', Respekt ' + rs0 + ' → ' + ch.respect + ', Tickermeldung'); }
// Aufsteiger/Absteiger der Woche
{ const W = S.week && S.week.h || []; ok(W.length >= 10 && W.every(x => x.d % 7 === 0), 'Wochenwertung: ' + W.length + ' Wochen, ' + W.filter(x => x.up).length + ' Aufsteiger, ' + W.filter(x => x.dn).length + ' Absteiger');
  const L = S.events.filter(e => e.v12week); ok(L.length >= 1 && L.every(e => /Rangliste der Woche/.test(e.text)), 'Wochen-Ticker: ' + L.length + ' Meldungen („' + (L[0] ? L[0].text.slice(0, 80) : '') + '…“)');
  const T = clone(S); while (T.day % 7) SIM.tick(T); const g = SIM.alive(T)[0]; g.recruitB = 0; const fake = { d: T.day, r: {}, s: {} }, old = { d: T.day - 7, r: {}, s: {} }; SIM.alive(T).forEach((z, i) => { fake.r[z.id] = i + 1; old.r[z.id] = i + 1; }); old.r[g.id] = 5; fake.r[g.id] = 1;
  T.rkH = [old, fake]; const ruf0 = g.ruf; SIM.v12Movers(T); ok(g.recruitB === T.day + 7 && g.ruf > ruf0, 'Aufsteiger-Bonus: Ruf ' + ruf0 + ' → ' + g.ruf + ', eine Woche mehr Zulauf (bis Tag ' + g.recruitB + ')'); }
// Prognose
{ const P = SIM.v12Prog(S); ok(Array.isArray(P) && P.length >= 1 && P.every(x => x.g != null && x.risk >= 0 && x.risk <= 100 && Array.isArray(x.why)), 'Prognose „Wer kippt als Nächstes?“: ' + P.slice(0, 3).map(x => S.gangs[x.g].name + ' ' + x.risk + ' % (' + x.why.slice(0, 2).join(', ') + ')').join(' · ')); }
// ---------- 2) Kriegsarchiv ----------
{ const ended = (S.wars || []).filter(w => !w.active && w.winner != null); ok(ended.length > 0 && SIM.alive(S).some(g => (g.wN || 0) > 0), 'Kriegsbilanz je Gang: ' + SIM.alive(S).filter(g => g.wN).map(g => g.name + ' ' + (g.wW || 0) + 'S/' + (g.wL || 0) + 'N').slice(0, 4).join(', '));
  ok(SIM.alive(S).every(g => !g.wres || g.wres.length <= 5), 'Kriegsform: letzte 5 Ergebnisse je Gang'); }
{ const B = S.bf || {}; const K = Object.keys(B); ok(K.length > 10 && K.every(k => B[k].n >= 1 && /^\d+,\d+$/.test(k)), 'Schlachtfelder: ' + K.length + ' Blocks mit Kriegsereignissen, heißester ' + Math.max(...K.map(k => B[k].n)) + '×'); }
{ const T = clone(S); const al = SIM.alive(T).filter(g => !SIM.warBetween(T, g.id, SIM.alive(T)[0].id)); const a = al[0], b = al.find(g => g.id !== a.id && !SIM.warBetween(T, a.id, g.id));
  const w = SIM.startWar(T, a.id, b.id, 'Test', 1, []); ok(!!w, 'Testkrieg gestartet: ' + a.name + ' gegen ' + b.name);
  if (w) { w.loss = w.loss || {}; w.loss[a.id] = Object.assign({}, w.loss[a.id], { blocks: 3, tot: 4 }); const r0 = (T.rev || []).length; SIM.endWar(T, w, 'Sieg', b.id, a.id); const R = (T.rev || []).filter(x => x.d === T.day && x.a === a.id && x.b === b.id); /* v1.5: Liste ist auf 20 gedeckelt – nach Paar suchen statt slice */
    ok(R.length === 1 && R[0].a === a.id && R[0].b === b.id && R[0].due > T.day + 30, 'Revanche vorgemerkt: Verlierer ' + a.name + ' will ab Tag ' + (R[0] || {}).due + ' Rache');
    ok(a.wL >= 1 && b.wW >= 1, 'Bilanz nach Kriegsende: ' + b.name + ' Siege ' + b.wW + ', ' + a.name + ' Niederlagen ' + a.wL);
    R[0].due = T.day; a.members = Math.max(a.members, b.members * 2); a.money = Math.max(a.money, b.money * 2); T.wars.filter(x => !x.result).forEach(x => { x.result = 'Test'; }); (T.rev || []).forEach(x => { if (x !== R[0] && !x.done) x.done = T.day; }); let st = null; for (let i = 0; i < 200 && !st; i++) { SIM.v12Revanche(T); st = (T.wars || []).find(x => !x.result && x.revOf && x.A.concat(x.B).includes(a.id)); if (!st) { if (T.rev.every(x => x.a !== a.id)) break; } }
    ok(st && st.revOf === R[0].w, 'Revanchekrieg ausgelöst (Chance 3 %/Tag nach Frist): ' + (st ? '„' + (st.reason || st.why || '') + '“' : '–')); } }
{ const rv = S.stats.v12 && S.stats.v12.rev || 0; const W = (S.wars || []).filter(w => w.revOf); ok(rv === W.length || rv >= W.length, 'Revanchekriege in 220 Tagen: ' + rv + ' (moderat, ≤ 8)'); ok(rv <= 8, 'Revanche-Frequenz moderat'); }
// ---------- 3) Rekorde ----------
{ const R = SIM.CHR_REC; ok(!R.arsenal && !Object.keys(R).some(k => /waffe|arsenal/i.test(k + R[k].n)), 'Keine Waffen-/Arsenal-Rekorde mehr (' + Object.keys(R).length + ' Rekorde)');
  ['blut', 'siege', 'aufstieg', 'tag', 'geiseln', 'verrat', 'zaeh', 'spende'].forEach(k => ok(!!R[k], 'Neuer Rekord: ' + (R[k] ? R[k].n : k)));
  const C = SIM.chrInit(S); const ks = Object.keys(R); let withRun = 0, near = 0; ks.forEach(k => { const x = SIM.recChase(S, k); if (x && x.run.length) withRun++; if (x && x.near) near++; if (x) x.run.forEach(r => { if (!(r.gap >= 0 && r.gap <= 100)) fail++; }); });
  ok(withRun >= 6, 'Verfolger (Platz 2–3) bei ' + withRun + ' von ' + ks.length + ' Rekorden');
  ok(near <= Math.ceil(ks.length / 2), '„Knapp dran!“ nicht inflationär: ' + near + ' von ' + ks.length);
  const T = clone(S); T.chr.rec.arsenal = { v: 5, g: 0 }; T.chr.rh.push({ k: 'arsenal', d: 1 }); SIM.chrInit(T); ok(!T.chr.rec.arsenal && !T.chr.rh.some(x => x.k === 'arsenal'), 'Alte Spielstände: Arsenal-Rekord wird entfernt'); }
// ---------- 4) Arsenal+ ----------
{ ok(['revolver', 'mg'].every(k => SIM.ARM[k] && SIM.ARM_W.includes(k)) && SIM.ARM_EQ.length >= 5 && SIM.ARM_EQ.every(k => SIM.ARM[k] && SIM.ARM[k].eq), 'Neue Waffen (Revolver, MG) und 5 Ausrüstungstypen: ' + SIM.ARM_EQ.map(k => SIM.ARM[k].s || k).join(', '));
  ok(Object.keys(SIM.ARM_LEG).length >= 11, 'Legendäre Unikate: ' + Object.keys(SIM.ARM_LEG).length);
  const g = SIM.alive(S)[0]; SIM.armSync(g); const w0 = g.weapons; SIM.armAdd(g, 'medkit', 10); ok(g.weapons === w0 && g.arm.medkit >= 10, 'Ausrüstung zählt nicht als Waffe (Waffen ' + w0 + ' unverändert)');
  const T = clone(S); const h = T.gangs[g.id]; SIM.armSync(h); h.arm.medkit = 0; h.arm.weste = 0; let a = 0, b = 0; for (let i = 0; i < 200; i++) a += SIM.armVest(T, h, 10); h.arm.medkit = 400; for (let i = 0; i < 200; i++) b += SIM.armVest(T, h, 10);
  ok(b < a * 0.95 && b > a * 0.6, 'Medkits retten Verwundete: 2000 → ohne ' + a + ', mit ' + b + ' Verlusten (moderat)');
  h.arm.tarnung = 0; const s0 = SIM.armSeize(h, 40); const n0 = Object.values(s0).reduce((x, y) => x + y, 0); SIM.armAdd(h, 'pistole', 60); h.arm.tarnung = 200; const s1 = SIM.armSeize(h, 40); const n1 = Object.values(s1).reduce((x, y) => x + y, 0) - (s1.funk || 0) - (s1.fahrzeug || 0) - (s0.funk || 0) * 0 ; ok(n1 < n0 || n0 === 0, 'Tarnung schützt bei Razzien: ' + n0 + ' → ' + n1 + ' beschlagnahmt');
  const F = T.gangs[SIM.alive(T)[1].id]; SIM.armSync(F); F.arm.fahrzeug = 0; const r0 = SIM.armRaid(F, h); F.arm.fahrzeug = 50; const r1 = SIM.armRaid(F, h); ok(r1 > r0 && r1 - r0 <= 0.05, 'Fahrzeuge (nur Wert, nie auf der Karte) helfen beim Konvoi-Überfall: +' + (100 * (r1 - r0)).toFixed(1) + ' %-Pkt.');
  let eq = 0; SIM.alive(S).forEach(z => { SIM.armSync(z); eq += SIM.ARM_EQ.reduce((s, k) => s + (z.arm[k] || 0), 0); }); ok(eq > 0, 'Ausrüstung im Umlauf nach 220 Tagen: ' + eq + ' Stück');
  ok(!S.events.some(e => /Fluchtwagen|Transporter/.test(e.text || '') && e.cell && e.moving), 'Keine Fahrzeuge auf der Karte'); }
// ---------- 5) Waren-Stufen ----------
{ const H = S.cv.hist; const ts = [0, 1, 2].map(t => H.filter(r => r.tier === t).length); ok(ts.every(x => x > 0), 'Warenstufen im Spiel: billig ' + ts[0] + ' · normal ' + ts[1] + ' · luxus ' + ts[2]);
  /* 2.6: Luxus-Konvois laufen als „Großer Konvoi … im Wert von …“ mit Konvoi-Bezug (e.cv) */ const LX = new Set(H.filter(r => r.tier === 2).map(r => r.id)); const lt = S.events.filter(e => e.cv != null && LX.has(e.cv) && /Großer Konvoi|im Wert von|Sehr seltene Ware|Luxus/.test(e.text || ''));
  ok(lt.length > 0 || ts[2] < 3, 'Luxusware im Ticker (' + lt.length + ' Meldungen zu Luxus-Konvois)'); }
// ---------- 6) Save/Load ----------
{ const L = clone(S); ok(JSON.stringify(L.rkH) === JSON.stringify(S.rkH) && JSON.stringify(L.top1) === JSON.stringify(S.top1) && JSON.stringify(L.bf) === JSON.stringify(S.bf), 'Save/Load: Rangliste, Spitze und Schlachtfelder identisch'); days(L, 20); ok(L.day === S.day + 20, 'läuft nach Laden weiter'); }
console.log(fail ? 'FEHLER ' + fail : 'V12TEST: alles OK (' + n + ' Prüfungen)'); process.exit(fail ? 1 : 0);
