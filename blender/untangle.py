"""Nothing goes through anything: a pass over every finished clip, just before its keys are written.
The poses are written as targets for a hand or a foot, and a target knows nothing about how wide a chest is. Here every frame is held against
the model itself: forearms, hands, what is in them, shins and feet against the head, the trunk, the legs, the other arm and the ground. Where one is
inside another, the hand (or foot) is moved the shortest way out, the elbow (or knee) swings aside and the wrist turns, and the frames before and after
follow, so that nothing jumps. A frame in which nothing touches is left exactly as it was posed.

A part is a volume: signed distance on a grid in the rest pose, carried by its bones with the weights of its own skin."""
import numpy as np, re, igl, ctypes, os, subprocess, tempfile
def fast():
    """the inner loop in C, if there is a compiler; otherwise numpy does it, thirty times slower"""
    try:
        so=os.path.join(tempfile.gettempdir(),'untangle_%d.so'%os.getpid()); subprocess.run(['gcc','-O3','-march=native','-ffast-math','-shared','-fPIC',os.path.join(os.path.dirname(os.path.abspath(__file__)),'untangle.c'),'-o',so],check=True); L=ctypes.CDLL(so); os.remove(so); return L.dist
    except Exception: return None
C_=fast(); ptr=lambda a:a.ctypes.data_as(ctypes.c_void_p)
TRUNK=('hips','spine','chest','neck','head','shoulder_L','shoulder_R')
HELD=dict(nomin='bow string horn',tomor='blade',tselmeg='drum r0 bone',zairan='drum blade tw',dolgor='bone')
SKIP=re.compile(r'^(lap|grey|mantle|crow|hole|hoof|twist|pouch|band|plait|wisp|tea|hair|t[012w]|bell|aven|tass|string)')
AIR=re.compile(r'^(jump|jp|jk|jhp|launch|thrown|ag|air)'); VOX=.016
nrm=lambda v:v/(np.linalg.norm(v)+1e-9)
def fr(d,p): d=nrm(d); p=nrm(p-d*(p@d)); return np.stack([d,p,np.cross(d,p)],1)
def rv(w):
    a=np.linalg.norm(w)
    if a<1e-7: return np.eye(3)
    k=w/a; K=np.array([[0,-k[2],k[1]],[k[2],0,-k[0]],[-k[1],k[0],0]]); return np.eye(3)+np.sin(a)*K+(1-np.cos(a))*K@K

class Vol:
    """one part: where its surface is, and which bones carry it"""
    def __init__(s,V,T,W,names,M=.10):
        u,inv=np.unique(T,return_inverse=True); P=V[u]; T=inv.reshape(-1,3); s.b=[b for b in names if W[u][:,names.index(b)].max()>.2]
        s.lo=P.min(0)-M; n=np.ceil((P.max(0)+M-s.lo)/VOX).astype(int)+1; G=np.stack(np.meshgrid(*[s.lo[i]+np.arange(n[i])*VOX for i in range(3)],indexing='ij'),-1).reshape(-1,3)
        d,fi,cp,_=igl.signed_distance(G,P,T.astype(np.int64),sign_type=igl.SIGNED_DISTANCE_TYPE_FAST_WINDING_NUMBER)
        w=W[u][T[fi]].mean(1)[:,[names.index(b) for b in s.b]]; w/=np.maximum(w.sum(1),1e-6)[:,None]; s.n=n; s.g=np.concatenate([d[:,None],w],1).reshape(*n,-1).astype(np.float32); s.R=np.linalg.norm(P-P.mean(0),axis=1).max(); s.c=P.mean(0)
    def look(s,x):
        q=(x-s.lo)/VOX; i=np.floor(q).astype(int); ok=((i>=0)&(i<s.n-1)).all(1); i=np.where(ok[:,None],i,0); t=(q-i).astype(np.float32); o=0
        for a in(0,1):
            for b in(0,1):
                for c in(0,1): o=o+s.g[i[:,0]+a,i[:,1]+b,i[:,2]+c]*((t[:,0] if a else 1-t[:,0])*(t[:,1] if b else 1-t[:,1])*(t[:,2] if c else 1-t[:,2]))[:,None]
        o[~ok]=0; o[~ok,0]=.1; return o
    def dist(s,x,D,P,rest):
        if C_:
            x=np.ascontiguousarray(x,float); d=np.array([D[b] for b in s.b],float); p=np.array([P[b] for b in s.b],float); r=np.array([rest[b][0] for b in s.b],float); o=np.empty(len(x))
            if not hasattr(s,'dim'): s.dim=np.array(s.n,np.int32); s.g=np.ascontiguousarray(s.g); s.lo=np.array(s.lo,float)
            C_(len(x),ptr(x),len(s.b),ptr(d),ptr(p),ptr(r),ptr(s.lo),ptr(s.dim),ctypes.c_double(VOX),ptr(s.g),ptr(o)); return o
        S=0;Q=1e-4*.1;w0=1e-4
        for k,b in enumerate(s.b): o=s.look((x-P[b])@D[b]+rest[b][0]); w=o[:,k+1]; S=S+w*o[:,0]; w0=w0+w
        return (S+Q)/w0

class Body:
    def __init__(s,c,rest,volumes=True):
        s.name=c.name; s.rest=rest; me=c.body.data; n=len(me.vertices); V=np.empty(n*3,np.float32); me.vertices.foreach_get('co',V); V=V.reshape(-1,3).astype(float)
        me.calc_loop_triangles(); T=np.empty(len(me.loop_triangles)*3,np.int32); me.loop_triangles.foreach_get('vertices',T); T=T.reshape(-1,3); mi=np.empty(len(me.loop_triangles),np.int32); me.loop_triangles.foreach_get('material_index',mi)
        names=[g.name for g in c.body.vertex_groups]; W=np.zeros((n,len(names)),np.float32)
        for v in me.vertices:
            for g in v.groups: W[v.index,g.group]=g.weight
        W/=np.maximum(W.sum(1),1e-6)[:,None]; dom=np.array(names)[W.argmax(1)]; mats=np.array([m.name.split('.')[0] for m in me.materials]); vm=np.empty(n,dtype=mats.dtype); vm[T.ravel()]=mats[np.repeat(mi,3)]
        held=np.isin(vm,HELD.get(c.name,'').split()); loose=np.array([bool(SKIP.match(m)) for m in vm])|np.array([d.startswith('dyn') for d in dom]); td=dom[T]; tl=(held|loose)[T].any(1)
        s.V=V; s.dom=dom; s.plain=~(held|loose)
        if not volumes: return
        def vol(bs): k=np.isin(td,bs).sum(1)>=2; k&=~tl; return Vol(V,T[k],W,names) if k.sum()>60 else None
        s.vol={'trunk':vol(TRUNK)}
        for q in 'LR': s.vol['leg'+q]=vol(('thigh_'+q,'shin_'+q,'foot_'+q)); s.vol['arm'+q]=vol(('upperarm_'+q,'forearm_'+q,'hand_'+q))
        rng=np.random.default_rng(3); s.pts={}
        def pick(m,k): i=np.nonzero(m)[0]; return i if len(i)<=k else rng.choice(i,k,replace=False)
        s.armed={}
        for q in 'LR':
            L=[('upperarm_'+q,V[pick((dom=='upperarm_'+q)&~loose&~held&(np.linalg.norm(V-rest['forearm_'+q][0],axis=1)<.13),30)]),('forearm_'+q,V[pick((dom=='forearm_'+q)&~loose&~held,90)]),('hand_'+q,V[pick((dom=='hand_'+q)&~loose&~held,90)])]; w=V[pick((dom=='hand_'+q)&held,140)]; s.armed[q]=len(w)>10 or c.name=='suren'
            if len(w)>10: L.append(('weapon_'+q,w))
            s.pts['arm'+q]=[x for x in L if len(x[1])]; s.pts['leg'+q]=[x for x in[('shin_'+q,V[pick((dom=='shin_'+q)&~loose,80)]),('foot_'+q,V[pick((dom=='foot_'+q)&~loose,120)])] if len(x[1])]
    def where(s,hp,D):
        P={'hips':hp}
        for b,(h,t,p) in s.rest.items():
            if p in P and b in D: P[b]=P[p]+D[p]@(h-s.rest[p][0])
        return P

class Limb:
    def __init__(s,B,kind,q,slack=1.):
        s.B=B; s.k=kind; s.q=q; s.n=('upperarm_','forearm_','hand_') if kind=='arm' else('thigh_','shin_','foot_'); s.n=[x+q for x in s.n]; s.on=B.pts[kind+q]; s.o='R' if q=='L' else 'L'; s.slack=slack; s.only=np.array((1e3,1e3,1e3,1,1e3,1e3,1e3)) if kind=='arm' and B.name=='suren' else 1.      # her hands belong to the pole: only the elbows may give way
    def bend(s,D,P,x):
        """the limb with its end moved by x[:3] metres, its middle joint swung by x[3] and its end turned by x[4:]"""
        a,m,e=s.n; r=s.B.rest; A,M,E=P[a],P[m],P[e]; l1=np.linalg.norm(M-A); l2=np.linalg.norm(E-M); d0=E-A; L0=np.linalg.norm(d0); u0=d0/L0; h0=(M-A)-u0*((M-A)@u0)
        if np.linalg.norm(h0)<.004: h0=np.cross(u0,np.cross(D[a][:,1],u0)); h0=nrm(h0)*.004
        T=E+x[:3]; d=T-A; L=np.clip(np.linalg.norm(d),abs(l1-l2)+.03,max(L0,(l1+l2)*.996)); u=nrm(d); T=A+u*L; h=nrm(rv(u*x[3])@(h0-u*(h0@u))); c=(l1*l1-l2*l2+L*L)/(2*L); M2=A+u*c+h*np.sqrt(max(0,l1*l1-c*c)); n0=np.cross(u0,h0); n1=np.cross(u,h)
        R1=fr(M2-A,np.cross(n1,M2-A))@fr(M-A,np.cross(n0,M-A)).T; R2=fr(T-M2,np.cross(n1,T-M2))@fr(E-M,np.cross(n0,E-M)).T
        D2=dict(D); P2=dict(P); D2[a]=R1@D[a]; D2[m]=R2@D[m]; P2[m]=M2; P2[e]=T; D2[e]=rv(x[4:])@(R2 if s.k=='arm' and not s.B.armed[s.q] else np.eye(3))@D[e]; return D2,P2
    def cost(s,D,P,floor,near=None):
        """how deep each of its points is inside something, in metres. near: a dict that the first call fills with the points that are close to something, and later calls stay with"""
        B=s.B; out=[]; first=near is not None and not near; use=near is not None and not first
        for b,X in s.on:
            w=b[0]=='w'; bn=b.replace('weapon','hand'); x=(X-B.rest[bn][0])@D[bn].T+P[bn]
            V=['trunk','legL','legR','arm'+s.o] if s.k=='arm' and b[0]!='u' else ['trunk'] if s.k=='arm' else ['leg'+s.o]
            if w: V=V[:3]
            for v in V:
                vol=B.vol[v]
                if vol is None: continue
                if use and near[b,v] is None: continue
                d=vol.dist(x[near[b,v]] if use else x,D,P,B.rest)
                if first:
                    k=np.nonzero(d<.075)[0]; near[b,v]=k if len(k) else None; d=d[k]
                    if not len(k): continue
                e=np.maximum(0,-d-(.006 if v!='trunk' or b[0]!='u' else .045)); out.append(e if b[0]!='u' else e*.5)
            if floor and not w and b[0]!='u': out.append(np.maximum(0,-x[:,2]-.004)*1.4)
        return np.concatenate(out) if out else np.zeros(1)
    def tries(s,D):
        """other ways round, for a hand that is caught on the wrong side of the body: outward, in front, above"""
        sg=1 if s.q=='L' else -1; c=D['chest' if s.k=='arm' else 'hips']; v=[c[:,0]*sg*.20,-c[:,1]*.22+c[:,0]*sg*.08,c[:,0]*sg*.12+np.array((0,0,.12))] if s.k=='arm' else [c[:,0]*sg*.13,c[:,0]*sg*.07-c[:,1]*.12,c[:,0]*sg*.07+c[:,1]*.12]
        return [np.concatenate([q,np.zeros(4)]) for q in v]
    def solve(s,D,P,x0,pull,floor,it=5,start=None,pin=0.):
        """x0: where to start and to stay near; pull: how strongly"""
        x=(x0 if start is None else start).copy(); D1,P1=s.bend(D,P,x); N={}; r=s.cost(D1,P1,floor,N)
        if r.max()<.003: return x,r.max()
        reg=pull*np.array((1,1,1,.16,.12,.12,.12) if s.k=='arm' else (1,1,1,.12,.06,.09,.09))*s.only; reg=reg+pin*30*np.array((1,1,1,0,1,1,1.)); H=np.array((.004,.004,.004,.04,.03,.03,.03)); lim=np.array((.22,.22,.22,1.2,.8,.8,.8))*s.slack; best=(1e9,x)
        for _ in range(it):
            f0=(r**2).sum()+((reg*(x-x0))**2).sum()
            if f0<best[0]-1e-9: best=(f0,x.copy(),r.max())
            J=np.stack([(s.cost(*s.bend(D,P,x+np.eye(7)[k]*H[k]),floor,N)-r)/H[k] for k in range(7)],1)
            dx=np.linalg.solve(J.T@J+np.diag(reg**2+1e-5),-(J.T@r+reg**2*(x-x0))); x=np.clip(x+dx*min(1,.12/(np.abs(dx[:3]).max()+1e-9),.6/(np.abs(dx[3:]).max()+1e-9)),-lim,lim); r=s.cost(*s.bend(D,P,x),floor,N)
        f0=(r**2).sum()+((reg*(x-x0))**2).sum()
        if f0<best[0]: best=(f0,x.copy(),r.max())
        return best[1],best[2]

def smooth(X,F,loop,sg=3.2):
    """gaussian over time (F: frame numbers, not all the same distance apart)"""
    n=F[-1] or 1; d=np.abs(F[:,None]-F[None]); d=np.minimum(d,n-d) if loop else d; K=np.exp(-d**2/(2*sg*sg)); return K@X/K.sum(1)[:,None]
def clear(B,name,fs,poses,h=None,report=None,pin=None):
    """poses: {frame: (hips, D)}. pin: {'L': [..], 'R': [..]}, how firmly each hand has been sent to a place (a sabre into its scabbard): there only the elbow gives way. Puts the corrected D back in place"""
    F=np.array(fs,float); loop=name in('idle','walkF','walkB','stance','knee','walk','sit','stand','kneel') and h is None; floor=not AIR.match(name)
    Q=[(poses[f][1],B.where(*poses[f])) for f in fs]; order=[('leg','L'),('leg','R'),('leg','L'),('leg','R')]+[('arm','L'),('arm','R'),('arm','L'),('arm','R')]*(not(B.name=='suren' and name=='dashF'))      # (there her left arm is at its full length)
   ; before=0; after=0
    for t,(kind,q) in enumerate(order):      # (the arms, and legs that are still caught, get a second turn)
        L=Limb(B,kind,q); r0=np.array([L.cost(D,P,floor).max() for D,P in Q]); before=max(before,r0.max())
        if r0.max()<(.006 if t in(0,1,4,5) else .015): continue
        X=np.zeros((len(fs),7)); need=r0>.003; pn=np.array(pin[q],float) if pin is not None and kind=='arm' else np.zeros(len(fs)); free=np.ones((len(fs),7)); free[:]-=pn[:,None]; free[:,3]=1
        for i in np.nonzero(need)[0]:
            z=X[i-1]*.8 if i and need[i-1] else np.zeros(7); X[i],e=L.solve(*Q[i],z,.10,floor,pin=pn[i])
            if e>.03:
                for st in L.tries(Q[i][0]):
                    x,e1=L.solve(*Q[i],z,.10,floor,start=st,pin=pn[i])
                    if e1<e*.6: X[i],e=x,e1
        for sg,pull in((3.5,.25),(3.0,.35),(2.2,.6)):
            X0=smooth(X,F,loop,sg)*free; X=X0.copy(); up=np.abs(X0).max(1)>1e-4
            for i in np.nonzero(need|up)[0]: X[i],_=L.solve(*Q[i],X0[i],pull,floor,3,pin=pn[i])
        X=.5*X+.5*smooth(X,F,loop,1.4)
        for _ in range(4):      # and calm: a hand that has to hurry out of the way hurries over more frames
            if len(X)<3 or np.abs(np.diff(X[:,:3],2,axis=0)).max()/max(1,(F[1]-F[0]))<.03: break
            X=smooth(X,F,loop,1.8)
        # what the calming has pushed back in is let out once more, close to where it is now
        r1=np.array([L.cost(*L.bend(*Q[i],X[i]),floor).max() if need[i] or X[i].any() else 0 for i in range(len(fs))])
        if r1.max()>.02:
            Y=X.copy()
            for i in np.nonzero(r1>.012)[0]: Y[i],_=L.solve(*Q[i],X[i],.45,floor,4,pin=pn[i])
            X=smooth(Y,F,loop,.9)
        X=X*free
        if h is not None:       # what repeats must meet itself
            i0=int(np.argmin(np.abs(F-h))); w=np.clip((F-(F[-1]-10))/10,0,1)[:,None]*(F>h)[:,None]; X=X*(1-w)+X[i0]*w
        elif loop: X[-1]=X[0]
        X[np.abs(X).max(1)<1e-4]=0
        for i,f in enumerate(fs):
            if X[i].any(): D,P=L.bend(*Q[i],X[i]); D={**D}; Q[i]=(D,B.where(poses[f][0],D)); 
        after=max(after,max(L.cost(D,P,floor).max() for D,P in Q))
    for (D,P),f in zip(Q,fs): poses[f]=(poses[f][0],D)
    if report is not None and before>.006: report.append((name,before,after))
