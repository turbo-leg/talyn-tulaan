# Chapter 10 with real keys: lose each half, try again, win it. python3 tests/tea.py <fighter> <0 take | 1 sit | 2 name> <en|mn> [calm]
from g1 import *
me,end,lang=sys.argv[1],int(sys.argv[2]),sys.argv[3]; errs=[]
with sync_playwright() as p:
    b,pg=game(p,480,270,**({'reduced_motion':'reduce'} if 'calm' in sys.argv else {})); pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.evaluate("TT.view.render=dt=>TT.view.camera(dt)")
    if lang=='mn': pg.evaluate("document.querySelector('#lang').onclick()")
    pg.evaluate("me=>{const G=TT.G;G.auto=0;G.mode='story';G.p=[me,null];TT.newStory();Object.assign(G.S,{ch:10,got:['hair','curd','silk'],flags:{boy:'yes',road:'drum',name:1}});TT.chapter()}",me)
    scr=lambda:pg.evaluate('TT.G.screen+(document.querySelector("#over").classList.contains("on")?"+sheet":"")'); k=lambda x:(pg.keyboard.press(x),pg.wait_for_timeout(90)); log=[]; lost=set(); n=0
    while n<200:
        n+=1; s=scr(); half=pg.evaluate('TT.G.half')
        if s=='title': break
        if s=='cut': k('Enter')
        elif s=='win': k('Enter'); pg.wait_for_timeout(250)
        elif 'sheet' in s:
            q=pg.evaluate("[...document.querySelectorAll('#sheet .ch button b')].map(b=>b.textContent)")
            if q: log.append(('choose',q[end])); [k('ArrowRight') for _ in range(end)]
            elif s.startswith('win'): log.append(('defeat screen',pg.evaluate("[...document.querySelectorAll('#sheet .btn')].map(b=>b.textContent).join('/')")))
            k('Enter')
        elif s=='hud':
            lose=half not in lost; lost.add(half)
            r=pg.evaluate('''lose=>{const F=TT.F,G=TT.G,o=JSON.stringify([F.opt.st,F.opt.hp,!!F.opt.half]);let n=0,said=[],t=[];const E=document.querySelector('#bark');let was='';G.auto=1;
              while(TT.F===F&&G.screen==='hud'&&F.phase!=='end'&&n++<20000){if(F.phase==='fight'){const w=F.p[lose?1:0],l=F.p[lose?0:1];w.hp=Math.max(w.hp,400);l.hp=Math.min(l.hp,60);if(w.free&&F.pt%20===0&&l.state!=='launch'){w.x=l.x-1*Math.sign(l.x-w.x||1);F.start(w,'hp')}}TT.tick();const q=E.classList.contains('on')?E.textContent:'';if(q&&q!==was)(said.push(q),t.push(n));was=q}G.auto=0;return {half:G.half,opt:o,ticks:n,wins:F.p.map(p=>p.wins).join(),her:F.p[1].state,said,t}}''',lose)
            log.append(('lost' if lose else 'won',r)); pg.wait_for_timeout(150)
    print(me,end,lang,'steps',n,'ended on',scr(),'flags',pg.evaluate('TT.G.S.flags')); [print('  ',*q) for q in log]; print('ERR',errs); b.close()
