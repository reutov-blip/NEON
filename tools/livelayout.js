/* Untere Leiste und Beziehungsnetz. Braucht Chrome und puppeteer-core.
   NODE_PATH=... node tools/livelayout.js [webdir]
   Prüft Kästen und lesbare Schrift, nicht nur ob Knoten im DOM stehen. */
const puppeteer = require('puppeteer-core');
const DIR = process.argv[2] || '/tmp/neon-extract/web';
const SIZES = [[800, 360], [915, 412], [1280, 800], [412, 915]];
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files'] });
  let fail = 0; const ok = (c, m) => { console.log((c ? 'OK   ' : 'FEHL ') + m); if (!c) fail++; };
  for (const [w, h] of SIZES) {
    const p = await b.newPage();
    await p.setViewport({ width: w, height: h, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
    await p.goto('file://' + DIR + '/index.html?seed=4242&pause=1&demo=25&panels=1');
    await new Promise(r => setTimeout(r, 2000));
    await p.evaluate(() => { document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden')); const t = document.querySelector('#toast'); if (t) t.classList.add('hidden'); });
    const land = w > h;
    const L = await p.evaluate(() => {
      const B = s => { const e = document.querySelector(s); if (!e || !e.getBoundingClientRect) return null; const r = e.getBoundingClientRect(); if (r.width < 2 && r.height < 2) return null; return r; };
      const hit = (a, b) => !!(a && b) && Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1;
      const app = document.querySelector('#app'); const ar = app.getBoundingClientRect(); const k = ar.width / app.offsetWidth;
      const side = [...document.querySelectorAll('#side .sq')].filter(e => e.offsetWidth);
      const sq = side.map(e => e.getBoundingClientRect()).map(r => Math.min(r.width, r.height) / k);
      const tools = B('#tools'), sd = B('#side'), feed = B('#feed'), edge = B('#liveEdge'), gangs = B('#gangs');
      const guard = !!document.querySelector('#rotHint');
      return { k, sqMin: sq.length ? Math.min(...sq) : 0, n: side.length, toolsSide: hit(tools, sd), feedSide: hit(feed, sd), feedTools: hit(feed, tools), gangsSide: hit(gangs, sd), edge: !!edge, edgeH: edge ? Math.round(edge.height / k) : 0, sideTop: sd ? Math.round(sd.top / k) : 0, edgeTop: edge ? Math.round(edge.top / k) : 0, guard };
    });
    if (!land && w < 600) ok(L.guard, w + '×' + h + ': Hochformat unter 600 px zeigt den Dreh-Hinweis');
    else {
      ok(L.n === 6 && L.sqMin >= 43.5, w + '×' + h + ': 6 Knöpfe, kleinster ' + L.sqMin.toFixed(2) + ' px (Soll 44, Subpixel erlaubt)');
      ok(!L.toolsSide && !L.feedTools && !L.feedSide && !L.gangsSide, w + '×' + h + ': Leiste schneidet Ticker, Werkzeuge und Machtgefüge nicht');
      if (land) ok(L.edge && L.edgeH >= 60 && L.edgeH <= 72 && L.sideTop + 1 >= L.edgeTop, w + '×' + h + ': Knöpfe stehen in der unteren Leiste (Höhe ' + L.edgeH + ')');
    }
    if (land) {
      await p.evaluate(() => document.querySelector('#btnNet').click());
      await new Promise(r => setTimeout(r, 300));
      const N = await p.evaluate(() => {
        const svg = document.querySelector('#ovNet .net2 svg');
        const close = document.querySelector('#ovNet .closeb');
        if (!svg || !close) return { missing: true };
        const names = [...svg.querySelectorAll('text[data-netg]')];
        const sample = names.slice(0, 6).map(t => ({ t: t.textContent, fs: parseFloat(getComputedStyle(t).fontSize), h: t.getBoundingClientRect().height }));
        const vb = svg.viewBox.baseVal; const bb = svg.getBBox();
        const cr = close.getBoundingClientRect();
        const clipped = bb.x < -4 || bb.y < -4 || bb.x + bb.width > vb.width + 4 || bb.y + bb.height > vb.height + 4;
        return { n: names.length, sample, bw: Math.round(bb.width), bh: Math.round(bb.height), vw: vb.width, vh: vb.height, clipped, by: Math.round(bb.y), closeW: Math.round(cr.width), close: cr.width >= 28 && cr.height >= 28 && cr.top >= 0 };
      });
      const fs = N.sample ? Math.min(...N.sample.map(s => s.fs)) : 0;
      const th = N.sample ? Math.min(...N.sample.map(s => s.h)) : 0;
      ok(!N.missing && N.n >= 8 && fs >= 16 && th >= 14, w + '×' + h + ': Namen im Beziehungsnetz ' + N.n + ', Schrift ' + fs + ' px, Zeilenhöhe ' + th.toFixed(1));
      ok(!N.clipped && N.close && N.n >= 8, w + '×' + h + ': Netz nicht beschnitten (oben ' + N.by + ', Breite ' + N.bw + '/' + N.vw + '), Schließen ' + N.closeW);
      const day0 = await p.evaluate(() => window.__game().day);
      await p.evaluate(() => { for (let i = 0; i < 3; i++) SIM.tick(window.__game()); });
      const whileOpen = await p.evaluate(() => document.querySelector('#ovNet') && !document.querySelector('#ovNet').classList.contains('hidden'));
      await p.evaluate(() => document.querySelector('#ovNet .closeb').click());
      await new Promise(r => setTimeout(r, 200));
      await p.evaluate(() => document.querySelector('#btnMenu').click());
      await new Promise(r => setTimeout(r, 200));
      const menu = await p.evaluate(() => !document.querySelector('#ovMenu').classList.contains('hidden'));
      await p.evaluate(() => { for (let i = 0; i < 4; i++) window.onAndroidBack(); });
      await new Promise(r => setTimeout(r, 200));
      const back = await p.evaluate(() => document.querySelector('#ovMenu').classList.contains('hidden') && document.querySelector('#ovNet').classList.contains('hidden'));
      const day1 = await p.evaluate(() => window.__game().day);
      ok(whileOpen && menu && back && day1 === day0 + 3, w + '×' + h + ': Netzoffen ' + whileOpen + ', Menü ' + menu + ', Zurück ' + back + ', Tag ' + day0 + ' → ' + day1);
    }
    await p.close();
  }
  console.log(fail ? 'LIVELAYOUT: ' + fail + ' FEHLER' : 'LIVELAYOUT: alles OK');
  await b.close(); process.exit(fail ? 1 : 0);
})();
