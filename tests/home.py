# The home page (js/home.js and the #title rules in index.html): python3 tests/home.py            every entry is reachable, nothing overlaps, touch, mouse, coming back from a fight
#   python3 tests/home.py pics <WxH> <en|mn> <fresh|old> <id> [seconds] [entry] [lg|calm]          one picture: tests/out/home_<WxH>_<lang>_<id>.jpg
from g1 import *
OUT=ROOT+'/tests/out/'; os.makedirs(OUT,exist_ok=True); errs=[]; bad=[]
def ok(n,v,x=''): print('ok  ' if v else 'FAIL',n,x if not v else '',flush=True); v or bad.append(n)
STEP="n=>{for(let i=0;i<n;i++){TT.view.idleActors(1/60);TT.home.tick(1/60);TT.view.camera(1/60);TT.view.stage.update(1/60,0)}TT.view.render(1/60)}"
def start(p,w,h,l='en',fresh=False,who='suren',**k):
    small=min(w,h)<500; b,pg=open_page(p,'index.html',w,h,has_touch=small,is_mobile=small,**k); pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.evaluate("([l,f,h])=>{localStorage.setItem('tt.lang',l==='mn'?1:0);f||localStorage.setItem('tt.met','1');localStorage.setItem('tt.hero',h)}",[l,fresh,who]); pg.reload(); fonts(pg)
    pg.wait_for_function('window.TT&&TT.G.screen==="title"',timeout=120000); return b,pg
def pics(p,wh,l,fresh,who,secs=9,key='',*more):
    w,h=map(int,wh.split('x')); b,pg=start(p,w,h,l,fresh=='fresh',who,**({'reduced_motion':'reduce'} if 'calm' in more else {})); pg.evaluate("TT.G.auto=1;TT.view.locked=1")
    if 'lg' in more: pg.evaluate("document.documentElement.classList.add('lg')")
    pg.evaluate("k=>{TT.title();k&&document.querySelector(`[data-k=${k}]`).onpointerenter()}",key); pg.evaluate(STEP,int(float(secs)*60)); f=f'{OUT}home_{wh}_{l}_{who}.jpg'; pg.screenshot(path=f,type='jpeg',quality=92); print(f); b.close()
LAY='''()=>{const B=[...document.querySelectorAll('#menu button,#corner button')],nm=e=>e.dataset.k||e.id,cur=()=>nm(document.querySelector('#menu .hot,#corner .hot')),G={},V=innerWidth,H=innerHeight;
 for(const e of B){G[nm(e)]=[];for(const k of ['up','down','left','right']){B.forEach(x=>x.classList.toggle('hot',x===e));TT.nav(k);G[nm(e)].push(cur())}}
 const seen=new Set([nm(B[0])]),q=[nm(B[0])];while(q.length)for(const v of G[q.pop()])if(!seen.has(v)){seen.add(v);q.push(v)}
 const R=[...B,document.querySelector('#title .head'),document.querySelector('#hello')].map(e=>[nm(e)||e.className,e.getBoundingClientRect()]).filter(([,r])=>r.height),over=[];
 R.forEach(([n,a],i)=>R.slice(i+1).forEach(([m,b])=>{if(a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1)over.push(n+'/'+m)}));
 {const a=document.querySelector('#hB').getBoundingClientRect();for(const [n,b] of R)if(a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1)over.push(n+'/the script')}
 return {n:B.length,seen:seen.size,over,out:R.filter(([,r])=>r.left<-1||r.right>V+1||r.top<0||r.bottom>H+1).map(x=>x[0]),low:Math.min(...B.map(e=>e.getBoundingClientRect().height))}}'''
def press(p):
    for w,h in((1920,1080),(1280,720),(2560,1080),(844,390),(390,844)):
        b,pg=start(p,w,h,'mn',True); E=pg.evaluate; E("TT.view.render=()=>{}"); hot=lambda:E("(e=>e&&(e.dataset.k||e.id))(document.querySelector('#menu .hot,#corner .hot'))")
        for l in('mn','en'):
            for big in(0,1):
                for fresh in(1,0):
                    E("([l,g,f])=>{TT.lang=l==='mn'?1:0;document.documentElement.classList.toggle('lg',!!g);f?localStorage.removeItem('tt.met'):localStorage.setItem('tt.met','1');TT.title(2)}",[l,big,fresh]); r=E(LAY)
                    ok(f'{w}x{h} {l}{" big" if big else ""}{" first visit" if fresh else ""}',r['n']==11==r['seen'] and not r['over'] and not r['out'] and r['low']>=(39 if min(w,h)<500 else 24),r)
        E("document.documentElement.classList.remove('lg')"); E("TT.title(2)")
        if min(w,h)<500: pg.tap('#menu [data-k=two]'); ok('finger',E('TT.G.screen')=='select')
        if (w,h)==(1280,720):
            pg.hover('#menu [data-k=train]'); ok('mouse',hot()=='train'); pg.click('#lang'); ok('the language changes the words and nothing else',hot()=='train' and E("TT.view.actors.length===1&&!!TT.cine.s&&TT.G.screen==='title'")); pg.click('#set'); pg.keyboard.press('Escape'); pg.wait_for_timeout(80); ok('settings and back',E("TT.G.screen==='title'&&!document.querySelector('#over.on')"))
            E("TT.G.auto=1;TT.title()"); a=E("()=>{const p=TT.home.p;TT.nav('down');return p}"); pg.keyboard.press('ArrowDown'); ok('the brush can be skipped',a<1 and E('TT.home.p')==1)
            left=lambda:E("()=>[TT.view.scene.children.length,TT.view.stage.g.children.length,TT.view.stage.g.children.map(o=>o.scale.y).join()]"); E("TT.title()"); x=left()
            E("()=>{TT.G.mode='cpu';TT.G.p=['nomin','khuder'];TT.G.stage='orkhon';TT.fight()}"); ok('a fight has its own hills and light',E("TT.view.stage.u.mt.length&&TT.view.stage.g.children.filter(o=>TT.view.stage.u.mt.includes(o.material)).every(o=>o.scale.y===1)&&!TT.home.script.parent.parent&&!TT.view.shot")); E("TT.title()"); ok('and leaves nothing behind',left()==x,(x,left())); ok('whoever fought last stands here',E('TT.view.actors[0].id')=='nomin')
        b.close()
if __name__=='__main__':
    with sync_playwright() as p:
        pics(p,*sys.argv[2:]) if sys.argv[1:2]==['pics'] else press(p)
    print('errors',errs,'BAD',bad); sys.exit(bool(errs or bad))
