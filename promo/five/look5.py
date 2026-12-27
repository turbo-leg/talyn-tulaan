# every cut of some scenes of the story, at two moments: python3 look5.py <name> id:me:op ...
from film5 import *
JS = '''([id,me,op])=>import('/js/scenes.js').then(m=>{const st={'khuder-tomor':'naadam'}[id.slice(0,12)]||'';const L=m.scene(id,{me,op,stage:TT.HOME?.[me]||'naadam',time:'',met:[],n:1,boy:true,story:true});return L.map(c=>[c.at||0,c.set||'keep'])})'''
if __name__ == '__main__':
    with sync_playwright() as p:
        b, pg = start5(p, 960, 540); rows = []
        for a in sys.argv[2:]:
            i, me, op = a.split(':')
            try: L = pg.evaluate(JS, [i, me, op])
            except Exception as e: print(i, 'none', str(e)[:200]); continue
            r = []; print(i, L, flush=True)
            for k in range(len(L)):
                try:
                    pg.evaluate("([i,k,me,op])=>import('/promo/five/shots5.js').then(m=>{RIG.shots.tmp={kind:'cine',dur:3,cuts:()=>m.cut_(i,k,me,op)};RIG.begin('tmp',null)})", [i, k, me, op])
                    for u in (20, 60):
                        for _ in range(u): pg.evaluate("RIG.sub()")
                        im = Image.open(io.BytesIO(base64.b64decode(pg.evaluate("RIG.draw()").split(',')[1]))).resize((480, 270)); ImageDraw.Draw(im).text((4, 2), f'{i} cut{k}', fill='yellow'); r.append(im)
                except Exception as e: print(i, k, str(e)[:160])
            rows.append(r)
        n = max(map(len, rows)); S = Image.new('RGB', (480 * n, 270 * len(rows)))
        for j, r in enumerate(rows):
            for c, q in enumerate(r): S.paste(q, (c * 480, j * 270))
        S.save(f'{OUT}{sys.argv[1]}.jpg', quality=85); b.close()
