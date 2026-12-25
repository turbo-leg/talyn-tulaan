# The whole tutorial, played in the browser with real key presses (or touches), in one language and one window size.
# python3 learn.py [en|mn] [width] [height] [touch] [fast]   fast: no pictures; otherwise they go to tests/out/learn_*.jpg
from st3h import *
import sys
KEYS=dict(lp='u',hp='i',lk='j',hk='k',sp='l',su='o',wi='h',th='p')
class Hand:
    """holds real keys down, or real fingers on the touch buttons"""
    def __init__(s,pg,touch): s.pg,s.touch,s.down=pg,touch,set()
    def want(s,i):
        w={k for k in KEYS if i.get(k)}
        x,y=i.get('x') or 0,i.get('y') or 0
        if s.touch: w|={('stick',x,y)} if x or y else set()
        else: w|=({'a'} if x<0 else {'d'} if x>0 else set())|({'w'} if y>0 else {'s'} if y<0 else set())
        for k in s.down-w: s.put(k,0)
        for k in w-s.down: s.put(k,1)
        s.down=w
    def put(s,k,on):
        if not s.touch: (s.pg.keyboard.down if on else s.pg.keyboard.up)(KEYS.get(k,k)); return
        s.pg.evaluate('''([k,on])=>{const f=(e,t,x,y)=>e.dispatchEvent(new PointerEvent(t,{pointerId:k[0]==='stick'?1:2+k.length+k.charCodeAt(0),bubbles:true,cancelable:true,clientX:x,clientY:y,pointerType:'touch'}));
          Element.prototype.setPointerCapture=()=>{};
          if(k[0]==='stick'){const e=document.querySelector('.stick'),r=e.getBoundingClientRect();f(e,on?'pointerdown':'pointerup',r.left+r.width*(.5+.4*k[1]),r.top+r.height*(.5-.4*k[2]))}
          else{const b=document.querySelector(`#pads [data-b="${k}"]`),L=b?[b]:['lp','lk'].map(q=>document.querySelector(`#pads [data-b="${q}"]`));for(const e of L){const r=e.getBoundingClientRect();f(e,on?'pointerdown':'pointerup',r.left+r.width/2,r.top+r.height/2)}}}''',[list(k) if isinstance(k,tuple) else k,on])
def play(pg,hand,name,shots=True,limit=6000):
    """plays from the first lesson to the end of the friendly fight; returns the seconds of fighting for each lesson"""
    pg.evaluate("async()=>{const a=await import('/js/tutorial.js'),b=await import('/tests/pupil.mjs');window.P={cur:a.current,pupil:b.pupil,L:a.LESSONS}}")
    log={}; seen=set(); prev=-2
    for t in range(limit*12):
        s=pg.evaluate('''()=>{const l=P.cur();if(TT.G.screen!=='hud'||document.querySelector('#over').classList.contains('on'))return{end:1};
          if(!l)return{i:13,phase:TT.F.phase,inp:null};if(P.l!==l){P.l=l;P.who=P.pupil(P.L[l.i])}
          const i=l.done?{}:P.who(l)||{};return{i:l.i,done:l.done,c:l.c.join(),warn:l.s.warn,inp:i}}''')
        if s.get('end'): break
        i=s['i']; log[i]=log.get(i,0)+1
        if i!=prev: print('  lesson',i+1,pg.evaluate("document.querySelector('#coach .h b')?.textContent"),flush=True); prev=i
        key=(i,s.get('c') if i in(2,3,7,12) else s.get('done'))
        if shots and key not in seen and log[i]>=(26 if i!=13 else 200): seen.add(key); snap(pg,f'out/learn_{name}_{i+1:02d}_{len(seen):02d}.jpg',24)
        if i==13: # the friendly fight: walk up and use the four buttons
            hand.want(pg.evaluate("()=>{const F=TT.F,[p,o]=F.p,d=Math.abs(p.x-o.x),t=F.t;return F.phase!=='fight'?{}:d>1.1?{x:p.face}:t%26<3?{[['lp','hp','hk','sp'][(t/26|0)%4]]:1}:{}}"))
        else: hand.want(s['inp'])
        pg.evaluate('TT.tick()')
    hand.want({})
    return {k+1:round(v/60,1) for k,v in log.items()}
if __name__=='__main__':
    lang=sys.argv[1] if len(sys.argv)>1 else 'en'; w,h=(int(sys.argv[2]),int(sys.argv[3])) if len(sys.argv)>3 else (1280,720); touch='touch' in sys.argv
    with sync_playwright() as p:
        b,pg=game(p,w,h,**(dict(has_touch=True,is_mobile=True) if touch else {})); pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.evaluate('TT.view.quality=0;TT.view.size()')
        if 'fast' in sys.argv: pg.evaluate('TT.view.render=()=>{}')
        if lang=='mn': pg.evaluate("document.querySelector('#lang').onclick()")
        n=f'{lang}_{w}'+('t' if touch else ''); snap(pg,f'out/learn_{n}_00.jpg',80)
        print('first on the menu:',pg.evaluate("[...document.querySelectorAll('#menu button')].map(b=>b.dataset.k+(b.classList.contains('hot')?'*':'')).join(' ')"))
        if touch: pg.tap('[data-k=learn]')
        else: pg.keyboard.press('Enter')
        r=play(pg,Hand(pg,touch),n,'fast' not in sys.argv); print('seconds of fighting',r,'sum',round(sum(r.values())))
        snap(pg,f'out/learn_{n}_99.jpg',5); print('at the end:',pg.evaluate("document.querySelector('#sheet h2')?.textContent"),'| saved',pg.evaluate("localStorage['tt.learn']")); print('errors',errs); b.close()
