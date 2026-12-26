# Somebody who has never seen the game: how long, how many presses and how many words until they can fight. Real keys, real fingers, a real clock.
#   python3 tests/newcomer.py walk <story|cpu|learn> [en|mn] [WxH] [wait|press|skip] [pics] [pad]   wait: watches everything; press: next line, again and again; skip: the skip button
#   python3 tests/newcomer.py                                                                       checks: Easy for a new visitor, what to press is told, mashing chooses nothing, Space, the way on after a defeat
import sys, time
from g1 import *
OUT=ROOT+'/tests/out/'; os.makedirs(OUT,exist_ok=True); errs=[]
WORDS='''()=>{const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),L=[];while(w.nextNode()){const n=w.currentNode,e=n.parentElement,s=n.textContent.trim();if(!s||/^(STYLE|SCRIPT)$/.test(e.tagName)||!e.checkVisibility({opacityProperty:true,visibilityProperty:true}))continue;
 let q=e,o=1;while(q){const c=getComputedStyle(q);o*=+c.opacity;if(/inset\\(50%\\)/.test(c.clipPath))o=0;q=q.parentElement}const r=document.createRange();r.selectNodeContents(n);const b=r.getBoundingClientRect();if(o<.2||b.width<2||b.right<0||b.left>innerWidth||b.bottom<0||b.top>innerHeight)continue;L.push(s)}return L}'''
STATE='''()=>{const G=TT.G,c=TT.cut,over=document.querySelector('#over').classList.contains('on');return{s:G.screen,over,say:c?.shots[c.i]?.say?.id||'',i:c?.i,n:c?.shots.length,title:over?document.querySelector('#sheet h2')?.textContent:'',hot:document.querySelector(over?'#sheet .hot':'#menu .hot,#opts .hot')?.textContent,turn:G.turn,
 ph:TT.F?.phase,ctl:G.screen==='hud'&&!over&&TT.F?.phase==='fight',me:G.p.join('/')}}'''
PAD='''()=>{window.PADS=[{index:0,id:'Xbox 360 Controller (STANDARD GAMEPAD Vendor: 045e Product: 028e)',mapping:'standard',connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))}];navigator.getGamepads=()=>PADS}'''
class Walk:
    def __init__(s,p,lang='en',wh='1280x720',how='press',pics=False,pad=False,tag=''):
        s.w,s.h=map(int,wh.split('x')); s.touch=min(s.w,s.h)<500; s.how,s.pics,s.pad,s.lang,s.tag=how,pics,pad,lang,f'{tag}_{lang}_{wh}'+('_pad' if pad else ''); s.presses=0; s.log=[]; s.n=0
        s.b,s.pg=open_page(p,'index.html',s.w,s.h,has_touch=s.touch,is_mobile=s.touch,locale='mn' if lang=='mn' else 'en'); s.pg.on('pageerror',lambda e:errs.append(str(e))); fonts(s.pg)
        s.pg.wait_for_function('window.TT&&TT.G.screen==="title"',timeout=120000); s.pg.evaluate("TT.view.quality=0;TT.view.size();TT.R=TT.view.render.bind(TT.view);TT.view.render=()=>{}")
        if pad:
            s.pg.evaluate(PAD)
        s.t0=time.time()
    def st(s): return s.pg.evaluate(STATE)
    def note(s,name):
        W=s.pg.evaluate(WORDS); n=sum(len(x.split()) for x in W); s.log.append((round(time.time()-s.t0,1),s.presses,name,n,W)); print(f'{s.log[-1][0]:6.1f}s {s.presses:3d} presses {n:4d} words  {name}',flush=True)
        if s.pics:
            t=time.time(); s.n+=1; s.pg.evaluate("TT.R(1/60)"); s.pg.screenshot(path=f'{OUT}nc_{s.tag}_{s.n:02d}.jpg',type='jpeg',quality=85,timeout=150000); s.t0+=time.time()-t
    def key(s,k,b=0,sel=None):
        """one press: a key, a button of the gamepad, or a finger on what is there"""
        s.presses+=1
        if s.touch: s.pg.tap(sel) if sel else s.pg.touchscreen.tap(s.w/2,s.h/2)
        elif s.pad: s.pg.evaluate("n=>PADS[0].buttons[n]={pressed:true,value:1}",b); s.pg.wait_for_timeout(90); s.pg.evaluate("n=>PADS[0].buttons[n]={pressed:false,value:0}",b); s.pg.wait_for_timeout(60)
        else: s.pg.keyboard.press(k)
        s.pg.wait_for_timeout(60)
    def enter(s,k):
        """from the home page to an entry"""
        s.pg.wait_for_timeout(1200); s.note('home')
        if s.touch: return s.key('',sel=f'#menu [data-k={k}]')
        while s.pg.evaluate("document.querySelector('#menu .hot').dataset.k")!=k: s.key('ArrowDown',13)
        s.key('Enter',0)
    def go(s,limit=400):
        """on to the first moment that can be played"""
        last=None; end=time.time()+limit
        while time.time()<end:
            q=s.st()
            if q['ctl']: s.pg.wait_for_timeout(300); s.note('CONTROL '+q['me']); return
            name=f"sheet {q['title']}" if q['over'] else {'cut':f"scene {q['say'] or 'picture'} {q['i']}/{q['n']}",'select':f"choose {q['turn']}"}.get(q['s'],q['s'])
            if name!=last:
                last=name; s.pg.wait_for_timeout(700 if q['s']!='cut' else 350); s.note(name); 
                if s.how!='press' or q['s']!='cut': s.pg.wait_for_timeout(500)
            if q['over']: s.key('Enter',0,sel='#sheet .row .hot, #sheet .ch .hot')
            elif q['s']=='cut':
                if s.how=='press': s.key('Enter',0)
                elif s.how=='skip': s.key('Escape',1,sel='#cutB')
                else: s.pg.wait_for_timeout(200)
            elif q['s']=='select': s.key('Enter',0,sel='#opts .go,#opts button:last-child'); s.pg.wait_for_timeout(700)
            elif q['s']=='arena': s.key('Enter',0,sel='#arena .go'); s.pg.wait_for_timeout(900)
            else: s.pg.wait_for_timeout(100)
        print('NEVER',s.st())
def checks(p):
    bad=[]
    def ok(n,v,x=''): print('ok  ' if v else 'FAIL',n,'' if v else x,flush=True); v or bad.append(n)
    w=Walk(p,how='skip',tag='c'); pg=w.pg; E=pg.evaluate; tip=lambda:E("(e=>e.classList.contains('on')?e.textContent:'')(document.querySelector('#tip'))")
    ok('somebody new begins on Easy',E("TT.G.level===0&&localStorage['tt.level']==='0'")); w.enter('story'); pg.wait_for_timeout(300); pg.keyboard.press('Space'); pg.wait_for_timeout(300); ok('Space presses a button of a sheet',w.st()['s']=='cut',w.st())
    w.go(); ok('the first fight says what to press',all(x in tip() for x in('walk','UI','punch','JK','kick','special')),tip()); t=tip()
    for _ in range(60):
        E("()=>{const[a,b]=TT.F.p;if(b.free)a.x=b.x-.95*(a.face||1)}"); pg.keyboard.press('KeyI',delay=50); pg.wait_for_timeout(150)
        if E("TT.F.p[1].hp<TT.F.p[1].hp0") : break
    pg.wait_for_timeout(2600); ok('and stops after the first blow that lands',tip()!=t,tip())
    pg.keyboard.press('Escape'); pg.wait_for_timeout(200); pg.keyboard.press('ArrowRight'); pg.keyboard.press('Space'); pg.wait_for_timeout(300); r=E("()=>{const q=document.querySelector('#sheet'),k=q.querySelector('.keysT').getBoundingClientRect(),b=q.querySelector('[data-k=back]').getBoundingClientRect(),s=q.getBoundingClientRect();return[q.querySelector('.keysT').textContent,k.bottom<s.bottom,b.bottom<=s.bottom+1]}"); ok('controls: my buttons first, the way back always in sight','Light punchU' in r[0] and r[1] and r[2],r)
    pg.keyboard.press('Escape'); pg.wait_for_timeout(200); pg.keyboard.press('Escape'); pg.wait_for_timeout(200)
    # won: through the talk with a hammering finger, up to the gift
    E("TT.storyWon()"); t0=time.time(); n=0
    while time.time()-t0<9:
        pg.keyboard.press('Enter'); pg.wait_for_timeout(130); n+=1
        if E("!!document.querySelector('#over.on #sheet .ch')"): break
    for _ in range(12): pg.keyboard.press('Enter'); pg.wait_for_timeout(130)
    ok('hammering through the talk does not choose a gift',E("!!document.querySelector('#over.on #sheet .ch')&&!TT.G.S.got.length"),w.st()); pg.wait_for_timeout(500); pg.keyboard.press('Enter'); pg.wait_for_timeout(250); ok('one press after a breath does',E('TT.G.S.got.length')==1,w.st())
    # lost
    E("()=>{TT.endCut&&TT.title();TT.G.mode='cpu';TT.G.p=['suren','khuder'];TT.G.stage='naadam';TT.fight();const F=TT.F;F.phase='fight';F.p[1].wins=F.need-1;F.p[0].hp=1}"); t0=time.time()
    while E("TT.G.screen")=='hud' and time.time()-t0<40: E("TT.F.p[0].hp=Math.min(1,TT.F.p[0].hp)"); pg.wait_for_timeout(200)
    for _ in range(40):
        if w.st()['over']: break
        pg.keyboard.press('Enter'); pg.wait_for_timeout(400)
    a=E("[...document.querySelectorAll('#sheet .row button')].map(b=>b.dataset.k).join()"); ok('after a defeat: again, easier or harder, the lessons',a=='again,level,learn,select,menu',a); pg.wait_for_timeout(500); E("document.querySelector('#sheet [data-k=learn]').click()"); pg.wait_for_timeout(500); ok('and the lessons begin',E("TT.G.mode==='learn'&&TT.G.screen==='hud'"),w.st())
    E("localStorage.clear();localStorage.setItem('tt.met','1')"); pg.reload(); pg.wait_for_function('window.TT&&TT.G.screen==="title"',timeout=120000); ok('who has been here before keeps Normal',E('TT.G.level')==1); w.b.close()
    w=Walk(p,'mn',how='skip',pad=True,tag='c'); w.enter('story'); w.pg.wait_for_timeout(500); w.key('',0); w.pg.wait_for_timeout(700); h=w.pg.evaluate("document.querySelector('#cutH').textContent"); ok('a scene names the buttons of the gamepad',h.startswith('A: ') and 'Enter' not in h,h); w.pg.keyboard.press('ArrowUp'); w.pg.wait_for_timeout(100); h=w.pg.evaluate("document.querySelector('#cutH').textContent"); ok('and the keys once a key is used',h.startswith('Enter'),h); w.b.close()
    return bad
if __name__=='__main__' and len(sys.argv)==1:
    with sync_playwright() as p: bad=checks(p)
    print('errors',errs,'BAD',bad); sys.exit(bool(errs or bad))
if __name__=='__main__' and sys.argv[1:2]==['walk']:
    a=sys.argv[2:]; get=lambda l,d:next((x for x in a if x in l),d)
    with sync_playwright() as p:
        k=get(('story','cpu','learn','arcade'),'story'); w=Walk(p,get(('mn','en'),'en'),next((x for x in a if 'x' in x and x[0].isdigit()),'1280x720'),get(('wait','press','skip'),'press'),'pics' in a,'pad' in a,k); w.enter(k); w.go()
        if 'words' in a:
            for l in w.log: print(l[2],l[4])
        w.b.close()
    print('errors',errs)
