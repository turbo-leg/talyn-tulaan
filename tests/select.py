# Choosing the fighters (js/select.js), in the real game with software rendering. Pictures: tests/out/sel_*.jpg
#   python3 tests/select.py press            keyboard, mouse, touch, gamepad, two players, the ankle bone, back, every mode, nothing left behind
#   python3 tests/select.py fit [WxH ...]    every fighter in both languages: the words fit, and no figure stands on them
#   python3 tests/select.py look <WxH> <en|mn> [ids]   one picture of everybody, chosen and taken
#   python3 tests/select.py film <id> <id>   contact sheets: one change and one lock-in, a sixtieth at a time; with a third word: the way into the arena
#   python3 tests/select.py calm             without shake and flashes
from g1 import *
from PIL import Image
import io, sys, os
OUT=ROOT+'/tests/out/'; IDS=['khuder','nomin','tomor','tselmeg','salkhi','suren','erkhem','zairan','mangas']; errs=[]; bad=[]
def ok(n,v,x=''): print('ok  ' if v else 'FAIL',n,x if not v or x!='' else '',flush=True); v or bad.append(n)
def lang(pg,l): pg.evaluate("l=>{if((document.documentElement.lang==='mn')!==(l==='mn'))document.querySelector('#lang').onclick()}",l)
def go(pg,mode,a,b,turn=0): pg.evaluate("([m,a,b,t])=>{TT.title();Object.assign(TT.G,{mode:m,p:[a,b],turn:t});TT.select()}",[mode,a,b,turn])
# steps of a sixtieth; only the last one is drawn
def adv(pg,s): pg.evaluate("s=>{const n=Math.max(1,Math.round(s*60)),r=TT.view.r,R=r.render;for(let i=0;i<n&&TT.view.own;i++){r.render=i<n-1?()=>{}:R;TT.view.own(1/60)}r.render=R}",s)
def grab(pg,sz=None): pg.wait_for_timeout(330); pg.evaluate("TT.view.own?.(1e-6)"); im=Image.open(io.BytesIO(pg.screenshot(type='jpeg',quality=92))).copy(); return im.resize(sz) if sz else im
def grid(ims,cols,f):
    w,h=ims[0].size; S=Image.new('RGB',(w*cols,h*((len(ims)+cols-1)//cols)))
    for i,im in enumerate(ims): S.paste(im,(i%cols*w,i//cols*h))
    S.save(f,quality=88); print(f)
def start(p,W=1280,H=720,**k):
    b,pg=game(p,W,H,**k); pg.on('pageerror',lambda e:errs.append(str(e))); return b,pg
# where the words are, where the ink ends, where the letters of the name stand, and how much of the figure lies on the words
FIT='''i=>{const S=TT.sel.S[i],w=document.querySelector('#w'+i),H=innerHeight,W=innerWidth,dock=document.querySelector('#dock').getBoundingClientRect().top,out=[],sl=S.slot;
 const K=[...w.children].filter(e=>!e.matches('.f-nm,.f-ln')||(e.matches('.f-ln')&&S.locked)).filter(e=>getComputedStyle(e).visibility!=='hidden'&&getComputedStyle(e).display!=='none'),R=K.flatMap(e=>{const o=[...e.querySelectorAll('u,kbd')].map(q=>q.getBoundingClientRect()),t=document.createTreeWalker(e,4);while(t.nextNode()){const g=document.createRange();g.selectNodeContents(t.currentNode);o.push(...g.getClientRects())}return o});
 const B={l:Math.min(...R.map(r=>r.left)),r:Math.max(...R.map(r=>r.right)),t:Math.min(...R.map(r=>r.top)),b:Math.max(...R.map(r=>r.bottom))};
 if(B.l<0||B.r>W+1||B.t<0)out.push('outside '+[B.l,B.r,B.t].map(Math.round));if(B.b>dock+2)out.push('under the row by '+Math.round(B.b-dock));
 const rt=S.rt[S.flip],px=new Uint8Array(rt.width*rt.height*4);TT.view.r.readRenderTargetPixels(rt,0,0,rt.width,rt.height,px);let on=0,n=0;
 const x0=sl.f[0]-S.wide/2;for(const r of R)for(let y=r.top;y<r.bottom;y+=3)for(let x=r.left;x<r.right;x+=3){const u=(x/H-x0)/S.wide,v=1-y/H;n++;if(sl.floor&&y/H>sl.floor+.03)continue;if(u>0&&u<1&&v>0&&v<1&&px[(Math.floor(v*rt.height)*rt.width+Math.floor(u*rt.width))*4+3]>40)on++}
 return [out,on/n]}'''
def fit(p,sizes):
    for size in sizes:
        W,H=map(int,size.split('x')); b,pg=start(p,W,H); pg.add_style_tag(content='.who,.who>*{animation:none!important;transition:none!important}')
        for l in ('mn','en'):
            lang(pg,l); worst=0
            for mode,turn in (('arcade',0),('cpu',0),('cpu',1),('two',0)):
                go(pg,mode,'nomin' if mode!='two' else 'khuder','khuder',turn)
                for a in IDS[1:]+IDS[:1]:
                    pg.evaluate("([a,t])=>TT.sel.pick(a,t)",[a,turn]); mode=='two' and pg.evaluate("a=>TT.sel.pick(a,1)",a); adv(pg,.8); o,c=pg.evaluate(FIT,turn); worst=max(worst,c)
                    if o or c>.08: ok(f'{size} {l} {mode} {turn} {a}',False,(o,f'{c:.0%} of the words covered'))
                    if mode=='two': o,c=pg.evaluate(FIT,1); worst=max(worst,c); (o or c>.08) and ok(f'{size} {l} two, right side {a}',False,(o,f'{c:.0%}'))
            ok(f'{size} {l}: everybody fits',True,f'at most {worst:.0%} covered')
        b.close()
PAD="()=>{const b=Array.from({length:17},()=>({pressed:false}));window.PADS=[0,1].map(i=>({index:i,id:'x',mapping:'standard',connected:true,buttons:b.map(()=>({pressed:false})),axes:[0,0,0,0]}));navigator.getGamepads=()=>PADS}"
def press(p):
    b,pg=start(p,640,360,has_touch=True); E=pg.evaluate
    st=lambda:E("()=>({s:TT.G.screen,t:TT.G.turn,p:TT.G.p.join(),a:TT.sel.S[0].id,b:TT.sel.S[1].id,la:TT.sel.S[0].locked,lb:TT.sel.S[1].locked,busy:TT.sel.busy,on:TT.sel.on})")
    k=lambda c,n=1:[(pg.keyboard.press(c),pg.wait_for_timeout(40)) for _ in range(n)]
    clean="()=>{const V=TT.view;V.camera(1/60);const s=new THREE_V();V.r.getSize(s);return [V.scene.children.length,V.actors.length,s.x+'x'+s.y,V.r.getRenderTarget()===null,!V.own,V.r.getClearAlpha(),!!TT.sel.raw,TT.sel.S.map(q=>!!q.rt).join(),document.querySelector('#grid').children.length]}"
    E("async()=>{window.THREE_V=(await import('three')).Vector2}"); lang(pg,'en'); E("()=>{TT.title()}"); base=E(clean)
    # nothing needs to be drawn for this, so it runs at full speed: only the clock and the buttons
    E("()=>{const r=TT.view.r;window.R0=r.render;r.render=()=>{};TT.G.auto=0}")
    wait=lambda f,t=4000:pg.wait_for_function(f,timeout=t)
    go(pg,'cpu','khuder','nomin'); seen=[]
    for i in range(10): seen.append(st()['a']); k('ArrowRight')
    ok('keyboard: everybody and the bone, and round again',seen==IDS+['shagai'] and st()['a']=='khuder',seen)
    k('ArrowLeft',2); ok('and back',st()['a']=='mangas'); ok('the bone never becomes a fighter',st()['p']=='mangas,nomin',st()['p'])
    E("dispatchEvent(new KeyboardEvent('keydown',{code:'ArrowRight',repeat:true}))"); ok('a held key does nothing',st()['a']=='mangas')
    k('ArrowUp'); lv=E('TT.G.level'); k('ArrowDown'); ok('up and down: difficulty',E('TT.G.level')!=lv)
    t=E("async()=>{const t=performance.now();TT.nav('ok');while(TT.G.turn===0&&performance.now()-t<4000)await new Promise(requestAnimationFrame);return performance.now()-t}"); s=st(); ok('taken, and the turn passes by itself within 1.2 s',s['t']==1 and s['la'] and s['b']=='nomin' and t<1250,round(t))
    k('ArrowLeft'); k('Escape'); s=st(); ok('back: the first one again',s['t']==0 and not s['la'] and s['b']=='?' and s['a']=='mangas',s); k('Enter'); k('Escape'); ok('back while he shows himself',not st()['la'] and st()['t']==0)
    k('Enter',2); s=st(); ok('a second press skips, and takes nobody',s['t']==1 and not s['lb'],s); k('Escape',2); ok('back out: title',st()['s']=='title')
    for m,end in (('cpu','arena'),('two','arena'),('train','arena'),('arcade','cut'),('story','cut')):
        go(pg,m,'tomor','suren' if m in('cpu','two','train') else None); k('Enter'); k('Enter')
        if m in ('cpu','train','two'): ok(m+': still here with one of them ready',st()['s']=='select'); k('Enter'); k('Enter'); wait("TT.G.screen!=='select'")
        s=st(); ok(f'{m}: goes on to {end}',s['s']==end and s['p'].startswith('tomor'),s); 
        if end=='arena':
            a=E("[TT.view.actors.map(a=>a.id).join(),TT.view.own===null,TT.sel.on]"); ok(m+': both of them stand there as ordinary actors',a==['tomor,suren',True,False],a); pg.wait_for_timeout(500); k('Escape'); s=st(); ok(m+': and back: both choices kept, the second one is open',s['s']=='select' and s['a']=='tomor' and s['b']=='suren' and s['la'] and not s['lb'] and E('TT.G.turn')==1,s)
            k('Enter',2); wait("TT.G.screen==='arena'"); pg.wait_for_timeout(500); k('Enter',2); wait("/cut|hud/.test(TT.G.screen)"); ok(m+': on to the fight',st()['s']==('hud' if m=='train' else 'cut'),st()['s'])
        E("()=>{TT.G.path=null;if(TT.cut){TT.cut.done=null;TT.endCut()}TT.title()}")
    # arena sends us back
    go(pg,'cpu','erkhem','zairan',1); s=st(); ok('back from the next screen: the second one is open',s['la'] and not s['lb'] and s['b']=='zairan',s)
    # mouse
    go(pg,'arcade','khuder',None); pg.mouse.move(5,5); got=[]
    for i in IDS:
        r=pg.locator(f'#grid [data-id={i}]').bounding_box(); pg.mouse.move(r['x']+r['width']/2-3,r['y']+r['height']*.6); pg.mouse.move(r['x']+r['width']/2,r['y']+r['height']*.6); pg.wait_for_timeout(110); got.append(st()['a'])
    ok('mouse: looking at somebody shows them',got==IDS,got); pg.mouse.down(); pg.mouse.up(); ok('and a click takes them',st()['la'] and st()['a']=='mangas')
    go(pg,'cpu','khuder','nomin'); r=pg.locator('#opts [data-a=go]').bounding_box(); pg.mouse.move(r['x']+r['width']/2,r['y']+r['height']/2); pg.mouse.down(); pg.mouse.up(); ok('mouse: the button takes them, too',st()['la']); pg.click('#opts [data-a=back]'); ok('and back',not st()['la'] and st()['s']=='select'); lv=E('TT.G.level'); pg.click('#opts [data-a=level]'); ok('difficulty',E('TT.G.level')==(lv+1)%3)
    # a finger
    go(pg,'cpu','khuder','nomin'); tap=lambda i:(lambda r:pg.touchscreen.tap(r['x']+r['width']/2,r['y']+r['height']*.6))(pg.locator(f'#grid [data-id={i}]').bounding_box()); okt=True
    for i in IDS[1:]: tap(i); okt=okt and st()['a']==i and not st()['la']
    ok('finger: the first touch chooses',okt); tap('mangas'); ok('the second one takes',st()['la']); tap('nomin'); s=st(); ok('a touch on somebody else goes on and chooses for the other side',s['t']==1 and s['b']=='nomin' and not s['lb'],s)
    # gamepad
    E(PAD); btn=lambda i,n:(E("([i,n])=>PADS[i].buttons[n].pressed=true",[i,n]),pg.wait_for_timeout(60),E("([i,n])=>PADS[i].buttons[n].pressed=false",[i,n]),pg.wait_for_timeout(60))
    go(pg,'arcade','khuder',None); got=[]
    for i in range(10): got.append(st()['a']); btn(0,15)
    ok('gamepad: everybody',got==IDS+['shagai'],got); E("PADS[0].buttons[0].pressed=true"); pg.wait_for_timeout(200); ok('a held button takes once',st()['la'] and st()['s']=='select'); E("PADS[0].buttons[0].pressed=false"); pg.wait_for_timeout(60); btn(0,1); ok('B: back',not st()['la'])
    # two players at once
    go(pg,'two','khuder','nomin'); k('KeyD',2); k('ArrowLeft'); s=st(); ok('two on one keyboard, each their own',s['a']=='tomor' and s['b']=='khuder',s); k('ArrowRight',2); s=st(); m=E("(e=>[e.classList.contains('p1'),e.classList.contains('p2'),getComputedStyle(e.querySelector('.m1')).display,getComputedStyle(e.querySelector('.m2')).display])(document.querySelector('#grid [data-id=tomor]'))"); ok('both on one fighter: two marks, two bodies',m==[True,True,'block','block'] and E("TT.sel.S[0].C!==TT.sel.S[1].C"),m)
    k('KeyI'); s=st(); ok('the right one is ready first',s['lb'] and not s['la'],s); k('ArrowRight'); ok('now all keys belong to the left one',st()['a']=='tselmeg'); k('KeyR'); wait("TT.G.screen==='arena'"); ok('both ready: on',st()['p']=='tselmeg,tomor',st()['p'])
    go(pg,'two','khuder','nomin'); btn(0,15); btn(1,14); s=st(); ok('two gamepads',s['a']=='nomin' and s['b']=='khuder',s); btn(1,0); btn(0,0); s=st(); ok('both take',s['la'] and s['lb'] or s['s']=='arena',s); E("navigator.getGamepads=()=>[]")
    go(pg,'two','khuder','nomin'); k('KeyS'); ok('down: the button for the keys',E("!!document.querySelector('#opts [data-a=keys].hot')")); k('KeyR'); ok('opens the settings',E("document.querySelector('#over').classList.contains('on')")); k('Escape'); k('Escape'); ok('and we are still here',st()['s']=='select' or st()['s']=='title',st()['s'])
    # the bone
    go(pg,'story','khuder',None); ok('story: the Mangas is not to be had',E("!document.querySelector('#grid [data-id=mangas]')")); lots=set()
    for i in range(8):
        E("TT.setPick('shagai')"); k('Enter'); E("TT.sel.roll!==null") or bad.append('no throw'); wait('!TT.sel.roll'); s=st(); lots.add(s['a']); (s['a'] in IDS and s['a']!='mangas' and not s['la'] and s['p'].split(',')[0]==s['a']) or bad.append(('bone',s))
    ok('the bone falls on somebody, and they can still say no',len(lots)>2,lots); E("TT.setPick('shagai')"); k('Enter',2); ok('a second press stops it at once',st()['a'] in IDS and not st()['la'])
    # language and window while we are here
    E("TT.setPick('nomin')"); pg.click('#lang') if pg.locator('#lang').is_visible() else E("document.querySelector('#lang').onclick()"); ok('Mongolian at once',E("document.querySelector('#pickT').textContent")=='Дүрээ сонго' and 'Номин' in E("document.querySelector('#w0').textContent")); lang(pg,'en')
    lab=E("[...document.querySelectorAll('#grid button')].every(b=>b.getAttribute('aria-label')&&b.hasAttribute('aria-pressed'))"); ok('labels',lab); E("document.querySelector('#grid button').focus()"); pg.keyboard.press('Tab'); f=E("document.activeElement.dataset.id"); ok('Tab goes along the row',f=='nomin',f)
    # minutes of browsing
    E("()=>{TT.G.auto=1;TT.view.r.render=R0}"); go(pg,'two','khuder','nomin'); E("()=>{for(const id of [...Object.keys(TT.sel.pic)])for(const i of [0,1]){TT.sel.pick(id,i);TT.view.own(1/60)}}")
    cnt="()=>{const m=TT.view.r.info;return [m.memory.geometries,m.memory.textures,m.programs.length,Object.keys(TT.sel.cast).length]}"; E("()=>{for(let k=0;k<18;k++){TT.sel.pick(TT.sel.list[k%9],0);TT.sel.pick(TT.sel.list[k%9],1);TT.view.own(1/60)}}"); m0=E(cnt)
    E("()=>{const r=TT.view.r,R=r.render;let n=0;for(let k=0;k<1200;k++){if(k%40)r.render=()=>{};else r.render=R;TT.sel.pick(TT.sel.list[(k*7)%10],k%2);TT.view.own(1/60);if(k%31===0&&TT.sel.S[0].id!=='shagai'){TT.sel.lock(0);TT.view.own(.1);TT.view.own(.1);TT.sel.free(TT.sel.S[0])}}r.render=R}"); m1=E(cnt); ok('1200 changes: nothing grows',m0==m1,(m0,m1))
    E("()=>{TT.sel.pick('tomor',0);TT.sel.pick('khuder',1);TT.view.own(1/60);TT.sel.lock(0);TT.view.own(1/60)}"); E("TT.title()"); l=E(clean); ok('nothing is left behind',l==base,(l,base)); b.close()
def firsttime(p):
    # is anything built the first time that somebody is looked at?
    b,pg=start(p,640,360); n=pg.evaluate('''()=>{Object.assign(TT.G,{mode:'two',p:['khuder','nomin'],turn:0});TT.select();for(let i=0;i<3;i++)TT.view.own(1/60);const I=TT.view.r.info,P=new Set(I.programs),T0=I.memory.textures,t=[];
 for(const id of TT.sel.list){const a=performance.now();TT.sel.pick(id,0);t.push(+(performance.now()-a).toFixed(1));TT.view.own(1/60);if(id==='shagai')continue;TT.sel.lock(0);for(let i=0;i<9;i++)TT.view.own(.1);TT.sel.free(TT.sel.S[0])}
 return [P.size,I.programs.length,t,I.programs.filter(q=>!P.has(q)).map(q=>q.name+' '+q.cacheKey.slice(0,60)),T0,I.memory.textures]}'''); ok('no shader is built while browsing',n[0]==n[1],n[3]); print('     textures',n[4:]); print('     a change costs (ms of script)',n[2]); b.close()
if __name__=='__main__':
    what=sys.argv[1] if len(sys.argv)>1 else 'press'; A=sys.argv[2:]; os.makedirs(OUT,exist_ok=True)
    with sync_playwright() as p:
        if what=='press': press(p); firsttime(p)
        if what=='fit': fit(p,A or ['1280x720','1920x1080','844x390','390x844'])
        if what=='look':
            size,l=(A+['1280x720','mn'][len(A):])[:2]; W,H=map(int,size.split('x')); b,pg=start(p,W,H); lang(pg,l); ims=[]
            for a in A[2:] or IDS:
                go(pg,'arcade',a,None); adv(pg,1.4); im=grab(pg); im.save(f'{OUT}sel_{a}_{l}_{size}.jpg',quality=92); ims.append(im); pg.evaluate("TT.sel.lock()"); adv(pg,.62); im=grab(pg); im.save(f'{OUT}sel_{a}_{l}_{size}_taken.jpg',quality=92); ims.append(im)
            for n,(m,a,c,t,js) in enumerate((('cpu','tomor','nomin',0,''),('cpu','khuder','mangas',1,''),('cpu','salkhi','suren',1,'TT.sel.lock()'),('two','tselmeg','erkhem',0,''),('two','zairan','zairan',0,''))):
                go(pg,m,a,c,t); adv(pg,1.4); js and (pg.evaluate(js),adv(pg,.62)); im=grab(pg); im.save(f'{OUT}sel_split{n}_{l}_{size}.jpg',quality=92); ims.append(im)
            k=.5 if W>H else .6; grid([i.resize((int(W*k),int(H*k))) for i in ims],4 if W>H else 8,f'{OUT}sel_all_{l}_{size}.jpg'); b.close()
        if what in ('film','calm'):
            a,c=(A+['khuder','tomor'][len(A):])[:2]; b,pg=start(p,960,540,**({'reduced_motion':'reduce'} if what=='calm' else {})); lang(pg,'mn'); pg.add_style_tag(content='.who>*,#grid *{animation:none!important;transition:none!important}'); go(pg,'cpu',a,'nomin'); adv(pg,1.2); pg.evaluate("i=>TT.sel.pick(i)",c)
            def reel(n,step):
                ims=[]
                for i in range(n): adv(pg,step/60); pg.wait_for_timeout(30); ims.append(Image.open(io.BytesIO(pg.screenshot(type='jpeg',quality=88))).copy().resize((480,270)))
                return ims
            if what=='film' and len(A)>2: # from the second lock-in into the arena
                go(pg,'cpu',a,c,1); adv(pg,1); pg.evaluate("()=>{TT.sel.lock();TT.sel.t0=0}"); adv(pg,1); ims=[]
                for i in range(20): pg.evaluate("()=>{TT.view.idleActors(1/60);TT.arenas.update(1/60);TT.view.render(1/60)}"); pg.wait_for_timeout(30); ims.append(Image.open(io.BytesIO(pg.screenshot(type='jpeg',quality=88))).copy().resize((480,270)))
                grid(ims,4,f'{OUT}sel_to_arena.jpg'); b.close(); print('errors',errs,'BAD',bad); sys.exit(1 if errs else 0)
            grid(reel(16,1),4,f'{OUT}sel_{what}_change_{a}_{c}.jpg'); adv(pg,1); pg.evaluate("TT.sel.lock()"); grid(reel(20,4),4,f'{OUT}sel_{what}_lock_{c}.jpg'); b.close()
    print('errors',errs,'BAD',bad); sys.exit(1 if errs or bad else 0)
