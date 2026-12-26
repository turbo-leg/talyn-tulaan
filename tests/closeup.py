# Close-ups of Süren in the real game, one picture per file, at full size: python3 tests/closeup.py <folder in tests/out> [WxH] <what> ...
#   studio  front, three-quarter, profile, back, from below, her hands: in snow light, at night, in the red waste, by the fire (or a name of SHOTS)
#   <id>.<cut>  the middle of a cut of a scene: saga_7su_z.0
# SUREN=<file> shows another assets/suren.json, FACES=<folder> other faces: that is how a before/after sheet is made
from g1 import *
import sys, io, json
from PIL import Image
P=lambda p,t,fov=30,**o:dict(cam=dict(p=p,t=t,fov=fov,fit=None),**o)
SNOW=dict(set='altai',time='morning',hide='all',air=0); NIGHT=dict(set='altai',time='night',hide='all',air=0); RED=dict(set='waste',hide=['tug_black','fires'],air=0); FIRE=dict(set='home'); ME=dict(id='suren',x=0,z=0,yaw=0,do='stand',gaze=[0,1.7,4])
F=[0,1.655,0]; M=[0,1.33,0]
def s(place,cam,**me): return dict(place,cast=dict(me={**ME,**me}),**cam)
SHOTS=dict(
 front=s(SNOW,P([0,1.70,1.45],F)), tq=s(SNOW,P([.95,1.72,1.12],F)), tqr=s(SNOW,P([-.95,1.72,1.12],F)), prof=s(SNOW,P([1.45,1.70,.06],F)), below=s(SNOW,P([.42,1.12,1.25],[0,1.62,0],34)), back=s(SNOW,P([-1.0,1.85,-1.5],[0,1.5,0],34)), talk=s(SNOW,P([.5,1.70,1.35],F),talks=True),
 night=s(NIGHT,P([.55,1.70,1.35],F)), red=s(RED,P([-.6,1.62,1.35],F)), fire=s(FIRE,P([.55,1.62,1.35],F)),
 med=s(SNOW,P([.25,1.45,3.1],M,32)), medidle=s(SNOW,P([-.2,1.35,3.4],M,34),do='idle'), full=s(SNOW,P([.3,1.2,5.4],[0,1.02,0],30)), side=s(SNOW,P([4.6,1.2,1.6],[0,1.02,0],30)),
 hands=s(SNOW,P([-.9,1.25,1.35],[-.12,1.12,.25],30),do='idle'), hands2=s(SNOW,P([.8,1.3,1.6],[.0,1.12,.25],30),do='idle'), fist=s(SNOW,P([-.75,1.25,1.1],[-.42,1.05,.1],26)),
 medred=s(RED,P([.6,1.4,2.6],[0,1.4,0],32),do='idle'), mednight=s(NIGHT,P([.4,1.4,2.6],[0,1.4,0],32),do='idle'), sit=s(FIRE,P([-.35,1.15,2.75],[.75,.62,1.2],36),do='sit',without='BLADE',x=.75,z=1.2,yaw=-.5), kneel=s(SNOW,P([.9,1.1,2.8],[0,.7,0],34),do='kneel',without='BLADE'))
JS='''async([id,k,cut])=>{const T=TT,G=T.G;let cuts;
 const x={me:'suren',op:'dolgor',stage:'home',met:['khuder','salkhi','nomin','tomor','tselmeg'],boy:true,n:1};
 if(cut){for(const a of Object.values(cut.cast))if(a.without)a.without=/^blade$/;cuts=[cut];k=0}
 else{const foe={1:'khuder',2:'salkhi',3:'mangas',4:'nomin',5:'tomor',6:'tselmeg',7:'suren',8:'tomor',9:'mangas'}[/^saga_(\\d)su/.exec(id)?.[1]]||(/8z/.test(id)?'zairan':'dolgor');x.op=foe;G.p=['suren',foe];G.S={me:'suren',met:x.met,got:[],flags:{boy:'yes'},ch:parseInt(/\\d+/.exec(id)?.[0]||0)};cuts=(await import('./js/scenes.js')).scene(id,x)}
 G.stage='home';G.mode='story';G.C=null;T.play([{dur:4.6,cuts},{dur:9,cuts}],()=>{});while(T.cut.busy)await new Promise(r=>setTimeout(r,5));
 const c=T.cut,L=c.v?.len||4.6,at=cuts.map(q=>q.at||0),u=at[k]+((at[k+1]??1)-at[k])*.62;
 while(c.t/L<u-.001&&T.cut===c&&c.i===0){const d=Math.min(1/24,Math.max(.002,(u-c.t/L)*L));T.tickCut(d);T.view.idleActors(d);T.view.camera(d);T.view.stage.update(d,0)}T.view.render(1/60)}'''
if __name__=='__main__':
    A=sys.argv[1:]; out=f'{ROOT}/tests/out/{A.pop(0)}'; os.makedirs(out,exist_ok=True); size=A.pop(0) if A[0][0].isdigit() else '1920x1080'; w,h=map(int,size.split('x')); errs=[]
    ids=[q for a in A for q in (SHOTS if a=='studio' else [a])]
    with sync_playwright() as p:
        def patched(p_,path,w_=1280,h_=720,**k):
            # the replacement of the model has to be in place before the page asks for it
            b=p_.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); c=b.new_context(viewport=dict(width=w_,height=h_)); pg=c.new_page(); pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m:m.type=='error' and 'ERR_' not in m.text and print('[console]',m.text[:300]))
            pg.route('**/npm/three@0.187.0/**',lambda r:r.fulfill(path=NM+r.request.url.split('three@0.187.0')[1],content_type='text/javascript')); pg.route('**/fonts.g*/**',lambda r:r.abort())
            if os.environ.get('SUREN'): pg.route('**/assets/suren.json',lambda r:r.fulfill(path=os.environ['SUREN'],content_type='application/json'))
            if os.environ.get('FACES'): pg.route('**/assets/faces/suren_*',lambda r:r.fulfill(path=os.environ['FACES']+'/'+r.request.url.split('/')[-1],content_type='image/webp'))
            pg.goto(f'http://127.0.0.1:{PORT}/{path}'); return b,pg
        sys.modules[game.__module__].open_page=patched; b,pg=game(p,w,h); pg.evaluate('TT.view.fade=0;document.head.insertAdjacentHTML("beforeend","<style>#cut,#fade,#corner{opacity:0!important;transition:none!important}</style>")')
        for i in ids:
            n,_,k=i.partition('.'); pg.evaluate(JS,[n,int(k or 0),SHOTS.get(n)]); f=f'{out}/{i}.jpg'; pg.screenshot(path=f,type='jpeg',quality=93); print(f,flush=True)
        b.close()
    print('errors',errs)
