# Zairan's moves in the real game: python3 tests/zairan.py [move ...] [@opponent] [#stage] -> tests/out/zairan_moves.jpg
from st3h import *
from PIL import ImageDraw
from erkhem import SET
import sys
A=[a for a in sys.argv[1:] if a[0] not in '@#']; foe=next((a[1:] for a in sys.argv[1:] if a[0]=='@'),'khuder'); stage=next((a[1:] for a in sys.argv[1:] if a[0]=='#'),'khuvsgul')
# name: buttons, distance, frames to look at (counted from the press; the freeze of a super is skipped)
M=dict(lp=(dict(lp=1),1.0,[3,7,10,14]),lk=(dict(lk=1),1.0,[4,8,11,16]),hp=(dict(hp=1),1.2,[7,11,14,24]),hk=(dict(hk=1),1.2,[8,14,17,26]),chp=(dict(y=-1,hp=1),1.0,[5,10,15,24]),chk=(dict(y=-1,hk=1),1.2,[6,12,16,28]),
 s1=(dict(sp=1),2.6,[11,16,30,46,55,58,64,74]),s2=(dict(x=1,sp=1),2.2,[7,12,18,26,30,34,40,52]),s3=(dict(y=-1,sp=1),1.5,[9,14,22,32]),throw=(dict(th=1),.8,[8,22,38,48]),
 sup1=(dict(su=1),1.7,[8,14,20,36]),sup=(dict(x=1,su=1),2.4,[8,24,36,46,58,74,84,96]),sup3=(dict(y=-1,su=1),1.6,[8,13,40,58,82,100,120,146,166,172,190,214]))
if __name__=='__main__':
    rows=[]; os.makedirs(ROOT+'/tests/out',exist_ok=True)
    with sync_playwright() as p:
        b,pg=game(p,560,360); pg.on('pageerror',lambda e:errs.append(str(e))); pg.evaluate("TT.view.render0=TT.view.render.bind(TT.view);TT.view.render=()=>{}")
        for m in A or M:
            inp,g,fr=M[m]; pg.evaluate(SET,['zairan',foe,g,stage]); pg.evaluate('for(let i=0;i<60;i++)TT.view.camera(1/60)'); t=0; row=[]
            for f in fr:
                pg.evaluate('([i,n])=>go(i,{},n)',[inp if not t else {},f-t]); t=f; pg.evaluate('TT.view.stage.update(1/60,0);TT.view.render0(1e-6)'); im=Image.open(io.BytesIO(pg.screenshot(type='jpeg',quality=88))); ImageDraw.Draw(im).text((8,60),f'{m} {f} '+pg.evaluate("TT.F.p.map(p=>p.clip+':'+p.f).join('  ')"),fill='yellow'); row.append(im)
            rows+=[row[i:i+4] for i in range(0,len(row),4)]
        b.close()
    S=Image.new('RGB',(560*4,360*len(rows))); [S.paste(q,(i*560,j*360)) for j,r in enumerate(rows) for i,q in enumerate(r)]; f=ROOT+'/tests/out/zairan_moves.jpg'; S.resize((S.width*3//4,S.height*3//4)).save(f,quality=85); print(f,'errors',errs)
