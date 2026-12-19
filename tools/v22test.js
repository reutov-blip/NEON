// v2.2: Ratenkauf beim Autohändler (Boss/Führungsriege, ≥ 150.000 $, 20 %/30 Raten, 1 Vertrag pro Gang, Pfändung),
// Spitznamen je Gang (≥ 200, exklusiv, stadtweit eindeutig, Gangwechsel, Save-Migration), Gang-Lackierung entfernt.   node tools/v22test.js
const SIM = require('../web/sim.js'); const SC = require('./simcache'); /* v2.2.1: gecachte Zwischenstände */ const NK = require('../web/nicks.js'); const fs = require('fs'); const path = require('path');
const WEB = path.join(__dirname, '../web'); let fail = 0, n = 0; const ok = (c, m) => { n++; if (!c) fail++; console.log((c ? 'ok   ' : 'FEHL ') + m); };
const C = SIM.CATALOG; const clone = o => JSON.parse(JSON.stringify(o)); const run = (S, d) => { for (let i = 0; i < d; i++) SIM.tick(S); };
const SRC = fs.readFileSync(path.join(WEB, 'sim.js'), 'utf8'), UI = fs.readFileSync(path.join(WEB, 'ui.js'), 'utf8'), CSS = fs.readFileSync(path.join(WEB, 'style.css'), 'utf8'), IDX = fs.readFileSync(path.join(WEB, 'index.html'), 'utf8');
// ---------- 1) Spitznamen-Listen ----------
const GK = SIM.newGame(1).gangs.map(g => g.key);
ok(GK.length === 15 && GK.every(k => Array.isArray(NK[k])), '15 Gangs mit eigener Spitznamen-Liste (web/nicks.js)');
ok(GK.every(k => NK[k].length >= 200), 'jede Liste ≥ 200 Namen (' + GK.map(k => k + ' ' + NK[k].length).join(', ') + ')');
{ const own = {}; let dup = []; GK.forEach(k => NK[k].forEach(x => { const l = x.toLowerCase(); if (own[l] && own[l] !== k) dup.push(x + ' (' + own[l] + '/' + k + ')'); own[l] = k; }));
  ok(!dup.length, 'kein Spitzname gehört zwei Gangs' + (dup.length ? ': ' + dup.slice(0, 5).join(', ') : ''));
  ok(GK.every(k => new Set(NK[k]).size === NK[k].length), 'keine Dopplungen innerhalb einer Liste');
  ok(SIM.NICK_GEN.length >= 40 && SIM.NICK_GEN.every(x => !own[x.toLowerCase()]), 'neutrale Liste (Zivilisten) enthält keine Gang-Namen (' + SIM.NICK_GEN.length + ')');
  ok(own['ninja'] === 'Oni' && own['samurai'] === 'Oni' && own['klapperschlange'] === 'Kojoten' && own['axt'] === 'Holzfäller' && own['el toro'] === 'Cuervos' && own['medwed'] === 'Zaren', 'thematisch: Ninja/Samurai → Oni, Klapperschlange → Kojoten, Axt → Holzfäller, El Toro → Cuervos, Medwed → Zaren'); }
ok(IDX.includes('<script src="nicks.js"></script>') && IDX.indexOf('nicks.js') < IDX.indexOf('sim.js"'), 'nicks.js wird vor sim.js geladen');
// ---------- 2) Vergabe im Spiel ----------
{ const S = SIM.newGame(11); const al = SIM.chars(S).filter(c => c.st !== 'tot' && c.gang >= 0);
  ok(al.every(c => SIM.nickOwner(c.nick) === SIM.gangNickKey(S.gangs[c.gang])), 'Spielstart: alle ' + al.length + ' Mitglieder tragen Namen ihrer eigenen Gang');
  ok(S.gangs.every(g => SIM.nickOwner(S.ch[g.leader.cid].nick) === g.key), 'Bosse: ' + S.gangs.map(g => S.ch[g.leader.cid].nick).join(', '));
  run(S, 240); const L = SIM.chars(S).filter(c => c.st !== 'tot'); const nm = L.map(c => c.nick);
  ok(nm.length === new Set(nm).size, 'Tag 240: alle ' + nm.length + ' lebenden Spitznamen stadtweit eindeutig');
  const M = L.filter(c => c.gang >= 0); const fit = M.filter(c => SIM.nickOwner(c.nick) === SIM.gangNickKey(S.gangs[c.gang])).length, keep = M.filter(c => c.nkKeep === c.gang).length;
  const pend = M.length - fit - keep; ok(fit / M.length >= 0.88 && pend <= Math.max(3, M.length * 0.02), 'Tag 240: ' + Math.round(fit / M.length * 100) + ' % mit Namen der eigenen Gang, ' + keep + ' bekannte Überläufer mit altem Namen, ' + pend + ' frische Wechsel (Umbenennung alle 3 Tage)');
  ok(M.filter(c => c.nkKeep === c.gang).every(c => c.hist.length >= 2), 'behaltene fremde Namen nur bei echten Überläufern');
  // Gangwechsel
  const T = clone(S); const A = T.gangs.find(g => g.key === 'Oni'), B = T.gangs.find(g => g.key === 'Kojoten');
  const lo = SIM.chars(T).find(c => c.gang === A.id && c.st === 'frei' && c.role === 'mitglied' && (c.rep || 0) < 30 && (c.kills || 0) < 3 && SIM.nickOwner(c.nick) === 'Oni'); const hi = SIM.chars(T).find(c => c.gang === A.id && c.st === 'frei' && c !== lo && ((c.rep || 0) >= 100 || c.role === 'kader') && SIM.nickOwner(c.nick) === 'Oni');
  [lo, hi].forEach(c => { if (!c) return; if (c.role === 'kader') { A.lts = A.lts.filter(l => l.cid !== c.id); c.role = 'mitglied'; c.rep = Math.max(c.rep, 120); } c.gang = B.id; c.hist.push(B.id); });
  const n0 = lo && lo.nick, h0 = hi && hi.nick; SIM.nickFit(T, lo, 0); SIM.nickFit(T, hi, 0);
  ok(lo && lo.nick !== n0 && SIM.nickOwner(lo.nick) === 'Kojoten' && /Neue Gang, neuer Name/.test(lo.bio[lo.bio.length - 1].t), 'Überläufer ohne Ruf: neuer Kojoten-Name („' + n0 + '“ → „' + (lo && lo.nick) + '“), Bio-Eintrag');
  ok(hi && hi.nick === h0 && hi.nkKeep === B.id, 'bekannter Überläufer behält seinen Namen („' + h0 + '“)'); }
// ---------- 3) Save-Migration ----------
{ const S = SC.at(SIM, 22, 60); const P = clone(S); delete P._v22n; delete P._v22l; const M = SIM.chars(P).filter(c => c.st !== 'tot' && c.gang >= 0 && c.role === 'mitglied' && c.hist.length === 1);
  const gen = M.slice(0, 5), frm = M.slice(5, 10); gen.forEach((c, i) => { c.nick = SIM.NICK_GEN[i]; }); frm.forEach((c, i) => { const og = P.gangs.find(g => g.id !== c.gang); c.nick = NK[og.key][199 - i]; });
  const dead = SIM.chars(P).find(c => c.st === 'tot'); if (dead) dead.nick = SIM.NICK_GEN[10]; const car = SIM.chars(P).find(c => SIM.autosOf(c).length); const ck = SIM.autosOf(car)[0]; car.cx = car.cx || {}; car.cx[ck] = Object.assign(car.cx[ck] || {}, { lack: car.gang }); car.bio.push({ d: P.day, t: 'Lässt den X in den Farben der Y lackieren.' }); P.stats.lack = 3;
  SIM.migrate10(P);
  ok(gen.concat(frm).every(c => SIM.nickOwner(P.ch[c.id].nick) === SIM.gangNickKey(P.gangs[c.gang])), 'Migration: Mitglieder mit neutralem/fremdem Namen bekommen einen Namen ihrer Gang');
  ok(!dead || P.ch[dead.id].nick === SIM.NICK_GEN[10], 'Migration: Tote behalten ihren Namen');
  const nm = SIM.chars(P).filter(c => c.st !== 'tot').map(c => c.nick); ok(nm.length === new Set(nm).size, 'Migration: Namen bleiben stadtweit eindeutig');
  ok(P.ch[car.id].cx[ck].lack == null && !P.stats.lack && !P.ch[car.id].bio.some(b => / lackieren\.$/.test(b.t)), 'Migration: Lackierungs-Daten aus v2.1 entfernt');
  let e = null; try { run(P, 20); } catch (x) { e = x; } ok(!e, 'migrierter Stand läuft weiter' + (e ? ': ' + e.message : '')); }
// ---------- 4) Ratenkauf beim Händler ----------
ok(SIM.RATE_MIN === 150000 && SIM.RATE_N === 30 && SIM.RATE_DP === 0.2, 'Ratenkauf: ab 150.000 $, 20 % Anzahlung, 30 Raten');
{ const S = SIM.newGame(33); run(S, 30); S.gangs.forEach(g => { g.rate = null; }); SIM.chars(S).forEach(c => { delete c.kr; }); /* v2.2.1: Kleinkredite raus, sonst ist der Boss gesperrt */ const g = SIM.alive(S)[0]; g.ruf = 400; g.money = 900000; g.income = 40000; g.upkeep = 5000; g.leader.traits.gier = 1e6; const boss = S.ch[g.leader.cid]; boss.st = 'frei'; /* 2.6: nach Balance-Runde 2 sitzt der Boss bei Seed 33 an Tag 30 im Knast – der Test braucht ihn frei */ boss.money = 200000; boss.items = boss.items.filter(k => C[k].cat !== 'auto');
  SIM.chars(S).filter(c => c.gang === g.id && c.role === 'kader').forEach(c => { c.money = 0; });
  const m0 = boss.money; let r = false; for (let i = 0; i < 80 && !r; i++) r = SIM.dealerRate(S, g); /* Käuferwahl ist zufällig (Boss 55 %, sonst Kader ohne Geld) */ const R = g.rate; const it = R && C[R.k];
  ok(r && R && R.d && R.cid === boss.id && it.cat === 'auto' && it.price >= 150000 && !it.ultra, 'Boss kauft beim Händler auf Raten: ' + (it ? it.name + ' (' + it.price + ' $)' : '–'));
  ok(R && Math.abs((m0 - boss.money) - it.price * 0.2) < 2 && R.left === 30 && R.per === Math.round(it.price * 0.8 / 30), '20 % Anzahlung aus eigener Tasche, 30 Raten à ' + (R && R.per) + ' $');
  ok(boss.items.includes(R.k) && /Auf Raten gekauft beim Autohändler/.test(boss.rec.io[R.k].h), 'Wagen in der Garage, Herkunft „Auf Raten gekauft beim Autohändler“');
  ok(!SIM.dealerRate(S, g), 'höchstens 1 Ratenvertrag pro Gang');
  ok(SIM.rateLock(S, boss, R.k), 'Ratenwagen ist gesperrt (kein Tausch/Verkauf während der Laufzeit)');
  const A = clone(S), gA = A.gangs[g.id], bA = A.ch[boss.id]; let paid = 0; for (let i = 0; i < 31 && gA.rate; i++) { const before = gA.money + bA.money; gA.leader.traits.gier = 0; SIM.ultraDaily(A); paid += before - (gA.money + bA.money); }
  ok(!gA.rate && bA.items.includes(R.k) && bA.bio.some(b => /Abbezahlt/.test(b.t)), 'nach 30 Raten abbezahlt, Wagen bleibt (' + Math.round(paid) + ' $ gezahlt)');
  const B = clone(S), gB = B.gangs[g.id], bB = B.ch[boss.id]; gB.leader.traits.gier = 0; for (let i = 0; i < 7; i++) { gB.money = 0; bB.money = 0; SIM.ultraDaily(B); }
  ok(!gB.rate && !bB.items.includes(R.k) && B.events.some(e => /Gerichtsvollzieher/.test(e.text) && e.cid === boss.id), 'offene Raten (6×) → Pfändung mit Ticker-Meldung');
  const K = clone(S); const gK = K.gangs[g.id]; gK.rate = null; K.ch[boss.id].st = 'haft'; const kd = SIM.chars(K).filter(c => c.gang === g.id && c.role === 'kader')[0]; if (kd) { kd.money = 150000; kd.items = kd.items.filter(k => C[k].cat !== 'auto'); }
  const rk = SIM.dealerRate(K, gK); ok(!kd || (rk && gK.rate.cid === kd.id), 'auch die Führungsriege kann auf Raten kaufen'); }
{ const S = SC.at(SIM, 44, 300); const tk = S.events.filter(e => e.title === 'Ratenkauf').length;
  ok((S.stats.dRate || 0) >= 2 && (S.stats.dRate || 0) <= 40, '300 Tage: ' + (S.stats.dRate || 0) + ' Ratenkäufe beim Händler (moderat)');
  ok(tk <= (S.stats.dRate || 0), 'Ticker nur bei echten Ereignissen (' + tk + ' Meldungen im Speicher)'); }
ok(/RATENVERTRAG/.test(UI) && /Auf Raten: noch/.test(UI) && /AUF RATEN/.test(UI), 'UI: Ratenvertrag im Fuhrpark, Hinweis in der Garage');
// ---------- 5) Gang-Lackierung entfernt ----------
ok(!/x\.lack|Gang-Lackierung: |lack !== g\.id|e\.l \* 0\.03/.test(SRC), 'sim.js: keine Lackier-Mechanik/-Boni mehr');
ok(!/Gang-Lack|glack|lacked/.test(UI) && !/glack|lacked/.test(CSS), 'UI/CSS: keine Lackierung mehr (Garage, Fuhrpark)');
{ const S = SC.at(SIM, 55, 120); ok(SIM.chars(S).every(c => !c.cx || Object.values(c.cx).every(x => x.lack == null)) && !S.stats.lack && S.events.every(e => !/lackieren|Gang-Lack/.test(e.text)), '120 Tage: keine Lackierungen, keine Lackier-Meldungen');
  ok(/gangCarPanels/.test(UI) && SIM.alive(S).every(g => g.fleet && g.fleet.l === undefined), 'Fuhrpark-Reiter bleibt (Fahrzeuge, Wert, Tuning, Vorlieben, Rennen, Händler)'); }
ok(SIM.TOP_GARAGE === false, 'TOP_GARAGE-Test abgeschaltet (v2.3)');
console.log(fail ? 'V22TEST: ' + fail + ' FEHLER (' + n + ' Prüfungen)' : 'V22TEST: alles ok (' + n + ' Prüfungen)'); process.exit(fail ? 1 : 0);
