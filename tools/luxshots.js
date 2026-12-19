// t61u/t62u: Screenshots Luxus-Besitzerliste mit Preisstufe + Vermögensakte. NODE_PATH=/tmp/pt/node_modules node tools/luxshots.js
const puppeteer = require('puppeteer-core');
(async () => { const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files'] });
  const p = await b.newPage(); await p.setViewport({ width: 915, height: 412, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file:///workspace/neon-syndikat/web/index.html?seed=4242&pause=1&demo=120'); const W = ms => new Promise(r => setTimeout(r, ms)); await W(3500);
  const hide = () => p.evaluate(() => { document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden')); window.__ui.ui.back = null; });
  await p.evaluate(() => { const S = __game(); const g = S.gangs.filter(g => g.alive).sort((a, b) => b.ruf - a.ruf)[0]; window.__ui.openGang(g.id); }); await W(250);
  await p.evaluate(() => { const t = [...document.querySelectorAll('#ovGang [data-tab], #ovGang .tabs button')].find(x => /Imperium/.test(x.textContent)); if (t) t.click(); }); await W(250);
  const cat = await p.evaluate(() => { const ts = [...document.querySelectorAll('#ovGang .luxb')].filter(t => !t.classList.contains('zero')); const a = ts.find(t => t.dataset.luxc === 'uhr') || ts[0]; a.click(); return a.dataset.luxc; }); await W(250);
  await p.evaluate(() => { const l = document.querySelector('#ovGang .luxlist'); if (l) l.scrollIntoView(); }); await W(150);
  const t = await p.evaluate(() => [...document.querySelectorAll('#ovGang .luxlist .ltier')].map(x => x.textContent)); console.log('Kategorie ' + cat + ': Stufen', JSON.stringify(t.reduce((a, x) => (a[x] = (a[x] || 0) + 1, a), {})));
  await p.screenshot({ path: 'screenshots/v0.9/t61u/luxus-besitzerliste-preisstufen.png' });
  await hide(); const cid = await p.evaluate(() => { const S = __game(); const c = Object.values(S.ch).filter(c => c.st !== 'tot' && c.gang >= 0 && !c.post && c.items.length >= 2 && c.items.every(k => SIM.CATALOG[k].price < 50000) && c.bio.some(b => /^Tauscht /.test(b.t))).sort((a, b) => b.items.length - a.items.length)[0]; window.__ui.openRec('v', 'ch', c.id); return c.id; }); await W(300);
  await p.screenshot({ path: 'screenshots/v0.9/t61u/vermoegensakte-mitglied.png' });
  await hide(); await p.evaluate(id => window.__ui.openChar(id), cid); await W(300); await p.screenshot({ path: 'screenshots/v0.9/t61u/charakter-lebenslauf-tausch.png' });
  console.log('Fehler:', errs.length ? errs : 'keine'); await b.close(); })();
