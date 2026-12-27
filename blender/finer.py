"""Finer hands, hair and faces, for whoever is seen from close by. Süren has them (suren.py); any other fighter can take them the same way.
  grip()      a hand with four fingers and a thumb that closes round a pole
  comb(), plait(), wisps()   hair: combed to one place, plaited out of three real strands, and what the wind has pulled loose. Material kind `combed`
              (shade.py, js/toon.js): the strands are painted, the light on them is one clean band. comb_paint() paints them
  headform(), head_part()   a skull for such a face: jaw, cheeks, nose, brow and ears by numbers;  groove() presses a line into a body
  Portrait    a painted face like Face in chars.py, with brush strokes that swell and taper
  piping()    an edge sewn on wherever two shapes meet;  wrap() a band of cloth round anything;  lift() lays a line on a body"""
from chars import *
import shade
shade.KIND.update(combed='combed',plait='combed',wisp='combed')

# ------------------------------------------------------------------ shapes
def piping(a,b,ra=.005,rb=.008):
    """cloth sewn on where the surface a meets the surface b: ra thick, rb wide"""
    return lambda p:(np.hypot(a(p)/ra,b(p)/rb)-1)*min(ra,rb)
def lift(f,pts,r,n=40):
    """push points out of f until they are r away from it"""
    P=np.array(pts,np.float32); e=.002
    for _ in range(n):
        d=f(P); g=np.stack([f(P+np.float32(q))-f(P-np.float32(q)) for q in np.eye(3)*e],1); g/=np.linalg.norm(g,axis=1)[:,None]+1e-9; P=P+g*np.maximum(r-d,0)[:,None]*.7
    return P
def drapeline(f,pts,r,hold,n=28,it=30):
    """a rope that lies on f: a curve through pts without kinks, nowhere nearer than r. The first `hold` points stay where they are"""
    P=np.array(curve(pts,n),float)
    for _ in range(it): Q=P.copy(); Q[1:-1]=.5*P[1:-1]+.25*(P[:-2]+P[2:]); Q[:hold]=P[:hold]; Q[hold:]=lift(f,Q[hold:],r,6); P=Q
    return [tuple(q) for q in P]
def wrap(f,c,tilt,prof,seg=56,rmax=.2):
    """a band round f: c the middle, tilt how much the front is higher than the back, prof (height, away from f) for each edge of its section"""
    V=[];UV=[];F=[]; m=seg+1; n=len(prof); hs=[q[0] for q in prof]; h0,h1=min(hs),max(hs)
    for h,t in prof:
        a=np.linspace(0,2*math.pi,m); D=np.stack([np.sin(a),-np.cos(a),np.cos(a)*tilt],1); D/=np.linalg.norm(D[:,:2],axis=1)[:,None]; P=np.array(c)+D*rmax+np.array((0,0,h)); r=np.full(m,rmax)
        for _ in range(60): r=r-np.maximum(f((np.array(c)+D*r[:,None]+np.array((0,0,h))).astype(np.float32))*.8,0)
        V+=list(np.array(c)+D*(r+t)[:,None]+np.array((0,0,h))); UV+=[(k/seg,(h-h0)/(h1-h0)) for k in range(m)]
    for j in range(n):
        for k in range(seg): a,b=j*m+k,((j+1)%n)*m+k; F.append((a,a+1,b+1,b))
    V=np.array(V); q=F[seg//4]; nn=np.cross(V[q[1]]-V[q[0]],V[q[2]]-V[q[0]]); o=V[list(q)].mean(0)-np.array(c)
    if nn@o<0: F=[tuple(reversed(x)) for x in F]
    return V,F,np.array(UV)

def face_uv(J,k,back=.030):
    """uv_planar for a head of size k, triangle by triangle: none reaches from the cheek to the plain corner of the picture and drags the mouth along"""
    h=J['head']
    def f(V,N): u=np.stack([(V[:,0]/k-FX0)/(FX1-FX0),((V[:,2]-h)/k-FZ0)/(FZ1-FZ0)],1).clip(.004,.996); m=np.repeat(V[:,1].reshape(-1,3).mean(1)>back,3); u[m]=(.01,.01); return u,False
    return f

# ------------------------------------------------------------------ a skull
def headform(J,jaw=1.,chin=1.,cheek=1.,fat=0,nose=1.,wing=1.,bridge=1.,brow=1.,lip=1.,ear=1.,neck=.041,bent=0):
    """the head under a Portrait: planes that catch the light in the places where the picture is painted (eyes .1025, nose .0655, mouth .0352 above the
    bone). All numbers are shares of the plain head. fat: round cheeks, bent: a nose that was broken once, metres to the side"""
    h=J['head'];k=J['hs'];p=lambda x,y,z:(x*k,y*k-.005,h+z*k); r=lambda *v:tuple(q*k for q in v); b=S(); jw=.4+.6*jaw
    b.add(ell(p(0,.014,.137),r(.0785,.099,.096))); b.add(ell(p(0,-.030,.062),r(.0545*jw,.066,.062)),.03*k); b.mir(lambda s:ell(p(s*.0425*cheek**.5,-.062,.0800),r(.0225*cheek,.0270,.0175*cheek)),.034*k)
    if fat: b.mir(lambda s:ell(p(s*.0330,-.058,.0520),r(.0230*fat,.0230*fat,.0230*fat)),.030*k)
    b.mir(lambda s:cap(p(s*.0455*jaw,-.004,.047-.006*(jaw-1)/.2),p(s*.0135*chin,-.077,.0085),.0175*k*jw,.0120*k*chin**.5),.024*k); b.add(ell(p(0,-.0815,.0070),r(.0150*chin,.0170,.0130*chin**.5)),.018*k)
    b.add(cap(p(-.030,-.0835,.1265),p(.030,-.0835,.1265),.0115*k*brow),.022*k); b.mir(lambda s:ell(p(s*.0330,-.1105,.1035),r(.0260,.0165,.0130)),.026*k,'cut'); b.mir(lambda s:ell(p(s*.0325,-.0755,.1030),r(.0235,.0185,.0145)),.012*k)
    b.add(cap(p(0,-.0895,.1090),p(bent,-.0980,.0930),.0070*k*bridge,.0080*k*bridge),.014*k).add(cap(p(bent,-.0980,.0930),p(0,-.1035,.0765),.0080*k*bridge,.0088*k*nose),.010*k); b.add(ell(p(0,-.1065,.0712),r(.0092*nose,.0098*nose,.0080*nose)),.008*k); b.mir(lambda s:ell(p(s*.0100*wing,-.0990,.0672),r(.0078*wing,.0095,.0066*wing**.5)),.010*k)
    b.add(ell(p(0,-.0870,.0405),r(.0225*lip,.0125,.0062*lip)),.009*k); b.add(ell(p(0,-.0862,.0302),r(.0185*lip,.0135,.0072*lip)),.007*k); b.cut(cap(p(-.020,-.1005,.0354),p(.020,-.1005,.0354),.0011*k),.002)
    b.mir(lambda s:ell(p(s*.0785,.016,.0880),r(.0068*ear,.0160*ear,.0255*ear),rotm(rx=12)),.006*k); b.mir(lambda s:ell(p(s*(.0785+.0085*ear),.013,.0900),r(.0050,.0095*ear,.0165*ear),rotm(rx=12)),.003*k,'cut'); b.add(cap((0,.016,h-.09),(0,.004,h+.04*k),neck-.0005,neck),.02); return b
def head_part(c,JH,tex,tris=9000,**k):
    """the head itself, with the picture on it"""
    h=c.J['head'];q=JH['hs']; c.mat('face',tex=tex); c.part('head',sculpt(headform(JH,**k),(-.125*q,-.15*q,h-.09),(.125*q,.14*q,h+.25*q),.0040),'face',['chest','neck','head'],uv=face_uv(c.J,q),tris=tris,smooth=1,weights=lambda co:{'head':(t:=np.clip((co[:,2]-(h-.03))/.05,0,1)),'neck':1-t})
def groove(f,pts,r=.004,deep=.0,n=16):
    """a line pressed into sculpt f along pts (seen from the front): for S.cut. It only takes away, so nothing that lay under cloth comes out of it.
    r: half its width, deep: how far under the skin its middle lies. Deeper than r it is cut open all the way down from the skin"""
    P=drape(f,[(q[0],-.6,q[2]) for q in curve([(x,0,z) for x,z in pts],n)],t=0); D=[deep] if deep<=r else np.linspace(0,deep,math.ceil(deep/r)+1)
    C=[cap(a,b,r) for d in D for Q in [P+A(0,d,0)] for a,b in zip(Q,Q[1:])]; return lambda p:np.min([c(p) for c in C],0)

# ------------------------------------------------------------------ a hand round a pole
def grip(J,k=1,at=.0609,r=.0285,slim=1.,fill=None):
    """The hand of the left arm, closed round a pole of radius r that runs along y, `at` metres past the wrist. Inside it is filled a little less than
    the pole is thick, so that without a pole it is a closed fist (fill: how thick, for a hand that never holds one)"""
    W=J['W']; o=np.array((.694,0,.72)); y=np.array((0,1.,0)); c=W+AD*at; q=lambda a,b,h:c+(AD*a+y*b+o*h)*k; b=S(); s=slim*k; g=r-.0285
    b.add(cap(W-AD*.03,W+AD*.012,.0275*s,.027*s))
    b.add(cap(W+AD*.008-y*.004,q(-.034,-.022,-.012),.020*s,.0165*s),.014).add(cap(W+AD*.008+y*.006,q(-.031,.020,-.010),.019*s,.0155*s),.014)
    b.add(cap(c-y*.004*k,c+y*.022*k,r*.88 if fill is None else fill),.004)
    F=((-.0305,.98,.0112),(-.0102,1.04,.0115),(.0100,1.0,.0110),(.0290,.90,.0098))
    K=[q(.012*l,yy,(.0372 if i<3 else .0345)+g) for i,(yy,l,_) in enumerate(F)]
    for i,(yy,l,rr) in enumerate(F): b.add(cap(W+AD*.004+o*.005+y*yy*.45,K[i]-o*.0015,.0135*s,.0112*s),.011)      # the back of the hand
    for i,(yy,l,rr) in enumerate(F):
        rr*=slim; P,D_,T=q((.0445+g)*l,yy*1.02,.012),q((.0375+g)*l,yy*1.0,-(.0275+g)),q(.006+(l-1)*.1,yy*.95,-(.0425+g))
        b.add(ell(K[i]+o*.001,(rr*1.10*k,)*3),.004).add(cap(K[i],P,rr*1.02*k,rr*.96*k),.0022).add(ell(P,(rr*1.05*k,)*3),.002).add(cap(P,D_,rr*.96*k,rr*.90*k),.0012).add(cap(D_,T,rr*.90*k,rr*.78*k),.0012)
    b.add(cap(q(-.040,-.026,-.004),q(-.031,-.047,-.022),.0150*s,.0128*s),.009).add(cap(q(-.031,-.047,-.022),q(-.004,-.050,-(.0475+g)),.0122*s,.0112*s),.003).add(cap(q(-.004,-.050,-(.0475+g)),q(.024,-.040,-(.0500+g)),.0110*s,.0085*s),.002)
    return b
def grip_part(c,J,mat,tris=2600,name='fist',vox=.0032,**k):
    W=J['W']; pair(c,name,sculpt(grip(J,**k),W-A(.07,.085,.12),W+A(.13,.075,.075),vox),mat,['hand_L'],tris=tris,smooth=1,cav=True)

# ------------------------------------------------------------------ hair
def comb_paint(name,dark='#0d090b',base='#1d1517',mid='#33272a',light='#574549',n=150,seed=4,grey=()):
    """strands along v, side by side in u. It can be laid end to end in both directions. grey: places in u where a few white hairs grow"""
    p=Paint(name,1024,512,base); g=np.random.default_rng(seed)
    def strand(x,w,col,a,am=.006,y0=0,y1=1):
        f,q=g.random()*6.28,int(g.integers(1,3)); Y=np.linspace(y0,y1,26); s=am*(.4+g.random())
        for d in(-1,0,1):
            if -.05<x+d<1.05: p.line([(x+d+s*math.sin(2*math.pi*t*q+f),t) for t in Y],w,col,a)
    for i in range(n): strand((i+g.random())/n,3+9*g.random(),(dark,mid,base,mid,dark)[int(g.integers(5))],.55+.4*g.random())
    for i in range(n//3): strand((i+g.random())/(n//3),1.5+3*g.random(),light,.75,.005)
    for i in range(n//4): strand((i+g.random())/(n//4),2+3*g.random(),'#050304',.9,.004)
    for x in grey: strand(x,2.2,'#8f8784',.85,.003)
    return p.save()
def comb(shape,front,nape,clumps=(13,23,37,61),amp=.0016,seed=2):
    """shape, combed from the point `front` to the point `nape`: ridges that run from one to the other. Returns the sculpt and its uv"""
    a,b=np.array(front,float),np.array(nape,float); d=(b-a)/np.linalg.norm(b-a); L=np.linalg.norm(b-a); sd=np.cross(d,(0,0,1.)); sd/=np.linalg.norm(sd); up=np.cross(sd,d); f=np.random.default_rng(seed).random(len(clumps))*6.28
    def ang(p): q=p-a; return np.arctan2(q@sd,q@up),np.hypot(q@sd,q@up),(q@d)/L
    def g(p):
        t,r,_=ang(p); h=sum(np.sin(t*n+f[i])/(1+.35*i) for i,n in enumerate(clumps)); return shape(p)+np.float32(amp)*(np.abs(h)-.9)*np.clip((r-.02)/.05,0,1)
    def uv(V,N): t,_,v=ang(V); return np.stack([t/(2*math.pi)+.5,np.clip(v,0,1)*.9+.05],1),1
    return g,uv
def plait(path,r,turns,n=44,seg=8,k=.62):
    """three strands over and under each other along path. r(t) is half the width. Three tubes, with the hair running along each"""
    Q=[np.array(q,float) for q in curve(path,n)]; R=r if callable(r) else lambda t:r; V=[];F=[];U=[]
    for s in range(3):
        P=[]
        for i,q in enumerate(Q):
            d=Q[min(i+1,n)]-Q[max(i-1,0)]; sd,fr,_=frame(d); t=i/n; a=2*math.pi*(t*turns+s/3); P.append(q+sd*math.sin(a)*R(t)*.52+fr*math.sin(2*a)*R(t)*.30)
        v,f,u=tube(P,lambda t:R(t)*k,seg,flat=.86); o=sum(map(len,V)); V.append(v); F+=[tuple(x+o for x in q) for q in f]; U.append(np.stack([.02+s*.31+u[:,0]*.22,u[:,1]],1))
    return np.concatenate(V),F,np.concatenate(U),Q
def wisps(L,w=.0042,n=11):
    """loose strands: every one a flat blade that ends in a point. L: lists of points, or (points, width)"""
    V=[];F=[];U=[]; o=0
    for j,q in enumerate(L):
        pts,ww=q if isinstance(q,tuple) else (q,w); P=curve(pts,n); c=sum(P)/len(P); side=np.cross(P[-1]-P[0],c*np.array((1,1,0))); v,f,u=ribbon(P,lambda t:ww*(min(1,.45+t*3)*(1-t)**.7+.02),.0012,side=side/np.linalg.norm(side)); V.append(v); F+=[tuple(x+o for x in a) for a in f]; U.append(np.stack([.13*j+u[:,0]*.03,u[:,1]*.6],1)); o+=len(v)
    return np.concatenate(V),F,np.concatenate(U)

# ------------------------------------------------------------------ a face
class Portrait(Face):
    """Face, painted half as large again and with strokes that have a beginning and an end: t(points, widths in millimetres, colour)"""
    BIG=1.5
    def __init__(s,name,skin,expr=None):
        Paint.__init__(s,name,int(820*s.BIG),int(1024*s.BIG),skin); s.name,s.skin,s.expr=name,skin,expr; s.log=[]; s.deep=0
        for f in('eye','brow','nose','lips','wind','B','L','P','t','hatch'): setattr(s,f,s._rec(f,getattr(s,f)))
    def stroke(s,w): super().stroke(w*s.BIG)
    def save(s):
        if not s.expr:
            for e in s.EXPR:
                q=type(s)(s.name+'_'+e,s.skin,e)
                for f,a,k in s.log: getattr(q,f)(*a,**k)
                q.save()
        return Paint.save(s)
    def both(s,fn):
        for g in(1,-1): fn(g)
    def t(s,pts,w,col,a=1,n=26):
        P=np.array([q[:2] for q in curve([(x,z,0) for x,z in pts],n)]); d=np.gradient(P,axis=0); d/=np.linalg.norm(d,axis=1)[:,None]+1e-9; N=np.stack([-d[:,1],d[:,0]],1); W=np.interp(np.linspace(0,1,n+1),np.linspace(0,1,len(w)),w)[:,None]*.0005
        s.poly([s.T(*q) for q in np.concatenate([P+N*W,(P-N*W)[::-1]])],col,a)
    def clip(s,o,fn):
        s.c.save(); q=[s.T(*p) for p in o]; pp=s.smooth(q+[q[0]],48); s.c.move_to(*pp[0]); [s.c.line_to(*r) for r in pp[1:]]; s.c.clip(); fn(); s.c.restore()
    def eye(s,c=.0335,w=.0205,z=.1025,iris='#3a2114',ring='#7d4a27',lid='#6b3b28',lash='#150c0b',up=.0022,white='#e6dad0',wide=0,big=1.):
        """long, the upper lid flat and heavy, the outer corner a little higher. The lid cuts the iris: that is what makes a look sharp.
        wide: how much further the lids are open (metres), big: the size of the iris"""
        e=s.expr
        for g in(1,-1):
            X=lambda t:g*(c+t*w); shut=e in('blink','pain'); o=(.0016 if e=='shout' else 0)+wide
            s.B(X(-.1),z+.0055,.030,.0125,lid,.40); s.B(X(-1.05),z+.003,.010,.012,lid,.30)
            if shut:
                y=-.0030 if e=='blink' else .0; s.B(X(0),z+.001,.026,.011,s.skin,.75)
                s.t([(X(-1),z-.0014),(X(-.4),z-.0018+y),(X(.35),z-.0010+y),(X(1.02),z+up+.0006),(X(1.24),z+up+.0022)],(.5,1.6,2.4,2.6,.2),lash); s.t([(X(-.85),z+.0050),(X(0),z+.0072),(X(1.0),z+.0062+up)],(.2,.8,.2),lid,.9)
                if e=='pain': [s.t([(X(1.05),z+a),(X(1.55),z+b)],(.8,.1),lid,.8) for a,b in((.0035,.0075),(.0005,.0008),(-.002,-.0055))]; s.t([(X(-.8),z-.0055),(X(.1),z-.0075),(X(.9),z-.0040)],(.2,1,.2),lid,.8)
                continue
            top=[(X(-1.02),z-.0024),(X(-.60),z+.0026+o),(X(-.05),z+.0047+o),(X(.52),z+.0045+up+o),(X(1),z+.0010+up)]; bot=[(X(.55),z-.0036),(X(-.05),z-.0056-o*.4),(X(-.62),z-.0046)]; out=top+bot
            def inside():
                s.P([(X(-1.2),z-.02),(X(1.2),z-.02),(X(1.2),z+.02),(X(-1.2),z+.02)],white,1,False); s.B(X(-1.0),z-.002,.0042,.0030,'#b8705c',.8); ix=X(.02)
                s.B(ix,z+.0002,.0086*big,.0092*big,'#140b09',1,False); s.B(ix,z+.0002,.0077*big,.0083*big,iris,1,False); s.B(ix,z-.0034,.0062*big,.0052*big,ring,.95); s.B(ix,z+.0002,.0037*big,.0041*big,'#070304',1,False)
                s.t([(p[0],p[1]-.0011) for p in top],(3.4,4.4,4.6,4.0,3),'#2a1420',.42); s.B(ix+.0026,z+.0032,.0017,.0019,'#fffaf0',1,False); s.B(ix-.0028,z-.0028,.0009,.0010,'#e9d7c0',.7,False)
            s.P(out,white); s.clip(out,inside)
            s.t(top[:1]+top[1:]+[(X(1.20),z+.0030+up)],(.7,1.9,2.5,3.1,2.8,.2),lash); s.t([(X(1.02),z+.0004+up),(X(.55),z-.0040),(X(-.1),z-.0060-o*.4)],(1.3,.7,.1),'#3a1d16',.85)
            s.t([(X(-1.0),z+.0018),(X(-.55),z+.0072+o),(X(.05),z+.0096+o),(X(.62),z+.0090+up+o),(X(1.16),z+.0052+up)],(.2,.8,1.0,.9,.1),lid,.95)      # the fold of the lid
            s.t([(X(-.85),z-.0098),(X(-.1),z-.0118),(X(.62),z-.0090)],(.1,.7,.1),lid,.42)
    def roots(s,hd='#1a1214',z=.1650,seed=6,n=46):
        """where the hair begins, painted under the hair itself: one by one, not as an edge"""
        d=z-.1650; s.P([(-.12,.24),(.12,.24),(.12,.128),(.0790,.128),(.0735,.131),(.0665,.148),(.0500,.1595+d),(.0250,.1640+d),(0,.1650+d),(-.0250,.1640+d),(-.0500,.1595+d),(-.0665,.148),(-.0735,.131),(-.0790,.128),(-.12,.128)],hd,1,False); g=np.random.default_rng(seed)
        for i in range(n):
            t=-1+2*i/(n-1) if n>1 else 0; x=t*.0725; y=.1650+d-.0060*abs(t/.69)**2.2 if abs(t)<.69 else .1590+d-(abs(t)-.69)*.0990; q=.0035+.0045*g.random(); s.t([(x*1.02,y+.003),(x*(1-.02*g.random()),y-q*.5),(x*.985-.002*t,y-q)],(1.6,1.0,.1),hd,.9)
    def brow(s,col='#1b1210',z=.1262,w=5.2,arch=.0046,stern=.0026):
        e=s.expr; k=.0040 if e in('shout','pain') else 0; b=.0016 if e=='talk' else 0
        for g in(1,-1):
            P=[(g*(.0122-k*.35),z-.0030-stern-k+b),(g*.0240,z+.0012-stern*.3-k*.4+b),(g*.0410,z+arch+b),(g*.0545,z+arch*.55+b),(g*.0640,z-.0012+b)]; s.t(P,(w*.30,w*.95,w,w*.62,.15),col)
            for i in range(7): x=.0122+i*.0026; y=z-.0036-stern-k*(1-i/9)+b+i*.00085; s.t([(g*x,y),(g*(x+.0018),y+.0048)],(.2,.9,.1),col,.8)
            if k or stern: s.t([(g*(.0048-k*.2),z-.0085),(g*.0040,z-.001),(g*.0052,z+.0045)],(.1,.7+k*110,.1),'#7a4630',.45+k*90)
    def nose(s,shade='#8f5238',z=.0655):
        for g in(1,-1): s.B(g*.0072,z-.0032,.0044,.0024,'#3a1912',.95); s.t([(g*.0165,z+.0068),(g*.0182,z+.0006),(g*.0148,z-.0040)],(.1,.9,.2),shade,.75); s.B(g*.0145,z+.021,.0052,.022,shade,.26)
        s.B(0,z-.0055,.010,.0042,shade,.45)
    def lips(s,up='#8a473c',low='#a3604f',line='#451a16',w=.0205,z=.0352,shine='#cf9078',set_=-.0004):
        """set_: how the corners of the mouth lie: below nought they are firm, above it she is about to smile"""
        if s.expr in('talk','shout','pain'): s.mouth(up,line,w); s.B(0,z-.0165,.012,.003,'#8f5238',.35); return
        s.P([(-w,z+set_),(-w*.52,z+.0036),(-.0040,z+.0062),(0,z+.0050),(.0040,z+.0062),(w*.52,z+.0036),(w,z+set_),(0,z-.0004)],up,.96)
        s.P([(-w*.93,z+set_),(0,z+.0002),(w*.93,z+set_),(w*.55,z-.0062),(0,z-.0084),(-w*.55,z-.0062)],low,.94); s.B(.001,z-.0042,.0078,.0018,shine,.55)
        s.t([(-w*1.08,z+set_*1.6),(-w*.55,z+.0008),(0,z-.0004),(w*.55,z+.0008),(w*1.08,z+set_*1.6)],(1.6,1.0,1.25,1.0,1.6),line); s.both(lambda g:s.B(g*w*1.10,z+set_-.0004,.0032,.0030,'#7a3a2c',.55)); s.B(0,z-.0128,.0125,.0032,'#8f5238',.50)
    def mouth(s,lip,line,w,low='#a3604f',z=.0352):
        """open: to speak, to shout, or with the teeth together. The lips stay hers, only a little thinner"""
        t,b,k,d={'talk':(.0066,-.0088,.86,.0),'shout':(.0112,-.0185,.96,.0010),'pain':(.0066,-.0092,1.14,-.0008)}[s.expr]; w*=k
        rim=lambda q,r:[(-w*r,z-.0004+d),(-w*.52,z+t*.80+q),(-.0040,z+t+q),(0,z+t-.0012+q),(.0040,z+t+q),(w*.52,z+t*.80+q),(w*r,z-.0004+d),(w*.58,z+b*.80-q*1.2),(0,z+b-q*1.3),(-w*.58,z+b*.80-q*1.2)]
        o=rim(0,1); r=rim(.0026,1.08); s.P(r[:7]+[(w*.4,z),(-w*.4,z)],lip,.96); s.P([r[0],(-w*.4,z),(w*.4,z)]+r[6:],low,.95); s.P(o,'#260a0b')
        def inside():
            box=lambda y0,y1,c,x=1.:s.P([(-w*x,y0),(w*x,y0),(w*x,y1),(-w*x,y1)],c,1,False)
            if s.expr=='pain':
                box(z+t+.002,z+b-.002,'#d8ccb9'); s.t([(-w,z-.0010),(0,z-.0016),(w,z-.0010)],(1.2,1.5,1.2),'#4a2420'); [s.t([(i*w/4.2,z+t*.7),(i*w/4.2,z+b*.8)],(.2,.6,.2),'#8a6a58',.55) for i in range(-3,4)]
            else:
                box(z+t+.002,z+t-.0052,'#dfd4c3',.86); s.t([(-w*.86,z+t-.0052),(0,z+t-.0060),(w*.86,z+t-.0052)],(.3,.9,.3),'#8d7a6a',.7)
                s.B(0,z+b-.0002,w*.66,.0058 if s.expr=='shout' else .0030,'#9c4745',1,False)
            s.t([(-w*.9,z+t*.75),(0,z+t+.0002),(w*.9,z+t*.75)],(1,2.6,1),'#1c0708',.55)
        s.clip(o,inside); s.t(o[:7],(.6,1.5,1.7,1.5,.6),line); s.t([o[6],o[7],o[8],o[9],o[0]],(.5,1.0,1.2,1.0,.5),line,.85)
        if s.expr!='talk': s.both(lambda g:s.t([(g*w*1.30,z+.0120),(g*w*1.46,z+.0010),(g*w*1.30,z-.0110)],(.1,1.3,.1),'#8a5238',.6))
    def wind(s,col='#ab4530',a=.36,n=26,spot='#8a4c33',seed=5):
        """what sun and wind leave: colour on the cheekbones and across the nose, and small spots"""
        r=np.random.default_rng(seed)
        for g in(1,-1): s.B(g*.0485,.0800,.0250,.0150,col,a); s.B(g*.0600,.0870,.0160,.0120,col,a*.6)
        s.B(0,.0830,.0150,.0110,col,a*.55); s.B(0,.0705,.0090,.0060,col,a*.55)
        for _ in range(n): g=1 if r.random()<.5 else -1; x,z=g*(.024+.036*r.random()),.071+.017*r.random(); q=.0005+.0006*r.random(); s.B(x,z,q,q,spot,.38,False)
    def hatch(s,pts,col,a=1): [s.t(q,(1.1,.8,.1),col,a) for q in pts]
