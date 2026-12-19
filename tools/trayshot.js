// v1.0.1: God-Fach je Kategorie fotografieren. node tools/trayshot.js <outdir> [kat,kat]
const puppeteer = require('puppeteer-core'); const OUT = process.argv[2] || '/workspace/exp/'; const CATS = (process.argv[3] || 'Gewalt,Geld,Events').split(',');
(async () => { const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files'] });
  const p = await b.newPage(); await p.setViewport({ width: 915, height: 412, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await p.goto('file:///workspace/neon-syndikat/web/index.html?seed=4242&pause=1&demo=40'); await new Promise(r => setTimeout(r, 3000));
  for (const c of CATS) { await p.evaluate(c => { const t = document.querySelector('#tray'); if (!t.classList.contains('hidden')) document.querySelector('#tools [data-tcat="' + c + '"]').click(); document.querySelector('#tools [data-tcat="' + c + '"]').click(); }, c); await new Promise(r => setTimeout(r, 400));
    const r = await p.evaluate(() => { const t = document.querySelector('#tray'); return { sh: t.scrollHeight, ch: t.clientHeight, n: t.querySelectorAll('[data-ttool]').length }; }); console.log(c, JSON.stringify(r));
    await p.screenshot({ path: OUT + 'fach-' + c.toLowerCase() + '.png' }); await p.evaluate(c => document.querySelector('#tools [data-tcat="' + c + '"]').click(), c); await new Promise(r => setTimeout(r, 200)); }
  await b.close(); })();
