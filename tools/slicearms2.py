# Update 2: Bilder für alle Waffen/Ausrüstungen ohne Bild (2x2-Bögen tmp/verbessern/update2/gen/arms/sNN.jpg, Reihenfolge = tmp/u2/armmiss.json)
import json,sys
from PIL import Image
root='/workspace/neon-syndikat/'
ids=json.load(open(sys.argv[1] if len(sys.argv)>1 else '/tmp/u2/armmiss.json'))
SPECIAL={'papiere':(90,180,422,512)}  # Ausschnitt ohne Pass-Emblem
n=0
for k,i in enumerate(ids):
    s,q=divmod(k,4); im=Image.open(root+f'tmp/verbessern/update2/gen/arms/s{s:02d}.jpg').convert('RGB'); W,H=im.size; w,h=W//2,H//2
    x,y=(q%2)*w,(q//2)*h
    if i in SPECIAL: a=SPECIAL[i]; t=im.crop((x+a[0],y+a[1],x+a[2],y+a[3]))
    else: t=im.crop((x+6,y+6,x+w-6,y+h-6))
    t.resize((320,320),Image.LANCZOS).save(root+f'web/img/arms/{i}.webp','WEBP',quality=74,method=6); n+=1
print(n)
