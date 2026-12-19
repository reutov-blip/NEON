/* 2.5.3: Screenshots Besitz/Grenzen auf der Live-Karte */
const puppeteer = require('puppeteer-core');
const fs = require('fs');
const OUT = '/workspace/neon-syndikat/screenshots/v2.5.3-besitz/';
fs.mkdirSync(OUT, { recursive: true });
const W = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files', '--use-gl=swiftshader'] });
  const p = await b.newPage();
  const errs = [];
  p.on('pageerror', e => errs.push(String(e)));
  await p.setViewport({ width: 412, height: 915, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await p.evaluateOnNewDocument(() => {
    try { localStorage.setItem('neon-syndikat-opts', JSON.stringify({ popups: false, gfx: { fx: true, wx: false, mood: true, anim: true, map: true, hap: false } })); } catch (e) {}
  });
  await p.goto('file:///workspace/neon-syndikat/web/index.html?seed=4242&pause=1&demo=260', { timeout: 0 });
  await W(8000);
  await p.evaluate(() => { window.__ui.quiet(); document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden')); });
  await W(1200);

  const info = await p.evaluate(() => {
    const S = window.__game();
    const houses = (window.__ui && document.querySelector('canvas')) ? true : false;
    let nH = 0, nB = 0, borderPair = null;
    // probe CACHE via drawing side effects: count owners + find adjacent different owners
    for (let i = 0; i < S.cells.length; i++) {
      const c = S.cells[i];
      if (c.owner >= 0 && SIM.capturable(c)) nH++;
    }
    outer: for (const c of S.cells) {
      if (c.owner < 0 || !SIM.capturable(c)) continue;
      for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
        const n = SIM.cell(S, c.x + dx, c.y + dy);
        if (n && SIM.capturable(n) && n.owner >= 0 && n.owner !== c.owner) {
          borderPair = { x: c.x, y: c.y, a: S.gangs[c.owner].name, b: S.gangs[n.owner].name, q: SIM.quarterOf(c.x, c.y) };
          nB++; break outer;
        }
      }
    }
    // force rebuild own cache
    const ok = S.day + ':' + S.cells.reduce((a, c) => (a * 31 + c.owner + 2) | 0, 7);
    return { day: S.day, nH, borderPair, errs: 0, gangs: SIM.alive(S).length };
  });
  console.log('info', JSON.stringify(info));

  const clean = async () => {
    await p.evaluate(() => { window.__ui.quiet(); document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden')); });
    await W(500);
  };

  const shot = async (name, fn) => {
    await clean();
    if (fn) await p.evaluate(fn);
    await W(1400);
    await p.screenshot({ path: OUT + name + '.png', captureBeyondViewport: false });
    console.log('shot', name);
  };

  await shot('01_overview', () => {
    window.__night = 0.55;
    window.__ui.lkFocus(24, 13, 0.42);
  });

  await shot('02_gang_border', () => {
    window.__night = 0.7;
    const S = window.__game();
    let best = null;
    for (const c of S.cells) {
      if (c.owner < 0 || !SIM.capturable(c)) continue;
      for (const [dx, dy] of [[1,0],[0,1]]) {
        const n = SIM.cell(S, c.x + dx, c.y + dy);
        if (n && SIM.capturable(n) && n.owner >= 0 && n.owner !== c.owner) {
          const q = SIM.quarterOf(c.x, c.y);
          if (q === 'Tannengrund' || q === 'Glutwüste') continue;
          best = { x: (c.x + n.x) / 2, y: (c.y + n.y) / 2, a: S.gangs[c.owner].short, b: S.gangs[n.owner].short, q };
          break;
        }
      }
      if (best) break;
    }
    if (!best) { for (const g of SIM.alive(S)) { best = { x: g.hq[0], y: g.hq[1], q: 'hq' }; break; } }
    window.__borderInfo = best;
    window.__ui.lkFocus(best.x, best.y, 1.35);
  });
  console.log('border', await p.evaluate(() => window.__borderInfo));

  await shot('03_neon_meile', () => {
    window.__night = 0.75;
    const S = window.__game();
    const c = S.cells.find(c => SIM.quarterOf(c.x, c.y) === 'Neon-Meile' && c.owner >= 0 && SIM.capturable(c)) || S.cells.find(c => SIM.quarterOf(c.x, c.y) === 'Neon-Meile');
    window.__ui.lkFocus(c.x, c.y, 1.1);
  });

  await shot('04_nordblock', () => {
    window.__night = 0.45;
    const S = window.__game();
    const c = S.cells.find(c => SIM.quarterOf(c.x, c.y) === 'Nordblock' && c.owner >= 0 && SIM.capturable(c)) || S.cells.find(c => SIM.quarterOf(c.x, c.y) === 'Nordblock');
    window.__ui.lkFocus(c.x, c.y, 1.15);
  });

  await shot('05_hafen_border', () => {
    window.__night = 0.65;
    const S = window.__game();
    let best = null;
    for (const c of S.cells) {
      if (SIM.quarterOf(c.x, c.y) !== 'Hafenviertel' || c.owner < 0) continue;
      for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
        const n = SIM.cell(S, c.x + dx, c.y + dy);
        if (n && n.owner >= 0 && n.owner !== c.owner && SIM.capturable(n)) {
          best = { x: (c.x + n.x) / 2, y: (c.y + n.y) / 2 }; break;
        }
      }
      if (best) break;
    }
    if (!best) { const c = S.cells.find(c => SIM.quarterOf(c.x, c.y) === 'Hafenviertel'); best = { x: c.x, y: c.y }; }
    window.__ui.lkFocus(best.x, best.y, 1.25);
  });

  const sanity = await p.evaluate(() => {
    const S = window.__game();
    // touch internal CACHE via rebuild trigger
    return {
      houses: !!(window.__ui),
      day: S.day,
      pageErrs: 0,
      view: window.__ui.lkInfo().view
    };
  });
  console.log('sanity', JSON.stringify(sanity));
  console.log('pageerrors', errs.slice(0, 5));
  if (errs.length) { console.error('FAIL pageerrors'); process.exit(1); }
  await b.close();
  console.log('MAP_OWN_SHOTS: OK -> ' + OUT);
})().catch(e => { console.error(e); process.exit(1); });
