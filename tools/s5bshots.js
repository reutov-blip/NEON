// v2.3 Schritt 5B: Endstand-Screenshots (Hochformat 412×915 + Querformat 915×412), 5-Bereiche-Leiste, Legenden, Chips je Zoom, Frame-Zeiten normal/Akku. node tools/s5bshots.js
const puppeteer = require('puppeteer-core'); const W = ms => new Promise(r => setTimeout(r, ms)); const OUT = '/workspace/neon-syndikat/tmp/verbessern/schritt5/shots_final/';
let fail = 0; const ok = (c, m) => { if (!c) fail++; console.log((c ? 'OK    ' : 'FAIL  ') + m); };
(async () => { const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files', '--use-gl=swiftshader'] });
  const errs = [];
  const open = async (w, h) => { const p = await b.newPage(); await p.setViewport({ width: w, height: h, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); p.on('pageerror', e => errs.push(String(e)));
    await p.evaluateOnNewDocument(() => { try { localStorage.removeItem('ns_mapmode_v23'); localStorage.setItem('neon-syndikat-opts', JSON.stringify({ popups: false })); } catch (e) { } });
    await p.goto('file:///workspace/neon-syndikat/web/index.html?seed=4242&pause=1&demo=420', { timeout: 0 }); await W(7000); return p; };
  const clean = p => p.evaluate(() => { window.__ui.quiet(); document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden')); });
  const shot = async (p, nm, keep) => { if (!keep) await clean(p); await W(700); await p.screenshot({ path: OUT + nm + '.png', captureBeyondViewport: false }); console.log('shot', nm); };
  // ---- Hochformat
  const p = await open(412, 915);
  const vis = await p.evaluate(() => ({ top: [...document.querySelectorAll('#top .topbtn')].filter(e => e.offsetWidth).length, side: [...document.querySelectorAll('#side button')].filter(e => e.offsetWidth).map(e => e.id), stash: document.querySelectorAll('#uiStash button').length }));
  ok(vis.top === 0 && vis.side.length === 6 && vis.stash === 10, 'Hochformat: Topbar-Knöpfe ' + vis.top + ', Leiste ' + vis.side.join(' ') + ', versteckt (erreichbar) ' + vis.stash);
  await shot(p, 'P01_hoch_normal');
  await p.click('#area_konflikt'); await W(300); ok(await p.evaluate(() => !document.querySelector('#dockPop').classList.contains('hidden')), 'Bereich Konflikte öffnet Auswahl'); await shot(p, 'P02_hoch_bereich_konflikte', true);
  await p.click('#dockPop [data-dk="btnRoute"]'); await W(400); ok(await p.evaluate(() => !document.querySelector('#ovRoute').classList.contains('hidden')), 'Konflikte → Routen öffnet Routen-Fenster');
  await clean(p); await p.click('#area_stadt'); await W(300); await shot(p, 'P03_hoch_bereich_stadt', true); await p.evaluate(() => window.onAndroidBack()); ok(await p.evaluate(() => document.querySelector('#dockPop').classList.contains('hidden')), 'Zurück-Taste schließt Auswahl');
  await p.click('#area_pate'); await W(400); ok(await p.evaluate(() => !document.querySelector('#ovPate').classList.contains('hidden')), 'Bereich Pate öffnet direkt das Paten-Büro');
  // Krone → Paten-Büro
  await clean(p); await W(500); const cr = await p.evaluate(() => { const c = document.querySelector('#lkCrown'); return c && !c.classList.contains('hidden'); });
  if (cr) { await p.click('#lkCrown'); await W(400); ok(await p.evaluate(() => !document.querySelector('#ovPate').classList.contains('hidden')), 'Krone öffnet Paten-Büro'); } else console.log('INFO  keine offene Audienz → Krone nicht sichtbar');
  for (const m of ['macht', 'krieg', 'geld']) { await p.evaluate(m => window.__ui.lkMode(m), m); await shot(p, 'P04_hoch_modus_' + m); }
  const leg = await p.evaluate(() => { const l = document.querySelector('#lkLeg'); return l && !l.classList.contains('hidden') && l.textContent; }); ok(!!leg, 'Legende Geld: ' + leg);
  // Kartenmodus gespeichert → nach Neuladen wieder da
  await p.evaluate(() => window.__ui.lkMode('krieg')); const saved = await p.evaluate(() => JSON.parse(localStorage.getItem('neon-syndikat-opts')).mapmode); ok(saved === 'krieg', 'Kartenmodus in Einstellungen gespeichert: ' + saved);
  await p.evaluate(() => window.__ui.lkMode('normal'));
  // Chips: Übersicht vs. herangezoomt
  const CL = { x: 60, y: 260, width: 300, height: 420 };
  await clean(p); await W(500); await p.screenshot({ path: OUT + 'P05_hoch_chips_uebersicht.png', clip: CL }); const c0 = await p.evaluate(() => window.__ui.lkInfo());
  await p.evaluate(() => { const S = window.__game(); const c = S.cells.find(c => c.q === 'Altstadt') || S.cells[0]; window.__ui.lkFocus(c.x, c.y, 1.1); }); await clean(p); await W(700); await p.screenshot({ path: OUT + 'P06_hoch_chips_zoom.png', clip: CL }); console.log('chips', c0.chips, 'view', JSON.stringify(c0.view));
  // Einstellungen → Grafik → Oberfläche
  await p.evaluate(() => { document.querySelector('#btnMenu').click(); }); await W(200); await p.evaluate(() => document.querySelector('#ovMenu [data-act="mtab"][data-v="grafik"]').click()); await W(200);
  await p.evaluate(() => { const m = document.querySelector('#ovMenu [data-act="ui5"]'); m && m.scrollIntoView(); }); await shot(p, 'P07_hoch_einstellungen_oberflaeche', true);
  ok(await p.evaluate(() => !!document.querySelector('#ovMenu [data-act="ui5"]') && document.querySelectorAll('#ovMenu [data-act="mapmode"]').length === 4), 'Einstellungen: Schalter 5 Bereiche + Kartenmodus');
  // klassisch umschalten (reversibel) und zurück
  await p.evaluate(() => document.querySelector('#ovMenu [data-act="ui5"]').click()); await W(200);
  const cl = await p.evaluate(() => ({ top: [...document.querySelectorAll('#top .topbtn')].filter(e => e.offsetWidth).length, side: [...document.querySelectorAll('#side button')].filter(e => e.offsetWidth).length }));
  ok(cl.top === 5 && cl.side === 6, 'Klassisch: Topbar ' + cl.top + ' + Seite ' + cl.side + ' Knöpfe wieder da'); await shot(p, 'P08_hoch_klassisch_vergleich');
  await p.evaluate(() => { document.querySelector('#btnMenu').click(); }); await W(200); await p.evaluate(() => document.querySelector('#ovMenu [data-act="mtab"][data-v="grafik"]').click()); await W(150); await p.evaluate(() => document.querySelector('#ovMenu [data-act="ui5"]').click()); await W(200);
  ok(await p.evaluate(() => document.body.classList.contains('ui5') && document.querySelectorAll('#uiStash button').length === 10), 'wieder 5 Bereiche');
  // Frame-Zeiten normal vs. Akku (laufendes Spiel, 16×)
  const st = a => { const s = a.slice().sort((x, y) => x - y); return { n: a.length, med: +(s[s.length >> 1] || 0).toFixed(2), p90: +(s[Math.floor(s.length * 0.9)] || 0).toFixed(2) }; };
  await p.evaluate(() => { const bs = [...document.querySelectorAll('#speed button')]; bs[bs.length - 1].click(); });
  const meas = async (lbl, prof, mode) => { await p.evaluate((pr, m) => { window.__ui.lkPerf(pr); window.__ui.lkMode(m); }, prof, mode); await W(800); await p.evaluate(() => { window.__ft = []; window.__pk = 0; window.__pi = setInterval(() => { window.__pk = Math.max(window.__pk, window.__ui.lkInfo().pings); }, 100); }); const t1 = Date.now(); while (Date.now() - t1 < 8000) { await p.evaluate(() => document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden'))); await W(100); } const r = await p.evaluate(() => { clearInterval(window.__pi); return [window.__ft.slice(), window.__pk]; }); const s = st(r[0]); console.log('PERF ' + lbl + ' draw-ms median ' + s.med + ' p90 ' + s.p90 + ' · ' + (r[0].length / 8).toFixed(1) + ' Bilder/s · max. Pings gleichzeitig ' + r[1]); return r[1]; };
  await meas('Ausgewogen/Normal', 'std', 'normal'); await meas('Ausgewogen/Krieg', 'std', 'krieg'); const pa = await meas('Akku/Normal', 'akku', 'normal'); await meas('Akku/Krieg', 'akku', 'krieg'); ok(pa <= 4, 'Akku: höchstens 4 Pings gleichzeitig (' + pa + ')');
  await p.evaluate(() => { window.__ui.lkPerf('std'); window.__ui.lkMode('normal'); document.querySelector('#speed button').click(); }); await p.close();
  // ---- Querformat
  const q = await open(915, 412); await shot(q, 'L01_quer_normal'); await q.click('#area_gangs'); await W(300); await shot(q, 'L02_quer_bereich_gangs', true);
  await q.evaluate(() => window.__ui.lkMode('macht')); await q.evaluate(() => window.onAndroidBack()); await shot(q, 'L03_quer_modus_macht'); await q.close();
  ok(!errs.length, 'keine JS-Fehler' + (errs.length ? ': ' + errs.slice(0, 3).join(' / ') : ''));
  await b.close(); console.log(fail ? 'S5BSHOTS: ' + fail + ' FAIL' : 'S5BSHOTS: alles OK'); process.exit(fail ? 1 : 0); })();
