# How soon the game can be seen, and what happens to somebody who is quicker than the rest of it: python3 tests/start.py [megabits a second]
import time,sys; from st3h import *; import pw
MB=float(sys.argv[1]) if len(sys.argv)>1 else 40; bad=[]
gate=threading.Lock(); orig=pw.H.copyfile
def slow(s,src,dst): # one line for all files together
    while (c:=src.read(65536)):
        with gate: time.sleep(len(c)*8/1e6/MB)
        try: dst.write(c)
        except OSError: return
def ck(n,ok,v=''): print('ok  ' if ok else 'FAIL',n,v); ok or bad.append(n)
def early(p,**k):
    pw.H.copyfile=orig; b,pg=open_page(p,'index.html',640,360,early=1); pg.on('pageerror',lambda e:bad.append(str(e)[:200])); return b,pg
with sync_playwright() as p:
    for hero in ('suren','salkhi'):
        b,pg=early(p); pg.wait_for_function('window.TT',timeout=60000); pg.evaluate("h=>localStorage.setItem('tt.hero',h)",hero)
        pw.H.copyfile=slow; t0=time.time(); pg.reload(); pg.wait_for_function('window.TT&&TT.G.screen==="title"',timeout=240000); t1=time.time()-t0; full=pg.evaluate("!!TT.view.full")
        ck(f'{hero}: the home page is there before the others',not full,f'{t1:.1f} s')
        pg.click('#menu [data-k=how]'); pg.wait_for_timeout(1500); ck('the controls page needs nobody',pg.evaluate("document.querySelector('#over').classList.contains('on')&&[...document.querySelectorAll('#over .tabs img')].every(i=>i.complete&&i.naturalWidth>0||!i.offsetParent)")); pg.keyboard.press('Escape'); pg.wait_for_timeout(200)
        pg.click('#menu [data-k=cpu]'); pg.wait_for_timeout(200); s=pg.evaluate("[document.querySelector('#load').classList.contains('on'),TT.G.screen,document.querySelector('#load .bar i').style.width]"); ck('too quick: the bar, and nothing breaks',s[0] and s[1]=='title',s)
        for _ in range(4): pg.keyboard.press('Enter')
        pg.wait_for_function('TT.view.full',timeout=400000); t2=time.time()-t0; pg.wait_for_function("TT.G.screen==='select'",timeout=20000); ck('then it goes where they wanted, once',not pg.evaluate("document.querySelector('#load').classList.contains('on')"),f'{t2:.1f} s for everything')
        pg.evaluate("TT.G.p=['zairan','mangas'];TT.G.mode='cpu';TT.fight();TT.tick()"); ck('a fight with two who came late',pg.evaluate("TT.view.actors.length")==2)
        b.close()
    # one file does not arrive: it is asked for again; never: the player is told
    b,pg=early(p); n=[0]
    def once(r):
        n[0]+=1; r.abort() if n[0]==1 else r.continue_()
    pg.route('**/assets/zairan.json',once); pg.reload(); pg.wait_for_function('window.TT&&TT.view.full',timeout=240000); ck('a lost file is fetched again',n[0]==2,n); b.close()
    b,pg=early(p); pg.route('**/assets/zairan.json',lambda r:r.abort()); pg.reload(); pg.wait_for_function('window.TT&&TT.G.screen==="title"',timeout=240000); pg.click('#menu [data-k=cpu]'); pg.wait_for_function("/could not load|чадсангүй/.test(document.querySelector('#loadT').textContent)",timeout=60000); ck('a file that never comes: they are told',1); b.close()
print('BAD',bad); sys.exit(1 if bad else 0)
