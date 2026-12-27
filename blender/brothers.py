"""Шалав, Лагс, Зальт: three brothers on the road, who take one place in a fight. Shalav (quick, always cross) is the one who is played; Lags (huge, always cheerful) and
Zalt (sly, always worried) run in when he calls them. Each has his own build, hair and colour. Nobody carries anything.
model: shalav() lags() zalt()   clips: fight() for Shalav, helper() for the other two.
Their faces are not painted: eyelids and an open mouth are pieces of their own (materials lid, lash, gape, fang) that js/trio.js shows and hides."""
import math, bmesh, numpy as np
from chars import *
import shade
from finer import headform
shade.KIND.update(robe='cloth',lining='cloth',band='cloth',collar='cloth',belt='cloth',trouser='cloth',edge='cloth',tie='cloth',hat='cloth',strap='cloth',bag='cloth',roll='cloth',leather='cloth',fur='hair',gourd='skin',lid='skin',lips='skin',eye='none',ink='none',lash='none',gape='none',fang='none',teeth='none')
O_=np.array((.694,0,.72)); YY=np.array((0,1.,0)); f32=lambda v:np.asarray(v,np.float32)
ss=lambda t:(lambda u:u*u*(3-2*u))(np.clip(t,0,1))

# ---------------------------------------------------------------- shapes
def both(*fs): return lambda p:np.maximum.reduce([f(p) for f in fs])            # what all of them share
def anyof(*fs): return lambda p:np.minimum.reduce([f(p) for f in fs])
def off(f,t): return lambda p:f(p)-t
def zb(a,b): return lambda p:np.maximum(a-p[:,2],p[:,2]-b)
def mirx(f): return lambda p:f(np.stack([np.abs(p[:,0]),p[:,1],p[:,2]],1))
def around(p): return np.arctan2(p[:,0],-p[:,1])
def ball(c,r): c=f32(c); return lambda p:np.linalg.norm(p-c,axis=1)-r
def pline(P,r):
    """distance to a line of points; r one number or one for each point"""
    P=f32(P); R=np.broadcast_to(f32(r),(len(P),)); C=[cap(P[i],P[i+1],R[i],R[i+1]) for i in range(len(P)-1)]; return lambda p:np.minimum.reduce([c(p) for c in C])
def edges(P,q):
    d=np.full(len(q),1e9,np.float32); inn=np.zeros(len(q),bool)
    for a,b in P:
        e=b-a; w=q-a; t=np.clip((w@e)/(e@e+1e-12),0,1); r=w-t[:,None]*e; d=np.minimum(d,(r*r).sum(1)); m=(a[1]>q[:,1])!=(b[1]>q[:,1]); inn^=m&(q[:,0]<(b[0]-a[0])*(q[:,1]-a[1])/(b[1]-a[1]+1e-12)+a[0])
    return np.sqrt(d),inn
def poly2(P,ax=(0,2)):
    """signed distance to a flat outline, seen along the third axis"""
    P=f32(P); L=list(zip(P,np.roll(P,-1,0))); return lambda p:(lambda d,i:np.where(i,-1,1)*d)(*edges(L,p[:,ax]))
def line2(P,ax=(0,2)): P=f32(P); L=list(zip(P[:-1],P[1:])); return lambda p:edges(L,p[:,ax])[0]
def smooth(P,n=40,closed=True): P=[(*q,0) for q in P]; return [(float(a[0]),float(a[1])) for a in curve(P+[P[0]] if closed else P,n)][:-1 if closed else None]
def torso(J,*a):
    """a trunk for under cloth: without the two muscles of the chest"""
    t=s_torso(J,*a); b=S(); b.ops=[o for i,o in enumerate(t.ops) if i not in(8,9)]; return b

# ---------------------------------------------------------------- one of them
class Brother:
    """colours by the name of their material; every part is a sculpt. Heads are made in a space of their own (chin 0, crown .235)"""
    def __init__(s,name,col,**sk):
        s.c=Char(name); skeleton(s.c,**sk); s.J=s.c.J
        for n,v in col.items(): s.c.mat(n,hexc(v),outline=0 if n in('ink','lash','eye','gape','fang','teeth') else 1)
    def add(s,n,mat,f,lo,hi,vox,tris,bones=('head',),mirror=False,post=None,**k):
        V,F=sculpt(f,lo,hi,vox); V=post(V) if post else V; k.setdefault('smooth',1); w=bones if callable(bones) else None; b=[] if w else list(bones)
        if w: k['weights']=w
        (pair if mirror else lambda c,n,*a,**q:c.part(n,*a,**q))(s.c,n,(V,F),mat,b,tris=tris,**k)
    def head(s,H,ears,eye,mouth,brow=(),browr=.0045,lash=(),hole=None,gape=None):
        """H the lump, round eyeballs that stand out of it, big ears. eye: x, z, radius, how far sunk, where the pupil looks and its size. gape: the outline of the mouth when it shouts"""
        h,k=s.J['head'],s.J['hs']; T=s.hT=lambda V:V*k+np.array((0,-.005,h)); s.skull=S(); s.skull.ops=list(H.ops); HD=S(); HD.ops=list(H.ops)
        ex,ez,er,sink,(px,pz),pr=eye; ey=float(drape(H,[(ex,-.4,ez)],t=0,n=120)[0][1])+er*sink; C=[np.array((q*ex,ey,ez)) for q in(1,-1)]; ec,er_,tilt=ears or(0,0,0)
        for q in(1,-1) if ears else():       # an ear: flat side to the front, a shallow bowl in it
            R=rotm(rz=-q*tilt); n=np.array(R,float)@np.array((q,0,0.)); c=np.array((q*ec[0],ec[1],ec[2])); HD.add(ell(tuple(c),er_,R),.008); HD.add(ell(tuple(c-A(0,0,er_[2]*.62)),(er_[0]*1.05,er_[1]*.62,er_[2]*.42),R),.008); HD.cut(ell(tuple(c+n*er_[0]*1.15+A(q*er_[1]*.12,0,er_[2]*.10)),(er_[0]*.80,er_[1]*.60,er_[2]*.66),R),.005)
        eyes=anyof(*[ball(c,er) for c in C]); d=np.array((px,-1.,pz)); d/=np.linalg.norm(d); on=lambda P,r,t=.0:mirx(pline(drape(HD,[(x,-.4,z) for x,z in smooth(P,18,False)],t=t,n=120),r)); front=lambda p:p[:,1]+.03
        add=lambda n,mat,f,lo,hi,vox,tris:s.add(n,mat,f,lo,hi,vox,tris,post=T,ao=n=='head'); holes=[off(eyes,.0004)]
        lip=lambda n,mat,O:add(n,mat,pline(drape(HD,[(x,-.4,z) for x,z in O+[O[0]]],t=-.0006,n=120),.0033),(-.08,-.17,-.02),(.08,-.02,.12),.0022,700)
        if hole:
            O=smooth(hole,40); M=poly2(O); z=[q[1] for q in O]; zm=min(z)+(max(z)-min(z))*.42; holes.append(lambda p:np.maximum.reduce([M(p),-HD(p)-.020,front(p)]))
            add('gullet','ink',lambda p:np.maximum.reduce([M(p)-.001,HD(p)+.012,-HD(p)-.021,front(p)]),(-.05,-.16,.01),(.05,-.02,.09),.0024,300); add('teeth','teeth',lambda p:np.maximum.reduce([M(p)-.001,HD(p)+.0035,-HD(p)-.0115,front(p),zm+.001-p[:,2]]),(-.05,-.16,.01),(.05,-.02,.09),.0022,400); lip('lips','lips',O)
        else: add('mouth','lips',on(mouth,.0023),(-.09,-.17,.0),(.09,.02,.10),.0018,500)
        add('head','face',lambda p:np.maximum.reduce([HD(p)]+[-f(p) for f in holes]),(-.165,-.18,-.10),(.165,.15,.27),.0036,7600)
        lo,hi=(-ex-er-.01,-.20,ez-er-.01),(ex+er+.01,.06,ez+er+.01); vx=er/9; add('eyes','eye',eyes,lo,hi,vx,1500); add('iris','ink',anyof(*[(lambda p,c=c:np.maximum(ball(c+d*er,pr)(p),np.abs(ball(c,er)(p))-.0014)) for c in C]),lo,hi,.0016,500)
        # what is only there for a moment: the lids with their line, and the mouth wide open
        add('lid','lid',lambda p:np.maximum(eyes(p)-.0022,-(HD(p)+.004)),lo,hi,vx,1500); add('lidline','lash',anyof(*[pline([c+np.array((math.sin(a)*math.cos(-.35),-math.cos(a)*math.cos(-.35),math.sin(-.35)))*(er+.0024) for a in np.linspace(-1.05,1.05,12)],.0013) for c in C]),lo,hi,.0016,500)
        G=smooth(gape,40); M=poly2(G); z=[q[1] for q in G]; zt=max(z)-(max(z)-min(z))*.26; b=((-.09,-.18,-.03),(.09,-.01,.13))
        add('gape','gape',lambda p:np.maximum.reduce([M(p),np.abs(HD(p)-.0022)-.0022,front(p)]),*b,.0022,700); add('fang','fang',lambda p:np.maximum.reduce([M(p)+.0022,np.abs(HD(p)-.0040)-.0022,front(p),zt-p[:,2]]),*b,.0022,400); lip('gapelip','gape',G)
        if brow: add('brows','hair',on(brow,browr,.001) if not lash else anyof(on(brow,browr,.001),*[on(q,.0014,.0006) for q in lash]),(-.11,-.17,.08),(.11,.02,.21),.0018,1100)
    def robe(s,T,m,nr,hem,top,bot,cy,sleeve,cuff,flare,cut=None,trims=(),collar=None,belt=None,beltz=0.,folds=7,bw=.016):
        """One layer of cloth from the neck to the hem, so that nothing lies under it that could come through. It is the game that keeps it off the legs (kit.py: legs under).
        cut: the opening at the front, where the skin shows; trims: name, material, outline"""
        J=s.J; z=J['z']; zt=z(.10); add=s.add
        def sk(p,ex=0.):
            v=np.clip((zt-p[:,2])/(zt-hem),0,1); a=around(p); rx,ry=[t+(u-t)*v**.8 for t,u in zip(top,bot)]; w=1+v*(.026*np.sin(a*folds+.7)+.010*np.sin(a*(folds*2-1))); return (np.hypot(p[:,0],p[:,1]-cy)-w/np.sqrt((np.sin(a)/rx)**2+(np.cos(a)/ry)**2)-ex)*.85
        G=T.grow(.022); low=lambda p,ex=0.:np.maximum(sk(p,ex),p[:,2]-zt); out=lambda p,ex=0.:np.maximum(smin(G(p)-ex,low(p,ex),.05),hem-p[:,2]); neck=cap((0,-.004,z(.545)),(0,-.05,z(.80)),nr,nr*1.8)
        gone=(lambda p:np.maximum.reduce([cut(p),p[:,1],-.012-T(p)])) if cut else (lambda p:np.full(len(p),1.,np.float32)); front=lambda p:p[:,1]-cy
        body=lambda p:np.maximum.reduce([out(p),-neck(p),-gone(p),np.where(p[:,2]>zt,np.abs(p[:,0])-J['sw']-.030,-1.)]); wid=max(bot)+.06; lo,hi=(-wid,-wid,hem-.02),(wid,wid,z(.62))
        UP=s.c.near(['hips','spine','chest','shoulder_L','shoulder_R']); DN=skirtw(J,z(.02),z(-.30),.95,.72)
        def wt(co):
            q=ss((z(.10)-co[:,2])/.10); o={k:v*(1-q) for k,v in UP(co).items()}
            for k,v in DN(co).items(): o[k]=o.get(k,0)+v*q
            return o
        V,F=sculpt(body,lo,hi,.0072); F=np.asarray(F); n=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]); n/=np.linalg.norm(n,axis=1)[:,None]+1e-12; F=F[~((n[:,2]<-.6)&(V[F].mean(1)[:,2]<hem+.012))]      # open below
        u,i=np.unique(F,return_inverse=True); s.c.part('skirt',(V[u],i.reshape(-1,3)),'skirt',[],weights=wt,tris=9000,smooth=2,uv=uv_cyl((0,cy,hem),(0,cy,z(.6))))
        if cut: add('chest','skin',lambda p:np.maximum.reduce([T(p)-.004,-T(p)-.020,cut(p)-.010,p[:,1]]),lo,hi,.0060,1200,wt)
        for n_,mat,f in trims: add(n_,mat,lambda p,f=f,n_=n_:np.maximum.reduce([f(p),out(p,.0060),-out(p,-.004),front(p) if n_ not in('hem','stripes') else f(p),-neck(p),-gone(p)]),lo,hi,.0052,1800,wt)
        if collar: add('collar',collar,lambda p:np.maximum.reduce([np.hypot(neck(p),out(p))-.0110*m,z(.36)-p[:,2],-gone(p)]),(-.24,-.26,z(.3)),(.24,.24,z(.68)),.0050,1500,('chest','neck'))
        if belt: add('belt',belt,lambda p:np.hypot(np.maximum(np.abs(p[:,2]-z(beltz)-.004*np.sin(around(p)*2+.6))-bw+.006,0),np.maximum(np.abs(out(p,.004))-.003,0))-.006,(-wid,-wid,z(beltz)-.05),(wid,wid,z(beltz)+.05),.0056,1800,wt)
        # sleeves: open at the wrist, a little way in
        S_,E_,W_=J['S'],J['E'],J['W']; q=m**.5; AS=S().add(cap(S_-AD*.03+A(0,0,-.014),E_,.062*q+sleeve*.5,.050*q+sleeve*.6)).add(cap(E_,W_+AD*.05,.050*q+sleeve*.6,.044*q+sleeve*.6),.02); LA=float(np.linalg.norm(W_-S_)); al=lambda p:(p-f32(S_))@f32(AD); end=LA+cuff
        sl=lambda p:AS(p)-flare*ss((al(p)-.10)/(LA-.1))-.0035*np.sin(al(p)*44+2*p[:,1]/.06)*ss((al(p)-.12)/.1); f=lambda p:np.maximum.reduce([sl(p),-.045-al(p),al(p)-end,-np.maximum(sl(p)+.009,end-.075-al(p))])
        add('sleeve','robe',f,(S_[0]-.14,-.20,W_[2]-.12),(W_[0]+.16,.20,S_[2]+.17),.0062,2600,('shoulder_L','upperarm_L','forearm_L'),True)
    def neck(s,a,b,r,ra=.40,y=.014): z,h=s.J['z'],s.J['head']; s.add('neck','skin',both(cap((0,y,z(.40)),(0,.004,h+.07),*r),zb(z(ra),h+.08)),(-.15,-.15,z(ra)-.02),(.15,.17,h+.09),.0062,900,lambda co:s.c.near(['chest','neck','head'])(co))
    def hands(s,m=1.,curl=(1,1,1,1),cw=1.):
        W=s.J['W']; b=S(); fr=lambda a,y,o:W+AD*a+YY*y+O_*o; b.add(cap(W-AD*.05,W+AD*.012,.0290,.0265))
        b.add(box(fr(.050,.001,.001),(.013,.036,.036),.012,f32(np.stack([O_/np.linalg.norm(O_),YY,-AD],1))),.018); b.add(ell(fr(.036,-.026,-.010),(.019,.020,.024)),.014).add(ell(fr(.040,.024,-.008),(.017,.016,.026)),.014)
        for (y,l,r,sp),cu in zip(((-.0300,.96,.0102,-.16),(-.0100,1.05,.0106,-.03),(.0105,1.0,.0102,.08),(.0295,.80,.0090,.22)),curl):
            q=fr(.078 if abs(y)<.02 else .074,y,.003); an=.22*cu; r*=cw
            for i,(L,da) in enumerate(((.043,.0),(.028,.48),(.022,.42))): an+=da*cu; e=q+nrm_(AD*math.cos(an)-O_*math.sin(an)+YY*sp/max(1,cu))*L*l; b.add(cap(q,e,r,r*.90),.008 if i==0 else .002); q=e; r*=.90
        t=max(0,min(1,(np.mean(curl)-1.2)/.9)); a,m1,m2,m3=fr(.022,-.034,-.010),fr(.052,-.062+.010*t,-.022-.012*t),fr(.082-.008*t,-.070+.034*t,-.036-.014*t),fr(.104-.026*t,-.066+.056*t,-.050-.004*t); b.add(cap(a,m1,.0165,.0130),.014).add(cap(m1,m2,.0125,.0112),.003).add(cap(m2,m3,.0110,.0082),.002)      # the thumb lies over a fist
        w=f32(W); s.add('hand','skin',lambda p:b((p-w)/m+w)*m,W-A(.10,.12,.18)*m,W+A(.18,.11,.07)*m,.0042,2200,('hand_L','forearm_L'),True,cav=True)
    def legs(s,top,m=1.,k=1.1,up=-.012):
        """trousers that nobody sees until he kicks, and boots with a pale edge"""
        J=s.J; An,K=J['AN'],J['K']; L=s_leg(J,.92*m,.010); s.add('leg','trouser',both(L,zb(top-.05,J['hipj']+.03)),(-.02,-.17,top-.07),(J['hip']+.18,.18,J['hipj']+.05),.0080,1500,('hips','thigh_L','shin_L'),True,p=6)
        pt=lambda z:An+(K-An)*((z-.09)/(J['knee']-.09)); f=s_boot(J,k,up); sh=S().add(cap(pt(.08),pt(top+.03),.050*k*m,.064*k*m)); g=lambda p:smin(f(p),np.maximum(sh(p),p[:,2]-top),.03); x=An[0]; lo,hi=(x-.14,-.36,-.01),(x+.16,.22,top+.03)
        bw=lambda co:(lambda t:{'shin_L':t,'foot_L':1-t})(ss((co[:,2]-.075)/.06)*ss((co[:,1]+.125)/.05)); s.add('boot','boot',lambda p:np.maximum(g(p),.016-p[:,2]),lo,hi,.0060,2000,bw,True); s.add('sole','sole',both(off(f,.004),zb(.0,.020)),lo,hi,.0052,700,('foot_L',),True); s.add('cuff','sole',both(off(sh,.007),zb(top-.035,top+.006)),lo,hi,.0056,700,('shin_L',),True)
    def done(s):
        for ob in s.c.parts:
            if ob.name.split('.')[0]=='skirt': bm=bmesh.new(); bm.from_mesh(ob.data); bmesh.ops.remove_doubles(bm,verts=bm.verts[:],dist=2e-5); bm.to_mesh(ob.data); bm.free()
        return s.c
BOOT,CREAM='#5d4130','#e6dcc6'; EYES=dict(eye='#f3ede2',ink='#1c1210',lash='#1c1210',gape='#431519',fang='#f1e9da',teeth='#f1e9da',boot=BOOT,sole='#c9b48c')
RIM=lambda x,z,w,h:[(x-w,z-.002),(x-w*.4,z+h),(x+w*.4,z+h),(x+w,z+.001)]             # the line of an upper eyelid
def bare(**k):
    """a skull for eyes that are pieces of their own: headform without its neck"""
    H=headform(dict(head=0.,hs=1.),**k); H.ops=H.ops[:-1]; return H
def tuft(p,f,a): return a*np.sin(f*np.arctan2(p[:,0],p[:,1]-.01)+p[:,2]*60)*np.sin(p[:,2]*170+3*p[:,0]/.05)

def roll(s,y,zz,w,r,mat,n='roll'):
    """a bedroll across the back, tied twice"""
    c=lambda p:np.maximum(np.hypot(p[:,1]-y,p[:,2]-zz)-r-.003*np.sin(np.arctan2(p[:,1]-y,p[:,2]-zz)*3+np.hypot(p[:,1]-y,p[:,2]-zz)*260),np.abs(p[:,0])-w)
    s.add(n,mat,c,(-w-.03,y-r-.03,zz-r-.03),(w+.03,y+r+.03,zz+r+.03),.0060,1300,('chest',)); s.add(n+'tie','leather',lambda p:np.hypot(np.maximum(np.abs(np.abs(p[:,0])-w*.55)-.008,0),np.hypot(p[:,1]-y,p[:,2]-zz)-r-.003)-.005,(-w,y-r-.03,zz-r-.03),(w,y+r+.03,zz+r+.03),.0050,600,('chest',))
def shalav():
    """the quick one, always cross. Small and wiry, a long untidy mane tied back, three days of beard, an ochre jacket with a blue sash, a bag on a strap"""
    s=Brother('shalav',dict(face='#b67a52',skin='#b67a52',lid='#a36b46',lips='#8d4b3e',skirt='#c98a2e',robe='#c98a2e',edge='#2f5f7a',collar='#2f5f7a',belt='#2f5f7a',strap='#5b3b26',leather='#5b3b26',bag='#8a6642',trouser='#4c5a48',hair='#241b18',**EYES),leg=.92,sw=.192,hip=.098,arm=1.0,torso=.86,head=1.16); J=s.J; z=J['z']; T=torso(J,.94,.1,0,.94); s.neck(0,0,(.058,.054),.40)
    H=bare(jaw=.98,chin=1.0,cheek=1.25,nose=1.05,wing=1.05,bridge=1.15,brow=1.35,ear=1.0)
    s.head(H,None,(.0330,.1025,.0180,.74,(-.12,-.05),.0078),[(0,.0365),(.012,.0350),(.0235,.0305)],[(.011,.1235),(.028,.1335),(.050,.1390)],.0052,[RIM(.0330,.1110,.0160,.0016)],gape=[(0,.047),(.018,.046),(.025,.036),(.019,.020),(0,.013),(-.019,.020),(-.025,.036),(-.018,.046)])
    side=poly2(smooth([(-.105,.182),(-.060,.168),(-.026,.134),(-.016,.080),(-.004,.020),(.030,-.020),(.090,-.030),(.18,.0),(.19,.16),(.14,.30),(.0,.32),(-.13,.27)],80),(1,2)); R=np.random.RandomState(7); L=[]
    for q in range(22):       # the mane, combed by nobody
        a=R.uniform(-2.2,2.2); x,y=.074*math.sin(a),.022+.074*math.cos(a); d=R.uniform(.012,.028); b=R.uniform(-.012,.012); L.append(pline([(x*.75,y*.7,.214),(x*1.18,y*1.12,.160),(x*1.26+b,y*1.18+.006,.090),(x*1.22+2*b,y*1.10+d,.026),(x*1.15+2*b,y*1.02+1.4*d,-.016)],[.0120,.0135,.0125,.0090,.0020]))
    s.add('hair','hair',lambda p:smin(np.maximum.reduce([s.skull(p)-.0100-tuft(p,19,.0014),-s.skull(p)-.006,side(p)]),np.maximum(anyof(*L)(p),-.018-p[:,1]),.006),(-.14,-.14,-.03),(.14,.18,.27),.0036,5600,post=s.hT)
    jaw=poly2([(-.3,.046),(-.075,.050),(-.040,.070),(-.012,.100),(.012,.100),(.020,.050),(.3,-.02),(.3,-.3),(-.3,-.3)],(1,2)); mo=poly2(smooth([(0,.0445),(.020,.043),(.0265,.034),(.017,.026),(0,.0235),(-.017,.026),(-.0265,.034),(-.020,.043)],30))
    s.add('beard','hair',lambda p:np.maximum.reduce([H(p)-.0030-tuft(p,27,.0010),-H(p)-.005,jaw(p),-np.maximum(mo(p),p[:,1]+.03)]),(-.11,-.14,-.03),(.11,.06,.12),.0030,2600,post=s.hT)
    D=line2([(.030,z(.62)),(.030,z(-.6))]); st=line2([(.120,z(.60)),(-.190,z(.02))]); s.robe(T,.94,.064,.62,(.152,.132),(.228,.208),.0,.022,-.02,.014,None,[('edge','edge',off(D,.0110)),('hem','edge',lambda p:p[:,2]-.652),('strap','strap',off(st,.0135))],'collar','belt',.045,folds=6,bw=.022)
    s.add('bag','bag',anyof(box((-.205,-.020,z(-.06)),(.034,.062,.060),.020),box((-.222,-.020,z(-.03)),(.026,.066,.032),.014)),(-.27,-.12,z(-.06)-.10),(-.14,.08,z(-.06)+.10),.0056,1200,('hips',)); s.hands(1.0,(2.1,2.1,2.15,2.2)); s.legs(.36,.98,1.); return s.done()
def lags():
    """the heavy one, always cheerful. The tallest and the widest, a full brown beard, a felt cap, a grey-blue coat with sheepskin at the edges, a bedroll on his back"""
    s=Brother('lags',dict(face='#c08a68',skin='#c08a68',lid='#ad7858',lips='#96524a',skirt='#5b7f94',robe='#5b7f94',fur='#e4d7bd',collar='#e4d7bd',belt='#7a4a28',hat='#9c5a34',roll='#a9834e',leather='#4d3424',trouser='#463c36',hair='#5c3a26',**EYES),leg=1.06,sw=.275,hip=.135,arm=1.08,torso=1.04,head=1.24); J=s.J; z=J['z']
    T=torso(J,1.32,.8,0,1.16); T.add(ell((0,-.026,z(.14)),(.215,.190,.170)),.07); s.neck(0,0,(.086,.082),.40,.016)
    H=bare(jaw=1.2,chin=1.3,cheek=1.45,fat=1.15,nose=1.45,wing=1.35,bridge=1.15,brow=1.15,ear=1.0)
    s.head(H,None,(.0330,.1030,.0185,.74,(-.05,.02),.0082),[(-.024,.0415),(-.012,.0355),(0,.0340),(.012,.0355),(.024,.0415)],[(.016,.1370),(.033,.1450),(.052,.1380)],.0064,[RIM(.0330,.1130,.0160,.0032)],gape=[(0,.046),(.020,.048),(.029,.042),(.020,.020),(0,.011),(-.020,.020),(-.029,.042),(-.020,.048)])
    mouth=poly2(smooth([(0,.047),(.020,.050),(.0290,.044),(.018,.027),(0,.0215),(-.018,.027),(-.0290,.044),(-.020,.050)],40)); jaw=poly2([(-.3,.040),(-.066,.058),(-.034,.078),(-.010,.116),(.014,.110),(.028,.050),(.3,-.02),(.3,-.3),(-.3,-.3)],(1,2)); B=S(); B.ops=list(H.ops); B.add(ell((0,-.068,-.016),(.048,.036,.044)),.03)
    s.add('beard','hair',lambda p:np.maximum.reduce([B(p)-.0105-tuft(p,17,.0022),-H(p)-.006,jaw(p),-np.maximum(mouth(p),p[:,1]+.03)]),(-.13,-.16,-.09),(.13,.08,.14),.0034,4200,post=s.hT)
    s.add('hair','hair',lambda p:np.maximum.reduce([s.skull(p)-.0085-tuft(p,23,.0014),-s.skull(p)-.006,.012-p[:,1]*.9-(.120-p[:,2])*.35,p[:,2]-.170,.020-p[:,2]]),(-.12,-.04,.0),(.12,.15,.19),.0036,2200,post=s.hT)
    s.add('hat','hat',lambda p:np.minimum(np.maximum(s.skull(p)-.0170-.0025*np.abs(np.sin(3*around(p))),.158+.10*(p[:,1]+.02)-p[:,2]),np.hypot(np.maximum(np.abs(p[:,2]-.168-.10*(p[:,1]+.02))-.013,0),s.skull(p)-.0190)-.0075),(-.14,-.16,.12),(.14,.17,.28),.0042,3200,post=s.hT)
    D=line2(smooth([(.100,z(.62)),(.060,z(.44)),(-.080,z(.34)),(-.205,z(.27)),(-.240,z(.0)),(-.255,z(-.6))],60,False)); s.robe(T,1.30,.092,.52,(.258,.230),(.325,.295),-.008,.030,-.02,.024,None,[('edge','fur',off(D,.0180)),('hem','fur',lambda p:p[:,2]-.572)],'collar','belt',.03,folds=8,bw=.030)
    roll(s,.265,z(.47),.250,.074,'roll'); s.hands(1.20,(1.5,1.6,1.7,1.7),1.12); s.legs(.42,1.16,1.14); return s.done()
def zalt():
    """the sly one, always worried, or so he says. Lean, a topknot, a thin moustache, one eyebrow higher than the other, a moss green coat, a gourd at his belt"""
    s=Brother('zalt',dict(face='#c99a72',skin='#c99a72',lid='#b78962',lips='#9a5a4c',skirt='#5f7a3c',robe='#5f7a3c',edge='#d9b98a',collar='#d9b98a',belt='#8c5a86',roll='#8d8271',leather='#4d3424',gourd='#c8893c',trouser='#4a3d36',hair='#2b2320',tie='#8c5a86',**EYES),leg=1.0,sw=.190,hip=.098,arm=1.06,torso=.92,head=1.16); J=s.J; z=J['z']; T=torso(J,.92,0,0,.92); s.neck(0,0,(.056,.052),.40)
    H=bare(jaw=.86,chin=.88,cheek=1.45,nose=1.05,wing=.9,bridge=1.25,brow=1.0,ear=1.0)
    s.head(H,None,(.0330,.1025,.0175,.74,(-.35,.02),.0074),[(-.020,.0345),(-.008,.0350),(.010,.0360),(.022,.0385)],None,.0036,(),gape=[(0,.046),(.015,.045),(.021,.036),(.015,.020),(0,.014),(-.015,.020),(-.021,.036),(-.015,.045)])
    for g,P in((1,[(.012,.1420),(.030,.1450),(.050,.1360)]),(-1,[(-.012,.1360),(-.030,.1370),(-.050,.1270)])): s.add('brow%d'%(g>0),'hair',pline(drape(H,[(x,-.4,q) for x,q in smooth(P,18,False)],t=.001,n=120),.0036),(-.08,-.17,.08),(.08,.0,.18),.0020,500,post=s.hT)
    s.add('rim','hair',mirx(pline(drape(H,[(x,-.4,q) for x,q in smooth(RIM(.0330,.1110,.0160,.0024),18,False)],t=.0006,n=120),.0015)),(-.08,-.17,.08),(.08,.0,.15),.0016,500,post=s.hT)
    s.add('moustache','hair',mirx(pline(drape(H,[(.004,-.4,.0535),(.016,-.4,.0510),(.027,-.4,.0420),(.032,-.4,.0270)],t=.002,n=120),[.0026,.0034,.0028,.0012])),(-.07,-.17,.0),(.07,-.02,.09),.0020,700,post=s.hT)
    side=poly2(smooth([(-.105,.186),(-.060,.172),(-.026,.138),(-.012,.092),(.012,.108),(.032,.076),(.050,.036),(.090,.028),(.18,.04),(.19,.16),(.14,.30),(.0,.32),(-.13,.27)],80),(1,2))
    s.add('hair','hair',lambda p:smin(np.maximum.reduce([s.skull(p)-.0080-tuft(p,29,.0010),-s.skull(p)-.006,side(p)]),ell((0,.040,.262),(.027,.027,.024))(p),.008),(-.13,-.14,.0),(.13,.16,.30),.0034,4200,post=s.hT); s.add('tie','tie',lambda p:np.hypot(np.hypot(p[:,0],p[:,1]-.038)-.0215,p[:,2]-.243)-.0060,(-.04,-.0,.22),(.04,.08,.265),.0026,500,post=s.hT)
    D=line2(smooth([(.070,z(.62)),(.050,z(.45)),(-.040,z(.36)),(-.140,z(.29)),(-.170,z(.05)),(-.195,z(-.6))],60,False)); s.robe(T,.92,.062,.56,(.148,.126),(.232,.212),.0,.022,-.02,.022,None,[('edge','edge',off(D,.0085)),('hem','edge',lambda p:p[:,2]-.588)],'collar','belt',.050,folds=7,bw=.024)
    g=A(.205,-.030,z(-.075)); s.add('gourd','gourd',lambda p:smin(ball(g,.041)(p),ball(g+A(0,0,.056),.024)(p),.016),g-A(.06,.06,.06),g+A(.06,.06,.11),.0046,900,('hips',)); s.add('cord','leather',cap(g+A(0,0,.078),g+A(-.030,0,.120),.0060),g+A(-.06,-.03,.05),g+A(.03,.03,.15),.0040,300,('hips',))
    roll(s,.195,z(.42),.185,.055,'roll'); s.hands(1.0,(.9,1.,1.1,1.2)); s.legs(.42,1.0,.96); return s.done()
MODELS=dict(shalav=shalav,lags=lags,zalt=zalt)

# ------------------------------------------------------------------ how they move
# Shalav is always in front and always talking: light on his feet, chin out, short quick blows, and he hits with whatever arrives first, often his head.
# Lags runs like somebody who has been pushed. Zalt never hurries, and is somehow already behind you.
import outcome
X=lambda **k:k
STANCE=dict(
 shalav=dict(hp=(0,0,-.10),h=(40,6,0),c=(46,12,0),n=(4,-6,0),lh=(.66,.06,-.10),rh=(.44,-.10,-.16),le=(-.2,.8,-.8),re=(-.3,-.9,-.7),lf=(.34,.07,0),rf=(-.36,-.08,0),lfr=(14,0),rfr=(56,8)),
 lags=dict(hp=(0,0,-.05),h=(14,-2,0),c=(16,-4,0),n=(0,-6,0),lh=(.34,.40,-.70),rh=(.30,-.42,-.72),le=(-.4,.9,-.2),re=(-.4,-.9,-.2),lf=(.10,.12,0),rf=(-.12,-.12,0),lfr=(-8,0),rfr=(26,0)),
 zalt=dict(hp=(0,0,-.03),h=(16,0,0),c=(18,6,0),n=(0,8,0),lh=(.10,.16,-.95),rh=(.06,-.16,-.95),le=(-.6,.6,-.1),re=(-.6,-.6,-.1),lf=(.08,.03,0),rf=(-.10,-.03,0),lfr=(-6,0),rfr=(26,0)))
wob=lambda f,a,b:.5-.5*math.cos(np.clip((f-a)/(b-a),0,1)*2*math.pi)
S_=lambda f,a,b:float(ss((f-a)/(b-a)))
def points(J): return dict(crown=['head',0,round(-.10*J['hs'],4),round(J['head']+.17*J['hs'],4)],mouth=['head',0,round(-.105*J['hs'],4),round(J['head']+.055*J['hs'],4)])
def turned(name,p,a):
    """the same pose with all of him turned by a degrees toward the camera"""
    import moves; q={k:np.array(v,float) for k,v in {**moves.BASE,**STANCE[name],**p}.items()}; outcome.spin(q,a); return {k:tuple(v) if v.ndim else float(v) for k,v in q.items()}
def perform(clip,n,keys,h,extra=None,k=1.):
    """keys end in the pose that is held from h on"""
    def ex(f,p):
        a=math.sin((f-h)/80*2*math.pi); b=math.sin((f-h)/80*2*math.pi-.9); p['hp'][2]+=.010*a*k; p['c'][1]+=1.5*b*k; p['n'][1]-=b*k
        if extra: extra(f,p)
    clip(n,keys+[(h+160,keys[-1][1],'l')],h+160,extra=ex,h=h)
def running(T,stride=.42,lift=.30,arms=.45,bob=.05,lean=14,roll=0,low=-.45):
    def ex(f,p):
        t=f/T*2*math.pi
        for k,ph in(('l',0.),('r',math.pi)): a=t+ph; p[k+'f'][0]=stride*math.cos(a)-.04; p[k+'f'][2]=max(0,-math.sin(a))*lift; p[k+'fr'][1]=38*max(0,-math.sin(a+.6))-10*max(0,math.cos(a)); p[k+'h'][0]=-arms*math.cos(a)+.2; p[k+'h'][2]=low+.12*abs(math.cos(a))
        p['hp'][2]+=bob*abs(math.sin(t))-bob; p['c'][1]+=lean; p['c'][0]+=10*math.cos(t); p['h'][0]-=6*math.cos(t); p['c'][2]+=roll*math.sin(t); p['h'][2]-=roll*.6*math.sin(t); p['n'][1]-=lean*.6
    return ex

def fight(clip,st,lie):
    """Shalav"""
    def breathe(f,p,T=80,k=1):
        a=math.sin(f/T*2*math.pi); b=math.sin(f/T*2*math.pi-.9); p['hp'][2]+=.010*a*k; p['c'][1]+=1.4*b*k; p['lh'][2]+=.014*b*k; p['rh'][2]+=.014*a*k; p['n'][1]-=.6*b*k
    def idle(f,p):      # he cannot stand still: little hops from foot to foot, and a look back at the other two
        a=f/160*2*math.pi; q=abs(math.sin(a*4)); p['hp'][2]+=.030*q-.018; p['hp'][1]+=.026*math.sin(a*4); p['c'][1]+=2*math.sin(a*8-.6); p['lh'][2]+=.05*math.sin(a*4+.6); p['rh'][2]+=.05*math.sin(a*4-1.2); p['lh'][0]+=.03*math.cos(a*8); p['c'][2]+=2.5*math.sin(a*4-.4)
        b=wob(f,92,146); p['n'][0]+=34*b; p['n'][1]-=5*b; p['rh'][0]-=.12*b
    clip('idle',[(0,{},'l'),(160,{},'l')],160,extra=idle)
    # -- hp: a swing from far too far back. hk: both hands out and the sole of the boot
    big_=X(hp=(.12,0,-.14),h=(4,10,0),c=(-30,20,4),n=(2,-2,0),rh=(1.0,.04,.02),re=(-.2,-.9,.1),lh=(-.10,.46,-.20),lf=(.50,.08,0),rf=(-.40,-.08,.05),rfr=(14,40))
    clip('hp',[(0,{},'l'),(5,X(hp=(-.07,0,-.12),h=(56,0,0),c=(84,-4,-4),n=(4,-4,0),rh=(-.55,-.35,.18),re=(-.5,-.8,-.4),lh=(.66,-.04,.06)),'s'),(8,big_,'x'),(12,{**big_,'c':(-44,24,6),'rh':(.80,.42,-.20)},'l'),(27,{},'s')],27,(8,4))
    sole=X(hp=(.10,0,.0),h=(8,-20,0),c=(16,-18,0),n=(4,2,0),rf=(1.0,-.03,.98),rfr=(4,-62),rk=(.2,-.3,.6),lf=(.04,.05,0),lfr=(10,0),lh=(-.06,.66,.10),rh=(-.22,-.62,.06),le=(-.4,.6,-.6),re=(-.4,-.6,-.6))
    clip('hk',[(0,{},'l'),(6,X(hp=(.02,0,-.06),h=(20,4,0),c=(26,10,0),rf=(.24,-.08,.62),rfr=(10,-20),rk=(.6,-.3,.6),lf=(.05,.05,0),lh=(.40,.30,-.10),rh=(.30,-.34,-.10)),'s'),(10,sole,'x'),(14,sole,'l'),(20,X(hp=(.06,0,-.05),h=(20,4,0),rf=(.40,-.08,.30),rfr=(16,-10),lf=(.08,.06,0)),'s'),(32,{},'s')],32,(10,4))
    # -- s1, "Lags!": he looks back, throws an arm forward, and gets out of the way. s3, "Zalt, the leg!": both hands show how low. s4: two fingers in his mouth
    back=X(hp=(-.03,0,-.10),h=(64,0,0),c=(86,-6,0),n=(58,-8,0),rh=(-.42,-.34,.62),re=(-.5,-.7,.1),lh=(.36,.18,-.20)); go=X(hp=(.02,0,-.12),h=(30,6,0),c=(20,14,0),n=(2,0,0),rh=(.98,-.06,.10),re=(-.2,-.9,-.1),lh=(-.16,.40,-.34),lf=(.42,.08,0))
    clip('s1',[(0,{},'l'),(5,back,'s'),(9,go,'x'),(17,{**go,'n':(16,-4,0)},'l'),(32,{},'s')],32,(9,1))
    leg=X(hp=(.0,0,-.26),h=(32,16,0),c=(34,38,0),n=(4,-10,0),lh=(.72,.16,-.62),rh=(.70,-.16,-.66),le=(-.2,1,.1),re=(-.2,-1,.1),lf=(.38,.13,0),rf=(-.36,-.12,0)); clip('s3',[(0,{},'l'),(4,X(n=(46,-8,0),c=(60,4,0),lh=(.5,.2,.24),rh=(.4,-.2,.24)),'s'),(8,leg,'x'),(15,{**leg,'lh':(.80,.24,-.58),'rh':(.78,-.24,-.62)},'l'),(30,{},'s')],30,(8,1))
    wh=X(hp=(-.03,0,-.07),h=(44,-2,0),c=(50,-4,0),n=(10,-8,0),rh=(.34,.16,.06),re=(-.1,-1,-.5),lh=(.30,.24,-.50),lf=(.24,.07,0)); clip('s4',[(0,{},'l'),(5,wh,'s'),(13,{**wh,'c':(50,-9,0),'n':(12,-14,0)},'l'),(18,X(n=(0,-4,8),lh=(.5,.3,-.3),rh=(.40,-.34,-.30),c=(42,2,-4)),'s'),(30,{},'s')],30,(9,1))
    # -- s2, "me first": head down, and the rest of him comes along
    ram=X(hp=(.26,0,-.24),h=(30,34,0),c=(34,66,0),n=(6,52,0),lh=(-.30,.40,-.46),rh=(-.44,-.36,-.40),le=(-.8,.4,.1),re=(-.8,-.4,.1),lf=(.66,.07,0),rf=(-.58,-.08,.06),rfr=(24,48))
    clip('s2',[(0,{},'l'),(5,X(hp=(-.12,0,-.16),h=(42,-6,0),c=(46,-12,0),n=(4,-22,0),lh=(.30,.40,-.10),rh=(.10,-.46,-.10),lf=(.20,.07,.06),rf=(-.42,-.08,0)),'s'),(10,ram,'x'),(15,ram,'l'),(22,X(hp=(.12,0,-.16),c=(40,24,0),n=(4,6,10),lf=(.50,.07,0)),'s'),(34,{},'s')],34,(10,5))
    # -- sup1, all three: he has hold of a leg of whoever it is while the other two arrive
    hang=X(hp=(.24,0,-.34),h=(24,30,0),c=(24,56,0),n=(4,-14,0),lh=(.86,.14,-.16),rh=(.84,-.12,-.26),le=(-.2,1,.1),re=(-.2,-1,.1),lf=(.60,.12,0),rf=(-.56,-.10,.07),rfr=(20,50))
    def tug(f,p): q=S_(f,14,18)*(1-S_(f,48,54)); p['hp'][0]+=.03*q*math.sin(f*.9); p['c'][2]+=7*q*math.sin(f*.9); p['n'][2]-=9*q*math.sin(f*.9); p['lh'][2]+=.05*q*math.sin(f*1.8)
    clip('sup1',[(0,{},'l'),(5,X(hp=(-.08,0,-.20),c=(50,4,0),n=(40,-6,0),rh=(-.3,-.4,.5),lh=(.4,.3,.1)),'s'),(10,hang,'x'),(50,hang,'l'),(58,X(hp=(.0,0,-.14),c=(40,-4,0),lh=(.5,.5,.2),rh=(.3,-.5,.2)),'s'),(74,{},'s')],74,(10,4),extra=tug)
    # -- sup, a heap of arms and legs in a cloud, and he is somewhere in it
    def mill(f,p):
        q=S_(f,8,14)*(1-S_(f,58,64)); t=f*.62
        for k,o,s in(('l',0.,1),('r',math.pi,-1)): p[k+'h']=p[k+'h']*(1-q)+np.array((.46+.46*math.cos(t+o),s*.16,.06+.46*math.sin(t+o)))*q; p[k+'f'][2]+=q*max(0,math.sin(t*.8+o))*.26; p[k+'f'][0]*=1-.4*q
        p['c'][0]+=26*q*math.sin(t); p['h'][0]+=14*q*math.sin(t+.8); p['c'][2]+=9*q*math.sin(t*.8); p['n'][2]-=12*q*math.sin(t*.8); p['hp'][2]+=.05*q*abs(math.sin(t*.8))
    clip('sup',[(0,{},'l'),(7,X(hp=(-.10,0,-.22),c=(50,-2,0),n=(4,-10,0),lh=(.2,.6,.3),rh=(.0,-.6,.3)),'s'),(10,X(hp=(.08,0,-.14),c=(30,22,0),n=(2,-4,0)),'x'),(60,X(hp=(.08,0,-.14),c=(30,22,0),n=(2,-4,0)),'l'),(66,big_,'x'),(74,big_,'l'),(94,{},'s')],94,(10,56),extra=mill)
    # -- sup3 takes hold; cine: up it goes over three heads; and then the question is who was supposed to be holding what
    clip('sup3',[(0,{},'l'),(5,X(hp=(-.05,0,-.26),c=(44,20,0),n=(30,-8,0),lh=(.4,.4,-.1),rh=(.2,-.5,-.1)),'s'),(9,hang,'x'),(16,hang,'l'),(46,{},'s')],46,(9,5))
    hold=X(hp=(.02,0,-.03),h=(16,-4,0),c=(16,-10,0),n=(2,-18,0),lh=(.36,.18,.86),rh=(.36,-.20,.84),le=(-.1,1,-.1),re=(-.1,-1,-.1),lf=(.24,.10,0),rf=(-.22,-.10,0),lfr=(6,0),rfr=(40,0))
    me_=X(hp=(0,0,-.05),h=(50,0,0),c=(56,-4,0),n=(40,-4,0),lh=(.30,.60,.10),rh=(.10,-.66,.10),le=(-.4,.6,-.6),re=(-.4,-.6,-.6),lf=(.16,.07,0),rf=(-.18,-.08,0)); him=X(hp=(-.02,0,-.06),h=(80,2,0),c=(110,6,0),n=(62,-2,0),rh=(-.92,-.06,.04),re=(-.2,-.6,-.6),lh=(.10,.30,-.50),lf=(.14,.07,0),rf=(-.20,-.08,0)); boot=X(hp=(.10,0,-.02),h=(10,-14,0),c=(18,-14,0),n=(2,14,0),rf=(1.0,-.03,.46),rfr=(4,-40),rk=(.4,-.3,.5),lf=(.02,.05,0),lh=(-.2,.6,.1),rh=(-.4,-.5,.1))
    def shake(f,p):
        q=S_(f,40,50)*(1-S_(f,96,104)); p['n'][0]+=q*(36+34*math.sin(f*.17)); p['n'][1]+=q*(12+5*math.sin(f*.8)); p['hp'][2]+=.014*q*math.sin(f*.5); p['c'][2]+=4*q*math.sin(f*.17); r=S_(f,112,120)*(1-S_(f,150,156)); p['n'][1]+=6*r*math.sin(f*.7)
    clip('cine',[(0,hang,'l'),(12,{**hang,'hp':(.10,0,-.40)},'s'),(28,hold,'o'),(104,hold,'l'),(112,me_,'x'),(124,me_,'l'),(132,him,'s'),(148,{**him,'rh':(-.94,-.06,.12)},'l'),(156,X(hp=(-.06,0,-.10),h=(40,6,0),c=(40,14,0),rf=(-.50,-.10,.30),rfr=(40,60),lf=(.10,.06,0),lh=(.4,.4,.1),rh=(.1,-.5,.1)),'s'),(160,boot,'x'),(168,boot,'l'),(186,me_,'s'),(208,{},'s')],208,extra=shake)
    people(clip,lie,breathe)
def people(clip,lie,breathe):
    """standing, talking, sitting, winning and losing"""
    U0=lie['hp'][2]; hips=X(lh=(.28,.20,-.50),rh=(.24,-.22,-.52),le=(-.2,1,.1),re=(-.2,-1,.1)); ST=X(hp=(0,0,-.012),h=(0,-2,0),c=(0,-6,0),n=(-15,-6,0),lf=(.05,.06,0),rf=(-.04,-.07,0),lfr=(-16,0),rfr=(20,0),**hips); s_=lambda **k:{**ST,**k}
    def still(f,p): breathe(f,p,80,.8); a=f/240*2*math.pi; p['hp'][1]+=.014*math.sin(a); p['c'][2]-=1.2*math.sin(a); q=wob(f,60,190); p['n'][0]+=16*q
    clip('stand',[(0,ST,'l'),(240,ST,'l')],240,extra=still)
    g1=s_(rh=(.70,-.10,.10),re=(-.2,-1,-.4),c=(6,0,0),n=(-12,2,3)); g2=s_(rh=(.44,-.50,.24),re=(-.2,-1,-.4),c=(14,-6,0),n=(-6,-6,-4)); g3=s_(rh=(.30,.10,-.06),re=(-.1,-1,-.4),c=(-4,-2,0),n=(-14,-2,4))
    clip('talk',[(0,ST,'l'),(20,g1,'s'),(52,g1,'l'),(76,g2,'s'),(120,g2,'l'),(146,g3,'s'),(196,g3,'l'),(240,ST,'s')],240,extra=lambda f,p:(breathe(f,p,80,.8),p['n'].__setitem__(1,p['n'][1]+4*math.sin(f*2*math.pi/40)*S_(f,0,20)*(1-S_(f,215,240)))))
    SI=X(hp=(-.05,0,-.880),h=(0,-6,0),c=(0,6,0),n=(-15,0,0),lh=(.50,.30,-.56),le=(-.4,1,.1),rh=(.50,-.30,-.56),re=(-.4,-1,.1),lf=(.40,-.16,.02),lfr=(80,-18),lk=(.1,1.6,.05),rf=(.40,.16,.02),rfr=(-60,-18),rk=(.1,-1.6,.05)); clip('sit',[(0,SI,'l'),(160,SI,'l')],160,extra=lambda f,p:breathe(f,p,80,.9))
    KN=X(hp=(.02,0,-.50),h=(0,2,0),c=(0,8,0),n=(-15,6,0),lf=(.42,.12,0),lfr=(-8,0),rf=(-.42,-.04,.06),rfr=(6,64),rk=(0,-.2,0),lh=(.42,.10,-.46),le=(-.2,1,-.1),rh=(.14,-.26,-.80),re=(-.2,-1,-.2)); clip('kneel',[(0,KN,'l'),(160,KN,'l')],160,extra=lambda f,p:breathe(f,p,80,.8))
    WK=X(hp=(0,0,-.03),h=(0,0,0),c=(0,-5,0),n=(-15,-4,0),lh=(.06,.24,-.88),rh=(.06,-.24,-.88),le=(-.8,.5,-.1),re=(-.8,-.5,-.1),lf=(0,.055,0),rf=(0,-.060,0),lfr=(-10,0),rfr=(10,0))
    def stride(f,p):
        t=f/40*2*math.pi
        for k,ph in(('l',0),('r',math.pi)):
            u=((t+ph)/(2*math.pi))%1
            if u<.6: q=1-2*u/.6; zz=0; r=-10*max(0,1-u*6)+26*S_(u,.40,.60)
            else: q=-1+2*S_(u,.6,1.0); zz=.10*math.sin((u-.6)/.4*math.pi); r=26*(1-S_(u,.6,.85))-10*S_(u,.85,1.)
            p[k+'f'][0]=.27*q; p[k+'f'][2]=zz; p[k+'fr'][1]=r
        c=math.cos(t); p['hp'][2]+=-.014*math.cos(2*t)-.008; p['hp'][1]+=.016*math.sin(t); p['h'][0]-=6*c; p['c'][0]+=6*c; p['lh'][0]-=.34*c; p['rh'][0]+=.34*c
    clip('walk',[(0,WK,'l'),(40,WK,'l')],40,extra=stride)
    # before a fight: "Did you come alone? There are three of us." He counts them off, and holds up the fingers
    FR=X(h=(40,0,0),c=(46,-6,0),n=(6,-6,0),lf=(.16,.06,0),rf=(-.17,-.07,0),lfr=(28,0),rfr=(66,0),hp=(0,0,-.015)); f_=lambda **k:{**FR,**hips,**k}
    clip('intro',[(0,f_(),'l'),(12,f_(rh=(.92,-.04,.08),re=(-.2,-.9,-.3)),'x'),(34,f_(rh=(.92,-.04,.08),re=(-.2,-.9,-.3),n=(4,-8,4)),'l'),(48,f_(rh=(-.60,-.50,.10),re=(-.4,-.7,-.4),n=(52,-6,0),c=(66,-6,0)),'s'),(64,f_(rh=(-.64,-.46,.12),re=(-.4,-.7,-.4),n=(52,-6,0),c=(66,-6,0)),'l'),(78,f_(rh=(.50,-.34,.62),re=(-.2,-1,-.2),n=(4,-10,0)),'s'),(90,f_(rh=(.52,-.34,.64),re=(-.2,-1,-.2),n=(4,-10,0)),'l'),(106,{},'s')],106)
    F2=X(h=(62,0,0),c=(66,-4,0),n=(58,-6,0),lf=(.17,0,0),rf=(-.17,0,0),lfr=(52,0),rfr=(96,0),hp=(0,0,-.012)); g_=lambda **k:{**F2,**X(lh=(.30,.0,-.50),rh=(-.28,-.02,-.50),le=(1,.6,.1),re=(-1,.6,.1)),**k}; up=lambda u,z:g_(hp=(0,0,z),lh=(.30,-.10,u),rh=(-.30,-.14,u),le=(1,.2,-.2),re=(-1,.2,-.2))
    hop=lambda a:[(a,up(.40,-.22),'s'),(a+8,{**up(.92,.12),'lf':(.17,0,.16),'rf':(-.17,0,.16),'lfr':(52,40),'rfr':(96,40)},'o'),(a+16,up(.70,-.16),'i')]
    perform(clip,'win',[(0,{},'l')]+hop(10)+hop(30)+hop(50)+[(84,g_(n=(58,-10,0)),'s')],96)
    # nobody touched them: his thumb at his own chest, and again, so that the other two see it
    th=g_(rh=(-.16,-.40,-.16),re=(-1,.1,-.4),c=(66,-8,0),n=(54,-12,0)); perform(clip,'win2',[(0,{},'l'),(16,g_(),'s'),(26,{**th,'rh':(-.34,-.54,-.10)},'s'),(32,th,'x'),(40,{**th,'rh':(-.32,-.52,-.12)},'s'),(46,th,'x'),(64,th,'l'),(84,g_(n=(96,-8,0)),'s')],96)
    kn=lambda **k:{**KN,**X(h=(40,6,0),c=(46,20,0),n=(18,18,0),lfr=(18,0),rfr=(24,64)),**k}; sad=X(hp=(0,0,-.03),h=(40,4,0),c=(46,20,0),n=(16,34,0),lh=(.10,.16,-.95),rh=(.04,-.18,-.95),lf=(.13,.05,0),rf=(-.15,-.06,0),lfr=(30,0),rfr=(66,0))
    perform(clip,'lose',[(0,lie,'l'),(12,{**lie,'c':(24,-80,0),'n':(44,-50,8),'lh':(.0,.6,-.05),'rh':(-.25,-.7,-.16)},'s'),(28,X(hp=(-.04,0,U0+.015),h=(36,-36,0),c=(48,-10,4),n=(22,14,0),rh=(-.46,-.46,-.62),re=(-.6,-.6,.5),lh=(.34,.18,-.38),lf=(.60,.12,0),lfr=(4,-4),rf=(.56,-.18,.0),rfr=(40,-4)),'s'),(44,kn(hp=(.05,0,-.63),c=(56,34,0),n=(16,34,0),rh=(.14,-.40,-.80),rf=(-.04,-.20,.07),rfr=(40,46)),'s'),(58,kn(),'s'),(84,sad,'s'),(104,{**sad,'n':(60,20,0)},'s'),(120,{**sad,'n':(60,20,0)},'l'),(140,sad,'s')],150)
    # vic, the pose the picture stops on: arms folded, chin up. THE ACCENT IS FRAME 112
    fold=X(hp=(0,0,-.012),h=(30,-2,0),c=(34,-8,0),n=(6,-12,0),lh=(.34,-.30,-.30),rh=(.40,.26,-.24),le=(-.1,1,-.3),re=(-.1,-1,-.3),lf=(.16,.09,0),rf=(-.14,-.10,0),lfr=(10,0),rfr=(56,0)); clip('vic',[(0,{},'l'),(24,f_(),'s'),(60,f_(n=(50,-6,0)),'s'),(88,{**fold,'lh':(.5,.4,.1),'rh':(.4,-.5,.1),'c':(34,2,0)},'s'),(112,fold,'o'),(150,{**fold,'c':(34,-9,0),'n':(6,-13,0)},'l')],150)

def helper(name,clip,st):
    """Lags and Zalt. js/brothers.js says where they are, these clips say what they look like there"""
    r=name=='lags'; T_=lambda p,a:turned(name,p,a)
    def idle(f,p):
        a=f/160*2*math.pi; p['hp'][2]+=.008*math.sin(a*2); p['c'][1]+=1.4*math.sin(a*2-.9)
        if r: p['hp'][1]+=.030*math.sin(a*2); p['c'][2]+=4*math.sin(a*2-.4); p['n'][0]+=22*wob(f,20,90)-14*wob(f,96,150); p['lh'][2]+=.04*math.sin(a*2); p['rh'][2]+=.04*math.sin(a*2)
        else: p['n'][0]+=10*math.sin(a); p['n'][1]+=4*math.sin(a*2-1); p['c'][2]+=2*math.sin(a)
    clip('idle',[(0,{},'l'),(160,{},'l')],160,extra=idle)
    if r: clip('run',[(0,X(le=(-.6,.9,-.1),re=(-.6,-.9,-.1)),'l'),(22,X(le=(-.6,.9,-.1),re=(-.6,-.9,-.1)),'l')],22,extra=running(22,.36,.34,.40,.06,10,9,-.30))
    else: clip('run',[(0,X(hp=(0,0,-.08)),'l'),(26,X(hp=(0,0,-.08)),'l')],26,extra=running(26,.44,.22,.34,.04,18,2,-.60))
    FRONT=X(h=(0,0,0),c=(0,0,0),n=(-15,0,0),lf=(.03,.10,0),rf=(-.03,-.10,0),lfr=(-10,0),rfr=(12,0))
    # the quarrel: arms everywhere, one leans in, the other leans away, and the other way round
    def row(f,p):
        a=f/80*2*math.pi; q=math.sin(a); e=math.sin(a*3)
        p['c'][1]+=(10 if r else 14)*q; p['n'][1]+=(-20 if r else 16)+5*math.sin(a*6); p['rh']=np.array((.52+.20*e,-.34,.06+.34*max(0,q))); p['lh']=np.array((.48-.20*e,.34,.02+.34*max(0,-q))); p['n'][2]+=5*e; p['hp'][2]+=(.035 if r else .012)*abs(math.sin(a*2)); p['c'][0]+=10*e
        if r: p['lf'][2]+=.10*max(0,math.sin(a*2)); p['rf'][2]+=.10*max(0,-math.sin(a*2))
    clip('argue',[(0,X(re=(-.2,-1,-.4),le=(-.2,1,-.4)),'l'),(80,X(re=(-.2,-1,-.4),le=(-.2,1,-.4)),'l')],80,extra=row)
    ow=X(hp=(-.16,0,-.18),h=(20,-20,0),c=(26,-34,8),n=(10,-26,8),lh=(.30,.50,.50),rh=(.10,-.60,.46),lf=(.30,.10,.12),rf=(-.24,-.12,0)); clip('hurt',[(0,{},'l'),(4,ow,'x'),(12,ow,'l'),(28,{},'s')],28)
    # somebody's back on their hands
    up=X(hp=(.0,0,-.05),h=(6,-4,0),c=(6,-8,0),n=(0,-22 if r else -8,0),lh=(.24,.22,.92),rh=(.24,-.22,.90),le=(-.1,1,0),re=(-.1,-1,0),lf=(.18,.12,0),rf=(-.18,-.12,0)); low=X(hp=(.04,0,-.40),h=(10,20,0),c=(10,38,0),n=(0,-6,0),lh=(.70,.18,-.30),rh=(.70,-.18,-.34),lf=(.30,.13,0),rf=(-.26,-.13,0))
    shrug=X(hp=(0,0,-.03),h=(26,0,0),c=(30,-4,0),n=(14,-6,8),lh=(.34,.60,-.02),rh=(.22,-.62,-.02),le=(-.4,.6,-.8),re=(-.4,-.6,-.8)); blame=X(h=(10,4,0),c=(4,8,0),n=(0,-14 if r else 12,0),rh=(.92,-.04,.10 if r else -.16),re=(-.2,-.9,-.3),lh=(.10,.40,-.60))
    kick=X(hp=(.08,0,-.02),h=(8,-14,0),c=(12,-14,0),n=(2,12,0),rf=(1.0,-.03,.50 if r else .34),rfr=(4,-40),rk=(.4,-.3,.5),lf=(.02,.05,0),lh=(-.2,.7,.1),rh=(-.4,-.6,.1)); load=X(hp=(-.06,0,-.10),h=(26,6,0),c=(30,12,0),rf=(-.50,-.10,.28),rfr=(40,60),lf=(.10,.06,0),lh=(.4,.4,.1),rh=(.1,-.5,.1))
    def quarrel(f,p): q=S_(f,38,48)*(1-S_(f,96,104)); g=math.sin(f*.17+(1.6 if r else 3.4)); p['n'][0]+=q*(28*g); p['n'][1]+=q*(16+6*math.sin(f*.9+(0 if r else 2))); p['hp'][2]+=.016*q*math.sin(f*.6); p['c'][2]+=5*q*g
    clip('lift',[(0,low,'l'),(12,low,'l'),(28,up,'o'),(104,up,'l'),(112,shrug,'x'),(122,shrug,'l'),(130,blame,'x'),(148,blame,'l'),(156,load,'s'),(160,kick,'x'),(168,kick,'l'),(184,shrug,'s'),(208,{},'s')],208,extra=quarrel)
    clip('kick',[(0,load,'l'),(4,kick,'x'),(10,kick,'l'),(26,{},'s')],26,(4,5))
    if r:
        # belly first. He trips over his own hem on the way and cannot stop any more
        belly=X(hp=(.30,0,-.04),h=(10,-26,0),c=(12,-34,0),n=(2,-10,0),lh=(.14,.74,.34),rh=(.06,-.76,.34),le=(-.5,.4,-.6),re=(-.5,-.4,-.6),lf=(.44,.13,.04),rf=(-.46,-.13,.10),rfr=(20,50),lfr=(-6,-20)); trip=X(hp=(.10,0,-.16),h=(12,26,0),c=(16,44,8),n=(2,-20,0),lh=(.70,.40,.10),rh=(.60,-.44,.16),lf=(.50,.12,.16),rf=(-.50,-.12,.12),rfr=(24,50))
        def pad(f,p):
            q=1-S_(f,8,13); t=f/11*math.pi
            for k,ph in(('l',0.),('r',math.pi)): p[k+'f'][0]+=q*.34*math.cos(t+ph); p[k+'f'][2]+=q*max(0,-math.sin(t+ph))*.24
        clip('bump',[(0,X(c=(16,14,0),lh=(.4,.5,.0),rh=(.3,-.5,.0)),'l'),(7,trip,'s'),(13,belly,'x'),(22,belly,'l'),(30,X(hp=(.16,0,-.20),h=(14,16,0),c=(18,26,10),n=(4,-10,8),lh=(.5,.6,.2),rh=(.3,-.6,.3),lf=(.36,.13,0)),'s'),(46,{},'s')],46,(13,7),extra=pad)
        fly=X(hp=(.10,0,.34),h=(8,54,0),c=(8,66,0),n=(2,10,0),lh=(.50,.70,.44),rh=(.46,-.72,.44),lf=(-.34,.14,.62),rf=(-.46,-.14,.54),lfr=(0,70),rfr=(0,70)); flat=X(hp=(.10,0,-.52),h=(8,74,0),c=(8,80,0),n=(2,40,0),lh=(.60,.66,-.04),rh=(.56,-.70,-.04),lf=(-.66,.14,.10),rf=(-.70,-.14,.10),lfr=(0,80),rfr=(0,80))
        clip('dive',[(0,X(c=(16,14,0)),'l'),(5,X(hp=(0,0,-.26),h=(12,16,0),c=(14,26,0),lh=(-.3,.5,-.2),rh=(-.3,-.5,-.2)),'s'),(12,fly,'o'),(19,flat,'i'),(28,flat,'l'),(38,X(hp=(-.04,0,-.40),h=(14,24,0),c=(16,34,0),lh=(.40,.30,-.62),rh=(.40,-.30,-.62),lf=(.30,.14,0),rf=(-.30,-.13,.06),rfr=(24,50)),'s'),(52,{},'s')],52,(12,8))
        perform(clip,'win',[(0,{},'l'),(16,T_(X(hp=(0,0,-.20),c=(16,12,0),lh=(.3,.6,.3),rh=(.3,-.6,.3)),46),'s'),(24,T_(X(hp=(0,0,.10),c=(16,-12,0),lh=(.2,.5,.86),rh=(.2,-.5,.86),lf=(.1,.12,.12),rf=(-.1,-.12,.12)),46),'o'),(32,T_(X(hp=(0,0,-.16)),46),'i'),(48,T_(X(lh=(.34,.10,-.36),rh=(.34,-.10,-.36),le=(-.1,1,.1),re=(-.1,-1,.1),c=(16,-10,0)),46),'s')],64,extra=lambda f,p:(p['lh'].__setitem__(2,p['lh'][2]+.05*S_(f,56,64)*math.sin((f-64)/20*2*math.pi)),p['rh'].__setitem__(2,p['rh'][2]-.05*S_(f,56,64)*math.sin((f-64)/20*2*math.pi))))      # and pats his belly
    else:
        # the long leg along the ground. He does not look where it goes
        skid=X(hp=(.10,0,-.70),h=(30,-34,0),c=(34,-24,0),n=(10,6,0),lf=(1.0,.05,.05),lfr=(20,-60),rf=(.24,-.18,.03),rfr=(30,-10),rk=(.2,-.6,1.),lh=(.20,.56,.20),rh=(-.52,-.40,-.56),re=(-.5,-.6,.5))
        clip('slide',[(0,X(hp=(0,0,-.10),c=(20,20,0)),'l'),(7,X(hp=(.02,0,-.36),h=(24,-6,0),c=(28,6,0),lf=(.60,.06,.10),rf=(-.30,-.10,.05),lh=(.4,.5,.1),rh=(-.1,-.5,-.1)),'s'),(12,skid,'o'),(24,skid,'l'),(36,X(hp=(.0,0,-.40),h=(24,10,0),c=(26,20,0),lf=(.40,.10,0),rf=(-.28,-.10,.05)),'s'),(50,{},'s')],50,(12,8))
        # over the top, hands on his knees, down behind, and the heel goes back without him turning round
        ball_=X(hp=(0,0,.10),h=(10,60,0),c=(10,84,0),n=(2,60,0),lh=(.40,.14,-.60),rh=(.40,-.14,-.60),lf=(.10,.06,.56),rf=(.02,-.06,.52),lfr=(0,30),rfr=(0,30)); mule=X(hp=(.10,0,-.12),h=(8,44,0),c=(10,56,0),n=(4,-16,0),lh=(.46,.36,-.10),rh=(.40,-.40,-.10),rf=(-.92,-.03,.76),rfr=(6,96),lf=(.10,.05,0),lfr=(0,0),rk=(-.2,-.2,-.6))
        clip('behind',[(0,X(hp=(0,0,-.30),c=(20,30,0),n=(0,-10,0)),'l'),(6,X(hp=(0,0,.05),h=(12,10,0),c=(12,20,0),lh=(.3,.3,.7),rh=(.3,-.3,.7),lf=(.12,.05,.06),rf=(-.16,-.05,.02),lfr=(0,40),rfr=(0,50)),'o'),(12,ball_,'s'),(16,X(hp=(0,0,-.34),h=(10,24,0),c=(12,34,0),lh=(.5,.4,.0),rh=(.4,-.4,.0),lf=(.16,.10,0),rf=(-.16,-.10,0)),'s'),(20,X(hp=(.02,0,-.14),h=(8,28,0),c=(10,36,0),rf=(.12,-.04,.46),rfr=(0,20),lf=(.04,.05,0),lh=(.4,.3,-.2),rh=(.4,-.3,-.2)),'s'),(23,mule,'x'),(30,mule,'l'),(48,{},'s')],48,(23,6))
        perform(clip,'win',[(0,{},'l'),(30,T_(X(lh=(.30,.10,-.60),rh=(.30,-.10,-.60),le=(-.2,1,.1),re=(-.2,-1,.1),c=(18,4,0)),46),'s'),(48,T_(X(rh=(.24,-.30,.72),re=(-.2,-1,.1),n=(0,4,10)),46),'s')],64)      # one hand up, as if somebody had asked him to
    down=X(hp=(0,0,-.06),c=(18,24,0),n=(4,38,0),lh=(.10,.14,-.95),rh=(.08,-.14,-.95)); perform(clip,'lose',[(0,{},'l'),(6,X(lh=(.3,.4,.62),rh=(.3,-.4,.62),n=(0,-10,0)),'x'),(26,X(lh=(.3,.4,.62),rh=(.3,-.4,.62),n=(0,-10,0)),'l'),(50,down,'s')],64)
