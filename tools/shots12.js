// v1.2 Screenshots: Rangliste, Kriegsarchiv, Rekorde, Arsenal, Waren, Feinschliff
// NODE_PATH=/workspace/ptdeps/node_modules node tools/shots12.js [ausgabeordner]
const puppeteer = require('puppeteer-core'); const fs = require('fs'); const OUT = process.argv[2] || '/workspace/neon-syndikat/screenshots/v1.2/'; fs.mkdirSync(OUT, { recursive: true }); const W = ms => new Promise(r => setTimeout(r, ms));
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null;
(async () => { const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files', '--use-gl=swiftshader'] }); const errs = [], res = [];
  const p = await b.newPage(); await p.setViewport({ width: 915, height: 412, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('file:///workspace/neon-syndikat/web/index.html?seed=4242&pause=1&demo=' + (process.env.DEMO || 260)); await W(5000); await p.evaluate(() => __ui.quiet());
  const hide = () => p.evaluate(() => document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden')));
  const shot = async (n, fn, wait) => { if (ONLY && !ONLY.some(o => n.startsWith(o))) return; await hide(); await p.evaluate(fn); await W(wait || 700); await p.screenshot({ path: OUT + n + '.png' }); res.push(n); };
  await shot('01-rangliste-gangs', () => { __ui.ui.rank.tab = 'gangs'; __ui.openRank(); });
  await shot('02-rangliste-detail', () => { const S = __game(); const g = SIM.alive(S)[3]; __ui.ui.rank.tab = 'gangs'; __ui.ui.rank.gsel = g.id; __ui.ui.rank.gsort = 'form'; __ui.openRank(); });
  await shot('03-rangliste-machtwechsel', () => { __ui.ui.rank.gsort = 'macht'; __ui.openRank('wechsel'); });
  await shot('04-rangliste-prognose', () => { __ui.openRank('prog'); });
  await shot('05-kriegsarchiv', () => { __ui.ui.wf = 'alle'; __ui.ui.wg = null; __ui.openWar('kriege'); });
  await shot('06-kriegsarchiv-detail', () => { const S = __game(); const w = S.wars.filter(w => w.result).sort((a, b) => (b.ev || []).length - (a.ev || []).length)[0]; __ui.openWar('kriege', w.id); const d = document.querySelector('.overlay:not(.hidden) .wd'); const s = d && [...d.querySelectorAll('.sect')].find(x => /MINI/.test(x.textContent)); if (s) d.scrollTop = s.offsetTop - 120; });
  await shot('07-schlachtfelder', () => { __ui.openWar('felder'); });
  await shot('08-helden-verluste', () => { __ui.openWar('helden'); });
  await shot('09-gruende-revanche', () => { __ui.openWar('gruende'); });
  await shot('10-rekorde-verfolger', () => { __ui.openNews('rek'); });
  console.log(JSON.stringify({ res, errs: errs.slice(0, 5) })); await b.close(); })();
