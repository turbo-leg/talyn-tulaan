# Dolgor in the real game: python3 tests/granny.py clips|moves|cine|half|flow [names...] -> tests/out/granny_*.jpg
from st3h import *
import sys
OUT=ROOT+'/tests/out/'; os.makedirs(OUT,exist_ok=True)
START='''(o)=>{const T=TT;T.G.auto=1;T.G.mode='story';T.G.p=[o.me||'khuder','dolgor'];T.G.S={me:o.me||'khuder',ch:10,got:o.got||['hair','curd','fat','bone'],met:[],flags:{end:o.end||'strike'}};T.G.C=o.C;T.G.stage='home';T.G.half=o.half||0;T.G.leg=0;T.G.carry=null;T.fight();return JSON.stringify(T.F.opt)}'''
SET='''async()=>{const s=await import('./js/saga.js');window.CC=s.SAGA.at(-1)}'''
def begin(pg,**o): pg.evaluate(SET); return pg.evaluate('o=>{const f='+START+';o.C=window.CC;return f(o)}',o)
STEP='''([n,a,b])=>{const F=TT.F,V=TT.view;for(let i=0;i<n&&TT.F===F;i++){F.step([a||{},b||{}]);V.events(F,()=>{});V.sync(F);V.camera(1/60);V.stage.update(1/60,V.camT.x)}}'''
def pic(pg,sz=(480,270),crop=None):
    pg.evaluate('TT.view.render(1e-6)'); im=Image.open(io.BytesIO(pg.screenshot(type='jpeg',quality=90)))
    return (im.crop(crop) if crop else im).resize(sz)
def fight_now(pg,x0=-.6,x1=.6,**o):
    begin(pg,**o); pg.evaluate("([a,b])=>{const F=TT.F;F.phase='fight';F.pt=0;F.p[0].x=a;F.p[1].x=b;F.p[1].meter=300;F.p[0].st=4;document.querySelector('#gifts').classList.remove('on')}",[x0,x1])
MOVES={'lp':dict(lp=1),'clp':dict(lp=1,y=-1),'lk':dict(lk=1),'clk':dict(lk=1,y=-1),'hp':dict(hp=1),'hk':dict(hk=1),'chp':dict(hp=1,y=-1),'chk':dict(hk=1,y=-1),'s1':dict(sp=1),'s2':dict(sp=1,x=-1),'s3':dict(sp=1,y=-1),'sup1':dict(su=1),'sup':dict(su=1,x=-1),'sup3':dict(su=1,y=-1),'throw':dict(th=1)}
AT={'lp':(3,5,8,13),'clp':(3,5,8,13),'lk':(3,6,9,14),'clk':(3,6,9,14),'hp':(4,8,11,14,20),'hk':(5,9,13,16,22),'chp':(4,8,11,16,24),'chk':(6,10,13,18,25),'s1':(8,13,16,24,40,60),'s2':(8,13,17,26,34),'s3':(5,9,13,20,26),'sup1':(50,70,95,120),'sup':(60,76,86,92,104,125),'throw':(6,14,24,34,44)}
if __name__=='__main__':
    what=sys.argv[1]; names=sys.argv[2:]
    with sync_playwright() as p:
        b,pg=game(p,960,540); pg.on('pageerror',lambda e:errs.append(str(e)))
        if what=='moves':
            rows=[]
            for m in names or list(AT):
                fight_now(pg,*({'s1':(-1.3,1.0),'s2':(-1.2,1.0),'sup1':(-1.3,.8),'sup':(-1.4,.8),'throw':(-.35,.35)}.get(m,(-.55,.5)))); pg.evaluate(STEP,[14,{},{}]); t=0; r=[]
                pg.evaluate(STEP,[1,{},MOVES[m]])
                for f in AT[m]: pg.evaluate(STEP,[f-t,{},{}]); t=f; r.append(pic(pg))
                rows.append(r)
            sheetimg(rows,OUT+'granny_moves.jpg')
        if what=='clips':
            rows=[]; fight_now(pg,-3.4,0)
            for spec in names:
                c,*fr=spec.split(':'); r=[]
                for f in fr[0].split(','):
                    pg.evaluate('''([c,f])=>{const V=TT.view,a=V.actors[1],F=TT.F;V.mode='x';for(let i=0;i<26;i++){const g=Math.max(0,f-25+i);a.play(c,g,3);a.place(0,/^j/.test(c)?.7:0,-1,0);V.kit.step(F);a.physics(.5)}V.actors[0].root.visible=false;V.camP.set(0,.95,4.3);V.camT.set(0,.8,0);V.cam.position.copy(V.camP);V.cam.lookAt(0,.8,0);V.camera=()=>{}}''',[c,int(f)]); r.append(pic(pg,(360,360),(210,0,750,540)))
                rows+=r
            sheetimg([rows[i:i+6] for i in range(0,len(rows),6)],OUT+'granny_clips.jpg')
        if what=='cine':
            fight_now(pg,-.5,.6,me=(names or ['khuder'])[0]); pg.evaluate(STEP,[14,{},{}]); pg.evaluate(STEP,[1,{},MOVES['sup3']]); t=0; r=[]
            for f in (60,72,90,118,140,160,185,215,240,262,275,300): pg.evaluate(STEP,[f-t,{},{}]); t=f; r.append(pic(pg)); print(f,pg.evaluate('[TT.F.p[1].clip,TT.F.p[1].f,TT.F.p[0].clip,TT.F.p[0].hp]'))
            sheetimg([r[:4],r[4:8],r[8:]],OUT+'granny_cine.jpg')
        print('ERR',errs[:6]); b.close()
