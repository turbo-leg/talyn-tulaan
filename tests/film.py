# A film of somebody's moves in the real game, one picture for every frame of the fight: motion cannot be judged from stills.
#   python3 tests/film.py suren "lp lk hp hk s2 | s1 | sup1" [gap] [opponent] [WxH] -> tests/out/film_suren.mp4, and film_suren_<n>.jpg (every third frame)
# The buttons of one string are pressed as soon as the rules allow; "|" begins again from standing.
from st3h import *
import sys,subprocess
STEP=dict(lp='{lp:1}',lk='{lk:1}',hp='{hp:1}',hk='{hk:1}',s1='{sp:1}',s2='{x:1,sp:1}',s3='{y:-1,sp:1}',sup1='{su:1}',sup='{x:1,su:1}',sup3='{y:-1,su:1}',th='{th:1}',jump='{y:1}',ap='{lp:1}',ak='{hk:1}',F='{x:1}',B='{x:-1}')
STEP.update({'2lp':'{y:-1,lp:1}','2lk':'{y:-1,lk:1}','2hp':'{y:-1,hp:1}','2hk':'{y:-1,hk:1}'})
MOVE={'2lp':'clp','2lk':'clk','2hp':'chp','2hk':'chk','ap':'jp','ak':'jk','th':'throw'}
SET='''([a,b,g,st])=>{const T=TT;T.G.mode='cpu';T.G.p=[a,b];T.G.stage=st;T.fight();const F=T.F;F.opt.intro=1;F.opt.training=1;T.tick();T.tick();F.phase='fight';F.clock=1e9;T.view.matched=1;const [p,q]=F.p;p.x=-g/2;q.x=g/2;p.meter=300;p.st=7;document.querySelector('#ann').className='';for(let i=0;i<60;i++)T.view.camera(1/60);window.film??=T.view.render.bind(T.view);T.view.render=()=>{};
 window.go=(i)=>{F.step([i,{}]);T.view.events(F,()=>{});T.view.sync(F);T.view.camera(1/60);T.view.stage.update(1/60,F.t/60);film(1/60);return [p.move||'',p.f,p.state,p.stop]}}'''
if __name__=='__main__':
    who,what=sys.argv[1:3]; gap=float(sys.argv[3]) if len(sys.argv)>3 else 1.7; foe=sys.argv[4] if len(sys.argv)>4 else 'tomor'; W,H=map(int,(sys.argv[5] if len(sys.argv)>5 else '960x540').split('x'))
    HUD=os.environ.get("CLEAN"); d=ROOT+'/tests/out/film'; subprocess.run(['rm','-rf',d]); os.makedirs(d); n=0; ims=[]
    with sync_playwright() as p:
        b,pg=game(p,W,H); HUD and pg.add_style_tag(content="#tip,#pause,#touch{display:none!important}"); pg.on('pageerror',lambda e:errs.append(str(e)))
        for part in what.split('|'):
            keys=part.split(); pg.evaluate(SET,[who,foe,gap,'naadam']); i=0; t=0; idle=0; wait=10
            while t<700 and idle<26:
                inp='{}'
                if t>=wait and i<len(keys):
                    inp=STEP[keys[i]] if (t%4<2 or keys[i] in 'FB') else '{}'
                mv,f,st,stop=pg.evaluate(f'()=>go({inp})'); im=pg.screenshot(type='jpeg',quality=90); open(f'{d}/{n:05d}.jpg','wb').write(im)
                if n%3==0: ims.append((im,f'{mv or st} {f}'))
                n+=1; t+=1
                if i<len(keys) and (mv==MOVE.get(keys[i],keys[i]) and f<=2 or keys[i]=='jump' and st=='jump' and f>4 or keys[i] in 'FB' and t>wait+30): i+=1; wait=t+(0 if i<len(keys) and keys[i-1] not in 'FB' else 1)
                idle=idle+1 if i>=len(keys) and not mv and st in('idle','crouch','walk') else 0
        b.close()
    out=ROOT+f'/tests/out/film_{who}.mp4'; subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate','60','-i',d+'/%05d.jpg','-c:v','libx264','-crf','18','-preset','veryfast','-pix_fmt','yuv420p','-movflags','+faststart',out],check=True)
    from PIL import ImageDraw
    k=6; w,h=320,int(320*H/W)
    for s in range(0,len(ims),k*9):
        L=ims[s:s+k*9]; S=Image.new('RGB',(k*w,(len(L)+k-1)//k*h))
        for j,(im,c) in enumerate(L): q=Image.open(io.BytesIO(im)).resize((w,h)); ImageDraw.Draw(q).text((5,h-14),c,fill='yellow'); S.paste(q,(j%k*w,j//k*h))
        S.save(ROOT+f'/tests/out/film_{who}_{s//(k*9)}.jpg',quality=85)
    print(out,n,'frames','errors',errs)
