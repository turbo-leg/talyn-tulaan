# The entrances and the presence of the fighters (js/aura.js), in the real game with software rendering. Pictures: tests/out/aura_*
#   python3 tests/aura.py strip <id> [d] [stage] [n]     one entrance as n small pictures over time (d: 1 left, -1 right; "short" for the second time)
#   python3 tests/aura.py super <id> | quiet <id>       the last super, and standing still with everything full, in a fight
#   python3 tests/aura.py still <id> <second> [d] [stage] [WxH]     one picture
from g1 import *
from PIL import Image, ImageDraw; import io, sys, subprocess
OUT=ROOT+'/tests/out/'; os.makedirs(OUT,exist_ok=True); errs=[]
IDS=['suren','khuder','nomin','tomor','tselmeg','salkhi','erkhem','zairan','mangas']
HOME=dict(suren='naadam',khuder='naadam',nomin='orkhon',tomor='altai',tselmeg='khuvsgul',salkhi='orkhon',erkhem='naadam',zairan='waste',mangas='waste',dolgor='home',khaan='altai')
OPEN='''async([id,d,stage,short,foe])=>{const A=await import('./js/aura.js'),P=await import('./js/places.js'),T=TT;T.G.mode='cpu';T.G.stage=stage;T.G.time='';T.G.S=null;T.title();
 const q=A.entrance({id,d,place:{set:stage},short,foe:{id:foe}});T.play([q,{dur:9,cuts:q.cuts}],()=>{});while(T.cut.busy)await new Promise(r=>setTimeout(r,4));window.R0??=T.view.render.bind(T.view);T.view.render=()=>{};return q.dur}'''
TO='''t=>{const c=TT.cut,V=TT.view;while(c.i===0&&c.t<t-1e-4){const d=Math.min(1/60,t-c.t);TT.tickCut(d);if(c.i)break;V.idleActors(d);V.camera(d);V.stage.update(d,0)}V.camera(0);V.scene.updateMatrixWorld();R0(1e-6)}'''
def begin(p,W=1280,H=720,lang='mn',**k):
    b,pg=game(p,W,H,**k); pg.on('pageerror',lambda e:errs.append(str(e)))
    if lang=='mn': pg.evaluate("document.querySelector('#lang').onclick()")
    pg.add_style_tag(content='#cutB,#cutM,#cutH{display:none!important}#fade{transition:none!important}.bar{transition:none!important}'); return b,pg
def pic(pg,t): pg.evaluate(TO,t); return Image.open(io.BytesIO(pg.screenshot(type='jpeg',quality=93))).copy()
def sheet(ims,cols,f,q=88):
    w,h=ims[0].size; S=Image.new('RGB',(w*cols,h*((len(ims)+cols-1)//cols)))
    for i,m in enumerate(ims): S.paste(m,(i%cols*w,i//cols*h))
    S.save(f,quality=q); print(f,S.size)
FIGHT='''([a,b,st,g])=>{const T=TT;T.G.mode='cpu';T.G.p=[a,b];T.G.stage=st;T.G.time='';T.fight();const F=T.F;F.opt.intro=1;F.opt.training=1;T.tick();T.tick();F.phase='fight';F.clock=1e9;T.view.matched=1;const [p,q]=F.p;p.x=-g/2;q.x=g/2;p.meter=q.meter=300;p.st=q.st=9;document.querySelector('#ann').className='';for(let i=0;i<60;i++)T.view.camera(1/60);window.R0??=T.view.render.bind(T.view);T.view.render=()=>{};
 window.go=(n,i)=>{for(let k=0;k<n;k++){F.step([k?{}:i||{},{}]);T.view.events(F,()=>{});T.view.sync(F);T.view.camera(1/60);T.view.stage.update(1/60,F.t/60)}R0(1e-6);return [p.move||'',p.f,T.view.aura.of.map(q=>q&&+q.k.toFixed(2))]}}'''
def fight(pg,a,b=None,st=None,g=2.4): pg.evaluate(FIGHT,[a,b or ('khuder' if a!='khuder' else 'tomor'),st or HOME[a],g])
def now(pg,n,i='{}'): r=pg.evaluate(f'()=>go({n},{i})'); return Image.open(io.BytesIO(pg.screenshot(type='jpeg',quality=92))).copy(),r
if __name__=='__main__':
    what,A=sys.argv[1],sys.argv[2:]
    with sync_playwright() as p:
        if what=='strip':
            id=A[0]; o=(A[1:]+['1','',''])[:3] if len(A)<4 else A[1:4]; n=int(A[4]) if len(A)>4 else 12; short='short' in A
            b,pg=begin(p,640,360); D=pg.evaluate(OPEN,[id,int(o[0] or 1),(o[1] if o[1]!='short' else '') or HOME[id],short,'khuder' if id!='khuder' else 'tomor']); ims=[]
            for i in range(n):
                t=D*(i+.5)/n; m=pic(pg,t); ImageDraw.Draw(m).text((6,4),f'{id} {t:.2f}',fill='red'); ims.append(m)
            sheet(ims,4,OUT+f'aura_strip_{id}.jpg')
        if what=='still':
            id,t=A[0],float(A[1]); d=int(A[2]) if len(A)>2 else 1; st=A[3] if len(A)>3 and A[3]!='-' else HOME[id]; W,H=map(int,(A[4] if len(A)>4 else '1280x720').split('x'))
            b,pg=begin(p,W,H); pg.evaluate(OPEN,[id,d,st,False,'khuder' if id!='khuder' else 'tomor']); f=OUT+f'aura_{id}.jpg' if len(A)<3 else OUT+f'aura_{id}_{d}_{st}_{W}.jpg'; pic(pg,t).save(f,quality=93); print(f)
        if what in('super','quiet'):
            id=A[0]; b,pg=begin(p,640,360); fight(pg,id,st=A[1] if len(A)>1 else None); ims=[]
            for i in range(12):
                m,r=now(pg,(i>0)*6+1,'{y:-1,su:1}' if i==0 else '{}') if what=='super' else now(pg,25); ImageDraw.Draw(m).text((6,340),f'{id} {r}',fill='yellow'); ims.append(m)
            sheet(ims,4,OUT+f'aura_{what}_{id}.jpg')
        b.close()
    print('ERR',errs[:4])
