# v0.9 t47u: schneidet die 6 neuen Promi-Bögen (4x4) und hängt sie an die vorhandenen VIP-Porträts an; aktualisiert web/por.js
from PIL import Image; import glob, json, re
SH = 'tmp/v09/sheets'; W = 'web/img/por'
def tiles(path, inset=7):
    im = Image.open(path).convert('RGB'); w, h = im.size; t = w / 4; out = []
    for r in range(4):
        for c in range(4): out.append(im.crop((int(c*t+inset), int(r*t+inset), int((c+1)*t-inset), int((r+1)*t-inset))))
    return out
def save(tl, name): tl.resize((176, 176), Image.LANCZOS).save(f'{W}/{name}.webp', 'WEBP', quality=58, method=6)
SHEETS = [('vip2_rap', 'rapper', 'mmmmmmmmwwwwwwww'), ('vip2_pop', 'saenger', 'mmmmmmmmwmwwwwww'), ('vip2_dj', 'dj', 'mmmmmmmmwwwwwwww'),
          ('vip2_sport', 'sportler', 'mmmmmmmmmwwwwwww'), ('vip2_film', 'schauspiel', 'mmmmmmmmwwwwwwww'), ('vip2_kunst', 'kunst', 'mmmmmmmmwmwwmwww')]
src = open('web/por.js', encoding='utf-8').read(); man = json.loads(re.search(r'window.POR = (\{.*\});', src, re.S).group(1))
for sh, typ, sxs in SHEETS:
    cnt = {s: len(glob.glob(f'{W}/gv{typ}{s}[0-9][0-9].webp')) for s in 'mw'}; base = dict(cnt)
    if cnt['m'] + cnt['w'] > 16 + 0 and (typ, cnt) and len(glob.glob(f'{W}/gv{typ}*.webp')) >= 32: print('schon geschnitten', typ); man['VIP:' + typ] = ['v' + typ, cnt['m'], cnt['w']]; continue
    for i, tl in enumerate(tiles(f'{SH}/{sh}.jpg')): sx = sxs[i]; save(tl, f'gv{typ}{sx}{cnt[sx]:02d}'); cnt[sx] += 1
    man['VIP:' + typ] = ['v' + typ, cnt['m'], cnt['w']]; print(typ, base, '->', cnt)
open('web/por.js', 'w', encoding='utf-8').write('/* v0.9 Porträt-Manifest (tools/slice6.py + tools/slice9.py + tools/slice47.py): Gang -> [Index, Männer, Frauen]; Polizei/VIP:* mit Kürzel */\nwindow.POR = ' + json.dumps(man, ensure_ascii=False) + ';\n')
