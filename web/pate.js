/* NEON/SYNDIKAT Mega-Update (2.6, SAVE_V 24): Paten-System – Paten-Kasse, Tribut & Treue, Kontakte, Hofstaat, Besitz, 30 Paten-Werkzeuge,
   Paten-Veranstaltungen, Nemesis-Fehden, Chrom (ohne Konzern). Reine Spiellogik ohne DOM; wird von sim.js mit internen Helfern installiert (install(I)).
   Feldnamen: tmp/verbessern/mega/FELDER.md · Umsetzung: tmp/verbessern/mega/UMSETZUNG.md */
(function (root) {
'use strict';
function install(I) {
const { rnd, ri, rr, pick, clamp, log, led, gname, alive, chars, owned, strength, money$, memOk, memSet, activeWars, warBetween, addTen, tk, bio, repAdd, injure, killChar, officialOf, CATALOG } = I;
const X = {};
const PATE_COL = '#e9b44c';
const PAT = () => (I.patF ? I.patF() : null);

/* =================== 1) Paten-Kasse, Stadtfaktor =================== */
const START_CASH = 50000, SANDBOX_CASH = 9999999;
const STUFE_M = { schonen: 0.65, normal: 1, pressen: 1.7 }; /* Update 3: Schonen 0,5 → 0,65 (dazu Treue-Aufschlag und Gaben) */
const STUFE_N = { schonen: 'Schonen', normal: 'Normal', pressen: 'Auspressen' };
X.STUFE_N = STUFE_N; X.STUFE_M = STUFE_M;
function tribInit(S, g) { if (!g.trib) g.trib = { stufe: 'normal', loy: 55, due: 0, debt: 0, late: 0, abtruen: 0, since: S.day, paidTotal: 0 }; if (g.pateGrudge == null) g.pateGrudge = 0; return g.trib; }
function ensure(S) {
  const p = S.player || (S.player = {});
  if (typeof p.cash !== 'number') { p.cash = p.sandbox ? SANDBOX_CASH : START_CASH; p.spentCash = 0; }
  if ('shadow' in p) delete p.shadow; /* Schatten-Punkte entfallen (FELDER.md §1) */
  if (!S.pate) S.pate = {};
  const P = S.pate;
  if (P.cashDay == null) P.cashDay = 0; if (P.cashWeek == null) P.cashWeek = 0; if (!Array.isArray(P.hist)) P.hist = []; if (P.nextCollect == null) P.nextCollect = S.day + 1;
  if (!P.staff) P.staff = { consigliere: 0, anwalt: 0, buchhalter: 0 };
  if (!P.kontakte) P.kontakte = {};
  if (!P.besitz) P.besitz = { id: 0, items: [], cars: [], est: [] };
  if (!Array.isArray(P.data)) P.data = [];
  if (!P.ev) P.ev = { nextId: 1, active: null, hist: [], liga: { rennen: { season: 1, n: 0, tab: [] }, box: { season: 1, n: 0, tab: [] } } };
  if (!P.kosten) P.kosten = {}; if (!P.braucht) P.braucht = {};
  if (!Array.isArray(P.book)) P.book = []; if (!Array.isArray(P.week)) P.week = [];
  if (!Array.isArray(P.kopfgeld)) P.kopfgeld = [];
  if (P.gefallen == null) P.gefallen = 0;
  (S.gangs || []).forEach(g => { if (g.alive) tribInit(S, g); });
  return P;
}
X.ensure = ensure;
/* Kassenbuch: jede Bewegung der Paten-Kasse (max. 40 Zeilen) */
function cashAdd(S, n, why) { ensure(S); const p = S.player; n = Math.round(n || 0); if (!n) return 0; if (p.sandbox) { if (n > 0) p.cash += n; return n; }
  const before = p.cash; p.cash = Math.max(0, p.cash + n); const real = p.cash - before; if (real < 0) p.spentCash = (p.spentCash || 0) - real;
  const B = S.pate.book; const last = B[B.length - 1]; if (last && last.d === S.day && last.why === why) last.amt += real; else { B.push({ d: S.day, amt: real, why: why || '' }); if (B.length > 40) B.shift(); }
  return real; }
X.cashAdd = cashAdd;
X.cash = S => (S.player && typeof S.player.cash === 'number' ? S.player.cash : 0);
let SF = { S: null, d: -1, v: 1 };
function sf(S) { if (SF.S === S && SF.d === S.day) return SF.v; const L = alive(S).map(g => g.income || 0).sort((a, b) => a - b); const m = L.length ? L[Math.floor(L.length / 2)] : 20000; SF = { S, d: S.day, v: clamp(m / 20000, 0.5, 2.5) }; return SF.v; }
X.sf = sf;
const r500 = v => Math.max(0, Math.round(v / 500) * 500);
/* Aufmerksamkeit: der Tribut ist kein Lohn fürs Weglegen.
   Neue Partie startet bei 42 von 100 und fällt ohne Hofhaltung auf 0.
   Eine beantwortete Entscheidung, ein Werkzeug oder eine Veranstaltung hebt sie, höchstens um `tag` am selben Tag.
   Alte Stände mit bereits laufendem Kassenbuch starten bei 100, das ersparte Geld bleibt. */
const ACHT = { start: 42, decay: 5, floor: 0, tag: 12, hof: 8, hofCap: 58, geld: 8, fest: 10, werkMin: 8000 };
function achtEnsure(S) { const P = ensure(S); if (P.acht == null) P.acht = (S.day > 3 && (P.book || []).some(e => e.why === 'Tribut der Gangs')) ? 100 : ACHT.start; return P; }
function achtDaily(S) { const P = achtEnsure(S); if (P.achtTouched == null) { P.achtTouched = S.day - 1; return; }
  if (P.achtTouched === S.day || P.achtTouched === S.day - 1) return;
  const kon = Object.keys(P.kontakte || {}).length; const dec = Math.max(3, ACHT.decay - Math.min(2, kon));
  P.acht = Math.max(ACHT.floor, Math.round((P.acht - dec) * 10) / 10); }
function achtTouch(S, n, kind) { const P = achtEnsure(S); if (P.achtGainD !== S.day) { P.achtGainD = S.day; P.achtGain = 0; }
  let add = Math.min(Math.max(0, n || 0), Math.max(0, ACHT.tag - (P.achtGain || 0)));
  if (kind === 'hof') add = Math.min(add, Math.max(0, ACHT.hofCap - P.acht));
  if (add <= 0) return P.acht;
  P.achtGain += add; P.achtTouched = S.day; P.acht = clamp(Math.round((P.acht + add) * 10) / 10, 0, 100); return P.acht; }
X.achtTouch = (S, n, kind) => achtTouch(S, n, kind);
X.ACHT = ACHT;
X.achtInfo = S => { const P = S.pate || {}; const v = P.acht == null ? ACHT.start : P.acht; return { v, voll: v >= 99.5, leer: v <= 0, decay: ACHT.decay }; };

/* =================== 2) Tribut & Treue zum Paten =================== */
function angst(S) { const P0 = PAT(); const r = P0 && P0.favRep ? P0.favRep(S) : 0; return clamp(0.1 - r / 300, 0, 0.3); }
/* Balance-Runde 1: Tribut-Satz sinkt mit dem Stadtfaktor (6,2 % am Anfang, ~2,8 % bei sf 2,5) – sonst wächst der Tribut schneller als alle Preise */
const TRIB_RATE = 0.062;
function tribRate(S) { return TRIB_RATE / Math.sqrt(Math.max(1, sf(S) / 0.5)); }
X.tribRate = tribRate;
function tribDue(S, g, stufe) { const t = tribInit(S, g); const base = (g.income || 0) * tribRate(S) + owned(S, g.id).length * 5;
  let due = Math.max(0, Math.round(base * (0.7 + clamp(g.respect, 0, 100) / 200) * (0.85 + angst(S)) * stufeM(S, t, stufe || t.stufe) * treueM(t) * spaetM(S) / 10) * 10); if (I.mxF) { const MX = I.mxF(); if (MX && MX.tribMod) due = Math.round(due * MX.tribMod(S)); }
  const P = S.pate; const acht = P && P.acht != null ? P.acht : ACHT.start; due = Math.round(due * clamp(acht, 0, 100) / 100); return due; }
/* Update 3 (Wirtschaft): Pressen = Furcht (kurz stark), dann Tyrannei (Ertrag sinkt); Treue-Aufschlag; Spätspiel flacht ab; ignorierte Audienzen kosten dauerhaft */
function stufeM(S, t, st) { if (st !== 'pressen') return STUFE_M[st]; const dur = S.day - (t.since || 0); return dur < 25 ? STUFE_M.pressen : Math.max(1.1, STUFE_M.pressen - (dur - 25) * 0.012); }
function treueM(t) { return (t.loy >= 75 ? 1.15 : t.loy >= 60 ? 1.05 : 1) * (1 - Math.min(0.3, 0.03 * (t.ign || 0))); }
function spaetM(S) { return S.day <= 220 ? 1 : Math.max(0.8, 1 - (S.day - 220) / 1000); }
X.tribInfo = (S, g) => { const t = g && g.trib; if (!t) return null; const dur = S.day - (t.since || 0); return { treue: treueM(t), stufe: stufeM(S, t, t.stufe), tyrannei: t.stufe === 'pressen' && dur >= 25 ? 1 : 0, furcht: t.stufe === 'pressen' && dur < 25 ? 1 : 0, ign: t.ign || 0, spaet: spaetM(S) }; };
X.tribDue = tribDue;
function loyAdd(S, g, v) { if (!g || !g.trib || !v) return; g.trib.loy = clamp(Math.round((g.trib.loy + v) * 10) / 10, 0, 100); }
X.loyAdd = loyAdd;
function grudgeAdd(g, v) { if (!g) return; g.pateGrudge = clamp(Math.round(((g.pateGrudge || 0) + v) * 10) / 10, 0, 100); }
X.grudgeAdd = grudgeAdd;
function tribDaily(S) { const P = ensure(S); if (P._tribDay === S.day) return; if ((P.book || []).some(e => e.d === S.day && e.why === 'Tribut der Gangs')) { P._tribDay = S.day; return; } P._tribDay = S.day; achtDaily(S); let sum = 0;
  alive(S).forEach(g => { const t = tribInit(S, g); const due = tribDue(S, g); t.due = due;
    const furcht = t.stufe === 'pressen' && S.day - (t.since || 0) < 25; if (t.stufe === 'schonen' && t.loy < 80) loyAdd(S, g, 1); else if (t.stufe === 'pressen') loyAdd(S, g, furcht ? -0.4 : -1.3); /* Update 3: in der Furcht-Phase kuschen sie noch, danach Tyrannei */
    if (t.stufe === 'schonen') { if (S.day % 2 === 0 && g.pateGrudge > 0) grudgeAdd(g, -1); if (t.loy >= 75 && rnd(S) < 0.035) treueGabe(S, g, t); } /* Update 3: Schonen zahlt sich aus */
    if (t.stufe === 'pressen' && S.day - (t.since || 0) >= 40) { grudgeAdd(g, 0.15); if (S.day % 10 === 0) alive(S).forEach(o => { if (o.id !== g.id && o.trib && !o.trib.abtruen) loyAdd(S, o, -0.5); }); } /* Update 3: Tyrannei spricht sich herum */
    if (S.day % 5 === 0 && g.pateGrudge > 0) grudgeAdd(g, -1);
    if (S.day % 3 === 0) loyAdd(S, g, t.loy < 50 ? 0.3 : t.loy > 60 ? -0.4 : 0); /* langsame Rückkehr zur Mitte */
    if ((g.pateGrudge || 0) > 30) loyAdd(S, g, -0.2); /* Groll frisst Treue */
    if (t.abtruen) { if (t.loy >= 40 && t.late === 0) tribReturn(S, g, 'Treue wiederhergestellt'); else { P.hist.push({ d: S.day, g: g.id, amt: 0, stufe: t.stufe, late: 0, paid: 0 }); return; } }
    const reserve = Math.max(0, (g.upkeep || 0) * (furcht ? 0.3 : 1.5)); const can = Math.max(0, Math.floor(g.money - reserve)); let pay = Math.min(due, can); let late = 0; /* Update 3: in der Furcht-Phase kratzen sie auch die Reserve zusammen */
    if (pay < due) { late = 1; t.late++; t.debt += due - pay; if (!furcht) loyAdd(S, g, -1); }
    else { t.late = 0; const back = Math.min(t.debt, Math.max(0, can - due), Math.round(due * 0.5)); if (back > 0) { pay += back; t.debt -= back; } loyAdd(S, g, t.stufe === 'normal' ? (t.loy < 65 ? 0.2 : 0) : t.stufe === 'pressen' ? (furcht ? 0 : -0.6) : 0); }
    if (t.debt > 0 && S.day % 30 === 0) t.debt = Math.round(t.debt * 0.8); /* alte Schulden verjähren langsam */
    if (pay > 0) { g.money -= pay; led(S, g, 'Tribut an den Paten', -pay, true); t.paidTotal += pay; sum += pay; }
    P.hist.push({ d: S.day, g: g.id, amt: pay, stufe: t.stufe, late, paid: pay > 0 ? 1 : 0 });
    if (!t.abtruen && !furcht && t.loy < 25 && t.stufe !== 'schonen' && (t.late >= 3 || t.debt > due * 5)) tribDefect(S, g, 'schulden');
    else if (!t.abtruen && !furcht && t.loy < 20 && (t.stufe === 'pressen' || (g.pateGrudge || 0) >= 45) && rnd(S) < 0.04 + (g.pateGrudge || 0) / 1500) tribDefect(S, g, t.stufe === 'pressen' ? 'ausgepresst' : 'groll'); /* Balance-Runde 1: Ausgepresste oder grollende Gangs verweigern irgendwann */ });
  if (P.hist.length > 60) P.hist.splice(0, P.hist.length - 60);
  if (sum) cashAdd(S, sum, 'Tribut der Gangs');
  P.cashDay = sum; P.week.push(sum); if (P.week.length > 7) P.week.shift(); P.cashWeek = P.week.reduce((a, b) => a + b, 0); P.nextCollect = S.day + 1;
  S.stats.pateTrib = (S.stats.pateTrib || 0) + sum; }
function tribDefect(S, g, why) { const t = g.trib; t.abtruen = 1; t.abD = S.day; t.abWhy = why || 'schulden'; t.stufe = 'normal'; (S.stats.abtrWhy || (S.stats.abtrWhy = [])).push({ d: S.day, g: g.id, why: t.abWhy, loy: Math.round(t.loy), late: t.late, gr: Math.round(g.pateGrudge || 0) }); if (S.stats.abtrWhy.length > 30) S.stats.abtrWhy.shift(); /* Stufe zurück: Rückkehr möglich, wenn die Treue wieder wächst */ S.stats.pateAbtr = (S.stats.pateAbtr || 0) + 1;
  log(S, { text: 'Die ' + gname(g.id) + ' sagen sich vom Paten los: kein Tribut mehr, keine Befehle. Treue ' + Math.round(t.loy) + '.', type: 'intrige', color: PATE_COL, gangs: [g.id], prio: 2, v26: 'abtr' }); }
function tribReturn(S, g, why) { const t = g.trib; if (!t.abtruen) return; t.abtruen = 0; t.late = 0; t.debt = Math.round(t.debt * 0.5);
  log(S, { text: 'Die ' + gname(g.id) + ' beugen sich wieder dem Paten (' + why + ').', type: 'intrige', color: PATE_COL, gangs: [g.id], prio: 1, v26: 'abtr' }); }
X.tribReturn = tribReturn;
/* Update 3: Treue-Gabe geschonter Gangs – Ehrengeld oder ein Gefallen */
function treueGabe(S, g, t) { if (S.day - (t.gabeD || -99) < 20) return; t.gabeD = S.day; const P0 = PAT();
  if (rnd(S) < 0.4 && P0 && P0.favAdd && P0.favAdd(S, g, 1, 'Dank für die Schonung', 'treue', true)) { S.stats.treueGef = (S.stats.treueGef || 0) + 1; log(S, { text: 'Die ' + gname(g.id) + ' vergessen nicht, dass der Pate sie geschont hat: Sie schulden dir einen Gefallen.', type: 'intrige', color: PATE_COL, gangs: [g.id], prio: 0, v26: 'treue' }); return; }
  const amt = r500(Math.min(Math.max(0, g.money * 0.15), tribDue(S, g, 'normal') * 5)); if (amt < 500) return; g.money -= amt; led(S, g, 'Ehrengeld für den Paten', -amt, true); cashAdd(S, amt, 'Ehrengeld der ' + g.name); S.stats.treueGeld = (S.stats.treueGeld || 0) + amt;
  log(S, { text: 'Ehrengeld: Die ' + gname(g.id) + ' schicken dem Paten aus Dankbarkeit ' + money$(amt) + '.', type: 'intrige', color: PATE_COL, gangs: [g.id], prio: 0, v26: 'treue' }); }
/* Paten-Befehl: Tribut-Stufe setzen */
X.tribSet = (S, gid, stufe) => { ensure(S); const g = S.gangs[gid]; if (!g || !g.alive || !STUFE_M[stufe]) return { ok: false, msg: 'Unbekannte Stufe.' }; const t = tribInit(S, g); if (t.abtruen && stufe !== 'schonen') return { ok: false, msg: 'Abtrünnige Gangs zahlen nicht – nur Schonen kann sie zurückholen.' };
  if (t.stufe === stufe) return { ok: true, msg: 'Tribut der ' + g.name + ' bleibt ' + STUFE_N[stufe] + ' (heute ' + money$(tribDue(S, g)) + '). Die Uhr läuft weiter.' };
  if (t.stufe === 'pressen') { t.pressAb = S.day; t.pressDur = S.day - (t.since || 0); }
  const back = stufe === 'pressen' && t.pressAb != null && S.day - t.pressAb < 30;
  t.stufe = stufe; t.since = back ? S.day - (t.pressDur || 0) : S.day; if (stufe === 'pressen' && !back) grudgeAdd(g, 4);
  return { ok: true, msg: 'Tribut der ' + g.name + ': ' + STUFE_N[stufe] + (back ? ' – die Tyrannei läuft weiter' : '') + ' (heute ' + money$(tribDue(S, g)) + ').' }; };
X.tribPrognose = (S, days) => { ensure(S); let s = 0; alive(S).forEach(g => { if (!g.trib.abtruen) s += tribDue(S, g); }); return Math.round(s * (days || 7)); };

/* =================== 3) Kontakte, Hofstaat, Besitz =================== */
const KONTAKTE = {
  praesidium: { n: 'Mann im Präsidium', off: ['kommissar'], p: 25000, fee: 800 },
  polizeichef: { n: 'Polizeipräsident', off: ['polizeipraesident'], p: 50000, fee: 1500 },
  staatsanwalt: { n: 'Staatsanwalt', off: ['staatsanwalt'], p: 35000, fee: 1100 },
  knast: { n: 'Gefängnisdirektor', off: ['gefaengnis'], p: 30000, fee: 900 },
  steuer: { n: 'Steuerfahnderin', off: ['steuerfahnderin'], p: 28000, fee: 850 },
  presse: { n: 'Presse', off: ['journalistin'], p: 18000, fee: 600 },
  hafen: { n: 'Hafen und Zoll', off: ['hafenmeister', 'zollchef'], p: 22000, fee: 700 },
  rathaus: { n: 'Rathaus', off: ['buergermeisterin', 'stadtrat'], p: 60000, fee: 1800 },
  netrunner: { n: 'Netrunner „Glitch“', off: [], p: 30000, fee: 900 } };
X.KONTAKTE = KONTAKTE;
/* Tagesgage, die der Kauf wirklich einträgt (Stadtfaktor, auf 10 $ gerundet) */
X.kontaktFee = (S, k) => { const D = KONTAKTE[k]; return D ? Math.round(D.fee * sf(S) / 10) * 10 : 0; };
X.kontaktKauf = (S, k) => { const P = ensure(S); const D = KONTAKTE[k]; if (!D) return { ok: false, msg: 'Unbekannter Kontakt.' }; if (P.kontakte[k]) return { ok: false, msg: D.n + ' arbeitet schon für dich.' };
  const pr = r500(D.p * sf(S)); if (!S.player.sandbox && S.player.cash < pr) return { ok: false, msg: 'Paten-Kasse reicht nicht (' + money$(pr) + ').' };
  cashAdd(S, -pr, 'Kontakt: ' + D.n); P.kontakte[k] = { since: S.day, fee: X.kontaktFee(S, k) }; return { ok: true, msg: D.n + ' steht ab heute auf deiner Gehaltsliste.' }; };
X.kontaktWeg = (S, k) => { const P = ensure(S); if (!P.kontakte[k]) return { ok: false }; delete P.kontakte[k]; return { ok: true, msg: (KONTAKTE[k] || {}).n + ' ist nicht mehr dein Mann.' }; };
X.kontaktPreis = (S, k) => (KONTAKTE[k] ? r500(KONTAKTE[k].p * sf(S)) : 0);
function kontaktDaily(S) { const P = ensure(S); Object.keys(P.kontakte).forEach(k => { const K = P.kontakte[k]; const fee = K.fee || 0;
  if (S.player.sandbox) return; if (S.player.cash >= fee) cashAdd(S, -fee, 'Unterhalt der Kontakte'); else { delete P.kontakte[k]; log(S, { text: 'Die Paten-Kasse ist leer: ' + (KONTAKTE[k] || {}).n + ' arbeitet nicht mehr für dich.', type: 'spieler', color: PATE_COL, prio: 1 }); } }); }
const STAFF = { consigliere: { n: 'Consigliere', p: 40000, d: 'Empfiehlt in jeder Audienz eine Antwort.' }, anwalt: { n: 'Anwalt', p: 35000, d: 'Entdeckungsrisiko bei Polizei- und Justiz-Werkzeugen spürbar niedriger.' }, buchhalter: { n: 'Buchhalter', p: 25000, d: 'Tribut-Prognose für 7 Tage, Anteil beim Geldwaschen leicht höher.' } };
X.STAFF = STAFF;
X.staffKauf = (S, k) => { const P = ensure(S); const D = STAFF[k]; if (!D) return { ok: false, msg: 'Unbekannter Posten.' }; if (P.staff[k]) return { ok: false, msg: 'Den ' + D.n + ' hast du schon.' };
  if (!S.player.sandbox && S.player.cash < D.p) return { ok: false, msg: 'Paten-Kasse reicht nicht (' + money$(D.p) + ').' }; cashAdd(S, -D.p, 'Hofstaat: ' + D.n); P.staff[k] = 1; return { ok: true, msg: 'Dein neuer ' + D.n + ' tritt seinen Dienst an.' }; };
/* Besitz des Paten: Katalog-Keys (Luxus, Autos inkl. Flugwagen, Häuser) */
X.besitzKauf = (S, k) => { const P = ensure(S); const it = CATALOG[k]; if (!it) return { ok: false, msg: 'Unbekanntes Stück.' }; const pr = it.price;
  if (!S.player.sandbox && S.player.cash < pr) return { ok: false, msg: 'Paten-Kasse reicht nicht (' + money$(pr) + ').' };
  cashAdd(S, -pr, 'Besitz: ' + it.name); const B = P.besitz; const o = { id: ++B.id, k, d: S.day };
  if (it.cat === 'auto') { Object.assign(o, { z: 1, m: 0, f: 0, o: 0 }); B.cars.push(o); } else if (it.cat === 'haus') { B.est.push(o); } else B.items.push(o);
  const P0 = PAT(); if (P0 && P0.favRepAdd && it.price >= 250000) P0.favRepAdd(S, -1); /* Protz macht Eindruck */
  if (it.price >= 500000 && memOk(S, 'pkauf', 10)) { memSet(S, 'pkauf'); log(S, { text: 'Der Pate gönnt sich ' + it.name + ' für ' + money$(pr) + '. Die Unterwelt nimmt es zur Kenntnis.', type: 'luxus', color: PATE_COL, prio: 1 }); }
  return { ok: true, msg: it.name + ' gehört jetzt dir.', id: o.id }; };
X.besitzVerkauf = (S, id) => { const P = ensure(S); const B = P.besitz; for (const L of [B.items, B.cars, B.est]) { const i = L.findIndex(x => x.id === id); if (i >= 0) { const o = L.splice(i, 1)[0]; const it = CATALOG[o.k]; const v = Math.round((it ? it.price : 0) * (o.z != null ? o.z : 1) * 0.6); cashAdd(S, v, 'Verkauf: ' + (it ? it.name : o.k)); return { ok: true, msg: 'Verkauft für ' + money$(v) + '.' }; } } return { ok: false, msg: 'Nicht in deinem Besitz.' }; };
X.besitzWert = S => { const B = ensure(S).besitz; return [].concat(B.items, B.cars, B.est).reduce((s, o) => s + Math.round(((CATALOG[o.k] || {}).price || 0) * (o.z != null ? o.z : 1) * (1 + 0.05 * (o.tune || 0))), 0); };
function besitzDaily(S) { const B = ensure(S).besitz; if (S.day % 5) return; B.cars.forEach(o => { const it = CATALOG[o.k]; const w = it && it.dur === 'empfindlich' ? 0.006 : it && it.dur === 'robust' ? 0.0015 : 0.003; o.z = Math.max(0.2, Math.round((o.z - w) * 1000) / 1000); }); }

/* =================== 4) Die 30 Paten-Werkzeuge =================== */
/* Jede Option verweist auf die bewährte Umsetzung (old) aus sim.js/paten.js/ops.js. p = Grundpreis bei Stadtfaktor 1, kon = nötiger Kontakt */
const O = (k, n, old, p, cd, risk, fields, x) => Object.assign({ k, n, old, p, cd, risk, fields }, x || {});
const NT = [
  { id: 'spitzel', grp: 'Augen', name: 'Spitzel einschleusen', icon: 'ear', desc: 'Wahlweise ein Spitzel, der jede Nacht Geheimnisse der Gang aufdeckt, oder eine Wanze im Hauptquartier, die zeigt, was der Boss denkt.',
    opts: [O('spitzel', 'Spitzel', 'spitzel', 8000, 5, 2, ['gang']), O('wanze', 'Wanze im HQ', 'wanze', 8000, 5, 1, ['gang'])] },
  { id: 'abhoeren', grp: 'Augen', name: 'Handynetz anzapfen', icon: 'smartphone', desc: 'Zwei Tage lang hörst du alle Anführer ab: Verratspläne, geheime Pakte, laufende Intrigen.',
    opts: [O('netz', 'Alle Anführer', 'hack', 18000, 10, 1, [], { kon: 'netrunner' })] },
  { id: 'warnung', grp: 'Augen', name: 'Warnung an den Boss', icon: 'bell-ring', desc: 'Du steckst einem Boss etwas zu: Verräter entlarven, fremde Spitzel auffliegen lassen oder eine Treueprobe erzwingen. Die Gang ist dir dankbar (Treue +4).',
    opts: [O('verraeter', 'Verräter entlarven', 'vorwarnung', 5000, 4, 0, ['gang']), O('spitzel', 'Spitzel enttarnen', 'maulwurfjagd', 5000, 4, 1, ['gang']), O('treue', 'Treueprobe', 'treue', 5000, 4, 0, ['gang'])], loy: 4 },
  { id: 'geruecht', grp: 'Intrige', name: 'Gerücht streuen', icon: 'megaphone', desc: 'Wahr oder erfunden. Das Gerücht wandert über Kontakte, und die Gangs handeln nach dem, was sie glauben.',
    opts: [O('geruecht', 'Gerücht', 'geruecht', 3000, 1, 1, ['hearer', 'claim', 'subj', 'other'])] },
  { id: 'oel', grp: 'Intrige', name: 'Öl ins Feuer', icon: 'flame', desc: 'Spannung zwischen zwei Gangs +35. Läuft schon ein Krieg, eskaliert er.',
    opts: [O('oel', 'Öl ins Feuer', 'oel', 7000, 4, 1, ['gang', 'gang2'])] },
  { id: 'flagge', grp: 'Intrige', name: 'Falsche Flagge', icon: 'swords', desc: 'Ein Überfall auf eine Gang im Namen einer anderen. Fliegt er auf, wächst das Misstrauen gegen dich stark.',
    opts: [O('flagge', 'Falsche Flagge', 'flagge', 14000, 9, 3, ['victim', 'framed'])], hardFound: 1 },
  { id: 'putsch', grp: 'Intrige', name: 'Putsch anstiften', icon: 'crown', desc: 'Du flüsterst dem ehrgeizigsten Bezirkschef, dass seine Zeit gekommen ist. Wie es ausgeht, ist offen.',
    opts: [O('putsch', 'Putsch', 'putsch', 20000, 14, 2, ['gang'])] },
  { id: 'kompromat', grp: 'Intrige', name: 'Kompromat zuspielen', icon: 'file-warning', desc: 'Gang A bekommt belastendes Material über Gang B. Mit einem eigenen Datenpaket wird es billiger (4.000 $) und wirkt doppelt.',
    opts: [O('kompromat', 'Kompromat', 'kompromat', 9000, 4, 1, ['gang', 'gang2'])] },
  { id: 'bestechen', grp: 'Intrige', name: 'Anführer kaufen', icon: 'coins', desc: 'Drei Tage Frieden mit einer Ziel-Gang erzwingen, oder einen Angriff auf sie. Abtrünnige Gangs nehmen kein Geld vom Paten.',
    opts: [O('bestechen', 'Anführer kaufen', 'bestechen', 15000, 6, 2, ['gang', 'mode', 'gang2'])], abtrX: 1 },
  { id: 'verraten', grp: 'Intrige', name: 'Verraten', icon: 'message-circle-warning', desc: 'Du verrätst eine Figur, einen Konvoi oder einen Coup – an die Polizei oder an eine Rivalen-Gang. Bei „Beschattung“ folgt erst eine Woche Fotos, das bringt mehr Beweise.',
    opts: [O('figur', 'Figur an die Polizei', 'tipp', 4000, 2, 1, ['gang']), O('beschatten', 'Beschattung, dann Polizei', 'beschatten', 4000, 4, 1, ['gang', 'char']), O('konvoi_polizei', 'Konvoi an die Polizei', 'konvoitipp', 4000, 2, 1, ['convoy']),
      O('konvoi_rivale', 'Konvoi an Rivalen', 'konvoiverrat', 4000, 3, 1, ['convoy', 'gang2']), O('coup_polizei', 'Coup an die Polizei', 'coupverrat', 8000, 6, 1, ['heist']), O('coup_rivale', 'Coup an Rivalen', 'coupleak', 8000, 6, 2, ['heist', 'gang2'])] },
  { id: 'skandal', grp: 'Intrige', name: 'Skandal enthüllen', icon: 'tv', desc: 'Einen gekauften Beamten auffliegen lassen, die ganze Schmiergeldliste einer Gang veröffentlichen oder peinliche Fotos eines Anführers drucken.',
    opts: [O('beamter', 'Gekaufter Beamter', 'skandal', 10000, 7, 1, ['official']), O('liste', 'Schmiergeldliste', 'schwarzbuch', 10000, 7, 1, ['gang']), O('boss', 'Boss bloßstellen', 'paparazzi', 10000, 7, 1, ['gang'])], kon: 'presse' },
  { id: 'vermitteln', grp: 'Diplomatie', name: 'An einen Tisch bringen', icon: 'scale', desc: 'Zwei Anführer setzen sich mit dir als Vermittler zusammen. Im Krieg steigt die Chance auf Frieden stark. Möglich ist auch eine Falle: Das Treffen ist ein Hinterhalt.',
    opts: [O('tisch', 'Vermitteln', 'vermitteln', 6000, 4, 1, ['gang', 'gang2']), O('falle', 'Falle stellen', 'treffen', 14000, 4, 2, ['gang', 'gang2'])] },
  { id: 'schlichten', grp: 'Diplomatie', name: 'Schlichten', icon: 'church', desc: 'Pater Benedikt redet beiden ins Gewissen, du zahlst Blutgeld an die Familien der Toten, oder du lenkst die Polizei auf beide, bis sie zusammenrücken.',
    opts: [O('pater', 'Pater Benedikt', 'pater', 8000, 7, 0, ['gang', 'gang2']), O('blutgeld', 'Blutgeld', 'blutgeld', 18000, 7, 0, ['gang', 'gang2']), O('feind', 'Gemeinsamer Feind', 'feind', 8000, 7, 1, ['gang', 'gang2'], { kon: 'praesidium' })] },
  { id: 'abkommen', grp: 'Diplomatie', name: 'Abkommen erzwingen', icon: 'map', desc: 'Grenzvertrag (10 Tage kein Angriff), Geiseltausch (12 Tage Abkommen) oder sofortiger Waffenstillstand – mit allem, was du über beide weißt.',
    opts: [O('grenze', 'Grenzvertrag', 'grenzvertrag', 12000, 9, 0, ['gang', 'gang2']), O('geiseln', 'Geiseltausch', 'geiseln', 15000, 9, 1, ['gang', 'gang2']), O('waffenstillstand', 'Waffenstillstand', 'waffenstillstand', 25000, 12, 1, ['gang', 'gang2'])] },
  { id: 'hochzeit', grp: 'Diplomatie', name: 'Hochzeit stiften', icon: 'heart', desc: 'Zwei Familien, ein Fest: 60 Tage Familienbande. Selten wird eine rote Hochzeit daraus.',
    opts: [O('hochzeit', 'Hochzeit', 'hochzeit', 20000, 18, 1, ['gang', 'gang2'])] },
  { id: 'gipfel', grp: 'Diplomatie', name: 'Friedensgipfel', icon: 'landmark', desc: 'Alle Anführer an einem Tisch: ein Tag Waffenruhe, alle Spannungen −12, jeder Krieg wird müder. Mit Kontakt Rathaus: Respekt +2 für alle.',
    opts: [O('gipfel', 'Gipfel', 'gipfel', 30000, 16, 0, [])] },
  { id: 'geld', grp: 'Geschaefte', name: 'Geld geben', icon: 'banknote', desc: 'Das Geld kommt aus deiner Kasse: ein Zuschuss (Ehrgeiz +, Angriffslust +, Treue +), oder du übernimmst alle Schulden und Tribute der Gang an andere Gangs.',
    opts: [O('zuschuss', 'Zuschuss', 'geld', 1000, 0, 1, ['gang', 'amt'], { amts: [10000, 25000, 50000] }), O('schulden', 'Schulden übernehmen', 'schulden', 0, 7, 0, ['gang'])] },
  { id: 'waffen', grp: 'Geschaefte', name: 'Waffenlieferung', icon: 'package-open', desc: 'Eine Lieferung nach Wahl. Billige Ware (gewöhnlich/normal) oder seltene Ware – die bringt der Gang mehr Hitze und braucht Hafen und Zoll.',
    opts: [O('billig', 'Billige Ware', 'waffen', 6000, 2, 1, ['gang', 'wtyp'], { rmax: 1 }), O('selten', 'Seltene Ware', 'waffen', 15000, 2, 1, ['gang', 'wtyp'], { rmin: 2, kon: 'hafen' })] },
  { id: 'kredit', grp: 'Geschaefte', name: 'Kredit des Paten', icon: 'hand-coins', desc: 'Du leihst der Gang 30.000 $, in 10 Tagen bekommst du 42.000 $ zurück. Zahlt sie nicht, kommt dein Inkasso. Bringt dem Paten Geld.',
    opts: [O('kredit', 'Kredit', 'kredithai', 30000, 8, 0, ['gang'])] },
  { id: 'waesche', grp: 'Geschaefte', name: 'Geld waschen', icon: 'washing-machine', desc: 'Deine Waschsalons waschen die schmutzige Beute der Gang: Hitze −15, du behältst einen kleinen Anteil (mit Buchhalter etwas mehr). Bringt dem Paten Geld.',
    opts: [O('waesche', 'Geldwäsche', 'geldwaesche', 0, 6, 1, ['gang'])] },
  { id: 'steuer', grp: 'Geschaefte', name: 'Steuerfahndung', icon: 'badge-dollar-sign', desc: 'Entweder wird fast ein Drittel der Gangkasse eingefroren und Luxus gepfändet, oder ihr Hehlerring fliegt auf und die Opfer erfahren, wer sie bestohlen hat.',
    opts: [O('fahndung', 'Kasse einfrieren', 'steuer', 9000, 6, 0, ['gang']), O('hehler', 'Hehlerring', 'hehler', 9000, 6, 1, ['gang'])], kon: 'steuer' },
  { id: 'mord', grp: 'Auftraege', name: 'Mordauftrag', icon: 'crosshair', desc: 'Ein Auftragskiller nimmt eine Figur oder den Anführer ins Visier. Mit „Spur legen“ stirbt ein Bezirkschef, und die Gang verdächtigt ihren ärgsten Feind.',
    opts: [O('figur', 'Figur', 'attentat', 15000, 8, 2, ['gang', 'char']), O('anfuehrer', 'Anführer', 'ausschalten', 40000, 14, 3, ['gang']), O('spur', 'Spur legen (Bezirkschef)', 'funke', 20000, 8, 2, ['gang'])], fear: 1 },
  { id: 'kopfgeld', grp: 'Auftraege', name: 'Kopfgeld aussetzen', icon: 'target', desc: 'Das Kopfgeld zahlst du (15.000–45.000 $ plus 2.000 $). Rivalen machen Jagd, und wer trifft, kassiert Geld und Ruhm. Bleibt das Ziel 30 Tage am Leben, kommt die Hälfte zurück.',
    opts: [O('kopfgeld', 'Kopfgeld', 'kopfgeld', 2000, 6, 1, ['gang', 'amt'], { amts: [15000, 30000, 45000] })] },
  { id: 'angriff', grp: 'Auftraege', name: 'Angriff befehlen', icon: 'swords', desc: 'Gang A greift ein Grenz-Revier von Gang B an: echter Kampf, Tote, Groll, womöglich Krieg.',
    opts: [O('angriff', 'Angriff', 'angriff', 14000, 6, 2, ['gang', 'gang2'])], abtrX: 1 },
  { id: 'bandenkrieg', grp: 'Auftraege', name: 'Alle gegen einen', icon: 'users-round', desc: 'Die ganze Unterwelt gegen eine Gang: Meinung −25, Spannung +20 bei allen, und die zwei stärksten Nachbarn greifen sofort an.',
    opts: [O('bandenkrieg', 'Alle gegen einen', 'bandenkrieg', 35000, 16, 2, ['gang'])], abtrX: 1, fear: 1 },
  { id: 'anschlag', grp: 'Auftraege', name: 'Anschlag', icon: 'bomb', desc: 'Ein Brandsatz im Clubhaus (Moral und Zusammenhalt sinken) oder eine Bombe im HQ (Tote, Waffen zerstört). Der Verdacht fällt auf den ärgsten Feind.',
    opts: [O('clubhaus', 'Clubhaus-Brand', 'clubhaus', 12000, 6, 2, ['gang']), O('bombe', 'Bombe im HQ', 'bombe', 25000, 12, 3, ['gang'])], fear: 1 },
  { id: 'sabotage', grp: 'Auftraege', name: 'Sabotage', icon: 'flame-kindling', desc: 'Das wertvollste Geschäft abfackeln, die Baustelle eines Großprojekts anzünden oder Falschgeld in die Kasse schmuggeln.',
    opts: [O('geschaeft', 'Geschäft abfackeln', 'abfackeln', 10000, 6, 2, ['gang']), O('baustelle', 'Baustelle', 'projsab', 10000, 6, 1, ['gang']), O('falschgeld', 'Falschgeld', 'falschgeld', 10000, 6, 1, ['gang'])] },
  { id: 'coup', grp: 'Auftraege', name: 'Coup-Hilfe', icon: 'vault', desc: 'Bei einem laufenden Coup die Alarmanlage ausschalten oder einen Insider einschleusen – oder einer Crew den Grundriss eines fremden HQ geben (Schatz-Coup).',
    opts: [O('alarm', 'Alarm aus', 'alarm', 9000, 8, 1, ['heist']), O('insider', 'Insider', 'insider', 10000, 8, 2, ['heist']), O('grundriss', 'HQ-Grundriss', 'schatzraub', 22000, 12, 2, ['gang', 'gang2'])] },
  { id: 'polizei', grp: 'Auftraege', name: 'Polizei schicken', icon: 'siren', desc: 'Streifen im ganzen Viertel, drei Tage Straßensperren auf den Routen einer Gang, oder eine Großrazzia bei allen heißen Gangs (nur mit Polizeipräsident).',
    opts: [O('streifen', 'Streifen', 'cops', 10000, 3, 0, ['district'], { kon: 'praesidium' }), O('sperren', 'Straßensperren', 'routesperre', 7000, 4, 0, ['gang'], { kon: 'praesidium' }), O('razzia', 'Großrazzia', 'razzia', 25000, 10, 0, [], { kon: 'polizeichef' })], police: 1 },
  { id: 'justiz', grp: 'Auftraege', name: 'Justiz-Auftrag', icon: 'gavel', desc: 'Ein Häftling packt gegen den eigenen Anführer aus, oder ein bestochener Wärter lässt bis zu drei Häftlinge frei.',
    opts: [O('kronzeuge', 'Kronzeuge', 'kronzeuge', 10000, 7, 1, ['gang'], { kon: 'staatsanwalt' }), O('ausbruch', 'Ausbruch', 'ausbruch', 18000, 10, 2, ['gang'], { kon: 'knast' })], police: 1 }
];
const GRP_CAT = { Augen: 'Beobachten', Intrige: 'Intrige', Diplomatie: 'Frieden', Geschaefte: 'Geld', Auftraege: 'Gewalt' };
X.NT = NT; X.GRP_CAT = GRP_CAT;
/* Werkzeug-Objekte so aufbauen, dass die bestehende Oberfläche sie lesen kann (cat, fields, cost, cd, risk, lvl) */
function buildTools(OLD) { const out = []; NT.forEach(t => { t.opts.forEach(o => { if (t.kon && !o.kon) o.kon = t.kon; const ot = OLD.find(x => x.id === o.old); o.lvl = ot ? ot.lvl || 1 : 1; });
  const d = t.opts[0]; out.push(Object.assign(t, { cat: GRP_CAT[t.grp], fields: d.fields.slice(), cost: 0, cd: d.cd, risk: d.risk, lvl: Math.min.apply(null, t.opts.map(o => o.lvl)), price: d.p, kontakt: d.kon || null, v26: 1 })); });
  return out; }
X.buildTools = buildTools;
const OLD2NEW = {}; NT.forEach(t => t.opts.forEach(o => { if (!OLD2NEW[o.old]) OLD2NEW[o.old] = { id: t.id, opt: o.k }; }));
X.OLD2NEW = OLD2NEW;
function optOf(t, a) { if (!t) return null; return (a && a.opt && t.opts.find(o => o.k === a.opt)) || t.opts[0]; }
X.optOf = optOf;
X.toolFields = (t, a) => { const o = optOf(t, a); return o ? o.fields.slice() : []; };
function abtrOf(S, a) { const g = a && a.gang != null ? S.gangs[a.gang] : null; return g && g.trib && g.trib.abtruen ? g : null; }
function toolPrice(S, t, a) { const o = optOf(t, a); if (!o || S.player.sandbox) return 0; let p = o.p;
  if (t.id === 'kompromat' && ensure(S).data.length) p = 4000;
  let v = r500(p * sf(S));
  if (o.amts) { const amt = a && o.amts.includes(+a.amt) ? +a.amt : o.amts[0]; v = (t.id === 'kopfgeld' ? amt : amt) + r500(o.p * sf(S)); }
  if (o.k === 'schulden' && a && a.gang != null && S.gangs[a.gang]) v = debtSum(S, S.gangs[a.gang]);
  if (t.abtrX && abtrOf(S, a)) v = Math.round(v * 1.5);
  return v; }
X.toolPrice = toolPrice;
function debtSum(S, g) { let sum = 0; alive(S).forEach(o => (o.debts || []).forEach(d => { if (d.by === g.id) sum += d.amt; })); if (g.tribute) sum += g.tribute.amount * Math.max(0, g.tribute.until - S.day); return Math.round(sum); }
/* Kontakt-Prüfung: eigener Kontakt oder einlösbarer Gefallen einer Gang, die den Beamten bezahlt */
function favFor(S, kon) { const P0 = PAT(); if (!P0 || !P0.favOpen) return null; const D = KONTAKTE[kon]; if (!D) return null; const L = P0.favOpen(S);
  for (const f of L) { if (D.off.some(k => { const o = (S.officials || []).find(x => x.k === k); return o && o.owner === f.g; })) return f; } return null; }
X.favFor = favFor;
function needState(S, o) { if (!o || !o.kon) return null; const P = ensure(S); if (P.kontakte[o.kon]) return null; const f = favFor(S, o.kon); return { kon: o.kon, n: KONTAKTE[o.kon].n, fav: f ? f.id : null }; }
function toolCdOf(S, t, o) { if (S.player.sandbox) return 0; return Math.round((o ? o.cd : t.cd) * (1 + 0.25 * (S.player.exposure || 0))); }
function toolState(S, id, a) { ensure(S); const t = NT.find(x => x.id === id); const p = S.player; if (!t) return { tool: null, cost: 0, cd: 0, cdLeft: 0, reason: 'Dieses Werkzeug gibt es nicht mehr.' };
  const o = optOf(t, a); const cdLeft = Math.max(0, (p.cd[id] || 0) - S.day); const cost = toolPrice(S, t, a); const cd = toolCdOf(S, t, o); const lvl = I.level(S);
  let reason = null; const nd = needState(S, o);
  if (lvl < o.lvl) reason = 'Ab Einfluss-Stufe ' + o.lvl;
  else if (cdLeft > 0) reason = 'Abklingzeit: noch ' + cdLeft + (cdLeft === 1 ? ' Tag' : ' Tage');
  else if (nd && !(nd.fav && a && a.fav)) reason = 'Braucht Kontakt „' + nd.n + '“' + (nd.fav ? ' oder den Gefallen einer Gang (Gefallen einlösen)' : '');
  else if (!p.sandbox && cost > p.cash) reason = 'Paten-Kasse reicht nicht: ' + money$(cost) + ' nötig';
  t.price = cost; /* Anzeige: aktueller Preis */
  return { tool: t, opt: o.k, cost, cd, cdLeft, reason, need: nd, risk: o.risk }; }
X.toolState = toolState;
const RISK_P = [0, 0.03, 0.08, 0.12];
function tGangs(a) { return ['gang', 'gang2', 'victim', 'framed', 'subj'].map(f => a[f]).filter(v => v != null); }
/* Werkzeug einsetzen: Preis, Kontakt/Gefallen, Abklingzeit, Entdeckung → Misstrauen */
function useTool(S, id, a) { a = a || {}; const P = ensure(S); const st = toolState(S, id, a); if (st.reason) return { ok: false, msg: st.reason }; const t = st.tool; const o = optOf(t, a); const p = S.player; if (p.low && p.low > S.day) return { ok: false, msg: 'Du bist untergetaucht – keine Werkzeuge für ' + (p.low - S.day) + ' Tage.' };
  if (o.rmax != null || o.rmin != null) { const R = I.ARM[a.wtyp]; if (!R || (o.rmax != null && R.r > o.rmax) || (o.rmin != null && R.r < o.rmin)) { const ok = Object.keys(I.ARM).filter(k => !I.ARM[k].eq && (o.rmax == null || I.ARM[k].r <= o.rmax) && (o.rmin == null || I.ARM[k].r >= o.rmin)); a.wtyp = ok.includes(a.wtyp) ? a.wtyp : ok[0]; } }
  if (o.old === 'bestechen' && abtrOf(S, a)) return { ok: false, msg: 'Die ' + gname(a.gang) + ' sind abtrünnig – sie nehmen kein Geld vom Paten.' };
  const cost = st.cost; const cash0 = p.cash;
  const pre = toolPre(S, t, o, a, cost); if (pre && !pre.ok) return pre;
  const r = I.oldTool(S, o.old, a); if (!r || !r.ok) { return r || { ok: false, msg: 'Das hat nicht geklappt.' }; }
  if (!p.sandbox) cashAdd(S, -cost, t.name + (t.opts.length > 1 ? ' (' + o.n + ')' : ''));
  if (cost >= ACHT.werkMin) { achtTouch(S, ACHT.geld, 'geld'); if (!p.toolOn) p.toolOn = {}; tGangs(a).forEach(gi => { p.touched[gi] = S.day; p.toolOn[gi] = S.day; }); }
  else tGangs(a).forEach(gi => { if (p) p.touched[gi] = S.day; });
  toolPost(S, t, o, a, r, cost);
  if (st.need && st.need.fav && a.fav) { const P0 = PAT(); const f = P0 && P0.favById ? P0.favById(S, st.need.fav) : null; if (f && f.st === 'offen') { f.st = 'eingelöst'; f.end = S.day; f.how = 'kontakt'; f.kind = 'kontakt'; r.msg = (r.msg ? r.msg + ' ' : '') + 'Die ' + gname(f.g) + ' lösen ihren Gefallen ein: Ihr Beamter erledigt das für dich.'; } }
  const cd = toolCdOf(S, t, o); if (cd) p.cd[id] = S.day + cd;
  let rp = RISK_P[o.risk] || 0; if (t.police && P.staff.anwalt) rp *= 0.8; spurAdd(S, [1, 2, 4, 7][o.risk] || 1, t.name); /* Update 3/Phase 2: Spur steigt mit jedem Werkzeug */
  if (rp && rnd(S) < rp) { found(S, tGangs(a), t.hardFound ? 2 : 1, t.name); r.msg = (r.msg ? r.msg + ' ' : '') + 'Jemand hat dich gesehen – das Misstrauen der Gangs wächst (längere Abklingzeiten).'; }
  if (t.loy) tGangs(a).slice(0, 1).forEach(gi => loyAdd(S, S.gangs[gi], t.loy));
  if (t.fear) tGangs(a).slice(0, 1).forEach(gi => { const g = S.gangs[gi]; if (g && g.trib && g.trib.abtruen) loyAdd(S, g, 6); });
  p.used = p.used || {}; p.used[id] = (p.used[id] || 0) + 1; S.stats.pateTools = (S.stats.pateTools || 0) + 1;
  r.cost = p.sandbox ? 0 : cash0 - p.cash; return r; }
X.useTool = useTool;
/* Entdeckung einer Paten-Manipulation: Misstrauen (S.player.exposure 0–3) + Treue/Groll der Betroffenen */
function found(S, gids, n, what) { for (let i = 0; i < (n || 1); i++) I.expose(S); spurAdd(S, 15 * (n || 1)); (gids || []).forEach(gi => { const g = S.gangs[gi]; if (g && g.alive) { tribInit(S, g); loyAdd(S, g, -5); grudgeAdd(g, 10); } }); S.stats.pateFound = (S.stats.pateFound || 0) + 1;
  if (what && memOk(S, 'pfound', 3)) { memSet(S, 'pfound'); log(S, { text: 'Es spricht sich herum: Hinter „' + what + '“ steckt der Pate. Das Misstrauen der Gangs wächst.', type: 'spieler', color: '#ff3ea5', gangs: gids || [], prio: 1 }); } }
X.found = found;
/* Update 3: Spur (S.player.spur 0–100) – jede Paten-Tat hinterlässt Spuren, die langsam verwehen. Ab 35/65/90 steigt das Misstrauen (S.player.exposure 1/2/3). */
function spurAdd(S, v, why) { const p = S.player; if (!v) return; const o = p.spur || 0; p.spur = clamp(o + v, 0, 100); const lv = p.spur >= 90 ? 3 : p.spur >= 65 ? 2 : p.spur >= 35 ? 1 : 0; if (lv > (p.exposure || 0)) { while ((p.exposure || 0) < lv) I.expose(S); S.stats.spurUp = (S.stats.spurUp || 0) + 1; }
  if (I.mxF) { const MX = I.mxF(); if (MX && MX.ensure) { const M = MX.ensure(S); if (M && M.spur && why) { M.spur.q.push({ d: S.day, t: why, v }); if (M.spur.q.length > 8) M.spur.q.shift(); }
    if (p.spur >= 50 && o < 50 && I.memOk(S, 'spur50', 20)) { I.memSet(S, 'spur50'); I.log(S, { text: 'Spur des Paten: Die Gerüchte verdichten sich. Vorsicht – ab achtzig wird es ungemütlich.', type: 'spieler', color: '#e9b44c', prio: 1, m2: 'spur' }); }
    if (p.spur >= 80 && o < 80 && I.memOk(S, 'spur80', 20)) { I.memSet(S, 'spur80'); I.log(S, { text: 'Spur des Paten: Die Stadt kennt deinen Namen. Eine Krise ist greifbar nah.', type: 'spieler', color: '#e9b44c', prio: 1, m2: 'spur' }); }
    if (p.spur >= 100 && M && !M.krise && !(M.spur.cdKrise > S.day) && MX.daily) { /* Krise beim nächsten daily */ M.spur._fire = 1; }
  } }
}
X.spurAdd = spurAdd;
function spurDaily(S) { if (I.mxF && I.mxF()) return; /* Phase 2: Abbau + Neid + Krise in macht.js */ const p = S.player; if (p.spur > 0) p.spur = Math.max(0, Math.round((p.spur - (p.spur > 60 ? 1.4 : 1)) * 10) / 10); }
X.spurInfo = S => { const v = S.player.spur || 0; return { v: Math.round(v), lvl: v >= 90 ? 3 : v >= 65 ? 2 : v >= 35 ? 1 : 0, txt: v >= 90 ? 'Die Stadt kennt deinen Namen' : v >= 65 ? 'Man redet über dich' : v >= 35 ? 'Erste Gerüchte' : v >= 10 ? 'Kaum Spuren' : 'Unsichtbar' }; };
/* Update 3: Horten großer Summen weckt Neid und Aufmerksamkeit – Schwelle ~1,2 Mio × Stadtfaktor (≈3 Mio spät) */
X.hortSchwelle = S => Math.round(1200000 * sf(S) / 10000) * 10000;
function hortDaily(S) { const p = S.player; if (p.sandbox) return; const H = X.hortSchwelle(S); const ex = (p.cash || 0) - H; if (ex <= 0) { p.hort = 0; return; } p.hort = (p.hort || 0) + 1;
  const cost = Math.round(ex * 0.0035 / 10) * 10; if (cost > 0) { cashAdd(S, -cost, 'Diskretion: verstecktes Geld'); S.stats.hortCost = (S.stats.hortCost || 0) + cost; }
  if (p.hort % 5 === 0) { spurAdd(S, 1 + Math.min(3, ex / H)); alive(S).forEach(g => { if (g.trib && !g.trib.abtruen) grudgeAdd(g, 0.4); }); }
  if (p.hort === 15 && memOk(S, 'hort', 60)) { memSet(S, 'hort'); log(S, { text: 'In der Unterwelt wird gemunkelt, der Pate sitze auf einem Berg Geld. Neid macht sich breit – und Fragen.', type: 'intrige', color: PATE_COL, gangs: [], prio: 1, v26: 'hort' }); } }
function toolPre(S, t, o, a, cost) {
  if (o.k === 'schulden' && a.gang != null && S.gangs[a.gang]) { if (!S.player.sandbox && S.player.cash < cost) return { ok: false, msg: 'Paten-Kasse reicht nicht.' }; }
  return null; }
function toolPost(S, t, o, a, r, cost) { const g = a.gang != null ? S.gangs[a.gang] : null;
  if (o.old === 'geld' && g) { const amt = o.amts.includes(+a.amt) ? +a.amt : o.amts[0]; const extra = amt - 10000; if (extra) { g.money += extra; led(S, g, 'Zuschuss des Paten', extra); } loyAdd(S, g, amt >= 50000 ? 8 : amt >= 25000 ? 5 : 3); r.msg = money$(amt) + ' aus der Paten-Kasse für die ' + gname(g.id) + '. Treue steigt.'; }
  if (o.old === 'schulden' && g) loyAdd(S, g, 6);
  if (o.old === 'kredithai' && g) { g.loan = Object.assign(g.loan || {}, { pate: 1 }); r.msg = 'Die ' + gname(g.id) + ' bekommen 30.000 $ aus deiner Kasse – Tag ' + g.loan.due + ' sind 42.000 $ fällig.'; }
  if (o.old === 'geldwaesche' && g && a._dirty > 0) { const share = Math.round(a._dirty * (ensure(S).staff.buchhalter ? 0.2 : 0.15)); const back = Math.min(share, Math.max(0, g.money)); g.money -= back; led(S, g, 'Anteil des Paten (Geldwäsche)', -back, true); cashAdd(S, back, 'Geldwäsche-Anteil'); r.msg += ' Dein Anteil: ' + money$(back) + '.'; }
  if (o.old === 'kompromat' && ensure(S).data.length) { const d = S.pate.data.shift(); const P0 = PAT(); if (P0 && P0.kompAdd && g && a.gang2 != null) P0.kompAdd(S, g, a.gang2, 'Datenpaket des Paten', true); r.msg += ' Dein Datenpaket (Stufe ' + d.tier + ') macht es doppelt wirksam.'; }
  if (o.old === 'kopfgeld') { const tgtId = r.tgt != null ? r.tgt : null; const amt = o.amts.includes(+a.amt) ? +a.amt : o.amts[0]; if (tgtId != null) ensure(S).kopfgeld.push({ c: tgtId, amt, d: S.day, until: S.day + 30 }); }
  if (o.old === 'gipfel' && ensure(S).kontakte.rathaus) alive(S).forEach(x => { x.respect = clamp(x.respect + 2, 0, 100); });
}
/* Kopfgeld: Auszahlung an den Jäger, sonst halbe Rückzahlung */
function kopfDaily(S) { const P = ensure(S); P.kopfgeld = P.kopfgeld.filter(k => { const c = S.ch[k.c]; if (!c) return false;
  if (c.st === 'tot') { const kl = c.killer != null ? S.ch[c.killer] : null; const kg = kl && kl.gang >= 0 ? S.gangs[kl.gang] : null; if (kg && kg.alive && kg.id !== c.gang) { kg.money += k.amt; led(S, kg, 'Kopfgeld des Paten', k.amt); repAdd(S, kl, 25, 'Kopfgeld kassiert'); loyAdd(S, kg, 4);
      log(S, { text: '„' + kl.nick + '“ (' + gname(kg.id) + ') kassiert das Kopfgeld des Paten auf „' + c.nick + '“: ' + money$(k.amt) + '.', type: 'rache', color: PATE_COL, gangs: [kg.id], cid: kl.id, prio: 1 }); } return false; }
  if (S.day >= k.until) { cashAdd(S, Math.round(k.amt / 2), 'Kopfgeld verfallen (Hälfte zurück)'); return false; } return true; }); }
/* Kredit an den Paten zurück (aus sim.js loanDue) */
X.loanPaid = (S, g, amt) => { if (amt > 0) cashAdd(S, amt, 'Kredit-Rückzahlung (' + g.name + ')'); if (amt <= 0) return; loyAdd(S, g, -2); };
/* Hinweise der Oberfläche: alte Vorschläge auf neue Werkzeuge abbilden */
X.mapHint = (S, h) => { const m = OLD2NEW[h.id]; if (!m) return null; const a = Object.assign({ opt: m.opt }, h.args || {}); const st = toolState(S, m.id, a); if (st.reason) return null; return { id: m.id, cat: st.tool.cat, grp: st.tool.grp, args: a, t: h.t, pr: h.pr }; };
/* Preise und Sperren für die Oberfläche (S.pate.kosten / S.pate.braucht) */
function uiSync(S) { const P = ensure(S); NT.forEach(t => { P.kosten[t.id] = toolPrice(S, t, null); t.price = P.kosten[t.id]; const nd = needState(S, t.opts[0]); P.braucht[t.id] = nd ? { kontakt: nd.kon, gefallen: nd.fav ? 1 : 0 } : null; });
  const P0 = PAT(); P.gefallen = P0 && P0.favOpen ? P0.favOpen(S).length : 0; }
X.uiSync = uiSync;

/* =================== 5) Audienzen =================== */
X.audIgnored = (S, d) => { const g = d && d.ctx && d.ctx.g != null ? S.gangs[d.ctx.g] : null; if (!g || !g.alive) return; tribInit(S, g); grudgeAdd(g, 8); loyAdd(S, g, -4); g.trib.ign = Math.min(10, (g.trib.ign || 0) + 1); /* Update 3: dauerhafter Malus, je ignorierter Audienz etwas weniger Tribut (gedeckelt) */ S.stats.audIgn = (S.stats.audIgn || 0) + 1;
  if (memOk(S, 'audign' + g.id, 6)) { memSet(S, 'audign' + g.id); log(S, { text: 'Der Bittsteller der ' + gname(g.id) + ' wartet vergeblich auf den Paten und geht zornig. Treue −4.', type: 'intrige', color: PATE_COL, gangs: [g.id], prio: 0, v26: 'aud' }); } };
X.audAnswered = (S, d) => { const g = d && d.ctx && d.ctx.g != null ? S.gangs[d.ctx.g] : null; if (!g || !g.alive) return; tribInit(S, g); loyAdd(S, g, 1.5); if (!g.trib.abtruen && rnd(S) < 0.7) { const amt = r500(Math.min(Math.max(0, g.money * 0.25), tribDue(S, g, 'normal') * 10)); if (amt >= 500) { g.money -= amt; led(S, g, 'Dank für die Audienz', -amt, true); cashAdd(S, amt, 'Dank der ' + g.name + ' (Audienz)'); S.stats.audDank = (S.stats.audDank || 0) + amt; } } /* Update 3: Wer zuhört, wird bedacht */ if (g.trib.abtruen && g.trib.loy >= 35) tribReturn(S, g, 'Audienz beim Paten'); };
/* Geldflüsse aus Audienzen und Gefallen laufen über die Paten-Kasse (Hook in sim.js led) */
X.ledHook = (S, g, why, amt) => { if (!S.pate || typeof why !== 'string' || !amt) return;
  if (why === 'Gefallen an den Paten' && amt < 0) cashAdd(S, -amt, 'Gefallen der ' + g.name);
  else if (why.indexOf('Paten-Audienz') === 0) { if (amt > 0) cashAdd(S, -amt, 'Audienz: Geld an die ' + g.name); else cashAdd(S, -amt, 'Audienz: Zahlung der ' + g.name); }
  else if (why === 'Kredithai zurückgezahlt' || why === 'Kredithai (Teilzahlung)') X.loanPaid(S, g, -amt); };
X.missionPay = (S, m) => { const v = Math.round((m.reward || 50) * 250 * sf(S) / 500) * 500; cashAdd(S, v, 'Auftrag erledigt'); return v; };

/* =================== 6) Paten-Veranstaltungen (FELDER §8) =================== */
/* Daten: Typen, Eingriffs-Momente (2–3 pro Abend), Strecken, Wetter. Hooks: X.evHook('set'|'rsvp'|'result', fn(S, e)) */
const EV_T = {
  rennen: { n: 'Rennen', base: 12000, min: 2, max: 8, ic: 'car', col: '#22d3ee', liga: 'rennen' },
  gala: { n: 'Gala', base: 25000, min: 3, max: 10, ic: 'crown', col: '#ffc23d' },
  box: { n: 'Boxkampf', base: 10000, min: 2, max: 8, ic: 'trophy', col: '#ff2e55', liga: 'box' },
  auktion: { n: 'Nachtauktion', base: 8000, min: 2, max: 10, ic: 'gavel', col: '#c084fc' } };
X.EV_T = EV_T;
/* Eingriffe – Reihenfolge = VER_EINGRIFF in ui.js. e: Kurzwirkung; risk: Entdeckungs-Chance; p: Kosten × Stadtfaktor; mal: Malus auf den Favoriten */
const EV_MOM = {
  rennen: { labels: ['Start', 'Hafenkurve', 'Zielgerade'], ch: [{ l: 'Fahrer schmieren', e: 'Ein Favorit fährt plötzlich vorsichtig.', art: 'schmieren', risk: 0.12, p: 3000, mal: 16 }, { l: 'Nagelband legen', e: 'Ein Wagen schlingert in die Leitplanke.', art: 'nagel', risk: 0.22, p: 1000, mal: 32, hurt: 0.35 }, { l: 'Laufen lassen', e: 'Saubere Sache.' }] },
  gala: { labels: ['Empfang', 'Dinner', 'Mitternacht'], ch: [{ l: 'Gerücht flüstern', e: 'Zwischen zwei Tischen kühlt die Stimmung ab.', art: 'geruecht', risk: 0.1, ten: 10 }, { l: 'Champagner aufs Haus', e: 'Alle Gäste heben das Glas auf den Paten.', art: 'champ', p: 5000, loy: 2 }, { l: 'Zusehen', e: 'Du beobachtest.' }] },
  box: { labels: ['Runde 1', 'Runde 5', 'Letzte Runde'], ch: [{ l: 'Handschuh präparieren', e: 'Ein Schlag mit Blei im Handschuh.', art: 'handschuh', risk: 0.18, p: 1500, mal: 26, hurt: 0.25 }, { l: 'Ringrichter bestechen', e: 'Der Ringrichter zählt langsamer – für einen.', art: 'richter', risk: 0.1, p: 4000, mal: 15 }, { l: 'Ehrlich lassen', e: 'Fairer Kampf.' }] },
  auktion: { labels: ['Erstes Gebot', 'Bieterkampf', 'Zuschlag'], ch: [{ l: 'Mitbieter anheizen', e: 'Ein Strohmann treibt den Preis.', art: 'anheizen', risk: 0.1, mul: 1.3 }, { l: 'Los zurückziehen', e: 'Das Los geht zurück in die Paten-Sammlung.', art: 'zurueck', loy: -2 }, { l: 'Hammer fallen lassen', e: 'Verkauft.' }] } };
X.EV_MOM = EV_MOM;
const ROUTE_Q = { Hafenviertel: 'hafen', 'Industriegürtel': 'industrie', 'Neon-Meile': 'stadt', Finanzviertel: 'stadt', Altstadt: 'altstadt' };
const ROUTE_N = { hafen: 'Hafenkurs', industrie: 'Industrie-Schleife', stadt: 'Neon-Boulevard', altstadt: 'Kopfstein-Gassen', wueste: 'Wüstenpiste' };
/* Strecken-Eignung je Fahrzeugklasse (0–1) */
const ROUTE_FIT = { hafen: { Muscle: 0.9, Tuner: 0.8, Sport: 0.7, Supersport: 0.6, Pickup: 0.7, Motorrad: 0.8, 'Wüste': 0.6 }, industrie: { Pickup: 0.9, SUV: 0.8, Muscle: 0.8, 'Wüste': 0.8, Truck: 0.7, Tuner: 0.6 },
  stadt: { Supersport: 1, Sport: 0.9, Tuner: 0.9, Luxus: 0.7, Motorrad: 0.9, Flugwagen: 0.9 }, altstadt: { Motorrad: 1, Roller: 0.8, Tuner: 0.8, Oldtimer: 0.7, Alltag: 0.7, Fahrrad: 0.6 }, wueste: { 'Wüste': 1, Pickup: 0.9, SUV: 0.8, Panzer: 0.6 } };
const WX_FIT = { regen: { SUV: 0.9, Pickup: 0.8, 'Wüste': 0.8, Supersport: 0.35, Sport: 0.5, Motorrad: 0.3, Roller: 0.3, Fahrrad: 0.2 }, nebel: { Oldtimer: 0.7, Alltag: 0.7, Supersport: 0.5 }, gewitter: { Panzer: 0.9, SUV: 0.8, Motorrad: 0.2, Flugwagen: 0.3 }, smog: { Flugwagen: 0.6 }, klar: {} };
const EVH = { set: [], rsvp: [], result: [] };
X.evHook = (k, fn) => { if (EVH[k] && typeof fn === 'function') EVH[k].push(fn); };
const evFire = (k, S, e) => EVH[k].forEach(fn => { try { fn(S, e); } catch (x) { } });
function evS(S) { return ensure(S).ev; }
function evGang(S, gid) { const g = S.gangs[gid]; return g && g.alive ? g : null; }
function evCost(S, typ, prize, n) { const T = EV_T[typ]; return Math.round((T.base * sf(S) + (prize && prize.amt || 0) + n * 1500 * sf(S)) / 500) * 500; }
X.evCost = (S, a) => { a = a || {}; return EV_T[a.typ] ? evCost(S, a.typ, a.prize, (a.invited || []).length) : 0; };
function rsvpP(S, g, e) { const t = tribInit(S, g); let p = 0.25 + t.loy / 200 + clamp(g.respect, 0, 100) / 300 - (t.abtruen ? 0.6 : 0) - (g.pateGrudge || 0) / 400;
  p += clamp((e.prize && e.prize.amt || 0) / (100000 * sf(S)), 0, 1) * 0.2; if (e.typ === 'gala') p += 0.1;
  if (e.invited.some(o => o !== g.id && warBetween && warBetween(S, g.id, o))) p -= e.typ === 'gala' ? 0.25 : 0.05; /* Kriegsgegner meiden die Gala, beim Rennen reizt es eher */
  return clamp(p, 0.05, 0.95); }
X.rsvpP = (S, gid, e) => { const g = evGang(S, gid); return g ? rsvpP(S, g, e || { invited: [], prize: {} }) : 0; };
function freeOf(S, gid) { return chars(S).filter(c => c.gang === gid && c.st === 'frei'); }
function bestCarOf(c) { return (c.items || []).filter(k => CATALOG[k] && CATALOG[k].cat === 'auto').sort((x, y) => (CATALOG[y].spd || 0) - (CATALOG[x].spd || 0))[0] || null; }
/* Champion einer Gang wählen */
function champOf(S, e, gid) { const L = freeOf(S, gid).filter(c => c.role !== 'boss'); const all = L.length ? L : freeOf(S, gid); if (!all.length) return null;
  if (e.typ === 'rennen') { const sp = c => { const k = bestCarOf(c); return k ? (I.carSpdK ? I.carSpdK(c, k) : CATALOG[k].spd) : 0; }; const sc = c => Math.max(sp(c), 60) + (c.rl === 'fahrer' ? 25 + 5 * (c.rr || 0) : 0); const c = all.slice().sort((a, b) => sc(b) - sc(a))[0];
    const own = bestCarOf(c); const lk = I.loanerKey ? I.loanerKey() : null; return own && (sp(c) >= 60 || !lk) ? { c, k: own } : { c, k: lk, loan: 1 }; }
  if (e.typ === 'box') { const sc = c => (c.tr.grausam || 50) + (c.rl === 'vollstrecker' ? 25 + 5 * (c.rr || 0) : 0) + Math.min(20, (c.kills || 0) * 2) - (c.wounds || 0) * 2; return { c: all.slice().sort((a, b) => sc(b) - sc(a))[0] }; }
  const b = all.find(c => c.role === 'boss') || all.slice().sort((a, b2) => (b2.tr.charisma || 0) - (a.tr.charisma || 0))[0]; return { c: b }; }
function clsOf(k) { const it = CATALOG[k]; return it ? (it.cls || 'Alltag') : 'Alltag'; }
/* Vor-Wertung 0–100 ohne Zufall: daraus Form + Quote für die Oberfläche */
function preScore(S, e, a) { const c = S.ch[a.cid]; if (!c) return 0; const g = S.gangs[a.g];
  if (e.typ === 'rennen') { const k = a.k; const spd = k ? (a.loan ? CATALOG[k].spd : I.carSpdK ? I.carSpdK(c, k) : CATALOG[k].spd) : 30; const cl = clsOf(k);
    const drv = c.rl === 'fahrer' ? 60 + 10 * (c.rr || 0) : 20 + (c.tr.ehrgeiz || 50) / 5; const fit = ((ROUTE_FIT[e.route] || {})[cl] || 0.5) * 100; const wx = ((WX_FIT[e.weather] || {})[cl] || 0.7) * 100;
    const dur = k && !a.loan && c.cx && c.cx[k] && c.cx[k].z != null ? clamp(c.cx[k].z, 0.2, 1) : 1; /* Zustand des Wagens */
    return spd * 0.45 * (0.7 + 0.3 * dur) + drv * 0.2 + fit * 0.15 + wx * 0.1; }
  if (e.typ === 'box') return (c.tr.grausam || 50) * 0.35 + (c.rl === 'vollstrecker' ? 30 + 6 * (c.rr || 0) : 10) * 0.35 + Math.min(100, 40 + (c.kills || 0) * 5) * 0.2 - (c.wounds || 0) * 2;
  if (e.typ === 'gala') return (g.respect || 0) * 0.5 + (c.tr.charisma || 50) * 0.3 + (g.trib ? g.trib.loy : 50) * 0.2;
  return Math.min(100, (g.money || 0) / Math.max(1, (e.prize.amt || 10000)) * 25); }
function evAnm(S, e) { const A = []; Object.keys(e.rsvp).forEach(k => { if (e.rsvp[k] !== 'ja') return; const gid = +k; if (!evGang(S, gid)) return; const ch = champOf(S, e, gid); if (!ch || !ch.c) return; A.push({ g: gid, cid: ch.c.id, k: ch.k || null, loan: ch.loan ? 1 : 0 }); });
  A.forEach(a => { a.pre = preScore(S, e, a); }); const tot = A.reduce((s, a) => s + Math.max(5, a.pre), 0) || 1;
  A.forEach(a => { a.form = Math.round(clamp(a.pre, 5, 100)); const pw = Math.max(5, a.pre) / tot; a.quote = Math.round(clamp(0.92 / pw, 1.1, 30) * 10) / 10; const c = S.ch[a.cid]; a.nick = c ? c.nick : '?'; if (a.k) a.car = (CATALOG[a.k] || {}).name + (a.loan ? ' (Leihwagen)' : ''); });
  e.anm = A; return A; }
function evBets(S, e) { e.bets = {}; e.pot = 0; const A = e.anm || []; if (A.length < 2) return; const fav = A.slice().sort((a, b) => b.pre - a.pre)[0];
  A.forEach(a => { const g = S.gangs[a.g]; const self = rnd(S) < 0.7 || a === fav; const on = self ? a.g : fav.g; const amt = Math.round(clamp((g.money || 0) * rr(S, 0.02, 0.06), 0, 40000 * sf(S)) / 500) * 500; if (amt < 500) return;
    e.bets[a.g] = { on, amt }; g.money -= amt; led(S, g, 'Wetteinsatz (Paten-Veranstaltung)', -amt, true); e.pot += amt; }); }
X.pateEvSet = (S, a) => { a = a || {}; const E = evS(S); const T = EV_T[a.typ]; if (!T) return { err: 'Unbekannte Veranstaltung.' };
  if (E.active && ['planung', 'vorlauf', 'live'].includes(E.active.phase)) return { err: 'Es läuft schon eine Veranstaltung (' + EV_T[E.active.typ].n + ', Tag ' + E.active.at + ').' };
  const last = E.hist[E.hist.length - 1]; if (last && last.at > S.day - 4) return { err: 'Die Stadt braucht ein paar Tage Pause – nächste Veranstaltung ab Tag ' + (last.at + 4) + '.' };
  const inv = [...new Set((a.invited || []).map(Number))].filter(g => evGang(S, g)).slice(0, T.max); if (inv.length < T.min) return { err: T.n + ': mindestens ' + T.min + ' Gangs einladen.' };
  const prize = Object.assign({ art: 'geld', amt: 0 }, a.prize || {}); prize.amt = Math.max(0, Math.round(prize.amt || 0)); if (a.typ === 'auktion' && !prize.amt) prize.amt = Math.round(30000 * sf(S));
  const cost = evCost(S, a.typ, a.typ === 'auktion' ? { amt: 0 } : prize, inv.length); if (!S.player.sandbox && S.player.cash < cost) return { err: 'Zu wenig in der Paten-Kasse (' + money$(cost) + ' nötig).' };
  cashAdd(S, -cost, T.n + ' ausgerichtet'); achtTouch(S, ACHT.fest, 'geld');
  const venue = a.venue && a.venue.q ? { q: a.venue.q, x: a.venue.x, y: a.venue.y } : { q: '?' };
  const e = { id: E.nextId++, typ: a.typ, set: S.day, at: S.day + (a.days ? clamp(a.days, 1, 3) : 3), cost, venue, prize, invited: inv, rsvp: {}, bets: {}, pot: 0, pateCut: 0.15 + (ensure(S).staff.buchhalter ? 0.05 : 0), manip: [], moments: [], phase: 'vorlauf', result: null };
  inv.forEach(g => { e.rsvp[g] = 'offen'; });
  if (a.typ === 'rennen') { e.route = /Wüste|Wueste/.test(venue.q) ? 'wueste' : ROUTE_Q[venue.q] || 'stadt'; e.routeN = ROUTE_N[e.route]; e.weather = S.city && S.city.wx ? S.city.wx.k : 'klar'; }
  if (a.typ === 'auktion') { const lot = lotPick(S, prize.amt); e.lot = lot; prize.art = 'los'; prize.k = lot; }
  const M = EV_MOM[a.typ]; const n = rnd(S) < 0.5 ? 2 : 3; e.moments = M.labels.slice(0, n).map((l, i) => ({ i, label: l, choices: M.ch.map(c => ({ l: c.l, e: c.e })), picked: null }));
  E.active = e; S.stats.pateEv = (S.stats.pateEv || 0) + 1;
  log(S, { text: 'Der Pate lädt zum ' + T.n + (e.routeN ? ' (' + e.routeN + ')' : '') + ' am Tag ' + e.at + ' – eingeladen: ' + inv.map(g => '{g' + g + '}').join(', ') + '.', type: 'ruhm', color: PATE_COL, gangs: inv, prio: 1, v26: 'ev' });
  evFire('set', S, e); return { id: e.id, ok: true, cost, msg: T.n + ' angesetzt für Tag ' + e.at + '.' }; };
X.pateEvCancel = (S, id) => { const E = evS(S); const e = E.active; if (!e || (id != null && e.id !== id) || !['planung', 'vorlauf'].includes(e.phase)) return { err: 'Nichts abzusagen.' };
  Object.keys(e.bets).forEach(g => { const G = S.gangs[g]; if (G) { G.money += e.bets[g].amt; } }); cashAdd(S, Math.round(e.cost * 0.5), 'Absage (halbe Kosten zurück)');
  e.phase = 'abgebrochen'; e.invited.forEach(g => { const G = evGang(S, g); if (G && e.rsvp[g] === 'ja') loyAdd(S, G, -2); }); evArchive(S, e); return { ok: true, msg: 'Abgesagt – die Hälfte der Kosten kommt zurück.' }; };
function lotPick(S, v) { const ks = Object.keys(CATALOG).filter(k => ['uhr', 'schmuck', 'kunst', 'kristall', 'auto', 'tech'].includes(CATALOG[k].cat) && CATALOG[k].price <= v * 1.4 && CATALOG[k].price >= v * 0.4); return ks.length ? pick(S, ks) : null; }
X.pateEvPick = (S, id, mi, ci, target) => { const e = evS(S).active; if (!e || e.id !== id || !['vorlauf', 'live'].includes(e.phase)) return { err: 'Keine laufende Veranstaltung.' };
  const m = e.moments[mi]; if (!m) return { err: 'Kein solcher Moment.' }; if (m.picked != null) return { err: 'Schon entschieden.' };
  const C = EV_MOM[e.typ].ch[ci]; if (!C) return { err: 'Keine solche Wahl.' }; m.picked = ci; if (!C.art) return { ok: true, msg: C.e };
  const p = Math.round((C.p || 0) * sf(S)); if (p && !S.player.sandbox && S.player.cash < p) { m.picked = EV_MOM[e.typ].ch.length - 1; return { err: 'Zu wenig Geld für „' + C.l + '“.' }; } if (p) cashAdd(S, -p, 'Eingriff: ' + C.l);
  if (!e.anm) evAnm(S, e); const fav = (e.anm || []).slice().sort((a, b) => b.pre - a.pre); const tg = target != null ? target : fav[0] ? fav[0].g : null;
  e.manip.push({ art: C.art, target: tg, by: 'pate', risk: C.risk || 0, found: 0, mi, ci }); return { ok: true, msg: C.e }; };
/* Automatik für nicht entschiedene Momente: nichts tun (letzte Wahl) */
function evResolve(S, e) { if (e.result) return e.result; const T = EV_T[e.typ]; if (!e.anm) evAnm(S, e); e.phase = 'fertig';
  e.moments.forEach(m => { if (m.picked == null) m.picked = EV_MOM[e.typ].ch.length - 1; });
  const A = (e.anm || []).filter(a => S.ch[a.cid] && S.ch[a.cid].st !== 'tot' && evGang(S, a.g)); const notes = [];
  if (A.length < (e.typ === 'gala' ? 2 : 2)) { e.result = { ranking: A.map(a => ({ g: a.g, c: a.cid, score: 0 })), winner: A[0] ? A[0].g : null, notes: ['Zu wenige Zusagen – die Veranstaltung fällt mau aus. Die Gäste trinken und gehen.'] }; e.invited.forEach(g => { const G = evGang(S, g); if (G && e.rsvp[g] === 'ja') loyAdd(S, G, 1); }); refundBets(S, e); evArchive(S, e); return e.result; }
  const mal = {}; let mul = 1, pull = false, champ = false;
  e.manip.forEach(m => { const C = EV_MOM[e.typ].ch.find(c => c.art === m.art) || {}; if (C.mal && m.target != null) mal[m.target] = (mal[m.target] || 0) + C.mal; if (C.mul) mul *= C.mul; if (m.art === 'zurueck') pull = true; if (m.art === 'champ') champ = true;
    if (m.art === 'geruecht' && A.length >= 2) { const [x, y] = [A[0].g, A[1].g]; addTen(S, x, y, C.ten || 10); notes.push('Ein Gerücht macht die Runde: Zwischen den {g' + x + '} und den {g' + y + '} wird es kühler.'); }
    if (C.hurt && m.target != null && rnd(S) < C.hurt) { const a = A.find(z => z.g === m.target); const c = a && S.ch[a.cid]; if (c) { injure(S, c, ri(S, 4, 10), e.typ === 'rennen' ? 'Unfall beim Rennen des Paten' : 'Präparierter Handschuh'); notes.push('„' + c.nick + '“ ({g' + a.g + '}) muss verletzt aufgeben.'); } }
    if (m.risk && rnd(S) < m.risk * (1 + 0.25 * (S.player.exposure || 0))) { m.found = 1; evFound(S, e, m, notes); } });
  /* Wertung */
  let R;
  if (e.typ === 'auktion') R = auctionRun(S, e, A, mul, pull, notes);
  else { R = A.map(a => ({ g: a.g, c: a.cid, score: Math.round((a.pre * 0.9 + rnd(S) * (e.typ === 'gala' ? 25 : 12) - (mal[a.g] || 0)) * 10) / 10 })).sort((a, b) => b.score - a.score); }
  const w = R[0], wg = w ? S.gangs[w.g] : null, wc = w && w.c != null ? S.ch[w.c] : null; const lo = R.length > 1 ? R[R.length - 1] : null;
  if (e.typ === 'rennen' || e.typ === 'box') { if (wg && e.prize.amt) { wg.money += e.prize.amt; led(S, wg, 'Preisgeld (' + T.n + ' des Paten)', e.prize.amt, true); }
    if (wg) wg.respect = clamp(wg.respect + 2, 0, 100); if (lo) { const L = S.gangs[lo.g]; if (L) L.respect = clamp(L.respect - 1, 0, 100); }
    if (wc) { repAdd(S, wc, e.typ === 'rennen' ? 25 : 30, T.n + ' des Paten'); wc[e.typ === 'rennen' ? 'raceW' : 'boxW'] = (wc[e.typ === 'rennen' ? 'raceW' : 'boxW'] || 0) + 1; }
    notes.unshift((wc ? '„' + wc.nick + '“ ({g' + w.g + '})' : '{g' + w.g + '}') + ' gewinnt ' + (e.typ === 'rennen' ? 'das Rennen' + (e.routeN ? ' auf dem ' + e.routeN : '') + (e.weather && e.weather !== 'klar' ? ' (' + e.weather + ')' : '') : 'den Boxkampf') + (e.prize.amt ? ' und ' + money$(e.prize.amt) : '') + '.');
    ligaAdd(S, e, R); }
  if (e.typ === 'gala') { const don = Math.round(A.length * 3000 * sf(S)); cashAdd(S, don, 'Spenden auf der Gala'); notes.push('Spenden für die „Stiftung des Paten“: ' + money$(don) + '.');
    if (wg) { wg.respect = clamp(wg.respect + 3, 0, 100); notes.unshift('Die {g' + w.g + '} glänzen auf der Gala des Paten' + (wc ? ' – „' + wc.nick + '“ ist der Star des Abends' : '') + '.'); }
    for (let i = 0; i < A.length; i++) for (let j = i + 1; j < A.length; j++) { const r = S.rel[A[i].g] && S.rel[A[i].g][A[j].g]; if (r && !(warBetween && warBetween(S, A[i].g, A[j].g))) { r.op = clamp(r.op + 3, -100, 100); S.rel[A[j].g][A[i].g].op = clamp(S.rel[A[j].g][A[i].g].op + 3, -100, 100); } }
    const besitz = ensure(S).besitz; if ((besitz.cars || []).some(c => CATALOG[c.k] && (CATALOG[c.k].cls === 'Flugwagen' || CATALOG[c.k].ultra))) notes.push('Der Flugwagen des Paten vor dem Portal – die Gäste reden noch Tage davon.'); }
  /* Wetten: Paten-Anteil, Gewinner teilen den Rest */
  if (e.pot > 0 && w) { const cut = Math.round(e.pot * e.pateCut); cashAdd(S, cut, 'Wettanteil (' + T.n + ')'); const rest = e.pot - cut; const win = Object.keys(e.bets).filter(g => e.bets[g].on === w.g); const ws = win.reduce((s, g) => s + e.bets[g].amt, 0);
    if (ws > 0) win.forEach(g => { const G = S.gangs[g]; if (!G) return; const v = Math.round(rest * e.bets[g].amt / ws); G.money += v; led(S, G, 'Wettgewinn (Paten-Veranstaltung)', v, true); }); else cashAdd(S, rest, 'Wettpool ohne Gewinner'); notes.push('Wettpool ' + money$(e.pot) + ', Anteil des Paten ' + money$(cut) + '.'); }
  else refundBets(S, e);
  A.forEach(a => { const G = S.gangs[a.g]; if (G) loyAdd(S, G, (e.typ === 'gala' ? 3 : 2) + (champ ? 2 : 0)); });
  e.invited.forEach(g => { if (e.rsvp[g] !== 'ja') { const G = evGang(S, g); if (G) loyAdd(S, G, -0.5); } });
  e.result = { ranking: R, winner: w ? w.g : null, loser: lo ? lo.g : null, notes };
  log(S, { text: T.n + ' des Paten: ' + notes[0], type: 'ruhm', color: T.col, gangs: R.slice(0, 3).map(r => r.g), cid: wc ? wc.id : undefined, prio: 2, v26: 'ev' });
  evFire('result', S, e); evArchive(S, e); return e.result; }
function refundBets(S, e) { Object.keys(e.bets || {}).forEach(g => { const G = S.gangs[g]; if (G) { G.money += e.bets[g].amt; led(S, G, 'Wetteinsatz zurück', e.bets[g].amt, true); } }); e.pot = 0; }
function evFound(S, e, m, notes) { const g = m.target != null ? S.gangs[m.target] : null; if (I.expose) I.expose(S); if (g && g.alive) { tribInit(S, g); loyAdd(S, g, -6); grudgeAdd(g, 12); }
  e.invited.forEach(o => { const G = evGang(S, o); if (G && G !== g) loyAdd(S, G, -1.5); }); S.stats.evFound = (S.stats.evFound || 0) + 1;
  notes.push('Aufgeflogen: ' + (EV_MOM[e.typ].ch.find(c => c.art === m.art) || {}).l + ' – ' + (g ? 'die {g' + g.id + '} schäumen vor Wut' : 'die Gäste tuscheln') + '. Das Misstrauen gegen den Paten wächst.'); }
function auctionRun(S, e, A, mul, pull, notes) { const v = e.prize.amt; const it = e.lot ? CATALOG[e.lot] : null;
  const bids = A.map(a => { const g = S.gangs[a.g]; const want = rr(S, 0.6, 1.5) * (1 + (g.respect || 0) / 300); const max = Math.min((g.money || 0) * 0.35, v * want); return { g: a.g, c: a.cid, score: Math.round(Math.max(0, max)) }; }).sort((a, b) => b.score - a.score);
  if (pull || !bids[0] || bids[0].score < v * 0.5) { notes.push(pull ? 'Der Pate zieht das Los zurück. Die Bieter gehen leer aus.' : 'Kein Gebot erreicht den Mindestpreis – das Los bleibt beim Paten.'); A.forEach(a => { if (pull) { const G = S.gangs[a.g]; if (G) loyAdd(S, G, -2); } }); return bids; }
  const second = bids[1] ? bids[1].score : v * 0.5; let price = Math.round(Math.min(bids[0].score, Math.max(second * 1.05, v * 0.5)) * mul / 500) * 500; const G = S.gangs[bids[0].g]; price = Math.min(price, Math.max(0, Math.floor(G.money)));
  G.money -= price; led(S, G, 'Nachtauktion des Paten', -price, true); cashAdd(S, price, 'Auktionserlös'); const c = S.ch[bids[0].c];
  if (c && e.lot) { c.items.push(e.lot); if (it && it.rep) repAdd(S, c, it.rep, 'Ersteigert'); }
  notes.unshift('Zuschlag für die {g' + G.id + '}: ' + (it ? it.name : 'das Los') + ' für ' + money$(price) + (c ? ' – „' + c.nick + '“ nimmt es entgegen' : '') + '.'); G.respect = clamp(G.respect + 1, 0, 100); return bids; }
function ligaAdd(S, e, R) { const T = EV_T[e.typ]; if (!T.liga) return; const L = evS(S).liga[T.liga]; const pts = [5, 3, 1];
  R.forEach((r, i) => { let t = L.tab.find(x => x.g === r.g); if (!t) { t = { g: r.g, pts: 0, w: 0, l: 0 }; L.tab.push(t); } t.pts += pts[i] || 0; if (i === 0) t.w++; else t.l++; });
  L.tab.sort((a, b) => b.pts - a.pts || b.w - a.w); L.n = (L.n || 0) + 1;
  if (L.n >= 8) { const m = L.tab[0]; const g = m ? evGang(S, m.g) : null; if (g) { const best = (e.anm || []).find(a => a.g === g.id); const c = best ? S.ch[best.cid] : null; const GCH = I.gchF ? I.gchF() : null; if (GCH && GCH.award && c) GCH.award(S, g, c, T.liga === 'rennen' ? 'Liga-Meister (Rennen)' : 'Liga-Meister (Boxen)', 'Paten-Liga Saison ' + L.season, 'trophy'); g.respect = clamp(g.respect + 4, 0, 100);
      log(S, { text: 'Saison ' + L.season + ' der Paten-Liga (' + T.n + ') ist vorbei: Meister sind die {g' + g.id + '} mit ' + m.pts + ' Punkten.', type: 'ruhm', color: T.col, gangs: [g.id], prio: 2, big: true, title: 'Paten-Liga', head: g.name + ' sind Meister der Paten-Liga (' + T.n + ')', v26: 'liga' }); }
    (L.past = L.past || []).push({ season: L.season, g: m ? m.g : null, pts: m ? m.pts : 0 }); if (L.past.length > 10) L.past.shift(); L.season++; L.n = 0; L.tab = []; } }
function evArchive(S, e) { const E = evS(S); if (E.active === e) E.active = null; E.hist.push(e); if (E.hist.length > 30) E.hist.splice(0, E.hist.length - 30); }
X.pateEvResult = (S, uiE) => { const E = evS(S); const e = uiE && uiE.src ? uiE.src : uiE && uiE.id != null ? (E.active && E.active.id === uiE.id ? E.active : null) : E.active; if (!e) return null;
  if (!e.result) { if (e.phase === 'vorlauf' && S.day < e.at) return { err: 'Die Veranstaltung ist erst am Tag ' + e.at + '.' }; evResolve(S, e); }
  if (uiE && uiE !== e && e.result) uiE.res = { platz: e.result.ranking.slice(0, 3).map(r => ({ g: r.g, cid: r.c != null ? r.c : null })), lines: e.result.notes };
  return e.result; };
X.pateEvState = S => { const E = evS(S); return { active: E.active, last: E.hist[E.hist.length - 1] || null, liga: E.liga, free: (() => { const l = E.hist[E.hist.length - 1]; return l ? Math.max(S.day, l.at + 4) : S.day; })() }; };
X.evDaily = S => { const E = evS(S); const e = E.active; if (!e) return;
  if (e.phase === 'vorlauf') { e.invited.forEach(g => { if (e.rsvp[g] !== 'offen') return; const G = evGang(S, g); if (!G) { e.rsvp[g] = 'nein'; return; } const p = rsvpP(S, G, e); const last = S.day >= e.at - 1; if (rnd(S) < (last ? p : p * 0.55)) e.rsvp[g] = 'ja'; else if (last) e.rsvp[g] = 'nein'; });
    if (S.day >= e.at - 1 && !e._rs) { e._rs = 1; evAnm(S, e); evBets(S, e); const ja = e.invited.filter(g => e.rsvp[g] === 'ja');
      log(S, { text: EV_T[e.typ].n + ' des Paten morgen: ' + ja.length + ' von ' + e.invited.length + ' Gangs sagen zu' + (e.pot ? ', Wettpool ' + money$(e.pot) : '') + '.', type: 'ruhm', color: PATE_COL, gangs: ja, prio: 0, v26: 'ev' }); evFire('rsvp', S, e); }
    if (S.day >= e.at) { e.phase = 'live'; if (!e.anm) evAnm(S, e); } return; }
  if (e.phase === 'live' && S.day > e.at) evResolve(S, e); };
/* Kalender in drei Spuren (Paten-Veranstaltungen · Stadt-Events · Gang-Events/Auszeichnungen) */
X.lanes = (S, plan) => { const E = evS(S); const pate = []; if (E.active) pate.push({ k: 'pate_' + E.active.typ, n: EV_T[E.active.typ].n, d: E.active.at, in: E.active.at - S.day, id: E.active.id, phase: E.active.phase });
  E.hist.slice(-5).forEach(h => pate.push({ k: 'pate_' + h.typ, n: EV_T[h.typ].n, d: h.at, in: h.at - S.day, id: h.id, phase: h.phase, winner: h.result ? h.result.winner : null }));
  const stadt = (plan && plan.next || []).filter(x => String(x.k).indexOf('c_') === 0);
  const gang = []; alive(S).forEach(g => (g.aw || []).slice(-3).forEach(a => gang.push({ g: g.id, d: a.d, aw: a.aw, ev: a.ev, cid: a.cid }))); gang.sort((a, b) => b.d - a.d);
  return { pate, stadt, gang: gang.slice(0, 12) }; };

/* =================== 7) Nemesis-Fehden (FELDER §9) =================== */
const NEM_NICK = ['Der mit der Narbe', 'Die offene Rechnung', 'Der Schatten von gestern', 'Das alte Blut', 'Die Kugel mit Namen', 'Der Albtraum vom Hafen', 'Die Nacht am Fluss', 'Der zweite Tod', 'Das kalte Versprechen', 'Die ewige Revanche'];
function nemObj(c) { return c && c.nem && typeof c.nem === 'object' ? c.nem : null; }
X.nemObj = nemObj;
/* Update 3: Fehden-Deckel – höchstens 2 aktive je Gang, insgesamt ca. 6; bei vollem Deckel verdrängt neuer Hass den kältesten alten */
X.nemRoom = (S, v) => { const act = chars(S).filter(c => c.st !== 'tot' && c.nem && typeof c.nem === 'object' && !c.nem.end); if (act.length >= 7) return false;
  const mine = act.filter(c => c.gang === v.gang); if (mine.length < 2) return true; const cold = mine.sort((x, y) => x.nem.grudge - y.nem.grudge)[0]; if (cold.nem.grudge >= 40) return false; nemEnd(S, cold, 'verdraengt', 'Neuer Hass verdrängt den alten'); return true; };
X.nemNew = (S, v, k) => ({ id: k.id, rank: 1, nick: pick(S, NEM_NICK), grudge: 40 + ri(S, 0, 20), scar: v.scar || null, hist: [{ d: S.day, what: 'Überlebt einen Angriff von „' + k.nick + '“' }], hunt: 0, end: null, chrom: 0 });
function nemHist(n, S, what) { n.hist.push({ d: S.day, what }); if (n.hist.length > 12) n.hist.shift(); }
/* Begegnung (aus nemesisDaily in sim.js): Rang steigt, Groll wächst */
X.nemMeet = (S, a, b, what) => { [a, b].forEach(x => { const n = nemObj(x); if (!n || n.end) return; n.rank = Math.min(5, n.rank + (rnd(S) < 0.6 ? 1 : 0)); n.grudge = clamp(n.grudge + 12, 0, 100); nemHist(n, S, what); }); };
function nemEnd(S, c, how, why) { const n = nemObj(c); if (!n || n.end) return; n.end = { d: S.day, how }; n.hunt = 0; nemHist(n, S, why || how); S.stats.nemEnd = (S.stats.nemEnd || 0) + 1; }
X.nemEnd = nemEnd;
/* Pate heizt eine Fehde an (Groll +25, Jagd) oder legt sie bei (Versöhnung) – Kosten aus der Kasse */
X.nemFuelPrice = S => Math.round(8000 * sf(S) / 500) * 500; X.nemSettlePrice = S => Math.round(15000 * sf(S) / 500) * 500;
X.nemFuel = (S, cid) => { const c = S.ch[cid]; const n = nemObj(c); if (!n || n.end || c.st === 'tot') return { err: 'Keine laufende Fehde.' }; const p = X.nemFuelPrice(S); if (!S.player.sandbox && S.player.cash < p) return { err: 'Zu wenig Geld.' }; cashAdd(S, -p, 'Fehde angeheizt'); n.grudge = clamp(n.grudge + 25, 0, 100); n.hunt = 1; nemHist(n, S, 'Der Pate gießt Öl ins Feuer');
  const t = S.ch[n.id]; if (t && t.gang >= 0 && c.gang >= 0) addTen(S, c.gang, t.gang, 6); return { ok: true, msg: '„' + c.nick + '“ jagt jetzt „' + (t ? t.nick : '?') + '“.' }; };
X.nemSettle = (S, cid, why) => { const c = S.ch[cid]; const n = nemObj(c); if (!n || n.end) return { err: 'Keine laufende Fehde.' }; if (!why) { const p = X.nemSettlePrice(S); if (!S.player.sandbox && S.player.cash < p) return { err: 'Zu wenig Geld.' }; cashAdd(S, -p, 'Fehde beigelegt'); }
  const t = S.ch[n.id]; nemEnd(S, c, 'versoehnung', why ? 'Beigelegt (' + why + ')' : 'Der Pate stiftet Frieden'); if (t && nemObj(t) && nemObj(t).id === c.id) nemEnd(S, t, 'versoehnung', 'Der Pate stiftet Frieden');
  if (!why) log(S, { text: 'Der Pate beendet die Fehde „' + n.nick + '“: „' + c.nick + '“ und „' + (t ? t.nick : '?') + '“ geben sich die Hand.', type: 'intrige', color: PATE_COL, gangs: [c.gang, t ? t.gang : null].filter(x => x != null && x >= 0), prio: 1, v26: 'nem' }); return { ok: true }; };
X.fehdenTop = S => { const out = [], seen = {}; chars(S).forEach(c => { const n = nemObj(c); if (!n || n.end || c.st === 'tot') return; const t = S.ch[n.id]; if (!t || t.st === 'tot') return; const k = Math.min(c.id, t.id) + '-' + Math.max(c.id, t.id); if (seen[k]) return; seen[k] = 1;
  out.push({ a: c.id, b: t.id, rank: n.rank, hot: Math.round(n.grudge), nick: n.nick, hunt: n.hunt }); }); return out.sort((x, y) => y.rank * 20 + y.hot - (x.rank * 20 + x.hot)).slice(0, 5); };
X.nemDaily = S => { chars(S).forEach(c => { const n = nemObj(c); if (!n || n.end) return; if (c.st === 'tot') { nemEnd(S, c, 'tod', 'Gestorben'); return; } const t = S.ch[n.id]; if (!t || t.st === 'tot') { nemEnd(S, c, c._nemWin === n.id ? 'rache' : 'tod', c._nemWin === n.id ? 'Rache vollzogen' : 'Der Erzfeind ist tot'); return; }
    n.grudge = clamp(Math.round((n.grudge - (n.hunt ? 0.15 : 0.3)) * 100) / 100, 0, 100); n.hunt = n.grudge >= 70 ? 1 : n.grudge < 50 ? 0 : n.hunt; /* Update 3: Groll baut schneller ab */
    const quiet = S.day - ((n.hist && n.hist.length) ? n.hist[n.hist.length - 1].d : S.day);
    if (quiet >= 60 && n.grudge < 28) { nemEnd(S, c, 'verjaehrt', 'Lange nichts passiert – die Fehde schläft ein'); return; } /* Update 3: Verjährung */
    if (n.grudge < 32 && rnd(S) < (n.rank >= 2 ? 0.02 : 0.015)) { nemEnd(S, c, 'versoehnung', 'Die Zeit heilt'); return; } /* Update 3: auch Rang 1 kann sich versöhnen */
    /* Rückkehr mit Chrom nach schwerer Verletzung */ if (c._wd == null) c._wd = c.wounds || 0; if ((c.wounds || 0) > c._wd) { c._wd = c.wounds; if (!n.chrom && c.st !== 'tot' && rnd(S) < 0.35) { const sl = pick(S, ['reflex', 'panzer', 'neuro']); if (chromInstall(S, c, sl, 'Klinik nach der Fehde')) { n.chrom = 1; nemHist(n, S, 'Kehrt mit Chrom zurück');
      if (memOk(S, 'nemchrom', 8)) { memSet(S, 'nemchrom'); log(S, { text: '„' + c.nick + '“ (' + gname(c.gang) + ') kehrt aus der Klinik zurück – mit Chrom im Körper und nur einem Gedanken: „' + t.nick + '“.', type: 'rache', color: '#22d3ee', gangs: [c.gang], cid: c.id, prio: 1, v26: 'nem' }); } } } } });
  /* Nemesis-Audienz: höchstens alle 25 Tage */ if (S.day > 20 && rnd(S) < 0.04 && memOk(S, 'decpate_nem', 25) && I.pushDec) I.pushDec(S, 'pate_nem'); };
X.DEC = { pate_nem: { t: 'Fehde vor dem Paten', icon: 'swords', npc: 'pate', gen(S) { const F = X.fehdenTop(S).filter(f => f.rank >= 2); if (!F.length) return null; const f = F[0]; const a = S.ch[f.a], b = S.ch[f.b]; if (!a || !b || a.gang < 0 || b.gang < 0) return null;
      return { c: a.id, g: a.gang, a: a.gang, b: b.gang, cb: b.id, txt: '„' + a.nick + '“ (' + gname(a.gang) + ') kniet vor dem Paten: Die Fehde „' + f.nick + '“ mit „' + b.nick + '“ (' + gname(b.gang) + ') soll enden – so oder so.' }; },
    opts: [{ l: 'Den Segen zur Rache geben', d: 'Groll +25, Jagd beginnt. Spannung zwischen den Gangs steigt.', f(S, x) { const c = S.ch[x.c]; const n = nemObj(c); if (!n || n.end) return 'Zu spät.'; n.grudge = clamp(n.grudge + 25, 0, 100); n.hunt = 1; nemHist(n, S, 'Segen des Paten zur Rache'); addTen(S, x.a, x.b, 8); return '„' + c.nick + '“ verlässt die Audienz mit kaltem Blick.'; } },
      { l: 'Frieden befehlen', d: 'Die Fehde endet. Beide Gangs sind dem Paten etwas schuldig.', f(S, x) { X.nemSettle(S, x.c, 'Befehl des Paten'); [x.a, x.b].forEach(g => { const G = S.gangs[g]; if (G && G.trib) loyAdd(S, G, 2); }); return 'Ein Handschlag unter den Augen des Paten. Die Fehde ist vorbei.'; } },
      { l: 'Wegschicken', d: 'Nichts passiert.', def: 1, f(S, x) { const g = S.gangs[x.g]; if (g && g.trib) loyAdd(S, g, -1); return '„Geh nach Hause.“ – Die Fehde schwelt weiter.'; } }] } };

/* =================== 8) Chrom, Netrunner, Drohnen, Datenhandel (PLAN_CYBER M2–M7, ohne Konzern) =================== */
const IMPL = { reflex: { n: 'Reflex-Booster', load: 22, p: 22000 }, panzer: { n: 'Panzerhaut', load: 28, p: 28000 }, neuro: { n: 'Neuro-Link', load: 18, p: 20000 } };
X.IMPL = IMPL;
function chromOf(c) { if (!c.chrom) c.chrom = { load: 0, slots: { reflex: null, panzer: null, neuro: null }, psych: 0 }; return c.chrom; }
function chromInstall(S, c, slot, why) { const C = chromOf(c); if (!IMPL[slot] || C.slots[slot]) return false; C.slots[slot] = { k: slot, d: S.day }; C.load = clamp(C.load + IMPL[slot].load + ri(S, -4, 6), 0, 100); bio(S, c, 'Lässt sich ' + IMPL[slot].n + ' einsetzen' + (why ? ' (' + why + ')' : '') + '. Chrom-Last ' + Math.round(C.load) + '.'); S.stats.chromN = (S.stats.chromN || 0) + 1; return true; }
X.chromInstall = chromInstall;
function ripperCells(S) { return S.cells.filter(c => (c.poi && /klinik|chrom|ripper/i.test((c.poi.k || '') + ' ' + (c.poi.n || ''))) || (c.biz && /klinik|ripper/i.test(String(c.biz)))).map(c => [c.x, c.y]); }
X.ripperCells = ripperCells;
let CYN = { d: -1, n: 0 }; function cyLog(S, e) { if (CYN.d !== S.day) CYN = { d: S.day, n: 0 }; if (CYN.n >= 3) return; CYN.n++; e.v26 = 'cy'; log(S, e); } /* max. 3 Cyber-Meldungen pro Tag */
const DATA_V = [2000, 6000, 15000, 40000], DATA_N = ['gewöhnlich', 'selten', 'brisant', 'legendär'];
function armMOf(g) { return g.armM || {}; }
function deckOf(g) { const M = I.mkF ? I.mkF() : null; const o = armMOf(g); let best = 0; Object.keys(o).forEach(k => { if (!o[k]) return; const id = k.split('~')[0]; const m = M && M.MD ? M.MD[id] : null; if (m && m.deck) best = Math.max(best, m.deck); else if (id === 'deck') best = Math.max(best, 2); }); return best; }
function dronesOf(g) { const M = I.mkF ? I.mkF() : null; const o = armMOf(g); let n = 0; Object.keys(o).forEach(k => { const id = k.split('~')[0]; const m = M && M.MD ? M.MD[id] : null; if (m && m.drone) n += m.drone * (o[k] || 0); else if (id === 'libelle') n += o[k] || 0; }); return n; }
function netrunnerOf(S, g) { return chars(S).find(c => c.gang === g.id && c.rl === 'netrunner' && c.st !== 'tot') || null; }
/* Update 2: Implantat-Kits (Perk „chrom“, Modell mit slot) im Gang-Arsenal; bevorzugt der gewünschte Slot */
function chromKit(g, free, want) { const M = I.mkF ? I.mkF() : null; if (!M || !M.MD) return null; const o = armMOf(g); let best = null;
  Object.keys(o).forEach(key => { if (!(o[key] > 0)) return; const m = M.MD[key.split('~')[0]]; if (!m || m.perk !== 'chrom' || !m.slot || !IMPL[m.slot] || !free.includes(m.slot)) return; if (!best || m.slot === want) best = { key, sl: m.slot }; }); return best; }
function chromKitUse(g, key) { const o = armMOf(g); if (!(o[key] > 0)) return; o[key]--; if (o[key] <= 0) delete o[key]; if (g.arm && g.arm.tech > 0) g.arm.tech--; g.armMv = (g.armMv || 0) + 1; }
X.cyMul = g => g && g.cyK ? g.cyK : 0; /* Zusatz zum Waffen-Deckel 1,25 → max. 1,32 */
function cyWeekly(S) { const rc = ripperCells(S).length > 0; alive(S).forEach(g => { const nd = dronesOf(g); if (g.drones && nd < g.drones && (S.wars || []).some(w => !w.result && (w.a === g.id || w.b === g.id))) g.drones = Math.max(nd, g.drones - 1); else g.drones = nd;
    const mem = chars(S).filter(c => c.gang === g.id && c.st === 'frei'); const refl = mem.filter(c => c.chrom && c.chrom.slots.reflex).length; g.cyK = Math.round(Math.min(0.07, refl * 0.01 + Math.min(8, g.drones) * 0.002) * 1000) / 1000;
    /* Tech-Einkauf beim Netrunner-Händler: Cyberdeck / Drohnen-Schwarm */ const M = I.mkF ? I.mkF() : null; if (M && M.addM && M.item) { const buy = (id, why) => { const it = M.item(id); if (!it || g.money < it.price * 4) return false; M.addM(S, g, id, 1); g.money -= it.price; led(S, g, why, -it.price, true); return true; };
      if (!deckOf(g) && g.money > 60000 && rnd(S) < 0.15) buy(rnd(S) < 0.8 ? 'w26_cyberdeck_glitch_jun' : 'w26_cyberdeck_eisbrecher', 'Cyberdeck gekauft'); if (g.money > 80000 && g.drones < 12 && rnd(S) < 0.1) { if (buy(rnd(S) < 0.75 ? 'w26_drohnen_schwarm_muec' : 'w26_kampfdrohne_hornisse', 'Drohnen gekauft')) g.drones = dronesOf(g); } }
    /* Netrunner: braucht Cyberdeck; bester Hacker wird umgeschult */ const dk = deckOf(g); let nr = netrunnerOf(S, g); if (dk && !nr) { const h = mem.filter(c => c.role === 'mitglied' && (c.rl === 'hacker' || c.rl === 'anw' || !c.rl)).sort((a, b) => (b.rl === 'hacker') - (a.rl === 'hacker') || (100 - b.tr.grausam) - (100 - a.tr.grausam))[0]; if (h) { h.rl = 'netrunner'; h.rr = h.rr || 0; bio(S, h, 'Steckt sich ein Cyberdeck an und wird Netrunner der Gang.'); nr = h; } }
    if (!dk && nr && rnd(S) < 0.3) { nr.rl = 'hacker'; }
    /* Ripperdoc: reiche Gangs lassen Kader und Vollstrecker verchromen */ if (rc && g.money > 90000 && rnd(S) < 0.25) { const c = mem.filter(x => (x.role === 'kader' || x.rl === 'vollstrecker' || x.rl === 'leibwaechter') && (!x.chrom || Object.values(x.chrom.slots).some(v => !v)) && (!x.chrom || x.chrom.load < 60 || x.tr.grausam > 70)).sort((a, b) => b.rep - a.rep)[0];
      if (c) { const C = chromOf(c); const free = Object.keys(IMPL).filter(k => !C.slots[k]); const sl = c.rl === 'leibwaechter' ? (free.includes('panzer') ? 'panzer' : free[0]) : free.includes('reflex') ? 'reflex' : free[0];
        /* Update 2: Perk „chrom“ – vorhandenes Implantat-Kit mit passendem Slot wird eingesetzt, nur 5.000 $ Einbau */ const kit = chromKit(g, free, sl);
        if (kit) { if (g.money > 5000 * 3) { g.money -= 5000; led(S, g, 'Ripperdoc: Einbau ' + IMPL[kit.sl].n + ' (eigenes Kit)', -5000, true); if (chromInstall(S, c, kit.sl, 'Ripperdoc der ' + g.name + ', eigenes Kit')) chromKitUse(g, kit.key); } }
        else { const p = IMPL[sl].p + 5000; if (g.money > p * 3) { g.money -= p; led(S, g, 'Ripperdoc: ' + IMPL[sl].n, -p, true); chromInstall(S, c, sl, 'Ripperdoc der ' + g.name); } } } }
    /* Datenpakete verkaufen (Fixerin) – brisante Pakete gehen in Kopie an den Paten, wenn er einen Netrunner-Kontakt hat */ (g.data || []).forEach(dp => { if (dp.sold) return; if (rnd(S) < 0.5) { dp.sold = 1; const v = Math.round(DATA_V[dp.tier] * (0.8 + rnd(S) * 0.4)); g.money += v; led(S, g, 'Datenhandel (Fixerin)', v, true); } }); if (g.data && g.data.length > 12) g.data = g.data.filter(x => !x.sold).slice(-12); }); }
function cyHack(S, g, nr) { const tg = pick(S, alive(S).filter(o => o.id !== g.id)); if (!tg) return; const counter = netrunnerOf(S, tg); const neuro = nr.chrom && nr.chrom.slots.neuro ? 0.15 : 0; let p = 0.55 + (nr.rr || 0) * 0.1 + neuro + deckOf(g) * 0.05 - (counter ? 0.3 : 0); S.stats.hacks = (S.stats.hacks || 0) + 1;
  if (rnd(S) > p) { if (counter && rnd(S) < 0.3) { g.heat = clamp((g.heat || 0) + 4, 0, 100); } return; }
  const r = rnd(S);
  if (r < 0.3) { g.heat = clamp((g.heat || 0) - 6, 0, 100); g.camBlind = S.day + 3; }
  else if (r < 0.55) { const v = Math.round(Math.min(20000, Math.max(0, tg.money) * rr(S, 0.02, 0.05))); if (v > 0) { tg.money -= v; g.money += v; led(S, tg, 'Konto angezapft (Hack)', -v, true); led(S, g, 'Konto angezapft (Hack)', v, true); if (v >= 12000) cyLog(S, { text: 'Netzangriff: Der Netrunner der ' + gname(g.id) + ' zapft ein Konto der ' + gname(tg.id) + ' an – ' + money$(v) + ' sind weg.', type: 'intrige', color: '#22d3ee', gangs: [g.id, tg.id], prio: 0 }); } }
  else if (r < 0.7) { g.cvB = S.day + 4; /* Ampeln gekapert: Konvoi-Überfälle der Gang 4 Tage leichter */ }
  else { const tier = rnd(S) < 0.05 ? 3 : rnd(S) < 0.2 ? 2 : rnd(S) < 0.5 ? 1 : 0; const dp = { id: (S.dataId = (S.dataId || 0) + 1), tier, src: tg.id, d: S.day, sold: 0 }; (g.data = g.data || []).push(dp);
    const P = ensure(S); if (tier >= 2 && P.kontakte.netrunner) { P.data.push({ id: dp.id, tier, from: g.id, about: tg.id, d: S.day }); if (P.data.length > 20) P.data.shift(); }
    if (tier >= 2) cyLog(S, { text: 'Datenraub: Die ' + gname(g.id) + ' erbeuten ein ' + DATA_N[tier] + 'es Datenpaket über die ' + gname(tg.id) + '.', type: 'intrige', color: '#22d3ee', gangs: [g.id, tg.id], prio: tier >= 3 ? 1 : 0 }); } }
function cyPsych(S) { chars(S).forEach(c => { const C = c.chrom; if (!C) return; if (C.psych) { if (S.day >= (C.psyUntil || 0)) C.psych = 0; return; } if (c.st !== 'frei' || C.load < 60) return;
    if (rnd(S) < (C.load - 55) / 4000 * (1 + (c.tr.grausam || 50) / 200 + (c.tr.paranoia || 50) / 300)) { C.psych = 1; C.psyUntil = S.day + 3; S.stats.chromPsy = (S.stats.chromPsy || 0) + 1; const g = S.gangs[c.gang];
      const vic = chars(S).filter(x => x.st === 'frei' && x.id !== c.id && x.gang >= 0 && x.role !== 'boss' && (x.gang === c.gang || rnd(S) < 0.4)).slice(0, 40); const n = Math.min(vic.length, ri(S, 1, 3)); for (let i = 0; i < n; i++) { const v = pick(S, vic); injure(S, v, ri(S, 3, 9), 'Opfer einer Chrom-Psychose'); }
      if (g) g.heat = clamp((g.heat || 0) + 8, 0, 100);
      if (rnd(S) < 0.15) { const k = pick(S, Object.keys(C.slots).filter(s => C.slots[s])); if (k) { C.slots[k] = null; C.load = Math.max(0, C.load - IMPL[k].load); bio(S, c, 'Der Körper stößt ' + IMPL[k].n + ' ab – Notoperation in der Klinik.'); } }
      cyLog(S, { text: 'Chrom-Psychose: „' + c.nick + '“' + (c.gang >= 0 && S.gangs[c.gang] ? ' (' + gname(c.gang) + ')' : '') + ' läuft Amok – ' + (n ? (n === 1 ? 'ein Verletzter' : n + ' Verletzte') : 'zum Glück ohne Verletzte') + ', die Polizei sperrt das Viertel.', type: 'gewalt', color: '#ff2e55', gangs: c.gang >= 0 ? [c.gang] : [], cid: c.id, prio: 1 }); /* Update 3: kein {g-1} */ } else if (S.day % 10 === 0) C.load = Math.max(0, C.load - 0.5); }); }
X.cyDaily = S => { if (S.day % 7 === 3) cyWeekly(S); cyPsych(S); if (S.day % 2 === 0) alive(S).forEach(g => { const nr = netrunnerOf(S, g); if (nr && nr.st === 'frei' && rnd(S) < 0.18) cyHack(S, g, nr); }); };
/* Daten an den Paten verkaufen lassen ist Spieler-Sache: SIM.dataBuy(S, gid, dataId) */
X.dataBuy = (S, gid, id) => { const g = S.gangs[gid]; const dp = g && (g.data || []).find(x => x.id === id && !x.sold); if (!dp) return { err: 'Kein solches Paket.' }; const v = Math.round(DATA_V[dp.tier] * 1.2 * sf(S)); if (!S.player.sandbox && S.player.cash < v) return { err: 'Zu wenig Geld.' };
  cashAdd(S, -v, 'Datenpaket gekauft'); g.money += v; led(S, g, 'Datenhandel (Pate)', v, true); dp.sold = 1; ensure(S).data.push({ id: dp.id, tier: dp.tier, from: g.id, about: dp.src, d: S.day }); return { ok: true, msg: 'Datenpaket (' + DATA_N[dp.tier] + ') im Kompromat-Vorrat.' }; };

/* =================== Tagesablauf =================== */
/* =================== Update 2 (Punkt 10): Vermögen, Rang, Luxus-Unterhalt, Immobilien, Geschäfte, Aktien, Geld verbrennen =================== */
const U2N = n => money$(Math.round(n));
const RANG = [{ r: 1, n: 'Niemand', ab: 0 }, { r: 2, n: 'Strippenzieher', ab: 250000 }, { r: 3, n: 'Patron', ab: 1000000 }, { r: 4, n: 'Don', ab: 3000000 }, { r: 5, n: 'Legende', ab: 8000000 }];
X.RANG = RANG;
const luxRang = pr => pr < 100000 ? 1 : pr < 500000 ? 2 : pr < 1500000 ? 3 : pr < 4000000 ? 4 : 5;
const luxUnt = it => { const p = it.price || 0; const c = it.cat; const f = c === 'Flugwagen' || c === 'flug' ? 0.0012 : c === 'boot' ? 0.001 : c === 'haus' ? 0.0005 : ['kunst', 'schmuck', 'uhr', 'kristall'].includes(c) ? 0.0002 : 0.0008; return Math.round(p * f / 10) * 10; };
const luxCat = it => it.cat === 'auto' ? (it.cls === 'Flugwagen' ? 'flugwagen' : 'auto') : it.cat === 'haus' ? (it.price >= 800000 ? 'villa' : it.price >= 150000 ? 'haus' : 'wohnung') : it.cat === 'boot' ? 'yacht' : it.cat === 'flug' ? 'jet' : it.cat;
/* Pate-Katalog: alle Katalog-Stücke ab 50.000 $ (darunter ist es Gang-Kram) */
const PATE_LUX = {}; Object.keys(CATALOG).forEach(k => { const it = CATALOG[k]; if (!it || (it.price || 0) < 50000) return; const cls = it.cls || it.cat;
  PATE_LUX[k] = { k, n: it.name, cat: luxCat(Object.assign({}, it, { cls })), preis: it.price, price: it.price, ultra: it.ultra ? 1 : 0, tier: it.tier || null, unterhalt: luxUnt(Object.assign({}, it, { cat: cls })), ruf: Math.max(1, Math.round(Math.sqrt(it.price / 50000))), rang: luxRang(it.price), d: it.d || '' }; const L = PATE_LUX[k]; const car = it.cat === 'auto'; L.img = car ? null : '_' + L.cat; L.bild = car ? 'img/cars/' + k + '.webp' : 'img/lux/_' + L.cat + '.webp'; });
X.PATE_LUX = PATE_LUX;
function u2ensure(S) { const P = ensure(S); if (!Array.isArray(P.immo)) P.immo = []; if (!P.markt) P.markt = { kurse: {}, depot: {}, d: -1 }; if (!Array.isArray(P.vhist)) P.vhist = []; if (P.immoId == null) P.immoId = 0; if (!P.angebote) P.angebote = { d: -99, L: [] }; if (P.rangMax == null) P.rangMax = 1; return P; }
X.u2ensure = u2ensure;
function rangOf(S, ges) { let r = RANG[0]; RANG.forEach(x => { if (ges >= x.ab) r = x; }); const P = S.pate; if (P && r.r > (P.rangMax || 1)) P.rangMax = r.r; return r; }
function immoWert(S) { return (u2ensure(S).immo).reduce((s, o) => s + o.preis + (o.gesch ? o.gesch.wert : 0), 0); }
function depotWert(S) { const M = u2ensure(S).markt; return Object.keys(M.depot).reduce((s, k) => s + (M.depot[k].n || 0) * ((M.kurse[k] || {}).kurs || 0), 0); }
X.pateVermoegen = S => { const P = u2ensure(S); const kasse = X.cash(S); const besitz = X.besitzWert(S); const iw = (P.immo).reduce((s, o) => s + o.preis, 0); const gw = (P.immo).reduce((s, o) => s + (o.gesch ? o.gesch.wert : 0), 0); const depot = Math.round(depotWert(S));
  const gesamt = kasse + besitz + iw + gw + depot; const r = rangOf(S, gesamt); const rr2 = Math.max(r.r, P.rangMax || 1); const R = RANG[rr2 - 1]; const nx = RANG[rr2] || null;
  const ertragTag = (P.immo).reduce((s, o) => { const k = immoKasse(S, o); return s + k.brutto - k.anteil; }, 0); const B = P.besitz; const unterhaltTag = [].concat(B.items, B.cars, B.est).reduce((s, o) => s + ((PATE_LUX[o.k] || {}).unterhalt || 0), 0) + (P.immo).reduce((s, o) => s + immoUnt(o), 0);
  return { kasse, besitz, immo: iw, geschaefte: gw, depot, gesamt, ertragTag: Math.round(ertragTag), unterhaltTag: Math.round(unterhaltTag), rang: rr2, rangN: R.n, naechsterRang: nx ? nx.ab : null, naechsterRangN: nx ? nx.n : null, hist: P.vhist.slice(-60) }; };
X.pateRang = S => X.pateVermoegen(S).rang;
/* Rang-Sperre + Unterhalt um den bestehenden Kauf legen */
const besitzKauf0 = X.besitzKauf;
X.besitzKauf = (S, k) => { const L = PATE_LUX[k]; if (L && !S.player.sandbox) { const rg = X.pateRang(S); if (rg < L.rang) return { ok: false, msg: 'Erst ab Rang „' + RANG[L.rang - 1].n + '“ – so ein Stück verkauft dir noch keiner.', rang: L.rang }; }
  const r = besitzKauf0(S, k); if (r && r.ok && L) { const B = ensure(S).besitz; const o = [].concat(B.items, B.cars, B.est).find(x => x.id === r.id); if (o) { if (o.z == null) o.z = 1; o.genutzt = 0; } r.unterhalt = L.unterhalt; if (L.unterhalt) r.msg += ' Unterhalt: ' + U2N(L.unterhalt) + ' pro Tag.'; } return r; };
const NUTZ = { party: { n: 'Party', cats: ['villa', 'haus', 'wohnung', 'yacht'], k: 0.012, min: 15000 }, ausfahrt: { n: 'Ausfahrt', cats: ['auto', 'flugwagen', 'yacht', 'jet'], k: 0.002, min: 2000 }, gaeste: { n: 'Gäste empfangen', cats: ['villa', 'haus', 'kunst', 'yacht', 'jet'], k: 0.006, min: 8000 }, tunen: { n: 'Tunen', cats: ['auto', 'flugwagen'], k: 0.05, min: 3000 }, reparieren: { n: 'Reparieren', cats: null, k: 0, min: 0 } };
X.NUTZ = NUTZ;
X.besitzNutzen = (S, id, a) => { const P = u2ensure(S); const B = P.besitz; const o = [].concat(B.items, B.cars, B.est).find(x => x.id === id); if (!o) return { ok: false, msg: 'Nicht in deinem Besitz.' }; const it = CATALOG[o.k] || {}; const L = PATE_LUX[o.k] || { cat: luxCat(it), preis: it.price || 0 }; const N = NUTZ[a]; if (!N) return { ok: false, msg: 'Unbekannte Aktion.' };
  if (N.cats && !N.cats.includes(L.cat)) return { ok: false, msg: N.n + ' geht mit ' + (it.name || 'diesem Stück') + ' nicht.' }; if (a !== 'reparieren' && o.genutzt && S.day - o.genutzt < 5) return { ok: false, msg: 'Erst in ' + (5 - (S.day - o.genutzt)) + ' Tagen wieder.' };
  const z = o.z != null ? o.z : 1; let kosten = a === 'reparieren' ? Math.round((1 - z) * (L.preis || 0) * 0.35) : Math.max(N.min, Math.round((L.preis || 0) * N.k)); if (a === 'reparieren' && kosten <= 0) return { ok: false, msg: 'Ist in bestem Zustand.' };
  if (!S.player.sandbox && X.cash(S) < kosten) return { ok: false, msg: 'Paten-Kasse reicht nicht (' + U2N(kosten) + ').' }; cashAdd(S, -kosten, N.n + ': ' + (it.name || o.k)); const eff = []; const al = alive(S);
  if (a === 'party') { al.forEach(g => { const t = tribInit(S, g); t.loy = clamp(t.loy + 2, 0, 100); }); eff.push('Loyalität aller Gangs +2'); o.z = Math.max(0.2, z - 0.03); }
  if (a === 'ausfahrt') { const P0 = PAT(); if (P0 && P0.favRepAdd) P0.favRepAdd(S, 1); eff.push('Ruf +1'); if (o.z != null) o.z = Math.max(0.2, z - 0.01); }
  if (a === 'gaeste') { const g = al.slice().sort((x, y) => (tribInit(S, x).loy) - (tribInit(S, y).loy))[0]; if (g) { const t = tribInit(S, g); t.loy = clamp(t.loy + 6, 0, 100); eff.push('Loyalität ' + g.name + ' +6'); } }
  if (a === 'tunen') { o.tune = Math.min(3, (o.tune || 0) + 1); eff.push('Tuning-Stufe ' + o.tune + ' (Wert +)'); }
  if (a === 'reparieren') { o.z = 1; eff.push('Zustand wie neu'); }
  if (a !== 'reparieren') o.genutzt = S.day; return { ok: true, msg: N.n + ': −' + U2N(kosten) + (eff.length ? ', ' + eff.join(', ') : ''), kosten, eff }; };
function luxUntDaily(S) { const P = u2ensure(S); if (S.player.sandbox) return; const B = P.besitz; const all = [].concat(B.items, B.cars, B.est); let sum = 0; all.forEach(o => { sum += (PATE_LUX[o.k] || {}).unterhalt || 0; }); if (!sum) return;
  if (X.cash(S) >= sum) cashAdd(S, -sum, 'Unterhalt Besitz'); else { all.forEach(o => { if ((PATE_LUX[o.k] || {}).unterhalt) o.z = Math.max(0.1, (o.z != null ? o.z : 1) - 0.02); }); const bad = all.filter(o => o.z != null && o.z < 0.3); P.warn = bad.length ? { d: S.day, n: bad.length, txt: bad.length + ' Stücke verfallen – kein Geld für den Unterhalt.' } : P.warn;
    if (memOk(S, 'luxunt', 10)) { memSet(S, 'luxunt'); log(S, { text: 'Die Paten-Kasse reicht nicht für den Unterhalt deines Besitzes (' + U2N(sum) + ' pro Tag). Er verfällt.', type: 'pate', color: PATE_COL, prio: 1 }); } } }
/* Immobilien in Blocks + Geschäfte */
/* Update 3: Größenvorteil – Amortisation Waschsalon ~180 Tage, Bank ~110 Tage (vorher 200 bzw. 300) */
const PATE_GESCH = {
  waschsalon: { n: 'Waschsalon', preis: 60000, bauTage: 4, ertragTag: 330, hitze: 1, rang: 1, d: 'Unauffällig. Wäscht auch Geld.' },
  restaurant: { n: 'Restaurant', preis: 120000, bauTage: 6, ertragTag: 710, hitze: 1, rang: 1, d: 'Hinterzimmer für Treffen inklusive.' },
  spielhalle: { n: 'Spielhalle', preis: 180000, bauTage: 6, ertragTag: 1090, hitze: 3, rang: 2, d: 'Automaten, Rauch, viel Bargeld.' },
  wettbuero: { n: 'Wettbüro', preis: 220000, bauTage: 7, ertragTag: 1380, hitze: 3, rang: 2, d: 'Gewinnt immer – für dich.' },
  nachtclub: { n: 'Nachtclub', preis: 350000, bauTage: 9, ertragTag: 2330, hitze: 3, rang: 2, d: 'Neonlicht, Türsteher, VIP-Bereich.' },
  autohaus: { n: 'Autohaus', preis: 500000, bauTage: 10, ertragTag: 3570, hitze: 2, rang: 3, d: 'Verkauft Autos – und lässt welche verschwinden.' },
  galerie: { n: 'Galerie', preis: 650000, bauTage: 10, ertragTag: 4810, hitze: 1, rang: 3, d: 'Kunst als Geldwäsche-Maschine.' },
  sicherheitsfirma: { n: 'Sicherheitsfirma', preis: 800000, bauTage: 12, ertragTag: 6150, hitze: 2, rang: 3, d: 'Schutz – gegen Bezahlung. Läuft in Kriegen besser.' },
  klinik: { n: 'Privatklinik', preis: 1200000, bauTage: 14, ertragTag: 9600, hitze: 1, rang: 4, d: 'Keine Fragen, keine Akten.' },
  hotel: { n: 'Hotel', preis: 1800000, bauTage: 16, ertragTag: 15000, hitze: 1, rang: 4, d: 'Suiten für Gäste, die es nicht gibt.' },
  reederei: { n: 'Reederei', preis: 2600000, bauTage: 18, ertragTag: 22610, hitze: 2, rang: 4, d: 'Container voller Möglichkeiten. Nur am Wasser.', wasser: 1 },
  bank: { n: 'Privatbank', preis: 4500000, bauTage: 24, ertragTag: 40910, hitze: 2, rang: 5, d: 'Die Krönung: Geld verdient Geld.' } };
Object.keys(PATE_GESCH).forEach(k => { PATE_GESCH[k].k = k; PATE_GESCH[k].img = k; PATE_GESCH[k].bild = 'img/biz/' + k + '.webp'; });
X.PATE_GESCH = PATE_GESCH;
function immoPreis(S, c) { const T = I.TYPES && I.TYPES[c.type]; return r500((50000 + (T ? T.inc : 300) * 300) * sf(S)); }
function immoErtrag(S, o) { const c = I.cell ? I.cell(S, o.x, o.y) : null; let e = Math.round(o.preis * 0.003); /* Update 3: 0,0018 → 0,003 */ if (o.gesch && o.gesch.fertig <= S.day) { const G = PATE_GESCH[o.gesch.art]; e += Math.round(G.ertragTag * (1 + 0.6 * (o.gesch.stufe - 1)) * sf(S) * (I.mxF && I.mxF().ringErtrag ? I.mxF().ringErtrag(S) : 1)); }
  if (c && c.owner >= 0 && activeWars(S).some(w => w.a === c.owner || w.b === c.owner)) e = Math.round(e * (o.gesch && o.gesch.art === 'sicherheitsfirma' ? 1.25 : 0.6)); if (o.zu && o.zu > S.day) e = 0; return e; }
function immoUnt(o) { return Math.round(o.preis * 0.0003 + (o.gesch ? (o.gesch.wert || 0) * 0.0006 : 0)); }
/* Vernachlässigtes Objekt zahlt nur einen Rest. Volle Miete braucht Hofhaltung, sonst druckt ein einmaliger Kauf im Leerlauf. */
function achtYield(S) { const a = S.pate && typeof S.pate.acht === 'number' ? S.pate.acht : 0; return 0.05 + 0.95 * clamp(a, 0, 100) / 100; }
X.achtYield = achtYield;
/* Eine Quelle für Anzeige und Abbuchung: Bau ohne Stufe, Ausbau mit aktueller Stufe (×0,8 × Stufe) */
function geschPreis(S, art, stufeNow) { const G = PATE_GESCH[art]; if (!G) return 0; return r500(G.preis * sf(S) * (stufeNow ? 0.8 * stufeNow : 1)); }
function geschErtrag(S, art, stufe) { const G = PATE_GESCH[art]; if (!G) return 0; const ring = I.mxF && I.mxF().ringErtrag ? I.mxF().ringErtrag(S) : 1; return Math.round(G.ertragTag * (1 + 0.6 * ((stufe || 1) - 1)) * sf(S) * ring); }
/* Was an diesem Objekt wirklich in der Paten-Kasse ankommt: Brutto minus Zehnt an den lebenden Blockbesitzer, minus Unterhalt */
function immoKasse(S, o) { const voll = immoErtrag(S, o); const e = Math.round(voll * achtYield(S)); const c = I.cell ? I.cell(S, o.x, o.y) : null; const anteil = c && c.owner >= 0 && S.gangs[c.owner] && S.gangs[c.owner].alive && e > 0 ? Math.round(e * 0.1) : 0; const unt = immoUnt(o); return { brutto: e, voll, anteil, unterhalt: unt, netto: e - anteil - unt }; }
X.immoErtrag = immoErtrag;
X.geschPreis = geschPreis; X.geschErtrag = geschErtrag; X.immoKasse = immoKasse;
X.immoAngebote = S => { const P = u2ensure(S); const wk = Math.floor(S.day / 7); if (P.angebote.d === wk && P.angebote.L.length) return P.angebote.L.filter(a => !P.immo.some(o => o.x === a.x && o.y === a.y));
  const own = new Set(P.immo.map(o => o.x + ',' + o.y)); const C = S.cells.filter(c => !['wasser', 'fluss', 'meer', 'bruecke', 'revier', 'rathaus'].includes(c.type) && !(c.poi && /Polizei|Revier/.test(c.poi.n || '')) && !own.has(c.x + ',' + c.y) && !(S.gangs || []).some(g => g.hq && g.hq[0] === c.x && g.hq[1] === c.y));
  const L = []; for (let i = 0; i < 40 && L.length < 8; i++) { const c = C[Math.floor(rnd(S) * C.length)]; if (!c || L.some(a => a.x === c.x && a.y === c.y)) continue; const preis = immoPreis(S, c); const o = { x: c.x, y: c.y, preis, gesch: null };
    L.push({ x: c.x, y: c.y, q: I.quarterOf ? I.quarterOf(c.x, c.y) : null, name: I.cellName ? I.cellName(c) : c.x + '/' + c.y, typ: c.type, preis, ertragTag: immoErtrag(S, o), risiko: c.owner >= 0 && activeWars(S).some(w => w.a === c.owner || w.b === c.owner) ? 'hoch' : (S.gangs[c.owner] && S.gangs[c.owner].heat > 60) ? 'mittel' : 'gering', besitzer: c.owner >= 0 ? c.owner : null, besitzerN: c.owner >= 0 ? gname(c.owner) : 'niemand', frei: !(c.owner >= 0), wasser: c.type === 'hafen' || c.type === 'strand' }); }
  P.angebote = { d: wk, L }; return L; };
X.immoKauf = (S, x, y) => { const P = u2ensure(S); const a = X.immoAngebote(S).find(o => o.x === x && o.y === y); if (!a) return { ok: false, msg: 'Kein Angebot für diesen Block.' }; if (P.immo.length >= 4 + X.pateRang(S) * 3) return { ok: false, msg: 'Mehr Immobilien kannst du auf deinem Rang nicht verwalten.' };
  if (!S.player.sandbox && X.cash(S) < a.preis) return { ok: false, msg: 'Paten-Kasse reicht nicht (' + U2N(a.preis) + ').' }; cashAdd(S, -a.preis, 'Immobilie: ' + a.name); const o = { id: ++P.immoId, x, y, d: S.day, preis: a.preis, name: a.name, gesch: null, e7: [] }; P.immo.push(o);
  if (a.besitzer != null && S.gangs[a.besitzer]) { const t = tribInit(S, S.gangs[a.besitzer]); t.loy = clamp(t.loy + (rnd(S) < 0.6 ? 2 : -3), 0, 100); } return { ok: true, msg: 'Die Immobilie ' + a.name + ' gehört jetzt dir.', id: o.id }; };
X.immoVerkauf = (S, id) => { const P = u2ensure(S); const i = P.immo.findIndex(o => o.id === id); if (i < 0) return { ok: false, msg: 'Nicht in deinem Besitz.' }; const o = P.immo.splice(i, 1)[0]; const v = Math.round((o.preis + (o.gesch ? o.gesch.wert : 0)) * 0.7); cashAdd(S, v, 'Verkauf Immobilie: ' + (o.name || '')); return { ok: true, msg: 'Verkauft für ' + U2N(v) + '.', summe: v }; };
X.geschBau = (S, id, art) => { const P = u2ensure(S); const o = P.immo.find(x => x.id === id); const G = PATE_GESCH[art]; if (!o || !G) return { ok: false, msg: 'Unbekannt.' }; if (o.gesch) return { ok: false, msg: 'Hier steht schon ein Geschäft.' };
  if (!S.player.sandbox && X.pateRang(S) < G.rang) return { ok: false, msg: 'Erst ab Rang „' + RANG[G.rang - 1].n + '“.', rang: G.rang }; const c = I.cell ? I.cell(S, o.x, o.y) : null; if (G.wasser && c && !['hafen', 'strand'].includes(c.type)) return { ok: false, msg: 'Eine Reederei braucht einen Block am Wasser.' };
  const pr = geschPreis(S, art, 0); if (!S.player.sandbox && X.cash(S) < pr) return { ok: false, msg: 'Paten-Kasse reicht nicht (' + U2N(pr) + ').' }; cashAdd(S, -pr, 'Bau: ' + G.n); o.gesch = { art, stufe: 1, fertig: S.day + G.bauTage, wert: pr, ertrag7: 0 };
  return { ok: true, msg: G.n + ' wird gebaut – fertig in ' + G.bauTage + ' Tagen.', fertig: o.gesch.fertig }; };
X.geschAusbau = (S, id) => { const P = u2ensure(S); const o = P.immo.find(x => x.id === id); if (!o || !o.gesch) return { ok: false, msg: 'Kein Geschäft.' }; const g = o.gesch; if (g.stufe >= 3) return { ok: false, msg: 'Schon voll ausgebaut.' }; if (g.fertig > S.day) return { ok: false, msg: 'Wird noch gebaut.' };
  const G = PATE_GESCH[g.art]; const pr = geschPreis(S, g.art, g.stufe); if (!S.player.sandbox && X.cash(S) < pr) return { ok: false, msg: 'Paten-Kasse reicht nicht (' + U2N(pr) + ').' }; cashAdd(S, -pr, 'Ausbau: ' + G.n); g.stufe++; g.wert += pr; g.fertig = S.day + Math.ceil(G.bauTage / 2); return { ok: true, msg: G.n + ' wird auf Stufe ' + g.stufe + ' ausgebaut.' }; };
X.geschVerkauf = (S, id) => { const P = u2ensure(S); const o = P.immo.find(x => x.id === id); if (!o || !o.gesch) return { ok: false, msg: 'Kein Geschäft.' }; const v = Math.round(o.gesch.wert * 0.6); const n = PATE_GESCH[o.gesch.art].n; o.gesch = null; cashAdd(S, v, 'Verkauf: ' + n); return { ok: true, msg: n + ' verkauft für ' + U2N(v) + '.', summe: v }; };
function immoDaily(S) { const P = u2ensure(S); if (!P.immo.length) return; let sum = 0, unt = 0; P.immo.forEach(o => { const c = I.cell ? I.cell(S, o.x, o.y) : null; const k = immoKasse(S, o); const e = k.brutto; sum += e; unt += k.unterhalt;
    if (k.anteil && c && c.owner >= 0 && S.gangs[c.owner]) { S.gangs[c.owner].money += k.anteil; sum -= k.anteil; }
    if (o.gesch && o.gesch.fertig <= S.day) { o.gesch.ertrag7 = Math.round(((o.gesch.ertrag7 || 0) * 6 + e) / 7); const G = PATE_GESCH[o.gesch.art]; const ht = c && c.owner >= 0 && S.gangs[c.owner] ? (S.gangs[c.owner].heat || 0) : 30;
      if (!(o.zu > S.day) && rnd(S) < G.hitze * 0.0012 * (0.5 + ht / 60)) { o.zu = S.day + ri(S, 3, 7); const fine = r500(o.gesch.wert * 0.03); cashAdd(S, -Math.min(fine, X.cash(S)), 'Razzia: ' + G.n); log(S, { text: 'Razzia in deinem ' + G.n + ' (' + (o.name || '') + '): Laden ' + (o.zu - S.day) + ' Tage dicht, ' + U2N(fine) + ' Strafe.', type: 'pate', color: PATE_COL, prio: 1, cell: [o.x, o.y] }); } } });
  if (sum - unt) cashAdd(S, sum - unt, 'Erträge Immobilien & Geschäfte'); P.ertragHeute = sum - unt; }
/* Aktien */
const AKTIEN = { hafenlog: { n: 'Hafen-Logistik AG', sektor: 'Logistik', k0: 42 }, neonbank: { n: 'Neonbank', sektor: 'Finanzen', k0: 120 }, sicherheit: { n: 'Wachdienst Kessler', sektor: 'Sicherheit', k0: 35 }, bau: { n: 'Betonwerk Süd', sektor: 'Bau', k0: 28 }, pharma: { n: 'Pharma Nordlicht', sektor: 'Pharma', k0: 88 },
  medien: { n: 'Stadtkurier Medien', sektor: 'Medien', k0: 18 }, casino: { n: 'Casino Royal Holding', sektor: 'Glücksspiel', k0: 64 }, ruestung: { n: 'Kraft Rüstung', sektor: 'Rüstung', k0: 95 }, transport: { n: 'Stadtbahn & Bus', sektor: 'Verkehr', k0: 22 }, immo: { n: 'Neon Immobilien', sektor: 'Immobilien', k0: 55 } };
Object.keys(AKTIEN).forEach(k => { AKTIEN[k].k = k; AKTIEN[k].img = k; AKTIEN[k].bild = 'img/aktie/' + k + '.webp'; });
X.AKTIEN = AKTIEN;
const MARKT_EV = { streik: { hafenlog: -12, transport: -8, n: 'Streik' }, messe: { neonbank: 8, medien: 4, n: 'Messe' }, konzert: { medien: 6, casino: 4, n: 'Großkonzert' }, flut: { immo: -10, bau: 9, hafenlog: -6, n: 'Flut' }, polizeichefin: { sicherheit: 5, casino: -6, n: 'Neue Polizeichefin' }, drogenwelle: { pharma: 7, sicherheit: 4, n: 'Drogenwelle' },
  transport: { transport: -10, hafenlog: -4, n: 'Verkehrschaos' }, doku: { medien: 10, n: 'Enthüllungs-Doku' }, waffenfund: { ruestung: -9, sicherheit: 3, n: 'Waffenfund' }, karneval: { casino: 7, medien: 3, transport: 2, n: 'Karneval' }, brand: { immo: -8, bau: 7, n: 'Großbrand' }, investor: { neonbank: 9, immo: 6, bau: 5, n: 'Investor' }, pokal: { medien: 5, casino: 6, n: 'Pokalsieg' }, skandal: { neonbank: -9, medien: 6, n: 'Skandal' }, hitze: { pharma: 4, transport: -3, n: 'Hitzewelle' } };
function marktInit(S) { const M = u2ensure(S).markt; Object.keys(AKTIEN).forEach(k => { if (!M.kurse[k]) M.kurse[k] = { kurs: AKTIEN[k].k0, hist: [AKTIEN[k].k0], trend: 0, news: '', d1: 0 }; }); return M; }
function marktDaily(S) { const M = marktInit(S); if (M.d === S.day) return; M.d = S.day; const sh = {}; const nw = {}; const add = (k, v, n) => { sh[k] = (sh[k] || 0) + v; if (n) nw[k] = n; };
  ((S.city && S.city.evLog) || []).filter(e => e.d === S.day).forEach(e => { const E = MARKT_EV[e.k]; if (E) Object.keys(E).forEach(k => { if (k !== 'n') add(k, E[k], E.n); }); });
  const wars = activeWars(S).length; const w0 = M.w0 == null ? wars : M.w0; if (wars > w0) { add('sicherheit', 3 * (wars - w0), 'Neuer Bandenkrieg'); add('ruestung', 2.5 * (wars - w0), 'Neuer Bandenkrieg'); add('casino', -2 * (wars - w0), 'Neuer Bandenkrieg'); add('immo', -1.5 * (wars - w0)); } else if (wars < w0) { add('immo', 2, 'Frieden'); add('casino', 1.5, 'Frieden'); add('sicherheit', -1.5); } M.w0 = wars;
  const ht = alive(S).reduce((s, g) => s + (g.heat || 0), 0) / Math.max(1, alive(S).length); add('sicherheit', (ht - 50) / 200); add('casino', -(ht - 50) / 250);
  Object.keys(AKTIEN).forEach(k => { const K = M.kurse[k]; const z = (rnd(S) + rnd(S) + rnd(S) - 1.5) * 1.6; const rev = (AKTIEN[k].k0 - K.kurs) / AKTIEN[k].k0 * 0.6; const pct = clamp(z + rev + 0.03 + (sh[k] || 0), -25, 25); const nk = Math.max(1, Math.round(K.kurs * (1 + pct / 100) * 100) / 100);
    K.d1 = Math.round((nk / K.kurs - 1) * 1000) / 10; K.kurs = nk; K.hist.push(nk); if (K.hist.length > 30) K.hist.shift(); K.trend = K.d1 > 1 ? 1 : K.d1 < -1 ? -1 : 0; if (nw[k]) { K.news = nw[k]; K.newsD = S.day; } else if (K.newsD != null && S.day - K.newsD > 5) K.news = ''; }); }
X.marktDaily = marktDaily;
X.aktieKauf = (S, k, n) => { const M = marktInit(S); const K = M.kurse[k]; n = Math.floor(n || 0); if (!K || n <= 0) return { ok: false, msg: 'Ungültig.' }; if (!S.player.sandbox && X.pateRang(S) < 2) return { ok: false, msg: 'Erst ab Rang „Strippenzieher“ lässt dich ein Broker an die Börse.', rang: 2 };
  const summe = X.aktieKosten(K.kurs, n); if (!S.player.sandbox && X.cash(S) < summe) return { ok: false, msg: 'Paten-Kasse reicht nicht (' + U2N(summe) + ').' }; cashAdd(S, -summe, 'Aktien: ' + AKTIEN[k].n);
  const D = M.depot[k] || (M.depot[k] = { n: 0, ek: 0 }); D.ek = (D.ek * D.n + K.kurs * n) / (D.n + n); D.n += n; return { ok: true, msg: n + ' Aktien ' + AKTIEN[k].n + ' gekauft.', kurs: K.kurs, summe }; };
X.aktieVerkauf = (S, k, n) => { const M = marktInit(S); const K = M.kurse[k]; const D = M.depot[k]; n = Math.floor(n || 0); if (!K || !D || n <= 0 || D.n < n) return { ok: false, msg: 'So viele Aktien hast du nicht.' };
  const summe = Math.round(K.kurs * n * 0.99); D.n -= n; if (!D.n) delete M.depot[k]; cashAdd(S, summe, 'Aktienverkauf: ' + AKTIEN[k].n); return { ok: true, msg: n + ' Aktien verkauft für ' + U2N(summe) + '.', kurs: K.kurs, summe }; };
X.aktieKosten = (kurs, n) => Math.round((+kurs || 0) * (n || 0) * 1.01);
X.marktLage = S => { const M = marktInit(S); return Object.keys(AKTIEN).map(k => { const K = M.kurse[k]; const D = M.depot[k]; const h = K.hist; const p7 = h[Math.max(0, h.length - 8)]; return { k, n: AKTIEN[k].n, sektor: AKTIEN[k].sektor, img: k, bild: AKTIEN[k].bild, kurs: K.kurs, d1: K.d1 || 0, d7: Math.round((K.kurs / p7 - 1) * 1000) / 10, hist: h.slice(), besitz: D ? D.n : 0, ek: D ? Math.round(D.ek * 100) / 100 : 0, wert: D ? Math.round(D.n * K.kurs) : 0, kosten: X.aktieKosten(K.kurs, 1), news: K.news || '' }; }); };
/* Geld verbrennen */
const BRENN = { feuer: 'Geld im Fass verbrennen', regen: 'Geldregen über einem Viertel', spende: 'Großspende', gala: 'Gala für die Unterwelt' };
X.BRENN = BRENN;
X.geldVerbrennen = (S, betrag, art, q) => { const P = u2ensure(S); betrag = Math.round(betrag || 0); if (!BRENN[art]) return { ok: false, msg: 'Unbekannt.' }; const min = art === 'gala' ? 100000 : 10000; if (betrag < min) return { ok: false, msg: 'Lohnt sich erst ab ' + U2N(min) + '.' };
  if (!S.player.sandbox && X.cash(S) < betrag) return { ok: false, msg: 'Paten-Kasse reicht nicht.' }; if (P.brennD === S.day) return { ok: false, msg: 'Einmal am Tag reicht – sonst glaubt dir keiner mehr.' }; cashAdd(S, -betrag, BRENN[art]); P.brennD = S.day; P.verbrannt = (P.verbrannt || 0) + betrag;
  const w = Math.sqrt(betrag / 10000 / sf(S)); const eff = []; const P0 = PAT(); const al = alive(S);
  if (art === 'feuer') { const v = Math.min(8, Math.round(w * 1.5)); if (P0 && P0.favRepAdd) P0.favRepAdd(S, v); al.forEach(g => { if (g.pateGrudge > 0) g.pateGrudge = Math.max(0, g.pateGrudge - Math.round(w)); }); eff.push('Ruf +' + v, 'Groll der Gangs −' + Math.round(w)); }
  if (art === 'regen') { const qq = q || (S.cells[Math.floor(rnd(S) * S.cells.length)] || {}).q; const v = Math.min(10, Math.round(w * 2)); S.city.mods = (S.city.mods || []).concat({ q: qq, m: 1 + v / 100, until: S.day + 10, why: 'Geldregen' }); if (P0 && P0.favRepAdd) P0.favRepAdd(S, Math.round(w)); al.forEach(g => { g.heat = clamp((g.heat || 0) + 1, 0, 100); }); eff.push('Stimmung in ' + (qq || 'der Stadt') + ' ' + '+'.repeat(v < 4 ? 1 : v < 8 ? 2 : 3) + ' (10 Tage)', 'Ruf +' + Math.round(w), 'Hitze aller Gangs +1'); }
  if (art === 'spende') { const v = Math.min(10, Math.round(w * 2)); al.forEach(g => { if (g.trib && g.trib.stufe) g.heat = clamp((g.heat || 0) - v, 0, 100); }); if (P0 && P0.favRepAdd) P0.favRepAdd(S, Math.round(w)); eff.push('Hitze der Tribut-Gangs −' + v, 'Ruf +' + Math.round(w)); }
  if (art === 'gala') { const v = Math.min(12, Math.round(w * 1.6)); al.forEach(g => { const t = tribInit(S, g); t.loy = clamp(t.loy + v, 0, 100); }); eff.push('Loyalität aller Gangs +' + v); }
  if (betrag >= 250000 && memOk(S, 'brenn', 8)) { memSet(S, 'brenn'); log(S, { text: { feuer: 'Der Pate lässt ' + U2N(betrag) + ' in einem Fass verbrennen. Die Unterwelt schaut zu – und versteht.', regen: 'Geldregen! ' + U2N(betrag) + ' flattern vom Himmel über ' + (q || 'der Stadt') + '.', spende: 'Eine anonyme Großspende über ' + U2N(betrag) + ' – jeder weiß, von wem.', gala: 'Gala der Unterwelt: Der Pate lädt ein, ' + U2N(betrag) + ' fließen in Champagner.' }[art], type: 'pate', color: PATE_COL, prio: 2, big: betrag >= 1000000 }); }
  return { ok: true, msg: BRENN[art] + ': ' + U2N(betrag) + ' weg. ' + eff.join(', ') + '.', eff, img: 'burn_' + art }; };
function vermDaily(S) { const P = u2ensure(S); if (S.day % 5) return; const V = X.pateVermoegen(S); P.vhist.push({ d: S.day, gesamt: V.gesamt, kasse: V.kasse }); if (P.vhist.length > 80) P.vhist.shift(); }
X.u2Daily = S => { const P = u2ensure(S); if (P._u2Day === S.day) return; P._u2Day = S.day; try { luxUntDaily(S); immoDaily(S); marktDaily(S); vermDaily(S); } catch (e) { (S.errLog || (S.errLog = [])).push('u2Daily: ' + e.message); } };
X.dailyTrib = S => { ensure(S); tribDaily(S); };
X.daily = S => { ensure(S); spurDaily(S); hortDaily(S); kontaktDaily(S); besitzDaily(S); kopfDaily(S); if (X.evDaily) X.evDaily(S); if (X.nemDaily) X.nemDaily(S); if (X.cyDaily) X.cyDaily(S); X.u2Daily(S); uiSync(S); };

if (I.extend) I.extend(X, I);
return X; }
const API = { install };
if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.NS_PATE = API;
})(typeof window !== 'undefined' ? window : globalThis);
