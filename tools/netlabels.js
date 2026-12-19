/* Namen im Beziehungsnetz: echte Textkästen gegen Namen und Ringe.
   Alle 15 Fokusse plus die Übersicht, 905×390 und 790×338.
   NODE_PATH=... node tools/netlabels.js [webdir] */
const puppeteer = require('puppeteer-core');
const DIR = process.argv[2] || '/tmp/neon-extract/web';
const SIZES = [[905, 390], [790, 338]];
const clear = (A, B) => { const ow = Math.min(A.r, B.r) - Math.max(A.x, B.x); const oh = Math.min(A.b, B.b) - Math.max(A.y, B.y); if (ow > 0 && oh > 0) return -Math.min(ow, oh); if (ow > 0) return -oh; if (oh > 0) return -ow; return Math.hypot(-ow, -oh); };
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files'] });
  let fail = 0; const ok = (c, m) => { console.log((c ? 'OK   ' : 'FEHL ') + m); if (!c) fail++; };
  for (const [w, h] of SIZES) {
    const p = await b.newPage();
    await p.setViewport({ width: w, height: h, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
    await p.goto('file://' + DIR + '/index.html?seed=4242&pause=1&demo=18&panels=1');
    await new Promise(r => setTimeout(r, 1600));
    await p.evaluate(() => document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden')));
    const ids = await p.evaluate(() => window.__game().gangs.filter(g => g.alive).map(g => ({ id: g.id, n: g.name })));
    ok(ids.length >= 15, w + '×' + h + ': ' + ids.length + ' lebende Gangs');
    let worst = 1e9, who = '';
    for (const mode of [{ id: null, n: 'alle' }].concat(ids)) {
      await p.evaluate(mode => { window.__ui.ui.netSel = mode.id == null ? null : { t: 'g', id: mode.id }; window.__ui.openNet(); }, mode);
      const m = await p.evaluate(() => {
        const svg = document.querySelector('#ovNet .net2 > svg');
        const names = [...svg.querySelectorAll('text[data-netg]')].map(t => { const r = t.getBoundingClientRect(); return { t: t.textContent, x: r.left, y: r.top, r: r.right, b: r.bottom }; });
        const nodes = [...svg.querySelectorAll('g[data-netg]')].map(g => { const cs = [...g.querySelectorAll('circle')]; const c = cs[1] || cs[0]; const r = c.getBoundingClientRect(); return { cx: (r.left + r.right) / 2, cy: (r.top + r.bottom) / 2, rad: r.width / 2 }; });
        return { n: names.length, names, nodes };
      });
      const problems = [];
      for (let i = 0; i < m.names.length; i++) for (let j = i + 1; j < m.names.length; j++) {
        const d = clear(m.names[i], m.names[j]);
        if (d < worst) { worst = d; who = mode.n + ': ' + m.names[i].t + ' / ' + m.names[j].t; }
        if (d < 6) problems.push(m.names[i].t + '×' + m.names[j].t + ' ' + d.toFixed(1));
      }
      m.names.forEach(A => m.nodes.forEach(c => { const qx = Math.max(A.x, Math.min(c.cx, A.r)), qy = Math.max(A.y, Math.min(c.cy, A.b)); if (Math.hypot(qx - c.cx, qy - c.cy) - c.rad < 3) problems.push(A.t + ' auf Ring'); }));
      if (m.n < 15 || problems.length) { fail++; console.log('FEHL ' + w + '×' + h + ' ' + mode.n + ' ' + problems.slice(0, 4).join(' | ')); }
    }
    console.log(w + '×' + h + ': engster Abstand ' + worst.toFixed(1) + ' px (' + who + ')');
    await p.close();
  }
  console.log(fail ? 'NETLABELS: ' + fail + ' FEHLER' : 'NETLABELS: alles OK');
  await b.close(); process.exit(fail ? 1 : 0);
})();
