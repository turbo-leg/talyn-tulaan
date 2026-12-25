# The ordinary people of the festival (blender/people.py, js/people.js).
#   python3 tests/people.py cast [ids]        each of them from the front and from the side, standing, sitting, cheering: tests/out/people_cast.jpg
#   python3 tests/people.py poses <id>        everything their hands can do: tests/out/people_poses.jpg
#   python3 tests/people.py crowd [WxH]       behind a fight, quiet and loud: tests/out/people_crowd_<WxH>.jpg
#   python3 tests/people.py cost              draw calls, triangles and time of the crowd
#   python3 tests/people.py rules             the crowd never changes a fight, stands still with reduced motion, and leaves nothing behind
import sys; from st3h import *
JS='''window.PP={
 async stand(list,o={}){const T=TT,V=T.view;T.G.screen='x';V.setActors([]);V.stage.set('naadam');V.stage.dress('all');V.stage.fans.forEach(m=>m.visible=false);this.g?.removeFromParent();const {Group}=await import('three');this.g=new Group();V.scene.add(this.g);
  this.l=list.map(([n,x,z,ry,q])=>{const p=V.folk.one(n,q||{});p.root.position.set(x,0,z);p.root.rotation.y=ry;this.g.add(p.root);p.w=q?.w||{};return p});this.run(60)},
 run(k){for(let i=0;i<k;i++){this.t=(this.t||3)+1/60;for(const p of this.l)p.step(this.t,1/60,p.w)}},
 async see(p,t,fov,k=1){const V=TT.view;V.stage.update(1/60,0);V.cam.position.set(...p);V.cam.fov=fov;V.cam.updateProjectionMatrix();V.cam.lookAt(...t);V.cam.updateMatrixWorld();document.querySelectorAll('body>*:not(canvas)').forEach(e=>e.style.visibility='hidden');V.shot=null;V.r.render(V.scene,V.cam)}}'''
FIGHT='''([a,b,n,st])=>{const T=TT;T.G.mode='train';T.G.p=[a,b];T.G.stage=st||'naadam';T.fight();const V=T.view,F=T.F;window.go=n=>{for(let i=0;i<n;i++){F.step([{},{}]);V.events(F,()=>{});V.sync(F);V.camera(1/60);V.stage.update(1/60,V.camT.x)}V.render(1/60)};go(n)}'''
pic=lambda pg:Image.open(io.BytesIO(pg.screenshot(type='jpeg',quality=90)))
def main():
    A=sys.argv[1:] or ['cast']; os.makedirs(ROOT+'/tests/out',exist_ok=True); out=lambda n:f'{ROOT}/tests/out/people_{n}.jpg'
    with sync_playwright() as p:
        if A[0]=='cast':
            b,pg=game(p,480,640); pg.evaluate(JS); ids=[int(i) for i in A[1:]] or range(10); rows=[]
            for n in ids:
                r=[]; H=pg.evaluate('n=>{const b=TT.view.folk.b[n];return [b.eye,b.crown,b.drop]}',n)
                for ry,at,fv,q in((.35,'body',30,{}),(-1.35,'body',30,{}),(.0,'face',17,{}),(.75,'face',17,{}),(.3,'body',30,{'w':{'joy':.9}}),(.45,'sit',30,{'sit':1})):
                    pg.evaluate('([n,ry,q])=>PP.stand([[n,0,0,ry,q]])',[n,ry,q]); e,c,d=H
                    if at=='face': pg.evaluate('([e])=>PP.see([0,e+.03,1.75],[0,e-.02,0],17)',[e])
                    elif at=='sit': pg.evaluate('([e])=>PP.see([0,.95,2.6],[0,.5,0],30)',[e])
                    else: pg.evaluate('([c])=>PP.see([0,c*.72,1.7+c*1.25],[0,c*.54,0],30)',[c*1.12 if q.get('w') else c])
                    r.append(pic(pg).resize((320,427)))
                rows.append(r)
            sheetimg(rows,out('cast')); b.close()
        elif A[0]=='poses':
            b,pg=game(p,480,640); pg.evaluate(JS); n=int(A[1]); r=[]
            c=pg.evaluate('n=>TT.view.folk.b[n].crown',n)
            for q in 'hang fold clasp back hips clap heart arms fists wave shade point beard cradle offer bowl toast hold'.split():
                pg.evaluate('([n,q])=>PP.stand([[n,-.45,0,.25,{pose:q}],[n,.5,0,1.1,{pose:q}]])',[n,q]); pg.evaluate('([c])=>PP.see([0,c*.72,1.9+c*1.25],[0,c*.56,0],32)',[c]); r.append(pic(pg).resize((320,427)))
            sheetimg([r[i:i+6] for i in range(0,len(r),6)],out('poses')); b.close()
        elif A[0]=='crowd':
            size=A[1] if len(A)>1 else '1280x720'; w,h=map(int,size.split('x')); b,pg=game(p,w,h); r=[]
            pg.evaluate(FIGHT,['khuder','nomin',200,'naadam']); r.append([pic(pg)]); pg.evaluate('()=>{TT.view.stage.cheer=4;go(40)}'); r.append([pic(pg)]); sheetimg(r,out('crowd_'+size)); b.close()
        elif A[0]=='cost':
            for w,h,o in((1280,720,{}),(844,390,dict(has_touch=True,is_mobile=True))):
                b,pg=game(p,w,h,**o); pg.evaluate(FIGHT,['khuder','nomin',60,'naadam'])
                print(w,h,pg.evaluate('''()=>{const V=TT.view,S=V.stage,I=V.r.info;I.autoReset=false;const c=()=>{I.reset();V.r.render(V.scene,V.cam);return [I.render.calls,I.render.triangles]};const all=c();S.fans.forEach(m=>m.visible=false);const none=c();S.fans.forEach(m=>m.visible=true);I.autoReset=true;const t=performance.now();for(let i=0;i<400;i++)S.crowd.step(i/30,1/30,i%2,0);return {low:V.low,people:S.crowd.rows.reduce((a,r)=>a+r.list.length,0),all,without:none,crowd:[all[0]-none[0],all[1]-none[1]],ms_a_step:+((performance.now()-t)/400).toFixed(3)}}''')); b.close()
        elif A[0]=='rules':
            R=[]
            for calm in(0,1):
                b,pg=game(p,320,180,**({'reduced_motion':'reduce'} if calm else {})); pg.on('pageerror',lambda e:errs.append(str(e)))
                R.append(pg.evaluate('''async()=>{const run=st=>{const T=TT;T.G.mode='train';T.G.p=['khuder','nomin'];T.G.stage=st;T.fight();const V=T.view,F=T.F;const o=[];for(let i=0;i<900;i++){F.step([{hp:i%40<2?1:0,x:i%90<40?1:0},{lk:i%50<2?1:0}]);V.events(F,()=>{});V.sync(F);V.camera(1/60);V.stage.update(1/60,0);if(i%60===0)o.push([F.p[0].x,F.p[1].x,F.p[0].hp,F.p[1].hp,F.p[0].clip])}return JSON.stringify(o)};
                 const a=run('naadam'),b=run('altai'),S=TT.view.stage;run('naadam');let top=0,j=0;S.cheer=4;const q=S.crowd.rows.flatMap(r=>r.list.map(l=>l.soul));for(let i=0;i<120;i++){S.update(1/60,0);top=Math.max(top,...q.map(s=>s.M[0].elements[13]))}
                 const mem=()=>TT.view.r.info.memory.textures,t0=(TT.view.r.render(TT.view.scene,TT.view.cam),mem());for(let i=0;i<6;i++){S.set('altai');TT.view.r.render(TT.view.scene,TT.view.cam);S.set('naadam');TT.view.r.render(TT.view.scene,TT.view.cam)}return {same:a===b,jump:+top.toFixed(3),textures:[t0,mem()]}}''')); b.close()
            print('moving',R[0]); print('calm  ',R[1]); ok=R[0]['same'] and R[1]['same'] and R[0]['jump']>.02 and R[1]['jump']==0 and all(abs(q['textures'][0]-q['textures'][1])<2 for q in R) and not errs; print('OK' if ok else 'WRONG',errs[:3]); sys.exit(not ok)
main()
