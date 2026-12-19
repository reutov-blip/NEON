/* Paten-Kasse: Preise = Abbuchung, kein Doppelkassieren, Speichern verändert die Kasse nicht.
   node tools/econtest.js
   Ökonomie-Ziele (idle vs aktiv) stehen in der Messreihe, nicht als magischer Faktor hier. */
'use strict';
const SIM = require('../web/sim.js');
let fail = 0;
const ok = (c, m) => { console.log((c ? 'OK   ' : 'FAIL ') + m); if (!c) fail++; };

function roundTrip(S) {
  const cash = S.player.cash, day = S.day, gangs = SIM.alive(S).length;
  const raw = JSON.parse(JSON.stringify(S));
  if (raw.pate) { delete raw.pate._tribDay; delete raw.pate._u2Day; }
  SIM.hydrate(raw);
  return { raw, cash, day, gangs };
}

{
  const S = SIM.newGame(7, { sandbox: false });
  ok(S.player.cash === 50000, 'Startkasse 50.000 $, kein Sandkasten');
  for (let i = 0; i < 29; i++) SIM.tick(S);
  ok(S.day === 30 && Number.isFinite(S.player.cash) && S.player.cash >= 50000, 'Tag 30 läuft, Kasse endlich (' + S.player.cash + ')');
  const c = S.player.cash;
  SIM.PX.dailyTrib(S);
  ok(S.player.cash === c, 'Zweiter Tribut-Aufruf am selben Tag zahlt nicht noch einmal');
  SIM.PX.daily(S);
  ok(S.player.cash === c, 'Zweiter Tageslauf (Unterhalt/Immobilien/Börse) bucht nicht doppelt');
  const rt = roundTrip(S);
  ok(rt.raw.player.cash === rt.cash && rt.raw.day === rt.day, 'Hydrate ohne Tick lässt Paten-Kasse und Tag unverändert');
  ok(SIM.alive(rt.raw).length === rt.gangs, 'Hydrate lässt die lebenden Gangs stehen');
  SIM.PX.dailyTrib(rt.raw);
  ok(rt.raw.player.cash === rt.cash, 'Alter Stand ohne _tribDay kassiert den Tribut dieses Tags nicht ein zweites Mal');
  const g0 = SIM.alive(S).reduce((s, g) => s + g.money, 0);
  SIM.tick(rt.raw);
  ok(rt.raw.day === rt.day + 1, 'Nach dem Laden läuft genau ein neuer Tag');
  ok(Number.isFinite(rt.raw.player.cash), 'Kasse nach dem Folgetag endlich');
  const g1 = SIM.alive(rt.raw).reduce((s, g) => s + g.money, 0);
  ok(Number.isFinite(g1), 'Gang-Kassen nach dem Folgetag endlich');
  ok(Math.abs(g1 - g0) < Math.max(1, Math.abs(g0)) * 2, 'Ein Tag verschiebt die Gang-Kassen nicht ins Bodenlose');
}

{
  const S = SIM.newGame(11, { sandbox: false });
  for (let i = 0; i < 5; i++) SIM.tick(S);
  S.player.cash = 8000000;
  const off = (SIM.immoAngebote(S) || []).filter(o => o.frei !== false).sort((a, b) => a.preis - b.preis)[0];
  ok(!!off, 'Es gibt ein Immobilienangebot');
  const c0 = S.player.cash;
  const buy = SIM.immoKauf(S, off.x, off.y);
  ok(buy.ok && c0 - S.player.cash === off.preis, 'Immobilienkauf bucht genau den angezeigten Preis (' + off.preis + ')');
  const art = 'waschsalon';
  const quote = SIM.geschPreis(S, art, 0);
  const base = SIM.PATE_GESCH[art].preis;
  const c1 = S.player.cash;
  const bau = SIM.geschBau(S, buy.id, art);
  ok(bau.ok && c1 - S.player.cash === quote, 'Waschsalon kostet den ausgewiesenen Baupreis ' + quote + ' (Katalog ' + base + ')');
  const owned = S.pate.immo[0];
  const k = SIM.immoKasse(S, owned);
  const V = SIM.pateVermoegen(S);
  ok(k && V.ertragTag === k.brutto - k.anteil && V.unterhaltTag >= k.unterhalt, 'Vermögensanzeige: Tagesertrag ist brutto minus Zehnt, Unterhalt separat');
  const c2 = S.player.cash;
  const verk = SIM.immoVerkauf(S, owned.id);
  ok(verk.ok && S.player.cash - c2 < off.preis + quote, 'Sofortverkauf bringt weniger als Kauf plus Bau – keine Gelddruck-Schleife');
}

{
  const S = SIM.newGame(31, { sandbox: false });
  SIM.tick(S);
  S.player.cash = 2000000;
  const a = SIM.marktLage(S)[0];
  const n = 25;
  const cost = SIM.aktieKosten(a.kurs, n);
  const c0 = S.player.cash;
  ok(SIM.aktieKauf(S, a.k, n).ok && c0 - S.player.cash === cost, 'Aktienkauf bucht Kurs plus 1 % Spesen (' + cost + ')');
  const c1 = S.player.cash;
  ok(SIM.aktieVerkauf(S, a.k, n).ok && S.player.cash - c1 < cost, 'Sofortiger Rückverkauf liegt unter dem Kaufpreis');
  const fee = SIM.kontaktFee(S, 'presse');
  const price = SIM.kontaktPreis(S, 'presse');
  const c2 = S.player.cash;
  const kk = SIM.kontaktKauf(S, 'presse');
  ok(kk.ok && c2 - S.player.cash === price && S.pate.kontakte.presse.fee === fee, 'Kontakt: Kaufpreis und Tagesgage sind dieselben Zahlen wie in der Anzeige (' + price + ' / ' + fee + ')');
}

{
  let bad = 0;
  for (const seed of [7, 42, 101]) {
    const S = SIM.newGame(seed, { sandbox: false });
    for (let i = 0; i < 60; i++) {
      SIM.tick(S);
      if (!Number.isFinite(S.player.cash) || S.player.cash < 0) bad++;
      SIM.alive(S).forEach(g => { if (!Number.isFinite(g.money) || !Number.isFinite(g.members) || g.members < 0) bad++; });
    }
  }
  ok(bad === 0, '60 Tage, 3 Seeds: keine negative oder unendliche Paten-Kasse, keine kaputte Gang');
}

{
  const S = SIM.newGame(9, { sandbox: false });
  SIM.tick(S);
  const g = SIM.alive(S)[0];
  S.player.missions = [{ id: 't', k: 'aufstieg', a: g.id, n: 0, since: 1, until: 99, reward: 60, text: 'Mach die Testgang groß: 0 Blocks.', done: false }];
  S.player.touched = {};
  SIM.tick(S);
  ok(S.events.some(e => /ohne dich erledigt/.test(e.text || '')), 'Auftrag ohne Beteiligung wird erklärt, nicht still bezahlt');
  ok(!(S.pate.book || []).some(e => e.why === 'Auftrag erledigt'), 'Dabei fließt kein Geld in die Paten-Kasse');
  const T = SIM.newGame(9, { sandbox: false });
  SIM.tick(T);
  const g2 = SIM.alive(T)[0];
  T.player.missions = [{ id: 't', k: 'aufstieg', a: g2.id, n: 0, since: 1, until: 99, reward: 60, text: 'Mach die Testgang groß: 0 Blocks.', done: false }];
  T.player.touched = {}; T.player.toolOn = {}; T.player.toolOn[g2.id] = T.day;
  const c0 = T.player.cash;
  SIM.tick(T);
  ok((T.pate.book || []).some(e => e.why === 'Auftrag erledigt') && T.player.cash > c0, 'Dieselbe Aufgabe zahlt, wenn die Gang seit Beginn angefasst wurde');
}
{
  for (const seed of [7, 11, 31, 42, 77]) {
    const S = SIM.newGame(seed, { sandbox: false });
    const g0 = SIM.alive(S).reduce((s, g) => s + g.money, 0);
    while (S.day < 11) SIM.tick(S);
    const auftrag = (S.pate.book || []).filter(e => e.why === 'Auftrag erledigt').reduce((s, e) => s + e.amt, 0);
    ok(auftrag === 0, 'Seed ' + seed + ' Tag 11 untätig: Auftragsgeld ' + auftrag + ' (Spieltest Tag 8: 7.500 ohne Zutun)');
    ok(S.player.cash < 90000, 'Seed ' + seed + ' Tag 11 untätig: Paten-Kasse ' + S.player.cash + ' (Spieltest ohne Fix: 116.000, Start 50.000)');
    ok((SIM.achtInfo(S).v || 0) < 42, 'Seed ' + seed + ' Aufmerksamkeit ist ohne Hofhaltung gefallen (' + SIM.achtInfo(S).v + ')');
    const g1 = SIM.alive(S).reduce((s, g) => s + g.money, 0);
    ok(g1 > g0 * 0.85, 'Seed ' + seed + ' Gang-Kassen nicht ausgehungert (' + Math.round(g0) + ' → ' + Math.round(g1) + ')');
  }
  const idle = SIM.newGame(7, { sandbox: false });
  const spam = SIM.newGame(7, { sandbox: false });
  const hof = SIM.newGame(7, { sandbox: false });
  while (idle.day < 40) SIM.tick(idle);
  while (spam.day < 40) {
    SIM.tick(spam);
    (spam.decisions || []).filter(d => !d.done && d.npc !== 'pate').forEach(d => { try { SIM.decide(spam, d.id, d.def != null && d.def >= 0 ? d.def : 0, false); } catch (e) {} });
  }
  while (hof.day < 40) {
    SIM.tick(hof);
    (hof.decisions || []).filter(d => !d.done && d.npc === 'pate').forEach(d => { try { SIM.decide(hof, d.id, d.def != null && d.def >= 0 ? d.def : 0, false); } catch (e) {} });
  }
  ok(idle.player.cash < 120000, 'Tag 40 untätig bleibt unter Strippenzieher, ist ' + idle.player.cash);
  ok(Math.abs(spam.player.cash - idle.player.cash) < 15000, 'Straßenklicks und Gratis-Werkzeug heben die Kasse nicht (Spam ' + spam.player.cash + ', untätig ' + idle.player.cash + ')');
  ok(SIM.achtInfo(spam).v <= 5, 'Spam hält die Aufmerksamkeit nicht hoch (' + SIM.achtInfo(spam).v + ')');
  ok(SIM.achtInfo(hof).v <= SIM.PX.ACHT.hofCap + 0.1, 'Nur Paten-Entscheidungen bleiben unter der Mitte (' + SIM.achtInfo(hof).v + ', Deckel ' + SIM.PX.ACHT.hofCap + ')');
  const cap = SIM.newGame(3, { sandbox: false }); SIM.tick(cap); cap.pate.acht = 50;
  SIM.achtTouch(cap, 8, 'hof'); SIM.achtTouch(cap, 8, 'hof');
  ok(cap.pate.acht <= SIM.PX.ACHT.hofCap + 0.01, 'Hof-Klick bleibt bei ' + cap.pate.acht + ', Deckel ' + SIM.PX.ACHT.hofCap);
  const geld = cap.pate.acht;
  SIM.achtTouch(cap, 8, 'geld');
  ok(cap.pate.acht > geld && cap.pate.acht > SIM.PX.ACHT.hofCap, 'Bezahlte Handlung geht über die Mitte: ' + geld + ' → ' + cap.pate.acht);
  const freeze = SIM.newGame(3, { sandbox: false }); SIM.tick(freeze);
  const a0 = freeze.pate.acht;
  SIM.achtTouch(freeze, 0, 'hof');
  const touched = freeze.pate.achtTouched;
  while (freeze.day < freeze.day + 0) {}
  for (let i = 0; i < 6; i++) SIM.tick(freeze);
  ok(SIM.achtInfo(freeze).v < a0, 'Ein wirkungsloser Klick stoppt den Verfall nicht (' + a0 + ' → ' + SIM.achtInfo(freeze).v + ')');
  void touched;
}

{
  const S = SIM.newGame(5, { sandbox: false });
  while (S.day < 10) SIM.tick(S);
  const g = SIM.alive(S)[0];
  SIM.tribSet(S, g.id, 'pressen');
  const since = g.trib.since;
  SIM.tribSet(S, g.id, 'pressen');
  ok(g.trib.since === since, 'Dieselbe Tribut-Stufe setzt die Furcht-Uhr nicht zurück');
  while (S.day < 42) SIM.tick(S);
  SIM.tribSet(S, g.id, 'normal');
  SIM.tribSet(S, g.id, 'pressen');
  const info = SIM.tribInfo(S, g);
  ok(info && info.tyrannei && !info.furcht, 'Pressen kurz absetzen und wieder ansetzen bleibt Tyrannei (' + JSON.stringify(info) + ')');
  const P = SIM.newGame(5, { sandbox: false });
  while (P.day < 15) SIM.tick(P);
  P.player.cash = 400000;
  const al = SIM.alive(P);
  const c0 = P.player.cash;
  const Ag = SIM.planAgents(P, 'mord', { opt: 'figur', gang: al[0].id }).filter(a => !a.cdLeft);
  const pr = Ag.length ? SIM.useTool(P, 'mord', { plan: 1, agents: [Ag[0].key], gang: al[0].id, opt: 'figur' }) : { ok: false, msg: 'kein Agent' };
  ok(Ag.length && pr && pr.ok === false && /Figur/.test(pr.msg || '') && P.player.cash === c0, 'Plan ohne Figur wird vor der Abbuchung abgelehnt (' + (pr && pr.msg) + ')');
  const W = SIM.newGame(5, { sandbox: false });
  SIM.tick(W);
  W.player.cash = 200000;
  const gw = SIM.alive(W)[0];
  try { SIM.PX.useTool(W, 'waesche', { opt: 'waesche', gang: gw.id }); } catch (e) {}
  ok(!(W.player.toolOn && W.player.toolOn[gw.id]), 'Kostenloses Werkzeug sammelt keinen Auftrags-Anspruch');
}
console.log(fail ? 'ECONTEST: ' + fail + ' FEHLER' : 'ECONTEST: alles OK');
process.exit(fail ? 1 : 0);
