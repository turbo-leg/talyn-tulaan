# Developer mode: python3 tests/dev.py  -> tests/out/dev_*.jpg
from g1 import *
errs=[]; bad=[]
def ok(n,v,x=''): print('ok  ' if v else 'FAIL',n,x,flush=True); v or bad.append(n)
with sync_playwright() as p:
    b,pg=game(p,1280,720); pg.on('pageerror',lambda e:errs.append(str(e))); E=pg.evaluate; os.makedirs(ROOT+'/tests/out',exist_ok=True)
    pic=lambda n:(pg.wait_for_timeout(400),E('TT.view.render(1e-6)'),pg.screenshot(path=f'{ROOT}/tests/out/dev_{n}.jpg',type='jpeg',quality=85))
    E("window.R=TT.view.render.bind(TT.view);TT.view.render=()=>{};TT.G.auto=0"); k=lambda x:(pg.keyboard.press(x),pg.wait_for_timeout(110))
    ok('off by default',not E('TT.dev.on()')); E("Object.assign(TT.settings.prefs,{dev:true,skipF:true,hold:true})")
    E("TT.story()"); ok('jump button without a saved story',E("!!document.querySelector('#sheet [data-k=jump]')")); pg.click('#sheet [data-k=jump]'); pg.wait_for_timeout(200)
    n=E("document.querySelectorAll('#sheet [data-ch]').length"); ok('nights',n>=16,n); E("TT.view.render=R"); pic('jump'); pg.click('#sheet [data-me=tselmeg]'); ok('hero',E("document.querySelector('#sheet [data-me=tselmeg]').getAttribute('aria-pressed')")=='true')
    # every place to jump to begins with a line
    for me in ('khuder','tselmeg','zairan'):
        for i in range(n):
            E("TT.view.render=()=>{};TT.title();TT.story()"); pg.click('#sheet [data-k=jump]'); pg.click(f'#sheet [data-me={me}]'); pg.locator('#sheet [data-ch]').nth(i).click(); pg.wait_for_timeout(330)
            r=E("[TT.G.screen,document.querySelector('#dev code')?.textContent]"); r[0]=='cut' and r[1] or bad.append((me,i,r))
    ok('all jumps',not bad)
    # chip, other language, back, waiting
    E("TT.title();TT.G.p=['nomin',null];TT.newStory()"); pg.wait_for_timeout(400); a=E("document.querySelector('#dev code').textContent"); k('Enter'); c=E("document.querySelector('#dev code').textContent"); k('ArrowLeft'); pg.wait_for_timeout(350); d=E("document.querySelector('#dev code').textContent")
    ok('next and back',a==d and a!=c,(a,c,d)); E("TT.view.render=R"); pic('line'); E("TT.view.render=()=>{}")
    # the whole story without a fight: only Enter
    hud=0; ids=[]; st=0
    while st<400:
        st+=1; s=E("[TT.G.screen,document.querySelector('#over').classList.contains('on'),document.querySelector('#dev.on code')?.textContent]"); hud+=s[0]=='hud'; s[2] and s[2] not in ids and ids.append(s[2])
        if s[0]=='title': break
        k('Enter')
    ok('story to the end without a fight',s[0]=='title' and hud==0 and any(i.startswith('fin_last') for i in ids),(st,len(ids)))
    # one fight at a time
    E("Object.assign(TT.settings.prefs,{skipF:false,hold:false})"); E("TT.G.p=['khuder',null];TT.newStory()"); pg.wait_for_timeout(300)
    def tofight():
        for _ in range(60):
            if E('TT.G.screen')=='hud': return
            k('Enter')
    tofight(); E("TT.view.render=R"); pic('fight'); E("TT.view.render=()=>{}"); ok('buttons in the fight',E("document.querySelector('#devF').classList.contains('on')")); k('F2'); pg.wait_for_timeout(300); ok('F2 goes on with the story',E('TT.G.screen')=='cut',E("document.querySelector('#dev code')?.textContent"))
    tofight(); pg.click('#devF button:nth-child(2)'); pg.wait_for_timeout(300); ok('lose shows the end of the match',E('TT.G.screen')=='win')
    E("TT.title();TT.settings.prefs.dev=false;TT.story()"); ok('nothing left when it is off',not E("!!document.querySelector('#sheet [data-k=jump]')")); print('errors',errs,'BAD',bad); b.close()
