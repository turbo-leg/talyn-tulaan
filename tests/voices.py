# Recorded voices in the real game, with real time running: python3 voices.py <en|mn>. Every talk line must start at once, last as long as its recording, and fall silent when it is skipped
from g1 import *
lang=sys.argv[1]; bad=[]
with sync_playwright() as p:
    b,pg=game(p,480,270); pg.on('pageerror',lambda e:bad.append(str(e)))
    if lang=='mn': pg.evaluate("document.querySelector('#lang').onclick()")
    pg.mouse.click(5,5); pg.evaluate("TT.view.render=()=>{};TT.snd.start()"); pg.wait_for_function("TT.snd.vm&&TT.snd.x&&TT.snd.sx",timeout=20000); print('audio',pg.evaluate("[TT.snd.x.state,Object.keys(TT.snd.vm).length,Object.keys(TT.snd.sx).length]"))
    for me,op in (('khuder','nomin'),('suren','erkhem'),('salkhi','zairan'),('tomor','mangas')):
        pg.evaluate("([a,b])=>{const G=TT.G;G.auto=0;G.demo=0;G.S=null;G.mode='cpu';G.turn=0;G.p=[a,b];G.stage='naadam';window.LOG=[];TT.opening(()=>LOG.push({end:1}));const s=TT.snd;if(!s.w){s.w=1;const f=s.say.bind(s);s.say=(id,...a)=>{const t=performance.now(),h=f(id,...a),o={id};LOG.push(o);const k=setInterval(()=>{if(h.buf||h.end||h.dead){o.wait=Math.round(performance.now()-t);o.rec=!!h.buf;o.d=h.buf?+h.buf.duration.toFixed(2):0;clearInterval(k)}},5);return h}}}",[me,op])
        pg.wait_for_function("LOG.some(q=>q.end)",timeout=90000); L=pg.evaluate("LOG"); print(me,op,[(q['id'],q.get('wait'),q.get('rec'),q.get('d')) for q in L if 'id' in q])
        for q in L:
            if 'id' in q and not q['id'].endswith('_d') and op!='mangas' and not q.get('rec'): bad.append(q)
            if q.get('rec') and q['wait']>120 and not q['id'].endswith('_d'): bad.append(q)
    print('shouts',pg.evaluate("Promise.all(Object.entries(TT.snd.sx).flatMap(([k,l])=>l.map(async f=>{await TT.snd.load(f);for(let i=0;i<200&&!TT.snd.sb[f];i++)await new Promise(r=>setTimeout(r,10));return f.replace('.mp3','')+' x'+TT.snd.sb[f].level.toFixed(1)}))).then(a=>a.join(', '))"))
    b.close(); print('BAD',bad)
