"""How each of them wins and loses: win, win2 (a perfect round or a comeback), lose (after the match, from the ground) and timeup.
A clip with a hold ends in a loop: FD['h'] is the frame where the loop starts, and the game repeats h..n for as long as it is shown.
Walking is written into the hips and the planted feet, so nothing slides."""
import math, numpy as np
X=lambda **k:k
HOLD=160
def rot(v,a): c,s=math.cos(math.radians(a)),math.sin(math.radians(a)); return np.array((v[0]*c+v[1]*s,-v[0]*s+v[1]*c,v[2]))
def spin(p,a,feet=True):
    """turn a pose of a person by a degrees toward the camera, targets and all"""
    for k in('lh','rh','le','re','wR','wL'): p[k]=rot(p[k],a)
    for k in('h','c','n'): p[k][0]+=a
    if feet:
        for k in('lf','rf','lk','rk'): p[k]=rot(p[k],a)
        for k in('lfr','rfr'): p[k][0]+=a
def people(name,st,lie,clip,breathe):
    U0=lie['hp'][2]
    def perf(n,keys,h,extra=None,br=1.5):
        """keys end in the pose that is held from h on"""
        def ex(f,p):
            for _ in range(1): breathe(f-h,p,80)
            a=math.sin((f-h)/80*2*math.pi-.9); p['c'][1]+=br*a*.8; p['n'][1]-=br*a*.6
            if extra: extra(f,p)
        clip(n,keys+[(h+HOLD,keys[-1][1],'l')],h+HOLD,extra=ex,h=h)
    wob=lambda f,a,b:.5-.5*math.cos(np.clip((f-a)/(b-a),0,1)*2*math.pi)
    S=lambda f,a,b:(lambda t:t*t*(3-2*t))(float(np.clip((f-a)/(b-a),0,1)))
    FR=X(h=(66,0,0),c=(74,-3,0),n=(74,-6,0),lf=(.17,0,0),rf=(-.17,0,0),lfr=(58,0),rfr=(100,0),hp=(0,0,-.02))     # facing the people who came to watch
    fr_=lambda **k:{**FR,**k}
    # from the ground to one knee: turn the head, push up on the right hand, gather the feet, kneel
    kneel=X(hp=(.02,0,-.50),h=(40,6,0),c=(46,24,0),n=(10,28,0),lh=(.52,-.02,-.55),rh=(.12,-.28,-.80),lf=(.42,.12,0),lfr=(14,0),rf=(-.42,.02,.06),rfr=(18,64),rk=(0,.5,0))
    k_=lambda **k:{**kneel,**k}
    def rise(s=0,**o):
        K=[(0,lie,'l'),(12+s,{**lie,'c':(24,-80,0),'n':(44,-50,8),'lh':(.0,.6,-.05),'rh':(-.25,-.7,-.16)},'s'),
           (28+s,X(hp=(-.04,0,U0+.015),h=(34,-36,0),c=(46,-10,4),n=(22,14,0),rh=(-.46,-.46,-.62),re=(-.6,-.6,.5),lh=(.34,.18,-.38),lf=(.60,.12,0),lfr=(4,-4),rf=(.56,-.18,.0),rfr=(40,-4)),'s'),
           (42+s,X(hp=(.05,0,-.64),h=(50,4,0),c=(56,34,0),n=(16,34,0),rh=(.14,-.42,-.80),lh=(.48,-.02,-.50),lf=(.44,.12,0),lfr=(12,0),rf=(-.04,-.20,.07),rfr=(40,46)),'s'),(58+s,kneel,'s')]
        return [(f,{**p,**o} if f>12+s else p,e) for f,p,e in K]
    if name=='khuder':
        # the eagle: rises on his wings, beats them slowly, lifts one foot and then the other, slaps his thighs and stands open
        wing=lambda u,**k:fr_(lh=(.93-.25*max(0,u),-.10,u),rh=(-.93+.25*max(0,u),-.14,u),le=(-.1,.35,-1 if u>0 else .2),re=(.1,.35,-1 if u>0 else .2),**k)
        perf('win',[(0,{},'l'),(12,fr_(hp=(0,0,-.27),c=(72,26,0),n=(66,18,0),lh=(.10,-.42,-.62),rh=(-.10,-.42,-.62),lf=(.24,0,0),rf=(-.24,0,0)),'s'),
            (30,wing(.60,hp=(.09,0,.0),c=(74,-10,5),n=(66,-16,4),lf=(.20,0,0),rf=(-.26,-.16,.42),rfr=(100,20),rk=(-.4,-.6,.3)),'o'),(50,wing(-.10,hp=(-.02,0,-.18),c=(72,8,-3),n=(66,6,0),lf=(.22,0,0),rf=(-.26,0,0)),'s'),
            (70,wing(.60,hp=(-.10,0,.0),c=(76,-10,-6),n=(66,-16,-4),rf=(-.20,0,0),lf=(.26,-.16,.42),lfr=(58,20),lk=(.4,-.6,.3)),'s'),(90,wing(-.10,hp=(.02,0,-.18),c=(74,8,3),n=(66,6,0),lf=(.26,0,0),rf=(-.24,0,0)),'s'),
            (106,wing(.70,hp=(0,0,-.02),c=(74,-8,0),n=(66,-12,0),lf=(.26,0,0),rf=(-.24,0,0)),'s'),(118,fr_(hp=(0,0,-.30),c=(72,30,0),n=(66,-4,0),lh=(.08,-.34,-.74),rh=(-.08,-.34,-.74),lf=(.26,0,0),rf=(-.24,0,0)),'i'),(124,fr_(hp=(0,0,-.30),c=(72,30,0),n=(66,-4,0),lh=(.08,-.34,-.74),rh=(-.08,-.34,-.74),lf=(.26,0,0),rf=(-.24,0,0)),'l'),
            (146,wing(.24,hp=(0,0,-.07),c=(74,-9,0),n=(66,-10,0),lf=(.26,0,0),rf=(-.24,0,0)),'o'),(160,wing(.20,hp=(0,0,-.08),c=(74,-7,0),n=(66,-8,0),lf=(.26,0,0),rf=(-.24,0,0)),'s')],166,
            extra=lambda f,p:(p['lh'].__setitem__(2,p['lh'][2]+.07*math.sin((f-166)/80*4*math.pi)*S(f,150,166)),p['rh'].__setitem__(2,p['rh'][2]+.07*math.sin((f-166)/80*4*math.pi)*S(f,150,166))))
        fl=X(lf=(.32,0,0),rf=(-.30,0,0))
        perf('win2',[(0,{},'l'),(14,fr_(hp=(.07,0,-.04),c=(70,4,8),n=(66,2,4),lh=(.45,-.25,-.35),rh=(-.45,-.25,-.35),lf=(.24,0,0),rf=(-.34,-.18,.50),rfr=(100,10),rk=(-.6,-.6,.3)),'s'),
            (22,fr_(hp=(0,0,-.34),c=(72,22,0),n=(66,-6,0),lh=(.30,-.36,-.42),rh=(-.30,-.36,-.42),le=(1,-.2,-.2),re=(-1,-.2,-.2),**fl),'i'),(34,fr_(hp=(0,0,-.33),c=(72,20,0),n=(66,-8,0),lh=(.30,-.36,-.42),rh=(-.30,-.36,-.42),le=(1,-.2,-.2),re=(-1,-.2,-.2),**fl),'l'),
            (52,fr_(hp=(0,0,-.05),c=(80,-12,-5),n=(66,-22,0),lh=(.34,-.24,-.46),le=(1,.1,-.2),rh=(-.20,-.12,.95),re=(-1,0,0),**fl),'b'),(64,fr_(hp=(0,0,-.06),c=(78,-9,-4),n=(66,-14,0),lh=(.34,-.24,-.46),le=(1,.1,-.2),rh=(-.20,-.12,.93),re=(-1,0,0),**fl),'s')],78)
        # one knee has touched the earth. He gets up, walks to the winner and bows his head under the arm, as wrestlers do
        bow=X(h=(34,14,0),c=(38,46,0),n=(24,54,0),rh=(.40,.10,-.24),re=(-.1,-1,-.7),lh=(.10,.22,-.90))
        perf('lose',rise()+[(74,k_(c=(44,10,0),n=(14,-10,0),rh=(.3,-.34,-.72)),'s'),(88,k_(c=(44,8,0),n=(14,-12,0),rh=(.3,-.34,-.72)),'l'),(108,X(hp=(.36,0,-.10),h=(34,10,0),c=(38,26,0),n=(12,14,0),lh=(.3,.1,-.75),rh=(.1,-.3,-.85),lf=(.42,.10,0),lfr=(14,0),rf=(.10,-.10,.12),rfr=(30,40)),'s'),
            (124,{**bow,'hp':(.70,0,-.06),'c':(36,28,0),'n':(18,24,0),'lf':(.42,.08,.05),'lfr':(14,30),'rf':(.92,-.08,0),'rfr':(36,0)},'s'),(140,{**bow,'hp':(1.0,0,-.05),'c':(36,34,0),'n':(20,36,0),'lf':(.96,.08,.10),'lfr':(18,20),'rf':(.92,-.08,0),'rfr':(36,0)},'s'),
            (156,{**bow,'hp':(1.08,0,-.06),'lf':(1.20,.08,0),'lfr':(20,0),'rf':(.92,-.08,0),'rfr':(40,0)},'s'),(164,{**bow,'hp':(1.08,0,-.06),'lf':(1.20,.08,0),'lfr':(20,0),'rf':(.92,-.08,0),'rfr':(40,0)},'l'),
            (188,{**bow,'hp':(1.07,0,-.03),'h':(36,4,0),'c':(44,12,0),'n':(26,2,0),'lf':(1.20,.08,0),'lfr':(20,0),'rf':(.92,-.08,0),'rfr':(40,0)},'s')],196,br=1)
    if name=='nomin':
        # a whistle, an arm held out, and the falcon comes down to it (the bird itself lives in js/outcome.js)
        bw=X(lh=(.26,.0,-.72),wL=(.25,.0,1),wLk=1,le=(.4,.5,-.6)); NF=X(lf=(.16,0,0),rf=(-.16,0,0))
        out=fr_(hp=(.02,0,-.03),c=(76,-4,3),n=(66,-14,-6),rh=(-.80,-.24,.42),re=(-.3,.2,-1),**bw,**NF)
        perf('win',[(0,{},'l'),(16,fr_(hp=(0,0,-.03),c=(66,4,0),n=(66,-4,4),rh=(.26,-.26,.10),re=(-.7,-.2,-1),**bw,**NF),'s'),(30,fr_(hp=(0,0,-.02),c=(68,-4,0),n=(66,-22,4),rh=(.26,-.26,.13),re=(-.7,-.2,-1),**bw,**NF),'s'),
            (50,out,'s'),(62,{**out,'n':(118,-24,-6)},'s'),(68,{**out,'hp':(.0,0,-.12),'c':(78,2,-5),'n':(128,-12,-4),'rh':(-.82,-.24,.22)},'x'),(84,{**out,'hp':(.02,0,-.02),'n':(128,-18,-4),'rh':(-.78,-.28,.46)},'s'),
            (112,{**out,'hp':(.02,0,-.02),'c':(80,-3,2),'n':(118,-8,-8),'rh':(-.56,-.40,.34),'re':(-.6,.1,-1)},'s')],124)
        perf('win2',[(0,{},'l'),(12,fr_(hp=(0,0,-.16),c=(66,14,0),n=(66,8,0),lh=(.24,-.30,-.30),wL=(.9,.1,.3),wLk=1,rh=(-.20,-.20,-.6),**NF),'s'),(26,fr_(hp=(.03,0,.02),c=(74,-10,3),n=(66,-24,3),lh=(.30,-.10,.93),wL=(.95,-.1,.30),wLk=1,le=(1,0,0),rh=(-.40,-.05,-.72),**NF),'o'),(48,fr_(hp=(.03,0,.01),c=(74,-8,3),n=(66,-20,3),lh=(.30,-.10,.93),wL=(.95,-.1,.30),wLk=1,le=(1,0,0),rh=(-.40,-.05,-.72),**NF),'l'),
            (70,fr_(hp=(0,0,-.03),c=(68,8,0),n=(66,16,0),lh=(.40,-.06,-.62),wL=(.25,0,1),wLk=1,rh=(.10,-.32,-.12),re=(-1,-.3,-.4),**NF),'s'),(84,fr_(hp=(0,0,-.02),c=(68,0,0),n=(66,-4,0),lh=(.40,-.06,-.62),wL=(.25,0,1),wLk=1,rh=(.10,-.32,-.12),re=(-1,-.3,-.4),**NF),'s')],92)
        # picks the fallen arrow out of the grass, looks along it, keeps it
        cr=X(lh=(.62,.10,-.30),wL=(.10,.05,1),wLk=1,le=(-.2,.9,-.3))
        perf('lose',[(f,({**p,**cr} if f>=42 else p),e) for f,p,e in rise()]+[(74,k_(**cr,c=(48,16,0),n=(24,22,0),rh=(.35,-.40,-.62)),'s'),(90,k_(**{**cr,'lh':(.55,.16,-.10)},hp=(.08,0,-.54),h=(36,22,0),c=(38,66,0),n=(24,56,0),rh=(.52,-.30,-.98),wR=(.9,-.3,-.1),wRk=1),'s'),
            (98,k_(**{**cr,'lh':(.55,.16,-.10)},hp=(.08,0,-.54),h=(36,22,0),c=(38,66,0),n=(24,56,0),rh=(.52,-.30,-.98),wR=(.9,-.3,-.1),wRk=1),'l'),(124,k_(**cr,c=(52,8,0),n=(26,16,0),rh=(.50,-.30,-.10),re=(-.2,-1,-.6),wR=(.85,-.2,.40),wRk=1),'s'),(140,k_(**cr,c=(52,7,0),n=(26,14,0),rh=(.50,-.30,-.10),re=(-.2,-1,-.6),wR=(.85,-.2,.40),wRk=1),'l'),
            (162,k_(**cr,c=(50,2,0),n=(18,-12,0),rh=(.22,-.10,-.24),re=(-.5,-1,-.5),wR=(.45,.15,.9),wRk=1),'s')],170,br=1)
    if name=='tomor':
        # cuts the air clean, salutes with the flat of the blade before his face, and lowers it. Nothing is wasted
        TF=X(lf=(.15,0,0),rf=(-.16,0,0))
        perf('win',[(0,{},'l'),(12,X(hp=(-.03,0,-.14),h=(50,2,0),c=(70,2,0),n=(20,2,0),rh=(-.30,-.40,.62),wR=(-.5,-.2,.85),wRk=1,lh=(.55,.1,-.2)),'s'),(20,X(hp=(.08,0,-.20),h=(40,8,0),c=(24,18,0),n=(10,8,0),rh=(.58,.02,-.56),wR=(.72,.25,-.62),wRk=1,lh=(-.1,.4,-.4),lf=(.46,.05,0)),'x'),(32,X(hp=(.08,0,-.20),h=(40,8,0),c=(22,18,0),n=(10,8,0),rh=(.56,.05,-.58),wR=(.70,.30,-.62),wRk=1,lh=(-.1,.4,-.4),lf=(.46,.05,0)),'l'),
            (56,fr_(hp=(0,0,-.01),c=(72,-3,0),n=(66,-4,0),rh=(-.02,-.42,-.10),re=(-1,-.1,-.7),wR=(.0,-.06,1),wRk=1,lh=(.30,-.02,-.80),**TF),'s'),(84,fr_(hp=(0,0,.0),c=(72,-4,0),n=(66,-6,0),rh=(-.02,-.42,-.08),re=(-1,-.1,-.7),wR=(.0,-.06,1),wRk=1,lh=(.30,-.02,-.80),**TF),'l'),
            (94,fr_(hp=(0,0,-.02),c=(66,2,0),n=(66,2,0),rh=(-.60,-.20,-.42),re=(-.6,.6,-.4),wR=(-.80,-.25,-.50),wRk=1,lh=(.30,-.02,-.80),**TF),'x'),(112,fr_(hp=(0,0,-.01),c=(70,-3,0),n=(66,-4,0),rh=(-.52,-.16,-.58),re=(-.6,.6,-.4),wR=(-.66,-.25,-.70),wRk=1,lh=(.30,-.02,-.80),**TF),'s')],122,br=1)
        # the banner is behind him: one step in front of it, and the blade comes up again
        grd=X(hp=(.02,0,-.16),h=(44,2,0),c=(58,4,0),n=(8,0,0),rh=(-.12,-.38,.30),re=(-.6,-1,.1),wR=(.96,-.10,.16),wRk=1,lh=(.72,-.10,.02),lf=(.50,.05,0),rf=(-.44,-.08,0),rfr=(66,0))
        perf('win2',[(0,{},'l'),(12,X(hp=(-.02,0,-.06),h=(44,0,0),c=(40,8,0),n=(8,4,0),rh=(.30,-.10,-.62),wR=(.4,.1,-.88),wRk=1,lh=(.2,.3,-.7),lf=(.30,.05,.16),lfr=(16,-10)),'s'),(24,{**grd,'hp':(.06,0,-.22),'c':(64,8,0)},'o'),(44,grd,'s')],60,br=1)
        # the point of the sabre goes into the ground and he will not sit down
        pl=X(rh=(.50,.06,-.34),re=(-.2,-1,-.1),wR=(.10,.02,-1),wRk=1,lh=(.14,-.46,-.32),le=(.5,1,-.3))
        perf('lose',[(f,({**p,**dict(wR=(.9,-.3,-.1),wRk=1)} if 12<f<50 else {**p,**pl,'c':(40,26,0),'n':(10,34,0)} if f>50 else p),e) for f,p,e in rise()]+[(76,k_(**pl,c=(38,14,0),n=(10,-10,0)),'s'),(88,k_(**pl,hp=(.03,0,-.52),c=(38,16,0),n=(10,-8,0)),'l'),
            (106,k_(**{**pl,'rh':(.52,.06,-.62),'lh':(.16,-.46,-.60)},hp=(.12,0,-.30),h=(40,16,0),c=(36,36,0),n=(8,14,0),lf=(.42,.12,0),rf=(-.30,-.10,.06),rfr=(44,44)),'s'),(116,k_(**{**pl,'rh':(.48,.06,-.52),'lh':(.12,-.46,-.50)},hp=(.08,0,-.38),h=(40,14,0),c=(36,32,0),n=(8,24,0),lf=(.42,.12,0),rf=(-.30,-.10,.06),rfr=(44,46)),'s'),
            (142,X(**{**pl,'rh':(.44,.06,-.82),'lh':(.08,-.46,-.76)},hp=(.10,0,-.07),h=(40,8,0),c=(36,20,0),n=(8,-8,0),lf=(.40,.12,0),lfr=(14,0),rf=(-.24,-.10,.0),rfr=(56,0)),'s')],152,br=1.2)
    if name=='tselmeg':
        # one whole turn with the drum, three beats, and the last one over her head
        up=fr_(hp=(0,0,.0),c=(70,-8,0),n=(66,-18,-4),lh=(.44,-.46,.52),le=(1,.3,-.4),rh=(.06,-.46,.72),re=(-1,.1,-.1),wR=(.8,.1,.45),wRk=1,lf=(.14,0,0),rf=(-.14,0,0))
        wd=X(hp=(0,0,-.12),c=(36,8,0),n=(8,4,0),lh=(.72,.10,-.16),rh=(.02,-.55,.10),wR=(.3,-.3,.9),wRk=1)
        hit=lambda a:X(hp=(0,0,-.06),c=(48,2,0),n=(8,-2,0),lh=(.74,.02,.10),rh=(.60,.10,.12) if a else (.10,-.62,.40),wR=(.6,.7,.2) if a else (.1,-.3,1),wRk=1)
        def turn(f,p):
            a=360*S(f,14,74); u=(a/120)%1; k=math.floor(a/120) if f<74 else 3; lead=lambda v:120*(k+S(v,0,1)) if a<360 else 360.
            if f<14: return
            if a>=360: spin(p,360.); return
            pa=lead(min(1,u*2)); pb=lead(max(0,u*2-1)); lf,rf=p['lf'].copy(),p['rf'].copy(); spin(p,a,False)
            for q,v,g,h in(('l',lf,pa,min(1,u*2)),('r',rf,pb,max(0,u*2-1))): p[q+'f']=rot(v,g); p[q+'f'][2]+=.10*math.sin(h*math.pi); p[q+'fr'][0]+=g; p[q+'k']=rot(p[q+'k'],g)
        perf('win',[(0,{},'l'),(12,wd,'s'),(24,hit(0),'s'),(30,hit(1),'x'),(42,hit(0),'s'),(48,hit(1),'x'),(62,hit(0),'s'),(78,{**up,'hp':(0,0,-.14),'c':(66,10,0),'n':(66,6,0),'lh':(.42,-.22,.10),'rh':(-.40,-.30,.10)},'s'),(94,{**up,'hp':(0,0,.02),'rh':(-.40,-.20,.80),'wR':(-.3,0,1)},'s'),(100,{**up,'hp':(0,0,.03)},'x'),(118,{**up,'rh':(-.56,-.16,.56),'wR':(-.35,-.1,.95)},'s')],130,extra=turn)
        # listens at the skin of the drum, and somebody in there agrees with her
        ear=fr_(hp=(.02,0,-.03),c=(66,2,6),n=(66,4,16),lh=(.26,-.24,.10),le=(1,.1,-.6),rh=(-.16,-.30,-.42),wR=(.4,-.4,.8),wRk=1,lf=(.12,0,0),rf=(-.13,0,0))
        perf('win2',[(0,{},'l'),(16,fr_(hp=(0,0,-.05),c=(62,4,0),n=(66,6,4),lh=(.50,-.20,.0),rh=(-.10,-.40,-.30),wR=(.4,-.4,.8),wRk=1,lf=(.12,0,0),rf=(-.13,0,0)),'s'),(34,ear,'s'),(54,ear,'l'),(66,{**ear,'n':(66,-8,4),'c':(68,-4,2),'lh':(.50,-.22,.16),'rh':(-.36,-.34,.18),'wR':(-.1,-.3,1)},'s'),(72,{**ear,'n':(66,-4,4),'c':(66,-2,2),'lh':(.50,-.22,.16),'rh':(.24,-.46,-.10),'wR':(.75,.1,.65)},'x'),(90,{**ear,'n':(66,-10,6),'c':(68,-3,2),'lh':(.44,-.22,.10),'rh':(-.20,-.34,-.30)},'s')],98)
        # one beat on the ground, then the drum goes down and her hand goes flat on it
        low=X(lh=(.56,.02,-.52),le=(-.2,1,-.2),wR=(.5,-.3,-.6),wRk=1)
        perf('lose',rise()+[(74,k_(**low,c=(46,18,0),n=(14,16,0),rh=(.10,-.55,-.05)),'s'),(80,k_(**low,c=(46,22,0),n=(14,24,0),rh=(.46,-.10,-.42)),'x'),(100,k_(**low,c=(46,10,0),n=(14,-12,0),rh=(.16,-.40,-.55)),'s'),(114,k_(**low,c=(46,10,0),n=(14,-12,0),rh=(.16,-.40,-.55)),'l'),
            (142,k_(hp=(-.02,0,-.55),h=(44,10,0),c=(48,30,0),n=(14,34,0),lh=(.50,-.02,-.66),le=(-.2,1,-.2),rh=(.44,-.14,-.52),re=(-.2,-1,-.2),wR=(.5,.5,-.4),wRk=1),'s')],150,br=1)
    if name=='mangas':
        # the right arm says it won. The left arm says the same. The heads settle it by all shouting at once (side heads: js/outcome.js)
        B=X(lf=(.34,.04,0),rf=(-.34,-.02,0)); hang=X(lh=(.52,-.20,-.52),rh=(-.52,-.20,-.52),le=(1,.4,-.2),re=(-1,.4,-.2))
        b_=lambda **k:fr_(**{**B,**hang,**k})
        perf('win',[(0,{},'l'),(14,b_(hp=(0,0,-.24),c=(66,34,0),n=(66,24,0)),'s'),(30,b_(hp=(-.05,0,-.08),c=(76,2,-6),n=(66,-8,0),rh=(-.34,-.18,.90),re=(-1,0,0)),'o'),(46,b_(hp=(-.05,0,-.09),c=(76,3,-6),n=(94,-4,0),rh=(-.34,-.18,.90),re=(-1,0,0)),'s'),
            (60,b_(hp=(.06,0,-.08),c=(66,2,8),n=(94,0,0),rh=(-.40,-.20,.70),re=(-1,0,0),lh=(.34,-.18,.96),le=(1,0,0)),'o'),(76,b_(hp=(.05,0,-.10),c=(66,4,7),n=(38,0,0),rh=(-.44,-.24,.48),re=(-1,0,0),lh=(.34,-.18,.94),le=(1,0,0)),'s'),
            (94,b_(hp=(0,0,-.26),c=(70,36,0),n=(66,26,0),lh=(.48,-.34,-.30),rh=(-.48,-.34,-.30)),'s'),(106,b_(hp=(0,0,-.06),c=(72,-12,0),n=(66,-24,0),lh=(.62,-.20,.72),rh=(-.62,-.20,.72),le=(1,.2,-.3),re=(-1,.2,-.3)),'x'),(140,b_(hp=(0,0,-.07),c=(72,-10,0),n=(66,-18,0),lh=(.66,-.20,.62),rh=(-.66,-.20,.62),le=(1,.2,-.3),re=(-1,.2,-.3)),'s'),(160,b_(hp=(0,0,-.13),c=(72,8,0),n=(66,-4,0)),'s')],170,
            extra=lambda f,p:(p['c'].__setitem__(1,p['c'][1]+2.5*math.sin(f*1.1)*wob(f,104,142)),p['n'].__setitem__(1,p['n'][1]+4*math.sin(f*1.3)*wob(f,104,142))))
        bel=b_(hp=(0,0,-.10),c=(70,-14,0),n=(66,-26,0),lh=(.22,-.42,-.44),rh=(-.22,-.42,-.44),le=(1,.3,0),re=(-1,.3,0))
        perf('win2',[(0,{},'l'),(14,b_(hp=(.08,0,-.10),c=(70,10,10),n=(66,6,0),rf=(-.36,-.12,.44),rfr=(100,8),rk=(-.8,-.4,.2)),'s'),(22,b_(hp=(0,0,-.28),c=(70,30,0),n=(66,0,0),lh=(.6,-.2,-.35),rh=(-.6,-.2,-.35)),'i'),(34,b_(hp=(0,0,-.26),c=(70,26,0),n=(66,0,0),lh=(.6,-.2,-.35),rh=(-.6,-.2,-.35)),'l'),(54,bel,'s')],70,
            extra=lambda f,p:(lambda q:(p['c'].__setitem__(1,p['c'][1]+3.5*q),p['hp'].__setitem__(2,p['hp'][2]+.018*q),p['n'].__setitem__(1,p['n'][1]-4*q)))(math.sin((f-70)/80*16*math.pi)*S(f,46,60)*(.55+.45*math.cos((f-70)/160*2*math.pi))))
        # sits up, sags, and has to listen to the one head that finds it funny
        sit=X(hp=(-.06,0,U0+.04),h=(48,-12,0),c=(54,22,0),n=(34,26,0),lh=(.34,-.06,-.62),rh=(.24,-.40,-.58),le=(-.2,1,-.3),re=(-.2,-1,-.3),lf=(.62,.26,0),lfr=(-6,-6),rf=(.52,-.34,0),rfr=(60,-6),lk=(.2,.9,.4),rk=(.2,-.9,.4))
        perf('lose',[(0,lie,'l'),(18,{**lie,'c':(24,-78,0),'n':(40,-52,0),'lh':(.0,.6,-.05),'rh':(-.25,-.7,-.16)},'s'),(44,{**sit,'h':(38,-32,0),'c':(48,-4,6),'n':(24,10,0),'rh':(-.44,-.50,-.60),'re':(-.6,-.6,.5),'lh':(.30,.25,-.40)},'s'),(62,{**sit,'c':(46,14,0),'n':(20,-8,0)},'s'),(82,{**sit,'c':(46,14,0),'n':(20,-10,0)},'l'),(112,sit,'s')],130,br=1.5)
    # time ran out: the shoulders drop, the head shakes once
    big=name=='mangas'
    tu=X(hp=(-.02,0,-.12 if not big else -.22),h=(40,6,0),c=(44,24 if not big else 40,0),n=(10,26,0),lh=(.24,.10,-.84),rh=(.10,-.26,-.84),lf=tuple(np.array(st['lf'])*(.6,1,1)),rf=tuple(np.array(st['rf'])*(.6,1,1)))
    if name=='tomor': tu.update(rh=(.10,-.36,-.76),wR=(.72,-.30,-.42),wRk=1)
    if name=='nomin': tu.update(lh=(.36,.06,-.62),wL=(.2,0,1),wLk=1)
    if name=='tselmeg': tu.update(lh=(.44,.06,-.66),wR=(.6,-.2,-.5),wRk=1)
    perf('timeup',[(0,{},'l'),(10,X(n=(40,-6,0),c=(st['c'][0] if 'c' in st else 46,2,0)),'s'),(30,tu,'s')],56,br=1.4,extra=lambda f,p:p['n'].__setitem__(0,p['n'][0]+12*math.sin((f-30)/26*2*math.pi)*wob(f,28,58)))

# ------------------------------------------------------------------ the horse
REST=dict(fl=(.35,.13),fr=(.35,-.13),hl=(-.49,.13),hr=(-.49,-.13))
def tread(f,p,f0,f1,y0,y1,x0,x1,steps,order=dict(hl=0,fl=.25,hr=.5,fr=.75),lift=.13,hold=.42):
    """walk and turn at once, from place x0 and yaw y0 to x1 and y1, each hoof planted on the ground between its steps"""
    if f<f0: return
    e=lambda t:(lambda u:u*u*(3-2*u))(min(1,max(0,t))); at=lambda t:(y0+(y1-y0)*e(t),x0+(x1-x0)*e(t)); t=min(1,(f-f0)/(f1-f0)); y,x=at(t); p['yaw']=np.array(float(y)); p['hp']=p['hp']+rot((x,0,0),-y)
    plant=lambda n,ph:0. if n<0 else 1. if n>=steps-1 else min(1,(n+ph+hold+.5*(1-hold))/steps)      # when, along the way, the body passes over a hoof set down in step n
    def world(k,t): a,b=at(t); q=rot((*REST[k],0),a); return np.array((q[0]+b,q[1],0))
    for k,ph in order.items():
        ph*=.99; s=t*(steps+.99)-ph; n=math.floor(s); u=s-n; z=0
        if n<0: w=world(k,0)
        elif n>=steps: w=world(k,1)
        elif u<hold: v=e(u/hold); w=world(k,plant(n-1,ph))*(1-v)+world(k,plant(n,ph))*v; z=math.sin(u/hold*math.pi)
        else: w=world(k,plant(n,ph))
        q=rot(w,-y); p[k]=p[k]+(q[0]-REST[k][0],q[1]-REST[k][1],lift*z); p[k+'a']=p[k+'a']+30*z       # back into the frame of the turned body
def mare(clip,cr,rear,lie,gait):
    pi2=2*math.pi; S=lambda f,a,b:(lambda t:t*t*(3-2*t))(float(np.clip((f-a)/(b-a),0,1)))
    def perf(n,keys,h,extra=None):
        def ex(f,p):
            a=(f-h)/80*pi2; w=S(f,h-24,h); p['hp'][2]+=.010*math.sin(a)*w; p['n'][1]+=3.5*math.sin(a-.6)*w; p['c'][1]+=1.4*math.sin(a)*w; p['d'][1]+=2.5*math.sin(a-1.2)*w
            if extra: extra(f,p)
        clip(n,keys+[(h+HOLD,keys[-1][1],'l')],h+HOLD,extra=ex,h=h)
    # rears, strikes at the sky, comes down and throws her mane about; then she waits, and paws the ground
    proud=X(n=(16,-12,0),d=(6,24,0),c=(0,-3,0),yaw=30); R_=X(**{**rear,'hp':(-.12,0,-.14),'b':(0,-64,0),'n':(0,-6,0),'j':26})
    def paw(f,p):
        if 28<=f<=64:
            for k,q in(('fl',0),('fr',2.4)): p[k]=p[k]+np.array((.10*math.sin(f*.42+q),0,.12*math.cos(f*.42+q)))*S(f,26,34)*(1-S(f,56,64))
        q=S(f,76,86)*(1-S(f,108,122)); a=(f-78)/17*pi2; p['n'][1]-=16*q*math.sin(a); p['n'][2]+=14*q*math.sin(a*.5); p['d'][2]+=12*q*math.sin(a*.5-.8); p['d'][1]-=8*q*math.sin(a-.9)
        g=(f-134)%160
        if f>=134 and 60<g<104: u=(g-60)/44; w=math.sin(u*math.pi*3)**2; p['fr'][2]+=.14*w; p['fr'][0]+=.07*w; p['fra']=p['fra']+36*w
    perf('win',[(0,{},'l'),(13,cr,'s'),(28,R_,'o'),(62,{**R_,'b':(0,-61,0),'n':(0,-2,0),'j':20},'l'),(74,X(hp=(.03,0,-.09),b=(0,4,0),n=(0,20,0),d=(0,-6,0),yaw=22),'i'),(86,X(n=(4,0,0),yaw=24),'s'),(108,X(n=(8,-4,0),d=(2,6,0),yaw=27),'s'),(124,proud,'s')],134,extra=paw)
    # a collected trot on the spot with her neck bent like a bow, and a call to finish
    def prance(f,p):
        w=S(f,10,20)*(1-S(f,68,80))
        if w>0:
            q={k:np.zeros(3) for k in('fl','fr','hl','hr')}; q.update({k+'a':0. for k in('fl','fr','hl','hr')}); gait(f-10,28,.03,.30,dict(fl=0,hr=.02,fr=.5,hl=.52),q,air=.5)
            for k in q: p[k]=p[k]+q[k]*w*(.62 if k[0]=='h' else 1)
            a=(f-10)/14*pi2; p['hp'][2]+=(.045*math.sin(a-.9)+.01)*w; p['n'][1]+=5*math.sin(a-1.6)*w; p['b'][2]+=2.5*math.sin(a/2)*w; p['n'][2]+=4*math.sin(a/2)*w
    bent=X(hp=(-.03,0,-.02),b=(0,-5,0),c=(0,-5,0),n=(0,-24,0),d=(0,40,0))
    perf('win2',[(0,{},'l'),(14,bent,'s'),(72,bent,'l'),(84,X(hp=(-.03,0,-.03),n=(0,6,0),d=(0,20,0)),'s'),(94,X(hp=(-.02,0,.0),b=(0,-3,0),c=(0,-6,0),n=(4,-30,-4),d=(0,-26,0),j=26),'o'),(112,X(hp=(-.02,0,.0),b=(0,-3,0),c=(0,-6,0),n=(4,-28,-4),d=(0,-24,0),j=22),'l'),(130,X(n=(8,-10,0),d=(4,20,0)),'s')],140,extra=prance)
    # gets up front end first, as horses do, shakes the dust off, and shows everybody her tail
    fr0=dict(flg=0,frg=0,hlg=0,hrg=0)
    def dust(f,p):
        q=S(f,82,90)*(1-S(f,112,124)); a=(f-82)/9*pi2; p['b'][2]+=8*q*math.sin(a); p['c'][2]-=9*q*math.sin(a-.7); p['n'][2]+=20*q*math.sin(a-1.3); p['d'][2]+=16*q*math.sin(a-2.1)
        tread(f,p,126,176,20,196,0,-.15,3)
    perf('lose',[(0,lie,'l'),(16,{**lie,'n':(0,-22,16),'d':(0,4,6),'c':(0,-6,10)},'s'),(34,X(hp=(-.02,0,-.72),b=(0,-3,-24),c=(0,-6,4),n=(0,-20,8),d=(0,10,0),yaw=17,fl=(.34,.02,.02),fr=(.10,0,.02),hl=(.30,.02,.02),hr=(.10,0,.02),flg=.2,frg=.2,hlg=.3,hrg=.3,fra=60,fla=10),'s'),
        (52,X(hp=(-.10,0,-.56),b=(0,-24,-8),c=(0,-4,0),n=(0,-14,0),d=(0,6,0),yaw=20,fl=(.26,0,0),fr=(.10,0,0),hl=(.24,0,0),hr=(.14,0,0),**fr0),'s'),(60,X(hp=(-.02,0,-.38),b=(0,-8,-4),n=(0,12,0),yaw=20,fl=(.22,0,0),fr=(.08,0,0),hl=(.18,0,0),hr=(.10,0,0)),'s'),(76,X(hp=(0,0,-.03),n=(0,20,0),d=(0,-4,0)),'s'),(84,X(n=(0,14,0)),'s'),(116,X(n=(0,14,0)),'l'),(130,X(n=(10,-10,0),d=(4,8,0)),'s'),(176,X(n=(-22,-4,0),d=(-8,8,0)),'s')],184,extra=dust)
    perf('timeup',[(0,{},'l'),(12,X(n=(0,-14,0),d=(0,4,0),j=10),'s'),(32,X(hp=(-.02,0,-.02),n=(4,26,0),d=(0,-10,0)),'s')],58,extra=lambda f,p:p['n'].__setitem__(2,p['n'][2]+12*math.sin((f-34)/12*pi2)*S(f,32,38)*(1-S(f,48,56))))
