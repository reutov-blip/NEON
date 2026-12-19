// Update 3: Porträts schärfer – schneidet jede Kachel mit sharp aus dem 1024er-Original neu (256 px, Lanczos3, leichtes Nachschärfen),
// Porträts ohne Original (corr < 0,97) werden aus der 176er-Datei hochgerechnet. Vorher: tools/porhd_match.py
// NODE_PATH=/workspace/ptdeps/node_modules node tools/porhd.js [--dry]
const sharp = require('sharp'), fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..'), D = path.join(R, 'web/img/por'), M = JSON.parse(fs.readFileSync(path.join(R, 'tmp/verbessern/update3/porhd_map.json'), 'utf8'));
const SZ = 256, Q = 52, DRY = process.argv.includes('--dry'), BK = path.join(R, 'tmp/verbessern/update3/por_176'); if (!DRY) fs.mkdirSync(BK, { recursive: true });
(async () => { let hd = 0, up = 0, b0 = 0, b1 = 0;
  for (const [f, m] of Object.entries(M)) { const p = path.join(D, f); b0 += fs.statSync(p).size; if (!DRY && !fs.existsSync(path.join(BK, f))) fs.copyFileSync(p, path.join(BK, f));
    const src = path.join(BK, f); let img;
    if (m.corr >= 0.97) { const [x0, y0, x1, y1] = m.box; img = sharp(m.sheet).extract({ left: x0, top: y0, width: x1 - x0, height: y1 - y0 }); hd++; } else { img = sharp(DRY ? p : src); up++; }
    const buf = await img.resize(SZ, SZ, { kernel: 'lanczos3' }).sharpen({ sigma: 0.6, m1: 0.6, m2: 1.2 }).webp({ quality: Q, effort: 6, smartSubsample: true }).toBuffer(); b1 += buf.length; if (!DRY) fs.writeFileSync(p, buf); }
  console.log('neu aus Original', hd, 'hochgerechnet', up, 'Größe', (b0 / 1e6).toFixed(1), '→', (b1 / 1e6).toFixed(1), 'MB'); })();
