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
GK=1.05                                # size of her fist
def grip0(J,sg=1): return (J['W']+AD*.058*GK)*np.array((sg,1,1.))

def suren():
    c=Char('suren'); skeleton(c,leg=1.045,sw=.205,hip=.098,arm=1.03,torso=1.0,head=.965); J=c.J; z=J['z']; M=1.0; h=J['head']; k=J['hs']
    skin='#b97f5a'; ln='#7a4630'
    f=Face('suren_face',skin); f.blush('#a8442f',.42); f.B(0,.066,.05,.02,'#a8543a',.22)      # wind and sun across the cheekbones and the nose
    f.eyes('#2c211c',tilt=.0035,h=.0072,lash=9,w=.0205,lid='#5a3324'); f.brows('#17110f',15,.0005,.1262,.0028); f.nose_mouth('#8d4a3c',w=.0178,shade='#8a4c34')
    for g in(1,-1):
        for a,b_ in((.1125,.1175),(.1035,.1045),(.0955,.0925)): f.L([(g*.057,.1015),(g*.064,(a+.1015)/2),(g*.070,b_)],3,ln,.75)
        f.L([(g*.0215,.064),(g*.031,.052),(g*.0335,.041)],4,ln,.7); f.L([(g*.020,.0895),(g*.033,.0865),(g*.045,.0905)],3,ln,.6)
        f.L([(g*.050,.078),(g*.057,.060),(g*.048,.036)],5,ln,.35)
    f.L([(-.0042,.121),(-.0036,.131)],4,ln,.75); f.L([(.0045,.121),(.0040,.129)],3,ln,.55); f.L([(-.026,.150),(0,.1525),(.026,.150)],3,ln,.35)
    add_head(c,f.save(),jaw=1.05,fem=1,nose=.98,brow=1.0)
    deel,dk,vest,wh='#5b4c42','#2b2322','#352d2e','#ece4d4'
    c.mat('skin',hexc(skin)); c.mat('hair',hexc('#191213')); c.mat('trim',hexc(wh)); c.mat('band',hexc(wh)); c.mat('belt',hexc('#6a4129')); c.mat('iron',hexc('#5c626c'),gloss=.62); c.mat('silver',hexc('#dfe6ec'),gloss=.95)
    c.mat('leather',hexc('#5a3622')); c.mat('dark',hexc(dk))
    # hair pulled straight back, a white band of mourning over the brow, one thick braid bound with white horsehair
    hairline(c,J,.010,front=.172,back=-.03,side=.118,extra=lambda b:b.add(ell((0,.098*k,h+.125*k),(.050,.040,.055)),.02).cut(cap((0,-.085*k,h+.226*k),(0,.02,h+.250*k),.0045),.006))
    c.part('band',loft([((0,.007,h+.148*k),.0945*k,.1125*k,(0,-.10,1)),((0,.007,h+.163*k),.0962*k,.1142*k,(0,-.10,1)),((0,.007,h+.178*k),.0930*k,.1115*k,(0,-.10,1))],36,lip=.004),'band',['head'])
    c.part('bkn',sculpt(S().add(ell((0,.128*k,h+.150*k),(.022,.017,.018))),(-.05,.08,h+.10),(.05,.18,h+.20),.005),'band',['head'],tris=200)
    for i,(x,l) in enumerate(((.022,.27),(-.020,.22))):
        P=curve([(x*.5,.128,h+.150*k),(x*1.2,.158,h+.09),(x*1.9,.168,h+.145-l*.62),(x*2.3,.162,h+.145-l)],3); b=dyn(c,f'sr{i}','head',P); c.part('btl',ribbon(curve(P,8),lambda t:.026+.008*t,.005),'band',b,p=4)
    P=curve([(0,.110,h+.105),(0,.163,h-.01),(0,.186,h-.16),(0,.180,h-.33),(0,.172,h-.50)],5); b=dyn(c,'braid','head',P); Q=curve(P,20); B=S()
    for i,q in enumerate(Q[:-1]): B.add(ell(q+A((-1)**i*.012,0,0),(.037-.0009*i,.033-.0009*i,.026)),.008)
    c.part('braid',sculpt(B,(-.075,.04,h-.55),(.075,.26,h+.15),.0065),'hair',b,tris=2400,smooth=1,p=4)
    for i in(4,8,12,16):      # the white binding, wound three times at each place
        for j in(-.011,0,.011): q=Q[i]+(Q[i+1]-Q[i])*(.5+j*14); d=Q[i+1]-Q[i]; r=.0385-.0009*i; c.part('bw',loft([(q-d*.10,r,r*.92),(q+d*.10,r,r*.92)],14),'trim',b,p=4)
    e=Q[-1]; c.part('tasb',loft([(e+A(0,0,.018),.028,.026),(e-A(0,0,.014),.028,.026)],14),'trim',[b[-1]]); c.part('tas',tube([e,e-A(0,.002,.05),e-A(0,-.004,.15)],lambda t:.021+.010*math.sin(t*2.6)-.012*t,10),'trim',[b[-1]])
    # deel: dark undyed wool, the flap crossing to her right side, one white border
    T=s_torso(J,M,fem=1,chestw=1.04); T.add(ell((0,-.036,z(.33)),(.128,.092,.17)),.06); D=T.grow(.015); D.keep(plane((0,0,1),z(.54)),.004); D.keep(plane((0,0,-1),-z(.03)),.004)
    y0,y1=z(-.05),z(.56); v=lambda t:(z(t)-y0)/(y1-y0); rng=np.random.default_rng(9)
    def weave(p,n,cols):       # flecks of undyed wool
        for _ in range(n): x,y=rng.random(2); p.line([(x,y),(x+.006+.01*rng.random(),y+.004*(rng.random()-.5))],2,cols[int(rng.integers(len(cols)))],.55)
    p=Paint('suren_deel',2048,1024,deel); weave(p,2600,('#6f5e52','#4a3d36','#7d6b5d')); fl=[(.5,v(.54)),(.475,v(.47)),(.42,v(.40)),(.36,v(.37)),(.29,v(.36))]
    for w,cc in((74,dk),(48,wh)): p.line(p.smooth(fl),w,cc)
    p.rect(0,v(.49),1,1,wh); p.rect(0,v(.482),1,.010,dk); c.mat('deel',tex=p.save())
    c.part('deel',sculpt(D,(-.32,-.23,z(-.02)),(.32,.23,z(.565)),.0078),'deel',['hips','spine','chest','shoulder_L','shoulder_R'],uv=uv_cyl((0,0,y0),(0,0,y1)),tris=4200,smooth=1)
    c.part('collar',loft([((0,.012,z(.515)),.069,.069),((0,.009,z(.547)),.061,.061),((0,.005,z(.578)),.063,.063)],28),'trim',['chest','neck'])
    # a sleeveless felt coat over it, stiff at the shoulders, open in front, edged with white
    Z=T.grow(.034); Z.mir(lambda s:cap((s*.12,.008,z(.485)),(s*.243,.008,z(.478)),.052,.047),.03); Z.keep(plane((0,0,-1),-z(.035)),.005); Z.cut(cap((0,-.01,z(.5)),(0,-.02,z(.72)),.090),.012); Z.keep(plane((0,0,1),z(.548)),.01)
    Z.mir(lambda s:cap((s*.262,.0,z(.36)),(s*.262,.0,z(.44)),.060,.047),.012,'cut')
    p=Paint('suren_vest',1024,1024,vest); weave(p,1800,('#4a4042','#262021','#574b4c')); c.mat('vest',tex=p.save()); wd=lambda q:.030+.115*np.maximum(0,q-z(.05))      # the opening: a hand wide at the neck, closed by the belt
    Z.cut(lambda p:np.maximum(np.abs(p[:,0])-wd(p[:,2]),p[:,1]-.02),.004)
    c.part('vest',sculpt(Z,(-.36,-.27,z(-.0)),(.36,.27,z(.60)),.0078),'vest',['hips','spine','chest','shoulder_L','shoulder_R'],uv=uv_cyl((0,0,y0),(0,0,y1),urep=2),tris=5600,smooth=1)
    G=T.grow(.034); G.mir(lambda s:cap((s*.12,.008,z(.485)),(s*.243,.008,z(.478)),.052,.047),.03)
    for s in(1,-1):
        E=drape(G,[(s*(wd(z(t))+.006),-.5,z(t)) for t in np.linspace(.05,.525,16)],t=.001); c.part('edge',tube(curve(E,18),.0088,8,flat=.8),'trim',['hips','spine','chest'])
        Rm=[]
        for t in np.linspace(0,2*math.pi,25): Rm.append(np.array((s*.232,.004-.081*math.sin(t),z(.415)+.108*math.cos(t))))
        Rm=drape(G,[r+A(s*.4,0,0) for r in Rm],out=(s,0,0),t=.001); c.part('arm',tube(Rm,.0072,7),'trim',['chest','shoulder_'+('L' if s>0 else 'R')])
    # sleeves of the deel, white at the wrist
    a,e,w=J['S'],J['E'],J['W']; s=Paint('suren_sleeve',1024,1024,deel); weave(s,1500,('#6f5e52','#4a3d36','#7d6b5d')); s.rect(0,.885,1,.115,wh); s.rect(0,.872,1,.013,dk); c.mat('sleeve',tex=s.save())
    pair(c,'sleeve',sculpt(s_arm(J,M*.94,.016).keep(plane(AD,float(w@AD)-.012),.004),(.08,-.13,w[2]-.07),(w[0]+.10,.13,a[2]+.12),.0072),'sleeve',['shoulder_L','upperarm_L','forearm_L'],uv=lambda s:uv_cyl(a*A(s,1,1),w*A(s,1,1)),tris=2600,smooth=1)
    pair(c,'fist',sculpt(s_fist(J,GK),w-A(.09,.09,.14),w+A(.14,.09,.07),.005),'skin',['hand_L'],tris=1400,smooth=1,cav=True)
    # right forearm: worn leather. Left forearm: a rope of black and white horsehair, wound nine times
    mR=A(-1,1,1); er,wr=e*mR,w*mR; c.part('guard',loft([(er*.62+wr*.38,.062,.062),(er*.4+wr*.6,.058,.058),(er*.14+wr*.86,.049,.049)],24),'leather',['forearm_R'])
    for t in(.46,.66,.82): q=er*(1-t)+wr*t; r=.0635-.017*t; c.part('gst',loft([(q-AD*mR*.005,r,r),(q+AD*mR*.005,r,r)],20),'dark',['forearm_R'])
    p=Paint('suren_twist',512,64,'#f0ebe0')
    for i in range(-2,66): p.poly([(i/64,0),((i+.5)/64,0),((i+2.0)/64,1),((i+1.5)/64,1)],'#17120f')
    c.mat('twist',tex=p.save()); sd,fr_,d=frame(w-e); P=[]
    for t in np.linspace(0,1,150): an=t*9*2*math.pi; q=e*(1-(.30+.52*t))+w*(.30+.52*t); r=.0645-.0125*t+.004*math.sin(t*17); P.append(q+(sd*math.sin(an)+fr_*math.cos(an))*r)
    def swap(g): V,F,U=g; return V,F,np.stack([U[:,1]*7,U[:,0]],1)
    c.part('rope',swap(tube(P,.0092,7)),'twist',['forearm_L'])
    e0=P[-1]; P=[e0,e0+A(-.02,-.02,-.05),e0+A(-.03,-.02,-.12),e0+A(-.03,-.015,-.20)]; b=dyn(c,'sr2','forearm_L',P); V,F,U=tube(curve(P,10),lambda t:.0085+.004*(t>.86),7); c.part('ropet',(V,F,np.stack([U[:,1]*1.1,U[:,0]],1)),'twist',b,p=4)
    # belt, and the one old silver awl
    sash(c,z(.045),z(.105),.166,.151,'belt',knot=False)
    c.part('bk',sculpt(S().add(box((.0,-.165,z(.075)),(.026,.010,.026),.008)),(-.05,-.20,z(.01)),(.05,-.13,z(.14)),.004),'iron',['hips'],tris=200)
    q=A(-.100,-.142,z(.075)); c.part('awl',tube([q+A(0,-.012,.035),q+A(-.004,-.020,-.03),q+A(-.012,-.026,-.145)],lambda t:.0085*(1-t)**.6+.0012,9),'silver',['hips']); c.part('awlh',sculpt(S().add(ell(tuple(q+A(0,-.012,.045)),(.016,.015,.020))).add(ell(tuple(q+A(0,-.012,.020)),(.012,.011,.006)),.003),q-A(.04,.05,.02),q+A(.04,.03,.08),.0038),'silver',['hips'],tris=260)
    c.part('awll',loft([(q+A(-.001,-.014,.004),.0145,.0125),(q+A(-.002,-.016,-.012),.0145,.0125)],12),'leather',['hips'])
    # a small pouch on the left of the belt: a comb for horsehair is in it
    q=A(.112,-.128,z(.012)); o_=rotm(rz=38); c.mat('pouch',hexc('#7a4c2e')); shade.KIND['pouch']='leather'
    c.part('pouch',sculpt(S().add(box(tuple(q),(.036,.020,.040),.016,o_)).add(box(tuple(q+A(.004,-.006,.020)),(.039,.021,.017),.008,o_),.002),q-A(.07,.06,.07),q+A(.07,.06,.07),.0042),'pouch',['hips'],tris=420)
    c.part('pst',sculpt(S().add(ell(tuple(q+A(.017,-.023,.004)),(.0075,.0075,.0075))),q-A(.02,.06,.03),q+A(.06,.03,.03),.003),'silver',['hips'],tris=80)
    # the skirt of the deel to the shin, and four panels of the felt coat over it
    p=Paint('suren_skirt',2048,1024,deel); weave(p,3200,('#6f5e52','#4a3d36','#7d6b5d')); p.rect(0,.93,1,.07,wh); p.rect(0,.919,1,.011,dk)
    for q_,cc in((40,dk),(24,wh)): p.line([(.30,0),(.305,.45),(.31,.92)],q_,cc)
    c.mat('skirt',tex=p.save()); wv=lambda t,v:.05*v*math.sin(t*8+.6)+.018*v*math.sin(t*3); R_=[(.075,.142,.124),(-.03,.186,.164),(-.18,.216,.200),(-.40,.242,.234),(-.58,.262,.258),(-.72,.280,.276)]
    c.part('skirt',loft([((0,.004,z(q)),x,y) for q,x,y in R_],64,wave=wv),'skirt',[],weights=wide(J,z(.0),z(-.26),.95,.85))
    p=Paint('suren_panel',2048,512,vest); weave(p,2000,('#4a4042','#262021','#574b4c')); GAP=(0.,.25,.5,.75,1.)
    p.rect(0,.90,1,.10,wh)
    for g in GAP: p.rect(g-.030 if g else 0,0,.060,1,wh)
    c.mat('panel',tex=p.save()); V,F,U=loft([((0,.004,z(.07)),.152,.136),((0,.004,z(-.03)),.200,.178),((0,.006,z(-.16)),.231,.214),((0,.008,z(-.36)),.262,.250)],96)
    keep=[q for q in F if min(abs(np.mean([U[i][0] for i in q])-g) for g in GAP)>.018+.02*np.mean([U[i][1] for i in q])]; c.part('panel',(V,keep,U),'panel',[],weights=wide(J,z(.0),z(-.26),.95,.85))
    c.mat('trouser',hexc('#3a302d')); pair(c,'leg',sculpt(s_leg(J,.98,.012).keep(plane((0,0,1),J['knee']-.055),.01),(-.0,-.15,.1),(.26,.15,J['hipj']+.05),.0085),'trouser',['hips','thigh_L','shin_L'],tris=1600,smooth=1,p=6)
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
    L=S().add(e(0,.012,.955,.150,.138,.150)).add(e(-.03,-.20,.86,.27,.23,.075),.07)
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
    K=S().add(e(0,.004,1.02,.150,.136,.115)).add(kp((.075,-.02,.975),(.216,-.425,.975),.098,.078),.05).add(kp((-.06,.0,.95),(-.325,.02,.66),.118,.095),.06).add(kp((0,.05,.93),(-.06,.25,.56),.135,.15),.06)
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
def dirn(pa): y,p=np.radians(pa[0]),np.radians(pa[1]); return np.array((math.cos(p)*math.cos(y),-math.cos(p)*math.sin(y),math.sin(p)))
def seg_dist(p0,p1,q0,q1):
    """closest points of two segments"""
    u,v,w=p1-p0,q1-q0,p0-q0; a,b,c_,d,e=u@u,u@v,v@v,u@w,v@w; D=a*c_-b*b; s=np.clip((b*e-c_*d)/D,0,1) if D>1e-9 else 0.; t=np.clip((b*s+e)/c_,0,1); s=np.clip((b*t-d)/a,0,1); P,Q=p0+u*s,q0+v*t; return np.linalg.norm(P-Q),P,Q,s,t
def make_rig(moves):
    W,nrm,fr,eul,R_=moves.W,moves.nrm,moves.fr,moves.eul,moves.R_
    class PoleRig(moves.Rig):
        def pose(s,p):
            hp,D=super().pose(p); J=s.J; Rt=s.rest; Dh,Dc=D['hips'],D['chest']
            P=hp+Dh@(Rt['spine'][0]-Rt['hips'][0]); P=P+D['spine']@(Rt['chest'][0]-Rt['spine'][0]); Cp=P; sm=Cp+Dc@(np.array((0,0,J['sh']))-Rt['chest'][0])
            d=W(dirn(p['pa'])); gr,gl=float(p['gr']),float(p['gl']); pw=float(p['pw']); O=W(p['pg'])+sm*(1-pw); lo=O-d*gr; hi=lo+d*LEN
            # keep it out of the ground, and out of her
            push=np.zeros(3)
            if pw<.99:
                for a,b,r in((hp,sm,.175),(sm+(s.head(D,Cp)-sm)*.45,s.head(D,Cp)+D['head']@np.array((0,0,.13)),.125)):
                    dist,A_,B_,_,_=seg_dist(lo,hi,a,b)
                    if dist<r: push+=(A_-B_)/(dist+1e-6)*(r-dist)*(1-pw)
                push*=float(p['off']); lo=lo+push; hi=hi+push; O=O+push
            low=max(.026-min(lo[2],hi[2]),DR*math.sqrt(max(0,1-d[2]**2))+.01-(lo+d*DISC)[2])      # neither end goes into the ground, nor the rim of the disc
            if low>0: O=O+(0,0,low); lo=lo+(0,0,low); hi=hi+(0,0,low)
            s.last=dict(lo=lo,hi=hi,sm=sm,hp=hp,head=s.head(D,Cp),res=0.,slide=[0,0])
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
                    if it<3:         # slide to a place the arm can reach
                        cand=np.linspace(-1.1,1.1,221); X=lo+np.outer(np.clip(g+cand,.04,TOP),d)-off; ds=np.linalg.norm(X-SJ,axis=1); ok=(ds<R0)&(ds>.16)
                        best=float(np.clip(g+cand[ok][np.argmin(abs(cand[ok]))],.04,TOP)) if ok.any() else float(np.clip(g+cand[np.argmin(ds)],.04,TOP))
                    T=lo+d*best-off
                    if att<1: T=Tf*(1-att)+T*att
                    v=(T-SJ)/s.aL; reach=min(1,np.linalg.norm(v)); tgt=nrm(d0/L+.42*reach*nrm(v)+np.array((0,0,.18*max(0,nrm(v)[2])))); ax=np.cross(d0/L,tgt); sa=np.linalg.norm(ax); Q=np.eye(3)
                    if sa>1e-5: K=ax/sa; an=math.asin(min(1,sa)); Kx=np.array([[0,-K[2],K[1]],[K[2],0,-K[0]],[-K[1],K[0],0]]); Q=np.eye(3)+math.sin(an)*Kx+(1-math.cos(an))*Kx@Kx
                    D['shoulder_'+n]=Q@Dc; SJ=B+Q@d0; Du,Df,Te=s.ik(S0,J['E']*m,J['W']*m,SJ,T,pole,np.array((0,1.,.0))); q=Df@hd
                D['upperarm_'+n]=Du; D['forearm_'+n]=Df; D['hand_'+n]=Dw if att>=1 else moves.slerp(D['hand_'+n],Dw,att)
                if n=='R': s.gr=best; s.Tw=Te; gw=Te+Dw@(hd*.058*GK); s.last['res']=max(s.last['res'],np.linalg.norm(gw-(lo+d*best)))
                elif att>=1: s.last['res']=max(s.last['res'],np.linalg.norm(Te+Dw@(hd*.058*GK)-(lo+d*best)))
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

# ------------------------------------------------------------------ how she moves
# Upright, exact, no more than is needed. Nothing is swung for show; every blow is a weight that is put down somewhere.
X=lambda **k:k
# The hands: `gr`, `gl` near 1.7 and 2.3 are the middle, where the pole is in balance. For a thrust they slide back towards the butt, and the longer the
# thrust the further; for a blow that is put down (s1, sup, the end of cine) the butt is on the ground and the hands are where hands are, at the hips.
STANCE=dict(hp=(-.01,0,-.085),h=(44,2,0),c=(56,5,0),n=(6,1,0),lf=(.36,.05,0),rf=(-.38,-.07,0),lfr=(16,0),rfr=(60,0),lh=(.6,-.2,-.2),rh=(.3,-.2,-.4),le=(-.25,.35,-1),re=(-.7,-.6,-.6),
    pg=(-.20,-.27,-.42),pa=(-8,15),gr=1.82,gl=2.40,two=1,pw=0,off=1)
wob=lambda f,a,b:.5-.5*math.cos(np.clip((f-a)/(b-a),0,1)*2*math.pi)
S_=lambda f,a,b:(lambda t:t*t*(3-2*t))(float(np.clip((f-a)/(b-a),0,1)))
def fight(clip,st,lie):
    U0=lie['hp'][2]; hold=lambda f0,f1,p,e='x':[(f0,p,e),(f1,p,'l')]
    def breathe(f,p,T=80,k=1):
        a=math.sin(f/T*2*math.pi); b=math.sin(f/T*2*math.pi-.9); p['hp'][2]+=.009*a*k; p['c'][1]+=1.2*b*k; p['pg'][2]+=.008*b*k*(1-p['pw']); p['n'][1]-=.6*b*k
    def idle(f,p):      # she does not move. The iron does, as much as a leaf does, and her eyes measure
        breathe(f,p); a=f/160*2*math.pi; p['pa'][0]+=1.3*math.sin(a); p['pa'][1]+=.9*math.cos(a*2); p['hp'][1]+=.010*math.sin(a); p['n'][0]-=5*wob(f,70,120); p['pg'][0]+=.012*math.sin(a*2)
    clip('idle',[(0,{},'l'),(160,{},'l')],160,extra=idle)
    def walk(dr):
        def ex(f,p):
            t=f/36*2*math.pi*dr
            for k,ph,b in(('l',0,STANCE['lf']),('r',math.pi,STANCE['rf'])):
                a=t+ph; p[k+'f'][0]=b[0]*.55+.235*math.cos(a); p[k+'f'][2]=max(0,-math.sin(a))*.11; p[k+'fr'][1]+=(24*max(0,-math.sin(a+.55))-10*max(0,math.cos(a))*(1 if math.sin(a)<.2 else 0))*(1 if dr>0 else .6)
            p['hp'][2]+=.012*math.cos(2*t)-.006; p['hp'][1]+=.012*math.sin(t); p['c'][1]+=2.5*dr+1.4*math.cos(2*t-.6); p['c'][0]+=3*math.cos(t-.25); p['h'][0]-=4*math.cos(t); p['pa'][1]+=1.1*math.sin(2*t+.2); p['pg'][0]+=.018*math.cos(2*t)
        return ex
    clip('walkF',[(0,{},'l'),(36,{},'l')],36,extra=walk(1)); clip('walkB',[(0,{},'l'),(36,{},'l')],36,extra=walk(-1))
    low=X(pg=(-.16,-.27,-.50),pa=(-8,6),gr=1.72,gl=2.26)
    clip('dashF',[(0,{},'l'),(6,X(hp=(.12,0,-.20),h=(30,14,0),c=(44,26,0),n=(4,4,0),lf=(.60,.05,.10),rf=(-.60,-.07,.02),rfr=(34,40),**low),'o'),(13,X(hp=(.10,0,-.17),c=(48,20,0),lf=(.42,.05,0),rf=(-.3,-.07,.08),**low),'s'),(20,{},'s')],20)
    clip('dashB',[(0,{},'l'),(6,X(hp=(-.1,0,-.12),c=(58,-7,0),lf=(.5,.05,.14),rf=(-.5,-.07,.05),lfr=(18,-20),pg=(-.12,-.27,-.36),pa=(-8,10)),'o'),(15,X(hp=(-.05,0,-.18),lf=(.3,.05,.03),rf=(-.42,-.07,0)),'s'),(22,{},'s')],22)
    cr=X(hp=(-.05,0,-.44),h=(44,12,0),c=(54,22,0),n=(8,2,0),lf=(.36,.10,0),rf=(-.36,-.09,.05),rfr=(54,34),pg=(-.18,-.28,-.34),pa=(-8,17),gr=1.62,gl=2.14); c_=lambda **k:{**cr,**k}
    clip('crouch',[(0,{},'l'),(6,cr,'o'),(60,cr,'l')],60,extra=lambda f,p:breathe(f,p,54) if f>6 else None)
    tuck=X(hp=(0,0,.02),h=(40,8,0),c=(50,14,0),lf=(.26,.08,.34),rf=(-.16,-.08,.20),lfr=(10,25),rfr=(40,45),pg=(.04,-.32,-.30),pa=(-10,24),gr=1.80,gl=2.20); t_=lambda **k:{**tuck,**k}
    clip('jump',[(0,cr,'l'),(5,X(hp=(0,0,.10),h=(40,-2,0),c=(50,-2,0),lf=(.12,.06,-.02),rf=(-.16,-.06,-.04),lfr=(10,50),rfr=(40,55),pg=(.12,-.28,-.10),pa=(-8,30),gr=1.78,gl=2.18),'o'),(18,tuck,'s'),(34,X(hp=(0,0,.05),lf=(.26,.06,.05),rf=(-.2,-.06,.0),lfr=(10,25),rfr=(40,30),pg=(-.04,-.30,-.34),pa=(-8,18),gr=1.75,gl=2.24),'s'),(46,X(lf=(.3,.06,0),rf=(-.3,-.06,0)),'s')],46)
    clip('land',[(0,X(hp=(0,0,-.05)),'l'),(4,X(hp=(0,0,-.28),c=(52,16,0),pa=(-8,17)),'o'),(12,{},'s')],12)
    # -- guard: the butt is on the ground, and the pole leans between her and the world
    g_=X(hp=(-.05,0,-.13),h=(36,0,0),c=(34,0,0),n=(4,6,0),pg=(.34,-.27,-.36),pa=(-50,56),gr=1.12,gl=1.66,le=(-.2,1,-.5),re=(-.2,-1,-.5)); gc=c_(h=(36,8,0),c=(34,10,0),n=(4,8,0),pg=(.36,-.28,-.34),pa=(-50,54),gr=.80,gl=1.32,le=(-.2,1,-.5),re=(-.2,-1,-.5))
    clip('block',[(0,{},'l'),(4,g_,'o'),(30,g_,'l')],30); clip('blockC',[(0,cr,'l'),(4,gc,'o'),(30,gc,'l')],30)
    clip('hitH',[(0,{},'l'),(4,X(hp=(-.10,0,-.10),h=(50,-6,0),c=(70,-18,5),n=(52,-26,9),lf=(.36,.05,.02),pg=(-.10,-.28,-.34),pa=(-2,27)),'x'),(13,X(hp=(-.07,0,-.13),c=(62,-7,3),n=(24,-6,4),pg=(-.16,-.28,-.40),pa=(-5,21)),'s'),(24,{},'s')],24)
    clip('hitL',[(0,{},'l'),(4,X(hp=(-.15,0,-.19),h=(40,18,0),c=(40,44,0),n=(6,32,0),pg=(.02,-.26,-.48),pa=(-9,-2),gr=1.74,gl=2.22),'x'),(13,X(hp=(-.09,0,-.17),c=(46,30,0),n=(6,16,0),pg=(-.10,-.27,-.46),pa=(-8,6)),'s'),(24,{},'s')],24)
    clip('hitC',[(0,cr,'l'),(4,c_(hp=(-.12,0,-.45),c=(66,4,6),n=(44,-18,8),pg=(-.12,-.28,-.32),pa=(-2,24)),'x'),(22,cr,'s')],22)
    # -- knocked down: the left hand lets go, the right one never does
    air=X(hp=(0,0,-.30),h=(44,-78,0),c=(50,-62,0),n=(40,-50,0),lh=(.35,.40,.55),lf=(.75,.12,.62),rf=(.62,-.12,.40),lfr=(20,-40),rfr=(30,-30),two=0,pg=(.12,-.52,.10),pa=(8,12),gr=1.9,re=(-.2,-1,-.2))
    down=X(two=0,pw=1,pg=(-.30,-.52,.17),pa=(6,4.2),gr=1.9,re=(0,-1,.3)); LIE={**lie,**down}      # it lies on its butt and on the rim of the disc
    clip('launch',[(0,X(hp=(-.05,0,-.05),c=(60,-20,0),n=(40,-34,0),pg=(-.08,-.30,-.30),pa=(6,30)),'l'),(10,air,'o'),(40,{**air,'h':(44,-92,0),'c':(48,-84,0),'n':(40,-78,0),'pa':(8,5),'pg':(.0,-.50,.0)},'l')],40)
    clip('ground',[(0,{**air,'hp':(0,0,-.42),'pg':(0,-.5,-.05),'pa':(8,5)},'l'),(4,{**LIE,'lf':(.7,.14,.34),'rf':(.6,-.16,.3)},'i'),(10,{**LIE,'hp':(0,0,U0+.10),'lf':(.8,.14,.14),'c':(22,-84,0),'pg':(-.28,-.53,.24),'pa':(7,6)},'o'),(17,LIE,'i'),(60,LIE,'l')],60)
    prop=lambda F,z,p,**k:X(two=k.pop('two',1),pw=1,pg=(F,k.pop('S',-.30),z),pa=(0,p),gr=z/math.sin(math.radians(p)),gl=k.pop('gl',z+.30),**k)      # the butt on the ground, F in front of her at the hand
    clip('getup',[(0,LIE,'l'),(9,X(hp=(-.1,0,-.70),h=(50,-24,0),c=(60,12,0),n=(20,8,0),lh=(-.35,.45,-.75),lf=(.42,.12,0),rf=(.12,-.2,.0),**prop(.24,.66,40,two=0,S=-.34)),'s'),(19,c_(hp=(-.03,0,-.30),pg=(-.10,-.28,-.36),pa=(-6,24),gr=1.45,gl=2.02),'s'),(30,{},'s')],30)
    # -- the iron, in a hurry: a short jab out of the balance, and the pole is back where it was
    prod=X(hp=(.07,0,-.10),h=(38,5,0),c=(38,9,0),n=(4,3,0),lf=(.44,.05,0),pg=(.12,-.22,-.20),pa=(-4,4),gr=1.88,gl=2.36); clip('lp',[(0,{},'l'),(4,X(hp=(-.03,0,-.10),pg=(-.36,-.26,-.34),pa=(-6,8),c=(66,3,0)),'s'),*hold(7,10,prod),(22,{},'s')],22,(7,3))
    cp=c_(hp=(.03,0,-.42),c=(38,24,0),pg=(.12,-.22,-.26),pa=(-4,-2),gr=1.94,gl=2.38); clip('clp',[(0,cr,'l'),(4,c_(pg=(-.32,-.28,-.34),pa=(-6,6)),'s'),*hold(7,10,cp),(22,cr,'s')],22,(7,3))
    # -- a boot. The butt is on the ground behind her, the iron goes up over their heads, and she leans on it
    kick=X(hp=(.05,0,0),h=(8,-12,0),c=(34,-10,0),n=(2,4,0),rf=(.98,-.02,.84),rfr=(8,16),rfs=1,lf=(.06,.05,0),lfr=(8,0),**prop(-.08,1.06,50,S=-.36,gl=1.80)); clip('lk',[(0,{},'l'),(4,X(hp=(.03,0,-.03),h=(20,-4,0),c=(44,-2,0),rf=(.20,-.06,.46),rfr=(20,30),rfs=1,lf=(.06,.05,0),**prop(-.12,1.04,42,S=-.36,gl=2.0)),'s'),*hold(8,11,kick),(23,{},'s')],23,(8,3))
    toe=c_(hp=(-.02,0,-.44),h=(24,2,0),c=(46,12,0),rf=(.92,-.05,.06),rfr=(20,-8),lf=(.08,.08,0),**prop(-.04,.74,52,S=-.38,gl=1.46)); clip('clk',[(0,cr,'l'),*hold(7,10,toe),(21,cr,'s')],21,(7,3))
    # -- hp: the hips begin it, the pole runs through her front hand, and it stops where it is told to
    draw=X(hp=(-.12,0,-.15),h=(58,2,0),c=(82,4,0),n=(8,2,0),pg=(-.48,-.24,-.27),pa=(-4,4),gr=1.58,gl=2.28,lf=(.32,.05,.02),re=(-.9,-.5,-.1))
    thr=X(hp=(.17,0,-.19),h=(14,8,0),c=(12,15,0),n=(0,2,0),pg=(.34,-.16,-.15),pa=(-1,1),gr=1.50,gl=1.84,lf=(.64,.05,0),rf=(-.52,-.07,.04),rfr=(22,36),re=(-.6,-.8,-.4)); clip('hp',[(0,{},'l'),(8,draw,'s'),(10,{**draw,'hp':(-.13,0,-.17)},'l'),*hold(14,18,thr),(25,{**thr,'pg':(.18,-.20,-.24),'pa':(-3,3)},'s'),(40,{},'s')],40,(14,4))
    # -- hk: she stands it on end, slowly, and lets it fall on somebody. The butt comes up behind as the iron goes down
    clip('hk',[(0,{},'l'),(7,X(hp=(-.05,0,-.10),h=(54,0,0),c=(66,0,0),n=(8,-2,0),pg=(-.08,-.30,-.30),pa=(-6,46),gr=1.48,gl=2.02),'s'),(13,X(hp=(-.05,0,-.01),h=(48,-5,0),c=(54,-12,0),n=(8,-6,0),lf=(.30,.05,.09),lfr=(16,-14),pg=(.24,-.24,-.04),pa=(-4,80),gr=1.24,gl=1.80),'s'),
        (15,X(hp=(-.02,0,.0),h=(44,-5,0),c=(48,-12,0),n=(8,-6,0),lf=(.38,.05,.10),lfr=(16,-10),pg=(.27,-.23,-.04),pa=(-3,78),gr=1.28,gl=1.84),'l'),(18,X(hp=(.13,0,-.18),h=(14,8,0),c=(22,16,0),n=(2,4,0),lf=(.58,.05,0),rf=(-.46,-.07,.05),rfr=(20,38),pg=(.28,-.20,-.18),pa=(-2,9),gr=1.36,gl=1.92),'i'),
        (22,X(hp=(.14,0,-.24),h=(12,10,0),c=(18,24,0),n=(2,6,0),lf=(.58,.05,0),rf=(-.46,-.07,.05),rfr=(18,40),pg=(.28,-.20,-.26),pa=(-2,-4),gr=1.36,gl=1.92),'o'),(28,X(hp=(.13,0,-.22),h=(12,9,0),c=(20,22,0),n=(2,6,0),lf=(.58,.05,0),rf=(-.46,-.07,.05),rfr=(18,40),pg=(.26,-.20,-.27),pa=(-2,-2),gr=1.38,gl=1.94),'s'),(46,{},'s')],46,(18,4))
    # -- chk: it takes the legs. The disc clears the grass by a hand
    mow=lambda y,p,cy,g,**k:c_(pa=(y,p),c=(cy,26,0),pg=g,gr=1.42,gl=1.98,**k)
    clip('chk',[(0,cr,'l'),(7,mow(34,6,84,(-.10,-.36,-.38),h=(62,14,0)),'s'),(11,mow(42,0,76,(-.06,-.38,-.44),h=(54,14,0)),'s'),(14,mow(9,-5,22,(.24,-.24,-.50),h=(16,14,0),hp=(.03,0,-.47),lf=(.44,.10,0),rfr=(24,40)),'x'),(18,mow(-24,-5,-6,(.28,-.12,-.50),h=(0,14,0),hp=(.03,0,-.47),lf=(.44,.10,0),rfr=(14,42)),'l'),(25,mow(-27,-4,-8,(.30,-.13,-.48),h=(0,14,0),hp=(.03,0,-.47),lf=(.44,.10,0),rfr=(14,42)),'o'),(44,cr,'s')],44,(14,4))
    # -- chp: the iron comes up out of the grass, because the butt goes down
    clip('chp',[(0,cr,'l'),(7,c_(hp=(-.02,0,-.47),c=(72,30,0),pg=(-.10,-.30,-.36),pa=(-3,-8),gr=1.40,gl=2.0),'s'),(11,X(hp=(.10,0,-.04),h=(16,-2,0),c=(20,-6,0),n=(0,-10,0),lf=(.34,.05,0),rf=(-.26,-.07,.08),rfr=(20,46),pg=(.28,-.20,-.28),pa=(-3,36),gr=1.32,gl=1.88),'x'),(16,X(hp=(.10,0,.02),h=(10,-8,0),c=(8,-14,0),n=(0,-22,0),lf=(.34,.05,0),rf=(-.26,-.07,.10),rfr=(20,50),pg=(.34,-.16,-.08),pa=(-3,63),gr=1.28,gl=1.84),'l'),(23,X(hp=(.09,0,.0),h=(12,-6,0),c=(12,-10,0),n=(0,-14,0),lf=(.34,.05,0),rf=(-.26,-.07,.08),rfr=(20,46),pg=(.32,-.18,-.10),pa=(-3,65),gr=1.28,gl=1.84),'l'),(43,{},'s')],43,(11,5))
    # -- in the air
    clip('jp',[(0,tuck,'l'),(5,t_(c=(70,0,0),pg=(-.30,-.32,.04),pa=(-6,-4),gr=1.62,gl=2.14),'s'),(8,t_(c=(26,28,0),n=(4,16,0),pg=(.24,-.22,-.22),pa=(-2,-27),gr=1.70,gl=2.10),'x'),(17,t_(c=(24,30,0),n=(4,16,0),pg=(.24,-.22,-.24),pa=(-2,-28),gr=1.70,gl=2.10),'l'),(32,tuck,'s')],32,(8,9))
    vk=X(hp=(0,0,.02),h=(18,-40,0),c=(38,-26,0),n=(6,8,0),lf=(.84,.10,.42),rf=(.92,-.08,.30),lfr=(10,14),rfr=(14,14),lfs=1,rfs=1,pg=(-.02,-.36,-.24),pa=(-4,46),gr=1.56,gl=1.94,re=(-.8,-.8,-.2)); clip('jk',[(0,tuck,'l'),(5,t_(pg=(.06,-.34,-.14),pa=(-6,44),gr=1.62,gl=2.0,lf=(.30,.08,.50),rf=(.10,-.08,.46)),'s'),*hold(9,20,vk),(33,tuck,'s')],33,(9,11))
    # -- the throw: behind their knees, and over
    grab=X(hp=(.10,0,-.10),h=(26,8,0),c=(30,14,0),n=(2,4,0),lh=(.95,-.10,.05),le=(-.2,.8,-.6),two=0,lf=(.46,.05,0),pg=(-.12,-.40,-.44),pa=(12,-3),gr=1.80); clip('throw',[(0,{},'l'),(5,grab,'x'),(8,grab,'l'),(26,{},'s')],26,(5,3))
    trn=lambda y,**k:X(h=(y,k.pop('hl',6),0),c=(y-14,k.pop('cl',14),0),n=(y,k.pop('nl',8),0),lfr=(y+18,0),rfr=(y+46,0),lf=k.pop('lf',(.24,.08,0)),rf=k.pop('rf',(-.28,-.08,0)),**k)
    clip('throwHit',[(0,grab,'l'),(12,X(hp=(.04,0,-.26),h=(6,14,0),c=(4,26,0),n=(0,14,0),two=1,pg=(.26,-.20,-.52),pa=(4,-5),gr=1.34,gl=1.84,lf=(.40,.08,0)),'s'),(20,trn(-52,hp=(.0,0,-.04),cl=-2,nl=-2,pg=(.10,.30,-.24),pa=(-62,26),gr=1.34,gl=1.82),'s'),(28,trn(-132,hp=(-.06,0,-.22),cl=30,nl=20,pg=(-.32,.14,-.46),pa=(-160,-5),gr=1.34,gl=1.82),'o'),(36,trn(-132,hp=(-.06,0,-.21),cl=28,nl=18,pg=(-.32,.14,-.45),pa=(-160,-5),gr=1.34,gl=1.82),'l'),(50,{},'s')],50)
    hang=X(two=0,re=(0,-1,.0),gr=1.9)
    clip('thrown',[(0,X(c=(46,10,0),lh=(.5,.1,-.1),two=0,pg=(-.1,-.34,-.5),pa=(4,20),gr=1.9),'l'),(12,X(hp=(.1,0,-.05),h=(20,40,0),c=(20,50,0),n=(10,40,0),lh=(.5,.2,-.2),pg=(.15,-.46,-.42),pa=(10,18),**hang),'s'),(20,X(hp=(.0,0,.35),h=(20,110,0),c=(20,120,0),n=(10,110,0),lf=(-.6,.1,1.2),rf=(-.7,-.1,1.0),lfr=(0,60),rfr=(0,60),lh=(.5,.3,.0),pg=(.0,-.56,-.05),pa=(12,-4),**hang),'s'),(28,X(hp=(0,0,U0+.1),h=(20,268,0),c=(20,270,0),n=(20,275,0),lf=(.7,.14,.4),rf=(.6,-.16,.3),lfr=(0,290),rfr=(0,290),lh=(-.3,.75,-.1),**{**down,'pg':(-.30,-.52,.19)}),'o')],28)
    # -- s1: she puts the pole down, and the ground answers
    lift=X(hp=(-.02,0,.02),h=(34,-4,0),c=(32,-9,0),n=(4,-6,0),lf=(.22,.07,0),rf=(-.24,-.08,.05),rfr=(50,40),pg=(.40,-.12,.0),pa=(0,87),gr=1.14,gl=1.48,le=(-.1,1,-.2),re=(-.1,-1,-.2))
    plant=lambda F=.56,**k:X(hp=k.pop('hp',(.06,0,-.24)),h=k.pop('h',(26,14,0)),c=k.pop('c',(26,26,0)),n=k.pop('n',(2,2,0)),lf=(.46,.10,0),rf=(-.36,-.10,.04),rfr=(44,34),le=(-.1,1,-.3),re=(-.1,-1,-.3),**prop(F,.90,88,S=-.20,gl=1.24),**k)
    clip('s1',[(0,{},'l'),(6,X(hp=(-.03,0,-.12),h=(42,2,0),c=(50,4,0),pg=(.04,-.25,-.30),pa=(-3,42),gr=1.46,gl=1.96),'s'),(14,lift,'s'),(16,lift,'l'),(20,plant(),'i'),(31,plant(),'l'),(50,{},'s')],50,(20,2))
    # -- s2: one step, and as much of the pole as two hands can hold up. It stops dead
    far=X(hp=(-.17,0,-.23),h=(64,8,0),c=(90,10,0),n=(8,4,0),pg=(-.52,-.22,-.30),pa=(-3,2),gr=1.46,gl=2.20,lf=(.34,.05,0),rf=(-.46,-.08,0),re=(-.9,-.5,.1))
    end=X(hp=(.24,0,-.31),h=(6,10,0),c=(4,16,0),n=(0,0,0),pg=(.40,-.15,-.14),pa=(0,0),gr=1.06,gl=1.38,lf=(.80,.05,0),rf=(-.68,-.07,.05),rfr=(16,40),re=(-.6,-.8,-.4)); clip('s2',[(0,{},'l'),(12,far,'s'),(16,{**far,'hp':(-.18,0,-.26)},'l'),(19,end,'x'),(35,end,'l'),(56,{},'s')],56,(19,4))
    # -- s3: the rope finds a wrist. The pole leans back against her shoulder meanwhile
    up_=lambda F=.02,**k:prop(F,1.12,110,S=-.44,two=0,**k)
    cast=X(hp=(.08,0,-.14),h=(48,6,0),c=(66,12,0),n=(4,2,0),lh=(1.0,-.02,.05),le=(-.2,.7,-.7),lf=(.48,.05,0),rf=(-.36,-.07,.02),**up_()); haul=X(hp=(-.14,0,-.20),h=(40,-4,0),c=(26,-8,0),n=(6,4,0),lh=(.10,.10,-.18),le=(-.9,.8,-.1),lf=(.32,.05,.02),lfr=(16,-12),rf=(-.44,-.07,0),**up_())
    clip('s3',[(0,{},'l'),(9,X(hp=(-.08,0,-.10),h=(30,0,0),c=(18,0,0),n=(8,2,0),lh=(-.38,.42,.42),le=(-.6,1,.1),**up_()),'s'),(11,X(hp=(-.08,0,-.10),h=(30,0,0),c=(18,0,0),n=(8,2,0),lh=(-.42,.42,.44),le=(-.6,1,.1),**up_()),'l'),(15,cast,'x'),(21,cast,'l'),(29,haul,'o'),(34,haul,'l'),(46,{},'s')],46,(15,5))
    # -- sup1: over the pole. The game carries her 1.44 m between frames 9 and 21, so the butt stays where she put it. Four metres of it go over with her
    fl=lambda f:1.10-1.44*np.clip((f-8)/12,0,1)
    va=lambda f,p,s,**k:X(two=1,pw=1,pg=(fl(f)-math.cos(math.radians(p))*s,-.30,math.sin(math.radians(p))*s),pa=(0,180-p),gr=s,gl=s+.34,re=(-.3,-1,-.2),le=(-.2,1,-.2),**k)
    clip('sup1',[(0,{},'l'),(4,X(hp=(-.05,0,-.26),h=(40,10,0),c=(48,14,0),pg=(.0,-.30,-.24),pa=(-3,62),gr=1.40,gl=1.86),'s'),(8,va(8,54,1.12,hp=(.16,0,-.10),h=(26,8,0),c=(30,16,0),n=(0,-4,0),lf=(.36,.08,.06),rf=(-.40,-.08,.06)),'s'),(13,va(13,78,1.24,hp=(.06,0,.36),h=(12,-44,0),c=(24,-30,0),n=(4,10,0),lf=(.92,.10,.86),rf=(.96,-.08,.74),lfr=(8,10),rfr=(10,10),lfs=1,rfs=1),'o'),(21,va(21,106,1.24,hp=(.12,0,.30),h=(12,-40,0),c=(24,-26,0),n=(4,10,0),lf=(.92,.10,.76),rf=(.96,-.08,.62),lfr=(8,10),rfr=(10,10),lfs=1,rfs=1),'l'),
        (28,X(hp=(.10,0,-.34),h=(30,14,0),c=(40,28,0),n=(4,2,0),lf=(.44,.08,0),rf=(-.30,-.08,.04),rfr=(44,36),pg=(-.04,-.32,-.30),pa=(-4,34),gr=1.50,gl=2.0),'o'),(35,X(hp=(.08,0,-.30),h=(32,12,0),c=(42,24,0),n=(4,2,0),lf=(.44,.08,0),rf=(-.30,-.08,.04),rfr=(44,36),pg=(-.10,-.30,-.36),pa=(-7,22),gr=1.62,gl=2.16),'s'),(52,{},'s')],52,(12,10))
    # -- sup: the wind that is not there. Up, slowly; nothing; and down
    hi=X(hp=(0,0,.04),h=(40,-5,0),c=(38,-12,0),n=(6,-16,0),lf=(.16,.07,0),rf=(-.18,-.08,.03),lfr=(20,14),rfr=(50,30),pg=(.30,-.14,.14),pa=(0,88),gr=1.16,gl=1.50,le=(-.1,1,-.1),re=(-.1,-1,-.1))
    clip('sup',[(0,{},'l'),(14,X(hp=(-.02,0,-.12),h=(40,6,0),c=(40,14,0),n=(6,16,0),**prop(.40,1.0,87,S=-.14)),'s'),(30,hi,'s'),(43,{**hi,'hp':(0,0,.05)},'l'),(46,plant(.50,hp=(.05,0,-.30),c=(26,32,0),n=(2,16,0)),'i'),(92,plant(.50,hp=(.05,0,-.29),c=(26,30,0),n=(2,14,0)),'l'),(116,{},'s')],116,(46,46))
    # -- sup3: caught at the far end of the pole
    tip=X(hp=(.26,0,-.33),h=(0,10,0),c=(-8,16,0),n=(0,0,0),pg=(.46,-.12,-.14),pa=(0,0),gr=.96,gl=1.28,lf=(.84,.05,0),rf=(-.72,-.07,.05),rfr=(12,42),re=(-.6,-.8,-.4)); clip('sup3',[(0,{},'l'),(8,far,'s'),(11,tip,'x'),(20,tip,'l'),(52,{},'s')],52,(11,5))
    TF=X(lf=(.15,.02,0),rf=(-.16,-.03,0))
    over=X(hp=(.02,0,.02),h=(30,-2,0),c=(28,-8,0),n=(4,14,0),lf=(.24,.08,0),rf=(-.22,-.08,.02),pg=(.40,-.12,.14),pa=(0,88),gr=1.16,gl=1.50,le=(-.1,1,-.1),re=(-.1,-1,-.1))
    strike=plant(.86,hp=(.16,0,-.32),h=(18,18,0),c=(16,36,0),n=(0,22,0))
    clip('cine',[(0,tip,'l'),(12,{**cast,'hp':(.10,0,-.16)},'s'),(20,cast,'l'),(34,haul,'o'),(38,X(hp=(-.04,0,-.24),h=(60,10,0),c=(80,18,0),pg=(-.06,-.36,-.38),pa=(40,4),gr=1.26,gl=1.80),'s'),(48,mow(8,-5,20,(.24,-.24,-.50),h=(16,14,0),hp=(.03,0,-.40),lf=(.44,.10,0),rfr=(24,40)),'i'),(54,mow(-30,-4,-10,(.26,-.06,-.48),h=(0,14,0),hp=(.03,0,-.40),lf=(.44,.10,0),rfr=(14,42)),'o'),(64,mow(-30,-4,-10,(.26,-.06,-.48),h=(0,14,0),hp=(.03,0,-.40),lf=(.44,.10,0),rfr=(14,42)),'l'),
        (88,over,'s'),(115,{**over,'hp':(.02,0,.04),'n':(4,16,0)},'l'),(120,strike,'i'),(150,strike,'l'),(178,X(hp=(0,0,-.02),h=(44,0,0),c=(46,2,0),n=(30,10,0),lh=(.10,.16,-.92),le=(-.4,.6,-.2),**TF,**prop(.36,1.10,88,S=-.34,two=0)),'s'),(192,X(hp=(0,0,-.02),h=(44,0,0),c=(46,1,0),n=(30,6,0),lh=(.10,.16,-.92),le=(-.4,.6,-.2),**TF,**prop(.36,1.10,88,S=-.34,two=0)),'l'),(214,{},'s')],214)
    people(clip,LIE,down,prop,breathe)
def people(clip,LIE,down,prop,breathe):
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
    w0={**t66,**X(lh=(.12,-.02,-.93),le=(-.4,.6,-.2)),**prop(-.24,1.10,89,S=-.40,two=0)}
    clip('intro',[(0,w0,'l'),(30,{**w0,'n':(22,10,0)},'s'),(52,{**w0,'n':(4,2,0)},'s'),(66,X(hp=(-.02,0,-.05),h=(48,0,0),c=(54,2,0),n=(4,2,0),lh=(.5,-.2,-.3),two=.4,pg=(.0,-.34,-.24),pa=(-4,56),gr=1.36,gl=1.80,lf=(.24,.04,.03),rf=(-.24,-.05,0)),'s'),(84,X(hp=(-.02,0,-.11),pa=(-8,9),pg=(-.16,-.27,-.42)),'o'),(104,{},'s'),(110,{},'l')],110)
    def perf(n,keys,h,extra=None):
        def ex(f,p):
            breathe(f-h,p,80,.9)
            if extra: extra(f,p)
        clip(n,keys+[(h+160,keys[-1][1],'l')],h+160,extra=ex,h=h)
    FR=X(h=(66,0,0),c=(74,-2,0),n=(66,-2,0),lf=(.16,0,0),rf=(-.16,0,0),lfr=(58,0),rfr=(100,0),hp=(0,0,-.015),lh=(.20,-.10,-.95),le=(.3,.5,-.6)); f_=lambda **k:{**FR,**k}
    by=lambda gr=1.12,F=-.34,S=-.24:X(two=0,pw=1,pg=(F,S,gr),pa=(0,90),gr=gr,re=(-1,-.3,-.4))
    # she puts it down, looks up at the empty disc, and her hand goes up the wood as far as it can
    perf('win',[(0,{},'l'),(16,f_(hp=(-.01,0,.0),c=(70,-5,0),n=(60,2,0),two=0,pw=0,pg=(-.32,-.22,-.02),pa=(0,88),gr=1.10,re=(-1,-.3,-.3)),'s'),(24,f_(hp=(0,0,-.05),c=(74,4,0),n=(66,8,0),**by()),'i'),(44,f_(**by()),'s'),(56,f_(**by()),'l'),(78,f_(n=(86,-30,-5),c=(80,-6,-2),**by(1.36)),'s'),(104,f_(n=(90,-33,-6),c=(82,-7,-3),**by(1.74)),'s'),(126,f_(n=(90,-31,-6),c=(82,-6,-3),**by(1.74)),'l'),(152,f_(n=(68,14,0),c=(76,2,0),**by(1.22)),'s')],160)
    # nothing touched her, or almost everything did: the pole goes down once, hard, and she looks straight at us
    both=lambda **k:f_(h=(70,0,0),c=(72,-4,0),n=(66,-5,0),lh=(0,0,0),lf=(.24,.0,0),rf=(-.22,0,0),two=1,pw=1,pg=(-.20,-.38,1.12),pa=(0,90),gr=1.12,gl=1.24,le=(1,.1,-.5),re=(-1,-.1,-.5),**k)
    perf('win2',[(0,{},'l'),(16,{**both(),'pw':0,'pg':(-.12,-.36,.08),'gr':1.12,'gl':1.36,'hp':(0,0,.03),'c':(72,-8,0),'n':(66,6,0)},'s'),(20,{**both(),'pw':0,'pg':(-.12,-.36,.10),'gr':1.12,'gl':1.36,'hp':(0,0,.04),'c':(72,-9,0),'n':(66,6,0)},'l'),(25,{**both(),'hp':(0,0,-.17),'c':(72,12,0),'n':(66,14,0),'pg':(-.20,-.38,.98),'gr':.98,'gl':1.10},'i'),(44,{**both(),'hp':(0,0,-.15),'c':(72,9,0),'n':(66,10,0),'pg':(-.20,-.38,.98),'gr':.98,'gl':1.10},'l'),(78,both(),'s')],92)
    # the end of a match. The pole goes up, all of it, and comes down across her shoulder like something that has to be carried home. Then she looks at us
    sh=lambda **k:f_(**{**X(h=(62,0,0),c=(70,-3,-4),n=(64,-6,3),hp=(.0,0,-.02),lf=(.20,.0,0),rf=(-.19,0,0),two=0,pw=0,pg=(-.155,-.285,-.47),pa=(-27,47),gr=.80,re=(-1,-.2,-.5),lh=(.36,-.12,-.60),le=(1,.35,-.1),off=1),**k})
    perf('vic',[(0,{},'l'),(9,X(hp=(-.02,0,-.12),h=(50,2,0),c=(60,4,0),n=(20,0,0),pg=(-.10,-.32,-.30),pa=(-6,50),gr=1.30,gl=1.86),'s'),(17,sh(hp=(0,0,.03),c=(68,-9,2),n=(60,2,0),lh=(.42,-.16,-.30),pg=(-.20,-.30,-.24),pa=(-24,80),gr=.92,lf=(.20,0,.03)),'s'),
        (24,sh(hp=(.02,0,-.075),c=(70,5,-7),n=(64,-1,5)),'i'),(27,sh(hp=(.02,0,-.075),c=(70,5,-7),n=(64,-2,5)),'l'),(44,sh(),'s')],52)
    # she climbs up the pole as far as one knee. It holds. Then she looks up at the disc, and lets her head go down against the wood
    # the legs are those of `kneel`, turned with her hips, so that the kneeling lap fits here too (js/suren.js puts it on)
    kn=lambda **k:X(**{**X(hp=(.02,0,-.50),h=(44,4,0),c=(48,16,0),n=(22,18,0),lf=(.372,-.22,0),lfr=(34,0),rf=(-.316,.277,.06),rfr=(50,64),rk=(-.139,-.144,0),le=(-.1,1,-.5),re=(-.1,-1,-.5),**prop(.28,.92,88,S=-.36,gl=1.16)),**k})
    perf('lose',[(0,LIE,'l'),(12,{**LIE,'c':(24,-80,0),'n':(44,-50,8),'lh':(.0,.6,-.05)},'s'),(30,X(hp=(-.04,0,U0+.015),h=(38,-34,0),c=(50,-6,4),n=(22,14,0),lh=(-.42,.40,-.66),le=(-.6,.6,.5),lf=(.60,.12,0),lfr=(4,-4),rf=(.56,-.18,.0),rfr=(40,-4),**prop(.26,.52,60,S=-.51,two=0)),'s'),(48,kn(hp=(.04,0,-.62),c=(54,30,0),n=(16,30,0),rf=(-.04,-.20,.07),rfr=(40,46),**prop(.46,.80,86,S=-.42,gl=1.06)),'s'),(66,kn(),'s'),(92,kn(c=(48,6,0),n=(26,-22,-3)),'s'),(116,kn(c=(48,6,0),n=(26,-22,-3)),'l'),(144,kn(c=(46,24,0),n=(12,34,-6)),'s')],152)
    perf('timeup',[(0,{},'l'),(10,X(n=(40,-6,0),c=(56,1,0)),'s'),(30,X(hp=(-.02,0,-.06),h=(46,2,0),c=(50,10,0),n=(12,22,0),lh=(.16,.06,-.92),le=(-.4,.6,-.2),lf=(.20,.05,0),rf=(-.22,-.07,0),**prop(.34,1.08,88,S=-.36,two=0)),'s')],56,extra=lambda f,p:p['n'].__setitem__(0,p['n'][0]+11*math.sin((f-30)/26*2*math.pi)*wob(f,28,58)))

# ------------------------------------------------------------------ what goes through what
def check():
    """python3 blender/suren.py   every frame of every clip, without building anything: how deep the pole is in her body or her head, how deep either end or
    the rim of the disc is in the ground, and how far a hand is from the place on the wood that it should hold. In centimetres; only what is worth a look"""
    import types,moves
    c=Char('suren'); skeleton(c,leg=1.045,sw=.205,hip=.098,arm=1.03,torso=1.0,head=.965); c.rig=types.SimpleNamespace(data=types.SimpleNamespace(bones=[]))
    r=make_rig(moves)(c); st,C,FD=moves.clips('suren'); bad=0
    for n,(keys,total,extra,base) in C.items():
        worst=dict(body=(0,0),head=(0,0),ground=(0,0),hand=(0,0))
        for f,p in enumerate(moves.life('suren',n,moves.solve_track(base,keys,total,extra),FD[n])):
            r.pose(p); q=r.last; lo,hi,sm,hp,hd=q['lo'],q['hi'],q['sm'],q['hp'],q['head']; d=(hi-lo)/LEN
            v=dict(body=.13-seg_dist(lo,hi,hp,sm)[0],head=.10-seg_dist(lo,hi,hd,hd+np.array((0,0,.13)))[0],ground=max(-lo[2],-hi[2],DR*math.sqrt(max(0,1-d[2]**2))-(lo+d*DISC)[2]),hand=q['res'])
            for k in v:
                if v[k]>worst[k][0]: worst[k]=(v[k],f)
        out=[f'{k} {v*100:.0f} at {f}' for k,(v,f) in worst.items() if v>.02]; bad+=len(out)
        if out: print(f'{n:9}',', '.join(out))
    print('nothing goes through anything' if not bad else f'{bad} to look at'); return bad
if __name__=='__main__': check()
