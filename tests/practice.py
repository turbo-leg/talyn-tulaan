# Combo trials, training habits and tips, in the real game with real key presses: python3 practice.py
from learn import *
bad=0
def check(name,ok,note=''):
    global bad
    bad+=not ok; print('ok  ' if ok else 'FAIL',name,note,flush=True)
if __name__=='__main__':
    with sync_playwright() as p:
        b,pg=game(p,960,540); pg.on('pageerror',lambda e:errs.append(str(e))); pg.evaluate('TT.view.quality=0;TT.view.size()'); pg.evaluate('TT.view.render=()=>{}'); hand=Hand(pg,False)
        pg.evaluate("async()=>{window.A=await import('/js/tutorial.js');window.B=await import('/js/trials.js');window.K=await import('/js/coach.js')}")
        # -- the first visit is offered once
        order=lambda:pg.evaluate("[...document.querySelectorAll('#menu button')].map(b=>b.dataset.k+(b.classList.contains('hot')?'*':'')).join(' ')")
        check('a new player sees the lessons first',order().startswith('learn*') and pg.evaluate("document.querySelector('#hello').textContent!==''"))
        pg.click('[data-k=cpu]'); pg.evaluate('TT.title()'); check('and never again after any choice',order().startswith('story') and pg.evaluate("document.querySelector('#hello').textContent===''"),order())
        # -- button names follow the mapping
        check('button names',pg.evaluate("['lp','hp','lk','hk','sp','su','th','wi','l'].map(a=>K.keyName(a)).join('')")=='UIJKLOPHA')
        check('gamepad names',pg.evaluate("['lp','sp','wi','r'].map(a=>K.keyName(a,0,'pad')).join(' ')").startswith('X RB L3'),pg.evaluate("['lp','sp','wi','r'].map(a=>K.keyName(a,0,'pad')).join(' ')"))
        # -- lessons: skip, resume where it was left, the list, Esc, and a gamepad
        head=lambda:pg.evaluate("document.querySelector('#coach .n')?.textContent||''"); k=lambda x:(pg.keyboard.press(x),pg.wait_for_timeout(60)); sh=lambda:pg.evaluate("document.querySelector('#over').classList.contains('on')")
        pg.click('[data-k=learn]'); check('the first time straight into lesson 1',head()=='1/14'); k('1'); k('1'); pg.evaluate('TT.tick()'); check('the 1 key skips a lesson',head()=='3/14',head())
        k('Escape'); check('Esc pauses',sh()); k('Escape'); check('Esc resumes',not sh() and head()=='3/14')
        k('Escape'); pg.click('#sheet .btn:text-is("Lessons")'); check('the list opens over the fight',sh() and pg.evaluate("document.querySelectorAll('#sheet .less button').length")==14); k('Escape'); check('Esc goes back to the pause menu',sh() and pg.evaluate("!document.querySelector('#sheet .less')")); k('Escape')
        pg.evaluate('TT.title()'); pg.click('[data-k=learn]'); check('later the list comes first, and Continue is the lit choice',pg.evaluate("document.querySelector('#sheet .hot').textContent")=='Continue'); k('Enter'); pg.evaluate('TT.tick()'); check('continues where it was left',head()=='3/14',head())
        k('Escape'); pg.click('#sheet .btn:text-is("Lessons")'); pg.click('#sheet [data-n="1"]'); pg.evaluate('TT.tick()'); check('any lesson from the list',head()=='2/14' and not sh(),head())
        pg.evaluate('''()=>{const p={index:0,id:'pad',connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};window.PAD0=p;navigator.getGamepads=()=>[p];TT.G.auto=0}''')
        pb=lambda n:(pg.evaluate("n=>{PAD0.buttons[n].pressed=true}",n),pg.wait_for_timeout(400),pg.evaluate("n=>{PAD0.buttons[n].pressed=false}",n),pg.wait_for_timeout(400))
        pb(2); check('a gamepad gets gamepad buttons',pg.evaluate("[...document.querySelectorAll('#coach .chip .cap')].map(b=>b.textContent).join(' ')")=='X Y A B',pg.evaluate("[...document.querySelectorAll('#coach .chip .cap')].map(b=>b.textContent).join(' ')"))
        snap(pg,'out/pad.jpg'); pb(8); check('and View skips',head()=='3/14',head()); pg.evaluate("TT.G.auto=1;navigator.getGamepads=()=>[]"); pg.keyboard.press('x'); pg.evaluate("TT.title()")
        # -- every trial of every fighter through the keyboard; then the demonstration of one
        for c in ('khuder','nomin','tomor','tselmeg','salkhi','erkhem','zairan','mangas'):
            pg.evaluate("c=>{B.startTrial(c,0)}",c); n=0; last=None
            for t in range(6000):
                s=pg.evaluate('''()=>{const F=TT.F;if(document.querySelector('#over').classList.contains('on'))return{end:1};const n=document.querySelector('#coach .n').textContent;
                  const tr=window.TR;const T=B.current();if(T.track!==tr){window.TR=T.track;window.HA=new K.Hands(F,T.steps,2)}return{n,i:HA.next(T.track.i)}}''')
                if s.get('end'): break
                hand.want(s['i']); pg.evaluate('TT.tick()')
            hand.want({}); done=pg.evaluate("c=>JSON.parse(localStorage['tt.trials'])[c].length",c)
            check(f'{c}: all trials marked',done==6 and bool(s.get('end')),done); pg.evaluate("document.querySelector('#over').classList.remove('on')")
        pg.evaluate("localStorage.removeItem('tt.trials');B.startTrial('tomor',5)"); pg.evaluate('for(let i=0;i<20;i++)TT.tick()'); pg.keyboard.press('1')
        r=pg.evaluate("()=>{let m=0;for(let i=0;i<900;i++){TT.tick();m=Math.max(m,B.current().track.i);if(m&&!B.current().hands)break}return[m,localStorage['tt.trials']||'']}")
        check('the 1 key shows the whole combo, and it is not marked as done',r[0]==12 and not r[1],r)
        # -- training
        pg.evaluate("TT.title();TT.G.mode='train';TT.G.p=['tomor','nomin'];TT.fight();for(let i=0;i<20;i++)TT.tick()")
        pg.evaluate("TT.F.p[0].x=3;TT.F.p[1].x=4.5"); pg.keyboard.press('1'); check('the 1 key resets the position',pg.evaluate('TT.F.p[0].x')==-1.35)
        def combo(mode): # punch, a pause, punch again
            return pg.evaluate("""m=>{TT.G.dummy=m;const F=TT.F,log=[];K.place(F,[-.55,.55]);for(let i=0;i<20;i++)TT.tick();for(const [mv,n] of [['lp',34],['lp',40]]){F.p[0].x=F.p[1].x-1;F.start(F.p[0],mv);for(let i=0;i<n;i++){TT.tick();for(const e of F.events)if((e.type==='hit'||e.type==='block')&&e.p===F.p[0])log.push(e.type)}}return log.join()}""",mode)
        check('stands: both land',combo(0)=='hit,hit'); check('blocks after the first hit',combo(5)=='hit,block')
        w=pg.evaluate("""()=>{TT.G.dummy=6;const F=TT.F,s=[];for(let k=0;k<3;k++){K.place(F,[-.55,.55]);F.start(F.p[0],'chk');for(let i=0;i<170;i++){TT.tick();for(const e of F.events)if(e.type==='swing'&&e.p===F.p[1])s.push(e.m)}}return s.join()}""")
        check('wakes up attacking',len(w.split(','))>=3,w); pg.evaluate('TT.G.dummy=0')
        check('pressed buttons are shown',(hand.want({'x':1,'hp':1}),pg.evaluate('TT.tick();document.querySelector("#inlog").textContent'),hand.want({}))[1].endswith('→I'))
        # -- tips: at most one in a round, each once, quiet after six fights
        pg.evaluate("TT.title();localStorage.removeItem('tt.fights');localStorage.removeItem('tt.tipseen')")
        shown=[]
        for f in range(8):
            pg.evaluate("TT.G.mode='cpu';TT.G.level=0;TT.G.p=['khuder','tomor'];TT.fight()"); got={}
            r=pg.evaluate("""()=>{const G=TT.G,F=TT.F,o={};let was='',n=0;while(F===TT.F&&F.phase!=='end'&&n++<9000){const [p,q]=F.p,d=Math.abs(p.x-q.x),t=F.t%46;
              TT.view.cut=1;K.C.inp.tp=F.phase!=='fight'?{}:F.t%700>420?{[p.face>0?'l':'r']:1}:d>1.15?{[p.face>0?'r':'l']:1}:t<3?{lp:1}:t>10&&t<14?{hp:1}:{};TT.tick();
              const e=document.querySelector('#tip'),x=e.classList.contains('on')?e.textContent:'';if(x&&x!==was)(o[F.round]??=[]).push(x);was=x}K.C.inp.tp={};return o}""")
            shown.append(r); pg.evaluate("document.querySelector('#over').classList.remove('on')")
        for i,r in enumerate(shown): print('      fight',i+1,r)
        allt=[x for r in shown for v in r.values() for x in v]
        check('tips appear',len(allt)>=3,len(allt)); check('never two in a round',all(len(v)<2 for r in shown for v in r.values())); check('never the same twice',len(set(allt))==len(allt)); check('silent after six fights',not shown[6] and not shown[7])
        check('no errors',not errs,errs[:5]); b.close()
    sys.exit(bad>0)
