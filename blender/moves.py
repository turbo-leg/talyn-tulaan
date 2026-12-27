"""Fight animation. Poses are written as body targets (hips, chest, hands, feet); a small IK solver turns them into bone keys.
Axes for targets: F forward (toward the opponent), S character's left, U up. Hands are in arm lengths from the shoulder,
feet in leg lengths from the ground under the hips. Angles are (yaw toward camera, lean forward, roll) in degrees.
Every clip runs at 60 fps, so clip frames ARE the game's frame data (exported to assets/frames.json)."""
import bpy, math, json, os, sys, numpy as np
import outcome, vic, dolgor, suren, erkhem, zairan, brothers, untangle
R_=np.radians
def Rz(a): c,s=math.cos(R_(a)),math.sin(R_(a)); return np.array([[c,-s,0],[s,c,0],[0,0,1.]])
def Rx(a): c,s=math.cos(R_(a)),math.sin(R_(a)); return np.array([[1.,0,0],[0,c,-s],[0,s,c]])
def Ry(a): c,s=math.cos(R_(a)),math.sin(R_(a)); return np.array([[c,0,s],[0,1.,0],[-s,0,c]])
eul=lambda e:Rz(-e[0])@Rx(e[1])@Ry(-e[2])
W=lambda v:np.array([v[1],-v[0],v[2]],float)
nrm=lambda v:v/(np.linalg.norm(v)+1e-9)
def q_from(m):
    from mathutils import Matrix; return Matrix(m.tolist()).to_quaternion()
def slerp(a,b,t):
    return np.array(q_from(a).slerp(q_from(b),t).to_matrix())
def fr(d,p): d=nrm(d); p=nrm(p-d*(p@d)); return np.stack([d,p,np.cross(d,p)],1)

BASE=dict(hp=(0,0,-.07),h=(38,3,0),c=(46,7,0),n=(8,2,0),lh=(.62,-.16,.10),rh=(.46,.16,.04),le=(-.35,.35,-1),re=(-.35,-.5,-1),
    lf=(.36,.05,0),rf=(-.38,-.06,0),lfr=(18,0),rfr=(58,0),lk=(0,0,0),rk=(0,0,0),lfs=0,rfs=0,wR=(1,0,0),wRk=0,wL=(0,0,1),wLk=0,lr=0,rr=0)
STANCE=dict(
 khuder=dict(hp=(0,0,-.17),h=(34,8,0),c=(38,20,0),n=(8,2,0),lh=(.72,.06,-.18),rh=(.62,-.22,-.22),lf=(.42,.12,0),rf=(-.42,-.14,0),le=(-.2,.8,-.7),re=(-.2,-.9,-.6)),
 nomin=dict(hp=(0,0,-.05),h=(52,0,0),c=(62,3,0),n=(6,2,0),lh=(.76,-.05,-.06),rh=(.42,.20,-.02),lf=(.33,.04,0),rf=(-.34,-.05,0)),
 tomor=dict(hp=(0,0,-.10),h=(48,3,0),c=(56,8,0),n=(6,2,0),lh=(.58,-.05,-.12),rh=(.30,-.12,-.34),wR=(.86,.05,.5),wRk=1,lf=(.42,.05,0),rf=(-.42,-.08,0),re=(-.8,-.6,-.4)),
 tselmeg=dict(hp=(0,0,-.04),h=(46,0,0),c=(52,2,0),n=(6,0,0),lh=(.66,-.05,-.04),rh=(.06,-.42,.10),wR=(.35,.1,1),wRk=1,lf=(.28,.04,0),rf=(-.30,-.05,0),re=(-.6,-.6,-.6)),
 dolgor=dict(hp=(-.02,0,-.47),h=(12,2,0),c=(14,9,0),n=(2,4,0),lh=(.62,-.16,-.42),rh=(.55,.10,-.66),le=(-.3,.8,-.6),re=(-.3,-.8,-.6),lf=(.40,.07,0),rf=(.36,-.07,0),lfr=(-4,0),rfr=(12,0),wL=(0,0,1),wLk=1),
 boy=dict(hp=(0,0,-.02),h=(24,0,0),c=(26,0,0),n=(4,0,0),lh=(.18,.22,-.90),rh=(.14,-.24,-.90),lf=(.10,.06,0),rf=(-.12,-.06,0),lfr=(30,0),rfr=(50,0)),
 mangas=dict(hp=(0,0,-.16),h=(30,12,0),c=(34,30,0),n=(8,6,0),lh=(.62,.24,-.42),rh=(.50,-.36,-.46),lf=(.38,.14,0),rf=(-.38,-.16,0),le=(-.4,.9,-.3),re=(-.4,-1,-.3)))
E={'l':lambda t:t,'s':lambda t:t*t*(3-2*t),'o':lambda t:1-(1-t)**3,'i':lambda t:t*t,'x':lambda t:1-(1-t)**5,'b':lambda t:1+2.2*(t-1)**3+1.2*(t-1)**2}

class Clip(list):
    """list of (frame, overrides, ease). '~' as overrides returns to stance"""
def solve_track(base,keys,n,extra=None):
    full=[]; 
    for f,o,e in keys:
        p=dict(base); p.update(o or {}); full.append((f,{k:np.array(v,float) for k,v in p.items()},e))
    out=[]
    for f in range(n+1):
        i=0
        while i<len(full)-1 and full[i+1][0]<=f: i+=1
        a=full[i]; b=full[min(i+1,len(full)-1)]
        t=0 if a is b else np.clip((f-a[0])/(b[0]-a[0]),0,1); t=E[b[2]](t)
        p={k:a[1][k]*(1-t)+b[1][k]*t for k in a[1]}
        if extra: extra(f,p)
        out.append(p)
    return out

# ---- weight: a pass over every finished clip. The chest trails the hips, the head trails the chest, the hands and weapon trail both,
# then each settles past its mark and back. The hit frames themselves are left exactly as posed, so fight timing and reach do not change.
SPRING=dict(c=(.62,.62,13),n=(.50,.52,15),lh=(.66,.55,.11),rh=(.66,.55,.11),wR=(.60,.50,.28),wL=(.60,.50,.20))
RIGID={'grab','agH','throwHit','thrown','throw','s3grab',*erkhem.RIGID,*zairan.RIGID}; SOFT_ONLY={'cine','launch','ground','getup','lose','timeup','sink'}
def life(name,clip,out,fd,big=False):
    n=len(out)-1
    if clip in RIGID or n<10 or (name=='suren' and clip in suren.FORMS): return out
    loop=clip in('idle','walkF','walkB','stance','knee') or (name in('khaan','suren','erkhem','zairan','shalav') and clip in('walk','sit','stand','kneel')) or clip in('run','argue'); amt=.55 if clip in SOFT_ONLY else 1
    src=(out[:-1]*2+out) if loop else out; N=len(src); w=np.ones(N)
    if fd and 's' in fd:
        s0,a0=fd['s'],fd['a']; last=s0+min(a0,8)
        for f in range(N): w[f]=np.clip(max((s0-3-f)/4,(f-last)/5),0,1)
    if not loop:
        for f in range(N): w[f]*=min(1,f/3)*min(1,(N-1-f)/7)
    if fd and 'h' in fd:             # the hold is a loop: nothing may still be swinging when it starts
        for f in range(N): w[f]*=np.clip((fd['h']-f)/10,0,1)
    res=[{k:v.copy() for k,v in p.items()} for p in src]
    for k,(om,ze,lim) in SPRING.items():
        if big: om*=.82; lim*=1.1
        x=np.array([p[k] for p in src],float); y=x[0].copy(); v=np.zeros_like(y); o=np.zeros_like(x)
        for f in range(N):
            for _ in range(2): v+=((x[f]-y)*om*om-2*ze*om*v)*.5; y=y+v*.5
            o[f]=y
        d=o-x; L=np.linalg.norm(d,axis=1)[:,None]; d*=lim*np.tanh(L/lim)/np.maximum(L,1e-9)
        for f in range(N): res[f][k]=x[f]+d[f]*w[f]*amt*(1-float(src[f].get('rak',0)) if k=='wR' else 1)      # a blade on its way into the scabbard does not swing
    if fd and 's' in fd and clip not in('s1','sup') :     # the blow lands: a short shiver through the chest and head, never the striking hand
        s0=fd['s']; A=(4.2 if big or clip in('hp','hk','chk','chp') or clip[0]=='s' else 2.0)
        for f in range(s0,min(N,s0+14)):
            t=f-s0; q=A*math.exp(-t/4.2)*math.sin(t*1.25)*min(1,(N-1-f)/5); res[f]['n'][1]+=q*1.5; res[f]['n'][2]+=q*.7
    return res[n:2*n+1] if loop else res

class Rig:
    def __init__(s,c):
        s.c=c; J=s.J=c.J; s.rest={b:(np.array(h),np.array(t),p) for b,h,t,p in c.bones}
        s.RB={b.name:np.array(b.matrix_local.to_3x3()) for b in c.rig.data.bones}
        s.aL=np.linalg.norm(J['E']-J['S'])+np.linalg.norm(J['W']-J['E']); s.lL=np.linalg.norm(J['K']-J['HJ'])+np.linalg.norm(J['AN']-J['K'])
    def ik(s,a,m,e,A_,T,pole,prest):
        l1=np.linalg.norm(m-a); l2=np.linalg.norm(e-m); d=T-A_; L=np.linalg.norm(d); L2=np.clip(L,abs(l1-l2)+.03,(l1+l2)*.996); d=nrm(d); T=A_+d*L2
        x=(l1*l1-l2*l2+L2*L2)/(2*L2); h=math.sqrt(max(0,l1*l1-x*x)); p=pole-d*(pole@d); p=nrm(p) if np.linalg.norm(p)>1e-3 else nrm(np.cross(d,[1,0,0])); M=A_+d*x+p*h
        ax=np.cross(d,p); r_ax=nrm(np.cross(nrm(e-a),prest-nrm(e-a)*(prest@nrm(e-a))))
        def D(r0,r1,q0,q1):   # map rest segment frame to posed frame using hinge axis
            return fr(q1-q0,np.cross(ax,q1-q0))@fr(r1-r0,np.cross(r_ax,r1-r0)).T
        return D(a,m,A_,M),D(m,e,M,T),T
    def pose(s,p):
        J=s.J;Rt=s.rest;D={}; hp=Rt['hips'][0]+W(p['hp'])*s.lL; Dh=eul(p['h']);Dc=eul(p['c']);Dn=eul((p['n'][0]+(15 if abs(p['n'][0])<45 else 0),p['n'][1],p['n'][2]))
        D['hips']=Dh;D['chest']=Dc;D['spine']=slerp(Dh,Dc,.5);D['head']=Dn;D['neck']=slerp(Dc,Dn,.5)
        P=hp; P=P+Dh@(Rt['spine'][0]-Rt['hips'][0]); P=P+D['spine']@(Rt['chest'][0]-Rt['spine'][0]); Cp=P
        for sg,n in((1,'L'),(-1,'R')):
            m=np.array((sg,1,1.)); k=n.lower(); v=W(p[k+'h']); sh0=Rt['shoulder_'+n][0]; S0=J['S']*m
            B=Cp+Dc@(sh0-Rt['chest'][0]); d0=Dc@(S0-sh0); L=np.linalg.norm(d0); reach=min(1,np.linalg.norm(v)); tgt=nrm(d0/L+.42*reach*nrm(v)+np.array((0,0,.18*max(0,nrm(v)[2]))))
            ax=np.cross(d0/L,tgt); sa=np.linalg.norm(ax); 
            if sa>1e-5: K=ax/sa; an=math.asin(min(1,sa)); Kx=np.array([[0,-K[2],K[1]],[K[2],0,-K[0]],[-K[1],K[0],0]]); Q=np.eye(3)+math.sin(an)*Kx+(1-math.cos(an))*Kx@Kx
            else: Q=np.eye(3)
            D['shoulder_'+n]=Q@Dc; SJ=B+Q@d0
            at=SJ+v*s.aL; ak=float(p.get(k+'ak',0)); at=at*(1-ak)+W(p[k+'a'])*ak if ak else at      # a hand can also be sent to a place: metres from the ground between the feet
            Du,Df,T=s.ik(S0,J['E']*m,J['W']*m,SJ,at,W(p[k+'e']),np.array((0,1.,.0)))
            D['upperarm_'+n]=Du;D['forearm_'+n]=Df; hd=nrm(J['W']*m-J['E']*m); Dw=Df
            if p[k+'r']: a=R_(float(p[k+'r'])*sg); K=hd; Kx=np.array([[0,-K[2],K[1]],[K[2],0,-K[0]],[-K[1],K[0],0]]); Dw=Df@(np.eye(3)+math.sin(a)*Kx+(1-math.cos(a))*Kx@Kx)
            wk=float(p['w'+n+'k'])
            if wk>0:
                w=nrm(W(p['w'+n])); fd=Df@hd; rf=fr(np.array((0,-1.,0)),hd); q=fd-w*(fd@w)
                if np.linalg.norm(q)<.2: q=q+.2*(Df@np.array((0,0,1.)))
                Dw=slerp(Dw,fr(w,q)@rf.T,min(1,wk))
            D['hand_'+n]=Dw
            HJ=hp+Dh@(J['HJ']*m-Rt['hips'][0]); fy=float(p[k+'fr'][0])*1.; ft=eul((fy,float(p[k+'fr'][1]),0)); tg=W(p[k+'f'])*s.lL+np.array((sg*.07,0,.09)); kp=W((math.cos(R_(fy)),-math.sin(R_(fy))+sg*.12,.25))+W(p[k+'k'])*2
            Dt,Ds,T=s.ik(J['HJ']*m,J['K']*m,J['AN']*m,HJ,tg,kp,np.array((0,-1.,0)))
            D['thigh_'+n]=Dt;D['shin_'+n]=Ds; D['foot_'+n]=slerp(ft,Ds@Rx(float(p[k+'fr'][1])),float(p[k+'fs'])) if p[k+'fs']>0 else ft
        return hp,D
    def solve(s,name,track,step=2,h=None):
        """the frames that get keys: where the hips are, how every bone is turned, and what else the rig wants to remember. Nothing goes through anything"""
        n=len(track)-1; fs=sorted(set(list(range(0,n,step))+[n])); P={}; L={}; told=[]
        for f in fs: P[f]=s.pose(track[f]); L[f]=dict(getattr(s,'last',{}))
        if s.c.name not in('khaan','boy'): untangle.clear(s.solid,name,fs,P,6 if name=='crouch' else h,report=told,pin={q:[float(track[f].get(q.lower()+'ak',0)) for f in fs] for q in 'LR'})
        return fs,P,L,told
    def bake(s,name,fs,P,L):
        rig=s.c.rig; rig.animation_data_create(); act=bpy.data.actions.new(name); act.use_fake_user=True; rig.animation_data.action=act; last={}
        for f in fs:
            hp,D=P[f]
            for b,d in D.items():
                pb=rig.pose.bones[b]; par=s.rest[b][2]; Rb=s.RB[b]; B=Rb.T@(D[par].T if par else np.eye(3))@d@Rb; q=q_from(B)
                if b in last and q.dot(last[b])<0: q.negate()
                last[b]=q.copy(); pb.rotation_mode='QUATERNION'; pb.rotation_quaternion=q; pb.keyframe_insert('rotation_quaternion',frame=f,group=b)
                if b=='hips': pb.location=(s.RB['hips'].T@(hp-s.rest['hips'][0])).tolist(); pb.keyframe_insert('location',frame=f,group=b)
            if 'pole' in D: s.last=L[f]; s.key(f)
        act.frame_range  # evaluated range == clip length

# ------------------------------------------------------------------ the move list
def clips(name):
    if name=='khaan': import khaan; STANCE[name]=khaan.STANCE
    if name in brothers.STANCE: STANCE[name]=brothers.STANCE[name]
    if name in('suren','erkhem','zairan'): STANCE[name]=dict(suren=suren,erkhem=erkhem,zairan=zairan)[name].STANCE
    st=dict(BASE); st.update(STANCE[name]); C={}; FD={}
    big=name in('khuder','mangas'); X=lambda **k:k
    def clip(n,keys,total,fd=None,extra=None,h=None): C[n]=(keys,total,extra,dict(st)); FD[n]=dict(n=total,**({'s':fd[0],'a':fd[1]} if fd else {}),**({'h':h} if h else {}))
    if name=='khaan': khaan.clips(clip); return st,C,FD
    if name in('lags','zalt'): brothers.helper(name,clip,st); return st,C,FD
    br={'khuder':1.2,'mangas':1.6}.get(name,1)
    def breathe(f,p,T=80):
        a=math.sin(f/T*2*math.pi); b=math.sin(f/T*2*math.pi-.9); p['hp'][2]+=.012*a*br; p['c'][1]+=1.6*b*br; p['lh'][2]+=.018*b; p['rh'][2]+=.02*a; p['c'][0]+=1.5*b
    TW=2*math.pi/160; bump=lambda f,a,b:.5-.5*math.cos(np.clip((f-a)/(b-a),0,1)*2*math.pi)
    def own(f,p):    # what each of them does while waiting
        breathe(f,p); a=f*TW
        if name=='khuder':   # a wrestler circling his hands, looking for the jacket
            p['lh'][0]+=.07*math.cos(a*2); p['lh'][2]+=.07*math.sin(a*2); p['rh'][0]+=.07*math.cos(a*2+2.4); p['rh'][2]+=.07*math.sin(a*2+2.4); p['hp'][1]+=.035*math.sin(a); p['hp'][2]-=.025*math.sin(a)**2; p['c'][2]+=4*math.sin(a); p['h'][2]+=2.5*math.sin(a)
        if name=='nomin':    # light on her feet, eyes measuring the distance
            q=abs(math.sin(a*2)); p['hp'][2]+=.022*q-.01; p['hp'][0]+=.018*math.sin(a*2); p['n'][0]+=9*bump(f,96,140); p['lh'][2]+=.05*bump(f,20,80); p['wL'][0]+=.16*math.sin(a)
        if name=='tomor':    # nothing moves but the point of the sword
            p['wR'][1]+=.10*math.sin(a*2); p['wR'][2]+=.10*math.cos(a*2); p['n'][0]+=-7*bump(f,60,120); p['hp'][1]+=.012*math.sin(a)
        if name=='tselmeg':  # swaying to a drum nobody else hears
            p['rh'][0]+=.04*math.sin(a*4); p['rh'][2]+=.07*math.sin(a*4); p['hp'][1]+=.03*math.sin(a*2); p['c'][2]+=5*math.sin(a*2-.5); p['n'][2]+=9*math.sin(a*2-1.1); p['h'][0]+=5*math.sin(a*2)
        if name=='mangas':   # three heads, one hunger
            q=bump(f,84,128); p['c'][1]-=9*q; p['n'][1]-=16*q; p['c'][0]+=6*math.sin(a); p['hp'][1]+=.03*math.sin(a); p['lh'][2]+=.10*q; p['rh'][2]+=.10*q; p['n'][0]+=10*math.sin(a+1); p['hp'][2]-=.02*math.sin(a)**2
    clip('idle',[(0,{},'l'),(160,{},'l')],160,extra=own)
    if name=='dolgor':
        nod=lambda f,p:(breathe(f,p),p['n'].__setitem__(1,p['n'][1]+3.2*math.sin(f*.21)+1.6*math.sin(f*.37)),p['n'].__setitem__(0,p['n'][0]+5*math.sin(f*.052)))
        G1=X(rh=(.62,-.34,-.12),re=(-.2,-1,-.5),c=(8,12,0),n=(-4,2,2)); G2=X(rh=(.50,-.46,.12),re=(-.2,-1,-.4),c=(20,5,0),n=(6,-3,-2)); G3=X(rh=(.70,-.05,-.30),c=(2,16,0),n=(-6,8,3))
        clip('talk',[(0,{},'l'),(26,G1,'s'),(48,G1,'l'),(72,G2,'s'),(96,G2,'l'),(124,G3,'s'),(146,G3,'l'),(180,{},'s')],180,extra=nod)
        clip('sip',[(0,{},'l'),(30,X(lh=(.42,-.22,.20),le=(-.1,.6,-1),c=(12,4,0),n=(2,-2,0)),'s'),(60,X(lh=(.40,-.22,.24),le=(-.1,.6,-1),c=(12,0,0),n=(2,-12,0)),'s'),(84,X(lh=(.40,-.22,.24),le=(-.1,.6,-1),c=(12,0,0),n=(2,-12,0)),'l'),(120,{},'s')],120,extra=breathe)
        st=dict(BASE); st.update(dolgor.STAND)      # seated clips above are for the cutscenes; from here on she stands and fights
    if name=='boy':
        fid=lambda f,p:(breathe(f,p,40),p['hp'].__setitem__(1,.02*math.sin(f/160*4*math.pi)),p['n'].__setitem__(0,p['n'][0]+16*math.sin(f/160*2*math.pi)),p['h'].__setitem__(2,2*math.sin(f/160*4*math.pi)))
        clip('idle',[(0,{},'l'),(160,{},'l')],160,extra=fid)
        clip('talk',[(0,{},'l'),(20,X(rh=(.55,-.35,.25),re=(-.2,-1,-.4),n=(8,-6,4)),'s'),(44,X(rh=(.50,-.45,.05),lh=(.5,.4,.1),re=(-.2,-1,-.4),le=(-.2,1,-.4)),'s'),(70,X(lh=(.55,.30,.45),le=(-.2,1,-.3),n=(-4,-8,-4)),'s'),(110,X(rh=(.6,-.2,.1),re=(-.2,-1,-.4),n=(10,4,3)),'s'),(150,{},'s')],150,extra=lambda f,p:p['n'].__setitem__(1,p['n'][1]+4*math.sin(f*.34)))
        ride=X(hp=(0,0,.06),h=(20,6,0),c=(20,16,0),n=(4,-10,0),lh=(.70,.02,-.42),rh=(.70,.02,-.42),le=(-.2,.8,-.4),re=(-.2,-.8,-.4),lf=(.28,.52,.46),rf=(.28,-.52,.46),lfr=(24,6),rfr=(24,6),lk=(.8,1.2,.4),rk=(.8,-1.2,.4))
        clip('ride',[(0,ride,'l'),(32,ride,'l')],32,extra=lambda f,p:(p['hp'].__setitem__(2,p['hp'][2]+.035*math.sin(f/16*2*math.pi)),p['c'].__setitem__(1,p['c'][1]+5*math.sin(f/16*2*math.pi+.8))))
        U0=-(1.0-.17); sit=X(hp=(0,0,U0+.03),h=(24,-14,0),c=(24,4,0),n=(4,0,0),lh=(-.35,.45,-.72),rh=(-.35,-.45,-.72),lf=(.86,.20,.02),rf=(.80,-.22,.02),lfr=(20,-60),rfr=(30,-60))
        fly=X(hp=(0,0,.1),h=(20,-70,0),c=(20,-60,0),n=(10,-30,0),lh=(.2,.7,.7),rh=(.2,-.7,.7),lf=(.75,.25,.75),rf=(.65,-.25,.55),lfr=(20,-20),rfr=(20,-20))
        clip('fall',[(0,ride,'l'),(8,{**ride,'lh':(.3,.7,.7),'rh':(.3,-.7,.7),'c':(20,-14,0),'n':(4,-20,0)},'s'),(18,fly,'s'),(32,{**fly,'h':(20,-40,0),'c':(20,-20,0)},'l'),(38,{**sit,'hp':(0,0,U0-.02),'c':(24,30,0),'n':(4,24,0)},'x'),(46,{**sit,'hp':(0,0,U0+.10),'lf':(.8,.2,.2),'rf':(.75,-.22,.2)},'o'),(54,sit,'i'),(66,{**sit,'n':(4,10,12)},'s'),(74,{**sit,'n':(4,0,-14)},'s'),(82,{**sit,'n':(4,8,10)},'s'),(96,{**sit,'n':(30,-6,0),'rh':(.1,-.25,.55)},'s'),(120,{**sit,'n':(30,-6,0),'rh':(.1,-.25,.55)},'l')],120)
        clip('sit',[(0,{**sit,'n':(20,-6,0)},'l'),(80,{**sit,'n':(20,-6,0)},'l')],80,extra=lambda f,p:(p['c'].__setitem__(1,p['c'][1]+2*math.sin(f/80*4*math.pi)),p['lf'].__setitem__(2,.05*max(0,math.sin(f/80*8*math.pi)))))
        ch=lambda u,k:X(hp=(0,0,u),h=(24,-4,0),c=(26,-10,0),n=(4,-12,0),lh=(.1,.35,.92),rh=(.1,-.35,.92) if k else (.45,-.3,.5),le=(-.2,1,.2),re=(-.2,-1,.2),lf=(.10,.06,u*1.0),rf=(-.12,-.06,u*1.0),lfr=(30,40 if u>.1 else 0),rfr=(50,40 if u>.1 else 0))
        clip('cheer',[(0,ch(-.10,1),'l'),(8,ch(.26,0),'o'),(16,ch(-.08,1),'i'),(20,ch(-.12,0),'s'),(28,ch(.22,1),'o'),(36,ch(-.08,0),'i'),(40,ch(-.10,1),'s')],40)
        def run(f,p):
            t=f/20*2*math.pi
            for k,ph,b in(('l',0,.0),('r',math.pi,.0)): a=t+ph; p[k+'f'][0]=.52*math.cos(a); p[k+'f'][2]=max(0,-math.sin(a))*.42; p[k+'fr'][1]=40*max(0,-math.sin(a+.6)); p[k+'h'][0]=-.45*math.cos(a)+.2; p[k+'h'][2]=-.45
            p['hp'][2]+=.05*abs(math.sin(t))-.05; p['c'][1]+=14; p['c'][0]+=10*math.cos(t)
        clip('walkF',[(0,X(le=(-1,.5,-.2),re=(-1,-.5,-.2)),'l'),(20,X(le=(-1,.5,-.2),re=(-1,-.5,-.2)),'l')],20,extra=run); C['walkB']=C['walkF']; FD['walkB']=FD['walkF']; C['win']=C['cheer']; FD['win']=FD['cheer']
        return st,C,FD
    s_=.34 if big else .20 if name=='dolgor' else .30; lf,rf=st['lf'],st['rf']
    def walk(dr):
        def ex(f,p):
            t=f/36*2*math.pi*dr
            for k,ph,b in(('l',0,lf),('r',math.pi,rf)): a=t+ph; p[k+'f'][0]=b[0]*.55+s_*.8*math.cos(a); p[k+'f'][2]=max(0,-math.sin(a))*.13
            sway,bob,twist,lean,arm=dict(khuder=(.055,.026,9,6,.10),nomin=(.012,.020,6,5,.05),tomor=(.012,.012,3,2,.02),tselmeg=(.030,.010,8,0,.06),mangas=(.075,.036,12,8,.14),dolgor=(.022,.012,5,2,.02)).get(name,(0,.018,5,3,.04))
            p['hp'][1]+=sway*math.sin(t); p['hp'][2]+=bob*math.cos(2*t)-bob*.5; p['h'][2]+=sway*70*math.sin(t); p['c'][2]-=sway*85*math.sin(t-.35); p['c'][0]+=twist*math.cos(t-.25); p['h'][0]-=twist*.8*math.cos(t); p['c'][1]+=lean*dr+2.2*math.cos(2*t-.6)
            p['n'][0]-=twist*.7*math.cos(t-.25); p['n'][2]+=sway*60*math.sin(t-.8); p['lh'][0]+=arm*math.cos(t+.5); p['rh'][0]-=arm*math.cos(t+.5); p['lh'][2]+=arm*.4*math.sin(2*t); p['rh'][2]+=arm*.4*math.sin(2*t+.8)
            for k,ph in(('l',0),('r',math.pi)): u=t+ph; p[k+'fr'][1]+=(26*max(0,-math.sin(u+.55))-12*max(0,math.cos(u))*(1 if math.sin(u)<.2 else 0))*(1 if dr>0 else .6)
        return ex
    clip('walkF',[(0,{},'l'),(36,{},'l')],36,extra=walk(1)); clip('walkB',[(0,{},'l'),(36,{},'l')],36,extra=walk(-1))
    clip('dashF',[(0,{},'l'),(6,X(hp=(.12,0,-.2),c=(40,30,0),h=(30,16,0),lf=(.62,.05,.10),rf=(-.62,-.06,.02),rfr=(30,40)),'o'),(13,X(hp=(.10,0,-.16),c=(44,22,0),lf=(.42,.05,0),rf=(-.3,-.06,.08)),'s'),(20,{},'s')],20)
    clip('dashB',[(0,{},'l'),(6,X(hp=(-.1,0,-.12),c=(48,-8,0),lf=(.5,.05,.14),rf=(-.5,-.06,.05),lfr=(18,-20)),'o'),(15,X(hp=(-.05,0,-.18),lf=(.3,.05,.03),rf=(-.42,-.06,0)),'s'),(22,{},'s')],22)
    cr=X(hp=(-.04,0,-.46 if not big else -.44),h=(40,14,0),c=(46,26,0),n=(8,4,0),lf=(st['lf'][0]*.95,.10,0),rf=(st['rf'][0]*.9,-.08,.05),rfr=(50,32),rh=tuple(np.array(st['rh'])+(.06,.04,.0)),lh=tuple(np.array(st['lh'])+(-.05,0,.04)))
    c_=lambda **k:{**cr,**k}
    clip('crouch',[(0,{},'l'),(6,cr,'o'),(60,cr,'l')],60,extra=lambda f,p:breathe(f,p,54) if f>6 else None)
    tuck=X(hp=(0,0,.02),h=(36,10,0),c=(44,18,0),lf=(.26,.08,.34),rf=(-.16,-.08,.20),lfr=(10,25),rfr=(40,45))
    clip('jump',[(0,cr,'l'),(5,X(hp=(0,0,.10),h=(36,-2,0),c=(44,-2,0),lf=(.12,.06,-.02),rf=(-.16,-.06,-.04),lfr=(10,50),rfr=(40,55),lh=(.4,.1,.35),rh=(.2,-.2,.3)),'o'),(18,tuck,'s'),(34,X(hp=(0,0,.05),lf=(.26,.06,.05),rf=(-.2,-.06,.0),lfr=(10,25),rfr=(40,30)),'s'),(46,X(lf=(.3,.06,0),rf=(-.3,-.06,0)),'s')],46)
    clip('land',[(0,X(hp=(0,0,-.05)),'l'),(4,X(hp=(0,0,-.30),c=(46,18,0)),'o'),(12,{},'s')],12)
    # -- defence
    bk=X(hp=(-.06,0,-.12),c=(30,-2,0),h=(30,-2,0),n=(4,10,0),lh=(.42,-.22,.24),rh=(.40,.22,.22),le=(.1,.5,-1),re=(.1,-.5,-1),wR=(.2,.2,1),wRk=st['wRk'])
    clip('block',[(0,{},'l'),(4,bk,'o'),(30,bk,'l')],30); clip('blockC',[(0,cr,'l'),(4,c_(lh=(.42,-.22,.2),rh=(.4,.22,.18),n=(4,14,0),wR=(.2,.2,1),wRk=st['wRk']),'o'),(30,c_(lh=(.42,-.22,.2),rh=(.4,.22,.18),n=(4,14,0),wR=(.2,.2,1),wRk=st['wRk']),'l')],30)
    clip('hitH',[(0,{},'l'),(4,X(hp=(-.10,0,-.10),h=(46,-8,0),c=(64,-24,6),n=(50,-32,10),lh=(.45,.3,-.25),rh=(-.1,-.4,-.35),lf=(.36,.05,.02)),'x'),(13,X(hp=(-.07,0,-.13),c=(56,-10,3),n=(24,-8,4),lh=(.45,.1,-.2),rh=(.1,-.2,-.3)),'s'),(24,{},'s')],24)
    clip('hitL',[(0,{},'l'),(4,X(hp=(-.16,0,-.20),h=(36,20,0),c=(30,50,0),n=(6,34,0),lh=(.35,-.1,-.55),rh=(.3,.1,-.6)),'x'),(13,X(hp=(-.10,0,-.18),c=(38,34,0),n=(6,16,0),lh=(.35,-.1,-.4),rh=(.3,.1,-.4)),'s'),(24,{},'s')],24)
    clip('hitC',[(0,cr,'l'),(4,c_(hp=(-.12,0,-.46),c=(60,6,6),n=(44,-20,8),lh=(.4,.3,-.2),rh=(.0,-.4,-.3)),'x'),(22,cr,'s')],22)
    U0=-(1.0-.16)
    air=X(hp=(0,0,-.30),h=(40,-78,0),c=(46,-62,0),n=(40,-50,0),lh=(.35,.35,.55),rh=(-.1,-.5,.45),lf=(.75,.12,.62),rf=(.62,-.12,.40),lfr=(20,-40),rfr=(30,-30),wRk=0)
    lie=X(hp=(0,0,U0),h=(24,-88,0),c=(22,-90,0),n=(48,-84,0),lh=(-.3,.75,-.18),rh=(-.1,-.85,-.16),le=(0,.3,.5),re=(0,-.3,.5),lf=(.86,.14,.03),rf=(.62,-.16,.03),lfr=(-10,-70),rfr=(50,-40),rk=(0,-.4,1),wR=(1,-.2,.05),wRk=1,wL=(1,.2,.05),wLk=1)
    clip('launch',[(0,X(hp=(-.05,0,-.05),c=(56,-20,0),n=(40,-34,0),lh=(.4,.3,-.1),rh=(0,-.4,-.1)),'l'),(10,air,'o'),(40,{**air,'h':(40,-92,0),'c':(46,-84,0),'n':(40,-78,0)},'l')],40)
    clip('ground',[(0,{**air,'hp':(0,0,-.42)},'l'),(4,{**lie,'lf':(.7,.14,.34),'rf':(.6,-.16,.3)},'i'),(10,{**lie,'hp':(0,0,U0+.10),'lf':(.8,.14,.14),'c':(22,-84,0)},'o'),(17,lie,'i'),(60,lie,'l')],60)
    clip('getup',[(0,lie,'l'),(9,X(hp=(-.1,0,-.74),h=(50,-30,0),c=(60,10,0),n=(20,10,0),lh=(.3,.2,-.1),rh=(-.35,-.5,-.75),lf=(.42,.12,0),rf=(.12,-.2,.0),re=(-.5,-.5,.6),wRk=0),'s'),(18,cr,'s'),(28,{},'s')],28)
    # -- normals
    fist_R=lambda a,**k:X(hp=(.08,0,-.10),h=(-6,8,0),c=(-34,12,0),n=(0,4,0),rh=a,lh=(.32,-.05,.05),rf=(-.40,-.06,.05),rfr=(10,38),lf=(.44,.05,0),re=(-.3,-.8,-.3),**k)
    clip('lp',[(0,{},'l'),(2,X(lh=(.45,-.05,.08),c=(52,7,0)),'s'),(4,X(hp=(.06,0,-.09),c=(66,10,0),h=(46,6,0),lh=(1.0,-.02,.10),le=(-.2,.8,-.4),lf=(.42,.05,0)),'x'),(7,X(hp=(.06,0,-.09),c=(66,10,0),h=(46,6,0),lh=(1.0,-.02,.10),le=(-.2,.8,-.4),lf=(.42,.05,0)),'l'),(15,{},'s')],15,(4,3))
    clip('clp',[(0,cr,'l'),(5,c_(c=(62,30,0),lh=(1.,-.02,-.06)),'x'),(8,c_(c=(62,30,0),lh=(1.,-.02,-.06)),'l'),(16,cr,'s')],16,(5,3))
    HK=X(hp=(.04,0,.02),h=(-52,-26,26),c=(-10,-40,18),n=(0,-6,0),rf=(.92,-.06,1.50),rfr=(-40,30),rfs=1,rk=(.3,-.9,.4),lf=(.04,.02,0),lfr=(-60,0),lh=(.2,.45,.0),rh=(-.45,-.5,-.35),wRk=0)
    clip('lk',[(0,{},'l'),(3,X(hp=(.05,0,-.02),h=(20,-4,0),rf=(.15,-.06,.42),rfr=(20,30),rfs=1,lf=(.08,.05,0)),'s'),(6,X(hp=(.08,0,0),h=(0,-10,0),c=(22,-8,0),rf=(.95,-.02,.86),rfr=(10,20),rfs=1,lf=(.08,.05,0),lh=(.4,.1,.0),rh=(.1,-.3,-.2)),'x'),(9,X(hp=(.08,0,0),h=(0,-10,0),c=(22,-8,0),rf=(.95,-.02,.86),rfr=(10,20),rfs=1,lf=(.08,.05,0),lh=(.4,.1,.0),rh=(.1,-.3,-.2)),'l'),(20,{},'s')],20,(6,3))
    clip('hk',[(0,{},'l'),(6,X(hp=(.02,0,-.06),h=(10,2,6),c=(60,2,0),rf=(-.05,-.35,.42),rfr=(20,35),rfs=1,rk=(.2,-1,.3),lf=(.06,.02,0),lfr=(-10,0),lh=(.45,.2,.1),rh=(.2,-.35,.1)),'s'),(11,HK,'x'),(15,{**HK,'h':(-72,-12,16),'rf':(.84,.26,1.44)},'l'),(23,X(hp=(.02,0,-.05),h=(-10,2,0),rf=(.2,-.1,.2),rfr=(20,20),lf=(.10,.05,0)),'s'),(34,{},'s')],34,(11,4))
    clip('clk',[(0,cr,'l'),(6,c_(h=(20,0,0),c=(40,16,0),rf=(.88,-.05,.06),rfr=(20,-10),rfs=0,lf=(.10,.08,0)),'x'),(9,c_(h=(20,0,0),c=(40,16,0),rf=(.88,-.05,.06),rfr=(20,-10),lf=(.10,.08,0)),'l'),(19,cr,'s')],19,(6,3))
    sw=c_(hp=(-.06,0,-.52),h=(-40,4,0),c=(20,20,0),rf=(1.0,-.05,.02),rfr=(-30,-20),lf=(.0,.05,.03),lfr=(-20,30),lh=(.2,.4,-.4),rh=(-.4,-.5,-.6),wRk=0)
    clip('chk',[(0,cr,'l'),(5,c_(h=(60,14,0),c=(76,24,0),rf=(-.5,-.4,.05)),'s'),(9,sw,'o'),(13,{**sw,'h':(-80,4,0),'rf':(.85,.4,.02)},'l'),(24,c_(h=(10,10,0)),'s'),(34,cr,'s')],34,(9,4))
    up=X(hp=(.10,0,.03),h=(-14,-6,0),c=(-30,-14,0),n=(0,-14,0),rh=(.42,-.02,.88),re=(.5,-.6,-.2),lh=(.2,.2,-.3),lf=(.26,.05,0),rf=(-.24,-.06,.10),rfr=(10,50))
    clip('chp',[(0,cr,'l'),(4,c_(c=(74,34,0),hp=(0,0,-.5),rh=(.1,-.1,-.75)),'s'),(7,up,'x'),(12,{**up,'hp':(.10,0,.05)},'l'),(22,X(hp=(.04,0,-.05),rh=(.4,0,.35)),'s'),(34,{},'s')],34,(7,5))
    clip('jp',[(0,tuck,'l'),(3,{**tuck,'rh':(.0,-.3,.6),'c':(60,0,0)},'s'),(6,{**tuck,'rh':(.86,.0,-.38),'c':(-20,34,0),'re':(0,-.8,.4)},'x'),(16,{**tuck,'rh':(.8,.0,-.5),'c':(-20,36,0),'re':(0,-.8,.4)},'l'),(30,tuck,'s')],30,(6,10))
    clip('jk',[(0,tuck,'l'),(6,X(hp=(0,0,0),h=(-20,-16,0),c=(20,-4,0),rf=(.86,-.05,.24),rfr=(10,30),rfs=1,lf=(.1,.08,.42),lfr=(10,40),lfs=1,lh=(.3,.4,.1),rh=(-.4,-.4,-.1),wRk=0),'x'),(18,X(hp=(0,0,0),h=(-20,-16,0),c=(20,-4,0),rf=(.84,-.05,.18),rfr=(10,30),rfs=1,lf=(.1,.08,.42),lfr=(10,40),lfs=1,lh=(.3,.4,.1),rh=(-.4,-.4,-.1),wRk=0),'l'),(30,tuck,'s')],30,(6,12))
    grabP=X(hp=(.1,0,-.08),c=(0,16,0),h=(10,8,0),lh=(.85,-.05,.0),rh=(.85,.1,.0),lf=(.46,.05,0),wRk=0)
    clip('throw',[(0,{},'l'),(5,grabP,'x'),(8,grabP,'l'),(26,{},'s')],26,(5,3))
    clip('throwHit',[(0,grabP,'l'),(12,X(hp=(.02,0,-.22),h=(-10,10,0),c=(-14,22,0),lh=(.6,-.1,-.1),rh=(.6,.1,-.2),wRk=0),'s'),(20,X(hp=(-.02,0,.0),h=(-60,-6,0),c=(-90,-14,0),n=(-70,-6,0),lh=(.1,.45,.75),rh=(.35,.3,.75),lf=(.2,.1,0),rf=(-.25,-.1,0),lfr=(-50,0),rfr=(-20,0),wRk=0),'s'),(28,X(hp=(-.1,0,-.24),h=(-130,16,0),c=(-160,46,0),n=(-140,20,0),lh=(-.6,.3,-.5),rh=(-.6,.5,-.45),lf=(.3,.1,0),rf=(-.4,-.02,0),lfr=(-110,0),rfr=(-110,0),wRk=0),'o'),(36,X(hp=(-.1,0,-.24),h=(-130,16,0),c=(-160,46,0),n=(-140,20,0),lh=(-.6,.3,-.5),rh=(-.6,.5,-.45),lf=(.3,.1,0),rf=(-.4,-.02,0),lfr=(-110,0),rfr=(-110,0),wRk=0),'l'),(50,{},'s')],50)
    clip('thrown',[(0,X(c=(40,10,0),lh=(.5,.1,-.1),rh=(.4,-.1,-.1)),'l'),(12,X(hp=(.1,0,-.05),h=(20,40,0),c=(20,50,0),n=(10,40,0)),'s'),(20,X(hp=(.0,0,.35),h=(20,110,0),c=(20,120,0),n=(10,110,0),lf=(-.6,.1,1.2),rf=(-.7,-.1,1.0),lfr=(0,60),rfr=(0,60),lh=(.5,.3,.0),rh=(.5,-.3,.0),wRk=0),'s'),(28,X(hp=(0,0,U0+.1),h=(20,268,0),c=(20,270,0),n=(20,275,0),lf=(.7,.14,.4),rf=(.6,-.16,.3),lfr=(0,290),rfr=(0,290),lh=(-.3,.75,-.1),rh=(-.1,-.85,-.1),wRk=0),'o')],28)
    clip('hp',[(0,{},'l'),(5,X(hp=(-.05,0,-.10),c=(70,4,0),h=(52,2,0),rh=(.05,-.30,.08),lh=(.62,-.1,.1)),'s'),(9,fist_R((1.0,.05,.04)),'x'),(13,fist_R((1.0,.05,.04)),'l'),(29,{},'s')],29,(9,4))

    if name=='khuder':
        eagle=lambda a,b=0:X(hp=(0,0,-.12+b),h=(70,0,0),c=(76,-4,a*.2),n=(70,-6,0),lh=(.25,.85,.28+a*.02),rh=(.2,-.9,.28-a*.02),le=(-.5,.2,-1),re=(-.5,-.2,-1),lf=(.3,.1,0),rf=(-.3,-.1,0),lfr=(60,0),rfr=(80,0),lr=0)
        clip('hp',[(0,{},'l'),(6,X(hp=(-.06,0,-.12),h=(56,4,0),c=(84,6,0),rh=(-.35,-.6,.30),lh=(.6,.1,0)),'s'),(10,fist_R((.95,.12,.10)),'x'),(14,{**fist_R((.8,.5,-.05)),'c':(-60,16,0)},'l'),(31,{},'s')],31,(10,4))
        stomp=X(hp=(0,0,.02),h=(50,-6,0),c=(56,-10,0),n=(10,6,0),rf=(.32,-.15,.72),rfr=(40,-15),lf=(-.05,.05,0),lh=(.3,.7,.35),rh=(.1,-.8,.35))
        clip('s1',[(0,{},'l'),(11,stomp,'s'),(17,X(hp=(.1,0,-.26),h=(20,16,0),c=(20,36,0),n=(6,10,0),rf=(.5,-.12,0),rfr=(20,0),lf=(-.36,.08,0),lh=(.5,.6,-.5),rh=(.5,-.5,-.5)),'x'),(26,X(hp=(.1,0,-.26),h=(20,16,0),c=(20,34,0),n=(6,10,0),rf=(.5,-.12,0),rfr=(20,0),lf=(-.36,.08,0),lh=(.5,.6,-.5),rh=(.5,-.5,-.5)),'l'),(42,{},'s')],42,(17,3))
        ram=X(hp=(.18,0,-.26),h=(74,14,0),c=(98,26,-14),n=(30,10,0),lh=(.05,-.45,-.35),rh=(.0,.35,-.35),lf=(.62,.05,.03),rf=(-.62,-.05,.03),rfr=(70,20),le=(1,.2,-.2))
        clip('s2',[(0,{},'l'),(8,X(hp=(-.12,0,-.26),c=(70,24,0),lf=(.3,.05,0)),'s'),(12,ram,'x'),(18,{**ram,'lf':(.3,.05,.1),'rf':(-.25,-.05,.12)},'s'),(24,ram,'s'),(28,ram,'l'),(37,X(hp=(.06,0,-.22),h=(54,11,0),c=(62,22,-6),n=(18,6,0),rh=(.10,-.86,-.24),re=(-.6,-.8,-.2),lh=(.52,-.10,-.26)),'s'),(46,{},'s')],46,(10,16))
        clip('s3',[(0,{},'l'),(7,X(hp=(.16,0,-.24),h=(6,20,0),c=(0,34,0),lh=(.88,.2,.0),rh=(.88,-.2,.0),lf=(.56,.06,0)),'x'),(11,X(hp=(.16,0,-.24),h=(6,20,0),c=(0,34,0),lh=(.8,-.15,.0),rh=(.8,.15,.0),lf=(.56,.06,0)),'s'),(40,{},'s')],40,(7,4))
        lift=X(hp=(0,0,.02),h=(10,-8,0),c=(0,-14,0),n=(0,-20,0),lh=(.10,.10,.93),rh=(.10,-.10,.93),lf=(.26,.14,0),rf=(-.24,-.16,0))
        clip('grab',[(0,X(hp=(.14,0,-.24),h=(6,20,0),c=(0,34,0),lh=(.7,-.1,-.1),rh=(.7,.1,-.1),lf=(.5,.06,0)),'l'),(12,X(hp=(.06,0,-.36),h=(6,24,0),c=(0,40,0),lh=(.6,-.05,-.4),rh=(.6,.05,-.4),lf=(.4,.1,0)),'s'),(26,lift,'o'),(38,{**lift,'hp':(0,0,.05)},'l'),(46,X(hp=(.08,0,-.34),h=(0,28,0),c=(0,56,0),n=(0,24,0),lh=(.6,.1,-.7),rh=(.6,-.1,-.7),lf=(.42,.14,0),rf=(-.4,-.14,0)),'i'),(58,X(hp=(.08,0,-.34),h=(0,28,0),c=(0,56,0),n=(0,24,0),lh=(.6,.1,-.7),rh=(.6,-.1,-.7),lf=(.42,.14,0),rf=(-.4,-.14,0)),'l'),(76,{},'s')],76)
        # out of the sky: both arms round whoever is up there, over his head, and down with him on top
        claw=X(hp=(.05,0,.02),h=(8,14,0),c=(0,26,0),n=(0,4,0),lh=(.92,.16,.10),rh=(.92,-.16,.10),lf=(.10,.12,.30),rf=(-.34,-.10,.14),lfr=(10,30),rfr=(30,55),wRk=0); wide={**tuck,'c':(24,-6,0),'lh':(.35,.72,.42),'rh':(.35,-.72,.42)}
        clip('ag',[(0,tuck,'l'),(3,wide,'s'),(5,claw,'x'),(9,{**claw,'lh':(.80,-.10,.02),'rh':(.80,.10,.02),'c':(0,32,0)},'l'),(16,{**claw,'lh':(.5,-.1,-.2),'rh':(.5,.1,-.2),'c':(10,36,0)},'s'),(30,tuck,'s')],30,(5,4))
        hug={**claw,'lh':(.62,-.05,-.05),'rh':(.62,.05,-.05)}; up2={**lift,'hp':(0,0,.05),'c':(0,-20,0),'lf':(.22,.12,.34),'rf':(-.22,-.12,.22),'lfr':(10,35),'rfr':(30,50)}
        slam=X(hp=(.08,0,-.38),h=(0,30,0),c=(0,58,0),n=(0,24,0),lh=(.6,.1,-.7),rh=(.6,-.1,-.7),lf=(.44,.16,0),rf=(-.42,-.16,0))
        clip('agH',[(0,claw,'l'),(6,hug,'s'),(14,up2,'o'),(18,up2,'l'),(24,{**up2,'h':(6,10,0),'c':(0,18,0),'lh':(.45,.12,.62),'rh':(.45,-.12,.62)},'s'),(28,slam,'i'),(38,slam,'l'),(52,{},'s')],52)
        clip('sup',[(0,{},'l'),(12,eagle(16),'s'),(26,eagle(-16,.06),'s'),(40,eagle(16),'s'),(48,X(hp=(-.1,0,-.42),h=(30,20,0),c=(40,40,0),lh=(-.4,.6,-.3),rh=(-.4,-.6,-.3)),'s'),(56,X(hp=(.1,0,.10),h=(10,20,0),c=(0,10,0),lh=(.3,.4,.8),rh=(.3,-.4,.8),lf=(.0,.1,.25),rf=(-.3,-.1,.3)),'o'),(66,X(hp=(.1,0,-.38),h=(4,30,0),c=(0,56,0),n=(0,16,0),lh=(.7,.2,-.6),rh=(.7,-.2,-.6),lf=(.46,.14,0),rf=(-.42,-.14,0)),'i'),(84,X(hp=(.1,0,-.38),h=(4,30,0),c=(0,54,0),n=(0,16,0),lh=(.7,.2,-.6),rh=(.7,-.2,-.6),lf=(.46,.14,0),rf=(-.42,-.14,0)),'l'),(104,{},'s')],104,(64,4))
    if name=='nomin':
        draw=X(hp=(0,0,-.06),h=(66,0,0),c=(86,0,0),n=(4,0,0),lh=(1.0,.0,.02),rh=(.46,.30,.04),re=(-1,-.3,.15),lf=(.36,.05,0),rf=(-.36,-.05,0),rfr=(80,0),wL=(0,.05,1),wLk=1)
        rel={**draw,'rh':(-.15,-.25,.10),'c':(90,-3,0)}
        clip('hp',[(0,{},'l'),(5,X(c=(20,6,0),h=(20,2,0),lh=(.15,-.55,.35),wL=(-.3,0,1),wLk=.6),'s'),(9,X(hp=(.08,0,-.09),h=(60,6,0),c=(92,10,0),lh=(.98,.05,.02),wL=(.8,.1,.6),wLk=1,lf=(.46,.05,0)),'x'),(13,X(hp=(.08,0,-.09),h=(60,6,0),c=(104,10,0),lh=(.85,.35,-.12),wL=(.9,.3,.2),wLk=1,lf=(.46,.05,0)),'l'),(28,{},'s')],28,(9,4))
        clip('s1',[(0,{},'l'),(4,X(c=(70,0,0),rh=(-.1,-.1,.45),lh=(.85,0,-.05)),'s'),(11,draw,'s'),(13,draw,'l'),(15,rel,'x'),(22,rel,'l'),(36,{},'s')],36,(14,1))
        fk=X(hp=(.05,0,.22),h=(10,-70,0),c=(20,-78,0),n=(10,-60,0),rf=(.55,-.05,1.45),rfr=(10,40),rfs=1,lf=(.5,.08,.75),lfr=(10,40),lfs=1,lh=(-.2,.5,.6),rh=(-.4,-.4,.6))
        clip('s2',[(0,cr,'l'),(5,fk,'x'),(11,{**fk,'h':(10,-160,0),'c':(20,-170,0),'n':(10,-160,0),'rf':(-.35,-.05,1.35),'lf':(.3,.08,1.4)},'l'),(19,{**fk,'hp':(0,0,.05),'h':(10,-270,0),'c':(20,-270,0),'n':(10,-270,0),'rf':(-.55,-.05,.3),'lf':(-.3,.08,.35),'lfs':0,'rfs':0,'lfr':(10,-300),'rfr':(30,-300)},'l'),(26,c_(h=(40,-346,0),c=(46,-334,0),n=(8,-356,0),lfr=(18,-360),rfr=(50,-328)),'s'),(40,X(h=(st['h'][0],st['h'][1]-360,0),c=(st['c'][0],st['c'][1]-360,0),n=(st['n'][0],st['n'][1]-360,0),lfr=(18,-360),rfr=(58,-360)),'s')],40,(5,10))
        clip('s3',[(0,{},'l'),(9,X(c=(40,-6,0),h=(40,0,0),n=(4,-16,0),rh=(.25,-.15,.92),re=(0,-1,0),lh=(.4,.2,-.4)),'s'),(16,X(c=(38,-8,0),h=(40,0,0),n=(4,-16,0),rh=(.2,-.15,.95),re=(0,-1,0),lh=(.4,.2,-.4)),'l'),(20,X(c=(0,14,0),h=(16,6,0),rh=(.98,.0,.10),lh=(.2,.3,-.3),hp=(.05,0,-.1)),'x'),(28,X(c=(0,14,0),h=(16,6,0),rh=(.98,.0,.10),lh=(.2,.3,-.3),hp=(.05,0,-.1)),'l'),(42,{},'s')],42,(20,1))
        k=[(0,{},'l'),(10,X(c=(70,-10,0),n=(10,-26,0),rh=(.1,-.1,.7),lh=(.7,.1,.6)),'s'),(30,{**draw,'c':(86,-6,0),'hp':(0,0,-.02)},'s')]
        for i in range(9): k+=[(33+i*5,rel,'x'),(36+i*5,draw,'s')]
        clip('sup',k+[(78,rel,'x'),(88,rel,'l'),(104,{},'s')],104,(32,46))
    if name=='tomor':
        cut=lambda **k:{**X(hp=(.10,0,-.14),h=(-2,8,0),c=(-30,14,0),n=(0,4,0),lh=(-.2,.45,-.2),lf=(.52,.05,0),rf=(-.44,-.06,.04),rfr=(16,34),re=(-.2,-.9,-.2),wRk=1),**k}
        hi=X(hp=(-.05,0,-.08),h=(56,0,0),c=(76,-2,0),rh=(-.05,-.35,.62),lh=(.65,.05,.05),wR=(-.75,-.1,.65),re=(-.6,-1,0))
        clip('hp',[(0,{},'l'),(6,hi,'s'),(10,cut(rh=(.82,.10,.0),wR=(.98,.1,.10)),'x'),(14,cut(rh=(.55,.45,-.55),wR=(.55,.55,-.6),c=(-52,18,0)),'o'),(18,cut(rh=(.5,.48,-.58),wR=(.4,.6,-.65),c=(-54,18,0)),'l'),(32,{},'s')],32,(9,5))
        clip('chp',[(0,cr,'l'),(4,c_(c=(80,30,0),rh=(-.2,-.35,-.7),wR=(-.6,-.3,-.7),wRk=1),'s'),(7,{**up,'rh':(.62,-.05,.55),'wR':(.6,0,.8),'wRk':1},'x'),(12,{**up,'rh':(.25,-.05,.92),'wR':(-.1,0,1),'wRk':1},'l'),(24,X(hp=(.04,0,-.05)),'s'),(35,{},'s')],35,(6,6))
        clip('s1',[(0,{},'l'),(9,X(hp=(-.14,0,-.24),h=(70,12,0),c=(100,18,0),n=(10,8,0),rh=(-.45,-.25,-.35),lh=(.5,.05,-.15),wR=(-.95,-.1,-.15),re=(-.8,-.6,.4)),'s'),(13,X(hp=(-.14,0,-.26),h=(70,12,0),c=(104,18,0),n=(10,8,0),rh=(-.45,-.25,-.35),lh=(.5,.05,-.15),wR=(-.95,-.1,-.15),re=(-.8,-.6,.4)),'l'),(17,cut(hp=(.18,0,-.28),rh=(.95,.02,-.02),wR=(.95,.3,.05),lf=(.70,.05,0),rf=(-.62,-.06,.05)),'x'),(24,cut(hp=(.18,0,-.28),c=(-60,16,0),rh=(.55,.75,-.02),wR=(.2,1,.05),lf=(.70,.05,0),rf=(-.62,-.06,.05)),'o'),(30,cut(hp=(.18,0,-.28),c=(-60,16,0),rh=(.52,.76,-.05),wR=(.15,1,.05),lf=(.70,.05,0),rf=(-.62,-.06,.05)),'l'),(44,{},'s')],44,(15,6))
        clip('s2',[(0,cr,'l'),(3,c_(c=(84,30,0),rh=(-.1,-.3,-.75),wR=(-.3,-.3,-.9),wRk=1),'s'),(6,{**up,'hp':(.1,0,.05),'rh':(.72,0,.4),'wR':(.8,0,.6),'wRk':1,'lf':(.2,.05,.2),'rf':(-.2,-.06,.05)},'x'),(12,{**up,'hp':(.1,0,.08),'h':(-60,-6,0),'c':(-80,-14,0),'n':(-40,-14,0),'rh':(.1,.1,.96),'wR':(-.3,.1,1),'wRk':1,'lf':(.2,.05,.4),'rf':(-.2,-.06,.05)},'l'),(26,{**tuck,'rh':(.2,-.3,.4),'wR':(.2,0,1),'wRk':1},'s'),(38,X(hp=(0,0,-.25),c=(46,20,0)),'s'),(46,{},'s')],46,(4,9))
        sp=lambda y,**k:X(hp=(.04,0,-.36),h=(y,10,0),c=(y-10,20,0),n=(y*.9,6,0),rh=(.0,.0,.0),wRk=1,lh=(-.3*math.cos(R_(y)),.3,-.2),lf=(.3,.1,0),rf=(-.3,-.1,0),lfr=(y+18,0),rfr=(y+58,0),**k)
        def spk(y,f): a=R_(y); d=(math.cos(a),-math.sin(a)); q=sp(y); q['rh']=(d[0]*.9,d[1]*.9,-.35); q['wR']=(d[0]*.95-d[1]*.2,d[1]*.95+d[0]*.2,-.12); q['re']=(-d[0],-d[1],-.6); return (f,q,'l')
        clip('s3',[(0,{},'l'),(6,spk(110,6)[1],'s')]+[spk(110-i*45,8+i*2) for i in range(1,14)]+[(38,X(h=(st['h'][0]-360,3,0),c=(st['c'][0]-360,12,0),n=(st['n'][0]-360,2,0),lfr=(18-360,0),rfr=(58-360,0),hp=(0,0,-.2)),'s'),(50,X(h=(st['h'][0]-360,3,0),c=(st['c'][0]-360,8,0),n=(st['n'][0]-360,2,0),lfr=(18-360,0),rfr=(58-360,0)),'s')],50,(10,22))
        ra=X(hp=(0,0,.0),h=(50,-4,0),c=(56,-10,0),n=(20,-14,0),rh=(.15,-.12,.96),wR=(.1,0,1),wRk=1,re=(0,-1,0),lh=(.4,.3,-.3),lf=(.24,.06,0),rf=(-.24,-.06,0))
        clip('sup',[(0,{},'l'),(14,ra,'s'),(34,{**ra,'hp':(0,0,.02)},'l'),(42,cut(hp=(.16,0,-.24),rh=(1.0,.0,.06),wR=(1,0,.12),lf=(.64,.05,0),rf=(-.56,-.06,.05)),'x'),(82,cut(hp=(.16,0,-.26),rh=(1.0,.0,.06),wR=(1,0,.12),lf=(.64,.05,0),rf=(-.56,-.06,.05)),'l'),(102,{},'s')],102,(46,36))
    if name=='tselmeg':
        clip('hp',[(0,{},'l'),(5,X(c=(10,6,0),h=(20,2,0),lh=(.2,-.5,.1)),'s'),(9,X(hp=(.08,0,-.08),h=(56,6,0),c=(86,10,0),lh=(.98,.05,.04),lf=(.42,.05,0)),'x'),(13,X(hp=(.08,0,-.08),h=(56,6,0),c=(96,10,0),lh=(.92,.25,.0),lf=(.42,.05,0)),'l'),(28,{},'s')],28,(9,4))
        beat=X(hp=(.04,0,-.09),h=(20,4,0),c=(10,10,0),lh=(.72,-.05,.05),rh=(.72,.22,.06),wR=(.6,.75,.1),wRk=1,lf=(.36,.05,0))
        clip('s1',[(0,{},'l'),(9,X(hp=(-.04,0,-.05),c=(74,-6,0),h=(52,0,0),lh=(.62,-.05,.08),rh=(-.35,-.45,.55),wR=(-.6,-.3,.8),n=(6,-4,0)),'s'),(14,beat,'x'),(17,{**beat,'lh':(.86,-.05,.05),'rh':(.62,.2,.1)},'o'),(24,beat,'s'),(38,{},'s')],38,(15,1))
        spin=lambda y,u=0:X(hp=(0,0,u),h=(y,0,0),c=(y,-4,0),n=(y,-6,0),lh=(.7*math.cos(R_(y+90)),.7*-math.sin(R_(y+90))*1,.35) if 0 else (.7*math.sin(R_(y))*1,.7*math.cos(R_(y)),.35),rh=(-.7*math.sin(R_(y)),-.7*math.cos(R_(y)),.35),lf=(.06,.03,.06),rf=(-.06,-.03,.04),lfr=(y,40),rfr=(y,40),wRk=0)
        clip('s2',[(0,{},'l')]+[(6+i*5,spin(46-i*90,.06),'l') for i in range(5)]+[(36,X(h=(st['h'][0]-360,0,0),c=(st['c'][0]-360,2,0),n=(st['n'][0]-360,0,0),lfr=(18-360,0),rfr=(58-360,0)),'s')],36,(12,8))
        call=X(hp=(0,0,.0),h=(56,-4,0),c=(60,-14,0),n=(20,-24,0),lh=(.25,.4,.82),rh=(.1,-.45,.86),le=(-.4,.6,-.3),re=(-.4,-.6,-.3),lf=(.2,.05,0),rf=(-.22,-.05,0),wR=(0,-.1,1),wRk=1)
        clip('s3',[(0,{},'l'),(12,call,'s'),(18,call,'l'),(22,X(hp=(.04,0,-.12),h=(26,8,0),c=(20,18,0),n=(4,6,0),lh=(.8,.1,-.05),rh=(.88,-.05,-.05),wR=(1,.0,.1),wRk=1,lf=(.4,.05,0)),'x'),(30,X(hp=(.04,0,-.12),h=(26,8,0),c=(20,18,0),n=(4,6,0),lh=(.8,.1,-.05),rh=(.88,-.05,-.05),wR=(1,.0,.1),wRk=1,lf=(.4,.05,0)),'l'),(44,{},'s')],44,(22,1))
        fl=lambda u:{**call,'hp':(0,0,u),'lf':(.08,.05,u-.06),'rf':(-.12,-.05,u+.02),'lfr':(18,50),'rfr':(40,55)}
        clip('sup',[(0,{},'l'),(10,cr,'s'),(26,fl(.30),'s'),(44,{**fl(.36),'lh':(.2,.75,.55),'rh':(.1,-.8,.55)},'s'),(84,{**fl(.34),'lh':(.2,.75,.55),'rh':(.1,-.8,.55)},'s'),(98,X(hp=(0,0,-.2)),'s'),(110,{},'s')],110,(40,48))
    if name=='mangas':
        clip('hp',[(0,{},'l'),(8,X(hp=(-.06,0,-.12),h=(60,4,0),c=(90,10,0),rh=(-.35,-.6,.45),lh=(.6,.1,-.2)),'s'),(13,fist_R((.92,.15,-.05)),'x'),(18,{**fist_R((.65,.6,-.4)),'c':(-60,34,0)},'l'),(36,{},'s')],36,(12,5))
        roar=X(hp=(0,0,-.06),h=(40,-4,0),c=(44,-10,0),n=(6,-18,0),lh=(.3,.7,-.1),rh=(.2,-.75,-.1),lf=(.36,.14,0),rf=(-.36,-.16,0))
        breath=X(hp=(.06,0,-.2),h=(20,16,0),c=(20,36,0),n=(4,2,0),lh=(.35,.7,-.4),rh=(.2,-.75,-.4),lf=(.46,.14,0),rf=(-.4,-.16,0))
        clip('s1',[(0,{},'l'),(14,roar,'s'),(19,breath,'x'),(42,breath,'l'),(58,{},'s')],58,(20,20))
        clip('s2',[(0,{},'l'),(10,X(hp=(0,0,-.44),c=(40,44,0),lh=(.1,.6,-.6),rh=(.1,-.6,-.6)),'s'),(16,X(hp=(0,0,.05),h=(20,0,0),c=(10,-6,0),lh=(.2,.4,.85),rh=(.2,-.4,.85),lf=(.1,.12,.2),rf=(-.3,-.14,.3)),'o'),(30,X(hp=(0,0,.05),h=(20,6,0),c=(10,0,0),lh=(.2,.4,.85),rh=(.2,-.4,.85),lf=(.2,.12,.3),rf=(-.3,-.14,.3)),'l'),(37,X(hp=(.08,0,-.36),h=(6,26,0),c=(0,54,0),n=(0,14,0),lh=(.65,.2,-.65),rh=(.65,-.2,-.65),lf=(.44,.16,0),rf=(-.4,-.16,0)),'i'),(48,X(hp=(.08,0,-.36),h=(6,26,0),c=(0,54,0),n=(0,14,0),lh=(.65,.2,-.65),rh=(.65,-.2,-.65),lf=(.44,.16,0),rf=(-.4,-.16,0)),'l'),(66,{},'s')],66,(36,5))
        clip('s3',[(0,{},'l'),(7,X(c=(80,14,0),rh=(-.3,-.7,.2)),'s'),(12,fist_R((.9,.2,-.1)),'x'),(18,{**fist_R((.4,.6,-.4)),'lh':(-.2,.7,.2)},'s'),(24,X(hp=(.14,0,-.16),h=(66,8,0),c=(92,22,0),lh=(.92,-.1,-.1),rh=(-.1,-.5,-.4),lf=(.56,.12,0)),'x'),(30,X(hp=(.14,0,-.16),h=(66,8,0),c=(110,22,0),lh=(.6,-.5,-.4),rh=(-.1,-.5,-.4),lf=(.56,.12,0)),'o'),(48,{},'s')],48,(11,16))
        clip('sup',[(0,{},'l'),(16,X(hp=(0,0,-.34),c=(40,48,0),n=(6,34,0),lh=(.35,-.1,-.3),rh=(.35,.1,-.3)),'s'),(34,roar,'x'),(88,{**roar,'n':(6,-24,0),'lh':(.3,.8,.1),'rh':(.2,-.85,.1)},'l'),(108,{},'s')],108,(40,46))
    # ---- super levels 1 and 3 (level 2 is 'sup'). 'cine' plays when level 3 lands.
    if name=='khuder':
        w0=X(hp=(-.12,0,-.30),h=(60,10,0),c=(84,16,0),lh=(-.05,-.2,-.35),rh=(-.2,-.1,-.35),lf=(.36,.08,0)); w1=X(hp=(.22,0,-.26),h=(0,14,0),c=(2,20,0),n=(0,4,0),lh=(.97,.10,-.02),rh=(.97,-.08,-.04),lf=(.66,.08,0),rf=(-.60,-.10,.03),le=(-.2,.9,-.3),re=(-.2,-.9,-.3))
        clip('sup1',[(0,{},'l'),(6,w0,'s'),(9,w1,'x'),(20,w1,'l'),(42,{},'s')],42,(9,5))
        clip('sup3',[(0,{},'l'),(6,X(hp=(-.05,0,-.30),c=(40,30,0),lh=(.3,.6,-.2),rh=(.2,-.7,-.2)),'s'),(9,X(hp=(.24,0,-.28),h=(4,22,0),c=(0,36,0),lh=(.92,.1,-.05),rh=(.92,-.1,-.05),lf=(.68,.08,0),rf=(-.58,-.1,.03)),'x'),(18,X(hp=(.24,0,-.28),h=(4,22,0),c=(0,36,0),lh=(.8,-.1,-.05),rh=(.8,.1,-.05),lf=(.68,.08,0),rf=(-.58,-.1,.03)),'s'),(50,{},'s')],50,(9,5))
        sp_=lambda y:{**lift,'h':(y,-8,0),'c':(y,-14,0),'n':(y,-20,0),'lh':(.10*math.cos(R_(y))+.1*math.sin(R_(y)),.10*math.cos(R_(y))-.1*math.sin(R_(y)),.93),'rh':(.10*math.cos(R_(y))-.1*math.sin(R_(y)),-.10*math.cos(R_(y))-.1*math.sin(R_(y)),.93),'lf':(.12*math.sin(R_(y)),.12*math.cos(R_(y)),0),'rf':(-.12*math.sin(R_(y)),-.12*math.cos(R_(y)),.05),'lfr':(y,0),'rfr':(y,20)}
        k=[(0,X(hp=(.14,0,-.24),h=(6,20,0),c=(0,34,0),lh=(.7,-.1,-.1),rh=(.7,.1,-.1),lf=(.5,.06,0)),'l'),(8,X(hp=(.04,0,-.36),h=(6,24,0),c=(0,40,0),lh=(.6,-.05,-.4),rh=(.6,.05,-.4),lf=(.4,.1,0)),'s'),(18,sp_(10),'o')]+[(18+i*4,sp_(10-i*66),'l') for i in range(1,12)]
        e0=10-726; tw=lambda **q:{**X(h=(e0,0,0),c=(e0,0,0),n=(e0,0,0),lfr=(e0,0),rfr=(e0,0)),**q}
        k+=[(68,tw(hp=(0,0,-.36),h=(e0,16,0),c=(e0,20,0),lh=(.3,.2,.6),rh=(.3,-.2,.6)),'s'),(74,tw(hp=(0,0,.06),c=(e0,-16,0),n=(e0,-34,0),lh=(.1,.25,.96),rh=(.1,-.25,.96)),'x'),(84,tw(hp=(0,0,-.30),c=(e0,24,0),n=(e0,-20,0),lh=(-.4,.5,-.4),rh=(-.4,-.5,-.4)),'s'),(92,tw(hp=(0,0,.06),c=(e0,-10,0),lh=(.2,.7,.6),rh=(.1,-.75,.6),lf=(.1,.1,.3),rf=(-.1,-.1,.4)),'o'),(104,tw(hp=(0,0,.05),h=(e0,30,0),c=(e0,40,0),n=(e0,10,0),lh=(.3,.8,.35),rh=(.2,-.85,.35),lf=(-.1,.1,.5),rf=(-.4,-.1,.55)),'s'),(116,tw(hp=(.1,0,-.40),h=(e0,34,0),c=(e0,64,0),n=(e0,24,0),lh=(.6,.2,-.7),rh=(.6,-.2,-.7),lf=(.36,.16,0),rf=(-.42,-.16,.02)),'i'),(132,tw(hp=(.1,0,-.40),h=(e0,34,0),c=(e0,62,0),n=(e0,24,0),lh=(.6,.2,-.7),rh=(.6,-.2,-.7),lf=(.36,.16,0),rf=(-.42,-.16,.02)),'l')]
        for i in range(3): k.append((150+i*16,{**eagle(14 if i%2==0 else -14,.04),'h':(e0-30,0,0),'c':(e0-36,-4,3 if i%2 else -3),'n':(e0-30,-8,0),'lfr':(e0,0),'rfr':(e0,0)},'s'))
        clip('cine',k,184)
    if name=='nomin':
        clip('sup1',[(0,{},'l'),(7,draw,'x'),(10,rel,'x'),(13,draw,'s'),(15,rel,'x'),(18,draw,'s'),(20,rel,'x'),(28,rel,'l'),(46,{},'s')],46,(10,12))
        sl=X(hp=(.10,0,-.22),h=(-30,-34,10),c=(-6,-40,8),n=(0,-14,0),rf=(.78,-.04,1.20),rfr=(-20,30),rfs=1,rk=(.3,-.6,.5),lf=(.02,.04,0),lfr=(-20,0),lh=(-.1,.5,.1),rh=(-.4,-.5,-.2))
        clip('sup3',[(0,{},'l'),(4,X(hp=(.05,0,-.34),c=(60,26,0),lf=(.5,.05,0)),'s'),(8,sl,'x'),(14,sl,'l'),(40,{},'s')],40,(8,5))
        upd=X(hp=(0,0,-.10),h=(64,-10,0),c=(80,-26,-20),n=(10,-44,0),lh=(.62,.02,.78),rh=(.16,.22,-.10),re=(-1,-.4,-.2),lf=(.34,.05,0),rf=(-.40,-.05,0),rfr=(80,0),wL=(-.78,.05,.62),wLk=1)
        clip('cine',[(0,sl,'l'),(12,X(hp=(0,0,-.05),c=(50,-6,0),n=(8,-24,0)),'s'),(30,{**upd,'rh':(.5,.1,.5)},'s'),(48,upd,'s'),(86,{**upd,'hp':(-.02,0,-.13)},'l'),(89,{**upd,'rh':(-.35,-.3,-.25)},'x'),(112,{**upd,'rh':(-.35,-.3,-.25)},'l'),(136,X(hp=(0,0,0),h=(60,0,0),c=(64,-3,0),n=(20,-10,0),rh=(.35,-.45,.62),re=(0,-1,-.3),lh=(.2,.3,-.8),lf=(.12,.06,0),rf=(-.12,-.06,0),wL=(.1,0,1),wLk=1),'s'),(176,X(hp=(0,0,0),h=(60,0,0),c=(64,-3,0),n=(30,-6,0),rh=(.35,-.45,.62),re=(0,-1,-.3),lh=(.2,.3,-.8),lf=(.12,.06,0),rf=(-.12,-.06,0),wL=(.1,0,1),wLk=1),'l')],176)
    if name=='tomor':
        clip('sup1',[(0,{},'l'),(4,X(c=(100,16,0),h=(74,10,0),rh=(-.4,-.2,-.5),wR=(-.9,-.1,-.4),hp=(-.08,0,-.2)),'s'),(7,cut(hp=(.14,0,-.2),rh=(.88,0,.25),wR=(.85,.1,.55),lf=(.62,.05,0)),'x'),(11,cut(hp=(.14,0,-.16),c=(-40,-4,0),rh=(.35,.3,.85),wR=(-.1,.2,1),lf=(.62,.05,0)),'o'),(14,cut(hp=(.2,0,-.26),rh=(.9,.05,.0),wR=(.95,.1,-.25),lf=(.70,.05,0)),'x'),(20,cut(hp=(.2,0,-.3),c=(-50,24,0),rh=(.6,.3,-.6),wR=(.6,.3,-.72),lf=(.70,.05,0)),'o'),(27,cut(hp=(.2,0,-.3),c=(-50,24,0),rh=(.6,.3,-.6),wR=(.6,.3,-.72),lf=(.70,.05,0)),'l'),(48,{},'s')],48,(7,13))
        iai=X(hp=(-.05,0,-.34),h=(60,14,0),c=(84,26,0),n=(10,10,0),rh=(-.1,.45,-.55),wR=(-.95,.2,-.2),lh=(.2,-.1,-.6),lf=(.46,.05,0),rf=(-.46,-.08,0),re=(-.6,-.8,.1)); thru=cut(hp=(.16,0,-.36),c=(-40,16,0),rh=(.62,-.7,.05),wR=(.75,-.65,.05),lf=(.74,.05,0),rf=(-.70,-.06,.06))
        clip('sup3',[(0,{},'l'),(7,iai,'s'),(9,iai,'l'),(11,thru,'x'),(18,thru,'l'),(48,{},'s')],48,(10,5))
        kn=X(hp=(0,0,-.44),h=(20,8,0),c=(24,14,0),n=(16,14,0),lf=(.40,.08,0),rf=(-.34,-.08,.04),rfr=(20,46),wRk=1)
        clip('cine',[(0,thru,'l'),(14,{**thru,'hp':(.12,0,-.42)},'s'),(40,{**kn,'rh':(.55,-.5,-.1),'wR':(.8,-.5,.1),'lh':(.2,.3,-.5)},'s'),(62,{**kn,'rh':(.45,-.1,.35),'wR':(-.05,0,1),'lh':(.4,.0,.0),'c':(24,6,0),'n':(16,4,0)},'s'),(86,{**kn,'rh':(.45,-.1,.35),'wR':(-.05,0,1),'lh':(.4,.0,.0),'c':(24,6,0),'n':(16,4,0)},'l'),(100,{**kn,'rh':(.1,.30,-.45),'wR':(-.9,.3,-.3),'lh':(.15,.0,-.5)},'s'),(103,{**kn,'rh':(.0,.34,-.55),'wR':(-.93,.3,-.2),'lh':(.10,.0,-.55),'n':(16,22,0)},'x'),(128,{**kn,'rh':(.0,.34,-.55),'wR':(-.93,.3,-.2),'lh':(.10,.0,-.55),'n':(16,22,0)},'l'),(168,X(hp=(0,0,0),h=(56,0,0),c=(60,0,0),n=(50,4,0),rh=(.1,.2,-.6),wR=(-.9,.2,-.3),lh=(.2,.2,-.7),lf=(.16,.06,0),rf=(-.16,-.06,0)),'s')],168,extra=(lambda go:lambda f,p:go(float(np.interp(f,(84,97,101,103,168),(58,92,128,148,170))),p,True) if f>84 else None)(vic.noto()))
    if name=='tselmeg':
        ring=X(hp=(0,0,.04),h=(46,0,0),c=(50,-6,0),n=(16,-14,0),lh=(.15,.75,.6),rh=(.05,-.8,.6),wR=(0,-.5,1),wRk=1,lf=(.12,.05,.02),rf=(-.14,-.05,.02),lfr=(18,20),rfr=(40,20))
        clip('sup1',[(0,{},'l'),(6,X(hp=(0,0,-.30),c=(44,30,0),lh=(.4,-.1,-.5),rh=(.4,.1,-.5)),'s'),(9,ring,'x'),(24,ring,'l'),(44,{},'s')],44,(9,12))
        pal=X(hp=(.14,0,-.14),h=(62,8,0),c=(94,14,0),n=(4,6,0),lh=(1.0,.04,.02),rh=(-.3,-.5,.4),lf=(.56,.05,0),rf=(-.44,-.06,.02))
        clip('sup3',[(0,{},'l'),(6,X(hp=(-.05,0,-.10),c=(20,4,0),lh=(.1,-.4,.1),rh=(-.1,-.5,.5)),'s'),(10,pal,'x'),(16,pal,'l'),(44,{},'s')],44,(10,4))
        up_=X(hp=(0,0,.0),c=(50,-10,0),h=(46,0,0),n=(10,-18,0),lh=(.66,.05,.25),rh=(.0,-.55,.75),wR=(-.3,-.3,1),wRk=1); dn_=X(hp=(0,0,-.08),c=(30,8,0),h=(36,2,0),n=(6,0,0),lh=(.72,.0,.12),rh=(.66,.18,.14),wR=(.6,.7,.2),wRk=1); hi_=X(hp=(0,0,.06),h=(50,-4,0),c=(54,-18,0),n=(14,-34,0),lh=(.2,.55,.8),rh=(.1,-.6,.8),wR=(0,-.2,1),wRk=1,lf=(.1,.05,.04),rf=(-.12,-.05,.05),lfr=(18,40),rfr=(40,45))
        clip('cine',[(0,pal,'l'),(14,up_,'s'),(20,dn_,'x'),(30,up_,'s'),(36,dn_,'x'),(46,up_,'s'),(52,dn_,'x'),(74,hi_,'s'),(120,{**hi_,'hp':(0,0,.10)},'s'),(130,X(hp=(.04,0,-.22),h=(26,10,0),c=(20,26,0),n=(4,12,0),lh=(.75,.2,-.35),rh=(.8,-.1,-.4),wR=(.7,0,-.7),wRk=1,lf=(.42,.05,0)),'x'),(152,X(hp=(.04,0,-.22),h=(26,10,0),c=(20,26,0),n=(4,12,0),lh=(.75,.2,-.35),rh=(.8,-.1,-.4),wR=(.7,0,-.7),wRk=1,lf=(.42,.05,0)),'l'),(184,{},'s')],184)
    if name=='mangas':
        rr=X(hp=(.10,0,-.20),h=(16,14,0),c=(14,26,0),n=(2,-14,0),lh=(.3,.85,.1),rh=(.2,-.9,.1),lf=(.52,.16,0),rf=(-.44,-.18,0))
        clip('sup1',[(0,{},'l'),(8,X(hp=(-.06,0,-.26),c=(40,44,0),n=(6,30,0),lh=(.4,-.1,-.2),rh=(.4,.1,-.2)),'s'),(11,rr,'x'),(28,rr,'l'),(52,{},'s')],52,(11,9))
        gr=X(hp=(.16,0,-.18),h=(0,12,0),c=(-24,26,0),n=(0,2,0),rh=(.95,.1,.05),lh=(-.1,.7,-.2),lf=(.56,.14,0),rf=(-.44,-.16,.02))
        clip('sup3',[(0,{},'l'),(7,X(c=(76,14,0),rh=(-.3,-.7,.3)),'s'),(11,gr,'x'),(18,gr,'l'),(52,{},'s')],52,(11,5))
        hd=X(hp=(0,0,-.06),h=(40,2,0),c=(42,2,0),n=(14,-8,0),rh=(.97,.12,.40),re=(0,-.8,-.6),lh=(.1,.75,-.2),lf=(.36,.16,0),rf=(-.36,-.18,0))
        clip('cine',[(0,gr,'l'),(18,hd,'s'),(48,{**hd,'c':(46,-6,0),'n':(16,-20,0)},'s'),(60,{**hd,'c':(40,14,0),'n':(14,6,0),'hp':(.04,0,-.12)},'s'),(118,{**hd,'c':(38,18,0),'n':(14,10,0),'hp':(.05,0,-.14)},'l'),(130,{**hd,'c':(60,-4,0),'rh':(.1,-.6,.7),'n':(0,-10,0)},'s'),(138,X(hp=(.14,0,-.2),h=(-10,16,0),c=(-46,34,0),n=(0,8,0),rh=(.8,.3,-.35),lh=(-.2,.7,.1),lf=(.54,.14,0)),'x'),(156,X(hp=(.14,0,-.2),h=(-10,16,0),c=(-46,34,0),n=(0,8,0),rh=(.8,.3,-.35),lh=(-.2,.7,.1),lf=(.54,.14,0)),'l'),(188,{},'s')],188)
    outcome.people(name,st,lie,clip,breathe); vic.people(name,st,clip)
    if name=='dolgor': dolgor.fight(clip,st,lie)
    if name=='suren': suren.fight(clip,st,lie)
    if name=='erkhem': erkhem.fight(clip,st,lie)
    if name=='zairan': zairan.fight(clip,st,lie)
    if name=='shalav': brothers.fight(clip,st,lie)
    return st,C,FD

JOB=None
def job(n): return JOB(n)
def animate(c):
    r=(suren.make_rig(sys.modules[__name__]) if c.name=='suren' else Rig)(c); st,C,FD=clips(c.name)
    global JOB
    def JOB(n):      # four metres of wood on a turn: every frame of it is written
        keys,total,extra,base=C[n]; return r.solve(n,life(c.name,n,solve_track(base,keys,total,extra),FD[n],c.name in('khuder','mangas')),1 if FD[n].get('s') is not None or (c.name=='suren' and (n in suren.FORMS or keys[-1][0]<=48)) else 2,h=FD[n].get('h'))
    r.solid=untangle.Body(c,r.rest); r.told=[]
    import multiprocessing as mp
    with mp.get_context('fork').Pool(int(os.environ.get('JOBS',2))) as pool:
        for n,(fs,P,L,told) in zip(C,pool.imap(job,C)): r.bake(n,fs,P,L); r.told+=told
    for q in sorted(r.told,key=lambda q:-q[1]): print('  %-12s %5.1f cm deep -> %4.1f'%(q[0],q[1]*100,q[2]*100))
    c.rig.animation_data.action=bpy.data.actions['idle']; bpy.context.scene.frame_end=160
    f=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets','frames.json'); d=json.load(open(f)) if os.path.exists(f) else {}
    J=c.J; AD=(J['E']-J['S'])/np.linalg.norm(J['E']-J['S']); g=J['W']+AD*.07; mR=np.array((-1,1,1.)); up=-AD*mR; gr=g*mR
    FD['_pts']={k:[b]+[round(float(x),4) for x in p] for k,(b,p) in dict(handL=('hand_L',g),handR=('hand_R',gr),footR=('foot_R',np.array((-J['AN'][0],-.15,.05))),footL=('foot_L',np.array((J['AN'][0],-.15,.05))),
        blade0=('hand_R',gr+np.array((0,-.22,0))),blade1=('hand_R',gr+np.array((0,-.875,0))-up*.11),drum=('hand_L',g+AD*.11),mouth=('head',np.array((0,-.14*J['hs'],J['head']+.04))),chest=('chest',np.array((0,-.1,J['z'](.32))))).items()}
    if c.name=='suren': FD['_pts'].update(suren.points(J))
    if c.name=='erkhem': FD['_pts'].update(erkhem.points(J))
    if c.name=='zairan': FD['_pts'].update(zairan.points(J))
    if c.name in brothers.STANCE: FD['_pts'].update(brothers.points(J))
    if c.name not in('khaan','boy'): import solid; FD['_body']=solid.bars(r.solid)
    d[c.name]=FD; json.dump(d,open(f,'w'))
