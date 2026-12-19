// v1.0.1: Stadtchronik-Tabs fotografieren. node tools/chronshot.js <outprefix> <demoTage> [tab,tab]
const puppeteer = require('puppeteer-core'); const OUT = process.argv[2] || '/workspace/exp/chr-'; const DAYS = +(process.argv[3] || 150);
(async () => { const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files'] });
  const p = await b.newPage(); p.on('pageerror', e => console.log('PAGEERR', e.message)); await p.setViewport({ width: 915, height: 412, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await p.goto('file:///workspace/neon-syndikat/web/index.html?seed=4242&pause=1&demo=' + DAYS); await p.waitForFunction(d => window.__game && __game().day >= d, { timeout: 120000 }, DAYS - 1).catch(() => {}); await new Promise(r => setTimeout(r, 1500));
  const tabs = process.argv[4] ? process.argv[4].split(',') : await p.evaluate(() => { __ui.openNews(); return [...document.querySelectorAll('#ovNews [data-ntab]')].map(b => b.dataset.ntab); });
  console.log('Tag', await p.evaluate(() => __game().day), 'Tabs', tabs.join(','));
  for (const t of tabs) { await p.evaluate(t => __ui.openNews(t), t); await new Promise(r => setTimeout(r, 600)); await p.screenshot({ path: OUT + t + '.png' });
    const sh = await p.evaluate(() => { const s = document.querySelector('#ovNews .scroll'); return s ? s.scrollHeight : 0; }); if (sh > 500) { await p.evaluate(() => document.querySelectorAll('#ovNews .scroll').forEach(s => s.scrollTop = 99999)); await new Promise(r => setTimeout(r, 300)); await p.screenshot({ path: OUT + t + '-unten.png' }); } }
  await b.close(); })();
