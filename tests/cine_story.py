# The whole story with real keys and rendering off: does every scene clean up after itself?
# usage: python3 cine_story.py <fighter> <choices, as 01200> <en|mn> <enter|random> <seed>. LEAKS and ERR must be empty.
from g1 import *
import random
me,picks,lang,mode,seed=sys.argv[1],[int(c) for c in sys.argv[2]],sys.argv[3],sys.argv[4],int(sys.argv[5]); random.seed(seed)
errs=[]
with sync_playwright() as p:
    b,pg=game(p,480,270); pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m:errs.append(m.text) if m.type=='error' else None)
    pg.evaluate("TT.R=TT.view.render.bind(TT.view);TT.view.render=dt=>TT.view.camera(dt)")
    if lang=='mn': pg.evaluate("document.querySelector('#lang').onclick()")
    scr=lambda:pg.evaluate('TT.G.screen+(document.querySelector("#over").classList.contains("on")?"+sheet":"")')
    k=lambda x,w=60:(pg.keyboard.press(x),pg.wait_for_timeout(w))
    pg.evaluate("me=>{TT.G.auto=0;TT.G.mode='story';TT.G.p=[me,null];TT.newStory()}",me); n=0; fights=[]; cuts=esc=0; leaks=[]
    while n<900:
        n+=1; s=scr()
        if s=='title': break
        if s=='cut':
            cuts+=1
            if mode=='random':
                pg.wait_for_timeout(random.choice([0,20,60,150,250,400,700]))
                if random.random()<.35: esc+=1; k('Escape',random.choice([0,30,120]))
                else: k('Enter',random.choice([0,20,60]))
            else: pg.wait_for_timeout(120); k('Enter',60)
        elif s=='win': k('Enter',320)   # the results scene: any button goes to its panel
        elif 'sheet' in s:
            m=pg.evaluate("document.querySelectorAll('#sheet .ch button').length")
            if m:
                for _ in range(picks.pop(0) if picks else 0): k('ArrowRight')
            k('Enter')
        elif s=='hud':
            r=pg.evaluate('''()=>{const V=TT.view,S=V.stage,G=TT.G,F=TT.F,q=S.key.shadow.camera,lit=()=>[S.keyI,S.hemiI,S.key.color.getHexString(),S.hemi.color.getHexString(),S.off.join(),q.right,S.speed,S.lampI,S.breath.value,S.scene.fog.color.getHexString(),S.u.wx?.visible,S.u.gsM?.visible,S.u.mt[0]?.color.getHexString()].join(' '),now=lit(),own=(S.look(null),lit()),o=V.scene.children.filter(c=>c.isGroup&&c!==S.g).length;return {now,own,hour:[S.hour,G.C.time||''],ch:G.S.ch,half:G.half,ids:F.p.map(p=>p.id).join(),act:V.actors.map(a=>a.id+(a.boy?'+boy':'')).join(),pooled:V.actors.some(a=>a.pooled),mode:V.mode,stage:[S.id,G.stage],fov:V.cam.fov,view:!!V.cam.view?.enabled,shot:!!V.shot,rate:V.rate,breeze:V.breeze,reach:q.right,speed:S.speed,wx:S.u.wx?.visible,tufts:S.u.gsM?.visible,mt:S.u.mt[0]?.color.getHexString(),lamp:S.lampI,cold:!!S.cold&&!S.absent?.includes('fires'),pool:TT.cine.pool.size,scene:!!TT.cine.s,groups:o,hidden:S.g.children.filter(c=>c.userData.prop&&!c.visible&&!S.absent?.includes(c.userData.name)).length,veil:TT.cine.veilE.style.opacity,bars:document.documentElement.classList.contains('bars'),vis:V.actors.every(a=>a.root.visible),dust:V.fx.dust.join()}}''')
            ok=(not r['pooled'] and r['mode']=='fight' and r['stage'][0]==('ger' if r['stage'][1]=='home' else r['stage'][1]) and r['fov']==30 and not r['view'] and not r['shot'] and r['rate']==1 and r['speed']==1 and r['now']==r['own'] and r['hour'][0]==r['hour'][1] and not r['cold'] and r['pool']==0 and not r['scene'] and r['hidden']==0 and float(r['veil'] or 0)==0 and not r['bars'] and r['act'].replace('+boy','').startswith(r['ids']) and r['dust']=='0.8,0.68,0.48')
            fights.append((r['ch'],r['ids'],r['groups'],ok)); 
            if not ok: leaks.append(r)
            r2=pg.evaluate('''()=>{const G=TT.G;G.auto=1;let n=0;const F=TT.F;while(F.phase!=="end"&&n++<40000&&TT.F===F&&G.screen==='hud'){if(F.phase==="fight"){F.p[0].hp=Math.max(F.p[0].hp,300);if(!F.opt.survive){F.p[1].hp=Math.min(F.p[1].hp,40);F.p[0].dmgMul=6;if(F.p[0].free&&F.pt%20===0&&!F.p[1].dead){F.p[0].x=F.p[1].x-1*Math.sign(F.p[1].x-F.p[0].x||1);F.start(F.p[0],"hp")}}}TT.tick()}G.auto=0;return F.p.map(p=>p.wins)}'''); pg.wait_for_timeout(80)
    print(me,lang,mode,'steps',n,'end',scr(),'cuts',cuts,'esc',esc,'flags',pg.evaluate('TT.G.S.flags')); print('fights',fights); left=pg.evaluate("TT.view.scene.children.filter(o=>o.isMesh&&o.geometry.attributes.position?.count===234).length"); print('strands left behind',left); print('LEAKS',leaks); print('ERR',errs[:6]); b.close()
