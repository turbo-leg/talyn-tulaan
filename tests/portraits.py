# The small portraits of the menus and the bars, taken from the models: python3 tests/portraits.py -> assets/faces/at_<id>.webp
# Run it after a change to a head. With `check` it only says which ones no longer look like their model.
from g1 import *
import sys,io; from PIL import Image,ImageChops,ImageStat
with sync_playwright() as p:
    b,pg=game(p,320,180); d=pg.evaluate("TT.view.portraits()"); b.close(); old=[]
    for i,u in d.items():
        f=f'{ROOT}/assets/faces/at_{i}.webp'; raw=base64.b64decode(u.split(',')[1])
        if 'check' in sys.argv:
            if not os.path.exists(f): old.append((i,'missing')); continue
            A,B=[Image.open(q).convert('RGBA').resize((128,128)) for q in (io.BytesIO(raw),f)]; v=sum(ImageStat.Stat(ImageChops.difference(A,B)).mean)/4
            if v>3: old.append((i,round(v,1)))
        else: open(f,'wb').write(raw); print(i,len(raw))
    if 'check' in sys.argv: print('BAD',old); sys.exit(1 if old else 0)
