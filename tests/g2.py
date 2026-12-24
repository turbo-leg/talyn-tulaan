from g1 import *; import sys
# play scripted moves and capture frames: (attacker, defender, stage, distance, [(input dict, frames)], capture frames)
JS='''([a,b,stage,dist,script,caps])=>{const T=TT;T.G.mode='train';T.G.p=[a,b];T.G.stage=stage;T.fight();const F=T.F;F.p[0].x=-dist/2;F.p[1].x=dist/2;F.p[0].meter=100;window.S={script,i:0,n:0,f:0};return 1}'''
STEP='''n=>{const F=TT.F,S=window.S,V=TT.view;for(let k=0;k<n;k++){let inp={};if(S.script[S.i]){inp=S.script[S.i][0];if(++S.n>=S.script[S.i][1]){S.i++;S.n=0}}F.step([inp,{}]);V.events(F,()=>{});V.sync(F);V.camera(1/60);V.stage.update(1/60,0);S.f++}V.render(1/60);return [F.p[0].clip,F.p[0].f,F.p[1].clip,F.p[1].hp]}'''
def run(pg,cfg,name,size=(640,360)):
    from PIL import Image; import io
    a,b,st,d,script,caps=cfg; pg.evaluate(JS,[a,b,st,d,script,caps]); f=0; ims=[]
    for c in caps:
        info=pg.evaluate(STEP,c-f); f=c; ims.append(Image.open(io.BytesIO(pg.screenshot(type='jpeg',quality=85))).resize(size))
    return ims
def sheetimg(rows,f):
    from PIL import Image; w,h=rows[0][0].size; W=max(map(len,rows)); im=Image.new('RGB',(W*w,len(rows)*h))
    for j,r in enumerate(rows):
        for i,q in enumerate(r): im.paste(q,(i*w,j*h))
    im.save(f,quality=86)
if __name__=='__main__':
    with sync_playwright() as p:
        b,pg=game(p); snap(pg,'out/t.jpg',60); pg.evaluate("TT.G.mode='cpu';TT.G.turn=0;TT.select()"); snap(pg,'out/s.jpg',70)
        N={};sp={'sp':1};fw={'sp':1,'x':1};dn={'sp':1,'y':-1};su={'su':1}
        rows=[]
        for a,d,st in(('khuder','tomor','naadam'),('nomin','khuder','orkhon'),('tomor','tselmeg','altai'),('tselmeg','nomin','khuvsgul'),('mangas','tomor','waste')):
            rows.append(run(pg,(a,d,st,2.4,[[N,20],[su,2]],[]) if 0 else (a,d,st,2.4,[[N,20],[su,2]],[45,{'khuder':133,'nomin':115,'tomor':125,'tselmeg':118,'mangas':122}[a],{'khuder':146,'nomin':140,'tomor':150,'tselmeg':150,'mangas':150}[a]]),a))
        sheetimg(rows,'out/sup.jpg'); b.close()
