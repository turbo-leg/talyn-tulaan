# Settings, pause, menus and story exits in the real game: real keys, simulated gamepads, touch.
#   python tests/settings.py          all checks
#   python tests/settings.py defects  only the ones that also make sense on an older copy of the game
import sys
from st3h import *
bad = 0
def check(name, ok, note=''):
    global bad; bad += not ok; print('ok  ' if ok else 'FAIL', name, '' if ok else note)
PAD = """window.PADS=[];navigator.getGamepads=()=>window.PADS;
window.pad=(...on)=>{window.PADS=[{index:0,connected:true,id:'Xbox 360 Controller (STANDARD GAMEPAD)',axes:[0,0,0,0],buttons:Array.from({length:17},(_,n)=>({pressed:on.includes(n),value:0}))}]}"""
def live(pg):  # the real loop runs, but nothing is drawn, so it keeps up on a slow machine
    pg.evaluate('TT.G.auto=0;TT.view.locked=1;TT.R??=TT.view.render;TT.view.render=()=>{}')
def still(pg): pg.evaluate('TT.G.auto=1;if(TT.R)TT.view.render=TT.R')
over = lambda pg: pg.evaluate('document.querySelector("#over").classList.contains("on")')
head = lambda pg: pg.evaluate('document.querySelector("#sheet h2")?.textContent') if over(pg) else ''
scr = lambda pg: pg.evaluate('TT.G.screen')
def key(pg, *ks):
    for k in ks: pg.keyboard.press(k); pg.wait_for_timeout(70)
def press(pg, *ns):  # a gamepad button down and up again
    for n in ns:
        pg.evaluate('n=>pad(n)', n); pg.wait_for_timeout(90); pg.evaluate('pad()'); pg.wait_for_timeout(90)
def fight(pg, mode='cpu', a='khuder', b='nomin'):
    pg.evaluate("([m,a,b])=>{TT.G.mode=m;TT.G.p=[a,b];TT.G.stage='naadam';TT.fight();TT.F.phase='fight';TT.F.pt=0}", [mode, a, b]); pg.wait_for_timeout(60)
hotT = lambda pg: pg.evaluate('document.querySelector("#sheet .hot")?.textContent||""')

def reset(pg):
    pg.evaluate("()=>{document.querySelector('#over').classList.remove('on');window.PADS=[];TT.G.auto=0;TT.title()}"); pg.wait_for_timeout(60)
def push(pg, word): pg.evaluate("w=>[...document.querySelectorAll('#sheet .btn')].find(b=>b.textContent.includes(w)).click()", word); pg.wait_for_timeout(60)
def tap(pg):
    fight(pg, 'train'); pg.evaluate("TT.G.auto=1")
    r = pg.evaluate("""()=>{for(const t of['keydown','keyup'])dispatchEvent(new KeyboardEvent(t,{code:'KeyU',bubbles:true,cancelable:true}));for(let i=0;i<3;i++)TT.tick();return TT.F.p[0].move}""")
    check('a tap between two frames gives a punch', r == 'lp', r)
def esc(pg):
    fight(pg, 'cpu'); key(pg, 'Escape'); push(pg, 'Controls'); key(pg, 'Escape'); check('Esc in the move list goes back to the pause menu', head(pg) == 'Paused', head(pg))
def padback(pg):
    fight(pg, 'cpu'); key(pg, 'Escape'); push(pg, 'Controls'); press(pg, 1); check('gamepad B in the move list goes back too', head(pg) == 'Paused', head(pg))
def dashes(pg):
    pg.evaluate("TT.moves('khuder')"); txt = pg.evaluate("document.querySelector('#sheet').innerText"); check('the controls page names the dash keys', 'Space' in txt and 'L3' in txt, '')
def resume(pg):
    for n, nm in ((0, 'A'), (1, 'B')):
        fight(pg, 'cpu'); pg.evaluate("TT.pause()"); pg.wait_for_timeout(60)
        pg.evaluate("n=>pad(n)", n); pg.wait_for_timeout(250); r = pg.evaluate("[TT.F.p[0].move,document.querySelector('#over').classList.contains('on')]"); pg.evaluate("pad()"); pg.wait_for_timeout(60)
        check(f'resuming with gamepad {nm} does not attack', r == [None, False], r)
def unplug(pg):
    fight(pg, 'cpu'); pg.evaluate("pad()"); pg.wait_for_timeout(60); pg.evaluate("window.PADS=[];dispatchEvent(new Event('gamepaddisconnected'))"); pg.wait_for_timeout(60)
    txt = pg.evaluate("document.querySelector('#sheet').innerText") if over(pg) else ''; check('unplugging a gamepad pauses and says why', 'gamepad' in txt.lower(), txt)
def defeat(pg):
    btn = lambda: pg.evaluate("[...document.querySelectorAll('#sheet button,#over button')].filter(b=>b.offsetParent).map(b=>b.textContent)") if over(pg) else []
    pg.evaluate("()=>{TT.G.level=0;TT.G.mode='story';TT.G.S={me:'khuder',ch:0,got:[],met:[],flags:{},queue:['tomor']};TT.G.p=['khuder','tomor'];TT.G.C={o:{},stage:'orkhon'};TT.G.leg=0;TT.G.half=0;TT.fight()}")
    pg.evaluate("()=>{const G=TT.G;G.auto=1;const F=TT.F;let n=0;while(F.phase!=='end'&&n++<9000){if(F.phase==='fight'){F.p[0].hp=1;F.p[1].hp=F.p[1].hp0;if(F.clock>9)F.clock=5}TT.tick()}G.auto=0;TT.out.go('C')}")
    pg.wait_for_timeout(500); a = btn(); push(pg, 'Difficulty'); z = btn(); lv = ['Easy', 'Normal', 'Hard'][pg.evaluate('TT.G.level')]
    check('after a defeat the difficulty is shown and changes in view', any('Easy' in x for x in a) and lv != 'Easy' and any(lv in x for x in z), (a, lv, z)); pg.evaluate('TT.G.level=1')
def cutexit(pg):
    pg.evaluate("()=>{TT.G.mode='story';TT.G.p=['khuder',null];TT.newStory();TT.endCut(true)}"); pg.wait_for_timeout(60); key(pg, 'm'); q = head(pg)
    if q: key(pg, 'ArrowRight', 'Enter')
    check('M leaves a cutscene for the menu, after asking', bool(q) and scr(pg) == 'title', (q, scr(pg))); check('and the story is still saved', pg.evaluate("JSON.parse(localStorage.getItem('tt.saga')).ch") == 0)
def goon(pg):
    pg.evaluate("localStorage.setItem('tt.saga',JSON.stringify({me:'khuder',ch:2,got:[],met:[],flags:{}}))"); pg.click('[data-k=story]'); pg.wait_for_timeout(80); txt = pg.evaluate("document.querySelector('#sheet').innerText")
    check('continuing a story offers the difficulty', 'Difficulty' in txt, txt)
def choose(pg):
    pg.evaluate("()=>{TT.G.mode='story';TT.G.S={me:'khuder',ch:3,got:[],met:[],flags:{}};TT.ask({q:['What now?','Яах вэ?'],c:[{v:1,t:['One','Нэг'],d:['a','a']},{v:2,t:['Two','Хоёр'],d:['b','b']}]},v=>window.CH=v)}"); pg.wait_for_timeout(60)
    key(pg, 'Escape'); q = head(pg); key(pg, 'Escape'); back = head(pg); key(pg, 'Escape', 'ArrowRight', 'Enter')
    check('Esc in a choice asks, Esc again returns to it, and the menu is one more press', q != 'What now?' and back == 'What now?' and scr(pg) == 'title' and not over(pg), (q, back, scr(pg)))
def defects(pg):
    live(pg); pg.evaluate(PAD)
    for f in (tap, esc, padback, dashes, resume, unplug, defeat, cutexit, goon, choose):
        reset(pg)
        try: f(pg)
        except Exception as e: check(f.__name__, False, str(e).split('\n')[0])
    reset(pg)

def screen(pg):
    live(pg); pg.evaluate(PAD); pg.evaluate("TT.title()")
    S = lambda: pg.evaluate("JSON.parse(localStorage.getItem('tt.settings')||'{}')")
    cur = lambda: pg.evaluate('document.querySelector("#sheet .hot")?.dataset.f')
    # keyboard only, from the title
    key(pg, 'ArrowUp'); 
    for _ in range(4):
        if pg.evaluate("document.querySelector('#menu .hot,#corner .hot').id") == 'set': break
        key(pg, 'ArrowLeft')
    key(pg, 'Enter'); check('the settings open with the keyboard', head(pg) == 'Settings', head(pg))
    def go(want, how):  # walk to a control with the arrows only
        for k in how: key(pg, 'Arrow' + k)
        check('reached ' + want, cur() == want, cur())
    go('tab:keys', []); go('who:solo', ['Down'])
    for _ in range(8):
        if str(cur()).startswith('cap'): break
        key(pg, 'ArrowDown')
    for _ in range(4): key(pg, 'ArrowLeft')
    seen = set()
    for r in range(5):
        for k in ['ArrowRight'] * 5: seen.add(cur()); key(pg, k)
        for k in ['ArrowLeft'] * 5: seen.add(cur()); key(pg, k)
        key(pg, 'ArrowDown')
    check('every key can be reached with the arrows', len([x for x in seen if x and x.startswith('cap')]) == 13, sorted(map(str, seen)))
    pg.evaluate("document.querySelector('[data-f=\"cap:0:lp\"]').focus()"); key(pg, 'Enter'); key(pg, 'i')
    note = pg.evaluate("document.querySelector('.note').textContent"); check('a conflict is named and swapped', 'Heavy punch' in note and S()['map']['solo'][0]['hp'] == ['KeyU'], note)
    key(pg, 'Enter'); key(pg, 'F5'); note = pg.evaluate("document.querySelector('.note').textContent"); check('a browser key is refused', 'browser' in note, note); key(pg, 'Escape')
    check('Esc cancels the choice, not the screen', over(pg) and S()['map']['solo'][0]['lp'] == ['KeyI'], '')
    key(pg, 'Escape'); check('Esc closes the settings', not over(pg), '')
    fight(pg, 'train'); pg.keyboard.down('i'); pg.wait_for_timeout(120); r = pg.evaluate('TT.F.p[0].move'); pg.keyboard.up('i'); check('the new key works in a fight', r == 'lp', r)
    key(pg, 'Escape'); push(pg, 'Controls')
    kb = pg.evaluate("[...document.querySelectorAll('#sheet .keysT')][0].innerText").replace('\n', ' '); check('the controls page follows', 'Light punch I' in kb and 'Heavy punch U' in kb, kb)
    n = 0; seen = 0
    while n < 40 and not pg.evaluate("(()=>{const e=document.querySelector('#sheet');return e.scrollTop+e.clientHeight>=e.scrollHeight-2})()"): key(pg, 'ArrowDown'); n += 1
    check('the whole move list can be read with the arrow keys', 3 < n < 40, n); key(pg, 'Escape', 'Escape')
    # gamepad only
    pg.evaluate('TT.title()'); pg.evaluate('pad()'); pg.wait_for_timeout(80); press(pg, 12)
    for _ in range(4):
        if pg.evaluate("document.querySelector('#menu .hot,#corner .hot').id") == 'set': break
        press(pg, 14)
    press(pg, 0); check('the settings open with a gamepad', head(pg) == 'Settings', head(pg))
    press(pg, 15)
    press(pg, 0)
    for _ in range(9):
        press(pg, 13)
        if str(cur()).startswith('cap'): break
    for _ in range(4): press(pg, 14)
    c = cur(); press(pg, 0, 5); note = pg.evaluate("document.querySelector('.note').textContent")
    check('a gamepad button is moved with the gamepad', c == 'cap:p:lp' and S()['map']['pad']['lp'] == [5] and S()['map']['pad']['sp'] == [2], (c, note, S().get('map', {}).get('pad')))
    press(pg, 1); check('B closes the settings', not over(pg), '')
    # values
    pg.evaluate("document.querySelector('#set').click()"); pg.click('[data-f="tab:sound"]'); key(pg, 'ArrowDown', 'ArrowDown'); c = cur(); key(pg, 'ArrowLeft', 'ArrowLeft', 'ArrowLeft')
    check('the arrows move a slider', c == 'music' and S()['music'] == 5, (c, S().get('music'))); g = pg.evaluate('[TT.snd.lv.music<0.6,TT.snd.lv.fx]'); check('the mixer follows', g == [True, 1], g)
    pg.click('[data-f="tab:game"]'); pg.click('[data-f="need:3"]'); pg.click('[data-f="time:0"]'); pg.click('[data-f="shake:off"]'); pg.click('[data-f="big:true"]'); key(pg, 'Escape')
    fight(pg, 'cpu'); r = pg.evaluate("[TT.F.need,document.querySelector('#clock').textContent,[...document.querySelectorAll('.side.a .pips i')].filter(e=>e.offsetParent).length,TT.view.calm,document.documentElement.className]")
    check('three rounds, no clock, no shake, large text', r == [3, '∞', 3, True, 'lg'], r)
    pg.evaluate("TT.G.step=0;0"); fight(pg, 'arcade'); r = pg.evaluate("[TT.F.need,document.querySelector('#clock').textContent]"); check('legend road keeps its own rules', r[0] == 2 and r[1] != '∞', r)
    pg.evaluate("()=>{TT.G.mode='story';TT.G.S={me:'khuder',ch:0,got:[],met:[],flags:{},queue:['nomin']};TT.G.C={o:{},stage:'orkhon'};TT.G.leg=0;TT.G.half=0;TT.fight()}"); pg.wait_for_timeout(60); r = pg.evaluate("[TT.F.need,document.querySelector('#clock').textContent]"); check('the story keeps its own rules', r[0] == 2 and r[1] != '∞', r)
def kept(pg):
    """a new browser with what the last one saved; then what is saved gets damaged"""
    for raw, want in ((None, [5, 3, 'I']), ('{"music":"loud","map":{"solo":[{"lp":[]}]', [8, 2, 'U']), ('{"need":3,"map":{"solo":7}}', [8, 3, 'U'])):
        if raw: pg.evaluate("r=>{localStorage.setItem('tt.settings',r);TT.settings.init({inp:TT.inp,snd:TT.snd,view:TT.view})}", raw)
        r = pg.evaluate("(async()=>{const m=await import('./js/input.js');return [TT.settings.prefs.music,TT.settings.prefs.need,m.keyLabel(0,'lp',false)]})()"); check(f'loading {raw or "good settings"}', r == want, r)

def touch(pg):
    pg.evaluate("localStorage.clear()"); live(pg); pg.evaluate(PAD); fight(pg, 'train')
    box = lambda q: pg.evaluate("q=>{const r=document.querySelector(q).getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2,r.width,r.height]}", q)
    pg.evaluate("TT.G.auto=1"); x, y, w, h = box('#pads [data-b=th]'); pg.touchscreen.tap(x, y); r = pg.evaluate("()=>{for(let i=0;i<3;i++)TT.tick();return TT.F.p[0].move}"); check('a short tap on Throw throws', r == 'throw', r)
    names = pg.evaluate("import('./js/input.js').then(m=>[m.promptLabel(0,'lp'),m.promptLabel(0,'th')])"); check('prompts name the buttons on the screen', names == ['LP', 'THROW'], names)
    pg.evaluate('TT.title()'); fight(pg, 'cpu'); pg.evaluate("TT.G.auto=0;TT.pause()"); pg.wait_for_timeout(60); x, y, w, h = box('#sheet [data-k=settings]'); pg.touchscreen.tap(x, y); pg.wait_for_timeout(80); check('the settings open from pause, on the touch page', head(pg) == 'Settings' and pg.evaluate("!!document.querySelector('.pv')"), head(pg))
    W, H = pg.viewport_size['width'], pg.viewport_size['height']
    for side in ('left', 'right'):
        for size in 'sml':
            for f in (f'side:{side}', f'size:{size}'): x, y, _, _ = box(f'[data-f="{f}"]'); pg.touchscreen.tap(x, y); pg.wait_for_timeout(50)
            st = box('#pads .stick'); ks = [box(f'#pads [data-b={b}]') for b in ('lp', 'hp', 'sp', 'lk', 'hk', 'su', 'wi', 'th')]; corner = 0 if side == 'right' else W
            far = max(((k[0] - corner) ** 2 + (k[1] - H) ** 2) ** .5 for k in ks); least = min(min(k[2:]) for k in ks)
            gap = min(k[0] - k[2] / 2 for k in ks) - (st[0] + st[2] / 2) if side == 'left' else (st[0] - st[2] / 2) - max(k[0] + k[2] / 2 for k in ks)
            inside = all(k[0] - k[2] / 2 >= 0 and k[0] + k[2] / 2 <= W for k in ks + [st])
            check(f'{W}x{H} pad {side}, size {size}: buttons {least:.0f} px or more, farthest {far:.0f} px from the thumb corner, {gap:.0f} px between the hands', least >= 43.5 and far < 320 and gap > 8 and inside, (st, ks))
    x, y, _, _ = box('[data-f=back]'); pg.touchscreen.tap(x, y); pg.wait_for_timeout(60); check('Back returns to the pause menu', head(pg) == 'Paused', head(pg))

if __name__ == '__main__':
    with sync_playwright() as p:
        b, pg = game(p, 960, 540); defects(pg)
        if 'defects' not in sys.argv:
            pg.evaluate("localStorage.clear()"); screen(pg)
            state = pg.context.storage_state(); b.close(); b, pg = game(p, 960, 540, storage_state=state); kept(pg)
        b.close()
        if 'defects' not in sys.argv:
            for w, h in ((390, 844), (844, 390)): b, pg = game(p, w, h, has_touch=True, is_mobile=True); touch(pg); b.close()
    sys.exit(bad > 0)
