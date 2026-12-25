# Erkhem's moves in the real game: python3 tests/erkhem.py [move ...] [@opponent] -> tests/out/erkhem_moves.jpg
# 'caught:hp' is the open hands against that blow of the opponent
from st3h import *
from PIL import ImageDraw
import sys
A=[a for a in sys.argv[1:] if a[0]!='@']; foe=next((a[1:] for a in sys.argv[1:] if a[0]=='@'),'khuder')
# name: buttons, distance, frames to look at (counted from the press; the freeze of a super is skipped)
M=dict(hp=(dict(hp=1),1.1,[4,8,11,20]),hk=(dict(hk=1),1.1,[6,11,14,22]),chp=(dict(y=-1,hp=1),1.0,[4,7,11,18]),chk=(dict(y=-1,hk=1),1.2,[5,9,12,22]),s1=(dict(sp=1),1.8,[2,6,20,30]),s2=(dict(x=1,sp=1),1.6,[6,11,15,26]),s3=(dict(y=-1,sp=1),1.3,[8,12,26,34,42,56]),
 throw=(dict(th=1),.8,[7,15,22,28,34,48]),sup1=(dict(su=1),1.7,[6,10,18,32]),sup=(dict(x=1,su=1),2.4,[10,20,34,46,58,66,80,88,94,112]),sup3=(dict(y=-1,su=1),1.7,[8,14,32,66,78,96,108,120,136,170,196]),caught=(dict(sp=1),1.15,[10,16,22,30,36,40,44,60]))
SET='''([a,b,g,st])=>{const T=TT;T.G.mode='cpu';T.G.p=[a,b];T.G.stage=st;T.fight();const F=T.F;F.opt.intro=1;T.tick();T.tick();F.phase='fight';T.view.matched=1;const [p,q]=F.p;p.x=-g/2;q.x=g/2;p.meter=300;p.st=9;T.view.cut=true;document.querySelector('#ann').className='';
 T.out.k=null;window.go=(i,j,n)=>{T.inp.read=()=>i;F.step([i,j]);T.view.events(F,()=>{});T.view.sync(F);for(let k=1;k<n;k++){F.step([{},{}]);if(F.freeze>0){k--;}T.view.events(F,()=>{});T.view.sync(F);for(let j=0;j<2;j++)T.view.camera(1/60)}}}'''
FOE=dict(lp=dict(lp=1),hp=dict(hp=1),lk=dict(lk=1),hk=dict(hk=1),clk=dict(y=-1,lk=1),chk=dict(y=-1,hk=1),s1=dict(sp=1),s2=dict(x=-1,sp=1),s3=dict(y=-1,sp=1),sup1=dict(su=1),throw=dict(th=1))
if __name__=='__main__':
    rows=[]; os.makedirs(ROOT+'/tests/out',exist_ok=True)
    with sync_playwright() as p:
        b,pg=game(p,560,360); pg.on('pageerror',lambda e:errs.append(str(e))); pg.evaluate("TT.view.render0=TT.view.render.bind(TT.view);TT.view.render=()=>{}")
        for m in A or M:
            k,_,v=m.partition(':'); inp,g,fr=M[k]; opp=FOE[v or 'hp'] if k=='caught' else {}
            pg.evaluate(SET,['erkhem',foe,g,'naadam']); pg.evaluate('for(let i=0;i<60;i++)TT.view.camera(1/60)'); t=0; row=[]
            if k=='caught': pg.evaluate("TT.F.p[1].meter=300;go({}, "+json.dumps(opp)+",3)")
            for f in fr:
                pg.evaluate('([i,n])=>go(i,{},n)',[inp if not t else {},f-t]); t=f; pg.evaluate('TT.view.stage.update(1/60,0);TT.view.render0(1e-6)'); im=Image.open(io.BytesIO(pg.screenshot(type='jpeg',quality=88))); ImageDraw.Draw(im).text((8,60),f'{m} {f} '+pg.evaluate("TT.F.p.map(p=>p.clip+':'+p.f).join('  ')"),fill='yellow'); row.append(im)
            rows+=[row[i:i+4] for i in range(0,len(row),4)]
        b.close()
    S=Image.new('RGB',(560*4,360*len(rows))); [S.paste(q,(i*560,j*360)) for j,r in enumerate(rows) for i,q in enumerate(r)]; f=ROOT+'/tests/out/erkhem_moves.jpg'; S.resize((S.width*3//4,S.height*3//4)).save(f,quality=85); print(f,'errors',errs)
