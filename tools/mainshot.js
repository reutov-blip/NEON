// v1.0.1: Hauptbildschirm-Screenshots (Vorher/Nachher). node tools/mainshot.js <prefix>
const puppeteer = require('puppeteer-core'); const PFX = process.argv[2] || '/workspace/exp/main-';
(async () => { const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files'] });
  for (const [w, h] of [[915, 412], [640, 360], [1280, 720], [360, 740]]) { const p = await b.newPage(); await p.setViewport({ width: w, height: h, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await p.goto('file:///workspace/neon-syndikat/web/index.html?seed=4242&pause=1&demo=40'); await new Promise(r => setTimeout(r, 3000));
    await p.screenshot({ path: PFX + w + 'x' + h + '.png' }); await p.close(); }
  await b.close(); })();
