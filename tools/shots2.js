const puppeteer = require('puppeteer-core');
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files'] });
  const p = await b.newPage(); const w = ms => new Promise(r => setTimeout(r, ms));
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  await p.setViewport({ width: 915, height: 412, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const D = process.argv[2] || '/workspace/neon-syndikat/tmp/shots/'; const days = process.argv[3] || 60; const seed = process.argv[4] || 4242;
  const views = (process.argv[5] || 'map,rank,char,district,paper,news,gangimp,gang').split(',');
  for (const v of views) {
    let [view, extra] = v.split('+');
    await p.goto('file:///workspace/neon-syndikat/web/index.html?demo=' + days + '&seed=' + seed + '&pause=1&view=' + view + (extra ? '&' + extra : '')); await w(1200);
    await p.screenshot({ path: D + v.replace(/[^a-z0-9]/gi, '_') + '.png' });
  }
  console.log('errors:', JSON.stringify(errs));
  await b.close();
})();
