# One night of the story is one place at one hour. For every chapter: the last picture before the fight, the first picture of the fight,
# the last one, and the first one after it, must agree in place, light, sky, wind (and the first two in where people stand).
#   python3 tests/places.py                      all chapters, numbers only (rendering off)
#   python3 tests/places.py heroes               the same with every hero, who each have other openings
#   python3 tests/places.py sheet [WxH] [ids]    the same walk with pictures: tests/out/places_<WxH>.jpg, one row a chapter
# ids: 1 1e 2 3 4 5 6 6b 7 8 8z 8y 9 9s 9t 10, and 1h 5h: the same night on a hero's own ground (SHADE)
from st3h import *
import sys
# chapter in SAGA, hero, flags
CH={'1':(0,'tomor',{}),'1e':(0,'khuder',{}),'2':(1,'nomin',{}),'2h':(1,'salkhi',{}),'3':(2,'suren',{}),'4':(3,'khuder',{}),'4h':(3,'nomin',{}),'5':(4,'nomin',{}),'5su':(4,'suren',{}),'5h':(4,'tomor',{}),
    '6':(5,'khuder',{'road':'drum','name':1}),'6h':(5,'tselmeg',{'road':'drum','name':1}),'6b':(5,'khuder',{'road':'smoke','box':1}),'7':(6,'tomor',{}),'8':(7,'suren',{}),'8z':(8,'tomor',{}),'8y':(8,'zairan',{}),
    '9':(9,'nomin',{}),'9s':(10,'erkhem',{}),'9t':(10,'suren',{}),'10':(11,'khuder',{}),'3z':(2,'zairan',{})}
# what may differ, and why
SIT='she sits in a small ger, they fight in a wide one: another model, the same hour and the same lamp'
ALLOWED={('10','told','before'):SIT,('10','last','after'):SIT,('10','last','victory'):SIT+' (between its halves there is no victory)',
         ('6b','told','before'):'it begins outside, on the way in; from the second picture on we are inside',('6b','last','after'):SIT,
         ('4','told','before'):'one candle in the dark, seen from very near: less moon and nearer mist, the same sky',('4h','told','before'):'as in 4',
         ('8z','told','before'):'he is shown against the same low sun; the fight has the light on their faces',('8y','told','before'):'as in 8z'}
JS='''window.PL={
 light(){const S=TT.view.stage,u=S.u,c=x=>[x.r,x.g,x.b],o={id:S.id,time:S.hour||'',key:c(S.key.color).map(v=>v*S.keyI),hemi:c(S.hemi.color).map(v=>v*S.hemiI),low:c(S.hemi.groundColor).map(v=>v*S.hemiI),off:S.off.map(v=>v/4),fog:c(S.scene.fog.color),haze:[S.scene.fog.near/40,S.scene.fog.far/100],wind:[S.breath?.value??1]};
  if(u.sky)Object.assign(o,{a:c(u.sky.a.value),b:c(u.sky.b.value),c:c(u.sky.c.value),sun:u.sky.sun.value.toArray(),k:u.sky.k.value.toArray(),mt:c(u.mt[0].color),ground:c(u.gr.ga.value),dirt:c(u.gr.gd.value),grass:c(u.gs.b.value)});
  return o},
 men(){const V=TT.view;return [V.cam.position.toArray(),V.actors.slice(0,2).map(a=>{const p=a.root.position;return [a.id,p.x,p.y,p.z]})]},
 draw(){const V=TT.view;V.camera(1/60);V.stage.update(1/60,V.camT.x)},
 wait:()=>new Promise(r=>setTimeout(r,0)),
 over:()=>document.querySelector('#over').classList.contains('on'),
 async begin(ch,me,flags,met){const G=TT.G;TT.title();G.mode='story';G.level=1;G.p=[me,null];TT.snd.hush();G.S={me,ch,got:['curd'],met:met.filter(c=>c!==me),flags:{boy:'yes',...flags}};TT.chapter();while(!TT.cut||TT.cut.busy)await this.wait();},
 /** run the line that is showing up to U of its length */
 to(U){const c=TT.cut,s=c.shots[c.i],L=!c.v?s.dur||2.4:s.quick?Math.max(1.7,c.v.len*.74):c.v.len;let n=0;while(TT.cut===c&&c.t/L<U-.002&&n++<4000){const d=Math.min(1/20,Math.max(.002,(U-c.t/L)*L));TT.tickCut(d);if(TT.cut!==c)break;TT.view.idleActors(d);TT.view.camera(d);TT.view.stage.update(d,0)}},
 async next(){const c=TT.cut,i=c.i;TT.nextShot();while(TT.cut===c&&(c.busy||c.i===i))await this.wait();while(TT.cut&&TT.cut.busy)await this.wait();},
 /** to the last picture of this list of shots */
 async last(){const c=TT.cut;while(TT.cut===c&&c.i<c.shots.length-1)await this.next();this.to(.999)},
 async sheetOff(k=0){let n=0;while(this.over()&&n++<9){const b=document.querySelectorAll('#sheet .ch button,#sheet .btn');b[k].click();await this.wait();while(TT.cut&&TT.cut.busy)await this.wait()}},
 async play(){TT.endCut(true);await this.wait();await this.sheetOff();while(TT.cut&&TT.cut.busy)await this.wait()},
 ticks(n){while(n--&&TT.G.screen==='hud')this.tick()},
 tick(){TT.tick();if(TT.G.screen==='hud')this.draw()},
 /** win this fight, one leg after the other; what is seen just before it is over */
 win(){const F=TT.F;let n=0,q=null;while(TT.F===F&&TT.G.screen==='hud'&&F.phase!=='end'&&n++<9000){if(F.phase==='fight'){F.p[0].hp=Math.max(F.p[0].hp,300);if(F.opt.survive)F.clock=Math.min(F.clock,3);else{F.p[1].hp=Math.min(F.p[1].hp,40);F.p[0].dmgMul=6;if(F.p[0].free&&F.pt%20===0&&!F.p[1].dead){F.p[0].x=F.p[1].x-1*Math.sign(F.p[1].x-F.p[0].x||1);F.start(F.p[0],'hp')}}}TT.tick();if(TT.G.screen==='hud'&&F.phase!=='end')q=this.light()}return q},
}'''
MET=['khuder','salkhi','nomin','tomor','tselmeg','suren','erkhem']
HEROES=['khuder','nomin','tomor','tselmeg','salkhi','suren','erkhem','zairan']
def diff(a,b,tol=.035):
    out=[]
    for k in a:
        if k in('id','time'):
            if a[k]!=b.get(k): out.append((k,a[k],b.get(k)))
        elif k not in b: out.append((k,'missing'))
        else:
            d=max(abs(x-y) for x,y in zip(a[k],b[k]))
            if d>tol: out.append((k,round(d,3)))
    return out
def walk(pg,key,look):
    """one chapter from its first line to the first line after the fight; look(name) is called where there is something to see"""
    key,_,h=key.partition('@'); ch,me,flags=CH[key]; me=h or me; R={}; ev=pg.evaluate
    ev('([a,b,c,d])=>PL.begin(a,b,c,d)',[ch,me,flags,MET[:2] if ch==1 else MET]); R['told']=ev('PL.light()'); ev('PL.to(.97)'); look('told')
    ev('PL.last()'); R['told2']=ev('PL.light()'); look('told2'); ev('PL.play()')
    if ev('!!TT.cut'):
        ev('PL.to(.8)'); look('opening'); ev('PL.last()'); 
    ev('PL.draw()'); R['before']=ev('PL.light()'); R['men0']=ev('PL.men()'); look('before')
    if ev('!!TT.cut'): ev('PL.play()')
    ev('()=>{TT.tick();PL.draw()}'); R['first']=ev('PL.light()'); R['men1']=ev('PL.men()'); R['matched']=ev('TT.view.matched'); look('first')
    ev('PL.ticks(130)'); R['mid']=ev('PL.light()'); look('fight')
    legs=ev('TT.G.S.queue.length'); half=ev('!!TT.G.C.last')
    for i in range(legs):
        R['last']=ev('PL.win()')
        if i<legs-1: ev('TT.storyWon()'); ev('()=>{TT.tick();PL.draw()}'); R['leg2']=ev('PL.light()')
    ev('()=>{for(let i=0;i<40&&TT.G.screen==="win";i++){TT.out.update(1/60);PL.draw()}}'); R['victory']=ev('PL.light()'); look('victory')
    ev('async()=>{if(TT.G.screen!=="cut")TT.storyWon();while(!TT.cut||TT.cut.busy)await PL.wait()}'); R['after']=ev('PL.light()'); ev('PL.to(.3)'); look('after')
    ev('PL.to(.97)'); R['after2']=ev('PL.light()'); look('after2'); R['me']=me; return R
if __name__=='__main__':
    A=sys.argv[1:]; pics=A[:1]==['sheet']; A=A[1:] if pics else A; size='640x360'
    if A and 'x' in A[0]: size=A.pop(0)
    W,H=map(int,size.split('x')); ids=A or list(CH)
    if ids==['heroes']: ids=[f'{c}@{h}' for h in HEROES for c in('1','2','3','4','5','6','6b','7','8','8z','9','9s')]
    bad=[]; rows=[]; os.makedirs(ROOT+'/tests/out',exist_ok=True)
    with sync_playwright() as p:
        b,pg=game(p,W if pics else 320,H if pics else 180); pg.on('pageerror',lambda e:errs.append(str(e))); pg.evaluate(JS); pg.evaluate('()=>{TT.R=TT.view.render.bind(TT.view);TT.view.render=()=>{};TT.view.fade=0}')
        for key in ids:
            row=[]
            def look(n):
                if not pics: return
                pg.evaluate('TT.R(1e-6)'); row.append(Image.open(io.BytesIO(pg.screenshot(type='jpeg',quality=88))).resize((W*320//max(W,H),H*320//max(W,H))) if W>H else Image.open(io.BytesIO(pg.screenshot(type='jpeg',quality=88))).resize((180,int(180*H/W))))
            r=walk(pg,key,look); rows.append(row); print(f"{key:3} {r['me']:8} told {r['told']['id']}/{r['told']['time']}  fight {r['first']['id']}/{r['first']['time']}  after {r['after']['id']}/{r['after']['time']}  wind {r['first']['wind'][0]}",flush=True)
            for a,c in(('told','before'),('before','first'),('first','mid'),('first','last'),('last','victory'),('last','after')):
                d=diff(r[a],r[c])
                if d:
                    why=ALLOWED.get((key.split('@')[0],a,c)); print('     ','allowed' if why else 'BAD',a,'->',c,d,why or '')
                    if not why: bad.append((key,a,c))
            m=max([abs(x-y) for x,y in zip(r['men0'][0],r['men1'][0])]+[abs(x-y) for q,w in zip(r['men0'][1],r['men1'][1]) for x,y in zip(q[1:],w[1:])])
            if key!='10' and (not r['matched'] or m>.06): print('      BAD people or camera jump',round(m,3),r['matched'],r['men0'],r['men1']); bad.append((key,'men'))
        b.close()
    if pics:
        w,h=rows[0][0].size; n=max(map(len,rows)); im=Image.new('RGB',(w*n,h*len(rows)))
        for j,r in enumerate(rows):
            for i,q in enumerate(r): im.paste(q,(i*w,j*h))
        f=f'{ROOT}/tests/out/places_{size}.jpg'; im.save(f,quality=87); print(f,im.size)
    print('ERR',errs[:4],'BAD',bad); sys.exit(1 if bad or errs else 0)
