# The living steppe in the story (js/steppe.js): python3 tests/steppe.py cost            draw calls, triangles and the time a cut needs to begin, against a fight on the Naadam field
#   python3 tests/steppe.py pics <folder> <WxH> [touch] [calm] <line.cut@u,u> ...        pictures at those moments (0 to 1) of a cut
#   python3 tests/steppe.py clean                                                        nothing is left for the fight that follows
from g1 import *
import sys, io
CUTS = [('prologue_0', 0), ('prologue_0', 2), ('prologue_0', 3), ('prologue_1', 3), ('end_suren', 1), ('fin_last', 1)]
JS = '''async()=>{const {scene}=await import('./js/scenes.js'),T=TT,G=T.G,V=T.view; T.snd.play=()=>{}; V.fade=0; document.head.insertAdjacentHTML('beforeend','<style>body>*:not(canvas){visibility:hidden!important}</style>');
 const LEN={prologue_0:17.5,prologue_1:14.5,end_suren:9.2,fin_last:9.9};
 const E0=T.cine.enter.bind(T.cine);T.cine.enter=(...a)=>{const t=performance.now();E0(...a);ST.ms=Math.round(performance.now()-t)};
 window.ST={
  enter(id,k){const me=/end_suren|fin/.test(id)?'suren':'khuder',x={me,op:'dolgor',stage:'home',met:['khuder','salkhi','nomin','tomor','tselmeg'],boy:true,n:1}; G.p=[me,'dolgor'];G.S={me,met:x.met,got:[],flags:{boy:'yes',end:'name'},ch:0};G.stage='home';G.mode='story';G.C=null;
   const all=scene(id,x),c=all[k],a=c.at||0,b=all[k+1]?.at??1; this.d=(b-a)*(LEN[id]||10); this.t=0; const t=performance.now(); T.play([{dur:this.d,cuts:[{...c,at:0,in:null,out:null}]},{dur:9,cuts:[{...c,at:0}]}],()=>{}); return Math.round(performance.now()-t)},
  prepared(id,k){const c={...scene(id,{me:/end_suren|fin/.test(id)?'suren':'khuder',op:'dolgor',stage:'home',met:['khuder','salkhi','nomin','tomor','tselmeg'],boy:true,n:1})[k],at:0,in:null,out:null};T.cine.begin([{cuts:[c]}]);let n=0,m=0;while(T.cine.soon?.length&&n++<9999){const t=performance.now();T.cine.ahead();m=Math.max(m,performance.now()-t)}const t=performance.now();T.cine.shot({cuts:[c]});return [n,Math.round(m),Math.round(performance.now()-t)]},
  async ready(){for(let i=0;i<4000&&T.cut.busy;i++)await new Promise(r=>setTimeout(r,5))},
  to(u){const c=T.cut; while(this.t<u*this.d-1e-6){const d=Math.min(1/60,u*this.d-this.t);this.t+=d;c.v=null;c.t=Math.min(this.t,this.d*.9999);T.cine.tick(d,Math.min(.9999,this.t/this.d));V.idleActors(d);V.camera(d);V.stage.update(d,0)}},
  cost(){const r=V.r,i=r.info,was=i.autoReset;i.autoReset=false;i.reset();V.render(1/60);const o=[i.render.calls,i.render.triangles];i.autoReset=was;return o},
  fight(){G.mode='train';G.p=['khuder','nomin'];G.stage='naadam';T.fight();for(let i=0;i<150;i++){T.F.step([{},{}]);V.events(T.F,()=>{});V.sync(T.F)}V.camera(1/60);V.stage.update(1/60,0)}}}'''
def ready(p, w, h, **k):
    b, pg = game(p, w, h, **k); pg.on('pageerror', lambda e: print('ERR', str(e)[:300])); pg.evaluate(JS); return b, pg
def go(pg, i, k):
    ms = pg.evaluate('([i,k])=>ST.enter(i,k)', [i, k]); pg.evaluate('ST.ready()'); return ms
if __name__ == '__main__':
    A = sys.argv[1:] or ['cost']; what = A.pop(0)
    with sync_playwright() as p:
        if what == 'cost':
            for name, w, h, k in (('desk', 1280, 720, {}), ('phone', 844, 390, dict(has_touch=True, is_mobile=True))):
                b, pg = ready(p, w, h, **k); pg.evaluate('ST.fight()'); print(name, 'low', pg.evaluate('TT.view.low'), 'fight', pg.evaluate('ST.cost()'), flush=True); pg.evaluate('TT.title()')
                for i, c in CUTS:
                    ms = go(pg, i, c); ms2 = pg.evaluate('ST.ms'); r = []
                    for u in (.1, .9): pg.evaluate('u=>ST.to(u)', u); r.append(pg.evaluate('ST.cost()'))
                    pre = pg.evaluate('([i,k])=>ST.prepared(i,k)', [i, c])
                    cpu = pg.evaluate("()=>{const V=TT.view,t=performance.now();for(let i=0;i<30;i++){TT.cine.tick(1/60,.95);V.idleActors(1/60);V.stage.update(1/60,0)}return +((performance.now()-t)/30).toFixed(2)}")
                    print(name, f'{i}.{c}', 'calls, triangles', r, 'ms at the cut: cold', ms2, 'prepared [frames, longest piece, cut]', pre, 'a step in ms', cpu, flush=True)
                b.close()
        if what == 'pics':
            out, size = A.pop(0), A.pop(0); w, h = map(int, size.split('x')); k = {}
            if A[0] == 'touch': A.pop(0); k = dict(has_touch=True, is_mobile=True)
            if A[0] == 'calm': A.pop(0); k['reduced_motion'] = 'reduce'
            os.makedirs(out, exist_ok=True); b, pg = ready(p, w, h, **k)
            for a in A:
                a, _, us = a.partition('@'); i, _, c = a.partition('.'); go(pg, i, int(c))
                for u in us.split(','):
                    pg.evaluate('u=>{ST.to(u);TT.view.render(1/60)}', float(u)); pg.screenshot(path=f'{out}/{i}.{c}_{u}_{size}.jpg', type='jpeg', quality=92); print(a, u, flush=True)
            b.close()
        if what == 'clean':
            b, pg = ready(p, 960, 540); pg.evaluate('ST.fight()'); look = '''()=>{const V=TT.view,S=V.stage,c=S.key.shadow.camera;V.render(1/60);return JSON.stringify([V.scene.children.filter(o=>o.visible).length,S.g.children.filter(o=>o.visible).length,S.off,S.aim,...[c.left,c.right,c.top,c.bottom,c.far].map(v=>+v.toFixed(4)),S.key.shadow.mapSize.x,S.breath.value,S.key.intensity,S.hemi.intensity,V.scene.fog.near,V.scene.fog.far,V.breeze??null,V.rate??1])}'''
            a = pg.evaluate(look); mem = lambda: pg.evaluate('[TT.view.r.info.memory.geometries,TT.view.r.info.memory.textures]'); m0 = mem(); M = []
            for n in range(3):
                for i, c in CUTS: go(pg, i, c); pg.evaluate('ST.to(.5);TT.view.render(1/60)')
                pg.evaluate('ST.fight()'); z = pg.evaluate(look); M.append(mem())
            print('the same' if a == z else f'DIFFERENT\n{a}\n{z}', 'geometries, textures', m0, M); b.close()
