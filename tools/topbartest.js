// t52u: Topbar passt auf übliche Handy-Auflösungen (quer + hochkant), Zahnrad ganz rechts, keine Einfluss-/Wetter-Box mehr,
// Einstellungs-Overlay mit allen Bereichen. NODE_PATH=/tmp/pt/node_modules node tools/topbartest.js [webdir] [shotprefix]
const puppeteer = require('puppeteer-core');
const DIR = process.argv[2] || '/workspace/neon-syndikat/web', PFX = process.argv[3] || '';
const VPS = [[640, 360], [720, 360], [740, 360], [800, 360], [844, 390], [851, 393], [915, 412], [932, 430], [1280, 720], [1920, 1080], [360, 640], [360, 740], [393, 851], [412, 915]];
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files'] });
  let fail = 0; const ok = (c, m) => { if (!c) fail++; console.log((c ? 'ok   ' : 'FEHL ') + m); };
  for (const [w, h] of VPS) { const p = await b.newPage(); await p.setViewport({ width: w, height: h, isMobile: true, hasTouch: true }); const E = []; p.on('pageerror', e => E.push(e.message));
    await p.goto('file://' + DIR + '/index.html?seed=4242&pause=1&demo=40&panels=1'); await new Promise(r => setTimeout(r, 2500)); /* Update 3: Leisten klappen unter 900 px automatisch ein – Layout-Prüfung mit erzwungen offenen Leisten */
    // Schlimmster Fall: alle Status-Chips aktiv, langer Event-Text, Tag/Uhrzeit dreistellig
    const r = await p.evaluate(() => { const S = __game(); S.city.festival = S.day + 5; S.city.heatwave = S.day + 5; S.city.budgetUntil = S.day + 5; S.city.budget = 1.3; S.day = Math.max(S.day, 365); window.__ui.renderAll && window.__ui.renderAll();
      const st = document.querySelector('#hStatus'); if (window.__ui.hudSlow) window.__ui.hudSlow();
      const ev = document.querySelector('#btnEvt .evh'); if (ev) ev.textContent = 'Heute: Containerk…';
      const vw = innerWidth, vh = innerHeight; const els = [...document.querySelectorAll('#top>*')].filter(e => e.offsetWidth); const R = els.map(e => e.getBoundingClientRect());
      const out = els.filter((e, i) => R[i].right > vw + .5 || R[i].left < -.5 || R[i].bottom > vh + .5 || R[i].top < -.5).map(e => e.id || e.className);
      let ov = []; for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) if (Math.min(R[i].right, R[j].right) - Math.max(R[i].left, R[j].left) > 1 && Math.min(R[i].bottom, R[j].bottom) - Math.max(R[i].top, R[j].top) > 1) ov.push((els[i].id || els[i].className) + '×' + (els[j].id || els[j].className));
      const g = document.querySelector('#btnMenu'); const last = !g.closest('#top') && !!g.closest('#side') && g.offsetWidth > 0; const gr = g.getBoundingClientRect(); /* v1.0.1: Zahnrad unten in der Knopfleiste */
      // Inhalt der Chips nicht abgeschnitten (scrollWidth > clientWidth)
      const clip = els.filter(e => e.scrollWidth > e.clientWidth + 2 && !e.classList.contains('spacer')).map(e => e.id || e.className);
      return { out, ov, last, gear: Math.round(vw - gr.right), gw: Math.round(gr.width), noInf: !document.querySelector('#top .shadowpts,#hShadow,#hLevel'), noWx: !document.querySelector('#top #hWx'), noHeat: !document.querySelector('#hCityWrap,#hHeat'), noZoom: !document.querySelector('#btnZoom'), clip, title: g.title }; });
    ok(!r.out.length && !r.ov.length && !r.clip.length && r.last && r.noInf && r.noWx && r.noHeat && r.noZoom, w + '×' + h + ': Topbar im Bild' + (r.out.length ? ' AUSSERHALB ' + r.out : '') + (r.ov.length ? ' ÜBERLAPPT ' + r.ov : '') + (r.clip.length ? ' ABGESCHNITTEN ' + r.clip : '') + ' · Zahnrad unten in der Knopfleiste (' + (r.last ? 'ja' : 'NEIN') + ', „' + r.title + '“)' + (r.noHeat ? '' : ' · FEHL Stadt-Hitze noch da') + (r.noZoom ? '' : ' · FEHL Zoom-Pfeil noch da') + (r.noInf ? '' : ' · FEHL Einfluss-Box noch da') + (r.noWx ? '' : ' · FEHL Wetter-Symbol noch da'));
    // v1.0.1 (t78u/t79u): Ticker reicht bis ganz unten, God-Werkzeuge rechts daneben – keine Überschneidung (Bounding-Box), Seitenknöpfe groß genug
    const L = await p.evaluate(async () => { const B = s => { const e = document.querySelector(s); return e && e.offsetWidth ? e.getBoundingClientRect() : null; }; const app = document.querySelector('#app') || document.body; const ar = app.getBoundingClientRect(); const k = ar.width / app.offsetWidth;
      const X = (a, b) => !!(a && b) && Math.min(a.right, b.right) - Math.max(a.left, b.left) > 0.5 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 0.5;
      const f = B('#feed'), t = B('#tools'), sd = B('#side'), gg = B('#gangs'); const sq = [...document.querySelectorAll('#side .sq')].map(b => b.getBoundingClientRect()).map(r => Math.min(r.width, r.height) / k);
      document.querySelector('#tools [data-tcat]').click(); await new Promise(r => setTimeout(r, 150)); const tr = B('#tray'); document.querySelector('#tools [data-tcat]').click();
      return { gap: Math.round((ar.bottom - f.bottom) / k * 10) / 10, ft: X(f, t), ftr: X(f, tr), ts: X(t, sd), gs: X(gg, sd), sq: Math.round(Math.min(...sq)), n: sq.length, tray: !!tr }; });
    ok(Math.abs(L.gap) <= 1 && !L.ft && !L.ftr && L.tray && !L.ts && !L.gs && L.sq >= 44 && L.n === 6, w + '×' + h + ': Ticker bis unten (Lücke ' + L.gap + ' px), Ticker∩Werkzeuge ' + L.ft + ', Ticker∩Werkzeug-Fach ' + L.ftr + ', Werkzeuge∩Knöpfe ' + L.ts + ', Machtgefüge∩Knöpfe ' + L.gs + ', ' + L.n + ' Knöpfe ≥ ' + L.sq + ' px');
    if (E.length) ok(false, 'Seitenfehler ' + E.join('; '));
    if (PFX && (w === 915 || w === 412)) await p.screenshot({ path: PFX + w + 'x' + h + '.png' });
    await p.close(); }
  // Update 3: unter 900 px Leisten standardmäßig eingeklappt, Kartenknopf blendet sie ein und wieder aus
  for (const [w, h, want] of [[640, 360, false], [800, 360, false], [915, 412, true]]) { const p = await b.newPage(); await p.setViewport({ width: w, height: h, isMobile: true, hasTouch: true });
    await p.goto('file://' + DIR + '/index.html?seed=4242&pause=1&demo=20'); await new Promise(r => setTimeout(r, 2000));
    const v = () => p.evaluate(() => { const f = document.querySelector('#feed'), g = document.querySelector('#gangs'), m = document.querySelector('#mapBtn'); return { f: !!f.offsetWidth, g: !!g.offsetWidth, m: !!(m && m.offsetWidth) }; });
    const a = await v(); await p.evaluate(() => document.querySelector('#mapBtn').click()); await new Promise(r => setTimeout(r, 200)); const z = await v();
    ok(a.f === want && a.g === want && a.m && z.f === !want && z.g === !want, w + '×' + h + ': Leisten ' + (want ? 'offen' : 'eingeklappt') + ' beim Start (Ticker ' + a.f + ', Machtgefüge ' + a.g + '), Kartenknopf ' + a.m + ', nach Tipp umgeschaltet ' + (z.f === !want)); await p.close(); }
  // Einstellungs-Overlay
  const p = await b.newPage(); await p.setViewport({ width: 915, height: 412, isMobile: true, hasTouch: true }); const E = []; p.on('pageerror', e => E.push(e.message));
  await p.goto('file://' + DIR + '/index.html?seed=4242&pause=1&demo=40'); await new Promise(r => setTimeout(r, 2500)); const W = ms => new Promise(r => setTimeout(r, ms));
  await p.click('#btnMenu'); await W(200);
  const tabs = await p.evaluate(() => [...document.querySelectorAll('#ovMenu [data-act="mtab"]')].map(b => b.dataset.v)); ok(await p.evaluate(() => !document.querySelector('#ovMenu').classList.contains('hidden')) && tabs.join() === 'spiel,ton,grafik,ticker,hilfe', 'Zahnrad öffnet EINSTELLUNGEN mit Tabs ' + tabs.join(' | '));
  const seen = {}; for (const t of tabs) { await p.evaluate(t => document.querySelector('#ovMenu [data-act="mtab"][data-v="' + t + '"]').click(), t); await W(120);
    seen[t] = await p.evaluate(() => { const ov = document.querySelector('#ovMenu'); const top = ov.querySelector('.ovtop').getBoundingClientRect(), pa = ov.querySelector('.mpanel').getBoundingClientRect(); return { acts: [...ov.querySelectorAll('.mpanel [data-act],.mpanel [data-vol],.mpanel [data-track]')].map(e => e.dataset.act || ('vol:' + (e.dataset.vol || '')) || 'track').filter((v, i, a) => a.indexOf(v) === i), ovl: Math.min(top.bottom, pa.bottom) - Math.max(top.top, pa.top) > 1 }; }); }
  ok(['resume', 'save', 'loadsave', 'newgame', 'togglepop'].every(a => seen.spiel.acts.includes(a)), 'Spiel: Weiter · Speichern · Laden · Neue Partie · Eilmeldungen');
  ok(['togglemusic', 'togglesfx', 'vol:m', 'vol:s', 'nexttrack'].every(a => seen.ton.acts.includes(a)), 'Ton: Musik · Effekte · Lautstärke Musik/Effekte · Titelwahl');
  ok(seen.grafik.acts.filter(a => a === 'gfx').length === 1 && await p.evaluate(() => { document.querySelector('#ovMenu [data-act="mtab"][data-v="grafik"]').click(); return document.querySelectorAll('#ovMenu [data-act="gfx"]').length === 6; }), 'Grafik: 6 Schalter (Karten-Optik, Karten-Effekte, Wetter, Stimmung, Animationen, Vibration – Update 3)');
  ok(await p.evaluate(() => document.querySelectorAll('#ovMenu [data-act="tick"]').length === 0) && seen.ticker.acts.includes('tick'), 'Ticker: Tempo-Auswahl');
  ok(Object.values(seen).every(x => !x.ovl), 'Kopfzeile überlappt nie den Inhalt');
  // Schalter wirken
  const fx = await p.evaluate(() => { const U = window.__ui; document.querySelector('#ovMenu [data-act="mtab"][data-v="grafik"]').click(); document.querySelector('#ovMenu [data-act="gfx"][data-v="mood"]').click(); const a = getComputedStyle(document.querySelector('#mood')).display; document.querySelector('#ovMenu [data-act="gfx"][data-v="mood"]').click(); const b = getComputedStyle(document.querySelector('#mood')).display;
    document.querySelector('#ovMenu [data-act="mtab"][data-v="ticker"]').click(); document.querySelector('#ovMenu [data-act="tick"][data-v="sofort"]').click(); const o = JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k => /opt/i.test(k))) || '{}'); document.querySelector('#ovMenu [data-act="tick"][data-v="zeit"]').click(); return { a, b, tick: o.tick, gfx: !!o.gfx }; });
  ok(fx.a === 'none' && fx.b !== 'none' && fx.tick === 'sofort' && fx.gfx, 'Schalter wirken sofort und werden gespeichert ' + JSON.stringify(fx));
  ok(await p.evaluate(() => !document.querySelector('#btnSound')), 'Kein doppelter Ton-Knopf mehr in der Seitenleiste (Ton steckt in den Einstellungen)');
  if (PFX) { for (const t of ['spiel', 'grafik']) { await p.evaluate(t => document.querySelector('#ovMenu [data-act="mtab"][data-v="' + t + '"]').click(), t); await W(150); await p.screenshot({ path: PFX + 'einstellungen_' + t + '.png' }); } }
  await p.evaluate(() => window.onAndroidBack()); await W(120); ok(await p.evaluate(() => document.querySelector('#ovMenu').classList.contains('hidden')), 'Android-Zurück schließt die Einstellungen');
  // Einfluss/Verdacht im Schatten-Arsenal sichtbar
  const ar = await p.evaluate(() => { document.querySelector('#tools [data-tcat]').click(); const t = document.querySelector('#tray [data-ttool]'); if (t) t.click(); const c = document.querySelector('#ovArsenal .arsinf'); return c ? c.textContent + ' pips:' + c.querySelectorAll('.sus').length : ''; });
  /* 2.6: Pate-Menü ohne Schatten-/Verdacht-Chips (Wunsch des Owners) – nur Einfluss-Stufe */ ok(/Einfluss/.test(ar) && /Stufe \d/.test(ar) && !/Verdacht|Schatten/.test(ar) && /pips:0/.test(ar), 'Werkzeug-Menü zeigt Einfluss-Stufe, keine Schatten-/Verdacht-Chips (' + ar + ')');
  if (E.length) ok(false, 'Seitenfehler ' + E.join('; '));
  console.log(fail ? 'FEHLER ' + fail : 'OK'); await b.close(); process.exit(fail ? 1 : 0);
})();
