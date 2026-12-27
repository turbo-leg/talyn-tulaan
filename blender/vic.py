"""The last thing the winner of a match does: one move that ends on an accent. js/victory.js stops the clock there and turns the picture
into a poster, so the pose at the accent is the picture. The clip runs on a little so that the springs are still alive at that frame.
Frames of the accent, the cameras and the sounds: VIC in js/victory.js."""
import math, numpy as np
X=lambda **k:k
S=lambda f,a,b:(lambda t:t*t*(3-2*t))(float(np.clip((f-a)/(b-a),0,1)))
mix=lambda a,b,t:np.array(a,float)*(1-t)+np.array(b,float)*t
nrm=lambda v:np.array(v,float)/np.linalg.norm(v)
def noto():
    """the sabre goes home: puts his right hand where the blade slides into the scabbard on his left hip, his left hand at its mouth. Frames as in the clip 'vic'"""
    from moves import eul,W
    from outcome import rot
    HZ,LL=1.019,.888
    def mouth(p):      # of the scabbard on his left hip (js/victory.js hangs it there), forward, left, up in metres
        h=W(p['hp'])*LL+np.array((0,0,HZ))+eul(p['h'])@W((.13,.185,.035)); return np.array((-h[1],h[0],h[2]))
    IN=[(92,.875),(100,.85),(128,.215),(142,.205),(148,.082),(170,.082)]      # hand to mouth, along the blade
    DIR=[(60,(-.30,.80,.35)),(92,(-.62,.74,-.10)),(128,(-.80,.55,-.24)),(148,(-.86,.46,-.20)),(170,(-.86,.46,-.20))]
    def at(K,f):
        if f<=K[0][0]: return np.array(K[0][1],float)
        for (a,u),(b,v) in zip(K,K[1:]):
            if f<=b: return mix(u,v,S(f,a,b) if b!=148 else (f-a)/(b-a))
        return np.array(K[-1][1],float)
    def go(f,p,turned=False):
        m=mouth(p); d=nrm(at(DIR,f)); d=rot(d,p['h'][0]+18) if turned else d; k=S(f,58,92)
        if k>0: p['ra']=m-d*float(at(IN,f)); p['rak']=np.array(k); p['wR']=mix(p['wR'],d,k)
        q=S(f,62,88); p['la']=m+np.array((.02,.03,-.015)); p['lak']=np.array(q)
    return go
def people(name,st,clip):
    if name=='tomor':
        # one flick clears the blade; the point draws a slow arc, finds the mouth of the scabbard on its own, slides in, waits, and clicks
        noto=globals()['noto']()
        # the camera is on his left: a negative turn is toward us
        stand=X(lf=(.26,.10,0),rf=(-.26,-.08,0),lfr=(-10,0),rfr=(-52,0),hp=(0,0,-.07),h=(-14,0,0))
        wide=X(lf=(.40,.12,0),rf=(-.40,-.10,0),lfr=(-14,0),rfr=(-62,0))
        s_=lambda **k:{**stand,**k}
        hi=s_(hp=(-.05,0,-.05),h=(6,-4,0),c=(22,-10,-4),n=(-20,-6,0),rh=(-.10,.10,.98),re=(-.2,-1,.2),wR=(-.72,.30,.52),wRk=1,lh=(.22,.30,-.84))
        lo=s_(hp=(.06,0,-.20),h=(-30,10,0),c=(-46,20,5),n=(-56,12,0),rh=(.72,-.10,-.62),re=(-.4,-1,.1),wR=(.62,-.10,-.76),wRk=1,lh=(-.42,.40,-.70),**wide)
        arc=s_(hp=(.0,0,-.10),h=(-16,2,0),c=(-18,3,0),n=(-52,8,0),rh=(.86,-.06,.30),re=(-.2,-1,-.4),wR=(-.10,.74,.66),wRk=1,lh=(.10,.30,-.80),le=(-.7,1,-.1))
        en=s_(hp=(.0,0,-.13),h=(-12,3,0),c=(-8,6,0),n=(-50,14,0),rh=(.80,-.34,-.30),re=(-.2,-1,.1),wRk=1,le=(-.6,1,.2),**wide)
        cl=s_(hp=(.02,0,-.20),h=(-24,5,0),c=(-34,12,3),n=(-52,22,0),rh=(.40,.36,-.70),re=(.2,-1,.6),wRk=1,le=(-.6,1,.25),**wide)
        clip('vic',[(0,s_(hp=(0,0,-.06),c=(-16,4,0),n=(-46,12,0),rh=(.34,-.24,-.80),wR=(.62,-.10,-.74),wRk=1,lh=(.08,.32,-.86)),'l'),(8,s_(hp=(0,0,-.10),c=(-20,8,0),n=(-46,18,0),rh=(.40,-.14,-.74),wR=(.62,0,-.74),wRk=1,lh=(.08,.32,-.86)),'s'),
            (21,hi,'s'),(25,{**hi,'hp':(-.06,0,-.04)},'l'),(31,lo,'x'),(48,{**lo,'hp':(.06,0,-.18),'n':(-54,14,0)},'l'),(72,arc,'s'),(92,en,'s'),(128,{**cl,'n':(-46,32,0),'c':(-24,14,2),'hp':(.02,0,-.16)},'s'),(141,{**cl,'n':(-46,33,0),'c':(-22,13,2),'hp':(.01,0,-.15)},'s'),(148,cl,'x'),(170,cl,'l')],170,extra=noto)
    def stride(f,p,f1,T,A,lift):      # an easy walk that ends on frame f1
        k=1-S(f,f1-10,f1); t=f/T*2*math.pi
        for q,ph in(('l',0),('r',math.pi)): a=t+ph; p[q+'f'][0]+=A*math.cos(a)*k; p[q+'f'][2]+=max(0,-math.sin(a))*lift*k; p[q+'fr'][1]+=24*max(0,-math.sin(a+.6))*k; p[q+'h'][0]-=.14*math.cos(a)*k
        p['hp'][2]+=(.018*math.cos(2*t)-.012)*k; p['c'][0]+=5*math.cos(t)*k; p['h'][0]-=4*math.cos(t)*k; return k,t
    if name=='khuder':
        # walks into the light, turns (js), gathers himself, opens his wings, one foot goes up, and comes down
        flat=X(h=(0,3,0),c=(0,8,0),n=(-15,6,0),lfr=(-10,0),rfr=(10,0),lf=(0,.10,0),rf=(0,-.10,0)); f_=lambda **k:{**flat,**k}
        W=lambda x,u,**k:f_(lh=(x,.93,u),rh=(x,-.93,u),le=(-.2,.3,-1),re=(-.2,-.3,-1),**k)
        big=X(lf=(.02,.34,0),rf=(.02,-.34,0),lfr=(-34,0),rfr=(34,0))
        last=W(.30,.22,hp=(0,0,-.34),**{**big,'c':(0,30,0),'n':(-15,40,0),'h':(0,12,0)})
        def ex(f,p):
            if f<46: k,t=stride(f,p,46,38,.24,.13); p['hp'][1]+=.05*math.sin(t)*k; p['c'][2]-=6*math.sin(t-.3)*k
        clip('vic',[(0,f_(hp=(0,0,-.05),lh=(.04,.42,-.80),rh=(.04,-.42,-.80)),'l'),(42,f_(hp=(0,0,-.05),lh=(.04,.42,-.80),rh=(.04,-.42,-.80)),'l'),
            (58,f_(hp=(0,0,-.32),c=(0,36,0),n=(-15,30,0),lh=(.40,-.40,-.52),rh=(.40,.40,-.52),**{k:v for k,v in big.items() if k[1:]!='x'}),'s'),(62,f_(hp=(0,0,-.33),c=(0,37,0),n=(-15,31,0),lh=(.40,-.42,-.53),rh=(.40,.42,-.53),**big),'l'),
            (76,W(.0,.30,hp=(0,0,.0),c=(0,-10,0),n=(-15,-16,0),**{'lf':(.02,.24,0),'rf':(.02,-.24,0),'lfr':(-24,0),'rfr':(24,0)}),'b'),
            (94,{**W(.0,.52,hp=(0,.13,-.02),c=(0,-6,-9),n=(-15,-10,6)),'h':(0,0,-6),'lf':(.0,.20,0),'rf':(.16,-.38,.62),'rk':(.5,-1.2,.6),'rfr':(40,14)},'s'),
            (102,{**W(.0,.62,hp=(0,.14,-.01),c=(0,-8,-11),n=(-15,-12,7)),'h':(0,0,-7),'lf':(.0,.20,0),'rf':(.18,-.40,.70),'rk':(.5,-1.2,.6),'rfr':(40,10)},'l'),
            (109,last,'i'),(114,{**last,'hp':(0,0,-.36)},'o'),(130,{**last,'hp':(0,0,-.33)},'s')],130,extra=ex)
    if name=='nomin':
        # already leaving. One arrow goes straight up, and she does not look after it. The falcon lands (js); the arrow comes back (js)
        bw=X(lh=(.10,.22,-.90),wL=(.25,.0,1),wLk=1); w_=lambda **k:{**X(hp=(0,0,-.03),h=(4,2,0),c=(6,3,0),n=(-12,4,0),lf=(0,.06,0),rf=(0,-.06,0),lfr=(-4,0),rfr=(8,0),rh=(.06,-.30,-.86)),**bw,**k}
        up=dict(lh=(.16,-.04,.98),wL=(-1,.10,.12),wLk=1,le=(-.6,.8,0)); st2=X(lf=(.24,.07,0),rf=(-.24,-.07,0),lfr=(-4,0),rfr=(40,0))
        glove=w_(hp=(.0,0,-.04),h=(16,0,0),c=(38,-4,3),n=(24,-6,0),rh=(-.52,-.56,.30),re=(-.6,-.2,-1),**st2)
        clip('vic',[(0,w_(),'l'),(30,w_(),'l'),(42,w_(**up,c=(20,-2,0),rh=(.12,.10,.66),re=(-.6,-1,-.3),**st2),'s'),(56,w_(**{**up,'lh':(.14,-.02,.99)},hp=(0,0,-.08),c=(34,-5,0),n=(-14,6,0),rh=(.04,-.12,.10),re=(-.8,-1,-.1),**st2),'s'),(60,w_(**{**up,'lh':(.14,-.02,.99)},hp=(0,0,-.07),c=(34,-5,0),n=(-14,6,0),rh=(.04,-.12,.08),re=(-.8,-1,-.1),**st2),'l'),
            (64,w_(**{**up,'lh':(.13,.0,.985),'wL':(-.9,.1,-.4)},hp=(0,0,-.05),c=(36,-6,0),n=(-14,6,0),rh=(-.30,-.52,.02),re=(-.8,-1,-.4),**st2),'x'),(76,w_(hp=(0,0,-.03),c=(14,3,0),n=(-8,8,0),rh=(-.05,-.34,-.70),lh=(.34,.12,-.70),**st2),'s'),
            (92,glove,'s'),(101,{**glove,'rh':(-.55,-.58,.40)},'l'),(106,{**glove,'hp':(0,0,-.09),'rh':(-.52,-.56,.04),'c':(42,3,6)},'x'),(118,{**glove,'rh':(-.58,-.58,.14)},'s'),(128,{**glove,'rh':(-.58,-.58,.13)},'l'),
            (138,{**glove,'c':(44,-1,-3),'h':(20,0,0),'n':(80,6,-6),'rh':(-.62,-.58,.10)},'o'),(160,{**glove,'c':(44,-1,-3),'h':(20,0,0),'n':(80,7,-6),'rh':(-.62,-.58,.10)},'l')],160,
            extra=lambda f,p:stride(f,p,34,36,.19,.10) if f<34 else None)
    if name=='tselmeg':
        # her back; the drum goes up like a moon; she comes round (js); one beat
        hold=X(lf=(.16,.0,0),rf=(-.16,0,0)); q_=lambda **k:{**X(hp=(0,0,-.02),h=(66,0,0),c=(70,2,0),n=(66,4,0),lfr=(58,0),rfr=(92,0),wR=(-.3,-.1,1),wRk=1),**hold,**k}
        moon=dict(lh=(.42,-.50,.60),le=(1,.5,.5)); back=dict(rh=(-.62,-.34,.62),re=(-.5,.6,-.6),wR=(-.55,-.2,.85))
        clip('vic',[(0,q_(lh=(.30,-.24,-.72),rh=(-.26,-.12,-.86),wR=(-.2,-.3,-.9),n=(66,22,0)),'l'),(14,q_(lh=(.30,-.24,-.72),rh=(-.26,-.12,-.86),wR=(-.2,-.3,-.9),n=(66,26,0),c=(70,8,0)),'s'),
            (52,q_(lh=(.30,-.20,.90),le=(1,.4,-.2),rh=(-.34,-.14,-.78),wR=(-.3,-.3,-.9),n=(66,-14,0),c=(70,-8,0)),'s'),(84,q_(**moon,**back,c=(60,-4,-4),n=(66,10,4)),'s'),(100,q_(**moon,**{**back,'rh':(-.70,-.22,.70),'wR':(-.7,.1,.75)},hp=(0,0,.0),c=(54,-8,-6),n=(66,8,6)),'s'),
            (108,q_(lh=(.46,-.52,.60),le=(1,.5,.5),rh=(.02,-.78,.50),re=(-1,.1,-.2),wR=(.86,.0,.42),hp=(0,0,-.07),c=(76,6,4),n=(70,16,-4)),'i'),(126,q_(lh=(.46,-.52,.60),le=(1,.5,.5),rh=(-.08,-.76,.50),re=(-1,.1,-.2),wR=(.7,.0,.62),hp=(0,0,-.06),c=(76,5,4),n=(70,14,-4)),'s')],126)
    if name=='mangas':
        # out of the dark: folded up small, then opening until there is no room left in the picture
        B=X(lf=(.34,.04,0),rf=(-.34,-.02,0),lfr=(50,0),rfr=(100,0),h=(66,8,0)); b_=lambda **k:{**B,**k}
        fold=b_(hp=(0,0,-.34),c=(68,58,0),n=(66,46,0),lh=(.10,-.48,-.60),rh=(-.10,-.48,-.60),le=(1,.4,-.2),re=(-1,.4,-.2))
        loom=lambda u,**k:b_(hp=(.0,-.06,-.14),c=(68,30,0),lh=(.52,-.42,u),rh=(-.52,-.42,u),le=(1,.3,-.5),re=(-1,.3,-.5),**k)
        clip('vic',[(0,fold,'l'),(24,{**fold,'c':(68,54,0)},'s'),(66,{**fold,'hp':(0,0,-.30),'c':(68,50,0),'n':(66,44,0)},'s'),(86,b_(hp=(0,-.02,-.20),c=(68,32,0),n=(66,10,0),lh=(.42,-.50,-.30),rh=(-.42,-.50,-.30),le=(1,.4,-.2),re=(-1,.4,-.2)),'s'),
            (104,loom(.10,n=(66,-20,0)),'s'),(110,loom(.16,n=(66,-24,0)),'l'),(116,{**loom(-.52,n=(66,16,0)),'hp':(0,-.14,-.18),'c':(68,38,0)},'x'),(134,{**loom(-.52,n=(66,16,0)),'hp':(0,-.13,-.18),'c':(68,37,0)},'l')],134)
    if name=='dolgor':
        # tea on the ground is for the dead. She pours it slowly, waits for the last drop, and only then looks up
        d_=lambda **k:{**st,**X(h=(50,4,0),c=(58,14,0),n=(52,16,0),lfr=(40,0),rfr=(74,0)),**k}
        full=X(rh=(.10,-.62,-.38),re=(-1,-.2,-.5),wR=(-.30,-.45,.75)); out=X(rh=(-.02,-.78,-.10),re=(-1,.1,-.4),wR=(-.72,-.40,-.30))
        clip('vic',[(0,d_(n=(52,10,0)),'l'),(24,d_(**full),'s'),(38,d_(**full),'l'),(62,d_(**out,c=(60,17,2),n=(56,30,0)),'s'),(98,d_(**{**out,'wR':(-.66,-.36,-.58)},c=(60,17,2),n=(56,32,0)),'s'),(106,d_(**{**out,'wR':(-.66,-.36,-.58)},c=(60,15,2),n=(60,12,-4)),'s'),(130,d_(**{**out,'wR':(-.66,-.36,-.58)},c=(60,15,2),n=(60,11,-4)),'l')],130)
def mare(clip,cr,rear):
    # comes down out of the sky, forefeet first, sits back on her hocks, and goes straight up again. js brings her there
    E=dict(el=(16,10),er=(16,10)); al=dict(flg=1,frg=1,hlg=1,hrg=1); R=X(**{**rear,'hp':(-.12,0,-.13),'b':(0,-50,0),'n':(16,16,4),'m':(4,8,0),'d':(12,20,4),'j':24,'yaw':26,**E})
    air=X(yaw=34,hp=(0,0,0),b=(0,14,0),n=(0,-14,0),d=(0,6,0),fl=(.36,0,.08),fr=(.26,0,.12),fla=-4,fra=20,hl=(-.08,0,.30),hr=(0,0,.34),hla=46,hra=46,tl=(0,50),**al)
    def paw(f,p):
        w=S(f,34,42)
        for k,q in(('fl',0),('fr',2.4)): u=f*.40+q; p[k]=p[k]+np.array((.11*math.cos(u),0,.13*math.sin(u)))*w; p[k+'a']=p[k+'a']-30*w*math.cos(u-.5)
        p['n'][2]+=7*math.sin((f-20)*.21)*w; p['n'][1]-=5*math.sin((f-20)*.21+1)*w; p['d'][2]+=4*math.sin((f-20)*.21-.8)*w
        for k,o in(('hl',0),('hr',.5)): u=((f-38)/22+o)%1; z=math.sin(math.pi*u/.34)**2*w if u<.34 else 0; p[k]=p[k]+np.array((0,0,.05*z)); p[k+'a']=p[k+'a']+18*z
    clip('vic',[(0,air,'l'),(6,X(yaw=34,hp=(.03,0,-.10),b=(0,9,0),c=(0,6,0),n=(0,18,0),m=(0,8,0),d=(0,-6,0),fl=(.30,0,0),fr=(.16,0,0),fls=1,frs=1,hl=(.12,0,.10),hr=(.20,0,.14),hla=30,hra=30,tl=(0,30)),'o'),(10,{**cr,'yaw':34,'hp':(-.02,0,-.16),'n':(0,24,0),'hl':(.22,.04,0),'hr':(.30,-.04,0),'hls':1,'hrs':1,'tl':(0,6)},'s'),(17,X(yaw=32,hp=(-.12,0,-.15),b=(0,-8,0),c=(0,-2,0),n=(4,10,0),m=(0,10,0),d=(0,14,0),fl=(.12,0,0),fr=(.02,0,.05),fra=30,hl=(.24,.04,0),hr=(.28,-.04,0),hls=1,hrs=1),'s'),(34,R,'o'),(50,{**R,'b':(0,-55,0),'n':(20,8,6),'d':(16,14,6),'j':30},'s'),(72,{**R,'b':(0,-52,0)},'s')],72,extra=paw)
