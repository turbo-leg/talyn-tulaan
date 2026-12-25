"""Zairan, a shaman of the black side, about sixty, who opened his own door and never closed it. Tall, thin, a little bent. Black cords hide his
eyes, crow feathers and two small iron horns stand over them; a black and dark red robe hung with iron plates, bells without clappers and strips.
In his left hand a drum with a hole torn through the skin; in his right an old hoof bone.
model: zairan()   clips: fight() for the combat, people() for standing, talking, sitting, winning and losing.
js/zairan.js puts into the hole what is in the hole, and his shadow on the ground."""
import bpy, math, os, numpy as np
from chars import *
import shade
KINDS=dict(cord='rope',cap='cloth',crow='cloth',iron='metal',bell='metal',plate='metal',grey='hair',veil='cloth',mantle='cloth',belt='leather',blade='horn',drum='hide',lap='skirt',t0='cloth',t1='cloth',t2='cloth',tw='rope')
DR=.226                                  # how big the drum is
def drum_at(J): return J['W']+AD*(.058*.95+.088)     # the middle of it, in the pose he is modelled in
TORN=[.103+.024*math.sin(t*3+1)+.013*math.sin(t*7+.4)+(.016 if i%5==2 else 0) for i,t in enumerate(np.linspace(0,2*math.pi,41)[:-1])]

def boxes(L):
    """many small plates in one mesh: [(centre, normal, up, half width, half height, half thickness)]"""
    V=[];F=[]
    for c_,n,u,w,h_,t in L:
        n=np.array(n,float); n/=np.linalg.norm(n); u=np.array(u,float); u-=n*(u@n); u/=np.linalg.norm(u); s=np.cross(u,n); o=len(V); c_=np.array(c_,float)
        ring=[(-1,-.72),(-.72,-1),(.72,-1),(1,-.72),(1,1),(-1,1)]
        for d,k in((1,.86),(-1,1.)):
            for a,b in ring: V.append(c_+s*a*w*k+u*b*h_*k+n*t*d)
        m=len(ring); F.append(tuple(o+i for i in range(m))); F.append(tuple(o+m+i for i in reversed(range(m))))
        for i in range(m): j=(i+1)%m; F.append((o+i,o+m+i,o+m+j,o+j))
    return np.array(V),F
def bell(p,d,l,r):
    """a cone of iron, open below, with nothing inside"""
    p=np.array(p,float); d=np.array(d,float); d/=np.linalg.norm(d); return loft([(p,r*.34,r*.34),(p+d*l*.35,r*.55,r*.55),(p+d*l*.8,r*.86,r*.86),(p+d*l,r,r)],12,lip=.0035,closed=(True,False))
AWAY=3.
def zairan():
    shade.KIND.update(KINDS); shade.ZONE.update(lap='skirt')
    c=Char('zairan'); skeleton(c,leg=1.05,sw=.180,hip=.092,arm=1.12,torso=1.04,head=.94); J=c.J; z=J['z']; M=.80; h=J['head']; k=J['hs']; rng=np.random.default_rng(11)
    skin='#9a7257'; ln='#57392a'; bk,ink,red,ash='#2c242e','#17121a','#7d1c28','#9a948a'
    # ---- the lower half of a face. The rest nobody has seen for a long time
    f=Face('zairan_face',skin); f.B(0,.106,.080,.030,'#3a2520',.75); f.B(0,.020,.050,.034,'#6f6860',.40); f.B(0,.052,.030,.010,'#6f6860',.35)
    f.eyes('#5a5148',h=.0050,lash=8,tilt=-.001,w=.0190,lid='#3c2822'); f.brows('#57504a',9,.001,.1262,.0); f.nose_mouth('#74493c',w=.0190,shade='#5f3d2c')
    for g in(1,-1):
        f.L([(g*.0215,.066),(g*.033,.052),(g*.035,.034),(g*.031,.018)],6,ln,.75); f.L([(g*.072,.082),(g*.060,.066),(g*.049,.045),(g*.046,.026)],7,ln,.55); f.B(g*.056,.050,.018,.026,'#5d3e2e',.55)
        f.L([(g*.026,.028),(g*.029,.012)],4,ln,.55); f.L([(g*.012,.0455),(g*.013,.0515)],3,ln,.4)
    for y,w in((.012,.013),(.004,.017)): f.L([(-w,y),(0,y-.002),(w,y)],3,ln,.35)
    add_head(c,f.save(),jaw=.90,nose=1.10,brow=1.05)
    for n,col,g in(('skin',skin,0),('grey','#8f8b86',0),('cord','#17131a',0),('cap',bk,0),('crow','#20222f',0),('mantle','#292a38',0),('veil','#0a080c',0),('iron','#5a5d66',.7),('plate','#6d7079',.75),('bell','#4c4a4c',.7),('belt','#33211c',0),('blade','#c9bb9b',0),('t0','#2b242d',0),('t1',red,0),('t2','#5d5751',0),('tw','#3a2a2c',0)): c.mat(n,hexc(col),gloss=g)
    # thin grey hair to the shoulders, and a few hairs of a beard
    hairline(c,J,.008,front=.17,back=-.05,side=.12,mat='grey')
    for s,n in((1,'l'),(-1,'r')):
        for i,(x,y,l) in enumerate(((.084,-.012,.30),(.080,.040,.34),(.050,.078,.36))):
            P=curve([(s*x,y,h+.075),(s*(x+.012),y-.004+.012*i,h-.02),(s*(x+.030),y-.030+.022*i,h-.10-l*.18),(s*(x+.034),y-.052+.040*i,h-.02-l)],3); b=dyn(c,f'lock_{n}{i}','head',[tuple(q) for q in P]); c.part('lk',tube(curve(P,12),lambda t:.0135*(1-.72*t),7),'grey',b,p=4)
    B=S().add(cap((0,-.086,h+.010),(.003,-.094,h-.075),.0125,.003)).mir(lambda s:cap((s*.010,-.086,h+.012),(s*.007,-.094,h-.045),.008,.002),.006); c.part('beard',sculpt(B,(-.03,-.12,h-.09),(.03,-.06,h+.03),.0035),'grey',['head'],tris=300)
    # ---- the headdress. A veil, and over it a curtain of cords down to the middle of the nose: there is no way to look in
    q_=lambda a,r=0,zz=.0:(math.sin(a)*(.1035*k+r),.004-math.cos(a)*(.1235*k+r),h+zz*k)
    veil=loft([((0,.004,h+zz*k),(.1005+dr)*k,(.1195+dr)*k) for zz,dr in((.076,.0005),(.110,.0),(.170,.0))],40,lip=.003); c.part('veil',veil,'veil',['head'],ao=False)
    import bmesh
    me=c.parts[-1].data; bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.delete(bm,geom=[v for v in bm.verts if v.co.y>.034],context='VERTS'); bm.to_mesh(me); bm.free()
    N=27
    for i in range(N):
        a=(i/(N-1)-.5)*math.radians(188); u=abs(i/(N-1)-.5)*2; low=.064+.009*math.sin(i*2.1)-.007*(i%3==0)-(.045*max(0,u-.62)/.38); P=[q_(a,.0065,.176),q_(a,.0100,.130),q_(a,.0085,.092),q_(a,.0070,low)]
        c.part('cd',tube(curve(P,8),.0063,6),'cord',['head'],ao=False)
        if i%4==1: c.part('bd',loft([(np.array(P[3])+A(0,0,.007),.0075,.0075),(np.array(P[3])-A(0,0,.006),.0085,.0085)],8,lip=.002),'iron',['head'],ao=False)
    for s,n in((1,'l'),(-1,'r')):        # four long ones on each side, with iron at the end
        for i,a in enumerate((78,92,106,120)):
            a=math.radians(a)*s; p0=np.array(q_(a,.012,.170)); P=[p0,p0+A(s*.008,-.002,-.13),p0+A(s*.016,-.006,-.27-.03*(i%2))]; b=dyn(c,f'fr{n}{i}','head',P); c.part('cl',tube(curve(P,7),.0056,6),'cord',b,p=4); c.part('bl',bell(P[2]+A(0,0,.004),(0,0,-1),.030,.0105),'bell',[b[-1]])
    p=Paint('zairan_band',1024,256,ink); p.rect(0,0,1,.16,red); p.rect(0,.84,1,.16,red)
    for i in range(16): p.line([(i/16+.012,.30),(i/16+.031,.70),(i/16+.050,.30)],9,ash,.9)
    c.mat('band',tex=p.save()); c.part('band',loft([((0,.005,h+.158*k),.1085*k,.1285*k),((0,.006,h+.212*k),.1080*k,.1270*k)],36,lip=.006),'band',['head'])
    cp=S().add(ell((0,.012*k-.005,h+.137*k),(.0965*k,.1155*k,.1165*k))); cp.keep(plane((0,0,-1),-(h+.196*k)),.004); c.part('cap',sculpt(cp,(-.12,-.14,h+.16),(.12,.15,h+.27),.0065),'cap',['head'],tris=900,smooth=1)
    c.part('toli',sculpt(S().add(ell((0,-.1335*k,h+.190*k),(.026,.0085,.026))).cut(ell((0,-.146*k,h+.190*k),(.017,.0085,.017)),.003),(-.04,-.16,h+.13),(.04,-.09,h+.23),.0036),'iron',['head'],tris=420)
    for s in(1,-1):       # two small iron horns
        H=curve([(s*.052*k,-.105*k,h+.205*k),(s*.070*k,-.122*k,h+.240*k),(s*.096*k,-.116*k,h+.280*k),(s*.102*k,-.088*k,h+.325*k)],9); c.part('hn',tube(H,lambda t:.0125*(1-.80*t)+.0012,9),'iron',['head']); c.part('hb',loft([(H[0]-A(0,-.004,.004),.0165,.0165),(H[1],.0145,.0145)],12,lip=.003),'iron',['head'])
    def feather(base,d,L,sd,w,mat,bones,bend=(0,.03,0),n=10):
        d=np.array(d,float); d/=np.linalg.norm(d); fe=lambda s:w*math.sin(min(1,.13+s*.88)*math.pi)**.55*(1-.25*(s>.55)*math.sin(s*39)**2)+.0025; Q=curve([base,base+d*L*.45+np.array(bend)*.18,base+d*L+np.array(bend)],n); c.part('fe',ribbon(Q,fe,.0045,side=sd),mat,bones); c.part('qu',tube(Q,lambda t:.0026*(1-.7*t),4),'grey',bones,ao=False)
    for i in range(11):    # crow feathers: they do not stand like a crown, they lie back like something that has just landed
        t=(i-5)/5; a=t*1.60+math.pi if i%2 else t*1.35+math.pi; b0=np.array((math.sin(a)*.088*k,.012-math.cos(a)*.098*k,h+.206*k)); feather(b0,(math.sin(a)*.62+.10*math.sin(i*5),.55-math.cos(a)*.28,1.05-.34*abs(t)),.235+.05*math.sin(i*2.7)-.05*abs(t),(math.cos(a),math.sin(a),0),.062,'crow',['head'],bend=(.012*math.sin(i*3),.045,-.02))
    for i in range(4): a=math.radians(100+i*13); feather(np.array(q_(a,.004,.185)),(.42,.25,-.5+.24*i),.19+.02*(i%2),(.3,.6,.8),.046,'crow',['head'],bend=(.02,.02,-.03),n=8)
    # ---- the robe
    T=s_torso(J,M); D=T.grow(.017); D.add(cap((0,.024,z(.34)),(0,.020,z(.50)),.118,.085),.05); D.keep(plane((0,0,1),z(.545)),.004); D.keep(plane((0,0,-1),-z(.05)),.004)
    p=Paint('zairan_robe',2048,1024,bk); y0,y1=z(-.05),z(.56); v=lambda t:(z(t)-y0)/(y1-y0)
    for _ in range(500): x,y=rng.random(2); p.line([(x,y),(x+.006*(rng.random()-.5),y+.06*rng.random())],2,('#382f3a','#1e1820')[_%2],.6)
    for i,t in enumerate((.15,.205,.26,.315,.37)):      # ribs, sewn on in cord: the robe is a body too
        for s in(1,-1):
            for u0 in(.5,0,1): w=.150-.012*i; p.line(p.smooth([(u0+s*.018,v(t+.004)),(u0+s*w*.55,v(t+.020)),(u0+s*w,v(t-.016))]),17,'#64192a'); p.line(p.smooth([(u0+s*.018,v(t+.004)),(u0+s*w*.55,v(t+.020)),(u0+s*w,v(t-.016))]),7,ash,.85)
    for u0 in(.5,0,1): p.line([(u0,v(.09)),(u0,v(.42))],30,red); p.line([(u0,v(.09)),(u0,v(.42))],5,ash,.8)
    p.rect(0,v(.47),1,.2,red); p.rect(0,v(.465),1,.010,ash)
    c.mat('robe',tex=p.save()); c.part('robe',sculpt(D,(-.30,-.22,z(-.02)),(.30,.22,z(.57)),.0075),'robe',['hips','spine','chest','shoulder_L','shoulder_R'],uv=uv_cyl((0,0,y0),(0,0,y1)),tris=5200,smooth=1)
    # a mantle of short crow feathers on thin shoulders
    Ar=s_arm(J,M*.76); G=S().add(D.grow(.006)).mir(lambda s_:lambda p_:Ar(p_*np.array((s_,1,1),np.float32))-.026,.03)
    for row,(n,r0,L,w,tz) in enumerate(((22,1.0,.185,.062,.415),(20,.74,.150,.058,.470),(16,.46,.125,.052,.505))):
        for i in range(n):
            a=(i+.5*(row%2))/n*2*math.pi; dx,dy=math.sin(a),-math.cos(a)
            if row==0 and dy<-.80: continue                     # open over the breastbone, so that the iron can be seen
            o=np.array((dx*(J['sw']+.050)*r0,.012+dy*.115*r0,z(.72))); q0=np.array(drape(G,[o],out=(0,0,1),t=.006,n=90)[0],float); q0[2]=max(q0[2],z(.33)); out=np.array((dx*.62,dy*.42,-.86+.10*row))
            feather(q0+A(0,0,.004),out,(L+.022*math.sin(i*2.3)),(-dy,dx,.15*dx),w,'mantle',['chest','shoulder_L','shoulder_R'],bend=(dx*.022,dy*.012,-.030),n=7)
    c.part('collar',loft([((0,.014,z(.500)),.094,.090),((0,.018,z(.532)),.074,.076),((0,.022,z(.556)),.069,.073)],28),'t1',['chest','neck'])
    # iron plates: on the chest, on the back, along the belt. Each is as long as a finger
    pl=[]
    def nrm_(F_,P): e=.004; g=np.array([float(F_(np.array([P+d],np.float32))[0]-F_(np.array([P-d],np.float32))[0]) for d in np.eye(3)*e]); return g/(np.linalg.norm(g)+1e-9)
    for tz,xs,sy in((.300,(-.105,-.063,-.021,.021,.063,.105),-1),(.225,(-.085,-.043,0,.043,.085),-1),(.360,(-.10,-.06,-.02,.02,.06,.10),1),(.285,(-.11,-.066,-.022,.022,.066,.11),1),(.210,(-.09,-.045,0,.045,.09),1),(.135,(-.10,-.05,0,.05,.10),1)):
        for x in xs: P=np.array(drape(D,[(x,sy*.5,z(tz))],out=(0,sy,0),t=.007,n=80)[0],float); nn=nrm_(D,P); pl.append((P-A(0,0,.012),nn+A(0,0,-.12),(0,0,1),.0150,.0290,.0026))
    c.part('plate',boxes(pl),'plate',['hips','spine','chest'],flat=True)
    a,e,w=J['S'],J['E'],J['W']; s_=Paint('zairan_sleeve',1024,1024,bk)
    for _ in range(260): x,y=rng.random(2); s_.line([(x,y),(x+.01*(rng.random()-.5),y+.07*rng.random())],2,('#392f3b','#1e1820')[_%2],.6)
    s_.rect(0,.70,1,.30,'#64192a'); s_.rect(0,.69,1,.012,ash); s_.rect(0,.955,1,.045,ink)
    for i in range(12): s_.line([(i/12+.02,.74),(i/12+.042,.88),(i/12+.064,.74)],8,ash,.8)
    c.mat('sleeve',tex=s_.save()); pair(c,'sleeve',loft([(a-AD*.03,.052,.058),(a+AD*.05,.060,.064),(a*.5+e*.5,.052,.055),(e,.054,.058),(e*.55+w*.45,.076,.094),(e*.16+w*.84,.096,.128)],30,closed=(True,False),wave=lambda t,v_:.05*v_*math.sin(t*7+1)),'sleeve',['shoulder_L','upperarm_L','forearm_L'])
    pair(c,'arm',sculpt(s_arm(J,M*.76),(.08,-.1,w[2]-.06),(w[0]+.09,.1,a[2]+.1),.0070),'skin',['upperarm_L','forearm_L'],tris=1000,smooth=1,cav=True)
    pair(c,'fist',sculpt(s_fist(J,.95),w-A(.08,.08,.14),w+A(.13,.08,.06),.0046),'skin',['hand_L'],tris=1700,smooth=1,cav=True)
    for i in range(3): t0=.60+.13*i; P0=e*(1-t0)+w*t0; pair(c,'wrap',loft([(P0-AD*.009,.0365-.004*i,.0355-.004*i),(P0+AD*.009,.0360-.004*i,.0350-.004*i)],18,lip=.003),'tw',['forearm_L'],p=6)
    for i in range(6):      # strips and bells under the sleeves
        for s,n in((1,'L'),(-1,'R')):
            t0=.12+.155*i; p0=(e*(1-t0)+w*t0+A(-.060-.030*t0,.0,-.055-.030*t0))*A(s,1,1); L=.17+.05*math.sin(i*2+s); P=[p0,p0+A(-.010*s,.012,-L*.5),p0+A(-.014*s,.018,-L)]; b=dyn(c,f'sr{i}{n}','forearm_'+n,P)
            if i%3==1: c.part('sc',tube(curve(P,6),.0042,5),'cord',b,p=4); c.part('sb',bell(P[2],(0,0,-1),.038,.0135),'bell',[b[-1]])
            else: c.part('st',ribbon(curve(P,6),lambda t:.024-.007*t,.0045,side=(.7,0,-.7*s)),('t0','t1','t2')[(i+(s<0))%3],b,p=4)
    # ---- below the belt: cloth to the shin, and over it everything that hangs
    p=Paint('zairan_skirt',2048,1024,bk)
    for _ in range(700): x,y=rng.random(2); p.line([(x,y),(x+.004*(rng.random()-.5),y+.09*rng.random())],2,('#392f3b','#1e1820')[_%2],.6)
    for i in range(8): p.poly([(i/8+.045,0),(i/8+.080,0),(i/8+.066,.80)],'#5a1722')
    p.rect(0,.86,1,.14,'#64192a'); p.rect(0,.85,1,.010,ash); [p.line([(i/36,.88),(i/36+.014,.97),(i/36+.028,.88)],6,ash,.75) for i in range(36)]
    c.mat('skirt',tex=p.save()); wv=lambda t,v_:v_*(.055*math.sin(t*9)+.03*math.sin(t*4+1)); R_=[(.09,.122,.108),(-.02,.158,.140),(-.2,.204,.186),(-.42,.240,.228),(-.74,.284,.276)]
    c.part('skirt',loft([((0,.006,z(q)),x,y) for q,x,y in R_],72,wave=wv),'skirt',[],weights=skirtw(J,z(.02),z(-.30),.95,.72))
    c.mat('lining',hexc('#130f14'),outline=0); c.part('lining',loft([((0,.006,z(-.732)),.276,.268),((0,.006,z(-.725)),.17,.165),((0,.006,z(-.72)),.05,.05)],40,closed=(False,True),lip=0),'lining',[],weights=skirtw(J,z(.02),z(-.30),.95,.72),ao=False)
    c.part('belt',loft([((0,.004,z(.045)),.128,.114),((0,.004,z(.062)),.136,.122),((0,.004,z(.105)),.136,.122),((0,.004,z(.120)),.127,.113)],40),'belt',['hips','spine'])
    pl=[]
    for i in range(13): t=(i-6)*.42; d=A(math.sin(t),-math.cos(t),0); pl.append((A(d[0]*.140,.004+d[1]*.127,z(.070)),d,(0,0,1),.0165,.0235,.0030))
    c.part('bplate',boxes(pl),'plate',['hips'],flat=True)
    NS=18
    for i in range(NS):
        t=(i+.5)/NS*2*math.pi; x,y=math.sin(t),-math.cos(t); kind=i%6; end=(.150,.24,.115,.30,.17,.215)[kind]+.02*math.sin(i*1.9); lerp=lambda zz:np.interp(-(zz-z(0)),[-(z(q)-z(0)) for q,_,_ in R_],[r[1] for r in R_]); ly=lambda zz:np.interp(-(zz-z(0)),[-(z(q)-z(0)) for q,_,_ in R_],[r[2] for r in R_])
        P=[]
        for zz in(z(.062),z(-.17),z(-.40),end): g=1+wv(t,min(1,max(0,(z(.09)-zz)/(z(.09)-z(-.74))))); g=max(g,1.0); P.append((x*(lerp(zz)*g+.016),.006+y*(ly(zz)*g+.016),zz))
        b=dyn(c,f'rb{i}','hips',P); sd=(-y,x,0)
        if kind in(0,2,4): c.part('rb',ribbon(curve(P,10),lambda u,k_=kind:.040+.012*math.sin(u*2.6)-(.016*u if k_==2 else 0),.0055,side=sd),('t0','t1','t2')[kind//2],b,p=4)
        else: c.part('rc',tube(curve(P,10),.0055,6),'tw' if kind==3 else 'cord',b,p=4)
        if kind in(1,5): c.part('rb_',bell(np.array(P[3])+A(0,0,.004),(0,0,-1),.056,.0205),'bell',[b[-1]])
        if kind==3:       # a chain of plates
            Q=curve(P,10); c.part('rp',boxes([(np.array(Q[j])+np.array((x,y,0))*.004,(x,y,0),(0,0,1),.0140,.0300,.0026) for j in(3,5,7,9)]),'plate',b,p=4,flat=True)
        if kind==0: c.part('re',boxes([(np.array(P[3])+A(0,0,.012),(x,y,0),(0,0,1),.0230,.0110,.0032)]),'iron',[b[-1]],flat=True)
    c.mat('trouser',hexc('#17131a')); pair(c,'leg',sculpt(s_leg(J,.84,.008).keep(plane((0,0,1),J['hipj']-.08),.01),(-.0,-.14,.1),(.25,.14,J['hipj']+.05),.0085),'trouser',['hips','thigh_L','shin_L'],tris=1300,smooth=1,p=6)
    boots(c,boottex('zairan_boot','#231c22','#4d1820','#37292a','#120e12'),top=.41,k=1.0)
    # ---- the drum. A hoop of dark wood, old hide, and a hole that somebody tore from the other side
    W=J['W']; g=W+AD*.058*.95; ce=drum_at(J); sd,fr,d=frame(AD); q=Paint('zairan_drum',1024,1024,'#a08b6c')
    for _ in range(420): t,r=rng.random()*6.283,.5*rng.random()**.5; q.blob(.5+r*math.cos(t),.5+r*math.sin(t),.02+.03*rng.random(),.02+.03*rng.random(),('#8a7558','#b5a07f','#6f5c46')[_%3],.16,True)
    q.blob(.5,.5,.42,.42,'#1a1210',.85,True); q.blob(.5,.5,.30,.30,'#0b0708',.95,True)
    q.line([(.5+.415*math.cos(i/60*6.283),.5+.415*math.sin(i/60*6.283)) for i in range(61)],9,red); q.line([(.5+.385*math.cos(i/60*6.283),.5+.385*math.sin(i/60*6.283)) for i in range(61)],4,'#3a1216')
    for i in range(9): t=i/9*6.283+.2; x,y=.5+.335*math.cos(t),.5+.335*math.sin(t); q.line([(x-.022*math.sin(t),y+.022*math.cos(t)),(x+.030*math.cos(t),y+.030*math.sin(t)),(x+.022*math.sin(t),y-.022*math.cos(t))],8,red)
    for i in range(40): t=i/40*6.283; q.line([(.5+.462*math.cos(t),.5+.462*math.sin(t)),(.5+.488*math.cos(t+.03),.5+.488*math.sin(t+.03))],6,'#2a1c18')
    q.rect(0,0,.055,.055,'#33221c'); q.rect(.945,0,.055,.055,'#000000'); q.rect(0,.945,.055,.055,red); q.rect(.945,.945,.055,.055,ash); fixed=lambda G,u:(G[0],G[1],np.tile(np.array(u),(len(G[0]),1))); c.mat('drum',tex=q.save()); at=lambda r,t,off=0:ce+AD*off+(-sd*math.sin(t)+fr*math.cos(t))*r; uvp=lambda r,t:(.5+.5*r/DR*math.sin(t),.5+.5*r/DR*math.cos(t))
    hoop=loft([(ce-AD*.040,DR,DR),(ce-AD*.0,DR+.004,DR+.004),(ce+AD*.040,DR,DR)],44,lip=.016); c.part('dframe',(hoop[0],hoop[1],np.full((len(hoop[0]),2),.026)),'drum',['hand_L'])
    n=len(TORN); V=[]; UV=[]; F=[]; ts=np.linspace(0,2*math.pi,n+1)[:-1]
    for r in(DR-.006,None,0):
        for i,t in enumerate(ts): rr=r if r else (TORN[i]+.5*(DR-TORN[i]) if r is None else TORN[i]); V.append(at(rr,t,.036-(0 if r else .004 if r is None else -.006*math.sin(i*2.3)))); UV.append(uvp(rr,t))
    for j in(0,1):
        for i in range(n): a_=j*n+i; b_=j*n+(i+1)%n; F.append((a_,b_,b_+n,a_+n))
    nn=np.cross(V[1]-V[0],V[n]-V[0]); F=F if nn@AD>0 else [tuple(reversed(x)) for x in F]; c.part('dskin',(np.array(V),F,np.array(UV)),'drum',['hand_L'],ao=False)
    for i in range(1,n,5):       # the edges of the hole curl towards us
        t0,t1=ts[i],ts[(i+3)%n]; tm=(ts[i]+ts[(i+1)%n]*2)/3 if i+3<n else ts[(i+1)%n]; r0,r1=TORN[i],TORN[(i+3)%n]; tip=at(max(.02,TORN[(i+1)%n]*.62),tm,.036+.030); V2=np.array([at(r0+.004,t0,.037),at(r1+.004,t1,.037),at((r0+r1)*.42,tm,.036+.016),tip]); c.part('flap',(V2,[(0,1,2),(0,2,3),(1,3,2)],np.array([uvp(.14,t0),uvp(.14,t1),uvp(.16,tm),uvp(.17,tm)])),'drum',['hand_L'],ao=False)
    V=[at(0,0,.012)]+[at(DR-.012,t,.012) for t in ts]; F=[(0,i+1,(i+1)%n+1) for i in range(n)]; nn=np.cross(V[1]-V[0],V[2]-V[0]); F=F if nn@AD>0 else [tuple(reversed(x)) for x in F]; c.mat('hole',(0,0,0),outline=0); c.part('hole',(np.array(V),F),'hole',['hand_L'],ao=False)
    for s in(1,-1): V=tube([g+A(0,.0,0)+AD*.052,g+fr*.10*s+AD*.050,ce-AD*.018+fr*(DR-.006)*s],.0095,8); c.part('grip',(V[0],V[1],np.full((len(V[0]),2),.026)),'drum',['hand_L'])
    for i in range(7): t=math.pi*(.62+.76*i/6); p0=at(DR+.004,t,.0); P=[p0,p0+A(0,0,-.055),p0+A(0,0,-.115-.02*(i%3))]; b=dyn(c,f'dr{i}','hand_L',P); c.part('dt',fixed(ribbon(curve(P,5),.016,.004,side=(.7,0,.7)),((.026,.974),(.026,.026),(.974,.974))[i%3]),'drum',b,p=4)
    # the beater: the lower bone of some animal's leg, with the hoof still on it
    g=(W+AD*.058*.95)*A(-1,1,1); P=[g+A(0,.115,.006),g+A(0,.03,0),g+A(0,-.09,.004),g+A(0,-.20,-.004)]; c.part('bone',tube(curve(P,14),lambda t:.0115+.0065*(2*t-1)**4+.004*math.exp(-((t-.05)/.08)**2),10),'blade',['hand_R'])
    Hf=S().add(ell(tuple(g+A(0,-.205,-.004)),(.019,.026,.019))).add(cap(tuple(g+A(0,-.212,-.004)),tuple(g+A(0,-.262,.016)),.019,.031),.012).cut(box(tuple(g+A(0,-.305,.03)),(.0035,.055,.06),.002),.004).keep(plane((0,-1,.45),float((g+A(0,-.268,.012))@A(0,-1,.45))/1.0966),.004)
    c.mat('hoof',hexc('#2b2422')); c.part('hoofb',sculpt(Hf,g+A(-.06,-.33,-.07),g+A(.06,-.15,.08),.0052),'hoof',['hand_R'],tris=700,smooth=1); c.part('bw',fixed(loft([(g+A(0,-.150,.002),.0155,.0155),(g+A(0,-.182,-.002),.0165,.0165)],12,lip=.003),(.026,.974)),'drum',['hand_R'])
    # ---- sitting he has another lap (see khaan.py): black cloth over crossed knees, the strips lying round it
    lL=np.linalg.norm(J['K']-J['HJ'])+np.linalg.norm(J['AN']-J['K']); gz=.900*lL; c.gz=gz; q=AWAY; e_=lambda c_,r:ell((c_[0],c_[1]+q,c_[2]),r); kp=lambda a_,b_,ra,rb:cap((a_[0],a_[1]+q,a_[2]),(b_[0],b_[1]+q,b_[2]),ra,rb)
    Lp=S().add(e_((0,.010,gz+.14),(.150,.140,.185))).add(e_((0,-.19,gz+.045),(.27,.22,.075)),.07); Lp.mir(lambda s:kp((s*.085,-.02,gz+.140),(s*.300,-.355,gz+.105),.078,.068),.05).mir(lambda s:kp((s*.29,-.37,gz+.090),(s*.05,-.445,gz+.062),.064,.060),.05); Lp.add(e_((0,-.175,gz+.004),(.42,.375,.028)),.055)
    for i in range(22): t=i/22*2*math.pi; r_=1+.07*math.sin(t*5+1)+.04*math.sin(t*9); Lp.add(e_((math.sin(t)*.405*r_,-.175-math.cos(t)*.355*r_,gz+.004),(.066,.066,.012+.010*(i%2))),.03)
    Lp.keep(plane((0,0,-1),-gz),.003); x0,x1,y0_,y1_=-.56,.56,-.70+q,.42+q; U_=lambda x,y:((x-x0)/(x1-x0),(y+q-y0_)/(y1_-y0_)); p=Paint('zairan_lap',1024,1024,bk); rg=lambda k_,n_=140:[U_(math.sin(t)*.475*k_*(1+.07*math.sin(t*5+1)),-.175-math.cos(t)*.425*k_*(1+.07*math.sin(t*5+1))) for t in np.linspace(0,2*math.pi,n_)]
    for _ in range(500): x,y=rng.random(2); p.line([(x,y),(x+.02*(rng.random()-.5),y+.05*rng.random())],2,('#392f3b','#1e1820')[_%2],.6)
    p.line(rg(.93),58,'#64192a'); p.line(rg(.865),7,ash)
    for i in range(44): t=i/44*2*math.pi; f_=lambda k_,dt:(lambda T_:U_(math.sin(T_)*.475*k_*(1+.07*math.sin(T_*5+1)),-.175-math.cos(T_)*.425*k_*(1+.07*math.sin(T_*5+1))))(t+dt); p.line([f_(.895,0),f_(.965,.045),f_(.895,.09)],5,ash,.75)
    one=lambda co:{'hips':np.ones(len(co))}
    c.mat('lap',tex=p.save()); c.part('lap',sculpt(Lp,(-.58,-.70+q,gz-.02),(.58,.42+q,gz+.36),.0080),'lap',[],weights=one,uv=lambda V,N_:(np.stack([(V[:,0]-x0)/(x1-x0),(V[:,1]-y0_)/(y1_-y0_)],1),False),tris=4000,smooth=1)
    for n_,cc in(('lap0','#2d262f'),('lap1','#7f1d29'),('lap2','#5b5550')): c.mat(n_,hexc(cc))
    c.mat('lapbell',hexc('#4e4b4d'),gloss=.7)
    for i in range(16):
        t=(i+.5)/16*2*math.pi+.1*math.sin(i*3.); d_=np.array((math.sin(t),-math.cos(t),0)); n_=np.array((math.cos(t),math.sin(t),0)); o_=np.array((math.sin(t)*.38,-.175-math.cos(t)*.33+q,gz+.030)); L_=.17+.05*math.sin(i*2.3); P=[o_,o_+d_*L_*.45+n_*.016*math.sin(i)-A(0,0,.010),o_+d_*L_+n_*.05*math.sin(i*1.7)-A(0,0,.022)]
        c.part('ls',ribbon(curve(P,7),.034 if i%4 else .012,.006,side=tuple(n_)),f'lap{i%3}',[],weights=one)
        if i%4==0: c.part('lb',bell(P[2]+A(0,0,.012),d_-A(0,0,.05),.050,.0190),'lapbell',[],weights=one)
    for ob in c.parts:
        if ob.name.split('.')[0] in('skirt','belt','collar','lining','band','sleeveL','sleeveR'): bm=bmesh.new(); bm.from_mesh(ob.data); bmesh.ops.remove_doubles(bm,verts=bm.verts[:],dist=2e-5); bm.to_mesh(ob.data); bm.free()
    return c

def clean(c):
    """the lap goes back to its place"""
    me=c.body.data; lap={i for i,m in enumerate(me.materials) if m.name.startswith('lap')}; mv={v for p in me.polygons if p.material_index in lap for v in p.vertices}
    for v in mv: me.vertices[v].co.y-=AWAY
def points(J):
    """for the game: the middle of the drum, a point in front of it and one at its upper edge; the hoof"""
    r=lambda q:[round(float(x),4) for x in q]; ce=drum_at(J); sd,fr,d=frame(AD); g=(J['W']+AD*.058*.95)*A(-1,1,1)
    return dict(drum=['hand_L',*r(ce+AD*.026)],drumN=['hand_L',*r(ce+AD*.126)],drumU=['hand_L',*r(ce+AD*.026+fr*.1)],hoof=['hand_R',*r(g+A(0,-.25,.01))],hold=['hand_R',*r(g)],crown=['head',0,.0,round(float(J['head']+.23*J['hs']),4)])
# ------------------------------------------------------------------ how he moves
# He does not hurry and he does not step hard. He looks at the ground in front of him; it is other things that move.
import outcome
X=lambda **k:k
RIGID={'throwHit'}
STANCE=dict(hp=(-.03,0,-.055),h=(42,3,0),c=(46,17,0),n=(4,15,-3),lh=(.50,-.17,-.24),rh=(.20,-.20,-.62),le=(-.35,1,-.35),re=(-.7,-.7,-.1),wL=(.10,0,1),wLk=.8,
    lf=(.27,.05,0),rf=(-.29,-.06,0),lfr=(18,0),rfr=(60,0),wR=(.62,-.10,-.78),wRk=1)
S_=lambda f,a,b:(lambda t:t*t*(3-2*t))(float(np.clip((f-a)/(b-a),0,1)))
wob=lambda f,a,b:.5-.5*math.cos(np.clip((f-a)/(b-a),0,1)*2*math.pi)
def fight(clip,st,lie):
    U0=lie['hp'][2]
    def breathe(f,p,T=80,k=1):
        a=math.sin(f/T*2*math.pi); b=math.sin(f/T*2*math.pi-.9); p['hp'][2]+=.005*a*k; p['c'][1]+=1.1*b*k; p['lh'][2]+=.010*b*k; p['rh'][2]+=.008*b*k; p['n'][1]-=.5*b*k
    def idle(f,p):      # he hardly breathes. Once, his head tips over to listen, too quickly, and comes back slowly
        breathe(f,p,160,1.2); a=f/160*2*math.pi; p['hp'][1]+=.014*math.sin(a); p['c'][2]+=1.5*math.sin(a-.5); q=S_(f,96,100)*(1-S_(f,118,150)); p['n'][2]+=19*q; p['n'][0]+=6*q
    clip('idle',[(0,{},'l'),(160,{},'l')],160,extra=idle)
    def walk(dr):       # the robe goes, the shoulders stay where they are
        def ex(f,p):
            t=f/36*2*math.pi*dr
            for k,ph,b in(('l',0,STANCE['lf']),('r',math.pi,STANCE['rf'])):
                a=t+ph; p[k+'f'][0]=b[0]*.40+.185*math.cos(a); p[k+'f'][2]=max(0,-math.sin(a))*.050; p[k+'fr'][1]+=14*max(0,-math.sin(a+.55))
            p['hp'][2]+=.004*math.cos(2*t)-.006; p['hp'][1]+=.010*math.sin(t); p['c'][1]+=3*dr; p['h'][0]-=3*math.cos(t); p['c'][0]+=1.5*math.cos(t-.25)
        return ex
    clip('walkF',[(0,{},'l'),(36,{},'l')],36,extra=walk(1)); clip('walkB',[(0,{},'l'),(36,{},'l')],36,extra=walk(-1))
    sl=X(hp=(.08,0,-.13),h=(40,12,0),c=(40,36,0),n=(4,20,0),lh=(.74,.10,-.10),rh=(-.30,-.34,-.62),lf=(.46,.05,.03),rf=(-.50,-.06,.03),rfr=(40,34)); clip('dashF',[(0,{},'l'),(6,sl,'o'),(13,{**sl,'hp':(.07,0,-.10),'lf':(.34,.05,0),'rf':(-.28,-.06,.05)},'s'),(20,{},'s')],20)
    sb=X(hp=(-.09,0,-.10),h=(48,-3,0),c=(52,2,0),n=(4,18,0),lh=(.66,-.10,.06),rh=(.30,-.10,-.50),lf=(.42,.05,.06),rf=(-.44,-.06,.03),lfr=(18,-12)); clip('dashB',[(0,{},'l'),(6,sb,'o'),(15,{**sb,'lf':(.28,.05,.02),'rf':(-.36,-.06,0)},'s'),(22,{},'s')],22)
    cr=X(hp=(-.05,0,-.42),h=(42,12,0),c=(48,32,0),n=(6,8,0),lf=(.34,.10,0),rf=(-.34,-.10,.05),rfr=(52,34),lh=(.60,.02,-.06),rh=(.30,-.24,-.50),wR=(.80,-.1,-.55)); c_=lambda **k:{**cr,**k}
    clip('crouch',[(0,{},'l'),(6,cr,'o'),(60,cr,'l')],60,extra=lambda f,p:breathe(f,p,54) if f>6 else None)
    bk=X(hp=(-.06,0,-.10),h=(34,0,0),c=(30,10,0),n=(6,20,0),lh=(.50,-.14,.14),le=(-.1,.7,-1),rh=(.40,.10,-.10),re=(.1,-.7,-1),wR=(.1,.3,.95)); clip('block',[(0,{},'l'),(4,bk,'o'),(30,bk,'l')],30)
    bc=c_(lh=(.50,-.14,.16),le=(-.1,.7,-1),rh=(.40,.10,-.06),re=(.1,-.7,-1),wR=(.1,.3,.95),n=(6,16,0)); clip('blockC',[(0,cr,'l'),(4,bc,'o'),(30,bc,'l')],30)
    # -- the rim of the drum, short and flat
    pj=X(hp=(.07,0,-.08),h=(48,6,0),c=(68,16,0),n=(4,10,0),lh=(1.0,-.03,.02),le=(-.2,.9,-.4),lf=(.36,.05,0),wL=(0,-.35,1),wLk=1); clip('lp',[(0,{},'l'),(3,X(lh=(.40,-.06,-.02),c=(42,13,0)),'s'),(6,pj,'x'),(9,pj,'l'),(18,{},'s')],18,(6,3))
    pc=c_(c=(66,32,0),lh=(1.0,-.02,-.08),wL=(0,-.35,1),wLk=1); clip('clp',[(0,cr,'l'),(3,c_(lh=(.40,-.04,-.02)),'s'),(6,pc,'x'),(9,pc,'l'),(18,cr,'s')],18,(6,3))
    lk_=X(hp=(.05,0,-.03),h=(16,-4,0),c=(30,8,0),n=(4,12,0),rf=(.90,-.02,.44),rfr=(12,10),rfs=0,rk=(.3,-.2,.6),lf=(.05,.05,0),lh=(.52,.10,-.24),rh=(-.05,-.34,-.56)); clip('lk',[(0,{},'l'),(4,X(hp=(.03,0,-.04),h=(24,0,0),rf=(.15,-.06,.30),rfr=(20,30),lf=(.08,.05,0)),'s'),(7,lk_,'x'),(10,lk_,'l'),(21,{},'s')],21,(7,3))
    # -- the hoof, from over his head, all the way down the arm
    wd=X(hp=(-.07,0,-.05),h=(56,-2,0),c=(80,-2,0),n=(6,8,0),lh=(.62,.04,.02),rh=(-.40,-.36,.60),re=(-.7,-.8,.2),wR=(-.55,-.2,.80)); hit=X(hp=(.10,0,-.12),h=(4,12,0),c=(-22,28,0),n=(2,14,0),rh=(.98,.06,-.02),re=(-.2,-.9,.3),wR=(.95,.12,-.25),lh=(.24,.24,-.36),lf=(.44,.05,0),rf=(-.42,-.06,.06),rfr=(16,40))
    clip('hp',[(0,{},'l'),(7,wd,'s'),(11,hit,'x'),(15,{**hit,'rh':(.86,.16,-.36),'wR':(.80,.2,-.60),'c':(-26,34,0)},'l'),(33,{},'s')],33,(11,4))
    # -- one slow kick, leaning back, and everything that hangs on him goes with it
    hk_=X(hp=(.08,0,-.01),h=(4,-20,0),c=(26,-10,0),n=(4,10,0),rf=(1.0,-.03,.84),rfr=(4,6),rk=(.3,-.3,.6),lf=(.02,.04,0),lfr=(-10,0),lh=(.42,.34,-.10),rh=(-.32,-.44,-.36),wR=(-.3,-.3,-.9)); clip('hk',[(0,{},'l'),(8,X(hp=(.0,0,-.07),h=(28,4,0),c=(34,16,0),rf=(.12,-.08,.56),rfr=(14,36),rk=(.6,-.3,.5),lf=(.06,.04,0),lh=(.50,.10,-.10),rh=(.10,-.40,-.40)),'s'),(13,hk_,'x'),(18,hk_,'l'),(25,X(hp=(.04,0,-.07),rf=(.14,-.07,.20),rfr=(20,16),lf=(.10,.05,0)),'s'),(37,{},'s')],37,(13,5))
    # -- the drum goes up, and whoever is over it goes up with it
    up=X(hp=(.08,0,.03),h=(26,-8,0),c=(18,-16,0),n=(6,-18,0),lh=(.40,-.06,.88),le=(.2,.9,-.2),wL=(.2,-.9,0),wLk=.0,rh=(-.05,-.35,-.66),lf=(.26,.05,0),rf=(-.24,-.06,.08),rfr=(20,44)); clip('chp',[(0,cr,'l'),(5,c_(hp=(-.02,0,-.48),c=(30,46,0),lh=(.52,.0,-.62),le=(-.2,1,.1)),'s'),(9,up,'x'),(14,{**up,'hp':(.08,0,.05)},'l'),(24,X(hp=(.03,0,-.06),lh=(.62,0,.20)),'s'),(38,{},'s')],38,(9,5))
    sw=c_(hp=(-.05,0,-.50),h=(-34,4,0),c=(10,34,0),n=(4,12,0),rf=(1.02,-.05,.02),rfr=(-26,-16),lf=(.0,.06,.03),lfr=(-20,30),lh=(.44,.40,-.22),rh=(.10,-.55,-.56),wR=(.3,-.6,-.6)); clip('chk',[(0,cr,'l'),(6,c_(h=(56,14,0),c=(66,34,0),rf=(-.46,-.34,.05)),'s'),(11,sw,'o'),(16,{**sw,'h':(-70,4,0),'rf':(.88,.38,.02)},'l'),(27,c_(h=(12,10,0)),'s'),(38,cr,'s')],38,(11,5))
    tuck=X(hp=(0,0,.02),h=(38,8,0),c=(44,22,0),lf=(.18,.07,.26),rf=(-.14,-.08,.16),lfr=(12,30),rfr=(40,48),lh=(.56,.14,.06),rh=(.10,-.34,-.36)); t_=lambda **k:{**tuck,**k}
    dn=t_(h=(16,12,0),c=(-14,38,0),n=(0,20,0),rh=(.72,.04,-.60),re=(0,-.9,.4),wR=(.50,.06,-.86),lh=(.24,.42,.20)); clip('jp',[(0,tuck,'l'),(4,t_(rh=(-.1,-.36,.70),re=(-.6,-.8,.3),c=(62,4,0),wR=(-.4,-.2,.9)),'s'),(7,dn,'x'),(16,dn,'l'),(30,tuck,'s')],30,(7,9))
    kd=X(hp=(0,0,0),h=(10,-8,0),c=(26,12,0),n=(4,20,0),rf=(.66,-.06,-.06),rfr=(10,16),lf=(.10,.08,.34),lfr=(12,46),lh=(.30,.46,.20),rh=(-.20,-.50,.05),wR=(-.2,-.5,-.6)); clip('jk',[(0,tuck,'l'),(8,kd,'x'),(19,kd,'l'),(32,tuck,'s')],32,(8,11))
    # -- s1: one beat on a drum that has no skin where he hits it. Then he points at the place
    ra=X(hp=(-.05,0,-.03),h=(48,-2,0),c=(56,2,0),n=(8,2,6),lh=(.56,-.08,-.02),rh=(.04,-.40,.78),re=(-.6,-.8,.1),wR=(-.2,-.1,1)); bt=X(hp=(.02,0,-.10),h=(34,6,0),c=(24,24,0),n=(6,22,4),lh=(.58,-.02,-.06),rh=(.62,.20,-.02),re=(-.1,-1,.2),wR=(.45,.85,-.05)); pt=X(hp=(.03,0,-.12),h=(26,8,0),c=(12,28,0),n=(4,24,8),lh=(.46,.14,-.30),rh=(.84,.0,-.34),re=(-.1,-1,.1),wR=(.80,.0,-.60),lf=(.34,.05,0))
    clip('s1',[(0,{},'l'),(10,ra,'s'),(12,ra,'l'),(15,bt,'x'),(18,bt,'l'),(24,pt,'s'),(30,pt,'l'),(42,{},'s')],42,(15,1))
    # -- s2: he lifts the drum before him like a window, bends his head, and goes in. What comes out comes from below
    win=X(hp=(.02,0,-.04),h=(40,4,0),c=(48,12,0),n=(4,10,0),lh=(.58,-.10,.20),le=(-.2,1,-.4),rh=(.42,.10,.16),re=(-.2,-1,-.4),wR=(.1,.4,.9)); inn=X(hp=(.18,0,-.18),h=(30,30,0),c=(26,62,0),n=(4,70,0),lh=(.60,-.02,-.10),rh=(.58,.02,-.10),re=(-.1,-1,-.2),wR=(.3,.5,.8),lf=(.40,.05,0),rf=(-.20,-.06,.12),rfr=(40,60))
    low=X(hp=(-.06,0,-.56),h=(56,18,0),c=(74,50,0),n=(8,24,0),lh=(.40,.16,-.40),rh=(-.20,-.40,-.60),re=(-.7,-.7,.2),wR=(-.2,-.2,-.95),lf=(.36,.10,0),rf=(-.34,-.12,.06),rfr=(60,40)); ris=X(hp=(.10,0,.0),h=(4,-4,0),c=(-14,-4,0),n=(2,2,0),rh=(.62,.02,.74),re=(.2,-.9,-.1),wR=(.55,.1,.83),lh=(.20,.32,-.30),lf=(.36,.05,0),rf=(-.30,-.06,.08),rfr=(16,46))
    clip('s2',[(0,{},'l'),(6,win,'o'),(8,win,'l'),(12,inn,'i'),(16,inn,'l'),(27,low,'s'),(29,low,'l'),(33,ris,'x'),(38,{**ris,'hp':(.10,0,.02)},'l'),(46,X(hp=(.02,0,-.08),rh=(.46,-.10,-.10),wR=(.8,0,.2)),'s'),(58,{},'s')],58,(33,5))
    # -- s3: the drum is held out in both hands and pushed against them. It takes from both sides
    ga=X(hp=(-.09,0,-.12),h=(50,6,0),c=(64,18,0),n=(4,20,0),lh=(.34,-.12,-.06),le=(-.3,1,-.5),rh=(.24,.06,-.12),re=(-.3,-1,-.5),wR=(.2,.6,.7),lf=(.24,.05,.02)); gi=X(hp=(.18,0,-.16),h=(30,8,0),c=(36,20,0),n=(4,-14,10),lh=(1.0,-.06,.04),le=(-.2,1,-.2),rh=(.86,.12,.00),re=(-.2,-1,-.2),wR=(.15,.75,.6),lf=(.60,.06,0),rf=(-.46,-.08,.05),rfr=(56,34))
    clip('s3',[(0,{},'l'),(9,ga,'s'),(13,gi,'x'),(18,gi,'l'),(24,{**gi,'hp':(.10,0,-.24),'n':(4,34,14),'c':(36,40,0),'lh':(.70,.0,-.20),'rh':(.60,.06,-.24)},'s'),(42,{},'s')],42,(13,5))
    # -- the hand flat on their chest. They are not thrown. They are told to go
    gr=X(hp=(.10,0,-.07),h=(8,6,0),c=(4,16,0),n=(2,12,0),lh=(.36,.30,-.30),rh=(.92,-.02,.10),re=(-.2,-.9,-.3),wR=(.0,-.5,.85),lf=(.42,.05,0)); clip('throw',[(0,{},'l'),(5,gr,'x'),(8,gr,'l'),(26,{},'s')],26,(5,3))
    hld=X(hp=(.02,0,-.05),h=(20,2,0),c=(20,8,0),n=(4,-2,8),lh=(.50,.06,-.02),rh=(.80,-.06,.34),re=(-.2,-.9,-.3),wR=(-.2,-.4,.9),lf=(.30,.05,0)); clip('throwHit',[(0,gr,'l'),(10,{**gr,'rh':(.78,-.02,.12),'hp':(.05,0,-.06)},'s'),(26,hld,'s'),(30,{**hld,'n':(4,6,-10)},'l'),(35,X(hp=(.08,0,-.12),h=(10,10,0),c=(0,26,0),n=(2,20,0),lh=(.56,-.04,-.04),rh=(.60,.18,-.02),re=(-.1,-1,.2),wR=(.45,.85,-.05),lf=(.40,.05,0)),'x'),(42,X(hp=(.08,0,-.12),h=(10,10,0),c=(0,26,0),n=(2,20,0),lh=(.56,-.04,-.04),rh=(.60,.18,-.02),re=(-.1,-1,.2),wR=(.45,.85,-.05),lf=(.40,.05,0)),'l'),(56,{},'s')],56)
    # -- sup1: a bare palm on the drum. Nobody hears anything
    pl=X(hp=(0,0,.03),h=(62,-6,0),c=(70,-16,0),n=(56,-20,10),lh=(.88,-.08,.30),le=(-.1,.3,-1),wL=(0,-.2,1),wLk=.6,rh=(-.90,-.12,.26),re=(.1,.2,-1),wR=(-.6,-.3,.7),lf=(.20,0,0),rf=(-.20,0,.02),lfr=(48,0),rfr=(90,14)); clip('sup1',[(0,{},'l'),(7,X(hp=(.0,0,-.24),h=(36,14,0),c=(30,46,0),n=(6,44,0),lh=(.44,-.10,-.14),rh=(.48,.14,-.10),re=(-.1,-1,.1),wR=(.3,.8,.4)),'s'),(10,X(hp=(.0,0,-.26),h=(36,16,0),c=(30,50,0),n=(6,50,0),lh=(.44,-.06,-.18),rh=(.46,.18,-.14),re=(-.1,-1,.1),wR=(.3,.8,.4)),'l'),(13,pl,'x'),(27,pl,'l'),(48,{},'s')],48,(13,8))
    # -- the thing has him. The strings are at the wrists, and somebody who has never had two arms is pulling them
    def broken(f,p,a,b):
        q=S_(f,a,a+6)*(1-S_(f,b,b+8)); j=lambda s,T=9:math.sin(math.floor(f/T)*s*2.1)*(1-math.exp(-(f%T)/1.6)); p['n'][2]+=q*(34+12*j(1.)); p['n'][1]+=q*(5+7*j(1.7)); p['c'][2]+=q*7*j(2.3); p['lh'][2]+=q*.10*j(1.3); p['rh'][2]+=q*.10*j(2.9); p['h'][2]-=q*4*j(1.9)
    # from the front he is a coat on two strings: elbows up, hands hanging, toes hardly on the ground
    hang=X(hp=(0,0,.03),h=(66,0,0),c=(70,10,0),n=(62,10,0),lh=(.74,-.12,.10),le=(-.1,.2,1),wL=(.3,.2,1),wLk=.5,rh=(-.72,-.14,.02),re=(.1,.2,1),wR=(-.15,-.1,-1),lf=(.10,0,.03),rf=(-.10,0,.02),lfr=(58,40),rfr=(100,44))
    clip('sup',[(0,{},'l'),(8,X(hp=(-.02,0,-.12),c=(46,38,0),n=(6,48,0),lh=(.48,.0,-.44),rh=(.10,-.24,-.80)),'s'),(18,hang,'b'),(76,hang,'l'),(82,X(hp=(-.04,0,-.40),h=(44,14,0),c=(48,54,0),n=(8,56,0),lh=(.44,.06,-.62),rh=(.24,-.30,-.74),lf=(.32,.10,0),rf=(-.30,-.10,.04),rfr=(54,30)),'i'),(94,X(hp=(-.04,0,-.38),h=(44,14,0),c=(48,50,0),n=(8,50,0),lh=(.44,.06,-.62),rh=(.24,-.30,-.74),lf=(.32,.10,0),rf=(-.30,-.10,.04),rfr=(54,30)),'l'),(110,{},'s')],110,(34,44),extra=lambda f,p:broken(f,p,16,74))
    # -- sup3: he shows them the hole
    sh=X(hp=(.10,0,-.08),h=(28,6,0),c=(34,16,0),n=(4,4,0),lh=(1.0,-.08,.12),le=(-.2,1,-.3),rh=(.10,-.36,-.64),lf=(.44,.05,0)); clip('sup3',[(0,{},'l'),(7,X(hp=(-.05,0,-.09),c=(60,18,0),lh=(.30,-.16,.0)),'s'),(11,sh,'x'),(17,sh,'l'),(44,{},'s')],44,(11,5))
    FC=X(lf=(.16,0,0),rf=(-.16,0,0),lfr=(58,0),rfr=(100,0)); see=X(hp=(-.02,0,-.02),h=(56,0,0),c=(62,8,0),n=(58,12,-6),lh=(.20,-.56,.02),le=(1,.3,-.5),wL=(0,0,1),wLk=1,rh=(-.10,-.24,-.84),re=(-.8,.2,-.2),wR=(.3,-.3,-.9),**FC)
    lifted=X(hp=(0,0,.06),h=(64,-4,0),c=(68,-14,0),n=(56,-22,14),lh=(.80,-.10,.34),le=(-.1,.2,1),wL=(.2,.1,1),wLk=.5,rh=(-.80,-.12,.28),re=(.1,.2,1),wR=(-.15,-.1,-1),lf=(.10,0,.03),rf=(-.10,0,.02),lfr=(58,40),rfr=(100,44)); press=X(hp=(.02,0,-.44),h=(40,16,0),c=(40,60,0),n=(6,40,0),lh=(.52,.26,-.66),le=(-.2,1,.2),rh=(.56,-.28,-.70),re=(-.2,-1,.2),wR=(.6,0,-.8),lf=(.36,.12,0),rf=(-.34,-.12,.05),rfr=(54,34))
    def slow(f,p): broken(f,p,74,150); q=S_(f,84,140)*(1-S_(f,152,158)); p['hp'][2]+=.03*q+.006*q*math.sin(f*.9)
    clip('cine',[(0,sh,'l'),(14,{**sh,'hp':(.08,0,-.07)},'s'),(34,see,'s'),(62,{**see,'n':(60,6,10)},'l'),(76,X(hp=(-.02,0,-.10),h=(48,6,0),c=(50,44,0),n=(30,52,0),lh=(.40,.10,-.62),rh=(.10,-.24,-.84)),'s'),(92,lifted,'b'),(150,{**lifted,'hp':(0,0,.09)},'l'),(160,press,'i'),(184,press,'l'),(216,{},'s')],216,extra=slow)
    people(clip,lie,breathe)
def people(clip,lie,breathe):
    """standing, talking, sitting, winning and losing"""
    U0=lie['hp'][2]
    ST=X(hp=(-.01,0,-.012),h=(0,2,0),c=(0,11,0),n=(-15,7,0),lh=(.36,-.08,-.52),le=(-.35,1,-.3),wL=(0,0,1),wLk=.8,rh=(.14,-.13,-.88),re=(-1,-.35,-.1),wR=(.35,.1,-.93),wRk=1,lf=(.04,.040,0),rf=(-.03,-.045,0),lfr=(-14,0),rfr=(16,0)); s_=lambda **k:{**ST,**k}
    def still(f,p): breathe(f,p,160,.8); a=f/240*2*math.pi; p['hp'][1]+=.010*math.sin(a); p['c'][2]-=.9*math.sin(a); q=S_(f,120,125)*(1-S_(f,150,196)); p['n'][2]+=15*q
    clip('stand',[(0,ST,'l'),(240,ST,'l')],240,extra=still)
    # he speaks as one speaks to a child who has woken up at night: hardly any hands
    g1=s_(rh=(.42,-.10,-.50),re=(-.4,-1,-.2),wR=(.60,.2,-.75),c=(-3,13,0),n=(-13,10,4)); g2=s_(rh=(.36,-.24,-.60),re=(-.4,-1,-.2),wR=(.45,-.1,-.88),c=(2,10,0),n=(-16,4,-7)); g3=s_(lh=(.44,-.02,-.44),c=(-2,13,0),n=(-14,11,9))
    clip('talk',[(0,ST,'l'),(36,g1,'s'),(70,g1,'l'),(104,g2,'s'),(140,g2,'l'),(172,g3,'s'),(206,g3,'l'),(240,ST,'s')],240,extra=lambda f,p:(breathe(f,p,160,.8),p['n'].__setitem__(1,p['n'][1]+1.5*math.sin(f*2*math.pi/60)*S_(f,0,20)*(1-S_(f,215,240)))))
    # cross-legged. The drum stands on his knee and looks at us
    U=-.898; SI=X(hp=(-.05,0,U),h=(0,-2,0),c=(0,15,0),n=(-15,7,0),lh=(.62,.10,-.44),le=(-.4,1,-.2),wL=(0,0,1),wLk=1,rh=(.56,-.20,-.66),re=(-.4,-1,-.1),wR=(.80,.50,-.12),wRk=1,lf=(.33,-.23,.0),rf=(.49,.09,.0),lfr=(80,-20),rfr=(-80,-20),lk=(.1,1.6,.05),rk=(.1,-1.6,.05)); i_=lambda **k:{**SI,**k}
    clip('sit',[(0,SI,'l'),(160,SI,'l')],160,extra=lambda f,p:(breathe(f,p,160,.9),p['n'].__setitem__(2,p['n'][2]+13*S_(f,70,75)*(1-S_(f,100,140)))))
    a1=i_(rh=(.66,-.16,-.34),re=(-.3,-1,-.3),wR=(.70,.3,.35),c=(-2,17,0),n=(-13,10,5)); a2=i_(rh=(.60,-.26,-.44),re=(-.3,-1,-.3),wR=(.80,.0,.0),c=(2,14,0),n=(-16,4,-7))
    clip('sit_talk',[(0,SI,'l'),(40,a1,'s'),(80,a1,'l'),(116,a2,'s'),(156,a2,'l'),(200,SI,'s')],200,extra=lambda f,p:(breathe(f,p,100,.8),p['n'].__setitem__(1,p['n'][1]+1.4*math.sin(f*2*math.pi/50)*S_(f,0,20)*(1-S_(f,175,200)))))
    KN=X(hp=(.02,0,-.50),h=(0,4,0),c=(0,22,0),n=(-15,20,0),lf=(.40,.11,0),lfr=(-8,0),rf=(-.42,-.04,.06),rfr=(6,64),rk=(0,-.2,0),lh=(.46,.08,-.40),le=(-.2,1,-.2),wL=(0,0,1),wLk=1,rh=(.16,-.24,-.82),re=(-.4,-1,-.1),wR=(.5,0,-.85),wRk=1)
    clip('kneel',[(0,KN,'l'),(160,KN,'l')],160,extra=lambda f,p:breathe(f,p,160,.8))
    # his walk: short steps under the robe. js/cine.js moves him .60 m in 48 frames
    WK=X(hp=(0,0,-.020),h=(0,3,0),c=(0,13,0),n=(-15,14,0),lh=(.30,.06,-.62),le=(-.3,1,-.3),rh=(.12,-.12,-.88),re=(-.7,-.7,0),wR=(.35,.1,-.93),wRk=1,lf=(0,.040,0),rf=(0,-.045,0),lfr=(-8,0),rfr=(8,0))
    def stride(f,p):
        t=f/48*2*math.pi
        for k,ph in(('l',0),('r',math.pi)):
            u=((t+ph)/(2*math.pi))%1
            if u<.6: q=1-2*u/.6; zz=0; r=-6*max(0,1-u*6)+18*S_(u,.42,.60)
            else: q=-1+2*S_(u,.6,1.0); zz=.055*math.sin((u-.6)/.4*math.pi); r=18*(1-S_(u,.6,.85))-6*S_(u,.85,1.)
            p[k+'f'][0]=.205*q; p[k+'f'][2]=zz; p[k+'fr'][1]=r
        c=math.cos(t); p['hp'][2]+=-.005*math.cos(2*t)-.004; p['hp'][1]+=.010*math.sin(t); p['h'][0]+=-3*c; p['c'][0]+=2*c; p['rh'][0]+=.07*c
    clip('walk',[(0,WK,'l'),(48,WK,'l')],48,extra=stride)
    # before a fight he stands with his back to them, bent over the drum, as if somebody in there were talking. The head comes round first, further than it should
    aw=X(h=(150,2,0),c=(150,22,0),n=(150,34,0),lf=(-.05,.12,0),rf=(.05,-.12,0),lfr=(140,0),rfr=(168,0),hp=(0,0,-.03),lh=(-.30,-.10,-.10),le=(.3,.8,-.6),rh=(-.34,.10,-.16),re=(.3,-.9,-.6),wR=(-.2,.3,.9))
    def back(f,p): breathe(f,p,80,.6); p['lh'][2]+=.012*math.sin(f*.5)*(1-S_(f,24,30))
    side=X(h=(80,2,0),c=(86,14,0),n=(30,14,-6),lf=(.12,.05,0),rf=(-.13,-.05,0),lfr=(60,0),rfr=(100,0),hp=(0,0,-.03),lh=(.26,-.34,-.30),rh=(-.10,-.24,-.80))
    clip('intro',[(0,aw,'l'),(34,aw,'l'),(40,{**aw,'n':(72,14,-24),'c':(142,16,0)},'x'),(62,{**aw,'n':(66,12,-20),'c':(138,16,0)},'l'),(82,side,'s'),(100,{},'s'),(108,{},'l')],108,extra=back)
    def perf(n,keys,h,extra=None):
        def ex(f,p):
            breathe(f-h,p,80,.8)
            if extra: extra(f,p)
        clip(n,keys+[(h+160,keys[-1][1],'l')],h+160,extra=ex,h=h)
    FR=X(h=(66,1,0),c=(72,11,0),n=(66,12,0),lf=(.13,0,0),rf=(-.13,0,0),lfr=(58,0),rfr=(100,0),hp=(0,0,-.015),lh=(.24,-.30,-.46),le=(1,.4,-.3),rh=(-.24,-.12,-.84),re=(-1,.3,0),wR=(-.1,-.35,-.93),wRk=1); f_=lambda **k:{**FR,**k}
    # he listens at the hole, nods, as if he had been thanked, and covers it with his sleeve
    ear=f_(lh=(.06,-.44,.10),le=(1,.2,-.6),wL=(-.5,.1,.86),wLk=1,n=(60,16,24),c=(66,10,6),hp=(.02,0,-.03)); cov=f_(lh=(.12,-.46,-.22),wL=(0,0,1),wLk=1,rh=(-.02,-.52,-.14),re=(-1,.1,-.4),wR=(.75,-.1,.6),n=(66,24,-4),c=(72,14,0))
    perf('win',[(0,{},'l'),(30,ear,'s'),(58,ear,'l'),(66,{**ear,'n':(60,28,22)},'s'),(76,{**ear,'n':(60,12,20)},'s'),(108,cov,'s'),(124,{**cov,'n':(66,6,-8)},'s')],132)
    # nobody has touched him: he takes one step, and his arms go up by themselves
    up2=f_(hp=(0,0,.02),c=(72,8,0),n=(66,30,26),lh=(.66,-.18,.40),le=(.2,.4,.8),rh=(-.66,-.18,.40),re=(-.2,.4,.8),wR=(0,-.3,-.95),lfr=(58,30),rfr=(100,30),lf=(.10,0,.03),rf=(-.10,0,.03))
    perf('win2',[(0,{},'l'),(16,f_(n=(66,30,0),c=(72,24,0),hp=(0,0,-.07)),'s'),(30,f_(n=(66,32,0),c=(72,26,0),hp=(0,0,-.07)),'l'),(38,up2,'b'),(70,up2,'l'),(80,f_(n=(66,34,0),c=(72,28,0),hp=(0,0,-.09)),'i'),(104,f_(n=(66,6,10)),'s')],112)
    # he gets up as far as his knee, feels for the drum, looks into it: it is quiet in there. He holds it with both arms
    kn=lambda **k:X(**{**X(hp=(.02,0,-.50),h=(46,6,0),c=(50,26,0),n=(20,30,0),lh=(.46,.0,-.40),le=(-.2,1,-.2),rh=(.20,-.30,-.78),re=(-.2,-1,-.2),lf=(.40,.11,0),lfr=(18,0),rf=(-.42,.0,.06),rfr=(24,64),rk=(0,.4,0),wR=(.6,-.1,-.75),wRk=1),**k}); hug=kn(lh=(.36,-.24,-.14),le=(.2,1,-.6),wL=(-.1,-.1,1),wLk=1,rh=(.34,.02,-.24),re=(0,-1,-.5),wR=(.3,.5,.8),c=(52,32,0),n=(26,46,6),h=(46,8,0))
    perf('lose',[(0,lie,'l'),(14,{**lie,'c':(24,-80,0),'n':(44,-50,8),'lh':(.0,.6,-.05),'rh':(-.25,-.7,-.16)},'s'),(32,X(hp=(-.04,0,U0+.015),h=(38,-34,0),c=(50,-6,4),n=(24,20,0),rh=(-.46,-.46,-.62),re=(-.6,-.6,.5),wR=(-.6,-.3,-.5),lh=(.36,.18,-.34),lf=(.60,.12,0),lfr=(4,-4),rf=(.56,-.18,.0),rfr=(40,-4)),'s'),(50,kn(hp=(.05,0,-.63),c=(58,40,0),n=(18,40,0),rh=(.14,-.40,-.80),rf=(-.04,-.20,.07),rfr=(40,46)),'s'),(68,kn(),'s'),(92,hug,'s'),(116,hug,'l'),(136,{**hug,'n':(34,34,12),'c':(54,28,0)},'s')],146)
    # vic, the pose that the picture stops on (js/victory.js): he turns to us and lifts the torn drum before his face, so that we look through the hole. THE ACCENT IS FRAME 112: an eye opens in it
    dw=X(hp=(-.01,0,-.03),h=(44,3,0),c=(46,24,0),n=(6,34,0),lh=(.42,.04,-.50),rh=(.16,-.20,-.80),lf=(.20,.05,0),rf=(-.22,-.06,0)); tr=f_(lh=(.22,-.44,-.30),wL=(0,0,1),wLk=1,n=(66,20,0),c=(70,14,0))
    face=f_(lh=(-.17,-.82,.15),le=(1,-.1,-.5),wL=(0,0,1),wLk=1,n=(68,8,0),c=(70,6,0),rh=(-.30,-.10,-.86),hp=(0,0,-.01))
    jolt=lambda f,p:p['n'].__setitem__(2,p['n'][2]+10*S_(f,111,114)*(1-S_(f,130,150)))
    clip('vic',[(0,{},'l'),(16,dw,'s'),(34,{**dw,'n':(6,38,6)},'l'),(62,tr,'s'),(92,face,'s'),(109,{**face,'lh':(-.17,-.84,.14)},'l'),(112,{**face,'lh':(-.17,-.89,.16),'hp':(0,0,.0),'c':(70,2,0)},'x'),(150,{**face,'lh':(-.17,-.90,.16),'c':(70,2,0)},'l')],150,extra=jolt)
