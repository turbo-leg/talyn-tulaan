# Stills of the promo: python3 promo/still.py <out folder> <shot>[@second] ...   (a fresh browser every six pictures)
import sys, os, base64, time
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tests'))
from g1 import *
W, H = 1920, 1080
def start(p, w=W, h=H):
    b, pg = open_page(p, 'index.html', w, h); fonts(pg)
    pg.wait_for_function('window.TT&&TT.G.screen==="title"', timeout=180000)
    pg.evaluate("import('/promo/rig.js')"); pg.wait_for_function('window.RIG', timeout=20000); return b, pg
if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out, exist_ok=True); L = sys.argv[2:]
    with sync_playwright() as p:
        for n in range(0, len(L), 6):
            b, pg = start(p)
            for a in L[n:n + 6]:
                i, _, t = a.partition('@'); c = time.time()
                pg.evaluate('i=>RIG.begin(i)', i)
                pg.evaluate('t=>RIG.to(t)', float(t or 1.5))
                save(pg.evaluate('RIG.draw()'), f'{out}/{i}.jpg'); print(i, round(time.time() - c, 1), 's', flush=True)
            b.close()
