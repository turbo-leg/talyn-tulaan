"""The last thing the winner of a match does: one move that ends on an accent. js/victory.js stops the clock there and turns the picture
into a poster, so the pose at the accent is the picture. The clip runs on a little so that the springs are still alive at that frame.
Frames of the accent, the cameras and the sounds: VIC in js/victory.js."""
import math, numpy as np
X=lambda **k:k
S=lambda f,a,b:(lambda t:t*t*(3-2*t))(float(np.clip((f-a)/(b-a),0,1)))
mix=lambda a,b,t:np.array(a,float)*(1-t)+np.array(b,float)*t
nrm=lambda v:np.array(v,float)/np.linalg.norm(v)
def people(name,st,clip):
    if name=='tomor':
        # one flick clears the blade; the point draws a slow arc, finds the mouth of the scabbard on its own, slides in, waits, and clicks
        from moves import eul,W
        HZ,LL=1.019,.888
        def mouth(p):      # of the scabbard on his left hip (js/victory.js hangs it there), forward, left, up in metres
            h=W(p['hp'])*LL+np.array((0,0,HZ))+eul(p['h'])@W((.13,.185,.035)); return np.array((-h[1],h[0],h[2]))
        IN=[(92,.875),(100,.85),(128,.215),(142,.205),(148,.082),(170,.082)]      # hand to mouth, along the blade
        DIR=[(60,(-.30,.88,.10)),(92,(-.50,.83,-.20)),(128,(-.70,.62,-.36)),(148,(-.76,.52,-.40)),(170,(-.76,.52,-.40))]
        def at(K,f):
            if f<=K[0][0]: return np.array(K[0][1],float)
            for (a,u),(b,v) in zip(K,K[1:]):
                if f<=b: return mix(u,v,S(f,a,b) if b!=148 else (f-a)/(b-a))
            return np.array(K[-1][1],float)
        def noto(f,p):
            m=mouth(p); d=nrm(at(DIR,f)); k=S(f,58,92)
            if k>0: p['ra']=m-d*float(at(IN,f)); p['rak']=np.array(k); p['wR']=mix(p['wR'],d,k)
            q=S(f,62,88); p['la']=m+np.array((.02,.03,-.015)); p['lak']=np.array(q)
        stand=X(lf=(.20,.09,0),rf=(-.20,-.07,0),lfr=(12,0),rfr=(-34,0),hp=(0,0,-.05),h=(-10,0,0))
        s_=lambda **k:{**stand,**k}
        hi=s_(hp=(-.02,0,-.03),h=(16,-2,0),c=(34,-6,-3),n=(8,-4,0),rh=(.20,.42,.62),re=(.1,-1,.2),wR=(-.55,.45,.70),wRk=1,lh=(.10,.30,-.86))
        lo=s_(hp=(.03,0,-.16),h=(-22,8,0),c=(-34,16,4),n=(-16,12,0),rh=(.42,-.66,-.44),re=(-.4,-1,.1),wR=(.52,-.62,-.58),wRk=1,lh=(-.22,.42,-.72))
        arc=s_(hp=(.0,0,-.07),h=(-6,2,0),c=(4,3,0),n=(-8,8,0),rh=(.86,-.30,.10),re=(-.2,-1,-.4),wR=(.35,.70,.62),wRk=1,lh=(.10,.30,-.80),le=(-.7,1,-.1))
        en=s_(hp=(.0,0,-.08),h=(6,3,0),c=(18,6,0),n=(4,16,0),rh=(.80,-.34,-.30),re=(-.2,-1,.1),wRk=1,le=(-.8,1,-.1))
        cl=s_(hp=(.0,0,-.10),h=(-4,4,0),c=(-14,9,2),n=(-10,20,0),rh=(.40,.36,-.70),re=(.1,-1,.35),wRk=1,le=(-.8,1,-.1))
        clip('vic',[(0,s_(hp=(0,0,-.06),c=(-6,4,0),n=(-6,10,0),rh=(.30,-.34,-.78),wR=(.62,-.30,-.70),wRk=1,lh=(.08,.32,-.86)),'l'),(8,s_(hp=(0,0,-.08),c=(-2,6,0),n=(-4,12,0),rh=(.34,-.22,-.72),wR=(.62,-.10,-.70),wRk=1,lh=(.08,.32,-.86)),'s'),
            (20,hi,'s'),(24,hi,'l'),(30,lo,'x'),(46,{**lo,'hp':(.03,0,-.13),'n':(-14,14,0)},'l'),(70,arc,'s'),(92,en,'s'),(128,{**cl,'n':(-12,28,0),'c':(-8,10,1)},'s'),(142,{**cl,'n':(-12,28,0),'hp':(0,0,-.09)},'s'),(148,{**cl,'n':(-6,6,0),'hp':(0,0,-.115)},'o'),(170,{**cl,'n':(-6,6,0)},'l')],170,extra=noto)
def mare(clip,cr,rear,gait): pass
