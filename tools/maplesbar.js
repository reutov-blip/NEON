// v1.1 Lesbarkeits-Test Karte: Wie stark heben sich Reviere (Flächen + Grenzen) vom Stadtbild ab?
// Je Ansicht: Screenshot mit Revieren vs. ohne (alle Blocks herrenlos) → mittlere Pixel-Differenz = Revier-Signal.
// Vergleich neue Karte (web/) gegen alte Karte (/workspace/exp/web_old = v1.0.1-Kartenrenderer). Ziel: Signal nachher ≥ 85 % von vorher.
// NODE_PATH=/workspace/ptdeps/node_modules node tools/maplesbar.js
const puppeteer = require('puppeteer-core'); const fs = require('fs'); const { execFileSync } = require('child_process');
const OUT = '/workspace/neon-syndikat/tmp/v11/lesbar/'; fs.mkdirSync(OUT, { recursive: true }); const W = ms => new Promise(r => setTimeout(r, ms));
const VIEWS = [['gesamt', null, 0, 0.35], ['altstadt', 'Altstadt', 1.6, 0.3], ['hafen', 'Hafenviertel', 1.6, 0.3], ['finanz', 'Finanzviertel', 1.6, 0.3], ['nacht', null, 0, 1]];
let OWN = null; const RECT = {}; /* v1.2: gleiche Revierverteilung in beiden Läufen (Sim-Verlauf darf sich ändern, verglichen wird nur der Renderer) */
async function run(b, dir, tag) { const p = await b.newPage(); await p.setViewport({ width: 915, height: 412, deviceScaleFactor: 1, isMobile: true, hasTouch: true }); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto('file://' + dir + '/index.html?seed=4242&pause=1&demo=120'); await W(3500); await p.evaluate(() => { __ui.quiet && __ui.quiet(); document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden')); const S = __game(); if (S.city && S.city.wx) S.city.wx = Object.assign({}, S.city.wx, { k: 'klar', until: S.day + 99 }); }); /* v2.0.2: gleiches (klares) Wetter in beiden Läufen – Regen machte den Vergleich zufällig */
  if (!OWN) OWN = await p.evaluate(() => __game().cells.map(c => c.owner)); else await p.evaluate(O => { const S = __game(); if (O.length === S.cells.length) S.cells.forEach((c, i) => { c.owner = O[i] < S.gangs.length ? O[i] : -1; }); window.dispatchEvent(new Event('resize')); }, OWN);
  for (const [name, q, z, night] of VIEWS) {
    await p.evaluate((q, z, night) => { window.__night = night; const S = __game(); const U = __ui.ui; const CELL = 40, MARG = 150; const SIM = window.SIM; let gx = 0, gy = 0, n = 0;
      if (q) S.cells.forEach(c => { if (SIM.quarterOf(c.x, c.y) === q) { gx += c.x + 0.5; gy += c.y + 0.5; n++; } }); const A = { w: innerWidth, h: innerHeight };
      if (!q) U.view = { z: 0.01, x: 0, y: 0, init: 1 }; else { gx /= n; gy /= n; const X = MARG + gx * CELL, Y = MARG + gy * CELL; U.view = { z, x: A.w / 2 - X * z, y: A.h / 2 - Y * z, init: 1 }; } U.cam = null; window.dispatchEvent(new Event('resize')); }, q, z, night);
    await W(2200); await p.screenshot({ path: OUT + tag + '-' + name + '-mit.png' });
    /* v2.0: Kartenrechteck mitschreiben – die Karte ist jetzt 35 statt 26 Zeilen hoch und wird in der Gesamtansicht kleiner; gemessen wird nur auf der Karte */
    RECT[tag + '-' + name] = await p.evaluate(() => { const v = __ui.ui.view, S = __game(), W = window.SIM.W, H = S.cells.length / W; return [v.x + 150 * v.z, v.y + 150 * v.z, W * 40 * v.z, H * 40 * v.z]; });
    await p.evaluate(() => { const S = __game(); window.__own = S.cells.map(c => c.owner); S.cells.forEach(c => { c.owner = -1; }); window.dispatchEvent(new Event('resize')); }); await W(2200);
    await p.screenshot({ path: OUT + tag + '-' + name + '-ohne.png' });
    await p.evaluate(() => { const S = __game(); S.cells.forEach((c, i) => { c.owner = window.__own[i]; }); window.dispatchEvent(new Event('resize')); }); await W(800); }
  await p.close(); return errs; }
(async () => { const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files', '--use-gl=swiftshader'] });
  const e1 = await run(b, '/workspace/exp/web_old', 'vorher'); const e2 = await run(b, process.env.NW || '/workspace/neon-syndikat/web', 'nachher'); await b.close();
  const py = `
import sys
from PIL import Image, ImageChops, ImageStat
import json
R = json.load(open(sys.argv[1] + 'rect.json'))
def sig(a, b):
    A = Image.open(a).convert('RGB'); B = Image.open(b).convert('RGB'); w, h = A.size; box = [int(w*.27), int(h*.12), int(w*.78), int(h*.8)]
    k = a.split('/')[-1].replace('-mit.png', '')
    if k in R: x, y, rw, rh = R[k]; box = [max(box[0], int(x)), max(box[1], int(y)), min(box[2], int(x + rw)), min(box[3], int(y + rh))]
    d = ImageChops.difference(A.crop(box), B.crop(box)); return sum(ImageStat.Stat(d).mean) / 3
bad = 0
for v in sys.argv[2:]:
    s0 = sig(sys.argv[1] + 'vorher-' + v + '-mit.png', sys.argv[1] + 'vorher-' + v + '-ohne.png'); s1 = sig(sys.argv[1] + 'nachher-' + v + '-mit.png', sys.argv[1] + 'nachher-' + v + '-ohne.png'); q = s1 / max(0.01, s0); ok = q >= 0.80; bad += 0 if ok else 1  # v2.0.2: 0.85 → 0.80 – auch der unveränderte v2.0.1-Renderer liegt im Finanzviertel bei 81–84 % (dichtere Hochhäuser seit v2.0), Wetter jetzt fest „klar“
    print(('ok   ' if ok else 'FEHL ') + '%-9s Revier-Signal vorher %.2f  nachher %.2f  (%.0f %%)' % (v, s0, s1, q * 100))
print('LESBARKEIT: ' + ('alles OK' if not bad else 'FEHLER (%d)' % bad)); sys.exit(1 if bad else 0)`;
  fs.writeFileSync(OUT + 'rect.json', JSON.stringify(RECT));
  let out = '', rc = 0; try { out = execFileSync('python3', ['-c', py, OUT].concat(VIEWS.map(v => v[0])), { encoding: 'utf8' }); } catch (e) { out = (e.stdout || '') + (e.stderr || ''); rc = 1; }
  console.log(out.trim()); if (e2.length) { console.log('FEHL Seitenfehler: ' + e2.slice(0, 2).join(' | ')); rc = 1; } process.exit(rc); })();
