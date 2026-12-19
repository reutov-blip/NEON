import json,re,sys
from PIL import Image
root='/workspace/neon-syndikat/'
s=open(root+'web/fahrzeuge.js',encoding='utf8').read()
keys=list(json.loads(re.search(r'const CARS = (\{.*?\});\n',s,re.S).group(1)).keys())
import os; os.makedirs(root+'web/img/cars',exist_ok=True)
n=0
for line in open(root+'tmp/verbessern/mega/fz/map.txt'):
    p=line.split()
    if not p: continue
    im=Image.open(root+f'tmp/verbessern/mega/fz/sheets/car_{p[0]}.jpg').convert('RGB')
    W,H=im.size; w,h=W//2,H//2; ins=4
    for q,idx in enumerate(p[1:]):
        x,y=(q%2)*w,(q//2)*h
        t=im.crop((x+ins,y+ins,x+w-ins,y+h-ins)).resize((640,480),Image.LANCZOS)
        t.save(root+f'web/img/cars/{keys[int(idx)]}.webp','WEBP',quality=72,method=6); n+=1
print(n,'tiles')
