// v1.1 Screenshots für screenshots/v1.1: Arsenal-Tab, Legendäre Waffe, Gott-Werkzeug Waffenlieferung, Stadtlage (Wahl/Presse)
// NODE_PATH=/workspace/ptdeps/node_modules node tools/shots11.js
const puppeteer = require('puppeteer-core'); const fs = require('fs'); const OUT = '/workspace/neon-syndikat/screenshots/v1.1/'; fs.mkdirSync(OUT, { recursive: true }); const W = ms => new Promise(r => setTimeout(r, ms));
(async () => { const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files', '--use-gl=swiftshader'] }); const errs = [], res = [];
  const page = async (q) => { const p = await b.newPage(); await p.setViewport({ width: 915, height: 412, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); p.on('pageerror', e => errs.push(String(e))); await p.goto('file:///workspace/neon-syndikat/web/index.html?seed=4242&pause=1&demo=260' + q); await W(4500); return p; };
  let p = await page('&view=gangarm'); await p.screenshot({ path: OUT + '06-arsenal-tab.png' }); res.push('06');
  await p.evaluate(() => { const o = document.querySelector('.overlay:not(.hidden) .gd-net'); const s = [...o.querySelectorAll('.sect')].find(x => /LEGENDÄRE/.test(x.textContent)); if (s) o.scrollTop = s.offsetTop - 40; const r = document.querySelector('.overlay:not(.hidden) .gd-mind'); const s2 = [...r.querySelectorAll('.sect')].find(x => /LEGENDEN/.test(x.textContent)); if (s2) r.scrollTop = s2.offsetTop - 30; }); await W(600);
  await p.screenshot({ path: OUT + '07-legendaere-waffen.png' }); res.push('07'); await p.close();
  p = await page(''); await p.evaluate(() => { __ui.quiet(); const S = __game(); const g = window.SIM.alive(S).sort((a, b) => window.SIM.owned(S, a.id).length - window.SIM.owned(S, b.id).length)[0]; __ui.openArsenal('waffen', { gang: g.id, wtyp: 'sturm' }); }); await W(1200);
  await p.screenshot({ path: OUT + '08-waffenlieferung.png' }); res.push('08');
  await p.evaluate(() => { document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden')); __ui.openNews('lage'); }); await W(1500);
  await p.evaluate(() => { const L = [...document.querySelectorAll('.overlay:not(.hidden) *')].filter(x => /RATHAUS/.test(x.textContent) && x.children.length < 3).pop(); if (L) { let sc = L.parentElement; while (sc && sc.scrollHeight <= sc.clientHeight + 4) sc = sc.parentElement; if (sc) sc.scrollTop = L.offsetTop - 20; } }); await W(800);
  await p.screenshot({ path: OUT + '09-stadtlage-wahl-presse.png' }); res.push('09'); await p.close();
  console.log(JSON.stringify({ res, errs: errs.slice(0, 3) })); await b.close(); })();
