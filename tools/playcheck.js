// Play-Check (Neon): Stabilität – Langzeit-Sitzung, Speichern/Laden (G15/LZ, saveSlim/unslim), Pause/Fortsetzen, Speicher, FPS, Akku-Modus, Zurück-Taste, Konsolenfehler.
// NODE_PATH=/workspace/ptdeps/node_modules node tools/playcheck.js [seed] [tage] [> bericht.txt]
const puppeteer = require('puppeteer-core'); const path = require('path');
const SEED = +(process.argv[2] || 21), DAYS = +(process.argv[3] || 600);
const URL = 'file://' + path.join(__dirname, '../web/index.html'); const W = ms => new Promise(r => setTimeout(r, ms));
let fail = 0; const ok = (c, m) => { if (!c) fail++; console.log((c ? 'ok   ' : 'FEHL ') + m); }; const info = m => console.log('     ' + m);
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files', '--enable-precise-memory-info', '--js-flags=--expose-gc'] });
  const p = await b.newPage(); await p.setViewport({ width: 740, height: 360, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const E = []; p.on('pageerror', e => E.push('JS: ' + String(e.message).slice(0, 200))); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') E.push(m.type() + ': ' + m.text().slice(0, 200)); });
  await p.evaluateOnNewDocument(() => { const R = window.requestAnimationFrame.bind(window); window.__rf = { n: 0, ms: 0, max: 0 }; window.requestAnimationFrame = f => R(t => { const a = performance.now(); try { f(t); } finally { const d = performance.now() - a; window.__rf.n++; window.__rf.ms += d; if (d > window.__rf.max) window.__rf.max = d; } }); });
  const t0 = Date.now(); await p.goto(URL + '?seed=' + SEED + '&demo=1', { timeout: 300000 }); await p.waitForFunction(() => window.__game && window.__game(), { timeout: 300000 }); await W(1500);
  info('Start ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s');
  const mem = () => p.evaluate(() => { if (window.gc) gc(); return { heap: Math.round(performance.memory.usedJSHeapSize / 1e6), dom: document.getElementsByTagName('*').length, ev: (window.__game().events || []).length, chars: Object.keys(window.__game().chars || {}).length || (window.__game().chars || []).length }; });
  const quiet = () => p.evaluate(() => { window.__ui.quiet && window.__ui.quiet(); document.querySelectorAll('.overlay:not(#ovStart)').forEach(o => o.classList.add('hidden')); });
  // 1) Langzeit: DAYS Tage in Blöcken, nach jedem Block rendern + Speichern
  const M = [await mem()]; let maxTick = 0, maxSave = 0;
  for (let d = 0; d < DAYS; d += 50) {
    const r = await p.evaluate(n => { const S = window.__game(); let mx = 0; for (let i = 0; i < n; i++) { const a = performance.now(); SIM.tick(S); mx = Math.max(mx, performance.now() - a); } const a = performance.now(); window.__ui.renderAll && window.__ui.renderAll(); const j = window.__save.json(); return { mx, render: performance.now() - a, jlen: j.length, day: S.day }; }, Math.min(50, DAYS - d));
    await quiet(); maxTick = Math.max(maxTick, r.mx); const m = await mem(); M.push(m);
    info('Tag ' + r.day + ': Tick max ' + r.mx.toFixed(0) + ' ms, Render+JSON ' + r.render.toFixed(0) + ' ms, JSON ' + (r.jlen / 1e6).toFixed(2) + ' MZeichen, Heap ' + m.heap + ' MB, DOM ' + m.dom + ', Events ' + m.ev);
  }
  ok(maxTick < 400, 'längster Tagestick ' + maxTick.toFixed(0) + ' ms (< 400 ms, sonst Ruckler bei 16×)');
  const h0 = M[2] ? M[2].heap : M[0].heap, h1 = M[M.length - 1].heap; ok(h1 < 400, 'Heap nach ' + DAYS + ' Tagen ' + h1 + ' MB (Tag 100: ' + h0 + ' MB)');
  // 2) Speichern/Laden: G15 (gzip) und LZ-Fallback, Zeit + Größe + Rundreise
  const sv = await p.evaluate(async () => { const S = window.__game(); const j = window.__save.json(); let a = performance.now(); const g = await window.__save.pack(j); const tg = performance.now() - a; a = performance.now(); const l = window.__save.lz(j); const tl = performance.now() - a;
    a = performance.now(); const back = await window.__save.unpack(g); const tu = performance.now() - a;
    const key = { day: S.day, gangs: S.gangs.length, alive: SIM.alive(S).length, cash: Math.round(S.player && S.player.cash || 0), ev: S.events.length };
    window.__save.save(); for (let i = 0; i < 100 && window.__save.busy(); i++) await new Promise(r => setTimeout(r, 50)); const stored = localStorage.getItem(window.__save.key) || '';
    let tot = 0; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); tot += k.length + (localStorage.getItem(k) || '').length; }
    return { jl: j.length, gl: g.length, ll: l.length, tg, tl, tu, same: back === j, key, pre: stored.slice(0, 4), sl: stored.length, tot }; });
  info('JSON ' + (sv.jl / 1e6).toFixed(2) + ' M · G15 ' + (sv.gl / 1e3).toFixed(0) + ' k Zeichen (' + sv.tg.toFixed(0) + ' ms) · LZ ' + (sv.ll / 1e3).toFixed(0) + ' k (' + sv.tl.toFixed(0) + ' ms) · Entpacken ' + sv.tu.toFixed(0) + ' ms · localStorage gesamt ' + (sv.tot / 1e6).toFixed(2) + ' M Zeichen');
  ok(sv.same, 'G15 Rundreise bitgleich'); ok(sv.pre === 'G15:', 'gespeichert als ' + sv.pre); ok(sv.tot < 2.4e6, 'localStorage unter 2,4 M Zeichen (≈ 4,8 MB UTF-16; WebView-Grenze ≈ 5 MB)');
  // Neu laden (wie App-Neustart) und Kennzahlen vergleichen
  await p.goto(URL, { timeout: 300000 }); await p.waitForSelector('#ovStart', { timeout: 120000 }); await W(1500);
  const cont = await p.evaluate(() => { const b = document.querySelector('#ovStart [data-act="continue"]'); if (!b) return false; b.click(); return true; }); ok(cont, 'Startbildschirm zeigt FORTSETZEN');
  await p.waitForFunction(() => window.__game && window.__game(), { timeout: 120000 }).catch(() => {}); await W(1500);
  const k2 = await p.evaluate(() => { const S = window.__game(); return S && { day: S.day, gangs: S.gangs.length, alive: SIM.alive(S).length, cash: Math.round(S.player && S.player.cash || 0), ev: S.events.length }; });
  ok(k2 && k2.day - sv.key.day <= 1 && k2.day >= sv.key.day && k2.alive === sv.key.alive && Math.abs(k2.cash - sv.key.cash) <= Math.abs(sv.key.cash) * 0.05 + 50000, 'Laden: Tag/Gangs/Kasse wie gespeichert (höchstens 1 Tag weiter, Stand kurz vor Mitternacht) ' + JSON.stringify(sv.key) + ' → ' + JSON.stringify(k2));
  const t2 = await p.evaluate(n => { const S = window.__game(); const d = S.day; for (let i = 0; i < n; i++) SIM.tick(S); return S.day - d; }, 30); ok(t2 === 30, 'nach dem Laden 30 Tage weiter ohne Fehler');
  await quiet();
  // 3) Pause/Fortsetzen (Android-Hülle) + Speichern beim Pausieren
  await p.evaluate(() => { const b = document.querySelector('#speed [data-s="16"]'); b && b.click(); }); await W(2000);
  const pa = await p.evaluate(async () => { localStorage.removeItem(window.__save.key); const r0 = window.__rf.n; window.onAndroidPause(); const t0 = performance.now(); const d0 = window.__game().day; let tSave = -1; while (performance.now() - t0 < 3000) { if (tSave < 0 && localStorage.getItem(window.__save.key)) tSave = performance.now() - t0; await new Promise(r => setTimeout(r, 20)); } return { tSave, later: !!localStorage.getItem(window.__save.key), frames: window.__rf.n - r0, dayMoved: window.__game().day - d0 }; });
  ok(pa.frames <= 1 && pa.dayMoved === 0, 'Pause: keine Frames/Tage im Hintergrund (Frames ' + pa.frames + ', Tage ' + pa.dayMoved + ')');
  ok(pa.later, 'Pause speichert (nach 3 s vorhanden: ' + pa.later + ')'); ok(pa.tSave >= 0 && pa.tSave < 1500, 'Pause: Spielstand nach ' + Math.round(pa.tSave) + ' ms geschrieben (Hülle hält JS-Timer 2 s länger wach)');
  const re = await p.evaluate(async () => { const r0 = window.__rf.n, d0 = window.__game().day; window.onAndroidResume(); await new Promise(r => setTimeout(r, 6000)); return { frames: window.__rf.n - r0, days: window.__game().day - d0 }; });
  ok(re.frames > 10, 'Fortsetzen: Karte läuft wieder (' + re.frames + ' Frames in 6 s, ' + re.days + ' Tage)');
  // 4) FPS / Frame-Zeit je Profil bei 16×
  for (const prof of ['akku', 'std', 'hoch']) { const f = await p.evaluate(async pr => { if (window.__ui.ui) window.__ui.ui.popups = false; window.__ui.lkPerf(pr); await new Promise(r => setTimeout(r, 800)); document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden')); window.__rf = { n: 0, ms: 0, max: 0 }; await new Promise(r => setTimeout(r, 5000)); return { n: window.__rf.n, ms: window.__rf.ms, max: window.__rf.max }; }, prof);
    info('Profil ' + prof + ': ' + (f.n / 5).toFixed(1) + ' Bilder/s, Ø ' + (f.ms / Math.max(1, f.n)).toFixed(1) + ' ms je Bild, max ' + f.max.toFixed(0) + ' ms (headless/SwiftShader, nur relativ)'); }
  await p.evaluate(() => window.__ui.lkPerf('std'));
  // 5) Zurück-Taste: Menü auf/zu, Startbildschirm → App beenden
  const bk = await p.evaluate(() => { document.querySelectorAll('.overlay:not(#ovStart)').forEach(o => o.classList.add('hidden')); const r1 = window.onAndroidBack(); const menu = !document.querySelector('#ovMenu').classList.contains('hidden'); const r2 = window.onAndroidBack(); const menu2 = !document.querySelector('#ovMenu').classList.contains('hidden'); return { r1, menu, r2, menu2 }; });
  ok(bk.r1 && bk.menu && bk.r2 && !bk.menu2, 'Zurück: 1× öffnet Menü, 2× schließt es ' + JSON.stringify(bk));
  console.log('Konsole: ' + E.length + ' Fehler/Warnungen'); [...new Set(E)].slice(0, 25).forEach(e => info(e)); ok(!E.some(e => e.startsWith('JS:')), 'keine JS-Ausnahmen');
  console.log(fail ? 'FEHLER: ' + fail : 'ALLES OK'); await b.close(); process.exit(fail ? 1 : 0);
})().catch(e => { console.log('FEHL Absturz ' + e.stack); process.exit(2); });
