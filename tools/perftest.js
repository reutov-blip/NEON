// v1.0 P0.5: Performance-/Akku-Messung (CDP Performance-Metriken, Haupt-Thread-Zeit je Sekunde, gezeichnete Frames).
// NODE_PATH=/workspace/ptdeps/node_modules node tools/perftest.js [webdir] [--save base.json] [--cmp base.json]
const puppeteer = require('puppeteer-core'); const fs = require('fs');
const args = process.argv.slice(2); const DIR = require('path').resolve(args[0] && !args[0].startsWith('--') ? args[0] : '/workspace/neon-syndikat/web');
const SAVE = args.includes('--save') ? args[args.indexOf('--save') + 1] : null, CMP = args.includes('--cmp') ? args[args.indexOf('--cmp') + 1] : null;
const W = ms => new Promise(r => setTimeout(r, ms)); const DUR = 6000;
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files', '--enable-gpu-rasterization', '--ignore-gpu-blocklist'] });
  const p = await b.newPage(); await p.setViewport({ width: 915, height: 412, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const E = []; p.on('pageerror', e => E.push(e.message));
  const cdp = await p.target().createCDPSession(); await cdp.send('Performance.enable');
  await p.goto('file://' + DIR + '/index.html?seed=4242&pause=1&demo=60'); await W(3000);
  await p.evaluate(() => { window.__ft = []; const U = window.__ui; U.ui.popups = false; if (U.setPerf) U.setPerf('std', 0, false); const hide = () => { if (window.__keepOv) return; ['#ovEvt', '#ovDec', '#ovEvent'].forEach(s => { const o = document.querySelector(s); if (o) o.classList.add('hidden'); }); if (U.quiet) U.quiet(); };
    hide(); document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden')); setInterval(hide, 300); });
  const met = async () => { const r = await cdp.send('Performance.getMetrics'); const o = {}; r.metrics.forEach(m => o[m.name] = m.value); return o; };
  const R = {};
  async function measure(name, setup) {
    await p.evaluate(setup); await W(2000); await p.evaluate(() => { window.__ft = []; });
    const a = await met(); const t0 = Date.now(); await W(DUR); const z = await met(); const s = (Date.now() - t0) / 1000;
    const ft = await p.evaluate(() => { const f = window.__ft || []; return { n: f.length, avg: f.length ? f.reduce((x, y) => x + y, 0) / f.length : 0 }; });
    const d = k => ((z[k] || 0) - (a[k] || 0)) * 1000 / s;
    R[name] = { task: +d('TaskDuration').toFixed(1), script: +d('ScriptDuration').toFixed(1), layout: +d('LayoutDuration').toFixed(1), style: +d('RecalcStyleDuration').toFixed(1), fps: +(ft.n / s).toFixed(1), drawMs: +ft.avg.toFixed(2), layouts: +(((z.LayoutCount || 0) - (a.LayoutCount || 0)) / s).toFixed(1), styles: +(((z.RecalcStyleCount || 0) - (a.RecalcStyleCount || 0)) / s).toFixed(1) };
    console.log(name.padEnd(10) + ' Haupt-Thread ' + String(R[name].task).padStart(6) + ' ms/s · Script ' + String(R[name].script).padStart(6) + ' · Layout ' + String(R[name].layout).padStart(5) + ' · Style ' + String(R[name].style).padStart(5) + ' · Frames ' + String(R[name].fps).padStart(5) + '/s à ' + R[name].drawMs + ' ms · Reflows ' + R[name].layouts + '/s');
  }
  await measure('leerlauf', () => { document.querySelector('[data-s="0"]').click(); });
  await measure('lauf1x', () => { document.querySelector('[data-s="1"]').click(); });
  await measure('lauf4x', () => { document.querySelector('[data-s="4"]').click(); });
  await measure('lauf16x', () => { document.querySelector('[data-s="16"]').click(); });
  await measure('overlay', () => { document.querySelector('[data-s="4"]').click(); window.__keepOv = 1; window.__ui.openGang(window.__game().gangs.find(g => g.alive).id); });
  await measure('hinterg', () => { window.__keepOv = 0; document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden')); Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' }); document.dispatchEvent(new Event('visibilitychange')); });
  await p.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => false }); Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'visible' }); document.dispatchEvent(new Event('visibilitychange')); });
  await W(800); const back = await p.evaluate(async () => { window.__ft = []; await new Promise(r => setTimeout(r, 1500)); return window.__ft.length; });
  R.resume = back; console.log('Zurück im Vordergrund: ' + back + ' Frames in 1,5 s');
  const hasPerf = await p.evaluate(() => !!(window.__ui && window.__ui.setPerf));
  if (hasPerf) { await measure('lauf4x-akku', () => { document.querySelector('[data-s="4"]').click(); window.__ui.setPerf('akku', 0, false); }); await measure('lauf4x-hoch', () => { document.querySelector('[data-s="4"]').click(); window.__ui.setPerf('hoch', 0, false); }); await p.evaluate(() => window.__ui.setPerf('std', 0, false)); }
  // HiDPI-Handy (DPR 2,625): Kosten je Frame (DPR-Deckel + Effekt-Stufen)
  await p.setViewport({ width: 915, height: 412, deviceScaleFactor: 2.625, isMobile: true, hasTouch: true }); await p.evaluate(() => window.dispatchEvent(new Event('resize'))); await W(1500);
  const meas2 = async (name) => { await p.evaluate(() => { window.__ft = []; }); const a = await met(); const t0 = Date.now(); await W(DUR); const z = await met(); const s = (Date.now() - t0) / 1000; const n = await p.evaluate(() => (window.__ft || []).length);
    R[name] = { task: +(((z.TaskDuration - a.TaskDuration) * 1000) / s).toFixed(1), fps: +(n / s).toFixed(1), perFrame: +(((z.TaskDuration - a.TaskDuration) * 1000) / Math.max(1, n)).toFixed(1) }; console.log(name.padEnd(12) + ' ' + R[name].task + ' ms/s · ' + R[name].fps + ' Frames/s · ' + R[name].perFrame + ' ms je Frame'); };
  await p.evaluate(() => { document.querySelector('[data-s="4"]').click(); }); await W(1500); await meas2('hidpi4x');
  if (hasPerf) { await p.evaluate(() => window.__ui.setPerf('akku', 0, false)); await W(1500); await meas2('hidpi4x-akku');
    await p.evaluate(() => { window.__ui.setPerf('std', 0, true); window.__ui.PERF.lag = 70; }); await W(12000); R.autoThr = await p.evaluate(() => { window.__ui.PERF.lag = 0; return window.__ui.PERF.thr; }); console.log('Auto-Drosselung auf überlastetem Gerät (70 ms Zusatzlast je Frame): ' + (R.autoThr ? 'aktiv' : 'nicht aktiv')); await p.evaluate(() => window.__ui.setPerf('std', 0, true)); }
  await b.close();
  if (SAVE) fs.writeFileSync(SAVE, JSON.stringify(R, null, 1));
  let fail = 0; const ok = (c, m) => { if (!c) fail++; console.log((c ? 'ok   ' : 'FEHL ') + m); };
  if (E.length) ok(false, 'Seitenfehler: ' + E.slice(0, 3).join(' | '));
  if (CMP) { const B = JSON.parse(fs.readFileSync(CMP, 'utf8'));
    const red = k => B[k] && B[k].task ? (1 - R[k].task / B[k].task) * 100 : 0;
    ok(R.leerlauf.task <= 25 && R.leerlauf.fps <= 2, 'Leerlauf: ' + R.leerlauf.task + ' ms/s Haupt-Thread (vorher ' + B.leerlauf.task + '), ' + R.leerlauf.fps + ' Frames/s (vorher ' + B.leerlauf.fps + ')');
    for (const k of ['lauf1x', 'lauf4x', 'lauf16x']) ok(red(k) >= 50, k + ': −' + red(k).toFixed(0) + ' % Render+Script-Zeit (' + B[k].task + ' → ' + R[k].task + ' ms/s), Frames ' + B[k].fps + ' → ' + R[k].fps + '/s');
    ok(R.lauf4x.fps <= 31.5 && R.lauf4x.fps >= 20, 'FPS-Deckel Standard 30: ' + R.lauf4x.fps + '/s (vorher ' + B.lauf4x.fps + ')');
    if (R['lauf4x-hoch']) ok(R['lauf4x-hoch'].fps > R.lauf4x.fps, 'Hohe Qualität: ' + R['lauf4x-hoch'].fps + ' Frames/s, ' + R['lauf4x-hoch'].task + ' ms/s');
    if (B.hidpi4x) ok(R.hidpi4x.perFrame <= B.hidpi4x.perFrame * 0.75, 'HiDPI-Handy: ' + B.hidpi4x.perFrame + ' → ' + R.hidpi4x.perFrame + ' ms je Frame (DPR-Deckel 2), Akku: ' + (R['hidpi4x-akku'] || {}).perFrame + ' ms');
    if (R.autoThr != null) ok(R.autoThr === 1, 'Auto-Drosselung greift bei dauerhaft zu langsamen Frames');
    if (R['lauf4x-akku']) ok(R['lauf4x-akku'].fps <= 21 && R['lauf4x-akku'].task <= R.lauf4x.task * 0.85, 'Akku-Modus: ' + R['lauf4x-akku'].fps + ' Frames/s, ' + R['lauf4x-akku'].task + ' ms/s');
    ok(R.overlay.task <= 25 && R.overlay.fps <= 2, 'Vollbild-Overlay: Karte pausiert (' + R.overlay.fps + ' Frames/s, ' + R.overlay.task + ' ms/s, vorher ' + B.overlay.task + ')');
    ok(R.hinterg.task <= 8 && R.hinterg.fps === 0, 'Hintergrund (document.hidden): ' + R.hinterg.fps + ' Frames/s, ' + R.hinterg.task + ' ms/s');
    ok(R.resume >= 10, 'Nach Rückkehr läuft das Rendern wieder (' + R.resume + ' Frames)');
    console.log(fail ? 'FEHLER ' + fail : 'ALLE PERF-SCHWELLEN OK'); }
  process.exit(fail ? 1 : 0);
})();
