# used by: python3 tests/impact.py clean
LEFT='''()=>{const V=TT.view,B=V.brute,fx=V.fx,S=V.stage,bad=[],w=(k,v)=>{if(v)bad.push(k+'='+v)};
 w('marks',B.marks.used);w('slabs',B.slabs.used);w('scraps',B.scraps.used);w('arrows',B.arrows.used);w('stones',fx.rocks.filter(q=>q.life>0).length);w('wraiths',B.wraiths.L.filter(q=>q.on||q.g.visible).length);
 w('line',B.line.visible);w('hold',B.hold>0);w('owed',!!B.owed);w('fin',!!B.fin);w('wave',S.wave.value.w>0);w('pull',S.pull.value.y>0);w('sag',S.sag>0);w('earth',!!fx.earth);w('scar',fx.scar.m.visible);w('kick',Math.abs(B.k.x)+Math.abs(B.k.y)+B.push>.001);
 for(const a of V.actors)if(a.wear){w(a.id+' worn',a.wear.level||a.wear.dirt);w(a.id+' mask',a.look.wear.value.x+a.look.wear.value.y);w(a.id+' pieces',a.wear.fly.filter(f=>f.on||f.parts.some(m=>m.visible)).length);w(a.id+' cut',a.wear.meshes.filter(m=>m.own.drawRange.count<m.src.length).length)}
 return bad}'''
MESS='''([a,b,st,o])=>{IM.fight(a,b,st,o||{});for(const m of ['s1','s2','s3','hp','sup1','sup']){IM.at(-.4,.3);TT.F.p[0].meter=300;IM.go(m);IM.step(70)}IM.at(2.6,.2);IM.go('hk');IM.step(40);for(const p of TT.F.p){p.hp=p.hp0*.2}IM.step(3);const B=TT.view.brute;return [B.marks.used,B.slabs.used,B.scraps.used,TT.view.fx.rocks.filter(q=>q.life>0).length,TT.view.actors.map(a=>a.wear?.level).join()]}'''
def run(pg,errs):
    bad=0
    def check(name,extra='',live=()):
        nonlocal bad; J('for(let i=0;i<3;i++)TT.view.render()'); r=[q for q in pg.evaluate(LEFT) if q.split('=')[0] not in live]; bad+=bool(r); print('ok  ' if not r else 'FAIL',name,extra,r or '',flush=True)
    J=pg.evaluate; J("TT.view.render=()=>TT.view.brute.drawn()")
    base=J("[TT.view.scene.children.length,TT.view.r.info.memory.geometries]")
    for a,b,st in (('khuder','khuder','naadam'),('tselmeg','nomin','khuvsgul'),('mangas','tomor','waste'),('salkhi','tselmeg','altai'),('tomor','salkhi','home'),('suren','suren','altai')):
        m=J(MESS,[a,b,st]); print('    mess',a,b,st,m)
        J("()=>{const F=TT.F;F.p[1].hp=1;for(let i=0;i<2400&&TT.F.round===1;i++){if(F.phase==='fight'&&i%60===0){IM.at(-.4,.3);IM.go('hp')}IM.one()}}"); check('next round',str(J('TT.F.round')),('earth',)+(('marks','pull','sag') if a=='mangas' else ()))
        J(MESS,[a,b,st]); J("TT.fight()"); check('rematch')
        J(MESS,[a,b,st]); J("TT.title()"); check('title')
        J(MESS,[a,b,st]); J("TT.G.turn=0;TT.G.stage='naadam';TT.select()"); check('select')
        J(MESS,[a,b,st]); J("TT.G.stage='naadam';TT.G.p=['khuder','nomin'];TT.opening(()=>{})"); J("for(let i=0;i<20;i++)TT.view.idleActors(1/60)"); check('cutscene'); J("TT.endCut()")
        m=J(MESS,[a,b,st,{'wins':1}]); J("()=>{const F=TT.F;F.p[0].wins=1;F.p[1].hp=1;for(let i=0;i<2400&&TT.G.screen==='hud';i++){if(F.phase==='fight'&&i%60===0){IM.at(-.4,.3);IM.go('hp')}IM.one()}}"); w=J('TT.G.screen'); J("TT.title()"); check('results, left again',w) # behind the poster the broken ground stays (Brute.settle)
    # practice: clothes come back with the health
    J("()=>{TT.G.mode='train';TT.G.p=['khuder','tomor'];TT.G.stage='naadam';TT.fight();TT.F.p[1].hp=200;IM.step(3)}"); w=J("TT.view.actors[1].wear.level"); J("IM.step(200)"); print('practice: worn',w,'then',J("TT.view.actors[1].wear.level"))
    # mirror match: only the one who was hit comes apart
    J("IM.fight('tomor','tomor','naadam')"); J("TT.F.p[1].hp=200;IM.step(3)"); r=J("TT.view.actors.map(a=>[a.wear.level,a.look.wear.value.y,a.wear.meshes.filter(m=>m.own.drawRange.count<m.src.length).length])"); bad+=r[0]!=[0,0,0] or r[1][0]!=2; print('ok  ' if r[0]==[0,0,0] else 'FAIL','mirror',r)
    J("TT.title()"); print('scene objects before/after',base[0],J("TT.view.scene.children.length")); print('ERR',errs); return bad or None
def rules(pg,errs):
    J=pg.evaluate; J("TT.view.render=()=>{}"); bad=0
    def check(name,ok,note=''):
        nonlocal bad; bad+=not ok; print('ok  ' if ok else 'FAIL',name,note,flush=True)
    # the picture never changes the fight: the same two computers, once with everything drawn and once with nothing
    r=J('''async()=>{const {Fight}=await import('./js/sim.js'),{AI}=await import('./js/ai.js'),out=[];
      for(const [a,b] of [['khuder','tomor'],['tselmeg','nomin'],['salkhi','mangas'],['suren','khuder'],['erkhem','khuder'],['zairan','suren'],['tomor','zairan']]){const run=(F,step)=>{const h=[];const A=[new AI(0,F,.7),new AI(1,F,.7)];A[0].seed=5;A[1].seed=9;for(let i=0;i<2600&&F.phase!=='over'&&F.phase!=='ko';i++){step(F,[A[0].next(),A[1].next()]);h.push(F.p.map(p=>[p.x.toFixed(5),p.y.toFixed(5),p.hp,p.state,p.f].join()).join('|'))}return h};
       const opt={seed:1234,need:1},plain=run(new Fight(a,b,TT.view.frames,opt),(F,i)=>F.step(i));
       TT.G.mode='two';TT.G.p=[a,b];TT.G.stage='naadam';TT.fight();const F=new Fight(a,b,TT.view.frames,opt);const seen=run(F,(F,i)=>{F.step(i);TT.view.events(F,()=>{});TT.view.sync(F);TT.view.camera(1/60)});
       out.push([a,b,plain.length,plain.length===seen.length&&plain.every((v,i)=>v===seen[i])])}return out}''')
    for a,b,n,same in r: check(f'the fight is the same with and without the picture: {a}, {b}, {n} steps',same)
    # the silence of the clean cut, in pictures of a sixtieth
    n=J("()=>{IM.fight('tomor','khuder','naadam');IM.at(-.8,.6);IM.go('s1');IM.until('hit');const t=TT.F.t;let n=0;while(TT.F.t===t&&n<99){IM.one();n++}return n}"); check('the clean cut holds everything for about 0.2 s',9<=n<=15,n)
    # chained light blows stay quick
    s=J("()=>{IM.fight('khuder','nomin','naadam');const V=TT.view;let m=0;for(let k=0;k<6;k++){IM.at(-.3,.2);IM.go('lp');for(let i=0;i<16;i++){IM.one();m=Math.max(m,V.shake,Math.abs(V.brute.k.x))}}return [m,V.brute.marks.used,V.brute.slabs.used,V.brute.hold]}"); check('six light blows: hardly any shake, no marks',s[0]<.02 and s[1]==0 and s[2]==0 and s[3]<=0,s)
    # Low and Off
    for amp,k in ((1,'full'),(.4,'low'),(0,'off')):
        J("k=>{TT.settings.prefs.shake=k;TT.view.amp={full:1,low:.4,off:0}[k];TT.view.calm=k==='off'}",k)
        m=J("()=>{IM.fight('khuder','tomor','naadam');const V=TT.view,B=V.brute,o=B.lens.bind(B);let m=0;B.lens=(c,T,d)=>{const x=c.position.x-V.camP.x,y=c.position.y-V.camP.y;o(c,T,d);m=Math.max(m,Math.abs(x),Math.abs(y),Math.abs(c.position.x-V.camP.x),Math.abs(c.position.y-V.camP.y),Math.abs(c.position.z-V.camP.z)*.2)};for(const q of ['s2','s3','sup']){IM.at(-.4,.4);TT.F.p[0].meter=300;IM.go(q);IM.step(120)}delete B.lens;return +m.toFixed(3)}"); check(f'camera moved off its place at most, {k}',m==0 if amp==0 else m>0,m)
    J("TT.settings.prefs.shake=null;TT.view.amp=1;TT.view.calm=false")
    # Dolgor kneels: no last blow
    y=J("()=>{const G=TT.G;G.mode='story';G.S={me:'khuder',ch:11,got:[],met:[],flags:{end:'strike'},queue:['dolgor']};G.C={o:{},last:1,stage:'home'};G.leg=0;G.half=0;G.p=['khuder','dolgor'];G.stage='home';TT.fight();const F=TT.F,B=TT.view.brute;IM.acc=0;F.phase='fight';F.p[1].hp=5;IM.at(-.4,.2);IM.go('s2');let fin=0,n=0;for(;n<200&&!F.yielded;n++)IM.one();for(let i=0;i<30;i++){IM.one();fin=fin||!!B.fin||!!TT.out.k}return [F.yielded,!!fin,!!TT.view.actors[1].wear]}"); check('Dolgor kneels without a last blow, in whole clothes',y==[True,False,False],y)
    ko=J("()=>{IM.fight('khuder','tomor','naadam',{hp:.02,wins:1});IM.at(-.4,.3);IM.go('lp');IM.until('ko');const a=!!TT.view.brute.fin;IM.fight('khuder','tomor','naadam',{hp:.02,wins:1});IM.at(-.4,.3);IM.go('hp');IM.until('ko');return [a,TT.view.brute.fin?.id]}"); check('a light blow ends it plainly, a heavy one does not',ko==[False,'khuder'],ko)
    J("TT.title()"); print('ERR',errs); return bad or None
