# Contact sheets of scenes, one row for each spoken line: python3 cine_look.py <out> <fighter> <en|mn> <960x540> <samples per cut> <line id> ...
# CALM=1 asks for reduced motion, WRAP=6 breaks long rows. <pair>_d shows how the two of them arrive before a fight; what they say there is in talks.py. An id may end in @opponent@stage. Everything runs through the real play() and tickCut(), so the subtitles and the framing are what a player sees.
from g1 import *
from PIL import Image, ImageDraw; import io
name,me,lang,size,per=sys.argv[1:6]; ids=sys.argv[6:]; w,h=map(int,size.split('x')); per=int(per); tw=min(w,480)
JS='''async([id,me,op,stage,mn])=>{const S=await import('./js/story.js'),C=await import('./js/scenes.js');const T=TT,G=T.G;
 G.p=[me,op];G.stage=stage;G.mode='story';G.S={me,met:['khuder','salkhi','nomin','tomor','tselmeg'].filter(c=>c!==me),got:[],flags:{boy:'yes'},ch:0};
 const L=S.allLines(),q=L.find(l=>l.id===id)||L.find(l=>l.id===id+'--'+me)||{id,who:'dolgor',en:'',mn:''};
 const x={me,op,tint:op==='mangas'&&stage!=='waste'?'#3a2f5c':null,stage,met:G.S.met,boy:true,n:1},w=/(-[a-z]+|^mirror)_([a-z]+)$/.exec(id)?.[2],cuts=w==='d'?C.staged(x).arrive:w?C.staged(x).speak(S.voice(op)===w?1:0):/^line_/.test(id)?(me===op&&C.staged(x).speak(1),C.staged(x).speak(0)):C.scene(id,x);
 T.view.stage.set(stage);const as=/saga_3_k0/.test(id)?['An old man','Нэгэн өвгөн']:null;
 T.play([{say:{id:q.id,who:q.who,text:[q.en,q.mn],as,side:S.voice(op)===q.who?1:0},cuts},{dur:9,cuts}],()=>{});return cuts.map(c=>c.at||0)}'''
TO='''U=>{const c=TT.cut,L=c.v?.len||3;while(c.t/L<U-.001&&TT.cut===c&&c.i===0){const d=Math.min(1/24,Math.max(.002,(U-c.t/L)*L));TT.tickCut(d);TT.view.idleActors(d);TT.view.camera(d);TT.view.stage.update(d,0)}TT.view.render(1/60);return [TT.view.actors.map(a=>a.id).join(),TT.view.r.info.render.triangles]}'''
STAGE={'1':('khuder','naadam'),'3':('mangas','naadam'),'6':('tselmeg','khuvsgul'),'8':('nomin','naadam'),'9':('mangas','waste'),'10':('dolgor','home')}
rows=[]; errs=[]; os.makedirs(ROOT+'/tests/out',exist_ok=True)
with sync_playwright() as p:
    b,pg=game(p,w,h,**({'reduced_motion':'reduce'} if os.environ.get('CALM') else {})); pg.on('pageerror',lambda e:errs.append(str(e)))
    if lang=='mn': pg.evaluate("document.querySelector('#lang').onclick()")
    pg.evaluate('TT.view.fade=0')
    for full in ids:
        id,*o=full.split('@'); n=re.match(r'saga_(\d+)',id) if (re:=__import__('re')) else None; op,st=o if len(o)==2 else STAGE.get(n[1],('khuder','naadam')) if n else ('dolgor','home')
        at=pg.evaluate(JS,[id,me,op,st,lang=='mn'])+[1]; pg.wait_for_timeout(30); row=[]
        for i in range(len(at)-1):
            for k in range(per):
                U=at[i]+(at[i+1]-at[i])*((k+.5)/per if per<3 else [.06,.5,.95][k] if per==3 else (k+.3)/per); pg.evaluate(TO,min(.995,U))
                im=Image.open(io.BytesIO(pg.screenshot(type='jpeg',quality=88))); im=im.resize((im.width*tw//w,im.height*tw//w)); ImageDraw.Draw(im).text((4,2),f'{id} {i}.{k} {U:.2f}',fill='yellow'); row.append(im)
        rows.append(row)
    b.close()
W=max(map(len,rows)); wrap=int(os.environ.get('WRAP',W)); out=[r[i:i+wrap] for r in rows for i in range(0,len(r),wrap)]; W=max(map(len,out)); h=h*tw//w; w=tw
im=Image.new("RGB",(W*w,len(out)*h))
for j,r in enumerate(out):
    for i,q in enumerate(r): im.paste(q,(i*w,j*h))
f=os.path.join(ROOT,'tests/out',name+'.jpg'); im.save(f,quality=86); print(f,im.size,'ERR',errs[:4])
