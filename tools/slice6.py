# v0.6: schneidet Porträt-, Wappen- und Ortsbögen (4x4) in WebP-Kacheln
from PIL import Image; import os, glob, json, re
SH = 'tmp/v06/sheets'; W = 'web/img'
KEYS = ['Block 404','Kings','Bluthände','VIP Syndicate','Docker','Drachen','Schatten Bande','Capital Crime','Gleiswölfe','Saints','Zaren','Oni','Cuervos']
def tiles(path, inset=7):
    im = Image.open(path).convert('RGB'); w, h = im.size; t = w / 4; out = []
    for r in range(4):
        for c in range(4):
            out.append(im.crop((int(c*t+inset), int(r*t+inset), int((c+1)*t-inset), int((r+1)*t-inset))))
    return out
os.makedirs(W+'/por', exist_ok=True)
for f in glob.glob(W+'/por/*.webp'): os.remove(f)
MIX0 = 'mmwmmwmwmmwmmwmm'
DROP = {'g12_m_b': {3, 9, 11, 13, 15}}
man = {}
for gi, key in enumerate(KEYS):
    cnt = {'m': 0, 'w': 0}
    sheets = sorted(f for f in glob.glob(f'{SH}/g{gi}_*.jpg') if not f.endswith('x.jpg'))
    for f in sheets:
        nm = os.path.basename(f)[:-4]; parts = nm.split('_'); kind = parts[1]
        for i, tl in enumerate(tiles(f)):
            if i in DROP.get(nm, ()): continue
            sx = MIX0[i] if kind == 'mix' else kind
            tl = tl.resize((176, 176), Image.LANCZOS)
            tl.save(f'{W}/por/g{gi}{sx}{cnt[sx]:02d}.webp', 'WEBP', quality=60, method=6); cnt[sx] += 1
    man[key] = [gi, cnt['m'], cnt['w']]
open('web/por.js', 'w').write('/* v0.6 Porträt-Manifest (generiert von tools/slice6.py) */\nwindow.POR = ' + json.dumps(man, ensure_ascii=False) + ';\n')
# Wappen
os.makedirs(W+'/crest', exist_ok=True)
CR = KEYS + ['polizei', 'stadt', 'zeitung']
for i, tl in enumerate(tiles(f'{SH}/crests.jpg', 4)):
    if i < len(CR): tl.resize((160, 160), Image.LANCZOS).save(f'{W}/crest/c{i}.webp', 'WEBP', quality=72, method=6)
print(json.dumps(man, ensure_ascii=False))
