# The voiced promo. python3 film5.py <shots,> <moments 0..1,> <name>  -> a sheet; render5.py films, mix5.py makes the sound
import sys, os, io, json, time, base64, subprocess, numpy as np
D = os.path.dirname(os.path.abspath(__file__)) + '/'; R = os.path.abspath(D + '../..'); sys.path.insert(0, R + '/tests')
from g1 import *
from PIL import Image, ImageDraw
W, H = 1920, 1080; OUT = '/home/claude/promo/five/'; os.makedirs(OUT + 'frames', exist_ok=True)
# the pieces of the recordings: [shot, second in the shot, file, from, to]
VO = [('a1', .35, 'prologue_0', 0, 3.95), ('a2', .05, 'prologue_0', 4.3, 8.02), ('a3', .1, 'prologue_1', 0, 3.25), ('a4', .1, 'prologue_0', 14.18, 17.3), ('a5', .1, 'prologue_1', 4.02, 5.12),
      ('b1', .1, 'open_su_1', 0, 2.45), ('b2', .1, 'open_su_1', 2.95, 4.75), ('b2', 2.45, 'open_su_1', 5.44, 7.5)]
LIPS = {'b2'}
if os.path.exists(D + 'voice5.json'): q = json.load(open(D + 'voice5.json')); VO += [tuple(v) for v in q['VO']]; LIPS |= set(q['LIPS'])
def pcm(f):
    d = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f'{R}/assets/voice/mn/{f}.mp3', '-ac', '1', '-ar', '48000', '-f', 'f32le', '-'], capture_output=True).stdout; return np.frombuffer(d, 'f4').copy()
def piece(f, a, b):
    x = pcm(f)[int(a * 48000):int(b * 48000)]; k = int(.015 * 48000); x[:k] *= np.linspace(0, 1, k); x[-k:] *= np.linspace(1, 0, k); return x
def env2(i):
    L = [v for v in VO if v[0] == i and i in LIPS]
    if not L: return None
    t0 = L[0][1]; e = np.zeros(int(10 * 60))
    for _, t, f, a, b in L:
        x = piece(f, a, b); m = len(x) // 800; q = np.sqrt((x[:m * 800].reshape(-1, 800) ** 2).mean(1)); q = np.minimum(1, q / q.max() * 1.05); s = int((t - t0) * 60); e[s:s + m] = q
    return [round(float(v), 3) for v in e]
def start5(p, w=W, h=H):
    b, pg = open_page(p, 'index.html', w, h); fonts(pg); pg.on('pageerror', lambda e: print('PAGEERR', str(e)[:300]))
    pg.wait_for_function('window.TT&&TT.G.screen==="title"', timeout=180000); pg.evaluate("TT.G.auto=1"); pg.evaluate("TT.settings?.set?.('lang','mn')")
    pg.evaluate("import('/promo/five/rig5.js')"); pg.wait_for_function('window.RIG', timeout=60000); return b, pg
def frame(pg): pg.evaluate("()=>{RIG.sub();RIG.sub()}")
def sheet(pg, ids, ks, path):
    rows = []
    for i in ids:
        d = pg.evaluate("([i,e])=>RIG.begin(i,e)", [i, env2(i)]); r = []; n = 0
        for k in ks:
            m = max(1, round(k * d * 30))
            for _ in range(m - n): frame(pg)
            n = m; t = time.time(); raw = base64.b64decode(pg.evaluate("RIG.draw()").split(',')[1]); im = Image.open(io.BytesIO(raw)).resize((640, 360)); ImageDraw.Draw(im).text((6, 4), f'{i} {k} {time.time()-t:.1f}s', fill='yellow'); r.append(im)
        rows.append(r); print(i, d, flush=True)
    S = Image.new('RGB', (640 * len(ks), 360 * len(rows)))
    for j, r in enumerate(rows):
        for c, q in enumerate(r): S.paste(q, (c * 640, j * 360))
    S.save(path, quality=86)
if __name__ == '__main__':
    with sync_playwright() as p:
        b, pg = start5(p); sheet(pg, sys.argv[1].split(','), [float(x) for x in sys.argv[2].split(',')], f'{OUT}{sys.argv[3]}.jpg'); print('sum', pg.evaluate("RIG.edit.reduce((a,i)=>a+RIG.shots[i].dur,0)")); b.close()
