"""The cast of Talyn Tulaan, sculpted and dressed. Run: python3 build.py [name]"""
from kit import *
AD=np.array((.72,0,-.694)); AD/=np.linalg.norm(AD)

def skeleton(c,leg=1,sw=.2,hip=.1,arm=1,torso=1,head=1):
    hz=.98*leg; z=lambda t:hz+t*torso
    J=c.J=dict(hz=hz,sw=sw,hip=hip,leg=leg,arm=arm,torso=torso,hs=head,neck=z(.53),head=z(.59),sh=z(.465),knee=.5*leg,hipj=.94*leg,ank=.09,z=z)
    b=c.bone
    b('hips',(0,0,hz),(0,0,z(.12))); b('spine',(0,0,z(.12)),(0,0,z(.27)),'hips'); b('chest',(0,0,z(.27)),(0,0,z(.5)),'spine')
    b('neck',(0,.01,J['neck']),(0,-.005,J['head']),'chest'); b('head',(0,-.005,J['head']),(0,-.005,J['head']+.24*head),'neck')
    for s,n in((1,'L'),(-1,'R')):
        m=np.array((s,1,1)); S=np.array((sw,0,J['sh'])); E=S+AD*.29*arm; W=E+AD*.27*arm; H=W+AD*.1*arm
        b('shoulder_'+n,(s*.04,0,J['sh']),S*m,'chest'); b('upperarm_'+n,S*m,E*m,'shoulder_'+n); b('forearm_'+n,E*m,W*m,'upperarm_'+n); b('hand_'+n,W*m,H*m,'forearm_'+n)
        b('thigh_'+n,(s*hip,0,J['hipj']),(s*hip*1.05,-.012,J['knee']),'hips'); b('shin_'+n,(s*hip*1.05,-.012,J['knee']),(s*hip*1.08,.012,.09),'thigh_'+n); b('foot_'+n,(s*hip*1.08,.012,.09),(s*hip*1.1,-.13,.03),'shin_'+n)
    J['S'],J['E'],J['W'],J['H']=S,E,W,H
    J['K']=np.array((hip*1.05,-.012,J['knee'])); J['HJ']=np.array((hip,0,J['hipj'])); J['AN']=np.array((hip*1.08,.012,.09))

def pair(c,name,geo,mat,bones,uv=None,**k):
    """left part + mirrored right; bones/uv given for the left side; uv: callable(sign)->projection"""
    V,F=np.array(geo[0],float),geo[1]
    for s,n in((1,'L'),(-1,'R')):
        V2=V*np.array((s,1,1)); F2=F if s>0 else [tuple(reversed(tuple(f))) for f in F]
        g=(V2,F2)+tuple(geo[2:]); bs=[b.replace('_L','_'+n) for b in bones]
        kk=dict(k)
        if 'weights' in kk: w=kk['weights']; sw=(lambda b,s=s:b if s>0 else b[:-1]+{'L':'R','R':'L'}[b[-1]] if b[-2:] in('_L','_R') else b); kk['weights']=(lambda co,s=s,sw=sw:{sw(b):q for b,q in w(co*np.array((s,1,1))).items()})
        c.part(name+n,g,mat,bs,uv=uv(s) if uv else None,**kk)

# ----- anatomy -----
def s_torso(J,m=1,belly=0,fem=0,chestw=1):
    z=J['z'];sw=J['sw'];b=S()
    b.add(ell((0,.0,z(.33)),(.150*chestw*m**.5,.112*m**.4,.185)))
    b.add(ell((0,.0,z(.14)),(.118*m**.5+belly*.045,.095+belly*.05,.15)),.06)
    b.add(ell((0,.008,z(.0)),(.145+.02*fem+belly*.03,.108+belly*.03,.115)),.06)
    if belly: b.add(ell((0,-.05,z(.12)),(.13+belly*.03,.085+belly*.045,.135)),.05)
    b.mir(lambda s:cap((s*.05,.0,z(.47)),(s*sw*.93,.0,z(.455)),.052*m**.6,.058*m),.05)          # clavicle/trap
    b.mir(lambda s:cap((s*.03,.025,z(.57)),(s*sw*.7,.02,z(.475)),.036*m,.036*m),.05)
    if fem: b.mir(lambda s:ell((s*.066,-.085,z(.335)),(.066,.058,.062)),.03)
    else: b.mir(lambda s:ell((s*.075*chestw,-.078*m**.3,z(.37)),(.088*m**.5,.045*m,.06)),.01)
    b.mir(lambda s:ell((s*.11*m**.4,.03,z(.27)),(.055*m,.075,.13)),.04)                            # lats
    b.mir(lambda s:ell((s*.07,.075,z(-.04)),(.075+.01*fem,.066,.085)),.04)                          # glutes
    b.add(cap((0,.012,z(.45)),(0,-.002,z(.62)),.052*(m**.5 if not fem else .84),.047*(m**.5 if not fem else .84)),.03)
    return b
def s_abs(b,J):
    z=J['z']
    for h in (.10,.165,.23):
        q=drape(b,[(.036,-.6,z(h))])[0]; b.mir(lambda s,q=q:ell((s*q[0],q[1]+.004,q[2]),(.035,.017,.03)),.008)
    return b
def s_arm(J,m=1,loose=0):
    S0,E,W=J['S'],J['E'],J['W'];b=S()
    b.add(cap(S0,E,.052*m+loose,.041*m+loose)); b.add(ell(S0+A(.008,0,.0),(.066*m+loose,.064*m+loose,.066*m+loose)),.03)
    b.add(ell((S0+E)/2+A(0,-.018*m,0),(.05*m+loose,.044*m+loose,.075*m+loose),rotm(ry=-46)),.02); b.add(ell((S0*.45+E*.55)+A(0,.02*m,0),(.046*m+loose,.04*m+loose,.09+loose),rotm(ry=-46)),.02)
    b.add(cap(E,W,.045*m+loose,.029*m**.7+loose),.025); b.add(ell(E*.7+W*.3+A(.008,0,.004),(.05*m+loose,.047*m+loose,.08+loose),rotm(ry=-46)),.02)
    return b
def s_fist(J,k=1,claw=0):
    W=J['W'];c0=W+AD*.058*k; o=np.array((.694,0,.72)); b=S(); r=.031*k   # o: back-of-hand direction
    b.add(cap(W-AD*.02,W+AD*.03,.03*k,.034*k)); b.add(box(W+AD*.05*k,(.03*k,.042*k,.034*k),.014,rotm(ry=46)),.018)
    for i,y in enumerate((-.034,-.0115,.0115,.034)):
        y*=k; p=c0+A(0,y,0)
        b.add(cap(p+o*.022*k,p+AD*.034*k+o*.012*k,.0135*k),.006); b.add(cap(p+AD*.034*k+o*.012*k,p+AD*.028*k-o*.026*k,.0135*k),.005); b.add(cap(p+AD*.028*k-o*.026*k,p-AD*.0*k-o*.028*k,.0125*k),.005)
        if claw: b.add(cap(p+AD*.03*k-o*.02*k,p+AD*.085*k-o*.05*k,.012*k,.002),.004)
    b.add(cap(W+AD*.02*k+A(0,-.035*k,0),c0+A(0,-.05*k,0)-o*.018*k,.0155*k),.01); b.add(cap(c0+A(0,-.05*k,0)-o*.018*k,c0+AD*.026*k+A(0,-.036*k,0)-o*.034*k,.0135*k),.006)
    return b
def s_leg(J,m=1,loose=0,kn=.02):
    H,K,An=J['HJ'],J['K'],J['AN'];b=S()
    b.add(cap(H+A(.005,0,-.02),K,.078*m+loose,.05*m+loose)); b.add(ell(H*.6+K*.4+A(.012,-.02,0),(.066*m+loose,.062*m+loose,.17+loose)),.03)
    b.add(cap(K,An,.049*m+loose,.034*m+loose),.03); b.add(ell(K*.68+An*.32+A(0,.022,0),(.048*m+loose,.05*m+loose,.1+loose)),.03); kn and b.add(ell(K+A(0,-.018,.0),(.037*m+loose,.03*m+loose,.045)),kn)
    return b
def s_boot(J,k=1,up=.055):
    a=J['AN'];x=a[0]*1.01;b=S()
    b.add(cap((x,.04*k,.042),(x*1.02,-.12*k,.036),.044*k,.043*k)); b.add(cap((x*1.02,-.12*k,.036),(x*1.04,-.19*k,.05+up*.3),.041*k,.022*k),.03); b.add(cap((x*1.04,-.19*k,.05+up*.3),(x*1.04,-.21*k,.05+up),.021*k,.009*k),.015)
    b.add(cap(a+A(0,.005,-.03),a+A(0,.003,.06),.047*k,.046*k),.03); b.keep(plane((0,0,-1),0),.004); return b
def s_sole(J,k=1): 
    x=J['AN'][0]*1.02; return S().add(box((x,-.045*k,.011),(.05*k,.135*k,.011),.01)).add(cap((x,-.13*k,.014),(x*1.02,-.2*k,.045),.03*k,.012*k),.02)

def head_sdf(J,jaw=1,fem=0,nose=1,brow=1):
    h=J['head'];k=J['hs'];p=lambda x,y,z:(x*k,y*k-.005,h+z*k); b=S()
    b.add(ell(p(0,.012,.135),(.081*k,.1*k,.097*k))); b.add(ell(p(0,-.03,.052),(.064*k*jaw,.066*k,.06*k)),.03); b.add(ell(p(0,-.078,.006),(.025*k*jaw,.022*k,.018*k)),.03)
    b.mir(lambda s:ell(p(s*.048,-.058,.085),(.03*k,.03*k,.024*k)),.02); b.add(cap(p(-.038,-.084,.128),p(.038,-.084,.128),.013*k*brow),.02)
    b.mir(lambda s:ell(p(s*.034,-.108,.103),(.024*k,.017*k,.013*k)),.016,'cut'); b.mir(lambda s:ell(p(s*.033,-.076,.103),(.023*k,.019*k,.014*k)),.004)
    b.add(cap(p(0,-.092,.112),p(0,-.114,.071),.0085*k,.0125*k*nose),.012); b.mir(lambda s:ell(p(s*.0125,-.104,.066),(.0095*k*nose,.011*k,.008*k)),.006)
    b.add(ell(p(0,-.089,.04),(.027*k,.013*k,.007*k)),.008); b.add(ell(p(0,-.087,.03),(.023*k,.013*k,.0075*k)),.006); b.add(cap(p(-.02,-.1,.0355),p(.02,-.1,.0355),.0014*k),.0)
    b.mir(lambda s:ell(p(s*.083,.012,.093),(.0085*k,.022*k,.031*k),rotm(rx=12)),.008)
    b.add(cap((0,.012,h-.09),(0,.0,h+.04*k),.05*(.84 if fem else 1),.05*(.8 if fem else 1)),.02)
    return b
FX0,FX1,FZ0,FZ1=-.12,.12,-.06,.24       # face texture window (metres / head scale)
class Face(Paint):
    """Paints a face, then paints it again for every expression by replaying the same strokes."""
    EXPR=('blink','talk','shout','pain')
    def __init__(s,name,skin,expr=None):
        super().__init__(name,820,1024,skin); s.name,s.skin,s.expr=name,skin,expr; s.log=[]; s.deep=0
        for f in('eyes','brows','nose_mouth','blush','B','L','P'): setattr(s,f,s._rec(f,getattr(s,f)))
    def _rec(s,f,fn):
        def g(*a,**k):
            if not s.deep: s.log.append((f,a,k))
            s.deep+=1
            try: return fn(*a,**k)
            finally: s.deep-=1
        return g
    def save(s):
        if not s.expr:
            for e in s.EXPR:
                q=Face(s.name+'_'+e,s.skin,e)
                for f,a,k in s.log: getattr(q,f)(*a,**k)
                q.save()
        return super().save()
    def shut(s,lid,w,tilt,glow):
        for g in(1,-1):
            c=.034*g; X=lambda t:c+g*t; d=.0045 if s.expr=='blink' else -.001
            s.B(c,.104,.03,.017,s.skin,.85); s.B(c,.106,.03,.014,lid,.45)
            if s.expr=='pain': s.L([(X(-w*1.05),.0975),(X(-w*.2),.1035),(X(w),.1065+tilt)],10,'#170d0b'); s.L([(X(-w*.9),.0935),(X(0),.0965)],5,lid,.9); s.L([(X(w*.7),.1095),(X(w*1.35),.113)],4,lid,.8); s.L([(X(w*.8),.102),(X(w*1.4),.0995)],4,lid,.8)
            else: s.L([(X(-w),.1005),(X(0),.1015-d),(X(w),.1025+tilt*.6)],10,'#170d0b'); s.L([(X(-w*.7),.1105),(X(0),.1125),(X(w*.95),.1115+tilt)],3,lid,.8)
    def mouth(s,lip,line,w):
        e=s.expr
        if e=='talk': t,b,k=.0415,.0255,.82
        elif e=='shout': t,b,k=.0465,.0165,.98
        else: t,b,k=.0425,.0255,1.22
        w*=k; o=[(-w,(t+b)/2+.001),(-w*.55,t),(0,t+.0008),(w*.55,t),(w,(t+b)/2+.001),(w*.55,b),(0,b-.001),(-w*.55,b)]
        s.P([(x*1.16,(z-.034)*1.22+.034) for x,z in o],lip,.95); s.P(o,'#2a0709'); s.c.save(); q=[s.T(*p) for p in o]; pp=s.smooth(q+[q[0]],40); s.c.move_to(*pp[0]); [s.c.line_to(*r) for r in pp[1:]]; s.c.clip()
        if e=='pain':
            s.P([(-w,t),(w,t),(w,b),(-w,b)],'#efe6d4',1,False); s.L([(-w,(t+b)/2),(w,(t+b)/2)],5,'#4a1d18'); [s.L([(i*w/3.5,t),(i*w/3.5,b)],3,'#8a6a58',.8) for i in range(-3,4)]
        else:
            s.P([(-w,t+.002),(w,t+.002),(w*.9,t-.0055),(-w*.9,t-.0055)],'#f3ecdf',1,False)
            if e=='shout': s.B(0,b+.002,w*.62,.0065,'#b5454a',1,False)
        s.c.restore(); s.L(o+[o[0]],4,line)
    def T(s,x,z): return ((x-FX0)/(FX1-FX0),(z-FZ0)/(FZ1-FZ0))
    def L(s,pts,w,col,a=1): s.line(s.smooth([s.T(*p) for p in pts]),w,col,a)
    def P(s,pts,col,a=1,sm=True): q=[s.T(*p) for p in pts]; s.poly(s.smooth(q+[q[0]],40) if sm else q,col,a)
    def B(s,x,z,rx,rz,col,a=1,soft=True): u,v=s.T(x,z); s.blob(u,v,rx/(FX1-FX0),rz/(FZ1-FZ0),col,a,soft)
    def eyes(s,iris='#3a2212',tilt=.004,h=.0085,lash=9,glow=None,lid='#6b3b28',w=.0205,white='#f7efe6'):
        if s.expr in('blink','pain'): return s.shut(lid,w,tilt,glow)
        if s.expr=='shout': h=h*1.18
        for g in(1,-1):
            c=.034*g; X=lambda t:c+g*t
            top=[(X(-w),.1015-tilt*.6),(X(-w*.45),.1015+h*.75),(X(w*.25),.1025+h*.95),(X(w),.103+tilt)]; bot=[(X(w*.35),.1015-h*.55),(X(-w*.4),.1-h*.6)]
            s.B(c,.106,.034,.02,lid,.35); s.P(top+bot,white if not glow else glow)
            if not glow:
                s.c.save(); q=[s.T(*p) for p in top+bot]; pp=s.smooth(q+[q[0]],40); s.c.move_to(*pp[0]); [s.c.line_to(*r) for r in pp[1:]]; s.c.clip()
                s.B(X(.0015),.1025,.0098,.0105,iris,1,False); s.B(X(.0015),.1025,.0052,.0058,'#0c0605',1,False); s.B(X(.0045),.1065,.0028,.003,'#ffffff',1,False)
                s.L([(p[0],p[1]-.0012) for p in top],12,'#000000',.22); s.c.restore()
            s.L(top,lash,'#170d0b'); s.L([top[-1],(X(w+.004),.1055+tilt*1.3)],lash*.7,'#170d0b'); s.L([top[-1]]+bot[:1],2.5,'#4a2a20',.8)
            s.L([(X(-w*.7),.1105),(X(0),.1145+h*.3),(X(w*.95),.1125+tilt)],3,lid,.8)
    def brows(s,col,w=13,ang=.004,z=.127,furrow=0):
        if s.expr in('shout','pain'): ang+=.0045; furrow+=.0045
        for g in(1,-1):
            pts=[(g*.0135,z-ang-furrow),(g*.032,z+.004),(g*.058,z-.002+ang*.5)]
            s.L(pts,w,col); s.L(pts[:2],w*1.35,col)
    def nose_mouth(s,lip,line='#5a2318',w=.021,shade='#8a4a33',smirk=0):
        if s.expr in('talk','shout','pain'): s.mouth(lip,line,w)
        else:
            s.P([(-w,.0355),(-w*.4,.0425),(0,.0408),(w*.4,.0425),(w,.0355+smirk),(w*.5,.0285),(0,.0262),(-w*.5,.0285)],lip,.95); s.L([(-w-.003,.0352),(0,.0362),(w+.003,.0352+smirk)],5,line)
        s.L([(-.012,.0205),(0,.0185),(.012,.0205)],3,shade,.5)
        for g in(1,-1): s.B(g*.0085,.0625,.0052,.0032,'#3d1a12',.9); s.L([(g*.0195,.074),(g*.0215,.066),(g*.017,.0605)],3,shade,.7)
        s.L([(.009,.108),(.0125,.09),(.0135,.075)],3,shade,.35)
    def blush(s,col,a=.4):
        for g in(1,-1): s.B(g*.055,.075,.03,.021,col,a)
def add_head(c,facetex,**k):
    J=c.J;h=J['head'];q=J['hs']; c.mat('face',tex=facetex); V,F=sculpt(head_sdf(J,**k),(-.12*q,-.15*q,h-.09),(.12*q,.14*q,h+.25*q),.0048)
    c.part('head',(V,F),'face',['chest','neck','head'],uv=uv_planar(FX0*q,FX1*q,h+FZ0*q,h+FZ1*q,ymax=.0),tris=9000,smooth=1,weights=lambda co:{'head':(t:=np.clip((co[:,2]-(h-.03))/.05,0,1)),'neck':1-t})
def hairline(c,J,t=.013,front=.165,back=.0,side=.1,mat='hair',extra=None,vox=.006,tris=3500):
    h=J['head'];k=J['hs'];b=S().add(ell((0,.012*k-.005,h+.137*k),(.081*k+t,.1*k+t,.097*k+t)))
    if extra: extra(b)
    b.cut(box((0,-.13*k,h+(front-.2)*k),(.066*k,.085*k,.2*k),.03),.012); b.cut(box((0,-.1*k,h+(side-.2)*k),(.2*k,.1*k,.2*k),.02),.012); b.keep(plane((0,0,-1),-(h+back*k)),.02)
    c.part('hair',sculpt(b,(-.15*k,-.17*k,h-.12),(.15*k,.2*k,h+.34*k),vox),mat,['head'],tris=tris,smooth=1)
def dyn(c,name,parent,pts):
    """chain of physics bones; the game engine swings bones whose name starts with dyn_"""
    prev=parent; out=[]
    for i in range(len(pts)-1): n=f'dyn_{name}_{i}'; c.bone(n,pts[i],pts[i+1],prev); prev=n; out.append(n)
    return out
def skirtw(J,z0,z1,amt=.9,knee=0):
    def w(co):
        t=np.clip((z0-co[:,2])/(z0-z1),0,1); t=t*t*(3-2*t)*amt; l=np.clip(.5+co[:,0]/.12,0,1); l=l*l*(3-2*l)
        s=np.clip((J['knee']+.06-co[:,2])/.2,0,1)*knee
        return {'hips':1-t,'thigh_L':t*l*(1-s),'thigh_R':t*(1-l)*(1-s),'shin_L':t*l*s,'shin_R':t*(1-l)*s}
    return w
nrm_=lambda v:v/np.linalg.norm(v)
def boots(c,tex,top=.40,k=1,flare=.012,sole='#1a1210',up=.055,m=1,fit=None):
    J=c.J;K,An=J['K'],J['AN']; c.mat('boot',tex=tex); c.mat('sole',hexc(sole))
    pt=lambda z:An+(K-An)*((z-.09)/(J['knee']-.09))
    g=loft([(pt(.075),.05*k,.054*k),(pt(.14),.051*k,.055*k),(pt(.24)+A(0,.008,0),.063*k*m,.066*k*m),(pt(top-.03)+A(0,.008,0),(.066+flare)*k*m,(.068+flare)*k*m),(pt(top)+A(0,.006,0),(.069+flare)*k*m,(.071+flare)*k*m)],28)
    x=An[0]
    if fit:       # a shaft that is the leg itself, a finger thicker, and bends with it: no gap to look into, no calf that comes through
        L,w=fit; H=L.grow(.013); H.mir(lambda s:cap(pt(.09),pt(.2),.054*k,.060*k),.03) if 0 else H.add(cap(pt(.09),pt(.2),.053*k,.058*k),.05); H.keep(lambda p,n=nrm_(K-An),d=pt(top):(p-d)@n,.004)
        pair(c,'shaft',sculpt(H,(x-.2,-.22,.06),(x+.2,.24,top+.04),.0075),'boot',['shin_L'],uv=lambda s:uv_cyl(pt(.075)*A(s,1,1),pt(top)*A(s,1,1)),tris=1500,smooth=1,weights=w)
        c.boot=H
    else: pair(c,'shaft',g,'boot',['shin_L'],p=6)
    pair(c,'boot',sculpt(s_boot(J,k,up),(x-.08*k,-.25*k,-.01),(x+.09*k,.1*k,.2),.007),'boot',['foot_L','shin_L'],uv=lambda s:uv_cyl((s*x,0,-.02),(s*x,0,1.2)),tris=1600,smooth=1,weights=lambda co:{'shin_L':(t:=np.clip((co[:,2]-.075)/.05,0,1)),'foot_L':1-t})
    pair(c,'sole',sculpt(s_sole(J,k),(x-.08*k,-.27*k,-.012),(x+.09*k,.12*k,.08),.007),'sole',['foot_L'],tris=500)
def boottex(name,bg,orn,trim,toe):
    p=Paint(name,1024,1024,bg); p.rect(0,.90,1,.1,trim); p.meander(0,1,.915,.065,14,orn,5); p.rect(0,.885,1,.012,orn)
    for i in range(5): p.ugalz(.1+i*.2,.62,.12,.42,orn,9); p.ulzii(.0+i*.2,.42,.05,.4,orn,5)
    p.rect(0,.0,1,.17,toe); p.rect(0,.17,1,.014,orn); return p.save()
def sash(c,z0,z1,rx,ry,mat,bones=('hips','spine'),knot=True,y=0,tails=True,tl=.42,fit=None):
    J=c.J;m=(z0+z1)/2; h=(z1-z0); R=[((0,y,z0),rx,ry),((0,y,z0+h*.25),rx+.012,ry+.012),((0,y,m),rx+.006,ry+.006),((0,y,z1-h*.25),rx+.012,ry+.012),((0,y,z1),rx,ry)]
    if fit: wv=hug(fit,[(q[0],q[1],q[2]) for q in R],.004); fat=[.0,.012,.006,.012,.0]; wv_=lambda t,v:max(wv(t,v)+float(np.interp(v,(0,.25,.5,.75,1),fat))/rx*(wv(t,v)>0),0)
    c.part('sash',loft(R,48,urep=4,wave=wv_ if fit else None),mat,list(bones))
    if knot:
        x=.075; yy=y-ry-.012
        if fit: yy=min(yy,float(drape(fit,[(x,-.5,m)])[0][1])-.014)
        c.part('knot',sculpt(S().add(ell((x,yy,m),(.035,.026,.032))).add(ell((x+.03,yy,m+.012),(.026,.018,.02)),.01).add(ell((x-.03,yy,m-.008),(.024,.018,.02)),.01),(x-.08,yy-.05,m-.06),(x+.09,yy+.05,m+.06),.006),mat,[bones[0]],tris=500)
        if tails:
            for i,(dx,l) in enumerate(((-.012,tl),(.022,tl*.78))):
                P=[(x+dx,yy-.004-i*.006,m-.01),(x+dx*1.6,yy-.02,m-l*.33),(x+dx*2.2,yy-.022,m-l*.66),(x+dx*2.6,yy-.02,m-l)]
                b=dyn(c,f'sash{i}','hips',P); c.part(f'tail{i}',ribbon(curve(P,10),lambda t:.038+.02*t,.007),mat,b,p=4)

# ================= ХҮДЭР — the wrestler =================
def khuder():
    c=Char('khuder'); skeleton(c,leg=1.0,sw=.262,hip=.125,arm=1.03,torso=1.04,head=1.02); J=c.J;z=J['z'];M=1.6
    skin='#c98658'; f=Face('khuder_face',skin); f.blush('#b5482e',.45); f.B(0,.02,.06,.045,'#5b3626',.38); f.B(0,.052,.032,.012,'#3b221a',.45)
    f.eyes(h=.0068,lash=10,tilt=.002); f.brows('#17100e',20,.001,.1255,.003); f.nose_mouth('#a55a43',w=.022)
    f.L([(-.05,.098),(-.058,.08),(-.052,.066)],4,'#8d4a34',.8)   # scar
    for g in(1,-1): f.L([(g*.004,.0535),(g*.018,.05),(g*.03,.038),(g*.032,.018)],15,'#17100e')
    f.P([(-.014,.018),(0,.024),(.014,.018),(.018,-.004),(0,-.018),(-.018,-.004)],'#17100e')
    add_head(c,f.save(),jaw=1.17,nose=1.2,brow=1.25)
    c.mat('skin',hexc(skin)); c.mat('hair',hexc('#15100f'))
    h=J['head']; hairline(c,J,.008,front=.172,back=.02,side=.13,extra=lambda b:b.add(ell((0,.05,h+.262),(.034,.036,.03)),.02).add(cap((0,.03,h+.23),(0,.045,h+.25),.018),.01))
    c.mat('gold',hexc('#e0a83c'),gloss=.8); c.part('tie',loft([((0,.03,h+.228),.024,.024),((0,.04,h+.246),.024,.024)],16),'gold',['head'])
    c.part('beard',sculpt(S().add(cap((0,-.082,h+.004),(0,-.092,h-.045),.02,.006)),(-.04,-.13,h-.07),(.04,-.05,h+.04),.005),'hair',['head'],tris=300)
    T=s_torso(J,M,belly=1,chestw=1.12); s_abs(T,J)
    T.mir(lambda s:ell((s*.09,-.125,z(.345)),(.007,.006,.007)),.004)
    # hips, seat and thighs are one body, and the trunks are that body a finger thicker: skin and cloth take the same weights here, so they bend together
    LG=s_leg(J,1.62,kn=0).add(ell(J['K']+A(0,-.03,.015),(.062,.05,.085)),.08); st=lambda t:(lambda q:q*q*(3-2*q))(np.clip(t,0,1)); mirL=lambda p:LG(np.abs(p)*np.array((1,0,0),p.dtype)+p*np.array((0,1,1),p.dtype))
    ZW=z(.075); zo=lambda co:.792+.024*np.exp(-(co[:,0]/.05)**2)+.20*np.abs(co[:,0])-.10*co[:,1]                                   # the waist, and the height of the leg openings: higher at the side, lower behind
    B_=S().add(T,0).add(mirL,.035); U=B_.grow(.015); U.add(lambda p:np.maximum(B_(p)-.021,np.abs(p[:,2]-zo(p)-.012)-.012),.012); U.keep(plane((0,0,1),ZW),.006); U.keep(lambda p:(zo(p)-p[:,2])*.95,.006)
    lift=lambda co:st((1.03-co[:,2])/.19)*(1-.62*np.exp(-(co[:,0]/.05)**2)*st((co[:,2]-.70)/.08))      # between the legs the cloth stays with the hips
    def seat(base):
        def f(co):
            t=lift(co); l=st(.5+co[:,0]/.07); W={b:w*(1-t) for b,w in base(co).items()}; W['thigh_L']=W.get('thigh_L',0)+t*l; W['thigh_R']=W.get('thigh_R',0)+t*(1-l); return W
        return f
    def legw(co):
        t=lift(co); l=np.maximum(st(.5+co[:,0]/.07),st((zo(co)-co[:,2])/.09)); n=c.near(['thigh_L','shin_L'],6)(co); return {'hips':1-t,'thigh_L':t*l*n['thigh_L'],'shin_L':t*n['shin_L'],'thigh_R':t*(1-l)*n['thigh_L']}
    under=lambda co:(U(co.astype(np.float32))<-.009)&(co[:,2]>zo(co)+.028)&(co[:,2]<ZW-.03)
    c.part('torso',sculpt(T,(-.42,-.3,z(-.16)),(.42,.28,z(.6)),.0085),'skin',['hips','spine','chest','neck','shoulder_L','shoulder_R'],tris=6500,smooth=1,cav=True,weights=seat(c.near(['hips','spine','chest','neck','shoulder_L','shoulder_R'])),drop=under)
    pair(c,'fist',sculpt(s_fist(J,1.32),J['W']-A(.12,.12,.2),J['W']+A(.2,.12,.1),.0055),'skin',['hand_L'],tris=1500,smooth=1,cav=True)
    # zodog: sleeves + back, chest bare
    red,gold,dk='#b01e2b','#f0b840','#6e0f1a'
    p=Paint('khuder_zodog',2048,1024,red)
    for i in range(9): p.ulzii((i+.0)/8,.62,.17,.32,gold,8)
    p.meander(0,1,.2,.07,30,gold,6); p.rect(0,.17,1,.012,gold); p.rect(0,.29,1,.012,gold); p.rect(0,0,1,.1,'#1f4fa8'); p.rect(0,.1,1,.014,gold)
    c.mat('zodog',tex=p.save()); Z=T.grow(.017); Z.add(cap((-J['sw']*.9,.01,z(.47)),(J['sw']*.9,.01,z(.47)),.08),.03)
    Z.cut(ell((0,-.2,z(.3)),(.178,.22,.33)),.012); Z.keep(plane((0,0,-1),-z(.12)),.006); Z.cut(cap((0,0,z(.5)),(0,-.01,z(.7)),.088),.01)
    c.part('zodog',sculpt(Z,(-.44,-.3,z(.08)),(.44,.28,z(.62)),.008),'zodog',['spine','chest','shoulder_L','shoulder_R'],uv=uv_cyl((0,0,z(.1)),(0,0,z(.62))),tris=5000,smooth=1)
    s=Paint('khuder_sleeve',1024,1024,red); s.rect(0,0,1,.2,dk); s.rect(0,.2,1,.018,gold); s.rect(0,.9,1,.1,'#1f4fa8'); s.meander(0,1,.915,.06,12,gold,6); s.rect(0,0,1,.1,'#1f4fa8'); s.meander(0,1,.02,.06,12,gold,6); s.rect(0,.885,1,.014,gold)
    for i in range(3): s.ugalz(.17+i/3,.52,.13,.5,gold,10); s.ulzii(.0+i/3,.36,.075,.5,gold,7)
    s.ulzii(1,.36,.075,.5,gold,7); c.mat('sleeve',tex=s.save()); a=J['S'];w=J['W']; Q=s_arm(J,M*.92,.012)
    pair(c,'sleeve',sculpt(Q.keep(plane(AD,float(w@AD)-.012),.004),(.12,-.17,w[2]-.06),(w[0]+.12,.17,a[2]+.15),.0075),'sleeve',['shoulder_L','upperarm_L','forearm_L'],uv=lambda s:uv_cyl(a*A(s,1,1),w*A(s,1,1)),tris=3200,smooth=1)
    # rope: all the way round, over the jacket behind and over the belly in front
    c.mat('rope',hexc('#ead9a8')); ZT=lambda p:np.minimum(Z(p),T(p)); P=ring(ZT,z(.175),.004,56); P[:,2]+=.018*np.exp(-(P[:,0]/.09)**2)*(P[:,1]<0)
    c.part('rope',tube([*P,*P[1:3]],.0115,ref=(0,0,1)),'rope',['spine','chest'])
    kn=drape(T,[(0,-.5,z(.175)+.018)])[0]; c.part('rk',sculpt(S().add(ell(tuple(kn),(.028,.02,.022))).add(cap(tuple(kn),tuple(kn+A(.035,-.006,-.065)),.011),.008).add(cap(tuple(kn),tuple(kn+A(-.03,-.006,-.075)),.011),.008),kn-.1,kn+.09,.005),'rope',['spine'],tris=400)
    # shuudag: the wrestler's trunks. Hem and waistband are painted along the edges themselves, not along the height
    b='#1f4fa8'; p=Paint('khuder_shuudag',2048,1024,b)
    for x in(.25,.75): p.poly([(x-.07,0),(x-.045,1),(x+.045,1),(x+.07,0)],red); p.line([(x-.07,0),(x-.045,1)],10,gold); p.line([(x+.07,0),(x+.045,1)],10,gold); p.ulzii(x,.49,.30,.2,gold,9)
    for x in(.125,.375,.625,.875): p.ugalz(x,.44,.17,.2,gold,10)
    p.ulzii(.5,.49,.24,.2,gold,8); p.rect(0,0,1,.17,red); p.meander(0,1,.035,.09,40,gold,6); p.rect(0,.165,1,.022,gold)
    p.rect(0,.80,1,.2,red); p.rect(0,.79,1,.022,gold); p.meander(0,1,.835,.09,40,gold,6)
    c.mat('shuudag',tex=p.save()); cy=uv_cyl((0,0,0),(0,0,1))
    def uvs(V,N): u,r=cy(V,N); a=V[:,2]-zo(V); b=ZW-V[:,2]; u=u.copy(); u[:,1]=np.clip(np.where(a<b,a/.24,1-b/.24),.003,.997); m=(a>=.12)&(b>=.12); u[m,1]=.5; w=np.clip((np.minimum(a,b)-.05)/.07,0,1); u[:,1]=np.clip(a/np.maximum(a+b,.02),.003,.997); return u,r
    c.part('shuudag',sculpt(U,(-.36,-.28,.71),(.36,.28,z(.1)),.007),'shuudag',['hips'],uv=uvs,tris=5200,smooth=1,drop=lambda co:B_(co.astype(np.float32))<-.012,weights=seat(c.near(['hips','spine','chest'])))
    c.mat('band',hexc(gold)); W_=ring(U,ZW-.012,.001,64); c.part('band',tube([*W_,*W_[1:3]],.0125,ref=(0,0,1)),'band',['hips','spine','chest'],weights=seat(c.near(['hips','spine','chest'])))
    boots(c,boottex('khuder_boot','#7a2f1c','#f0b840','#1f4fa8','#5a1f14'),top=.40,k=1.22,m=1.16,fit=(LG,legw)); H=c.boot; K_=J['K'];An_=J['AN'];nd=nrm_(K_-An_)
    inb=lambda co:(H(co.astype(np.float32))<-.007)&((co-An_)@nd<np.linalg.norm(K_-An_)*(.40-.09)/(J['knee']-.09)-.03)
    pair(c,'leg',sculpt(LG,(-.02,-.2,.1),(.36,.2,J['hipj']+.08),.0085),'skin',['hips','thigh_L','shin_L'],tris=2600,smooth=1,cav=True,weights=legw,drop=lambda co:under(co)|inb(co))
    return c

# ================= НОМИН — the archer =================
def nomin():
    c=Char('nomin'); skeleton(c,leg=1.0,sw=.172,hip=.092,arm=.97,torso=.95,head=.97); J=c.J;z=J['z'];M=.84;h=J['head']
    skin='#e6ac82'; f=Face('nomin_face',skin); f.blush('#e0553f',.5); f.eyes('#4a2b14',tilt=.0055,h=.0105,lash=11,w=.0215); f.brows('#22140f',10,.004,.1285); f.nose_mouth('#c9483f',w=.0165,shade='#b06a4c',smirk=.001)
    for g in(1,-1): f.L([(g*.044,.078),(g*.066,.082)],7,'#1d8fb0'); f.L([(g*.044,.0705),(g*.064,.0735)],7,'#1d8fb0')
    add_head(c,f.save(),jaw=.9,fem=1,nose=.78,brow=.7)
    c.mat('skin',hexc(skin)); c.mat('hair',hexc('#1a1113')); c.mat('gold',hexc('#e8b64c'),gloss=.8); c.mat('fur',hexc('#f1e8da')); c.mat('red',hexc('#d8342c')); c.mat('leather',hexc('#6b3a20')); c.mat('silver',hexc('#cfd8df'),gloss=.8)
    hairline(c,J,.011,front=.168,back=-.02,side=.12,extra=lambda b:b.mir(lambda s:cap((s*.083,-.035,h+.12),(s*.082,-.05,h+.0),.014,.005),.012))
    P=curve([(0,.105,h+.09),(0,.15,h-.02),(0,.17,h-.17),(0,.165,h-.32),(0,.16,h-.47)],5); b=dyn(c,'braid','head',P)
    B=S(); Q=curve(P,18)
    for i,q in enumerate(Q[:-1]): B.add(ell(q+A((-1)**i*.009,0,0),(.029-.0008*i,.026-.0008*i,.024)),.008)
    c.part('braid',sculpt(B,(-.06,.05,h-.52),(.06,.24,h+.13),.0062),'hair',b,tris=2200,smooth=1,p=4); c.part('tassel',tube([Q[-1],Q[-1]-A(0,0,.03),Q[-1]-A(0,-.004,.1)],lambda t:.016+.01*t,10),'red',[b[-1]]); c.part('bt',loft([(Q[-1]+A(0,0,.012),.021,.02),(Q[-1]-A(0,0,.012),.021,.02)],14),'gold',[b[-1]])
    # hat
    blue,deep,gold,wh='#1f9bb8','#0f4f6e','#f2bd4a','#f4ecdd'
    p=Paint('nomin_hat',1024,512,deep)
    for i in range(8): p.ugalz((i+.5)/8,.3,.2,.3,gold,6); p.rect(i/8-.004,0,.008,1,gold)
    c.mat('hat',tex=p.save()); H=lambda r,y,zz:((0,y*.97,h+zz*.97),r*.97,r*1.08*.97)
    c.part('crown',loft([H(.098,.005,.165),H(.1,.006,.2),H(.082,.008,.235),H(.05,.01,.262),H(.022,.01,.285),H(.012,.01,.31)],32,closed=(False,True)),'hat',['head'])
    br=S()
    for i in range(26):
        t=i/26*2*math.pi; br.add(ell((math.sin(t)*.106,.005-math.cos(t)*.119,h+.168+.014*math.cos(t*13)*.4-(.03 if abs(t-math.pi)<1.2 else 0)),(.027,.027,.03)),.012)
    br.mir(lambda s:cap((s*.103,.035,h+.14),(s*.1,.035,h+.045),.024,.017),.02)
    c.part('brim',sculpt(br,(-.15,-.17,h+.02),(.15,.17,h+.23),.0065),'fur',['head'],tris=2600)
    c.part('knob',sculpt(S().add(ell((0,.01,h+.312),(.016,.016,.016))),(-.03,-.02,h+.28),(.03,.04,h+.34),.004),'gold',['head'],tris=200)
    T0=(0,.02,h+.3); P=[(0,.02,h+.312),(0,.075,h+.29),(0,.125,h+.21),(0,.14,h+.12)]; b=dyn(c,'plume','head',P); c.part('plume',tube(curve(P,9),lambda t:.007+.014*t,8),'red',b,p=4)
    # deel
    T=s_torso(J,M,fem=1); D=T.grow(.012); D.keep(plane((0,0,1),z(.535)),.004); D.keep(plane((0,0,-1),-z(.06)),.004)
    p=Paint('nomin_deel',2048,1024,blue); y0,y1=z(-.05),z(.55); v=lambda t:(z(t)-y0)/(y1-y0)
    for i in range(11):
        for j in range(4): p.ulzii((i+.5*(j%2))/10,.18+j*.22,.05,.5,'#38b3cb',5)
    fl=[(.5,v(.53)),(.53,v(.47)),(.6,v(.40)),(.66,v(.37)),(.72,v(.36))]
    for w,cc in((92,deep),(64,wh),(40,gold),(24,deep)): p.line(p.smooth(fl),w,cc)
    p.rect(0,v(.475),1,1,deep); p.rect(0,v(.47),1,.012,gold)
    for t in((.545,v(.455)),(.62,v(.392)),(.7,v(.363))): p.blob(*t,.008,.016,gold); p.line([(t[0]-.018,t[1]+.02),(t[0]+.018,t[1]-.02)],8,gold)
    c.mat('deel',tex=p.save())
    c.part('deel',sculpt(D,(-.27,-.2,z(-.06)),(.27,.2,z(.56)),.0075),'deel',['hips','spine','chest','shoulder_L','shoulder_R'],uv=uv_cyl((0,0,y0),(0,0,y1)),tris=6000,smooth=1)
    c.part('collar',loft([((0,.012,z(.515)),.066,.066),((0,.008,z(.545)),.058,.058),((0,.004,z(.572)),.06,.06)],28),'gold',['chest','neck'])
    a,e,w=J['S'],J['E'],J['W']; s=Paint('nomin_sleeve',1024,1024,blue)
    for i in range(6):
        for j in range(5): s.ulzii((i+.5*(j%2))/5,.12+j*.15,.035,.6,'#38b3cb',5)
    s.rect(0,.80,1,.2,deep); s.meander(0,1,.84,.09,12,gold,6); s.rect(0,.785,1,.018,gold); s.rect(0,.96,1,.04,wh); c.mat('sleeve',tex=s.save())
    pair(c,'sleeve',sculpt(s_arm(J,M*.92,.014).keep(plane(AD,float(w@AD)-.01),.004),(.08,-.1,w[2]-.06),(w[0]+.09,.1,a[2]+.1),.0068),'sleeve',['shoulder_L','upperarm_L','forearm_L'],uv=lambda s:uv_cyl(a*A(s,1,1),w*A(s,1,1)),tris=2600,smooth=1)
    BR=[(e*.72+w*.28,.055,.055),(e*.5+w*.5,.052,.052),(e*.08+w*.92,.042,.042)]; SL=s_arm(J,M*.92,.014); c.part('bracer',loft(BR,24,wave=hug(SL,BR,.005)),'leather',['forearm_L'])
    for t in(.35,.6,.85): q=e*(1-t)+w*t; r=.0555-.013*t; SR=[(q-AD*.008,r,r),(q+AD*.008,r,r)]; c.part('st',loft(SR,24,wave=hug(SL,SR,.010)),'gold',['forearm_L'])
    pair(c,'fist',sculpt(s_fist(J,.92),J['W']-A(.08,.08,.14),J['W']+A(.13,.08,.06),.005),'skin',['hand_L'],tris=1300,smooth=1,cav=True)
    # skirt with side slits, white fur hem
    p=Paint('nomin_skirt',2048,1024,blue)
    for i in range(11):
        for j in range(3): p.ulzii((i+.5*(j%2))/10,.30+j*.2,.05,.5,'#38b3cb',5)
    p.rect(0,.80,1,.13,deep); p.meander(0,1,.825,.075,30,gold,6); p.rect(0,.785,1,.014,gold); p.rect(0,.93,1,.07,wh)
    for x in(.25,.75): p.rect(x-.012,.2,.024,.8,deep); p.rect(x-.003,.2,.006,.8,gold)
    c.mat('skirt',tex=p.save()); pl=lambda t,v:.05*v*math.sin(t*11)*(1-v*.2)
    c.part('skirt',loft([((0,.005,z(.08)),.128,.108),((0,.008,z(-.02)),.186,.155),((0,.01,z(-.15)),.212,.188),((0,.012,z(-.3)),.226,.214),((0,.012,z(-.42)),.246,.24)],64,wave=pl),'skirt',[],weights=skirtw(J,z(.02),z(-.3),.92))
    c.mat('trouser',hexc('#efe6d6')); pair(c,'leg',sculpt(s_leg(J,.92,.012).keep(plane((0,0,1),J['hipj']-.09),.01),(.0,-.14,.1),(.25,.14,J['hipj']+.05),.0085),'trouser',['hips','thigh_L','shin_L'],tris=1600,smooth=1,p=6)
    c.mat('sash',hexc('#e8861f')); sash(c,z(.05),z(.145),.128,.112,'sash',fit=D)
    boots(c,boottex('nomin_boot','#f1e6d2','#c8452f','#1f9bb8','#8a4a26'),top=.41,k=.93)
    # bow (left hand): limbs run along forward (-Y) in rest pose
    W=J['W'];g=W+AD*.058*.92; c.mat('bow',hexc('#8a3b1e')); c.mat('horn',hexc('#f0e2bd')); c.mat('string',hexc('#fff6e0'),outline=0)
    out=AD; pts=[]; 
    for t in np.linspace(-1,1,33):
        u=abs(t); d=.02+.13*u**1.5-(.0 if u<.8 else (u-.8)*.5) ; pts.append(g-A(0,1,0)*t*.56-out*d+out*.02)
    c.part('bow',tube(pts,lambda t:.019-.011*abs(2*t-1)**2,10,flat=.8),'bow',['hand_L'],ao=False)
    for i0,i1 in((13,19),(1,3),(29,31)): c.part('bg',tube(pts[i0:i1+1],lambda t:.0215 if i0==13 else .0155,10),'horn',['hand_L'],ao=False)
    c.part('string',tube([pts[1],pts[31]],.0026,6),'string',['hand_L'],ao=False)
    # quiver
    a0,a1=np.array((.10,.175,z(.02))),np.array((-.13,.17,z(.43))); c.part('quiver',loft([(a0,.05,.034),(a0*.5+a1*.5,.058,.038),(a1,.066,.043)],20,closed=(True,False)),'leather',['chest']); c.part('q2',loft([(a1*.93+a0*.07,.069,.047),(a1,.071,.048)],20),'gold',['chest'])
    d=(a1-a0)/np.linalg.norm(a1-a0)
    for i,(x,y) in enumerate(((-.03,0),(0,.015),(.03,0),(.012,-.015),(-.014,-.012))):
        q=a1+A(x,y,0); c.part('ar',tube([q-d*.05,q+d*(.08+.012*(i%3))],.004,6),'horn',['chest']); t=q+d*(.08+.012*(i%3))
        c.part('fl',ribbon([t-d*.05,t],.026,.004,side=(1,0,.3)),'red' if i%2 else 'fur',['chest'])
    return c

# ================= ТӨМӨР — the kheshig guard =================
def lamellar(name,w,h,cols,rows,plate,edge,lace,trim=None):
    p=Paint(name,w,h,'#14171c')
    for j in range(rows):
        for i in range(cols+1):
            x=(i+(.5 if j%2 else 0))/cols; y=1-(j+1)/rows; u=1/cols; k=1/rows
            p.poly([(x-u*.47,y+k*.18),(x-u*.3,y+k*.02),(x+u*.3,y+k*.02),(x+u*.47,y+k*.18),(x+u*.47,y+k*1.02),(x-u*.47,y+k*1.02)],plate); p.line([(x-u*.4,y+k*.2),(x-u*.26,y+k*.07),(x+u*.26,y+k*.07),(x+u*.4,y+k*.2)],3,edge)
            p.line([(x-u*.17,y+k*.4),(x-u*.17,y+k*.72)],5,lace); p.line([(x+u*.17,y+k*.4),(x+u*.17,y+k*.72)],5,lace)
    if trim: trim(p)
    return p.save()
def tomor():
    c=Char('tomor'); skeleton(c,leg=1.04,sw=.215,hip=.1,arm=1.02,torso=1.0,head=1.0); J=c.J;z=J['z'];M=1.12;h=J['head']
    skin='#b97a50'; f=Face('tomor_face',skin); f.B(0,.02,.055,.04,'#4a2c20',.4); f.eyes('#2b1a10',h=.0062,lash=11,tilt=.004); f.brows('#130d0b',17,-.001,.1245,.005); f.nose_mouth('#96503b',w=.019)
    for g in(1,-1): f.L([(g*.003,.053),(g*.016,.05),(g*.028,.042),(g*.036,.024),(g*.037,.008)],10,'#130d0b')
    f.P([(-.006,.02),(0,.022),(.006,.02),(.004,-.01),(-.004,-.01)],'#130d0b'); f.L([(.04,.135),(.047,.1),(.044,.072)],5,'#7a3a28',.9)
    add_head(c,f.save(),jaw=1.05,nose=1.05,brow=1.2)
    red,gold,st,dk='#a3222a','#d9a441','#56626f','#262c34'
    c.mat('hair',hexc('#130f10')); c.mat('gold',hexc(gold),gloss=.9); c.mat('steel',hexc('#8c99a6'),gloss=.9); c.mat('dark',hexc(dk)); c.mat('red',hexc(red)); c.mat('skin',hexc(skin)); c.mat('white',hexc('#efe9df'))
    # helmet
    p=Paint('tomor_helm',1024,512,'#74818f'); p.rect(0,0,1,.17,gold); p.meander(0,1,.03,.1,20,'#5a2a12',5)
    for i in range(8): p.rect(i/8-.008,.17,.016,.9,gold); p.ugalz((i+.5)/8,.36,.12,.35,gold,6)
    c.mat('helm',tex=p.save(),gloss=.8); H=lambda r,zz,y=.006:((0,y,h+zz),r*.93,r*1.1)
    c.part('helm',loft([H(.111,.142),H(.112,.17),H(.104,.21),H(.082,.246),H(.05,.272),H(.022,.288),H(.012,.31),H(.006,.36)],36,closed=(False,True)),'helm',['head'])
    c.part('visor',ribbon([(x,-.118-.035*math.cos(x*13),h+.146-.012*math.cos(x*13)) for x in np.linspace(-.085,.085,11)],.05,.008,side=(0,-1,-.35)),'gold',['head'])
    P=[(0,.006,h+.355),(0,.05,h+.42),(0,.125,h+.40),(0,.185,h+.31),(0,.21,h+.2)]; b=dyn(c,'plume','head',curve(P,4)); c.part('plume',tube(curve(P,14),lambda t:.012+.03*math.sin(min(1,t*1.25)*math.pi*.8),10),'red',b,p=4)
    lam=lamellar('tomor_aven',1024,512,22,5,st,'#a9b7c4',red); c.mat('aven',tex=lam,gloss=.5)
    V,F,U=loft([H(.107,.155),H(.114,.09),H(.128,.03),H(.15,-.03)],40); keep=[q for q in F if not all(abs(V[i][0])<.085 and V[i][1]<0 for i in q)]; c.part('aven',(V,keep,U),'aven',['head','neck','chest'],weights=lambda co:{'head':(t:=np.clip((co[:,2]-(h-.05))/.1,.0,1)),'chest':1-t})
    # cuirass
    T=s_torso(J,M); s_=lamellar('tomor_cuir',2048,1024,34,9,st,'#a9b7c4',red,lambda p:(p.rect(0,.93,1,.07,red),p.rect(0,.92,1,.012,gold)))
    c.mat('cuir',tex=s_,gloss=.6); C=T.grow(.024); C.keep(plane((0,0,1),z(.50)),.006); C.keep(plane((0,0,-1),-z(.03)),.004)
    c.part('cuir',sculpt(C,(-.32,-.22,z(.0)),(.32,.22,z(.53)),.0078),'cuir',['hips','spine','chest','shoulder_L','shoulder_R'],uv=uv_cyl((0,0,z(.03)),(0,0,z(.52))),tris=6000,smooth=1)
    V,F=sculpt(S().add(ell((0,-.137,z(.345)),(.062,.018,.062))).add(ell((0,-.15,z(.345)),(.03,.018,.03)),.005),(-.08,-.19,z(.26)),(.08,-.1,z(.43)),.005); c.part('disc',(V,F),'gold',['chest'],tris=900)
    # scarf
    c.part('scarf',sculpt(S().add(lambda p:np.linalg.norm(np.stack([np.linalg.norm((p[:,:2]-A(0,.0))/A(1,1.0),axis=1)-.083,(p[:,2]-z(.545)-p[:,1]*.15)*.8],1),axis=1)-.034),(-.14,-.15,z(.46)),(.14,.15,z(.64)),.007),'red',['chest','neck'],tris=1500)
    for i,(x,l) in enumerate(((.05,.62),(-.03,.54))):
        P=curve([(x,.10,z(.55)),(x*1.4,.17,z(.45)),(x*1.7,.2,z(.45-l*.5)),(x*2,.2,z(.45-l))],4); b=dyn(c,f'cape{i}','chest',P); c.part(f'cape{i}',ribbon(curve(P,14),lambda t:.10+.07*t,.008),'red',b,p=4)
    # arms: under-sleeve, pauldron, vambrace
    a,e,w=J['S'],J['E'],J['W']
    pair(c,'sleeve',sculpt(s_arm(J,M*.98,.01).keep(plane(AD,float(w@AD)-.0),.004),(.1,-.12,w[2]-.06),(w[0]+.09,.12,a[2]+.11),.0075),'dark',['shoulder_L','upperarm_L','forearm_L'],tris=2200,smooth=1)
    c.mat('paul',tex=lamellar('tomor_paul',1024,512,16,5,st,'#a9b7c4',red,lambda p:(p.rect(0,0,1,.05,gold),p.rect(0,.93,1,.07,gold))),gloss=.6); u=A(.25,0,.35)
    pair(c,'paul',loft([(a-AD*.055+u*.06,.045,.05),(a-AD*.03+u*.08,.08,.088),(a+AD*.04+u*.05,.096,.1),(a+AD*.12+u*.03,.095,.1),(a+AD*.19+u*.02,.1,.104)],30,closed=(True,False)),'paul',['upperarm_L','shoulder_L'],weights=lambda co:{'upperarm_L':.8,'shoulder_L':.2})
    pair(c,'vamb',loft([(e*.72+w*.28,.066,.066),(e*.5+w*.5,.062,.062),(e*.05+w*.95,.048,.048)],24),'steel',['forearm_L']); 
    for t in(.3,.93): q=e*(1-t)+w*t; r=.069-.02*t; pair(c,'vb',loft([(q-AD*.01,r,r),(q+AD*.01,r,r)],20),'gold',['forearm_L'])
    pair(c,'fist',sculpt(s_fist(J,1.04),J['W']-A(.09,.09,.15),J['W']+A(.14,.09,.07),.0052),'skin',['hand_L'],tris=1300,smooth=1,cav=True)
    # tassets (four lamellar panels) and red under-skirt
    p=Paint('tomor_under',1024,512,red); p.rect(0,.86,1,.14,dk); p.meander(0,1,.885,.08,22,gold,5); p.rect(0,.845,1,.02,gold); c.mat('under',tex=p.save())
    c.part('under',loft([((0,.005,z(.04)),.145,.125),((0,.008,z(-.1)),.19,.165),((0,.01,z(-.26)),.22,.2),((0,.012,z(-.42)),.235,.225)],56,wave=lambda t,v:.05*v*math.sin(t*9)),'under',[],weights=skirtw(J,z(.02),z(-.3),.94))
    c.mat('tass',tex=lamellar('tomor_tass',1024,1024,18,8,st,'#a9b7c4',red,lambda p:(p.rect(0,0,1,.03,gold),p.rect(0,.96,1,.04,gold))),gloss=.6)
    V,F,U=loft([((0,.005,z(.06)),.158,.14),((0,.006,z(-.04)),.2,.175),((0,.01,z(-.16)),.232,.208),((0,.012,z(-.28)),.25,.23)],64); gap=lambda u:min(abs(u-q) for q in(.0,.42,.58,1.))<.022
    keep=[q for q in F if not gap(np.mean([U[i][0] for i in q]))]; c.part('tass',(V,keep,U),'tass',[],weights=skirtw(J,z(.02),z(-.24),.94))
    c.mat('sash',hexc('#d08a22')); sash(c,z(.03),z(.11),.158,.142,'sash',tl=.4,fit=C)
    pair(c,'leg',sculpt(s_leg(J,1.05,.012).keep(plane((0,0,1),J['hipj']-.09),.01),(.0,-.15,.1),(.27,.15,J['hipj']+.05),.0085),'dark',['hips','thigh_L','shin_L'],tris=1600,smooth=1,p=6)
    boots(c,boottex('tomor_boot','#2a2320','#d9a441','#a3222a','#17120f'),top=.45,k=1.04)
    # sabre in the right hand, blade forward (-Y)
    W=J['W']*A(-1,1,1);D=AD*A(-1,1,1);g=W+D*.058*1.04; up=-D
    c.mat('blade',hexc('#dfe8f0'),gloss=1); path=[]
    for t in np.linspace(0,1,22): path.append(g+A(0,-1,0)*(.075+.80*t)+up*(-.13*t*t+.02*t))
    c.part('blade',tube(path,lambda t:.021*(1-.0*t) if t<.8 else .021*(1-(t-.8)/.2*.93),10,flat=.22,ref=tuple(up)),'blade',['hand_R']); c.part('grip',tube([g+A(0,.075,0),g+A(0,-.065,0)],.0165,10),'red',['hand_R'])
    c.part('guard',sculpt(S().add(ell(tuple(g+A(0,-.07,0)),(.045,.009,.045))),g+A(-.06,-.1,-.06),g+A(.06,-.04,.06),.005),'gold',['hand_R'],tris=500); c.part('pom',sculpt(S().add(ell(tuple(g+A(0,.085,0)),(.022,.018,.022))),g+A(-.04,.05,-.04),g+A(.04,.12,.04),.005),'gold',['hand_R'],tris=250)
    return c

# ================= ЦЭЛМЭГ — the udgan (shaman) =================
def tselmeg():
    c=Char('tselmeg'); skeleton(c,leg=1.0,sw=.17,hip=.09,arm=.97,torso=.95,head=.97); J=c.J;z=J['z'];M=.82;h=J['head']
    skin='#d9a07c'; f=Face('tselmeg_face',skin); f.blush('#a8384a',.35); f.B(0,.105,.075,.02,'#2a1748',.75); f.eyes(glow='#9ff3ff',h=.0095,lash=10,tilt=.006,lid='#2a1748'); f.brows('#1a0f1c',9,.005,.129); f.nose_mouth('#6e2140',w=.0165,shade='#a9684f')
    f.L([(0,.03),(0,-.01)],9,'#2a1748'); [f.B(g*.052,.07-i*.011,.0032,.0032,'#f4ecdd',1,False) for g in(1,-1) for i in range(3)]
    add_head(c,f.save(),jaw=.88,fem=1,nose=.8,brow=.7)
    vi,dk,gold,te='#4b2f86','#20143d','#e0a83c','#27b0a6'
    c.mat('skin',hexc(skin)); c.mat('hair',hexc('#1b1420')); c.mat('gold',hexc(gold),gloss=.9); c.mat('bronze',hexc('#c98f3f'),gloss=1); c.mat('dark',hexc(dk)); c.mat('teal',hexc(te)); c.mat('bone',hexc('#efe4c8')); c.mat('owl',hexc('#5b3a26'))
    R={'r0':'#d8342c','r1':'#f2c230','r2':'#f4ecdd','r3':'#2b7fd4','r4':'#2ba35a'}
    for k,v in R.items(): c.mat(k,hexc(v))
    hairline(c,J,.012,front=.168,back=-.05,side=.12)
    for s,n in((1,'l'),(-1,'r')):   # two long front locks
        P=curve([(s*.085,-.01,h+.07),(s*.1,-.05,h-.06),(s*.1,-.1,h-.2),(s*.095,-.115,h-.36)],4); b=dyn(c,'lock_'+n,'head',P); c.part('lock',tube(curve(P,14),lambda t:.024*(1-.55*t),9),'hair',b,p=4); q=P[-1]; c.part('lb',loft([(q+A(0,0,.05),.019,.019),(q+A(0,0,.02),.019,.019)],12),'gold',[b[-1]])
    # headdress: band, antler-like bronze, feathers, fringe
    p=Paint('tselmeg_band',1024,256,dk); p.meander(0,1,.25,.45,16,gold,7); p.rect(0,0,1,.12,te); p.rect(0,.88,1,.12,te); c.mat('band',tex=p.save())
    c.part('band',loft([((0,.005,h+.142),.101,.118),((0,.005,h+.196),.104,.121)],32),'band',['head'])
    for i in range(7):      # short eagle-owl feathers, barred brown and white
        t=(i-3)/3; ang=t*.8; base=np.array((math.sin(ang)*.1,.005-math.cos(ang)*.112,h+.18)); d=np.array((math.sin(ang)*.55,-.12,1.)); d/=np.linalg.norm(d); L=.15-.035*abs(t); sd=(math.cos(ang),math.sin(ang),0)
        fe=lambda s:.036*math.sin(min(1,.18+s*.86)*math.pi)**.7+.003
        Q=curve([base,base+d*L*.5+A(0,-.008,0),base+d*L+A(0,.02,0)],10); c.part('fe',ribbon(Q,fe,.006,side=sd),'owl',['head'])
        for u in(4,6,8): c.part('fb',ribbon([Q[u],Q[u]+(Q[u+1]-Q[u])*.5],fe(u/10)+.001,.009,side=sd),'bone',['head'])
    for s in(1,-1):         # bronze deer antlers
        H=curve([(s*.085,.0,h+.19),(s*.15,.02,h+.27),(s*.215,.0,h+.36),(s*.2,-.03,h+.47)],14); c.part('ant',tube(H,lambda t:.0135*(1-.6*t),9),'bronze',['head'])
        for k,dr,l in((4,(s*.2,-.75,.6),.085),(7,(s*.9,-.2,.35),.09),(10,(-s*.55,-.1,.8),.085)): dr=np.array(dr); c.part('an',tube(curve([H[k],H[k]+dr*l*.6,H[k]+dr*l+A(0,0,.02)],5),lambda t:.0095*(1-.75*t),8),'bronze',['head'])
        P=[H[6],H[6]+A(s*.01,.02,-.1),H[6]+A(s*.012,.03,-.21)]; b=dyn(c,'ar'+('l' if s>0 else 'r'),'head',P); c.part('ar',ribbon(curve(P,6),.022,.005),'r3',b,p=4)
    for i in range(9):   # fringe over the brow
        x=(i-4)*.0165; y=.005-math.sqrt(max(0,1-(x/.102)**2))*.119; c.part('fr',tube([(x,y-.004,h+.146),(x*1.02,y-.01,h+.128-.012*(i%2))],.0042,6),'gold' if i%2 else 'teal',['head'])
    T=s_torso(J,M,fem=1); D=T.grow(.012); D.keep(plane((0,0,1),z(.53)),.004); D.keep(plane((0,0,-1),-z(.06)),.004)
    p=Paint('tselmeg_robe',2048,1024,vi)
    for i in range(12): p.ugalz((i+.5)/12,.35,.09,.42,'#6d4bb5',6); p.ugalz((i+0)/12,.62,.09,.42,'#6d4bb5',6)
    p.rect(.475,0,.05,1,dk); p.rect(.468,0,.007,1,gold); p.rect(.525,0,.007,1,gold); p.rect(0,.86,1,.14,dk); p.rect(0,.85,1,.014,gold); c.mat('robe',tex=p.save())
    c.part('robe',sculpt(D,(-.27,-.2,z(-.06)),(.27,.2,z(.56)),.0075),'robe',['hips','spine','chest','shoulder_L','shoulder_R'],uv=uv_cyl((0,0,z(-.05)),(0,0,z(.55))),tris=5000,smooth=1)
    # toli mirrors
    for x,y,zz,r in((0,-.158,.30,.056),(-.07,-.128,.41,.026),(.07,-.128,.41,.026),(0,-.135,.165,.03)):
        c.part('toli',sculpt(S().add(ell((x,y,z(zz)),(r,.011,r))).add(ell((x,y-.006,z(zz)),(r*.45,.011,r*.45)),.004),(x-r-.01,y-.04,z(zz)-r-.01),(x+r+.01,y+.03,z(zz)+r+.01),.0045),'bronze',['chest'] if zz>.2 else ['spine'],tris=500)
    a,e,w=J['S'],J['E'],J['W']; s=Paint('tselmeg_sleeve',1024,1024,vi)
    for i in range(4): s.ugalz((i+.5)/4,.35,.1,.6,'#6d4bb5',7)
    s.rect(0,.6,1,.4,dk); s.meander(0,1,.64,.1,10,gold,6); s.rect(0,.59,1,.015,gold); s.rect(0,.94,1,.06,te); c.mat('sleeve',tex=s.save())
    pair(c,'sleeve',loft([(a-AD*.03,.052,.06),(a+AD*.05,.064,.068),(a*.5+e*.5,.056,.058),(e,.058,.062),(e*.5+w*.5,.075,.085),(w-AD*.0,.095,.115)],28,closed=(True,False)),'sleeve',['shoulder_L','upperarm_L','forearm_L'])
    pair(c,'arm',sculpt(s_arm(J,M*.82),(.08,-.1,w[2]-.06),(w[0]+.09,.1,a[2]+.1),.0075),'skin',['upperarm_L','forearm_L'],tris=900,smooth=1)
    pair(c,'fist',sculpt(s_fist(J,.9),J['W']-A(.08,.08,.14),J['W']+A(.13,.08,.06),.005),'skin',['hand_L'],tris=1300,smooth=1,cav=True)
    for i,q in enumerate(('r0','r1','r3','r4')):    # sleeve ribbons
        for s,n in((1,'L'),(-1,'R')):
            p0=e*(.8-.22*i)+w*(.2+.22*i)+A(-.045,.03,-.045); P=[p0*A(s,1,1),(p0+A(-.01,.02,-.12))*A(s,1,1),(p0+A(-.015,.03,-.25))*A(s,1,1)]; b=dyn(c,f'sr{i}{n}','forearm_'+n,P); c.part('sr',ribbon(curve(P,7),.026,.005,side=(.7,0,-.7*s)),q,b,p=4)
    p=Paint('tselmeg_skirt',2048,1024,vi)
    for i in range(12): p.ugalz((i+.5)/12,.45,.12,.4,'#6d4bb5',7)
    p.rect(0,.74,1,.26,dk); p.meander(0,1,.79,.1,30,gold,6); p.rect(0,.73,1,.014,gold); p.rect(0,.95,1,.05,te); c.mat('skirt',tex=p.save())
    c.part('skirt',loft([((0,.005,z(.08)),.126,.106),((0,.008,z(-.02)),.17,.143),((0,.01,z(-.2)),.222,.2),((0,.012,z(-.4)),.262,.25),((0,.012,z(-.58)),.292,.285)],64,wave=lambda t,v:.06*v*math.sin(t*10)),'skirt',[],weights=skirtw(J,z(.02),z(-.33),.93,.35))
    c.mat('sash',hexc(te)); sash(c,z(.05),z(.12),.128,.112,'sash',knot=False,fit=D)
    ks=list(R)
    for i in range(12):
        t=(i+.5)/12*2*math.pi; x,y=math.sin(t),-math.cos(t); P=[(x*.142,.006+y*.124,z(.075)),(x*.2,.008+y*.18,z(-.06)),(x*.245,.01+y*.225,z(-.22)),(x*.28,.012+y*.262,z(-.38-.05*(i%3)))]
        b=dyn(c,f'rb{i}','hips',P); c.part('rb',ribbon(curve(P,8),.034,.006,side=(-y,x,0)),ks[i%5],b,p=4)
    c.mat('trouser',hexc(dk)); pair(c,'leg',sculpt(s_leg(J,.9,.01).keep(plane((0,0,1),J['hipj']-.09),.01),(.0,-.14,.1),(.25,.14,J['hipj']+.05),.0085),'trouser',['hips','thigh_L','shin_L'],tris=1400,smooth=1,p=6)
    boots(c,boottex('tselmeg_boot','#2a1d4a','#27b0a6','#e0a83c','#150d28'),top=.41,k=.92)
    # drum (left) faces along the arm, beater (right) forward
    W=J['W'];g=W+AD*.058*.9; ce=g+AD*.075; q=Paint('drum',1024,1024,'#e9d7ae')
    q.blob(.5,.5,.5,.5,'#7a2f1c'); q.blob(.5,.5,.44,.44,'#ecdcb6'); q.blob(.5,.5,.38,.38,'#1c8a94',.0)
    q.line([(.5+.4*math.cos(i/40*6.283),.5+.4*math.sin(i/40*6.283)) for i in range(41)],10,'#7a2f1c'); q.ulzii(.5,.5,.2,1,'#a3222a',18)
    for i in range(12): t=i/12*6.283; q.blob(.5+.33*math.cos(t),.5+.33*math.sin(t),.022,.022,'#1c6f8a')
    c.mat('drum',tex=q.save()); R0=.19; sd,fr,d=frame(AD)
    c.part('dframe',loft([(ce-AD*.035,R0,R0),(ce+AD*.035,R0,R0)],36,lip=.014),'r0',['hand_L']); 
    for off in(.034,-.0):
        V=[ce+AD*off]+[ce+AD*off+(-sd*math.sin(t)+fr*math.cos(t))*(R0-.004) for t in np.linspace(0,2*math.pi,37)[:-1]]; UV=np.array([(.5,.5)]+[(.5+.5*math.sin(t),.5+.5*math.cos(t)) for t in np.linspace(0,2*math.pi,37)[:-1]]); F=[(0,i+1,(i+1)%36+1) for i in range(36)]
        n=np.cross(V[2]-V[0],V[1]-V[0]); F=F if n@AD<0 else [tuple(reversed(x)) for x in F]
        if off>0: c.part('dskin',(np.array(V),F,UV),'drum',['hand_L'],ao=False)
    c.part('dgrip',tube([g+A(0,.18,0)+AD*.05,g+A(0,-.18,0)+AD*.05],.011,8),'bone',['hand_L'])
    g=(W+AD*.058*.9)*A(-1,1,1); c.part('beat',tube([g+A(0,.06,0),g+A(0,-.2,0)],.011,8),'bone',['hand_R']); c.part('bh',sculpt(S().add(ell(tuple(g+A(0,-.23,0)),(.035,.05,.035))),g+A(-.05,-.3,-.05),g+A(.05,-.17,.05),.006),'r0',['hand_R'],tris=400)
    return c

# ================= МАНГАС — the many-headed demon =================
def mangas():
    c=Char('mangas'); skeleton(c,leg=1.06,sw=.345,hip=.15,arm=1.32,torso=1.22,head=1.3); J=c.J;z=J['z'];M=1.95;h=J['head'];k=J['hs']
    sk,dk,em='#5a3a4e','#2a1a28','#ff7a1a'; f=Face('mangas_face',sk); f.B(0,.1,.09,.035,dk,.9); f.eyes(glow='#ffd23a',h=.009,lash=12,tilt=.01,lid=dk,w=.022); f.brows('#1a0e16',24,-.004,.124,.008)
    f.P([(-.036,.044),(0,.05),(.036,.044),(.03,.014),(0,.004),(-.03,.014)],'#180508'); f.L([(-.036,.044),(0,.05),(.036,.044)],8,dk)
    for i in range(7): x=-.027+i*.009; f.P([(x-.004,.045),(x+.004,.045),(x,.031)],'#efe0bc',1,False); f.P([(x-.004,.013),(x+.004,.013),(x,.024)],'#efe0bc',1,False)
    for g in(1,-1): f.B(g*.0085,.0625,.007,.004,'#180508',1); f.L([(g*.02,.075),(g*.042,.06),(g*.05,.035)],8,dk,.8)
    f.L([(0,.2),(.004,.17),(-.003,.15),(0,.135)],7,em); tex=f.save()
    c.mat('face',tex=tex); c.mat('skin',hexc(sk)); c.mat('dark',hexc(dk)); c.mat('horn',hexc('#bda674'),gloss=.12); c.mat('hair',hexc('#170d14')); c.mat('ember',hexc(em),emit=1.6,outline=0); c.mat('gold',hexc('#b9812e'),gloss=.9); c.mat('red',hexc('#8d1a22'))
    J2=dict(J); hs=[]
    def onehead(cx,cy,cz,kk,tilt,bones,tag):
        J3=dict(J);J3['head']=0;J3['hs']=kk; b=head_sdf(J3,jaw=1.3,nose=1.6,brow=1.7); V,F=sculpt(b,(-.15*kk,-.16*kk,-.09),(.15*kk,.15*kk,.26*kk),.0058*kk/1.0); R=rotm(ry=tilt,rx=8); cc=A(cx,cy,cz)
        uvf=uv_planar(FX0*kk,FX1*kk,FZ0*kk,FZ1*kk,ymax=0.); q=c.part('head'+tag,(V,F),'face',bones,uv=uvf,tris=6500,smooth=1,weights=lambda co:{bones[0]:1.})
        me=q.data; co=np.empty(len(me.vertices)*3,np.float32); me.vertices.foreach_get('co',co); me.vertices.foreach_set('co',((co.reshape(-1,3)@R.T)+cc).ravel()); me.update()
        X=lambda *p:A(*p)*kk@R.T+cc
        for s in(1,-1):
            H=curve([X(s*.055,-.03,.2),X(s*.13,-.05,.25),X(s*.175,-.1,.33),X(s*.14,-.15,.42)],14); c.part('horn',tube(H,lambda t:(.03*(1-t)**.8+.004)*kk,12),'horn',[bones[0]])
            for t in(.12,.26,.4): i=int(t*14); r=(.03*(1-t)**.8+.008)*kk; c.part('hr',tube([H[i],H[i+1]],lambda q:r,12),'gold' if t<.2 else 'horn',[bones[0]])
            T=curve([X(s*.028,-.092,.022),X(s*.037,-.118,.036),X(s*.04,-.12,.075)],7); c.part('tusk',tube(T,lambda t:(.009*(1-t)+.0015)*kk,8),'horn',[bones[0]])
        m=S()
        for i in range(13):
            a=(i-6)/6*2.1; m.add(cap(X(math.sin(a)*.07,.03+.05*math.cos(a),.17),X(math.sin(a)*.12,.12+.07*math.cos(a),.02+.05*math.cos(i*2.3)),.03*kk,.008*kk),.012)
        m.add(ell(tuple(X(0,.03,.17)),(.088*kk,.09*kk,.075*kk)),.03); lo,hi=X(0,0,0)-.36*kk,X(0,0,0)+.36*kk; c.part('mane',sculpt(m,lo,hi,.0095*kk),'hair',[bones[0]],tris=2600)
    onehead(0,-.03,h,k,0,['head'],'0')
    c.bone('dyn_hL_0',(.17,.02,z(.5)),(.27,-.02,z(.66)),'chest'); c.bone('dyn_hR_0',(-.17,.02,z(.5)),(-.27,-.02,z(.66)),'chest')
    onehead(.265,.0,z(.585),.86,24,['dyn_hL_0'],'L'); onehead(-.265,.0,z(.585),.86,-24,['dyn_hR_0'],'R')
    T=s_torso(J,M,belly=.7,chestw=1.35); s_abs(T,J); T.add(ell((0,.09,z(.42)),(.24,.13,.16)),.08); T.mir(lambda s:cap((s*.12,.02,z(.45)),(s*.27,.0,z(.6)),.085,.07),.05); T.add(cap((0,.02,z(.45)),(0,-.02,h+.02),.09,.075),.05)
    c.part('torso',sculpt(T,(-.52,-.34,z(-.2)),(.52,.36,h+.1),.012),'skin',['hips','spine','chest','neck','shoulder_L','shoulder_R'],tris=8000,smooth=1,cav=True)
    rng=np.random.default_rng(4)
    for i in range(9):    # ember cracks hugging the sculpt
        x0,zz=(-.16+.04*i),(.36-.05*(i%4)); P=[]
        x,y=x0,zz
        for j in range(6): 
            q=np.array([[x,-.5,z(y)]],np.float32); 
            for _ in range(60): q[0,1]+=max(0.,.9*float(T(q)[0]))
            P.append(q[0]+A(0,-.002,0)); x+=rng.normal(0,.022); y-=.03
        c.part('crack',tube(P,lambda t:.0085*math.sin(.15+t*2.85)+.001,6),'ember',['hips','spine','chest'],ao=False)
    pair(c,'arm',sculpt(s_arm(J,M*.96),(.1,-.2,J['W'][2]-.09),(J['W'][0]+.14,.2,J['S'][2]+.2),.011),'skin',['shoulder_L','upperarm_L','forearm_L'],tris=3000,smooth=1,cav=True)
    pair(c,'fist',sculpt(s_fist(J,1.9,1),J['W']-A(.16,.16,.34),J['W']+A(.32,.16,.14),.009),'dark',['hand_L'],tris=2400,smooth=1,cav=True)
    e,w=J['E'],J['W']
    for t in(.62,.9): q=e*(1-t)+w*t; r=.105-.035*t; pair(c,'ring',loft([(q-AD*.02,r,r),(q-AD*.01,r+.012,r+.012),(q+AD*.01,r+.012,r+.012),(q+AD*.02,r,r)],22),'gold',['forearm_L'])
    for i in range(4): q=J['S']*(1-i*.16)+J['E']*i*.16+A(.03,0,.085); pair(c,'spk',tube([q,q+A(.05,.0,.09-.012*i)],lambda t:.024*(1-t)+.002,8),'horn',['upperarm_L'] if i else ['shoulder_L','upperarm_L'])
    pair(c,'leg',sculpt(s_leg(J,1.7),(-.02,-.22,.06),(.4,.22,J['hipj']+.1),.0115),'skin',['hips','thigh_L','shin_L'],tris=2600,smooth=1,cav=True,p=6)
    a=J['AN'];x=a[0]; b=S().add(cap((x,.06,.05),(x,-.1,.055),.06,.07)).add(cap(a+A(0,0,-.02),a+A(0,0,.1),.07,.075),.04)
    for dx in(-.05,0,.05): b.add(cap((x+dx,-.12,.045),(x+dx*1.4,-.21,.03),.034,.028),.015).add(cap((x+dx*1.4,-.21,.035),(x+dx*1.5,-.28,.012),.02,.003),.005)
    pair(c,'foot',sculpt(b.keep(plane((0,0,-1),0),.004),(x-.13,-.31,-.01),(x+.14,.14,.26),.0095),'dark',['foot_L','shin_L'],tris=1800,smooth=1,weights=lambda co:{'shin_L':(t:=np.clip((co[:,2]-.08)/.08,0,1)),'foot_L':1-t})
    # loincloth + skull belt
    p=Paint('mangas_cloth',2048,1024,'#8d1a22'); p.rect(0,.82,1,.18,'#1a0e16'); p.meander(0,1,.85,.09,24,'#d89a35',7)
    for i in range(8): p.ugalz((i+.5)/8,.45,.14,.35,'#d89a35',8)
    c.mat('cloth',tex=p.save()); V,F,U=loft([((0,.0,z(.02)),.235,.2),((0,.005,z(-.1)),.27,.235),((0,.01,z(-.26)),.29,.27),((0,.01,z(-.4)),.3,.3)],64,wave=lambda t,v:.05*v*math.sin(t*9)); keep=[q for q in F if min(abs(np.mean([U[i][0] for i in q])-g) for g in(.27,.73))>.07]
    c.part('cloth',(V,keep,U),'cloth',[],weights=skirtw(J,z(-.02),z(-.3),.8))
    c.part('belt',loft([((0,.0,z(-.03)),.25,.215),((0,.0,z(-.02)),.262,.227),((0,.0,z(.045)),.255,.222),((0,.0,z(.055)),.24,.207)],40),'gold',['hips'])
    for i in range(7):
        t=(i-3)*.42; q=(math.sin(t)*.268,-math.cos(t)*.24,z(.0)); c.part('sk',sculpt(S().add(ell(q,(.036,.032,.04))).add(ell((q[0],q[1]-.004,q[2]-.036),(.024,.024,.02)),.012).mir(lambda s:ell((q[0]+s*.014*math.cos(t),q[1]-.03*math.cos(t)+.0*s,q[2]),(.01,.016,.011)),.003,'cut'),A(*q)-.075,A(*q)+.075,.006),'horn',['hips'],tris=450)
    return c

# ================= ДОЛГОР — the grandmother =================
def dolgor():
    c=Char('dolgor'); skeleton(c,leg=.86,sw=.17,hip=.1,arm=.9,torso=.92,head=1.0); J=c.J;z=J['z'];M=.95;h=J['head']
    skin='#d29a72'; f=Face('dolgor_face',skin); f.blush('#c4553f',.5); f.eyes('#2e1c12',h=.0056,lash=7,tilt=-.003,w=.0185); f.brows('#b9b2aa',11,-.001,.1275); f.nose_mouth('#a9614f',w=.017,shade='#9a5f45',smirk=.0025)
    ln='#8f5438'
    for g in(1,-1):
        for i,(a,b_) in enumerate(((.112,.118),(.1035,.105),(.095,.091))): f.L([(g*.058,.1015),(g*.066,(a+.1015)/2),(g*.073,b_)],4,ln,.8)
        f.L([(g*.0215,.064),(g*.032,.05),(g*.034,.034)],5,ln,.85); f.L([(g*.018,.0905),(g*.033,.0865),(g*.046,.0905)],4,ln,.7); f.L([(g*.04,.045),(g*.047,.03),(g*.043,.014)],4,ln,.6); f.L([(g*.024,.022),(g*.021,.008)],4,ln,.6)
    for y,w in((.148,.03),(.158,.036),(.168,.03)): f.L([(-w,y),(0,y+.0035),(w,y)],4,ln,.7)
    for i in(-2,-1,0,1,2): f.L([(i*.0062,.047),(i*.0058,.0435)],3,ln,.55)
    add_head(c,f.save(),jaw=.98,fem=1,nose=.98,brow=.8)
    pl,dk,gold,te='#7b2f45','#3f1626','#d8a640','#2a7f86'
    c.mat('skin',hexc(skin)); c.mat('hair',hexc('#d9d6d2')); c.mat('gold',hexc(gold),gloss=.6); c.mat('fur',hexc('#e9dcc4')); c.mat('bone',hexc('#efe4c8')); c.mat('tea',hexc('#d9a878'))
    hairline(c,J,.014,front=.172,back=-.03,side=.115,extra=lambda b:b.add(ell((0,.105,h+.135),(.045,.04,.045)),.015))
    p=Paint('dolgor_scarf',1024,512,'#1d5fae'); p.rect(0,0,1,.16,'#123f7c'); p.meander(0,1,.03,.1,18,'#d8e6f4',5)
    for i in range(9): p.ulzii((i+.5)/9,.5,.12,.5,'#5b93d6',6)
    c.mat('scarf',tex=p.save()); H=lambda r,y,zz:((0,y,h+zz),r,r*1.13)
    c.part('scarf',loft([H(.104,.012,.15),H(.108,.016,.18),H(.098,.02,.22),H(.07,.024,.252),H(.02,.026,.27)],32,closed=(False,True)),'scarf',['head'])
    c.part('skn',sculpt(S().add(ell((0,.125,h+.145),(.03,.024,.026))).add(cap((.01,.135,h+.14),(.045,.155,h+.06),.02,.03),.012).add(cap((-.01,.135,h+.14),(-.04,.16,h+.05),.02,.028),.012),(-.09,.08,h),(.09,.21,h+.2),.006),'scarf',['head'],tris=700)
    T=s_torso(J,M,fem=1,belly=.55); D=T.grow(.02); D.keep(plane((0,0,1),z(.54)),.004); D.keep(plane((0,0,-1),-z(.03)),.004)
    p=Paint('dolgor_deel',2048,1024,pl); y0,y1=z(-.05),z(.56); v=lambda t:(z(t)-y0)/(y1-y0)
    for i in range(13):
        for j in range(4): p.ugalz((i+.5*(j%2))/12,.2+j*.2,.045,.5,'#96465c',5)
    fl=[(.5,v(.53)),(.53,v(.47)),(.6,v(.40)),(.66,v(.37)),(.73,v(.36))]
    for w,cc in((86,dk),(58,te),(34,gold),(18,te)): p.line(p.smooth(fl),w,cc)
    p.rect(0,v(.475),1,1,te); p.rect(0,v(.468),1,.012,gold); c.mat('deel',tex=p.save())
    c.part('deel',sculpt(D,(-.32,-.27,z(-.04)),(.32,.25,z(.57)),.0078),'deel',['hips','spine','chest','shoulder_L','shoulder_R'],uv=uv_cyl((0,0,y0),(0,0,y1)),tris=5000,smooth=1)
    c.part('collar',loft([((0,.012,z(.52)),.07,.07),((0,.008,z(.55)),.061,.061),((0,.004,z(.578)),.063,.063)],28),'gold',['chest','neck'])
    a,w=J['S'],J['W']; s=Paint('dolgor_sleeve',1024,1024,pl)
    for i in range(4):
        for j in range(3): s.ugalz((i+.5*(j%2)+.25)/4,.16+j*.2,.07,.6,'#96465c',6)
    s.rect(0,.76,1,.24,te); s.meander(0,1,.80,.1,12,gold,6); s.rect(0,.745,1,.016,gold); s.rect(0,.95,1,.05,'#e9dcc4'); c.mat('sleeve',tex=s.save())
    pair(c,'sleeve',sculpt(s_arm(J,M*.98,.018).keep(plane(AD,float(w@AD)-.005),.004),(.08,-.12,w[2]-.07),(w[0]+.1,.12,a[2]+.11),.0072),'sleeve',['shoulder_L','upperarm_L','forearm_L'],uv=lambda s:uv_cyl(a*A(s,1,1),w*A(s,1,1)),tris=2400,smooth=1)
    pair(c,'fist',sculpt(s_fist(J,.9),J['W']-A(.08,.08,.14),J['W']+A(.13,.08,.06),.005),'skin',['hand_L'],tris=1200,smooth=1)
    p=Paint('dolgor_skirt',2048,1024,pl)
    for i in range(13):
        for j in range(3): p.ugalz((i+.5*(j%2))/12,.25+j*.19,.045,.5,'#96465c',5)
    p.rect(0,.80,1,.2,te); p.meander(0,1,.84,.08,34,gold,6); p.rect(0,.785,1,.014,gold); c.mat('skirt',tex=p.save())
    c.part('skirt',loft([((0,-.005,z(.07)),.168,.158),((0,.0,z(-.04)),.205,.19),((0,.005,z(-.2)),.238,.225),((0,.01,z(-.42)),.262,.255),((0,.01,z(-.62)),.285,.28)],64,wave=lambda t,v:.05*v*math.sin(t*10)),'skirt',[],weights=skirtw(J,z(.0),z(-.24),.96,.75))
    c.mat('sash',hexc('#e08a2c')); sash(c,z(.04),z(.125),.165,.155,'sash',tl=.3,fit=D)
    boots(c,boottex('dolgor_boot','#5a3a28','#d8a640','#7b2f45','#2e1c14'),top=.34,k=.9)
    # tea bowl in the left hand
    W=J['W'];g=W+AD*.06; c.part('bowl',loft([(g+A(0,-.045,0),.028,.028),(g+A(0,-.06,0),.055,.055),(g+A(0,-.105,0),.078,.078)],24,closed=(True,False),ref=(0,0,1)),'bone',['hand_L']); c.part('t',loft([(g+A(0,-.086,0),.068,.068),(g+A(0,-.09,0),.068,.068)],24,closed=(True,True),lip=0,ref=(0,0,1)),'tea',['hand_L'],ao=False)
    return c

# ================= ТЭМҮҮЛЭН — the boy who rides Salkhi =================
def boy():
    c=Char('boy'); skeleton(c,leg=.66,sw=.122,hip=.068,arm=.68,torso=.70,head=.95); J=c.J;z=J['z'];M=.62;h=J['head']
    skin='#d79a6c'; f=Face('boy_face',skin); f.blush('#d8503c',.75); f.eyes('#3a2212',tilt=.001,h=.0125,lash=9,w=.0225); f.brows('#1a110e',11,.003,.1315); f.nose_mouth('#b8584a',w=.017,shade='#a9694c')
    for g in(1,-1):
        for x,y in((.044,.077),(.052,.083),(.058,.074)): f.B(g*x,y,.0016,.0016,'#a85a3a',.8,False)
    f.L([(-.03,.055),(-.052,.05)],7,'#f2ead8'); f.L([(-.034,.061),(-.05,.042)],7,'#f2ead8')      # a plaster on his cheek
    add_head(c,f.save(),jaw=1.0,fem=1,nose=.72,brow=.5); bl,ye='#2468c8','#f2c230'
    c.mat('skin',hexc(skin)); c.mat('hair',hexc('#17100e')); c.mat('red',hexc('#cf2f2c')); c.mat('gold',hexc('#e8b64c'),gloss=.7); c.mat('white',hexc('#f6f0e2'))
    hairline(c,J,.010,front=.160,back=.01,side=.10); k=J['hs']
    # soft jockey cap with a peak and a star
    H=S().add(ell((0,.008,h+.158*k),(.099*k,.114*k,.098*k))).keep(plane((0,-.12,-1),-(h+.145*k)),.006); p=Paint('boy_cap',1024,512,bl)
    for i in range(8): p.poly([(i/8,0),((i+.5)/8,0),((i+.25)/8,1)],ye)
    c.mat('hat',tex=p.save()); c.part('cap',sculpt(H,(-.13,-.14,h+.1),(.13,.15,h+.29),.006),'hat',['head'],uv=uv_cyl((0,.008,h+.12),(0,.008,h+.26)),tris=1300,smooth=1)
    c.part('peak',ribbon([(x,-.100*k-.052*math.cos(x*13),h+.150*k-.018*math.cos(x*13)) for x in np.linspace(-.082,.082,11)],.075,.010,side=(0,-1,-.28)),'red',['head']); c.part('btn',sculpt(S().add(ell((0,.008,h+.256*k),(.014,.014,.010))),(-.03,-.03,h+.21),(.03,.05,h+.28),.004),'red',['head'],tris=120)
    # racing silks
    T=s_torso(J,M); D=T.grow(.022); D.keep(plane((0,0,1),z(.515)),.006); D.keep(plane((0,0,-1),-z(-.06)),.004); D.add(ell((0,0,z(.05)),(.115,.095,.05)),.03)
    p=Paint('boy_silk',2048,1024,bl)
    for i in range(12): p.poly([(i/12,1),((i+.5)/12,1),((i+.5)/12,.0),(i/12,.0)],ye,.0 if i%2 else 1)
    p.blob(.5,.52,.085,.21,'#f6f0e2',1,False); p.line([(.478,.63),(.478,.42)],26,'#cf2f2c'); p.line([(.462,.60),(.478,.63)],20,'#cf2f2c'); [p.blob(.522,q,.017,.05,'#cf2f2c',1,False) for q in(.575,.47)]; [p.blob(.522,q,.008,.022,'#f6f0e2',1,False) for q in(.575,.47)]; p.rect(0,.94,1,.06,'#cf2f2c')
    c.mat('deel',tex=p.save()); c.part('silk',sculpt(D,(-.2,-.17,z(-.1)),(.2,.17,z(.56)),.0065),'deel',['hips','spine','chest','shoulder_L','shoulder_R'],uv=uv_cyl((0,0,z(-.06)),(0,0,z(.52))),tris=3600,smooth=1)
    c.part('collar',loft([((0,.010,z(.49)),.056,.056),((0,.006,z(.535)),.050,.050)],24),'red',['chest','neck']); sash(c,z(-.03),z(.045),.112,.092,'red',tl=.26)
    a,e,w=J['S'],J['E'],J['W']; q=Paint('boy_sleeve',512,512,ye); q.rect(0,.0,1,.16,'#cf2f2c')
    for i in range(3): q.rect(0,.28+i*.24,1,.10,bl)
    c.mat('sleeve',tex=q.save()); pair(c,'sleeve',sculpt(s_arm(J,M*1.0,.016).keep(plane(AD,float(w@AD)-.008),.004),(.04,-.1,w[2]-.05),(w[0]+.08,.1,a[2]+.1),.006),'sleeve',['shoulder_L','upperarm_L','forearm_L'],uv=lambda s:uv_cyl(w*A(s,1,1),a*A(s,1,1)),tris=1500,smooth=1)
    pair(c,'fist',sculpt(s_fist(J,.72),w-A(.08,.08,.12),w+A(.11,.08,.06),.0045),'skin',['hand_L'],tris=900,smooth=1,cav=True)
    c.mat('trouser',hexc('#f2ead8')); pair(c,'leg',sculpt(s_leg(J,.66,.014).add(ell((.045,.01,J['hipj']+.03),(.085,.085,.075)),.03),(-.02,-.13,.06),(.19,.13,J['hipj']+.12),.007),'trouser',['hips','thigh_L','shin_L'],tris=1500,smooth=1,p=6)
    boots(c,boottex('boy_boot','#7a3520','#f2c230','#2468c8','#4a1f12'),top=.27,k=.74)
    return c

ALL=dict(dolgor=dolgor,khuder=khuder,nomin=nomin,tomor=tomor,tselmeg=tselmeg,mangas=mangas,boy=boy)
