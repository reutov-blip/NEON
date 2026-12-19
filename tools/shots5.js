// v0.5 Screenshots: node tools/shots5.js  (NODE_PATH mit puppeteer-core)
const puppeteer = require('puppeteer-core');
const OUT = '/workspace/neon-syndikat/screenshots/v0.5/'; const BASE = 'file:///workspace/neon-syndikat/web/index.html?seed=4242&pause=1&';
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files'] });
  const p = await b.newPage(); await p.setViewport({ width: 915, height: 412, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERR ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  const W = ms => new Promise(r => setTimeout(r, ms));
  const shot = async (name, qs, wait, fn) => { await p.goto(BASE + qs); await W(wait || 4500); if (fn) { await p.evaluate(fn); await W(600); } await p.screenshot({ path: OUT + name }); console.log(name); };
  await p.goto(BASE + 'demo=60'); await W(1500);
  const poi = await p.evaluate(() => { const S = window.__game(); const f = k => { const c = S.cells.find(c => c.poi && c.poi.k === k); return c ? c.x + '.' + c.y : null; }; return { ct: f('restaurant_ct'), bank: f('bankturm'), ru: f('wodkabar') || f('pelmeni') || f('banja'), hv: f('salsabar') || f('zigarren') }; });
  console.log(poi);
  await shot('01-gesamtkarte.png', 'demo=60&z=0.36&t=0.9');
  await shot('02-finanzviertel-nah.png', 'demo=60&z=2.1&cx=23&cy=16&t=0.92');
  await shot('03-chinatown-nah.png', 'demo=60&z=2.1&cx=27&cy=4&t=0.92');
  await shot('04-klein-moskau.png', 'demo=60&z=1.7&cx=7&cy=9&t=0.9');
  const sel = (s) => { const [x, y] = s.split('.'); return 'sel=' + s + '&z=1.8&cx=' + x + '&cy=' + y; };
  if (poi.ct) await shot('05-ort-chinatown-restaurant.png', 'demo=60&t=0.9&' + sel(poi.ct));
  if (poi.bank) await shot('06-ort-bankturm.png', 'demo=60&t=0.9&' + sel(poi.bank));
  if (poi.ru) await shot('07-ort-klein-moskau.png', 'demo=60&t=0.9&' + sel(poi.ru));
  await shot('08-entscheidung.png', 'demo=80&view=dec', 3000);
  await shot('09-beamte.png', 'demo=120&view=city&scroll=off2', 3000);
  await shot('10-schlagzeile.png', 'demo=150&view=warpaper&t=Kriegsbeginn', 3000);
  await shot('11-ticker-live.png', 'demo=60&view=ticker&ff=live&t=0.97&z=1.1&cx=20&cy=12', 3500);
  await shot('12-tag-stadt.png', 'demo=60&z=1.2&cx=30&cy=19&t=0.45');
  console.log('Fehler:', errs.length, errs.slice(0, 5).join('\n')); await b.close();
})();
