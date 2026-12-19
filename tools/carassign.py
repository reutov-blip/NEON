# 2.7.0 (Punkt 25): ordnet den neuen Fahrzeugen (fz2_*) Bilder zu. Grundmodelle bekommen ein Pool-Bild gleicher Bauart
# (tools/carpool.py), getunte Varianten das Bild ihres Grundmodells gespiegelt + Tuning-Effekt. Gibt fehlende Bauarten aus.
#   python3 tools/carassign.py [--dry]
import json, re, os, sys, shutil
from PIL import Image, ImageEnhance, ImageDraw, ImageFilter, ImageOps
G = 'tmp/verbessern/update2/gen/cars/'; DST = 'web/img/cars/'; DRY = '--dry' in sys.argv
s = open('web/fahrzeuge.js', encoding='utf8').read()
C = json.loads(re.search(r'const CARS = (\{.*?\});\n', s, re.S).group(1))
cars = [dict(id=k, **v) for k, v in C.items() if v.get('v27')]
pool = json.load(open(G + 'pool/pool.json')); used = set()
mapf = G + 'assign.json'; A = json.load(open(mapf)) if os.path.exists(mapf) else {}
for v in A.values(): used.add(v)
typ = lambda c: c['name'].split(' „')[0]
def pick(c):
    for cond in (lambda p: p['src'] == c['id'], lambda p: p['typ'] == typ(c) and p['tier'] == c['tier'], lambda p: p['typ'] == typ(c), lambda p: p['cls'] == c['cls'] and p['tier'] == c['tier'], lambda p: p['cls'] == c['cls']):
        for p in pool:
            if p['f'] not in used and cond(p): return p['f']
    return None
miss = []
bases = [c for c in cars if not c.get('tune')]
for c in sorted(bases, key=lambda c: 0 if any(p['src'] == c['id'] for p in pool) else 1):
    if c['id'] in A and os.path.exists(A[c['id']]): continue
    f = pick(c)
    if f: A[c['id']] = f; used.add(f)
    else: miss.append(c)
def tint(im, rgb, a):
    return Image.blend(im, Image.new('RGB', im.size, rgb), a)
def glow(im, rgb, y=0.86, a=150):
    W, H = im.size; m = Image.new('L', im.size, 0); d = ImageDraw.Draw(m); d.ellipse((W * .12, H * y - 26, W * .88, H * y + 26), fill=a)
    m = m.filter(ImageFilter.GaussianBlur(22)); return Image.composite(Image.new('RGB', im.size, rgb), im, m)
def vign(im, rgb, a=110):
    W, H = im.size; m = Image.new('L', im.size, a); d = ImageDraw.Draw(m); d.ellipse((W * .08, H * .08, W * .92, H * .92), fill=0)
    m = m.filter(ImageFilter.GaussianBlur(110)); return Image.composite(Image.new('RGB', im.size, rgb), im, m)
def fx(im, t):
    im = ImageOps.mirror(im); con = ImageEnhance.Contrast; col = ImageEnhance.Color; bri = ImageEnhance.Brightness
    if 'Chrom' in t: im = con(col(im).enhance(.35)).enhance(1.25); im = bri(im).enhance(1.08)
    elif 'Gold' in t: im = tint(con(im).enhance(1.15), (212, 168, 60), .16); im = vign(im, (90, 60, 10), 90)
    elif 'Phantom' in t: im = tint(bri(im).enhance(.8), (60, 20, 90), .18)
    elif 'Carbon' in t or 'Black' in t: im = con(col(bri(im).enhance(.78)).enhance(.45)).enhance(1.3)
    elif 'Neon' in t or 'Nacht' in t: im = glow(con(im).enhance(1.12), (190, 60, 255) if 'Signature' in t else (40, 220, 255))
    elif 'Hyper' in t: im = glow(vign(con(im).enhance(1.2), (0, 60, 90), 100), (60, 200, 255), .9, 110)
    elif 'Ein-von' in t: im = vign(con(col(im).enhance(1.2)).enhance(1.2), (120, 90, 20), 120)
    elif 'Lowrider' in t: im = glow(col(im).enhance(1.3), (255, 80, 160), .9, 120)
    elif 'Rallye' in t or 'Baumarkt' in t: im = tint(con(im).enhance(1.15), (160, 110, 50), .1)
    else: im = vign(con(col(im).enhance(1.15)).enhance(1.22), (110, 25, 10), 55)  # Turbo/Stage/Track/Widebody/Drift/Tief/Straßenfeger
    return im.filter(ImageFilter.UnsharpMask(2, 60, 3))
n = 0; tmiss = []
if not DRY:
    for c in bases:
        if c['id'] in A: shutil.copy(A[c['id']], DST + c['id'] + '.webp'); n += 1
    for c in cars:
        if not c.get('tune'): continue
        b = DST + c.get('base', '') + '.webp'
        if not os.path.exists(b): tmiss.append(c['id']); continue
        fx(Image.open(b).convert('RGB'), c['tune']).save(DST + c['id'] + '.webp', 'WEBP', quality=72, method=6); n += 1
    json.dump(A, open(mapf, 'w'), indent=0)
from collections import Counter
print('Fahrzeuge', len(cars), 'Grundmodelle', len(bases), 'Bilder geschrieben', n, 'Pool frei', len(pool) - len(used))
print('fehlende Grundmodelle', len(miss), Counter((c['tier'], typ(c)) for c in miss).most_common())
if tmiss: print('getunt ohne Grundbild', len(tmiss))
json.dump(miss, open(G + 'missing.json', 'w'), ensure_ascii=False)
