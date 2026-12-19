# 2.6.0: Ersatz für Fahrzeugbilder mit Marken-Look (map2.txt: Bogen + bis zu 4 Indizes TL TR BL BR, „-“ = auslassen; 1 Index = Einzelbild)
import json,re,os,shutil
from PIL import Image
root='/workspace/neon-syndikat/'
s=open(root+'web/fahrzeuge.js',encoding='utf8').read()
keys=list(json.loads(re.search(r'const CARS = (\{.*?\});\n',s,re.S).group(1)).keys()); n=0
for line in open(root+'tmp/verbessern/mega/fz/map2.txt'):
    p=line.split()
    if not p: continue
    im=Image.open(root+f'tmp/verbessern/mega/fz/sheets2/car_{p[0]}.jpg').convert('RGB'); W,H=im.size
    if len(p)==2: tiles=[(0,0,W,H)]
    else: w,h=W//2,H//2; tiles=[((q%2)*w,(q//2)*h,(q%2)*w+w,(q//2)*h+h) for q in range(4)]
    for (x0,y0,x1,y1),idx in zip(tiles,p[1:]):
        if idx=='-': continue
        ins=0 if len(p)==2 else 4; dst=root+f'web/img/cars/{keys[int(idx)]}.webp'; bak=root+f'tmp/verbessern/mega/fz/alt_marke/{keys[int(idx)]}.webp'
        if os.path.exists(dst) and not os.path.exists(bak): shutil.copy(dst,bak)
        im.crop((x0+ins,y0+ins,x1-ins,y1-ins)).resize((640,480),Image.LANCZOS).save(dst,'WEBP',quality=72,method=6); n+=1; print(idx,keys[int(idx)])
print(n,'Bilder ersetzt')
