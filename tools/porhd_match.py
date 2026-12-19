# Update 3: findet zu jedem Porträt (web/img/por, 176 px) die Original-Kachel im 1024er-Bogen (4x4, Rand 7 px),
# damit tools/porhd.js die Porträts mit sharp schärfer (256 px) neu schneiden kann. Ausgabe: tmp/verbessern/update3/porhd_map.json
import glob, os, re, json, numpy as np
from PIL import Image
B = '/workspace/neon-syndikat_v30_beiseite_20261026_0424/tmp'; R = '/workspace/neon-syndikat/'
SH = [f for f in glob.glob(B + '/v06/sheets/g*_*.jpg')] + glob.glob(B + '/v09/sheets/*.jpg') + glob.glob(B + '/v20/sheets/g1[34]_*.jpg') + glob.glob(R + 'tmp/verbessern/mega/por/sheets/*.jpg') + glob.glob(R + 'tmp/verbessern/mega/por/sheets2/*.jpg')
def feat(im):
    a = np.asarray(im.convert('L').resize((40, 40), Image.BILINEAR), dtype=np.float32)[4:36, 4:36].ravel(); return (a - a.mean()) / (a.std() + 1e-6)
T, F = [], []
for f in sorted(SH):
    im = Image.open(f).convert('RGB'); W, H = im.size
    for r in range(4):
        for c in range(4):
            x0, y0, x1, y1 = W * c // 4 + 7, H * r // 4 + 7, W * (c + 1) // 4 - 7, H * (r + 1) // 4 - 7
            t = im.crop((x0, y0, x1, y1)).resize((176, 176), Image.LANCZOS); T.append((f, [x0, y0, x1, y1])); F.append(feat(t))
F = np.stack(F); print('Kacheln', len(T))
out = {}; P = sorted(glob.glob(R + 'web/img/por/*.webp')); low = 0
for i in range(0, len(P), 256):
    ch = P[i:i + 256]; Q = np.stack([feat(Image.open(p)) for p in ch]); S = Q @ F.T / F.shape[1]
    for p, row in zip(ch, S):
        j = int(row.argmax()); sc = float(row[j]); out[os.path.basename(p)] = {'sheet': T[j][0], 'box': T[j][1], 'corr': round(sc, 4)}
        if sc < 0.95: low += 1
json.dump(out, open(R + 'tmp/verbessern/update3/porhd_map.json', 'w'), indent=0)
print('Porträts', len(out), 'unsicher (<0,95)', low)
