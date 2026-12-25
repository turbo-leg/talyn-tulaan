"""Салхи, a Mongolian race horse: the model, and everything she does as key poses. The skeleton is solved in stride.py, where the gaits and their
footfalls are written down as well. A move is what a horse really does: she bites, strikes with a forefoot, rears, turns her quarters and kicks."""
import bpy, math, json, os, numpy as np
from kit import *
import outcome, vic, stride as legs
from moves import solve_track, q_from
from stride import BASE, Rig4, settle, foot, stride as gait, S as smo, wave, FAR, WALK, TROT, BACK, RUN
HZ=1.13; HY=.40; CY=-.36

def bones():
    """name -> (head, tail, parent)"""
    B={}; b=lambda n,h,t,p=None:B.__setitem__(n,(h,t,p))
    b('hips',(0,HY,HZ),(0,.10,HZ+.02)); b('spine',(0,.10,HZ+.02),(0,-.14,HZ+.01),'hips'); b('chest',(0,-.14,HZ+.01),(0,-.42,HZ+.04),'spine')
    b('neck',(0,-.42,HZ+.06),(0,-.61,HZ+.29),'chest'); b('neck2',(0,-.61,HZ+.29),(0,-.80,HZ+.50),'neck'); b('head',(0,-.80,HZ+.50),(0,-1.14,HZ+.24),'neck2'); b('jaw',(0,-.86,HZ+.40),(0,-1.08,HZ+.20),'head'); b('dock',(0,.60,HZ+.11),(0,.74,HZ+.06),'hips')
    for s,n in((1,'L'),(-1,'R')):
        b('ear_'+n,(s*.050,-.79,HZ+.585),(s*.062,-.80,HZ+.705),'head'); b('scap_'+n,(s*.10,-.31,HZ+.17),(s*.135,-.36,.80),'chest')      # a horse has no collar bone: the shoulder blade slides on the ribs and is a third of the length of the foreleg
        b('upperarm_'+n,(s*.135,-.36,.80),(s*.13,-.345,.47),'scap_'+n); b('forearm_'+n,(s*.13,-.345,.47),(s*.13,-.35,.13),'upperarm_'+n); b('hand_'+n,(s*.13,-.35,.13),(s*.13,-.38,.060),'forearm_'+n); b('fhoof_'+n,(s*.13,-.38,.060),(s*.13,-.40,.0),'hand_'+n)
        b('thigh_'+n,(s*.13,.42,1.00),(s*.145,.30,.72),'hips'); b('shin_'+n,(s*.145,.30,.72),(s*.135,.53,.46),'thigh_'+n); b('foot_'+n,(s*.135,.53,.46),(s*.13,.49,.13),'shin_'+n); b('past_'+n,(s*.13,.49,.13),(s*.13,.47,.060),'foot_'+n); b('hoof_'+n,(s*.13,.47,.060),(s*.13,.44,.0),'past_'+n)
    return B
def near(co,s,c,r): return np.exp(-(((co-np.array((s*c[0],c[1],c[2])))/np.array(r))**2).sum(1))
def hide(c,co):
    """the body of the horse: nearest bones, and over them the shoulder blades and the thighs move the skin"""
    B=('hips','spine','chest','neck','neck2'); D=[]
    for b in B: a,e=c.seg(b); ab=e-a; t=np.clip((co-a)@ab/(ab@ab),0,1); D.append(np.linalg.norm(co-a-t[:,None]*ab,axis=1)+.004)
    D=np.array(D); w=(D.min(0)/D)**4; w[w<.03]=0; w/=w.sum(0); W=dict(zip(B,w))
    for s,n in((1,'L'),(-1,'R')):
        for k,q in(('scap_'+n,.82*near(co,s,(.20,-.38,1.02),(.17,.17,.26))),('thigh_'+n,.62*near(co,s,(.20,.44,1.00),(.16,.20,.20)))):
            for b in W: W[b]=W[b]*(1-q)
            W[k]=q
    return W

def model():
    from chars import dyn
    c=Char('salkhi'); c.step=1; b=c.bone; J=c.J=dict(hip=.13,knee=.55,hipj=.95,hs=1.0,head=1.60,z=lambda t:HZ+t)
    for n,(h,t,q) in bones().items(): b(n,h,t,q)
    coat,dk,cream='#a55a2a','#1c1210','#efe0c6'
    p=Paint('salkhi_coat',2048,1024,coat); p.rect(0,0,1,.16,'#7d3f1d',.55)
    for i in range(90):
        r=np.random.default_rng(i); p.blob(r.random(),r.random(),.03,.03,'#c27a40',.10,True)
    c.mat('coat',tex=p.save()); c.mat('point',hexc(dk)); c.mat('hoof',hexc('#3a2a20'),gloss=.25); c.mat('mane',hexc('#17100f')); c.mat('cream',hexc(cream)); c.mat('eye',hexc('#120a08'),gloss=.9); c.mat('gold',hexc('#e0a83c'),gloss=.8); c.mat('red',hexc('#c4262e')); c.mat('khadag',hexc('#2f86d8')); c.mat('leather',hexc('#5a2c17')); c.mat('white',hexc('#fbf6ea')); c.mat('gum',hexc('#c4646a'))
    # --- body
    B=S(); B.add(ell((0,.0,HZ-.02),(.255,.47,.275))).add(ell((0,.36,HZ+.0),(.235,.27,.265)),.10).add(ell((0,-.36,HZ-.04),(.225,.23,.29)),.10).add(ell((0,-.50,HZ-.06),(.15,.12,.19)),.08)
    B.add(ell((0,-.22,HZ+.19),(.075,.20,.10)),.09)                                                    # withers
    B.mir(lambda s:ell((s*.10,.46,HZ-.02),(.125,.19,.22)),.06); B.mir(lambda s:ell((s*.125,-.36,HZ-.10),(.09,.13,.20)),.05); B.mir(lambda s:ell((s*.075,-.56,HZ-.10),(.065,.05,.10)),.03)
    B.add(cap((0,-.44,HZ+.04),(0,-.64,HZ+.33),.165,.118),.10).add(cap((0,-.64,HZ+.33),(0,-.82,HZ+.52),.118,.088),.05).add(cap((0,-.50,HZ+.22),(0,-.74,HZ+.50),.09,.075),.05)
    c.part('body',sculpt(B,(-.36,-1.0,HZ-.42),(.36,.78,HZ+.70),.0125),'coat',None,uv=uv_cyl((0,.7,HZ),(0,-.8,HZ),ref=(0,0,1)),tris=6200,smooth=2,cav=True,weights=lambda co:hide(c,co))
    # --- head
    hp=lambda x,y,z:(x,-.80+y,HZ+.50+z); H=S()
    H.add(ell(hp(0,-.015,.0),(.088,.125,.105))).add(cap(hp(0,-.06,-.02),hp(0,-.27,-.18),.080,.054),.05).add(ell(hp(0,-.31,-.215),(.058,.066,.056)),.03).mir(lambda s:ell(hp(s*.045,-.03,-.05),(.05,.095,.095)),.03)
    H.mir(lambda s:cap(hp(s*.045,-.10,.035),hp(s*.040,-.24,-.10),.022,.014),.02); H.mir(lambda s:ell(hp(s*.066,-.105,.012),(.030,.034,.028)),.012); H.mir(lambda s:ell(hp(s*.042,-.345,-.195),(.014,.014,.019)),.010,'cut'); H.mir(lambda s:cap(hp(s*.040,-.34,-.176),hp(s*.030,-.358,-.205),.012,.010),.012)
    cut=plane((0,.62,-.78),float(np.dot(np.array(hp(0,-.22,-.215)),(0,.62,-.78))))        # below this plane it is the jaw
    up=S(); up.ops=list(H.ops); up.keep(cut,.004); c.part('head',sculpt(up,hp(-.13,-.42,-.32),hp(.13,.16,.14),.0065),'coat',['neck','head'],uv=uv_planar(-.6,.6,HZ-.1,HZ+.9),tris=3600,smooth=1,cav=True,weights=lambda co:{'head':(t:=np.clip((-co[:,1]-.72)/.08,0,1)),'neck2':1-t})
    j=S().add(cap(hp(0,-.075,-.125),hp(0,-.265,-.262),.050,.034)).add(ell(hp(0,-.29,-.272),(.036,.036,.022)),.02); c.part('jawm',sculpt(j,hp(-.1,-.38,-.36),hp(.1,.06,-.02),.0065),'coat',['jaw'],uv=uv_planar(-.6,.6,HZ-.1,HZ+.9),tris=900,smooth=1)
    c.part('muzzle',sculpt(S().add(ell(hp(0,-.325,-.218),(.060,.052,.058))).keep(cut,.004),hp(-.09,-.42,-.32),hp(.09,-.2,-.1),.0065),'point',['head'],tris=700,smooth=1)
    c.part('gum',sculpt(S().add(box(hp(0,-.29,-.243),(.036,.05,.012),.008,rotm(rx=-38))),hp(-.06,-.38,-.31),hp(.06,-.2,-.18),.006),'gum',['jaw'],tris=160)
    for i in range(6): x=(i-2.5)*.0115; q=hp(x,-.338,-.236); c.part('t%d'%i,sculpt(S().add(box(q,(.0052,.009,.013),.003,rotm(rx=-30))),np.array(q)-.03,np.array(q)+.03,.0045),'white',['head'],tris=60)
    for s in(1,-1):
        c.part('eye',sculpt(S().add(ell(hp(s*.079,-.112,.010),(.018,.026,.022))),hp(s*.079-.04,-.16,-.03),hp(s*.079+.04,-.06,.05),.005),'eye',['head'],tris=260,smooth=1)
        c.part('glint',sculpt(S().add(ell(hp(s*.0965,-.122,.018),(.004,.007,.006))),hp(s*.0965-.02,-.14,.0),hp(s*.0965+.02,-.10,.04),.0032),'white',['head'],tris=60)
        c.part('lid',tube(curve([hp(s*.082,-.143,.012),hp(s*.094,-.118,.036),hp(s*.088,-.078,.028)],8),.0075,6),'point',['head'])
        E=S().add(cap(hp(s*.047,.02,.09),hp(s*.062,.0,.205),.031,.006)).cut(cap(hp(s*.056,-.032,.10),hp(s*.066,-.02,.20),.021,.004),.006); c.part('ear',sculpt(E,hp(s*.055-.06,-.07,.04),hp(s*.055+.06,.08,.24),.006),'coat',None,uv=uv_planar(-.6,.6,HZ-.1,HZ+.9),tris=420,smooth=1,weights=lambda co,n='L' if s>0 else 'R':(lambda k:{'head':1-k,'ear_'+n:k})(np.clip((co[:,2]-HZ-.585)/.035,0,1)))
    bz=drape(H,[hp(0,-1.2,z) for z in(.03,-.0,-.05,-.10,-.14)],t=.002); c.part('blaze',ribbon(list(bz),lambda t:.030-.012*t,.004),'cream',['head'])
    # --- legs
    for s,n in((1,'L'),(-1,'R')):
        F=S().add(cap((s*.135,-.36,.86),(s*.13,-.35,.50),.088,.049)).add(ell((s*.145,-.355,.76),(.062,.082,.13)),.04).add(ell((s*.13,-.352,.47),(.047,.051,.055)),.02).add(cap((s*.13,-.345,.45),(s*.13,-.35,.17),.034,.030),.02).add(ell((s*.13,-.352,.135),(.034,.037,.036)),.02)
        wf=lambda co,n=n:(lambda t,k,m:{'scap_'+n:1-t,'upperarm_'+n:t*(1-k),'forearm_'+n:t*k*(1-m),'hand_'+n:t*k*m})(np.clip((.90-co[:,2])/.18,0,1),np.clip((.50-co[:,2])/.07,0,1),np.clip((.145-co[:,2])/.04,0,1))
        c.part('fore',sculpt(F,(s*.14-.14,-.52,.09),(s*.14+.14,-.18,.98),.0095),'coat',None,uv=uv_cyl((s*.13,-.35,0),(s*.13,-.35,1.2)),tris=1500,smooth=1,cav=True,weights=wf)
        c.part('sock',loft([((s*.13,-.349,.30),.034,.036),((s*.13,-.35,.17),.0335,.034),((s*.13,-.352,.13),.0405,.043),((s*.13,-.372,.075),.037,.040)],20),'point' if n=='R' else 'cream',None,weights=lambda co,n=n:(lambda k:{'forearm_'+n:1-k,'hand_'+n:k})(np.clip((.14-co[:,2])/.04,0,1)))
        c.part('hoof',loft([((s*.13,-.375,.075),.041,.045),((s*.13,-.388,.035),.048,.054),((s*.13,-.396,.0),.054,.061)],22,closed=(True,True),lip=0),'hoof',['fhoof_'+n])
        G=S().add(cap((s*.13,.44,1.04),(s*.148,.31,.74),.135,.092)).add(ell((s*.145,.47,.88),(.085,.12,.17)),.05).add(cap((s*.148,.31,.74),(s*.135,.525,.47),.076,.041),.05).add(ell((s*.135,.545,.47),(.038,.050,.062)),.02).add(cap((s*.135,.53,.44),(s*.13,.495,.17),.036,.032),.02).add(ell((s*.13,.49,.135),(.036,.039,.038)),.02)
        wh=lambda co,n=n:(lambda t,k,m,q:{'hips':1-t,'thigh_'+n:t*(1-k),'shin_'+n:t*k*(1-m),'foot_'+n:t*k*m*(1-q),'past_'+n:t*k*m*q})(np.clip((1.08-co[:,2])/.18,0,1),np.clip((.79-co[:,2])/.13,0,1),np.clip((.50-co[:,2])/.06,0,1),np.clip((.145-co[:,2])/.04,0,1))
        c.part('hind',sculpt(G,(s*.14-.18,.12,.09),(s*.14+.18,.72,1.24),.0095),'coat',None,uv=uv_cyl((s*.13,.45,0),(s*.13,.45,1.3)),tris=1900,smooth=1,cav=True,weights=wh)
        c.part('sock',loft([((s*.132,.512,.31),.036,.039),((s*.13,.495,.17),.0355,.037),((s*.13,.489,.13),.0425,.046),((s*.13,.468,.075),.039,.043)],20),'cream' if n=='R' else 'point',None,weights=lambda co,n=n:(lambda k:{'foot_'+n:1-k,'past_'+n:k})(np.clip((.14-co[:,2])/.04,0,1)))
        c.part('hoof',loft([((s*.13,.466,.075),.042,.047),((s*.13,.452,.035),.049,.056),((s*.13,.444,.0),.055,.063)],22,closed=(True,True),lip=0),'hoof',['hoof_'+n])
    # --- mane: a stiff crest that falls to her left, in moving locks; the forelock is tied up for the race
    crest=curve([(0,-.24,HZ+.27),(0,-.46,HZ+.36),(0,-.62,HZ+.50),(0,-.74,HZ+.62),(0,-.83,HZ+.65)],14)
    c.part('crest',tube(crest,lambda t:.030+.012*math.sin(t*3.1),10),'mane',['chest','neck','neck2'],p=4)
    for i in range(7):
        t=.10+i*.135; q=np.array(crest[int(t*14)]); s=-1; L=.24+.05*math.sin(i*2.1); P=[q+A(0,0,.02),q+A(s*.085,.01,-.03),q+A(s*.125,.03,-.03-L*.55),q+A(s*.13,.05,-.03-L)]; par='neck2' if t>.6 else 'neck' if t>.3 else 'chest'; bn=dyn(c,f'lock{i}',par,[P[0],P[2],P[3]])
        c.part('lock',tube(curve(P,9),lambda u:.034*(1-u)**.7+.006,8,flat=1.7),'mane',[par]+bn,p=4)
    fk=[hp(0,-.0,.10),hp(0,-.03,.16),hp(0,-.02,.22)]; c.part('fore_tie',tube(curve(fk,6),lambda t:.026-.010*t,9),'mane',['head']); c.part('fore_rib',tube([hp(0,-.022,.13),hp(0,-.028,.155)],.030,12),'red',['head']); c.part('fore_top',sculpt(S().add(ell(hp(0,-.015,.235),(.034,.034,.026))),hp(-.05,-.07,.19),hp(.05,.04,.28),.007),'mane',['head'],tris=260)
    # --- tail, wrapped at the root
    T=[(0,.62,HZ+.10),(0,.74,HZ+.06),(0,.80,HZ-.14),(0,.82,HZ-.40),(0,.84,HZ-.66)]; bn=dyn(c,'tail','dock',T); c.part('tail',tube(curve(T,18),lambda t:.030+.055*math.sin(min(1,t*1.25)*math.pi)*.9*(1-.35*t)+.002,12),'mane',bn,p=4); c.part('wrap',tube(curve(T[:3],8)[:5],lambda t:.044,12),'red',['dock',bn[0]],p=4)
    # --- tack: blue khadag round the neck, bridle, race saddle
    kd=[((0,-.43,HZ+.17),.150,.205,(0,-.62,.78)),((0,-.475,HZ+.225),.148,.200,(0,-.62,.78))]; c.part('khadag',loft(kd,36,ref=(0,-1,0)),'khadag',['chest','neck'],p=3)
    P=[(0.02,-.62,HZ+.02),(.03,-.665,HZ-.12),(.03,-.67,HZ-.28),(.035,-.66,HZ-.42)]; bn=dyn(c,'sash0','chest',P); c.part('ends',ribbon(curve(P,9),lambda t:.06+.03*t,.006),'khadag',bn,p=4)
    P=[(-.02,-.62,HZ+.02),(-.035,-.66,HZ-.10),(-.045,-.665,HZ-.22),(-.05,-.655,HZ-.32)]; bn=dyn(c,'sash1','chest',P); c.part('ends',ribbon(curve(P,9),lambda t:.05+.03*t,.006),'khadag',bn,p=4)
    def ringh(y0,z0,y1,z1,r,rr,m): c.part('bridle',tube([np.array(hp(math.sin(a)*r*.98,(y0+y1)/2+(y1-y0)/2*math.cos(a),(z0+z1)/2+(z1-z0)/2*math.cos(a))) for a in np.linspace(0,2*math.pi,25)],rr,7,closed=(False,False)),m,['head'])
    ringh(-.255,-.078,-.165,-.215,.071,.0085,'red'); ringh(-.055,.092,-.02,-.150,.098,.0085,'red')
    for s in(1,-1): c.part('bridle',tube(curve([hp(s*.092,-.035,.0),hp(s*.090,-.13,-.075),hp(s*.074,-.21,-.145)],8),.0085,7),'red',['head']); c.part('disc',sculpt(S().add(ell(hp(s*.092,-.035,.0),(.012,.022,.022))),hp(s*.092-.03,-.075,-.04),hp(s*.092+.03,.005,.04),.005),'gold',['head'],tris=160)
    pd=[((0,.15,HZ+.0),.270,.292),((0,.13,HZ+.0),.276,.299),((0,-.13,HZ+.0),.273,.299),((0,-.15,HZ+.0),.266,.292)]; g=loft([(a,b_,c_,(0,-1,0)) for a,b_,c_ in pd],48,ref=(0,0,1)); V=g[0]; keep=[f for f in g[1] if min(V[i][2] for i in f)>HZ-.13]
    p=Paint('salkhi_pad',1024,512,'#a3222a'); p.rect(0,0,1,.10,'#e0a83c'); p.rect(0,.90,1,.10,'#e0a83c'); p.meander(0,1,.2,.18,18,'#f3d27a',6); p.meander(0,1,.62,.18,18,'#f3d27a',6); c.mat('pad',tex=p.save()); c.part('pad',(V,keep,g[2]),'pad',['spine','chest','hips'],p=3)
    sd=S().add(ell((0,.0,HZ+.300),(.135,.150,.040))).add(cap((0,-.120,HZ+.30),(0,-.150,HZ+.395),.050,.026),.03).add(cap((-.06,.13,HZ+.30),(.06,.13,HZ+.30),.045),.03).add(cap((0,.135,HZ+.30),(0,.165,HZ+.365),.070,.040),.03); c.part('saddle',sculpt(sd,(-.2,-.25,HZ+.22),(.2,.25,HZ+.45),.0085),'leather',['spine'],tris=900,smooth=1); c.part('pom',sculpt(S().add(ell((0,-.153,HZ+.408),(.022,.022,.018))),(-.04,-.19,HZ+.37),(.04,-.11,HZ+.45),.006),'gold',['spine'],tris=160)
    return c

EARS=dict(el=(24,78),er=(24,78)); HALF=dict(el=(30,40),er=(30,40))
ease=lambda *k:lambda f:float(np.interp(f,[q[0] for q in k],[q[1] for q in k]))
def bump(f,a,b): return math.sin(math.pi*(f-a)/(b-a))**2 if a<f<b else 0.
def add(p,**k):
    for q,v in k.items(): p[q]=p[q]+np.array(v,float)
def put(p,f,X,**legs):
    """hooves by plan: k=dict(plan=[...],lift=,fold=) or a bare list; see stride.py"""
    for k,q in legs.items():
        q=q if isinstance(q,dict) else dict(plan=q); o,a,s=foot(f,q['plan'],X,q.get('lift',.12),q.get('fold',60),q.get('off',34),q.get('on',-6),float(p['yaw']) if X else 0.,**{i:q[i] for i in('ka','kb','early') if i in q}) if X else foot(f,q['plan'],lambda x:0.,q.get('lift',.12),q.get('fold',60),q.get('off',34),q.get('on',-6),0.)
        p[k]=p[k]+o; p[k+'a']=p[k+'a']+a; p[k+'s']=np.maximum(p[k+'s'],s)

def gallop(f,p,T=24,v=.105,k=1.,duty=.32):
    """right lead. Hinds, then fores, then the one flight with everything folded under her: the back is round there and long when the forehand stands"""
    t=(f/T)%1; q={**p}
    gait(f,q,T,v,RUN,dict(f=duty-.01,h=duty+.01),dict(f=.27,h=.20),dict(f=98,h=72),dict(f=-.075,h=.08),off=46,ka=.42,kb=.42,early=.36)
    add(q,b=(2*wave(t,.10),1+2*wave(t,.50)-5*wave(t,.92),1.5*wave(t,.3)),c=(-1.5*wave(t,.10),1+9*wave(t,.90),0),hp=(.02*wave(t,.30),0,-.02+.035*wave(t,.93)),n=(0,17+5*wave(t,.62),0),m=(0,5+3*wave(t,.66),0),d=(0,-16-7*wave(t,.64),0),tl=(5*wave(t,.4),40+9*wave(t,.75)),el=(12,50),er=(12,50))
    for i in p: p[i]=p[i]*(1-k)+q[i]*k
def trot(f,p,T=42,v=.0476,k=1.):
    """two beats and a short flight after each; the back swings, the head hardly moves"""
    t=(f/T)%1; q={**p}
    gait(f,q,T,v,TROT,dict(f=.40,h=.41),dict(f=.17,h=.13),dict(f=84,h=62),dict(f=-.05,h=.03),off=38,ka=.5,kb=.45,early=.42)
    add(q,b=(2*wave(t,0),-1+1.2*wave(2*t,.30),2.0*wave(t,.20)),c=(-3.5*wave(t,0),1.5,-1.5*wave(t,.2)),hp=(0,.008*wave(t,.2),.004+.026*wave(2*t,-.09)),n=(1.5*wave(t,.5),-2+1.5*wave(2*t,.35),0),m=(0,3,0),d=(0,4+1.5*wave(2*t,.45),0),tl=(6*wave(t,.3),20+4*wave(2*t,.2)))
    for i in p: p[i]=p[i]*(1-k)+q[i]*k
def walk(f,p,T=38,v=.04):
    t=(f/T)%1
    gait(f,p,T,v,WALK,dict(f=.58,h=.60),dict(f=.085,h=.065),dict(f=54,h=42),dict(f=-.07,h=.02),off=30,ka=.5,kb=.45)
    # croup: lowest .06 after a hind foot lands; withers lowest as a forefoot lands; head lowest when a foreleg stands upright (.25+.47*.6=.53) and highest as the next one lands
    add(p,b=(4.5*wave(t,.0),0,2.6*wave(t,.31)),c=(-4.5*wave(t,.0)+3.5*wave(t,.25),0,-1.6*wave(t,.31)),hp=(0,.014*wave(t,.31),0),n=(-2.5*wave(t,.25),5+4.5*wave(2*t,.53*2),1.2*wave(t,.6)),m=(-1.5*wave(t,.3),2+3*wave(2*t,.55*2),0),d=(0,-3-2.5*wave(2*t,.58*2),0),tl=(5*wave(t,.45),4+2*wave(2*t,.1)),el=(6+4*wave(2*t,.7),6),er=(6+4*wave(2*t,.8),10))
def back(f,p,T=32,v=-.0312):
    t=(f/T)%1
    gait(f,p,T,v,BACK,dict(f=.56,h=.58),dict(f=.075,h=.06),dict(f=30,h=26),dict(f=-.02,h=.06),off=10,on=14,ka=.4,kb=.4,early=.5)
    add(p,b=(2.5*wave(t,.5),-3.5,2*wave(t,.29)),c=(-3*wave(t,.5),-1,-1*wave(t,.29)),hp=(-.03,.010*wave(t,.29),-.03),n=(0,9+1.5*wave(2*t,.3),0),m=(0,8,0),d=(0,20+2*wave(2*t,.4),0),tl=(4*wave(t,.3),-6),el=(26,44),er=(26,44))

def clips():
    X=lambda **k:k; C={}; FD={}; pi2=2*math.pi
    def clip(n,keys,total,fd=None,extra=None,h=None): C[n]=(keys,total,extra); FD[n]=dict(n=total,**({'s':fd[0],'a':fd[1]} if fd else {}),**({'h':h} if h else {}))
    # ---- standing. Eight seconds and nothing twice: breath, each ear on its own, the tail, one paw at the ground, a hind leg at rest, a shiver, a snort
    def idle(f,p):
        a=f/480*pi2; add(p,hp=(0,0,.004*math.sin(a*5)),c=(0,.7*math.sin(a*5),0),n=(5*math.sin(a+.4)-3*math.sin(a*2),1.6*math.sin(a*5-.7)+1.5*math.sin(a*3),0),m=(3*math.sin(a+.2),1.5*math.sin(a*3-.6),0),d=(0,1.2*math.sin(a*5-1.2),2*math.sin(a*2)),tl=(3*math.sin(a*3),0))
        for t0,e,w,bk in((14,'el',26,34),(44,'er',34,10),(78,'el',10,46),(150,'er',30,52),(176,'el',34,0),(214,'er',26,40),(222,'el',20,50),(268,'er',36,16),(312,'el',30,40),(398,'er',28,44),(404,'el',30,30),(444,'er',34,0)): q=bump(f,t0,t0+20); p[e]=p[e]+np.array((w*q,bk*q))
        for t0,w in((56,34),(74,-30),(238,-36),(256,30),(420,32)): p['tl'][0]+=w*bump(f,t0,t0+24); p['tl'][1]+=9*bump(f,t0,t0+24)
        # paws the ground: the foot comes up folded, reaches out, and is dragged back through the grass, twice
        put(p,f,None,fr=dict(plan=[(-FAR,104,0),(118,132,.0),(144,158,.0),(172,FAR,0)],lift=.0,fold=0,off=0,on=0)); q=smo(f,100,110)*(1-smo(f,160,174))
        for t0 in(104,130):
            u=(f-t0)/28
            if 0<u<1: r=np.interp(u,(0,.22,.48,.60,1),(0,.02,.25,.24,0)) if t0==130 else np.interp(u,(0,.22,.48,.60,1),(0,.02,.25,.24,0)); z=np.interp(u,(0,.10,.26,.46,.56,1),(0,.07,.17,.06,0,0)); p['fr']=p['fr']+np.array((r,0,z)); p['fra']=p['fra']+np.interp(u,(0,.12,.28,.48,.56,.8,1),(0,40,62,4,8,30,0))
        add(p,hp=(-.01*q,.022*q,0),b=(0,0,-1.5*q),n=(0,8*q,0),m=(0,3*q,0))
        # her weight goes over to the left, and the right hind stands on its toe
        q=smo(f,196,222)*(1-smo(f,384,404)); u=bump(f,198,226)+bump(f,380,406); add(p,hp=(-.012*q,.030*q,-.012*q),b=(-1.5*q,0,4.5*q),c=(1.5*q,0,-3.5*q),hr=(.085*q,0,.030*u),n=(0,5*q,0)); p['hra']=p['hra']+40*q+10*u; p['hrs']=p['hrs']-.0
        q=smo(f,290,294)*(1-smo(f,306,318)); add(p,c=(0,0,1.3*q*math.sin(f*1.65)),b=(0,0,.5*q*math.sin(f*1.65+1)),n=(0,0,1.2*q*math.sin(f*1.65-1)))          # a fly
        q=bump(f,336,352); u=bump(f,346,372); add(p,n=(0,-6*q+8*u,0),m=(0,5*u,0),d=(0,-8*q+15*u,5*u*math.sin(f*.9)),c=(0,-1.5*q+1*u,0)); p['j']=p['j']+7*u*(.6+.4*math.sin(f*1.4))         # snorts
    base=X(n=(-6,0,0),m=(-3,0,0),d=(-2,2,0),**{k+'s':.35 for k in legs.LEGS})
    clip('idle',[(0,base,'l'),(480,base,'l')],480,extra=idle)
    clip('walkF',[(0,X(yaw=8),'l'),(38,X(yaw=8),'l')],38,extra=walk); clip('walkB',[(0,X(yaw=10),'l'),(32,X(yaw=10),'l')],32,extra=back)
    clip('trot',[(0,X(yaw=3),'l'),(42,X(yaw=3),'l')],42,extra=trot); clip('gallop',[(0,X(yaw=2),'l'),(48,X(yaw=2),'l')],48,extra=gallop)
    # ---- one bound forward and one back. The engine carries her: 2.26 m in 20 frames (js/sim.js), fast at first
    far=lambda f,n:.2375*(f-f*(f+1)/(2*n)); XF=lambda f:far(max(0,min(f,19)),20); XB=lambda f:-far(max(0,min(f,21)),22)
    ex=XF(20); G=lambda **k:k
    def dash(f,p):
        put(p,f,XF,hl=G(plan=[(-FAR,1.0,0),(11.5,15,1.86),(18.5,FAR,ex)],lift=.20,fold=70,off=48),hr=G(plan=[(-FAR,1.8,0),(12.8,FAR,ex)],lift=.22,fold=74,off=48),fl=G(plan=[(-FAR,.4,0),(8.2,12.2,1.92),(16.5,FAR,ex)],lift=.26,fold=92,off=40),fr=G(plan=[(-FAR,.2,0),(10.9,FAR,ex)],lift=.26,fold=92,off=40))
    clip('dashF',[(0,X(yaw=14),'l'),(2,X(yaw=6,hp=(-.06,0,-.05),b=(0,-9,0),c=(0,-4,0),n=(0,-6,0),tl=(0,20),**HALF),'o'),(6,X(yaw=4,hp=(.0,0,.02),b=(0,-3,0),c=(0,5,0),n=(0,20,0),m=(0,4,0),d=(0,-18,0),tl=(0,40),**HALF),'s'),(11,X(yaw=4,hp=(.03,0,-.04),b=(0,7,0),c=(0,2,0),n=(0,16,0),d=(0,-12,0),tl=(0,34),**HALF),'s'),(15,X(yaw=8,hp=(-.02,0,-.05),b=(0,-3,0),n=(0,-6,0),d=(0,6,0),tl=(0,12)),'s'),(20,X(yaw=16),'s')],20,extra=dash)
    bx=XB(22)
    def spring(f,p):
        put(p,f,XB,fl=G(plan=[(-FAR,1.6,0),(12.4,16.2,-2.20),(20.6,FAR,bx)],lift=.17,fold=40,off=6,on=10,early=.5),fr=G(plan=[(-FAR,.8,0),(15.4,FAR,bx)],lift=.24,fold=58,off=6,on=10,early=.5),hl=G(plan=[(-FAR,.5,0),(7.4,11.0,-1.62),(14.8,FAR,bx)],lift=.10,fold=30,off=8,on=12,early=.5),hr=G(plan=[(-FAR,1.2,0),(8.6,12.4,-1.80),(16.4,FAR,bx)],lift=.11,fold=32,off=8,on=12,early=.5))
    clip('dashB',[(0,X(yaw=16),'l'),(3,X(yaw=12,hp=(-.04,0,-.06),b=(0,-10,0),c=(0,-5,0),n=(0,-12,0),d=(0,14,0),tl=(0,-8),**HALF),'o'),(9,X(yaw=12,hp=(-.03,0,-.10),b=(0,-13,0),c=(0,-4,0),n=(0,-8,0),m=(0,4,0),d=(0,20,0),tl=(0,-10),**HALF),'s'),(15,X(yaw=15,hp=(-.02,0,-.04),b=(0,-2,0),n=(0,4,0),d=(0,8,0),**HALF),'s'),(22,{},'s')],22,extra=spring)
    # ---- down: she cannot squat. The forelegs go out in front, straight, and the chest sinks between them, the way a herding horse faces a cow
    cr=X(hp=(-.05,0,-.13),b=(0,5,0),c=(0,6,0),n=(0,30,0),m=(0,4,0),d=(0,-14,0),fl=(.44,.05,0),fr=(.36,-.05,0),hl=(.10,.04,0),hr=(.22,-.04,0),fls=.5,frs=.5,hls=.6,hrs=.6,tl=(0,-4),**HALF)
    c_=lambda **k:{**cr,**k}
    clip('crouch',[(0,{},'l'),(6,cr,'o'),(60,cr,'l')],60,extra=lambda f,p:(add(p,n=(4*math.sin((f-6)/54*pi2),2.5*math.sin((f-6)/27*pi2),0),d=(0,-1.5*math.sin((f-6)/27*pi2-.6),0),hp=(0,.012*math.sin((f-6)/54*pi2),0),tl=(10*math.sin((f-6)/54*pi2),0)),p['el'].__setitem__(1,p['el'][1]+30*bump(f,20,38)),p['er'].__setitem__(1,p['er'][1]-30*bump(f,34,54))) if f>6 else None)
    # ---- jump: sits on the hocks, the forehand comes up first, over the top the back is round and the knees are tight, and she lands in front first
    al=X(flg=1,frg=1,hlg=1,hrg=1)
    top=X(hp=(0,0,.03),b=(0,3,0),c=(0,5,0),n=(0,14,0),m=(0,8,0),d=(0,-2,0),fl=(.22,0,.40),fr=(.17,0,.36),fla=74,fra=70,hl=(-.16,0,.30),hr=(-.08,0,.34),hla=46,hra=42,tl=(0,34),**al); tk=top
    up_=X(hp=(-.02,0,-.02),b=(0,-27,0),c=(0,-5,0),n=(0,4,0),d=(0,6,0),flg=1,frg=1,fl=(.20,0,.34),fr=(.14,0,.30),fla=70,fra=66,tl=(0,16))
    clip('jump',[(0,X(hp=(-.05,0,-.08),b=(0,-3,0),n=(0,-6,0),hl=(.10,0,0),hr=(.14,0,0)),'l'),(4,{**up_,'hl':(-.02,0,0),'hr':(.02,0,0),'hla':12,'hra':12,'hls':1,'hrs':1},'o'),(9,{**up_,'b':(0,-24,0),'hlg':1,'hrg':1,'hl':(-.30,0,.02),'hr':(-.24,0,.05),'hla':50,'hra':50,'fl':(.24,0,.42),'fr':(.18,0,.38),'fla':84,'fra':80},'s'),(21,top,'s'),(32,X(hp=(0,0,.02),b=(0,19,0),c=(0,1,0),n=(0,-12,0),d=(0,-4,0),fl=(.20,0,.06),fr=(.10,0,.10),fla=4,fra=16,hl=(-.10,0,.30),hr=(-.02,0,.34),hla=40,hra=40,tl=(0,36),**al),'s'),(40,X(hp=(0,0,.0),b=(0,16,0),c=(0,1,0),n=(0,-14,0),d=(0,-2,0),fl=(.20,0,.0),fr=(.10,0,.03),fla=-6,fra=0,hl=(.02,0,.24),hr=(.08,0,.28),hla=30,hra=30,tl=(0,30),**al),'s'),(46,X(hp=(0,0,-.03),b=(0,8,0),n=(0,-6,0)),'s')],46)
    clip('land',[(0,X(hp=(.02,0,-.03),b=(0,15,0),c=(0,1,0),n=(0,-14,0),fl=(.14,0,0),fr=(.05,0,0),fls=1,frs=1,hl=(.10,0,.20),hr=(.18,0,.24),hla=26,hra=26,tl=(0,26)),'l'),(4,X(hp=(-.01,0,-.09),b=(0,3,0),c=(0,3,0),n=(0,12,0),d=(0,-4,0),fl=(.12,0,0),fr=(.03,0,0),fls=1,frs=1,hl=(.18,0,0),hr=(.26,0,.0),hls=1,hrs=1,tl=(0,10)),'s'),(12,{},'s')],12)
    # turns round: rolls back over her hocks, the forehand swings through the air. In the mirror of the new side she starts at 160 degrees
    clip('turn',[(0,X(yaw=160),'l'),(4,X(yaw=138,hp=(-.10,0,-.11),b=(0,-12,3),c=(-8,-4,0),n=(-16,-6,0),m=(-8,0,0),d=(-6,8,0),fl=(.10,.04,.10),fr=(.14,.0,.14),fla=44,fra=54,hl=(.16,.02,0),hr=(.20,-.02,0),hls=1,hrs=1,**HALF),'o'),(9,X(yaw=74,hp=(-.09,0,-.10),b=(0,-15,3),c=(-8,-3,0),n=(-14,0,0),m=(-6,2,0),d=(-4,8,0),fl=(.14,.02,.20),fr=(.12,0,.16),fla=66,fra=58,hl=(.14,.02,.05),hr=(.16,-.02,0),hla=24,hrs=1,**HALF),'l'),(13,X(yaw=30,hp=(-.03,0,-.07),b=(0,1,0),n=(-4,8,0),fl=(.14,0,0),fr=(.06,0,.05),fls=1,fra=30,hl=(.08,0,0),hr=(.10,0,.05),hra=22,hls=1,**HALF),'s'),(18,{},'s')],18)
    # ---- guard: head up and out of the way, neck bent, one foreleg ready
    bk=X(yaw=26,hp=(-.10,0,-.05),b=(0,-5,0),c=(0,-4,-3),n=(14,-20,4),m=(8,6,0),d=(4,30,4),fl=(.10,.02,.0),fr=(.02,0,.24),fra=74,hl=(.10,.03,0),hr=(.02,-.02,0),fls=.8,hls=.9,hrs=.9,tl=(0,-10),**EARS)
    shake=lambda f,p:add(p,hp=(.004*math.sin(f*.5),0,0),fr=(0,0,.012*math.sin(f*.42)),n=(0,1.2*math.sin(f*.42),0)) if f>4 else None
    clip('block',[(0,{},'l'),(4,bk,'o'),(30,bk,'l')],30,extra=shake); bc=c_(hp=(-.10,0,-.15),n=(16,4,4),m=(6,10,0),d=(4,30,4),fr=(.12,0,.16),fra=70,fl=(.36,.03,0),**EARS); clip('blockC',[(0,cr,'l'),(4,bc,'o'),(30,bc,'l')],30,extra=shake)
    # ---- hit: the head is thrown, and four hooves look for the ground
    def scramble(f,p,k=1.):
        for q,a,b,x,z in(('fl',1,8,-.09,.10),('hr',3,10,-.10,.08),('fr',6,14,-.08,.09),('hl',9,17,-.07,.07)): u=smo(f,a,b)*(1-smo(f,15,23)); w=bump(f,a,b)+.6*bump(f,14+(a%4),23); p[q]=p[q]+np.array((x*u*k,0,z*w*k)); p[q+'a']=p[q+'a']+34*w*k
    clip('hitH',[(0,{},'l'),(3,X(hp=(-.10,0,-.05),b=(3,-8,-3),c=(6,-7,5),n=(24,-26,10),m=(12,-10,6),d=(12,-14,10),j=20,tl=(10,16),**EARS),'o'),(9,X(hp=(-.13,0,-.07),b=(2,-4,-2),c=(2,2,2),n=(10,2,2),m=(4,2,0),d=(4,6,0),j=10,**EARS),'s'),(15,X(hp=(-.05,0,-.04),b=(0,0,0),n=(-4,6,0),d=(0,4,0),j=3,**HALF),'s'),(24,{},'s')],24,extra=scramble)
    clip('hitL',[(0,{},'l'),(3,X(hp=(-.12,0,-.09),b=(0,-2,3),c=(0,10,-4),n=(-6,24,-6),m=(0,14,0),d=(0,20,0),j=14,tl=(0,-12),**EARS),'o'),(9,X(hp=(-.12,0,-.08),b=(0,1,1),c=(0,7,0),n=(0,14,0),m=(0,6,0),d=(0,4,0),j=8,**EARS),'s'),(16,X(hp=(-.04,0,-.03),n=(0,-5,0),j=2,**HALF),'s'),(24,{},'s')],24,extra=scramble)
    clip('hitC',[(0,cr,'l'),(3,c_(hp=(-.14,0,-.15),c=(4,4,4),n=(20,10,10),m=(8,-8,0),d=(6,-20,0),j=16,**EARS),'o'),(10,c_(hp=(-.13,0,-.16),n=(6,28,2),j=8,**EARS),'s'),(22,cr,'s')],22,extra=lambda f,p:scramble(f,p,.55))
    air=X(hp=(0,0,-.10),b=(0,-46,-12),c=(0,-6,-6),n=(8,-10,-8),m=(4,-6,0),d=(0,-14,0),j=20,fl=(.24,0,.22),fr=(.04,0,.40),fla=40,fra=70,hl=(.14,0,.14),hr=(-.10,0,.24),hla=20,hra=50,tl=(0,26),**al,**EARS)
    lie=X(hp=(0,0,-.88),b=(0,0,-82),c=(0,2,-2),n=(0,5,0),m=(0,2,0),d=(0,8,0),j=5,yaw=14,fl=(.13,0,.12),fr=(.02,0,.05),fla=46,fra=30,hl=(.12,0,.14),hr=(-.02,0,.07),hla=20,hra=12,tl=(0,-8),el=(20,30),er=(20,40),**al)
    def flail(a,b,w=1.):
        def ex(f,p):
            q=w*smo(f,a,a+4)*(1-smo(f,b-5,b))
            for k,o,r in(('fl',0,.10),('fr',2.4,.12),('hl',4.0,.09),('hr',1.2,.10)): p[k]=p[k]+np.array((r*math.sin(f*.42+o),0,.8*r*math.cos(f*.42+o)))*q; p[k+'a']=p[k+'a']+22*q*math.sin(f*.42+o-1)
        return ex
    clip('launch',[(0,X(hp=(-.05,0,.02),b=(0,-14,-4),n=(10,-20,-6),m=(4,-8,0),j=16,fl=(.10,0,.16),fr=(.06,0,.10),hl=(-.10,0,.0),hr=(-.06,0,.04),fla=30,fra=30,hla=30,hra=30,**al,**EARS),'l'),(10,air,'o'),(40,{**air,'b':(0,-26,-40)},'l')],40,extra=flail(4,60))
    clip('ground',[(0,{**air,'hp':(0,0,-.40),'b':(0,-14,-60)},'l'),(5,{**lie,'hp':(0,0,-.86),'n':(0,-10,0),'fl':(.16,0,.36),'fla':80,'hl':(.12,0,.32),'fr':(.05,0,.16),'hr':(.0,0,.16),**EARS},'i'),(11,{**lie,'hp':(0,0,-.79),'n':(0,12,0),'m':(0,8,0),'fl':(.15,0,.26),'hl':(.12,0,.24),**EARS},'o'),(18,{**lie,**EARS},'i'),(60,lie,'l')],60,extra=lambda f,p:(add(p,c=(0,0,.8*math.sin(f/20*pi2)*smo(f,18,26))),p.__setitem__('hra',p['hra']+16*bump(f,30,44)),add(p,hr=(.05*bump(f,30,44),0,.02*bump(f,30,44)))))
    # gets up as horses do: rolls onto the breast bone, both forelegs out in front, sits up like a dog, throws the neck down and heaves the quarters up
    clip('getup',[(0,lie,'l'),(6,X(hp=(-.02,0,-.70),b=(0,-4,-34),c=(0,-6,8),n=(0,-16,12),m=(0,-6,0),d=(0,8,0),yaw=15,fl=(.42,0,.02),fr=(.22,0,.02),flg=.1,frg=.1,fla=50,fra=60,hl=(.34,.02,.02),hr=(.16,-.02,.04),hlg=.2,hrg=.2,hla=10,hra=10,**HALF),'s'),(12,X(hp=(-.08,0,-.57),b=(0,-27,-9),c=(0,-5,2),n=(0,-14,2),d=(0,8,0),yaw=17,fl=(.34,0,0),fr=(.18,0,0),hl=(.34,.02,0),hr=(.22,-.02,0),fls=.6,frs=.6,**HALF),'s'),(18,X(hp=(-.02,0,-.33),b=(0,-3,-2),c=(0,4,0),n=(0,24,0),m=(0,6,0),d=(0,-8,0),fl=(.30,0,0),fr=(.14,0,0),hl=(.24,0,0),hr=(.12,0,0),fls=1,frs=1,hls=1,hrs=1,**HALF),'s'),(23,X(hp=(.03,0,-.05),b=(0,4,0),n=(0,10,0),fl=(.14,0,0),fr=(.04,0,.05),fra=30,hl=(.08,0,.0),hr=(.04,0,.05),hra=20),'s'),(28,{},'s')],28)

    # a blow that takes the forehand from under her (js/punish.js): one knee gives, then the other, and she stays there with her quarters up, swaying
    kn=X(yaw=18,hp=(.02,0,-.20),b=(0,23,2),c=(0,2,0),n=(-4,-10,4),m=(0,8,0),d=(4,12,6),j=5,fl=(-.60,.02,.03),fr=(-.55,-.02,.03),fla=96,fra=96,hl=(.12,.05,0),hr=(.22,-.05,0),hls=.8,hrs=.8,tl=(0,-8),el=(34,46),er=(30,56))
    def sway(f,p): w=smo(f,18,30); add(p,hp=(0,.018*math.sin(f*.19)*w,-.008*math.sin(f*.38)*w),b=(0,0,2.6*math.sin(f*.19)*w),n=(3*math.sin(f*.19-.8)*w,5*math.sin(f*.13)*w,0),d=(0,3*math.sin(f*.13-1)*w,3*math.sin(f*.19-1.4)*w)); p['j']=p['j']+3*w*math.sin(f*.38)
    clip('sink',[(0,X(hp=(-.12,0,-.08),b=(0,1,1),c=(0,7,0),n=(0,14,0),m=(0,6,0),d=(0,4,0),j=8,**EARS),'l'),(8,{**kn,'hp':(-.03,-.01,-.09),'b':(0,8,5),'n':(0,-10,6),'fr':(-.16,0,.10),'fra':84,'fl':(.12,.02,0),'fla':0,'fls':1,'hl':(.04,.03,0),'hr':(.10,-.03,0),'j':12},'s'),(13,{**kn,'hp':(.0,-.01,-.13),'b':(0,18,5),'n':(-4,14,4),'fr':(-.55,-.02,.04),'fl':(-.10,.02,.09),'fla':70},'i'),(18,{**kn,'hp':(.03,0,-.22),'b':(0,24,2),'n':(-4,20,2),'d':(4,2,6)},'o'),(32,kn,'s'),(60,{**kn,'n':(-4,4,4)},'l')],60,extra=sway)
    # ---- attacks. s to s+a is the blow: there the limb is out, and nothing trails
    # bite: the ears go flat, the neck draws back like a snake, then it is all length
    bite=X(hp=(.09,0,-.04),b=(0,3,0),c=(0,3,0),n=(-4,21,0),m=(-2,12,0),d=(0,-26,0),j=3,fl=(.0,0,0),fr=(.0,0,0),tl=(0,-8),yaw=16,**EARS); clip('lp',[(0,{},'l'),(2,X(hp=(-.02,0,-.01),n=(2,-10,0),m=(4,-12,0),d=(0,8,0),j=28,**EARS),'s'),(4,bite,'o'),(7,{**bite,'j':1},'l'),(10,X(hp=(.03,0,-.01),n=(0,-2,0),m=(4,-4,0),d=(4,6,6),j=2,**EARS),'s'),(15,{},'s')],15,(4,3))
    lowb=c_(hp=(.08,0,-.17),b=(0,8,0),c=(0,8,0),n=(-4,32,0),m=(-2,16,0),d=(0,-46,0),j=3,fl=(.44,.05,0),fr=(.36,-.05,0),hl=(.0,.04,0),hr=(.12,-.04,0),yaw=16,**EARS); clip('clp',[(0,cr,'l'),(3,c_(n=(2,14,0),m=(4,-14,0),d=(0,2,0),j=28,**EARS),'s'),(5,lowb,'o'),(8,{**lowb,'j':1},'l'),(16,cr,'s')],16,(5,3))
    # strikes with one forefoot: the knee comes up folded, the foot is thrown straight out, falls and is put down
    kf=X(yaw=6,hp=(.17,.03,-.03),b=(2,-7,-2),c=(6,-5,-2),n=(4,-8,0),m=(4,2,0),d=(0,16,0),frg=1,fr=(.86,0,.36),fra=-22,fl=(.04,0,0),fls=1,hls=.8,hrs=.8,hl=(.10,0,0),**EARS); clip('lk',[(0,{},'l'),(3,X(yaw=16,hp=(-.05,.03,-.03),b=(0,-7,-2),c=(2,-3,-2),n=(4,-12,0),d=(0,14,0),frg=1,fr=(.26,0,.46),fra=70,fls=1,hl=(.05,0,0),**EARS),'s'),(6,kf,'o'),(9,{**kf,'fr':(.86,0,.31)},'l'),(13,X(hp=(.01,.01,-.01),b=(0,-2,0),frg=.4,fr=(.24,0,.14),fra=24,n=(0,4,0),**HALF),'s'),(18,{},'s')],18,(6,3))
    lo=c_(yaw=6,hp=(.13,.04,-.16),b=(2,2,-2),c=(5,4,-2),n=(4,22,0),frg=0,fr=(.92,.0,.075),fra=-20,fl=(.46,.05,0),fls=1,hl=(.02,.04,0),**EARS); clip('clk',[(0,cr,'l'),(3,c_(hp=(-.08,.03,-.14),n=(2,20,0),fr=(.26,-.04,.24),fra=74,**EARS),'s'),(6,lo,'o'),(9,{**lo,'fr':(.92,0,.055)},'l'),(13,c_(fr=(.34,-.02,.05),fra=20),'s'),(19,cr,'s')],19,(6,3))
    # heavy hand: the whole neck is the club. It goes up and back, one step in, and the skull comes down in front
    hb=X(yaw=12,hp=(.27,0,-.08),b=(0,7,0),c=(0,6,0),n=(-3,22,0),m=(-3,14,0),d=(0,18,0),fl=(.42,0,0),fr=(.18,0,0),fls=1,frs=.7,hl=(.0,0,0),hr=(.08,0,0),hla=22,tl=(0,-6),**EARS); clip('hp',[(0,{},'l'),(5,X(yaw=22,hp=(-.08,0,-.04),b=(0,-7,0),c=(0,-5,0),n=(6,-26,0),m=(4,-16,0),d=(0,14,0),j=10,fl=(.14,0,.15),fla=52,hl=(.06,0,0),hr=(.10,0,0),hls=1,hrs=1,**EARS),'s'),(6,X(yaw=22,hp=(-.03,0,-.05),b=(0,-7,0),c=(0,-5,0),n=(6,-28,0),m=(4,-17,0),d=(0,14,0),j=10,fl=(.24,0,.15),fla=44,hl=(.06,0,0),hr=(.10,0,0),hls=1,hrs=1,**EARS),'l'),(9,hb,'s'),(13,{**hb,'n':(-3,27,0),'m':(-3,17,0)},'l'),(19,X(hp=(.08,0,-.03),n=(4,8,0),m=(0,0,0),d=(4,6,6),fl=(.30,0,0),fr=(.05,0,0),fls=.5,**EARS),'s'),(24,X(hp=(.02,0,-.01),n=(0,-4,0),fl=(.10,0,.07),fla=34,**HALF),'s'),(29,{},'s')],29,(9,4))
    rear=X(hp=(-.10,0,-.15),b=(0,-50,0),c=(0,-6,0),n=(0,16,0),m=(0,8,0),d=(0,20,0),j=14,flg=1,frg=1,fl=(.30,0,.40),fr=(.18,0,.52),fla=60,fra=84,hl=(.10,.03,0),hr=(.0,-.03,0),hls=1,hrs=1,tl=(0,-14),**EARS)
    # one hind foot. Rolls back over the hocks, the forehand is put down on the far side, and the near hind goes out behind her: hip, stifle, hock, hoof
    F_=360.
    away=X(yaw=192,b=(0,6,0),n=(16,12,0),m=(8,4,0),d=(6,-4,0),tl=(26,30),**EARS); one=X(yaw=197,hp=(-.12,-.02,.05),b=(0,12,3),c=(0,8,-3),n=(20,20,0),m=(10,4,0),d=(8,2,0),j=6,hlg=1,hl=(-1.06,0,.80),hla=-10,fl=(.02,0,0),fr=(-.06,0,0),fls=1,frs=1,hr=(.06,0,0),hrs=1,tl=(26,26),**EARS)
    clip('hk',[(0,{},'l'),(3,X(yaw=44,hp=(-.08,0,-.10),b=(0,-12,0),c=(6,-4,0),n=(16,-10,0),m=(6,0,0),fl=(.10,0,.14),fr=(.06,0,.18),fla=50,fra=60,hl=(.14,0,0),hr=(.12,0,0),hls=1,hrs=1,**EARS),'s'),(6,X(yaw=122,hp=(-.03,0,-.05),b=(0,-14,4),c=(10,-2,0),n=(22,0,0),m=(8,0,0),fl=(.10,0,.24),fr=(.06,0,.26),fla=70,fra=74,hl=(.04,0,.08),hr=(.08,0,.03),hla=30,hra=20,tl=(20,20),**EARS),'l'),(9,{**away,'yaw':np.array(188),'hp':(.02,0,-.05),'fl':(.10,0,.0),'fr':(.02,0,.0),'fls':1,'frs':1,'hl':(.16,0,.30),'hla':34,'hr':(.10,0,0),'hrs':1},'s'),(11,one,'x'),(15,{**one,'hl':(-1.06,0,.74)},'l'),(19,{**away,'hp':(.0,0,-.03),'hl':(.02,0,.24),'hla':36},'s'),(23,X(yaw=212,hp=(-.03,0,-.09),b=(0,-10,0),n=(20,-4,0),fl=(.06,0,.12),fr=(.10,0,.16),fla=50,fra=60,hls=1,hrs=1,**HALF),'s'),(28,X(yaw=326,hp=(-.02,0,-.05),b=(0,-9,-3),n=(14,-4,0),fl=(.06,0,.16),fr=(.08,0,.12),fla=56,fra=50,hl=(0,0,.05),hr=(0,0,.06),hla=20,hra=20,**HALF),'l'),(33,X(yaw=380),'o')],33,(11,4))
    # low: down on the left foreleg, and the right one rakes across the ground in front
    sw=c_(yaw=-2,hp=(.15,.05,-.18),b=(2,7,-3),c=(2,6,-3),n=(12,22,0),d=(4,-6,0),fr=(.88,.26,.043),fra=-6,fl=(.52,.09,0),fls=1,hl=(.0,.05,0),hr=(.12,-.06,0),**EARS); clip('chk',[(0,cr,'l'),(5,c_(yaw=38,hp=(-.06,.05,-.15),c=(8,3,0),n=(-14,24,0),fr=(.18,-.26,.18),fra=62,fl=(.42,.07,0),fls=1,**EARS),'s'),(9,{**sw,'yaw':6,'fr':(.90,.04,.043)},'o'),(13,{**sw,'yaw':-8},'l'),(20,c_(yaw=-2,fr=(.44,.16,.07),fra=40,n=(6,26,0),**HALF),'s'),(26,c_(yaw=12,fr=(.24,0,.03),fra=10),'s'),(34,cr,'s')],34,(9,4))
    # rears out of the crouch and strikes upward with both forefeet, one a little after the other
    up=X(yaw=12,hp=(.12,0,-.10),b=(0,-50,0),c=(0,-9,0),n=(0,-2,0),m=(0,2,0),d=(0,20,0),j=20,flg=1,frg=1,fl=(.62,0,.40),fr=(.50,0,.58),fla=-6,fra=0,hl=(.22,.04,0),hr=(.10,-.04,0),hls=1,hrs=1,tl=(0,-16),**EARS); clip('chp',[(0,cr,'l'),(3,c_(hp=(-.10,0,-.18),b=(0,-3,0),c=(0,0,0),n=(0,16,0),m=(0,10,0),d=(0,6,0),hl=(.24,.04,0),hr=(.28,-.04,0),hls=1,hrs=1,**EARS),'s'),(5,{**rear,'yaw':17,'hp':(-.06,0,-.16),'b':(0,-32,0)},'l'),(7,up,'o'),(12,{**up,'hp':(.13,0,-.07),'b':(0,-52,0),'fl':(.56,0,.36),'fr':(.56,0,.60)},'l'),(17,{**rear,'hp':(-.06,0,-.12),'b':(0,-44,0),'fla':60,'fra':50,'fl':(.22,0,.24),'fr':(.24,0,.30)},'s'),(24,X(hp=(-.01,0,-.05),b=(0,2,0),n=(0,10,0),d=(0,-2,0),fl=(.12,0,0),fr=(.02,0,.03),fls=1,frs=1,**HALF),'i'),(28,X(hp=(.0,0,-.04),n=(0,4,0),fl=(.06,0,0)),'s'),(34,{},'s')],34,(7,5))
    # in the air: the skull, and both forefeet stamped down and forward
    clip('jp',[(0,tk,'l'),(3,{**tk,'n':(0,-20,0),'m':(0,-12,0),'b':(0,-6,0),**EARS},'s'),(6,{**tk,'b':(0,10,0),'n':(0,24,0),'m':(0,14,0),'d':(0,14,0),**EARS},'o'),(16,{**tk,'b':(0,12,0),'n':(0,27,0),'m':(0,16,0),'d':(0,14,0),**EARS},'l'),(30,tk,'s')],30,(6,10))
    st=X(hp=(0,0,.02),b=(0,14,0),c=(0,-4,0),n=(0,-16,0),m=(0,2,0),d=(0,8,0),fl=(.74,0,.24),fr=(.60,0,.14),fla=-10,fra=-4,hl=(-.12,0,.30),hr=(-.02,0,.36),hla=44,hra=44,tl=(0,34),**al,**EARS); clip('jk',[(0,tk,'l'),(3,{**tk,'b':(0,-10,0),'fl':(.32,0,.48),'fr':(.26,0,.42),'fla':84,'fra':80,**EARS},'s'),(6,st,'o'),(18,{**st,'fl':(.68,0,.18),'fr':(.64,0,.20)},'l'),(32,tk,'s')],32,(6,12))
    # throw: takes the jacket in her teeth, sits back, and slings it over her shoulder
    gb=X(yaw=16,hp=(.11,0,-.03),b=(0,2,0),c=(0,2,0),n=(-4,18,0),m=(-2,11,0),d=(0,-22,0),j=2,**EARS); clip('throw',[(0,{},'l'),(3,X(hp=(.0,0,-.01),n=(0,-4,0),m=(2,-6,0),j=28,**EARS),'s'),(5,gb,'o'),(8,gb,'l'),(26,{},'s')],26,(5,3))
    clip('throwHit',[(0,gb,'l'),(10,X(hp=(-.06,0,-.08),b=(0,-3,0),n=(-4,24,0),m=(0,12,0),d=(0,-14,0),j=2,fl=(.10,0,0),fr=(.04,0,0),hl=(.12,0,0),hr=(.16,0,0),hls=1,hrs=1,**EARS),'s'),(20,X(hp=(-.08,0,-.08),b=(-6,-16,4),c=(-10,-6,4),n=(-44,-26,0),m=(-16,-12,0),d=(-16,-16,0),j=2,fl=(.10,0,.16),fr=(.08,0,.22),fla=50,fra=62,hl=(.12,0,0),hr=(.16,0,0),hls=1,hrs=1,**EARS),'s'),(28,X(hp=(-.02,0,-.06),yaw=64,b=(0,3,0),c=(-10,3,0),n=(-68,10,-8),m=(-20,6,0),d=(-18,2,0),j=22,fl=(.16,0,0),fr=(.06,0,0),fls=1,frs=1,**EARS),'x'),(38,X(yaw=42,hp=(0,0,-.02),n=(-20,-4,0),fl=(.06,0,.06),fr=(.0,0,0),fla=30,hr=(.02,0,.05),hra=24,**HALF),'s'),(48,{},'s')],48)
    clip('thrown',[(0,X(n=(0,10,0),j=10,**EARS),'l'),(12,X(hp=(.1,0,.0),b=(0,16,0),j=18,fl=(.12,0,.20),fr=(.04,0,.12),hl=(-.1,0,.12),hr=(0,0,.2),fla=50,fra=30,hla=40,hra=30,**al,**EARS),'s'),(20,X(hp=(0,0,.10),b=(0,40,-40),j=20,fl=(.2,0,.3),fr=(.1,0,.2),hl=(.1,0,.2),hr=(-.1,0,.3),fla=60,fra=40,hla=40,hra=50,**al,**EARS),'s'),(28,lie,'i'),(60,lie,'l')],60,extra=flail(4,30,.7))
    clip('grab',[(0,gb,'l'),(46,{},'s')],46)
    # intro: jogs on the spot with a rider, bucks him off (frame 46), looks round at him, faces front
    bu=X(hp=(-.02,0,.22),b=(0,29,0),c=(0,-4,0),n=(0,30,0),m=(0,16,0),d=(0,20,0),hlg=1,hrg=1,hl=(-1.0,0,.44),hr=(-.92,0,.52),hla=0,hra=0,fl=(.06,0,0),fr=(-.02,0,0),fls=1,frs=1,j=14,tl=(0,40),**EARS)
    def jog(f,p):
        k=1-smo(f,20,28)
        if k>0: trot(f+6,p,26,0.,k)
    clip('intro',[(0,{},'l'),(26,X(hp=(0,0,-.03)),'l'),(33,{**rear,'b':(0,-26,0),'j':8},'s'),(38,X(hp=(.0,0,-.07),b=(0,6,0),n=(0,24,0),m=(0,10,0),d=(0,16,0),fl=(.10,0,0),fr=(.02,0,0),fls=1,frs=1,hl=(.22,0,0),hr=(.28,0,0),hls=1,hrs=1,**EARS),'i'),(44,bu,'o'),(50,{**bu,'b':(0,26,0),'hp':(-.02,0,.19)},'l'),(60,X(hp=(-.02,0,-.07),n=(0,8,0),hl=(.12,0,0),hr=(.18,0,0),hls=1,hrs=1,**EARS),'s'),(74,X(c=(-6,0,0),n=(-52,-6,0),m=(-20,0,0),d=(-20,0,0),el=(10,0),er=(34,20)),'s'),(92,X(c=(-6,0,0),n=(-52,-3,0),m=(-20,0,0),d=(-20,5,0),j=12,el=(10,0),er=(34,20)),'l'),(108,{},'s')],108,extra=jog)
    # ---- specials
    st2=X(yaw=14,hp=(.04,0,-.12),b=(0,8,0),c=(0,7,0),n=(0,20,0),m=(0,10,0),d=(0,8,0),fl=(.32,0,0),fr=(.18,0,0),fls=1,frs=1,hl=(.02,0,0),hr=(.08,0,0),tl=(0,10),**EARS); clip('s1',[(0,{},'l'),(3,X(hp=(-.08,0,-.10),b=(0,-3,0),n=(0,8,0),m=(0,8,0),d=(0,8,0),hl=(.16,0,0),hr=(.20,0,0),hls=1,hrs=1,**EARS),'s'),(9,{**rear,'yaw':16,'b':(0,-47,0)},'s'),(11,{**rear,'yaw':15,'b':(0,-44,0),'fl':(.36,0,.42),'fr':(.28,0,.46),'fla':30,'fra':36},'l'),(14,st2,'i'),(22,{**st2,'hp':(.04,0,-.10)},'s'),(30,X(hp=(.01,0,-.03),n=(0,8,0),fl=(.20,0,.0),fr=(.08,0,.08),fra=36,**HALF),'s'),(35,X(fl=(.08,0,.07),fla=34),'s'),(40,{},'s')],40)
    def run(f0,f1,v,T,duty):
        """from a standing start into a gallop that begins with the push of both hinds, and out of it onto the hocks"""
        XR=lambda f:v*max(0,min(f,f1+.5)-(f0-1))
        def ex(f,p):
            k=smo(f,f0-2,f0+1)*(1-smo(f,f1-1,f1+3)); gallop(f-f0+.10*T,p,T,v,k,duty)
        return ex
    sit=X(yaw=12,hp=(.12,0,-.17),b=(0,-14,0),c=(0,-3,0),n=(0,-8,0),d=(0,14,0),fl=(.40,.03,0),fr=(.24,-.03,0),fla=-8,fra=-6,fls=1,frs=1,hl=(.44,.04,0),hr=(.34,-.04,0),hla=-6,hra=-6,hls=1,hrs=1,tl=(0,-12),**EARS)
    coil=X(yaw=12,hp=(-.13,0,-.13),b=(0,-7,0),c=(0,-3,0),n=(0,-8,0),d=(0,10,0),fl=(.12,0,0),fr=(.03,0,.12),fra=60,hl=(.16,0,0),hr=(.20,0,0),hls=1,hrs=1,**EARS); go=X(yaw=6,hp=(.06,0,0),**EARS)
    out_=lambda f:[(f+5,sit,'o'),(f+10,X(yaw=14,hp=(.02,0,-.08),b=(0,-5,0),n=(0,-6,0),fl=(.24,0,0),fr=(.12,0,.04),fra=26,hl=(.20,0,.03),hr=(.16,0,0),hla=20,**HALF),'s')]
    clip('s2',[(0,{},'l'),(6,coil,'s'),(11,go,'i'),(32,go,'l'),*out_(32),(50,{},'s')],50,(11,20),extra=run(11,32,.125,20,.31))
    # both hind feet. The same turn as hk, but both hocks are loaded: the back rounds, both legs go out to their full length, and she comes back down on them
    hk_=X(yaw=196,hp=(-.13,0,.22),b=(0,28,0),c=(0,3,0),n=(16,22,0),m=(10,8,0),d=(6,6,0),j=10,hlg=1,hrg=1,hl=(-1.10,.02,.42),hr=(-1.06,-.02,.50),hla=-10,hra=-10,fl=(.0,0,0),fr=(-.10,0,0),fls=1,frs=1,tl=(10,34),**EARS)
    clip('s3',[(0,{},'l'),(3,X(yaw=40,hp=(-.09,0,-.11),b=(0,-14,0),c=(6,-4,0),n=(18,-10,0),fl=(.12,0,.16),fr=(.08,0,.20),fla=52,fra=62,hl=(.16,0,0),hr=(.14,0,0),hls=1,hrs=1,**EARS),'s'),(7,X(yaw=136,hp=(-.03,0,-.06),b=(0,-13,4),c=(10,-2,0),n=(24,0,0),m=(8,0,0),fl=(.12,0,.22),fr=(.08,0,.24),fla=70,fra=74,hl=(.04,0,.08),hr=(.08,0,.03),hla=30,hra=20,tl=(16,20),**EARS),'l'),(10,X(yaw=190,hp=(.02,0,-.13),b=(0,-2,0),c=(0,7,0),n=(16,16,0),m=(10,8,0),d=(6,8,0),fl=(.10,0,0),fr=(.0,0,0),fls=1,frs=1,hl=(.30,.02,0),hr=(.26,-.02,0),hls=1,hrs=1,tl=(0,6),**EARS),'s'),(12,X(yaw=196,hp=(-.02,0,-.02),b=(0,15,0),c=(0,8,0),n=(16,22,0),m=(10,8,0),d=(6,8,0),fl=(.04,0,0),fr=(-.06,0,0),fls=1,frs=1,hlg=1,hrg=1,hl=(.08,.02,.36),hr=(.12,-.02,.40),hla=44,hra=44,tl=(8,40),**EARS),'s'),(14,hk_,'x'),(19,{**hk_,'b':(0,26,0),'hp':(-.12,0,.20)},'l'),(23,X(yaw=196,hp=(-.04,0,.0),b=(0,12,0),n=(16,10,0),m=(8,2,0),fl=(.0,0,0),fr=(-.06,0,0),fls=1,frs=1,hlg=.6,hrg=.6,hl=(-.02,0,.26),hr=(.02,0,.30),hla=40,hra=40,tl=(8,30),**EARS),'s'),(28,X(yaw=200,hp=(-.03,0,-.12),b=(0,-7,0),n=(22,-4,0),m=(10,0,0),hl=(.18,0,0),hr=(.24,0,0),hls=1,hrs=1,fl=(.08,0,.05),fr=(.04,0,.10),fla=30,fra=40,**HALF),'s'),(32,X(yaw=250,hp=(-.04,0,-.09),b=(0,-12,0),n=(18,-6,0),fl=(.08,0,.18),fr=(.10,0,.22),fla=60,fra=66,hl=(.10,0,.0),hr=(.12,0,.05),hra=24,hls=1,**HALF),'s'),(39,X(yaw=348,hp=(-.03,0,-.05),b=(0,-7,0),n=(12,-4,0),fl=(.08,0,.10),fr=(.04,0,.05),fla=40,fra=30,hl=(.04,0,.05),hla=20,**HALF),'l'),(46,X(yaw=380),'o')],46,(14,5))
    clip('sup1',[(0,{},'l'),(5,{**coil,'n':(0,-16,0),'j':20},'s'),(9,go,'i'),(28,go,'l'),*out_(28),(48,{},'s')],48,(9,18),extra=run(9,28,.17,19,.28))
    call=X(**{**rear,'hp':(-.12,0,-.13),'b':(0,-60,0),'n':(0,-14,0),'m':(0,-6,0),'d':(0,-14,0),'j':30,'el':(10,30),'er':(10,30)})
    def beat(a,b,w=1.):
        def ex(f,p):
            q=w*smo(f,a,a+8)*(1-smo(f,b-8,b))
            for k,o in(('fl',0),('fr',2.6)): u=f*.36+o; p[k]=p[k]+np.array((.13*math.cos(u),0,.15*math.sin(u)))*q; p[k+'a']=p[k+'a']-34*q*math.cos(u-.5)
            for k,o in(('hl',0),('hr',.5)): u=((f-a)/26+o)%1; z=bump(u,0,.32)*q; p[k]=p[k]+np.array((0,0,.06*z)); p[k+'a']=p[k+'a']+20*z        # small steps to stay up
        return ex
    clip('sup',[(0,{},'l'),(14,X(hp=(-.09,0,-.12),b=(0,-4,0),n=(0,10,0),m=(0,8,0),d=(0,8,0),hl=(.16,0,0),hr=(.20,0,0),hls=1,hrs=1,**EARS),'s'),(30,call,'o'),(70,{**call,'b':(0,-57,0)},'l'),(80,X(hp=(.02,0,-.08),b=(0,5,0),n=(0,14,0),fl=(.18,0,0),fr=(.06,0,0),fls=1,frs=1,**HALF),'i'),(88,X(hp=(.01,0,-.02),n=(0,4,0),fl=(.10,0,.0),fr=(.02,0,0)),'s'),(102,{},'s')],102,extra=beat(30,72))
    # the shoulder: she runs into somebody with the point of it, neck turned out of the way
    sc=X(yaw=27,hp=(.31,0,-.09),b=(0,4,-7),c=(-6,4,-5),n=(24,8,6),m=(14,4,0),d=(8,14,0),fl=(.56,0,0),fr=(.26,0,0),fls=1,frs=1,hl=(-.02,0,0),hr=(.20,0,0),hla=30,hrs=1,tl=(0,20),**EARS)
    clip('sup3',[(0,{},'l'),(4,{**coil,'hp':(-.06,0,-.10),'yaw':28,'n':(18,-12,0)},'s'),(9,sc,'s'),(14,sc,'l'),(22,{**sc,'hp':(.20,0,-.07),'fl':(.40,0,0),'fr':(.14,0,0),'b':(0,2,-2),'n':(10,6,0)},'s'),(32,X(hp=(.04,0,-.02),fl=(.20,0,0),fr=(.04,0,.05),fra=30,**HALF),'s'),(38,X(fl=(.08,0,.06),fla=30),'s'),(44,{},'s')],44,(9,5))
    ck=[(0,sc,'l'),(12,X(hp=(0,0,-.08),n=(0,26,0),m=(0,10,0),fl=(.16,0,0),fr=(.04,0,0),**EARS),'s'),(24,X(hp=(-.05,0,-.06),b=(0,-20,0),n=(0,-22,0),m=(0,-10,0),j=14,flg=1,frg=1,fl=(.22,0,.26),fr=(.16,0,.34),fla=60,fra=70,hl=(.12,0,0),hr=(.08,0,0),hls=1,hrs=1,**EARS),'o'),(36,X(yaw=190,hp=(.02,0,-.13),b=(0,-2,0),c=(0,7,0),n=(16,14,0),m=(8,6,0),d=(6,8,0),fl=(.10,0,0),fr=(.0,0,0),fls=1,frs=1,hl=(.30,.02,0),hr=(.26,-.02,0),hls=1,hrs=1,**EARS),'s'),(40,X(yaw=196,hp=(-.02,0,-.02),b=(0,15,0),c=(0,8,0),n=(16,22,0),m=(10,8,0),d=(6,8,0),fl=(.04,0,0),fr=(-.06,0,0),fls=1,frs=1,hlg=1,hrg=1,hl=(.08,.02,.36),hr=(.12,-.02,.40),hla=44,hra=44,tl=(8,40),**EARS),'s'),(43,hk_,'x'),(50,{**hk_,'b':(0,26,0),'hp':(-.12,0,.20)},'l'),(56,X(yaw=196,hp=(-.02,0,-.10),b=(0,-4,0),n=(26,0,0),m=(12,0,0),hl=(.18,0,0),hr=(.22,0,0),hls=1,hrs=1,**EARS),'s'),(62,X(yaw=196,hp=(0,0,-.04),n=(40,-6,0),m=(16,0,0),d=(8,0,0),**HALF),'s'),(68,X(yaw=270,hp=(-.04,0,-.09),b=(0,-13,0),n=(18,-6,0),fl=(.08,0,.20),fr=(.10,0,.24),fla=60,fra=66,hl=(.10,0,.0),hr=(.12,0,.05),hra=24,hls=1,**HALF),'s'),(76,X(yaw=374,hp=(0,0,-.08),n=(0,8,0),fl=(.10,0,0),fr=(0,0,0),fls=1,frs=1,**HALF),'s'),(84,{**coil,'yaw':370},'s'),(90,X(yaw=366,hp=(.05,0,0),**EARS),'s'),(122,X(yaw=366,hp=(.05,0,0),**EARS),'l'),(134,{**rear,'yaw':374,'b':(0,-58,0)},'s'),(139,{**rear,'yaw':374,'b':(0,-52,0),'fl':(.36,0,.42),'fr':(.28,0,.46),'fla':30,'fra':36},'l'),(144,{**st2,'yaw':374,'hp':(.06,0,-.14)},'i'),(164,{**st2,'yaw':374,'hp':(.06,0,-.11)},'l'),(178,X(yaw=378,hp=(.02,0,-.02),fl=(.10,0,.05),fla=30,fr=(.06,0,0)),'s'),(190,X(yaw=380),'s')]
    def cin(f,p):
        k=smo(f,86,91)*(1-smo(f,120,127))
        if k>0: gallop(f-88,p,22,.0583,k,.40)
    clip('cine',ck,190,extra=cin)
    outcome.mare(clip,cr,rear,lie,trot,beat); vic.mare(clip,cr,rear)
    return C,FD

GAITS={'walkF','walkB','trot','gallop'}
AIR={'jump':lambda f:f>3,**{k:lambda f:True for k in('jp','jk','launch','thrown')},'vic':lambda f:f<5,'ground':lambda f:f<4}      # frames in which the engine holds her in the air
def spring4(name,out,fd):
    """same idea as moves.life: chest, neck, head trail the body and settle"""
    if name in GAITS: return [{k:np.array(v,float).copy() for k,v in p.items()} for p in out]
    n=len(out)-1; loop=name=='idle'; src=(out[:-1]*2+out) if loop else out; N=len(src); w=np.ones(N)
    if fd and 's' in fd:
        for f in range(N): w[f]=np.clip(max((fd['s']-3-f)/4,(f-fd['s']-min(fd['a'],8))/5),0,1)
    if not loop:
        for f in range(N): w[f]*=min(1,f/3)*min(1,(N-1-f)/7)
    if fd and 'h' in fd:
        for f in range(N): w[f]*=np.clip((fd['h']-f)/10,0,1)
    res=[{k:np.array(v,float).copy() for k,v in p.items()} for p in src]
    for k,om,ze,lim in(('n',.58,.55,12),('m',.50,.45,9),('d',.48,.45,12),('c',.7,.6,7),('tl',.40,.45,26),('el',.6,.5,14),('er',.55,.5,14)):
        x=np.array([p[k] for p in src],float); y=x[0].copy(); v=np.zeros_like(y); o=np.zeros_like(x)
        for f in range(N):
            for _ in range(2): v+=((x[f]-y)*om*om-2*ze*om*v)*.5; y=y+v*.5
            o[f]=y
        d=o-x; L=np.linalg.norm(d,axis=1)[:,None]; d*=lim*np.tanh(L/lim)/np.maximum(L,1e-9)
        for f in range(N): res[f][k]=x[f]+d[f]*w[f]
    if fd and 's' in fd:       # the blow lands: a short shiver through neck and head
        s0=fd['s']
        for f in range(s0,min(N,s0+14)): t=f-s0; q=3.4*math.exp(-t/4.2)*math.sin(t*1.25)*min(1,(N-1-f)/5); res[f]['m'][1]+=q; res[f]['d'][2]+=q*.7
    return res[n:2*n+1] if loop else res
def track(rig,n,keys,total,extra,fd):
    """a finished clip: key poses, what trails, and the body carried by legs that do not stretch"""
    return settle(rig,spring4(n,solve_track(BASE,keys,total,extra),fd),n=='idle' or n in GAITS,n in GAITS,AIR.get(n,lambda f:False))

def bake(c,rig4,name,out,step):
    rig=c.rig; rig.animation_data_create(); act=bpy.data.actions.new(name); act.use_fake_user=True; rig.animation_data.action=act; n=len(out)-1; last={}; RB={b.name:np.array(b.matrix_local.to_3x3()) for b in rig.data.bones}
    for f in sorted({*range(0,n,step),n}):
        hp,D,_=rig4.pose(out[f])
        for b,d in D.items():
            pb=rig.pose.bones[b]; par=rig4.rest[b][2]; q=q_from(RB[b].T@(D[par].T if par else np.eye(3))@d@RB[b])
            if b in last and q.dot(last[b])<0: q.negate()
            last[b]=q.copy(); pb.rotation_mode='QUATERNION'; pb.rotation_quaternion=q; pb.keyframe_insert('rotation_quaternion',frame=f,group=b)
            if b=='hips': pb.location=(RB['hips'].T@(hp-rig4.rest['hips'][0])).tolist(); pb.keyframe_insert('location',frame=f,group=b)

def animate(c):
    r=Rig4(bones()); C,FD=clips()
    for n,(keys,total,extra) in C.items(): bake(c,r,n,track(r,n,keys,total,extra,FD[n]),2 if FD[n].get('s') is None and n not in GAITS else 1)
    c.rig.animation_data.action=bpy.data.actions['idle']; bpy.context.scene.frame_end=480
    f=os.path.join(HERE,'..','assets','frames.json'); d=json.load(open(f))
    FD['_pts']={k:[b]+[round(float(x),4) for x in p] for k,(b,p) in dict(handL=('fhoof_L',(.13,-.40,.02)),handR=('fhoof_R',(-.13,-.40,.02)),footR=('hoof_R',(-.13,.45,.02)),footL=('hoof_L',(.13,.45,.02)),mouth=('head',(0,-1.15,HZ+.25)),chest=('chest',(0,-.5,HZ)),saddle=('spine',(0,.0,HZ+.33))).items()}
    d[c.name]=FD; json.dump(d,open(f,'w'))
