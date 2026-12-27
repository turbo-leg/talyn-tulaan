"""What a plait, a ribbon or the tail of a sash lies on: a few round bars inside the body, measured from the model. js/view.js (physics) keeps every loose thing out of them.
python3 blender/solid.py [name..] measures without building the animation again. In assets/frames.json, _body: [bone, from (3), to (3), thickness], in the rest pose."""
import numpy as np, json, os, sys
FRAMES=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets','frames.json')
def bars(B):
    """B: untangle.Body"""
    V,dom,ok=B.V,B.dom,B.plain; z=B.rest['hips'][0][2]; top=B.rest['neck'][0][2]; out=[]; T=ok&np.isin(dom,('hips','spine','chest','shoulder_L','shoulder_R','neck'))
    for t,b in((-.04,'hips'),(.10,'hips'),(.24,'spine'),(.40,'spine'),(.55,'chest'),(.70,'chest'),(.84,'chest')):
        h=z+(top-z)*t; k=T&(np.abs(V[:,2]-h)<.03)&(np.abs(V[:,0])<.26)
        if k.sum()<12: continue
        p=V[k]; m=np.abs(p[:,0])<max(.06,np.percentile(np.abs(p[:,0]),60)); y0,y1=np.percentile(p[m,1],2),np.percentile(p[m,1],98); r=(y1-y0)/2; x=np.percentile(np.abs(p[:,0]),97); w=max(0,min(x,B.rest['upperarm_L'][0][0])-r); c=(y0+y1)/2; out.append([b,-w,c,h,w,c,h,r])
    k=ok&(dom=='head'); hd=B.rest['head'][0]
    if k.sum()>30: p=V[k]; p=p[(p[:,2]>hd[2]-.02)&(p[:,2]<hd[2]+.24)]; y0,y1=np.percentile(p[:,1],4),np.percentile(p[:,1],96); r=min(np.percentile(np.abs(p[:,0]),95),(y1-y0)/2); c=(y0+y1)/2; q=max(0,(y1-y0)/2-r); out.append(['head',0,c-q,hd[2]+.11,0,c+q,hd[2]+.11,r])
    for s in 'LR':
        for b,e in(('thigh_'+s,'shin_'+s),('upperarm_'+s,'forearm_'+s)):
            a,c=np.array(B.rest[b][0]),np.array(B.rest[e][0]); k=ok&(dom==b)
            if k.sum()<20: continue
            ax=c-a; t=(V[k]-a)@ax/(ax@ax); d=np.linalg.norm(V[k]-a-t[:,None]*ax,axis=1); g=(t>.2)&(t<.9); out.append([b,*a,*c,float(np.percentile(d[g],90)) if g.sum()>5 else .07])
    return [[q if isinstance(q,str) else round(float(q),4) for q in o] for o in out]
if __name__=='__main__':
    sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); import chars,moves,untangle,erkhem,zairan,suren
    chars.ALL.update(erkhem=erkhem.erkhem,zairan=zairan.zairan,suren=suren.suren)
    for n in sys.argv[1:] or 'khuder nomin tomor tselmeg erkhem zairan mangas dolgor suren'.split():
        c=chars.ALL[n](); c.finish(); r=(suren.make_rig(moves) if n=='suren' else moves.Rig)(c); b=bars(untangle.Body(c,r.rest,False)); d=json.load(open(FRAMES)); d[n]['_body']=b; json.dump(d,open(FRAMES,'w')); print(n,b,flush=True)
