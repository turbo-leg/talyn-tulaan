# The choice of an arena (js/arena.js) and the VS moment (js/clash.js), in the real game with software rendering. Pictures: tests/out/arena_*.jpg
#   python3 tests/arena.py                      everything one can press, by keyboard, mouse, touch and gamepad; memory; what is left behind
#   python3 tests/arena.py pics [en|mn] [WxH]   every place, with the layout checked
#   python3 tests/arena.py hours [en|mn]        every hour of every place on one sheet
#   python3 tests/arena.py vs [en|mn] [WxH]     the VS moment as a contact sheet
#   python3 tests/arena.py cost                 what a place, an hour, a frame and the prints of the VS cost
from st3h import *
import sys
OUT=ROOT+'/tests/out/'; bad=[]
JS='''window.AR={
 /** seconds of the screen without waiting for them */
 adv(s,dt=1/60){for(let t=0;t<s-1e-6;t+=dt){TT.inp.pads(TT.nav);if(TT.G.screen!=='hud')TT.view.idleActors(dt);TT.tickCut(dt);TT.arenas.update(dt);TT.view.camera(dt);TT.view.stage.update(dt,TT.view.camT.x)}},
 open(p,mode='cpu',at){if(at!==undefined)localStorage.setItem('tt.arena',at);if(TT.cut){TT.cut.done=null;TT.endCut()}TT.title();TT.G.mode=mode;TT.G.p=p;TT.G.turn=1;TT.select();for(const _ of [0,1])document.querySelector('[data-a=go]').click();this.adv(1.2)}, // taken, and the second press does not wait for the show,
 S:()=>TT.arenas.state(),
 now(){const s=this.S(),V=TT.view,G=TT.G;return {screen:G.screen,id:s.id,hour:s.S?.hour[s.id],stage:V.stage.id,time:V.stage.hour,g:[G.stage,G.time||''],vs:s.clash.on,name:document.querySelector('#arena .say').textContent}},
 wait:()=>new Promise(r=>setTimeout(r,0)),
 light(){const S=TT.view.stage,u=S.u,c=x=>[x.r,x.g,x.b],o=[...c(S.key.color).map(v=>v*S.key.intensity),...c(S.hemi.color).map(v=>v*S.hemi.intensity),...c(S.scene.fog.color),S.scene.fog.near/40,S.scene.fog.far/100,...S.off.map(v=>v/4)];if(u.sky)o.push(...c(u.sky.a.value),...c(u.sky.b.value),...c(u.sky.c.value),...u.sky.sun.value.toArray(),...u.sky.k.value.toArray(),...c(u.gr.ga.value),...c(u.gs.b.value),+u.gsM.visible,...u.mt[1].userData.geo.attributes.color.array.slice(300,312));return o},
}'''
LAY='''()=>{const out=[],W=innerWidth,H=innerHeight,b=[...document.querySelectorAll('#arena button')].filter(e=>getComputedStyle(e).visibility!=='hidden'&&+getComputedStyle(e).opacity>.05).map(e=>[e.dataset.p||(e.dataset.h!==undefined?'hour '+e.dataset.h:e.className),e.getBoundingClientRect(),e]);
 for(const [n,q,e] of b){if(q.left<-1||q.right>W+1||q.top<-1||q.bottom>H+1)out.push('outside '+n);if(Math.min(q.width,q.height)<40)out.push('small '+n+' '+q.width.toFixed()+'x'+q.height.toFixed());if(e.matches('.go,.back')&&e.scrollWidth>e.clientWidth+1)out.push('clipped '+n)}
 for(const [n,q] of b)for(const [m,p] of b)if(n<m){const x=Math.min(q.right,p.right)-Math.max(q.left,p.left),y=Math.min(q.bottom,p.bottom)-Math.max(q.top,p.top),tile=!/hour|btn/.test(n+m);if(x>(tile?q.width*.2:3)&&y>3)out.push('overlap '+n+'/'+m+' '+x.toFixed()+'x'+y.toFixed())}
 const s=document.querySelector('#arena .say').getBoundingClientRect(),t=document.querySelector('#arena .tiles').getBoundingClientRect(),h=document.querySelector('#arena .hour').getBoundingClientRect();if(s.right>W)out.push('line too long');if(s.bottom>t.top+3)out.push('line on the tiles');if(h.width&&h.left<4)out.push('hour outside');return out}'''
def ck(n,ok,x=''): print('ok  ' if ok else 'BAD ',n,'' if ok else x,flush=True); ok or bad.append(n)
def start(p,W,H,lang='en',**k):
    b,pg=game(p,W,H,**({'has_touch':True,'is_mobile':True} if W<900 and 'has_touch' not in k else {}),**k); pg.on('pageerror',lambda e:errs.append(str(e))); pg.evaluate(JS)
    if lang=='mn': pg.evaluate("document.querySelector('#lang').onclick()")
    return b,pg
def grab(pg,sz=None): pg.evaluate("TT.view.render(1e-6)"); pg.wait_for_timeout(420); im=Image.open(io.BytesIO(pg.screenshot(type='jpeg',quality=91))); return im.resize(sz) if sz else im
def grid(ims,cols,f):
    w,h=ims[0].size; S=Image.new('RGB',(w*cols,h*((len(ims)+cols-1)//cols)))
    for i,im in enumerate(ims): S.paste(im,(i%cols*w,i//cols*h))
    S.save(OUT+f,quality=88); print(OUT+f)
PLACES="async()=>{const m=await import('./js/places.js');return Object.entries(m.ARENAS).map(([k,v])=>[k,v.hours,v.first])}"
def keys(pg):
    """everything that can be pressed. Nothing is drawn: only what is there"""
    J=pg.evaluate; J("()=>{TT.R=TT.view.render.bind(TT.view);TT.view.render=()=>{}}"); L=J(PLACES); now=lambda:J("AR.now()"); k=lambda x,s=.7:(pg.keyboard.press(x),J(f"AR.adv({s})"))
    P=['khuder','nomin']; ids=[l[0] for l in L]; sid=lambda s:'ger' if s=='home' else s
    # the first time: the home of the first fighter
    J("localStorage.removeItem('tt.arena')")
    for me,home in (('tomor','altai'),('mangas','waste'),('khuder','naadam')): J("p=>AR.open(p)",[me,'nomin']); n=now(); ck(f'first suggestion is the home of {me}',n['screen']=='arena' and n['id']==home==n['stage'],n)
    # keyboard: every place, every hour, there and back
    seen=set()
    for i,(pl,hours,first) in enumerate(L):
        n=now(); ok=n['id']==pl and n['stage']==sid(pl) and n['hour']==first==n['time'] and n['g']==[pl,first]; seen.add((pl,first))
        for _ in hours: k('ArrowUp',.6)
        ok&=now()['time']==hours[0]; q=[]
        for h in hours: n=now(); q.append(n['time']); ok&=n['time']==h==n['hour']==n['g'][1]; seen.add((pl,h)); k('ArrowDown',.6)
        ck(f'keyboard: {pl} {q}',ok,n); k('ArrowRight')
    n=now(); ck('after the last place come the bones',n['id']=='any' and n['name'],n); a=n['stage']; J("AR.adv(3)"); b=now()['stage']; ck('which turn the places over by themselves',a!=b,(a,b)); k('ArrowRight'); ck('and then the first place again',now()['id']==ids[0]); k('ArrowLeft'); k('ArrowLeft'); ck('to the left as well',now()['id']=='home')
    # fast fingers: only the last place is built
    J("()=>{const S=TT.view.stage,b=S.build.bind(S);AR.n=0;S.build=(i)=>{AR.n++;b(i)}}")
    for _ in range(5): k('ArrowLeft',.05)
    J("AR.adv(1)"); n=now(); ck('five quick presses build one place',J("AR.n")==1 and n['id']==ids[0]==n['stage'],(J("AR.n"),n)); J("()=>{delete TT.view.stage.build}")
    # the light turns smoothly and ends exactly where the place begins
    k('ArrowRight'); r=J("()=>{const L=()=>AR.light(),a=L(),O=[];TT.nav('up');for(let i=0;i<36;i++){AR.adv(1/60);O.push(L())}const z=O.at(-1),d=(p,q)=>Math.max(...p.map((v,i)=>Math.abs(v-q[i])));let m=0;for(let i=1;i<O.length;i++)m=Math.max(m,d(O[i],O[i-1]));const S=TT.view.stage,h=S.hour;S.set('orkhon','clear',{water:'river'});S.set('orkhon',h,{water:'river'});return [d(a,z),m,d(z,L()),d(a,O[0])]}"); ck('the hour turns within half a second, without a jump',r[0]>.3 and r[1]<.45*r[0] and r[2]<1e-4 and r[3]<.1*r[0],r)
    # mouse
    J("AR.open(['khuder','nomin'],'cpu','altai sunset')"); n=now(); ck('the last arena is remembered',(n['id'],n['time'])==('altai','sunset'),n)
    for pl,hours,first in L:
        pg.click(f'#arena [data-p={pl}]'); J("AR.adv(.8)"); ok=now()['stage']==sid(pl)
        for i in list(range(hours.index(now()['hour']),-1,-1))+list(range(len(hours))): pg.click(f"#arena [data-h='{hours[i]}']",force=True); J("AR.adv(.6)"); ok&=now()['time']==hours[i]
        ck(f'mouse: {pl} and its hours',ok,now())
    pg.click('#arena .back'); n=now(); ck('back: the second fighter is chosen again',n['screen']=='select' and J("[TT.G.turn,document.querySelector('#pickT').textContent]")==[1,'Choose the opponent'] and J("TT.view.aim")is None,n)
    # go: VS, then the opening in the chosen place, then the fight, and a rematch
    J("AR.open(['khuder','nomin'],'cpu','khuvsgul clear')"); pg.click('#arena .go'); n=now(); ck('go: VS',n['vs'] and n['screen']=='arena',n); t=J("()=>{let t=0;while(AR.S().clash.on&&t<3){AR.adv(1/60);t+=1/60;if(TT.G.screen==='cut'&&!AR.t0)AR.t0=t}return [t,AR.t0]}")
    t=J("async()=>{TT.title();AR.open(['khuder','nomin'],'cpu','khuvsgul clear');TT.G.auto=0;document.querySelector('#arena .go').click();const a=performance.now();while(AR.S().clash.on)await new Promise(r=>requestAnimationFrame(r));const d=(performance.now()-a)/1000;TT.G.auto=1;return d}"); ck(f'the VS is over after {t:.2f} s of the clock',t<=1.42,t)
    n=now(); l=J("()=>{TT.view.stage.look(null);return AR.light()}"); w=J("async()=>{const m=await import('./js/places.js'),S=TT.view.stage;S.set('naadam');S.at(m.where(TT.G));return AR.light()}"); ck('the opening is in the chosen place at the chosen hour',(n['screen'],n['stage'],n['time'])==('cut','khuvsgul','clear') and l==w,n)
    J("()=>{TT.endCut(true)}"); n=now(); ck('and so is the fight',(n['screen'],n['stage'],n['time'])==('hud','khuvsgul','clear'),n); J("TT.fight()"); n=now(); ck('a rematch keeps it',(n['screen'],n['stage'],n['time'])==('hud','khuvsgul','clear'),n)
    J("()=>{AR.open(['khuder','nomin'],'cpu','home cold')}"); k('Enter',.1); J("TT.arenas.nav('ok')"); J("TT.endCut(true)"); n=now(); ck('the ger: its walls are near, and the fight is in the wide one',(n['stage'],n['time'],J("TT.F.wall"))==('ger','cold',4.2),(n,J("TT.F.wall")))
    # one press ends the VS, and does nothing else
    for how in ('Enter','KeyU','Space','mouse'):
        J("AR.open(['tomor','nomin'],'two','waste noon')"); J("TT.G.auto=1"); k('Enter',.3); a=now(); pg.mouse.click(600,300) if how=='mouse' else pg.keyboard.press(how); pg.wait_for_timeout(60); n=now(); c=J("TT.cut?[TT.cut.i,TT.cut.busy]:0"); ck(f'{how} ends the VS and does not touch the opening',a['vs'] and not n['vs'] and n['screen']=='cut' and c==[0,False],(a,n,c))
    J("AR.open(['tomor','nomin'],'two','waste noon')"); k('Enter',.3); J("dispatchEvent(new KeyboardEvent('keydown',{code:'Enter',repeat:true}))"); ck('a held key does not',now()['vs'])
    J("AR.adv(.95-.3+.02)"); n=now(); pg.keyboard.press('Enter'); c=J("TT.cut?[TT.cut.i]:0"); ck('a press while the halves part does not skip the first line',c==[0],(n,c))
    # training has no VS
    J("AR.open(['tomor','nomin'],'train','altai night')"); k('Enter',.05); n=now(); ck('training: straight to the field',(n['screen'],n['vs'],n['stage'],n['time'])==('hud',False,'altai','night'),n)
    # the bones choose
    got=set()
    for i in range(12):
        J("AR.open(['tomor','nomin'],'cpu','any')"); a=now(); k('Enter',.55); b=now(); J("AR.adv(1.1)"); n=now(); got.add((n['g'][0])); ok=a['id']=='any' and b['screen']=='arena' and n['vs'] and n['stage']==sid(n['g'][0]) and n['time']==n['g'][1]
        if not ok: break
        TT=J("TT.arenas.nav('ok')")
    ck(f'random: it is shown and then it begins ({", ".join(sorted(got))})',ok and len(got)>2 and J("localStorage.getItem('tt.arena')")=='any',(a,b,n))
    # a gamepad
    J("()=>{const b=Array.from({length:17},()=>({pressed:false}));window.PAD={index:0,id:'x',mapping:'standard',connected:true,buttons:b,axes:[0,0,0,0]};navigator.getGamepads=()=>[PAD];AR.pad=(i,s=.7)=>{PAD.buttons[i].pressed=true;AR.adv(1/60);PAD.buttons[i].pressed=false;AR.adv(s)}}"); J("AR.open(['tomor','nomin'],'cpu','naadam morning')")
    ok=True
    for pl,hours,first in L:
        J("()=>{for(let i=0;i<5;i++)AR.pad(12,.5)}"); q=[]
        for h in hours: q.append(now()['time']); J("AR.pad(13,.5)")
        ok&=q==hours and now()['stage']==sid(pl); J("AR.pad(15)")
    ck('gamepad: every place and hour',ok and now()['id']=='any'); J("AR.pad(14)"); J("()=>{PAD.axes[0]=-1;AR.adv(.8);PAD.axes[0]=0;AR.adv(.1)}"); ck('and the stick',now()['id']=='waste',now()); J("AR.pad(0,.1)"); a=now()['vs']; J("AR.pad(2,.05)"); n=now(); ck('A begins, any other button ends the VS',a and not n['vs'] and n['screen']=='cut',(a,n)); J("AR.open(['tomor','nomin'],'cpu')"); J("AR.pad(1,.1)"); ck('B goes back',now()['screen']=='select'); J("navigator.getGamepads=()=>[]")
    # the story and the legend road do not know this screen, nor what an arena adds to a place
    r=J("()=>{TT.G.mode='arcade';TT.G.p=['khuder',null];TT.G.turn=0;TT.select();for(const _ of [0,1])document.querySelector('[data-a=go]').click();const a=TT.G.screen;TT.G.p=['khuder','tomor'];TT.G.stage='altai';TT.G.time='';TT.fight();const n=!!TT.view.stage.nine,w=TT.view.stage.wet;TT.title();TT.G.mode='story';TT.G.p=['tomor',null];TT.newStory();return [a,n,w,TT.G.screen,TT.view.stage.wet]}"); ck('legend road and story as before',r==['cut',False,None,'cut',None],r)
    # nothing left behind
    left="()=>{const V=TT.view;TT.title();V.camera(1/60);V.stage.update(0,0);return [V.scene.children.length,V.stage.g.children.length,V.cam.fov,!!V.aim,V.stage.wet||null,V.stage.nine,[...document.querySelectorAll('#arena canvas,#clash canvas')].reduce((s,c)=>s+c.width*c.height,0)<40,V.actors.filter(a=>a.look.flash.value>0).length,Math.round((TT.snd.mus?.gain.value??0)*0)]}"
    J("TT.title()"); a=J("()=>{TT.view.stage.set('naadam');return 0}"); a=J(left)
    for q in ("AR.adv(1)","TT.arenas.nav('right')","()=>{TT.arenas.nav('down');AR.adv(.1)}","()=>{TT.arenas.nav('ok');AR.adv(.4)}","()=>{TT.arenas.nav('ok');AR.adv(1.5)}"):
        J("AR.open(['salkhi','mangas'],'cpu','orkhon')"); J(q); b=J(left); ck('nothing left after '+q[:44],a==b,(a,b))
def memory(pg):
    """a hundred places and hours, drawn. js/stage.js and the shapes it shares are counted after the first round"""
    J=pg.evaluate; m="()=>{const i=TT.view.r.info;TT.view.render(1e-6);return [i.memory.geometries,i.memory.textures,i.programs.length]}"
    J("AR.open(['tomor','nomin'],'cpu','naadam')"); go="n=>{for(let i=0;i<n;i++){TT.arenas.nav(['right','down','down','up'][i%4]);AR.adv(.6,1/20);TT.view.render(1e-6)}}"; J(go,28); J(go,28); a=J(m); J(go,56); b=J(m); ck(f'no growth over two more rounds: shapes, textures, programs {a} {b}',all(y<=x+2 for x,y in zip(a,b)),(a,b))
    heap=lambda:(J("async()=>{for(let i=0;i<4;i++){gc?.();await new Promise(r=>setTimeout(r,60))}}") if J("typeof gc!=='undefined'") else 0,J("performance.memory?.usedJSHeapSize/1e6|0"))[1]; print('     heap MB',heap())
def touch(pg):
    J=pg.evaluate; J("()=>{TT.R=TT.view.render.bind(TT.view);TT.view.render=()=>{}}"); now=lambda:J("AR.now()"); J("AR.open(['khuder','nomin'],'cpu','naadam ')")
    for pl in ('orkhon','altai','khuvsgul','waste','home','any','naadam'): pg.tap(f'#arena [data-p={pl}]'); J("AR.adv(.8)"); ck('tap: '+pl,now()['id']==pl,now())
    pg.tap("#arena [data-h='sunset']"); J("AR.adv(.6)"); ck('tap on an hour',now()['time']=='sunset',now())
    sw="([a,b,c,d])=>{const e=document.querySelector('#arena'),f=(t,x,y)=>e.dispatchEvent(new PointerEvent(t,{clientX:x,clientY:y,bubbles:true}));f('pointerdown',a,b);f('pointerup',c,d);AR.adv(.8)}"
    J(sw,[300,300,180,310]); ck('a stroke to the left: the next place',now()['id']=='orkhon',now()); J(sw,[200,300,205,200]); ck('a stroke up: a later hour',now()['time']=='night',now())
    pg.tap('#arena .go'); J("AR.adv(.4)"); a=now()['vs']; pg.touchscreen.tap(200,200); pg.wait_for_timeout(400); n=now(); ck('a tap ends the VS and not the first line',a and not n['vs'] and n['screen']=='cut' and J("TT.cut.i")==0,(a,n)); J("AR.open(['khuder','nomin'],'cpu')"); pg.tap('#arena .back'); ck('back by touch',now()['screen']=='select')
def calm(pg):
    J=pg.evaluate; J("AR.open(['khuder','nomin'],'cpu','waste dusk')"); r=J("()=>{const p=()=>TT.view.cam.position.toArray().map(v=>+v.toFixed(3)).join();AR.adv(.1);const a=p(),x=TT.view.actors[0].px;AR.adv(4);return [a===p(),x===TT.view.actors[0].px,TT.view.calm]}"); ck('calm: no flight, and they stand there already',r==[True]*3,r)
    r=J("()=>{TT.arenas.nav('right');const o=[],W=document.querySelector('#arena .wipe'),C=document.querySelector('#arena .calm');let ink=0;for(let i=0;i<40;i++){AR.adv(1/60);o.push(+C.style.opacity);ink+=W.style.visibility==='visible'}return [ink,Math.max(...o),Math.max(...o.map((v,i)=>i?Math.abs(v-o[i-1]):0)),o.at(-1)]}"); ck('calm: a dissolve and no brush',r[0]==0 and r[1]==1 and r[2]<.12 and r[3]==0,r)
    r=J("()=>{TT.arenas.nav('ok');const c=document.querySelector('#clash'),o=[],m=[];for(let i=0;i<50;i++){AR.adv(1/60);o.push(+c.style.opacity);m.push(c.children[0].style.transform+c.children[0].style.filter)}return [Math.max(...o.map((v,i)=>i?Math.abs(v-o[i-1]):0)),o.at(-1),m.every(q=>!q)]}"); ck('calm: the VS comes up slowly and nothing moves',r[0]<.12 and r[1]==1 and r[2],r)
if __name__=='__main__':
    A=sys.argv[1:]; what=A[0] if A else 'all'; lang=next((a for a in A if a in('en','mn')),'en'); size=next((a for a in A if a[0].isdigit()),'1280x720'); W,H=map(int,size.split('x')); os.makedirs(OUT,exist_ok=True)
    with sync_playwright() as p:
        if what=='all':
            b,pg=start(p,1280,720); keys(pg); b.close(); b,pg=start(p,320,180,has_touch=False); memory(pg); b.close(); b,pg=start(p,390,844); touch(pg); b.close(); b,pg=start(p,640,360,reduced_motion='reduce',has_touch=False); calm(pg); b.close()
        if what in('pics','hours','vs','cost'): b,pg=start(p,W,H,lang); L=pg.evaluate(PLACES)
        if what=='pics':
            ims=[]
            for pl,hours,first in L+[('any',[''],'')]:
                pg.evaluate("a=>AR.open(['khuder','nomin'],'cpu',a)",f'{pl} {first}'.strip()); pg.evaluate("AR.adv(5,1/30)"); im=grab(pg); im.save(f'{OUT}arena_{pl}_{lang}_{size}.jpg',quality=91); ims.append(im); r=pg.evaluate(LAY); ck(f'layout {pl} {lang} {size}',not r,r)
            k=.5 if W>900 else 1; grid([i.resize((int(W*k),int(H*k))) for i in ims],7 if H>W else 3,f'arena_all_{lang}_{size}.jpg')
        if what=='hours':
            ims=[]
            for pl,hours,first in L:
                for h in hours: pg.evaluate("a=>AR.open(['khuder','nomin'],'cpu',a)",f'{pl} {h}'.strip()); pg.evaluate("AR.adv(6,1/30)"); ims.append(grab(pg,(640,360)))
            grid(ims,4,f'arena_hours_{lang}.jpg')
        if what=='vs':
            pg.evaluate("AR.open(['khuder','tomor'],'cpu','waste dusk')"); pg.evaluate("document.querySelector('#arena .go').click()"); t=0; ims=[]
            for s in(.05,.1,.15,.2167,.2667,.4,.7,1.0,1.0667,1.1,1.2,1.5): pg.evaluate('s=>AR.adv(s)',s-t); t=s; ims.append(grab(pg,(640,360) if W>H else (W//2,H//2)))
            grid(ims,4 if W>H else 6,f'arena_vs_{lang}_{size}.jpg')
            two=[]
            for q in(('khuder','nomin'),('tomor','tselmeg'),('salkhi','mangas'),('suren','erkhem'),('zairan','khuder'),('nomin','nomin'),('mangas','tomor'),('erkhem','salkhi'),('nomin','zairan'),('tselmeg','suren')): pg.evaluate("p=>AR.open(p,'cpu','waste dusk')",list(q)); pg.evaluate("()=>{document.querySelector('#arena .go').click();AR.adv(.7)}"); two.append(grab(pg,(640,360) if W>H else (W//2,H//2))); pg.evaluate("TT.title()")
            grid(two,2 if W>H else 5,f'arena_pairs_{lang}_{size}.jpg')
        if what=='cost':
            r=pg.evaluate('''async()=>{const ms=f=>{const t=performance.now();f();return +(performance.now()-t).toFixed(1)},V=TT.view,S=V.stage,m=await import('./js/places.js'),o={},gl=V.r.getContext(),px=new Uint8Array(4),done=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);AR.open(['khuder','nomin'],'cpu','waste');
             const G=TT.G;for(const k in m.ARENAS){G.stage=k;G.time=m.ARENAS[k].first;const plain={air:1};const a=ms(()=>S.set(k==='home'?'ger':k,G.time,plain));S.set('dummy'in m?'':'naadam');if(k==='naadam')S.set('waste');const b=ms(()=>S.at(m.where(G)));o['build '+k]=[a,b]}
             for(const k of ['right','right','right','right'])o['screen '+k+Object.keys(o).length]=(()=>{TT.arenas.nav(k);let t=0;for(let i=0;i<60;i++){t=Math.max(t,ms(()=>TT.arenas.update(1/60)))}return [t,+AR.S().S.cost.toFixed(1)]})();
             AR.adv(1);const T=[];TT.arenas.nav('left');AR.adv(1);TT.arenas.nav('down');for(let i=0;i<28;i++)T.push(ms(()=>TT.arenas.update(1/60)));o['hour: first step, then each step (max)']=[T[0],Math.max(...T.slice(1))];
             const U=[];for(let i=0;i<120;i++)U.push(ms(()=>TT.arenas.update(1/60)));o['one frame of the screen, max']=Math.max(...U);
             AR.open(['tomor','mangas'],'cpu','waste');const c=AR.S().clash;c.clear();const P=[];let n=0;while(!c.ready&&n++<200)P.push(ms(()=>c.prepare()));o['VS prints: slices, longest, sum']=[P.length,Math.max(...P),+P.reduce((a,b)=>a+b,0).toFixed(1)];c.play(()=>{});const Q=[];for(let i=0;i<50;i++)Q.push(ms(()=>c.update(1/60)));o['VS frame, max']=Math.max(...Q);return o}''')
            for k,v in r.items(): print(k,v)
        if what in('pics','hours','vs','cost'): b.close()
    print('errors',errs,'BAD',bad); sys.exit(1 if errs or bad else 0)
