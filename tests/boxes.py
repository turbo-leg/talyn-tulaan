# The boxes of the rules drawn over the real fighters: standing, crouching, in the air, thrown, and every attack on its first, middle and last active frame,
# then on its way back.   python3 tests/boxes.py [fighter,fighter|all] [move,move]  ->  tests/out/boxes_<id>.jpg
#   python3 tests/boxes.py pair <a> <b> <move> [gap]   the frame on which a's move touches b, from the furthest distance at which it does
#   python3 tests/boxes.py legend                      the training mode with its legend, in both languages, on a wide screen and a phone
import sys
from st3h import *
from PIL import ImageDraw
JS='''window.BX={
 start(a,b){const G=TT.G;G.mode='two';G.p=[a,b];G.stage='naadam';TT.fight();const F=TT.F,V=TT.view;F.phase='fight';F.pt=0;F.clock=1e9;V.quality=0;V.stage.update(1/60,0);
  document.querySelectorAll('#hud,#ann,#sup,#pads').forEach(e=>e.style.visibility='hidden');V.dim.visible=V.burst.visible=false;this.bare=1},
 cam(x,y,h){const V=TT.view,c=V.cam;c.fov=11;c.near=.1;c.updateProjectionMatrix();const d=h/2/Math.tan(5.5*Math.PI/180);c.position.set(x,y,d);c.lookAt(x,y,0);c.updateMatrixWorld()},
 only(on){const V=TT.view;V.actors[1].root.visible=!on;if(V.actors[0].boy)V.actors[0].boy.root.visible=false;if(V.actors[1]?.boy)V.actors[1].boy.root.visible=false},
 pose(state,clip,move,f){const F=TT.F,V=TT.view,[p,o]=F.p;p.x=0;p.y=0;p.face=1;o.x=5;p.state=state;p.clip=clip;p.move=move;p.f=f;p.inv=0;p.stop=0;p.vis=1;
  for(let i=0;i<9;i++)V.sync(F);for(const a of V.actors){a.look.smear.value=0;a.look.flash.value=0}
  V.boxes({p:[p],proj:[]},true);this.only(1);const keep=new Set([...V.actors.map(a=>a.root),...V.bx]),hid=[];if(this.bare)for(const c of V.scene.children)if(!keep.has(c)&&!c.isLight&&c.visible){c.visible=false;hid.push(c)}const bg=V.scene.background,fg=V.scene.fog;V.scene.background=V.dim.material.color.clone().set('#59606e');V.scene.fog=null;if(V.fx)for(const k in V.fx)V.fx[k]?.clear?.();V.r.render(V.scene,V.cam);for(const c of hid)c.visible=true;V.scene.background=bg;V.scene.fog=fg}}'''
def pics(pg,a,only=None,sz=(300,250)):
    J=lambda s,*v: pg.evaluate(s,list(v)) if v else pg.evaluate(s)
    J("([a,b])=>{BX.start(a,b);a==='suren'?BX.cam(.95,1.2,3.1):BX.cam(.35,1.15,2.55)}",a,'nomin' if a!='nomin' else 'tomor'); out=[]
    def snap(label,*v):
        J("([s,c,m,f])=>BX.pose(s,c,m,f)",*v); im=Image.open(io.BytesIO(pg.screenshot(type='jpeg',quality=90))).resize(sz); ImageDraw.Draw(im).text((6,4),label,fill='white',stroke_width=2,stroke_fill='black'); return im
    if not only:
        st=J("TT.F.p[0].c.stand||'idle'")
        out.append([snap('idle','idle',st,None,10),snap('crouch','crouch','crouch',None,30),snap('jump 16','jump','jump',None,16),snap('launch 16','launch','launch',None,16),snap('hit','hit','hitH',None,6),snap('hitC','hit','hitC',None,6),snap('block','block','block',None,15),snap('on the knees','hit',*(['sink',None,56] if J("!!TT.F.p[0].fd.sink") else ['lose',None,50]))])
    row=[]
    for m in (only or 'lp clp lk clk hp hk chp chk jp jk s1 s2 s3 sup1 sup3 sup'.split()):
        fd=J("([m])=>{const p=TT.F.p[0],f=p.fd[m],v=p.mv(m);return f&&f.s!==undefined?[f.s,f.a,f.n]:null}",m)
        if not fd: continue
        s,a_,n=fd; st='jump' if m[0]=='j' else 'attack'
        for t,f in (('first',s),('middle',s+(a_-1)//2),('last',s+a_-1),('back',min(n-1,s+a_+3))): row.append(snap(f'{m} {f} {t}',st,m,m,f))
        if len(row)==8: out.append(row); row=[]
    if row: out.append(row+[Image.new('RGB',sz)]*(8-len(row)))
    return out
if __name__=='__main__':
    a=sys.argv[1:] or ['all']; os.makedirs(ROOT+'/tests/out',exist_ok=True); errs=[]
    with sync_playwright() as p:
        if a[0]=='legend':
            for l,(w,h) in ((0,(1280,720)),(1,(1280,720)),(1,(844,390)),(1,(390,844))):
                b,pg=game(p,w,h); l==(pg.evaluate("document.documentElement.lang")=='mn') or pg.evaluate("document.querySelector('#lang').click()"); pg.evaluate("l=>{TT.G.mode='train';TT.G.p=['khuder','nomin'];TT.G.stage='naadam';TT.fight();TT.G.boxes=1;TT.F.phase='fight';TT.F.p[0].x=-.55;TT.F.p[1].x=.55;for(let i=0;i<20;i++)TT.tick();TT.F.start(TT.F.p[0],'hk');for(let i=0;i<13;i++)TT.tick();for(let i=0;i<60;i++)TT.view.camera(1/60);TT.view.render(1/60)}",l); pg.screenshot(path=f'{ROOT}/tests/out/boxes_legend_{l}_{w}.jpg',type='jpeg',quality=88); b.close()
            raise SystemExit
        b,pg=game(p,480,400); pg.on('pageerror',lambda e:errs.append(str(e))); pg.evaluate(JS)
        if a[0]=='pair':
            _,x,y,m=a[:4]; g=float(a[4]) if len(a)>4 else None
            r=pg.evaluate('''([x,y,m,g])=>{BX.start(x,y);const F=TT.F,V=TT.view,[p,o]=F.p,go=d=>{p.set('idle');o.set('idle');F.proj=[];p.x=-d/2;o.x=d/2;p.face=1;o.face=-1;o.hp=o.hp0;p.hitDone=0;o.kv=p.kv=0;p.stop=o.stop=0;F.start(p,m);F.freeze=0;for(let i=0;i<90;i++){const h=o.hp;F.step([{},{}]);if(o.hp<h)return p.f}return 0};
             let d=g;if(!g){for(d=3.6;d>.5&&!go(d);d-=.02);}const f=go(d);return [d,f,F.p[0].x,F.p[1].x]}''',[x,y,m,g])
            pg.evaluate('''([d,f,X,Y,m])=>{const F=TT.F,V=TT.view,[p,o]=F.p;p.x=X;o.x=Y;o.kv=0;p.state=m[0]==='j'?'jump':'attack';p.clip=p.move=m;p.f=f;o.set(o.c.stand||'idle');o.state='idle';o.f=0;o.face=-1;o.y=0;o.hurtT=0;for(let i=0;i<12;i++)V.sync(F);for(const a of V.actors)a.look.smear.value=a.look.flash.value=0;V.boxes(F,true);BX.only(0);BX.cam((X+Y)/2,1.2,3);V.r.render(V.scene,V.cam)}''',[*r,m])
            f=f'{ROOT}/tests/out/pair_{x}_{y}_{m}.jpg'; pg.screenshot(path=f,type='jpeg',quality=90); print(f,r)
        else:
            for i in (['khuder','nomin','tomor','tselmeg','salkhi','suren','erkhem','zairan','mangas'] if a[0]=='all' else a[0].split(',')):
                rows=pics(pg,i,a[1].split(',') if len(a)>1 else None); f=f'{ROOT}/tests/out/boxes_{i}.jpg'; sheetimg(rows,f); print(f,flush=True)
        print('errors',errs); b.close()
