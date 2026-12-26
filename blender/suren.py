"""Süren, keeper of the ninth banner. A tall woman in a dark undyed deel with the ninth banner itself, without its hair: the same 3.85 metres,
the same disc and the same three points as the eight that still stand (tug() in props.py). Nobody can swing that with the arms: she holds it near
the middle, the butt swings behind her as a counterweight, and what comes down comes down by its own weight.
The pole is a bone of its own (`pole`, child of the right hand). Poses say where the pole is and how it lies; the hands go to it:
  pg  where the right hand's place on the pole is (forward, left, up), metres from the middle of the shoulders; pw=1: from the ground under the hips
  pa  which way the iron end points: (yaw toward the camera, pitch), degrees
  gr, gl  how far up the pole the right and the left hand hold, metres from the butt;  two=0 lets the left hand go (then lh counts, as in moves.py)
A hand that cannot reach its place slides along the wood, as hands do. Nothing goes through the ground; check() lists what goes through her."""
import bpy, math, numpy as np
from chars import *
import shade
from khaan import wide
shade.KIND.update(iron='metal',gilt='metal',wood='wood',twist='rope',felt='fur',band='cloth',belt='leather',trim='cloth',vest='cloth',panel='cloth')
shade.KIND.update(lapS='cloth',lapK='cloth'); shade.ZONE.update(panel='skirt',lapS='skirt',lapK='skirt')
LEN,REST=3.85,1.9                      # length of the pole, as in props.py; where the right hand sits on it in the rest pose
DISC,DR=3.15,.26                       # the middle of the disc, and its radius
TOP=2.86                               # no hand goes further up than this: there the disc begins
GK=1.05                                # how far from her wrist the pole lies in her fist (.058 of a metre times this)
def grip0(J,sg=1): return (J['W']+AD*.058*GK)*np.array((sg,1,1.))

def body(J):
    """What is under her clothes: long, narrow at the waist, shoulders that slope. Strong, but not wide"""
    z=J['z']; b=S(); b.add(ell((0,.004,z(.345)),(.124,.095,.160))); b.add(ell((0,.0,z(.15)),(.094,.075,.14)),.07); b.add(ell((0,.008,z(-.005)),(.138,.104,.115)),.06)
    b.mir(lambda s:ell((s*.056,-.064,z(.335)),(.058,.046,.058)),.05); b.mir(lambda s:cap((s*.035,.006,z(.478)),(s*.178,.004,z(.448)),.038,.043),.05); b.mir(lambda s:cap((s*.022,.020,z(.550)),(s*.130,.014,z(.472)),.026,.029),.040)
    b.mir(lambda s:ell((s*.082,.028,z(.29)),(.050,.066,.12)),.04); b.mir(lambda s:ell((s*.068,.070,z(-.04)),(.080,.064,.085)),.04); return b.add(cap((0,.014,z(.46)),(0,.002,z(.60)),.041,.040),.03)
def arm(J,loose):
    S0,E,W=J['S'],J['E'],J['W']; b=S(); b.add(cap(S0,E,.043+loose,.037+loose)); b.add(ell(S0+A(-.002,0,-.010),(.050+loose,.050+loose,.054+loose)),.03); b.add(cap(E,W,.038+loose,.0265+loose),.025)
    return b.add(ell(E*.70+W*.30+A(.005,0,.002),(.041+loose,.039+loose,.075+loose),rotm(ry=-46)),.02)
def skull(J):
    """Her head: high cheekbones that catch the wind, a narrow jaw, a small firm chin, the bridge of the nose low and straight"""
    h=J['head'];k=J['hs'];p=lambda x,y,z:(x*k,y*k-.005,h+z*k); r=lambda *v:tuple(q*k for q in v); b=S()
    b.add(ell(p(0,.014,.137),r(.0775,.099,.096))); b.add(ell(p(0,-.030,.062),r(.0540,.066,.062)),.03*k); b.mir(lambda s:ell(p(s*.0425,-.062,.0800),r(.0225,.0270,.0175)),.034*k)
    b.mir(lambda s:cap(p(s*.0455,-.004,.047),p(s*.0135,-.077,.0085),.0175*k,.0120*k),.024*k); b.add(ell(p(0,-.0815,.0070),r(.0150,.0170,.0130)),.018*k)
    b.add(cap(p(-.028,-.0835,.1265),p(.028,-.0835,.1265),.0115*k),.022*k); b.mir(lambda s:ell(p(s*.0330,-.1105,.1035),r(.0260,.0165,.0130)),.026*k,'cut'); b.mir(lambda s:ell(p(s*.0325,-.0755,.1030),r(.0235,.0185,.0145)),.012*k)
    b.add(cap(p(0,-.0895,.1090),p(0,-.1035,.0765),.0070*k,.0088*k),.014*k); b.add(ell(p(0,-.1065,.0712),r(.0092,.0098,.0080)),.008*k); b.mir(lambda s:ell(p(s*.0100,-.0990,.0672),r(.0078,.0095,.0066)),.010*k)
    b.add(ell(p(0,-.0870,.0405),r(.0225,.0125,.0062)),.009*k); b.add(ell(p(0,-.0862,.0302),r(.0185,.0135,.0072)),.007*k); b.cut(cap(p(-.020,-.1005,.0354),p(.020,-.1005,.0354),.0011*k),.002)
    b.mir(lambda s:ell(p(s*.0785,.016,.0880),r(.0068,.0160,.0255),rotm(rx=12)),.006*k); b.mir(lambda s:ell(p(s*.0870,.013,.0900),r(.0050,.0095,.0165),rotm(rx=12)),.003*k,'cut'); b.add(cap((0,.016,h-.09),(0,.004,h+.04*k),.0405,.041),.02); return b

def suren():
    from finer import Portrait,comb,comb_paint,plait,wisps,piping,wrap,lift,drapeline,face_uv,grip_part
    c=Char('suren'); c.step=1; skeleton(c,leg=1.045,sw=.205,hip=.098,arm=1.03,torso=1.0,head=.965); J=c.J; z=J['z']      # every frame goes into the game: four metres of wood show each corner
    M=1.0; h=J['head']; k=J['hs']; HK=1.015       # HK: how large her head is; the bone keeps its length
    # ---- the face: about forty, and most of those years outside
    skin='#bf8661'; ln='#8a5238'; JH={**J,'hs':HK}
    f=Portrait('suren_face',skin); f.B(0,.150,.055,.026,'#d09a74',.40); f.B(0,.014,.030,.016,'#a86c4b',.30)
    f.both(lambda g:(f.t([(g*.0660,.0660),(g*.0540,.0560),(g*.0440,.0430)],(2,9,1),'#a4694a',.20),f.B(g*.0560,.0480,.0170,.0260,'#a4664a',.18),f.B(g*.0730,.0700,.0110,.0600,'#8d5439',.25),f.B(g*.0440,.0905,.0170,.0060,'#dba681',.55),f.B(g*.0660,.1300,.0150,.0300,'#8d5439',.35)))
    f.wind(); f.eye(); f.brow(); f.nose(); f.lips()
    f.both(lambda g:(f.t([(g*.0215,.0615),(g*.0285,.0540),(g*.0315,.0450)],(.2,1.1,.1),ln,.62),f.hatch([[(g*.0585,.1035),(g*.0640,.1065)],[(g*.0590,.1000),(g*.0655,.0995)],[(g*.0580,.0965),(g*.0630,.0930)]],ln,.60),f.t([(g*.0520,.0640),(g*.0500,.0520),(g*.0420,.0420)],(.1,.8,.1),ln,.30)))
    f.t([(-.022,.1475),(0,.1490),(.022,.1475)],(.1,.8,.1),ln,.38)
    hd='#1a1214'; f.P([(-.12,.24),(.12,.24),(.12,.128),(.0790,.128),(.0735,.131),(.0665,.148),(.0500,.1595),(.0250,.1640),(0,.1650),(-.0250,.1640),(-.0500,.1595),(-.0665,.148),(-.0735,.131),(-.0790,.128),(-.12,.128)],hd,1,False); rg=np.random.default_rng(6)
    for i in range(46):       # the hair begins one by one
        t=-1+2*i/45; x=t*.0725; y=.1650-.0060*abs(t/.69)**2.2 if abs(t)<.69 else .1590-(abs(t)-.69)*.0990; q=.0035+.0045*rg.random(); f.t([(x*1.02,y+.003),(x*(1-.02*rg.random()),y-q*.5),(x*.985-.002*t,y-q)],(1.6,1.0,.1),hd,.9)
    c.mat('face',tex=f.save()); c.part('head',sculpt(skull(JH),(-.12*HK,-.15*HK,h-.09),(.12*HK,.14*HK,h+.25*HK),.0040),'face',['chest','neck','head'],uv=face_uv(J,HK),tris=9400,smooth=1,weights=lambda co:{'head':(t:=np.clip((co[:,2]-(h-.03))/.05,0,1)),'neck':1-t})
    k=HK; q_=lambda x,y,zz:(x*k,y*k-.005,h+zz*k)
    deel,dk,vest,wh='#5f4d40','#2b2322','#322a2c','#cdc3b3'
    c.mat('skin',hexc(skin)); c.mat('trim',hexc(wh)); c.mat('belt',hexc('#6a4129')); c.mat('iron',hexc('#5c626c'),gloss=.62); c.mat('silver',hexc('#a3abb5'),gloss=.7); c.mat('leather',hexc('#5a3622')); c.mat('dark',hexc(dk))
    # ---- hair combed back under a white band of mourning and tied low; two braids, one down her back and one over the left shoulder, bound with white horsehair
    ht=comb_paint('suren_hair',grey=(.60,.605,.613,.40,.392)); c.mat('combed',tex=ht); c.mat('plait',tex=ht,gloss=.6); c.mat('wisp',tex=ht,outline=0)
    H=S().add(ell(q_(0,.013,.139),(.0835*k,.1030*k,.1020*k))).add(ell(q_(0,.055,.128),(.0760*k,.0760*k,.0860*k)),.035).add(cap(q_(0,.088,.090),q_(0,.110,.038),.046*k,.030*k),.035)
    H0=S(); H0.ops=list(H.ops); H0.add(skull({**J,'hs':HK}),.004)
    H.cut(lambda p:np.maximum(np.hypot(p[:,0]/(.0700*k),np.maximum(0,p[:,2]-(h+.078*k))/(.0865*k))*.076-.076,p[:,1]+.012),.008)                    # the face
    low=lambda y:np.interp(y,(-.075,-.040,-.012,.020,.040,.058,.080,.14),(.150,.136,.117,.094,.070,.028,.008,.000))                                         # from the temples over the ears to the nape
    H.cut(lambda p:(p[:,2]-h-low((p[:,1]+.005)/k)*k)*.72,.006); Hc,huv=comb(H,q_(0,-.112,.160),q_(0,.118,.030))
    c.part('hair',sculpt(Hc,(-.15*k,-.17*k,h-.06),(.15*k,.21*k,h+.29*k),.0046),'combed',['head'],uv=huv,tris=6200)
    p=Paint('suren_band',1024,128,wh)
    for i in range(34): x=rg.random(); y=.12+.76*rg.random(); p.line(p.smooth([(x,y),(x+.05,y+.10*(rg.random()-.5)),(x+.10+.10*rg.random(),y+.20*(rg.random()-.5))]),1.5+3*rg.random(),('#8f8678','#a79d8d','#e4dccd')[i%3],.55)
    c.mat('band',tex=p.save()); c.part('band',wrap(H0,(0,.010,h+.1560*k),.20,((-.0130,-.004),(-.0128,.0030),(-.0010,.0040),(.0000,.0058),(.0122,.0052),(.0126,-.004))),'band',['head'])
    kz=h+.1560*k-.026; c.part('bkn',sculpt(S().add(ell((-.013,.143*k,kz+.002),(.015,.010,.0125),rotm(ry=20))).add(ell((.014,.143*k,kz-.001),(.015,.010,.0125),rotm(ry=-24)),.002).add(ell((0,.147*k,kz),(.008,.010,.012)),.002),(-.05,.09,kz-.05),(.05,.20,kz+.05),.0042),'band',['head'],tris=360)
    for i,(x,l) in enumerate(((.024,.27),(-.022,.22))):
        P=curve([(x*.5,.138,kz),(x*1.3,.166,kz-.05),(x*2.0,.176,kz-l*.62),(x*2.4,.170,kz-l)],3); b=dyn(c,f'sr{i}','head',P); c.part('btl',ribbon(curve(P,8),lambda t:.026+.008*t,.005),'band',b,p=4)
    def bind(Q,i,r,n,b,nm='bw',**kw):      # horsehair wound n times round a braid
        d=Q[i+1]-Q[i-1]; d/=np.linalg.norm(d)
        for j in range(n): q=Q[i]+d*(j-(n-1)/2)*.0074; c.part(nm,loft([(q-d*.0036,r,r*.94),(q,r+.0022,r*.94+.0022),(q+d*.0036,r,r*.94)],10,lip=0),'trim',b,p=4,**kw)
    def brush(e,d,r,b,l=.12,**kw): c.part('tas',tube([e,e+d*l*.3,e+d*l],lambda t:r*(.75+.75*math.sin(min(1,t*1.6)*math.pi*.5))*(1-.75*max(0,t-.45)/.55),10),'trim',b,**kw)
    P=curve([(0,.104,h+.060),(0,.150,h-.030),(0,.176,h-.170),(0,.172,h-.335),(0,.166,h-.500)],5); b=dyn(c,'braid','head',P); R=lambda t:.0315-.010*t
    V,F,U,Q=plait(P,R,3.6,48,8); c.part('braid',(V,F,U),'plait',b,p=4); bind(Q,3,.0290,4,b); bind(Q,46,.0195,5,[b[-1]]); e=Q[-1]; d=(Q[-1]-Q[-4])/np.linalg.norm(Q[-1]-Q[-4]); brush(e,d,.0165,[b[-1]])
    # ---- deel: dark undyed wool. The flap goes from the collar over her heart to the right side: one white border, three knots of cord
    T=body(J); D=T.grow(.0125); D.keep(plane((0,0,1),z(.532)),.006); D.keep(plane((0,0,-1),-z(.045)),.004)
    y0,y1=z(-.05),z(.56); v=lambda t:(z(t)-y0)/(y1-y0); rng=np.random.default_rng(9)
    def weave(p,n,cols):       # flecks of undyed wool
        for _ in range(n): x,y=rng.random(2); p.line([(x,y),(x+.006+.01*rng.random(),y+.004*(rng.random()-.5))],2,cols[int(rng.integers(len(cols)))],.55)
    p=Paint('suren_deel',2048,1024,deel); weave(p,2600,('#6f5e52','#4a3d36','#7d6b5d')); FL=[(.004,.548),(-.012,.505),(-.036,.455),(-.066,.415),(-.104,.390),(-.150,.372)]
    fl=[(math.atan2(q[0],-q[1])/(2*math.pi)+.5,(q[2]-y0)/(y1-y0)) for q in drape(D,[(x,-.5,z(t)) for x,t in FL],t=0)]; fl+=[(fl[-1][0]-.05,v(.360)),(fl[-1][0]-.07,v(.10))]
    for w,cc in((62,dk),(44,wh),(5,'#8a7f70')): p.line(p.smooth(fl,40),w,cc)
    c.mat('deel',tex=p.save()); c.part('deel',sculpt(D,(-.32,-.23,z(-.02)),(.32,.23,z(.565)),.0072),'deel',['hips','spine','chest','shoulder_L','shoulder_R'],uv=uv_cyl((0,0,y0),(0,0,y1)),tris=4600,smooth=1)
    for q in drape(D,[(x,-.5,z(t)) for x,t in((-.004,.520),(-.034,.458),(-.074,.408))],t=.003): c.part('knot',sculpt(S().add(ell(tuple(q+A(0,-.002,0)),(.0068,.0060,.0068))),q-.012,q+.012,.0024),'silver',['chest'],tris=120)
    p=Paint('suren_collar',1024,128,wh); p.rect(0,.86,1,.14,dk); p.rect(0,.60,1,.05,'#8a7f70',.8); p.line([(.505,0),(.492,1)],9,dk)
    c.mat('collar',tex=p.save()); c.part('collar',loft([((0,.012,z(.508)),.0660,.0670,(0,-.10,1)),((0,.010,z(.530)),.0590,.0600,(0,-.14,1)),((0,.005,z(.562)),.0570,.0580,(0,-.18,1))],32,lip=.006),'collar',['chest','neck'])
    # ---- a sleeveless felt coat over it, cut in at the shoulders, open to the belt so that the deel can be seen, and an edge of white cord
    O=T.grow(.0265); wd=lambda q:np.interp(q,[z(t) for t in(.05,.12,.20,.28,.36,.44,.52)],(.020,.027,.044,.064,.078,.083,.080)); front=lambda p:np.maximum((np.abs(p[:,0])-wd(p[:,2]))*.9,p[:,1]-.0); neck=cap((0,-.012,z(.505)),(0,-.02,z(.72)),.080)
    mouth=lambda p:np.minimum(front(p),neck(p)); hole=lambda p:np.minimum(*[cap((s*.262,.002,z(.375)),(s*.262,.002,z(.60)),.092,.092)(p) for s in(1,-1)])
    Z=S(); Z.ops=list(O.ops); Z.keep(plane((0,0,-1),-z(.052)),.005); Z.cut(mouth,.003); Z.cut(hole,.003)
    p=Paint('suren_vest',1024,1024,vest); weave(p,1800,('#4a4042','#262021','#574b4c')); c.mat('vest',tex=p.save())
    c.part('vest',sculpt(Z,(-.30,-.24,z(.0)),(.30,.24,z(.60)),.0070),'vest',['hips','spine','chest','shoulder_L','shoulder_R'],uv=uv_cyl((0,0,y0),(0,0,y1),urep=2),tris=5200,smooth=1)
    low_=lambda f:(lambda p:np.maximum(f(p),(z(.065)-p[:,2])))
    c.part('edge',sculpt(low_(piping(O,mouth,.0050,.0085)),(-.13,-.21,z(.05)),(.13,.13,z(.60)),.0036),'trim',['hips','spine','chest'],tris=2100,smooth=1)
    for s in(1,-1): c.part('arme',sculpt(piping(O,hole,.0046,.0070),(min(s*.12,s*.25),-.16,z(.20)),(max(s*.12,s*.25),.16,z(.60)),.0036),'trim',['chest','shoulder_'+('L' if s>0 else 'R')],tris=760,smooth=1)
    # the braid that lies over the left shoulder: it rests on the coat, so the chest carries it, and only its beginning turns with her head
    top=[(.030,.100,h+.050),(.066,.082,h+.004),(.098,.048,z(.548))]; P=drapeline(Z,top+[tuple(q) for q in lift(Z,[(.112,-.004,z(.535)),(.108,-.070,z(.500)),(.100,-.115,z(.420)),(.092,-.140,z(.330)),(.080,-.115,z(.235)),(.072,-.110,z(.150))],.019)],.019,3)
    V,F,U,Q=plait(P,lambda t:.0265-.0075*t,4.2,54,8); ws=lambda co:(lambda a,b_:{'head':a,'neck':b_,'chest':1-a-b_})((t:=np.clip((co[:,2]-(h-.035))/.075,0,1)),(1-t)*np.clip((co[:,2]-z(.535))/.05,0,1)); c.part('braidf',(V,F,U),'plait',[],weights=ws)
    bind(Q,4,.0250,3,[],weights=ws); bind(Q,52,.0170,5,['chest']); d=(Q[-1]-Q[-4])/np.linalg.norm(Q[-1]-Q[-4]); brush(Q[-1],d,.0145,['chest','spine'],.10)
    # what the wind has pulled out from under the band
    L=[]
    for s in(1,-1): L+=[([(s*x*k,(y-.005),h+zz*k) for x,y,zz in P],w) for P,w in(([(.0650,-.0590,.150),(.0705,-.0585,.128),(.0715,-.0530,.098),(.0665,-.0500,.066),(.0610,-.0540,.036)],.0068),([(.0720,-.0460,.140),(.0765,-.0430,.116),(.0745,-.0340,.086),(.0695,-.0330,.058)],.0058),([(.0560,-.0765,.161),(.0630,-.0770,.146),(.0690,-.0690,.124),(.0710,-.0630,.108)],.0036))]
    L+=[([(x*k,y,h+zz*k) for x,y,zz in P],.0040) for P in([(-.052,.050,.060),(-.062,.052,.030),(-.060,.044,.002),(-.068,.034,-.022)],[(.040,.060,.050),(.056,.056,.018),(.052,.046,-.010)])]
    for s in(1,-1): q=np.array(q_(s*.0790,.010,.0610)); c.part('ear',sculpt(S().add(ell(tuple(q),(.0030,.0036,.0040))).add(ell(tuple(q-A(0,0,.0095)),(.0030,.0036,.0066)),.002),q-A(.012,.012,.026),q+A(.012,.012,.014),.0018),'silver',['head'],tris=130)
    c.part('wisp',wisps(L),'wisp',['head'],ao=False)
    # ---- sleeves of the deel, white at the wrist
    a,e,w=J['S'],J['E'],J['W']; s=Paint('suren_sleeve',1024,1024,deel); weave(s,1500,('#6f5e52','#4a3d36','#7d6b5d')); s.rect(0,.905,1,.095,wh); s.rect(0,.892,1,.013,dk); c.mat('sleeve',tex=s.save())
    pair(c,'sleeve',sculpt(arm(J,.013).keep(plane(AD,float(w@AD)-.012),.004),(.08,-.13,w[2]-.07),(w[0]+.10,.13,a[2]+.12),.0068),'sleeve',['shoulder_L','upperarm_L','forearm_L'],uv=lambda s:uv_cyl(a*A(s,1,1),w*A(s,1,1)),tris=2800,smooth=1)
    grip_part(c,J,'skin',tris=2700,k=1.0,at=.058*GK,r=.0285,slim=.96)
    # right forearm: worn leather. Left forearm: a rope of black and white horsehair, wound nine times
    mR=A(-1,1,1); er,wr=e*mR,w*mR; c.part('guard',loft([(er*.63+wr*.37,.0615,.0600),(er*.4+wr*.6,.0555,.0550),(er*.14+wr*.86,.0450,.0450)],24),'leather',['forearm_R'])
    for t in(.46,.66,.82): q=er*(1-t)+wr*t; r=np.interp(t,(.37,.6,.86),(.0615,.0555,.0450))+.0010; c.part('gst',loft([(q-AD*mR*.005,r,r),(q+AD*mR*.005,r,r)],20),'dark',['forearm_R'])
    p=Paint('suren_twist',512,64,'#d6cdbd')
    for i in range(-2,66): p.poly([(i/64,0),((i+.5)/64,0),((i+2.0)/64,1),((i+1.5)/64,1)],'#17120f')
    c.mat('twist',tex=p.save()); sd,fr_,d=frame(w-e); P=[]
    for t in np.linspace(0,1,150): an=t*9*2*math.pi; q=e*(1-(.30+.52*t))+w*(.30+.52*t); r=.0590-.0130*t+.0032*math.sin(t*17); P.append(q+(sd*math.sin(an)+fr_*math.cos(an))*r)
    def swap(g): V,F,U=g; return V,F,np.stack([U[:,1]*7,U[:,0]],1)
    c.part('rope',swap(tube(P,.0085,7)),'twist',['forearm_L'])
    e0=P[-1]; P=[e0,e0+A(-.02,-.02,-.05),e0+A(-.03,-.02,-.12),e0+A(-.03,-.015,-.20)]; b=dyn(c,'sr2','forearm_L',P); V,F,U=tube(curve(P,10),lambda t:.0085+.004*(t>.86),7); c.part('ropet',(V,F,np.stack([U[:,1]*1.1,U[:,0]],1)),'twist',b,p=4)
    # ---- belt, and the one old silver awl
    Y=lambda t:-float(drape(Z,[(.06,-.5,z(t))],t=0)[0][1]); xs=np.linspace(.05,.25,201); bx=float(xs[O(np.stack([xs,xs*0,xs*0+z(.078)],1).astype(np.float32))<0].max())+.003; by=Y(.078)/math.sqrt(1-(.06/bx)**2)+.003; print('belt',bx,by)
    c.part('sash',loft([((0,0,z(.046)),bx+.001,by+.001),((0,0,z(.056)),bx+.0075,by+.0075),((0,0,z(.078)),bx+.0055,by+.0055),((0,0,z(.100)),bx+.0075,by+.0075),((0,0,z(.110)),bx+.001,by+.001)],40,urep=4),'belt',['hips','spine']); fy=-by-.0110
    c.part('bk',sculpt(S().add(box((.0,fy,z(.078)),(.026,.010,.027),.008)).cut(box((0,fy-.012,z(.078)),(.015,.008,.016),.004),.002),(-.05,fy-.03,z(.01)),(.05,fy+.04,z(.14)),.004),'silver',['hips','spine'],tris=300)
    q=A(-.082,fy+.030,z(.078)); c.part('awl',tube([q+A(0,-.012,.035),q+A(-.004,-.020,-.03),q+A(-.012,-.026,-.145)],lambda t:.0085*(1-t)**.6+.0012,9),'silver',['hips']); c.part('awlh',sculpt(S().add(ell(tuple(q+A(0,-.012,.048)),(.0125,.0120,.0165))).add(ell(tuple(q+A(0,-.012,.024)),(.0115,.0105,.006)),.003),q-A(.04,.05,.02),q+A(.04,.03,.08),.0036),'silver',['hips'],tris=260)
    c.part('awll',loft([(q+A(-.001,-.014,.004),.0145,.0125),(q+A(-.002,-.016,-.012),.0145,.0125)],12),'leather',['hips'])
    # a small pouch on the left of the belt: a comb for horsehair is in it
    q=A(.100,-.112,z(.010)); o_=rotm(rz=38); c.mat('pouch',hexc('#7a4c2e')); shade.KIND['pouch']='leather'
    c.part('pouch',sculpt(S().add(box(tuple(q),(.034,.020,.038),.016,o_)).add(box(tuple(q+A(.004,-.006,.020)),(.037,.021,.017),.008,o_),.002),q-A(.07,.06,.07),q+A(.07,.06,.07),.0042),'pouch',['hips'],tris=420)
    c.part('pst',sculpt(S().add(ell(tuple(q+A(.017,-.023,.004)),(.0070,.0070,.0070))),q-A(.02,.06,.03),q+A(.06,.03,.03),.003),'silver',['hips'],tris=80)
    # the skirt of the deel to the shin, and four panels of the felt coat over it
    p=Paint('suren_skirt',2048,1024,deel); weave(p,3200,('#6f5e52','#4a3d36','#7d6b5d')); p.rect(0,.93,1,.07,wh); p.rect(0,.919,1,.011,dk)
    for q_,cc in((40,dk),(24,wh)): p.line([(.30,0),(.305,.45),(.31,.92)],q_,cc)
    c.mat('skirt',tex=p.save()); wv=lambda t,v:.05*v*math.sin(t*8+.6)+.018*v*math.sin(t*3); R_=[(.075,bx-.016,by-.016),(-.03,.158,.140),(-.18,.200,.185),(-.40,.234,.226),(-.58,.258,.254),(-.72,.278,.274)]
    c.part('skirt',loft([((0,.004,z(q)),x,y) for q,x,y in R_],64,wave=wv),'skirt',[],weights=wide(J,z(.0),z(-.26),.95,.85))
    p=Paint('suren_panel',2048,512,vest); weave(p,2000,('#4a4042','#262021','#574b4c')); GAP=(0.,.25,.5,.75,1.)
    p.rect(0,.90,1,.10,wh)
    for g in GAP: p.rect(g-.030 if g else 0,0,.060,1,wh)
    c.mat('panel',tex=p.save()); V,F,U=loft([((0,.004,z(.07)),bx-.006,by-.006),((0,.004,z(-.03)),.172,.154),((0,.006,z(-.16)),.214,.198),((0,.008,z(-.36)),.254,.242)],96)
    keep=[q for q in F if min(abs(np.mean([U[i][0] for i in q])-g) for g in GAP)>.018+.02*np.mean([U[i][1] for i in q])]; c.part('panel',(V,keep,U),'panel',[],weights=wide(J,z(.0),z(-.26),.95,.85))
    c.mat('trouser',hexc('#3a302d')); pair(c,'leg',sculpt(s_leg(J,.98,.012).keep(plane((0,0,1),J['knee']-.055),.01),(-.0,-.15,.1),(.26,.15,J['hipj']+.05),.0085),'trouser',['hips','thigh_L','shin_L'],tris=1200,smooth=1,p=6)
    p=Paint('suren_boot',1024,1024,'#4e3020'); p.rect(0,.90,1,.1,wh); p.rect(0,.885,1,.015,'#241510'); p.rect(0,0,1,.16,'#341f16')
    for i in range(46): x,y=rng.random(2); p.line([(x,y*.85),(x+.02*rng.random(),y*.85+.03*rng.random())],3,'#6b452f' if i%2 else '#392217',.6)
    boots(c,p.save(),top=.43,k=1.0,m=1.02)
    laps(c,weave,deel,dk,vest,wh)
    pole(c)
    import bmesh       # close the seams of the lofts, or the outline shows a line down the back
    for ob in c.parts:
        if ob.name.split('.')[0] in('skirt','sash','collar','band'): bm=bmesh.new(); bm.from_mesh(ob.data); bmesh.ops.remove_doubles(bm,verts=bm.verts[:],dist=2e-5); bm.to_mesh(ob.data); bm.free()
    return c

AWAY=3.   # metres: where the two laps are made, one behind the other
def laps(c,weave,deel,dk,vest,wh):
    """A long skirt cannot be bent from standing to sitting. She has two more: one spread over crossed knees, one for a single knee on the ground.
    The game shows one of the three (js/view.js, seated). Both are made AWAY from the body, so that they do not darken it; clean() brings them back.
    The numbers are where her knees and the ground are in the clips `sit` and `kneel`, seen from her hips."""
    on=lambda co:{'hips':np.ones(len(co))}
    # -- crossed legs: ground at z=.808+.052y, knees at (.285,-.418) and (-.394,-.352)
    q=AWAY; gr=lambda y:.812+.052*y; e=lambda x,y,z,*r:ell((x,y+q,z),r); kp=lambda a,b,ra,rb:cap((a[0],a[1]+q,a[2]),(b[0],b[1]+q,b[2]),ra,rb)
    L=S().add(e(0,.010,.955,.130,.118,.150)).add(e(-.03,-.20,.86,.27,.23,.075),.07)
    L.add(kp((.09,-.02,.965),(.292,-.412,.925),.082,.070),.05).add(kp((-.09,-.02,.965),(-.392,-.350,.945),.082,.072),.05)
    L.add(kp((.285,-.42,.905),(-.05,-.50,.865),.066,.062),.05).add(kp((-.385,-.36,.920),(-.02,-.49,.870),.068,.062),.05).add(e(-.05,-.20,gr(-.2)+.004,.452,.405,.028),.05)
    wav=lambda t:1+.040*math.sin(t*5+1.9)+.022*math.sin(t*9)
    for i in range(26): t=i/26*2*math.pi; x,y=-.05+math.sin(t)*.432*wav(t),-.20-math.cos(t)*.385*wav(t); L.add(e(x,y,gr(y)+.004,.072,.072,.013+.010*(i%2)),.03)
    L.keep(lambda p:gr(p[:,1]-q)-p[:,2],.003)
    x0,x1,y0,y1=-.64,.54,-.74,.36; U=lambda x,y:((x-x0)/(x1-x0),(y-y0)/(y1-y0)); p=Paint('suren_lapS',1024,1024,deel); weave(p,2600,('#6f5e52','#4a3d36','#7d6b5d'))
    ring=lambda k:[U(-.05+math.sin(t)*.50*k*wav(t),-.20-math.cos(t)*.452*k*wav(t)) for t in np.linspace(0,2*math.pi,160)]
    p.line(ring(.985),64,wh); p.line(ring(.905),9,dk)
    for a,b in((-.62,-.10),(.10,.62)):         # the two front panels of the felt coat, one over each thigh, folded back
        P=[U(math.sin(t)*r*1.06-.01,-.0-math.cos(t)*r) for r,ts in((.10,np.linspace(a,b,6)*1.5),(.37,np.linspace(b,a,10)*1.9)) for t in ts]; p.poly(P,vest); p.line(P+[P[0]],15,wh)
    def uvs(V,N):          # seen from above; what stands up from the ground keeps clear of the white edge
        x,y=V[:,0]+.05,V[:,1]-q+.20; k=1-.26*np.clip((V[:,2]-gr(V[:,1]-q)-.028)/.03,0,1)*np.clip((np.hypot(x,y*1.1)-.2)/.15,0,1); return np.stack([(x*k-.05-x0)/(x1-x0),(y*k-.20-y0)/(y1-y0)],1),False
    c.mat('lapS',tex=p.save()); c.part('lap',sculpt(L,(-.64,-.74+q,.70),(.54,.30+q,1.115),.0078),'lapS',[],weights=on,uv=uvs,tris=4200,smooth=1)
    # -- one knee: ground at z=.4455-.069y, the left knee up at (.218,-.444,.988), the right one on the ground at (-.357,.024)
    q2=2*AWAY; ss=lambda t:(lambda u:u*u*(3-2*u))(np.clip(t,0,1)); gd=lambda y:.449-.069*y
    hem=lambda x,y:gd(y)+.215*ss((-.06-y)/.30)*ss((x+.26)/.34)+.012*np.sin(np.arctan2(x,-y)*7)      # it hangs off the raised knee and lies on the ground behind her
    e=lambda x,y,z,*r:ell((x,y+q2,z),r); kp=lambda a,b,ra,rb:cap((a[0],a[1]+q2,a[2]),(b[0],b[1]+q2,b[2]),ra,rb)
    K=S().add(e(0,.004,1.02,.130,.116,.115)).add(kp((.075,-.02,.975),(.216,-.425,.975),.098,.078),.05).add(kp((-.06,.0,.95),(-.325,.02,.66),.118,.095),.06).add(kp((0,.05,.93),(-.06,.25,.56),.135,.15),.06)
    path=curve([(.262,-.400),(.215,-.478),(.13,-.44),(-.02,-.315),(-.20,-.175),(-.365,-.055),(-.425,.06),(-.36,.22),(-.20,.37),(.0,.40),(.13,.29),(.20,.10),(.262,-.14),(.285,-.32),(.262,-.400)],56)
    top=curve([(.95,0),(.965,0),(.90,0),(.80,0),(.72,0),(.66,0),(.63,0),(.62,0),(.60,0),(.60,0),(.68,0),(.80,0),(.90,0),(.95,0),(.95,0)],56)
    for i,(P,h_) in enumerate(zip(path[:-1],top)): x,y=float(P[0]),float(P[1]); r=.030 if i%3 else .046; K.add(kp((x*.93,y*.93,float(h_[0])),(x,y,float(hem(x,y))-.03),r*.9,r),.045)
    K.add(kp((-.05,-.12,.86),(-.10,-.05,.60),.13,.16),.08).add(e(-.10,.14,gd(.14)+.01,.36,.32,.045),.05)
    K.add(kp((.13,-.31,.84),(-.12,-.15,.74),.085,.10),.06).add(e(-.09,.36,gd(.36)+.09,.21,.155,.15),.06).add(kp((-.29,.08,.64),(-.21,.30,.55),.115,.12),.07).add(kp((.12,.0,.86),(.02,.22,.60),.12,.13),.06)
    K.keep(lambda p:hem(p[:,0],p[:,1]-q2)-p[:,2],.004)
    def uvk(V,N):
        x,y,z_=V[:,0],V[:,1]-q2,V[:,2]; u=np.arctan2(x,-(y+.03))/(2*math.pi)+.5; h_=hem(x,y); return np.stack([u,np.clip((1.06-z_)/np.maximum(1.06-h_,.1),.002,.998)],1),1
    p=Paint('suren_lapK',2048,512,deel); weave(p,2600,('#6f5e52','#4a3d36','#7d6b5d')); p.rect(0,.90,1,.10,wh); p.rect(0,.885,1,.015,dk)
    for a,b in((.02,.235),(.265,.485),(.515,.735),(.765,.98)): P=[(a,0),(b,0),(b-.012,.50),(a+.012,.50)]; p.poly(P,vest); p.line([P[1],P[2],P[3],P[0]],20,wh)
    c.mat('lapK',tex=p.save()); c.part('lap',sculpt(K,(-.54,-.60+q2,.38),(.40,.58+q2,1.11),.0082),'lapK',[],weights=on,uv=uvk,tris=5200,smooth=1)

def clean(c):
    """both laps go back to their places"""
    me=c.body.data
    for n,d in(('lapS',AWAY),('lapK',2*AWAY)):
        k={i for i,m in enumerate(me.materials) if m.name.startswith(n)}
        for v in {v for p in me.polygons if p.material_index in k for v in p.vertices}: me.vertices[v].co.y-=d

def pole(c):
    """The ninth banner. Red lacquer, as on the others, is left where no hand has been: below the disc and here and there further down. Where the hands
    go the wood is dark and thinner, the end that stood in the ground is bare and has an iron shoe. The gold of the disc is worn off its edge.
    Under the disc are the nine eyes the hair was tied to. All of them are empty"""
    J=c.J; g=grip0(J,-1); X=A(0,-1,0); at=lambda s,x=0,z=0:g+X*(s-REST)+A(x,0,z); c.bone('pole',g,g+X*.3,'hand_R'); k=dict(ao=False)
    p=Paint('suren_wood',256,2048,'#a8562a'); rng=np.random.default_rng(3); V=lambda s:(s-.02)/3.33      # v of a place on the wood
    for i in range(420): x,y=rng.random(2); p.line([(x,y),(x+.03*(rng.random()-.5),y+.03+.09*rng.random())],3,('#b9653a','#8f4522','#7d3b1e')[i%3],.55)
    def bare(y,k=1):       # one flake of lacquer is gone: a long thin spot with the wood under it
        x=rng.random(); a,b=.05+.11*rng.random()*k,.006+.017*rng.random()*k
        for d in(-1,0,1): p.poly([(x+d+a*math.cos(t)*(.75+.35*math.sin(t*3+i)),y+b*math.sin(t)) for t in np.linspace(0,6.283,15)[:-1]],('#4a2f1f','#54362a','#42291b')[i%3])
    worn=lambda s:np.interp(s,(0,.45,.62,.80,2.35,2.62,2.80,2.98,3.35),(1,1,.55,1,1,.72,.30,.12,.10))
    for i in range(1500):
        q=rng.random()*3.33
        if rng.random()<worn(q)**1.4: bare(V(q))
    for a,b in((0,.40),(.86,2.30)): p.rect(0,V(a+.02),1,V(b)-V(a+.02),'#4a2f1f')
    for i in range(420):
        x,y=rng.random(2); q=.04+y*2.4
        if q<.44 or .82<q<2.36: p.line([(x,V(q)),(x+.03*(rng.random()-.5),V(q+.05+.12*rng.random()))],3,('#5e3e29','#382216','#6b4a33')[i%3],.6)
    for a,b in((.95,1.35),(1.55,2.25)): p.rect(0,V(a),1,V(b)-V(a),'#2a1810',.42)          # where the hands go, almost black
    for i in range(60): x,y=rng.random(2); p.line([(x,V(y*.3)),(x,V(y*.3+.03+.05*rng.random()))],4,'#8a7a66',.35)      # earth
    c.mat('wood',tex=p.save())
    thick=lambda q:float(np.interp(q,(.02,.5,.85,2.4,2.8,3.05,3.35),(.0325,.0325,.0282,.0282,.0325,.035,.035)))
    S_=np.linspace(.02,3.35,40); c.part('pole',loft([(at(q),thick(q)+.0007*math.sin(q*21),thick(q)+.0007*math.sin(q*21)) for q in S_],12,lip=0),'wood',['pole'],**k)
    c.part('shoe',tube([at(-.0),at(.04),at(.12),at(.20)],lambda t:.017+.0195*min(1,t*3)-.002*t,12),'iron',['pole'],**k)
    for s in(.205,2.93,2.965): c.part('ring',tube([at(s-.009),at(s+.009)],.0385,12),'iron',['pole'],**k)
    # the disc, as on the others
    p=Paint('suren_gilt',1024,256,'#d9a03a')
    for i in range(700):
        x,y=rng.random(),rng.random(); e=math.exp(-((y-.5)/.20)**2)          # its edge is in the middle of the picture
        if rng.random()<.10+.55*e: a,b=.004+.012*rng.random(),.02+.05*rng.random(); p.poly([(x+a*math.cos(t),y+b*math.sin(t)*(.7+.4*math.sin(t*3+i))) for t in np.linspace(0,6.283,11)[:-1]],('#6d5636','#5b4a38','#8b6a34')[i%3],.8)
    c.mat('gilt',tex=p.save(),gloss=.8); c.mat('steel',hexc('#a3adb8'),gloss=.85)
    c.part('disc',loft([(at(3.08),.05,.05),(at(3.12),DR,DR),(at(3.17),DR,DR),(at(3.22),.05,.05)],36,lip=0),'gilt',['pole'],**k)
    for i in range(9):      # an eye: a ring of iron that hangs from the underside of the disc
        t=i/9*2*math.pi; n=A(math.sin(t),0,math.cos(t)); q=at(3.075)+n*.212
        c.part('eye',tube([q+X*(-.022*math.cos(u)-.006)+n*.022*math.sin(u) for u in np.linspace(0,2*math.pi,13)],.0058,6,closed=(False,False),ref=np.cross(n,X)),'iron',['pole'],**k)
    # the three points, the same numbers as there. The two at the sides lie in the plane that is seen from the side
    c.part('leaf',tube([at(s) for s in np.linspace(3.30,LEN,14)],lambda t:.05*math.sin(.3+t*2.8)+.004,12),'steel',['pole'],**k)
    for s in(1,-1): c.part('horn',tube(curve([at(3.40),at(3.45,0,s*.15),at(3.66,0,s*.17)],10),lambda t:.022*(1-t)+.004,8),'steel',['pole'],**k)

# ------------------------------------------------------------------ hands that follow a pole
G,GL=1.4,1.98                          # where she holds it, from the butt: the right hand never lets go of its place in a blow, the left one is the guide
def dirn(pa): y,p=np.radians(pa[0]),np.radians(pa[1]); return np.array((math.cos(p)*math.cos(y),-math.cos(p)*math.sin(y),math.sin(p)))
def seg_dist(p0,p1,q0,q1):
    """closest points of two segments"""
    u,v,w=p1-p0,q1-q0,p0-q0; a,b,c_,d,e=u@u,u@v,v@v,u@w,v@w; D=a*c_-b*b; s=np.clip((b*e-c_*d)/D,0,1) if D>1e-9 else 0.; t=np.clip((b*s+e)/c_,0,1); s=np.clip((b*t-d)/a,0,1); P,Q=p0+u*s,q0+v*t; return np.linalg.norm(P-Q),P,Q,s,t
RIG=None                               # whoever poses her now: a form asks it how far her arms reach
def make_rig(moves):
    W,nrm,fr,eul,R_=moves.W,moves.nrm,moves.fr,moves.eul,moves.R_
    import outcome
    class PoleRig(moves.Rig):
        def __init__(s,c): super().__init__(c); globals()['RIG']=s
        def pose(s,p):
            lock=float(p['lock'])>.5         # a clip of the fight: the hands hold exactly where it says, and nothing is pushed out of the way by itself
            if lock:
                p={k:np.array(v,float) for k,v in p.items()}
                if p['sp']: a=float(p['sp']); outcome.spin(p,a,False); p['pg']=outcome.rot(p['pg'],a); p['pa'][0]+=a
                n=p['n'][0]+15; p['n'][0]=n-15 if abs(n-15)<45 else n if abs(n)>=45 else n-360      # moves.py turns the head a little further, but not at large angles
            hp,D=super().pose(p); J=s.J; Rt=s.rest; Dh,Dc=D['hips'],D['chest']
            P=hp+Dh@(Rt['spine'][0]-Rt['hips'][0]); P=P+D['spine']@(Rt['chest'][0]-Rt['spine'][0]); Cp=P; sm=Cp+Dc@(np.array((0,0,J['sh']))-Rt['chest'][0])
            d=W(dirn(p['pa'])); gr,gl=float(p['gr']),float(p['gl']); pw=float(p['pw']); O=W(p['pg'])+sm*(1-pw); lo=O-d*gr
            pk=float(p['pk']); lo=lo*(1-pk)+W(p['pb'])*pk; O=lo+d*gr; hi=lo+d*LEN
            # keep it out of the ground, and out of her
            push=np.zeros(3)
            if pw<.99 and not lock:
                for a,b,r in((hp,sm,.175),(sm+(s.head(D,Cp)-sm)*.45,s.head(D,Cp)+D['head']@np.array((0,0,.13)),.125)):
                    dist,A_,B_,_,_=seg_dist(lo,hi,a,b)
                    if dist<r: push+=(A_-B_)/(dist+1e-6)*(r-dist)*(1-pw)
                push*=float(p['off']); lo=lo+push; hi=hi+push; O=O+push
            low=max(.026-min(lo[2],hi[2]),DR*math.sqrt(max(0,1-d[2]**2))+.01-(lo+d*DISC)[2])      # neither end goes into the ground, nor the rim of the disc
            if low>0 and not lock: O=O+(0,0,low); lo=lo+(0,0,low); hi=hi+(0,0,low)
            s.last=dict(lo=lo,hi=hi,sm=sm,hp=hp,head=s.head(D,Cp),res=0.,slide=[0,0],miss=[0.,0.],gr=gr,gl=gl,d=d,bent=0.)
            for sg,n,g,att in((-1,'R',gr,1.),(1,'L',gl,float(p['two']))):
                if att<=0: continue
                m=np.array((sg,1,1.)); k=n.lower(); sh0=Rt['shoulder_'+n][0]; S0=J['S']*m; B=Cp+Dc@(sh0-Rt['chest'][0]); d0=Dc@(S0-sh0); L=np.linalg.norm(d0); hd=AD*m; rf=fr(np.array((0,-1.,0)),hd)
                SJ=B+D['shoulder_'+n]@(S0-sh0); q=D['forearm_'+n]@hd; pole=W(p[k+'e']); best=g
                free=B+D['shoulder_'+n]@(S0-sh0)+0; Tf=None
                if att<1: Tf=s.wrist(D,n,m,SJ)
                for it in range(5):
                    qq=q-d*(q@d)
                    if np.linalg.norm(qq)<.25: qq=qq+.25*nrm(np.cross(d,np.cross(pole,d))*-1)
                    Dw=fr(d,qq)@rf.T; off=Dw@(hd*.058*GK); R0=s.aL*.985
                    if it<3 and not lock:         # slide to a place the arm can reach
                        cand=np.linspace(-1.1,1.1,221); X=lo+np.outer(np.clip(g+cand,.04,TOP),d)-off; ds=np.linalg.norm(X-SJ,axis=1); ok=(ds<R0)&(ds>.16)
                        best=float(np.clip(g+cand[ok][np.argmin(abs(cand[ok]))],.04,TOP)) if ok.any() else float(np.clip(g+cand[np.argmin(ds)],.04,TOP))
                    T=lo+d*best-off
                    if att<1: T=Tf*(1-att)+T*att
                    v=(T-SJ)/s.aL; reach=min(1,np.linalg.norm(v)); tgt=nrm(d0/L+.42*reach*nrm(v)+np.array((0,0,.18*max(0,nrm(v)[2])))); ax=np.cross(d0/L,tgt); sa=np.linalg.norm(ax); Q=np.eye(3)
                    if sa>1e-5: K=ax/sa; an=math.asin(min(1,sa)); Kx=np.array([[0,-K[2],K[1]],[K[2],0,-K[0]],[-K[1],K[0],0]]); Q=np.eye(3)+math.sin(an)*Kx+(1-math.cos(an))*Kx@Kx
                    D['shoulder_'+n]=Q@Dc; SJ=B+Q@d0; Du,Df,Te=s.ik(S0,J['E']*m,J['W']*m,SJ,T,pole,np.array((0,1.,.0))); q=Df@hd
                D['upperarm_'+n]=Du; D['forearm_'+n]=Df; D['hand_'+n]=Dw if att>=1 else moves.slerp(D['hand_'+n],Dw,att)
                miss=np.linalg.norm(Te+Dw@(hd*.058*GK)-(lo+d*best))
                if n=='R': s.gr=best; s.Tw=Te
                if n=='R' or att>=1: s.last['res']=max(s.last['res'],miss); s.last['miss'][n=='L']=miss; s.last['bent']=max(s.last['bent'],math.degrees(math.asin(min(1,abs(q@d)))))
                s.last['slide'][n=='L']=best-g
            D['pole']=D['hand_R']; s.last['loc']=s.gr-REST
            return hp,D
        def head(s,D,Cp): J=s.J; r=s.rest; return Cp+D['chest']@(r['neck'][0]-r['chest'][0])+D['neck']@(r['head'][0]-r['neck'][0])
        def wrist(s,D,n,m,SJ): J=s.J; e=SJ+D['upperarm_'+n]@((J['E']-J['S'])*m); return e+D['forearm_'+n]@((J['W']-J['E'])*m)
        def key(s,f):          # called by bake() after each frame
            pb=s.c.rig.pose.bones['pole']; pb.location=(s.RB['pole'].T@np.array((0,s.last['loc'],0))).tolist(); pb.keyframe_insert('location',frame=f,group='pole')
    return PoleRig
def points(J):
    """places on the pole that the game asks for: both ends, the disc, and a stretch below the iron for the trail"""
    q=grip0(J,-1); at=lambda s,x=0,z=0:['pole',round(float(q[0]+x),4),round(float(q[1]-(s-REST)),4),round(float(q[2]+z),4)]
    return {**{k:at(s) for k,s in dict(butt=0,mid=REST,blade0=3.02,hoop=3.10,blade1=LEN).items()},'eye0':at(3.05,0,.212),'eye1':at(3.05,.212,0)}      # two of the nine eyes, a quarter of a turn apart: js/suren.js finds the others

# ------------------------------------------------------------------ a form: one body and four metres of wood
def smooth(T,V,n):
    """a curve through (T,V), a value for each frame 0..n. It never runs past a key, so a pose that turns round stands still there for a moment"""
    T=np.array(T,float); V=np.array([np.atleast_1d(v) for v in V],float); h=np.diff(T)[:,None]; s=np.diff(V,axis=0)/h; m=np.zeros_like(V)
    if len(T)>2:
        a,b=s[:-1],s[1:]; w1,w2=2*h[1:]+h[:-1],h[1:]+2*h[:-1]; ok=a*b>0; m[1:-1]=np.where(ok,(w1+w2)/np.where(ok,w1/np.where(a==0,1,a)+w2/np.where(b==0,1,b),1),0)
    f=np.arange(n+1.); i=np.clip(np.searchsorted(T,f,'right')-1,0,len(h)-1); H=h[i]; t=((f-T[i])[:,None])/H
    out=V[i]*(1+2*t)*(1-t)**2+m[i]*H*t*(1-t)**2+V[i+1]*t*t*(3-2*t)+m[i+1]*H*t*t*(t-1)
    pad=np.concatenate([2*out[0]-out[3:0:-1],out,2*out[-1]-out[-2:-5:-1]]); return pad[2:-4]*.06+pad[3:-3]*.88+pad[4:-2]*.06      # and takes the corners off
def arc(A,M,B,u):
    """the way from direction A over M to B on the circle through all three, at u from 0 to 1, as (yaw, pitch)"""
    a,m,b=[dirn(q) for q in(A,M,B)]; n=np.cross(m-a,b-a); n/=np.linalg.norm(n); c=n*(a@n); x=a-c; r=np.linalg.norm(x); x/=r; y=np.cross(n,x); w=lambda v:math.atan2((v-c)@y,(v-c)@x)%(2*math.pi)
    t=w(b); t=t if w(m)<t else t-2*math.pi; v=c+r*(x*math.cos(t*u)+y*math.sin(t*u)); return math.degrees(math.atan2(-v[1],v[0])),math.degrees(math.asin(np.clip(v[2],-1,1)))
class Form:
    """Every part of the body has keys of its own: f.k(frame, part=value, ...). What is not named goes on as it is, so hips, chest, hands and iron
    can each begin and arrive in their own time. A clip begins and ends in the poses A and B"""
    heavy=1.2
    def __init__(s,n,A=None,B=None,air=False,pre=None): s.air=air; s.pre=pre; s.n=n; s.A={**A,'lock':1}; s.B={**(B or A),'lock':1}; s.K={}; s.last=np.array(s.A['pa'],float)
    def k(s,f,**o):
        for a,v in o.items(): s.K.setdefault(a,{})[f]=v
        if 'pa' in o: s.last=np.array(o['pa'],float)
        return s
    def swing(s,M,B,*fu,start=None):
        """the iron goes over M to B; fu: (frame, how much of the way) ..."""
        A=np.array(start if start is not None else s.last,float); y=A[0]
        for f,u in fu:
            a,b=arc(A,M,B,u); a+=360*round((y-a)/360); y=a; s.k(f,pa=(a,b))
        return s
    def step(s,w,f0,f1,to,yaw=None,heel=0,lift=.07,was=None):
        """a foot stays where it is until f0, and stands in its new place from f1 on"""
        k=w+'f'; at=lambda a:np.array((s.K.get(a) or {0:s.A[a]})[max([q for q in s.K.get(a,{}) if q<=f0],default=0)] if s.K.get(a) and any(q<=f0 for q in s.K[a]) else s.A[a],float)
        a=at(k); b=np.array((*to,0.) if len(to)==2 else to,float); r=at(k+'r'); q=np.array((r[0] if yaw is None else yaw,heel),float); m=(f0+f1)/2; s.k(f0,**{k:a,k+'r':r}); s.k(m,**{k:(a+b)/2+(0,0,lift),k+'r':((r[0]+q[0])/2,max(r[1],q[1])*.5+14)}); s.k(f1,**{k:b,k+'r':q}); return s
    def frames(s):
        if hasattr(s,'out'): return s.out
        n=s.n; out=[{} for _ in range(n+1)]
        for a in s.A:
            K=dict(s.K.get(a,{})); K.setdefault(0,s.A[a]); K.setdefault(n,s.B[a]); T=sorted(K)
            if len(T)==2 and np.array_equal(np.atleast_1d(K[0]),np.atleast_1d(K[n])): V=np.repeat(np.atleast_1d(np.array(K[0],float))[None],n+1,0)
            else: V=smooth(T,[K[t] for t in T],n)
            one=np.ndim(s.A[a])==0
            for f in range(n+1): out[f][a]=np.array(V[f][0]) if one else V[f].copy()
        s.out=out
        if s.pre:
            for f,p in enumerate(out): s.pre(f,p)
        if RIG: s.settle(out)
        return out
    def settle(s,out):
        """three small things nobody should have to write down: the right hand is heavy, it neither starts nor stops within a frame; the butt is lifted over the ground
        as much as it needs; and the left hand, the guide, lies where its arm reaches"""
        import outcome
        n=len(out); place=lambda:np.array([(RIG.pose(p),RIG.last['lo']+RIG.last['d']*p['gr'])[1] for p in out]); s.down=[float(p['pk'])>.95 for p in out]
        def put(g):          # the hand goes there; from now on the pole is only where the hand is
            for p,q in zip(out,g):
                p['pk']=np.array(0.); RIG.pose(p); v=(q-RIG.last['sm'])*(1-float(p['pw']))+q*float(p['pw']); p['pg']=outcome.rot(np.array((-v[1],v[0],v[2])),-float(p['sp']))
        if all(p['pw']<.01 for p in out):
            g=place(); w=np.where(s.down,400.,1.); w[[0,-1]]=1e6; w[[1,-2]]=3; D=np.zeros((n-2,n)); i=np.arange(n-2); D[i,i],D[i,i+1],D[i,i+2]=1,-2,1; put(np.linalg.solve(np.diag(w)+s.heavy*D.T@D,w[:,None]*g))
        def soft(v):          # as much as is needed, and it comes and goes slowly
            v=np.array(v,float); k=np.sign(v[np.argmax(abs(v))]) or 1; w=np.pad(np.maximum(v*k,0),4); w=np.max([np.roll(w,i) for i in(-1,0,1)],0); g=np.array((.06,.12,.2,.24,.2,.12,.06)); w=np.maximum(np.convolve(w,g/g.sum(),'same'),np.convolve(np.pad(np.maximum(v*k,0),4),(.25,.5,.25),'same')); w=w[4:-4]; e=np.minimum(1,np.arange(len(w))/3.); return k*w*e*e[::-1]
        if not s.air:
            for _ in(0,1):
                low=[]
                for p in out: RIG.pose(p); q=RIG.last; low.append(max(0,.03-min(q['lo'][2],q['hi'][2],(q['lo']+q['d']*DISC)[2]-DR*math.sqrt(max(0,1-q['d'][2]**2)))) if not s.down[len(low)] and p['pw']<.5 else 0)
                if max(low)>.002:
                    for p,v in zip(out,soft(low)): p['pg'][2]+=v
        for _ in(0,1):
            need=[]
            for p in out:
                RIG.pose(p); g=float(p['gl']); e=0
                if RIG.last['miss'][1]>.006 and p['two']>=1:
                    q=dict(p)
                    for e in [x*i for i in np.arange(.02,.62,.02) for x in(-1,1)]:
                        if g+e<p['gr']+.2: continue
                        q['gl']=np.array(g+e); RIG.pose(q)
                        if RIG.last['miss'][1]<.004: break
                    else: e=0
                need.append(e)
            if max(map(abs,need))>.002:
                for p,v in zip(out,soft(need)): p['gl']=np.array(max(float(p['gl'])+v,float(p['gr'])+.2))

# ------------------------------------------------------------------ how she moves
# Upright, exact, no more than is needed. The right hand owns the pole: it keeps its place on the wood in every blow, and the left hand is what the wood
# runs through or turns round. Feet and hips begin, the chest follows, then the hands, and the iron comes last and stops late, because it is heavy.
# All of it is one sentence. lp: the point goes out. lk: the iron goes over to the back and so the butt comes up in front. hp: the iron comes over the top again
# and falls. hk: it is low in front, she turns away under it, and it comes round with her. Each blow ends where the next one winds up.
X=lambda **k:k
STANCE=dict(hp=(-.01,0,-.115),h=(44,2,0),c=(54,7,0),n=(6,1,0),lf=(.38,.05,0),rf=(-.40,-.08,0),lfr=(14,0),rfr=(62,0),lh=(.6,-.2,-.2),rh=(.3,-.2,-.4),le=(-.25,.35,-1),re=(-.7,-.6,-.6),
    pg=(-.21,-.28,-.40),pa=(4,14),gr=G,gl=GL,two=1,pw=0,off=1,pk=0,pb=(0,-.3,0),sp=0,lock=0)
CR=dict(hp=(-.05,0,-.44),h=(44,12,0),c=(52,22,0),n=(8,2,0),lf=(.38,.10,0),rf=(-.38,-.10,.05),lfr=(14,0),rfr=(56,34),pg=(-.17,-.29,-.36),pa=(4,15),gl=1.92)
TUCK=dict(hp=(0,0,.02),h=(40,8,0),c=(48,14,0),lf=(.26,.08,.34),rf=(-.16,-.08,.20),lfr=(10,25),rfr=(40,45),pg=(-.02,-.30,-.30),pa=(4,30),gl=1.86)
wob=lambda f,a,b:.5-.5*math.cos(np.clip((f-a)/(b-a),0,1)*2*math.pi)
S_=lambda f,a,b:(lambda t:t*t*(3-2*t))(float(np.clip((f-a)/(b-a),0,1)))
FORMS,MADE=set(),{}          # the clips that are made here: every frame of them is written, and no spring touches them (moves.py)
def fight(clip,st,lie):
    U0=lie['hp'][2]; A0={k:v for k,v in st.items()}; C0={**A0,**CR}; T0={**A0,**TUCK}
    def breathe(f,p,T=80,k=1):
        a=math.sin(f/T*2*math.pi); b=math.sin(f/T*2*math.pi-.9); p['hp'][2]+=.009*a*k; p['c'][1]+=1.2*b*k; p['pg'][2]+=.008*b*k*(1-p['pw']); p['n'][1]-=.6*b*k
    def form(name,n,A=A0,B=None,hit=None,extra=None,air=False,h=None,pre=None):
        F=Form(n,A,B,air,pre)
        def ex(f,p):
            q=F.frames()[f]
            for a in q: p[a]=q[a].copy()
            if extra: extra(f,p)
        FORMS.add(name); MADE[name]=F; clip(name,[(0,{},'l'),(n,{},'l')],n,hit,extra=ex,h=h); return F
    # -- the guard: the hand behind lies at the hip, the one in front carries, and the iron looks them in the face. It is never quite still
    def idle(f,p):
        breathe(f,p); a=f/160*2*math.pi; p['pa'][0]+=1.7*math.sin(a); p['pa'][1]+=1.0*math.sin(2*a+.5); p['hp'][1]+=.012*math.sin(a); p['h'][0]+=1.5*math.sin(a); p['c'][0]+=2*math.sin(a-.4); p['n'][0]-=5*wob(f,70,120); p['pg'][0]+=.014*math.sin(2*a)
    form('idle',160,extra=idle)
    def walk(dr):          # the feet go, the pole lies on water
        def ex(f,p):
            t=f/36*2*math.pi*dr
            for k,ph,b in(('l',0,STANCE['lf']),('r',math.pi,STANCE['rf'])):
                a=t+ph; p[k+'f'][0]=b[0]*.55+.235*math.cos(a); p[k+'f'][2]=max(0,-math.sin(a))*.09; p[k+'fr'][1]+=(24*max(0,-math.sin(a+.55))-10*max(0,math.cos(a))*(1 if math.sin(a)<.2 else 0))*(1 if dr>0 else .6)
            b=.011*math.cos(2*t)-.006; p['hp'][2]+=b; p['hp'][1]+=.012*math.sin(t); p['c'][1]+=2.5*dr; p['c'][0]+=3*math.cos(t-.25); p['h'][0]-=4*math.cos(t); p['pg'][2]-=b*.9; p['pg'][0]-=.02*dr; p['pa'][1]-=2; p['n'][1]-=2*dr
        return ex
    form('walkF',36,extra=walk(1)); form('walkB',36,extra=walk(-1))
    # a boatman: the butt goes into the ground behind her and she leaves it there
    F=form('dashF',20)
    F.k(2,hp=(-.05,0,-.20),c=(56,14,0)).k(4,pa=(4,33),pg=(-.26,-.31,-.44),pk=.9,pb=(-1.30,-.33,.0)).k(6,h=(34,14,0),hp=(.12,0,-.22),c=(42,28,0),lf=(.62,.05,.09),lfr=(10,-14),rf=(-.60,-.08,.02),rfr=(40,44))
    F.k(8,pa=(4,24),pg=(-.30,-.31,-.42),pk=.5,pb=(-1.50,-.33,.0)).k(12,pk=0,pa=(4,13),pg=(-.18,-.29,-.42),hp=(.10,0,-.18),c=(46,18,0),lf=(.46,.05,0),lfr=(14,0),rf=(-.34,-.08,.08)).k(16,rf=(-.40,-.08,0),rfr=(62,0))
    # and the same with the point, the other way: she stabs the grass in front of her and pushes
    F=form('dashB',22)
    F.k(2,hp=(.03,0,-.17),c=(46,16,0)).k(5,pa=(4,-15),pg=(-.05,-.27,-.42),hp=(.0,0,-.15),h=(40,0,0),c=(50,8,0),lf=(.44,.05,.05),lfr=(18,-14)).k(8,pa=(4,-13),pg=(.02,-.26,-.44),hp=(-.12,0,-.13),c=(58,-6,0),lf=(.52,.05,.10),lfr=(18,-22),rf=(-.50,-.08,.04))
    F.k(14,pa=(4,12),pg=(-.14,-.28,-.40),hp=(-.06,0,-.18),c=(58,2,0),lf=(.40,.05,.02),lfr=(16,-4),rf=(-.42,-.08,0))
    form('crouch',60,B=C0,extra=lambda f,p:breathe(f,p,54,S_(f,6,14)*(1-S_(f,54,60)))).k(7,**CR)
    # the butt pushes her off the ground, and catches her when she is back
    F=form('jump',46,C0,A0)
    F.k(4,pa=(4,46),pg=(.02,-.31,-.16),hp=(-.02,0,-.36),c=(50,20,0)).k(8,pa=(4,50),pg=(.02,-.30,-.10),hp=(0,0,.10),h=(40,-2,0),c=(50,-4,0),lf=(.12,.06,-.02),rf=(-.16,-.08,-.04),lfr=(10,50),rfr=(40,55),gl=1.84)
    F.k(18,**TUCK).k(34,hp=(0,0,.05),c=(50,8,0),lf=(.26,.06,.05),rf=(-.24,-.08,.0),lfr=(10,25),rfr=(48,30),pa=(4,22),pg=(-.12,-.29,-.36)).k(42,lf=(.36,.05,0),rf=(-.38,-.08,0),lfr=(14,0),rfr=(62,0))
    F=form('land',12,{**A0,'hp':(0,0,-.05),'pa':(4,18)}); F.k(4,hp=(0,0,-.30),c=(50,18,0),pa=(4,17),pg=(-.21,-.29,-.37)).k(6,pa=(4,11),pg=(-.20,-.28,-.42))
    # -- guard: she only lifts what she has in her hands. The butt goes down behind her back foot, the wood stands between her and the world, a shoulder behind it
    g_=X(hp=(-.05,0,-.17),h=(34,2,0),c=(32,6,0),n=(4,6,0),pg=(.16,-.30,-.05),pa=(14,65),gl=1.84,rf=(-.36,-.06,0),le=(-.2,1,-.5),re=(-.3,-1,-.5)); gc=X(h=(36,10,0),c=(36,16,0),n=(4,8,0),pg=(.20,-.24,.0),pa=(14,48),gl=1.80,le=(-.2,1,-.5),re=(-.3,-1,-.5))
    form('block',30,B={**A0,**g_}).k(5,**g_); form('blockC',30,C0,{**C0,**gc}).k(5,**gc)
    # -- hurt: she is knocked away from it, and it is what she holds on to
    F=form('hitH',24); F.k(3,hp=(-.10,0,-.10),h=(50,-6,0),c=(68,-18,5),n=(52,-26,9)).k(5,pa=(6,33),pg=(-.12,-.29,-.36)).k(9,pa=(6,38),pg=(-.10,-.30,-.33)).k(13,hp=(-.07,0,-.16),c=(60,-6,3),n=(24,-6,4),pa=(5,30),pg=(-.16,-.29,-.36))
    F=form('hitL',24); F.k(3,hp=(-.14,0,-.19),h=(40,18,0),c=(42,40,0),n=(6,32,0)).k(5,pa=(2,-8),pg=(-.06,-.27,-.40)).k(9,pa=(2,-13),pg=(-.04,-.27,-.38)).k(13,hp=(-.09,0,-.18),c=(46,28,0),n=(6,16,0)).k(16,pa=(3,2),pg=(-.14,-.28,-.42))
    F=form('hitC',22,C0); F.k(3,hp=(-.12,0,-.45),c=(66,4,6),n=(44,-18,8)).k(6,pa=(6,27),pg=(-.12,-.30,-.30)).k(12,hp=(-.08,0,-.45),c=(58,14,2),n=(20,-4,3),pa=(5,24))
    # -- knocked down: the left hand lets go, the right one never does
    air=X(hp=(0,0,-.30),h=(44,-78,0),c=(50,-62,0),n=(40,-50,0),lh=(.35,.40,.55),lf=(.75,.12,.62),rf=(.62,-.12,.40),lfr=(20,-40),rfr=(30,-30),two=0,pg=(.10,-.56,.10),pa=(-4,12),re=(-.2,-1,-.2))
    down=X(two=0,pw=1,pg=(-.30,-.52,.17),pa=(-6,4.2),gr=G,re=(0,-1,.3)); LIE={**lie,**down}      # it lies on its butt and on the rim of the disc
    LYING=X(pw=0,pk=1,pb=(-1.69,-.67,.067),pa=(-6,4.2))      # the same place on the ground, said by its butt
    F=form('launch',40,air=True); F.k(2,hp=(-.05,0,-.05),c=(62,-20,0),n=(40,-34,0)).k(10,**air).k(5,two=0).k(40,**{**air,'h':(44,-92,0),'c':(48,-84,0),'n':(40,-78,0),'pa':(-4,7),'pg':(.0,-.56,.04)})
    clip('ground',[(0,{**air,'hp':(0,0,-.42),'pg':(0,-.56,.02),'pa':(-4,7)},'l'),(4,{**LIE,'lf':(.7,.14,.34),'rf':(.6,-.16,.3)},'i'),(10,{**LIE,'hp':(0,0,U0+.10),'lf':(.8,.14,.14),'c':(22,-84,0),'pg':(-.28,-.53,.24),'pa':(-7,6)},'o'),(17,LIE,'i'),(60,LIE,'l')],60)
    prop=lambda F,z,p,**k:X(two=k.pop('two',1),pw=1,pg=(F,k.pop('S',-.30),z),pa=(0,p),gr=z/math.sin(math.radians(p)),gl=k.pop('gl',z+.30),**k)      # the butt on the ground, F in front of her at the hand
    F=form('getup',30,{**A0,**lie,**down,**LYING},A0); LB=(-1.69,-.67,.067)      # she pushes herself up on it: the butt stays where it lay
    F.k(9,hp=(-.1,0,-.70),h=(50,-24,0),c=(60,12,0),n=(20,8,0),lh=(-.35,.45,-.75),lf=(.42,.12,0),rf=(.12,-.2,.0),two=0,pw=0,pk=1,pb=(-1.42,-.52,.0),pa=(-4,29),re=(-.6,-.8,-.4)).k(13,pk=.9,pb=(-1.36,-.42,.0),pa=(0,30)).k(20,**{**CR,**X(hp=(-.03,0,-.30),pg=(-.12,-.29,-.38),pa=(4,22),pk=0)}).k(14,two=0).k(20,two=1)

    # -- lp: out of the hip, and back
    F=form('lp',25,hit=(7,3))
    F.k(2,hp=(-.04,0,-.13),h=(50,2,0)).k(4,c=(62,4,0),pg=(-.33,-.27,-.37),pa=(3,8),gl=2.08).k(6,hp=(.07,0,-.14),h=(24,6,0),lf=(.46,.05,.02)).k(7,c=(36,10,0),pg=(-.02,-.22,-.27),pa=(0,3.5),gl=1.80,lf=(.48,.05,0))
    F.k(9,hp=(.09,0,-.15),h=(20,6,0),c=(32,12,0),pg=(.10,-.20,-.24),pa=(0,2),gl=1.70).k(11,pg=(.09,-.20,-.25),pa=(0,1),gl=1.70).k(14,hp=(.06,0,-.14),h=(28,5,0),lf=(.47,.05,0)).k(18,c=(48,7,0),pg=(-.18,-.27,-.39),pa=(3,11),gl=1.95,lf=(.38,.05,.0)).k(16,lf=(.43,.05,.03))
    # clp: the same from below, at the shins
    F=form('clp',25,C0,hit=(7,3))
    F.k(2,hp=(-.07,0,-.45),h=(50,12,0)).k(4,c=(60,20,0),pg=(-.30,-.28,-.36),pa=(3,4),gl=2.04).k(6,hp=(.04,0,-.46),h=(30,16,0)).k(7,c=(36,28,0),pg=(-.02,-.24,-.34),pa=(0,-7),gl=1.76).k(9,hp=(.05,0,-.46),c=(32,30,0),pg=(.08,-.22,-.33),pa=(0,-9),gl=1.68).k(11,pg=(.07,-.22,-.34),pa=(0,-9)).k(18,hp=(-.03,0,-.45),c=(48,24,0),pg=(-.14,-.28,-.38),pa=(3,8),gl=1.88)
    # -- lk: the iron goes up over her left shoulder, so the butt has to come up in front: into the shin, and a little further
    F=form('lk',23,hit=(8,3)); F.heavy=2.5
    F.k(2,hp=(-.03,0,-.14),h=(48,3,0),pa=(5,11)).k(6,h=(4,2,0),hp=(.07,0,-.12)).k(8,c=(-2,6,0),hp=(.10,0,-.14)).k(4,c=(38,2,0),pg=(-.02,-.30,-.20))
    F.swing((-80,58),(-156,38),(3,.10),(4,.24),(5,.42),(6,.62),(7,.83),(8,1.)).k(6,pg=(.24,-.22,-.16),gl=1.92).k(8,pg=(.43,.0,-.30),gl=1.84,le=(-.7,.8,-.2),re=(-.2,-1,-.5),n=(2,4,4),rfr=(30,44),rf=(-.36,-.08,.05)).k(9,pa=(-156,33),pg=(.46,.02,-.27)).k(11,pa=(-156,30),pg=(.46,.02,-.25),h=(0,2,0),c=(-8,8,0),hp=(.13,0,-.17)).k(17,rf=(-.40,-.08,0),rfr=(62,0))
    F.k(12,pa=(-157,31),pg=(.46,.0,-.22)).swing((-50,72),(4,14),(14,.14),(16,.40),(18,.70),(20,.91)).k(14,pg=(.43,-.10,-.10)).k(16,pg=(.24,-.27,-.02),c=(20,2,0),h=(22,2,0),gl=1.90).k(20,pg=(-.12,-.28,-.34),c=(48,6,0),h=(40,2,0),gl=1.96)
    # -- hp: she leans back under it until all of it is behind her head, and then lets it fall on a shoulder
    F=form('hp',39,hit=(13,4)); F.heavy=3
    F.k(3,hp=(-.07,0,-.19),h=(54,2,0),pa=(5,25),pg=(-.18,-.28,-.28)).k(4,lf=(.38,.05,0),lfr=(14,0)).k(8,lf=(.38,.05,.13),lfr=(14,-16)).k(7,c=(66,-15,0),hp=(-.14,0,-.08),h=(56,-2,0),n=(8,-6,0),pg=(.03,-.25,.07),pa=(5,112),gl=1.84,le=(-.1,1,.1),re=(-.2,-1,-.2)).k(8,pa=(5,116),pg=(.03,-.25,.08))
    F.k(5,pa=(5,70),pg=(-.06,-.27,.02)).k(10,h=(30,6,0),hp=(.04,0,-.12),pa=(4,86),pg=(.10,-.25,.04),lf=(.54,.05,.08)).k(12,c=(32,18,0),pa=(2,33),lf=(.62,.05,0),lfr=(12,0),rf=(-.44,-.08,.02),rfr=(40,34)).k(11,pa=(3,61),pg=(.18,-.23,-.03)).k(13,h=(12,10,0),hp=(.14,0,-.20),pa=(1,8),pg=(.24,-.20,-.20),gl=1.78)
    F.k(14,pa=(0,-6)).k(15,c=(16,33,0),pa=(0,-12),pg=(.19,-.18,-.34),hp=(.16,0,-.30),n=(0,10,0)).k(17,pa=(0,-13.5)).k(20,pa=(0,-10),pg=(.19,-.18,-.33),hp=(.15,0,-.28)).k(24,pa=(0,-10.5),pg=(.16,-.19,-.34),c=(20,27,0),h=(16,8,0),lf=(.62,.05,0),rf=(-.44,-.08,.02),rfr=(40,34)).k(28,lf=(.49,.05,.05)).k(31,rf=(-.40,-.08,0),rfr=(62,0),lf=(.38,.05,0),c=(40,14,0),h=(34,5,0),pa=(2,4),pg=(-.10,-.26,-.40),gl=1.94,n=(4,2,0))
    # -- hk: from there she turns her back on them under the wood, on the ball of the left foot. The iron comes last, all the way round, chest high
    F=form('hk',46,B={**A0,'sp':-360},hit=(18,4))
    F.k(3,sp=10,pa=(8,0),pg=(-.10,-.29,-.40),hp=(.0,0,-.18),c=(56,12,0)).k(6,sp=-34,pa=(20,4)).k(9,sp=-112,pa=(26,8),pg=(-.10,-.32,-.30),hp=(.20,0,-.12)).k(12,sp=-206,pa=(27,9)).k(15,sp=-298,pa=(22,8),pg=(.0,-.32,-.26)).k(18,sp=-350,pa=(4,3),pg=(.14,-.25,-.24),hp=(.22,0,-.25)).k(20,sp=-362,pa=(-11,0),pg=(.18,-.19,-.26)).k(23,pa=(-20,-2),sp=-368).k(27,pa=(-18,-2),sp=-367)
    F.k(9,h=(40,3,0),c=(40,2,0),gl=1.90).k(15,h=(36,4,0),c=(26,6,0)).k(18,h=(26,8,0),c=(22,12,0),gl=1.84).k(22,h=(16,8,0),c=(8,22,0),hp=(.20,0,-.28)).k(28,hp=(.16,0,-.24),c=(12,18,0)).k(38,sp=-360,pa=(3,10),pg=(-.18,-.28,-.40),c=(50,8,0),h=(42,3,0),gl=1.96)
    F.k(4,lf=(.38,.05,0),lfr=(14,6)).k(17,lfr=(-350,8)).k(16,lf=(.42,.05,.05)).k(14,lf=(.38,.05,0)).k(19,lfr=(-346,0),lf=(.56,.05,0)).k(4,rf=(-.40,-.08,0),rfr=(62,10)).k(7,rf=(-.12,-.40,.16),rfr=(20,40)).k(10,rf=(.30,-.24,.24),rfr=(-120,40)).k(13,rf=(.40,.20,.22),rfr=(-220,40)).k(16,rf=(-.10,.12,.12),rfr=(-300,30)).k(19,rf=(-.44,-.06,.03),rfr=(-318,36)).K['lfr'][46]=(-346,0); F.k(46,rfr=(-298,0)).k(28,lf=(.56,.05,0),rf=(-.44,-.06,.03)).k(33,lf=(.47,.05,.05)).k(38,lf=(.38,.05,0),rf=(-.40,-.08,0),rfr=(-298,0))
    # -- clk: the same turn of the wrists in the grass. The butt goes round on our side and into their ankles
    F=form('clk',24,C0,hit=(9,3)); F.heavy=4
    F.k(2,h=(50,12,0),pa=(8,13)).k(6,h=(14,14,0),hp=(.0,0,-.46)).k(8,pg=(.36,-.03,-.37)).k(9,c=(-6,28,0),hp=(.05,0,-.48),pg=(.42,.05,-.36),gl=1.80,le=(-.6,.8,-.2))
    F.swing((-88,29),(-155,21),(3,.07),(4,.19),(5,.35),(6,.54),(7,.73),(8,.89),(9,1.)).k(6,pg=(.16,-.28,-.34)).k(11,pa=(-156,20),pg=(.46,.08,-.36),c=(-12,30,0)).k(13,pa=(-154,22),pg=(.40,.06,-.33)).swing((-70,64),(4,15),(15,.14),(17,.42),(19,.72),(21,.92)).k(17,pg=(.14,-.28,-.10),c=(26,20,0),h=(28,12,0),gl=1.86).k(21,pg=(-.10,-.29,-.32),c=(46,22,0),h=(40,12,0))
    # -- chp: the iron is in the grass; the butt goes down behind her, and with the ground under one end the other has only one way to go
    F=form('chp',40,C0,A0,hit=(9,5)); F.heavy=4
    F.k(2,hp=(-.03,0,-.49),c=(58,32,0)).k(4,pa=(3,-8),pg=(-.10,-.29,-.38),gl=1.96).k(5,h=(34,14,0),hp=(.02,0,-.46)).k(6,pa=(3,6),pk=0,pb=(-.92,-.34,.0),pg=(.08,-.33,-.44),gl=1.80).k(9,pk=1).k(8,pa=(2,27),pb=(-.92,-.34,.0),c=(40,30,0),pg=(.12,-.32,-.46),hp=(.06,0,-.44)).k(9,pa=(2,37),hp=(.09,0,-.30)).k(11,pa=(1,51),hp=(.10,0,-.08),h=(20,0,0),c=(28,2,0)).k(13,pa=(0,60),c=(26,-10,0),n=(0,-18,0),hp=(.06,0,-.02),gl=1.80,lf=(.38,.08,0),rf=(-.30,-.10,.06),rfr=(40,42))
    F.k(15,pa=(0,63)).k(19,pa=(0,60),pk=1,pb=(-.92,-.34,0),pg=(.20,-.30,-.12),hp=(.05,0,-.05),c=(30,-6,0),h=(24,0,0)).k(26,pa=(1,45),pk=0,pg=(-.06,-.29,-.22),c=(40,6,0),h=(34,2,0),n=(4,0,0)).k(34,pa=(3,15),pg=(-.20,-.28,-.40),c=(53,7,0))
    # -- chk: once round on the ball of the foot, and four metres of wood mow the grass
    F=form('chk',45,C0,{**C0,'sp':-360},hit=(16,4)); F.heavy=2.5
    F.k(2,sp=8,pa=(8,8),c=(56,30,0)).k(5,sp=-34,pa=(16,-4),pg=(.02,-.30,-.42),hp=(.10,0,-.52)).k(8,sp=-116,pa=(20,-7.5)).k(12,sp=-240,pa=(20,-7.5),pg=(.08,-.30,-.42),hp=(.20,0,-.52),c=(48,34,0),h=(42,16,0)).k(15,sp=-328,pa=(9,-7.5)).k(16,sp=-348,pa=(5,-7.5),pg=(.18,-.26,-.44),c=(38,34,0),h=(30,16,0),gl=1.84).k(18,sp=-361,pa=(-9,-7)).k(21,sp=-367,pa=(-19,-6),pg=(.20,-.18,-.43),c=(24,32,0)).k(25,pa=(-18,-6),sp=-366).k(37,sp=-360,pa=(3,10),pg=(-.14,-.29,-.38),c=(50,24,0),h=(43,12,0),gl=1.90)
    F.k(3,lfr=(14,20),lf=(.38,.10,0),rf=(-.38,-.10,.05)).k(15,lfr=(-342,24)).k(18,lfr=(-346,0)).k(5,rf=(-.20,-.55,.07),rfr=(20,20)).k(8,rf=(.70,-.45,.07),rfr=(-90,10)).k(12,rf=(.90,.42,.07),rfr=(-200,10)).k(15,rf=(-.05,.55,.08),rfr=(-290,20)).k(18,rf=(-.42,.06,.05),rfr=(-320,34)).k(26,rf=(-.42,.06,.05)).k(34,rf=(-.38,-.10,.05)).k(45,lfr=(-346,0),rfr=(-304,34))
    # -- in the air. The iron over her head and down; or the butt, with everything she weighs on top of it
    F=form('jp',32,T0,air=True,hit=(8,9))
    F.k(4,c=(60,-10,0),pa=(4,83),pg=(.06,-.31,.04),gl=1.80,le=(-.1,1,.1)).k(5,pa=(4,80)).k(6,c=(44,8,0),pa=(3,64),pg=(.12,-.28,.0)).k(7,pa=(2,38)).k(8,c=(24,26,0),n=(4,16,0),pa=(1,8),pg=(.22,-.22,-.18),gl=1.76).k(9,pa=(0,-12)).k(11,pa=(0,-22),pg=(.18,-.21,-.28)).k(13,pa=(0,-25)).k(18,pa=(0,-22),pg=(.16,-.22,-.28),c=(24,30,0),n=(4,16,0)).k(27,pa=(3,18),pg=(-.02,-.29,-.32),c=(44,16,0))
    F=form('jk',33,T0,air=True,hit=(9,11))
    F.k(3,pa=(4,62),pg=(.10,-.27,-.10)).k(6,pa=(4,112),pg=(.20,-.24,.10),c=(44,-12,0),gl=1.78,le=(-.1,1,.1),lf=(.34,.10,.50),rf=(.02,-.10,.44)).k(7,pa=(4,120),pg=(.22,-.24,.12)).k(9,pa=(4,130),pg=(.34,-.22,-.16),c=(34,24,0),n=(4,20,0),h=(30,16,0)).k(11,pa=(4,132),pg=(.36,-.22,-.24),hp=(0,0,-.02),lf=(.30,.12,.36),rf=(-.24,-.10,.30)).k(20,pa=(4,130),pg=(.36,-.22,-.23),c=(34,24,0)).k(26,pa=(4,78),pg=(.14,-.32,-.02),c=(42,16,0))
    # -- the throw: past them, the disc and its points behind the hip; then her own hip goes under the wood
    grab=X(hp=(.10,0,-.14),h=(30,8,0),c=(38,14,0),n=(2,4,0),lf=(.48,.05,0),pg=(-.14,-.30,-.42),pa=(-2,-3),gl=1.96); F=form('throw',26,hit=(5,3)); F.k(3,pg=(-.10,-.32,-.42),pa=(8,2)).k(5,**grab).k(8,**grab).k(18,hp=(-.01,0,-.12),c=(52,8,0),h=(42,3,0),lf=(.38,.05,0))
    # whoever was thrown lies behind her now, and she will be looking the other way: at the end she stands towards us with the wood upright, which is the same from both sides
    FU=X(sp=-270,h=(0,0,0),c=(0,4,0),n=(-15,2,0),hp=(.0,0,-.05),lf=(.18,-.02,0),rf=(-.18,-.02,0),lfr=(-296,0),rfr=(-244,0),pa=(0,88),pg=(.36,-.06,.02),gl=1.76,le=(-.2,1,-.4),re=(-.2,-1,-.4))
    F=form('throwHit',50,{**A0,**grab},{**A0,**FU})
    F.k(6,pg=(-.26,-.28,-.38),pa=(-6,-2),hp=(.0,0,-.22),c=(48,10,0)).k(12,sp=0,pg=(-.18,-.30,-.34),pa=(2,3),hp=(.10,0,-.30),h=(30,10,0),c=(36,20,0),gl=1.90,lf=(.48,.05,0)).k(16,sp=-50,pg=(.02,-.30,-.20),pa=(16,20),hp=(.10,0,-.16)).k(20,sp=-104,pg=(.08,-.28,-.10),pa=(20,30),hp=(.04,0,-.06),c=(34,-2,0),h=(24,0,0)).k(24,sp=-160,pg=(.18,-.26,-.18),pa=(6,16)).k(28,sp=-188,pg=(.20,-.24,-.34),pa=(-6,-7),hp=(.0,0,-.24),c=(20,30,0),h=(18,12,0),n=(0,22,0),gl=1.84).k(31,pa=(-8,-9)).k(36,sp=-190,pa=(-6,-7),pg=(.18,-.24,-.34),c=(22,28,0),h=(20,11,0),n=(0,18,0),hp=(0,0,-.22)).k(43,sp=-232,pa=(-2,42),pg=(.24,-.18,-.10),hp=(.0,0,-.12),c=(10,8,0),h=(8,3,0)).k(49,**FU)
    F.k(12,lfr=(14,0),rf=(-.40,-.08,0),rfr=(62,0)).k(20,lf=(.30,.04,0),lfr=(-100,8),rf=(-.10,-.36,.12),rfr=(-40,20)).k(25,rf=(.34,-.06,.0),rfr=(-150,0),lf=(.24,.05,.03)).k(28,lf=(-.10,.07,.10)).k(31,lf=(-.38,.08,0),lfr=(-174,0),rfr=(-150,0)).k(36,rf=(.34,-.06,.0),lf=(-.38,.08,0),lfr=(-174,0),rfr=(-150,0)).k(40,rf=(.10,.14,.08),rfr=(-196,8)).k(38,lf=(-.38,.08,0)).k(44,rf=(-.18,-.02,0),rfr=(-244,0),lf=(-.10,-.16,.08),lfr=(-240,8)).k(48,lf=(.18,-.02,0),lfr=(-296,0))
    F=form('thrown',28,{**A0,**X(two=0,c=(46,10,0),lh=(.5,.1,-.1),pg=(-.1,-.34,-.45),pa=(-4,18))},{**A0,**X(hp=(0,0,U0+.1),h=(20,268,0),c=(20,270,0),n=(20,275,0),lf=(.7,.14,.4),rf=(.6,-.16,.3),lfr=(0,290),rfr=(0,290),lh=(-.3,.75,-.1)),**{**down,'pg':(-.30,-.52,.19)}},air=True)
    F.k(12,hp=(.1,0,-.05),h=(20,40,0),c=(20,50,0),n=(10,40,0),lh=(.5,.2,-.2),pg=(.15,-.46,-.42),pa=(-10,18),re=(0,-1,.0),pw=0).k(20,hp=(.0,0,.35),h=(20,110,0),c=(20,120,0),n=(10,110,0),lf=(-.6,.1,1.2),rf=(-.7,-.1,1.0),lfr=(0,60),rfr=(0,60),lh=(.5,.3,.0),pg=(.0,-.56,-.05),pa=(-12,-4),pw=0)

    # -- s1: the butt goes up in front of her as high as the iron went back, and then both hands, a hip and four metres of wood put it into the ground
    PL=(.52,-.24,0)
    F=form('s1',50,hit=(20,2))
    F.k(3,hp=(-.03,0,-.17),h=(48,3,0),pa=(5,10)).swing((-75,64),(-154,34),(5,.06),(7,.24),(9,.52),(11,.80),(13,.96),(14,1.)).k(9,pg=(.18,-.26,-.10),c=(24,0,0),h=(20,-2,0),gl=1.90).k(14,pg=(.42,-.08,-.08),c=(4,-10,0),h=(8,-6,0),hp=(-.02,0,-.02),n=(2,-4,0),gl=1.80,le=(-.6,.8,-.1),re=(-.2,-1,-.3),lf=(.34,.06,.14),lfr=(10,-8))
    F.swing((-120,62),(-10,86),(16,.16),(17,.36),(18,.62),(19,.86),(20,1.)).k(16,pg=(.42,-.14,.08),hp=(.0,0,.02)).k(20,pk=1,pb=PL,pg=(.44,-.22,.0),hp=(.08,0,-.33),h=(26,14,0),c=(24,24,0),n=(2,10,0),gl=1.76,lf=(.50,.08,0),lfr=(12,0),rf=(-.38,-.10,.04),rfr=(50,34),le=(-.1,1,-.3),re=(-.1,-1,-.3)).k(18,pk=0,pb=PL)
    F.k(23,pa=(-10,83),hp=(.08,0,-.38)).k(26,pa=(-10,87),hp=(.08,0,-.30)).k(33,pa=(-6,86),pk=1,hp=(.08,0,-.31),c=(26,20,0),h=(28,10,0),pb=PL).k(37,pa=(0,66),pg=(.10,-.28,.0)).k(40,pk=0,pa=(0,47),pg=(-.02,-.29,-.16),hp=(.0,0,-.14),c=(44,8,0),h=(38,3,0)).k(47,pa=(4,16),pg=(-.20,-.28,-.39)).k(38,lf=(.46,.06,.02)).k(42,lf=(.38,.05,0),rf=(-.40,-.08,0),rfr=(62,0))
    # -- s2: the left hand holds it still while the right one goes back for more of it. One step, and the whole length runs out, and stops
    F=form('s2',55,hit=(19,4))
    F.k(6,hp=(-.12,0,-.18),h=(58,4,0),c=(76,6,0),pg=(-.36,-.26,-.36),pa=(3,6),gr=1.40,gl=2.04).k(12,hp=(-.17,0,-.24),h=(64,8,0),c=(88,10,0),gr=1.10,pg=(-.62,-.24,-.34),pa=(3,3),gl=2.04,re=(-.9,-.5,.1),lf=(.36,.05,.0),lfr=(12,0)).k(14,pg=(-.62,-.24,-.34),gr=1.10,lf=(.34,.05,.03)).k(16,h=(40,10,0),hp=(.0,0,-.26),lf=(.60,.05,.12),lfr=(8,-16),pg=(-.46,-.23,-.31),c=(66,12,0)).k(18,h=(20,10,0),hp=(.22,0,-.30),lf=(.80,.05,.02),pg=(.11,-.18,-.21),pa=(1,1.5),c=(46,13,0)).k(19,lf=(.82,.05,0),lfr=(8,0),c=(38,14,0),pg=(.31,-.17,-.18),pa=(0,1),gl=1.40,rf=(-.66,-.08,.05),rfr=(22,42),re=(-.6,-.8,-.4))
    F.k(17,pg=(-.20,-.20,-.27),gl=1.70).k(20,pg=(.37,-.17,-.17),h=(16,9,0),c=(34,14,0),hp=(.25,0,-.32),pa=(0,0),gl=1.40).k(22,pa=(0,-1.2)).k(24,pa=(0,.3)).k(34,pg=(.36,-.17,-.18),hp=(.24,0,-.31),h=(17,9,0),c=(35,14,0),gl=1.40,gr=1.10,lf=(.82,.05,0),rf=(-.66,-.08,.05),pa=(0,0)).k(41,hp=(.04,0,-.20),h=(30,6,0),c=(40,12,0),pg=(-.40,-.25,-.36),pa=(2,7),gl=1.98,gr=1.10,lf=(.60,.05,.05),lfr=(10,-8)).k(46,lf=(.40,.05,0),lfr=(14,0),rf=(-.44,-.08,0)).k(49,gr=1.40,pg=(-.18,-.28,-.40),gl=1.98,pa=(4,12))
    # -- s3: the pole stands in the ground and holds her, and so does her right hand; the left one has a rope
    PR=(-.12,-.44,0); F=form('s3',46,{**A0,'lh':(.5,-.1,-.3)},hit=(15,5))
    F.k(4,h=(36,2,0),hp=(-.04,0,-.14)).k(5,two=.6).k(9,pa=(10,84),pk=.8,pb=PR,pg=(-.02,-.42,.02),two=0,lh=(-.38,.42,.42),le=(-.6,1,.1),hp=(-.08,0,-.13),h=(30,0,0),c=(20,-2,0),n=(8,2,0)).k(11,pa=(0,95),pk=1,pb=PR,lh=(-.42,.42,.44)).k(13,h=(46,6,0),hp=(.03,0,-.15)).k(15,pa=(0,97),c=(62,12,0),n=(4,2,0),lh=(1.0,-.02,.05),le=(-.2,.7,-.7),lf=(.50,.05,0),hp=(.07,0,-.17)).k(21,lh=(1.0,-.02,.03),c=(64,12,0),h=(48,6,0),hp=(.07,0,-.17),lf=(.50,.05,0)).k(24,h=(38,-2,0),hp=(-.08,0,-.22))
    F.k(29,pa=(0,103),lh=(.10,.10,-.18),le=(-.9,.8,-.1),c=(28,-10,0),hp=(-.14,0,-.24),h=(36,-5,0),n=(6,4,0),lfr=(16,-10)).k(34,pa=(0,102),pk=1,pb=PR,two=0,lh=(.12,.08,-.18),c=(30,-8,0),hp=(-.13,0,-.23),lf=(.44,.05,.0)).k(40,pa=(6,50),pk=0,pg=(-.14,-.32,-.22),two=.5,lh=(.45,-.05,-.25),c=(44,2,0),hp=(-.05,0,-.15),lf=(.38,.05,0),lfr=(14,0)).k(44,two=1,pa=(5,20),pg=(-.20,-.28,-.38))
    # -- chest to chest. Four metres are no use there: she fights with the middle of the wood and with the butt. The game shows <move>N instead of <move> when a
    # blow begins closer than 1.2 m (js/suren.js). Only the picture is another one: the frames are those of the blow itself
    F=form('lpN',25,hit=(7,3))        # the shaft goes up between them, and all of her is behind it
    F.k(2,hp=(-.05,0,-.16),h=(46,2,0)).k(4,pa=(6,40),pg=(-.04,-.28,-.14),c=(48,2,0),gl=1.86).k(6,hp=(.12,0,-.16),h=(24,8,0),lf=(.46,.05,.02),pa=(3,60)).k(7,pa=(2,65),c=(24,12,0),pg=(.27,-.20,-.02),gl=1.80,lf=(.48,.05,0),le=(-.1,1,-.3),re=(-.2,-1,-.4)).k(9,pa=(2,66),pg=(.33,-.18,-.01),hp=(.17,0,-.17),c=(20,14,0)).k(11,pg=(.31,-.18,-.01),pa=(2,64)).k(16,hp=(.06,0,-.14),pa=(4,42),pg=(.0,-.27,-.18),c=(42,7,0),h=(36,4,0),lf=(.43,.05,.03)).k(19,lf=(.38,.05,0))
    F=form('clpN',25,C0,hit=(7,3))
    F.k(2,hp=(-.08,0,-.46)).k(4,pa=(6,34),pg=(-.02,-.29,-.18),c=(50,18,0),gl=1.82).k(6,hp=(.08,0,-.44),h=(30,14,0)).k(7,pa=(2,47),pg=(.27,-.22,-.02),c=(30,24,0),gl=1.76).k(9,pa=(2,49),pg=(.33,-.20,-.04),hp=(.12,0,-.42),c=(26,28,0)).k(11,pa=(2,48),pg=(.31,-.20,-.04)).k(17,hp=(.0,0,-.44),pa=(4,30),pg=(.0,-.28,-.22),c=(46,23,0))
    F=form('hpN',39,hit=(13,4))       # the butt, from the hip, round and up under the ribs
    F.k(3,hp=(-.06,0,-.17),h=(56,3,0)).k(6,c=(74,12,0),hp=(-.08,0,-.24),pa=(9,6),pg=(-.24,-.28,-.40),gl=1.96).k(9,h=(24,4,0),hp=(.02,0,-.24)).swing((-84,40),(-155,13),(7,.03),(8,.10),(9,.22),(10,.39),(11,.59),(12,.79),(13,.95),(14,1.)).k(10,pg=(.08,-.28,-.30),c=(36,8,0)).k(12,h=(-6,0,0),hp=(.10,0,-.16),rf=(-.38,-.08,.05),rfr=(24,46)).k(13,c=(-14,2,0),pg=(.34,-.02,-.29),gl=1.84,le=(-.8,.8,-.2),re=(-.2,-1,-.4),n=(0,2,0)).k(15,pg=(.38,.03,-.22),pa=(-158,10),c=(-24,-2,0),hp=(.12,0,-.10)).k(18,pa=(-157,11),pg=(.37,.03,-.22),h=(-10,0,0))
    F.k(21,pa=(-155,16),c=(-18,2,0),pg=(.37,.0,-.22)).k(24,pg=(.40,-.08,-.10)).swing((-50,70),(4,14),(24,.14),(27,.45),(30,.74),(33,.93)).k(27,pg=(.18,-.24,-.02),c=(24,3,0),h=(22,2,0),gl=1.88,rf=(-.40,-.08,0),rfr=(62,0)).k(33,pg=(-.14,-.28,-.35),c=(50,7,0),h=(42,2,0))
    F=form('hkN',46,B={**A0,'sp':-360},hit=(18,4))      # she turns round inside his arms with the shaft held close, and it takes him along
    F.k(3,sp=10,pa=(8,24),pg=(-.10,-.29,-.26),hp=(-.04,0,-.20),c=(58,10,0)).k(6,sp=-30,pa=(18,46)).k(9,sp=-108,pa=(24,60),pg=(.08,-.30,-.02),hp=(.10,0,-.14),gl=1.82,c=(40,4,0),h=(38,3,0)).k(12,sp=-204,pa=(24,64)).k(15,sp=-298,pa=(24,64),pg=(.14,-.29,.0)).k(18,sp=-350,pa=(10,61),pg=(.28,-.24,-.03),hp=(.14,0,-.20),c=(26,12,0),h=(26,6,0),gl=1.78).k(20,sp=-364,pa=(-8,58),pg=(.31,-.19,-.04)).k(23,sp=-370,pa=(-16,56),c=(10,18,0),h=(16,8,0),hp=(.16,0,-.24)).k(28,sp=-368,pa=(-13,56),pg=(.27,-.20,-.05),hp=(.14,0,-.22)).k(38,sp=-360,pa=(3,18),pg=(-.18,-.28,-.36),c=(50,8,0),h=(42,3,0),gl=1.96)
    F.k(4,lf=(.38,.05,0),lfr=(14,6)).k(7,lf=(.32,.05,.06)).k(10,lf=(.26,.05,0)).k(16,lf=(.26,.05,0)).k(18,lfr=(-350,8),lf=(.36,.05,.05)).k(20,lfr=(-346,0),lf=(.44,.05,0)).k(4,rf=(-.40,-.08,0),rfr=(62,10)).k(7,rf=(-.12,-.34,.14),rfr=(20,40)).k(10,rf=(.24,-.20,.22),rfr=(-120,40)).k(13,rf=(.28,.18,.20),rfr=(-220,40)).k(16,rf=(-.10,.12,.12),rfr=(-300,30)).k(19,rf=(-.44,-.06,.03),rfr=(-318,36)).k(30,lf=(.44,.05,0),rf=(-.44,-.06,.03)).k(34,lf=(.41,.05,.04)).k(38,lf=(.38,.05,0),rf=(-.40,-.08,0),rfr=(-298,0)).k(46,lfr=(-346,0),rfr=(-298,0))
    F=form('chpN',40,C0,A0,hit=(9,5)); F.heavy=2.5      # the butt under the chin: the iron drops behind her, and the other end has to go up
    F.k(2,h=(50,12,0),pa=(8,12),hp=(-.04,0,-.48)).k(6,h=(12,10,0),hp=(.04,0,-.42)).swing((-82,20),(-150,2),(3,.07),(4,.20),(5,.37),(6,.55),(7,.73),(8,.88),(9,1.)).k(6,pg=(.14,-.28,-.30),c=(20,18,0),gl=1.86).k(9,hp=(.10,0,-.24),c=(-8,4,0),pg=(.34,.0,-.18),gl=1.82,le=(-.8,.7,-.3),re=(-.2,-1,-.4)).k(12,hp=(.10,0,-.02),h=(-6,-4,0),c=(-24,-10,0),n=(0,-16,0),pa=(-154,-13),pg=(.34,.06,.10),lf=(.38,.08,0),rf=(-.30,-.08,.06),rfr=(30,46)).k(15,pa=(-154,-15),pg=(.33,.06,.13)).k(19,pa=(-153,-10),hp=(.08,0,-.04),c=(-16,-6,0),pg=(.34,.03,.06))
    F.k(23,pg=(.40,-.04,-.04)).swing((-50,70),(4,14),(22,.12),(25,.36),(28,.62),(31,.83),(34,.95)).k(27,pg=(.18,-.24,.0),c=(24,2,0),h=(22,2,0),n=(3,0,0),gl=1.88,rf=(-.40,-.08,0),rfr=(62,0)).k(34,pg=(-.14,-.28,-.34),c=(50,7,0),h=(42,2,0))
    # s2N: she gives ground and shortens the wood, hand over hand, until the point is between the two of them again
    F=form('s2N',55,hit=(19,4)); BK=lambda x:X(lf=(.38+x,.05,0),rf=(-.40+x,-.08,0))
    F.k(1,rf=(-.40,-.08,0),lf=(.38,.05,0)).k(2,rf=(-.44,-.08,.05)).k(4,rf=(-.76,-.08,.09)).k(6,rf=(-1.02,-.08,.06)).k(8,rf=(-1.08,-.08,0)).k(5,lf=(.34,.05,.0),hp=(-.22,0,-.16)).k(8,lf=(-.02,.05,.07)).k(11,lf=(-.28,.05,0),hp=(-.62,0,-.18),h=(56,4,0),c=(68,6,0))
    F.k(1,gr=1.42).k(3,gr=1.60).k(5,gr=1.78).k(6,gr=1.84,gl=2.02,pg=(-.26,-.28,-.36),pa=(4,14)).k(8,gl=2.22).k(10,gl=2.40).k(11,gr=1.84,gl=2.46,pg=(-.28,-.28,-.36),pa=(3,12)).k(13,gr=1.98).k(15,gr=2.18).k(16,gr=2.24,gl=2.46,pg=(-.46,-.27,-.34),pa=(2,8),c=(76,6,0),h=(60,4,0)).k(16,hp=(-.66,0,-.21)).k(19,hp=(-.58,0,-.25),h=(22,8,0),c=(48,13,0),pg=(-.28,-.22,-.24),pa=(0,8),gl=2.48).k(20,pg=(-.22,-.21,-.23)).k(22,pa=(0,6)).k(28,pg=(-.23,-.21,-.23),hp=(-.56,0,-.25),h=(22,8,0),c=(42,14,0),pa=(0,7),gr=2.24,gl=2.46,lf=(-.28,.05,0),rf=(-1.08,-.08,0))
    F.k(33,lf=(-.02,.05,.06),hp=(-.38,0,-.18),gr=2.22,c=(52,8,0),h=(38,4,0),pg=(-.16,-.27,-.33),pa=(2,11)).k(38,lf=(.34,.05,0),rf=(-1.06,-.08,.02),gr=1.84,gl=2.46).k(43,rf=(-.66,-.08,.07),gr=1.80,gl=1.98,hp=(-.12,0,-.14)).k(45,gr=1.66).k(48,rf=(-.40,-.08,0),gr=1.46,gl=1.98,hp=(-.02,0,-.12),lf=(.38,.05,0)).k(50,gr=1.40)
    # -- sup1: she runs the butt into the ground and goes over. The game carries her 1.44 m between frames 9 and 21, so the butt stays behind
    at=lambda f:(1.12-1.44*float(np.clip((f-8)/12,0,1)),-.36,0)
    F=form('sup1',52,hit=(12,10)); F.heavy=3
    F.k(2,hp=(-.05,0,-.20),pa=(5,10)).swing((-40,82),(-172,56),(3,.10),(4,.26),(5,.47),(6,.68),(7,.87),(8,1.)).k(5,pg=(.12,-.29,-.06),hp=(.0,0,-.22),c=(40,6,0),h=(32,4,0)).k(8,pk=1,pg=(.36,-.29,-.14),hp=(.20,0,-.16),h=(20,6,0),c=(22,10,0),n=(0,-4,0),lf=(.46,.08,.0),rf=(-.30,-.10,.10),rfr=(40,40),gl=1.80,re=(-.3,-1,-.2),le=(-.2,1,-.2))
    for f in range(7,23): F.k(f,pb=at(f))
    F.k(6,pk=0).k(12,pa=(-176,76),hp=(.08,0,.30),h=(12,-38,0),c=(22,-26,0),n=(4,10,0),lf=(.90,.10,.82),rf=(.94,-.08,.70),lfr=(8,10),rfr=(10,10),lfs=1,rfs=1).k(16,hp=(.08,0,.40)).k(21,pa=(-180,106),pk=1,hp=(.12,0,.28),h=(12,-34,0),c=(24,-20,0),n=(4,10,0),lf=(.90,.10,.70),rf=(.94,-.08,.56),lfs=1,rfs=1)
    F.k(28,hp=(.10,0,-.34),h=(30,14,0),c=(40,28,0),n=(4,2,0),lf=(.44,.08,0),rf=(-.32,-.10,.04),lfr=(14,0),rfr=(50,36),lfs=0,rfs=0,pk=0,pa=(-180,150),pg=(-.06,-.30,-.28)).k(35,pa=(-178,170),pg=(-.10,-.30,-.40),hp=(.08,0,-.30),h=(34,10,0),c=(44,20,0)).k(52,pa=(-176,166))
    # -- sup: the wind that is not there. Up, slowly; nothing; and down
    hi=X(hp=(0,0,.04),h=(40,-5,0),c=(36,-12,0),n=(6,-16,0),lf=(.18,.07,0),rf=(-.20,-.08,.03),lfr=(20,14),rfr=(54,30),pg=(.27,-.22,.30),pa=(0,88),gl=1.70,le=(-.1,1,-.1),re=(-.1,-1,-.1)); P2=(.42,-.22,0)
    F=form('sup',116,hit=(46,46))
    F.k(8,hp=(-.04,0,-.22),c=(50,16,0),n=(6,14,0),pa=(4,10)).k(20,pa=(2,60),pg=(.06,-.30,-.04),hp=(-.02,0,-.10),c=(42,2,0)).k(32,**hi).k(41,**{**hi,'hp':(0,0,.05),'pg':(.27,-.22,.33)}).k(44,lf=(.36,.08,.08),rf=(-.30,-.09,.06)).k(43,hp=(.02,0,.0)).k(46,pk=1,pb=P2,pa=(0,88),pg=(.34,-.22,-.02),hp=(.06,0,-.32),h=(26,14,0),c=(24,26,0),n=(2,14,0),gl=1.76,lf=(.48,.08,0),lfr=(12,0),rf=(-.38,-.10,.04),rfr=(50,34)).k(44,pk=0,pb=P2)
    F.k(49,hp=(.06,0,-.35),pa=(0,86)).k(54,hp=(.06,0,-.31),pa=(0,88)).k(92,pk=1,pb=P2,pa=(0,88),hp=(.06,0,-.30),h=(27,12,0),c=(26,22,0),n=(2,10,0),lf=(.48,.08,0),rf=(-.38,-.10,.04),gl=1.76).k(101,pk=0,pa=(2,50),pg=(-.04,-.29,-.20),hp=(-.0,0,-.15),c=(44,8,0),h=(38,3,0)).k(108,pa=(4,17),pg=(-.20,-.28,-.39),lf=(.38,.05,0),rf=(-.40,-.08,0),lfr=(14,0),rfr=(62,0))
    # -- sup3: the thrust again, for somebody who thought that he was out of reach
    TIP=X(hp=(.26,0,-.33),h=(14,10,0),c=(33,14,0),n=(0,0,0),pg=(.38,-.16,-.17),pa=(0,0),gr=1.10,gl=1.38,lf=(.84,.05,0),rf=(-.72,-.08,.05),lfr=(8,0),rfr=(18,44),re=(-.6,-.8,-.4))
    F=form('sup3',54,hit=(13,5)); F.k(1,gr=1.38,gl=1.98).k(6,gr=1.13).k(7,hp=(-.15,0,-.24),h=(62,8,0),c=(86,8,0),gr=1.10,pg=(-.56,-.24,-.34),pa=(3,4),gl=1.98,re=(-.9,-.5,.1)).k(8,pg=(-.57,-.24,-.34)).k(10,h=(38,10,0),hp=(.04,0,-.28),pg=(-.40,-.22,-.31),lf=(.62,.05,.10),c=(68,12,0)).k(11,pg=(-.12,-.20,-.26),gl=1.66).k(12,pg=(.17,-.18,-.21),c=(46,14,0),hp=(.22,0,-.32),lf=(.82,.05,.01),h=(20,10,0)).k(13,**{**TIP,'pg':(.31,-.17,-.18)}).k(15,**TIP).k(23,**TIP)
    F.k(36,hp=(.04,0,-.20),h=(30,6,0),c=(42,12,0),pg=(-.40,-.25,-.36),pa=(2,7),gl=1.98,gr=1.10,lf=(.60,.05,.05)).k(42,lf=(.40,.05,0),rf=(-.44,-.08,0),rfr=(62,0)).k(45,gr=1.40,pg=(-.18,-.28,-.40),gl=1.98,pa=(4,12))
    # -- cine: the rope, the sweep, nothing at all, and the ninth banner
    F=form('cine',214,{**A0,**TIP,'lh':(.5,-.1,-.3),'pg':(.30,-.17,-.18)},A0); F.k(2,pg=(.35,-.17,-.18)); PC=(-.10,-.44,0); PD=(.60,-.22,0)
    cast=X(hp=(.08,0,-.16),h=(48,6,0),c=(62,12,0),n=(4,2,0),lh=(1.0,-.02,.05),le=(-.2,.7,-.7),lf=(.50,.05,0),rf=(-.40,-.08,.02),rfr=(56,10)); haul=X(hp=(-.13,0,-.23),h=(36,-4,0),c=(28,-9,0),n=(6,4,0),lh=(.10,.10,-.18),le=(-.9,.8,-.1),lf=(.44,.05,0),rf=(-.44,-.08,0))
    F.k(5,two=.6,gr=1.22,pa=(3,30),pg=(.14,-.30,-.22)).k(12,**cast).k(12,two=0,gr=1.4,pa=(0,92),pk=1,pb=PC,pg=(.0,-.42,.0)).k(7,pk=0,pb=PC).k(20,**cast).k(32,**haul).k(20,pa=(0,96)).k(30,pa=(0,103),pk=1,two=0,pb=PC).k(35,pk=0,pa=(6,70),pg=(-.05,-.36,-.10),two=.6)
    F.k(41,two=1,pa=(20,0),pg=(-.04,-.33,-.42),hp=(.02,0,-.36),h=(56,14,0),c=(66,28,0),n=(6,8,0),lf=(.44,.08,0),rf=(-.40,-.08,.03),rfr=(56,30),gl=1.88).k(41,gl=1.8).k(43,pa=(20,-4)).k(48,pa=(3,-6),pg=(.18,-.26,-.42),h=(18,14,0),c=(24,30,0),gl=1.84).k(52,pa=(-22,-5),pg=(.22,-.17,-.42),h=(6,14,0),c=(16,28,0)).k(56,pa=(-28,-4)).k(66,pa=(-25,-4),h=(8,13,0),c=(18,26,0),hp=(.03,0,-.34),pg=(.20,-.18,-.42))
    F.k(78,pa=(-12,40),pg=(.12,-.26,-.10),hp=(.0,0,-.12),c=(26,2,0),h=(26,2,0)).k(92,**{**hi,'n':(4,14,0)}).k(115,**{**hi,'hp':(0,0,.05),'n':(4,16,0),'pg':(.27,-.22,.33)}).k(117,hp=(.05,0,.0),lf=(.40,.08,.10)).k(120,pk=1,pb=PD,pa=(0,84),pg=(.44,-.22,-.02),hp=(.18,0,-.33),h=(20,16,0),c=(24,28,0),n=(0,20,0),gl=1.74,lf=(.56,.10,0),lfr=(12,0),rf=(-.42,-.10,.04),rfr=(44,38)).k(118,pk=0,pb=PD)
    F.k(123,pa=(0,82),hp=(.18,0,-.36)).k(128,pa=(0,85),hp=(.18,0,-.32)).k(150,pa=(0,84),pk=1,pb=PD,hp=(.18,0,-.31),h=(20,15,0),c=(24,26,0),n=(0,18,0),two=1,lf=(.56,.10,0),rf=(-.42,-.10,.04)).k(150,gl=1.72).k(158,two=0,lh=(.5,-.1,-.3)).k(178,hp=(.22,0,-.05),h=(40,0,0),c=(44,4,0),n=(30,10,0),lh=(.10,.16,-.92),le=(-.4,.6,-.2),pa=(0,86),lf=(.44,.05,0),rf=(.06,-.08,0),rfr=(62,0)).k(192,pa=(0,86),pk=1,pb=PD,two=0,lh=(.10,.16,-.92),hp=(.22,0,-.05),n=(30,6,0),c=(46,2,0)).k(203,pk=0,pa=(2,46),pg=(-.04,-.29,-.22),two=.6,lh=(.5,-.1,-.3),rf=(-.40,-.08,0)).k(210,two=1,pa=(4,16),pg=(-.20,-.28,-.39))
    people(clip,{**LIE,**LYING},prop,breathe,form,A0)
def people(clip,LIE,prop,breathe,form,A0):
    """standing, talking, sitting, winning and losing. The pole stands on the ground beside her, or lies across her knees"""
    U0=LIE['hp'][2]
    # in the cutscenes she looks along her own body, so the angles start from zero
    side=lambda z=1.10,p=89,**k:prop(.10,z,p,S=-.37,two=0,**k)
    ST=X(hp=(0,0,-.012),h=(0,0,0),c=(0,0,0),n=(-15,2,0),lh=(.10,.16,-.93),le=(-.5,.7,-.2),lf=(.05,.045,0),rf=(-.03,-.05,0),lfr=(-14,0),rfr=(16,0),**side()); s_=lambda **k:{**ST,**k}
    def still(f,p): breathe(f,p,160,.7); a=f/240*2*math.pi; p['hp'][1]+=.012*math.sin(a); p['n'][0]+=7*S_(f,70,110)*(1-S_(f,160,200)); p['lh'][2]+=.006*math.sin(a*2)
    clip('stand',[(0,ST,'l'),(240,ST,'l')],240,extra=still)
    g1=s_(lh=(.52,.12,-.34),le=(-.2,1,-.5),wL=(.4,-.5,.7),wLk=.8,c=(-4,2,0),n=(-13,3,0)); g2=s_(lh=(.60,.28,-.18),le=(-.2,1,-.5),wL=(.3,-.3,.9),wLk=.8,c=(3,1,0),n=(-17,-1,-1)); g3=s_(lh=(.44,.02,-.50),le=(-.2,1,-.5),wL=(.5,-.5,.6),wLk=.8,n=(-15,6,0))
    clip('talk',[(0,ST,'l'),(30,g1,'s'),(62,g1,'l'),(92,g2,'s'),(136,g2,'l'),(168,g3,'s'),(196,g3,'l'),(240,ST,'s')],240,extra=lambda f,p:(breathe(f,p,160,.7),p['n'].__setitem__(1,p['n'][1]+1.5*math.sin(f*2*math.pi/60)*S_(f,0,20)*(1-S_(f,215,240)))))
    U=-.905; SI=X(hp=(-.05,0,U),h=(0,-3,0),c=(0,6,0),n=(-15,3,0),lf=(.33,-.23,.0),rf=(.49,.09,.0),lfr=(-60,10),rfr=(60,10),lk=(.3,1.2,.1),rk=(.3,-1.2,.1),pg=(.33,-.24,-.27),pa=(90,0),gr=1.70,gl=2.20,two=1,pw=0,off=0,le=(-.3,1,-.2),re=(-.3,-1,-.2))
    clip('sit',[(0,SI,'l'),(160,SI,'l')],160,extra=lambda f,p:breathe(f,p,160,.8))
    KN=X(hp=(.02,0,-.50),h=(0,4,0),c=(0,14,0),n=(-15,18,0),lf=(.42,.10,0),lfr=(-10,0),rf=(-.42,-.02,.06),rfr=(6,64),rk=(0,-.2,0),le=(-.1,1,-.4),re=(-.1,-1,-.4),**prop(.44,.86,89,S=-.10,gl=1.10))
    clip('kneel',[(0,KN,'l'),(160,KN,'l')],160,extra=lambda f,p:breathe(f,p,160,.8))
    # walking: the pole on her right shoulder, the way pikes are carried: the butt low in front, the disc high up behind her. js/suren.js moves her 1.06 m in 48 frames
    WK=X(hp=(0,0,-.03),h=(0,2,0),c=(0,3,0),n=(-15,1,0),lh=(.10,.16,-.93),le=(-.8,.3,-.2),lf=(0,.04,0),rf=(0,-.045,0),lfr=(-8,0),rfr=(8,0),two=0,pw=0,pg=(.30,-.215,-.06),pa=(178,21),gr=1.12,re=(.1,-.5,-1),off=1)
    def stride(f,p):
        t=f/48*2*math.pi
        for k,ph in(('l',0),('r',math.pi)):
            u=((t+ph)/(2*math.pi))%1
            if u<.6: q=1-2*u/.6; z=0; r=-10*max(0,1-u*6)+26*S_(u,.40,.60)
            else: q=-1+2*S_(u,.6,1.0); z=.10*math.sin((u-.6)/.4*math.pi); r=26*(1-S_(u,.6,.85))-10*S_(u,.85,1.)
            p[k+'f'][0]=.255*.62/.6*q*1.0; p[k+'f'][2]=z; p[k+'fr'][1]=r
        c=math.cos(t); p['hp'][2]+=-.014*math.cos(2*t)-.008; p['hp'][1]+=.010*math.sin(t); p['h'][0]+=-5*c; p['c'][0]+=5*c; p['lh'][0]-=.34*c; p['pg'][2]-=.012*math.cos(2*t); p['pa'][1]+=.9*math.sin(2*t); p['n'][0]-=2*c
    clip('walk',[(0,WK,'l'),(48,WK,'l')],48,extra=stride)
    # before a fight: she has been standing there; she lifts the pole out of the ground and it is level
    t66=X(h=(52,0,0),c=(58,0,0),n=(30,4,0),lf=(.15,.02,0),rf=(-.16,-.03,0),lfr=(44,0),rfr=(84,0),hp=(0,0,-.015))
    PI=(-.24,-.40,0); F=form('intro',110,{**A0,**t66,**X(lh=(.12,-.02,-.93),le=(-.4,.6,-.2),two=0,pk=1,pb=PI,pa=(0,89),gr=1.10)},A0)
    F.k(30,n=(22,10,0)).k(34,gr=1.10).k(44,h=(52,0,0),c=(58,0,0),lf=(.15,.02,0),rf=(-.16,-.03,0)).k(52,n=(4,2,0),lh=(.12,-.02,-.93)).k(56,gr=G,two=0,hp=(.0,0,-.03)).k(60,pk=1,pb=PI,pa=(0,88)).k(63,lh=(.45,-.15,-.1),lf=(.30,.04,.05)).k(66,two=1,gl=1.90,hp=(-.03,0,-.07),h=(48,0,0),c=(54,2,0)).k(68,pk=0,pa=(3,68),pg=(-.10,-.30,.0),lf=(.38,.05,0),lfr=(14,0)).k(72,rf=(-.28,-.05,.05)).k(77,rf=(-.40,-.08,0),rfr=(62,0)).k(86,pa=(4,11),pg=(-.20,-.28,-.42),hp=(-.02,0,-.14)).k(98,pa=(4,14),pg=(-.21,-.28,-.40))
    def perf(n,keys,h,extra=None):
        def ex(f,p):
            breathe(f-h,p,80,.9)
            if extra: extra(f,p)
        clip(n,keys+[(h+160,keys[-1][1],'l')],h+160,extra=ex,h=h)
    FR=X(h=(66,0,0),c=(74,-2,0),n=(66,-2,0),lf=(.16,0,0),rf=(-.16,0,0),lfr=(58,0),rfr=(100,0),hp=(0,0,-.015),lh=(.20,-.10,-.95),le=(.3,.5,-.6)); f_=lambda **k:{**FR,**k}
    by=lambda gr=1.12,F=-.34,S=-.24:X(two=0,pw=1,pg=(F,S,gr),pa=(0,90),gr=gr,re=(-1,-.3,-.4))
    def held(name,h,end,A=None,wave=None): F=form(name,h+160,A or A0,{**A0,**end},h=h,pre=lambda f,p:(breathe(f-h,p,80,.9),wave and wave(f,p))); F.k(h,**end); return F      # the pose at the end is a loop: she breathes, the pole stands
    # she puts it down, looks up at the empty disc, and her hand goes up the wood as far as it can
    W1=(-.34,-.26,0); by=X(two=0,pk=1,pb=W1,pa=(0,90),re=(-1,-.3,-.4))
    F=held('win',160,f_(n=(68,14,0),c=(76,2,0),**by,gr=1.22)); F.k(5,two=1).k(9,two=0,lh=(.35,-.2,-.6)).k(16,**f_(hp=(-.01,0,.0),c=(70,-5,0),n=(60,2,0),two=0,re=(-1,-.3,-.3))).k(17,pk=0,pg=(-.30,-.25,.16),pa=(0,88)).k(24,**f_(hp=(0,0,-.05),c=(74,4,0),n=(66,8,0),**by,gr=G)).k(27,hp=(0,0,-.04)).k(44,**f_(**by)).k(30,gr=G).k(48,gr=1.16).k(58,**f_(**by,gr=1.16)).k(78,n=(86,-30,-5),c=(80,-6,-2),gr=1.36).k(104,n=(90,-33,-6),c=(82,-7,-3),gr=1.74).k(126,n=(90,-31,-6),c=(82,-6,-3),gr=1.74).k(152,**f_(n=(68,14,0),c=(76,2,0),**by,gr=1.22))
    # nothing touched her, or almost everything did: the pole goes down once, hard, and she looks straight at us
    W2=(-.20,-.38,0); both=lambda **k:f_(h=(70,0,0),c=(72,-4,0),n=(66,-5,0),lh=(0,0,0),lf=(.24,.0,0),rf=(-.22,0,0),two=1,pa=(0,90),le=(1,.1,-.5),re=(-1,-.1,-.5),**k)
    F=held('win2',92,both(pk=1,pb=W2,gr=1.12,gl=1.34)); F.k(12,gl=1.74).k(16,**both(pk=0,pg=(-.14,-.36,.18),gr=G,gl=1.66,hp=(0,0,.03))).k(16,c=(72,-8,0),n=(66,6,0)).k(20,pg=(-.14,-.36,.22),hp=(0,0,.04),c=(72,-9,0),n=(66,6,0),pk=0).k(25,**both(pk=1,pb=W2,gr=G,gl=1.62,hp=(0,0,-.17))).k(25,c=(72,12,0),n=(66,14,0)).k(44,**both(pk=1,pb=W2,gr=G,gl=1.62,hp=(0,0,-.15))).k(44,c=(72,9,0),n=(66,10,0)).k(60,gr=1.12,gl=1.62).k(76,gl=1.34).k(80,**both(pk=1,pb=W2,gr=1.12,gl=1.34))
    # the end of a match. One knock on the ground, her hand runs down the wood, and it goes up, all of it, and comes down across her shoulder like something that
    # has to be carried home. Then she looks at us
    W3=(-.32,-.36,0); sh=lambda **k:f_(**{**X(h=(62,0,0),c=(70,-3,-4),n=(64,-6,3),hp=(.0,0,-.02),lf=(.20,.0,0),rf=(-.19,0,0),two=0,pk=0,pg=(-.155,-.285,-.47),pa=(-27,47),gr=.80,re=(-1,-.2,-.5),lh=(.36,-.12,-.60),le=(1,.35,-.1)),**k})
    F=held('vic',52,sh()); F.k(3,two=1,pk=0,pb=W3).k(8,hp=(-.02,0,-.10),h=(52,2,0),c=(62,6,0),n=(20,0,0),two=0,lh=(.45,-.2,-.3)).k(9,pk=1,pb=W3,pa=(0,84),gr=G).k(13,pa=(-10,87),hp=(-.02,0,-.12),c=(66,10,0)).k(17,gr=.82,pk=1,pb=W3).k(20,pk=0,hp=(0,0,.03),c=(68,-9,2),n=(60,2,0),pg=(-.20,-.30,-.30),pa=(-24,76),lh=(.42,-.16,-.30),lf=(.20,0,.03)).k(24,**sh(hp=(.02,0,-.075),c=(70,5,-7),n=(64,-1,5))).k(27,**sh(hp=(.02,0,-.075),c=(70,5,-7),n=(64,-2,5))).k(44,**sh())
    # she climbs up the pole as far as one knee. It holds. Then she looks up at the disc, and lets her head go down against the wood
    # the legs are those of `kneel`, turned with her hips, so that the kneeling lap fits here too (js/suren.js puts it on)
    kn=lambda **k:X(**{**X(hp=(.02,0,-.50),h=(44,4,0),c=(48,16,0),n=(22,18,0),lf=(.372,-.22,0),lfr=(34,0),rf=(-.316,.277,.06),rfr=(50,64),rk=(-.139,-.144,0),le=(-.1,1,-.5),re=(-.1,-1,-.5),**prop(.28,.92,88,S=-.36,gl=1.16)),**k})
    LB=(-1.69,-.67,.067); KB=(.36,-.38,0); KP=X(two=1,pk=1,pb=KB,pa=(0,87),gr=.94,gl=1.18); knp=lambda **k:{**{a:v for a,v in kn().items() if a not in('pw','pg','pa','gr','gl','two')},**KP,**k}
    F=held('lose',152,knp(c=(46,24,0),n=(12,34,-6)),A={**A0,**LIE}); F.k(12,**{**LIE,'c':(24,-80,0),'n':(44,-50,8),'lh':(.0,.6,-.05),'pa':(-6,5)}).k(30,**X(hp=(-.04,0,U0+.015),h=(38,-34,0),c=(50,-6,4),n=(22,14,0),lh=(-.42,.40,-.66),le=(-.6,.6,.5),lf=(.60,.12,0),lfr=(4,-4),rf=(.56,-.18,.0),rfr=(40,-4),pk=1,pb=(-1.44,-.56,0),pa=(-3,22),two=0,gr=G,re=(-.6,-.8,-.4)))
    F.k(40,pb=(-.60,-.48,0),pa=(-1,50)).k(50,**knp(hp=(.04,0,-.62),c=(54,20,0),n=(16,10,0),rf=(-.04,-.20,.07),rfr=(40,46),gr=G,gl=1.72,two=0)).k(56,two=0,gr=G,gl=1.72).k(60,two=0,gl=1.62).k(68,two=1,gl=1.62).k(66,gr=1.38).k(80,gr=.94,gl=1.60).k(68,**{a:v for a,v in knp().items() if a in('hp','h','c','n','lf','rf','lfr','rfr','rk')}).k(94,gl=1.18).k(92,**knp(c=(48,6,0),n=(26,-22,-3))).k(116,**knp(c=(48,6,0),n=(26,-22,-3))).k(144,**knp(c=(46,24,0),n=(12,34,-6)))
    WT=(.32,-.38,0); tu=X(hp=(-.02,0,-.06),h=(46,2,0),c=(50,10,0),n=(12,22,0),lh=(.16,.06,-.92),le=(-.4,.6,-.2),lf=(.20,.05,0),rf=(-.22,-.07,0),two=0,pk=1,pb=WT,pa=(0,88),gr=1.10)
    F=held('timeup',56,tu,wave=lambda f,p:p['n'].__setitem__(0,p['n'][0]+11*math.sin((f-30)/26*2*math.pi)*wob(f,28,58))); F.k(10,n=(40,-6,0),c=(56,1,0),two=1).k(16,two=0,lh=(.45,-.1,-.4)).k(20,pk=0,pa=(2,62),pg=(.0,-.32,-.04)).k(18,lf=(.30,.05,.04)).k(28,**{**tu,'gr':G,'pa':(0,87),'hp':(-.02,0,-.09)}).k(32,gr=G).k(50,**tu)

# ------------------------------------------------------------------ is it her who moves it
def dry():
    """her bones and her clips, without building anything"""
    import types,moves
    c=Char('suren'); skeleton(c,leg=1.045,sw=.205,hip=.098,arm=1.03,torso=1.0,head=.965); c.rig=types.SimpleNamespace(data=types.SimpleNamespace(bones=[])); r=make_rig(moves)(c); st,C,FD=moves.clips('suren'); return r,C,FD
def track(n,C,FD):
    import moves; keys,total,extra,base=C[n]; return moves.life('suren',n,moves.solve_track(base,keys,total,extra),FD[n])
def check(names=None):
    """python3 blender/suren.py [clip ...]   every frame of every clip, by numbers. The clips of the fight must keep the rules of the wood:
    grip  how far the right hand runs along the wood in one frame, and in the whole clip, cm (only while the butt is on the ground or the pole hardly moves)
    both  frames on which both hands run at once       turn, kick  how fast the pole turns, degrees a frame, and how much that changes in a frame
    jolt  how much the speed of the right hand changes in a frame, cm        miss  how far a hand is from its place on the wood, cm, right and left       wrist  how far a wrist is bent out of the line of the arm
    and how deep the pole is in her body, her head, her legs or the ground, and the disc in her head, cm. A star is something to look at"""
    r,C,FD=dry(); bad=0; best={}
    LIM=dict(turn=36,kick=18,jolt=14,missR=1.5,missL=2.5,both=0,grip=6,body=2,head=2,legs=5,disc=0,ground=1.2,skate=4.6)
    for n in C:
        if names and n not in names: continue
        T=track(n,C,FD); own=n in FORMS; Q=[]; w={}; down=getattr(MADE.get(n),'down',None) or [False]*len(T)
        put=lambda k,v,f:w.__setitem__(k,(v,f)) if v>w.get(k,(-99,0))[0] else None
        for f,p in enumerate(T):
            hp,D=r.pose(p); q=dict(r.last); lo,hi,d=q['lo'],q['hi'],q['d']; a,b=q['head'],q['head']+D['head']@np.array((0,0,.13)); c_=lo+d*DISC; q['turn']=q['roll']=0
            put('body',(.13-seg_dist(lo,hi,hp,q['sm'])[0])*100,f); put('head',(.10-seg_dist(lo,hi,a,b)[0])*100,f); put('ground',max(-lo[2],-hi[2],DR*math.sqrt(max(0,1-d[2]**2))-c_[2])*100,f)
            h=(a+b)/2-c_; put('disc',(DR+.09-math.hypot(max(0,np.linalg.norm(h-d*(h@d))-0),max(0,abs(h@d))*3))*100,f)
            for s,g in(('L',1),('R',-1)):
                m=np.array((g,1,1.)); H=hp+D['hips']@(r.J['HJ']*m-r.rest['hips'][0]); kn=H+D['thigh_'+s]@((r.J['K']-r.J['HJ'])*m); an=kn+D['shin_'+s]@((r.J['AN']-r.J['K'])*m); put('legs',(.075-min(seg_dist(lo,hi,H*.7+kn*.3,kn)[0],seg_dist(lo,hi,kn,an)[0]))*100,f); q['f'+s]=an
            put('missR',q['miss'][0]*100,f); put('missL',(q['miss'][1] if p['two']>=1 else 0)*100,f); put('wrist',q['bent'],f)
            if Q:
                o=Q[-1]; t=math.degrees(math.acos(np.clip(d@o['d'],-1,1))); q['turn']=t; put('turn',t,f); put('kick',abs(t-o['turn']) if f>1 else t,f)
                g=abs(q['gr']-o['gr'])*100; e=abs(q['gl']-o['gl'])*100*(p['two']>=1); v=np.linalg.norm(q['lo']-o['lo'])*100; put('both',0 if min(g,e)<.4 else g,f); put('grip',g if v>7 and not down[f] and g>.3 else min(g,5.9),f)
                for s in 'LR':
                    if q['f'+s][2]<.12 and o['f'+s][2]<.12 and own: put('skate',np.linalg.norm((q['f'+s]-o['f'+s])[:2])*100,f)
            q['at']=lo+d*q['gr']; Q.append(q)
            if f>1: put('jolt',np.linalg.norm(Q[-1]['at']-2*Q[-2]['at']+Q[-3]['at'])*100,f)
        gr=[q['gr'] for q in Q]; w['slides']=((max(gr)-min(gr))*100,0); best[n]=w
        out=[]
        for k in('turn','kick','jolt','grip','both','missR','missL','skate','body','head','legs','disc','ground','wrist'):
            v,f=w.get(k,(0,0)); star=k in LIM and v>LIM[k] and (own or k in('body','head','ground')); bad+=star
            if star or k in('turn','kick','jolt','missR','missL','grip'): out.append(f'{k} {v:.0f}'+(f'*@{f}' if star else ''))
        print(f"{n:9}",'form ' if own else '     ','  '.join(out),f"  slides {w['slides'][0]:.0f}")
    print('she moves it' if not bad else f'{bad} to look at'); return bad
if __name__=='__main__': import sys,suren; suren.check(sys.argv[1:])      # the same module that moves.py knows
