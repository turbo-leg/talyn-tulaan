# the end of a match, seen in the real game: python3 tests/outcome.py <winner> <loser> [en|mn] [WxH] [win side 0|1] -> tests/out/outcome_*.jpg
from st3h import *
JS='''window.ST={acc:0,start(a,b,w,o={}){const G=TT.G;G.mode='cpu';G.p=[a,b];G.stage=o.stage||'naadam';TT.fight();const F=TT.F;for(let i=0;i<112;i++)TT.tick();const W=F.p[w],L=F.p[1-w];W.wins=o.round?0:1;this.acc=0;
  if(o.time){F.clock=1;L.hp=100;return}L.hp=20;W.hp=W.hp0*(o.perfect?1:.7);for(let i=0;i<300&&F.phase==='fight';i++){L.set('hit','hitH');L.stun=30;L.move=null;L.inv=0;if(W.free){W.x=L.x+(w?1:-1)*(W.c.w+L.c.w+.25);W.face=w?-1:1;F.start(W,'hp')}TT.tick()}},
 adv(s){for(let i=0;i<Math.round(s*60);i++){const G=TT.G,dt=1/60;if(G.screen==='hud'&&TT.F.phase!=='end'){this.acc+=dt*60*TT.out.rate(dt);while(this.acc>=1&&G.screen==='hud'&&TT.F.phase!=='end'){this.acc--;TT.tick()}}else if(G.screen==='win')TT.out.update(dt);TT.view.camera(dt);TT.view.stage.update(dt,TT.view.camT.x)}},
 info(){const r=TT.out.res;return [TT.G.screen,TT.F.phase,TT.F.round,r?.step,document.querySelector('#over').classList.contains('on')].join(' ')}}'''
def pic(pg,sz): pg.evaluate('TT.view.render(1e-6)'); return Image.open(io.BytesIO(pg.screenshot(type='jpeg',quality=86))).resize(sz)
def play(pg,a,b,w,times,sz,o='{}'):
    pg.evaluate(f"ST.start('{a}','{b}',{w},{o})"); t=0; out=[]
    for x in times: pg.evaluate('s=>ST.adv(s)',x-t); t=x; out.append(pic(pg,sz)); print(f'{x:.2f}',pg.evaluate('ST.info()'))
    return out
def grid(ims,cols,f):
    w,h=ims[0].size; S=Image.new('RGB',(w*cols,h*((len(ims)+cols-1)//cols)))
    for i,im in enumerate(ims): S.paste(im,(i%cols*w,i//cols*h))
    S.save(f,quality=88); print(f)
if __name__=='__main__':
    import sys
    a,b,lang,size,w=(sys.argv[1:]+['khuder','nomin','en','1280x720','0'][len(sys.argv)-1:])[:5]; W,H=map(int,size.split('x')); w=int(w)
    with sync_playwright() as p:
        br,pg=game(p,W,H); pg.on('pageerror',lambda e:errs.append(str(e))); pg.evaluate(JS)
        if lang=='mn': pg.evaluate("document.querySelector('#lang').onclick()")
        k=.375 if W>H else .5; p1,p2=(b,a) if w else (a,b)
        ims=play(pg,p1,p2,w,[.1,.5,1.3,2.2,2.6,3.0,3.4,3.8,4.2,4.6,6],(int(W*k),int(H*k))); pg.evaluate('TT.out.press()'); ims+=[(pg.evaluate('ST.adv(.6)'),pg.wait_for_timeout(400),pic(pg,(int(W*k),int(H*k))))[2]]; print('results',pg.evaluate('ST.info()')); os.makedirs(ROOT+'/tests/out',exist_ok=True); grid(ims,4 if W>H else 6,f'{ROOT}/tests/out/outcome_{a}_{b}_{lang}_{size}.jpg'); print('errors',errs); br.close()
