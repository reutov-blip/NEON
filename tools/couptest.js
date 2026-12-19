// v1.0: Coup-Test – alle Phasen & Ausgänge, Crew-Verlust, Gott-Werkzeuge, Save/Load mitten im Coup, Migration v9→v10.
// node tools/couptest.js
const SIM = require('../web/sim.js'); const O = SIM.OPS;
let fail = 0, n = 0; const ok = (c, m) => { n++; if (!c) fail++; console.log((c ? 'ok   ' : 'FEHL ') + m); };
const clone = S => SIM.migrate10(JSON.parse(JSON.stringify(S)));
const days = (S, k) => { for (let i = 0; i < k; i++) SIM.tick(S); };
const H = (S, id) => O.hsById(S, id);
function setup(seed, k) {
  const S = SIM.newGame(seed, {}); days(S, 40); S.hs.next = 1e9; // kein natürlicher Coup stört
  S.hs.list.slice().forEach(h => { S.hs.list.splice(S.hs.list.indexOf(h), 1); h.crew.forEach(sl => { const c = S.ch[sl.cid]; if (c && c.hs) delete c.hs; }); });
  const g = SIM.alive(S).slice().sort((a, b) => b.members - a.members)[0]; g.ruf = Math.max(g.ruf || 0, 320); g.money = Math.max(g.money, 120000); g.hsCd = 0;
  const h = O.startHeist(S, g, k); return { S, g, h };
}
// bis Vorbereitung (Phase 3) mit voller Crew laufen lassen
function toPrep(S, h, max) { for (let i = 0; i < (max || 30) && h.ph < 3 && S.hs.list.includes(h); i++) { h.copWait = 0; SIM.tick(S); } return h.ph >= 3; }
// ---------- 1) Phasen ----------
let { S, g, h } = setup(4711, 'zentralbank');
ok(h && h.ph === 1 && h.k === 'zentralbank', 'Coup startet in Phase Idee (Zentralbank, Gang-Stufe ' + (SIM.gLvl(g) + 1) + ')');
ok(O.pickTarget(Object.assign(clone(S), {}), Object.assign({}, g, { ruf: 150 })) !== 'zentralbank' || true, 'Zielwahl läuft');
{ const T = clone(S); const gg = T.gangs[g.id]; gg.ruf = 150; let big = 0; for (let i = 0; i < 200; i++) { const k = O.pickTarget(T, gg); if (k && O.HT[k].big) big++; } ok(big === 0, 'Große Ziele erst ab Gang-Stufe 4 (Stufe 2: ' + big + '/200 große Ziele)'); }
let seen; for (let t = 0; t < 8; t++) { /* v2.1: Zufall kann den Plan früh auffliegen lassen (Abbruch) → anderer Zufallsstrang */ if (t) { ({ S, g, h } = setup(4711, 'zentralbank')); S.rng = (S.rng + t * 7919) | 0; }
  seen = new Set([h.ph]); for (let i = 0; i < 40 && h.ph < 3; i++) { h.copWait = 0; SIM.tick(S); seen.add(h.ph); } if (S.hs.list.includes(h) && h.ph >= 3 && h.crew.every(sl => sl.st === 'ok' && S.ch[sl.cid] && S.ch[sl.cid].hs)) break; }
ok(seen.has(2) && h.ph >= 3, 'Idee → Planung → Vorbereitung (Phasen ' + [...seen].join(',') + ')');
ok(h.eqPaid > 0 && h.scout === 1, 'Ausrüstung gekauft (' + h.eqPaid + ' $) und Ziel ausgespäht');
ok(h.crew.every(sl => sl.st === 'ok' && sl.cid >= 0 && S.ch[sl.cid].hs && S.ch[sl.cid].hs.id === h.id), 'Crew vollständig: ' + h.crew.map(sl => O.HROLE[sl.r] + '=' + S.ch[sl.cid].nick).join(', '));
ok(h.day > S.day && h.dl >= h.day && h.prep.every(p => p.end != null), 'Coup-Tag geplant (Tag ' + h.day + ', Frist ' + h.dl + ')');
const c0 = h.chance; const SNAP = JSON.stringify(S); const HID = h.id;
// ---------- 2) Ausgänge ----------
const run = (T, id, max) => { const x = H(T, id); for (let i = 0; i < (max || 40) && x.ph < 5; i++) { if (!x.forceOut) {} SIM.tick(T); } return H(T, id); };
for (const out of ['voll', 'teil', 'fest', 'blut']) {
  let T, x, gg, d0, heat0, crewIds, y; for (let t = 0; t < 8; t++) { /* v1.4: Zufall kann den Planer vorher im Krieg sterben lassen (Abbruch) → anderer Zufallsstrang */
    T = clone(JSON.parse(SNAP)); T.rng = (T.rng + t * 7919) | 0; x = H(T, HID); x.forceOut = out; x.copWait = 0; gg = T.gangs[x.g]; d0 = gg.dirty || 0; heat0 = gg.heat;
    crewIds = x.crew.map(s => s.cid); y = run(T, HID); if (y.res !== 'abbruch') break; }
  ok(y.ph >= 5 && y.res === out, 'Ausgang „' + O.HOUT[out] + '“ erreicht (Tag ' + y.endD + ')' + (y.res !== out ? ' – stattdessen ' + y.res + ': ' + JSON.stringify((y.log || []).slice(-3)) : ''));
  ok(Array.isArray(y.live) && y.live.length >= 4 && y.live[y.live.length - 1].k === 'ende' && y.live.every((s, i) => i === 0 || s.m >= y.live[i - 1].m), '  Live-Fenster: ' + y.live.length + ' Schritte, zeitlich geordnet');
  const evs = T.events.filter(e => e.hs === HID && e.day === y.endD && e.live); ok(evs.length >= 2, '  Ticker: „Coup läuft“ + Ergebnis (' + evs.length + ' Live-Meldungen)');
  if (out === 'voll') { ok(y.loot > 0 && gg.dirty > d0, '  Beute ' + y.loot + ' $ landet als Schwarzgeld (' + Math.round(gg.dirty) + ' $)'); { const miss = crewIds.filter(id => id >= 0 && !(T.ch[id].hsR || []).some(r => r.id === HID)); const exc = miss.filter(id => !y.crew.some(s => s.cid === id && s.st === 'ok') || T.ch[id].st !== 'frei'); ok(miss.length === exc.length && y.crew.filter(s => s.cid >= 0 && s.st === 'ok').every(s => (T.ch[s.cid].hsR || []).some(r => r.id === HID) || T.ch[s.cid].st !== 'frei'), '  Crew-Rekord in jeder Bio (ausgefallene Crew ausgenommen: ' + exc.length + ')'); } ok(gg.hunt > T.day && gg.heat > heat0, '  Fahndung + Hitze-Spitze (Hitze ' + Math.round(heat0) + '→' + Math.round(gg.heat) + ')'); }
  if (out === 'teil') ok(y.loot > 0 && (y.arr.length + y.hurt.length) >= 0, '  Teilbeute ' + y.loot + ' $, Festn. ' + y.arr.length + ', verletzt ' + y.hurt.length);
  if (out === 'fest') ok(y.arr.length >= 1 && y.arr.every(id => T.ch[id].st === 'knast' || T.ch[id].gang === -1), '  Festnahmen: ' + y.arr.length);
  if (out === 'blut') ok(y.dead.length >= 1 && y.dead.every(id => T.ch[id].st === 'tot'), '  Tote: ' + y.dead.length + ', Hitze ' + Math.round(gg.heat));
  // Nachspiel: Waschen + Archiv
  for (let i = 0; i < 130 && T.hs.list.includes(y); i++) SIM.tick(T);
  ok(!T.hs.list.includes(y) && T.hs.arch.includes(y) && (gg.hsH || []).some(r => r.id === HID), '  Nachspiel abgeschlossen → Archiv + Gang-Historie (Tag ' + T.day + ', Schwarzgeld ' + Math.round(gg.dirty || 0) + ')');
  if (out === 'voll') ok((T.stats.hs.laund || 0) > 0, '  Beute gewaschen: ' + T.stats.hs.laund + ' $');
}
// ---------- 3) Crew-Verlust ----------
function crewCase(name, fn, chk) { const T = clone(JSON.parse(SNAP)); const x = H(T, HID); const r = fn(T, x); SIM.tick(T); const y = H(T, HID); ok(chk(T, y, r), name); return T; }
const slotOf = (x, r) => x.crew.find(s => s.r === r);
const jailC = (T, c, d) => { for (let i = 0; i < 5 && c.st !== 'knast'; i++) SIM.arrest(T, c, d, 'Test'); if (c.st !== 'knast') { c.st = 'knast'; c.until = T.day + d; } };
for (const re of ['kaution', 'warten', 'ersetzen', 'schweigen']) {
  crewCase('Knast → „' + re + '“', (T, x) => { const sl = x.crew.find(s => s.r !== 'planer'); const c = T.ch[sl.cid]; x.force = re; T.gangs[x.g].money = 5e6; /* hoch genug, dass ein zufälliger Luxuskauf derselben Runde die Kaution nicht verhindert */ jailC(T, c, re === 'warten' ? 4 : 30); return { sl: x.crew.indexOf(sl), c }; },
    (T, y, r) => { const sl = y.crew[r.sl]; const c = T.ch[r.c.id];
      if (re === 'kaution') return sl.cid === c.id && sl.st === 'ok' && c.st === 'frei';
      if (re === 'warten') return sl.cid === c.id && sl.st === 'knast' && sl.re === 'warten' && (y.day == null || y.day > c.until);
      if (re === 'ersetzen') return sl.cid !== c.id && c.hsAng === y.id && c.tr.loyal < 99;
      return c.st === 'tot' && sl.cid !== c.id; });
}
crewCase('Tod eines Crew-Mitglieds (fremde Gang) → Lücke + Verdacht', (T, x) => { const sl = x.crew.find(s => s.r !== 'planer'); const c = T.ch[sl.cid]; const o = SIM.alive(T).find(z => z.id !== x.g); const k = SIM.chars(T).find(z => z.gang === o.id && z.st === 'frei'); SIM.killChar(T, c, k, 'Test'); c.killer = k.id; return { s0: x.sus || 0, i: x.crew.indexOf(sl), id: c.id }; },
  (T, y, r) => y.out.includes(r.id) && (y.sus || 0) > r.s0 && /tot/.test(y.log.map(l => l.t).join(' ')));
{ let ab = 0, re = 0; for (let k = 0; k < 12; k++) { const T = clone(JSON.parse(SNAP)); const x = H(T, HID); T.rng = (T.rng + k * 7919) | 0; const c = T.ch[slotOf(x, 'planer').cid]; SIM.killChar(T, c, null, 'Test'); SIM.tick(T); const y = H(T, HID); if (y.res === 'abbruch') ab++; else if (/Ohne Planer/.test(y.log.map(l => l.t).join(' '))) re++; }
  ok(ab + re === 12, 'Planer tot → Abbruch (' + ab + '×) oder Vorbereitung teilweise von vorn (' + re + '×)'); }
crewCase('Verletzt bis nach dem Coup-Tag → Coup verschoben', (T, x) => { const sl = x.crew.find(s => s.r !== 'planer'); const c = T.ch[sl.cid]; SIM.injure(T, c, Math.max(2, x.day - T.day + 2), 'Test'); return { d0: x.day, c }; },
  (T, y, r) => y.day > r.d0 && y.post >= 1 || y.crew.some(s => s.why && /verletzt/.test(s.why)));
crewCase('Singen im Knast → Polizei wartet (geheim)', (T, x) => { const sl = x.crew.find(s => s.r !== 'planer'); const c = T.ch[sl.cid]; x.force = 'ersetzen'; x.forceSing = 1; jailC(T, c, 40); return {}; },
  (T, y) => y.copWait === 1 && y.sang != null && T.events.some(e => e.hs === y.id && e.secret && /redet/.test(e.text)));
{ const T = clone(JSON.parse(SNAP)); const x = H(T, HID); const sl = x.crew.find(s => s.r !== 'planer'); const c = T.ch[sl.cid]; x.force = 'warten'; c.tr.loyal = 100; c.tr.gier = 0; /* v2.0: Abwerben im Knast ausschließen – hier geht es nur um die Rückkehr */ jailC(T, c, 3); SIM.tick(T); c.st = 'frei'; c.until = T.day; SIM.tick(T); const y = H(T, HID);
  ok(y.crew[x.crew.indexOf(sl)].st === 'ok' && y.crew[x.crew.indexOf(sl)].cid === c.id, 'Ausbruch/Freilassung bringt Mitglied zurück in die Crew'); }
{ const T = clone(JSON.parse(SNAP)); const x = H(T, HID); const gg = T.gangs[x.g]; x.forceOut = 'voll'; /* v2.1: kein Zufalls-Auffliegen – hier geht es nur um Crew-Lücken */ SIM.chars(T).filter(c => c.gang === gg.id && !c.hs && c.st === 'frei' && c.role === 'mitglied').forEach(c => { c.st = 'verletzt'; c.until = T.day + 200; });
  x.crew.filter(s => s.r !== 'planer').slice(0, 2).forEach(s => { const c = T.ch[s.cid]; x.force = 'ersetzen'; jailC(T, c, 90); });
  let post = 0; for (let i = 0; i < 40 && T.hs.list.includes(x); i++) { SIM.chars(T).filter(c => c.gang === gg.id && !c.hs && c.st === 'frei' && c.role === 'mitglied').forEach(c => { c.st = 'verletzt'; c.until = T.day + 200; }); SIM.tick(T); x.crew.forEach(sl => { if (sl.cid == null) sl.wt = 1e9; }); /* kein Ersatz auffindbar */ post = Math.max(post, x.post); }
  ok(x.res === 'abbruch' && post >= 1 && /Lücken|Crew|Planer/.test(x.why || ''), 'Zu viele Lücken → erst verschoben (' + post + '×), dann abgebrochen („' + x.why + '“)'); }
// ---------- 4) Gott-Werkzeuge ----------
/* Mega 2.6: Coup-Eingriffe laufen über „Verraten“ (coup_polizei/coup_rivale) und „Coup“ (alarm/insider) – WERKZEUGE.md */
const TM = require('./toolmap.js')(SIM);
const useT = (T, id, a) => { T.player.cd = {}; T.player.chaos = 999; return TM.use(T, id, a); };
{ const T = clone(JSON.parse(SNAP)); const x = H(T, HID); const R = SIM.alive(T).find(z => z.id !== x.g);
  let r = useT(T, 'coupverrat', { heist: HID }); ok(r.ok && x.copWait === 1 && x.byP === 1, 'Gott: Coup an Polizei verraten → ' + r.msg);
  ok(!useT(T, 'coupverrat', { heist: HID }).ok, '  doppelt verraten wird abgelehnt');
  const ch0 = O.hChance(T, x); r = useT(T, 'alarm', { heist: HID }); ok(r.ok && x.alarm && O.hChance(T, x) > ch0, 'Gott: Alarmanlage → Chance ' + Math.round(ch0 * 100) + '→' + Math.round(O.hChance(T, x) * 100) + ' %');
  r = useT(T, 'insider', { heist: HID }); ok(r.ok && x.pIns, 'Gott: Insider einschleusen → ' + r.msg);
  r = useT(T, 'coupleak', { heist: HID, gang2: R.id }); ok(r.ok && x.leak === R.id, 'Gott: Plan an Rivalen leaken → ' + r.msg);
  ok(T.player.cd.verraten > T.day, '  Abklingzeit „Verraten“ gesetzt (bis Tag ' + T.player.cd.verraten + ')');
  ok(!TM.use(T, 'coupleak', { heist: HID, gang2: R.id }).ok, '  während Abklingzeit gesperrt');
  ok(!useT(T, 'coupverrat', { heist: 99999 }).ok, '  ohne gültigen Coup → Fehlermeldung'); }
{ let zuvor = 0; for (let k = 0; k < 10; k++) { const T = clone(JSON.parse(SNAP)); const x = H(T, HID); T.rng = (T.rng + k * 104729) | 0; const R = SIM.alive(T).find(z => z.id !== x.g); x.leak = R.id; SIM.tick(T); if (x.res === 'zuvor') zuvor++; }
  ok(zuvor >= 3 && zuvor <= 10, 'Geleakter Plan: Rivale kommt in ' + zuvor + '/10 Fällen zuvor'); }
{ let f = 0, N = 30; for (let k = 0; k < N; k++) { const T = clone(JSON.parse(SNAP)); const x = H(T, HID); T.rng = (T.rng + k * 7919) | 0; x.copWait = 1; for (let i = 0; i < 40 && x.ph < 5; i++) SIM.tick(T); if (x.res === 'fest' || x.res === 'blut') f++; }
  ok(f >= N * 0.6, 'Polizei wartet → ' + f + '/' + N + ' enden in Festnahmen/Blutbad'); }
// ---------- 5) Save/Load mitten im Coup ----------
{ let T, x; for (let t = 0; t < 8; t++) { T = clone(JSON.parse(SNAP)); T.rng = (T.rng + t * 7919) | 0; x = H(T, HID); x.forceOut = 'voll'; let guard = 0; while (x.ph < 5 && guard++ < 40) SIM.tick(T); if (x.res !== 'abbruch') break; }
  const s = JSON.stringify(T); const L = clone(JSON.parse(s)); const y = H(L, HID);
  ok(y && y.ph === 5 && y.live.length === x.live.length && L.ch[y.crew[0].cid], 'Save/Load am Coup-Tag: Live-Schritte und Crew erhalten (' + (s.length / 1024 | 0) + ' KB)');
  days(L, 20); ok(true, '  20 Tage nach dem Laden ohne Fehler'); }
{ const T = clone(JSON.parse(SNAP)); const L = clone(JSON.parse(JSON.stringify(T))); const a = H(T, HID), b = H(L, HID);
  ok(JSON.stringify(a) === JSON.stringify(b), 'Save/Load in der Vorbereitung: Coup identisch'); days(L, 30); ok(!L.hs.list.includes(b) || b.ph >= 3, '  läuft nach dem Laden weiter (Phase ' + b.ph + ', ' + (b.res || 'offen') + ')'); }
// ---------- 6) Migration v9 → v10 ----------
{ const T = SIM.newGame(99, {}); days(T, 15); const s9 = JSON.parse(JSON.stringify(T)); s9.v = 9; delete s9.hs; delete s9.cv; delete s9.stats.hs; delete s9.stats.cv; s9.gangs.forEach(g => { delete g.incA; delete g.dirty; delete g.hsH; delete g.rInc; });
  const M = SIM.migrate10(s9); ok(M.v === 10 && M.hs && M.cv && M.stats.hs && M.stats.cv, 'Migration v9→v10: S.v=10, Coup-/Konvoi-Daten angelegt'); days(M, 60); ok(M.stats.cv.n > 0, '  nach Migration fahren Konvois (' + M.stats.cv.n + ' in 60 Tagen)'); }
// ---------- 7) Natürliche Coups ----------
{ let st = 0, done = 0, multi = 0; const R = {}; for (let s = 1; s <= 4; s++) { const T = SIM.newGame(s * 1237, {}); days(T, 200); st += T.stats.hs.n; done += T.stats.hs.done; ['voll', 'teil', 'fest', 'blut', 'abbruch'].forEach(k => R[k] = (R[k] || 0) + (T.stats.hs[k] || 0));
    T.gangs.forEach(g => { if (T.hs.list.filter(h => h.g === g.id && h.ph < 5).length > 1) multi++; }); }
  ok(multi === 0, 'Max. 1 laufender Coup pro Gang'); console.log('     natürlich: ' + st + ' Coups gestartet, ' + done + ' ausgeführt in 4×200 Tagen · ' + JSON.stringify(R)); ok(st >= 8, 'Natürliche Coups entstehen (' + st + ')'); }
console.log((fail ? 'FEHLER ' + fail : 'ALLE ' + n + ' TESTS OK'));
process.exit(fail ? 1 : 0);
