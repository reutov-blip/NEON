// t57u: Karten-Optik vorher/nachher – Tag/Nacht, Zoom nah/fern + Frame-Zeit. NODE_PATH=/tmp/pt/node_modules node tools/mapshots.js <webdir> <prefix> [gfx-json]
const puppeteer = require('puppeteer-core'); const WEB = process.argv[2] || '/workspace/neon-syndikat/web', PRE = process.argv[3] || 'nachher', GFX = process.argv[4] || '';
const OUT = '/workspace/neon-syndikat/screenshots/v0.9/t57u/'; require('fs').mkdirSync(OUT, { recursive: true });
(async () => { const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files', '--enable-gpu-rasterization'] });
  const p = await b.newPage(); await p.setViewport({ width: 915, height: 412, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const W = ms => new Promise(r => setTimeout(r, ms)); const res = {};
  await p.goto('file://' + WEB + '/index.html?seed=4242&pause=1&demo=200'); await W(4000);
  if (GFX) await p.evaluate(g => { Object.assign(__ui.ui.gfx, JSON.parse(g)); }, GFX);
  await p.evaluate(() => { document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden')); });
  const set = async (night, z, cx, cy) => p.evaluate((n, z, cx, cy) => { window.__night = n; const U = __ui, ui = U.ui; const S = __game(); if (z) { ui.view.z = z; U.camTo(cx, cy); ui.view.z = z; } else { ui.view.z = ui.view.z0 || ui.view.z; } }, night, z, cx, cy);
  const views = [['fern', null], ['nah', [2.4, 24, 8]]];
  let z0 = await p.evaluate(() => { __ui.ui.view.z0 = __ui.ui.view.z; return __ui.ui.view.z; });
  for (const [vn, v] of views) for (const [tn, n] of [['tag', 0.22], ['daemmerung', 0.6], ['nacht', 1]]) {
    if (v) await set(n, v[0], v[1], v[2]); else await p.evaluate((n, z0) => { window.__night = n; const ui = __ui.ui; ui.view.z = z0; __ui.camTo(24, 13); ui.view.z = z0; }, n, z0);
    await W(900); await p.evaluate(() => { window.__ft = []; }); await W(2500); const ft = await p.evaluate(() => { const a = window.__ft.slice().sort((x, y) => x - y); window.__ft = null; return { n: a.length, avg: a.reduce((s, x) => s + x, 0) / a.length, p95: a[Math.floor(a.length * 0.95)] }; });
    res[vn + '_' + tn] = { avg: +ft.avg.toFixed(2), p95: +ft.p95.toFixed(2), frames: ft.n }; if (tn !== 'daemmerung' || PRE === 'nachher') await p.screenshot({ path: OUT + PRE + '_' + tn + '_' + vn + '.png' }); }
  console.log(JSON.stringify({ pre: PRE, gfx: GFX || 'standard', frame_ms: res, errs })); await b.close(); })();
