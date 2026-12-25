# The loser's last line, after the knockout that ends a match: python3 lastline.py <en|mn>
from g1 import *
lang=sys.argv[1]; ids=['khuder','nomin','tomor','tselmeg','salkhi','suren','erkhem','zairan','mangas']; bad=[]
with sync_playwright() as p:
    b,pg=game(p,960,540); pg.on('pageerror',lambda e:bad.append(str(e)))
    if lang=='mn': pg.evaluate("document.querySelector('#lang').onclick()")
    for i,c in enumerate(ids):
        w=ids[(i+1)%9]; two=[w,c] if i%2 else [c,w]
        r=pg.evaluate('''([two,c])=>{const T=TT,G=T.G;G.demo=0;G.mode='two';G.turn=0;G.p=two;G.stage='naadam';G.auto=1;T.fight();const F=T.F,l=F.p.find(q=>q.id===c),w=F.p.find(q=>q!==l);let n=0;while(F.phase!=='fight'&&n++<900)T.tick();w.wins=F.need-1;l.hp=1;w.x=l.x-1*Math.sign(l.x-w.x);F.start(w,'hp');n=0;while(F.phase!=='ko'&&n++<200){if(w.free){w.x=l.x-1*Math.sign(l.x-w.x);F.start(w,'hp')}T.tick()}n=0;while(F.phase==='ko'&&F.pt<60&&n++<400)T.tick();const e=document.querySelector('#lastL');return [F.phase,F.pt,e.classList.contains('on'),e.innerText]}''',[two,c])
        pg.wait_for_timeout(250); 
        if i in(0,1,6,8): snap(pg,f'out/last_{c}.jpg',4)
        mid=pg.evaluate("()=>{let n=0;while(TT.G.screen==='hud'&&n++<900)TT.tick();TT.G.auto=0;return document.querySelector('#lastL').classList.contains('on')}")
        if i==3: pg.wait_for_timeout(500); pg.screenshot(path='out/last_x.jpg',type='jpeg')
        try: pg.wait_for_function('TT.out.still',timeout=60000)
        except Exception as e: print('no still',c)
        pg.wait_for_timeout(300); after=[mid,pg.evaluate("document.querySelector('#lastL').classList.contains('on')")]
        if c=='erkhem': pg.wait_for_timeout(2500); pg.screenshot(path='out/last_y.jpg',type='jpeg')
        print(c,r,after)
        if not r[2] or after!=[True,False]: bad.append(c)
    b.close(); print('BAD',bad)
