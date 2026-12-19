// v1.1: Browser-Playtest aus Spielersicht – neues Spiel, 16×, Popups/Entscheidungen wie ein Spieler, Screenshots.
// NODE_PATH=/workspace/ptdeps/node_modules node tools/playtest.js [outDir] [Sekunden=90] [demo=0]
const puppeteer = require('puppeteer-core'); const fs = require('fs');
const OUT = process.argv[2] || '/workspace/neon-syndikat/tmp/v11/pt/'; const SEC = +process.argv[3] || 90, DEMO = +process.argv[4] || 0; fs.mkdirSync(OUT, { recursive: true });
const W = ms => new Promise(r => setTimeout(r, ms));
(async () => { const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files'] });
  const p = await b.newPage(); await p.setViewport({ width: 915, height: 412, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto('file:///workspace/neon-syndikat/web/index.html' + (DEMO ? '?seed=4242&demo=' + DEMO : '')); await W(2500);
  if (!DEMO) { await p.evaluate(() => { localStorage.clear(); }); await p.reload(); await W(2500); await p.screenshot({ path: OUT + '00-start.png' }); await p.click('[data-act="start"]'); await W(800); }
  await p.evaluate(() => { const b = document.querySelector('[data-s="16"]'); if (b) b.click(); });
  const log = { pop: [], dec: [], days: [], ticker: [] }; const t0 = Date.now(); let shot = 0, d0 = await p.evaluate(() => __game().day);
  while (Date.now() - t0 < SEC * 1000) {
    await W(500);
    const st = await p.evaluate(() => { const vis = s => { const e = document.querySelector(s); return e && !e.classList.contains('hidden'); }; const S = __game();
      const r = { day: S.day, ev: vis('#ovEvent') ? (document.querySelector('#ovEvent h1,#ovEvent .head,#ovEvent h2') || {}).textContent : null, dec: vis('#ovDec') ? (document.querySelector('#ovDec h2,#ovDec h3,#ovDec .dtitle') || {}).textContent : null, tick: document.querySelectorAll('#ticker .tk, #ticker li, #feed > *').length };
      return r; });
    if (st.ev) { log.pop.push({ d: st.day, t: (st.ev || '').slice(0, 80) }); if (log.pop.length <= 2) await p.screenshot({ path: OUT + 'pop-' + log.pop.length + '.png' }); await p.evaluate(() => { const c = document.querySelector('#ovEvent [data-act="evok"]'); if (c) c.click(); }); }
    if (st.dec) { log.dec.push({ d: st.day, t: (st.dec || '').slice(0, 80) }); if (log.dec.length <= 1) await p.screenshot({ path: OUT + 'dec-' + log.dec.length + '.png' }); await p.evaluate(() => { const o = document.querySelectorAll('#ovDec [data-decide]'); if (o.length) o[Math.floor(Math.random() * o.length)].click(); }); }
    if (Date.now() - t0 > (shot + 1) * SEC * 250) { shot++; await p.screenshot({ path: OUT + 'main-' + shot + '-tag' + st.day + '.png' }); }
  }
  const S = await p.evaluate(() => { const S = __game(); return { day: S.day, news: S.news.length, ev: S.events.length }; });
  console.log(JSON.stringify({ tage: S.day - d0, popups: log.pop.length, entscheidungen: log.dec.length, popProTag: +(log.pop.length / Math.max(1, S.day - d0)).toFixed(2), pop: log.pop.slice(0, 30), dec: log.dec.slice(0, 15), fehler: errs }, null, 1));
  await b.close(); })();
