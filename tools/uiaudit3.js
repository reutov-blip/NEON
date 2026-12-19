// Update 3 (Audit): klickt alle Dock-Einträge, Fenster und Reiter durch und prüft Layout-Regeln.
// NODE_PATH=/workspace/ptdeps/node_modules node tools/uiaudit3.js <seed> <tage> <breite> <höhe> <name> [shots]
const puppeteer = require('puppeteer-core'); const fs = require('fs');
const [seed = 4242, days = 120, VW = 915, VH = 412, NAME = 'a', SHOTS] = process.argv.slice(2);
const OUT = process.env.SHOTDIR || '/workspace/neon-syndikat/tmp/verbessern/update3/shots/'; const W = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files', '--use-gl=swiftshader', '--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage(); await p.setViewport({ width: +VW, height: +VH, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200))); p.on('console', m => { if (m.type() === 'error' && !/ERR_FILE_NOT_FOUND/.test(m.text())) errs.push('C:' + m.text().slice(0, 200)); });
  const miss = new Set(); p.on('requestfailed', r => miss.add(r.url().replace(/.*\/web\//, '')));
  await p.goto('file:///workspace/neon-syndikat/web/index.html?seed=' + seed + '&pause=1&demo=' + days, { waitUntil: 'domcontentloaded', timeout: 300000 });
  await p.waitForFunction(() => window.__game && window.__game(), { timeout: 300000 }); await W(2500);
  await p.addScriptTag({ path: '/workspace/neon-syndikat/tools/uiaudit3_page.js' });
  await p.evaluate(() => { window.__ui.ui.popups = false; document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden')); });
  const R = { cfg: { seed, days, VW, VH }, main: null, pages: [], errs, miss: [] };
  const shot = async n => { if (SHOTS) await p.screenshot({ path: OUT + NAME + '_' + n.replace(/[^a-z0-9_-]/gi, '_') + '.png' }); };
  R.main = await p.evaluate(() => window.__A.chk(document.body, true)); await shot('00_main');
  const items = await p.evaluate(() => window.__A.items());
  for (const it of items) {
    await p.evaluate(() => { document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden')); });
    const o = await p.evaluate(it => window.__A.open(it), it); await W(450);
    const top = await p.evaluate(() => window.__A.top()); if (!top) { R.pages.push({ it: it.n, err: 'öffnet kein Fenster', o }); continue; }
    const pg = { it: it.n, ov: top, chk: await p.evaluate(() => window.__A.chk(window.__A.topEl())), tabs: [] }; await shot(it.n);
    const tabs = await p.evaluate(() => window.__A.tabs());
    for (const t of tabs.slice(0, 14)) { const ok = await p.evaluate(t => window.__A.clickTab(t), t); await W(350); if (!ok) continue; const top2 = await p.evaluate(() => window.__A.top()); pg.tabs.push({ t: t.n, ov: top2, chk: top2 ? await p.evaluate(() => window.__A.chk(window.__A.topEl())) : null }); await shot(it.n + '__' + t.n); }
    pg.close = await p.evaluate(() => window.__A.closeTest()); pg.back = await p.evaluate(it => window.__A.backTest(it), it); await W(200);
    R.pages.push(pg);
  }
  R.miss = [...miss].slice(0, 80);
  fs.writeFileSync('/tmp/u3/audit_' + NAME + '.json', JSON.stringify(R, null, 1)); console.log('fertig', NAME, R.pages.length, 'Fenster', errs.length, 'Fehler'); await b.close();
})();
