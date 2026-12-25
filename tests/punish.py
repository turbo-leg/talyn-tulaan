# COUNTER and PUNISH, seen. python3 tests/punish.py [en|mn] [WxH] [attacker] [victim] [arena] [full|off]  ->  tests/out/punish_*.jpg
#   python3 tests/punish.py kneel      every fighter folding to the knees
#   python3 tests/punish.py sheet      the contact sheet of all of it: tests/out/punish.jpg
import sys
from st3h import *
from impact import JS as IM
JS='''window.PU={
 fight(a,b,st){IM.fight(a,b,st);TT.F.p.forEach(p=>p.st=5)},
 /** b swings m; when it is at frame `at`, a strikes with `with_` */
 scene(m,at,with_,gap=.25){const F=TT.F,[p,o]=F.p;IM.at(-.7,gap);p.st=o.st=5;o.set('idle');p.set('idle');F.start(o,m);o.inv=0;o.f=at;p.hp=p.hp0;F.start(p,with_);p.f=p.fd[with_].s-1;return 1},
 hit(){let i=0;while(TT.F.p[1].state==='attack'&&i++<60)IM.one();return [TT.F.p[1].state,TT.F.p[1].crumple,TT.F.p[1].stun]}}'''
def pic(pg,sz):
    pg.evaluate('(()=>{const V=TT.view;V.quality===2&&V.comp?V.comp.render(1e-6):V.r.render(V.scene,V.cam)})()')
    return Image.open(io.BytesIO(pg.screenshot(type='jpeg',quality=88))).resize(sz)
def start(p,W,H,lang,amp='full'):
    b,pg=game(p,W,H); pg.on('pageerror',lambda e:errs.append(str(e))); pg.evaluate(IM); pg.evaluate('()=>{const f=window.setTimeout;window.setTimeout=(g,t,...a)=>f(g,t>=200?t*60:t,...a)}'); pg.add_style_tag(content='#ann{display:none!important}'); pg.evaluate(JS); pg.evaluate('l=>{TT.lang=l}',int(lang=='mn'))
    if amp!='full': pg.evaluate("()=>{TT.view.amp=0;TT.view.calm=true}")
    return b,pg
def film(pg,a,b,st,sz,what,caps):
    """what: (victim's move, its frame, attacker's move)"""
    pg.evaluate('([a,b,s])=>PU.fight(a,b,s)',[a,b,st]); pg.evaluate('([m,f,w])=>PU.scene(m,f,w)',list(what)); r=pg.evaluate('PU.hit()'); out=[]; t=0
    for c in caps:
        pg.evaluate('n=>IM.step(n)',c-t); t=c; pg.wait_for_timeout(60 if c else 200); out.append(pic(pg,sz))
    print(a,b,what,r,flush=True); return out
ALL='khuder nomin tomor tselmeg salkhi suren erkhem zairan mangas dolgor'.split()
def kneel(pg,sz,who=ALL):
    rows=[]
    for i,o in enumerate(who): rows.append(film(pg,'khuder' if o!='khuder' else 'tomor',o,'naadam',sz,('hp',17 if o!='dolgor' else 20,'hk'),[2,22,30,46,66,76,84]))
    return rows
if __name__=='__main__':
    A=sys.argv[1:]; os.makedirs(ROOT+'/tests/out',exist_ok=True)
    with sync_playwright() as p:
        if A and A[0]=='sheet':
            S=[('mn',1280,720,'khuder','nomin','naadam',(480,270),(('hp',3,'lp'),('hp',17,'hk'),('chp',20,'chp'))),('en',1280,720,'tomor','mangas','waste',(480,270),(('hp',3,'hp'),('hp',19,'s1'),('chp',24,'chp'))),
               ('en',844,390,'erkhem','salkhi','orkhon',(480,222),(('hk',22,'hk'),)),('mn',844,390,'suren','tselmeg','altai',(480,222),(('hk',20,'hk'),)),('mn',390,844,'zairan','khuder','khuvsgul',(240,519),(('hp',17,'hk'),)),('en',390,844,'salkhi','suren','altai',(240,519),(('hp',18,'chp'),))]
            rows=[]
            for lang,W,H,a,o,st,sz,whats in S:
                b,pg=start(p,W,H,lang)
                for w in whats: rows.append(film(pg,a,o,st,sz,w,[2,7,24,46]))
                b.close()
            tall=[r for r in rows if r[0].size[0]==240]; wide=[r for r in rows if r[0].size[0]!=240]; G=Image.new('RGB',(1920,sum(r[0].size[1] for r in wide)+519)); y=0
            for r in wide:
                for i,im in enumerate(r): G.paste(im,(i*480,y))
                y+=r[0].size[1]
            for i,im in enumerate(tall[0]+tall[1]): G.paste(im,(i*240,y))
            f=ROOT+'/tests/out/punish.jpg'; G.save(f,quality=88); print(f); print('ERR',errs); raise SystemExit
        if A and A[0]=='kneel':
            b,pg=start(p,640,480,'en'); rows=kneel(pg,(320,240),A[1].split(',') if len(A)>1 else ALL); f=ROOT+'/tests/out/punish_kneel.jpg'
        else:
            lang,size,a,o,st,amp=(A+['en','1280x720','khuder','nomin','naadam','full'][len(A):])[:6]; W,H=map(int,size.split('x')); b,pg=start(p,W,H,lang,amp); k=640/W if W>H else 300/W; sz=(int(W*k),int(H*k)); C=[1,5,12,24,44]
            rows=[film(pg,a,o,st,sz,('hp',3,'lp'),C),film(pg,a,o,st,sz,('hp',17,'hk'),C),film(pg,a,o,st,sz,('chp',20,'chp'),C)]; f=f'{ROOT}/tests/out/punish_{lang}_{size}_{a}_{o}_{amp}.jpg'
        sheetimg(rows,f); print(f); print('ERR',errs); b.close()
