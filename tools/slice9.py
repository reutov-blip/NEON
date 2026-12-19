# v0.9: schneidet neue Porträtbögen (4x4) – zusätzliche Gang-Porträts, Polizei, Berühmtheiten – und erweitert web/por.js
from PIL import Image; import os, glob, json, re
SH = 'tmp/v09/sheets'; W = 'web/img/por'
KEYS = ['Block 404','Kings','Bluthände','VIP Syndicate','Docker','Drachen','Schatten Bande','Capital Crime','Gleiswölfe','Saints','Zaren','Oni','Cuervos']
def tiles(path, inset=7):
    im = Image.open(path).convert('RGB'); w, h = im.size; t = w / 4; out = []
    for r in range(4):
        for c in range(4):
            out.append(im.crop((int(c*t+inset), int(r*t+inset), int((c+1)*t-inset), int((r+1)*t-inset))))
    return out
DROP = {'g5_m_c': {8, 12, 14}}
def save(tl, name): tl.resize((176, 176), Image.LANCZOS).save(f'{W}/{name}.webp', 'WEBP', quality=58, method=6)
man = {}
for gi, key in enumerate(KEYS):
    cnt = {s: len(glob.glob(f'{W}/g{gi}{s}[0-9][0-9].webp')) for s in 'mw'}
    base = dict(cnt)
    for f in sorted(glob.glob(f'{SH}/g{gi}_*.jpg')):
        nm = os.path.basename(f)[:-4]; sx = nm.split('_')[1]
        for i, tl in enumerate(tiles(f)):
            if i in DROP.get(nm, ()): continue
            save(tl, f'g{gi}{sx}{cnt[sx]:02d}'); cnt[sx] += 1
    man[key] = [gi, cnt['m'], cnt['w']]; print(key, base, '->', cnt)
# Polizei
pc = {'m': 0, 'w': 0}
for f in sorted(glob.glob(f'{SH}/pol_*.jpg')):
    sx = os.path.basename(f).split('_')[1]
    for tl in tiles(f): save(tl, f'gpol{sx}{pc[sx]:02d}'); pc[sx] += 1
man['Polizei'] = ['pol', pc['m'], pc['w']]
# Berühmtheiten: Reihenfolge je Bogen (m = Männer zuerst)
VIP = {'rap': [('rapper', 'mmmmmmmmwwwwwwww')], 'pop': [('saenger', 'wwwwwwww'), ('dj', 'mmmmmmmm')], 'sport': [('sportler', 'mmmmmmmmwwwwwwww')], 'film': [('schauspiel', 'mmmmmmmmwwwwwwww')], 'kunst': [('kunst', 'mmmmmmmmwwwwwwww')]}
vc = {}
for sh, parts in VIP.items():
    ts = tiles(f'{SH}/vip_{sh}.jpg'); k = 0
    for typ, sxs in parts:
        c = vc.setdefault(typ, {'m': 0, 'w': 0})
        for sx in sxs: save(ts[k], f'gv{typ}{sx}{c[sx]:02d}'); c[sx] += 1; k += 1
for typ, c in vc.items(): man['VIP:' + typ] = ['v' + typ, c['m'], c['w']]
open('web/por.js', 'w').write('/* v0.9 Porträt-Manifest (tools/slice6.py + tools/slice9.py): Gang -> [Index, Männer, Frauen]; Polizei/VIP:* mit Kürzel */\nwindow.POR = ' + json.dumps(man, ensure_ascii=False) + ';\n')
print(json.dumps(man, ensure_ascii=False))
