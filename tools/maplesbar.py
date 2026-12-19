# v1.1: Lesbarkeits-Check Karte – Gang-Farben (Reviergrenzen/Marker) vorher vs. nachher sichtbar?
# Zählt kräftige Pixel im Farbton jeder Gang (±9°) auf der Kartenfläche; nachher muss ≥ 80 % von vorher sein.
# python3 tools/maplesbar.py vorher.png nachher.png colors.json  (Region: Kartenfläche ohne Panels)
import sys, json, colorsys
from PIL import Image
A, B, C = sys.argv[1], sys.argv[2], json.load(open(sys.argv[3]))
def cnt(p):
    im = Image.open(p).convert('RGB'); W, H = im.size; px = im.load(); box = (int(W * 0.27), int(H * 0.12), int(W * 0.78), int(H * 0.8))
    cols = [(n, tuple(int(c[i:i + 2], 16) for i in (1, 3, 5))) for n, c in C]; res = {n: 0 for n, _ in cols}
    hs = [(n, colorsys.rgb_to_hsv(R / 255, G / 255, Bb / 255)) for n, (R, G, Bb) in cols]
    for y in range(box[1], box[3], 2):
        for x in range(box[0], box[2], 2):
            r, g, b = px[x, y]; h, s_, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
            if s_ < 0.45 or v < 0.45: continue
            for n, (hh, ss, vv) in hs:
                d = abs(h - hh); d = min(d, 1 - d)
                if d < 0.025 and (ss > 0.3): res[n] += 1
    return res
a, b = cnt(A), cnt(B); bad = 0
for n in a:
    q = b[n] / max(1, a[n]); ok = b[n] >= 40 and (q >= 0.8 or a[n] < 40); bad += 0 if ok else 1
    print(('ok   ' if ok else 'FEHL ') + '%-16s vorher %6d  nachher %6d  (%.2f)' % (n, a[n], b[n], q))
print('LESBARKEIT: ' + ('alles OK' if not bad else 'FEHLER (%d)' % bad)); sys.exit(1 if bad else 0)
