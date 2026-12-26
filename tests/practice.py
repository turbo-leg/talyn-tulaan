# Combo trials, lessons and tips, in the real game with real key presses: python3 practice.py   ('all': every combo of everybody by hand; the practice room: lab.py)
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
        check('gamepad names',pg.evaluate("['lp','sp','wi','r'].map(a=>K.keyName(a,0,'pad').replace(/<svg.*?svg>/g,'').replace(/<i[^>]*?(?:aria-label=\"(.)\")?>/g,'$1').replace(/<[^>]*>/g,'')).join(' ')")=='X RB LT →',pg.evaluate("['lp','sp','wi','r'].map(a=>K.keyName(a,0,'pad')).join(' ')"))
        # -- lessons: skip, resume where it was left, the list, Esc, and a gamepad
        head=lambda:pg.evaluate("document.querySelector('#coach .n')?.textContent||''"); k=lambda x:(pg.keyboard.press(x),pg.wait_for_timeout(60)); sh=lambda:pg.evaluate("document.querySelector('#over').classList.contains('on')")
        pg.click('[data-k=learn]'); check('the first time straight into lesson 1',head()=='1/14'); k('1'); k('1'); pg.evaluate('TT.tick()'); check('the 1 key skips a lesson',head()=='3/14',head())
        k('Escape'); check('Esc pauses',sh()); k('Escape'); check('Esc resumes',not sh() and head()=='3/14')
        k('Escape'); pg.click('#sheet .btn:text-is("Lessons")'); check('the list opens over the fight',sh() and pg.evaluate("document.querySelectorAll('#sheet .less button').length")==14); k('Escape'); check('Esc goes back to the pause menu',sh() and pg.evaluate("!document.querySelector('#sheet .less')")); k('Escape')
        pg.evaluate('TT.title()'); pg.click('[data-k=learn]'); check('later the list comes first, and Continue is the lit choice',pg.evaluate("document.querySelector('#sheet .hot').textContent")=='Continue'); k('Enter'); pg.evaluate('TT.tick()'); check('continues where it was left',head()=='3/14',head())
        k('Escape'); pg.click('#sheet .btn:text-is("Lessons")'); pg.click('#sheet [data-n="1"]'); pg.evaluate('TT.tick()'); check('any lesson from the list',head()=='2/14' and not sh(),head())
        pg.evaluate('''()=>{const p={index:0,id:'Xbox pad',connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};window.PAD0=p;navigator.getGamepads=()=>[p];TT.G.auto=0}''')
        pb=lambda n:(pg.evaluate("n=>{PAD0.buttons[n].pressed=true}",n),pg.wait_for_timeout(400),pg.evaluate("n=>{PAD0.buttons[n].pressed=false}",n),pg.wait_for_timeout(400))
        pb(2); check('a gamepad gets gamepad buttons',pg.evaluate("[...document.querySelectorAll('#coach .chip .cap .pb')].map(b=>b.getAttribute('aria-label')||b.textContent).join(' ')")=='X Y A B',pg.evaluate("[...document.querySelectorAll('#coach .chip .cap .pb')].map(b=>b.getAttribute('aria-label')||b.textContent).join(' ')"))
        snap(pg,'out/pad.jpg'); pb(8); check('and View skips',head()=='3/14',head()); pg.evaluate("TT.G.auto=1;navigator.getGamepads=()=>[]"); pg.keyboard.press('x'); pg.evaluate("TT.title()")
        # -- combos through the keyboard: three in a row make one's own; then the demonstration, the other side, and slow
        pg.evaluate("localStorage.removeItem('tt.combos')"); nof=pg.evaluate("async()=>{window.CO=(await import('/js/combos.js'));return Object.fromEntries(Object.entries(CO.COMBOS).map(([k,l])=>[k,l.length]))}")
        def once(): # one clean combo with real keys, and back to the marks
            got=None
            for t in range(1400):
                s=pg.evaluate("""()=>{const D=B.current(),T=D.track;if(T!==window.TR){window.TR=T;window.HA=new K.Hands(TT.F,D.steps,2)}return{i:HA.next(T.i),done:T.done,drop:T.drop}}""")
                if s['done'] or s['drop']: got=s; break
                hand.want(s['i']); pg.evaluate('TT.tick()')
            hand.want({}); pg.evaluate("()=>{const T=B.current().track;for(let i=0;i<200&&B.current().track===T;i++)TT.tick()}"); return bool(got and got['done'])
        for c in ('khuder','nomin','tomor','tselmeg','salkhi','suren','erkhem','zairan','mangas'):
            todo=range(nof[c]) if c=='khuder' or 'all' in sys.argv else (0,nof[c]-1); miss=[]
            for i in todo:
                pg.evaluate("([c,i])=>B.startTrial(c,i)",[c,i])
                if not once(): miss.append(i+1)
            check(f'{c}: combos by hand',not miss,miss)
        pg.evaluate("B.startTrial('khuder',0)"); r=[once() for _ in range(3)]; check('three in a row: mastered',all(r) and pg.evaluate("Object.values(JSON.parse(localStorage['tt.combos']).khuder)[0]")==3)
        k('4'); check('the 4 key: from the other side',pg.evaluate('TT.F.p[0].x>TT.F.p[1].x') and once()); k('4'); k('5'); check('the 5 key: slow',pg.evaluate("TT.G.coach.rate()")==.5); k('5'); k('2'); check('the 2 key: the next one',head()=='2/%d'%nof['khuder'],head()); k('3'); check('the 3 key: the one before',head()=='1/%d'%nof['khuder'],head())
        pg.evaluate("localStorage.removeItem('tt.combos');B.startTrial('khuder',5)"); pg.evaluate('for(let i=0;i<20;i++)TT.tick()'); k('1')
        r=pg.evaluate("()=>{let m=0;for(let i=0;i<900;i++){TT.tick();m=Math.max(m,B.current().track.i);if(m&&!B.current().hands)break}return[m,localStorage['tt.combos']||'']}")
        check('the 1 key shows the whole combo, and it does not count',r[0]==8 and not r[1],r)
        k('Escape'); pg.click('#sheet [data-k=list]'); check('the list: every combo with its damage',pg.evaluate("document.querySelectorAll('#sheet .cbL button').length")==nof['khuder'] and pg.evaluate("[...document.querySelectorAll('#sheet .cbL .d')].every(e=>parseInt(e.textContent)>100)")); pg.click('#sheet [data-f=salkhi]'); check('and of the others',pg.evaluate("document.querySelectorAll('#sheet .cbL button').length")==nof['salkhi']); pg.click('#sheet [data-n="1"]'); check('one press begins it',head()=='2/%d'%nof['salkhi'] and pg.evaluate('TT.F.p[0].id')=='salkhi',head())
        k('Escape'); pg.click('#sheet [data-k=train]'); check('from there to free practice with the same two',pg.evaluate("TT.G.mode==='train'&&!!TT.room.now()&&TT.F.p[0].id==='salkhi'"))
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
