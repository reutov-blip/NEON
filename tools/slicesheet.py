# Update 2: 2x2-Bildbögen (GenerateImage) in Einzelbilder schneiden.
# python3 tools/slicesheet.py <bogen> <zielordner> <breite> <hoehe> <k_oben_links> <k_oben_rechts> <k_unten_links> <k_unten_rechts>
# Schlüssel "-" = überspringen. Rand wird abgeschnitten, Seitenverhältnis per Mittelausschnitt angepasst.
import sys, os
from PIL import Image
src, out, W, H = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); keys = sys.argv[5:9]
im = Image.open(src).convert('RGB'); SW, SH = im.size; w, h = SW / 2, SH / 2; os.makedirs(out, exist_ok=True)
for q, k in enumerate(keys):
    if k == '-': continue
    x0, y0 = (q % 2) * w, (q // 2) * h; m = max(6, int(min(w, h) * 0.022))
    box = [x0 + m, y0 + m, x0 + w - m, y0 + h - m]; bw, bh = box[2] - box[0], box[3] - box[1]
    if bw / bh > W / H: d = (bw - bh * W / H) / 2; box[0] += d; box[2] -= d
    else: d = (bh - bw * H / W) / 2; box[1] += d; box[3] -= d
    im.crop(tuple(int(v) for v in box)).resize((W, H), Image.LANCZOS).save(os.path.join(out, k + '.webp'), 'WEBP', quality=74, method=6)
    print(k)
