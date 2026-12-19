// v1.0.1 (t81u): Zeitungsseiten fotografieren. node tools/papershot.js <outdir> [kat,kat,…]
const puppeteer = require('puppeteer-core'); const OUT = process.argv[2] || '/workspace/exp/'; const KATS = (process.argv[3] || 'krieg,konvoi,promi,stadt').split(',');
(async () => { const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files'] });
  const p = await b.newPage(); p.on('pageerror', e => console.log('PAGEERR', e.message)); await p.setViewport({ width: 915, height: 412, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await p.goto('file:///workspace/neon-syndikat/web/index.html?seed=4242&pause=1&demo=200'); await new Promise(r => setTimeout(r, 6000));
  console.log('news', await p.evaluate(() => __game().news.length));
  for (const k of KATS) { const r = await p.evaluate(k => { const S = __game(); const L = S.news.filter(n => n.kat === k); const n = L[L.length - 1]; if (!n) return null; __ui.showEvent(n.id); return n.head + ' | ' + n.sub + ' | ' + n.img; }, k); console.log(k, r); if (!r) continue;
    await new Promise(r => setTimeout(r, 700)); await p.screenshot({ path: OUT + 'zeitung-' + k + '.png' }); await p.evaluate(() => document.querySelector('#ovEvent').classList.add('hidden')); }
  await p.evaluate(() => __ui.openNews('zeit')); await new Promise(r => setTimeout(r, 700)); await p.screenshot({ path: OUT + 'zeitung-archiv.png' });
  await b.close(); })();
