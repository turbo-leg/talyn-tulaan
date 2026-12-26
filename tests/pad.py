# Gamepads in the real game (js/input.js, js/rumble.js, js/padart.js, the Gamepad page of the settings), with simulated ones that record their vibration.
#   python3 tests/pad.py             all checks
#   python3 tests/pad.py look        pictures in both languages, 1280x720 and 844x390: tests/out/pad_*.jpg
import sys
from g1 import *
errs=[]; bad=[]; OUT=ROOT+'/tests/out/'
def ok(n,v,x=''): print('ok  ' if v else 'FAIL',n,'' if v else x,flush=True); v or bad.append(n)
IDS=dict(xbox='Xbox 360 Controller (STANDARD GAMEPAD Vendor: 045e Product: 028e)',ps='DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)',nin='Pro Controller (STANDARD GAMEPAD Vendor: 057e Product: 2009)',any='Some Pad (STANDARD GAMEPAD Vendor: 1234)',raw='USB Gamepad (Vendor: 0810)')
PAD='''ids=>{window.BUZZ=[];window.PADS=ids.map((id,index)=>({index,id,mapping:/STANDARD/.test(id)?'standard':'',connected:true,axes:/STANDARD/.test(id)?[0,0,0,0]:[0,0,0,0,0,0,0,0,0,1.2857],buttons:Array.from({length:17},()=>({pressed:false,value:0})),
 vibrationActuator:{playEffect:(t,o)=>(BUZZ.push([index,o.duration,o.strongMagnitude,o.weakMagnitude,performance.now()]),Promise.resolve('complete'))}}));navigator.getGamepads=()=>PADS}'''
def plug(pg,*k): pg.evaluate(PAD,[IDS[q] for q in k])
def hold(pg,n,on,i=0): pg.evaluate("([i,n,on])=>{PADS[i].buttons[n]={pressed:on,value:+on}}",[i,n,on])
def press(pg,*ns,i=0):
    for n in ns: hold(pg,n,True,i); pg.wait_for_timeout(90); hold(pg,n,False,i); pg.wait_for_timeout(90)
def live(pg): pg.evaluate('TT.G.auto=0;TT.view.locked=1;TT.R??=TT.view.render;TT.view.render=()=>{}')
def lang(pg,l): pg.evaluate("l=>{if((document.documentElement.lang==='mn')!==(l==='mn'))document.querySelector('#lang').onclick()}",l)
def fight(pg,mode='cpu',a='khuder',b='nomin'): pg.evaluate("([m,a,b])=>{document.querySelector('#over').classList.remove('on');TT.G.mode=m;TT.G.p=[a,b];TT.G.stage='naadam';TT.fight();TT.F.phase='fight';TT.F.pt=0;TT.F.p[0].x=-.4;TT.F.p[1].x=.4}",[mode,a,b])
def checks(p):
    b,pg=game(p,844,390); pg.on('pageerror',lambda e:errs.append(str(e))); E=pg.evaluate; lang(pg,'en'); live(pg); plug(pg,'xbox')
    hot=lambda:E("document.querySelector('#over.on #sheet .hot')?.dataset.f||document.querySelector('#menu .hot')?.dataset.k"); sheet=lambda:E("document.querySelector('#sheet').innerHTML")
    # menus
    E("localStorage.setItem('tt.met','1');TT.title()"); a=hot(); E("window.MOVES=[];new MutationObserver(l=>l.forEach(()=>{const h=document.querySelector('#menu .hot')?.dataset.k;if(h&&h!==MOVES.at(-1)?.[0])MOVES.push([h,performance.now()])})).observe(document.querySelector('#menu'),{attributes:true,subtree:true,attributeFilter:['class']})")
    hold(pg,13,True); pg.wait_for_timeout(900); hold(pg,13,False); pg.wait_for_timeout(80); m=E('MOVES'); g=[round(y[1]-x[1]) for x,y in zip(m,m[1:])]; ok('title: a held direction walks along the menu',len(m)>=4 and 300<g[0]<480 and all(60<q<190 for q in g[1:]),(a,m,g))
    E("document.querySelector('#set').click()"); pg.wait_for_timeout(60); ok('settings show the shoulder buttons beside the tabs once a gamepad is used',E("document.querySelectorAll('.setT .lr').length")==2)
    t=lambda:E("document.querySelector('.setT [aria-pressed=true]').dataset.f"); t0=t(); press(pg,5); ok('RB: the next tab',t()=='tab:pad' and t0=='tab:keys',(t0,t())); press(pg,4,4); ok('LB: back, and around the end',t()=='tab:game',t()); press(pg,5,5); ok('and forward again',t()=='tab:pad',t())
    ok('focus is visible',E("(e=>!!e&&getComputedStyle(e).backgroundColor!=='rgba(0, 0, 0, 0)')(document.querySelector('#sheet .hot'))"))
    # the page itself
    E("document.querySelector('[data-f=\"rumble:soft\"]').click()"); n=E('BUZZ'); pg.wait_for_timeout(100); ok('choosing a strength lets it be felt at once',len(n)>=1 and 0<n[-1][2]<=.5,n); E("BUZZ.length=0;document.querySelector('[data-f=\"rumble:off\"]').click()"); pg.wait_for_timeout(150); ok('off: nothing',E('BUZZ.length')==0 and E("JSON.parse(localStorage.getItem('tt.settings')).rumble")=='off'); E("document.querySelector('[data-f=\"rumble:strong\"]').click()")
    hold(pg,2,True); E("PADS[0].axes=[.9,.02,0,0]"); pg.wait_for_timeout(120); ok('the picture lights up what is pressed, and the direction',E("[...document.querySelectorAll('.pd .on')].map(e=>e.dataset.n||e.dataset.d).join()")=='2,1,0',E("[...document.querySelectorAll('.pd .on')].map(e=>e.dataset.n||e.dataset.d).join()")); hold(pg,2,False); E("PADS[0].axes=[0,0,0,0]")
    E("document.querySelector('[data-f=test]').click()"); press(pg,0,1,2,3,4,5,8,13); ok('button test: nothing it presses leaves the page',t()=='tab:pad' and E("document.querySelectorAll('.pd .seen').length")==8,E("document.querySelectorAll('.pd .seen').length")); hold(pg,1,True); pg.wait_for_timeout(1300); ok('B held for a second ends it',not E("!!document.querySelector('[data-f=stop]')")); pg.wait_for_timeout(150); hold(pg,1,False); pg.wait_for_timeout(90); ok('and does not close the settings',t()=='tab:pad')
    E("PADS[0].axes=[.22,.1,0,0]"); pg.wait_for_timeout(1900); s=E("document.querySelector('.pd p').textContent"); ok('a stick that does not come back to the middle is named',s.startswith('The stick rests 24%'),s); E("PADS[0].axes=[0,0,0,0]")
    # the pictures
    for k,w in (('ps','✕'),('nin','B'),('any','bottom button'),('xbox','A')):
        plug(pg,k); press(pg,8); g=E("document.querySelector('[data-f=\"cap:p:lk\"] .pb')?.getAttribute('aria-label')"); ok('pictures change with the gamepad: '+k,g==w,g)
    pg.keyboard.press('ArrowDown'); pg.wait_for_timeout(60); ok('and the shoulder hints go when the keyboard is used',E("document.querySelectorAll('.setT .lr').length")==0); pg.keyboard.press('Escape')
    # Nintendo: the right button confirms
    plug(pg,'nin'); E('TT.title()'); press(pg,13); pg.wait_for_timeout(50); E("TT.title();document.querySelector('#set').click()"); press(pg,1); a=E("document.querySelector('#over').classList.contains('on')"); press(pg,0); ok('Nintendo: B below goes back',a and not E("document.querySelector('#over').classList.contains('on')"))
    # an unknown one
    plug(pg,'raw'); E("document.querySelector('#set').click()"); E("document.querySelector('[data-f=\"tab:pad\"]').click()"); press(pg,3); s=E("document.querySelector('.pd p').textContent"); ok('an unknown gamepad: it says so',s.startswith('The browser does not know'),s); E("document.querySelector('[data-f=assign]').click()"); pg.wait_for_timeout(700)
    for n in (2,1,3,0,4,5,6,7,8,9): press(pg,n)
    for v in (-1,1/7,5/7,-3/7): E("v=>PADS[0].axes[9]=v",v); pg.wait_for_timeout(90); E("PADS[0].axes[9]=1.2857"); pg.wait_for_timeout(90)
    r=E("JSON.parse(localStorage.getItem('tt.settings')).map.raw"); ok('assigned in fourteen presses, and saved',len(r)==1 and r[IDS['raw']]['0']=={'b':2} and r[IDS['raw']]['14']['h']==1,r); press(pg,1); ok('and now its right button goes back',not E("document.querySelector('#over').classList.contains('on')"))
    # vibration in a real fight, prompts and the rest
    plug(pg,'xbox'); press(pg,8); fight(pg,'train'); pg.wait_for_timeout(200); E('BUZZ.length=0')
    press(pg,3); pg.wait_for_timeout(700); n=E('BUZZ'); ok('a heavy punch that lands is felt',len(n)>=1 and max(q[2] for q in n)>=.3,n)
    E("TT.F.p[0].st=9;BUZZ.length=0"); press(pg,6); pg.wait_for_timeout(500); n=E('BUZZ'); ok('the wind comes up and passes',len(n)>=4 and n[2][3]>n[0][3] and n[2][3]>n[3][3],n)
    E("BUZZ.length=0;TT.F.p[0].meter=300;TT.F.p[0].x=-.4;TT.F.p[1].x=.4"); pg.wait_for_timeout(400); press(pg,7); pg.wait_for_timeout(600); n=E('BUZZ'); ok('a super starts from below',len(n)>=2 and n[0][2]<n[1][2],n); pg.wait_for_timeout(2500)
    pg.set_viewport_size(dict(width=1280,height=720)); pg.wait_for_timeout(300); ok('the bar of the training shows buttons, not letters',E("document.querySelectorAll('#trn kbd .pb').length")>5)
    E("TT.F.p[0].st=0"); fight(pg,'cpu'); E("BUZZ.length=0;TT.F.p[1].x=.5;for(let i=0;i<300&&!TT.F.p[0].combo&&TT.F.p[0].hp===TT.F.p[0].hp0;i++)TT.tick()"); h=E("TT.F.p[0].hp<TT.F.p[0].hp0"); n=E('BUZZ'); ok('blows of the computer are felt by the player',not h or max([q[2] for q in n]+[0])>=.38,n)
    E("BUZZ.length=0;TT.pause()"); pg.wait_for_timeout(400); k=E('BUZZ.length'); pg.wait_for_timeout(500); ok('in the pause menu nothing hums',E('BUZZ.length')==k)
    pg.keyboard.press('Escape'); pg.keyboard.press('KeyU'); E('BUZZ.length=0'); fight(pg,'train'); pg.keyboard.press('KeyI'); pg.wait_for_timeout(700); ok('with the keyboard in the hands the gamepad on the table is quiet',E('BUZZ.length')==0,E('BUZZ'))
    plug(pg,'xbox','ps'); fight(pg,'two'); pg.wait_for_timeout(100); press(pg,8,i=0); press(pg,8,i=1); E('BUZZ.length=0'); press(pg,3,i=0); pg.wait_for_timeout(600); n=E('BUZZ'); f=lambda i:sum(q[1]*(2*q[2]+q[3]) for q in n if q[0]==i); ok('two players: each their own, and the one who is hit feels more',f(1)>f(0)>0,n)
    E("document.querySelector('#over').classList.remove('on');dispatchEvent(Object.assign(new Event('gamepaddisconnected'),{gamepad:{index:5}}))"); a=E("document.querySelector('#over').classList.contains('on')"); E("dispatchEvent(Object.assign(new Event('gamepaddisconnected'),{gamepad:{index:1}}))"); ok('a gamepad nobody plays with may fall asleep; one in use pauses',not a and E("document.querySelector('#over').classList.contains('on')")); pg.keyboard.press('Escape')
    # how old is what the fight reads?
    plug(pg,'xbox'); press(pg,8); fight(pg,'train'); pg.wait_for_timeout(200)
    r=E("""async()=>{const F=TT.F,g=navigator.getGamepads,s=F.step;let t=0;const age=[],late=[];navigator.getGamepads=()=>{t=performance.now();return PADS};F.step=function(i){age.push(performance.now()-t);return s.call(this,i)};
      for(let k=0;k<25;k++){await new Promise(r=>setTimeout(r,70+k*3));const n=F.t;PADS[0].buttons[2]={pressed:true};const a=performance.now();while(!(F.p[0].press.lp>=n))await new Promise(r=>setTimeout(r));late.push(performance.now()-a);PADS[0].buttons[2]={pressed:false}}
      navigator.getGamepads=g;F.step=s;const m=l=>[l.reduce((x,y)=>x+y,0)/l.length,Math.max(...l)].map(v=>+v.toFixed(2));return [m(age),m(late)]}"""); print('     age of the reading when the step begins, ms (mean, worst):',r[0],' from the press to the step that has it:',r[1]); ok('pads are read right before each step',r[0][0]<2,r)
    print('ERR',errs[:4],'BAD',bad); b.close()
def look(p):
    os.makedirs(OUT,exist_ok=True)
    for w,h in ((1280,720),(844,390)):
        b,pg=game(p,w,h); pg.on('pageerror',lambda e:errs.append(str(e))); E=pg.evaluate; E("localStorage.setItem('tt.met','1')")
        shot=lambda n:pg.screenshot(path=f'{OUT}pad_{n}_{w}.jpg',type='jpeg',quality=92,timeout=150000)
        def dev(k): plug(pg,k); E("()=>{PADS[0].buttons[8].pressed=true;TT.inp.pads(()=>{});PADS[0].buttons[8].pressed=false;TT.inp.pads(()=>{})}")
        for l in ('en','mn'):
            lang(pg,l); dev('xbox'); E("TT.title();document.querySelector('#set').click()"); E("document.querySelector('[data-f=\"tab:pad\"]').click()")
            hold(pg,2,True); hold(pg,5,True); E("PADS[0].axes=[.7,-.6,0,0]"); pg.wait_for_timeout(200); shot('set_'+l); hold(pg,2,False); hold(pg,5,False); E("PADS[0].axes=[0,0,0,0]"); E("document.querySelector('#sheet').scrollTop=9e9"); pg.wait_for_timeout(60); shot('set2_'+l); E("document.querySelector('#sheet').scrollTop=0")
            for k in ('ps','nin','any'):
                if l=='mn' and k!='ps': continue
                dev(k); E("TT.G.sheet()"); pg.wait_for_timeout(120); shot(f'set_{l}_{k}')
            dev('raw'); E("TT.G.sheet()"); E("document.querySelector('[data-f=assign]').click()"); pg.wait_for_timeout(700); shot('assign_'+l); E("document.querySelector('[data-f=stop]').click();document.querySelector('[data-f=back]').click()")
            dev('ps' if l=='mn' else 'xbox'); E("TT.moves('suren')"); pg.wait_for_timeout(60); shot('moves_'+l); E("document.querySelector('#over').classList.remove('on')")
            E("TT.G.mode='two';TT.G.p=['khuder','nomin'];TT.G.turn=0;TT.select()"); E("const r=TT.view.r,R=r.render;r.render=()=>{};for(let i=0;i<50;i++)TT.view.own(1/60);r.render=R;TT.view.own(1e-6)"); pg.wait_for_timeout(300); shot('select_'+l)
            fight(pg,'train'); E("for(let i=0;i<30;i++)TT.tick()"); snap(pg,f'{OUT}pad_train_{l}_{w}.jpg',20)
        b.close()
    print('ERR',errs[:4])
with sync_playwright() as p:
    if sys.argv[1:]==['look']: look(p)
    else: checks(p)
sys.exit(1 if errs or bad else 0)
