// v0.9 UI-Test: Orts-Popup schließt zuverlässig (kein Wieder-Aufpoppen) + Ticker-Klick wählt exakt den gemeldeten Ort
const puppeteer = require('puppeteer-core');
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files'] });
  const p = await b.newPage(); await p.setViewport({ width: 915, height: 412, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERR ' + e.message));
  await p.goto('file:///workspace/neon-syndikat/web/index.html'); await p.evaluate(() => localStorage.clear()); await p.reload();
  const W = ms => new Promise(r => setTimeout(r, ms)); await W(400);
  await p.click('[data-act="sandbox"]'); await W(150); await p.click('[data-act="start"]'); await W(300);
  await p.evaluate(() => { const S = window.__game(); for (let i = 0; i < 40; i++) SIM.tick(S); document.querySelector('#speed [data-s="0"]').click(); document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden')); window.__ui.renderAll && window.__ui.renderAll(); });
  let fail = 0; const ok = (c, m) => { console.log((c ? 'OK   ' : 'FEHL ') + m); if (!c) fail++; };
  const clr = () => p.evaluate(() => { for (let i = 0; i < 800 && !document.querySelector('#ovEvent').classList.contains('hidden'); i++) document.querySelector('[data-act="evok"]').click(); const o = document.querySelector('#ovDec'); for (let i = 0; i < 50 && !o.classList.contains('hidden'); i++) { const b = o.querySelectorAll('[data-decide]'); if (!b.length) break; b[b.length - 1].click(); } document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden')); });
  await clr(); await W(300); await clr();
  const vis = () => p.evaluate(() => !document.querySelector('#tip').classList.contains('hidden'));
  // neutralen Ort nahe Bildmitte suchen
  const pt = await p.evaluate(() => { const S = window.__game(); const ap = document.querySelector('#app'); const r = ap.getBoundingClientRect(); const K = r.width / ap.offsetWidth; let best = null;
    S.cells.forEach(c => { if (c.owner >= 0 || !c.poi || c.type === 'fluss' || c.type === 'meer') return; const [x, y] = window.__map.toScreen(c.x + 0.5, c.y + 0.5); const X = r.left + x * K, Y = r.top + y * K; if (X < 120 || X > 700 || Y < 90 || Y > 330) return; const cc = window.__map.toCell(x, y); if (!cc || cc.x !== c.x || cc.y !== c.y) return; const d = Math.hypot(X - 400, Y - 210); if (!best || d < best.d) best = { X, Y, d, x: c.x, y: c.y }; }); return best; });
  ok(!!pt, 'neutraler Ort auf dem Bildschirm gefunden ' + (pt ? pt.x + '/' + pt.y : ''));
  if (pt) {
    const visW = async () => { for (let i = 0; i < 25; i++) { if (await vis()) return true; await W(200); } return false; }; /* 2.6.1: unter Last öffnet das Popup verzögert – bis 5 s warten (Schließen-Prüfungen bleiben streng) */
    await p.mouse.click(pt.X, pt.Y); await W(200); ok(await visW(), 'Tipp auf Ort öffnet Popup');
    await p.waitForSelector('#tip [data-tipclose]', { visible: true, timeout: 5000 }).catch(() => {}); /* v2.1: unter Last (runall parallel) braucht das Popup länger */ await p.click('#tip [data-tipclose]'); await W(200); ok(!(await vis()), 'X-Knopf schließt Popup');
    await W(900); ok(!(await vis()), 'Popup bleibt zu (kein Wieder-Aufpoppen nach 0,9 s)');
    await p.mouse.click(pt.X, pt.Y); await W(200); ok(await visW(), 'erneuter Tipp öffnet Popup');
    await p.click('#tip'); await W(250); ok(!(await vis()), 'Tipp auf das Popup selbst schließt es');
    await W(900); ok(!(await vis()), 'bleibt geschlossen');
    await p.mouse.click(pt.X, pt.Y); await W(200); await p.mouse.click(pt.X, pt.Y); await W(200); ok(!(await vis()), 'zweiter Tipp auf denselben Ort schließt');
    await p.mouse.click(pt.X, pt.Y); await W(200); ok(await visW(), 'Tipp öffnet das Popup erneut');
    await p.evaluate(() => window.onAndroidBack()); await W(200); ok(!(await vis()), 'Zurück schließt das Orts-Popup, ohne das Menü zu öffnen');
    ok(await p.evaluate(() => document.querySelector('#ovMenu').classList.contains('hidden')), 'das Menü bleibt dabei zu');
  }
  // Ticker: Meldung an neutralem Ort (ohne Zell-Angabe) -> log() verortet exakt, Ticker-Klick wählt genau diese Zelle
  const r = await p.evaluate(() => { const S = window.__game(); const cnt = {}; S.cells.forEach(o => { if (o.poi) { const n = SIM.poiName(o); cnt[n] = (cnt[n] || 0) + 1; } });
    const cs = S.cells.filter(c => c.owner < 0 && c.poi && SIM.poiName(c) && SIM.poiName(c).length > 6 && cnt[SIM.poiName(c)] === 1 && S.cells.some(o => o.owner >= 0 && Math.abs(o.x - c.x) + Math.abs(o.y - c.y) === 1));
    return cs.slice(0, 5).map(c => ({ x: c.x, y: c.y, name: SIM.poiName(c), g: S.cells.find(o => o.owner >= 0 && Math.abs(o.x - c.x) + Math.abs(o.y - c.y) === 1).owner })); });
  ok(r.length > 0, r.length + ' neutrale Orte neben Gang-Revieren als Testfälle');
  for (const q of r) {
    const res = await p.evaluate(q => { const S = window.__game(); document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden')); const e = SIM.logText(S, 'Schüsse vor ' + q.name + ': Passanten flüchten.', { gangs: [q.g] }); e.big = false; window.__ui.ui.sel = null; window.__ui.renderAll();
      const el = document.querySelector('#feedList [data-ev="' + e.id + '"]'); if (!el) return { cell: e.cell, sel: 'kein Ticker-Eintrag' }; el.click(); const s = window.__ui.ui.sel; return { cell: e.cell, sel: s ? [s.x, s.y] : null }; }, q);
    ok(res.cell && res.cell[0] === q.x && res.cell[1] === q.y && Array.isArray(res.sel) && res.sel[0] === q.x && res.sel[1] === q.y, 'Ticker „' + q.name + '“ → Zelle ' + JSON.stringify(res.sel) + ' (soll ' + q.x + ',' + q.y + ')');
  }
  ok(!errs.length, 'keine JS-Fehler ' + errs.join(' | '));
  await b.close(); console.log(fail ? 'TIPTEST: ' + fail + ' Fehler' : 'TIPTEST: alles OK'); process.exit(fail ? 1 : 0);
})();
