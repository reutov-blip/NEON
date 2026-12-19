// v1.1: Karten-Screenshots (Gesamtkarte, Viertel nah, Kartenrand, Nacht) für Vorher/Nachher.
// NODE_PATH=/workspace/ptdeps/node_modules node tools/mapshot.js outDir prefix
const puppeteer = require('puppeteer-core'); const fs = require('fs');
const OUT = process.argv[2] || '/workspace/neon-syndikat/tmp/v11/map/', PRE = process.argv[3] || 'map'; fs.mkdirSync(OUT, { recursive: true });
const W = ms => new Promise(r => setTimeout(r, ms));
const ONLY = process.argv[4] ? process.argv[4].split(',') : null;
const VIEWS0 = [['gesamt', null, 0, 0.35], ['altstadt', 'Altstadt', 1.6, 0.3], ['hafen', 'Hafenviertel', 1.6, 0.3], ['finanz', 'Finanzviertel', 1.6, 0.3], ['villen', 'Villenhügel', 1.6, 0.3], ['industrie', 'Industriegürtel', 1.6, 0.3], ['rand', 'RAND', 1.0, 0.3], ['rand-nah', 'TL', 1.9, 0.3], ['rand-ost', 'TR', 1.5, 0.3], ['nacht', 'Neon-Meile', 1.4, 1], ['nacht-gesamt', null, 0, 1]];
const VIEWS = VIEWS0.filter(v => !ONLY || ONLY.includes(v[0]));
(async () => { const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files', '--use-gl=swiftshader'] });
  const p = await b.newPage(); await p.setViewport({ width: 915, height: 412, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto('file:///workspace/neon-syndikat/web/index.html?seed=4242&pause=1&demo=120'); await W(3500);
  await p.evaluate(() => { __ui.quiet && __ui.quiet(); document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden')); });
  const res = [];
  for (const [name, q, z, night] of VIEWS) {
    const t = await p.evaluate((q, z, night) => { window.__night = night; const S = __game(); const U = __ui.ui; let gx = 0, gy = 0, n = 0;
      if (q === 'RAND') { gx = -2.5; gy = 3; n = 1; } else if (q) { S.cells.forEach(c => { if (__ui.ui && (window.NS_SIM || {}).quarterOf) {} }); }
      return { gw: S.W || null }; }, q, z, night);
    await p.evaluate((q, z) => { const S = __game(); const U = __ui.ui; const CELL = 40, MARG = 150; const SIM = window.SIM;
      let gx = 0, gy = 0, n = 0; if (q === 'RAND') { gx = -2.2; gy = 4; n = 1; } else if (q === 'TL') { gx = 1.2; gy = 0.8; n = 1; } else if (q === 'TR') { gx = (S.W || 44) - 1; gy = 2; n = 1; } else if (q) S.cells.forEach(c => { if (SIM.quarterOf(c.x, c.y) === q) { gx += c.x + 0.5; gy += c.y + 0.5; n++; } });
      const A = { w: innerWidth, h: innerHeight };
      if (!q) { U.view = { z: 0.01, x: 0, y: 0, init: 1 }; } else { gx /= n; gy /= n; const X = MARG + gx * CELL, Y = MARG + gy * CELL; U.view = { z, x: A.w / 2 - X * z, y: A.h / 2 - Y * z, init: 1 }; }
      U.cam = null; window.dispatchEvent(new Event('resize')); }, q, z);
    await W(2500); await p.screenshot({ path: OUT + PRE + '-' + name + '.png' }); res.push(name); }
  console.log(JSON.stringify({ res, errs })); await b.close(); })();
