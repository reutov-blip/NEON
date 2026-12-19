// v1.3 Screenshots: Paten-Büro, Dynastie-Akte, Kriegsziele, Großprojekte, Paten-Entscheidung
// NODE_PATH=/workspace/ptdeps/node_modules node tools/shots13.js [ausgabeordner]
const puppeteer = require('puppeteer-core'); const fs = require('fs'); const OUT = process.argv[2] || '/workspace/neon-syndikat/screenshots/v1.3/'; fs.mkdirSync(OUT, { recursive: true }); const W = ms => new Promise(r => setTimeout(r, ms));
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null;
(async () => { const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files', '--use-gl=swiftshader'] }); const errs = [], res = [];
  const p = await b.newPage(); await p.setViewport({ width: 915, height: 412, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('file:///workspace/neon-syndikat/web/index.html?seed=4242&pause=1&demo=' + (process.env.DEMO || 260)); await W(5000); await p.evaluate(() => __ui.quiet());
  const hide = () => p.evaluate(() => document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden')));
  const shot = async (n, fn, wait) => { if (ONLY && !ONLY.some(o => n.startsWith(o))) return; await hide(); const r = await p.evaluate(fn); if (r) console.log(n, r); await W(wait || 700); await p.screenshot({ path: OUT + n + '.png' }); res.push(n); };
  const best = `const S = __game(); const al = SIM.alive(S); const g = al.slice().sort((a, b) => ((b.dyn || {}).gen || 0) - ((a.dyn || {}).gen || 0) || ((b.dyn || {}).line || []).length - ((a.dyn || {}).line || []).length || ((b.dyn || {}).pres || 0) - ((a.dyn || {}).pres || 0))[0];`;
  await shot('01-karte-pate-knopf', () => { const S = __game(); return 'Ära ' + S.era.n + ' Tag ' + S.day + ' offen ' + S.decisions.filter(d => d.npc === 'pate' && !d.done).length; });
  await shot('02-patenbuero-entscheidungen', () => { const S = __game(); if (!S.decisions.some(d => d.npc === 'pate' && !d.done)) { for (let i = 0; i < 30 && !S.decisions.some(d => d.npc === 'pate' && !d.done); i++) SIM.tick(S); } __ui.quiet(); document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden')); __ui.openPate('dec'); });
  await shot('03-patenbuero-dynastien', () => { __ui.openPate('dyn'); });
  await shot('04-patenbuero-aeren-ruhm', () => { __ui.openPate('era'); });
  await shot('05-patenbuero-grossprojekte', () => { __ui.openPate('proj'); });
  await shot('06-gang-akte-dynastie', new Function(best + ' __ui.gangDyn(g.id); return g.name + " Gen " + g.dyn.gen;'));
  await shot('07-paten-entscheidung', () => { const S = __game(); const d = S.decisions.find(d => d.npc === 'pate' && !d.done); if (!d) return 'keine'; __ui.openPate('dec'); document.querySelector('#ovPate [data-dec="' + d.id + '"]').click(); return d.k; });
  await shot('08-kriegsarchiv-kriegsziel', () => { const S = __game(); const w = S.wars.slice().reverse().find(w => w.goal && w.goal.done) || S.wars.slice().reverse().find(w => w.goal); __ui.ui.wf = 'alle'; __ui.ui.wg = null; __ui.openWar('kriege', w.id); return w.name + ' ' + w.goal.k; });
  await shot('09-karte-grossprojekt', () => { const S = __game(); const pr = (S.proj || []).find(p => p.st === 'fertig') || (S.proj || [])[0]; if (!pr) return 'kein Projekt'; __ui.openPate('proj'); const b = document.querySelector('#ovPate [data-cell="' + pr.x + ',' + pr.y + '"]'); if (b) b.click(); setTimeout(() => { document.querySelector('#tip').classList.add('hidden'); __ui.ui.sel = null; __ui.ui.view.z = 3.2; __ui.camTo(pr.x, pr.y); __ui.ui.view.z = 3.2; }, 400); return pr.k + ' ' + pr.st + ' ' + pr.x + ',' + pr.y; }, 3000);
  await shot('10-gott-kompromat', () => { const S = __game(); __ui.openArsenal ? __ui.openArsenal('kompromat', {}) : document.querySelector('#tools [data-tcat="Intrige"]').click(); });
  console.log(JSON.stringify({ res, errs: errs.slice(0, 5) })); await b.close(); })();
