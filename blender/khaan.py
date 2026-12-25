"""Chinggis Khaan, whose spirit lives in the middle white banner. He speaks; nobody ever fights him.
Sculpt: an older man, grey beard, hair looped behind the ears, a white deel and a white felt hat with a fur brim. White horsehair hangs
from his hem (dyn_hem bones) and drifts although nothing else on him moves. Clips are for the cutscenes only."""
from chars import *
import shade
shade.KIND.update(beard='hair',wisp='hair',felt='fur',belt='leather')

def s_open(J,k=1):
    """a hand that holds nothing: flat palm, fingers a little bent, thumb away"""
    W=J['W']; o=np.array((.694,0,.72)); b=S(); b.add(cap(W-AD*.02,W+AD*.03,.028*k,.031*k)); b.add(box(W+AD*.058*k,(.018*k,.041*k,.040*k),.013,rotm(ry=44)),.016)
    for y,l in((-.0325,.074),(-.011,.086),(.011,.080),(.031,.062)):
        y*=k; l*=k; p=W+AD*.092*k+A(0,y,0); q=p+AD*l*.52-o*.004*k+A(0,y*.10,0); r=q+AD*l*.50-o*.014*k+A(0,y*.08,0); b.add(cap(p,q,.0118*k,.0108*k),.007).add(cap(q,r,.0106*k,.0085*k),.003)
    p=W+AD*.034*k+A(0,-.036*k,0); q=p+AD*.034*k+A(0,-.034*k,0)-o*.010*k; b.add(cap(p,q,.0145*k,.0122*k),.012).add(cap(q,q+AD*.034*k+A(0,-.010*k,0)-o*.008*k,.0118*k,.0092*k),.004)
    return b

def wide(J,z0,z1,amt=.9,knee=0):
    """like skirtw, but the cloth passes from one leg to the other over a hand's breadth more, so that it never folds over itself"""
    def w(co):
        t=np.clip((z0-co[:,2])/(z0-z1),0,1); t=t*t*(3-2*t)*amt; l=np.clip(.5+co[:,0]/.28,0,1); l=l*l*(3-2*l); s=np.clip((J['knee']+.06-co[:,2])/.2,0,1)*knee
        return {'hips':1-t,'thigh_L':t*l*(1-s),'thigh_R':t*(1-l)*(1-s),'shin_L':t*l*s,'shin_R':t*(1-l)*s}
    return w

AWAY=3.   # metres: where the lap is made
def khaan():
    c=Char('khaan'); skeleton(c,leg=.985,sw=.205,hip=.1,arm=1.0,torso=1.0,head=1.02); J=c.J;z=J['z'];M=1.08;h=J['head']
    skin='#bd8a62'; ln='#7d4d35'; gr='#8b8782'; f=Face('khaan_face',skin); f.blush('#a8543c',.32); f.B(0,.02,.056,.036,'#8d8277',.55)
    f.eyes('#4a4436',h=.0062,lash=9,tilt=.0015,w=.0198); f.brows('#6f6a65',14,.0,.1268,.0015); f.nose_mouth('#9a5a48',w=.018,shade='#8a5540')
    for g in(1,-1):
        for a,b_ in((.111,.117),(.1035,.105),(.0955,.0925)): f.L([(g*.057,.1015),(g*.065,(a+.1015)/2),(g*.072,b_)],4,ln,.7)
        f.L([(g*.0215,.066),(g*.033,.054),(g*.038,.042)],5,ln,.7); f.L([(g*.018,.0905),(g*.033,.087),(g*.046,.0905)],4,ln,.6)
        f.L([(g*.052,.085),(g*.058,.070),(g*.052,.052)],4,ln,.45)
    for y,w in((.146,.028),(.157,.034)): f.L([(-w,y),(0,y+.003),(w,y)],4,ln,.55)
    f.L([(-.0045,.120),(-.0035,.129)],4,ln,.55); f.L([(.0045,.120),(.004,.128)],4,ln,.45)
    f.P([(-.020,.0165),(0,.0195),(.020,.0165),(.026,-.004),(0,-.022),(-.026,-.004)],gr,.95)
    add_head(c,f.save(),jaw=1.08,nose=1.12,brow=1.12)
    k=J['hs']; wh,pale,bl,dk,gold='#ece6d8','#dcd4c2','#46688f','#2f4866','#c9a24a'
    c.mat('skin',hexc(skin)); c.mat('hair',hexc('#77736f')); c.mat('beard',hexc('#a9a49d')); c.mat('gold',hexc(gold),gloss=.7); c.mat('fur',hexc('#d9cdb9')); c.mat('belt',hexc('#4a3324')); c.mat('wisp',hexc('#f3f6fb'),outline=0); c.mat('blue',hexc(bl))
    # beard, moustache, and the hair in a loop behind each ear
    B=S().add(cap((0,-.080,h+.006),(0,-.098,h-.050),.030,.024)).add(cap((0,-.098,h-.050),(0,-.092,h-.135),.024,.005),.03).mir(lambda s:cap((s*.066,-.020,h+.052),(s*.046,-.060,h+.008),.011,.017),.02).mir(lambda s:cap((s*.046,-.060,h+.008),(s*.014,-.088,h-.028),.018,.022),.025).mir(lambda s:cap((s*.012,-.096,h-.05),(s*.020,-.092,h-.105),.014,.003),.012)
    B.cut(ell((0,-.112,h+.034),(.030,.026,.0135)),.006)
    c.part('beard',sculpt(B,(-.11,-.15,h-.16),(.11,.03,h+.09),.0045),'beard',['head'],tris=1500,smooth=1)
    m=S().mir(lambda s:cap((s*.004,-.1135,h+.0530),(s*.024,-.1055,h+.0470),.0068,.0080),.004).mir(lambda s:cap((s*.024,-.1055,h+.0470),(s*.0385,-.0935,h+.030),.0080,.0062),.006).mir(lambda s:cap((s*.0385,-.0935,h+.030),(s*.0445,-.0875,h-.006),.0060,.0022),.005)
    c.part('moust',sculpt(m,(-.06,-.13,h-.02),(.06,-.07,h+.07),.0032),'beard',['head'],tris=700)
    hairline(c,J,.010,front=.166,back=-.012,side=.125)
    for s in(1,-1):
        P=curve([(s*.086,.020,h+.115),(s*.097,.022,h+.055),(s*.101,.030,h-.010),(s*.096,.048,h-.048),(s*.088,.066,h-.020),(s*.084,.066,h+.050),(s*.080,.056,h+.115)],22)
        c.part('loop',tube(P,lambda t:.0135+.0025*math.sin(t*55),10),'hair',['head']); c.part('tie',loft([((s*.0985,.030,h+.018),.019,.019),((s*.0995,.030,h+.002),.019,.019)],14),'blue',['head'])
    # white felt hat: a low dome, stitched, with a brim of pale fur that is turned up and open at the brow; a cloth falls to the neck
    p=Paint('khaan_hat',2048,512,wh)
    for i in range(6): p.ugalz((i+.5)/6,.30,.20,.42,'#8fa3b8',9); p.line([(i/6,.0),(i/6,1)],7,'#b9ad97')
    p.rect(0,.60,1,.02,'#8fa3b8'); p.rect(0,.66,1,.34,'#e4dccb'); c.mat('felt',tex=p.save()); H=lambda r,y,zz:((0,y,h+zz*k),r*k,r*1.1*k)
    c.part('crown',loft([H(.100,.006,.150),H(.106,.008,.185),H(.104,.010,.215),H(.090,.013,.245),H(.062,.016,.266),H(.030,.018,.276)],40,closed=(False,True)),'felt',['head'])
    c.part('btn',sculpt(S().add(ell((0,.018,h+.284*k),(.017,.017,.011))),(-.04,-.03,h+.25),(.04,.06,h+.32),.004),'blue',['head'],tris=160)
    br=S()
    for i in range(30):
        t=i/30*2*math.pi; fr_=math.cos(t); gap=max(0,1-abs(math.atan2(math.sin(t),fr_))/.42)
        br.add(ell((math.sin(t)*.112*k,.008-fr_*.124*k,h+(.176-.018*gap+.006*math.cos(t*11))*k),(.021,.021,.034-.012*gap)),.013)
    c.part('brim',sculpt(br,(-.17,-.18,h+.10),(.17,.18,h+.26),.0062),'fur',['head'],tris=3000)
    V=[]; [V.append((0,.118+.030*t+.012*math.sin(t*3),h+(.165-.235*t)*k)) for t in np.linspace(0,1,8)]
    c.part('nape',loft([((0,.052,h+.165*k),.092,.078),((0,.056,h+.09*k),.094,.080),((0,.062,h+.01),.092,.080),((0,.072,h-.055),.100,.084)],36,wave=lambda t,v:-.0+.03*v*math.sin(t*9)),'felt',['head'],uv=lambda V,N:(np.stack([V[:,0]*3+.5,np.full(len(V),.8)],1),False))
    ob=c.parts[-1]; me=ob.data; import bmesh; bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.delete(bm,geom=[v for v in bm.verts if v.co.y<.030],context='VERTS'); bm.to_mesh(me); bm.free()
    # white deel, tone on tone, crossed at the neck and closed on his right side
    T=s_torso(J,M,belly=.4); D=T.grow(.019); D.add(ell((0,-.012,z(.31)),(.178,.150,.20)),.05).add(ell((0,-.012,z(.13)),(.172,.150,.17)),.05); D.keep(plane((0,0,1),z(.545)),.004); D.keep(plane((0,0,-1),-z(.02)),.004)
    p=Paint('khaan_deel',2048,1024,wh); y0,y1=z(-.05),z(.56); v=lambda t:(z(t)-y0)/(y1-y0)
    for i in range(9):
        for j in range(4): p.ulzii((i+.5*(j%2))/8,.16+j*.2,.085,.5,pale,7)
    under=[(.60,v(.55)),(.555,v(.47)),(.50,v(.385)),(.47,v(.35))]; over=[(.40,v(.55)),(.445,v(.47)),(.50,v(.385))]; lap=[(.61,v(.56)),(.565,v(.475)),(.505,v(.385)),(.43,v(.30)),(.34,v(.25)),(.262,v(.215)),(.236,v(.12)),(.232,v(-.04))]
    p.poly([(.43,1),(.57,1),(.50,v(.40))],'#c9d3de')
    for pts in(over,lap):
        for w,cc in((118,dk),(100,bl),(20,gold)): p.line(p.smooth(pts),w,cc)
    c.mat('deel',tex=p.save()); c.part('deel',sculpt(D,(-.36,-.27,z(-.04)),(.36,.25,z(.57)),.0078),'deel',['hips','spine','chest','shoulder_L','shoulder_R'],uv=uv_cyl((0,0,y0),(0,0,y1)),tris=5600,smooth=1)
    c.mat('inner',hexc('#dbe3ea')); c.part('collar',loft([((0,.014,z(.515)),.076,.076),((0,.012,z(.545)),.066,.066),((0,.008,z(.572)),.064,.064)],28),'inner',['chest','neck'])
    a,w=J['S'],J['W']; s=Paint('khaan_sleeve',1024,1024,wh)
    for i in range(4):
        for j in range(3): s.ulzii((i+.5*(j%2)+.25)/4,.16+j*.2,.10,.6,pale,8)
    s.rect(0,.77,1,.23,bl); s.meander(0,1,.81,.10,10,'#c9d3de',7); s.rect(0,.755,1,.016,gold); s.rect(0,.945,1,.055,'#d9cdb9'); c.mat('sleeve',tex=s.save())
    Q=s_arm(J,M*.86,.022); Q.add(cap(J['E']*.25+w*.75,w+AD*.01,.058,.066),.03); Q.cut(cap(w-AD*.06,w+AD*.10,.046,.054),.006)
    pair(c,'sleeve',sculpt(Q.keep(plane(AD,float(w@AD)+.012),.004),(.08,-.14,w[2]-.10),(w[0]+.12,.14,a[2]+.13),.0072),'sleeve',['shoulder_L','upperarm_L','forearm_L'],uv=lambda s:uv_cyl(a*A(s,1,1),w*A(s,1,1)),tris=3000,smooth=1)
    pair(c,'hand',sculpt(s_open(J,1.04),J['W']-A(.08,.12,.22),J['W']+A(.20,.09,.07),.0045),'skin',['hand_L'],tris=1900,smooth=1,cav=True)
    # the skirt of the deel, to the ankle, with the border and the horsehair
    p=Paint('khaan_skirt',2048,1024,wh)
    for i in range(9):
        for j in range(4): p.ulzii((i+.5*(j%2))/8,.17+j*.17,.075,.5,pale,7)
    p.rect(0,.82,1,.18,bl); p.meander(0,1,.855,.075,30,'#c9d3de',6); p.rect(0,.806,1,.014,gold); p.rect(0,.97,1,.03,'#d9cdb9')
    for q,cc in((60,dk),(46,bl),(8,gold)): p.line([(.22,0),(.225,.4),(.23,.82)],q,cc)
    c.mat('skirt',tex=p.save()); wv=lambda t,v:.055*v*math.sin(t*9)+.02*v*math.sin(t*4+1)
    R_=[(.07,.176,.158),(-.04,.212,.196),(-.2,.246,.232),(-.42,.276,.266),(-.64,.306,.298),(-.80,.330,.322)]
    c.part('skirt',loft([((0,.004,z(q)),x,y) for q,x,y in R_],72,wave=wv),'skirt',[],weights=wide(J,z(.0),z(-.26),.95,.85))
    c.mat('lining',hexc('#cfd3d3'),outline=0); c.part('lining',loft([((0,.004,z(-.792)),.322,.314),((0,.004,z(-.785)),.20,.195),((0,.004,z(-.78)),.06,.06)],48,closed=(False,True),lip=0),'lining',[],weights=wide(J,z(.0),z(-.26),.95,.85),ao=False)
    sash(c,z(.035),z(.115),.176,.160,'belt',knot=False)
    BL=lambda p:p; bx=.196; by=.181; zz=z(.075)
    for i in range(-4,5):
        t=i*.33; q=np.array((math.sin(t)*bx,-math.cos(t)*by,zz)); big=i==0; c.part('plq',sculpt(S().add(box(tuple(q),(.024 if big else .015,.009,.026 if big else .019),.006,rotm(rz=math.degrees(t)))),q-.045,q+.045,.0045),'gold',['hips','spine'],tris=180)
    c.mat('trouser',hexc('#e6dfd0')); pair(c,'leg',sculpt(s_leg(J,.86,.008).keep(plane((0,0,1),J['hipj']-.07),.01),(-.0,-.15,.1),(.27,.15,J['hipj']+.05),.0085),'trouser',['hips','thigh_L','shin_L'],tris=1600,smooth=1,p=6)
    boots(c,boottex('khaan_boot','#6d4a33','#c9a24a','#46688f','#3a281c'),top=.40,k=1.03)
    for i in range(12):
        t=(i+.5)/12*2*math.pi; r=1+wv(t,1.); d=np.array((math.sin(t),-math.cos(t),0)); q=np.array((math.sin(t)*.330*r,.004-math.cos(t)*.322*r,z(-.80))); sh='shin_L' if q[0]>0 else 'shin_R'
        P=[q+A(0,0,.02),q+d*.045-A(0,0,.055),q+d*.075-A(0,0,.115)]; b=dyn(c,f'hem{i}',sh,P)
        for j in(-1,0,1):
            e=np.array((math.cos(t),math.sin(t),0))*j*.022; ln_=1-.22*abs(j)-.1*(i%3); G=[P[0]+e,P[0]*(1-ln_*.5)+P[1]*ln_*.5+e*1.1,P[0]+(P[1]-P[0])*ln_+e*1.5,P[0]+(P[2]-P[0])*ln_+e*1.2]; c.part('wisp',tube(curve(G,7),lambda t:.0062*(1-t)**.7+.0008,5),'wisp',b,p=4,ao=False)
    # sitting he has another lap: the same cloth, spread over crossed knees and lying on the ground. It is made AWAY from the body so that the
    # shading of one does not darken the other; clean() brings it back. The game shows either this or the standing skirt (js/view.js, seated).
    g=.759; q=AWAY; e=lambda c_,r:ell((c_[0],c_[1]+q,c_[2]),r); kp=lambda a_,b_,ra,rb:cap((a_[0],a_[1]+q,a_[2]),(b_[0],b_[1]+q,b_[2]),ra,rb)
    Lp=S().add(e((0,.015,g+.13),(.195,.180,.185))).add(e((0,-.20,g+.045),(.285,.235,.085)),.07)
    Lp.mir(lambda s:kp((s*.10,-.02,.895),(s*.300,-.355,.862),.088,.078),.05).mir(lambda s:kp((s*.29,-.37,.850),(s*.05,-.445,.822),.074,.070),.05)
    Lp.add(e((0,-.175,g+.004),(.455,.405,.032)),.055)
    for i in range(26):        # the edge of the cloth lies in waves
        t=i/26*2*math.pi; r_=1+.035*math.sin(t*5+1)+.02*math.sin(t*9); Lp.add(e((math.sin(t)*.435*r_,-.175-math.cos(t)*.385*r_,g+.004),(.075,.075,.014+.010*(i%2))),.03)
    Lp.keep(plane((0,0,-1),-g),.003)
    x0,x1,y0_,y1_=-.56,.56,-.70+q,.42+q; U_=lambda x,y:((x-x0)/(x1-x0),(y+q-y0_)/(y1_-y0_)); p=Paint('khaan_lap',1024,1024,wh)
    for i in range(9):
        for j in range(9): p.ulzii((i+.5*(j%2))/8.5,(j+.3)/8.5,.075,1,pale,5)
    rg=lambda k_,n_=140:[U_(math.sin(t)*.515*k_*(1+.035*math.sin(t*5+1)),-.175-math.cos(t)*.462*k_*(1+.035*math.sin(t*5+1))) for t in np.linspace(0,2*math.pi,n_)]
    p.line(rg(.925),52,bl); p.line(rg(.868),6,gold); p.line(rg(1.03),42,'#d9cdb9')
    for i in range(54):
        t0=i/54*2*math.pi; dt=2*math.pi/54; P=[]
        for a_,b_ in[(0,0),(0,1),(.8,1),(.8,.3),(.4,.3),(.4,.65)]:
            t=t0+a_*dt; k_=(.899+.052*b_)*(1+.035*math.sin(t*5+1)); P.append(U_(math.sin(t)*.515*k_,-.175-math.cos(t)*.462*k_))
        p.line(P,3.5,'#c9d3de')
    for w,cc in((22,dk),(17,bl),(4,gold)): p.line(p.smooth([U_(-.02,.0),U_(-.05,-.2),U_(-.09,-.36),U_(-.11,-.505)]),w,cc)
    c.mat('lap',tex=p.save()); c.part('lap',sculpt(Lp,(-.58,-.70+q,g-.02),(.58,.42+q,g+.36),.0078),'lap',[],weights=lambda co:{'hips':np.ones(len(co))},uv=lambda V,N:(np.stack([(V[:,0]-x0)/(x1-x0),(V[:,1]-y0_)/(y1_-y0_)],1),False),tris=4200,smooth=1)
    c.mat('lapwisp',hexc('#f3f6fb'),outline=0)
    for i in range(16):
        t=(i+.5)/16*2*math.pi+.1*math.sin(i*3.); d=np.array((math.sin(t),-math.cos(t),0)); o_=np.array((math.sin(t)*.485,-.175-math.cos(t)*.435+q,g+.010)); n_=np.array((math.cos(t),math.sin(t),0))
        for j in(-1,0,1): L_=.075+.03*math.sin(i*2.3+j); c.part('wisp',tube(curve([o_-d*.03+n_*j*.014,o_+d*L_*.5+n_*j*.024+A(0,0,.004),o_+d*L_+n_*(j*.036+.02*math.sin(i*1.7))-A(0,0,.004)],6),lambda t:.0052*(1-t)**.7+.0008,5),'lapwisp',[],weights=lambda co:{'hips':np.ones(len(co))},ao=False)
    import bmesh       # close the seams of the lofts, or the outline shows a line down his back
    for ob in c.parts:
        if ob.name in('skirt','sash','collar','lining'): bm=bmesh.new(); bm.from_mesh(ob.data); bmesh.ops.remove_doubles(bm,verts=bm.verts[:],dist=2e-5); bm.to_mesh(ob.data); bm.free()
    return c

def clean(c,name='khaan'):
    """the lap goes back to its place; drawn fold lines look like dirt on white felt: keep a third of them"""
    me=c.body.data; lap={i for i,m in enumerate(me.materials) if m.name.startswith('lap')}; mv={v for p in me.polygons if p.material_index in lap for v in p.vertices}
    for v in mv: me.vertices[v].co.y-=AWAY
    from PIL import Image
    f=os.path.join(TEX,name+'_mask.png'); r,g,b=Image.open(f).convert('RGB').split(); Image.merge('RGB',(r,g.point(lambda v:int(v*.34)),b)).save(f)

X=lambda **k:k
STANCE=X(hp=(0,0,-.012),h=(0,0,0),c=(0,-1,0),n=(-15,1,0),lh=(.40,-.23,-.50),le=(-.3,1,-.5),rh=(.13,-.20,-.90),re=(-.7,-.7,-.3),lf=(.05,.045,0),rf=(-.02,-.05,0),lfr=(-16,0),rfr=(18,0))
WALK=48; STEP=.25     # frames of one stride, and half a step in leg lengths: js/cine.js moves him by the same amount
def clips(clip):
    S=lambda f,a,b:(lambda t:t*t*(3-2*t))(float(np.clip((f-a)/(b-a),0,1)))
    def br(f,p,T=160,k=1):
        a=math.sin(f/T*2*math.pi); b=math.sin(f/T*2*math.pi-.9); p['hp'][2]+=.004*a*k; p['c'][1]+=1.0*b*k; p['n'][1]-=.7*b*k; p['lh'][2]+=.010*b*k; p['rh'][2]+=.010*b*k
    # standing: weight goes slowly from one foot to the other, the eyes go to the far hill and come back
    def idle(f,p):
        br(f,p); a=f/240*2*math.pi; p['hp'][1]+=.018*math.sin(a); p['c'][2]-=1.2*math.sin(a); p['n'][0]+=9*S(f,70,110)*(1-S(f,160,200)); p['n'][1]-=2*S(f,70,110)*(1-S(f,160,200))
    clip('idle',[(0,{},'l'),(240,{},'l')],240,extra=idle)
    g1=X(rh=(.46,-.16,-.36),re=(-.3,-1,-.5),wR=(.45,.55,.7),wRk=.8,c=(-3,1,0),n=(-17,2,0)); g2=X(rh=(.54,-.30,-.24),re=(-.3,-1,-.5),wR=(.25,.35,.9),wRk=.8,c=(-6,2,0),n=(-12,-1,1)); g3=X(rh=(.40,-.12,-.46),re=(-.3,-1,-.5),wR=(.5,.5,.6),wRk=.8,c=(0,2,0),n=(-16,5,0))
    tk=lambda f,p:(br(f,p),p['n'].__setitem__(1,p['n'][1]+1.7*math.sin(f*2*math.pi/60)*(S(f,0,20)*(1-S(f,215,240)))))
    clip('talk',[(0,{},'l'),(34,g1,'s'),(66,g1,'l'),(96,g2,'s'),(140,g2,'l'),(172,g3,'s'),(200,g3,'l'),(240,{},'s')],240,extra=tk)
    # cross-legged on the ground, hands on the knees
    U=-.905; sit=X(hp=(-.05,0,U),h=(0,-4,0),c=(0,5,0),n=(-15,2,0),lh=(.60,.16,-.66),rh=(.60,-.16,-.66),le=(-.4,1,-.1),re=(-.4,-1,-.1),wL=(.55,-.8,.1),wLk=.7,wR=(.55,.8,.1),wRk=.7,lf=(.33,-.23,.0),rf=(.49,.09,.0),lfr=(80,-20),rfr=(-80,-20),lk=(.1,1.6,.05),rk=(.1,-1.6,.05))
    s_=lambda **k:{**sit,**k}
    clip('sit',[(0,sit,'l'),(160,sit,'l')],160,extra=lambda f,p:br(f,p,80,1.1))
    t1=s_(rh=(.62,-.12,-.30),re=(-.3,-1,-.6),wR=(.35,.5,.8),wRk=.8,n=(-18,3,0),c=(-2,7,0)); t2=s_(rh=(.66,-.28,-.20),re=(-.3,-1,-.6),wR=(.2,.3,.95),wRk=.8,n=(-11,0,1),c=(-4,6,0))
    clip('sit_talk',[(0,sit,'l'),(36,t1,'s'),(76,t1,'l'),(108,t2,'s'),(150,t2,'l'),(200,sit,'s')],200,extra=lambda f,p:(br(f,p,100),p['n'].__setitem__(1,p['n'][1]+1.6*math.sin(f*2*math.pi/50)*(S(f,0,20)*(1-S(f,175,200))))))
    # an open hand goes up, waits, turns a little, and waits: there is no wind
    def feel(h):
        def e(f,p):
            br(f,p,80,.8); q=S(f,h-10,h)*math.sin((f-h)/160*2*math.pi); p['wR'][0]+=.22*q; p['rh'][1]+=.03*q
        return e
    up=X(rh=(.60,-.44,.12),re=(-.1,-.6,-1),wR=(-.35,.9,.05),wRk=1,n=(-22,-6,0),c=(-4,-3,0)); mid=X(rh=(.50,-.20,-.24),re=(-.2,-.8,-.8),wR=(.3,.7,.6),wRk=1,n=(-18,3,0))
    clip('hand',[(0,{},'l'),(30,mid,'s'),(64,{**up,'rh':(.59,-.45,.17)},'s'),(78,up,'s'),(238,up,'l')],238,extra=feel(78),h=78)
    clip('sit_hand',[(0,sit,'l'),(30,{**sit,**mid},'s'),(64,{**sit,**up,'rh':(.59,-.45,.17),'c':(-3,1,0)},'s'),(78,{**sit,**up,'c':(-3,1,0)},'s'),(238,{**sit,**up,'c':(-3,1,0)},'l')],238,extra=feel(78),h=78)
    # he stands with his back to us, and turns: head first, then the shoulders, then two short steps
    import outcome
    def turn(f,p):
        br(f,p); A_=lambda a,b:180*(1-S(f,a,b)); p['n'][0]=0; hd,ch,hi=A_(4,52),A_(14,62),A_(22,68)
        for q in('lh','rh','le','re','wR','wL'): p[q]=outcome.rot(p[q],ch)
        p['h'][0]+=hi; p['c'][0]+=ch; p['n'][0]=hd+(-15 if abs(hd-15)<45 else 0)
        for q,a,b in(('l',26,46),('r',44,66)):
            g=A_(a,b); p[q+'f']=outcome.rot(p[q+'f'],g); p[q+'k']=outcome.rot(p[q+'k'],g); p[q+'fr'][0]+=g; p[q+'f'][2]+=.05*math.sin(math.pi*float(np.clip((f-a)/(b-a),0,1)))
            sg=1 if q=='l' else -1; v=np.array((0,sg*.07/.84,0)); p[q+'f']+=outcome.rot(v,g)-v
    clip('turn',[(0,{},'l'),(90,{},'l')],90,extra=turn)
    nod=X(c=(0,9,0),n=(-15,24,0),rh=(.20,-.12,-.86)); clip('bow',[(0,{},'l'),(34,nod,'s'),(62,nod,'l'),(100,{},'s')],100,extra=br)
    def walk(f,p):
        u=f/WALK
        for q,ph in(('l',0.),('r',.5)):
            t=(u+ph)%1; b=.04 if q=='l' else -.04
            if t<.6: x=STEP*(1-2*t/.6); up_=0
            else: r=(t-.6)/.4; x=-STEP+2*STEP*r*r*(3-2*r); up_=.10*math.sin(math.pi*r)
            p[q+'f'][:]=(x,b,up_); p[q+'fr'][1]=(-10*max(0,x/STEP) if t<.3 else 0)+22*up_/.1*(t<.85)
        a=u*2*math.pi; p['hp'][2]+=.010*math.cos(2*a)-.012; p['hp'][1]+=.014*math.sin(a+.6); p['h'][0]+=4*math.cos(a); p['c'][0]-=4*math.cos(a-.25); p['c'][1]+=2+.8*math.cos(2*a-.6)
        p['rh'][:]=(.10+.16*math.cos(a-.3),-.20,-.90); p['lh'][0]+=.02*math.cos(a)
    clip('walk',[(0,X(lfr=(0,0),rfr=(0,0)),'l'),(WALK,X(lfr=(0,0),rfr=(0,0)),'l')],WALK,extra=walk)
