# 2.7.0 (Punkt 24): schneidet die 3x3-Waffenbögen (tmp/verbessern/update2/gen/arms2/aNN.jpg) zu web/img/arms/<id>.webp (320x320).
# Bögen mit nur einer ID sind Einzelbilder. Reihenfolge steht in sheets.json.
import json
from PIL import Image, ImageFilter
D = 'tmp/verbessern/update2/gen/arms2/'; n = 0
BLUR = {'a09': [(780, 760, 900, 870)]}  # Hoheitszeichen auf dem Diplomatenpass unkenntlich
for s in json.load(open(D + 'sheets.json')):
    im = Image.open(D + s['f'] + '.jpg').convert('RGB'); W, H = im.size
    for b in BLUR.get(s['f'], []): im.paste(im.crop(b).filter(ImageFilter.GaussianBlur(9)), b[:2])
    if len(s['ids']) == 1: tiles = [(0, 0, W, H)]; ins = 0
    else: t = W / 3; tiles = [(int(c * t), int(r * t), int((c + 1) * t), int((r + 1) * t)) for r in range(3) for c in range(3)]; ins = 6
    for (x0, y0, x1, y1), i in zip(tiles, s['ids']):
        im.crop((x0 + ins, y0 + ins, x1 - ins, y1 - ins)).resize((320, 320), Image.LANCZOS).save(f'web/img/arms/{i}.webp', 'WEBP', quality=74, method=6); n += 1
print(n, 'Waffenbilder')
