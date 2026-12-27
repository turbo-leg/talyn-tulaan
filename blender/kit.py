"""Modelling kit: signed-distance sculpting + lofts -> Blender meshes, skeleton, weights, AO, export.
Blender space: forward = -Y, character's left = +X, up = +Z, metres."""
import bpy, bmesh, math, os, numpy as np, cairocffi as cairo
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree
from skimage.measure import marching_cubes
HERE = os.path.dirname(os.path.abspath(__file__)); TEX = os.path.join(HERE, '..', 'tex')
A = lambda *v: np.array(v, dtype=np.float32)

# ---------- SDF primitives (p: Nx3 array) ----------
def rotm(rx=0, ry=0, rz=0):
    return np.array((Matrix.Rotation(math.radians(rz),3,'Z')@Matrix.Rotation(math.radians(ry),3,'Y')@Matrix.Rotation(math.radians(rx),3,'X')), dtype=np.float32)
def ell(c, r, rot=None):
    c=A(*c); r=A(*r)
    def f(p):
        q=p-c
        if rot is not None: q=q@rot
        k0=np.linalg.norm(q/r,axis=1); k1=np.linalg.norm(q/(r*r),axis=1)+1e-9
        return k0*(k0-1)/k1
    return f
def cap(a,b,ra,rb=None):
    a=A(*a); b=A(*b); rb=ra if rb is None else rb; ab=b-a; L=float(ab@ab)+1e-12
    def f(p):
        t=np.clip(((p-a)@ab)/L,0,1); return np.linalg.norm(p-a-t[:,None]*ab,axis=1)-(ra+(rb-ra)*t)
    return f
def box(c,h,r=.01,rot=None):
    c=A(*c); h=A(*h)-r
    def f(p):
        q=p-c
        if rot is not None: q=q@rot
        q=np.abs(q)-h; return np.linalg.norm(np.maximum(q,0),axis=1)+np.minimum(q.max(1),0)-r
    return f
def plane(n,d):                       # inside where n.p < d
    n=A(*n); n=n/np.linalg.norm(n); return lambda p:p@n-d
def smin(a,b,k):
    if k<=0: return np.minimum(a,b)
    h=np.clip(.5+.5*(b-a)/k,0,1); return b+(a-b)*h-k*h*(1-h)
class S:
    """Sculpt: ordered list of smooth add / cut / keep operations."""
    def __init__(s): s.ops=[]
    def add(s,f,k=.03): s.ops.append(('+',f,k)); return s
    def cut(s,f,k=.01): s.ops.append(('-',f,k)); return s
    def keep(s,f,k=.005): s.ops.append(('&',f,k)); return s
    def mir(s,mk,k=.03,op='add'):
        for sx in (1,-1): getattr(s,op)(mk(sx),k)
        return s
    def __call__(s,p):
        d=None
        for op,f,k in s.ops:
            v=f(p)
            if d is None: d=v
            elif op=='+': d=smin(d,v,k)
            elif op=='-': d=-smin(-d,v,k)
            else: d=-smin(-d,-v,k)
        return d
    def grow(s,t): g=S(); g.ops=[('+',lambda p,s=s:s(p)-t,0)]; return g
def sculpt(f,lo,hi,vox=.008):
    lo=A(*lo);hi=A(*hi); n=np.ceil((hi-lo)/vox).astype(int)+1
    ax=[lo[i]+np.arange(n[i])*vox for i in range(3)]
    out=np.empty(n,np.float32)
    YZ=np.stack(np.meshgrid(ax[1],ax[2],indexing='ij'),-1).reshape(-1,2).astype(np.float32)
    step=max(1,400000//len(YZ))
    for i in range(0,n[0],step):
        xs=ax[0][i:i+step]; P=np.empty((len(xs)*len(YZ),3),np.float32)
        P[:,0]=np.repeat(xs,len(YZ)); P[:,1:]=np.tile(YZ,(len(xs),1))
        out[i:i+step]=f(P).reshape(len(xs),n[1],n[2])
    out[[0,-1]]=np.maximum(out[[0,-1]],1e-3); out[:,[0,-1]]=np.maximum(out[:,[0,-1]],1e-3); out[:,:,[0,-1]]=np.maximum(out[:,:,[0,-1]],1e-3)
    v,fc,_,_=marching_cubes(out,0,spacing=(vox,)*3,gradient_direction='descent')
    return v+lo, fc

def drape(f,pts,out=(0,-1,0),t=.004,n=60):
    """push points (starting outside, moving against `out`) onto the surface of sculpt f, then lift by t"""
    o=A(*out); P=np.array(pts,np.float32)
    for _ in range(n): P=P-o*np.maximum(f(P)*.8,0)[:,None]
    return P+o*t
def ring(f,z,t=.004,n=48,r=.6,c=(0,0),tilt=0):
    """a closed line around sculpt f at height z, lying on its surface"""
    a=np.arange(n+1)/n*2*math.pi; o=np.stack([np.sin(a),-np.cos(a),0*a],1); P=np.array((c[0],c[1],z))+o*r; P[:,2]+=tilt*P[:,1]/r
    for _ in range(90): P=P-o*np.maximum(f(P.astype(np.float32))*.7,0)[:,None]
    return P+o*t
# ---------- lofts ----------
def frame(d,ref=(0,-1,0)):
    d=np.array(d,float); d/=np.linalg.norm(d); r=np.array(ref,float); r=r-d*(r@d)
    if np.linalg.norm(r)<1e-3: r=np.array((1.,0,0)); r-=d*(r@d)
    r/=np.linalg.norm(r); return np.cross(r,d), r, d       # side, front, dir
def loft(rings, seg=32, urep=1, closed=(False,False), lip=.012, ref=(0,-1,0), wave=None):
    """rings: (center, rx_side, ry_front) ; uv u=.5 at the front, v=0..1 first->last ring."""
    C=[np.array(r[0],float) for r in rings]; n=len(C); L=[0]
    for i in range(1,n): L.append(L[-1]+np.linalg.norm(C[i]-C[i-1])+1e-6)
    V=[];UV=[]
    rr=[]
    for i,r in enumerate(rings):
        d=C[min(i+1,n-1)]-C[max(i-1,0)]
        if len(r)>3: d=np.array(r[3],float)
        rr.append((C[i],r[1],r[2],d,L[i]/L[-1]))
    if lip:
        c,a,b,d,v=rr[0]; 
        if not closed[0]: rr.insert(0,(c+d/np.linalg.norm(d)*lip*1.5,a-lip,b-lip,d,v))
        c,a,b,d,v=rr[-1]
        if not closed[1]: rr.append((c-d/np.linalg.norm(d)*lip*1.5,a-lip,b-lip,d,v))
    for j,(c,a,b,d,v) in enumerate(rr):
        sd,fr,_=frame(d,ref)
        for k in range(seg+1):
            t=2*math.pi*k/seg; w=1+(wave(t,v) if wave else 0)
            V.append(c-sd*math.sin(t-math.pi)*a*w-fr*math.cos(t)*b*w); UV.append((k/seg*urep,v))
    F=[]
    m=seg+1
    for j in range(len(rr)-1):
        for k in range(seg):
            q=j*m+k; F.append((q,q+1,q+1+m,q+m))
    if closed[0]: V.append(rr[0][0]); UV.append((.5,0)); e=len(V)-1; F+=[(e,k+1,k) for k in range(seg)]
    if closed[1]: V.append(rr[-1][0]); UV.append((.5,1)); e=len(V)-1; o=(len(rr)-1)*m; F+=[(e,o+k,o+k+1) for k in range(seg)]
    V=np.array(V); 
    # make winding outward
    q=F[len(F)//2]; nrm=np.cross(V[q[1]]-V[q[0]],V[q[2]]-V[q[0]]); c=V[list(q)].mean(0); ctr=C[n//2]
    ctr=min(C,key=lambda z:np.linalg.norm(z-c))
    if nrm@(c-ctr)<0: F=[tuple(reversed(f)) for f in F]
    return V,F,np.array(UV)
def hug(f,rings,t=.006,seg=48,ref=(0,-1,0)):
    """wave for a loft of these rings that keeps it t outside sculpt f all the way round: a sash lies on the coat, whatever shape the waist has"""
    C=[np.array(r[0],float) for r in rings]; n=len(C); L=np.array([0.]+[np.linalg.norm(C[i]-C[i-1])+1e-6 for i in range(1,n)]).cumsum(); L/=L[-1]; a_=np.arange(seg+1)/seg*2*math.pi; T=[]
    for i,r in enumerate(rings):
        sd,fr,_=frame(C[min(i+1,n-1)]-C[max(i-1,0)],ref); q=-np.outer(np.sin(a_-math.pi),sd)*r[1]-np.outer(np.cos(a_),fr)*r[2]; m=np.linalg.norm(q,axis=1); u=q/m[:,None]; x=m+.16
        for _ in range(80): x=x-np.maximum(f((C[i]+u*x[:,None]).astype(np.float32))*.7,0)
        T.append(np.maximum(0,(np.maximum(x,0)+t)/m-1))
    T=np.array(T); T=np.maximum(T,np.maximum(np.roll(T,1,0)*0,T))
    def w(t_,v): k=t_/(2*math.pi)*seg; k0=int(k)%(seg+1); k1=min(k0+1,seg); i=min(int(np.searchsorted(L,v,'right'))-1,n-2); s_=(v-L[i])/(L[i+1]-L[i]); g=k-int(k); return float((T[i,k0]*(1-g)+T[i,k1]*g)*(1-s_)+(T[i+1,k0]*(1-g)+T[i+1,k1]*g)*s_)
    return w
def tube(pts,rad,seg=10,closed=(True,True),flat=1.0,ref=(0,-1,0)):
    r=rad if callable(rad) else (lambda t:rad)
    n=len(pts); return loft([(pts[i],r(i/(n-1)),r(i/(n-1))*flat) for i in range(n)],seg,closed=closed,lip=0,ref=ref)
def ribbon(pts,w,th=.006,side=(1,0,0)):
    """flat strap following pts; w float or f(t)"""
    f=w if callable(w) else (lambda t:w); V=[];UV=[];F=[]; n=len(pts); s0=np.array(side,float)
    for i,p in enumerate(pts):
        p=np.array(p,float); d=np.array(pts[min(i+1,n-1)],float)-np.array(pts[max(i-1,0)],float); d/=np.linalg.norm(d)
        s=s0-d*(s0@d); s/=np.linalg.norm(s); nn=np.cross(d,s); t=i/(n-1); h=f(t)/2
        for a,b,u in((-h,th,0),(h,th,1),(h,-th,1),(-h,-th,0)): V.append(p+s*a+nn*b/2); UV.append((u,t))
    for i in range(n-1):
        for k in range(4): a=i*4+k;b=i*4+(k+1)%4; F.append((a,b,b+4,a+4))
    F+=[(3,2,1,0),tuple((n-1)*4+k for k in range(4))]
    V=np.array(V); return V,F,np.array(UV)
def curve(pts,n=12):
    """Catmull-Rom through pts"""
    P=[np.array(p,float) for p in pts]; P=[2*P[0]-P[1]]+P+[2*P[-1]-P[-2]]; out=[]; m=len(P)-3
    for i in range(n+1):
        x=i/n*m; k=min(int(x),m-1); t=x-k; a,b,c,d=P[k:k+4]
        out.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return out

# ---------- uv projections (per corner) ----------
def uv_planar(x0,x1,z0,z1,ymax=1e9,plain=(.01,.01)):
    def f(V,N): 
        uv=np.stack([(V[:,0]-x0)/(x1-x0),(V[:,2]-z0)/(z1-z0)],1)
        uv[(V[:,1]>ymax)]=plain; return uv,False
    return f
def uv_cyl(a,b,ref=(0,-1,0),urep=1):
    a=np.array(a,float);b=np.array(b,float);sd,fr,d=frame(b-a,ref);L=np.linalg.norm(b-a)
    def f(V,N):
        q=V-a; u=np.arctan2(-(q@sd),q@fr)/(2*math.pi)+.5; return np.stack([u*urep,np.clip((q@d)/L,.002,.998)],1),urep
    return f

# ---------- character ----------
class Char:
    def __init__(s,name):
        s.name=name; s.parts=[]; s.mats={}; s.J={}; s.bones=[]
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.context.scene.render.fps=60
    def mat(s,name,color=(1,1,1),tex=None,gloss=0,emit=0,outline=1):
        m=bpy.data.materials.new(name); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
        lin=[(c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4) for c in color]
        b.inputs['Base Color'].default_value=(*lin,1); b.inputs['Roughness'].default_value=1-gloss
        if emit: b.inputs['Emission Color'].default_value=(*lin,1); b.inputs['Emission Strength'].default_value=emit
        if tex:
            t=m.node_tree.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(os.path.abspath(tex)); t.image.pack()
            m.node_tree.links.new(t.outputs[0],b.inputs['Base Color'])
            if emit: m.node_tree.links.new(t.outputs[0],b.inputs['Emission Color'])
        m['gloss']=gloss; m['outline']=outline; m.use_backface_culling=False
        s.mats[name]=m; return name
    def bone(s,name,head,tail,parent=None): s.bones.append((name,tuple(map(float,head)),tuple(map(float,tail)),parent))
    def seg(s,b):
        for n,h,t,p in s.bones:
            if n==b: return np.array(h),np.array(t)
        raise KeyError(b)
    def near(s,bones,p=5):
        """the weights that `part` gives by itself, as a function: how close a point is to each bone"""
        def f(co):
            D=[]
            for b in bones: a,c=s.seg(b); ab=c-a; t=np.clip((co-a)@ab/(ab@ab),0,1); D.append(np.linalg.norm(co-a-t[:,None]*ab,axis=1)+.004)
            D=np.array(D); w=(D.min(0)/D)**p; w[w<.03]=0; w/=w.sum(0); return {b:w[i] for i,b in enumerate(bones)}
        return f
    def part(s,name,geo,mat,bones,uv=None,tris=None,weights=None,p=5,smooth=0,flat=False,ao=True,cav=False,drop=None):
        V,F=geo[0],geo[1]; me=bpy.data.meshes.new(name)
        me.from_pydata([tuple(map(float,v)) for v in V],[],[tuple(map(int,f)) for f in F]); me.update()
        if len(geo)>2:
            l=me.uv_layers.new(name='UVMap'); vi=np.empty(len(me.loops),np.int32); me.loops.foreach_get('vertex_index',vi)
            l.data.foreach_set('uv',geo[2][vi].astype(np.float32).ravel())
        ob=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(ob); bpy.context.view_layer.objects.active=ob
        for o in bpy.context.selected_objects: o.select_set(False)
        ob.select_set(True)
        if smooth:
            m=ob.modifiers.new('s','SMOOTH'); m.factor=.5; m.iterations=smooth; bpy.ops.object.modifier_apply(modifier='s')
        if tris:
            n=sum(len(q.vertices)-2 for q in me.polygons)
            if n>tris: m=ob.modifiers.new('d','DECIMATE'); m.ratio=tris/n; bpy.ops.object.modifier_apply(modifier='d')
        if drop:      # skin that is always under cloth is not there at all: what does not exist cannot come through
            me=ob.data; co=np.empty(len(me.vertices)*3,np.float32); me.vertices.foreach_get('co',co); k=drop(co.reshape(-1,3).astype(float))
            bm=bmesh.new(); bm.from_mesh(me); bm.verts.ensure_lookup_table(); bmesh.ops.delete(bm,geom=[v for v in bm.verts if k[v.index] and all(k[e.other_vert(v).index] for e in v.link_edges)],context='VERTS'); bm.to_mesh(me); bm.free()
        me=ob.data; nv=len(me.vertices); co=np.empty(nv*3,np.float32); me.vertices.foreach_get('co',co); co=co.reshape(-1,3).astype(float)
        if uv:
            if not me.uv_layers: me.uv_layers.new(name='UVMap')
            vi=np.empty(len(me.loops),np.int32); me.loops.foreach_get('vertex_index',vi)
            u,rep=uv(co[vi],None)
            if rep:  # fix cylinder seam per polygon
                st=0
                for q in me.polygons:
                    k=q.loop_start; e=k+q.loop_total; w=u[k:e,0]
                    if w.max()-w.min()>.5*rep: w[w<w.max()-.5*rep]+=rep
            me.uv_layers[0].data.foreach_set('uv',u.astype(np.float32).ravel())
        elif not me.uv_layers: me.uv_layers.new(name='UVMap')
        me.uv_layers[0].name='UVMap'
        me.polygons.foreach_set('use_smooth',[not flat]*len(me.polygons))
        me.materials.append(s.mats[mat])
        if weights: W=weights(co)
        else:
            W=s.near([bones] if isinstance(bones,str) else bones,p)(co)
        for b,w in W.items():
            g=ob.vertex_groups.new(name=b); w=np.broadcast_to(w,(nv,)); q=np.round(w*40)/40
            for val in np.unique(q):
                if val>0: g.add(np.nonzero(q==val)[0].tolist(),float(val),'REPLACE')
        ob['ao']=ao; ob['cav']=cav; s.parts.append(ob); return ob
    def finish(s,aodist=.22):
        # ambient occlusion -> vertex colour
        vs=[];fs=[];o=0;deps=[]
        for ob in s.parts:
            me=ob.data; vs+=[v.co[:] for v in me.vertices]; fs+=[tuple(i+o for i in q.vertices) for q in me.polygons]; o+=len(me.vertices)
        # what lies under cloth: the game draws it a little further away than it is (js/toon.js, tuck), so that a thigh or a chest that swells into its own clothes stays under them.
        # It travels in the green of the vertex colour: 1 is bare, .5 one layer, 0 two
        own=np.concatenate([np.full(len(ob.data.polygons),i) for i,ob in enumerate(s.parts)]) if s.parts else []; gn=[{g.name for g in ob.vertex_groups} for ob in s.parts]; lid=np.array([not any(b.startswith(('dyn','hand','pole')) for b in g) for g in gn]); bare=np.array([any(b.startswith(('dyn','hand','pole')) for b in g) for g in gn])
        for m in s.mats.values(): m['tuck']=1
        # a skirt knows how thick the legs under it are: the game pushes it off them, corner by corner (js/toon.js, legs)
        lap={'under':.008,'skirt':.012,'cloth':.014,'tass':.026,'panel':.020}; hung=[ob for ob,g in zip(s.parts,gn) if ob.name.split('.')[0] in lap and any(b.startswith('thigh') for b in g)]
        if hung:
            L=[v.co[:] for ob,g in zip(s.parts,gn) if 'thigh_L' in g and ob not in hung for v in ob.data.vertices if v.co.x>0]; L=np.array(L); R=[]
            for b in('thigh_L','shin_L') if len(L) else ():
                a,e=s.seg(b); ax=e-a; ln=ax@ax; t=(L-a)@ax/ln; d=np.linalg.norm(L-a-t[:,None]*ax,axis=1)
                for lo,hi in((.05,.40),(.60,1.)): k=(t>lo)&(t<hi)&(d<.24); R.append(min((.17,.14,.12,.09)[len(R)],float(np.percentile(d[k],97))) if k.sum()>8 else .06)
            for ob in hung if len(R)==4 else (): n=ob.name.split('.')[0]; ob.data.materials[0]['legs']=[*R,lap[n]]; print('  legs under',n,[round(r,3) for r in R])
        bvh=BVHTree.FromPolygons(vs,fs); rng=np.random.default_rng(1); R=rng.normal(size=(18,3)); R/=np.linalg.norm(R,axis=1)[:,None]; R=[Vector(r) for r in R]
        for pi,ob in enumerate(s.parts):
            me=ob.data; col=me.color_attributes.new('Col','BYTE_COLOR','POINT'); vals=np.ones((len(me.vertices),4),np.float32); tk=np.zeros(len(me.vertices))
            if not bare[pi]:
                for i,v in enumerate(me.vertices):
                    n=v.normal; o=v.co+n*.0015; left=.075; seen=set()
                    while left>0:
                        q=bvh.ray_cast(o,n,left)
                        if q[0] is None: break
                        k=int(own[q[2]])
                        if k!=pi and lid[k] and q[1].dot(n)>.25: seen.add(k)
                        left-=q[3]+.0005; o=q[0]+n*.0005
                    tk[i]=min(2,len(seen))
                ed=np.empty(len(me.edges)*2,int); me.edges.foreach_get('vertices',ed); ed=ed.reshape(-1,2)
                for _ in range(3): a=np.zeros(len(tk)); c=np.zeros(len(tk)); np.add.at(a,ed[:,0],tk[ed[:,1]]); np.add.at(a,ed[:,1],tk[ed[:,0]]); np.add.at(c,ed.ravel(),1); tk=.5*tk+.5*a/np.maximum(c,1)
            if ob['ao']:
                nv=len(me.vertices); co=np.empty(nv*3); me.vertices.foreach_get('co',co); co=co.reshape(-1,3); no=np.empty(nv*3); me.vertices.foreach_get('normal',no); no=no.reshape(-1,3)
                ed=np.empty(len(me.edges)*2,int); me.edges.foreach_get('vertices',ed); ed=ed.reshape(-1,2); def_=lambda x:(np.add.at(ac,ed[:,0],x[ed[:,1]]),np.add.at(ac,ed[:,1],x[ed[:,0]]))
                cn=np.zeros(nv); np.add.at(cn,ed.ravel(),1); cn=np.maximum(cn,1); cur=np.zeros(nv)
                far=co
                for _ in range(6): ac=np.zeros_like(co); def_(far); far=ac/cn[:,None]
                cur=((far-co)*no).sum(1)
                for _ in range(2): ac=np.zeros(nv); def_(cur); cur=ac/cn
                cav=np.clip(cur/.0032,-.25,1) if ob.get('cav') else np.zeros(nv)
                for i,v in enumerate(me.vertices):
                    n=v.normal; o=v.co+n*.006; h=0
                    for r in R:
                        d=r if r.dot(n)>0 else -r
                        q=bvh.ray_cast(o,d,aodist)
                        if q[0] is not None: h+=1-q[3]/aodist
                    vals[i,:3]=min(1,max(.1,max(.38 if ob.get('cav') else .22,1-1.4*h/len(R))-.62*max(0,cav[i])))
            vals[:,1]=1-tk/2
            col.data.foreach_set('color',vals.ravel()); me.color_attributes.active_color=col
        for o in bpy.context.selected_objects: o.select_set(False)
        for ob in s.parts: ob.select_set(True)
        bpy.context.view_layer.objects.active=s.parts[0]; bpy.ops.object.join(); body=bpy.context.view_layer.objects.active; body.name=s.name+'_mesh'
        arm=bpy.data.armatures.new(s.name+'_rig'); ao=bpy.data.objects.new(s.name+'_rig',arm); bpy.context.collection.objects.link(ao)
        body.select_set(False); ao.select_set(True); bpy.context.view_layer.objects.active=ao; bpy.ops.object.mode_set(mode='EDIT')
        for n,h,t,p in s.bones:
            b=arm.edit_bones.new(n); b.head=h; b.tail=t
            if p: b.parent=arm.edit_bones[p]
        bpy.ops.object.mode_set(mode='OBJECT')
        body.parent=ao; m=body.modifiers.new('Armature','ARMATURE'); m.object=ao
        s.body=body; s.rig=ao; print(s.name,'tris',sum(len(q.vertices)-2 for q in body.data.polygons),'verts',len(body.data.vertices)); return s
    def export(s,out):
        import shade
        export_glb(out,step=getattr(s,'step',2)); shade.toon(s)      # the game file first, then the look you see in Blender's viewport
        bpy.context.scene.render.engine='BLENDER_EEVEE'
        l=bpy.data.objects.new('Sun',bpy.data.lights.new('Sun','SUN')); l.data.energy=3; l.rotation_euler=(math.radians(50),0,math.radians(35)); bpy.context.collection.objects.link(l)
        bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(os.path.join(HERE,s.name+'.blend')),compress=True)
def export_glb(out,anim=True,step=2):
    bpy.ops.export_scene.gltf(filepath=os.path.abspath(out),export_format='GLB',export_animations=anim,export_animation_mode='ACTIONS',
        export_force_sampling=True,export_frame_step=step,export_anim_slide_to_zero=True,export_optimize_animation_size=True,export_def_bones=False,export_frame_range=False,
        export_vertex_color='ACTIVE',export_active_vertex_color_when_no_material=True,export_extras=True,export_yup=True,export_skins=True,export_morph=False)

# ---------- painting ----------
def hexc(h): h=h.lstrip('#'); return tuple(int(h[i:i+2],16)/255 for i in (0,2,4))
class Paint:
    """2D canvas with v up, coordinates 0..1 (uv space)"""
    def __init__(s,name,w,h,bg):
        s.w,s.h=w,h; s.f=os.path.join(TEX,name+'.png'); s.s=cairo.ImageSurface(cairo.FORMAT_RGB24,w,h); c=s.c=cairo.Context(s.s)
        c.set_source_rgb(*hexc(bg)); c.paint(); c.translate(0,h); c.scale(w,-h); c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_line_join(cairo.LINE_JOIN_ROUND)
    def col(s,h,a=1): s.c.set_source_rgba(*hexc(h),a); return s
    def rect(s,x,y,w,h,col,a=1): s.col(col,a); s.c.rectangle(x,y,w,h); s.c.fill()
    def stroke(s,w):
        s.c.save(); s.c.identity_matrix(); s.c.set_line_width(w); s.c.stroke(); s.c.restore()
    def line(s,pts,w,col,a=1,close=False):
        s.col(col,a); s.c.move_to(*pts[0]); [s.c.line_to(*p) for p in pts[1:]]
        if close: s.c.close_path()
        s.stroke(w)
    def poly(s,pts,col,a=1): s.col(col,a); s.c.move_to(*pts[0]); [s.c.line_to(*p) for p in pts[1:]]; s.c.close_path(); s.c.fill()
    def smooth(s,pts,n=24): return [(float(p[0]),float(p[1])) for p in curve([(*p,0) for p in pts],n)]
    def blob(s,x,y,rx,ry,col,a=1,soft=False):
        c=s.c; c.save(); c.translate(x,y); c.scale(rx,ry)
        if soft:
            g=cairo.RadialGradient(0,0,0,0,0,1); g.add_color_stop_rgba(0,*hexc(col),a); g.add_color_stop_rgba(1,*hexc(col),0); c.set_source(g)
        else: s.col(col,a)
        c.arc(0,0,1,0,7); c.fill(); c.restore()
    def meander(s,x0,x1,y,h,n,col,w=3):
        """alkhan khee, the hammer/meander border"""
        u=(x1-x0)/n
        for i in range(n):
            x=x0+i*u; P=[(0,0),(0,1),(.8,1),(.8,.3),(.4,.3),(.4,.65)]
            s.line([(x+a*u,y+b*h) for a,b in P],w,col); s.line([(x+.0*u,y),(x+u,y)],w,col)
    def ugalz(s,x,y,r,asp,col,w=3,flip=1):
        """horn scroll (ever ugalz): paired spirals"""
        for sg in(1,-1):
            P=[]
            for i in range(30):
                t=i/29; a=t*4.6; q=r*(1-.78*t); P.append((x+sg*asp*(r*.95-q*math.cos(a)),y+flip*(q*math.sin(a))*1.1))
            s.line(P,w,col)
        s.line([(x,y),(x,y-flip*r*1.1)],w,col)
    def ulzii(s,x,y,r,asp,col,w=4):
        """endless knot"""
        k=[-1,-.33,.33,1]; T=lambda a,b:(x+(a-b)*.5*r*asp,y+(a+b)*.5*r)
        for t in (-.5,.5): s.line([T(t,-1.3),T(t,1.3)],w,col); s.line([T(-1.3,t),T(1.3,t)],w,col)
        s.line([T(-1,-1),T(1,-1),T(1,1),T(-1,1)],w,col,close=True)
        for a,b in((-1,-1),(1,1),(1,-1),(-1,1)): s.blob(*T(a*1.12,b*1.12),r*.12*asp,r*.12,col)
    def save(s): s.s.write_to_png(s.f); return s.f
