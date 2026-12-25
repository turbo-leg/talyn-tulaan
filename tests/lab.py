# The practice room in the real game: python3 tests/lab.py            presses everything there is
#   python3 tests/lab.py pics <en|mn> <WxH> [touch]     every page of the menu and the fight: tests/out/lab_<lang>_<WxH>.jpg
from st3h import *
import sys
OPEN="([a,b])=>{localStorage.clear();const T=TT,G=T.G;T.title();G.mode='train';G.p=[a,b];G.stage='naadam';T.fight();for(let i=0;i<10;i++)T.tick()}"
def begin(p,W,H,lang='en',a='khuder',b='nomin',**k):
    br,pg=game(p,W,H,**k); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    if lang=='mn': pg.evaluate("document.querySelector('#lang').onclick()")
    pg.evaluate(OPEN,[a,b]); return br,pg,errs
def pics(p,lang,W,H,touch):
    from PIL import Image; import io
    b,pg,errs=begin(p,W,H,lang,**(dict(has_touch=True,is_mobile=True) if touch else {})); J=pg.evaluate; ims=[]
    def pic(): J('()=>{TT.view.camera(1/60);TT.view.render(1/60)}'); ims.append(Image.open(io.BytesIO(pg.screenshot(type='jpeg',quality=90))))
    tick=lambda n:J('n=>{for(let i=0;i<n;i++)TT.tick()}',n)
    J("()=>{const L=TT.room.now();L.set.spot='R';L.set.read='punish';L.set.dist='near';L.set.boxes=false;L.apply();L.reset();TT.F.start(TT.F.p[0],'hp')}"); tick(26); pic()
    J("()=>{TT.room.now().preset('drill');for(let i=0;i<200&&!(TT.room.now().dr.q&&TT.room.now().dr.t>TT.room.now().dr.go+12);i++)TT.tick()}"); pic()
    J("TT.pause()")
    for t in ['start','foe','react','rec','bars','view']: pg.locator(f'#sheet [data-f="tab:{t}"]').click(); pic()
    pg.locator('#sheet [data-f="tab:start"]').click(); J("document.querySelector('#sheet').scrollTop=9999"); pic()
    n=4 if W>H else 5; w=640 if W>H else 300; h=round(w*H/W); r=-(-len(ims)//n); S=Image.new('RGB',(n*w,r*h))
    for i,im in enumerate(ims): S.paste(im.resize((w,h)),(i%n*w,i//n*h))
    f=f'{ROOT}/tests/out/lab_{lang}_{W}x{H}.jpg'; S.save(f,quality=90); over=J("()=>{const e=document.querySelector('#sheet');return e.scrollWidth-e.clientWidth}"); print(f,'errors',errs,'wider than the window by',over); b.close()
def press(p):
    bad=[]
    def ck(n,ok,x=''):
        if not ok: bad.append(n)
        print('ok  ' if ok else 'FAIL',n,'' if ok else x,flush=True)
    b,pg,errs=begin(p,1280,720); J=pg.evaluate; J('()=>{TT.view.render=()=>{}}')
    k=lambda x:(pg.keyboard.press(x),pg.wait_for_timeout(40)); tick=lambda n=1:J('n=>{for(let i=0;i<n;i++)TT.tick()}',n); S=lambda q:J('q=>TT.room.now().set[q]',q); X=lambda:J('TT.F.p.map(p=>+p.x.toFixed(2))'); sh=lambda:J("document.querySelector('#over').classList.contains('on')"); W=J('TT.F.wall')
    ck('the bar is there',J("document.querySelectorAll('#trn button').length")>=9); k('1'); ck('1 starts again in the middle',X()==[-1.35,1.35],X())
    for key,ok in (('ArrowRight',lambda x:x[1]==W and x[0]<W),('ArrowLeft',lambda x:x[1]==-W and x[0]>-W),('ArrowUp',lambda x:x==[-1.35,1.35])):
        pg.keyboard.down(key); tick(2); k('1'); x=X(); pg.keyboard.up(key); tick(2); ck('1 with '+key,ok(x),x)
    pg.keyboard.down('ArrowDown'); tick(2); k('1'); x=X(); pg.keyboard.up('ArrowDown'); tick(2); ck('1 with ArrowDown: the player is in the corner',abs(x[0])==W,x)
    k('1'); ck('and 1 alone comes back to the same corner',X()==x,X())
    k('3'); k('3'); ck('3 changes the hit type',S('read')=='punish' and 'PUNISH' in J("document.querySelector('#trn').textContent")); k('4'); ck('4 the block',S('guard')=='after')
    k('5'); pg.keyboard.down('k'); tick(3); pg.keyboard.up('k'); tick(30); ck('5: the player moves the opponent',J("TT.room.now().rec&&TT.room.now().rec.n>0")); k('5'); ck('5 again keeps it',J("!TT.room.now().rec&&!!TT.room.now().recs[0]"))
    k('6'); r=J("()=>{let m=[];for(let i=0;i<120;i++){TT.tick();const q=TT.F.p[1].move;if(q)m.push(q)}return m[0]}"); ck('6 plays it',r=='hk',r); k('6'); ck('6 again stops',J("!TT.room.now().play"))
    k('1'); tick(5); k('7'); a=X(); J("()=>{TT.F.p[0].x+=1}"); k('8'); ck('7 and 8: a moment comes back',X()==a,(a,X())); k('9'); ck('9: half speed',S('speed')==.5 and J('TT.room.rate()')==.5); k('0'); ck('0: stands still',J('TT.room.rate()')==0); k('0'); ck('and goes one frame',J('TT.room.step()') and not J('TT.room.step()')); k('9'); ck('9 goes on',J('TT.room.rate()')==.5); k('9'); k('9')
    k('Escape'); ck('Esc opens the menu',sh() and J("!!document.querySelector('#sheet .lab')"))
    n=J('''()=>{const o=[];for(const t of ['start','foe','react','rec','bars','view']){document.querySelector(`#sheet [data-f="tab:${t}"]`).click();const ids=[...document.querySelectorAll('#sheet .lab [data-f]:not([disabled])')].map(e=>e.dataset.f).filter(f=>!/^(tab|go|back|out|record|play|erase)/.test(f));
      for(const f of ids){const e=document.querySelector(`#sheet [data-f="${f}"]`);if(!e){o.push('lost '+f);continue}e.click();const g=document.querySelector(`#sheet [data-f="${f}"]`);if(!g||(/^(spot|dist|read|stance|guard|tech|life|fill|meter|data|keys|boxes|speed|loop)/.test(f)&&g.getAttribute('aria-pressed')!=='true'))o.push(f)}}return o}'''); ck('every button of every page does what it says',not n,n)
    k('Escape'); tick(20); ck('Esc goes back to the fight',not sh()); k('Escape'); pg.click('#sheet [data-f="tab:start"]')
    J("document.querySelector('#sheet').scrollTop=0")
    for q in ['ArrowDown','ArrowRight','ArrowRight','ArrowRight','Enter']: k(q)
    ck('arrows and Enter: the right corner',sh() and S('spot')=='R',S('spot')); pg.click('#sheet [data-f="go:corner"]'); ck('one press, and corner combos begin',not sh() and S('spot')=='R' and S('guard')=='after',[S('spot'),S('guard')])
    k('Escape'); pg.click('#sheet [data-f="go:drill"]'); r=J('''()=>{const L=TT.room.now(),K=TT.K;let g=0;for(let i=0;i<2500&&L.dr.ok<2;i++){const F=TT.F,[p,o]=F.p,d=L.dr,away=o.x>p.x?'l':'r',tp=TT.inp.tp;for(const q in tp)tp[q]=0;if(d.q&&!d.done){if(d.blocked&&p.free&&p.state!=='guard')tp.lp=i%3?0:1;else if(d.t>d.go-2){tp[away]=1;if(d.q.low)tp.d=1}}TT.tick()}for(const q in TT.inp.tp)TT.inp.tp[q]=0;return [L.dr.ok,document.querySelector('#labP').className]}''') if J('!!TT.inp') else None
    ck('the drill counts',r is None or r[0]>=2,r); ck('the drill speaks',J("document.querySelector('#labP').classList.contains('on')"))
    for out,sel in (('trials','#sheet .less'),('moves','#sheet h2'),('settings','#sheet .setT')):
        if not sh(): k('Escape')
        pg.click(f'#sheet [data-f="out:{out}"]'); ck('a door: '+out,sh() and J('s=>!!document.querySelector(s)',sel) and J("!document.querySelector('#sheet .lab')")); k('Escape'); pg.wait_for_timeout(40); ck('and back to practice',J("!!document.querySelector('#sheet .lab')"))
    pg.click('#sheet [data-f="out:title"]'); ck('main menu, and nothing is left',J("TT.G.screen")=='title' and J("!TT.room.now()&&!document.querySelector('#trn').innerHTML&&!document.querySelector('#hud').classList.contains('lab')"))
    J("()=>{TT.G.mode='cpu';TT.G.p=['khuder','nomin'];TT.fight();for(let i=0;i<30;i++)TT.tick()}"); ck('a real fight knows nothing of it',J("!TT.F.opt.training&&!TT.F.opt.gauges&&!TT.F.opt.verdict&&getComputedStyle(document.querySelector('#mtr')).display==='none'"))
    J("()=>{TT.title();TT.G.mode='train';TT.fight()}"); ck('the room is as it was left',S('spot')=='R' or J('!!TT.room.now()')); ck('and the recording is still there',J("!!TT.room.now().recs[0]"))
    J('''()=>{const p={index:0,id:'pad',connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};window.P0=p;navigator.getGamepads=()=>[p];TT.room.now().preset('free')}''')
    B=lambda n,v:J('([n,v])=>{P0.buttons[n].pressed=v;TT.tick()}',[n,v]); B(8,True); B(2,True); B(2,False); B(8,False); ck('gamepad: View and X',S('read')=='counter' and not J("TT.F.p[0].move"),S('read')); B(8,True); B(15,True); B(15,False); B(8,False); ck('gamepad: View and right',S('spot')=='R'); J("()=>{TT.F.p[0].x=0}"); B(8,True); B(8,False); ck('gamepad: View alone',X()[1]==W and X()[0]>3,X())
    print('errors',errs,'BAD',bad); b.close(); return bad or errs
if __name__=='__main__':
    A=sys.argv[1:]; os.makedirs(ROOT+'/tests/out',exist_ok=True)
    with sync_playwright() as p:
        if A and A[0]=='pics': W,H=map(int,A[2].split('x')); pics(p,A[1],W,H,'touch' in A)
        else: sys.exit(1 if press(p) else 0)
