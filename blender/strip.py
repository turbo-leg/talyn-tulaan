"""Looks at clips of Süren without building anything: python3 blender/strip.py <clip ...> [every=2] [foe=1.9]  ->  tests/out/strip_<clip>.png
Above: every 2nd frame from the side, and from above under it. Below: the paths of the iron end, the butt, both hands and the hips, a dot per frame, so
that arcs and spacing can be judged. A red number is a frame on which the blow hits; `foe` puts somebody at that distance, in metres."""
import sys,os,math,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from PIL import Image,ImageDraw,ImageFont
import suren
K,W,H,T,SS=60,392,262,150,2      # pixels to a metre, size of a picture, height of the view from above, finer than it is shown
F_=lambda n:ImageFont.load_default(n)
def limbs(r,p):
    """world places of all joints"""
    hp,D=r.pose(p); P={'hips':hp}
    for b,h,t,par in r.c.bones:
        if par and par in P: P[b]=P[par]+D[par]@(np.array(h)-np.array(r.rest[par][0]))
    for s,g in(('L',1),('R',-1)): P['toe'+s]=P['foot_'+s]+D['foot_'+s]@np.array((g*.012,-.19,-.055)); P['f'+s]=P['hand_'+s]+D['hand_'+s]@(suren.AD*np.array((g,1,1.))*.061); P['h'+s]=P['thigh_'+s]
    P['top']=P['head']+D['head']@np.array((0,0,.13)); P['nose']=P['head']+D['head']@np.array((0,-.16,.10)); P['lo'],P['hi']=r.last['lo'],r.last['hi']; return P
def view(d,P,ox,oy,top=False):
    q=(lambda v:((ox-v[1]*K)*SS,(oy-v[0]*K*.8)*SS)) if top else (lambda v:((ox-v[1]*K)*SS,(oy-v[2]*K)*SS))
    def seg(a,b,w,c):
        a,b=[q(P[v] if isinstance(v,str) else v) for v in(a,b)]; w=max(1,int(w*K*SS)); d.line([a,b],c,w); [d.ellipse([x-w/2,y-w/2,x+w/2,y+w/2],c) for x,y in(a,b)]
    far,near='#5d6b86','#b98a5a'
    def leg(s,c): seg('h'+s,'shin_'+s,.13,c); seg('shin_'+s,'foot_'+s,.10,c); seg('foot_'+s,'toe'+s,.08,c)
    def arm(s,c): seg('upperarm_'+s,'forearm_'+s,.09,c); seg('forearm_'+s,'hand_'+s,.075,c); seg('hand_'+s,'f'+s,.10,'#f0c49a' if s=='R' else '#9db4dd')
    def pole():
        lo,hi=P['lo'],P['hi']; u=(hi-lo)/suren.LEN; seg(lo,hi,.055,'#5a2c16'); seg(lo,lo+u*.3,.07,'#2c56c8'); seg(lo+u*3.3,hi,.07,'#c22a1c'); e=np.array((-u[1],u[0],0)) if top else np.array((0,-u[2],u[1])); n=np.linalg.norm(e)
        if n>.05: e=e/n; seg(lo+u*suren.DISC-e*.26,lo+u*suren.DISC+e*.26,.05,'#d9a03a')
    mid=(P['fL'][0]+P['fR'][0])/2; front=mid<(P['chest'][0]+P['hips'][0])/2      # the pole is on our side of her
    leg('L',far); leg('R',near); None if top else arm('L',far); None if front or top else pole()
    seg('hips','chest',.24,'#77706c'); seg('chest','neck',.22,'#77706c'); seg('upperarm_L','upperarm_R',.13,'#8a8480'); seg('hL','hR',.15,'#6b645f'); seg('top','head',.17,'#d9a882'); seg('top','nose',.05,'#7a4630')
    if front or top: pole()
    if top: arm('L',far)
    arm('R',near)
def foe(d,x,ox,oy,k): q=lambda f,z:((ox+f*k)*SS,(oy-z*k)*SS); d.rounded_rectangle([*q(x-.17,1.5),*q(x+.17,.0)],20,outline='#c98080',width=2); d.ellipse([*q(x-.11,1.8),*q(x+.11,1.52)],outline='#c98080',width=2)
def strip(name,r,frames,fd,every=2,dist=None,out=None,cols=5):
    PP=[limbs(r,p) for p in frames]; n=len(frames)-1; s0=fd.get('s'); act=range(s0,s0+fd['a']) if s0 else (); fs=sorted(set(range(0,n+1,every))|({s0} if s0 else set())); rows=math.ceil(len(fs)/cols); big=430; k2=100
    im=Image.new('RGB',(cols*W*SS,(rows*(H+T)+big)*SS),'#f3f1ec'); d=ImageDraw.Draw(im)
    for i,f in enumerate(fs):
        x,y=(i%cols)*W,(i//cols)*(H+T); ox,oy=x+W*.42,y+H-12; d.line([(x*SS,oy*SS),((x+W)*SS,oy*SS)],'#b5ad9f',2); d.rectangle([x*SS,y*SS,(x+W)*SS,(y+H+T)*SS],outline='#ddd6ca')
        if dist: foe(d,dist,ox,oy,K); a,b=(ox+dist*K)*SS,(y+H+T/2)*SS; e=.28*K*SS; d.ellipse([a-e,b-e*.8,a+e,b+e*.8],outline='#c98080',width=2)
        view(d,PP[f],ox,oy); view(d,PP[f],ox,y+H+T/2,True); d.text(((x+6)*SS,(y+4)*SS),str(f),'#d01818' if f in act else '#333',font=F_(15*SS))
    oy=rows*(H+T)+big-22; ox=cols*W*.36; d.line([(0,oy*SS),(cols*W*SS,oy*SS)],'#b5ad9f',2)
    if dist: foe(d,dist,ox,oy,k2)
    for from_top in(0,1):
        q=(lambda v:((cols*W*.82-v[1]*55)*SS,(oy-big*.45-v[0]*55)*SS)) if from_top else (lambda v:((ox-v[1]*k2)*SS,(oy-v[2]*k2)*SS))
        for a,c,w in(('lo','#2c56c8',5),('hi','#c22a1c',6),('fR','#b06a20',4),('fL','#4f6ea8',4),('hips','#444',4)):
            L=[q(P[a]) for P in PP]; d.line(L,c,1)
            for f,(x,y) in enumerate(L):
                e=w*(1.6 if f in act else 1)*(.6 if from_top else 1); d.ellipse([x-e,y-e,x+e,y+e],c)
                if a in('lo','hi') and f%2==0 and not from_top: d.text((x+7,y-20),str(f),c,font=F_(20))
    out=out or os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','tests','out',f'strip_{name}.png'); os.makedirs(os.path.dirname(out),exist_ok=True); im.resize((im.width//2,im.height//2),Image.BOX).save(out); return out
if __name__=='__main__':
    A=[a for a in sys.argv[1:] if '=' not in a]; o=dict(a.split('=') for a in sys.argv[1:] if '=' in a); r,C,FD=suren.dry()
    for n in A: print(strip(n,r,suren.track(n,C,FD),FD[n],int(o.get('every',2)),float(o['foe']) if 'foe' in o else None))
