"""Салхи, a Mongolian race horse with a four-legged skeleton and her own pose solver.
Pose values: hp pelvis offset (forward, left, up) in metres; b body, c chest, n neck, d head as (yaw, nose-down, roll) in degrees;
fl fr hl hr hooves as (forward, left, up) offsets from where they stand; a value of 1 in Xg hangs the leg from the body instead of the ground;
Xa hoof pitch; j jaw; yaw turns the whole animal."""
import bpy, math, json, os, numpy as np
from kit import *
from moves import R_, Rz, Rx, Ry, W, nrm, fr, slerp, solve_track, life, q_from
HZ=1.13; HY=.40; CY=-.36
eul=lambda e:Rz(-e[0])@Rx(e[1])@Ry(-e[2])

def model():
    from chars import dyn
    c=Char('salkhi'); b=c.bone; J=c.J=dict(hip=.13,knee=.55,hipj=.95,hs=1.0,head=1.60,z=lambda t:HZ+t)
    b('hips',(0,HY,HZ),(0,.10,HZ+.02)); b('spine',(0,.10,HZ+.02),(0,-.14,HZ+.01),'hips'); b('chest',(0,-.14,HZ+.01),(0,-.42,HZ+.04),'spine')
    b('neck',(0,-.42,HZ+.06),(0,-.80,HZ+.50),'chest'); b('head',(0,-.80,HZ+.50),(0,-1.14,HZ+.24),'neck'); b('jaw',(0,-.86,HZ+.40),(0,-1.08,HZ+.20),'head')
    for s,n in((1,'L'),(-1,'R')):
        b('upperarm_'+n,(s*.135,-.36,.80),(s*.13,-.345,.47),'chest'); b('forearm_'+n,(s*.13,-.345,.47),(s*.13,-.35,.13),'upperarm_'+n); b('hand_'+n,(s*.13,-.35,.13),(s*.13,-.40,.0),'forearm_'+n)
        b('thigh_'+n,(s*.13,.42,1.00),(s*.145,.30,.72),'hips'); b('shin_'+n,(s*.145,.30,.72),(s*.135,.53,.46),'thigh_'+n); b('foot_'+n,(s*.135,.53,.46),(s*.13,.49,.13),'shin_'+n); b('hoof_'+n,(s*.13,.49,.13),(s*.13,.44,.0),'foot_'+n)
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
    c.part('body',sculpt(B,(-.36,-1.0,HZ-.42),(.36,.78,HZ+.70),.0125),'coat',['hips','spine','chest','neck'],uv=uv_cyl((0,.7,HZ),(0,-.8,HZ),ref=(0,0,1)),tris=6200,smooth=2,cav=True,p=4)
    # --- head
    hp=lambda x,y,z:(x,-.80+y,HZ+.50+z); H=S()
    H.add(ell(hp(0,-.015,.0),(.088,.125,.105))).add(cap(hp(0,-.06,-.02),hp(0,-.27,-.18),.080,.054),.05).add(ell(hp(0,-.31,-.215),(.058,.066,.056)),.03).mir(lambda s:ell(hp(s*.045,-.03,-.05),(.05,.095,.095)),.03)
    H.mir(lambda s:cap(hp(s*.045,-.10,.035),hp(s*.040,-.24,-.10),.022,.014),.02); H.mir(lambda s:ell(hp(s*.066,-.105,.012),(.030,.034,.028)),.012); H.mir(lambda s:ell(hp(s*.042,-.345,-.195),(.014,.014,.019)),.010,'cut'); H.mir(lambda s:cap(hp(s*.040,-.34,-.176),hp(s*.030,-.358,-.205),.012,.010),.012)
    cut=plane((0,.62,-.78),float(np.dot(np.array(hp(0,-.22,-.215)),(0,.62,-.78))))        # below this plane it is the jaw
    up=S(); up.ops=list(H.ops); up.keep(cut,.004); c.part('head',sculpt(up,hp(-.13,-.42,-.32),hp(.13,.16,.14),.0065),'coat',['neck','head'],uv=uv_planar(-.6,.6,HZ-.1,HZ+.9),tris=3600,smooth=1,cav=True,weights=lambda co:{'head':(t:=np.clip((-co[:,1]-.72)/.08,0,1)),'neck':1-t})
    j=S().add(cap(hp(0,-.075,-.125),hp(0,-.265,-.262),.050,.034)).add(ell(hp(0,-.29,-.272),(.036,.036,.022)),.02); c.part('jawm',sculpt(j,hp(-.1,-.38,-.36),hp(.1,.06,-.02),.0065),'coat',['jaw'],uv=uv_planar(-.6,.6,HZ-.1,HZ+.9),tris=900,smooth=1)
    c.part('muzzle',sculpt(S().add(ell(hp(0,-.325,-.218),(.060,.052,.058))).keep(cut,.004),hp(-.09,-.42,-.32),hp(.09,-.2,-.1),.0065),'point',['head'],tris=700,smooth=1)
    c.part('gum',sculpt(S().add(box(hp(0,-.29,-.243),(.036,.05,.012),.008,rotm(rx=-38))),hp(-.06,-.38,-.31),hp(.06,-.2,-.18),.006),'gum',['jaw'],tris=160)
    for i in range(6): x=(i-2.5)*.0115; q=hp(x,-.338,-.236); c.part('t%d'%i,sculpt(S().add(box(q,(.0052,.009,.013),.003,rotm(rx=-30))),np.array(q)-.03,np.array(q)+.03,.0045),'white',['head'],tris=60)
    for s in(1,-1):
        c.part('eye',sculpt(S().add(ell(hp(s*.079,-.112,.010),(.018,.026,.022))),hp(s*.079-.04,-.16,-.03),hp(s*.079+.04,-.06,.05),.005),'eye',['head'],tris=260,smooth=1)
        c.part('glint',sculpt(S().add(ell(hp(s*.0965,-.122,.018),(.004,.007,.006))),hp(s*.0965-.02,-.14,.0),hp(s*.0965+.02,-.10,.04),.0032),'white',['head'],tris=60)
        c.part('lid',tube(curve([hp(s*.082,-.143,.012),hp(s*.094,-.118,.036),hp(s*.088,-.078,.028)],8),.0075,6),'point',['head'])
        E=S().add(cap(hp(s*.047,.02,.09),hp(s*.062,.0,.205),.031,.006)).cut(cap(hp(s*.056,-.032,.10),hp(s*.066,-.02,.20),.021,.004),.006); c.part('ear',sculpt(E,hp(s*.055-.06,-.07,.04),hp(s*.055+.06,.08,.24),.006),'coat',['head'],uv=uv_planar(-.6,.6,HZ-.1,HZ+.9),tris=420,smooth=1)
    bz=drape(H,[hp(0,-1.2,z) for z in(.03,-.0,-.05,-.10,-.14)],t=.002); c.part('blaze',ribbon(list(bz),lambda t:.030-.012*t,.004),'cream',['head'])
    # --- legs
    for s,n in((1,'L'),(-1,'R')):
        F=S().add(cap((s*.135,-.36,.86),(s*.13,-.35,.50),.088,.049)).add(ell((s*.145,-.355,.76),(.062,.082,.13)),.04).add(ell((s*.13,-.352,.47),(.047,.051,.055)),.02).add(cap((s*.13,-.345,.45),(s*.13,-.35,.17),.034,.030),.02).add(ell((s*.13,-.352,.135),(.038,.041,.038)),.02)
        wf=lambda co,n=n:(lambda t,k:{'chest':1-t,'upperarm_'+n:t*(1-k),'forearm_'+n:t*k})(np.clip((.93-co[:,2])/.16,0,1),np.clip((.50-co[:,2])/.07,0,1))
        c.part('fore',sculpt(F,(s*.14-.14,-.52,.09),(s*.14+.14,-.18,.98),.0095),'coat',None,uv=uv_cyl((s*.13,-.35,0),(s*.13,-.35,1.2)),tris=1500,smooth=1,cav=True,weights=wf)
        c.part('sock',loft([((s*.13,-.349,.30),.034,.036),((s*.13,-.35,.17),.0335,.034),((s*.13,-.352,.13),.0405,.043),((s*.13,-.372,.075),.037,.040)],20),'point' if n=='R' else 'cream',None,weights=lambda co,n=n:(lambda k:{'forearm_'+n:1-k,'hand_'+n:k})(np.clip((.14-co[:,2])/.04,0,1)))
        c.part('hoof',loft([((s*.13,-.375,.075),.041,.045),((s*.13,-.388,.035),.048,.054),((s*.13,-.396,.0),.054,.061)],22,closed=(True,True),lip=0),'hoof',['hand_'+n])
        G=S().add(cap((s*.13,.44,1.04),(s*.148,.31,.74),.135,.092)).add(ell((s*.145,.47,.88),(.085,.12,.17)),.05).add(cap((s*.148,.31,.74),(s*.135,.525,.47),.076,.041),.05).add(ell((s*.135,.545,.47),(.038,.050,.062)),.02).add(cap((s*.135,.53,.44),(s*.13,.495,.17),.036,.032),.02).add(ell((s*.13,.49,.135),(.040,.043,.040)),.02)
        wh=lambda co,n=n:(lambda t,k,m:{'hips':1-t,'thigh_'+n:t*(1-k),'shin_'+n:t*k*(1-m),'foot_'+n:t*k*m})(np.clip((1.08-co[:,2])/.18,0,1),np.clip((.77-co[:,2])/.09,0,1),np.clip((.50-co[:,2])/.06,0,1))
        c.part('hind',sculpt(G,(s*.14-.18,.12,.09),(s*.14+.18,.72,1.24),.0095),'coat',None,uv=uv_cyl((s*.13,.45,0),(s*.13,.45,1.3)),tris=1900,smooth=1,cav=True,weights=wh)
        c.part('sock',loft([((s*.132,.512,.31),.036,.039),((s*.13,.495,.17),.0355,.037),((s*.13,.489,.13),.0425,.046),((s*.13,.468,.075),.039,.043)],20),'cream' if n=='R' else 'point',None,weights=lambda co,n=n:(lambda k:{'foot_'+n:1-k,'hoof_'+n:k})(np.clip((.14-co[:,2])/.04,0,1)))
        c.part('hoof',loft([((s*.13,.466,.075),.042,.047),((s*.13,.452,.035),.049,.056),((s*.13,.444,.0),.055,.063)],22,closed=(True,True),lip=0),'hoof',['hoof_'+n])
    # --- mane: a stiff crest that falls to her left, in moving locks; the forelock is tied up for the race
    crest=curve([(0,-.24,HZ+.27),(0,-.46,HZ+.36),(0,-.62,HZ+.50),(0,-.74,HZ+.62),(0,-.83,HZ+.65)],14)
    c.part('crest',tube(crest,lambda t:.030+.012*math.sin(t*3.1),10),'mane',['chest','neck'],p=4)
    for i in range(7):
        t=.10+i*.135; q=np.array(crest[int(t*14)]); s=-1; L=.24+.05*math.sin(i*2.1); P=[q+A(0,0,.02),q+A(s*.085,.01,-.03),q+A(s*.125,.03,-.03-L*.55),q+A(s*.13,.05,-.03-L)]; par='neck' if t>.3 else 'chest'; bn=dyn(c,f'lock{i}',par,[P[0],P[2],P[3]])
        c.part('lock',tube(curve(P,9),lambda u:.034*(1-u)**.7+.006,8,flat=1.7),'mane',[par]+bn,p=4)
    fk=[hp(0,-.0,.10),hp(0,-.03,.16),hp(0,-.02,.22)]; c.part('fore_tie',tube(curve(fk,6),lambda t:.026-.010*t,9),'mane',['head']); c.part('fore_rib',tube([hp(0,-.022,.13),hp(0,-.028,.155)],.030,12),'red',['head']); c.part('fore_top',sculpt(S().add(ell(hp(0,-.015,.235),(.034,.034,.026))),hp(-.05,-.07,.19),hp(.05,.04,.28),.007),'mane',['head'],tris=260)
    # --- tail, wrapped at the root
    T=[(0,.62,HZ+.10),(0,.74,HZ+.06),(0,.80,HZ-.14),(0,.82,HZ-.40),(0,.84,HZ-.66)]; bn=dyn(c,'tail','hips',T); c.part('tail',tube(curve(T,18),lambda t:.030+.055*math.sin(min(1,t*1.25)*math.pi)*.9*(1-.35*t)+.002,12),'mane',bn,p=4); c.part('wrap',tube(curve(T[:3],8)[:5],lambda t:.044,12),'red',['hips',bn[0]],p=4)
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

BASE=dict(hp=(0,0,0),b=(0,0,0),c=(0,0,0),n=(0,0,0),d=(0,0,0),j=0,yaw=20,flg=0,frg=0,hlg=0,hrg=0,fla=0,fra=0,hla=0,hra=0,fl=(0,0,0),fr=(0,0,0),hl=(0,0,0),hr=(0,0,0))
class Rig4:
    def __init__(s,c):
        s.c=c; s.rest={b:(np.array(h),np.array(t),p) for b,h,t,p in c.bones}; s.RB={b.name:np.array(b.matrix_local.to_3x3()) for b in c.rig.data.bones}
    def ik(s,a,m,e,A_,T,sgn,ref):  # knees bend forward in front (sgn 1), hocks backward
        l1=np.linalg.norm(m-a); l2=np.linalg.norm(e-m); d=T-A_; L=np.clip(np.linalg.norm(d),abs(l1-l2)+.02,(l1+l2)*.998); d=nrm(d); T=A_+d*L; x=(l1*l1-l2*l2+L*L)/(2*L); h=math.sqrt(max(0,l1*l1-x*x)); side=ref@np.array((1.,0,0)); p=np.cross(side,d)*sgn; p=nrm(p); M=A_+d*x+p*h
        def D(r0,r1,q0,q1): return fr(q1-q0,np.cross(side,q1-q0))@fr(r1-r0,np.cross(np.array((1.,0,0)),r1-r0)).T
        return D(a,m,A_,M),D(m,e,M,T),T
    def pose(s,p):
        R=s.rest; D={}; Y=Rz(-float(p['yaw'])); Db=eul(p['b']); Dc=eul(p['c'])@Db; Dn=eul(p['n'])@Dc; Dd=eul(p['d'])@Dn; hp=R['hips'][0]+W(p['hp'])
        D['hips']=Db; D['spine']=slerp(Db,Dc,.5); D['chest']=Dc; D['neck']=Dn; D['head']=Dd; D['jaw']=Dd@Rx(-float(p['j']))
        P1=hp+Db@(R['spine'][0]-R['hips'][0]); P2=P1+D['spine']@(R['chest'][0]-R['spine'][0])
        for sg,n in((1,'L'),(-1,'R')):
            k='f'+n.lower(); U,F_,Hn=R['upperarm_'+n],R['forearm_'+n],R['hand_'+n]; J0=P2+Dc@(U[0]-R['chest'][0]); g=float(p[k+'g']); o=W(p[k]); tw=Hn[0]+o; tb=J0+Dc@(Hn[0]-U[0]+o); T=tw*(1-g)+tb*g; ref=slerp(np.eye(3),Dc,g if g>0 else .0)
            D['upperarm_'+n],D['forearm_'+n],T=s.ik(U[0],F_[0],Hn[0],J0,T,1,ref); D['hand_'+n]=slerp(np.eye(3),D['forearm_'+n],.35+.6*g)@Rx(float(p[k+'a']))
            k='h'+n.lower(); Th,Sh,Ft,Ho=R['thigh_'+n],R['shin_'+n],R['foot_'+n],R['hoof_'+n]; J0=hp+Db@(Th[0]-R['hips'][0]); g=float(p[k+'g']); o=W(p[k]); tw=Ho[0]+o; tb=J0+Db@(Ho[0]-Th[0]+o); T=tw*(1-g)+tb*g; dr=nrm(T-J0); d0=nrm(Ho[0]-Th[0]); a=math.atan2(dr[1],-dr[2])-math.atan2(d0[1],-d0[2]); lift=max(0,np.linalg.norm(Ho[0]-Th[0])-np.linalg.norm(T-J0))
            Df=Rx(math.degrees(a)*.9+float(p[k+'a'])-lift*95); hk=T-Df@(Ho[0]-Ft[0]); D['thigh_'+n],D['shin_'+n],hk2=s.ik(Th[0],Sh[0],Ft[0],J0,hk,1,np.eye(3)); D['foot_'+n]=Df; D['hoof_'+n]=slerp(np.eye(3),Df,.4+.5*g)
        D={k:Y@v for k,v in D.items()}; return Y@hp,D
    def bake(s,name,track,step=2):
        rig=s.c.rig; rig.animation_data_create(); act=bpy.data.actions.new(name); act.use_fake_user=True; rig.animation_data.action=act; n=len(track)-1; last={}
        for f in sorted(set(list(range(0,n,step))+[n])):
            hp,D=s.pose(track[f])
            for b,d in D.items():
                pb=rig.pose.bones[b]; par=s.rest[b][2]; Rb=s.RB[b]; q=q_from(Rb.T@(D[par].T if par else np.eye(3))@d@Rb)
                if b in last and q.dot(last[b])<0: q.negate()
                last[b]=q.copy(); pb.rotation_mode='QUATERNION'; pb.rotation_quaternion=q; pb.keyframe_insert('rotation_quaternion',frame=f,group=b)
                if b=='hips': pb.location=(s.RB['hips'].T@(hp-s.rest['hips'][0])).tolist(); pb.keyframe_insert('location',frame=f,group=b)

def gait(f,n,amp,lift,order,p,bob=0,air=.5):
    """order: when each hoof lands, as a fraction of the stride"""
    for k,ph in order.items():
        t=(f/n+ph)%1
        if t<air: u=t/air; x=-amp+2*amp*(.5-.5*math.cos(u*math.pi)); z=math.sin(u*math.pi)*lift; a=(1-u)*42
        else: u=(t-air)/(1-air); x=amp-2*amp*u; z=0; a=0
        p[k][0]+=x; p[k][2]+=z; p[k+'a']=p[k+'a']+a

def clips():
    X=lambda **k:k; C={}; FD={}; pi2=2*math.pi
    def clip(n,keys,total,fd=None,extra=None): C[n]=(keys,total,extra); FD[n]=dict(n=total,**({'s':fd[0],'a':fd[1]} if fd else {}))
    def idle(f,p):
        a=f/160*pi2; p['hp'][2]+=.008*math.sin(a*2); p['n'][1]+=3*math.sin(a*2-.6); p['n'][0]+=9*math.sin(a); p['d'][1]+=3*math.sin(a*2-1.2); p['c'][1]+=1.0*math.sin(a*2)
        if 96<f<136: u=(f-96)/40; w=math.sin(u*math.pi*2.999)**2*(1 if u<1 else 0); p['fr'][2]+=.13*w; p['fr'][0]+=.06*w; p['fra']=p['fra']+35*w; p['n'][1]+=5*w     # pawing the ground
        if 20<f<44: p['d'][2]+=9*math.sin((f-20)/24*pi2)
    clip('idle',[(0,{},'l'),(160,{},'l')],160,extra=idle)
    def walk(dr):
        def ex(f,p):
            g=f if dr>0 else 36-f; gait(g,36,.19,.11,dict(hl=0,fl=.75,hr=.5,fr=.25),p,air=.42); a=f/36*pi2; p['n'][1]+=5*math.sin(a*2)+4; p['hp'][2]+=.010*math.sin(a*2); p['b'][2]+=2*math.sin(a); p['hp'][1]+=.012*math.sin(a)
        return ex
    clip('walkF',[(0,{},'l'),(36,{},'l')],36,extra=walk(1)); clip('walkB',[(0,{},'l'),(36,{},'l')],36,extra=walk(-1))
    def gal(f,p,T=16,amp=.40):
        a=f/T*pi2; gait(f,T,amp,.26,dict(hl=0,hr=.88,fl=.46,fr=.32),p,air=.62); s=math.sin(a); p['b'][1]+=9*s; p['c'][1]+=-5*math.sin(a+.8); p['hp'][2]+=.07*math.sin(a+.7)-.02; p['n'][1]+=16+11*math.sin(a+.4); p['d'][1]-=12
    clip('gallop',[(0,{},'l'),(48,{},'l')],48,extra=gal)
    clip('dashF',[(0,{},'l'),(6,X(hp=(.10,0,-.06),n=(0,18,0),d=(0,-14,0)),'o'),(20,{},'s')],20,extra=lambda f,p:gait(f,20,.30*math.sin(min(1,f/20)*math.pi),.2,dict(hl=0,hr=.9,fl=.5,fr=.4),p,air=.6))
    clip('dashB',[(0,{},'l'),(6,X(hp=(-.10,0,.04),b=(0,-7,0),n=(0,-14,0),fl=(-.12,0,.2),fr=(-.16,0,.16),hl=(-.12,0,.03),hr=(-.18,0,.0)),'o'),(22,{},'s')],22)
    cr=X(hp=(0,0,-.17),b=(0,3,0),c=(0,7,0),n=(0,34,0),d=(0,-18,0),fl=(.10,.05,0),fr=(.02,-.05,0),hl=(.06,.05,0),hr=(.14,-.05,0))
    c_=lambda **k:{**cr,**k}
    clip('crouch',[(0,{},'l'),(6,cr,'o'),(60,cr,'l')],60,extra=lambda f,p:p['n'].__setitem__(1,p['n'][1]+3*math.sin((f-6)/54*pi2)) if f>6 else None)
    tk=X(hp=(0,0,.06),b=(0,-8,0),n=(0,-4,0),flg=1,frg=1,hlg=1,hrg=1,fl=(.14,0,.34),fr=(.08,0,.30),hl=(-.10,0,.16),hr=(-.02,0,.22),fla=50,fra=50)
    clip('jump',[(0,cr,'l'),(5,X(hp=(0,0,.05),b=(0,-26,0),c=(0,-6,0),n=(0,-10,0),flg=1,frg=1,fl=(.16,0,.34),fr=(.10,0,.30),hl=(-.05,0,0),hr=(-.10,0,0)),'o'),(20,tk,'s'),(36,X(hp=(0,0,.02),b=(0,16,0),n=(0,-14,0),flg=1,frg=1,hlg=1,hrg=1,fl=(.10,0,.06),fr=(.04,0,.04),hl=(-.16,0,.18),hr=(-.10,0,.22)),'s'),(46,{},'s')],46)
    clip('land',[(0,X(b=(0,8,0)),'l'),(4,c_(hp=(0,0,-.14)),'o'),(12,{},'s')],12)
    bk=X(hp=(-.08,0,-.05),b=(0,-4,0),c=(0,-4,0),n=(0,-22,0),d=(0,30,0),fl=(.04,0,.0),fr=(.02,0,.26),fra=60,frg=0)
    clip('block',[(0,{},'l'),(4,bk,'o'),(30,bk,'l')],30); bc=c_(n=(0,8,0),d=(0,26,0),fr=(.06,0,.14),fra=50); clip('blockC',[(0,cr,'l'),(4,bc,'o'),(30,bc,'l')],30)
    clip('hitH',[(0,{},'l'),(4,X(hp=(-.12,0,-.02),b=(0,-7,0),c=(0,-8,4),n=(26,-34,12),d=(10,-16,8),j=18,fl=(-.02,0,.05)),'o'),(13,X(hp=(-.08,0,-.02),b=(0,-3,0),n=(12,-14,5),j=8),'s'),(24,{},'s')],24)
    clip('hitL',[(0,{},'l'),(4,X(hp=(-.13,0,-.09),b=(0,5,0),c=(0,12,0),n=(-6,30,-6),d=(0,22,0),j=14),'o'),(13,X(hp=(-.08,0,-.05),c=(0,6,0),n=(0,14,0),j=6),'s'),(24,{},'s')],24)
    clip('hitC',[(0,cr,'l'),(4,c_(hp=(-.13,0,-.19),n=(20,14,10),d=(0,-24,0),j=16),'o'),(22,cr,'s')],22)
    al=dict(flg=1,frg=1,hlg=1,hrg=1); air=X(hp=(0,0,-.10),b=(0,-46,-12),c=(0,-6,-6),n=(8,-10,-8),d=(0,-16,0),j=20,fl=(.20,0,.22),fr=(.04,0,.36),hl=(.14,0,.12),hr=(-.06,0,.20),**al)
    lie=X(hp=(0,0,-.86),b=(0,0,-82),c=(0,2,-2),n=(0,6,0),d=(0,8,0),j=6,yaw=14,fl=(.12,0,.10),fr=(.02,0,.04),hl=(.10,0,.12),hr=(-.02,0,.06),**al)
    clip('launch',[(0,X(hp=(-.05,0,.02),b=(0,-14,-4),n=(10,-24,-6),j=16,**al),'l'),(10,air,'o'),(40,{**air,'b':(0,-26,-40)},'l')],40)
    clip('ground',[(0,{**air,'hp':(0,0,-.40),'b':(0,-14,-60)},'l'),(5,{**lie,'hp':(0,0,-.84),'fl':(.12,0,.34),'hl':(.1,0,.30)},'i'),(11,{**lie,'hp':(0,0,-.76)},'o'),(18,lie,'i'),(60,lie,'l')],60)
    clip('getup',[(0,lie,'l'),(10,X(hp=(-.05,0,-.50),b=(0,-14,-26),c=(0,-6,0),n=(0,-22,0),fl=(.20,0,0),fr=(.05,0,.06),hl=(.20,0,.0),hr=(.12,0,.0)),'s'),(20,X(hp=(0,0,-.14),b=(0,-3,-4),n=(0,8,0)),'s'),(28,{},'s')],28)
    # ---- attacks
    bite=X(hp=(.10,0,-.02),b=(0,2,0),n=(0,30,0),d=(0,-34,0),j=4); clip('lp',[(0,{},'l'),(2,X(n=(0,-16,0),d=(0,6,0),j=26),'s'),(4,bite,'o'),(7,bite,'l'),(15,{},'s')],15,(4,3))
    clip('clp',[(0,cr,'l'),(3,c_(n=(0,20,0),j=24),'s'),(5,c_(hp=(.10,0,-.17),n=(0,46,0),d=(0,-48,0),j=3),'o'),(8,c_(hp=(.10,0,-.17),n=(0,46,0),d=(0,-48,0),j=3),'l'),(16,cr,'s')],16,(5,3))
    kf=X(hp=(-.02,0,.0),b=(0,-6,0),c=(0,-4,0),n=(0,-12,0),frg=1,fr=(.62,0,.40),fra=-30,fl=(.02,0,0)); clip('lk',[(0,{},'l'),(3,X(hp=(-.03,0,0),n=(0,-8,0),frg=1,fr=(.18,0,.40),fra=60),'s'),(6,kf,'o'),(9,kf,'l'),(18,{},'s')],18,(6,3))
    lo=c_(hp=(-.02,0,-.15),fr=(.60,-.02,.10),fra=-20); clip('clk',[(0,cr,'l'),(6,lo,'o'),(9,lo,'l'),(19,cr,'s')],19,(6,3))
    # heavy punch: a headbutt with the whole neck; heavy kick: rears and strikes with both front hooves
    hb=X(hp=(.20,0,-.05),b=(0,5,0),c=(0,8,0),n=(0,38,0),d=(0,14,0),fl=(.24,0,0),fr=(.10,0,0),hl=(-.04,0,0),hr=(.02,0,0)); clip('hp',[(0,{},'l'),(6,X(hp=(-.10,0,-.02),b=(0,-5,0),n=(0,-38,0),d=(0,10,0),j=8),'s'),(9,hb,'o'),(13,{**hb,'n':(0,46,0)},'l'),(29,{},'s')],29,(9,4))
    rear=X(hp=(-.10,0,-.16),b=(0,-52,0),c=(0,-6,0),n=(0,14,0),d=(0,18,0),j=16,flg=1,frg=1,fl=(.30,0,.40),fr=(.16,0,.52),fla=40,fra=60,hl=(.10,0,0),hr=(.0,0,0))
    clip('hk',[(0,{},'l'),(7,rear,'s'),(11,{**rear,'hp':(.10,0,-.14),'b':(0,-34,0),'n':(0,-4,0),'fl':(.72,0,.52),'fr':(.60,0,.66),'fla':-20,'fra':-20},'o'),(15,{**rear,'hp':(.12,0,-.12),'b':(0,-24,0),'fl':(.66,0,.36),'fr':(.56,0,.46),'fla':-10,'fra':-10},'l'),(33,{},'s')],33,(11,4))
    sw=c_(yaw=-30,hp=(.0,0,-.16),fr=(.55,.30,.05),fl=(.40,.10,.03)); clip('chk',[(0,cr,'l'),(5,c_(yaw=50,hp=(-.05,0,-.17)),'s'),(9,sw,'o'),(13,{**sw,'yaw':-52},'l'),(34,cr,'s')],34,(9,4))
    up=X(hp=(-.06,0,-.10),b=(0,-60,0),c=(0,-10,0),n=(0,-18,0),d=(0,-20,0),j=22,flg=1,frg=1,fl=(.50,0,.42),fr=(.38,0,.60),fla=0,fra=0,hl=(.12,0,0),hr=(.02,0,0)); clip('chp',[(0,cr,'l'),(4,c_(hp=(-.02,0,-.22),n=(0,44,0)),'s'),(7,up,'o'),(12,{**up,'hp':(-.06,0,-.05)},'l'),(24,X(hp=(-.02,0,-.03),b=(0,-14,0),flg=0,frg=0),'s'),(34,{},'s')],34,(7,5))
    clip('jp',[(0,tk,'l'),(3,{**tk,'n':(0,-30,0)},'s'),(6,{**tk,'b':(0,12,0),'n':(0,34,0),'d':(0,16,0)},'o'),(16,{**tk,'b':(0,14,0),'n':(0,36,0),'d':(0,16,0)},'l'),(30,tk,'s')],30,(6,10))
    st=X(hp=(0,0,.02),b=(0,20,0),n=(0,-10,0),flg=1,frg=1,hlg=1,hrg=1,fl=(.44,0,.10),fr=(.30,0,.02),hl=(-.2,0,.30),hr=(-.14,0,.34)); clip('jk',[(0,tk,'l'),(6,st,'o'),(18,st,'l'),(32,tk,'s')],32,(6,12))
    gb=X(hp=(.14,0,-.02),n=(0,26,0),d=(0,-26,0),j=2); clip('throw',[(0,{},'l'),(3,X(hp=(.04,0,0),n=(0,6,0),j=28),'s'),(5,gb,'o'),(8,gb,'l'),(26,{},'s')],26,(5,3))
    # throw: takes the jacket in her teeth and slings
    clip('throwHit',[(0,gb,'l'),(10,X(hp=(-.04,0,-.02),n=(0,36,0),d=(0,-20,0),j=2),'s'),(20,X(hp=(-.06,0,-.02),b=(0,-12,0),n=(-60,-42,0),d=(-20,-20,0),j=2),'s'),(28,X(hp=(-.02,0,-.04),yaw=64,b=(0,2,0),n=(-88,14,-10),d=(-20,0,0),j=20),'x'),(48,{},'s')],48)
    clip('thrown',[(0,X(n=(0,10,0),j=10),'l'),(12,X(hp=(.1,0,.0),b=(0,16,0),j=18,**al),'s'),(20,X(hp=(0,0,.10),b=(0,40,-40),j=20,**al),'s'),(28,lie,'i'),(60,lie,'l')],60)
    clip('grab',[(0,gb,'l'),(46,{},'s')],46)
    clip('win',[(0,{},'l'),(12,cr,'s'),(26,{**rear,'hp':(-.12,0,-.14),'b':(0,-64,0),'n':(0,-6,0),'j':26},'o'),(62,{**rear,'hp':(-.12,0,-.14),'b':(0,-62,0),'n':(0,-2,0),'j':20},'l'),(74,X(hp=(.02,0,-.05),n=(0,10,0)),'s'),(100,X(n=(0,-12,0),d=(0,8,0)),'s')],100,extra=lambda f,p:[p.__setitem__(k,p[k]+np.array((.10*math.sin(f*.42+q),0,.12*math.cos(f*.42+q)))) for k,q in(('fl',0),('fr',2.4))] if 26<=f<=62 else None)
    # intro: trots in place with a rider, bucks him off (frame 46), looks round at him, faces front
    bu=X(hp=(-.02,0,.16),b=(0,34,0),c=(0,-10,0),n=(0,30,0),d=(0,10,0),hlg=1,hrg=1,hl=(-.52,0,.30),hr=(-.46,0,.36),hla=-30,hra=-30,fl=(.06,0,0),fr=(-.02,0,0),j=16)
    clip('intro',[(0,{},'l'),(26,{},'l'),(34,{**rear,'b':(0,-30,0),'j':8},'s'),(44,bu,'s'),(50,bu,'l'),(60,X(hp=(0,0,-.05),n=(0,10,0)),'s'),(74,X(n=(-74,-6,0),d=(-26,0,0)),'s'),(92,X(n=(-74,-2,0),d=(-26,4,0),j=12),'l'),(108,{},'s')],108)
    # specials
    st2=X(hp=(.04,0,-.10),b=(0,8,0),c=(0,8,0),n=(0,22,0),fl=(.20,0,0),fr=(.10,0,0),hl=(.02,0,0)); clip('s1',[(0,{},'l'),(9,{**rear,'b':(0,-44,0)},'s'),(14,st2,'x'),(22,st2,'l'),(40,{},'s')],40)
    clip('s2',[(0,{},'l'),(7,X(hp=(-.14,0,-.10),b=(0,-6,0),n=(0,-14,0)),'s'),(11,X(hp=(.08,0,0)),'o'),(32,X(hp=(.08,0,0)),'l'),(50,{},'s')],50,(11,20),extra=lambda f,p:gal(f-11,p,12,.46) if 11<=f<=33 else None)
    hk_=X(yaw=196,hp=(.0,0,.10),b=(0,36,0),c=(0,6,0),n=(24,30,0),d=(0,6,0),j=10,hlg=1,hrg=1,hl=(-.88,0,.52),hr=(-.80,0,.62),hla=-52,hra=-52,fl=(.04,0,0),fr=(-.04,0,0))
    clip('s3',[(0,{},'l'),(8,X(yaw=130,hp=(0,0,-.10),n=(40,10,0),fl=(.05,.1,.05)),'s'),(12,X(yaw=196,hp=(.02,0,-.02),b=(0,14,0),n=(30,10,0),hlg=1,hrg=1,hl=(-.10,0,.40),hr=(-.05,0,.42)),'s'),(15,hk_,'x'),(20,hk_,'l'),(32,X(yaw=196,hp=(0,0,-.05),n=(20,4,0)),'s'),(46,X(yaw=380),'s')],46,(14,5))
    clip('sup1',[(0,{},'l'),(6,X(hp=(-.12,0,-.10),n=(0,-20,0),j=20),'s'),(9,X(hp=(.08,0,0)),'o'),(28,X(hp=(.08,0,0)),'l'),(48,{},'s')],48,(9,18),extra=lambda f,p:gal(f-9,p,10,.50) if 9<=f<=28 else None)
    call=X(**{**rear,'hp':(-.12,0,-.14),'b':(0,-60,0),'n':(0,-20,0),'d':(0,-26,0),'j':30}); clip('sup',[(0,{},'l'),(14,cr,'s'),(30,call,'o'),(70,call,'l'),(82,X(hp=(.02,0,-.06)),'s'),(102,{},'s')],102,extra=lambda f,p:[p.__setitem__(k,p[k]+np.array((.10*math.sin(f*.36+q),0,.12*math.cos(f*.36+q)))) for k,q in(('fl',0),('fr',2.4))] if 30<=f<=70 else None)
    clip('sup3',[(0,{},'l'),(6,X(hp=(-.08,0,-.04),n=(0,-34,0),j=10),'s'),(9,hb,'x'),(16,hb,'l'),(44,{},'s')],44,(9,5))
    ck=[(0,hb,'l'),(12,X(hp=(0,0,-.10),n=(0,40,0)),'s'),(24,X(hp=(.02,0,.04),b=(0,-20,0),n=(0,-40,0),j=14),'o'),(36,X(yaw=196,hp=(0,0,-.06),n=(20,6,0)),'s'),(43,hk_,'x'),(50,hk_,'l'),(62,X(yaw=196,hp=(0,0,-.06),n=(40,-10,0)),'s'),(76,X(yaw=380,hp=(0,0,-.12),n=(0,10,0)),'s'),(88,X(yaw=380,hp=(.05,0,0)),'s'),(124,X(yaw=380,hp=(.05,0,0)),'l'),(134,{**rear,'yaw':380,'b':(0,-60,0)},'s'),(144,{**st2,'yaw':380,'hp':(.06,0,-.16)},'x'),(164,{**st2,'yaw':380,'hp':(.06,0,-.12)},'l'),(190,X(yaw=380),'s')]
    clip('cine',ck,190,extra=lambda f,p:gal(f-88,p,12,.46) if 88<=f<=124 else None)
    return C,FD

def spring4(name,out,fd):
    """same idea as moves.life: neck, head and jaw trail the body and settle"""
    n=len(out)-1; loop=name in('idle','walkF','walkB','gallop'); src=(out[:-1]*2+out) if loop else out; N=len(src); w=np.ones(N)
    if fd and 's' in fd:
        for f in range(N): w[f]=np.clip(max((fd['s']-3-f)/4,(f-fd['s']-min(fd['a'],8))/5),0,1)
    if not loop:
        for f in range(N): w[f]*=min(1,f/3)*min(1,(N-1-f)/7)
    res=[{k:np.array(v,float).copy() for k,v in p.items()} for p in src]
    for k,om,ze,lim in(('n',.55,.5,15),('d',.48,.45,14),('c',.7,.6,8)):
        x=np.array([p[k] for p in src],float); y=x[0].copy(); v=np.zeros_like(y); o=np.zeros_like(x)
        for f in range(N):
            for _ in range(2): v+=((x[f]-y)*om*om-2*ze*om*v)*.5; y=y+v*.5
            o[f]=y
        d=o-x; L=np.linalg.norm(d,axis=1)[:,None]; d*=lim*np.tanh(L/lim)/np.maximum(L,1e-9)
        for f in range(N): res[f][k]=x[f]+d[f]*w[f]
    return res[n:2*n+1] if loop else res

def animate(c):
    r=Rig4(c); C,FD=clips()
    for n,(keys,total,extra) in C.items(): r.bake(n,spring4(n,solve_track(BASE,keys,total,extra),FD[n]),2 if FD[n].get('s') is None else 1)
    c.rig.animation_data.action=bpy.data.actions['idle']; bpy.context.scene.frame_end=160
    f=os.path.join(HERE,'..','assets','frames.json'); d=json.load(open(f))
    FD['_pts']={k:[b]+[round(float(x),4) for x in p] for k,(b,p) in dict(handL=('hand_L',(.13,-.40,.02)),handR=('hand_R',(-.13,-.40,.02)),footR=('hoof_R',(-.13,.45,.02)),footL=('hoof_L',(.13,.45,.02)),mouth=('head',(0,-1.15,HZ+.25)),chest=('chest',(0,-.5,HZ)),saddle=('spine',(0,.0,HZ+.33))).items()}
    d[c.name]=FD; json.dump(d,open(f,'w'),separators=(',',':'))
