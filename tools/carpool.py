# 2.7.0 (Punkt 25): schneidet die Fahrzeug-Bögen (tmp/verbessern/update2/gen/cars/cNN.jpg, 2x2) in einen Bild-Pool
# mit Typ-Angaben (Stufe, Klasse, Bauart, Farbe). Die Zuordnung zu Vortex' endgültigen IDs macht tools/carassign.py.
import json, os, re
from PIL import Image
G = 'tmp/verbessern/update2/gen/cars/'; P = G + 'pool/'; os.makedirs(P, exist_ok=True)
S = json.load(open(G + 'sheets.json')); need = json.load(open(G + 'need_v1.json'))
info = {b['id']: b for b in need['base']}
BAD = {'x1': [3], 'x2': [0, 1], 'x3': [0], 'x4': [3], 'c48': [0, 2, 3], 'c31': [0, 1], 'm1': [1, 2], 'm2': [1]}  # Marken-Look (Kühlergrill/Kühlerfigur), nicht verwenden
pool = []
for s in S:
    f = G + s['f'] + '.jpg'
    if not os.path.exists(f): continue
    im = Image.open(f).convert('RGB'); W, H = im.size
    ids = [i for i in s['ids'] if i != '-']  # '-x' = Zusatzbild ohne feste ID, Typ steht in s['meta']
    tiles = [(0, 0, W, H)] if len(ids) == 1 else [((q % 2) * W // 2, (q // 2) * H // 2, (q % 2 + 1) * W // 2, (q // 2 + 1) * H // 2) for q in range(4)]
    cols = re.findall(r'(?:top|bottom)-(?:left|right): an? ([a-z ]+?) (?=[a-zA-Z0-9-]+)', s['desc'])
    for q, (box, i) in enumerate(zip(tiles, ids)):
        if q in BAD.get(s['f'], []): continue
        b = s['meta'][q] if 'meta' in s else info[i]; x0, y0, x1, y1 = box; ins = 0 if len(ids) == 1 else 5
        out = P + f"{s['f']}_{q}.webp"
        im.crop((x0 + ins, y0 + ins, x1 - ins, y1 - ins)).resize((640, 480), Image.LANCZOS).save(out, 'WEBP', quality=72, method=6)
        pool.append(dict(f=out, tier=b['tier'], cls=b['cls'], typ=b['typ'] if 'typ' in b else b['name'].split(' „')[0], src=i))
json.dump(pool, open(P + 'pool.json', 'w'), ensure_ascii=False, indent=0)
print(len(pool), 'Pool-Bilder')
