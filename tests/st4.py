# the whole story with real keys for menus, fights won by script; two different paths
from st3h import *
import sys
def path(pg,me,picks,tag,lang='en',cap=()):
    log=[]; ims=[]
    scr=lambda:pg.evaluate('TT.G.screen+(document.querySelector("#over").classList.contains("on")?"+sheet":"")')
    k=lambda x:(pg.keyboard.press(x),pg.wait_for_timeout(90))
    pg.evaluate("me=>{TT.G.auto=0;TT.G.mode='story';TT.G.p=[me,null];TT.newStory()}",me); picks=list(picks); guard=0; last=''
    while guard<400:
        guard+=1; s=scr(); info=pg.evaluate("[TT.G.S?.ch,TT.G.leg,TT.G.half,TT.G.p[1],TT.F?.phase]")
        head=pg.evaluate('document.querySelector("#sheet h2")?.textContent||""') if 'sheet' in s else pg.evaluate('document.querySelector("#cutS").textContent') if s=='cut' else ''
        if (s+head)!=last: log.append(f"{info} {s} | {head[:95]}"); last=s+head
        if s=='title': break
        if s=='cut': 
            ims.append(('cut',shot(pg,40,(480,270)))) if len(cap) and guard in cap else None
            k('Enter')
        elif s=='win': k('Enter')   # the results scene: any button goes to the panel
        elif 'sheet' in s:
            n=pg.evaluate("document.querySelectorAll('#sheet .ch button').length")
            if n:
                opts=pg.evaluate("[...document.querySelectorAll('#sheet .ch button b')].map(b=>b.textContent)"); q=picks.pop(0) if picks else 0; log.append(f"    options {opts} -> {q}"); ims.append(('ch',shot(pg,1,(480,270))))
                for _ in range(q): k('ArrowRight')
                k('Enter')
            else:
                if s.startswith('win'): ims.append(('res',shot(pg,1,(480,270)))); pg.wait_for_timeout(300)
                if 'Night' in head or 1: 
                    if len(ims)<60 and pg.evaluate("!!document.querySelector('#sheet .nine')"): ims.append(('rule',shot(pg,1,(480,270))))
                k('Enter')
        elif s=='hud':
            r=pg.evaluate('''()=>{const G=TT.G;const o=JSON.stringify(TT.F.opt),h=TT.F.p.map(p=>[p.hp,p.hp0,p.st,p.meter]);G.auto=1;let n=0;const F=TT.F;while(F.phase!=="end"&&n++<40000&&TT.F===F&&G.screen==='hud'){if(F.phase==="fight"){F.p[0].hp=Math.max(F.p[0].hp,300);if(!F.opt.survive){F.p[1].hp=Math.min(F.p[1].hp,40);F.p[0].dmgMul=6;if(F.p[0].free&&F.pt%20===0&&!F.p[1].dead){F.p[0].x=F.p[1].x-1*Math.sign(F.p[1].x-F.p[0].x||1);F.start(F.p[0],"hp")}}}TT.tick()}G.auto=0;return [o,JSON.stringify(h),n,F.phase,F.p.map(p=>p.wins).join()]}''')
            log.append('    FIGHT '+' '.join(map(str,r))); pg.wait_for_timeout(120)
    print(f'=== {tag} {me} {lang}: steps {guard}'); print('\n'.join(log)); return ims
if __name__=='__main__':
    me,picks,lang=sys.argv[1],[int(c) for c in sys.argv[2]],sys.argv[3]
    with sync_playwright() as p:
        b,pg=game(p,480,270); pg.evaluate('TT.view.render=dt=>TT.view.camera(dt)'); pg.on('pageerror',lambda e:errs.append(str(e)))
        if lang=='mn': (pg.evaluate("document.querySelector('#lang').onclick()"),print('LANG',pg.evaluate('document.documentElement.lang')))
        path(pg,me,picks,'x',lang); print('ERR',errs[:10],pg.evaluate('TT.G.S.flags')); b.close()
