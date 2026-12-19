const puppeteer = require('puppeteer-core');
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files'] });
  const p = await b.newPage(); await p.setViewport({ width: 915, height: 412, deviceScaleFactor: 1 });
  await p.goto('file:///workspace/neon-syndikat/web/index.html?demo=20&speed=1'); await new Promise(r => setTimeout(r, 1500));
  await p.evaluate(() => { document.querySelector('#btnMenu').click(); document.querySelector('[data-act="togglepop"]').click(); window.onAndroidBack(); setInterval(() => { const b = document.querySelector('#ovDec:not(.hidden) [data-decide]'); if (b) b.click(); document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden')); }, 100); });
  for (const s of [1, 2, 4, 8, 16]) { await p.click('#speed [data-s="' + s + '"]'); await new Promise(r => setTimeout(r, 300)); const a = await p.evaluate(() => ({ d: window.__game().day, f: window.__tempo().f, sp: window.__tempo().speed })); await new Promise(r => setTimeout(r, 10000)); const c = await p.evaluate(() => ({ d: window.__game().day, f: window.__tempo().f })); console.log(s, a.sp, (10 / (c.d - a.d + c.f - a.f)).toFixed(2), 's/Tag'); }
  await b.close();
})();
