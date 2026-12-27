# What goes through what: python3 tests/through.py <id,id|all> [clip,clip] [step]
# Every fighter alone in every clip, with the physics of the game, posed as the game poses them. Then, in numbers:
#   LIMB  a forearm, a hand, a shin, a head or a weapon that is inside another part of the same body (how deep, how much of it)
#   BARE  cloth that lay over the body when they stood still and has sunk into it (the skin comes through)
#   FLOOR something below the ground
# Writes tests/out/through_<id>.json, prints the worst first. Look at a line with tests/look.py <id> x "<clip>:<frame>:<yaw>".
import sys,json,time,numpy as np
from st3h import *
JS='''async([id,only,step])=>{const {Actor}=await import('/js/view.js');const V=TT.view,THREE=await import('three');const sc=new THREE.Scene();
 const own=Object.create(V,{scene:{value:sc},F:{value:null},mode:{value:'select'},actors:{value:[]},speaker:{value:null,writable:true}});const a=new Actor(own,id);own.actors.push(a);
 const b64=(t)=>{const u=new Uint8Array(t.buffer,t.byteOffset,t.byteLength);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)};
 let sk;const M=[];a.model.updateMatrixWorld(true);a.model.traverse(o=>{if(!o.isSkinnedMesh||o.userData.ink)return;sk??=o.skeleton;const g=o.geometry,P=g.attributes.position,n=P.count,p=new Float32Array(n*3),si=new Uint16Array(n*4),sw=new Float32Array(n*4),v=new THREE.Vector3();
  for(let i=0;i<n;i++){v.fromBufferAttribute(P,i).applyMatrix4(o.bindMatrix);p.set([v.x,v.y,v.z],i*3);for(let k=0;k<4;k++){si[i*4+k]=g.attributes.skinIndex.getComponent(i,k);sw[i*4+k]=g.attributes.skinWeight.getComponent(i,k)}}
  const ix=new Uint32Array(g.index?g.index.array:Array.from({length:n},(_,i)=>i));const map=o.skeleton===sk?null:o.skeleton.bones.map(b=>sk.bones.indexOf(b));if(map)for(let i=0;i<si.length;i++)si[i]=map[si[i]];
  M.push({mat:o.material.name,vis:o.visible,p:b64(p),si:b64(si),sw:b64(sw),ix:b64(ix)})});
 const R=[];for(const c of Object.keys(a.act)){if(only&&!only.includes(c))continue;const n=a.fd[c]?.n;if(!n)continue;const cd=a.c.fd?.[c],N=cd?cd[2]:n;a.resetDyn=4;a.place(0,0,1);for(let f=0;f<N;f++){a.play(c,f,1);a.physics(0);if(f%step===0||f===N-1){sk.update();R.push([c,f,b64(new Float32Array(sk.boneMatrices)),M.map((_,i)=>0)])}}}
 return {bones:sk.bones.map(b=>b.name),par:sk.bones.map(b=>b.parent?.name),M,R}}'''
def arr(s,t): return np.frombuffer(base64.b64decode(s),t)
def seg(b):
    if b.startswith('dyn'): return 'soft'
    s=b[-1] if b[-2:-1]=='_' else ''
    if b in('pole',): return 'weapon'
    if b.startswith(('forearm','hand')): return 'a'+s
    if b.startswith('upperarm'): return 'u'+s
    if b.startswith('thigh'): return 't'+s
    if b.startswith(('shin','foot','toe')): return 's'+s
    if b.startswith(('head','jaw')): return 'head'
    return 'torso'
HELD=dict(nomin='bow string horn',tomor='blade',tselmeg='drum r0 bone',suren='iron wood twist',zairan='drum hole blade hoof tw',dolgor='bone tea')
SKIN=('skin','face')
PAIRS=[(x+s,t) for s in 'LR' for x,T in (('a',['torso','head','tL','tR','sL','sR']),('s',['torso','head'])) for t in T]+[('aL','aR'),('aL','uR'),('aR','uL'),('sL','tR'),('sR','tL'),('sL','sR'),('uL','head'),('uR','head'),('head','torso')]+[('weapon',t) for t in('torso','head','tL','tR','sL','sR','uL','uR')]+[('soft',t) for t in('torso','head','tL','tR','uL','uR')]
def analyse(id,D,say=1):
    import igl
    B=D['bones']; S=np.array([seg(b) for b in B]); held=HELD.get(id,'').split(); parts=[]
    for m in D['M']:
        if not m['vis']: continue
        p=arr(m['p'],'f4').reshape(-1,3); si=arr(m['si'],'u2').reshape(-1,4); sw=arr(m['sw'],'f4').reshape(-1,4); F=arr(m['ix'],'u4').reshape(-1,3).astype(int); dom=S[si[np.arange(len(p)),sw.argmax(1)]].astype('U8')
        if m['mat'] in held: dom[(dom=='aL')|(dom=='aR')|(dom=='torso')]='weapon'
        parts.append(dict(mat=m['mat'],p=np.c_[p,np.ones(len(p))].astype('f4'),si=si,sw=sw,F=F,dom=dom))
    off=0
    for q in parts: q['o']=off; off+=len(q['p'])
    P=np.concatenate([q['p'] for q in parts]); SI=np.concatenate([q['si'] for q in parts]); SW=np.concatenate([q['sw'] for q in parts]); DOM=np.concatenate([q['dom'] for q in parts]); MAT=np.concatenate([[q['mat']]*len(q['p']) for q in parts]); F=np.concatenate([q['F']+q['o'] for q in parts])
    def pose(mat):
        M=arr(mat,'f4').reshape(-1,4,4).transpose(0,2,1)[:,:3]; return np.einsum('vk,vkij,vj->vi',SW,M[SI],P,optimize=True)
    fd=DOM[F]; tri={s:F[(fd==s).sum(1)>=2] for s in set(DOM)}; vid={s:np.nonzero(DOM==s)[0][::3] for s in set(DOM)}
    base=next(r for r in D['R'] if r[0]=='idle' and r[1]==0); X0=pose(base[2])
    skinF=F[np.isin(MAT[F[:,0]],SKIN)]; cloth=np.nonzero(~np.isin(MAT,SKIN+tuple(held)+('hair','gold','silver')))[0][::2]
    def sd(V,X,T):
        used,inv=np.unique(T,return_inverse=True); return igl.signed_distance(V.astype(float),X[used].astype(float),inv.reshape(-1,3).astype(np.int64),sign_type=igl.SIGNED_DISTANCE_TYPE_FAST_WINDING_NUMBER)[0]
    # cloth is only asked about the skin that it covers: a sleeve that lies against the chest is no hole in the sleeve
    NEAR=lambda q:{q,'torso'} if q[0]=='t' and q!='torso' else {'torso','tL','tR'} if q=='torso' else {q,'t'+q[1:]} if q[0]=='s' else {q}
    sF={q:skinF[np.isin(DOM[skinF[:,0]],list(NEAR(q)))] for q in set(DOM[cloth])} if len(skinF) else {}
    def cover(V,X):
        d=np.full(len(V),1.)
        for q,T in sF.items():
            k=DOM[V]==q
            if k.any() and len(T)>30: d[k]=sd(X[V[k]],X,T)
        return d
    if len(skinF): d0=cover(cloth,X0); over=cloth[(d0>0)&(d0<.045)]
    out=[]; 
    if len(skinF):
        b=cloth[d0<-.004]; 
        for m in set(MAT[b]):
            n=(MAT[b]==m).sum(); N=(MAT[cloth]==m).sum(); 
            if n/N>.04: out.append(dict(kind='BARE',clip='standing still',f=0,a='skin',b=m,deep=float(-d0[(MAT[cloth]==m)].min()),share=float(n/N)))
    # what touches while they stand still is made that way
    rest={}      # (kept only for what is held: a hand is always in its own grip)
    def test(X,ps,where,store):
        for a,t in ps:
            if a not in vid or t not in tri or len(tri[t])<40 or not len(vid[a]): continue
            V=vid[a]; x=X[V]; T=tri[t]; y=X[np.unique(T)]; lo,hi=y.min(0),y.max(0); k=((x>lo)&(x<hi)).all(1)
            if k.sum()<4: continue
            d=sd(x[k],X,T); n=int((d<-.012).sum()); deep=float(-d.min())
            if store is not None: store[(a,t)]=(n,deep); continue
            r=rest.get((a,t),(0,0)) if a=='weapon' and 0 else (0,0)
            if n>=4 and deep>.02 and n>1.3*r[0]+3: 
                j=V[k][d<-.012]; ms=[m for m in MAT[j]]; out.append(dict(kind='LIMB',clip=where[0],f=where[1],a=a+':'+max(set(ms),key=ms.count),b=t,deep=deep,share=n/len(V)))
    test(X0,PAIRS,None,rest)
    low=X0[:,1].min()
    for c,f,mat,_ in D['R']:
        X=pose(mat); test(X,PAIRS,(c,f),None)
        if len(skinF) and len(over):
            d=cover(over,X); bad=d<-.006
            for m in set(MAT[over][bad]):
                k=(MAT[over]==m); n=int((bad&k).sum())
                if n>=5 and n/k.sum()>.02: out.append(dict(kind='BARE',clip=c,f=f,a='skin',b=m,deep=float(-d[k].min()),share=float(n/k.sum())))
        lo=X[:,1].min()
        if lo<-.03 and not c.startswith(('launch','thrown')): j=X[:,1].argmin(); out.append(dict(kind='FLOOR',clip=c,f=f,a=str(DOM[j])+':'+str(MAT[j]),b='ground',deep=float(-lo),share=float((X[:,1]<-.02).mean())))
    # the worst frame of each clip and pair
    W={}
    for o in out:
        k=(o['kind'],o['clip'],o['a'],o['b']); o['score']=o['deep']*(.15+o['share']) ; o['n']=W.get(k,{}).get('n',0)+1
        if k not in W or o['score']>W[k]['score']: W[k]=o
        else: W[k]['n']=o['n']
    return sorted(W.values(),key=lambda o:-o['score'])
if __name__=='__main__':
    IDS='khuder nomin tomor tselmeg salkhi suren erkhem zairan mangas dolgor'.split() if sys.argv[1]=='all' else sys.argv[1].split(','); only=sys.argv[2].split(',') if len(sys.argv)>2 and sys.argv[2]!='-' else None; step=int(sys.argv[3]) if len(sys.argv)>3 else 4
    with sync_playwright() as p:
        b,pg=game(p,320,180)
        got={i:pg.evaluate(JS,[i,only and only+['idle'],step]) for i in IDS}; b.close()
    os.makedirs(ROOT+'/tests/out',exist_ok=True)
    for i in IDS:
        t=time.time(); L=analyse(i,got[i]); json.dump(L,open(f'{ROOT}/tests/out/through_{i}.json','w')); print(f'\n{i}: {len(L)} places, {time.time()-t:.0f} s')
        for o in L[:26]: print(f"  {o['kind']:5} {o['clip']:15} f{o['f']:<4} {o['a']:16} in {o['b']:9} {o['deep']*100:5.1f} cm  {o['share']*100:3.0f}%  frames {o['n']}")
