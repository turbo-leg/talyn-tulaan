"""Erkhem, the wrestler who is next in line. An old wrestling dress: a tight jacket of dark blue leather with rows of brass studs, open in front,
wide white trousers in heavy boots, and round his neck a ring of silk strips, one for every bout he has won.
model: erkhem()   clips: fight() for the combat, people() for standing, talking, sitting, winning and losing.
js/erkhem.js puts his hands exactly on whoever he holds; the clips bring them close."""
import bpy, math, numpy as np
from chars import *
import shade
shade.KIND.update(jacket='leather',stud='metal',brass='metal',belt='leather',wrap='leather',bansal='cloth',s0='cloth',s1='cloth',s2='cloth',s3='cloth',s4='cloth',cord='rope')
HK=1.10                                 # size of his hands
SILK=('#c8262f','#2f6fd0','#f0b429','#2c9a58','#f3ead8')     # red, blue, yellow, green, white

def s_hand(J,k=1):
    """an open hand, half closed round something that is not there yet"""
    W=J['W']; o=np.array((.694,0,.72)); b=S(); n=lambda p:tuple(map(float,p)); base=W+AD*.074*k
    b.add(cap(n(W-AD*.03),n(W+AD*.03*k),.030*k,.035*k)); b.add(box(n(W+AD*.050*k),(.019*k,.043*k,.040*k),.014,rotm(ry=46)),.02)
    for i,(y,l) in enumerate(((-.034,.92),(-.0115,1.04),(.0115,1.0),(.033,.84))):
        y*=k; l*=k; p=base+A(0,y,0)-o*.004*k; q=p+AD*.036*l-o*.010*l+A(0,y*.16,0); r=q+AD*.016*l-o*.024*l+A(0,y*.05,0); t=r-AD*.002*l-o*.021*l
        b.add(cap(n(p),n(q),.0128*k,.0116*k),.008); b.add(cap(n(q),n(r),.0116*k,.0108*k),.004); b.add(cap(n(r),n(t),.0108*k,.0092*k),.004)
    p=W+AD*.026*k+A(0,-.030*k,0)-o*.006*k; q=p+AD*.022*k+A(0,-.032*k,0)-o*.014*k; r=q+AD*.024*k+A(0,-.004*k,0)-o*.018*k
    b.add(cap(n(p),n(q),.0185*k,.0148*k),.014); b.add(cap(n(q),n(r),.0145*k,.0112*k),.005); return b

def erkhem():
    c=Char('erkhem'); skeleton(c,leg=1.035,sw=.226,hip=.104,arm=1.10,torso=1.0,head=.965); J=c.J; z=J['z']; M=1.24; h=J['head']; k=J['hs']
    skin='#b8744a'; ln='#7c4128'; dkl='#5b2c1b'
    # ---- the face: a nose that has been broken twice, a scar through the left eyebrow, cheeks you could cut leather on
    f=Face('erkhem_face',skin); f.B(0,.018,.058,.040,'#46302a',.62); f.B(0,.051,.030,.010,'#46302a',.55); f.B(.052,.032,.020,.030,'#46302a',.40); f.B(-.052,.032,.020,.030,'#46302a',.40); f.blush('#a34a2c',.30)
    f.eyes('#2a1b12',h=.0056,lash=11,tilt=.0022,w=.0198,lid='#5e3122'); f.brows('#150e0c',18,.0022,.1238,.0056); f.nose_mouth('#8f4f3c',w=.0196,shade='#7c3f2a')
    for g in(1,-1):
        f.L([(g*.071,.088),(g*.062,.070),(g*.050,.056)],7,dkl,.50); f.L([(g*.0215,.064),(g*.032,.050),(g*.033,.036)],5,dkl,.72)      # the cheek falls in under the bone
        f.L([(g*.018,.0945),(g*.030,.0895),(g*.044,.0915)],4,dkl,.55); f.L([(g*.058,.1015),(g*.067,.1055)],3,ln,.7); f.L([(g*.058,.0985),(g*.066,.0965)],3,ln,.6)
    f.L([(-.0050,.119),(-.0040,.131)],5,dkl,.8); f.L([(.0050,.120),(.0044,.129)],4,dkl,.65); f.L([(-.030,.148),(0,.1505),(.030,.148)],3,ln,.4)
    f.L([(.0015,.108),(.0062,.098),(.0060,.092),(.0008,.083),(-.0022,.072)],6,dkl,.75); f.L([(-.0060,.106),(-.0020,.097),(-.0028,.091),(-.0090,.081)],4,ln,.6); f.L([(-.006,.0945),(.007,.0965)],4,dkl,.55)      # where it was broken
    f.L([(.0345,.144),(.0385,.130),(.0400,.117)],19,skin); f.L([(.0335,.147),(.0385,.130),(.0405,.115)],6,'#e8b594',1); f.L([(.0430,.096),(.0445,.084)],6,'#e8b594',.95)    # and the scar
    f.L([(-.012,.012),(.012,.012)],3,dkl,.4)
    F=f.save(); c.mat('face',tex=F)
    # the head itself: a wide jaw, a heavy brow, ears that have been under many elbows
    q=k; b=head_sdf(J,jaw=1.06,nose=1.10,brow=1.35); P_=lambda x,y,zz:(x*q,y*q-.005,h+zz*q)
    b.add(ell(P_(.0040,-.1125,.0935),(.0085*q,.0095*q,.0105*q)),.006); b.add(ell(P_(-.0025,-.1160,.0715),(.0125*q,.0105*q,.0095*q)),.006)
    b.mir(lambda s:ell(P_(s*.0855,.016,.100),(.0110*q,.021*q,.026*q),rotm(rx=14)),.006); b.mir(lambda s:ell(P_(s*.0525,-.060,.082),(.020*q,.022*q,.012*q)),.012)
    b.mir(lambda s:cap(P_(s*.030,.055,.050),P_(s*.075,.028,-.075),.034*q,.030*q),.03)     # a neck to hold on to
    V,Fc=sculpt(b,(-.13*q,-.15*q,h-.09),(.13*q,.14*q,h+.25*q),.0048)
    c.part('head',(V,Fc),'face',['chest','neck','head'],uv=uv_planar(FX0*q,FX1*q,h+FZ0*q,h+FZ1*q,ymax=.0),tris=9000,smooth=1,weights=lambda co:{'head':(t:=np.clip((co[:,2]-(h-.03))/.05,0,1)),'neck':1-t})
    c.mat('skin',hexc(skin)); c.mat('hair',hexc('#17110f')); c.mat('crop',hexc('#33241d')); c.mat('brass',hexc('#c9912f'),gloss=.8); c.mat('cord',hexc('#2f6fd0'))
    # cropped close, and on the crown the short knot, bound twice and cut off square
    hairline(c,J,.0052,front=.176,back=.012,side=.128,mat='crop')
    top=[A(0,.030,h+.218*k),A(0,.046,h+.252*k),A(0,.066,h+.283*k),A(0,.092,h+.306*k)]; b=dyn(c,'knot','head',top)
    hb=S().add(cap(tuple(top[0]),tuple(top[1]),.026,.016)); 
    for i in range(7): t=i/7*2*math.pi; d=A(math.cos(t),0,math.sin(t))*.6; hb.add(cap(tuple(top[1]),tuple(top[3]+d*.026+A(0,.004*(i%3),.004*(i%2))),.0125,.0095),.006)
    c.part('knot',sculpt(hb,(-.06,-.02,h+.18),(.06,.14,h+.36),.0045),'hair',['head']+b,tris=900,smooth=1,p=5)
    for t in(.34,.60): e=top[0]*(1-t)+top[1]*t+A(0,.0,.004); d=(top[1]-top[0]); d/=np.linalg.norm(d); c.part('tie',loft([(e-d*.007,.0238,.0238),(e+d*.007,.0222,.0222)],16),'cord',['head'])
    # ---- the body
    T=s_torso(J,M,chestw=1.08); s_abs(T,J)
    T0=s_torso(J,M*.98,chestw=1.0); T0.add(ell((0,-.030,z(.36)),(.185,.098,.125)),.07); T0.add(ell((0,-.018,z(.20)),(.150,.104,.150)),.07)        # leather does not follow every muscle
    T.mir(lambda s:ell((s*.083,-.108,z(.345)),(.0065,.006,.0065)),.004); T.mir(lambda s:cap((s*.060,-.090,z(.02)),(s*.122,-.050,z(.10)),.020,.012),.03)
    c.part('torso',sculpt(T,(-.38,-.27,z(-.16)),(.38,.26,z(.6)),.0082),'skin',['hips','spine','chest','neck','shoulder_L','shoulder_R'],tris=6000,smooth=1,cav=True)
    a,e,w=J['S'],J['E'],J['W']; Ar=s_arm(J,1.10); Ar.add(ell(tuple(a+A(.018,-.004,.004)),(.066,.070,.064),rotm(ry=-20)),.02); Ar.add(ell(tuple(e*.80+w*.20+A(.010,-.014,.004)),(.052,.044,.082),rotm(ry=-46)),.012)
    pair(c,'arm',sculpt(Ar,(.10,-.17,w[2]-.04),(w[0]+.06,.17,a[2]+.14),.0072),'skin',['shoulder_L','upperarm_L','forearm_L'],tris=3000,smooth=1,cav=True)
    pair(c,'hand',sculpt(s_hand(J,HK),w-A(.10,.12,.17),w+A(.15,.10,.08),.0045),'skin',['hand_L'],tris=2000,smooth=1,cav=True)
    for t0,t1,r0,r1 in((.46,.97,.0590,.0400),):      # leather wound round both wrists
        c.mat('wrap',hexc('#4a2c1c')); P=[]
        for t in np.linspace(t0,t1,9): qq=e*(1-t)+w*t; r=r0+(r1-r0)*(t-t0)/(t1-t0)+.0022*math.cos(t*60); P.append((tuple(qq),r,r*.97))
        pair(c,'wrap',loft(P,22,lip=.006),'wrap',['forearm_L'],p=6)
        c.part('wl',loft([(tuple(e*.40+w*.60-AD*.006),.0592,.0575),(tuple(e*.40+w*.60+AD*.006),.0585,.0568)],20),'cord',['forearm_L'])
        mR=A(-1,1,1); c.part('wr',loft([(tuple((e*.40+w*.60-AD*.006)*mR),.0592,.0575),(tuple((e*.40+w*.60+AD*.006)*mR),.0585,.0568)],20),'cord',['forearm_R'])
    # ---- the jacket: leather, no sleeves, tight as a drum, open on the chest because his kind of wrestling has nothing to hide there
    blue,deep,edge,gold='#1d3468','#101d3f','#7a2a22','#d9a441'
    Z=S().add(T.grow(.0095)).add(T0.grow(.0125),.02); Z.mir(lambda s:cap((s*.10,.012,z(.482)),(s*.232,.010,z(.478)),.050*1.12,.052),.03); Z.keep(plane((0,0,-1),-z(.055)),.005); Z.cut(cap((0,.0,z(.5)),(0,-.02,z(.72)),.088),.012); Z.keep(plane((0,0,1),z(.542)),.01)
    Z.mir(lambda s:cap((s*.275,.0,z(.33)),(s*.268,.0,z(.425)),.076,.062),.012,'cut')          # room for the arms
    gapw=lambda q_:.052+.075*np.clip((q_-z(.18))/.30,0,1)**1.2; front=lambda p:np.maximum(np.abs(p[:,0])-gapw(p[:,2]),p[:,1]-.0)
    Zf=Z.grow(0); Z.cut(front,.004); y0,y1=z(.02),z(.56); v=lambda t:(z(t)-y0)/(y1-y0)
    p=Paint('erkhem_jacket',2048,1024,blue); rng=np.random.default_rng(5)
    for _ in range(420): x,y=rng.random(2); p.line([(x,y),(x+.010*(rng.random()-.5),y+.05*rng.random())],2,('#2a4684','#172a57')[_%2],.5)
    for u0 in(0,1): # his back: the endless knot, worked in thread
        p.ugalz(u0,v(.40),.17,.42,gold,8); p.ugalz(u0,v(.29),.17,.42,gold,8,-1); p.ulzii(u0,v(.345),.13,.46,'#e9d3a0',8)
    for u0 in(.25,.75): p.ugalz(u0,v(.22),.10,.42,gold,6)
    p.rect(0,v(.085),1,.018,gold); p.rect(0,0,1,v(.085),deep)
    c.mat('jacket',tex=p.save()); c.part('jacket',sculpt(Z,(-.35,-.26,z(.03)),(.35,.25,z(.575)),.0074),'jacket',['spine','chest','shoulder_L','shoulder_R'],uv=uv_cyl((0,0,y0),(0,0,y1)),tris=5600,smooth=1)
    c.mat('trim',hexc(edge)); surf=lambda P,o,t=.001:drape(Zf,P,out=o,t=t)
    for s in(1,-1):
        E=drape(Zf,[(s*(gapw(z(t))+.004),-.5,z(t)) for t in np.linspace(.062,.505,16)],t=.0); c.part('edge',tube(curve(E,20),.0082,8,flat=.7),'trim',['spine','chest','shoulder_'+('L' if s>0 else 'R')])
        n_=np.array((.955,0,-.296)); u_=np.array((.296,0,.955)); C0=np.array((s*.214,.006,z(.408)))
        c.part('arm_',tube([C0+(np.array((0,-1.,0))*math.sin(t)*.078+u_*A(s,1,1)*math.cos(t)*(.096 if math.cos(t)>0 else .088))+n_*A(s,1,1)*(.016*math.cos(t)) for t in np.linspace(0,2*math.pi,29)],.0085,8,closed=(False,False),ref=(1,0,0)),'trim',['chest','shoulder_'+('L' if s>0 else 'R')])
    # rows of studs, each one hammered in by somebody who bet on him
    dome=[]; n_=8
    def stud(P,N,r=.0098):
        N=N/np.linalg.norm(N); u=np.cross(N,(0,0,1.) if abs(N[2])<.9 else (1.,0,0)); u/=np.linalg.norm(u); w_=np.cross(N,u); V=[]; F=[]
        for j,(rr,hh) in enumerate(((1,-.15),(.94,.32),(.62,.66))):
            for i in range(n_): t=i/n_*2*math.pi+j*.2; V.append(P+(u*math.cos(t)+w_*math.sin(t))*r*rr+N*r*hh)
        V.append(P+N*r*.78)
        for j in range(2):
            for i in range(n_): F.append((j*n_+i,j*n_+(i+1)%n_,(j+1)*n_+(i+1)%n_,(j+1)*n_+i))
        F+=[(2*n_+i,2*n_+(i+1)%n_,3*n_) for i in range(n_)]; dome.append((np.array(V),F))
    def nrm_(P): e_=.004; g=np.array([float(Zf(np.array([P+d],np.float32))[0]-Zf(np.array([P-d],np.float32))[0]) for d in np.eye(3)*e_]); return g/(np.linalg.norm(g) or np.nan)
    def put(P,o,r=.0098):
        Q=np.array(drape(Zf,[P],out=o,t=0,n=80)[0],float); N=nrm_(Q)
        if np.isfinite(N).all(): stud(Q,N,r)
    for s in(1,-1):
        for t in np.linspace(.10,.49,10): put((s*(gapw(z(t))+.026),-.5,z(t)),(0,-1,0))
        for t in np.linspace(.10,.30,5): put((s*(gapw(z(t))+.052),-.5,z(t+.02)),(0,-1,0),.0078)
        for t in(.13,.19,.25): put((s*.6,-.02,z(t)),(s,0,0)); put((s*.6,.045,z(t+.03)),(s,0,0),.0078)
        for y in(-.035,.0,.035): put((s*.180,y+.006,z(.80)),(0,0,1))
        for i,x in enumerate((.055,.105,.152)): put((s*x,.5,z(.485)-.006*i),(0,1,0)); put((s*x,.5,z(.115)),(0,1,0))
        for t in(.17,.24,.31,.38,.44): put((s*(.150+.008*(t>.3)),.5,z(t)),(0,1,0),.0086)
    V=[];Fs=[];o_=0
    for vv,ff in dome: V+=list(vv); Fs+=[tuple(i+o_ for i in q_) for q_ in ff]; o_+=len(vv)
    c.mat('stud',hexc('#dba63c'),gloss=.9); c.part('stud',(np.array(V),Fs),'stud',['spine','chest','shoulder_L','shoulder_R'],ao=False)
    # ---- the ring of silk: a leather collar, and a strip for each bout that somebody tied on him
    RG=[]; both=lambda p_:np.minimum(Zf(p_),T(p_))
    for t in np.linspace(0,2*math.pi,61):
        fr0=-math.cos(t); x_=math.sin(t)*.132; y_=.016+fr0*(.112 if fr0<0 else .104); q_=drape(both,[(x_,y_,z(.70))],out=(0,0,1),t=0,n=90)[0]; q_[2]=max(q_[2],z(.430)); N_=np.array([float(both(np.array([q_+d_],np.float32))[0]-both(np.array([q_-d_],np.float32))[0]) for d_ in np.eye(3)*.006]); N_/=np.linalg.norm(N_)+1e-9; RG.append(q_+N_*.012)
    RG=np.array(RG); RG=np.stack([np.convolve(np.r_[RG[-7:-1,i],RG[:,i],RG[1:7,i]],np.ones(7)/7,'same')[6:-6] for i in range(3)],1)
    def ringp(t,dr=0): x=(t/(2*math.pi)%1)*60; i=int(x); q=RG[i]*(1-x+i)+RG[i+1]*(x-i); return A(*q)+A(math.sin(t),-math.cos(t),0)*dr
    c.mat('belt',hexc('#5a2f1c')); c.part('ring',tube([ringp(t) for t in np.linspace(0,2*math.pi,49)],.0165,10,closed=(False,False),ref=(0,0,1)),'belt',['chest'])
    for i,cc in enumerate(SILK): c.mat(f's{i}',hexc(cc))
    N=22; SEQ=(0,2,1,4,3,0,1,2,3,4,1)
    for i in range(N):
        t=(i+.5)/N*2*math.pi; d=A(math.sin(t),-math.cos(t),0); p0=ringp(t,.012); L=.245+.045*math.sin(i*2.4)+(.03 if abs(math.sin(t))<.6 else -.03)
        sl=.34 if d[1]<0 else .30; q0=p0+A(0,0,.012); pts=[q0]; g_=Zf.grow(.024)
        for j in range(1,4):      # lies on the body under it, then hangs
            u=j/3*L; r=.030+u*sl*(.9-.35*j/3); qq=p0+d*r-A(0,0,u*.94); s_d=float(np.minimum(g_(np.array([qq],np.float32)),Ar.grow(.016)(np.array([qq*A(np.sign(qq[0]) or 1,1,1)],np.float32)))[0])
            if s_d<0: qq=qq+d*(-s_d)
            pts.append(qq)
        b=dyn(c,f'rb{i}','chest',[tuple(x) for x in pts]); sd=(math.cos(t),math.sin(t),0)
        c.part('silk',ribbon(curve(pts,9),lambda u:.036+.012*u,.0045,side=sd),f's{SEQ[i%11]}',b,p=4); c.part('silk',ribbon([ringp(t,-.004)+A(0,0,.018),ringp(t,.008)+A(0,0,.021),ringp(t,.021)+A(0,0,.006),ringp(t,.020)-A(0,0,.014)],.032,.005,side=sd),f's{SEQ[i%11]}',['chest'])
    # ---- belt with brass plates
    bz0,bz1=z(.020),z(.098); bx,by=.152,.128; c.part('sash',loft([((0,.002,bz0),bx+.006,by+.006),((0,.002,bz0*.75+bz1*.25),bx+.014,by+.014),((0,.002,(bz0+bz1)/2),bx+.014,by+.014),((0,.002,bz0*.25+bz1*.75),bx+.013,by+.013),((0,.002,bz1),bx+.003,by+.003)],44),'belt',['hips','spine'])
    zm=(bz0+bz1)/2
    c.part('bk',sculpt(S().add(box((0,.002-by-.020,zm),(.044,.010,.036),.010)).add(ell((0,.002-by-.030,zm),(.020,.008,.020)),.004),(-.06,-by-.05,zm-.05),(.06,-by+.01,zm+.05),.0045),'brass',['hips'],tris=420)
    for s in(1,-1):
        for t in(.62,1.10,1.62,2.15,2.65): d=A(s*math.sin(t),-math.cos(t),0); P0=A(s*math.sin(t)*(bx+.016),.002-math.cos(t)*(by+.016),zm); c.part('pl',sculpt(S().add(ell((0,0,0),(.017,.0065,.021))),(-.03,-.02,-.03),(.03,.02,.03),.005),'brass',['hips'],tris=90); ob=c.parts[-1]; ca,sa=d[0],-d[1]
        # placed below
    pl=[o for o in c.parts if o.name.startswith('pl') and not o.name.startswith('pla')]; i=0
    for s in(1,-1):
        for t in(.62,1.10,1.62,2.15,2.65):
            ob=pl[i]; i+=1; an=s*t
            for vv in ob.data.vertices: x,y,zz=vv.co; vv.co=(x*math.cos(an)-y*math.sin(an)+math.sin(an)*(bx+.016),x*math.sin(an)+y*math.cos(an)+.002-math.cos(an)*(by+.016),zz+zm)
    # ---- the white trousers: wide, gathered into the boots, worked with thread at the knee
    kn=J['K']; hj=J['HJ']; an_=J['AN']; p=Paint('erkhem_bansal',2048,2048,'#eee6d6'); x0,x1=-.36,.36; zz0,zz1=.36,z(.06); U=lambda x,zz:((x-x0)/(x1-x0),(zz-zz0)/(zz1-zz0))
    for _ in range(700): x,y=rng.random(2); p.line([(x,y),(x+.004*(rng.random()-.5),y+.02*rng.random())],2,('#ddd2bd','#f8f3e8')[_%2],.6)
    for s in(1,-1):
        for cc,wd in(('#1d3468',46),('#c8262f',22),('#e0a83c',8)): p.line(p.smooth([U(s*.168,.735),U(s*.120,.655),U(s*.060,.560)]),wd,cc,.95) if 0 else None
        cx=s*.150; u_,v_=U(cx,.600); p.ugalz(u_,v_,.085,1.0*(zz1-zz0)/(x1-x0),'#1d3468',20); p.ugalz(u_,v_-.012,.085,1.0*(zz1-zz0)/(x1-x0),'#1d3468',20,-1); u_,v_=U(cx,.595); p.ulzii(u_,v_,.046,(zz1-zz0)/(x1-x0),'#c8262f',14)
        for zz,cc,ww in((.735,'#1d3468',16),(.720,'#c8262f',8)): p.line([U(s*.01,zz),U(s*.33,zz)],ww,cc)
    c.mat('bansal',tex=p.save()); Q=T0.grow(.030); Q.keep(plane((0,0,1),z(.055)),.006)
    def leg(s): m_=A(s,1,1); return [cap(tuple(hj*m_+A(s*.024,-.002,-.03)),tuple(kn*m_+A(s*.030,-.004,.075)),.122,.136),cap(tuple(kn*m_+A(s*.030,-.004,.05)),tuple(kn*m_+A(s*.024,.004,.052)),.136,.126)]
    for s in(1,-1):
        for g in leg(s): Q.add(g,.03)
    fold=lambda pt:.0085*np.sin(np.arctan2(pt[:,1],np.abs(pt[:,0])-.11)*5+pt[:,2]*16+1.2*np.sign(pt[:,0]))*np.clip((z(-.05)-pt[:,2])/.2,0,1)
    Qf=lambda pt:Q(pt)+fold(pt); Q2=S().add(Qf); Q2.mir(lambda s:cap(tuple(kn*A(s,1,1)+A(0,.004,-.03)),tuple(kn*A(s,1,1)*.72+an_*A(s,1,1)*.28),.078,.066),.045); Q2.keep(plane((0,0,-1),-.372),.006); Q2.cut(box((0,0,.36+(z(-.165)-.36)/2),(.0085,.4,(z(-.165)-.36)/2),.004),.010)      # two legs, not a skirt
    def wb(co):
        t=np.clip((z(-.03)-co[:,2])/.15,0,1); t=t*t*(3-2*t); w_=.012+.085*np.clip((co[:,2]-z(-.17))/.10,0,1); l=np.clip(.5+co[:,0]/w_,0,1); l=l*l*(3-2*l); s=np.clip((J['knee']+.06-co[:,2])/.12,0,1); s=s*s*(3-2*s)
        return {'hips':1-t,'thigh_L':t*l*(1-s),'thigh_R':t*(1-l)*(1-s),'shin_L':t*l*s,'shin_R':t*(1-l)*s}
    c.part('bansal',sculpt(Q2,(-.36,-.27,.35),(.36,.29,z(.08)),.0085),'bansal',[],uv=uv_planar(x0,x1,zz0,zz1),weights=wb,tris=6500,smooth=2)
    pair(c,'leg',sculpt(s_leg(J,1.12).keep(plane((0,0,1),.80),.01).keep(plane((0,0,-1),-.40),.01),(.0,-.15,.38),(.26,.15,.84),.0085),'skin',['thigh_L','shin_L'],tris=900,smooth=1,p=6)       # what a torn hem lets you see
    # ---- the boots: heavy, turned up at the toe, straps of brass
    bt=Paint('erkhem_boot',1024,1024,'#2b1c18'); bt.rect(0,.90,1,.1,'#7a2a22'); bt.meander(0,1,.915,.060,12,gold,6); bt.rect(0,.880,1,.014,gold)
    for i in range(4): bt.ugalz(.125+i*.25,.66,.12,.46,'#c8262f',11); bt.ugalz(.125+i*.25,.60,.10,.46,gold,7,-1)
    bt.rect(0,0,1,.17,'#452519'); bt.rect(0,.17,1,.016,gold); bt.rect(0,.40,1,.012,gold)
    boots(c,bt.save(),top=.455,k=1.17,flare=.018,m=1.12,up=.066)
    import bmesh       # close the seams of the lofts, or the outline shows a line down the back
    for ob in c.parts:
        if ob.name.split('.')[0] in('sash','ring','edge','arm_'): bm=bmesh.new(); bm.from_mesh(ob.data); bmesh.ops.remove_doubles(bm,verts=bm.verts[:],dist=2e-5); bm.to_mesh(ob.data); bm.free()
    return c

def points(J):
    """what he strikes with, for the game: elbows and the right knee"""
    r=lambda q,s:[round(float(q[0])*s,4),round(float(q[1]),4),round(float(q[2]),4)]; return dict(elbowR=['forearm_R',*r(J['E'],-1)],elbowL=['forearm_L',*r(J['E'],1)],kneeR=['shin_R',*r(J['K']+A(0,-.10,.02),-1)])
# ------------------------------------------------------------------ how he moves
# He stands on his back foot and waits. When he moves it is one thing, all of him, and it is over before the dust knows about it.
import outcome
X=lambda **k:k
RIGID={'catch','hook','both'}           # he has somebody in his hands: nothing may trail behind
STANCE=dict(hp=(-.05,0,-.135),h=(44,5,0),c=(50,10,0),n=(6,1,0),lh=(.76,-.03,.00),rh=(.50,-.02,-.30),le=(-.3,.8,-.8),re=(-.2,-.9,-.6),
    lf=(.40,.07,0),rf=(-.42,-.09,0),lfr=(16,0),rfr=(62,0),wL=(.05,-.35,1),wLk=.75,wR=(.25,.45,.9),wRk=.75)
wob=lambda f,a,b:.5-.5*math.cos(np.clip((f-a)/(b-a),0,1)*2*math.pi)
S_=lambda f,a,b:(lambda t:t*t*(3-2*t))(float(np.clip((f-a)/(b-a),0,1)))
def full(p): q={k:np.array(v,float) for k,v in {**outcome_base(),**STANCE,**p}.items()}; return q
def outcome_base(): import moves; return moves.BASE
def rotd(p,a):
    """the same pose with the whole man turned by a degrees toward the camera"""
    q=full(p); outcome.spin(q,a); return {k:tuple(v) if v.ndim else float(v) for k,v in q.items()}
def swap(p):
    """left for right: what the mirror shows"""
    q=full(p); r=dict(q); m=lambda v:v*np.array((1,-1,1)); an=lambda v:v*np.array((-1,1,-1))
    for a,b in(('lh','rh'),('le','re'),('lf','rf'),('lk','rk'),('wL','wR')): r[a],r[b]=m(q[b]),m(q[a])
    for a,b in(('lfr','rfr'),): r[a],r[b]=q[b]*(-1,1),q[a]*(-1,1)
    for a,b in(('lfs','rfs'),('wLk','wRk')): r[a],r[b]=q[b],q[a]
    r['lr'],r['rr']=q['rr'],q['lr']
    for k in('h','c'): r[k]=an(q[k])
    r['n']=an(q['n']); r['hp']=m(q['hp']); return {k:tuple(v) if v.ndim else float(v) for k,v in r.items()}
# bent over whoever is on the ground, both hands on him, all the weight in them. The same from both sides, so the game can turn him round here
D=X(hp=(.10,0,-.40),h=(0,30,0),c=(0,66,0),n=(0,34,0),lh=(.60,.14,-.68),rh=(.60,-.14,-.68),le=(-.2,1,.2),re=(-.2,-1,.2),lf=(.34,.17,0),rf=(-.34,-.17,.03),lfr=(0,0),rfr=(0,30),wL=(.2,-1,.1),wR=(.2,1,.1),wLk=.8,wRk=.8)
UP_=X(hp=(-.02,0,-.20),h=(30,10,0),c=(34,24,0),n=(6,8,0),lh=(.60,.0,-.36),rh=(.46,-.06,-.46),lf=(.38,.10,0),rf=(-.40,-.12,0),lfr=(10,0),rfr=(50,0))
def fight(clip,st,lie):
    U0=lie['hp'][2]; hold=lambda f0,f1,p,e='x':[(f0,p,e),(f1,p,'l')]; DOWN=rotd(swap(D),180.)      # the same, seen in the frame he started in
    def breathe(f,p,T=80,k=1):
        a=math.sin(f/T*2*math.pi); b=math.sin(f/T*2*math.pi-.9); p['hp'][2]+=.010*a*k; p['c'][1]+=1.5*b*k; p['lh'][2]+=.014*b*k; p['rh'][2]+=.014*b*k; p['n'][1]-=.7*b*k
    def idle(f,p):      # the hands ask, very slowly, for an arm
        breathe(f,p); a=f/160*2*math.pi; p['hp'][1]+=.020*math.sin(a); p['hp'][0]+=.012*math.cos(a); p['c'][2]+=1.6*math.sin(a); p['lh'][0]+=.030*math.sin(a+.6); p['lh'][1]+=.040*math.cos(a+.6); p['rh'][0]+=.030*math.sin(a+2.6); p['rh'][2]+=.035*math.cos(a+2.6); p['n'][0]-=5*wob(f,86,130)
    clip('idle',[(0,{},'l'),(160,{},'l')],160,extra=idle)
    def walk(dr):
        def ex(f,p):
            t=f/36*2*math.pi*dr
            for k,ph,b in(('l',0,STANCE['lf']),('r',math.pi,STANCE['rf'])):
                a=t+ph; p[k+'f'][0]=b[0]*.55+.24*math.cos(a); p[k+'f'][2]=max(0,-math.sin(a))*.085; p[k+'fr'][1]+=(20*max(0,-math.sin(a+.55))-9*max(0,math.cos(a))*(1 if math.sin(a)<.2 else 0))*(1 if dr>0 else .6)
            p['hp'][2]+=.010*math.cos(2*t)-.012; p['hp'][1]+=.030*math.sin(t); p['c'][1]+=4*dr+1.4*math.cos(2*t-.6); p['c'][0]+=4*math.cos(t-.25); p['h'][0]-=4*math.cos(t); p['h'][2]+=2*math.sin(t); p['c'][2]-=2.4*math.sin(t-.35); p['lh'][0]+=.03*math.cos(t+.5); p['rh'][0]-=.03*math.cos(t+.5)
        return ex
    clip('walkF',[(0,{},'l'),(36,{},'l')],36,extra=walk(1)); clip('walkB',[(0,{},'l'),(36,{},'l')],36,extra=walk(-1))
    # -- hands, elbows, forearms
    pj=X(hp=(.07,0,-.13),h=(48,7,0),c=(74,12,0),n=(4,2,0),lh=(1.0,-.03,.12),le=(-.2,.9,-.4),lf=(.46,.06,0),wL=(.1,-1,.3),wLk=.9); clip('lp',[(0,{},'l'),(2,X(lh=(.42,-.06,.06),c=(48,8,0)),'s'),(5,pj,'x'),(8,pj,'l'),(17,{},'s')],17,(5,3))
    el=X(hp=(.20,0,-.17),h=(-6,8,0),c=(-52,12,0),n=(2,3,0),rh=(.10,.40,.10),re=(1,-.10,.35),lh=(.34,-.18,.02),lf=(.58,.06,0),rf=(-.42,-.08,.05),rfr=(10,38),wR=(0,.2,1),wRk=.5)
    clip('hp',[(0,{},'l'),(5,X(hp=(-.05,0,-.13),h=(56,3,0),c=(80,5,0),rh=(-.02,-.36,.12),re=(-.9,-.6,.0),lh=(.66,-.05,.05)),'s'),(9,el,'x'),(13,{**el,'c':(-62,14,0),'h':(-14,8,0)},'l'),(31,{},'s')],31,(9,4))
    kn=X(hp=(.20,0,.015),h=(2,-20,0),c=(18,6,0),n=(4,10,0),rf=(.40,-.05,.58),rfr=(8,38),rfs=0,rk=(.6,.0,.6),lf=(.20,.05,0),lfr=(4,0),lh=(.52,.06,-.10),rh=(.52,-.12,-.14),le=(-.4,.9,-.2),re=(-.4,-.9,-.2))
    clip('hk',[(0,{},'l'),(6,X(hp=(.02,0,-.12),h=(26,6,0),c=(30,12,0),lh=(.88,.02,.16),rh=(.84,-.06,.10),rf=(-.30,-.08,.10),rfr=(30,40),lf=(.30,.05,0)),'s'),(12,kn,'x'),(16,kn,'l'),(24,X(hp=(.06,0,-.08),h=(20,0,0),c=(28,6,0),rf=(.10,-.08,.12),rfr=(20,20),lf=(.24,.05,0)),'s'),(35,{},'s')],35,(12,4))
    cr=X(hp=(-.04,0,-.46),h=(42,14,0),c=(48,26,0),n=(8,4,0),lf=(.40,.12,0),rf=(-.38,-.12,.05),rfr=(54,34),lh=(.70,.0,.02),rh=(.52,.0,-.22)); c_=lambda **k:{**cr,**k}
    clip('crouch',[(0,{},'l'),(6,cr,'o'),(60,cr,'l')],60,extra=lambda f,p:breathe(f,p,54) if f>6 else None)
    ris=X(hp=(.16,0,.02),h=(-4,-8,0),c=(-22,-16,0),n=(0,-16,0),rh=(.24,.08,.66),re=(.9,-.35,.1),lh=(.24,.22,-.26),lf=(.36,.06,0),rf=(-.24,-.08,.09),rfr=(12,48),wR=(-.2,.6,.7),wRk=.6)
    clip('chp',[(0,cr,'l'),(5,c_(hp=(.04,0,-.50),c=(74,36,0),rh=(.12,-.12,-.72),re=(-.6,-.9,-.2)),'s'),(8,ris,'x'),(13,{**ris,'hp':(.16,0,.05)},'l'),(22,X(hp=(.05,0,-.06),rh=(.42,0,.2)),'s'),(36,{},'s')],36,(8,5))
    # -- his foot behind theirs, from below
    hook=lambda **k:X(**{**X(hp=(.10,0,-.40),h=(6,8,0),c=(26,20,-6),n=(2,2,0),rf=(.90,.10,.05),rfr=(-62,-12),lf=(-.04,.12,.02),lfr=(-6,20),lh=(.72,.02,.10),rh=(.56,-.34,-.04),le=(-.3,.9,-.4),re=(-.3,-1,-.3)),**k})
    clip('chk',[(0,cr,'l'),(6,c_(h=(58,14,0),c=(62,24,0),rf=(-.20,-.30,.05),rfr=(40,20)),'s'),(10,hook(),'x'),(14,hook(h=(-10,8,0),rf=(.78,.36,.04),rfr=(-80,-12)),'l'),(24,c_(h=(20,12,0)),'s'),(37,cr,'s')],37,(10,4))
    tuck=X(hp=(0,0,.02),h=(40,10,0),c=(46,18,0),lf=(.26,.08,.34),rf=(-.16,-.08,.20),lfr=(10,25),rfr=(40,45),lh=(.56,.20,.10),rh=(.30,-.30,.02)); t_=lambda **k:{**tuck,**k}
    dr=t_(h=(16,16,0),c=(-26,36,0),n=(0,16,0),rh=(.12,.34,-.10),re=(.9,-.2,-.75),lh=(.34,.36,.20)); clip('jp',[(0,tuck,'l'),(4,t_(c=(66,-6,0),rh=(.05,-.32,.55),re=(-.3,-1,.5)),'s'),(7,dr,'x'),(16,dr,'l'),(30,tuck,'s')],30,(7,9))
    kd=X(hp=(0,0,0),h=(24,-26,0),c=(34,-4,0),n=(4,12,0),rf=(.36,-.05,.24),rfr=(10,50),rk=(.8,0,.2),lf=(-.10,.09,.36),lfr=(20,60),lh=(.3,.5,.30),rh=(-.1,-.55,.25)); clip('jk',[(0,tuck,'l'),(8,kd,'x'),(19,kd,'l'),(32,tuck,'s')],32,(8,11))
    # -- s1: the open hands. Everything about him says: here, take it
    open_=X(hp=(-.10,0,-.27),h=(30,2,0),c=(34,-9,0),n=(4,6,0),lh=(.70,.12,.50),rh=(.62,-.16,-.50),le=(-.3,1,-.2),re=(-.3,-1,.2),lf=(.38,.15,0),rf=(-.40,-.16,0),lfr=(8,0),rfr=(48,0),wL=(-.5,-.75,.5),wR=(.6,.75,.3),wLk=.9,wRk=.9)
    def wait(f,p): q=S_(f,3,6)*(1-S_(f,20,24)); p['lh'][2]+=.018*q*math.sin(f*.9); p['rh'][2]+=.018*q*math.sin(f*.9+1.6)
    clip('s1',[(0,{},'l'),(4,open_,'o'),(22,{**open_,'hp':(-.08,0,-.27)},'l'),(29,X(hp=(-.02,0,-.18),h=(20,10,0),c=(16,18,0),n=(4,12,0),lh=(.42,.26,-.42),rh=(.36,-.30,-.52)),'s'),(46,{},'s')],46,(4,18),extra=wait)
    # -- s2: a step, and the point of the elbow
    lead=X(hp=(.26,0,-.23),h=(70,8,0),c=(98,10,-6),n=(4,2,0),lh=(.04,-.46,.10),le=(1,.02,.18),rh=(-.10,-.30,-.30),lf=(.76,.05,0),rf=(-.60,-.07,.05),rfr=(74,26),wL=(0,-.2,1),wLk=.4)
    clip('s2',[(0,{},'l'),(7,X(hp=(-.13,0,-.20),h=(36,6,0),c=(24,10,0),n=(6,2,0),lh=(.30,-.42,.10),le=(.3,.8,.2),rh=(.30,-.20,-.20),lf=(.24,.06,.05),rf=(-.44,-.09,0)),'s'),(12,lead,'x'),(17,lead,'l'),(40,{},'s')],40,(12,4))
    # -- s3: the hook. Low, long, and behind the heel
    long=hook(hp=(.22,0,-.38),rf=(1.0,.10,.04),lf=(-.20,.12,.03),lfr=(-10,34),lh=(.90,.0,.08),rh=(.72,-.22,.04),c=(16,22,-6))
    clip('s3',[(0,{},'l'),(7,X(hp=(.02,0,-.30),h=(46,10,0),c=(54,20,0),rf=(-.16,-.16,.08),rfr=(40,30),lf=(.30,.08,0)),'s'),(13,long,'x'),(18,long,'l'),(46,{},'s')],46,(13,5))
    # -- the throw: a leg across theirs (хавсрах), and over
    grab=X(hp=(.12,0,-.14),h=(10,8,0),c=(8,16,0),n=(2,2,0),lh=(.86,.10,.10),rh=(.84,-.10,-.10),lf=(.48,.08,0),wL=(0,-.5,1),wR=(0,.5,1)); clip('throw',[(0,{},'l'),(5,grab,'x'),(8,grab,'l'),(26,{},'s')],26,(5,3))
    load=lambda a,**k:rotd({**X(hp=(-.04,0,-.36),h=(0,18,0),c=(0,36,0),n=(0,22,0),lh=(.34,.20,.40),rh=(.42,-.16,.30),le=(-.2,1,.2),re=(-.2,-1,.1),lf=(.16,.17,0),rf=(-.06,-.18,0),lfr=(0,0),rfr=(0,10)),**k},a)
    over=lambda a,**k:rotd({**X(hp=(.02,0,-.16),h=(0,34,0),c=(0,62,0),n=(0,40,0),lh=(.62,.16,-.20),rh=(.60,-.16,-.26),le=(-.2,1,.4),re=(-.2,-1,.4),lf=(.22,.17,0),rf=(-.18,-.18,0),lfr=(0,0),rfr=(0,14)),**k},a)
    end=lambda T,n:[(T-2,DOWN,'l'),(T,D,'l'),(T+6,{**D,'hp':(.10,0,-.38)},'l'),(T+15,UP_,'s'),(n,{},'s')]
    clip('throwHit',[(0,grab,'l'),(10,X(hp=(.02,0,-.24),h=(16,10,0),c=(16,18,0),n=(6,6,0),lh=(.56,.10,.04),rh=(.54,-.12,-.18),lf=(.40,.10,0)),'s'),
        (16,rotd(X(hp=(.02,0,-.14),h=(0,14,0),c=(0,30,0),n=(0,14,0),lh=(.40,.22,.16),rh=(.46,-.16,.0),lf=(.06,.14,0),rf=(-.42,-.16,.10),lfr=(0,0),rfr=(0,40)),62),'s'),
        (22,rotd(X(hp=(.04,0,-.10),h=(0,46,0),c=(0,68,0),n=(0,46,0),lh=(.60,.18,-.24),rh=(.62,-.14,-.34),lf=(.08,.12,0),rf=(-.72,-.12,.52),lfr=(0,0),rfr=(0,70)),138),'s'),(28,DOWN,'i')]+end(30,52),52)
    # -- what the catch turns into: silence, a turn, and the ground
    got=X(hp=(-.02,0,-.24),h=(20,4,0),c=(22,6,0),n=(4,6,0),lh=(.78,.06,.14),rh=(.76,-.12,.02),lf=(.42,.12,0),rf=(-.44,-.14,0),lfr=(10,0),rfr=(54,0),wL=(0,-.6,1),wR=(0,.6,1))
    clip('catch',[(0,got,'l'),(11,{**got,'hp':(-.04,0,-.27),'n':(4,2,0)},'l'),(17,load(92),'s'),(23,over(150),'s'),(30,DOWN,'i')]+end(32,60),60)
    # -- the hook, once it holds: he goes down with them, on top, and gets up alone
    press=X(hp=(.34,0,-.52),h=(8,30,0),c=(4,58,0),n=(4,26,0),lh=(.62,.10,-.62),rh=(.62,-.12,-.62),le=(-.2,1,.1),re=(-.2,-1,.1),lf=(.78,.18,0),lfr=(6,0),rf=(-.16,-.17,.10),rfr=(16,64),rk=(.1,-.3,0),wL=(.3,-1,0),wR=(.3,1,0))
    clip('hook',[(0,long,'l'),(6,X(hp=(.18,0,-.26),h=(8,20,0),c=(10,38,0),n=(4,14,0),lh=(.82,.06,-.02),rh=(.78,-.12,-.10),lf=(.10,.14,.04),rf=(.62,.02,.10),rfr=(-40,10)),'s'),(17,press,'i'),(27,press,'l'),(38,{**UP_,'hp':(.10,0,-.18),'lf':(.52,.12,0),'rf':(-.26,-.12,0)},'s'),(52,{},'s')],52)
    # -- sup1: the whole of him, shoulder first
    sh_=X(hp=(.30,0,-.28),h=(88,12,0),c=(104,24,-10),n=(10,6,0),lh=(.06,-.30,-.40),le=(.9,.3,-.3),rh=(-.16,-.26,-.36),lf=(.78,.05,0),rf=(-.70,-.06,.06),rfr=(82,30),wLk=0,wRk=0)
    clip('sup1',[(0,{},'l'),(6,X(hp=(-.16,0,-.30),h=(50,12,0),c=(56,26,0),n=(6,6,0),lh=(.10,-.26,-.36),rh=(-.10,-.30,-.40),lf=(.28,.06,.02),rf=(-.50,-.09,0)),'s'),(9,sh_,'x'),(22,sh_,'l'),(44,{},'s')],44,(9,5))
    # -- sup: he comes for them, for once
    ru=lambda a,b,za,zb:X(hp=(.14,0,-.24),h=(24,16,0),c=(20,34,0),n=(4,2,0),lh=(.66,.42,-.06),rh=(.62,-.44,-.14),lf=(a,.09,za),rf=(b,-.10,zb),lfr=(8,20 if za else 0),rfr=(10,40 if zb else 8))
    clip('sup',[(0,{},'l'),(6,X(hp=(-.14,0,-.32),h=(40,14,0),c=(40,34,0),lh=(.30,.50,-.30),rh=(.10,-.55,-.34)),'s'),(12,ru(.50,-.44,.10,.02),'s'),(18,ru(-.34,.50,.04,.08),'s'),(24,ru(.54,-.46,.06,.05),'s'),(30,{**grab,'hp':(.20,0,-.30),'c':(6,30,0),'lf':(.60,.10,0),'rf':(-.52,-.12,.04)},'x'),(36,{**grab,'hp':(.20,0,-.30),'c':(6,30,0),'lf':(.60,.10,0),'rf':(-.52,-.12,.04)},'l'),(64,{},'s')],64,(16,20))
    lift=lambda a:over(a,hp=(.0,0,.0),h=(0,-6,0),c=(0,-14,0),n=(0,-14,0),lh=(.30,.16,.86),rh=(.30,-.16,.84),le=(-.2,1,0),re=(-.2,-1,0))
    clip('both',[(0,{**grab,'hp':(.16,0,-.34),'c':(6,30,0)},'l'),(6,load(60),'s'),(14,over(140,hp=(.02,0,-.10)),'s'),(22,DOWN,'i'),(24,D,'l'),(31,{**D,'hp':(.12,0,-.42)},'l'),(40,X(hp=(-.02,0,-.18),h=(6,4,0),c=(4,4,0),n=(2,2,0),lh=(.66,.14,.20),rh=(.66,-.14,.16),lf=(.32,.15,0),rf=(-.34,-.16,0),lfr=(4,0),rfr=(30,0)),'s'),(48,lift(80),'s'),(52,lift(120),'l'),(58,DOWN,'i')]+end(60,98),98)
    # -- sup3
    cl=X(hp=(.22,0,-.26),h=(6,14,0),c=(4,26,0),n=(2,4,0),lh=(.90,.12,.10),rh=(.88,-.14,-.08),lf=(.64,.09,0),rf=(-.54,-.12,.03),wL=(0,-.6,1),wR=(0,.6,1)); clip('sup3',[(0,{},'l'),(6,X(hp=(-.08,0,-.28),h=(34,8,0),c=(34,14,0),lh=(.40,.40,-.10),rh=(.30,-.46,-.20)),'s'),(9,cl,'x'),(18,cl,'l'),(50,{},'s')],50,(9,5))
    lean=X(hp=(.10,0,-.36),h=(10,26,0),c=(10,46,0),n=(4,40,0),lh=(.62,.14,.14),rh=(.60,-.16,-.22),le=(-.2,1,-.2),re=(-.2,-1,-.3),lf=(.30,.15,0),rf=(-.56,-.16,.05),lfr=(6,0),rfr=(30,30),wL=(0,-.7,1),wR=(0,.7,1))
    carry=X(hp=(0,0,.0),h=(20,-8,0),c=(18,-16,0),n=(4,-20,0),lh=(.28,.16,.90),rh=(.28,-.18,.88),le=(-.2,1,0),re=(-.2,-1,0),lf=(.24,.15,0),rf=(-.24,-.16,0),lfr=(6,0),rfr=(40,0)); deep={**press,'hp':(.36,0,-.56),'c':(4,64,0)}
    TF=X(lf=(.15,.03,0),rf=(-.16,-.05,0))
    def strain(f,p): q=S_(f,14,22)*(1-S_(f,58,64)); p['hp'][0]+=.030*q*math.sin(f*.23); p['c'][2]+=3*q*math.sin(f*.17); p['n'][1]+=2*q*math.sin(f*.4); q=S_(f,84,90)*(1-S_(f,98,102)); p['hp'][2]+=.006*q*math.sin(f*1.3)
    clip('cine',[(0,cl,'l'),(16,lean,'s'),(58,{**lean,'hp':(.06,0,-.38)},'l'),(66,X(hp=(.16,0,-.22),h=(-20,8,0),c=(-60,12,0),n=(0,2,0),rh=(.10,.40,.12),re=(1,-.1,.4),lh=(.60,.12,.10),lf=(.44,.12,0),rf=(-.40,-.12,.05)),'x'),(72,X(hp=(.16,0,-.22),h=(-20,8,0),c=(-60,12,0),n=(0,2,0),rh=(.10,.40,.12),re=(1,-.1,.4),lh=(.60,.12,.10),lf=(.44,.12,0),rf=(-.40,-.12,.05)),'l'),(80,X(hp=(.10,0,-.42),h=(14,20,0),c=(12,34,0),n=(4,10,0),lh=(.62,.14,-.30),rh=(.62,-.16,-.40),lf=(.40,.16,0),rf=(-.36,-.17,0)),'s'),
        (92,carry,'o'),(102,{**carry,'hp':(0,0,.03),'n':(4,-24,0)},'l'),(112,deep,'i'),(124,deep,'l'),(144,X(hp=(.04,0,-.03),h=(60,0,0),c=(70,2,0),n=(60,8,0),lh=(.12,.10,-.92),rh=(-.08,-.14,-.92),le=(-.3,.8,-.2),re=(-.3,-.8,-.2),wLk=0,wRk=0,**TF),'s'),(154,X(hp=(.02,0,-.02),h=(64,0,0),c=(74,0,0),n=(70,-3,0),lh=(.12,.10,-.92),rh=(-.08,-.14,-.92),le=(-.3,.8,-.2),re=(-.3,-.8,-.2),wLk=0,wRk=0,**TF),'l'),(172,{},'s')],172,extra=strain)
    people(clip,lie,breathe)
def people(clip,lie,breathe):
    """standing, talking, sitting, winning and losing"""
    U0=lie['hp'][2]
    # in the cutscenes he looks along his own body, so the angles start from zero. One thumb in the belt: he has stood in front of crowds before
    ST=X(hp=(0,0,-.014),h=(0,0,0),c=(0,-3,0),n=(-15,0,0),lh=(.10,.24,-.90),le=(-.4,.9,-.1),rh=(.20,.02,-.60),re=(-.2,-1,.05),lf=(.05,.075,0),rf=(-.03,-.08,0),lfr=(-18,0),rfr=(20,0),wLk=0,wR=(.2,1,.1),wRk=.7); s_=lambda **k:{**ST,**k}
    def still(f,p): breathe(f,p,160,.8); a=f/240*2*math.pi; p['hp'][1]+=.014*math.sin(a); p['c'][2]-=1.0*math.sin(a); p['n'][0]+=8*S_(f,60,96)*(1-S_(f,170,210)); p['n'][1]-=3*S_(f,60,96)*(1-S_(f,170,210))
    clip('stand',[(0,ST,'l'),(240,ST,'l')],240,extra=still)
    g1=s_(lh=(.56,.10,-.30),le=(-.2,1,-.4),wL=(.5,-.4,.6),wLk=.8,c=(-5,0,0),n=(-12,2,0)); g2=s_(lh=(.70,.34,-.10),le=(-.2,1,-.4),wL=(.2,-.2,1),wLk=.8,c=(4,-4,0),n=(-18,-3,-2)); g3=s_(lh=(.30,-.24,-.34),le=(-.2,1,-.2),wL=(.2,-1,.3),wLk=.8,c=(-2,1,0),n=(-14,6,0))
    clip('talk',[(0,ST,'l'),(26,g1,'s'),(56,g1,'l'),(80,g2,'s'),(130,g2,'l'),(158,g3,'s'),(200,g3,'l'),(240,ST,'s')],240,extra=lambda f,p:(breathe(f,p,160,.8),p['n'].__setitem__(1,p['n'][1]+2.2*math.sin(f*2*math.pi/60)*S_(f,0,20)*(1-S_(f,215,240)))))
    # cross-legged, fists on the knees, back straight: he takes up the room of two
    U=-.880; SI=X(hp=(-.05,0,U),h=(0,-4,0),c=(0,7,0),n=(-15,3,0),lh=(.50,.34,-.60),rh=(.50,-.34,-.60),le=(-.4,1,.1),re=(-.4,-1,.1),wL=(.4,-.9,.1),wLk=.8,wR=(.4,.9,.1),wRk=.8,lf=(.36,-.24,.02),rf=(.52,.12,.02),lfr=(80,-18),rfr=(-80,-18),lk=(.1,1.6,.05),rk=(.1,-1.6,.05))
    clip('sit',[(0,SI,'l'),(160,SI,'l')],160,extra=lambda f,p:breathe(f,p,80,.9))
    KN=X(hp=(.02,0,-.50),h=(0,4,0),c=(0,12,0),n=(-15,12,0),lf=(.42,.12,0),lfr=(-8,0),rf=(-.42,-.04,.06),rfr=(6,64),rk=(0,-.2,0),lh=(.40,.10,-.48),le=(-.2,1,-.1),rh=(.14,-.26,-.80),re=(-.2,-1,-.2),wLk=0,wRk=0)
    clip('kneel',[(0,KN,'l'),(160,KN,'l')],160,extra=lambda f,p:breathe(f,p,160,.8))
    # his walk: long, from the shoulders. js/cine.js moves him .77 m in 48 frames
    WK=X(hp=(0,0,-.03),h=(0,2,0),c=(0,1,0),n=(-15,0,0),lh=(.06,.26,-.90),rh=(.06,-.26,-.90),le=(-.8,.5,-.1),re=(-.8,-.5,-.1),lf=(0,.065,0),rf=(0,-.07,0),lfr=(-12,0),rfr=(12,0),wLk=0,wRk=0)
    def stride(f,p):
        t=f/48*2*math.pi
        for k,ph in(('l',0),('r',math.pi)):
            u=((t+ph)/(2*math.pi))%1
            if u<.6: q=1-2*u/.6; zz=0; r=-10*max(0,1-u*6)+26*S_(u,.40,.60)
            else: q=-1+2*S_(u,.6,1.0); zz=.10*math.sin((u-.6)/.4*math.pi); r=26*(1-S_(u,.6,.85))-10*S_(u,.85,1.)
            p[k+'f'][0]=.264*q; p[k+'f'][2]=zz; p[k+'fr'][1]=r
        c=math.cos(t); p['hp'][2]+=-.014*math.cos(2*t)-.008; p['hp'][1]+=.022*math.sin(t); p['h'][0]+=-5*c; p['c'][0]+=7*c; p['c'][2]-=2*math.sin(t-.3); p['lh'][0]-=.24*c; p['rh'][0]+=.24*c; p['n'][0]-=2*c
    clip('walk',[(0,WK,'l'),(48,WK,'l')],48,extra=stride)
    # before a fight: he looks at the belt, not at them; pulls the leather at one wrist tight, then the other; and opens his hands
    side=X(h=(58,0,0),c=(64,-1,0),n=(34,4,0),lf=(.16,.04,0),rf=(-.17,-.05,0),lfr=(46,0),rfr=(88,0),hp=(0,0,-.015),wLk=0,wRk=0)
    clip('intro',[(0,{**side,**X(lh=(.40,-.20,-.20),le=(.2,1,-.3),rh=(.42,.16,-.24),re=(.2,-1,-.3),n=(40,26,0))},'l'),(16,{**side,**X(lh=(.40,-.20,-.14),le=(.2,1,-.2),rh=(.30,.08,-.26),re=(-.2,-1,-.2),n=(40,24,3))},'s'),(24,{**side,**X(lh=(.40,-.22,-.18),le=(.2,1,-.3),rh=(.42,.14,-.22),re=(.2,-1,-.3),n=(40,24,0))},'s'),(38,{**side,**X(lh=(.28,-.10,-.26),le=(-.1,1,-.2),rh=(.40,.18,-.14),re=(.2,-1,-.2),n=(38,22,-3))},'s'),
        (54,{**side,**X(lh=(.16,.10,-.88),rh=(.0,-.22,-.90),n=(8,-4,8),c=(62,-5,3))},'s'),(66,{**side,**X(lh=(.16,.10,-.88),rh=(.0,-.22,-.90),n=(6,-2,-8),c=(62,-4,-3))},'s'),(86,X(hp=(-.04,0,-.16),lh=(.80,.06,.04),rh=(.56,-.10,-.26)),'s'),(98,{},'s'),(106,{},'l')],106)
    def perf(n,keys,h,extra=None):
        def ex(f,p):
            breathe(f-h,p,80,.9)
            if extra: extra(f,p)
        clip(n,keys+[(h+160,keys[-1][1],'l')],h+160,extra=ex,h=h)
    FR=X(h=(66,0,0),c=(74,-2,0),n=(66,-2,0),lf=(.18,0,0),rf=(-.18,0,0),lfr=(58,0),rfr=(100,0),hp=(0,0,-.015),lh=(.24,-.06,-.90),rh=(-.24,-.06,-.90),le=(.6,.4,-.2),re=(-.6,.4,-.2),wLk=0,wRk=0); f_=lambda **k:{**FR,**k}
    # he does not dance. He knocks the dust off his hands, takes one strip of silk between two fingers, looks at it, and lets it go. Then he looks at us
    clap=lambda u:f_(lh=(.10,-.42,-.30+u),rh=(-.10,-.42,-.30-u),le=(1,.2,-.4),re=(-1,.2,-.4),n=(66,14,0),c=(74,3,0),wL=(0,-.3,1),wR=(0,-.3,1),wLk=.6,wRk=.6)
    silk=f_(lh=(-.10,-.44,-.08),le=(1,.1,-.5),wL=(-.5,-.4,.8),wLk=.8,n=(56,26,-6),c=(72,3,-3))
    perf('win',[(0,{},'l'),(16,clap(.05),'s'),(22,clap(-.06),'x'),(30,clap(.05),'s'),(36,clap(-.06),'x'),(58,silk,'s'),(86,silk,'l'),(96,{**silk,'lh':(-.02,-.50,-.02)},'s'),(120,f_(rh=(-.18,-.20,-.60),re=(-1,.2,.05),wR=(.9,-.3,.1),wRk=.7,c=(76,-5,0),n=(64,-6,0)),'s')],132)
    # nobody has touched him, or everybody has. One slap on each thigh, the arms go out, and he waits for the field to answer
    fl=X(lf=(.30,0,0),rf=(-.30,0,0))
    slap=f_(hp=(0,0,-.26),c=(72,24,0),n=(66,-4,0),lh=(.22,-.36,-.50),rh=(-.22,-.36,-.50),le=(1,-.1,.1),re=(-1,-.1,.1),**fl)
    wide=f_(hp=(0,0,-.05),c=(74,-10,0),n=(66,-10,0),lh=(.86,-.22,.04),rh=(-.86,-.22,.04),le=(-.1,.2,-1),re=(.1,.2,-1),wL=(0,-.5,1),wR=(0,-.5,1),wLk=.8,wRk=.8,**fl)
    perf('win2',[(0,{},'l'),(12,f_(hp=(0,0,-.05),c=(74,-6,0),lh=(.56,-.24,.36),rh=(-.56,-.24,.36),**fl),'s'),(18,slap,'i'),(28,slap,'l'),(48,wide,'b'),(74,wide,'l'),(92,f_(hp=(0,0,-.03),c=(74,-4,0),n=(66,2,0),lh=(.50,-.10,-.72),rh=(-.50,-.10,-.72),**fl),'s')],100)
    # up as far as one knee. The hand goes flat on the earth, once, hard. It is his knee, and he looks at where it has been
    kn=lambda **k:X(**{**X(hp=(.02,0,-.50),h=(44,6,0),c=(48,20,0),n=(18,22,0),lh=(.44,.0,-.44),le=(-.2,1,-.1),rh=(.20,-.30,-.76),re=(-.2,-1,-.2),lf=(.42,.12,0),lfr=(18,0),rf=(-.42,.0,.06),rfr=(24,64),rk=(0,.4,0),wLk=0,wRk=0),**k})
    perf('lose',[(0,lie,'l'),(12,{**lie,'c':(24,-80,0),'n':(44,-50,8),'lh':(.0,.6,-.05),'rh':(-.25,-.7,-.16)},'s'),(28,X(hp=(-.04,0,U0+.015),h=(36,-36,0),c=(48,-10,4),n=(22,14,0),rh=(-.46,-.46,-.62),re=(-.6,-.6,.5),lh=(.34,.18,-.38),lf=(.60,.12,0),lfr=(4,-4),rf=(.56,-.18,.0),rfr=(40,-4),wLk=0,wRk=0),'s'),(44,kn(hp=(.05,0,-.63),c=(56,34,0),n=(16,34,0),rh=(.14,-.40,-.80),rf=(-.04,-.20,.07),rfr=(40,46)),'s'),(60,kn(),'s'),
        (76,kn(c=(48,4,0),n=(18,-8,0),rh=(.34,-.36,.02),re=(-.4,-1,.2)),'s'),(83,kn(hp=(.04,0,-.52),c=(44,36,0),n=(18,34,0),rh=(.40,-.30,-.88)),'i'),(104,kn(hp=(.04,0,-.52),c=(44,34,0),n=(18,34,0),rh=(.40,-.30,-.88)),'l'),(134,kn(c=(50,12,0),n=(50,4,0),rh=(.30,-.26,-.70),lh=(.42,.02,-.42)),'s')],144)
    # vic, the pose that the picture stops on (js/outcome.js): the strap at the left wrist, tight, with his teeth; his back to whoever is lying there; and one clap. THE ACCENT IS FRAME 112
    bite=X(hp=(-.01,0,-.03),h=(48,0,0),c=(52,6,0),n=(30,16,-10),lh=(-.13,-.37,.27),le=(1,.35,-.15),rh=(.12,.10,-.62),re=(-.4,-1,0),lf=(.24,.05,0),rf=(-.24,-.06,0),lfr=(20,0),rfr=(66,0),wLk=0,wRk=0)
    away=lambda a,**k:rotd({**X(hp=(0,0,-.015),h=(0,0,0),c=(0,-3,0),n=(0,2,0),lh=(.22,.24,-.80),rh=(.22,-.24,-.80),le=(-.4,1,0),re=(-.4,-1,0),lf=(.05,.11,0),rf=(-.05,-.11,0),lfr=(-14,0),rfr=(16,0),wLk=0,wRk=0),**k},a)
    palms=lambda w:X(lh=(.56,-.20+w,-.04),rh=(.56,.20-w,-.04),le=(-.1,1,-.3),re=(-.1,-1,-.3),wL=(.3,0,1),wR=(.3,0,1),wLk=1,wRk=1)
    def steps(f,p):       # two short steps round, one foot at a time
        for k,a,b in(('l',62,76),('r',74,90)): p[k+'f'][2]+=.075*math.sin(math.pi*float(np.clip((f-a)/(b-a),0,1)))
    clip('vic',[(0,{},'l'),(20,bite,'s'),(30,bite,'l'),(38,{**bite,'n':(40,-4,-16),'lh':(-.03,-.40,.22),'c':(55,1,0)},'x'),(46,{**bite,'n':(40,-4,-16),'lh':(-.03,-.40,.22),'c':(55,1,0)},'l'),(60,X(hp=(0,0,-.02),h=(50,0,0),c=(56,0,0),n=(16,12,0),lh=(.20,.16,-.84),rh=(.10,-.22,-.86),lf=(.16,.08,0),rf=(-.16,-.10,0),lfr=(24,0),rfr=(70,0),wLk=0,wRk=0),'s'),
        (76,away(94),'s'),(90,away(128),'s'),(104,away(128,**palms(.52),hp=(0,0,-.03),c=(0,-7,0),n=(0,-4,0)),'s'),(107,away(128,**palms(.52),hp=(0,0,-.03),c=(0,-7,0),n=(0,-4,0)),'l'),(112,away(128,**palms(0),hp=(0,0,-.05),c=(0,5,0),n=(0,10,0)),'i'),(126,away(128,**palms(.02),hp=(0,0,-.05),c=(0,5,0),n=(0,10,0)),'l'),(150,away(128,**palms(.30),hp=(0,0,-.03),c=(0,-2,0),n=(0,-3,0)),'s')],150,extra=steps)
