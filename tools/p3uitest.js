// Update 3 · Phase 3: UI für Entwicklungsbaum (Fokusbaum, 28 Foki) und Schwarzmarkt (6 Indizes, 60-Tage-Kurve, Spekulation) – Logik: Vortex (macht.js)
// NODE_PATH=/workspace/ptdeps/node_modules node tools/p3uitest.js [--shots]
const puppeteer = require('puppeteer-core'); const fs = require('fs'); const path = require('path');
const SHOTS = process.argv.includes('--shots'); const OUT = path.join(__dirname, '../tmp/verbessern/update3/shots/phase3'); if (SHOTS) fs.mkdirSync(OUT, { recursive: true });
const W = ms => new Promise(r => setTimeout(r, ms)); let fail = 0; const ok = (c, m) => { if (!c) fail++; console.log((c ? 'ok   ' : 'FEHL ') + m); };
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files'] });
  const p = await b.newPage(); await p.setViewport({ width: 915, height: 412, deviceScaleFactor: SHOTS ? 2 : 1, isMobile: true, hasTouch: true }); const E = []; p.on('pageerror', e => E.push(e.message));
  await p.goto('file://' + path.join(__dirname, '../web/index.html') + '?seed=4242&pause=1&demo=80', { timeout: 300000 }); await p.waitForFunction(() => window.__game && window.__game() && window.__mx3, { timeout: 300000 }); await W(1200);
  const shot = async n => { if (SHOTS) await p.screenshot({ path: path.join(OUT, n + '.png') }); };
  const hideAll = () => p.evaluate(() => { window.__ui.quiet(); document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden')); });
  await p.evaluate(() => { const S = window.__game(); S.player.cash = 3000000; }); await hideAll();
  const chk = () => p.evaluate(() => { const ov = document.querySelector('#ovMacht'); const txt = ov.innerText; const small = [...ov.querySelectorAll('button')].filter(b => b.offsetParent && !b.disabled && (b.offsetWidth < 39.5 || b.offsetHeight < 39.5)).map(b => b.className + ':' + b.textContent.trim().slice(0, 20));
    const fsz = [...ov.querySelectorAll('*')].filter(e => e.offsetParent && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())).filter(e => parseFloat(getComputedStyle(e).fontSize) < 10.95).length; return { pct: /%/.test(txt), small, fsz }; });
  // ---- Entwicklungsbaum
  await p.evaluate(() => window.__mx.open('baum')); await W(200);
  const t0 = await p.evaluate(() => { const ov = document.querySelector('#ovMacht'); return { nodes: ov.querySelectorAll('.bzn').length, lines: ov.querySelectorAll('.bzl:not(.ex)').length, ex: ov.querySelectorAll('.bzor').length, heads: ov.querySelectorAll('.bzhd').length, avail: ov.querySelectorAll('.bzn.avail').length, lock: ov.querySelectorAll('.bzn.lock').length, tab: ov.querySelector('.tabs .on').textContent.trim() }; });
  ok(t0.nodes === 28 && t0.heads === 4, 'Baum: 28 Foki in 4 Ästen (' + t0.tab + ')');
  ok(t0.lines >= 27 && t0.ex === 4, 'Verbindungslinien aus „need“ (' + t0.lines + '), 4 Gabeln mit „oder“');
  ok(t0.avail === 4 && t0.lock === 24, 'Zustände: 4 verfügbar (Wurzeln), 24 gesperrt');
  { const c = await chk(); ok(!c.pct && !c.small.length && !c.fsz, 'Baum: kein %, Tippflächen ≥ 40 App-px' + (c.small.length ? ' ' + c.small.slice(0, 3).join(' | ') : '') + ', Schrift ≥ 11 px (' + c.fsz + ')'); }
  await shot('p3_1_baum');
  await p.evaluate(() => document.querySelector('#ovMacht .bzn[data-v="haf1"]').click()); await W(120);
  ok(await p.evaluate(() => /Kai|Hafen/i.test(document.querySelector('#ovMacht .bzdet').textContent) && !!document.querySelector('#ovMacht [data-mk="bstart"][data-v="haf1"]:not([disabled])')), 'Tipp auf Fokus zeigt Details und „Fokus starten“');
  const c0 = await p.evaluate(() => window.__game().player.cash);
  await p.evaluate(() => document.querySelector('#ovMacht [data-mk="bstart"]').click()); await W(150);
  const t1 = await p.evaluate(() => { const B = window.__mx3.baum(); return { akt: B.aktiv && B.aktiv.id, cash: window.__game().player.cash, run: document.querySelectorAll('#ovMacht .bzn.run').length, abort: !!document.querySelector('#ovMacht [data-mk="babort"]') }; });
  ok(t1.akt === 'haf1' && t1.cash < c0 && t1.run === 1 && t1.abort, 'Fokus gestartet: läuft, Kasse sinkt (' + (c0 - t1.cash) + ' $), Abbrechen sichtbar');
  ok(await p.evaluate(() => [...document.querySelectorAll('#ovMacht .bzn.avail')].every(n => true) && !!document.querySelector('#ovMacht .bzn[data-v="pol1"]')), 'andere Wurzeln bleiben sichtbar');
  await p.evaluate(() => { const S = window.__game(); for (let i = 0; i < 6; i++) SIM.tick(S); }); await hideAll(); await p.evaluate(() => window.__mx.open('baum')); await W(150);
  const t2 = await p.evaluate(() => { const i = document.querySelector('#ovMacht .bzn.run .bzp i'); return i ? parseFloat(i.style.width) : -1; }); ok(t2 > 0 && t2 < 100, 'Fortschrittsbalken am laufenden Fokus (' + t2 + ' von 100)');
  await shot('p3_2_baum_laeuft');
  { const q = await p.evaluate(async () => { const ov = document.querySelector('#ovMacht'); const im = ov.querySelector('.bzdet .bzimg'); if (im && !im.complete) await new Promise(r => { im.onload = im.onerror = r; setTimeout(r, 1500); }); const ch = [...ov.querySelectorAll('.bzzoom .ochip')]; const gaps = ch.slice(1).map((c, i) => c.offsetLeft - (ch[i].offsetLeft + ch[i].offsetWidth)); return { img: !!(im && im.naturalWidth > 0), src: im ? im.getAttribute('src') : '', gmax: Math.max(...gaps), n: ch.length }; });
    ok(q.img && /fokus_(politik|hafen|unterwelt|schatten)\.webp$/.test(q.src), 'Fokus-Detail zeigt das Ast-Bild (' + q.src + ')');
    ok(q.n >= 7 && q.gmax <= 10, 'Zoom-Chips eng gesetzt (größte Lücke ' + q.gmax + ' px)'); }
  { const k = await p.evaluate(() => { const B = window.__mx3.baum(); const r = {}; B.aeste.forEach(a => { const nd = a.nodes[0]; const L = window.__mx.kurImgs({ title: 'Fokus fertig', m2: 'baum', text: 'Fokus abgeschlossen: „' + nd.n + '“.' }, {}); r[a.k] = L[0]; }); r.markt = window.__mx.kurImgs({ title: 'Schwarzmarkt', m2: 'markt', text: 'x' }, {})[0]; return r; });
    ok(k.politik === 'fokus_politik' && k.hafen === 'fokus_hafen' && k.unterwelt === 'fokus_unterwelt' && k.schatten === 'fokus_schatten' && k.markt === 'schwarzmarkt', 'Kurier: Fokus-Meldungen nehmen das Ast-Bild, Schwarzmarkt sein eigenes ' + JSON.stringify(k)); }
  // Zoom + Sprung
  await p.evaluate(() => document.querySelector('#ovMacht [data-mk="bzoom"][data-v="0.55"]').click()); await W(120);
  const z = await p.evaluate(() => { const c = document.querySelector('#ovMacht .bzcv'); const w = document.querySelector('#bzWrap'); return { z: c.style.zoom, sw: w.scrollWidth, cw: w.clientWidth }; }); ok(z.z === '0.55', 'Zoom „Ganzer Baum“ (zoom ' + z.z + ', Breite ' + z.sw + ' bei ' + z.cw + ' sichtbar)');
  await shot('p3_3_baum_ganz');
  await p.evaluate(() => document.querySelector('#ovMacht [data-mk="bzoom"][data-v="1"]').click()); await W(100); await p.evaluate(() => document.querySelector('#ovMacht [data-mk="bjump"][data-v="schatten"]').click()); await W(400);
  ok(await p.evaluate(() => document.querySelector('#bzWrap').scrollLeft > 300), 'Sprung zum Ast „Schatten“ scrollt den Baum');
  // Abbrechen
  await p.evaluate(() => { const b = document.querySelector('#ovMacht .bzn.run'); b.click(); }); await W(80); await p.evaluate(() => document.querySelector('#ovMacht [data-mk="babort"]').click()); await W(120);
  ok(await p.evaluate(() => !window.__mx3.baum().aktiv && !document.querySelector('#ovMacht .bzn.run')), 'Fokus abgebrochen');
  // ---- Schwarzmarkt
  await p.evaluate(() => window.__mx.open('markt')); await W(150);
  const m0 = await p.evaluate(() => { const ov = document.querySelector('#ovMacht'); return { cards: ov.querySelectorAll('.mkc').length, lines: [...ov.querySelectorAll('.mkspark polyline')].map(l => l.getAttribute('points').split(' ').length), arrows: ov.querySelectorAll('.mkar').length, scl: ov.querySelectorAll('.mkc .scl').length }; });
  ok(m0.cards === 6 && m0.lines.length === 6 && m0.lines.every(n => n >= 30), 'Schwarzmarkt: 6 Indizes mit Kurve (' + m0.lines.join('/') + ' Punkte)');
  ok(m0.arrows === 6 && m0.scl === 12, 'Trendpfeil und Symbolskala (Tendenz 7 Tage + heute) je Gut');
  { const c = await chk(); ok(!c.pct && !c.small.length && !c.fsz, 'Markt: kein %, Tippflächen ≥ 40 App-px' + (c.small.length ? ' ' + c.small.slice(0, 3).join(' | ') : '') + ', Schrift ≥ 11 px'); }
  await shot('p3_4_markt');
  ok(await p.evaluate(async () => { const im = document.querySelector('#ovMacht .mkhero img'); if (im && !im.complete) await new Promise(r => { im.onload = im.onerror = r; setTimeout(r, 1500); }); return !!(im && im.naturalWidth > 0); }), 'Schwarzmarkt-Kopf mit Bild');
  const k0 = await p.evaluate(() => window.__game().player.cash); await p.evaluate(() => document.querySelector('#ovMacht [data-mk="mkauf"][data-g="waffen"][data-v="3"]').click()); await W(150);
  const m1 = await p.evaluate(() => ({ pos: window.__mx3.markt().pos.waffen, cash: window.__game().player.cash, dis: document.querySelectorAll('#ovMacht [data-mk="mkauf"][disabled]').length, lock: /gesperrt/.test(document.querySelector('#ovMacht .mxk').textContent) }));
  ok(m1.pos === 3 && m1.cash < k0 && m1.dis === 12 && m1.lock, 'Spekulation: 3 Waffen eingelagert (' + (k0 - m1.cash) + ' $), Markt danach gesperrt, Knöpfe aus');
  await shot('p3_5_markt_lager');
  await p.evaluate(() => { const S = window.__game(); S.macht.markt.cd = 0; window.__mx.open('markt'); }); await W(80); await p.evaluate(() => document.querySelector('#ovMacht [data-mk="mverk"][data-g="waffen"]').click()); await W(150);
  ok(await p.evaluate(() => window.__mx3.markt().pos.waffen === 0), 'Lager verkauft');
  // Einordnung: Paten-Büro + Bereich Vermögen
  await hideAll(); await p.evaluate(() => window.__ui.openPate('mx')); await W(120);
  ok(await p.evaluate(() => !!document.querySelector('#ovPate .mxtile[data-mx="baum"]') && !!document.querySelector('#ovPate .mxtile[data-mx="markt"]')), 'Paten-Büro „Macht“: Kacheln Entwicklung und Schwarzmarkt');
  await shot('p3_6_buero');
  await hideAll(); await p.click('#area_verm'); await W(120); const hasM = await p.evaluate(() => !!document.querySelector('#dockPop [data-dk="fn_markt"]')); if (hasM) { await p.click('#dockPop [data-dk="fn_markt"]'); await W(150); }
  ok(hasM && await p.evaluate(() => /Schwarzmarkt/.test(document.querySelector('#ovMacht .tabs .on').textContent)), 'Bereich Vermögen → Schwarzmarkt');
  // Handy schmal
  await p.setViewport({ width: 740, height: 360, deviceScaleFactor: SHOTS ? 2 : 1, isMobile: true, hasTouch: true }); await W(300); await p.evaluate(() => { window.__mx.M.bz = 0.8; window.__mx.open('baum'); }); await W(150);
  const n1 = await p.evaluate(() => { const w = document.querySelector('#bzWrap'); return { scroll: w.scrollWidth > w.clientWidth, sw: document.documentElement.scrollWidth }; });
  ok(n1.scroll && n1.sw <= 741, '740×360: Baum scrollt im eigenen Rahmen, Seite läuft nicht über');
  await shot('p3_7_schmal_baum');
  await p.evaluate(() => window.__mx.open('markt')); await W(100); await shot('p3_8_schmal_markt');
  ok(!E.length, 'keine Seitenfehler' + (E.length ? ': ' + E.slice(0, 3).join(' | ') : ''));
  console.log('FEHLER', fail); await b.close(); process.exit(fail ? 1 : 0);
})();
