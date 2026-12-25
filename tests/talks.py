# Every talk before a fight as a contact sheet, a row for each line: python3 talks.py <en|mn> <out> <pair or mirror-name> ... ; SWAP=1 puts the other one on the left
from g1 import *
from PIL import Image, ImageDraw; import io
lang,name=sys.argv[1:3]; ids=sys.argv[3:]; errs=[]; swap=os.environ.get('SWAP'); W,H=[int(v) for v in os.environ.get('SIZE','640x360').split('x')]
SET='''async([a,b,stage,i])=>{const S=await import('./js/story.js'),C=await import('./js/scenes.js'),T=TT,G=T.G;G.mode='cpu';G.p=[a,b];G.stage=stage;G.S=null;T.view.stage.set(stage);
 const L=S.duel(a,b).slice(1),by=C.staged({me:a,op:b,tint:a===b?'#9fb0ff':null,stage,met:[]});let q,cuts;for(let j=0;j<=i;j++){q=L[j];cuts=by.speak(q.side??0)}T.play([{quick:1,say:q,cuts},{dur:9,cuts}],()=>{});return [L.length,cuts.map(c=>c.at||0),q.id]}'''
TO='''U=>{const c=TT.cut,L=2.6;while(c.t/L<U-.001&&TT.cut===c&&c.i===0){c.v={len:L,buf:null};const d=1/24;c.t+=d;TT.cine.tick(d,Math.min(1,c.t/L));TT.view.idleActors(d);TT.view.camera(d);TT.view.stage.update(d,0)}TT.view.render(1/60)}'''
rows=[]; os.makedirs(ROOT+'/tests/out',exist_ok=True)
with sync_playwright() as p:
    b,pg=game(p,W,H); pg.on('pageerror',lambda e:errs.append(str(e)))
    if lang=='mn': pg.evaluate("document.querySelector('#lang').onclick()")
    pg.evaluate('TT.view.fade=0')
    for full in ids:
        id,*o=full.split('@'); st=o[0] if o else 'naadam'; two=id.split('-'); two=[two[1]]*2 if two[0]=='mirror' else two[::-1] if swap else two
        i=0; n=1; row=[]
        while i<n:
            n,at,q=(lambda r:(r[0]-0,r[1],r[2]))(pg.evaluate(SET,[*two,st,i])); pg.wait_for_timeout(30); at.append(1)
            for j in range(len(at)-1):
                pg.evaluate(TO,at[j]+(at[j+1]-at[j])*.72); im=Image.open(io.BytesIO(pg.screenshot(type='jpeg',quality=85))); im=im.resize((480,480*H//W)); ImageDraw.Draw(im).text((4,2),f'{q} {j}',fill='yellow'); row.append(im)
            i+=1
        rows.append(row)
    b.close()
wrap=int(os.environ.get('WRAP',5)); out=[r[i:i+wrap] for r in rows for i in range(0,len(r),wrap)]; h=480*H//W
im=Image.new('RGB',(480*max(map(len,out)),len(out)*h))
for j,r in enumerate(out):
    for i,q in enumerate(r): im.paste(q,(i*480,j*h))
f=ROOT+'/tests/out/'+name+'.jpg'; im.save(f,quality=84); print(f,im.size,'ERR',errs[:4])
