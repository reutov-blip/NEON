// v1.2 Screenshots Teil 2: Arsenal, Waren, Feinschliff vorher/nachher
// NODE_PATH=/workspace/ptdeps/node_modules node tools/shots12b.js <ausgabeordner> [präfix]
const puppeteer = require('puppeteer-core'); const fs = require('fs'); const OUT = process.argv[2] || '/workspace/neon-syndikat/screenshots/v1.2/'; const PRE = process.argv[3] || ''; fs.mkdirSync(OUT, { recursive: true }); const W = ms => new Promise(r => setTimeout(r, ms));
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null;
(async () => { const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files', '--use-gl=swiftshader'] }); const errs = [], res = [];
  const p = await b.newPage(); await p.setViewport({ width: 915, height: 412, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('file:///workspace/neon-syndikat/web/index.html?seed=4242&pause=1&demo=' + (process.env.DEMO || 260)); await W(5000); await p.evaluate(() => __ui.quiet());
  const hide = () => p.evaluate(() => document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden')));
  const shot = async (n, fn, wait) => { if (ONLY && !ONLY.some(o => n.startsWith(o))) return; await hide(); await p.evaluate(fn); await W(wait || 900); await p.screenshot({ path: OUT + PRE + n + '.png' }); res.push(n); };
  const bigArm = () => { const S = __game(); return SIM.alive(S).slice().sort((a, b) => SIM.ARM_EQ.reduce((s, k) => s + (b.arm && b.arm[k] || 0), 0) - SIM.ARM_EQ.reduce((s, k) => s + (a.arm && a.arm[k] || 0), 0))[0]; };
  if (!PRE) {
    await shot('11-arsenal-waffen', () => { const S = __game(); const g = SIM.alive(S).slice().sort((a, b) => b.weapons - a.weapons)[0]; __ui.ui.gtab = 'arm'; __ui.openGang(g.id); });
    await shot('12-arsenal-ausruestung', () => { const S = __game(); const g = SIM.alive(S).slice().sort((a, b) => ['weste', 'fahrzeug', 'funk', 'medkit', 'tarnung'].reduce((s, k) => s + (b.arm && b.arm[k] || 0), 0) - ['weste', 'fahrzeug', 'funk', 'medkit', 'tarnung'].reduce((s, k) => s + (a.arm && a.arm[k] || 0), 0))[0]; __ui.ui.gtab = 'arm'; __ui.openGang(g.id); setTimeout(() => { const s = [...document.querySelectorAll('#ovGang .sect')].find(x => /AUSRÜSTUNG/.test(x.textContent)); if (s) { const sc = s.closest('.scroll'); if (sc) sc.scrollTop = s.offsetTop - 40; else s.scrollIntoView({ block: 'start' }); } }, 200); });
    await shot('13-waren-konvoiliste', () => { __ui.setClock(14 * 60); __ui.openRoutes(); }, 1200);
    await shot('14-waren-gangakte', () => { const S = __game(); const g = SIM.alive(S).slice().sort((a, b) => (b.rlog || []).filter(r => r.tier === 2).length - (a.rlog || []).filter(r => r.tier === 2).length)[0]; __ui.ui.gtab = 'imp'; __ui.openGang(g.id); setTimeout(() => { const s = [...document.querySelectorAll('#ovGang .sect')].find(x => /WARENROUTEN/.test(x.textContent)); if (s) { const sc = s.closest('.scroll'); if (sc) sc.scrollTop = s.offsetTop - 40; } }, 200); });
    await shot('15-waren-konvoi-detail', () => { const S = __game(); const H = (S.cv.act || []).concat(S.cv.plan || []); const cv = H.find(c => c.tier === 2) || H[0]; __ui.openConvoy(cv.id); }, 1200);
  }
  await shot('polish-a-gangakte', () => { const S = __game(); __ui.ui.gtab = 'info'; __ui.openGang(SIM.alive(S)[0].id); });
  await shot('polish-b-kriegsarchiv', () => { __ui.ui.wf = 'alle'; __ui.ui.wg = null; __ui.openWar('kriege'); });
  await shot('polish-c-rekorde', () => { __ui.openNews('rek'); });
  console.log(JSON.stringify({ res, errs: errs.slice(0, 5) })); await b.close(); })();
