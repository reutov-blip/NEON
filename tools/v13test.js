// v1.3 „Paten-Update“: je Mechanik ein Test – Ären & Ruhm, Dynastie & Nachfolge(krise), Ambitionen, Kompromat, Kriegsziele,
// Großprojekte, Paten-Entscheidungen (Takt, nicht blockierend), Gott-Werkzeuge, Schlagzeilen/Rekorde, Save-Migration. node tools/v13test.js
const SIM = require('../web/sim.js'); const P = SIM.PAT; const H = require('../web/heads.js');
let fail = 0, n = 0; const ok = (c, m) => { n++; if (!c) fail++; console.log((c ? 'ok   ' : 'FEHL ') + m); };
const clone = o => JSON.parse(JSON.stringify(o)); const evs = (S, e0, re) => S.events.filter(e => e.id >= e0 && re.test(e.text || ''));
ok(!!P, 'paten.js geladen und installiert');
// Verdrahtung
{ const ids = SIM.TOOLS.map(t => t.id); ok(['erbegift', 'kompromat', 'projsab', 'aera'].every(i => ids.includes(i)) && !['driveby', 'raubgeruecht', 'leak', 'filmdreh'].some(i => ids.includes(i)), '4 neue Gott-Werkzeuge, 4 schwächste entfernt');
  ok(['pate_erbe', 'pate_projekt', 'pate_komp', 'pate_ziel', 'pate_amb'].every(k => SIM.DEC[k] && SIM.DEC[k].npc === 'pate'), '5 Paten-Entscheidungen registriert');
  ok(['Neue Ära', 'Gang der Ära', 'Nachfolgekrise', 'Kriegsziel erreicht', 'Großprojekt'].every(t => SIM.HEAD_OK[t] && (H.H2[t] || []).length >= 5 && H.katOf({ title: t }) !== 'allgemein'), 'Schlagzeilen: 5 neue Titel mit je ≥ 5 Vorlagen und Kategorie');
  ok(SIM.CHR_REC.dynastie && SIM.CHR_REC.ruhm, 'Rekorde: „Längste Dynastie“ und „Ruhmreichste Ära“'); }
// Ären
{ const S = SIM.newGame(11); for (let d = 0; d < 20; d++) SIM.tick(S); ok(S.era && S.era.i === 0 && S.era.next >= 95 && S.era.next <= 115, 'Start in der Straßenära, Wechsel nach 95–115 Tagen (' + S.era.next + ')');
  ok(!P.armOk(S, 'mg') && P.armOk(S, 'pistole') && P.mod(S, 'rec') > 1, 'Straßenära: kein MG beim Händler, mehr Rekruten');
  const g = SIM.alive(S)[2]; P.fameAdd(S, g, 9, 'Test'); const e0 = S.evId; P.eraNext(S); const ne = S.events.filter(e => e.id >= e0);
  ok(S.era.i === 1 && ne.some(e => e.title === 'Neue Ära') && ne.some(e => e.title === 'Gang der Ära') && g.legB > S.day && S.era.h[0].win === g.id, 'Ärawechsel: Schlagzeile, „Gang der Ära“ = Ruhmreichste (' + g.name + '), Vermächtnis');
  ok(P.mul(S, g, 'inc') > 1.05 && SIM.alive(S).every(x => !x.fame), 'Vermächtnis +3 % + Ära-Bonus Einkommen, Ruhm der Ära zurückgesetzt');
  ok(S.era.cr && S.era.cr.k === 'razzia', 'Ära-Krise beim Übergang: ' + (S.era.cr && S.era.cr.n)); }
// Dynastie & Nachfolge
{ const S = SIM.newGame(4242); for (let d = 0; d < 30; d++) SIM.tick(S); const g = SIM.alive(S).find(g => g.lts.length >= 2); const D = g.dyn; const b = S.ch[g.leader.cid];
  const lt = g.lts.map(l => S.ch[l.cid]).filter(Boolean).find(c => c.post !== 'rh') || S.ch[g.lts[0].cid]; lt.fam = D.fam; lt.age = Math.max(lt.age, 25);
  g.lts.forEach(l => { l.ehrgeiz = 10; }); const h = P.heirPrep(S, g); ok(h === lt.id, 'Blutsverwandter wird Erbe (vor der Rechten Hand)');
  const gen0 = D.gen; b.st = 'tot'; SIM.leaderDies(S, g, 'stirbt im Test', []); ok(g.leader.cid === lt.id && g.dyn.gen === gen0 + 1 && g.dyn.line.length >= 2, 'Tod des Bosses → Erbe übernimmt, ' + g.dyn.gen + '. Generation, Stammbaum fortgeschrieben');
  // Fremde Nachfolge
  const g2 = SIM.alive(S).find(x => x !== g && x.lts.length >= 2); const fam2 = g2.dyn.fam; const p0 = g2.dyn.pres; SIM.chars(S).filter(c => c.gang === g2.id && c.fam === fam2 && c.id !== g2.leader.cid).forEach(c => { c.fam = 'Testmann'; });
  g2.lts.forEach(l => { l.ehrgeiz = 10; }); S.ch[g2.leader.cid].st = 'tot'; SIM.leaderDies(S, g2, 'stirbt im Test', []);
  ok(g2.dyn.fam !== fam2 && g2.dyn.gen === 1 && (g2.dynH || []).some(x => x.fam === fam2) && g2.dyn.pres <= Math.round(p0 * 0.3) + 1, 'Fremde Familie übernimmt: neue Dynastie, 30 % Prestige, alte im Archiv');
  // Nachfolgekrise
  const g3 = SIM.alive(S).find(x => x !== g && x !== g2 && x.lts.length >= 2); const L = g3.lts.map(l => [l, S.ch[l.cid]]).filter(x => x[1]); let hit = false;
  for (let i = 0; i < 20 && !hit; i++) { const T = clone(S); const G = T.gangs[g3.id]; hit = P.crisis(T, G, G.lts[0], G.lts[1], null); if (hit) { ok(G.crisis && G.crisis.until > T.day && P.mul(T, G, 'rec') < 0.9, 'Nachfolgekrise: Gang gespalten, Rekruten −30 %'); for (let d = 0; d < 9; d++) SIM.tick(T); ok(!G.crisis && T.stats.v13 && (T.stats.v13.crisisH || 0) + (T.stats.v13.crisisR || 0) >= 1, 'Krise löst sich nach 5–7 Tagen auf (' + (T.stats.v13.crisisH ? 'Erbe hält' : 'Rivale übernimmt') + ')'); } S.rng = (S.rng + 7919) | 0; }
  ok(hit, 'Nachfolgekrise auslösbar'); }
// Ambitionen
{ const S = SIM.newGame(77); for (let d = 0; d < 25; d++) SIM.tick(S); const g = SIM.alive(S)[1]; const b = S.ch[g.leader.cid]; g.amb = { k: 'reich', v: Math.max(1000, g.money - 10), c: b.id, since: S.day, until: S.day + 100 }; const r0 = g.respect, f0 = g.fameT || 0, e0 = S.evId;
  P._t.ambDaily(S, g); ok(!g.amb && Math.round(g.respect) >= Math.min(100, Math.round(r0 + 4)) - 0 && (g.fameT || 0) === f0 + 3 && evs(S, e0, /Ambition erfüllt/).length === 1, 'Ambition „Reichtum“ erfüllt: Respekt +4, Ruhm +3, Meldung');
  const g2 = SIM.alive(S)[3]; const b2 = S.ch[g2.leader.cid]; g2.amb = { k: 'pate', c: b2.id, since: S.day - 170, until: S.day }; const r2 = g2.respect; P._t.ambDaily(S, g2); ok(!g2.amb && g2.respect < r2 && (g2.ambH || []).some(x => !x.ok), 'Ambition verpasst: Respekt −2, Eintrag im Verlauf');
  const ap = (g2.amb = { k: 'viertel', q: 'Finanzviertel', c: b2.id, since: S.day, until: S.day + 50 }, P.ambProg(S, g2)); ok(ap && ap.max === 5 && /\/ 5 Blocks/.test(ap.t), 'Fortschritt der Ambition: ' + ap.t); }
// Kompromat
{ const S = SIM.newGame(11); for (let d = 0; d < 40; d++) SIM.tick(S); const al = SIM.alive(S); const a = al[0], t = al[1]; P.kompAdd(S, a, t.id, 'Test'); P.kompAdd(S, a, t.id, 'Test'); ok(P.kompOn(a, t.id) === 2, 'Kompromat gesammelt (2 Stück)');
  for (let i = 0; i < 4; i++) P.kompAdd(S, a, t.id, 'Test'); ok(P.kompOn(a, t.id) === 3, 'Höchstens 3 Stück je Ziel');
  let w = SIM.warBetween(S, a.id, t.id) || SIM.startWar(S, a.id, t.id, 'Test', 2, []); w.weary[a.id] = 40; let used = false; for (let i = 0; i < 400 && !used; i++) { P._t.kompDaily(S, a); used = !!w.result; }
  ok(used && w.result === 'Frieden' && P.kompOn(a, t.id) < 3, 'Kompromat im Krieg → erpresster Frieden');
  const T = SIM.newGame(12); for (let d = 0; d < 40; d++) SIM.tick(T); const A = SIM.alive(T)[0], B = SIM.alive(T)[4]; B.money = 300000; T.rel[B.id][A.id].op = -20; P.kompAdd(T, A, B.id, 'Test'); const m0 = A.money; let paid = false; for (let i = 0; i < 400 && !paid; i++) { P._t.kompDaily(T, A); paid = A.money > m0; }
  ok(paid && A.money - m0 <= 40000, 'Ohne Krieg → Schweigegeld (' + Math.round(A.money - m0) + ' $, gedeckelt 40k)'); }
// Kriegsziele
{ const S = SIM.newGame(4242); for (let d = 0; d < 40; d++) SIM.tick(S); const al = SIM.alive(S); let a, b; for (const x of al) { for (const y of al) { if (x !== y && !SIM.warBetween(S, x.id, y.id) && SIM.owned(S, y.id).some(c => SIM.neigh ? true : true)) { a = x; b = y; break; } } if (a) break; }
  const w = SIM.startWar(S, a.id, b.id, 'Test', 2, []); ok(w && w.goal && ['block', 'kopf', 'tribut'].includes(w.goal.k) && w.goal.by === a.id, 'Neuer Krieg hat ein Kriegsziel: ' + P.goalTxt(S, w));
  w.goal = { k: 'tribut', by: a.id, vs: b.id, d: S.day }; SIM.wL ? 0 : 0; w.loss[b.id] = w.loss[b.id] || {}; w.loss[b.id].blocks = 2; const e0 = S.evId; P._t.goalDaily(S, w);
  ok(w.result === 'Kapitulation' && w.goal.done && (b.tribute && b.tribute.to === a.id) && S.events.some(e => e.id >= e0 && e.title === 'Kriegsziel erreicht'), 'Kriegsziel erreicht → Kapitulation, Tribut, Schlagzeile');
  const w2 = SIM.startWar(S, al.find(x => x !== a && x !== b).id, al.filter(x => x !== a && x !== b)[1].id, 'Test', 2, []); w2.start = S.day - 40; w2.weary[w2.goal.by] = 60; P._t.goalDaily(S, w2); ok(w2.goal.ab && w2.med > S.day, 'Ziel nach 30+ Tagen und gebrochener Moral aufgegeben → Friedensgespräche'); }
// Großprojekte
{ const S = SIM.newGame(77); for (let d = 0; d < 40; d++) SIM.tick(S); const g = SIM.alive(S)[0]; g.money = 400000; const p = P.projStart(S, g, 'tunnel', true); ok(p && p.st === 'bau', 'Großprojekt begonnen: Tunnelnetz');
  p.prog = 99.5; const f0 = g.fameT || 0; S.era.next = S.day + 50; P._t.projDaily(S); ok(p.st === 'fertig' && (g.fameT || 0) >= f0 + 4 && !!P.projOf(S, g, 'tunnel'), 'Fertig: Ruhm +4, Besitz');
  const b = S.ch[g.leader.cid]; let esc = 0; for (let i = 0; i < 40; i++) { const T = clone(S); T.rng = (T.rng + i * 31) | 0; if (P.escape(T, T.ch[b.id])) esc++; } ok(esc > 8 && esc < 32, 'Tunnel: Boss entkommt Festnahmen ≈ 50 % (' + esc + '/40)');
  const g2 = SIM.alive(S)[1]; const c2 = SIM.owned(S, g2.id).find(c => ['Neon-Meile', 'Strandpromenade', 'Klein-Havanna'].includes(SIM.quarterOf(c.x, c.y))); if (c2) { g2.money = 400000; const q = P.projStart(S, g2, 'casino', true); q.prog = 100; P._t.projDaily(S); ok(Math.abs(P.mul(S, g2, 'inc') - (1 + 0.05 + (P.era(S).fx.biz || 0))) < 0.011, 'Casino-Palast: +5 % Einkommen'); c2.owner = g.id; const cc = SIM.cell(S, q.x, q.y); cc.owner = g.id; P._t.projDaily(S); ok(q.g === g.id && q.conq === 1, 'Erobert: Projekt wechselt den Besitzer'); } else ok(true, '(kein Casino-Viertel bei dieser Gang)'); }
// Paten-Entscheidungen: Takt & nicht blockierend
{ const S = SIM.newGame(4242); const days = []; let norm = 0, both = 0; const seen = new Set(); for (let d = 0; d < 160; d++) { SIM.tick(S); S.decisions.forEach(x => { if (seen.has(x.id)) return; seen.add(x.id); if (x.npc === 'pate') days.push(x.day); else norm++; }); if (S.decisions.some(x => x.npc === 'pate' && !x.done) && S.decisions.some(x => x.npc !== 'pate' && !x.done)) both++; }
  const gaps = days.slice(1).map((d, i) => d - days[i]); const avg = gaps.reduce((a, b) => a + b, 0) / Math.max(1, gaps.length);
  ok(days.length >= 20 && Math.min(...gaps) >= 3 && avg <= 5.5, 'Paten-Entscheidungen: ' + days.length + ' in 160 Tagen, Abstand ≥ 3 (Ø ' + avg.toFixed(1) + ')');
  ok(norm >= 40 && both > 0, 'Normale Entscheidungen laufen parallel weiter (' + norm + ', gleichzeitig offen an ' + both + ' Tagen)');
  ok(S.decisions.filter(x => x.npc === 'pate' && x.done).every(x => x.auto || x.ch != null), 'Unbeantwortete Paten-Entscheidungen entscheiden sich nach Frist von selbst');
  const d = S.decisions.find(x => x.npc === 'pate' && !x.done) || SIM.pushDec(S, 'pate_amb', { data: { g: SIM.alive(S)[0].id } }); if (d) { const m = SIM.decide(S, d.id, 0); ok(typeof m === 'string' && d.done, 'Paten-Entscheidung beantwortet: „' + String(m).slice(0, 70) + '“'); } else ok(true, '(keine offene Paten-Entscheidung)'); }
// Save-Migration (alter v1.2-Spielstand ohne v1.3-Daten)
{ const S = SIM.newGame(5); for (let d = 0; d < 30; d++) SIM.tick(S); const O = clone(S); delete O.era; delete O.proj; O.gangs.forEach(g => { delete g.dyn; delete g.amb; delete g.komp; delete g.fame; }); O.v = 10;
  let err = null; let M; try { M = SIM.migrate10(O); for (let d = 0; d < 10; d++) SIM.tick(M); } catch (e) { err = e.stack.split('\n').slice(0, 2).join(' '); } ok(!err && M.era && M.gangs.filter(g => g.alive).every(g => g.dyn), 'Alter Spielstand lädt, Ären & Dynastien werden nachgerüstet' + (err ? ' – ' + err : '')); }
// Ticker = Wahrheit: keine undefined/NaN in v1.3-Meldungen über 300 Tage
{ const S = SIM.newGame(99); const L = []; for (let d = 0; d < 300; d++) { const e0 = S.evId; SIM.tick(S); S.events.forEach(e => { if (e.id >= e0 && e.v13) L.push(e); }); } const bad = L.filter(e => /undefined|NaN|\[object|null/.test(e.text));
  ok(L.length > 20 && !bad.length, 'v1.3-Meldungen sauber (' + L.length + ' in 300 Tagen' + (bad.length ? ', FEHLER: ' + bad[0].text : '') + ')'); }
console.log(fail ? 'FEHLER ' + fail + ' von ' + n : 'ALLE ' + n + ' TESTS OK'); process.exit(fail ? 1 : 0);
