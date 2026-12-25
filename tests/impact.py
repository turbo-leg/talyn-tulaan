# The weight of every blow, seen: one row per fighter, for a light hit, a heavy one, a throw, the landing, the end of the track, dress coming apart, the last blow.
#   python3 tests/impact.py [fighter,fighter|all] [stage|own] [WxH] [full|low|off]  ->  tests/out/impact_*.jpg
#   python3 tests/impact.py clean        nothing may be left between rounds, fights, scenes and menus
#   python3 tests/impact.py rules        the picture never changes the fight; the silence, the settings, Dolgor
import sys
from st3h import *
JS='''window.IM={acc:0,
 fight(a,b,st,o={}){const G=TT.G;G.mode='two';G.p=[a,b];G.stage=st;TT.fight();const F=TT.F;F.clock=1e9;F.phase='fight';F.pt=0;F.p[1].hp=F.p[1].hp0*(o.hp??1);if(o.wins)F.p[0].wins=o.wins;F.p[0].meter=300;TT.view.camP.set(0,1.4,7);TT.view.camT.set(0,1,0);this.acc=0;this.t=0;this.step(4);return 1},
 at(x,gap){const [p,o]=TT.F.p;p.x=x;o.x=x+p.c.w+o.c.w+gap;p.face=1;o.face=-1;o.st=9;p.st=3},
 go(m){const F=TT.F,p=F.p[0];p.set('idle');p.stop=0;F.start(p,m)},
 one(dt=1/60){const V=TT.view;this.acc+=dt*60*TT.out.rate(dt)*V.brute.rate(dt);let n=0;while(this.acc>=1&&TT.G.screen==='hud'){this.acc--;TT.tick();n++}const s=V.brute.still;if(!s||V.brute.frozen)V.camera(dt);V.stage.update(s?0:dt,V.camT.x);if(TT.G.screen==='win')TT.out.update(dt);this.t++;return n},
 step(n){for(let i=0;i<n;i++)this.one()},
 until(ev,max=260){let hit=false;const V=TT.view,old=V.brute.event.bind(V.brute);V.brute.event=(e,F)=>{if(e.type===ev)hit=true;return old(e,F)};let i=0;while(!hit&&i++<max)this.one();delete V.brute.event;return hit?i:-1}}'''
FOE={'zairan':'tselmeg','erkhem':'tomor','suren':'khuder','khuder':'tomor','nomin':'khuder','tomor':'nomin','tselmeg':'salkhi','salkhi':'tselmeg','mangas':'tomor'}
OWN={'zairan':'khuvsgul','erkhem':'naadam','suren':'altai','khuder':'naadam','nomin':'orkhon','tomor':'altai','tselmeg':'khuvsgul','salkhi':'orkhon','mangas':'waste'}
BIG={'zairan':'s3','erkhem':'s2','suren':'s2','khuder':'s2','nomin':'s2','tomor':'s1','tselmeg':'s3','salkhi':'s3','mangas':'s2'}
LAST={'zairan':'s3','erkhem':'s2','suren':'s2','khuder':'s3','nomin':'s1','tomor':'s1','tselmeg':'s3','salkhi':'s3','mangas':'s2'}
def pic(pg,sz):
    pg.evaluate('(()=>{const V=TT.view;V.r.info.reset?.();V.quality===2&&V.comp?V.comp.render(1e-6):V.r.render(V.scene,V.cam)})()')
    return Image.open(io.BytesIO(pg.screenshot(type='jpeg',quality=88))).resize(sz)
def row(pg,a,st,sz):
    foe=FOE[a]; out=[]
    J=lambda s,*v: pg.evaluate(s,list(v)) if v else pg.evaluate(s)
    new=lambda hp=1,**o: J("([a,b,s,o])=>IM.fight(a,b,s,o)",a,foe,st,dict(hp=hp,**o))
    def snap(n=0): J("([n])=>IM.step(n)",n); out.append(pic(pg,sz))
    new(); J("IM.at(-.4,.25);IM.go('lp')"); J("IM.until('hit')"); snap(1)
    new(); J("IM.at(-.4,.25);IM.go('hp')"); J("IM.until('hit')"); snap(3)
    new(); far=.9 if BIG[a]!='s3' or a=='salkhi' else 1.2; J("([m,g])=>{IM.at(-.6,g);IM.go(m)}",BIG[a],far if a!='nomin' else .2); J("IM.until('hit')"); snap(2); snap(14)
    new(); J("IM.at(-.4,.2);IM.go('throw')"); J("IM.until('slam')"); snap(3); snap(12)
    new(); J("([m])=>{const w=TT.F.wall,[p,o]=TT.F.p;IM.at(w-1.9,.3);IM.go('hk');}",0); J("IM.until('hit');TT.F.p[1].set('launch');TT.F.p[1].vx=.1;TT.F.p[1].vy=.05;TT.F.p[1].y=.1;TT.F.p[1].stop=0;for(let i=0;i<60&&!(TT.F.p[1].x>=TT.F.wall-.01);i++)IM.one()"); snap(5)
    new(.62); J("IM.at(-.4,.25);IM.go('hp')"); J("IM.until('hit')"); snap(13)
    new(.32); J("IM.at(-.4,.25);IM.go('hp')"); J("IM.until('hit')"); snap(60)
    new(.02,wins=1); J("([m,g])=>{IM.at(-.6,g);IM.go(m)}",LAST[a],{'nomin':1.4,'erkhem':.4,'zairan':.8,'suren':.9,'tselmeg':1.2,'khuder':.2,'mangas':.5}.get(a,.5)); J("IM.until('ko')"); snap(6)
    J("(()=>{for(let i=0;i<400&&TT.F.p[1].state!=='ground';i++)IM.one()})()"); snap(26); snap(70)
    return out
COLS=['light','heavy','special','+14','throw','+12','edge','60%','30%','last blow','ground','after']
if __name__=='__main__':
    who,st,size,amp=(sys.argv[1:]+['all','own','1280x720','full'][len(sys.argv)-1:])[:4]
    os.makedirs(ROOT+'/tests/out',exist_ok=True)
    with sync_playwright() as p:
        W,H=map(int,size.split('x')) if who not in('clean','rules') else (480,270)
        b,pg=game(p,W,H); pg.on('pageerror',lambda e:errs.append(str(e))); pg.evaluate(JS); pg.add_style_tag(content='#ann,#sup,.cmb{display:none!important}')
        if amp!='full': pg.evaluate("a=>{TT.settings.prefs.shake=a;TT.view.amp={low:.4,off:0}[a];TT.view.calm=a==='off'}",amp)
        if who in('clean','rules'): M=__import__('impact_clean'); r=(M.run if who=='clean' else M.rules)(pg,errs); b.close(); raise SystemExit(r)
        k=480/W; sz=(480,int(H*k))
        for a in (list(FOE) if who=='all' else who.split(',')):
            s=OWN[a] if st=='own' else st; ims=row(pg,a,s,sz); G=Image.new('RGB',(sz[0]*4,sz[1]*3))
            for i,im in enumerate(ims): G.paste(im,(i%4*sz[0],i//4*sz[1]))
            f=f'{ROOT}/tests/out/impact_{a}_{s}_{size}_{amp}.jpg'; G.save(f,quality=88); print(f,flush=True)
        print('ERR',errs); b.close()
