# the studio's four seconds: python3 tests/tenger.py
import sys; from st3h import *; import pw
bad=[]
def ck(n,ok,v=''): print('ok  ' if ok else 'FAIL',n,v); ok or bad.append(n)
S="({scr:TT.G.screen,box:!!document.querySelector('#tng'),wait:!!document.querySelector('#tng.wait'),t:document.querySelector('#tng video')?.currentTime,p:document.querySelector('#tng video')?.paused,w:document.querySelector('#tng video')?.videoWidth})"
HOME='window.TT&&TT.G.screen==="title"'
# a browser of a person: no robot, and no sound before a touch
HUMAN="Object.defineProperty(Navigator.prototype,'webdriver',{get:()=>false});let hand=0;for(const k of ['keydown','pointerdown'])addEventListener(k,e=>e.isTrusted&&(hand=1),true);const P=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){return hand||this.muted?P.call(this):Promise.reject(new DOMException('x','NotAllowedError'))}"
def go(p,q='?intro',human=0,**k):
    b,pg=open_page(p,'index.html'+q,960,540,early=1,**k)
    if human: pg.add_init_script(HUMAN); pg.evaluate("sessionStorage.clear()"); pg.reload()
    pg.on('pageerror',lambda e:bad.append(str(e)[:200])); return b,pg
with sync_playwright() as p:
    b,pg=go(p,'',1); pg.wait_for_function("document.querySelector('#tng')",timeout=240000); pg.wait_for_timeout(700); s=pg.evaluate(S); print(s); ck('the home page waits',s['scr']!='title')
    if s['wait']:
        ck('no sound yet: the star waits for a button',s['p']); pg.screenshot(path='/tmp/tng0.png'); pg.keyboard.press('Enter'); pg.wait_for_timeout(1500); s=pg.evaluate(S); print(s)
    ck('it runs',not s['p'] and s['t']>.2 and s['w']==1920,s); pg.screenshot(path='/tmp/tng1.png'); pg.wait_for_function(HOME,timeout=60000); pg.wait_for_function("!document.querySelector('#tng')",timeout=15000); s=pg.evaluate(S); ck('then the home page, and nothing lies over it',not s['box'] and s['scr']=='title')
    pg.reload(); pg.wait_for_function(HOME,timeout=240000); ck('once in a visit',not pg.evaluate(S)['box']); b.close()
    # somebody in a hurry
    b,pg=go(p,'',1); pg.wait_for_function("document.querySelector('#tng')",timeout=240000); pg.wait_for_timeout(600)
    if pg.evaluate(S)['wait']: pg.mouse.click(480,270); pg.wait_for_function("document.querySelector('#tng video').currentTime>.05",timeout=30000); pg.wait_for_timeout(500)
    pg.keyboard.press('Enter'); pg.wait_for_function(HOME,timeout=20000); pg.wait_for_function("!document.querySelector('#tng')",timeout=15000); s=pg.evaluate(S); ck('any button passes it, and chooses nothing on the home page',not s['box'] and s['scr']=='title' and not pg.evaluate("document.querySelector('#over').classList.contains('on')"),s); b.close()
    # the file does not come
    b,pg=go(p); pg.route('**/assets/intro/**',lambda r:r.abort()); pg.evaluate("sessionStorage.clear()"); pg.reload(); pg.wait_for_function(HOME,timeout=240000); ck('no file: the game starts all the same',not pg.evaluate(S)['box']); b.close()
    # and the tests see nothing of it
    b,pg=go(p,''); pg.wait_for_function(HOME,timeout=240000); ck('not for a robot',not pg.evaluate(S)['box']); b.close()
print('BAD',bad); sys.exit(1 if bad else 0)
