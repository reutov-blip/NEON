# Mega P1 (2.6.0): schneidet die neuen Porträt-Bögen (Raster wird an den dunklen Fugen erkannt), entfernt Dubletten
import sys, glob, os, json, numpy as np
from PIL import Image
SH = 'tmp/verbessern/mega/por/sheets'; OUT = 'tmp/verbessern/mega/por/tiles'; os.makedirs(OUT, exist_ok=True)
def runs(prof, thr, minw=3):
    r = []; s = None
    for i, v in enumerate(prof):
        if v < thr and s is None: s = i
        if v >= thr and s is not None:
            if i - s >= minw: r.append((s, i))
            s = None
    if s is not None and len(prof) - s >= minw: r.append((s, len(prof)))
    return r
def cuts(prof, cand):
    # gleichmäßiges Raster: wähle n, bei dem die erwarteten Fugen am dunkelsten sind (relativ zum Mittel)
    L = len(prof); m = prof.mean() + 1e-3; best = None
    for n in cand:
        pos = [int(L * k / n) for k in range(1, n)]
        sc = np.mean([prof[max(0, p - 5):p + 6].min() for p in pos]) / m
        if best is None or sc < best[0] - 0.03: best = (sc, n)
    n = best[1]; return [(int(L * k / n), int(L * (k + 1) / n)) for k in range(n)]
def dhash(im):
    a = np.asarray(im.convert('L').resize((17, 16), Image.BILINEAR), dtype=np.int16); return (a[:, 1:] > a[:, :-1]).flatten()
SKIP = {'g1w_a': [14, 15], 'g6m_a': [12, 13], 'g14m_a': [12, 15], 'g9w_a': [5], 'g5w_a': [6], 'g13w_a': [4, 5, 6, 8], 'g7m_b': [9], 'g8w_b': [8, 9, 10],
        'g11w_b': [7, 12, 13, 14, 15], 'g13w_b': [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 11], 'g12m_b': [4, 8, 10]}  # Dubletten / falsches Geschlecht (von Hand geprüft)
res = {}; allh = []
for f in sorted(glob.glob(SH + '/*.jpg')):
    key = os.path.basename(f).split('_')[0]  # g3m
    im = Image.open(f).convert('RGB'); a = np.asarray(im.convert('L'), dtype=np.float32)
    sk = SKIP.get(os.path.basename(f)[:-4], []); idx = -1
    rows = cuts(a.mean(axis=1), [4, 3]); tiles = []
    for (y0, y1) in rows:
        band = a[y0:y1]; cols = cuts(band.mean(axis=0), [4, 3, 5, 6])
        for (x0, x1) in cols:
            idx += 1
            if idx in sk: continue
            w, h = x1-x0, y1-y0; s = min(w, h); cx, cy = (x0+x1)//2, (y0+y1)//2; ins = 6
            t = im.crop((cx - s//2 + ins, cy - s//2 + ins, cx + s//2 - ins, cy + s//2 - ins)).resize((176, 176), Image.LANCZOS)
            hsh = dhash(t)
            if any((hsh != h2).sum() < 14 for h2 in allh): continue
            allh.append(hsh); tiles.append(t)
    res.setdefault(key, []).extend(tiles)
    print(os.path.basename(f), 'Zeilen', len(rows), '→', len(tiles))
for k, L in res.items():
    for i, t in enumerate(L): t.save(f'{OUT}/{k}_{i:02d}.webp', 'WEBP', quality=58, method=6)
cnt = {}
for k, L in res.items(): g = k[1:-1]; cnt.setdefault(g, {})[k[-1]] = len(L)
print(json.dumps(cnt))
