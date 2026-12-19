const puppeteer = require('puppeteer-core');
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage(); const w = ms => new Promise(r => setTimeout(r, ms));
  await p.setViewport({ width: 915, height: 412, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const D = '/workspace/neon-syndikat/screenshots/';
  for (const [v, f] of [['map', 'screenshot-1-karte.png'], ['gang', 'screenshot-2-gang.png'], ['ars', 'screenshot-3-arsenal.png'], ['event', 'screenshot-4-verrat-popup.png'], ['net', 'screenshot-5-netz.png']]) {
    await p.goto('file:///workspace/neon-syndikat/web/index.html?demo=34&seed=4242&pause=1&view=' + v); await w(700);
    await p.screenshot({ path: D + f });
  }
  await b.close();
})();
