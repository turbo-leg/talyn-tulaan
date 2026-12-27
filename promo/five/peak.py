# is the mouth open when the voice is loud? one full picture for each speaking shot, at its loudest moment
from film5 import *
with sync_playwright() as p:
    b, pg = start5(p); r = []
    for i in sys.argv[1].split(','):
        e = env2(i); pg.evaluate("([i,e])=>RIG.begin(i,e)", [i, e]); t0 = [v for v in VO if v[0] == i][0][1]; k = int(np.argmax(e)); n = round((t0 + k / 60) * 60)
        for _ in range(n): pg.evaluate("RIG.sub()")
        im = Image.open(io.BytesIO(base64.b64decode(pg.evaluate("RIG.draw()").split(',')[1]))); r.append(im.resize((960, 540))); print(i, k, pg.evaluate("[TT.view.mouth(),JSON.stringify(TT.view.speaker),TT.view.actors.map(a=>a.id+':'+a.talks+':'+a.expr+':'+(a.boy?a.boy.expr:''))]"), flush=True)
    S = Image.new('RGB', (960 * 3, 540 * -(-len(r) // 3))); [S.paste(m, (j % 3 * 960, j // 3 * 540)) for j, m in enumerate(r)]; S.save(OUT + 'peak.jpg', quality=88); b.close()
