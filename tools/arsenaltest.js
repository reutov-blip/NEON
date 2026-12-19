// v1.1 Test: Arsenal – Beschaffungswege, Wirkung je Typ, Beschlagnahme-Reihenfolge, Diebstahl, Legendäre Unikate, Migration, UI
const SIM = require('../web/sim.js'); let fail = 0; const F = (ok, msg) => { if (!ok) { fail++; console.log('FEHL ' + msg); } else console.log('ok   ' + msg); };
const sum = A => SIM.ARM_W.reduce((s, k) => s + A[k], 0);
// 1) Migration: alter Spielstand ohne g.arm → Pistolen/Klingen, Summe = g.weapons
{ const S = SIM.newGame(77); for (let d = 0; d < 20; d++) SIM.tick(S); const g = SIM.alive(S)[0]; delete g.arm; g.weapons = 40; const A = SIM.armSync(g);
  F(A.pistole === 28 && A.klinge === 12 && sum(A) === 40, 'Migration: 40 Waffen → 28 Pistolen + 12 Klingen'); }
// 2) Summen-Kompatibilität: g.weapons bleibt Summe nach vielen Tagen in mehreren Seeds
let bad = 0, totRare = 0, deals = 0, small = 0, trade = 0, dieb = 0, kvAnn = 0, kvHs = 0, kvArms = 0, legMax = 0, legDup = 0, legGive = 0, zoll = 0, hafen = 0;
for (let seed = 1; seed <= 8; seed++) { const S = SIM.newGame(seed * 313); for (let d = 0; d < 400; d++) { SIM.tick(S);
    if (d % 50 === 0) SIM.alive(S).forEach(g => { const A = SIM.armSync(g); if (sum(A) !== g.weapons || SIM.ARM_W.some(k => A[k] < 0) || A.weste < 0) bad++; }); }
  const st = S.stats.arm || {}; deals += st.deal || 0; small += st.small || 0; trade += st.trade || 0; dieb += st.dieb || 0; kvAnn += st.kvAnn || 0; legGive += st.leg || 0;
  SIM.alive(S).forEach(g => { const A = g.arm; totRare += A.mp + A.sturm + A.sniper + A.spreng; (g.armLog || []).forEach(x => { if (/Zollchef/.test(x.t)) zoll++; if (/Hafen-Kontakte/.test(x.t)) hafen++; }); });
  const L = Object.keys(S.tres || {}).filter(k => SIM.TREAS[k] && SIM.TREAS[k].legW); legMax = Math.max(legMax, L.length); if (L.length > SIM.ARM_LEG.length) legDup++;
  const arch = (S.hs && S.hs.arch || []).concat(S.hs ? S.hs.list : []); arch.filter(h => h.k === 'waffenkonvoi').forEach(h => { kvHs++; if (h.arms) kvArms++; });
  // Ticker = Wahrheit: jeder seltene Händler-Kauf steht so im Ticker
  const ev = S.events.filter(e => / liefert: Die /.test(e.text)); ev.forEach(e => { const m = e.text.match(/kaufen (\d+)× /); if (!m) bad++; }); }
F(!bad, 'Summe der Waffentypen = g.weapons, keine negativen Bestände (8 Seeds × 400 Tage)');
F(deals > 100, 'Schwarzmarkt-Händler verkaufen (' + deals + ' Käufe in 8 Spielen)');
F(trade > 0, 'Waffenhandel zwischen Verbündeten (' + trade + ')'); F(dieb > 0, 'Diebstahl aus vollen Waffenlagern (' + dieb + ')');
F(kvAnn > 0 && kvHs > 0, 'Waffenkonvoi: ' + kvAnn + ' Gerüchte, ' + kvHs + ' Coups geplant, ' + kvArms + ' mit Waffenbeute'); F(zoll + hafen > 0, 'Beziehungen: Zollchef ' + zoll + ' / Hafen ' + hafen + ' Lieferungen');
F(legMax <= SIM.ARM_LEG.length && !legDup && legGive > 0, 'Legendäre Waffen einzigartig (max ' + legMax + ' von ' + SIM.ARM_LEG.length + ' im Umlauf, ' + legGive + ' neu vergeben)');
F(totRare > 0, 'Seltene Waffen im Umlauf (' + totRare + ')');
// 3) Wirkung je Typ
{ const S = SIM.newGame(4242); for (let d = 0; d < 30; d++) SIM.tick(S); const g = SIM.alive(S)[0]; g.members = 40; g.weapons = 0; g.arm = null; SIM.armSync(g);
  SIM.armAdd(g, 'pistole', 40); const q1 = SIM.armQ(g), s1 = SIM.strength(g); SIM.armTake(g, 'pistole', 20); SIM.armAdd(g, 'klinge', 20); const q0 = SIM.armQ(g); SIM.armTake(g, 'klinge', 20); SIM.armAdd(g, 'sturm', 20); const q2 = SIM.armQ(g), s2 = SIM.strength(g);
  F(Math.abs(q1 - 1) < 0.05 /* v1.6: kleine Händler-/Fabrik-Boni je nach Spielverlauf */ && q0 < q1 && q2 > q1 && s2 > s1, 'Kampfwert: Pistolen ' + q1.toFixed(2) + ' · mit Klingen ' + q0.toFixed(2) + ' · mit Sturmgewehren ' + q2.toFixed(2));
  SIM.armAdd(g, 'sturm', 500); F(SIM.armQ(g) <= 1.25 + 1e-9, 'Kampfwert je Mitglied gedeckelt (' + SIM.armQ(g).toFixed(2) + ')');
  const h = { klinge: 0, sturm: 0 }; const g2 = SIM.alive(S)[1]; g2.arm = null; g2.weapons = 0; SIM.armSync(g2); SIM.armAdd(g2, 'sturm', 15); const he0 = g2.heat; g.arm = null; g.weapons = 0; SIM.armSync(g); SIM.armAdd(g, 'klinge', 15); const hk0 = g.heat; g.heat = 10; g2.heat = 10; g.money = 0; g2.money = 0; /* v1.5: kein Tageseinkauf dazwischen */ SIM.armDaily(S);
  F(SIM.armHeat(g2) >= 0.4 && SIM.armHeat(g) === 0, 'Hitze: 15 Sturmgewehre +' + SIM.armHeat(g2).toFixed(2) + '/Tag, 15 Klingen +' + SIM.armHeat(g).toFixed(2));
  // Panzerwesten: weniger Verluste
  let a = 0, b = 0; g.members = 60; g.arm.weste = 0; for (let i = 0; i < 2000; i++) a += SIM.armVest(S, g, 3); g.arm.weste = 30; for (let i = 0; i < 2000; i++) b += SIM.armVest(S, g, 3); F(b < a * 0.85, 'Panzerwesten senken Verluste (' + a + ' → ' + b + ')');
  // Schrotflinten: Verteidigung im eigenen Revier
  const wins = sh => { let w = 0; for (let i = 0; i < 300; i++) { const T = JSON.parse(JSON.stringify(S)); const A = SIM.alive(T); const at = A[0], df = A[1]; at.members = 80; df.members = 50; at.arm = null; df.arm = null; at.weapons = 80; df.weapons = 50; SIM.armSync(at); SIM.armSync(df); at.arm.pistole = 80; at.arm.klinge = 0; df.arm.pistole = 50 - sh; df.arm.klinge = 0; df.arm.schrot = sh; at.respect = df.respect = 50;
      const c = T.cells.find(x => x.owner === df.id && !(x.x === df.hq[0] && x.y === df.hq[1])); if (!c) continue; T.rng = 1000 + i * 7919; SIM.battle(T, at.id, df, c, false, []); if (c.owner === df.id) w++; } return w; };
  const w0 = wins(0), w1 = wins(30); F(w1 > w0, 'Schrotflinten verbessern Verteidigung (' + w0 + ' → ' + w1 + ' gehaltene Blocks von 300)'); }
// 4) Beschlagnahme: zuerst die wertvollsten Stücke
{ const S = SIM.newGame(9); for (let d = 0; d < 5; d++) SIM.tick(S); const g = SIM.alive(S)[0]; g.arm = null; g.weapons = 0; SIM.armSync(g); SIM.armAdd(g, 'pistole', 20); SIM.armAdd(g, 'sturm', 3); SIM.armAdd(g, 'sniper', 1); SIM.armAdd(g, 'mp', 2);
  const z = SIM.armSeize(g, 5); F(z.sniper === 1 && z.sturm === 3 && z.mp === 1 && !z.pistole && g.weapons === 21, 'Razzia nimmt zuerst Scharfschützengewehr, Sturmgewehre, MP (' + SIM.armList(z) + ')');
  // Gott-Werkzeug mit Typwahl
  S.player.shadow = 99999; S.player.cd = {}; const w0 = g.arm.sturm, h0 = g.heat; /* 2.6: Waffenlieferung hat Optionen – Sturmgewehre sind „seltene Ware“ und brauchen den Kontakt Hafen und Zoll */ const TM = require('./toolmap')(SIM); TM.rich(S);
  const rb = SIM.useTool(S, 'waffen', { gang: g.id, wtyp: 'sturm', opt: 'billig' }); F(rb.ok && g.arm.sturm === w0, 'Billige Ware liefert keine Sturmgewehre (' + (rb.msg || '').slice(0, 60) + ')');
  if (S.pate && S.pate.cd) S.pate.cd = {}; S.player.cd = {}; if (S.pate && S.pate.kontakte) delete S.pate.kontakte.hafen; const st1 = SIM.toolState(S, 'waffen', { gang: g.id, wtyp: 'sturm', opt: 'selten' }); F(/Kontakt|Hafen/.test(st1.reason || ''), 'Seltene Ware ohne Hafen-Kontakt gesperrt: ' + (st1.reason || '–'));
  TM.grant(S, 'hafen'); if (S.pate && S.pate.cd) S.pate.cd = {}; S.player.cd = {}; const h1 = g.heat; const r = SIM.useTool(S, 'waffen', { gang: g.id, wtyp: 'sturm', opt: 'selten' }); F(r.ok && g.arm.sturm === w0 + SIM.ARM_GIFT.sturm && g.heat > h1, 'Gott-Werkzeug Waffenlieferung (seltene Ware, Sturmgewehre): +' + (g.arm.sturm - w0) + ', ' + (r.msg || ''));
  const tl = SIM.TOOLS.find(t => t.id === 'waffen'); F(tl.fields.includes('wtyp'), 'Werkzeug hat Feld Waffentyp'); }
// 5) Diebstahl erzwingen
{ let hit = 0, txtOk = 0; for (let seed = 1; seed <= 30 && !hit; seed++) { const S = SIM.newGame(seed * 7); for (let d = 0; d < 40; d++) SIM.tick(S); const al = SIM.alive(S); const g = al[0]; g.members = 30; SIM.armAdd(g, 'sturm', 30); SIM.armAdd(g, 'pistole', 40); al.forEach(o => { if (o.id !== g.id) S.rel[o.id][g.id].op = -80; });
    for (let d = 0; d < 300 && !hit; d++) { const n0 = (S.stats.arm || {}).dieb || 0; const s0 = g.arm.sturm; SIM.armDaily(S); if (((S.stats.arm || {}).dieb || 0) > n0) { hit = 1; const e = S.events[S.events.length - 1]; const lost = s0 - g.arm.sturm; if (e.text.includes(lost + ' Sturmgewehr') || lost === 0) txtOk = 1; } } }
  F(hit && txtOk, 'Diebstahl: Einbruch ins volle Lager, Ticker nennt die gestohlene Menge'); }
// 6) Hauptwaffe in der Akte
{ const S = SIM.newGame(5); for (let d = 0; d < 60; d++) SIM.tick(S); const cs = SIM.chars(S).filter(c => c.st === 'frei' && c.gang >= 0); const M = SIM.MK; const gs = cs.map(c => M.gear(S, c)).filter(Boolean); F(gs.length === cs.length && gs.filter(x => x.w).length >= cs.length * 0.6 && gs.some(x => x.w && /pistole|revolver/.test(M.item(x.w).k)), 'Ausrüstung je Figur bestimmt (' + gs.filter(x => x.w).length + ' von ' + cs.length + ' mit Waffe)');
  const g0 = SIM.alive(S)[0]; const LK = Object.keys(M.LEGX).find(k => !S.tres[k]); S.tres[LK] = { o: g0.id, h: g0.id, d: S.day, by: null }; const bg = M.gear(S, S.ch[g0.leader.cid]); F(bg.leg.includes(LK) && bg.rank === 0, 'Boss trägt die legendäre Waffe der Gang (' + SIM.TREAS[LK].name + ')'); }
console.log(fail ? 'ARSENALTEST: FEHLER (' + fail + ')' : 'ARSENALTEST (Sim): alles OK');
// 7) UI
(async () => { let puppeteer; try { puppeteer = require('puppeteer-core'); } catch (e) { console.log('UI übersprungen (kein puppeteer)'); process.exit(fail ? 1 : 0); }
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files', '--use-gl=swiftshader'] }); const errs = [];
  const p = await b.newPage(); await p.setViewport({ width: 915, height: 412, deviceScaleFactor: 1, isMobile: true, hasTouch: true }); p.on('pageerror', e => errs.push(String(e)));
  await p.goto('file:///workspace/neon-syndikat/web/index.html?seed=4242&pause=1&demo=150&view=gangarm'); await new Promise(r => setTimeout(r, 4000));
  const r = await p.evaluate(() => { const o = document.querySelector('.overlay:not(.hidden)'); const t = o ? o.innerText : ''; return { rows: o ? o.querySelectorAll('.mkmid .mkrow').length : 0, net: /Schwarzmarkt-Netzwerk/i.test(t), deal: o ? o.querySelectorAll('.mkdeal').length : 0, tabs: o ? o.querySelectorAll('.mkt').length : 0, tab: !!document.querySelector('[data-gtab="arm"].on') }; });
  F(r.rows >= 3 && r.net && r.deal >= 3 && r.tabs === 3 && r.tab, 'UI: Arsenal-Tab mit ' + r.rows + ' Besitz-Zeilen, Schwarzmarkt-Netzwerk mit ' + r.deal + ' Händlern');
  const k = await p.evaluate(async () => { document.querySelector('.mkt[data-mkv="kat"]').click(); await new Promise(r => setTimeout(r, 300)); const n = document.querySelectorAll('.mkcat').length; document.querySelector('.mkcat[data-mkv="cat:pistolen"]').click(); await new Promise(r => setTimeout(r, 300)); const m = document.querySelectorAll('.mkmid .mkrow').length; /* 2.6: neue Luxus-Modelle (w26_*) haben nur eine Variante – geprüft wird das Modell mit den meisten Varianten */ let v = 0; const mods = [...document.querySelectorAll('.mkmid .mkrow[data-mkv^="mod:"]')].map(x => x.dataset.mkv); for (const mv of mods) { const el = document.querySelector('.mkmid .mkrow[data-mkv="' + mv + '"]'); if (!el) continue; el.click(); await new Promise(r => setTimeout(r, 200)); v = Math.max(v, document.querySelectorAll('.mkvar').length); if (v >= 2) break; document.querySelector('.mkcat[data-mkv="cat:pistolen"]') ? document.querySelector('.mkcat[data-mkv="cat:pistolen"]').click() : (document.querySelector('.mkt[data-mkv="kat"]').click(), await new Promise(r => setTimeout(r, 200)), document.querySelector('.mkcat[data-mkv="cat:pistolen"]').click()); await new Promise(r => setTimeout(r, 200)); } document.querySelector('.mkt[data-mkv="leg"]').click(); await new Promise(r => setTimeout(r, 300)); const l = document.querySelectorAll('.mkleg').length, u = document.querySelectorAll('.mkleg.unk').length; return { n, m, v, l, u }; });
  F(k.n === 14 && k.m >= 6 && k.v >= 2 && k.l >= 10 && k.u >= 1, 'UI: Katalog ' + k.n + ' Kategorien → ' + k.m + ' Pistolen → ' + k.v + ' Varianten · Legenden ' + k.l + ' (davon ' + k.u + ' „???“)');
  await p.goto('file:///workspace/neon-syndikat/web/index.html?seed=4242&pause=1&demo=150&view=chararm'); await new Promise(r => setTimeout(r, 3500));
  const c = await p.evaluate(() => /AUSRÜSTUNG/.test(document.body.innerText) && !!document.querySelector('.lt.mkl')); F(c, 'UI: Akte zeigt Ausrüstung (antippbar)');
  F(!errs.length, 'UI ohne Seitenfehler ' + errs.slice(0, 2).join(' | ')); await b.close();
  console.log(fail ? 'ARSENALTEST: FEHLER (' + fail + ')' : 'ARSENALTEST: alles OK'); process.exit(fail ? 1 : 0); })();
