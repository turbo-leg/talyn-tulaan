# How deep a blow goes into the one it hits: python3 tests/meet.py [attacker,..|all] [foe] [gap]
# Every move, from close by, stopped one picture after it lands. Prints how far fist, foot or weapon is under the skin of the other, and how deep the two bodies are in each other.
# -> tests/out/meet_<id>.jpg
import sys; from through import *; from impact import JS as IM, FOE
EXP='''()=>{const V=TT.view;return V.actors.slice(0,2).map(a=>{let sk;const M=[];a.model.updateMatrixWorld(true);a.model.traverse(o=>{if(!o.isSkinnedMesh||o.userData.ink)return;sk??=o.skeleton;const g=o.geometry,P=g.attributes.position,n=P.count,p=new Float32Array(n*3),si=new Uint16Array(n*4),sw=new Float32Array(n*4),e=o.bindMatrix.elements;
 for(let i=0;i<n;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i);p.set([e[0]*x+e[4]*y+e[8]*z+e[12],e[1]*x+e[5]*y+e[9]*z+e[13],e[2]*x+e[6]*y+e[10]*z+e[14]],i*3);for(let k=0;k<4;k++){si[i*4+k]=g.attributes.skinIndex.getComponent(i,k);sw[i*4+k]=g.attributes.skinWeight.getComponent(i,k)}}
 const ix=new Uint32Array(g.index.array);const map=o.skeleton===sk?null:o.skeleton.bones.map(b=>sk.bones.indexOf(b));if(map)for(let i=0;i<si.length;i++)si[i]=map[si[i]];const b=t=>{const u=new Uint8Array(t.buffer);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)};
 M.push({mat:o.material.name,vis:o.visible,p:b(p),si:b(si),sw:b(sw),ix:b(ix)})});return {bones:sk.bones.map(b=>b.name),M}})}'''
POSE='''()=>TT.view.actors.slice(0,2).map(a=>{a.model.updateMatrixWorld(true);let sk;a.model.traverse(o=>{if(o.isSkinnedMesh&&!o.userData.ink)sk??=o.skeleton});sk.update();const u=new Uint8Array(new Float32Array(sk.boneMatrices).buffer);let s='';for(const c of u)s+=String.fromCharCode(c);return btoa(s)})'''
class Skin:
    def __init__(s,id,D):
        B=D['bones']; S=np.array([seg(b) for b in B]); P=[];SI=[];SW=[];F=[];dom=[];o=0; held=HELD.get(id,'').split()
        for m in D['M']:
            if not m['vis']: continue
            p=arr(m['p'],'f4').reshape(-1,3); si=arr(m['si'],'u2').reshape(-1,4); sw=arr(m['sw'],'f4').reshape(-1,4); d=S[si[np.arange(len(p)),sw.argmax(1)]].astype('U8')
            if m['mat'] in held: d[(d=='aL')|(d=='aR')|(d=='torso')]='weapon'
            P.append(np.c_[p,np.ones(len(p))]);SI.append(si);SW.append(sw);F.append(arr(m['ix'],'u4').reshape(-1,3).astype(int)+o);dom.append(d);o+=len(p)
        s.P=np.concatenate(P);s.SI=np.concatenate(SI);s.SW=np.concatenate(SW);s.F=np.concatenate(F);s.d=np.concatenate(dom); s.body=s.F[~np.isin(s.d[s.F],['soft','weapon']).any(1)]
    def at(s,m): M=arr(m,'f4').reshape(-1,4,4).transpose(0,2,1)[:,:3]; return np.einsum('vk,vkij,vj->vi',s.SW,M[s.SI],s.P,optimize=True)
def deep(A,XA,B,XB):
    import igl
    k=np.nonzero(A.d!='soft')[0][::4]; x=XA[k]; T=B.body; used,inv=np.unique(T,return_inverse=True); Y=XB[used]; lo,hi=Y.min(0),Y.max(0); m=((x>lo)&(x<hi)).all(1); k=k[m]
    if len(k)<3: return []
    d=igl.signed_distance(XA[k].astype(float),Y.astype(float),inv.reshape(-1,3).astype(np.int64),sign_type=igl.SIGNED_DISTANCE_TYPE_FAST_WINDING_NUMBER)[0]; R=[]
    for q in sorted(set(A.d[k])): e=-d[A.d[k]==q]; e=e[e>.01]; (len(e)>2) and R.append((q,float(e.max()),len(e)))
    return sorted(R,key=lambda r:-r[1])
if __name__=='__main__':
    who=list(FOE) if sys.argv[1]=='all' else sys.argv[1].split(','); gap=float(sys.argv[3]) if len(sys.argv)>3 else .05
    with sync_playwright() as p:
        b,pg=game(p,640,360); pg.evaluate(IM); pg.add_style_tag(content='#ann,#sup,.cmb,#hud{display:none!important}')
        for a in who:
            foe=sys.argv[2] if len(sys.argv)>2 and sys.argv[2]!='-' else FOE[a]; ims=[]; SK=None
            for mv in 'lp hp lk hk clp chp clk chk s1 s2 s3 throw'.split():
                pg.evaluate("([a,b])=>IM.fight(a,b,'naadam',{})",[a,foe]); pg.evaluate("([m,g])=>{IM.at(-.4,g);IM.go(m)}",[mv,gap]); n=pg.evaluate("([e])=>IM.until(e,90)",['grab' if mv=='throw' else 'hit'])
                if n<0: print(f'{a} {mv}: no hit'); continue
                pg.evaluate("IM.step(2)"); 
                if SK is None: SK=[Skin(i,D) for i,D in zip((a,foe),pg.evaluate(EXP))]
                m=pg.evaluate(POSE); XA,XB=SK[0].at(m[0]),SK[1].at(m[1]); r=deep(SK[0],XA,SK[1],XB)
                print(f"{a} {mv:6} in {foe}: "+'  '.join(f'{q} {e*100:.0f} cm ({n})' for q,e,n in r[:4]),flush=True)
                pg.evaluate('(()=>{const V=TT.view;V.r.render(V.scene,V.cam)})()'); im=Image.open(io.BytesIO(pg.screenshot(type='jpeg',quality=88))); ims.append((mv,im))
            S=Image.new('RGB',(2560,360*((len(ims)+3)//4)))
            from PIL import ImageDraw
            for i,(t,im) in enumerate(ims): ImageDraw.Draw(im).text((8,6),t,fill='yellow',stroke_width=2,stroke_fill='black'); S.paste(im,(i%4*640,i//4*360))
            S.save(f'{ROOT}/tests/out/meet_{a}.jpg',quality=88)
        b.close()
