# films every shot that has no file yet: python3 render5.py [shots,]
from film5 import *
def go(ids):
    with sync_playwright() as p:
        b, pg = start5(p); pg.evaluate("document.querySelectorAll('canvas').forEach(c=>c.addEventListener('webglcontextlost',()=>window.LOST=1))")
        for i in ids:
            d = pg.evaluate("([i,e])=>RIG.begin(i,e)", [i, env2(i)]); n = round(d * 30); t = time.time(); o = f'{OUT}frames/{i}'
            f = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', '30', '-i', '-', '-vf', 'scale=in_range=full:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '16', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-threads', '2', o + '.tmp.mp4'], stdin=subprocess.PIPE)
            for _ in range(n): frame(pg); f.stdin.write(base64.b64decode(pg.evaluate("RIG.draw(.95)").split(',')[1]))
            f.stdin.close(); f.wait(); assert f.returncode == 0 and not pg.evaluate('window.LOST')
            json.dump(dict(dur=n / 30, log=pg.evaluate("RIG.log")), open(o + '.json', 'w')); os.rename(o + '.tmp.mp4', o + '.mp4'); print(i, n, 'frames', round(time.time() - t), 's', flush=True)
        b.close()
if __name__ == '__main__':
    with sync_playwright() as p: b, pg = start5(p, 640, 360); E = pg.evaluate("RIG.edit.map(i=>[i,RIG.shots[i].kind,RIG.shots[i].dur])"); b.close()
    json.dump(E, open(OUT + 'edit.json', 'w')); only = sys.argv[1].split(',') if len(sys.argv) > 1 else [e[0] for e in E]
    todo = [i for i in only if not os.path.exists(f'{OUT}frames/{i}.mp4')]
    for k in range(0, len(todo), 5):
        for _ in range(2):
            left = [i for i in todo[k:k + 5] if not os.path.exists(f'{OUT}frames/{i}.mp4')]
            if not left: break
            try: go(left)
            except Exception as e: print('again', str(e)[:200], flush=True)
    print('DONE', flush=True)
