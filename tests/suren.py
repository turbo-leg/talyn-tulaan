# Süren's moves in the real game: python3 tests/suren.py [move ...] [@opponent] -> tests/out/suren_moves.jpg
from st3h import *
from PIL import ImageDraw
import sys
A=[a for a in sys.argv[1:] if a[0]!='@']; foe=next((a[1:] for a in sys.argv[1:] if a[0]=='@'),'tomor')
# name: buttons, distance, frames to look at (counted from the press; the freeze of a super is skipped)
M=dict(idle=({},2.7,[1,40,80,120]),lp=(dict(lp=1),1.6,[4,7,10,16]),hp=(dict(hp=1),2.5,[8,12,15,26]),hk=(dict(hk=1),2.2,[7,13,18,26]),chk=(dict(y=-1,hk=1),2.2,[7,11,15,26]),chp=(dict(y=-1,hp=1),1.2,[6,10,13,20]),s1=(dict(sp=1),2.1,[14,21,27,38]),s2=(dict(x=1,sp=1),3.2,[14,19,22,38]),s3=(dict(y=-1,sp=1),2.3,[12,16,28,40]),
 sup1=(dict(su=1),1.9,[6,14,20,40]),sup=(dict(x=1,su=1),2.4,[36,48,62,84]),sup3=(dict(y=-1,su=1),2.0,[8,14,40,62,74,104,122,140,190]),throw=(dict(th=1),.7,[6,18,26,44]),lk=(dict(lk=1),.9,[5,9,12,18]))
SET='''([a,b,g,st])=>{const T=TT;T.G.mode='cpu';T.G.p=[a,b];T.G.stage=st;T.fight();const F=T.F;F.opt.intro=1;T.tick();T.tick();F.phase='fight';T.view.matched=1;const [p,q]=F.p;p.x=-g/2;q.x=g/2;p.meter=300;p.st=9;T.view.cut=true;document.querySelector('#ann').className='';
 T.out.k=null;window.go=(i,n)=>{T.inp.read=()=>i;F.step([i,{}]);T.view.events(F,()=>{});T.view.sync(F);for(let k=1;k<n;k++){F.step([{},{}]);if(F.freeze>0){k--;}T.view.events(F,()=>{});T.view.sync(F);for(let j=0;j<2;j++)T.view.camera(1/60)}}}'''
if __name__=='__main__':
    rows=[]; os.makedirs(ROOT+'/tests/out',exist_ok=True)
    with sync_playwright() as p:
        b,pg=game(p,640,400); pg.on('pageerror',lambda e:errs.append(str(e)))
        for m in A or M:
            inp,g,fr=M[m]; pg.evaluate(SET,['suren',foe,g,'naadam']); pg.evaluate('for(let i=0;i<60;i++)TT.view.camera(1/60)'); t=0; row=[]
            for f in fr:
                pg.evaluate('([i,n])=>go(i,n)',[inp if not t else {},f-t]); t=f; pg.evaluate('TT.view.stage.update(1/60,0);TT.view.render(1e-6)'); im=Image.open(io.BytesIO(pg.screenshot(type='jpeg',quality=88))); ImageDraw.Draw(im).text((8,60),f'{m} {f}',fill='yellow'); row.append(im)
            rows+=[row[i:i+4] for i in range(0,len(row),4)]
        b.close()
    S=Image.new('RGB',(640*4,400*len(rows))); [S.paste(q,(i*640,j*400)) for j,r in enumerate(rows) for i,q in enumerate(r)]; f=ROOT+'/tests/out/suren_moves.jpg'; S.resize((S.width*3//4,S.height*3//4)).save(f,quality=85); print(f,'errors',errs)
