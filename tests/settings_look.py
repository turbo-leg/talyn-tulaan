# Pictures of the settings, menus and touch controls at three sizes and in both languages, for looking at; and a check that nothing overlaps.
#   python tests/settings_look.py [d|p|l ...]   desktop, portrait phone, landscape phone
import sys
from st3h import *
from PIL import Image
import io
SIZES = {'d': (1280, 720, False), 'p': (390, 844, True), 'l': (844, 390, True)}
COL = """()=>{const out=[],r=e=>e.getBoundingClientRect(),vis=e=>e.offsetParent!==null&&getComputedStyle(e).visibility!=='hidden',W=innerWidth,H=innerHeight;
const ctl=[...document.querySelectorAll('button,input')].filter(e=>vis(e)&&!e.closest('[inert]')&&r(e).width);
const over=document.querySelector('#over').classList.contains('on');
for(const e of ctl){const q=r(e),n=(e.dataset.f||e.dataset.b||e.dataset.k||e.id||e.textContent).slice(0,24);if(over&&!e.closest('#over'))continue;
if(matchMedia('(pointer:coarse)').matches&&(q.height<43.5||q.width<43.5))out.push('small '+n+' '+q.width.toFixed()+'x'+q.height.toFixed());
if(q.left<-1||q.right>W+1)out.push('outside '+n+' '+q.left.toFixed()+'..'+q.right.toFixed());if(!over&&(q.top<-1||q.bottom>H+1))out.push('off '+n);
if(e.tagName==='BUTTON'&&e.scrollWidth>e.clientWidth+2)out.push('clipped '+n);
for(const f of ctl){if(f<=e||f===e||e.contains(f)||f.contains(e)||(over&&!f.closest('#over'))||e.closest('.setH')!==f.closest('.setH'))continue;const p=r(f);const x=Math.min(q.right,p.right)-Math.max(q.left,p.left),y=Math.min(q.bottom,p.bottom)-Math.max(q.top,p.top);if(x>2&&y>2&&ctl.indexOf(f)>ctl.indexOf(e))out.push('overlap '+n+' / '+(f.dataset.f||f.dataset.b||f.id||f.textContent).slice(0,20)+' '+x.toFixed()+'x'+y.toFixed())}}
const s=document.querySelector('#sheet');if(over&&s.scrollWidth>s.clientWidth+1)out.push('sheet scrolls sideways '+s.scrollWidth+'>'+s.clientWidth);return out}"""
def grab(pg, name, n=1):
    pg.evaluate("n=>{for(let i=0;i<n;i++){if(TT.G.screen!=='hud')TT.view.idleActors(1/60);TT.view.camera(1/60)}TT.view.render(1/60)}", n)
    im = Image.open(io.BytesIO(pg.screenshot(type='png'))); im.convert('RGB').save(f'out/{name}.jpg', quality=88); bad = pg.evaluate(COL); print(name, bad or 'ok'); return im
def tour(pg, k, lang, what):
    t = f'{k}{lang}'; pg.evaluate("l=>{TT.lang=l}", lang)
    def tab(x):
        pg.evaluate("x=>document.querySelector(`[data-f=\"tab:${x}\"]`)?.click()", x)
    if 'title' in what: pg.evaluate('TT.title()'); grab(pg, t + '_title', 40)
    if 'set' in what:
        pg.evaluate("document.querySelector('#set').click()")
        for x in ('keys', 'pad', 'touch', 'sound', 'game'):
            if x == 'touch' and k == 'd': continue
            tab(x); pg.evaluate("document.querySelector('#sheet').scrollTop=0"); grab(pg, f'{t}_{x}')
            if x == 'touch':
                for i, (a, c) in enumerate((('side:right', 'size:l'), ('side:left', 'size:s'))):
                    pg.evaluate('q=>q.forEach(f=>document.querySelector(`[data-f="${f}"]`).click())', [a, c]); grab(pg, f'{t}_touch{i}')
                    pg.evaluate("()=>{TT.G.s0=TT.G.sheet;document.querySelector('#over').classList.remove('on');for(const e of['hud','pads'])document.querySelector('#'+e).classList.add('on')}"); grab(pg, f'{t}_pads{i}'); pg.evaluate("()=>{for(const e of['hud','pads'])document.querySelector('#'+e).classList.remove('on');document.querySelector('#over').classList.add('on')}")
                pg.evaluate("document.querySelector('[data-f=\"size:m\"]').click()")
            if x == 'keys': pg.evaluate("document.querySelector('[data-f=\"who:two\"]').click()"); grab(pg, t + '_two'); pg.evaluate("document.querySelector('#sheet').scrollTop=9999"); grab(pg, t + '_two2'); pg.evaluate("document.querySelector('[data-f=\"who:solo\"]').click()")
        pg.evaluate("document.querySelector('[data-f=back]').click()")
    if 'select' in what: pg.evaluate("TT.G.mode='two';TT.G.p=['khuder','nomin'];TT.G.turn=0;TT.select()"); grab(pg, t + '_select', 40)
    if 'fight' in what:
        pg.evaluate("TT.G.mode='cpu';TT.G.p=['khuder','nomin'];TT.G.stage='naadam';TT.fight();TT.F.phase='fight';for(let i=0;i<50;i++)TT.tick();document.querySelector('#ann').className=''"); grab(pg, t + '_fight', 40)
        pg.evaluate("TT.pause('unplug')"); grab(pg, t + '_pause'); pg.evaluate("document.querySelector('#sheet [data-k=menu]').click()")
    if 'moves' in what:
        pg.evaluate("TT.moves('khuder')"); grab(pg, t + '_moves')
        for i in (1, 2): pg.evaluate("i=>{const s=document.querySelector('#sheet');s.scrollTop=i===1?s.scrollHeight*.62:9e9}", i); grab(pg, f'{t}_moves{i}')
        pg.evaluate("document.querySelector('#sheet [data-k=back]').click()")
    if 'story' in what:
        pg.evaluate("TT.G.mode='story';TT.G.p=['khuder',null];TT.newStory();for(let i=0;i<3;i++)TT.tickCut(1/60)"); pg.wait_for_timeout(300); grab(pg, t + '_cut', 60)
        pg.evaluate("document.querySelector('#cutM').click()"); grab(pg, t + '_leave'); pg.evaluate("document.querySelector('#sheet [data-k=stay]').click();TT.cut.done=null;TT.endCut();TT.G.S.ch=3;TT.G.S.got=[];0")
        pg.evaluate("async()=>{const m=await import('./js/saga.js');TT.ask(m.FINAL,()=>{})}"); grab(pg, t + '_ask'); pg.evaluate("document.querySelector('#over').classList.remove('on');TT.title();document.querySelector('[data-k=story]').click()"); grab(pg, t + '_cont'); pg.evaluate("document.querySelector('#sheet [data-k=back]').click()")
if __name__ == '__main__':
    a = sys.argv[1:]; what = [x for x in a if len(x) > 1 and x != 'lg'] or ['title', 'set', 'select', 'fight', 'moves', 'story']
    with sync_playwright() as p:
        for k in [x for x in a if x in SIZES] or SIZES:
            w, h, touch = SIZES[k]; b, pg = game(p, w, h, has_touch=touch, is_mobile=touch)
            if 'lg' in a: pg.evaluate("TT.settings.prefs.big=true;document.documentElement.classList.add('lg')")
            for lang in (0, 1): tour(pg, k, lang, what)
            b.close()
