"""How a horse carries herself: the pose solver for Salkhi's skeleton and the footfalls of every gait. Only numpy, so it can be tested without Blender.

Footfalls (share of one stride, counted from the hind left; duty = share of the stride that a hoof stands):
  walk     four beats, lateral sequence: hind left 0, fore left .25, hind right .50, fore right .75; duty .60, so two or three hooves always stand.
           The head is highest as a forefoot lands and lowest when that leg stands upright under her (47% of its stance); the withers do the opposite,
           lowest while both forefeet stand far apart; the croup is lowest just after a hind foot lands.
           (Persson-Sjodin et al. 2022, PMC9657284; the ideal phase of .25: Clayton & Hobbs 2019, PMC6826507)
  rein-back  two beats, nearly diagonal pairs, hooves low, haunches lowered. It is not the walk run backwards.
  trot     two beats, diagonal pairs at 0 and .50, duty .40: a short flight after each pair, the head nearly still.
  gallop   four beats, transverse, right lead: hind left 0, hind right .17, fore left .32, fore right .51; duty .33 at 6 m/s, .28 at 10 m/s.
           The one flight comes after the leading forefoot has left (.84 to 1), and in it all four legs are folded under the body.
           (duty and 2.0 to 2.3 strides a second: Parsons et al. 2008, J Exp Biol 211:935, less speed and shorter legs)

Pose values: hp pelvis offset (forward, left, up) in metres; b pelvis, c chest over it, n lower neck, m upper neck, d head, each over the one before,
as (yaw to her right, nose down, roll) in degrees; el er ears (swivel out, laid back); tl tail (to her right, lifted); j jaw; yaw turns the whole animal.
fl fr hl hr: hooves as (forward, left, up) from where they stand. Xg 1 hangs the leg from the body instead of the ground, Xw 1 fixes the place to the ground
while she turns. Xa hoof pitch, toe down. Xs weight on the leg: the fetlock sinks."""
import math, numpy as np
R_=np.radians
def Rz(a): c,s=math.cos(R_(a)),math.sin(R_(a)); return np.array([[c,-s,0],[s,c,0],[0,0,1.]])
def Rx(a): c,s=math.cos(R_(a)),math.sin(R_(a)); return np.array([[1.,0,0],[0,c,-s],[0,s,c]])
def Ry(a): c,s=math.cos(R_(a)),math.sin(R_(a)); return np.array([[c,0,s],[0,1.,0],[-s,0,c]])
eul=lambda e:Rz(-e[0])@Rx(e[1])@Ry(-e[2])
W=lambda v:np.array([v[1],-v[0],v[2]],float)
nrm=lambda v:v/(np.linalg.norm(v)+1e-9)
def fr(d,p): d=nrm(d); p=nrm(p-d*(p@d)); return np.stack([d,p,np.cross(d,p)],1)
def turn(R,t):
    """the part t of a rotation"""
    c=np.clip((np.trace(R)-1)/2,-1,1); a=math.acos(c)
    if a<1e-5 or t==0: return np.eye(3)
    if a>3.10: w,v=np.linalg.eigh((R+R.T)/2); k=v[:,2]; s=np.array((R[2,1]-R[1,2],R[0,2]-R[2,0],R[1,0]-R[0,1])); k=-k if k@s<0 else k
    else: k=np.array((R[2,1]-R[1,2],R[0,2]-R[2,0],R[1,0]-R[0,1]))/(2*math.sin(a))
    K=np.array([[0,-k[2],k[1]],[k[2],0,-k[0]],[-k[1],k[0],0]]); q=a*t; return np.eye(3)+math.sin(q)*K+(1-math.cos(q))*K@K
sm=lambda t:(lambda q:q*q*(3-2*q))(min(1.,max(0.,float(t))))
S=lambda f,a,b:sm((f-a)/(b-a))
LEGS=('fl','fr','hl','hr')
BASE=dict(hp=(0,0,0),b=(0,0,0),c=(0,0,0),n=(0,0,0),m=(0,0,0),d=(0,0,0),j=0,yaw=20,el=(0,0),er=(0,0),tl=(0,0),
    **{k:(0,0,0) for k in LEGS},**{k+q:0 for k in LEGS for q in 'gwas'})

STAND=np.array((0,0,.036))      # she was modelled a little too low on her hocks
class Rig4:
    """rest: bone -> (head, tail, parent), metres, x to her left, -y forward"""
    def __init__(s,rest):
        s.rest={b:(np.array(h,float),np.array(t,float),p) for b,(h,t,p) in rest.items()}; R=s.rest
        s.arm=np.linalg.norm(R['upperarm_L'][1]-R['upperarm_L'][0])+np.linalg.norm(R['forearm_L'][1]-R['forearm_L'][0])
        q=[R['thigh_L'][0],R['shin_L'][0],R['foot_L'][0],R['past_L'][0]]; s.hq=[(v:=b-a)*np.array((0,1,1.)) for a,b in zip(q,q[1:])]; s.leg=s.span(-38)
    def span(s,x): t,c,m=s.hq; return float(np.linalg.norm(t+Rx(x)@(c+Rx(-x)@m)))      # stifle and hock open and close together, tied by the tendons
    def hoof(s,sole,toe,heel,cor,B,a):
        """where the coronet is when the hoof stands at sole and is pitched by a: over the toe as it leaves, on the heel as it lands"""
        H=B@Rx(a); e=toe if a>0 else heel; return sole+B@e+H@(cor-e),H
    def fore(s,n,S0,Dc,T,B,a,load,g):
        lock=min(1.,3*load)*(1-g)
        R=s.rest; sg=1 if n=='L' else -1; Sc,U,F,Hn,Ho=(R[b+n][0] for b in('scap_','upperarm_','forearm_','hand_','fhoof_')); so=np.array((sg*.13,-.396,0)); cor=Ho-so
        r0=Hn-Sc; pc=0.; ax=np.array((1.,0,0)); l1=np.linalg.norm(F-U); l2=np.linalg.norm(Hn-F); res=np.eye(3)
        for _ in range(5):
            h=a+g*pc; K,H=s.hoof(T,np.array((0,-.058,0)),np.array((0,.05,0)),cor,B,h); P=B@Rx(np.clip(.42*pc+.58*h,pc-46,pc+75)-30*load)@turn(res,.5+.5*g); X=K-P@(Ho-Hn)
            q=Dc.T@(X-S0); sw=np.degrees(math.atan2(q[1],-q[2])-math.atan2(r0[1],-r0[2])); sw=(sw+180)%360-180; th=24*math.tanh(.56*sw/24); mx=(l1+l2)*.9992
            if lock>0:      # a leg that carries weight is straight, the knee locked: the shoulder blade gives way instead
                span=lambda a_:np.linalg.norm(X-(S0+Dc@(Rx(a_)@(U-Sc)))); far=-math.copysign(min(22,.9*abs(sw)),sw); lo,hi=0.,1.
                if span(th)<mx*.997:
                    for _ in range(12): mid=(lo+hi)/2; lo,hi=(mid,hi) if span(th+mid*far)<mx*.997 else (lo,mid)
                    th+=far*hi*lock
            Ds=Dc@Rx(th); E=S0+Ds@(U-Sc); d=X-E; L0=np.linalg.norm(d); L=np.clip(L0,.16,(l1+l2)*.9992); d=nrm(d); side=turn(Dc,g)@ax; x=(l1*l1-l2*l2+L*L)/(2*L); hh=math.sqrt(max(0,l1*l1-x*x)); M=E+d*x-nrm(np.cross(side,d))*hh; X1=E+d*L
            D=lambda r0_,r1,q0,q1:fr(q1-q0,np.cross(side,q1-q0))@fr(r1-r0_,np.cross(ax,r1-r0_)).T
            Du,Df=D(U,F,E,M),D(F,Hn,M,X1); C=B.T@Df; v=C@(Hn-F); v0=Hn-F; pc=np.degrees(math.atan2(v[1],-v[2])-math.atan2(v0[1],-v0[2])); pc=(pc+180)%360-180; res=Rx(-pc)@C
        z=math.hypot(*(X-E)[:2]); need=(E[2]-X[2])-math.sqrt(max(.01,mx*mx-z*z)); return dict(zip([b+n for b in('scap_','upperarm_','forearm_','hand_','fhoof_')],(Ds,Du,Df,P,H))),need
    def hind(s,n,J0,Db,T,B,a,load,g):
        R=s.rest; sg=1 if n=='L' else -1; Th,Sh,Ft,Pa,Ho=(R[b+n][0] for b in('thigh_','shin_','foot_','past_','hoof_')); so=np.array((sg*.13,.444,0)); cor=Ho-so; pc=0.; ax=np.array((1.,0,0)); res=np.eye(3)
        for _ in range(5):
            h=a+g*pc; K,H=s.hoof(T,np.array((0,-.060,0)),np.array((0,.05,0)),cor,B,h); P=B@Rx(np.clip(.42*pc+.58*h,pc-46,pc+75)-30*load)@turn(res,.5+.5*g); X=K-P@(Ho-Pa); d=X-J0; L=np.linalg.norm(d); lo,hi=-38.,100.
            for _ in range(22):
                mid=(lo+hi)/2; lo,hi=(mid,hi) if s.span(mid)>L else (lo,mid)
            x=(lo+hi)/2; Q=[np.eye(3),Rx(x),np.eye(3)]; v=(Sh-Th)+Rx(x)@(Ft-Sh)+(Pa-Ft); side=turn(Db,g)@ax; A=fr(d,np.cross(side,d))@fr(v,np.cross(ax,v)).T
            C=B.T@A; w=C@(Pa-Ft); w0=Pa-Ft; pc=np.degrees(math.atan2(w[1],-w[2])-math.atan2(w0[1],-w0[2])); pc=(pc+180)%360-180; res=Rx(-pc)@C
        z=math.hypot(*(X-J0)[:2]); mx=s.leg*.999; need=(J0[2]-X[2])-math.sqrt(max(.01,mx*mx-z*z)); return dict(zip([b+n for b in('thigh_','shin_','foot_','past_','hoof_')],(A,A@Q[1],A,P,H))),need
    def pose(s,p):
        """-> place of the pelvis, world rotation of every bone, and by how much each standing leg is too short to reach its hoof"""
        R=s.rest; D={}; Y=Rz(-float(p['yaw'])); Db=eul(p['b']); Dc=eul(p['c'])@Db; Dn=eul(p['n'])@Dc; Dm=eul(p['m'])@Dn; Dd=eul(p['d'])@Dm; hp=R['hips'][0]+W(p['hp'])+STAND; need={}
        D['hips']=Db; D['spine']=turn(Dc@Db.T,.5)@Db; D['chest']=Dc; D['neck']=Dn; D['neck2']=Dm; D['head']=Dd; D['jaw']=Dd@Rx(-float(p['j']))
        for sg,n in((1,'L'),(-1,'R')): e=p['e'+n.lower()]; D['ear_'+n]=Dd@Rz(sg*float(e[0]))@Rx(-float(e[1]))@Ry(sg*.25*float(e[1]))
        D['dock']=Db@Rz(-float(p['tl'][0]))@Rx(float(p['tl'][1])); P1=hp+Db@(R['spine'][0]-R['hips'][0]); P2=P1+D['spine']@(R['chest'][0]-R['spine'][0])
        for n in 'LR':
            for t,j,o,Dx,root,so in(('f','scap_','upperarm_',Dc,P2,-.396),('h','thigh_','thigh_',Db,hp,.444)):
                k=t+n.lower(); J=root+Dx@(R[j+n][0]-R['chest' if t=='f' else 'hips'][0]); g=float(p[k+'g']); w=float(p[k+'w']); O=W(p[k]); C=np.array((.13 if n=='L' else -.13,so,0)); E=root+Dx@(R[o+n][0]-R['chest' if t=='f' else 'hips'][0])
                tw=(C+O)*(1-w)+Y.T@(C+O)*w; T=tw*(1-g)+(E+Dx@(C-R[o+n][0]+O))*g; B=turn(Dx,g); q,d=(s.fore if t=='f' else s.hind)(n,J,Dx,T,B,float(p[k+'a']),float(p[k+'s']),g); D.update(q); need[k]=d if g<.5 else -1
        return Y@hp,{k:Y@v for k,v in D.items()},need
    def joints(s,hp,D):
        """places of all bone heads and tails, from the rotations alone, the way the game will find them"""
        at={'hips':hp}
        for b,(h,t,p) in s.rest.items():
            if p and b in D: at[b]=at[p]+D[p]@(h-s.rest[p][0])
        return at
def up(R,g,z):
    """z metres of height, as a hoof target that hangs by g from a body turned by R"""
    v=R.T@np.array((0,0,z)); return np.array((-v[1],v[0],v[2]))*g+np.array((0,0,z))*(1-g)
def carry(p,k):
    """how much of her a leg carries when a pose does not say: a hoof flat on the ground does, one that is lifted, tipped or hung from the body does not"""
    q=lambda v:min(1.,max(0.,v)); return .36*q(1.4-abs(float(p[k][2]))/.03)*q(1-4*float(p[k+'g']))*q(1.5-abs(float(p[k+'a']))/16)
def settle(rig,out,loop=False,gait=False,air=lambda f:False):
    """legs do not stretch and standing forelegs do not bend: the body comes down over a leg that would have to stretch, and goes up over one that carries it, softly.
    So she vaults over her legs, and this is what makes her rise and sink at every gait. No hoof goes into the ground"""
    N=len(out); n=N-1 if loop else N; at=lambda i:i%n if loop else min(n-1,max(0,i)); w=np.array((1,2,3,2,1.)); fly=np.array([air(f) for f in range(n)])
    if not gait:
        for p in out:
            for k in LEGS: p[k+'s']=np.maximum(p[k+'s'],carry(p,k))
    for it in range(9):
        z=[]
        for f,p in enumerate(out[:n]):
            q=rig.pose(p)[2]; r=[]
            for t,free in(('f',.004),('h',.045)):
                c=[min(1.,3*float(p[t+x+'s']))*(1 if gait else min(1.,max(0.,1.4-abs(float(p[t+x][2]))/.03))) for x in 'lr']; d=max(0,*(q[t+x]*(1 if gait else l) for x,l in zip('lr',c)))
                if d<=0 and max(c)>0 and(gait or t=='f'): d=min(0,max(l*max(q[t+x]+free,-.12) if l>0 else -1 for x,l in zip('lr',c)))
                r.append(0 if fly[f] else d)
            z.append(r)
        z=np.array(z)
        if np.abs(z).max()<.0015: break
        g=np.array([sum(w[j+2]*z[at(i+j)] for j in range(-2,3))/w.sum() for i in range(n)]); z=np.where(z>0,np.maximum(g,z*(.8 if it<6 else 1)),g if it<6 else 0)
        for i,p in enumerate(out[:n]):
            a,b=np.clip(z[i],-.10,.30); p['hp']=p['hp']+np.array((0,0,-b)); p['b']=p['b']+np.array((0,np.degrees((a-b)/.70),0)); p['n']=p['n']-np.array((0,.8*np.degrees((a-b)/.70),0))
    if not gait:
        for f,p in enumerate(out[:n]):
            if fly[f]: continue
            for _ in range(3):
                hp,D,_n=rig.pose(p); J=rig.joints(hp,D)
                for k,b,c in(('fl','fhoof_L',(.13,-.396)),('fr','fhoof_R',(-.13,-.396)),('hl','hoof_L',(.13,.444)),('hr','hoof_R',(-.13,.444))):
                    low=min((J[b]+D[b]@(np.array((c[0]+x,c[1]+y,0))-rig.rest[b][0]))[2] for x in(-.05,.05) for y in(-.058,.05))
                    if low<-.0005: p[k]=p[k]+up(D['chest' if k[0]=='f' else 'hips'],float(p[k+'g']),-low)
    if loop: out[-1]={k_:np.array(v,float).copy() for k_,v in out[0].items()}
    return out

# ------------------------------------------------------------------ footfalls
def foot(f,plan,X,lift=.12,fold=62,off=34,on=-6,yw=0.,ka=.55,kb=.45,early=.42):
    """one hoof at frame f. plan: when it stands and where, [(from, to, metres forward of the start[, metres left])]; X(f): how far she has gone.
    A standing hoof stays on its spot. It leaves over the toe, folds, reaches, and is already coming back when it lands -> offset, pitch, weight"""
    c=math.cos(R_(yw)); si=math.sin(R_(yw)); e=1e-3
    for i,q in enumerate(plan):
        a,b,x=q[:3]; y=q[3] if len(q)>3 else 0.
        if a<=f<=b:
            L=min(b-a,60.); r=x-X(f); go=max(2.,.26*L); back=np.clip((f-(b-go))/go,0,1) if b<1e5 else 0.; first=np.clip(1-(f-a)/max(1.5,.12*L),0,1) if a>-1e5 else 0.
            t=(f-a)/L; return np.array((r*c,y+r*si,0.)),off*back**1.7+on*first,(max(0.,math.sin(math.pi*np.clip(t,0,1)))**.7 if a>-1e5 and b<1e5 else .36)
        if f<a:
            _,b0,x0=plan[i-1][:3]; y0=plan[i-1][3] if len(plan[i-1])>3 else 0.; T=a-b0; u=(f-b0)/T; p0=x0-X(b0); p1=x-X(a); v0=-(X(b0+e)-X(b0-e))/(2*e)*T*ka; v1=-(X(a+e)-X(a-e))/(2*e)*T*kb
            r=(2*u**3-3*u*u+1)*p0+(u**3-2*u*u+u)*v0+(3*u*u-2*u**3)*p1+(u**3-u*u)*v1; aa=1.15; bb=aa*(1-early)/early; z=lift*(u**aa*(1-u)**bb)/(early**aa*(1-early)**bb)
            return np.array((r*c,y0+(y-y0)*sm(u)+r*si,z)),(off+(fold-off)*sm(u/.32) if u<.32 else fold+(on-fold)*sm((u-.32)/.62)),0.
    raise ValueError(f)
FAR=1e6
def cycle(land,duty,T,v,mid=0.,n=3): return [(T*(i+land),T*(i+land+duty),v*T*(i+land+duty/2)+mid) for i in range(-2,n+2)]
def stride(f,p,T,v,land,duty,lift,fold,mid=dict(f=0.,h=0.),off=34,on=-6,k=1.,load=1.,yaw=None,**kw):
    """writes the four hooves of a steady gait into the pose. land: hoof -> share of the stride. v: metres a frame. k blends it in"""
    f=f%T; yw=float(p['yaw']) if yaw is None else yaw
    for q,l in land.items():
        t=q[0]; o,a,s=foot(f,cycle(l,duty[t],T,v,mid[t]),lambda x:v*x,lift[t],fold[t],off,on,yw,**kw); p[q]=p[q]*(1-k)+(o+np.array((0,p[q][1],0)))*k; p[q+'a']=p[q+'a']*(1-k)+a*k; p[q+'s']=p[q+'s']*(1-k)+s*load*k
WALK=dict(hl=0.,fl=.25,hr=.50,fr=.75); TROT=dict(hl=0.,fr=.0,hr=.50,fl=.50); BACK=dict(hl=.0,fr=.04,hr=.50,fl=.54); RUN=dict(hl=0.,hr=.16,fl=.32,fr=.53)
wave=lambda t,at:math.cos(2*math.pi*(t-at))
