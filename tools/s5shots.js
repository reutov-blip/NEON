// v2.3 Schritt 5 (Phase A): Hochformat-Screenshots der Lebendigen Karte + Frame-Zeiten. node tools/s5shots.js
const puppeteer = require('puppeteer-core'); const W = ms => new Promise(r => setTimeout(r, ms)); const OUT = '/workspace/neon-syndikat/tmp/verbessern/schritt5/shots/';
let fail = 0; const ok = (c, m) => { if (!c) fail++; console.log((c ? 'OK    ' : 'FAIL  ') + m); };
(async () => { const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files', '--use-gl=swiftshader'] });
  const p = await b.newPage(); await p.setViewport({ width: 412, height: 915, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.evaluateOnNewDocument(() => { try { localStorage.removeItem('ns_mapmode_v23'); localStorage.setItem('neon-syndikat-opts', JSON.stringify({ popups: false })); } catch (e) { } });
  await p.goto('file:///workspace/neon-syndikat/web/index.html?seed=4242&pause=1&demo=420', { timeout: 0 }); await W(7000);
  const clean = () => p.evaluate(() => { window.__ui.quiet(); document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden')); });
  await clean(); await W(800);
  const shot = async nm => { await clean(); await W(700); await p.screenshot({ path: OUT + nm + '.png', captureBeyondViewport: false }); console.log('shot', nm, JSON.stringify(await p.evaluate(() => window.__ui.lkInfo()))); };
  await shot('01_normal');
  for (const m of ['macht', 'krieg', 'geld']) { await p.evaluate(m => window.__ui.lkMode(m), m); await shot('02_modus_' + m); }
  await p.evaluate(() => window.__ui.lkMode('normal'));
  const info = await p.evaluate(() => window.__ui.lkInfo()); ok(info.chips > 0, 'Viertel-Chips: ' + info.chips); ok(info.crown, 'Audienz-Krone sichtbar');
  // Krone + Chips heranzoomen per Mausrad
  const CL = { x: 112, y: 300, width: 210, height: 330 }; await clean(); await W(600); await p.screenshot({ path: OUT + '03_chips_krone_ausschnitt.png', clip: CL, captureBeyondViewport: false });
  await p.evaluate(() => window.__ui.lkMode('krieg')); await clean(); await W(600); await p.screenshot({ path: OUT + '03b_krieg_ausschnitt.png', clip: CL, captureBeyondViewport: false }); await p.evaluate(() => window.__ui.lkMode('geld')); await clean(); await W(600); await p.screenshot({ path: OUT + '03c_geld_ausschnitt.png', clip: CL, captureBeyondViewport: false }); await p.evaluate(() => window.__ui.lkMode('normal'));
  // Pings: Spiel laufen lassen (schnellste Stufe), Bild sobald mehrere Pings aktiv sind
  const speedBtn = async s => p.evaluate(s => { const bs = [...document.querySelectorAll('#speed button')]; (bs.find(x => x.dataset.s === s) || bs[bs.length - 1]).click(); }, s);
  await p.evaluate(() => { window.__ft = []; }); await speedBtn('16'); let best = 0, t0 = Date.now();
  { const S0 = await p.evaluate(() => { const S = window.__game(); const w = window.SIM.activeWars(S).slice().sort((a, b) => b.lvl - a.lvl)[0]; const g = w && S.gangs[w.a]; return g ? g.hq : null; }); if (S0) await p.evaluate(h => window.__ui.lkFocus(h[0], h[1], 0.9), S0); } /* auf den größten laufenden Krieg schauen */
  while (Date.now() - t0 < 60000) { await p.evaluate(() => document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden'))); const I = await p.evaluate(() => window.__ui.lkInfo()); const inV = I.pl.filter(q => q[0] > 110 && q[0] < 335 && q[1] > 200 && q[1] < 780 && q[3] > 120 && q[3] < 900).length; const n = I.pings; if (n && !inV && Date.now() - (globalThis.__rf || 0) > 3000) { globalThis.__rf = Date.now(); const q = I.pl[I.pl.length - 1]; await p.evaluate(q => window.__ui.lkFocus(q[4], q[5], 0.75), q); } /* Kamera zum Geschehen */ if (inV >= 1 && inV + n * 0.01 > best) { best = inV + n * 0.01; console.log('pings', JSON.stringify(I.pl)); await p.evaluate(() => { window.__lkHold = 330; window.__ui.quiet(); document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden')); }); await W(600); await p.screenshot({ path: OUT + '04_pings_kampf.png', captureBeyondViewport: false }); await p.screenshot({ path: OUT + '04b_pings_ausschnitt.png', clip: CL, captureBeyondViewport: false }); await p.evaluate(() => { window.__lkHold = null; }); if (inV >= 2) break; } await W(60); }
  ok(best > 0, 'Pings während Kämpfen gesehen (max ' + best + ')');
  const ft = await p.evaluate(() => { const a = window.__ft.slice(); window.__ft = []; return a; });
  await p.evaluate(() => window.__ui.lkMode('krieg')); await W(2500); await p.evaluate(() => document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden'))); await p.screenshot({ path: OUT + '05_krieg_laufend.png', captureBeyondViewport: false });
  const ftK = await p.evaluate(() => { const a = window.__ft.slice(); window.__ft = []; return a; }); await p.evaluate(() => window.__ui.lkMode('normal'));
  await p.evaluate(() => window.__ui.lkPerf('akku')); await W(500); await p.evaluate(() => { window.__ft = []; }); await W(8000); await p.evaluate(() => document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden')));
  await p.screenshot({ path: OUT + '06_akkumodus.png', captureBeyondViewport: false }); await p.screenshot({ path: OUT + '06b_akku_ausschnitt.png', clip: CL, captureBeyondViewport: false }); const ftA = await p.evaluate(() => { const a = window.__ft.slice(); window.__ft = []; return a; });
  console.log('shot 06_akkumodus', JSON.stringify(await p.evaluate(() => window.__ui.lkInfo())));
  const st = a => { const s = a.slice().sort((x, y) => x - y); return { n: a.length, med: +(s[s.length >> 1] || 0).toFixed(2), p90: +(s[Math.floor(s.length * 0.9)] || 0).toFixed(2) }; };
  console.log('FRAMES normal(std) ' + JSON.stringify(st(ft)) + ' krieg(std) ' + JSON.stringify(st(ftK)) + ' akku ' + JSON.stringify(st(ftA)));
  const meas = async (lbl, prof, mode) => { await p.evaluate((pr, m) => { window.__ui.lkPerf(pr); window.__ui.lkMode(m); }, prof, mode); await W(800); await p.evaluate(() => { window.__ft = []; }); const t1 = Date.now(); while (Date.now() - t1 < 8000) { await p.evaluate(() => document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden'))); await W(100); } const a = await p.evaluate(() => window.__ft.slice()); const s = st(a); console.log('PERF ' + lbl + ' draw-ms median ' + s.med + ' p90 ' + s.p90 + ' · ' + (a.length / 8).toFixed(1) + ' Bilder/s'); };
  await meas('Ausgewogen/Normal', 'std', 'normal'); await meas('Ausgewogen/Krieg', 'std', 'krieg'); await meas('Akku/Normal', 'akku', 'normal'); await meas('Akku/Krieg', 'akku', 'krieg');
  ok(!errs.length, 'keine JS-Fehler' + (errs.length ? ': ' + errs.slice(0, 3).join(' / ') : ''));
  await b.close(); console.log(fail ? 'S5SHOTS: ' + fail + ' FAIL' : 'S5SHOTS: alles OK'); process.exit(fail ? 1 : 0); })();
