# 2.6.0: entfernt Doppelgänger unter den neuen Porträts (Ähnlichkeit zu alten oder schon behaltenen Bildern > TH)
# und füllt mit frisch erzeugten Bögen (tmp/verbessern/mega/por/sheets2, ohne Gesichts-Vorlage) auf. Alte Indizes (< POR0) bleiben unberührt.
import json, re, os, glob, numpy as np
from PIL import Image
TH = 0.82; D = 'web/img/por'; SH = 'tmp/verbessern/mega/por/sheets2'
txt = open('web/por.js').read()
P = json.loads(re.search(r'window.POR = (\{.*?\});', txt).group(1)); O = json.loads(re.search(r'window.POR0 = (\{.*?\});', txt).group(1))
def feat(im):
    a = np.asarray(im.convert('L').resize((32, 32)), dtype=np.float32)[4:28, 4:28].ravel(); return (a - a.mean()) / (a.std() + 1e-6)
def tiles(f):
    im = Image.open(f).convert('RGB'); W, H = im.size; out = []
    for r in range(4):
        for c in range(4):
            x0, y0, x1, y1 = W * c // 4, H * r // 4, W * (c + 1) // 4, H * (r + 1) // 4; ins = 7
            out.append(im.crop((x0 + ins, y0 + ins, x1 - ins, y1 - ins)).resize((176, 176), Image.LANCZOS))
    return out
NEW = {}
for f in sorted(glob.glob(SH + '/*.jpg')):
    b = os.path.basename(f)[:-4]; gi = int(re.match(r'g(\d+)', b).group(1)); sx = b[len(str(gi)) + 1:]; T = tiles(f)
    if sx == 'mw': NEW.setdefault((gi, 'm'), []).extend(T[:8]); NEW.setdefault((gi, 'w'), []).extend(T[8:])
    else: NEW.setdefault((gi, sx), []).extend(T)
rep = {}
for k, (o_m, o_w) in O.items():
    gi = P[k][0]; cnt = {}
    for sx, o in (('m', o_m), ('w', o_w)):
        n = P[k][1 if sx == 'm' else 2]
        ims = [Image.open(f'{D}/g{gi}{sx}{i:02d}.webp').convert('RGB') for i in range(n)]
        F = [feat(x) for x in ims]; keepF = F[:o]; final = []
        def ok(f): return all(float(f @ g) / f.size <= TH for g in keepF)
        for i in range(o, n):
            if ok(F[i]): keepF.append(F[i]); final.append(ims[i])
        add = 0
        for t in NEW.get((gi, sx), []):
            f = feat(t)
            if ok(f): keepF.append(f); final.append(t); add += 1
        for i in range(n): 
            p = f'{D}/g{gi}{sx}{i:02d}.webp'
            if i >= o and os.path.exists(p): os.remove(p)
        for j, t in enumerate(final): t.save(f'{D}/g{gi}{sx}{o + j:02d}.webp', 'WEBP', quality=58, method=6)
        cnt[sx] = o + len(final); rep[k] = rep.get(k, '') + f' {sx}: {len(final)} neu (+{add} frisch)'
    P[k][1], P[k][2] = cnt['m'], cnt['w']
    print(k, rep[k], '| gesamt neu', P[k][1] + P[k][2] - o_m - o_w)
txt = re.sub(r'window.POR = \{.*?\};', 'window.POR = ' + json.dumps(P, ensure_ascii=False) + ';', txt, count=1)
open('web/por.js', 'w').write(txt)
