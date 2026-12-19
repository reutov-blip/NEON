import json,re
from PIL import Image
root='/workspace/neon-syndikat/'
s=open(root+'web/fahrzeuge.js',encoding='utf8').read()
m=re.search(r'const ARMS = (\[.*?\]);\n',s,re.S) or re.search(r'const ARMS = (\{.*?\});\n',s,re.S)
A=json.loads(m.group(1)); A=A if isinstance(A,list) else list(A.values())
ids=[a['id'] for a in A]; n=0
for si,L in enumerate('ABCDEFGH'):
    im=Image.open(root+f'tmp/verbessern/mega/fz/arms/arms_{L}.jpg').convert('RGB'); W,H=im.size; w,h=W//2,H//2
    for q in range(4):
        k=si*4+q
        if k>=len(ids): break
        x,y=(q%2)*w,(q//2)*h
        im.crop((x+4,y+4,x+w-4,y+h-4)).resize((320,320),Image.LANCZOS).save(root+f'web/img/arms/{ids[k]}.webp','WEBP',quality=74,method=6); n+=1
print(n)
