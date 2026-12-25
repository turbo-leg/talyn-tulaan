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
        nonlocal bad; r=[q for q in pg.evaluate(LEFT) if q.split('=')[0] not in live]; bad+=bool(r); print('ok  ' if not r else 'FAIL',name,extra,r or '',flush=True)
    J=pg.evaluate; J("TT.view.render=()=>{}")
    base=J("[TT.view.scene.children.length,TT.view.r.info.memory.geometries]")
    for a,b,st in (('khuder','khuder','naadam'),('tselmeg','nomin','khuvsgul'),('mangas','tomor','waste'),('salkhi','tselmeg','altai'),('tomor','salkhi','home')):
        m=J(MESS,[a,b,st]); print('    mess',a,b,st,m)
        J("()=>{const F=TT.F;F.p[1].hp=1;for(let i=0;i<2400&&TT.F.round===1;i++){if(F.phase==='fight'&&i%60===0){IM.at(-.4,.3);IM.go('hp')}IM.one()}}"); check('next round',str(J('TT.F.round')),('earth',)+(('marks','pull','sag') if a=='mangas' else ()))
        J(MESS,[a,b,st]); J("TT.fight()"); check('rematch')
        J(MESS,[a,b,st]); J("TT.title()"); check('title')
        J(MESS,[a,b,st]); J("TT.G.turn=0;TT.G.stage='naadam';TT.select()"); check('select')
        J(MESS,[a,b,st]); J("TT.G.stage='naadam';TT.G.p=['khuder','nomin'];TT.opening(()=>{})"); J("for(let i=0;i<20;i++)TT.view.idleActors(1/60)"); check('cutscene'); J("TT.endCut()")
        m=J(MESS,[a,b,st,{'wins':1}]); J("()=>{const F=TT.F;F.p[0].wins=1;F.p[1].hp=1;for(let i=0;i<2400&&TT.G.screen==='hud';i++){if(F.phase==='fight'&&i%60===0){IM.at(-.4,.3);IM.go('hp')}IM.one()}}"); check('results',J('TT.G.screen')); J("TT.title()")
    # practice: clothes come back with the health
    J("()=>{TT.G.mode='train';TT.G.p=['khuder','tomor'];TT.G.stage='naadam';TT.fight();TT.F.p[1].hp=200;IM.step(3)}"); w=J("TT.view.actors[1].wear.level"); J("IM.step(200)"); print('practice: worn',w,'then',J("TT.view.actors[1].wear.level"))
    # mirror match: only the one who was hit comes apart
    J("IM.fight('tomor','tomor','naadam')"); J("TT.F.p[1].hp=200;IM.step(3)"); r=J("TT.view.actors.map(a=>[a.wear.level,a.look.wear.value.y,a.wear.meshes.filter(m=>m.own.drawRange.count<m.src.length).length])"); bad+=r[0]!=[0,0,0] or r[1][0]!=2; print('ok  ' if r[0]==[0,0,0] else 'FAIL','mirror',r)
    J("TT.title()"); print('scene objects before/after',base[0],J("TT.view.scene.children.length")); print('ERR',errs); return bad or None
