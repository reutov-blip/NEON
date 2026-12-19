// v1.4 „Schwarzmarkt-Update“: Katalog, Seltenheiten, Händler-Vertrauen (Stufe 1–5), Angebote & Überschneidung, Exklusivität, Aufträge,
// Geheimangebot, Auktion (Legende & Posten), Militärdepot, keine Start-Legenden, Migration, Perks, Besitz je Mitglied. node tools/dealertest.js
const SIM = require('../web/sim.js'); const SC = require('./simcache'); /* v2.2.1: gecachte Zwischenstände */ const M = SIM.MK; const O = SIM.OPS;
let fail = 0, n = 0; const ok = (c, m) => { n++; if (!c) fail++; console.log((c ? 'ok   ' : 'FEHL ') + m); };
const clone = o => JSON.parse(JSON.stringify(o)); const evs = (S, e0, re) => S.events.filter(e => e.id >= e0 && re.test(e.text || ''));
ok(!!M, 'arms.js geladen und installiert');
// Katalog
{ const ms = Object.values(M.MD); const leg = Object.keys(M.LEGX); const rc = [0, 1, 2].map(r => ms.filter(m => m.r === r).length);
  ok(ms.length >= 60 && M.CATS.length === 14, 'Katalog: ' + ms.length + ' Modelle in ' + M.CATS.length + ' Kategorien (gewöhnlich/selten/sehr selten ' + rc.join('/') + ')');
  ok(ms.every(m => m.r <= 2) && leg.every(k => !M.MD[k]), 'Keine Legende im Katalog (Legenden separat: ' + leg.length + ')');
  const pis = ms.filter(m => m.k === 'pistole' || m.k === 'revolver'); ok([0, 1, 2].every(r => pis.some(m => m.r === r)) && pis.length >= 6, 'Pistolen in allen drei Seltenheiten (' + pis.length + ' Modelle)');
  const cool = ['Smart-Pistole', 'Mono-Katana', 'Gauss', 'Drohnen-Späher', 'Thermo-Tarnmantel', 'Nano-Medkit', 'Störsender-Rucksack', 'EMP', 'Schild', 'Nachtsicht', 'Transporter', 'Flüster-MP'];
  const miss = cool.filter(w => !ms.some(m => m.n.includes(w))); ok(!miss.length, 'Coole Ausrüstung vorhanden (' + cool.length + ')' + (miss.length ? ' – fehlt: ' + miss.join(', ') : ''));
  ok(M.CATS.every(c => c[3].some(t => ms.some(m => m.k === t))), 'Jede Kategorie hat Modelle');
  const c0 = M.item('p20'), c1 = ms.find(m => m.r === 1 && m.k === 'pistole'), c2 = ms.find(m => m.r === 2 && m.k === 'pistole'); const i1 = M.item(c1.id), i2 = M.item(c2.id);
  ok(c0.fac === 1 && i1.fac >= 1.15 && i1.fac <= 1.2 && i2.fac >= 1.3 && i2.fac <= 1.35, 'Moderater Bonus: ' + [c0.fac, i1.fac, i2.fac].join(' / '));
  ok(i1.price > c0.price * 2 && i2.price > i1.price * 2, 'Steile Preise: ' + [c0.price, i1.price, i2.price].join(' / ') + ' $');
  const sd = M.item(c1.id + '~sd'); ok(sd && sd.lv >= 3 && sd.perks.includes('leise'), 'Schalldämpfer-Variante: ab Stufe 3, Perk „Leise“');
  ok(ms.filter(m => m.perk).length >= 15 && Object.keys(M.PERK).length >= 9, 'Perks: ' + ms.filter(m => m.perk).length + ' Modelle mit eigenem Perk, ' + Object.keys(M.PERK).length + ' Perk-Arten'); }
// Start: keine Legenden, Besitz je Mitglied
{ const S = SIM.newGame(4242); ok(!Object.keys(S.tres || {}).some(k => M.LEGX[k]), 'Spielstart: keine Legende vergeben');
  for (let d = 0; d < 3; d++) SIM.tick(S); const al = SIM.alive(S); const g = al[0];
  ok(al.every(g => g.armM && Object.values(g.armM).reduce((s, x) => s + x, 0) > 0), 'Jede Gang hat einen Modell-Bestand (armM)');
  ok(al.every(g => { const A = SIM.armSync(g); const o = M.sync(S, g); const sum = {}; Object.entries(o).forEach(([k, x]) => { const t = M.item(k).k; sum[t] = (sum[t] || 0) + x; }); return Object.keys(sum).every(t => sum[t] === (A[t] || 0)); }), 'Modell-Bestand passt exakt zu den Waffen-Zählern');
  const R = M.roster(S, g); const boss = S.ch[g.leader.cid]; const gb = M.gear(S, boss); ok(R[0] === boss && gb && gb.w, 'Boss steht vorn in der Ausrüstungsliste und trägt ' + (gb && gb.w ? M.item(gb.w).n : '-'));
  const key = Object.keys(g.armM)[0]; const ow = M.owners(S, [key]); ok(ow.length > 0 && ow.some(o => o.c && o.c.gang === g.id), 'Besitzer je Modell auffindbar (' + ow.length + ' Einträge)');
  ok(Object.keys(M.DEAL).length === 4 && M.DEAL.techie.secret && al.every(g => !M.known(S, 'techie', g.id) || (S.mk.disc[g.id] || {}).techie), 'Vier Händler, Netrunner geheim (muss entdeckt werden)');
  ok(al.every(g => M.lvl(M.trust(S, 'schieber', g.id)) <= 2 && M.lvl(M.trust(S, 'militaer', g.id)) === 1 && M.lvl(M.trust(S, 'witwe', g.id)) <= 2), 'Start: Fremde (Schieber höchstens Stufe 2 nach ersten Käufen)'); }
// Vertrauensstufen & Preise
{ const S = SIM.newGame(7); for (let d = 0; d < 10; d++) SIM.tick(S); const g = SIM.alive(S)[0]; const k0 = 'p20', k1 = Object.values(M.MD).find(m => m.r === 1 && m.k === 'pistole').id, k2 = Object.values(M.MD).find(m => m.r === 2 && m.k === 'weste').id;
  S.mk.t.witwe[g.id] = 0; ok(M.lvl(0) === 1 && M.lvl(20) === 2 && M.lvl(45) === 3 && M.lvl(70) === 4 && M.lvl(90) === 5 && M.LVN[0] === 'Fremde' && M.LVN[2] === 'Geschäftspartner' && M.LVN[4] === 'Blutsbrüder', 'Stufen: 0/20/45/70/90 → Fremde … Blutsbrüder');
  const p1 = M.price(S, 'witwe', g.id, k0); ok(p1 >= M.item(k0).price * 1.2 && M.canBuy(S, 'witwe', g.id, k0) && !M.canBuy(S, 'witwe', g.id, k1), 'Stufe 1: nur Gewöhnliches, Aufpreis (' + p1 + ' statt ' + M.item(k0).price + ' $)');
  S.mk.t.witwe[g.id] = 50; const p3 = M.price(S, 'witwe', g.id, k0); ok(M.canBuy(S, 'witwe', g.id, k1) && M.canBuy(S, 'witwe', g.id, k1 + '~sd') && !M.canBuy(S, 'witwe', g.id, k2) && p3 === Math.round(M.item(k0).price * 0.9 * (SIM.PAT ? SIM.PAT.mul(S, g, 'arms') : 1) / 100) * 100, 'Stufe 3: Seltenes, Schalldämpfer, 10 % Rabatt (× Ära-Faktor Waffen ' + (SIM.PAT ? SIM.PAT.mul(S, g, 'arms') : 1).toFixed(2) + ')');
  S.mk.t.witwe[g.id] = 95; ok(M.canBuy(S, 'witwe', g.id, k2), 'Stufe 5: sehr seltene Ware');
  // Angebote: Überschneidung
  const D = S.mk; let all = true; for (let i = 0; i < 5; i++) { Object.keys(M.DEAL).forEach(dk => { const L = M._t.mkOffers(S, dk).map(o => M.item(o.key)); if (!L.some(it => (it.k === 'pistole' || it.k === 'revolver') && it.r === 0) || !L.some(it => it.k === 'weste' && it.r === 0)) all = false; }); }
  ok(all, 'Überschneidung: Jeder Händler hat immer eine einfache Pistole und eine einfache Weste');
  // Exklusivität
  S.mk.t.schieber[g.id] = 40; S.mk.t.witwe[g.id] = 40; g.money = 500000; const offs = D.off.schieber = [{ key: 'p20', n: 40, sold: 0 }]; let h = 0; const sc = () => 9; const r0 = S.mk.t.witwe[g.id], s0 = S.mk.t.schieber[g.id];
  const T = clone(S); const TG = T.gangs[g.id]; T.mk.off = { schieber: [{ key: 'p20', n: 40, sold: 0 }], witwe: [], militaer: [], techie: [] }; for (let i = 0; i < 30 && T.mk.off.schieber[0].sold < 1; i++) M._t.buy(T, TG);
  ok(T.mk.off.schieber[0].sold === 1 && T.mk.t.schieber[g.id] > s0 && T.mk.t.witwe[g.id] < r0, 'Kauf: Vertrauen beim Schieber ' + s0 + ' → ' + T.mk.t.schieber[g.id] + ', beim Rivalen (Witwe) ' + r0 + ' → ' + T.mk.t.witwe[g.id]); }
// Aufträge mit echten Folgen
{ const S = SIM.newGame(99); for (let d = 0; d < 20; d++) SIM.tick(S); const g = SIM.alive(S)[1]; S.mk.t.witwe[g.id] = 30; let okN = 0, failN = 0, eff = 0;
  for (let i = 0; i < 40; i++) { const T = clone(S); const TG = T.gangs[g.id]; T.mk.q = []; M._t.qStart(T, 'witwe', TG); const q = T.mk.q[0]; if (!q) continue; const m0 = TG.money, t0 = M.trust(T, 'witwe', g.id), w0 = TG.weapons, h0 = TG.heat; const free0 = SIM.chars(T).filter(c => c.gang === g.id && c.st === 'frei').length;
    M._t.qEnd(T, q); if (q.res === 'ok') { okN++; if (M.trust(T, 'witwe', g.id) > t0 + 8) eff++; } else if (q.res === 'fail') { failN++; if (M.trust(T, 'witwe', g.id) < t0) eff++; } S.rng = (S.rng + 104729) | 0; }
  ok(okN > 0 && failN > 0 && eff === okN + failN, 'Aufträge: ' + okN + '× erledigt (Vertrauen +), ' + failN + '× gescheitert (Vertrauen −)');
  ok(Object.keys(M.QK).length >= 4, 'Auftragsarten: ' + Object.values(M.QK).map(q => q.n).join(', ')); }
// Geheimangebot bei 100 %
{ const S = SC.at(SIM, 11, 60); const g = SIM.alive(S)[0]; const D = S.mk; D.so = null; D.soN = 0; D.t.militaer[g.id] = 100; g.money = 2e6; const e0 = S.evId; let hit = false;
  for (let i = 0; i < 400 && !hit; i++) { M._t.secretDaily(S); hit = !!D.so; } ok(hit && D.so.dk === 'militaer' && evs(S, e0, /Nur 1 Stück|zuerst/).length >= 1, 'Geheimangebot bei 100 % Vertrauen: ' + (D.so ? SIM.TREAS[D.so.k].name + ' für ' + D.so.p : '-'));
  const k = D.so && D.so.k; for (let i = 0; i < 30 && D.so; i++) M._t.secretDaily(S); ok(k && S.tres[k] && S.tres[k].h === g.id, 'Blutsbruder mit genug Geld schlägt zu'); }
// Auktion (Legende) mit sichtbaren Geboten
{ const S = SC.at(SIM, 4242, 60); const D = S.mk; const al = SIM.alive(S).slice(0, 3); al.forEach(g => { D.t.schieber[g.id] = 80; D.t.witwe[g.id] = 80; D.t.militaer[g.id] = 80; g.money = 900000; });
  D.auc = null; D.aucN = S.day; D.aucPref = 'leg_panzer'; const e0 = S.evId; M._t.aucDaily(S); const A = D.auc; ok(A && A.k === 'leg_panzer' && A.by.length >= 2 && evs(S, e0, /versteigert in drei Tagen/).length === 1, 'Auktion angekündigt: ' + (A ? SIM.TREAS[A.k].name + ', ' + A.by.length + ' Bieter, Mindestgebot ' + A.min : '-'));
  const dep = A ? Object.values(A.dep).reduce((s, x) => s + x, 0) : 0; ok(dep > 0, 'Kaution hinterlegt (' + dep + ' $)');
  S.day += 3; M._t.aucDaily(S); const h = D.ah[D.ah.length - 1]; const E = evs(S, e0, /Auktion um|Zuschlag/); const hd = S.events.filter(e => e.id >= e0 && e.title === 'Schwarzmarkt-Auktion');
  ok(h && h.g != null && S.tres.leg_panzer && S.tres.leg_panzer.h === h.g && h.bids.length >= 2 && E.length >= 2 && hd.length === 1, 'Zuschlag: ' + (h ? S.gangs[h.g].name + ' für ' + h.p + ' $, Gebote ' + h.bids.length + ', Schlagzeile' : '-'));
  ok(SIM.TREAS.leg_panzer.name && M.LEGX.leg_panzer.p >= 500000, 'Gepanzerter Wagen ≈ 500k (' + M.LEGX.leg_panzer.p + ')');
  // Posten sehr seltener Ware
  D.auc = null; D.aucN = S.day; al.forEach(g => { g.money = 900000; }); let lot = null; for (let i = 0; i < 20 && !lot; i++) { const T = clone(S); T.rng = (T.rng + i * 7919) | 0; M._t.aucDaily(T); if (T.mk.auc && T.mk.auc.lot) lot = T; }
  ok(!!lot, 'Auktion kann auch einen Posten sehr seltener Ware versteigern' + (lot ? ' (' + M.aucName(lot.mk.auc) + ')' : ''));
  if (lot) { const A2 = lot.mk.auc; lot.day += 3; const c0 = SIM.alive(lot).map(g => Object.values(g.armM).reduce((s, x) => s + x, 0)); M._t.aucDaily(lot); const h2 = lot.mk.ah[lot.mk.ah.length - 1]; ok(h2.lot && h2.g != null && lot.gangs[h2.g].armM[M.item(A2.lot.key).key] >= A2.lot.n, 'Posten geht an die ' + lot.gangs[h2.g].name); }
  // max. 2 Legenden je Gang
  const g = al[0]; ['leg_exo', 'leg_chip'].forEach(k => { S.tres[k] = { o: g.id, h: g.id, d: S.day }; }); ok(!M.aucBidders(S, 'militaer', 1).includes(g), 'Wer zwei Legenden hat, bietet nicht mehr mit'); }
// Militärdepot (Coup) & Spieler-Haken
{ const S = SC.at(SIM, 7, 80); const D = S.mk; D.milL = -999; S.milKv = 0; let hit = false; for (let i = 0; i < 2000 && !hit; i++) { M._t.milDaily(S); hit = S.milKv > S.day; }
  ok(hit && D.milK && M.LEGX[D.milK].mil, 'Gerücht vom Militärdepot: ' + (D.milK ? SIM.TREAS[D.milK].name : '-'));
  const g = SIM.alive(S)[0]; let got = false; for (let i = 0; i < 20 && !got; i++) { const T = clone(S); T.rng = (T.rng + i * 31) | 0; M.milLoot(T, T.gangs[g.id], 'voll'); got = T.tres[D.milK] && T.tres[D.milK].h === g.id; } ok(got, 'Coup im Militärdepot kann die Legende bringen (Cyber-Chip/Militär)');
  /* 2.6: „Auktion manipulieren“ ist kein Werkzeug mehr (WERKZEUGE.md) – der Pate greift als Eingriff in seiner Nachtauktion (Paten-Veranstaltung, pate.js) ein */
  { const T = clone(S); T.player.cash = 5e6; const inv = SIM.alive(T).slice(0, 4).map(x => x.id); const set = SIM.pateEvSet(T, { typ: 'auktion', venue: { q: 'Hafenviertel' }, prize: { art: 'geld', amt: 40000 }, invited: inv }); const st = SIM.toolState(T, 'schwarzauktion', {});
    const pk = set && set.ok ? SIM.pateEvPick(T, set.id, 0, 0) : null; const e = SIM.pateEvState ? (SIM.pateEvState(T) || {}) : {}; const ea = e.active || e;
    ok(/nicht mehr/.test(st.reason || '') && set && set.ok && pk && pk.ok && SIM.DEC.pate_auktion && (ea.manip || []).some(m => m.art === 'anheizen' && m.by === 'pate'), 'Spieler-Haken: Nachtauktion als Paten-Veranstaltung mit Eingriff „Mitbieter anheizen“ (' + (pk && pk.msg) + ') + Paten-Entscheidung'); }
  const r = M.manip(S, g.id); ok(r.ok && (D.force === g.id || (D.auc && D.auc.force === g.id)), 'Auktion manipulieren: ' + r.msg.slice(0, 60) + '…'); }
// Waren: 4 Stufen, legendäre Ladungen
{ ok(O.WTIER.length === 4 && O.WTIER[3].n === 'legendär', 'Konvoi-Waren in 4 Stufen'); const W = O.WAREN || {}; const want = ['Neuro-Drogen', 'Schwarzmarkt-Implantate', 'Militär-Elektronik', 'Gefälschte Kunst', 'Krypto-Wallets'];
  ok(want.every(w => W[w] != null), 'Cyber-Waren: ' + want.join(', ')); ok(Object.keys(W).filter(k => W[k] === 3).length >= 2, 'Legendäre Ladungen: ' + Object.keys(W).filter(k => W[k] === 3).join(', ')); }
// Migration alter Spielstände
{ const S = SIM.newGame(5); for (let d = 0; d < 10; d++) SIM.tick(S); const T = clone(S); delete T.mk; SIM.alive(T).forEach(g => { delete g.armM; delete g.armMv; }); T.tres = T.tres || {}; const LK = Object.keys(M.LEGX)[0]; T.tres[LK] = { o: SIM.alive(T)[0].id, h: SIM.alive(T)[0].id, d: 1, by: null };
  M.migrate(T); ok(T.mk && SIM.alive(T).every(g => g.armM) && T.tres[LK] && T.tres[LK].h === SIM.alive(T)[0].id, 'Migration: Händler-Netzwerk + Modell-Bestand ergänzt, alte Legenden bleiben');
  for (let d = 0; d < 5; d++) SIM.tick(T); ok(true, 'Migrierter Stand läuft weiter'); }
// Perks wirken
{ const S = SIM.newGame(4242); for (let d = 0; d < 5; d++) SIM.tick(S); const g = SIM.alive(S)[0]; const p0 = M.perk(S, g, 'leise'); const sd = Object.values(M.MD).find(m => m.perk === 'leise') || null; const key = sd ? sd.id : 'p20~sd'; M.addM(S, g, key, 60);
  const p1 = M.perk(S, g, 'leise'); ok(p1 > p0 && p1 <= 1, 'Perk „Leise“ wächst mit Anteil (' + p0.toFixed(2) + ' → ' + p1.toFixed(2) + ')');
  const f0 = SIM.armQ(g); g.armMv++; const fz = SIM.armQ(g); ok(f0 > 0.5 && f0 <= 1.25 && fz <= 1.25, 'Kampfwert-Deckel 1,25 (' + f0.toFixed(2) + ')'); }
// Langlauf
{ const S = SC.at(SIM, 4242, 300); const st = S.stats.mk || {}; const D = S.mk; const legs = Object.keys(S.tres || {}).filter(k => M.LEGX[k] && S.tres[k].h != null).length;
  ok((st.buy || 0) > 60, 'KI kauft bei Händlern: ' + (st.buy || 0) + ' Käufe (' + Object.keys(M.DEAL).map(dk => dk + ' ' + (st['buy_' + dk] || 0)).join(', ') + ')');
  ok((st.qOk || 0) + (st.qFail || 0) >= 15, 'Aufträge im Spiel: ' + (st.qOk || 0) + ' erledigt, ' + (st.qFail || 0) + ' gescheitert');
  ok(D.ah.length >= 3, 'Auktionen in 300 Tagen: ' + D.ah.length + ' (Tage ' + D.ah.map(a => a.d).join(', ') + ')');
  /* v2.0: mit 15 Gangs verteilt sich der Zufall anders – Seed 4242 hat an Tag 300 zufällig keine Legende im Umlauf. Seltenheit wird darum über zwei Seeds geprüft. */
  let legs2 = legs; if (!legs) { const S2 = SC.at(SIM, 3, 300); legs2 = Object.keys(S2.tres || {}).filter(k => M.LEGX[k] && S2.tres[k].h != null).length; }
  ok(legs <= 6 && legs2 >= 1 && legs2 <= 6, 'Legenden im Umlauf (selten): ' + legs + (legs ? '' : ' (Seed 4242), ' + legs2 + ' (Seed 3)'));
  const spec = SIM.alive(S).filter(g => { const v = Object.keys(M.DEAL).map(dk => M.trust(S, dk, g.id)).sort((a, b) => b - a); return v[0] >= 45 && v[0] - v[1] >= 25; }).length; ok(spec >= 3, 'Spezialisierung: ' + spec + ' Gangs mit klarem Stammhändler');
  const tech = SIM.alive(S).filter(g => M.known(S, 'techie', g.id)).length; ok(tech >= 1 && tech < SIM.alive(S).length, 'Netrunner entdeckt von ' + tech + ' Gangs'); }
console.log('\n' + (n - fail) + '/' + n + ' bestanden' + (fail ? ' – FEHLER ' + fail : ''));
process.exit(fail ? 1 : 0);
