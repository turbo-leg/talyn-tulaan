# The winner's move and the poster (js/victory.js), in the real game with software rendering. Pictures: tests/out/vic_*.jpg
#   python3 tests/victory.py posters [en|mn] [WxH] [ids]   every poster at one size; one picture each, and a sheet
#   python3 tests/victory.py move <id> [stage]             a contact sheet of the move, the poster and the results
#   python3 tests/victory.py press                         presses: one to the poster, one to the results, never one from a held button; demo; nothing left behind
#   python3 tests/victory.py calm                          without shake and flashes: a dissolve
from outcome import *
import sys
IDS=['tomor','khuder','nomin','tselmeg','salkhi','mangas','suren','erkhem','zairan','dolgor']; OUT=ROOT+'/tests/out/'
FOE={'nomin':'tomor','salkhi':'khuder'}; PLACE={'tomor':'naadam','khuder':'orkhon','nomin':'khuvsgul','tselmeg':'orkhon','salkhi':'altai','mangas':'waste','suren':'altai','erkhem':'naadam','zairan':'khuvsgul','dolgor':'home'}
def begin(pg,a,b,stage,w=0,o=''):
    p1,p2=(b,a) if w else (a,b); pg.evaluate(f"ST.start('{p1}','{p2}',{w},{{stage:'{stage}'{o}}})")
    return pg.evaluate("()=>{let n=0;while(TT.G.screen==='hud'&&n++<900)ST.adv(1/60);return n}")
def upto(pg,f): pg.evaluate("f=>{const v=TT.out.vic;while(v.r&&!v.r.still&&v.r.f<f)v.step();TT.view.camera(1/60);TT.view.stage.update(1/60,TT.view.camT.x)}",f)
def grab(pg,sz=None): im=Image.open(io.BytesIO(pg.screenshot(type='jpeg',quality=92))); return im.resize(sz) if sz else im
def poster(pg): ms=pg.evaluate("()=>{const t=performance.now();TT.out.res.still||TT.out.go('poster');const d=performance.now()-t;for(let i=0;i<40;i++)TT.out.update(1/60);return d}"); pg.wait_for_timeout(300); return ms
def leave(pg): pg.evaluate("TT.title()")
if __name__=='__main__':
    what=sys.argv[1]; A=sys.argv[2:]; os.makedirs(OUT,exist_ok=True); bad=[]
    with sync_playwright() as p:
        if what=='posters':
            lang,size=(A+['en','1280x720'][len(A):])[:2]; W,H=map(int,size.split('x')); ids=A[2:] or IDS; br,pg=game(p,W,H); pg.on('pageerror',lambda e:errs.append(str(e))); pg.evaluate(JS); ims=[]
            if lang=='mn': pg.evaluate("document.querySelector('#lang').onclick()")
            for i,a in enumerate(ids):
                begin(pg,a,FOE.get(a,'nomin'),PLACE[a],i%2,',perfect:1' if i in(1,2) else ''); print(a,'poster in %d ms'%poster(pg)); im=grab(pg); im.save(f'{OUT}vic_{a}_{lang}_{size}.jpg',quality=92); ims.append(im)
                box=pg.evaluate("()=>{const q=document.querySelector('.vt'),r=[...q.children].map(e=>e.getBoundingClientRect()),b=q.getBoundingClientRect();return [b.left>=0,b.top>=0,b.right<=innerWidth,b.bottom<=innerHeight+1,q.scrollWidth<=q.clientWidth+1]}")
                if not all(box): bad.append((a,box))
                pg.evaluate("TT.out.go('C')"); pg.wait_for_timeout(420); ims.append(grab(pg))
                r=pg.evaluate("()=>{const s=document.querySelector('#sheet').getBoundingClientRect(),v=document.querySelector('.vt').getBoundingClientRect(),q=document.querySelector('#sheet');return [innerHeight>innerWidth||v.bottom<=s.top+1,s.bottom<=innerHeight+1,q.scrollWidth<=q.clientWidth+1,q.scrollHeight<=q.clientHeight+1,s.height,Math.min(999,document.querySelector('.res .why')?.offsetWidth??999)]}")
                if not all(r[:4]) or r[5]<150 or r[4]>.36*H: bad.append((a,'strip',r))
                leave(pg)
            k=.5 if W>H else .6; ims=[i.resize((int(W*k),int(H*k))) for i in ims]; grid(ims,4 if W>H else 8,f'{OUT}vic_posters_{lang}_{size}.jpg')
        if what=='move':
            a=A[0]; br,pg=game(p,640,360); pg.on('pageerror',lambda e:errs.append(str(e))); pg.evaluate(JS); n=begin(pg,a,FOE.get(a,'nomin'),(A[1:] or [PLACE[a]])[0]); at=pg.evaluate('TT.out.vic.q.at'); print(a,'move starts %.2f s after the last blow and takes %.2f s'%(n/60,at/60)); ims=[]
            for i in range(10): upto(pg,round(i*(at-1)/9)); ims.append(pic(pg,(480,270)))
            poster(pg); ims.append(grab(pg,(480,270))); pg.evaluate("TT.out.go('C')"); pg.wait_for_timeout(420); ims.append(grab(pg,(480,270))); grid(ims,4,f'{OUT}vic_move_{a}.jpg')
        if what=='calm':
            br,pg=game(p,640,360,reduced_motion='reduce'); pg.on('pageerror',lambda e:errs.append(str(e))); pg.evaluate(JS); begin(pg,'tomor','nomin','naadam'); pg.evaluate("()=>{while(!TT.out.res.still)TT.out.update(1/60)}"); ims=[]; cls=[]
            for i in range(8): ims.append(grab(pg,(480,270))); cls.append(pg.evaluate("document.querySelector('.vp').className+' '+document.querySelector('.vp').style.opacity")); pg.evaluate("()=>{for(let i=0;i<6;i++)TT.out.update(1/60)}")
            print(cls); bad+=[c for c in cls if 'i1' in c or 'i2' in c or ' k' in c]; grid(ims,4,OUT+'vic_calm.jpg')
        if what=='press':
            br,pg=game(p,480,270); pg.on('pageerror',lambda e:errs.append(str(e))); pg.evaluate(JS); st=lambda:pg.evaluate("[TT.G.screen,TT.out.res?.step||'',!!TT.out.res?.still,document.querySelector('#over').classList.contains('on')]"); ck=lambda n,ok:(print('ok  ' if ok else 'BAD ',n,st()),ok or bad.append(n))
            left=lambda:pg.evaluate("()=>{const V=TT.view;TT.title();V.camera(1/60);return [V.scene.children.length,V.cam.fov,[...document.querySelectorAll('.vp canvas')].map(c=>c.width).join(),document.querySelector('.vp').className,document.querySelector('.vt').textContent,TT.out.el.style.getPropertyValue('--up'),V.r.getContext().canvas.width,V.brute.lots.map(l=>l.used).join(),V.aim]}")
            pg.evaluate("TT.title()"); clean=left(); real="()=>{TT.G.auto=0}"; stop="()=>{TT.G.auto=1}"
            for a in IDS:
                begin(pg,a,FOE.get(a,'nomin'),PLACE[a]); poster(pg); pg.evaluate("localStorage.setItem('tt.hero','suren');TT.out.go('C')"); l=left(); ck('nothing left after '+a,l==clean); l==clean or print('   ',l,clean)
            begin(pg,'tomor','nomin','naadam'); pg.evaluate(real); ck('the move runs',st()[1]=='move')
            pg.evaluate("dispatchEvent(new KeyboardEvent('keydown',{code:'KeyU',repeat:true}))"); ck('a held key does nothing',st()[1]=='move')
            pg.keyboard.press('KeyU'); ck('one press: poster',st()[1]=='poster'); pg.wait_for_timeout(700); ck('it stays',st()[1]=='poster'); pg.keyboard.press('KeyU'); pg.wait_for_timeout(350); ck('second press: results',st()[1:]==['C',True,True])
            pg.keyboard.press('Enter'); pg.wait_for_timeout(200); ck('third press: next fight',st()[0]=='hud'); pg.evaluate(stop)
            begin(pg,'khuder','nomin','naadam'); pg.evaluate(real); pg.keyboard.press('KeyU'); pg.keyboard.press('KeyU'); ck('two quick presses: poster is seen',st()[1]=='poster'); pg.wait_for_timeout(1500); ck('and the second press was not lost',st()[1]=='C'); pg.evaluate(stop)
            # a gamepad with a button held down since the fight
            pg.evaluate("()=>{const b=Array.from({length:17},()=>({pressed:false}));window.PAD={index:0,id:'x',mapping:'standard',connected:true,buttons:b,axes:[0,0,0,0]};navigator.getGamepads=()=>[PAD];PAD.buttons[2].pressed=true}")
            begin(pg,'nomin','tomor','naadam'); pg.evaluate(real); pg.wait_for_timeout(400); ck('a held pad button does nothing',st()[1]=='move'); pg.evaluate("PAD.buttons[0].pressed=true"); pg.wait_for_timeout(250); ck('another one: poster, and only that',st()[1]=='poster'); pg.wait_for_timeout(900); ck('still the poster',st()[1]=='poster'); pg.evaluate("PAD.buttons[2].pressed=false;PAD.buttons[0].pressed=false"); pg.wait_for_timeout(150); pg.evaluate("PAD.buttons[2].pressed=true"); pg.wait_for_timeout(400); ck('pressed again: results',st()[1]=='C'); pg.evaluate(stop); pg.evaluate("navigator.getGamepads=()=>[]")
            # the demo goes on by itself
            begin(pg,'tselmeg','nomin','naadam'); pg.evaluate("()=>{TT.G.demo=1;TT.title()}"); pg.evaluate("()=>{TT.G.demo=1;TT.G.p=['tomor','khuder'];TT.fight();const F=TT.F;for(let i=0;i<130;i++)TT.tick();F.p[0].wins=1;F.p[1].hp=1;let n=0;while(TT.G.screen==='hud'&&n++<9000){F.p[1].hp=Math.min(F.p[1].hp,1);TT.tick()}}"); ck('demo: the move',st()[0]=='win'); n=pg.evaluate("()=>{let n=0;while(TT.G.screen==='win'&&n++<2000)TT.out.update(1/60);return n/60}"); print('demo went on after %.1f s'%n); ck('demo: back to the title',st()[0]=='title' and 6<n<11)
        print('errors',errs,'BAD',bad); br.close(); sys.exit(1 if errs or bad else 0)
