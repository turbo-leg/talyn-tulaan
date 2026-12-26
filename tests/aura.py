# The entrances and the presence of the fighters (js/aura.js), in the real game with software rendering. Pictures: tests/out/aura_*
#   python3 tests/aura.py strip <id> [d] [stage] [n]     one entrance as n small pictures over time (d: 1 left, -1 right; "short" for the second time)
#   python3 tests/aura.py rules                         the way into a fight: how long it takes, skipping it, the second time, a rematch, and nothing stays behind
#   python3 tests/aura.py sheet | film                  the best moment of everybody; all entrances one after another
#   python3 tests/aura.py super <id> | quiet <id>       the last super, and standing still with everything full, in a fight
#   python3 tests/aura.py still <id> <second> [d] [stage] [WxH]     one picture
from g1 import *
from PIL import Image, ImageDraw; import io, sys, subprocess
OUT=ROOT+'/tests/out/'; os.makedirs(OUT,exist_ok=True); errs=[]
IDS=['suren','khuder','nomin','tomor','tselmeg','salkhi','erkhem','zairan','mangas']
HOME=dict(suren='naadam',khuder='naadam',nomin='orkhon',tomor='altai',tselmeg='khuvsgul',salkhi='orkhon',erkhem='naadam',zairan='waste',mangas='waste',dolgor='home',khaan='altai')
OPEN='''async([id,d,stage,short,foe])=>{const A=await import('./js/aura.js'),P=await import('./js/places.js'),T=TT;T.G.mode='cpu';T.G.stage=stage;T.G.time='';T.G.S=null;T.title();
 const q=A.entrance({id,d,set:stage,short,foe:{id:foe}});T.play([q,{dur:9,cuts:q.cuts}],()=>{});while(T.cut.busy)await new Promise(r=>setTimeout(r,4));window.R0??=T.view.render.bind(T.view);T.view.render=()=>{};return q.dur}'''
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
# Khaan is not an entrance: he is in the story, and stories send their cuts through khaan() in js/aura.js
KHAAN='''async()=>{const C=await import('./js/scenes.js'),T=TT;T.title();T.G.mode='story';T.G.p=['suren','nomin'];T.G.S={me:'suren',met:[],got:[],flags:{},ch:6};window.R0??=T.view.render.bind(T.view);T.view.render=()=>{};
 const cu=C.scene('saga_6_k0',{me:'suren',op:'nomin',stage:'home',met:[],n:1}),c=[{...cu[0],at:0}];T.play([{dur:3.2,cuts:c},{dur:9,cuts:c}],()=>{});while(T.cut.busy)await new Promise(r=>setTimeout(r,4));return 3.2}'''
BEST=dict(suren=1.85,khuder=1.6,nomin=1.1,tomor=1.75,tselmeg=1.08,salkhi=1.95,erkhem=2.0,zairan=1.95,mangas=1.9,dolgor=1.95,khaan=3.0)
def set_up(pg,id,d=1): return pg.evaluate(KHAAN) if id=='khaan' else pg.evaluate(OPEN,[id,d,HOME[id],False,'khuder' if id!='khuder' else 'tomor'])
bad=[]
def ok(n,v,x=''): print('ok  ' if v else 'FAIL',n,x if not v or x!='' else '',flush=True); v or bad.append(n)
def rules(p):
    b,pg=begin(p,640,360); E=pg.evaluate
    E("()=>{const r=TT.view.r;r.render=()=>{};TT.view.fade=0;Object.assign(TT.G,{mode:'cpu',p:['suren','tselmeg'],stage:'naadam',time:'',S:null})}")
    left='''()=>{const V=TT.view,s=V.stage;return JSON.stringify([V.scene.children.length,V.aura.mine.length,s.still,s.lull.value.y,+!!s.crowd?.bow,s.u.mt.every(m=>m.visible),+(document.querySelector('.nmB')?.style.opacity||0)])}'''
    E("()=>{localStorage.setItem('tt.hero','suren');TT.title()}"); base=E(left) # the home page shows whoever fought last
    shots="()=>TT.cut.shots.map(s=>[s.aura||'',s.dur||0])"
    E("()=>TT.opening(TT.fight)"); s=E(shots); a=[q for q in s if q[0]]
    ok('each of them has a picture, right before the fight',[q[0] for q in a]==['suren','tselmeg'] and s[-1][0]=='' and s[-2][0]=='tselmeg' and s[-3][0]=='suren',s)
    ok('between 1.6 and 2.4 seconds',all(1.6<=q[1]<=2.4 for q in a),a)
    longer=sum(q[1] for q in a)+s[-1][1]-1.1-(110-58)/60; ok('the way to the fight is not much longer than it was',longer<2.65,f'{longer:.2f} s')
    E("()=>{while(!TT.cut.shots[TT.cut.i]?.aura){TT.cut.busy=false;TT.nextShot()}TT.cut.busy=false}")
    pg.keyboard.press('KeyG'); s=E("()=>[TT.G.screen,TT.cut?.i,TT.cut?.shots.length]"); ok('any key: straight on, past both of them',s[0]=='cut' and s[1]==s[2]-1,s)
    pg.keyboard.press('Enter'); ok('and into the fight',E("TT.G.screen")=='hud' and E("[TT.F.opt.intro,TT.view.came].join()")=='58,true',E("TT.G.screen"))
    E("()=>{for(let i=0;i<70;i++)TT.tick()}"); ok('the round has begun',E("TT.F.phase")=='fight')
    E("()=>TT.fight()"); ok('a rematch begins at once, as it always did',E("[TT.G.screen,TT.F.opt.intro??110,TT.view.came].join()")=='hud,110,false',E("[TT.G.screen,TT.F.opt.intro??110,TT.view.came].join()"))
    E("()=>{TT.title()}"); E("()=>TT.opening(TT.fight)"); a=[q[1] for q in E(shots) if q[0]]; ok('the second time it is short',len(a)==2 and all(q<1.4 for q in a),a)
    E("()=>{TT.cut.done=null;TT.endCut();localStorage.setItem('tt.hero','suren');TT.title()}"); ok('nothing stays behind',E(left)==base,(base,E(left)))
    # everybody against everybody next to them, everywhere, with everything full, a last super, and then away
    n=0
    for i,a in enumerate(IDS):
        c=IDS[(i+4)%9]; st=['naadam','orkhon','altai','khuvsgul','waste','home'][i%6]
        r=E('''async([a,c,st])=>{const T=TT;Object.assign(T.G,{mode:'cpu',p:[a,c],stage:st,time:''});T.opening(T.fight);let n=0;while(T.cut.busy)await new Promise(r=>setTimeout(r,3));while(T.cut&&n++<3000){T.cut.v=null;T.tickCut(1/30);if(T.cut)T.view.idleActors(1/30)}if(T.G.screen!=='hud')return T.G.screen;
         const q=[];for(const who of [0,1]){if(who)T.fight();const F=T.F;for(let i=0;i<60;i++)T.tick();F.opt.training=1;F.phase='fight';F.clock=1e9;F.p.forEach(p=>{p.meter=300;p.st=9});const inp=[{},{}];for(let i=0;i<200;i++){inp[who]=i>60&&i<64?{y:-1,su:1}:{};F.step(inp);T.view.events(F,()=>{});T.view.sync(F);T.view.camera(1/60);T.view.stage.update(1/60,0);if(T.view.aura.big&&!q.includes(who))q.push(who)}}
         const k=q.join();localStorage.setItem('tt.hero','suren');T.title();return k}''',[a,c,st]); l=E(left); r=='0,1' and l==base or ok(f'{a} and {c}, {st}',False,(r,l,base)); n+=1
    ok('nine fights in six places: both last supers seen, and nothing left',not bad or not any(' and ' in q for q in bad),n)
    b.close(); b,pg=begin(p,640,360,reduced_motion='reduce'); E=pg.evaluate; E("()=>{TT.view.r.render=()=>{};Object.assign(TT.G,{mode:'cpu',p:['suren','tselmeg'],stage:'naadam',S:null});TT.opening(TT.fight)}")
    a=[q[1] for q in E(shots) if q[0]]; ok('reduced motion: short from the beginning',len(a)==2 and all(q<1.4 for q in a),a); b.close()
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
            b,pg=begin(p,W,H); pg.evaluate(OPEN,[id,d,st,False,'khuder' if id!='khuder' else 'tomor']); f=OUT+f'aura_{id}.jpg' if len(A)<3 else OUT+f'aura_{id}_{t}_{d}_{st}_{W}.jpg'; pic(pg,t).save(f,quality=93); print(f)
        if what in('super','quiet'):
            id=A[0]; b,pg=begin(p,640,360); fight(pg,id,st=A[1] if len(A)>1 else None); ims=[]
            for i in range(12):
                m,r=now(pg,(i>0)*6+1,'{y:-1,su:1}' if i==0 else '{}') if what=='super' else now(pg,25); ImageDraw.Draw(m).text((6,340),f'{id} {r}',fill='yellow'); ims.append(m)
            sheet(ims,4,OUT+f'aura_{what}_{id}.jpg')
        if what=='rules': rules(p); print('ERR',errs[:4],'BAD',bad); sys.exit(bool(errs or bad))
        if what=='sheet':
            b,pg=begin(p); ims=[]
            for id in (A or IDS+['dolgor','khaan']):
                set_up(pg,id,-1 if id in('tselmeg','salkhi','mangas') else 1); m=pic(pg,BEST[id]); m.save(OUT+f'aura_{id}.jpg',quality=94); ims.append(m.resize((640,360),Image.LANCZOS))
            if not A: sheet(ims,3,OUT+'aura_sheet.jpg',92)
        if what=='film':
            b,pg=begin(p); d=OUT+'aura_film'; subprocess.run(['rm','-rf',d]); os.makedirs(d); n=0
            for k,id in enumerate(IDS+['dolgor','khaan']):
                D=set_up(pg,id,1 if k%2==0 or id in('dolgor','khaan') else -1)
                for i in range(round(D*30)): pic(pg,(i+.5)/30).save(f'{d}/{n:05d}.jpg',quality=93); n+=1
            subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate','30','-i',d+'/%05d.jpg','-c:v','libx264','-crf','18','-preset','medium','-pix_fmt','yuv420p','-movflags','+faststart',OUT+'aura.mp4'],check=True); subprocess.run(['rm','-rf',d]); print(OUT+'aura.mp4',n,'frames')
        b.close()
    print('ERR',errs[:4])
