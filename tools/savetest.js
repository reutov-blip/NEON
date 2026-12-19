// Update 3: Spielstände – neues Ablageformat G15 (gzip, 15 Bit je Zeichen) und Abwärtskompatibilität: alte Stände (GZ:Base64, LZ:, rohes JSON)
// laden weiter und ergeben denselben Spielstand. Optional ein echter Stand aus einer älteren Version: node tools/savetest.js [webdir] [alter-stand.txt]
// NODE_PATH=/workspace/ptdeps/node_modules node tools/savetest.js
const puppeteer = require('puppeteer-core'); const fs = require('fs'); const path = require('path');
const DIR = path.resolve(process.argv[2] || path.join(__dirname, '../web')), OLD = process.argv[3] || path.join(__dirname, 'fixtures/alt_save_dc2606e_seed31_t150.txt'); /* echter GZ-Stand aus dc2606e (Seed 31, Tag 150) */ const W = ms => new Promise(r => setTimeout(r, ms));
let fail = 0; const ok = (c, m) => { if (!c) fail++; console.log((c ? 'ok   ' : 'FEHL ') + m); };
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files'] });
  const p = await b.newPage(); await p.setViewport({ width: 915, height: 412, isMobile: true, hasTouch: true }); const E = []; p.on('pageerror', e => E.push(e.message));
  await p.goto('file://' + DIR + '/index.html?seed=4242&pause=1&demo=60', { timeout: 300000 }); await p.waitForFunction(() => window.__game && window.__game() && window.__save, { timeout: 300000 }); await W(1500);
  // 1) 15-Bit-Kodierung: verlustfrei für beliebige Bytes und Längen, nur gültige Zeichen
  const rt = await p.evaluate(() => { const X = window.__save; let bad = 0, inv = 0; const L = [0, 1, 2, 3, 7, 8, 14, 15, 16, 29, 30, 31, 100, 4097, 65537, 300001];
    for (const n of L) { const u = new Uint8Array(n); for (let i = 0; i < n; i++) u[i] = (Math.random() * 256) | (i % 97 === 0 ? 255 : 0); const s = X.u15(u.buffer); const body = s.slice(s.indexOf(':') + 1);
      for (let i = 0; i < body.length; i++) { const c = body.charCodeAt(i); if (c < 0x2000 || c > 0x9FFF) { inv++; break; } } const d = X.d15(s); if (d.length !== n || d.some((v, i) => v !== u[i])) bad++; }
    return { bad, inv, n: L.length }; });
  ok(!rt.bad && !rt.inv, '15-Bit-Kodierung verlustfrei für ' + rt.n + ' Längen (0 … 300.001 Byte), nur Zeichen U+2000…U+9FFF');
  // 2) Formate: G15 (neu), GZ (alt, Base64), LZ, roh – alle laden zum selben Stand
  const R = await p.evaluate(async () => { const X = window.__save, S0 = window.__game(); const j0 = X.json(); const ref = { day: S0.day, n: Object.keys(S0.ch).length, money: S0.player && S0.player.money };
    const gz = await X.pack(j0); const st = new Blob([j0]).stream().pipeThrough(new CompressionStream('gzip')); const oldGz = 'GZ:' + X.b64(await new Response(st).arrayBuffer());
    const F = { G15: gz, GZ: oldGz, LZ: X.lz(j0), roh: j0 }; const out = { ref, len: { G15: gz.length, GZ: oldGz.length }, res: {} }; let first = null;
    for (const [k, v] of Object.entries(F)) { localStorage.setItem(X.key, v); const okL = await X.load(); const S = window.__game(); const j = X.json(); if (first == null) first = j;
      out.res[k] = { okL, day: S.day, n: Object.keys(S.ch).length, money: S.player && S.player.money, same: j === first, exact: j === j0 }; }
    out.unp = (await X.unpack(gz)) === j0 && (await X.unpack(oldGz)) === j0; return out; });
  ok(R.unp, 'Entpacken: G15 und altes GZ liefern byte-gleich dasselbe JSON');
  for (const [k, r] of Object.entries(R.res)) ok(r.okL && r.day === R.ref.day && r.n === R.ref.n && r.money === R.ref.money && r.same, 'Format ' + k + ': lädt (Tag ' + r.day + ', ' + r.n + ' Figuren), Stand gleich wie G15 ' + r.same + ', gleich wie vor dem Speichern ' + r.exact);
  ok(R.len.G15 < R.len.GZ * 0.5, 'G15 braucht ' + R.len.G15.toLocaleString('de-DE') + ' Zeichen statt ' + R.len.GZ.toLocaleString('de-DE') + ' (Base64) – ' + Math.round((1 - R.len.G15 / R.len.GZ) * 100) + ' % weniger Speicherkontingent');
  // 3) Über die Oberfläche: Speichern → neu laden → Fortsetzen
  const before = await p.evaluate(async () => { window.__save.save(); while (window.__save.busy()) await new Promise(r => setTimeout(r, 50)); const S = window.__game(); return { fmt: localStorage.getItem(window.__save.key).slice(0, 4), day: S.day, n: Object.keys(S.ch).length, j: window.__save.json().length }; });
  await p.goto('file://' + DIR + '/index.html', { timeout: 120000 }); await W(1500); await p.evaluate(() => document.querySelector('[data-act="continue"]').click()); await p.waitForFunction(() => window.__game && window.__game() && window.__game().day > 0, { timeout: 60000 }); await W(800);
  const after = await p.evaluate(() => { const S = window.__game(); return { day: S.day, n: Object.keys(S.ch).length, j: window.__save.json().length, start: !document.querySelector('#ovStart').classList.contains('hidden') }; });
  ok(before.fmt === 'G15:' && after.day >= before.day && after.day <= before.day + 2 && Math.abs(after.n - before.n) < 30 && !after.start, 'Speichern (' + before.fmt + ', Tag ' + before.day + ') → Neustart → Fortsetzen: läuft weiter ab Tag ' + after.day + ' (Spiel läuft nach Fortsetzen sofort), ' + after.n + ' Figuren');
  // 4) Echter Stand aus einer älteren Version (Datei mit dem localStorage-Inhalt)
  if (OLD && fs.existsSync(OLD)) { const raw = fs.readFileSync(OLD, 'utf8'); const r = await p.evaluate(async raw => { localStorage.setItem(window.__save.key, raw); const okL = await window.__save.load(); const S = window.__game(); return { okL, day: S && S.day, n: S && Object.keys(S.ch).length, fmt: raw.slice(0, 3) }; }, raw);
    ok(r.okL && r.day > 0 && r.n > 100, 'Alter Spielstand (' + r.fmt + ', ' + path.basename(OLD) + ') lädt: Tag ' + r.day + ', ' + r.n + ' Figuren');
    const r2 = await p.evaluate(async () => { const X = window.__save; X.save(); while (X.busy()) await new Promise(r => setTimeout(r, 50)); const raw = localStorage.getItem(X.key); const ok2 = await X.load(); return { fmt: raw.slice(0, 4), ok2, day: window.__game().day }; });
    ok(r2.ok2 && r2.fmt === 'G15:', 'Alter Stand neu gespeichert als ' + r2.fmt + ' und wieder geladen (Tag ' + r2.day + ')'); }
  if (E.length) ok(false, 'Seitenfehler: ' + E.slice(0, 3).join(' | '));
  console.log('SAVETEST: ' + (fail ? fail + ' FEHLER' : 'alles ok')); console.log('FEHLER ' + fail); await b.close(); process.exit(fail ? 1 : 0); })();
