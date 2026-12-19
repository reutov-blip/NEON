// v1.1: Screenshots Arsenal-Tab, Charakter mit Hauptwaffe, Gott-Werkzeug Waffenlieferung, Chronik-Rangliste
// NODE_PATH=/workspace/ptdeps/node_modules node tools/armshot.js outDir
const puppeteer = require('puppeteer-core'); const fs = require('fs');
const OUT = process.argv[2] || '/workspace/neon-syndikat/tmp/v11/arm/'; fs.mkdirSync(OUT, { recursive: true });
const W = ms => new Promise(r => setTimeout(r, ms));
(async () => { const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files', '--use-gl=swiftshader'] });
  const errs = []; const res = [];
  for (const [n, v] of [['arsenal', 'gangarm'], ['charwaffe', 'chararm']]) {
    const p = await b.newPage(); await p.setViewport({ width: 915, height: 412, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); p.on('pageerror', e => errs.push(n + ': ' + String(e)));
    await p.goto('file:///workspace/neon-syndikat/web/index.html?seed=4242&pause=1&demo=220&view=' + v); await W(4500);
    await p.screenshot({ path: OUT + n + '.png' }); res.push(n);
    if (n === 'arsenal') { const info = await p.evaluate(() => { const o = document.querySelector('.overlay:not(.hidden)'); return o ? o.innerText.slice(0, 300) : 'kein overlay'; }); res.push(info.replace(/\n/g, ' | ')); }
    await p.close(); }
  console.log(JSON.stringify({ res, errs })); await b.close(); })();
