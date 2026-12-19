// v2.2.1: Bosse behalten ihren Spitznamen (Migration + Gangwechsel), Name bleibt stadtweit vergeben.   node tools/v221test.js
const SIM = require('../web/sim.js'); const SC = require('./simcache'); /* v2.2.1: gecachte Zwischenstände */ const NK = require('../web/nicks.js'); const fs = require('fs'); const path = require('path'); const zlib = require('zlib');
let fail = 0, n = 0; const ok = (c, m) => { n++; if (!c) fail++; console.log((c ? 'ok   ' : 'FEHL ') + m); };
const clone = o => JSON.parse(JSON.stringify(o)); const run = (S, d) => { for (let i = 0; i < d; i++) SIM.tick(S); }; const D = c => c.st === 'tot';
ok(NK.Kings.includes('King') && SIM.nickOwner('King') === 'Kings', 'Kings-Liste enthält „King“ (gehört nur den Kings)');
// ---------- 1) Migration echter v2.1-Stand (Seed 22, Tag 151) ----------
{ const P = JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(__dirname, 'fixtures/save21-s22-t151.json.gz')))); const before = new Map(SIM.chars(P).map(c => [c.id, c.nick]));
  const B = SIM.chars(P).filter(c => !D(c) && c.role === 'boss'); SIM.migrate10(P); const L = SIM.chars(P), al = L.filter(c => !D(c));
  ['Nox', 'Hai', 'Kobra', 'Smokey Flash', 'King'].forEach(nm => { const b = B.find(c => before.get(c.id) === nm); ok(b && P.ch[b.id].nick === nm, 'Migration: Boss „' + nm + '“ behält seinen Namen'); });
  ok(B.length === 15 && B.every(c => P.ch[c.id].nick === before.get(c.id)), 'Migration: alle ' + B.length + ' amtierenden Bosse unverändert');
  const nm = al.map(c => c.nick); ok(nm.length === new Set(nm).size, 'Migration: 0 Dubletten unter den Lebenden');
  ok(L.filter(D).every(c => c.nick === before.get(c.id)), 'Migration: Tote behalten ihren Namen');
  const rest = al.filter(c => c.gang >= 0 && SIM.gangNicks(P.gangs[c.gang]) && c.role !== 'boss' && c.nkKeep == null);
  const ren = al.filter(c => before.get(c.id) !== c.nick).length;
  ok(rest.every(c => SIM.nickOwner(c.nick) === SIM.gangNickKey(P.gangs[c.gang])) && ren > 1300, 'Migration: übrige Lebende wie gehabt umbenannt (' + ren + ' von ' + al.length + ')');
  const kob = B.find(c => before.get(c.id) === 'Kobra'); ok(kob && SIM.nickOwner('Kobra') !== SIM.gangNickKey(P.gangs[kob.gang]), 'Kobra stammt aus einer fremden Liste (' + SIM.nickOwner('Kobra') + ') und bleibt trotzdem');
  // Name bleibt vergeben: Block-404-Neulinge bekommen „Kobra“ nicht, solange der Oni-Boss lebt
  const g4 = P.gangs.find(g => g.key === SIM.nickOwner('Kobra')); let hit = 0; for (let i = 0; i < 400; i++) { const x = SIM.uniqNick ? SIM.uniqNick(P, 'Kobra', NK[g4.key], null) : null; if (x === 'Kobra') hit++; }
  const T = clone(P); run(T, 60); const al2 = SIM.chars(T).filter(c => !D(c)); const nm2 = al2.map(c => c.nick);
  ok(nm2.length === new Set(nm2).size && al2.filter(c => c.nick === 'Kobra').length <= 1 && (!SIM.uniqNick || hit === 0), '60 Tage danach: „Kobra“ wird nicht neu vergeben, weiterhin 0 Dubletten'); }
// ---------- 2) Gangwechsel im laufenden Spiel ----------
{ const S = SC.at(SIM, 31, 90); const A = S.gangs.find(g => g.key === 'Kings'), Bg = S.gangs.find(g => g.key === 'Kojoten');
  const c = SIM.chars(S).find(x => x.gang === A.id && x.st === 'frei' && x.role === 'mitglied' && (x.rep || 0) < 30 && SIM.nickOwner(x.nick) === 'Kings'); const n0 = c.nick;
  c.gang = Bg.id; c.hist.push(Bg.id); c.role = 'boss'; SIM.nickFit(S, c, 0); ok(c.nick === n0, 'Überläufer, der Boss wird, behält seinen Namen („' + n0 + '“)');
  c.role = 'mitglied'; SIM.nickFit(S, c, 0); ok(c.nick === n0, '…auch nach dem Sturz, solange er in der Gang bleibt');
  const d = SIM.chars(S).find(x => x.gang === A.id && x.st === 'frei' && x.role === 'mitglied' && x !== c && (x.rep || 0) < 30 && SIM.nickOwner(x.nick) === 'Kings'); const d0 = d.nick; d.gang = Bg.id; d.hist.push(Bg.id); SIM.nickFit(S, d, 0);
  ok(d.nick !== d0 && SIM.nickOwner(d.nick) === 'Kojoten', 'normaler Überläufer wird weiter umbenannt („' + d0 + '“ → „' + d.nick + '“)');
  run(S, 120); const bs = SIM.alive(S).map(g => S.ch[g.leader && g.leader.cid]).filter(Boolean); const nm = SIM.chars(S).filter(x => !D(x)).map(x => x.nick);
  ok(nm.length === new Set(nm).size && bs.length >= 10, '120 Tage weiter: ' + bs.length + ' Bosse, 0 Dubletten'); }
// ---------- 3) Kleiner Ratenkauf (Mittelklasse, 30.000–149.999 $) ----------
{ const C = SIM.CATALOG; const S = SC.at(SIM, 33, 120); const g = SIM.alive(S).find(x => x.members >= 40) || SIM.alive(S)[0]; g.money = 900000; while (SIM.chars(S).some(c => c.kr)) SIM.chars(S).forEach(c => delete c.kr);
  const M = SIM.chars(S).filter(c => c.gang === g.id && c.st === 'frei' && c.role === 'mitglied' && !SIM.rateLock(S, c)).slice(0, 5); M.forEach(c => { c.money = 60000; c.items = c.items.filter(k => C[k].cat !== 'auto'); });
  SIM.chars(S).filter(c => c.gang === g.id && (c.role === 'boss' || c.role === 'kader')).forEach(c => { c.money = 0; }); /* v2.3: Führung kauft nicht mit – sonst fehlen Käufer für bought[1]/[2] */
  const ev0 = S.events.length; const orig = Math.random; let bought = []; for (let i = 0; i < 400 && bought.length < 3; i++) { SIM.krBuy(S, g); bought = M.filter(c => c.kr); }
  const c = bought[0]; const it = c && C[c.kr.k];
  ok(SIM.KR_MIN === 30000 && SIM.KR_MAX === 150000 && SIM.KR_N === 20 && SIM.KR_DP === 0.25 && SIM.KR_EVERY === 3 && SIM.KR_GANG === 3, 'Kleinkredit: 30.000–149.999 $, 25 % an, 20 Raten alle 3 Tage, max. 3 pro Gang');
  ok(c && it.price >= 30000 && it.price < 150000 && it.cat === 'auto' && !it.ultra && c.items.includes(c.kr.k), 'Mitglied kauft Mittelklasse-Wagen auf Raten (' + (it ? it.name + ', ' + it.price + ' $' : '–') + ')');
  ok(c && c.money === 60000 - Math.round(it.price * 0.25), 'Anzahlung 25 % aus eigener Tasche (' + (c ? 60000 - c.money : '–') + ' $)');
  ok(c && c.kr.per === Math.round(it.price * 0.75 / 20) && c.kr.left === 20, 'Rate = 75 % / 20');
  ok(c && c.bio.some(b => /auf Raten – ein Viertel an, der Rest in 20 Raten alle 3 Tage/.test(b.t)), 'Lebenslauf-Eintrag');
  ok(S.events.slice(ev0).every(e => !/Kleinkredit|auf Raten/i.test(e.text || '')), 'Ticker bleibt beim Kauf still');
  for (let i = 0; i < 50; i++) SIM.krBuy(S, g); ok(SIM.krOf(S, g) <= 3, 'höchstens 3 Kleinkredite gleichzeitig pro Gang (' + SIM.krOf(S, g) + ')');
  const k0 = c && c.kr.k; ok(c && SIM.rateLock(S, c, k0), 'Ratenwagen ist gesperrt (kein Tausch/Verkauf)');
  { const snap = bought.map(x => x.kr.k + '|' + x.kr.day); g.money = 900000; SIM.chars(S).filter(x => x.kr && x.gang === g.id).forEach(x => { x._k = 1; }); const other = SIM.chars(S).filter(x => x.kr && x.gang === g.id && !bought.includes(x)); other.forEach(x => delete x.kr); for (let i = 0; i < 200; i++) SIM.krBuy(S, g); ok(bought.every((x, i) => x.kr && x.kr.k + '|' + x.kr.day === snap[i]) && SIM.krOf(S, g) <= 3, 'höchstens 1 Kleinkredit pro Person (bestehende Verträge unverändert)'); SIM.chars(S).forEach(x => delete x._k); }
  // unabhängig vom großen Vertrag
  g.rate = null; const top = SIM.chars(S).filter(x => x.gang === g.id && x.st === 'frei' && !x.kr && (x.role === 'boss' || x.role === 'kader')); top.forEach(x => { x.money = 2e6; }); g.income = 5e5; g.upkeep = 0; let big = false; for (let i = 0; i < 3000 && !big; i++) big = SIM.dealerRate(S, g);
  ok(big && g.rate && SIM.krOf(S, g) >= 1, 'großer Vertrag (ab 150k) läuft zusätzlich zu den Kleinkrediten');
  // Abzahlen: Käufer zahlt alle 3 Tage
  const m0 = c.money; c.money = 1e6; const left0 = c.kr.left; S.day = Math.ceil(S.day / 3) * 3; SIM.krPay(S, c); ok(c.kr && c.kr.left === left0 - 1 && c.money === 1e6 - c.kr.per, 'Rate wird vom Käufer bezahlt');
  for (let i = 0; i < 25 && c.kr; i++) SIM.krPay(S, c); ok(!c.kr && c.items.includes(k0) && c.bio.some(b => /Abbezahlt/.test(b.t)), 'nach 20 Raten abbezahlt, Wagen bleibt');
  // Pfändung: kein Geld, Gang unter 80.000 $
  const d = bought[1]; const kd = d.kr.k; d.money = 0; g.money = 1000; for (let i = 0; i < 6; i++) SIM.krPay(S, d); ok(!d.kr && !d.items.includes(kd) && d.bio.some(b => /Gepfändet/.test(b.t)), 'Pfändung nach 6 offenen Raten (wie beim großen Vertrag)');
  // Bürgschaft der Gang erst ab 80.000 $
  const e = bought[2]; e.money = 0; g.money = 500000; const gm = g.money; SIM.krPay(S, e); ok(e.kr && e.kr.miss === 0 && g.money === gm - e.kr.per, 'reiche Gang (≥ 80.000 $) springt ein, wenn das Geld fehlt'); }
{ const S = SC.at(SIM, 44, 300); /* Update 3 Phase 2: neue Gangs können aufsteigen – geprüft wird, dass alle 15 Start-Gangs leben */ const al15 = SIM.alive(S).filter(g => g.id < 15).length; ok((S.stats.kRate || 0) >= 20 && al15 === 15, '300 Tage natürlich: ' + (S.stats.kRate || 0) + ' Kleinkredite, ' + (S.stats.kRatePaid || 0) + ' abbezahlt, ' + (S.stats.kRatePf || 0) + ' gepfändet, ' + al15 + ' von 15 Start-Gangs leben (' + SIM.alive(S).length + ' insgesamt)'); }
console.log(fail ? 'V221TEST: ' + fail + ' FEHLER (' + n + ' Prüfungen)' : 'V221TEST: alles ok (' + n + ' Prüfungen)'); process.exit(fail ? 1 : 0);
