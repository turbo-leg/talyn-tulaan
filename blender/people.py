"""The ordinary people of the festival: ten of them, sculpted and dressed with the tools of the fighters -> assets/people.json
Run: python blender/people.py   then: node blender/pack.mjs . people
They have no animations. js/people.js moves them: every corner knows its bone (0 ground, 1 chest, 2 head, 3 4 5 left upper arm, forearm, hand,
6 7 8 the right ones) and how much of it follows that bone and not the one before it. That is in the second UV map: x = bone/16, y = how much.
Vertex colour: red = occlusion, green = kind of surface (0 cloth, .25 skin, .5 hair, .75 fur, 1 polished).
Each has  fanN_up  (waist and above), _leg (the skirt of the deel and boots, standing) and _lap (the same person on the ground); _lo is for the crowd.
One picture dresses them all: a block of BW x BH for each, two blocks side by side."""
import sys; from chars import *
from PIL import Image
AW,AH,BW,BH=2048,3072,1024,600
#            x    y    w    h      where things are in a block
TILE=dict(face=(0,0,400,500),blink=(0,502,207,62),shout=(212,502,117,88),baby=(334,502,64,96),torso=(402,0,416,290),skirt=(402,292,416,306),sleeve=(822,0,200,250),hat=(822,252,200,196),boot=(822,450,200,98),flat=(822,550,200,48))
KIND=dict(cloth=0,skin=.25,hair=.5,fur=.75,shine=1.)
ANG=lambda x,y:np.arctan2(x,-y)/math.pi                     # -1..1 round a body, 0 is the front, + is their left
def U(a):                                                   # the front half of a robe gets most of the picture
    b=np.abs(a); return .5+np.sign(a)*np.where(b<.5,b*.68,.34+(b-.5)*.24)
ss=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def mix(a,b,k): a,b=hexc(a),hexc(b); return '#%02x%02x%02x'%tuple(round(255*(p*(1-k)+q*k)) for p,q in zip(a,b))
dark=lambda h,k=.3:mix(h,'#2a1420',k)

class Folk(Char):
    def __init__(s):
        super().__init__('people'); s.atlas=Image.new('RGB',(AW,AH),'#888888'); s.mat('people'); s.G={}
    def begin(s,n): s.n=n; s.bones=[]; s.flat=[]; s.ox,s.oy=(n%2)*BW,(n//2)*BH
    def tile(s,name,p,crop=None):
        im=Image.open(p.save() if isinstance(p,Paint) else p).convert('RGB'); x,y,w,h=TILE[name]
        if crop: im=im.crop(crop)
        s.atlas.paste(im.resize((w,h),Image.LANCZOS),(s.ox+x,s.oy+y))
    def at(s,name,u,v):
        x,y,w,h=TILE[name]; e=1.5; u=np.clip(u,0,1);v=np.clip(v,0,1)
        return np.stack([(s.ox+x+e+u*(w-2*e))/AW,1-(s.oy+y+e+(1-v)*(h-2*e))/AH],1)
    def colour(s,h):
        if h not in s.flat: s.flat.append(h); i=len(s.flat)-1; assert i<12; x,y,w,_=TILE['flat']; s.atlas.paste(Image.new('RGB',(16,48),h),(s.ox+x+i*16,s.oy+y))
        i=s.flat.index(h); return lambda V,N:(np.tile(s.at('flat',np.array([(i+.5)*16/200]),np.array([.5])),(len(V),1)),False)
    def round(s,name,z0,z1,c=(0,0)):                        # wrap a tile round the z axis
        def f(V,N):
            a=ANG(V[:,0]-c[0],V[:,1]-c[1]); a=a.reshape(-1,3); a=np.where((a.max(1)-a.min(1)>1)[:,None]&(a<0),a+2,a).ravel() if len(a)*3==len(V) else a.ravel()
            return s.at(name,U(a),(V[:,2]-z0)/(z1-z0)),False
        return f
    def lofted(s,name,geo):
        V,F,uv=geo; return V,F,s.at(name,U((uv[:,0]-.5)*2),1-uv[:,1])
    def add(s,group,geo,kind,rig,uv=None,hi=400,lo=100,smooth=1):
        """rig: a bone, or co -> (bones, how much)"""
        V,F=np.array(geo[0],float),geo[1]
        T=[]
        for f in F: T+=[(f[0],f[i],f[i+1]) for i in range(1,len(f)-1)]
        for lod,n in(('',hi),('_lo',lo)):
            if not n: continue
            ob=s.part(group,(V,T)+tuple(geo[2:]),'people','x',uv=uv,tris=n,smooth=smooth if len(geo)==2 else 0,weights=lambda co:{'x':1.})
            me=ob.data; nv=len(me.vertices); co=np.empty(nv*3,np.float32); me.vertices.foreach_get('co',co); co=co.reshape(-1,3)
            b,w=rig(co) if callable(rig) else (np.full(nv,rig),np.ones(nv))
            for k,v in(('rb',np.broadcast_to(b,(nv,))),('rw',np.broadcast_to(w,(nv,))),('kd',np.full(nv,KIND[kind]))): me.attributes.new(k,'FLOAT','POINT').data.foreach_set('value',v.astype(np.float32))
            s.G.setdefault(f'fan{s.n}_{group}{lod}',[]).append(ob)
    def both(s,group,geo,kind,rig,**k):
        """the left one, and the right one as its mirror"""
        V,F=np.array(geo[0],float),geo[1]; s.add(group,geo,kind,rig,**k)
        R=(lambda co:(lambda b,w:(np.where(np.asarray(b)>2,np.asarray(b)+3,b),w))(*rig(co*np.array((-1,1,1))))) if callable(rig) else rig+3 if rig>2 else rig
        s.add(group,(V*np.array((-1,1,1)),[tuple(reversed(tuple(f))) for f in F])+tuple(geo[2:]),kind,R,**k)
    def finish(s):
        rng=np.random.default_rng(1); R=[Vector(r).normalized() for r in rng.normal(size=(16,3))]; far=.2; tot={}
        f=os.path.join(TEX,'people.png'); s.atlas.save(f); m=s.mats['people']; b=m.node_tree.nodes['Principled BSDF']; t=m.node_tree.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(f); t.image.pack(); m.node_tree.links.new(t.outputs[0],b.inputs['Base Color'])
        for name,parts in s.G.items():
            base=name.replace('_lo',''); lo='_lo' if name.endswith('_lo') else ''; up=base.split('_')[0]+'_up'; around=s.G[name]+(s.G[up+lo] if base.endswith('_leg') else s.G[up.replace('_up','_leg')+lo] if base.endswith('_up') else [])
            vs=[];fs=[];o0=0
            for ob in around: me=ob.data; vs+=[v.co[:] for v in me.vertices]; fs+=[tuple(i+o0 for i in q.vertices) for q in me.polygons]; o0+=len(me.vertices)
            bvh=BVHTree.FromPolygons(vs,fs)
            for ob in parts:
                me=ob.data; vals=np.ones((len(me.vertices),4),np.float32); kd=np.empty(len(me.vertices),np.float32); me.attributes['kd'].data.foreach_get('value',kd); rb=kd.copy(); me.attributes['rb'].data.foreach_get('value',rb)
                for i,v in enumerate(me.vertices):
                    h=0
                    for r in R:
                        d=r if r.dot(v.normal)>0 else -r; q=bvh.ray_cast(v.co+v.normal*.008,d,far)
                        if q[0] is not None: h+=1-q[3]/far
                    vals[i,0]=max(.78 if rb[i]>2.5 and kd[i]<.1 else .24,1-1.25*h/len(R))        # a sleeve moves: no shadow of the arm that hung there
                vals[:,1]=kd; vals[:,2]=0; s.vals[ob.name]=vals
        objs=[]
        for name,parts in s.G.items():
            for ob in parts:
                me=ob.data; vals=s.vals[ob.name]; n=len(me.vertices); g=lambda k:(lambda a:(me.attributes[k].data.foreach_get('value',a),a)[1])(np.empty(n,np.float32)); rb,rw=g('rb'),g('rw')
                col=me.color_attributes.new('Col','FLOAT_COLOR','POINT'); col.data.foreach_set('color',vals.ravel()); me.color_attributes.active_color=col
                vi=np.empty(len(me.loops),np.int32); me.loops.foreach_get('vertex_index',vi); l=me.uv_layers.new(name='Rig'); l.data.foreach_set('uv',np.stack([rb[vi]/16,1-rw[vi]],1).astype(np.float32).ravel())   # glTF turns v round
                for k in('rb','rw','kd'): me.attributes.remove(me.attributes[k])
                me.uv_layers.active_index=0; ob.vertex_groups.clear()
            for o in bpy.context.selected_objects: o.select_set(False)
            for ob in parts: ob.select_set(True)
            bpy.context.view_layer.objects.active=parts[0]; bpy.ops.object.join(); q=bpy.context.view_layer.objects.active; q.name=name; q.data.name=name; q['kind']='people'
            J=s.info[name.split('_')[0]]
            if name.endswith('_up'):
                for k,v in J.items(): q[k]=v
            objs.append(q); tot[name]=sum(len(p.vertices)-2 for p in q.data.polygons)
        for n in sorted({k.split('_')[0] for k in tot}): print(n,{k[len(n)+1:]:v for k,v in tot.items() if k.startswith(n+'_')})
        return objs

# ---------- pieces of a person
def hand(J,k):
    W=J['W']; o=np.array((.694,0,.72)); y=np.array((0,1.,0)); P=lambda a,b,c:W+(AD*a+y*b+o*c)*k; b=S()      # along, away from the thumb, back of the hand
    b.add(cap(P(-.03,0,0),P(.03,0,0),.027*k,.03*k)); b.add(cap(P(.045,-.018,0),P(.082,-.02,.002),.02*k,.017*k),.02); b.add(cap(P(.045,.016,0),P(.08,.02,.0),.02*k,.016*k),.02)
    for i,(q,l) in enumerate(((-.031,.066),(-.0105,.077),(.0105,.071),(.031,.055))): b.add(cap(P(.085,q*.95,.003),P(.085+l*.55,q*1.05,-.001),.0112*k,.0105*k),.006).add(cap(P(.085+l*.55,q*1.05,-.001),P(.085+l,q*1.05,-.014),.0105*k,.0088*k),.004)
    b.add(cap(P(.02,-.024,-.004),P(.062,-.054,-.012),.0155*k,.0125*k),.012).add(cap(P(.062,-.054,-.012),P(.094,-.058,-.016),.0122*k,.0095*k),.004); return b
def armrig(J,b0=3):
    S0,E,W=J['S'],J['E'],J['W']; L1=np.linalg.norm(E-S0); L2=np.linalg.norm(W-E)
    def f(co):
        d=(co-S0)@AD; b=np.where(d<L1-.05,b0,np.where(d<L1+L2-.03,b0+1,b0+2)); w=np.where(d<L1-.05,ss(d,-.09,.035),np.where(d<L1+L2-.03,ss(d,L1-.05,L1+.05),ss(d,L1+L2-.03,L1+L2+.02))); return b,w
    return f
def cloth_folds(p,col,xs,y0,y1,rng,w=9,lean=.03):
    """drawn folds: a soft dark side and a thin ink line that dies out"""
    for x in xs:
        a=y0+(y1-y0)*rng.uniform(0,.15); b=y0+(y1-y0)*rng.uniform(.55,1.); d=lean*rng.uniform(-1,1); P=p.smooth([(x,a),(x+d*.4,(a+b)/2),(x+d,b)])
        p.line(P,w*2.4,dark(col,.45),.28); p.line(P[:len(P)*2//3],w*.42,dark(col,.75),.75)
        p.line([(q[0]+.012,q[1]) for q in P],w,mix(col,'#ffffff',.35),.22)

def person(c,n,o):
    c.begin(n); skeleton(c,**o['sk']); J=c.J; dz=A(0,0,.026*o['sk']['torso']); J['S'],J['E'],J['W']=J['S']-dz,J['E']-dz,J['W']-dz; z=J['z']; h=J['head']; q=J['hs']; M=o['M']; fem=o.get('fem',0); belly=o.get('belly',0); col=o['deel']; trim=o['trim']; pipe=o['pipe']; rng=np.random.default_rng(n+3); vest=o.get('vest',col)
    skin=o['skin']; k=o['sk']['torso']
    # ---- the head: the same sculpt and brushes as the fighters
    f=Face(f'people{n}',skin); o['face'](f); fp=f.save(); c.tile('face',fp)
    X=lambda x:int((x-FX0)/(FX1-FX0)*820); Z=lambda zz:int((1-(zz-FZ0)/(FZ1-FZ0))*1024)
    c.tile('blink',fp.replace('.png','_blink.png'),(X(-.062),Z(.122),X(.062),Z(.085))); c.tile('shout',fp.replace('.png','_shout.png'),(X(-.035),Z(.060),X(.035),Z(.0075)))
    H=head_sdf(J,fem=fem,**o['head'])
    if o.get('child'):                                      # round cheeks, a button for a nose, a small chin
        P_=lambda x,y,zz:(x*q,y*q-.005,h+zz*q); H.mir(lambda s:ell(P_(s*.040,-.060,.056),(.033*q,.034*q,.030*q)),.022); H.add(ell(P_(0,-.080,.014),(.022*q,.022*q,.018*q)),.02); H.add(ell(P_(0,-.080,.098),(.030*q,.020*q,.034*q)),.02); H.add(ell(P_(0,-.101,.073),(.0145*q,.014*q,.0115*q)),.012)
    def fuv(V,N):
        u=(V[:,0]/q-FX0)/(FX1-FX0); v=((V[:,2]-h)/q-FZ0)/(FZ1-FZ0); bk=V[:,1]>.012; return c.at('face',np.where(bk,.01,u),np.where(bk,.99,v)),False
    neck=lambda co:(2,ss(co[:,2],h-.055,h+.02))
    c.add('up',sculpt(H,(-.12*q,-.15*q,h-.09),(.12*q,.14*q,h+.25*q),.0052),'skin',neck,uv=fuv,hi=1500,lo=340)
    hc=c.colour(o['hair'])
    ha=dict(front=.166,back=-.015,side=.115,t=.011); ha.update(o.get('hairline',{})); x=ha.pop('extra',None); t=ha['t']
    b=S().add(ell((0,.012*q-.005,h+.137*q),(.081*q+t,.1*q+t,.097*q+t)))
    if x: x(b,h,q)
    b.cut(box((0,-.13*q,h+(ha['front']-.2)*q),(.066*q,.085*q,.2*q),.03),.012); b.cut(box((0,-.1*q,h+(ha['side']-.2)*q),(.2*q,.1*q,.2*q),.02),.012); b.keep(plane((0,0,-1),-(h+ha['back']*q)),.02)
    if not o.get('covered'): c.add('up',sculpt(b,(-.15*q,-.17*q,h-.12),(.15*q,.22*q,h+.36*q),.0075),'hair',2,uv=hc,hi=o.get('hairtris',420),lo=110)
    # ---- the deel: body, flap to the right side, collar, sash
    T=s_torso(J,M,belly=belly,fem=fem); D=T.grow(.020 if n not in(5,6) else .016); D.add(ell((0,-.004-.03*belly,z(.115)),((.135+.035*belly)*M**.5,(.118+.055*belly)*M**.4,.075*k)),.05); D.keep(plane((0,0,1),z(.535)),.006); D.keep(plane((0,0,-1),-z(.0)),.004)
    y0,y1=z(-.01),z(.55); v=lambda t:(z(t)-y0)/(y1-y0); sx=J['sw']/.2
    fl=drape(D,[(xx*sx,-.6,z(zz)) for xx,zz in curve2([(.006,.535),(-.018,.485),(-.062,.435),(-.112,.40),(-.150,.352)],9)],t=.002)
    side=[(-.185*sx,.352),(-.18*sx,.24),(-.17*sx,.11)]
    p=Paint(f'people{n}_t',832,580,vest); o['pattern'](p,vest,'torso')
    line=[(float(U(ANG(P[0],P[1]))),(P[2]-y0)/(y1-y0)) for P in fl]; line+=[(line[-1][0]-.028,v(.30)),(line[-1][0]-.030,v(.0))]
    for w,cc in((34,dark(vest,.6)),(27,trim),(9,pipe)): p.line(p.smooth(line,40),w,cc)
    cloth_folds(p,vest,[.2,.31,.40,.47,.56,.64,.71,.82],v(.13),v(.34),rng,7)
    for a in(-1,1) if not o.get('child') else(): P=p.smooth([(.5+a*.27,v(.42)),(.5+a*.2,v(.36)),(.5+a*.12,v(.345))]); p.line(P,16,dark(vest,.45),.25); p.line(P,3.5,dark(vest,.75),.7)
    p.rect(0,v(.0),1,v(.115)-v(.0),dark(vest,.5),.30); c.tile('torso',p)
    chest=lambda co:(1,1.); c.add('up',sculpt(D,(-.42*max(1,sx),-.36,z(-.03)),(.42*max(1,sx),.3,z(.56)),.011),'cloth',1,uv=c.round('torso',y0,y1),hi=o.get('body',900),lo=230)
    c.add('up',tube([tuple(P) for P in fl],.0062,5),'cloth',1,uv=c.colour(pipe),hi=90,lo=0)
    for i in((1,5,8) if not o.get('child') else (1,7)): P=np.array(fl[i]); d=A(.018,-.003,.014)*max(.6,min(1,sx)); c.add('up',tube([P-d,P+d+A(0,-.003,0)],.0068,5),'shine',1,uv=c.colour(o.get('button','#e2b04a')),hi=24,lo=0)
    r=.066*(1 if not fem else .92)*(1.1 if M>1.3 else 1)*(q**.5); r=min(r,.066*q+.004); cb=lambda co:(2,ss(co[:,2],z(.52),z(.62))*.55)
    c.add('up',loft([((0,.012,z(.505)),r+.012,r+.014),((0,.008,z(.545)),r,r+.001),((0,.003,z(.578)),r+.001,r+.001)],14,lip=.008)[:2],'cloth',cb,uv=c.colour(trim),hi=112,lo=46)
    c.add('up',loft([((0,.003,z(.578)+dz),r+dr,r+dr,(0,0,1)) for dz,dr in((-.006,.001),(-.001,.007),(.005,.005),(.006,-.002))],16,lip=0)[:2],'cloth',cb,uv=c.colour(pipe),hi=96,lo=0)
    sr=drape(D,[(0,-.6,z(.075))],t=0)[0]; ry=-sr[1]; rx=[xx for xx in np.linspace(.05,.4,71) if D(np.array([[xx,0,z(.075)]],np.float32))[0]<0][-1]; hs=.05*k**.5
    waist=z(.075); sash=o['sash']; tone=c.colour(sash); g=loft([((0,0,waist-hs),rx-.004,ry-.004),((0,0,waist-hs*.55),rx+.016,ry+.016),((0,0,waist-hs*.05),rx+.009,ry+.009),((0,0,waist+hs*.5),rx+.016,ry+.016),((0,0,waist+hs),rx-.002,ry-.002)],22,lip=0)
    c.add('up',g[:2],'cloth',1,uv=tone,hi=180,lo=70)
    if o.get('knot',1):
        kx=.085*sx; ky=-ry*math.sqrt(max(.1,1-(kx/rx)**2))-.018; c.add('up',sculpt(S().add(ell((kx,ky,waist),(.03,.022,.03))).add(ell((kx+.026,ky+.004,waist+.014),(.024,.015,.017)),.01),(kx-.06,ky-.05,waist-.06),(kx+.08,ky+.05,waist+.06),.008),'cloth',1,uv=tone,hi=90,lo=24)
        for dx,l in((-.008,.24),(.026,.17)): c.add('up',ribbon([(kx+dx,ky-.004,waist-.01),(kx+dx*1.6,ky-.03,waist-l*k*.5),(kx+dx*2.4,ky-.04,waist-l*k)],lambda t:.034+.02*t,.006),'cloth',1,uv=tone,hi=20,lo=20 if l>.2 else 0)
    # ---- arms: wide sleeves, a turned cuff, open hands
    S0,E,W=J['S'],J['E'],J['W']; AL=np.linalg.norm(W-S0); lo=(o.get('sleeve',.012)); m=M**.8; ar=armrig(J); am=o['sk']['arm']**.6
    b=S().add(cap(S0-AD*.01,E,.060*m*am+lo,.047*m*am+lo*1.2)).add(ell(S0+A(-.020,0,-.016),(.057*m*am+lo,.060*m*am+lo,.054*m*am+lo)),.035).add(cap(E,W,.047*m*am+lo*1.2,.034*m**.6*am+lo*1.3),.02).keep(plane(AD,float(W@AD)-.012),.004)
    p=Paint(f'people{n}_s',400,500,col); o['pattern'](p,col,'sleeve')
    for y,s_ in((.47,1),(.40,-1),(.54,-1),(.33,1)): P=p.smooth([(.5+s_*.34,y+.05),(.5+s_*.05,y),(.5-s_*.22,y+.035)]); p.line(P,15,dark(col,.45),.28); p.line(P,3,dark(col,.75),.7)
    p.rect(0,0,1,.10,dark(trim,.1)); p.rect(0,.10,1,.018,pipe); c.tile('sleeve',p)
    def suv(sg):
        a=S0*A(sg,1,1); d=AD*A(sg,1,1); sd=np.array((.694*sg,0,.72))
        def f(V,N): P=V-a; g=np.arctan2(P[:,1],P@sd)/math.pi; g=g.reshape(-1,3); g=np.where((g.max(1)-g.min(1)>1)[:,None]&(g<0),g+2,g).ravel(); return c.at('sleeve',.5+g*.42,1-(P@d+.06)/(AL+.06)),False
        return f
    V,F=sculpt(b,(.02,-.16,W[2]-.1),(W[0]+.12,.16,S0[2]+.14),.0115); mm=np.array((-1,1,1))
    c.add('up',(V,F),'cloth',ar,uv=suv(1),hi=370,lo=125); c.add('up',(V*mm,[tuple(reversed(tuple(f_))) for f_ in F]),'cloth',lambda co:(lambda b_,w_:(b_+3,w_))(*ar(co*mm)),uv=suv(-1),hi=370,lo=125)
    wr=.034*m**.6*am+lo*1.3; c.both('up',loft([(W-AD*.055,wr+.003,wr+.003),(W-AD*.035,wr+.010,wr+.010),(W+AD*.004,wr+.014,wr+.017)],12,lip=.009)[:2],'fur' if o.get('furcuff') else 'cloth',4,uv=c.colour(o.get('cuff',trim)),hi=96,lo=40)
    hk=o.get('hand',1.0)*1.08*(o['sk']['arm']**.75); c.both('up',sculpt(hand(J,hk),W-A(.12,.12,.2)*hk,W+A(.18,.12,.1)*hk,.0058*hk**.5),'skin',ar,uv=c.colour(skin),hi=330,lo=84)
    # ---- standing: the skirt of the deel, and boots with toes that turn up
    hem=o['hem']; R0,R1=max(rx,.15*sx)-.004,max(ry,.13*sx)-.004; wd=o.get('wide',1.); p=Paint(f'people{n}_k',832,612,col); o['pattern'](p,col,'skirt'); nf=o.get('folds',9)
    if nf: cloth_folds(p,col,[float(U(np.array(a))) for a in np.linspace(-.92,.92,nf*2)],.98,.12,rng,8,.02)
    ov=float(U(np.array(-.30))); p.line([(ov+.01,1),(ov-.004,.0)],30,dark(col,.6)); p.line([(ov+.01,1),(ov-.004,.0)],23,trim); p.line([(ov+.01,1),(ov-.004,.0)],7,pipe)
    p.rect(0,0,1,.115,trim); p.rect(0,.115,1,.017,pipe); p.rect(0,.97,1,.03,dark(col,.5),.5)
    if o.get('hemart',1): p.meander(0,1,.03,.06,26,pipe,3.5)
    c.tile('skirt',p); L=waist-hem; ph=n*1.7; wv=lambda t,vv:.055*min(1,vv*1.4)*math.sin(t*nf+ph)*(1 if nf else 0)
    g=loft([((0,0,waist-.01),R0,R1),((0,.0,waist-L*.16),R0*1.12+.012,R1*1.13+.012),((0,.004,waist-L*.42),R0*1.2+.025*wd,R1*1.22+.03*wd),((0,.008,waist-L*.72),R0*1.26+.045*wd,R1*1.3+.055*wd),((0,.012,hem),R0*1.34+.066*wd,R1*1.4+.08*wd)],38,wave=wv,lip=.012)
    hang=lambda co:(1,ss(co[:,2],waist-.16*k,waist-.01)); c.add('leg',c.lofted('skirt',g),'cloth',hang,hi=460,lo=150)
    bk=o.get('boot','#6b3a22'); p=Paint(f'people{n}_b',400,196,bk); p.rect(0,.0,1,.17,dark(bk,.4)); [p.ugalz(.1+i*.2,.6,.16,.32,o.get('bootart','#d9a441'),5) for i in range(5)]; c.tile('boot',p)
    fk=o['sk']['leg']**.35*(.95 if fem else 1.05); an=J['AN']; tw=rotm(rz=14)
    b=S(); s_=s_boot(J,fk,.05); b.ops=list(s_.ops[:-1]); b.add(cap(an+A(0,.003,.04),an+A(0,.004,hem+.07),.05*fk,.063*fk),.03); b.keep(plane((0,0,-1),0),.004)
    V,F=sculpt(b,(an[0]-.1,-.27*fk,-.01),(an[0]+.12,.12,hem+.06),.010); V=(V-A(an[0],0,0))@tw.T+A(an[0],0,0)
    buv=lambda V,N:(c.at('boot',.5+ANG(V[:,0]-np.sign(V[:,0])*an[0],V[:,1])*.45,V[:,2]/(hem+.06)),False)
    c.both('leg',(V,F),'cloth',0,uv=buv,hi=270,lo=70)
    # ---- on the ground: on the heels, or with crossed legs
    b=S(); w=.30*k+.02; lk=o['sk']['leg']; thick=(R0/.17)**.6*lk**.4; boot=S()
    if o.get('sit')=='cross':
        b.add(ell((0,.03,w*.5),(R0*1.12,R1*1.12,w*.62))).mir(lambda s:cap((s*.09*lk,.0,w*.55),(s*.36*lk,-.20*lk,.13*lk),.105*thick,.092*thick),.06).mir(lambda s:cap((s*.35*lk,-.23*lk,.10*lk),(s*.03,-.36*lk,.075*lk),.088*thick,.07*thick),.05); b.add(ell((0,-.2*lk,.06),(.33*lk,.22*lk,.09*lk)),.05)
        boot.mir(lambda s:cap((s*.10*lk,-.40*lk,.055),(s*.24*lk,-.455*lk,.05),.05*fk,.043*fk)).mir(lambda s:cap((s*.24*lk,-.455*lk,.05),(s*.30*lk,-.47*lk,.105),.036*fk,.012),.02)
    else:
        b.add(ell((0,.05,w*.52),(R0*1.15,R1*1.25,w*.62))).mir(lambda s:cap((s*.085*lk,-.02,w*.62),(s*.135*lk,-.37*lk,.155*lk),.108*thick,.092*thick),.05).mir(lambda s:cap((s*.13*lk,-.36*lk,.085*lk),(s*.12*lk,.22*lk,.07),.09*thick,.08*thick),.06); b.add(ell((0,.02,.03),(.27*lk*thick,.36*lk,.07)),.06)
        boot.mir(lambda s:cap((s*.09*lk,.27*lk,.05),(s*.1*lk,.40*lk,.045),.047*fk,.04*fk))
    rng2=[(math.sin(i*2.4)*.4,i) for i in range(5)]; b.keep(plane((0,0,-1),0),.006); V,F=sculpt(b,(-.62*lk-.05,-.62*lk-.03,-.02),(.62*lk+.05,.5*lk+.06,w+.14),.0155)
    a_=np.arctan2(V[:,0],-V[:,1]); rr=np.linalg.norm(V[:,:2],axis=1); fold=.012*lk*np.sin(a_*11+n)*ss(rr,.12*lk,.34*lk)*(1-ss(V[:,2],w*.7,w*1.05)); V=V+np.stack([np.sin(a_)*fold,-np.cos(a_)*fold,np.abs(fold)*.3],1); V[:,2]=np.maximum(V[:,2],.0)
    def luv(V,N):
        a=ANG(V[:,0],V[:,1]).reshape(-1,3); a=np.where((a.max(1)-a.min(1)>1)[:,None]&(a<0),a+2,a).ravel(); r=np.linalg.norm(V[:,:2]/np.array((R0*1.1,R1*1.1)),axis=1); d=(np.maximum(0,r-1)*R1+np.maximum(0,w-V[:,2]))/((.36*lk+w*.9)); return c.at('skirt',U(a),np.clip(1-d,.0,.95)),False
    c.add('lap',(V,F),'cloth',0,uv=luv,hi=640,lo=230)
    boot.keep(plane((0,0,-1),0),.004); V,F=sculpt(boot,(-.45*lk,-.6*lk,-.01),(.45*lk,.55*lk,.2),.012); c.add('lap',(V,F),'cloth',0,uv=c.colour(bk),hi=240,lo=70)
    drop=waist-w*1.02
    if 'more' in o: o['more'](c,J,o,locals())
    r=lambda V:[round(float(x),4) for x in(V[0],V[2],-V[1])]                                   # the game's axes: up is y, they look along +z
    c.info[f'fan{n}']=dict(S=r(S0),E=r(E),W=r(W),neck=r((0,.005,J['neck'])),waist=r((0,0,z(.04))),crown=round(float(h+.24*q),4),drop=round(float(drop),4),face=round(float(h+.1*q),4),hs=q,depth=round(float(ry),4),height=round(float(z(1)-z(0)),4),**o.get('js',{}))
def curve2(p,n): return [(float(a[0]),float(a[1])) for a in curve([(*x,0) for x in p],n)]

# ---------- what they wear
def pat(kind,k=.16,n=6):
    """a silk pattern a little lighter or darker than the cloth"""
    def f(p,col,where):
        q=mix(col,'#ffe9b8',k) if k>0 else dark(col,-k); nx,ny={'torso':(n,3),'skirt':(n,4),'sleeve':(max(2,n//2),4)}[where]
        for i in range(-1,nx+1):
            for j in range(ny):
                x,y=(i+.5+.5*(j%2))/nx,(j+.6)/ny; r=.30/ny; asp=.55
                if kind=='knot': p.ulzii(x,y,r*.55,asp,q,3)
                if kind=='horn': p.ugalz(x,y,r*.62,asp,q,4)
                if kind=='coin': p.blob(x,y,r*.75*asp*1.25,r*.75,q,1,False); p.blob(x,y,r*.52*asp*1.25,r*.52,col,1,False); p.ulzii(x,y,r*.3,asp*1.2,q,2.4)
                if kind=='dots': p.blob(x,y,.010,.016,q,1,False)
                if kind=='cloud': [p.blob(x+d*.03,y+e*.022,.020,.026,q,1,False) for d,e in((-1,0),(1,0),(0,1),(0,-.3))]
        if kind=='stripe': [p.rect(i/(n*2),0,.010,1,q) for i in range(n*2)]
    return f
UP=(0,0,1)
def crown(c,J,rings,seg=18,tile=True,hi=230,lo=80,kind='cloth',uv=None):
    h=J['head'];q=J['hs']; g=loft([((0,y*q,h+zz*q),r*q,r*1.12*q,UP) for r,y,zz in rings],seg,closed=(False,True),lip=.006); c.add('up',c.lofted('hat',(g[0],g[1],np.stack([g[2][:,0],1-g[2][:,1]],1))) if tile else g[:2],kind,2,uv=uv,hi=hi,lo=lo)
def ball(c,p,r,col,kind='shine',bone=2,hi=50,lo=16): c.add('up',sculpt(S().add(ell(p,r)),A(*p)-max(r)*1.5,A(*p)+max(r)*1.5,max(r)*.4),kind,bone,uv=c.colour(col),hi=hi,lo=lo)
def gores(c,n,a,b,line,art=None):
    p=Paint(f'people{n}_h',400,392,a)
    for i in range(6): p.rect(i/6,0,1/12,1,b); p.rect(i/6-.004,0,.008,1,line); p.rect(i/6+1/12-.004,0,.008,1,line)
    if art: [p.ugalz((i+.5)/6,.32,.13,.45,art,4) for i in range(6)]
    c.tile('hat',p)
def braid(c,pts,r,col,n=11,hi=260,lo=60,rig=None):
    B=S(); Q=curve(pts,n)
    for i,q in enumerate(Q): t=i/n; B.add(ell(q+A((-1)**i*r*.28,0,0),(r*(1.02-.35*t),r*(.92-.3*t),r*.95)),r*.25)
    lo_=np.min(Q,0)-r*1.6; c.add('up',sculpt(B,lo_,np.max(Q,0)+r*1.6,r*.34),'hair',rig,uv=c.colour(col),hi=hi,lo=lo); return Q
ink='#17100e'
def wrinkles(f,ln,brow=1):
    for g in(1,-1):
        for a,b_ in((.112,.118),(.1035,.105),(.095,.091)): f.L([(g*.058,.1015),(g*.066,(a+.1015)/2),(g*.073,b_)],4,ln,.8)
        f.L([(g*.0215,.064),(g*.032,.05),(g*.035,.032)],6,ln,.85); f.L([(g*.018,.0905),(g*.033,.0865),(g*.046,.0905)],4,ln,.75); f.L([(g*.046,.05),(g*.05,.034),(g*.044,.016)],4,ln,.6)
    if brow: [f.L([(-w,y),(0,y+.003),(w,y)],4,ln,.7) for y,w in((.147,.03),(.157,.036),(.167,.028))]
def cheeks(f,skin): [f.L([(g*.036,.052),(g*.047,.056),(g*.058,.066)],3,dark(skin,.5),.35) for g in(1,-1)]

# 0: a broad herder, sure of himself, who has wrestled in his time
def face0(f): f.blush('#b5482e',.5); f.B(0,.022,.056,.036,'#5b3626',.30); f.eyes('#2b1a10',h=.0064,lash=10,tilt=.001,w=.0195); f.brows(ink,19,-.001,.1265,.001); f.nose_mouth('#a55a43',w=.021); [f.L([(g*.004,.0525),(g*.017,.050),(g*.029,.041),(g*.034,.028)],13,ink) for g in(1,-1)]; [f.L([(g*.06,.1),(g*.068,.104)],4,'#8a4a34',.7) for g in(1,-1)]
def more0(c,J,o,L):
    h=J['head'];q=J['hs']; gores(c,0,'#1f4f8a','#2a5f9c','#d9a441'); crown(c,J,[(.104,.006,.165),(.106,.006,.205),(.092,.008,.248),(.055,.01,.282),(.02,.01,.297)])
    b=S(); [b.add(ell((math.sin(t)*.110*q,(.004-math.cos(t)*.124)*q,h+(.176+.004*math.cos(t*9))*q),(.03*q,.03*q,.034*q)),.014) for t in np.linspace(0,2*math.pi,21)[:-1]]
    b.mir(lambda s:cap((s*.112*q,.03*q,h+.16*q),(s*.105*q,.03*q,h+.075*q),.03*q,.024*q),.02); c.add('up',sculpt(b,(-.17*q,-.18*q,h+.03*q),(.17*q,.18*q,h+.24*q),.0085),'fur',2,uv=c.colour('#7a4a2a'),hi=420,lo=130); ball(c,(0,.01*q,h+.302*q),(.017,.017,.017),'#c23a2c','cloth')
# 1: a young woman with two braids, who came to see and to be seen
def face1(f): f.blush('#e0553f',.55); f.eyes('#4a2b14',tilt=.0045,h=.0103,lash=11,w=.0212); f.brows('#22140f',9,.004,.1285); f.nose_mouth('#cf4a45',w=.0165,shade='#b06a4c',smirk=.0022)
def more1(c,J,o,L):
    h=J['head'];q=J['hs'];z=J['z']; gores(c,1,'#1d6fb8','#1d6fb8','#e2b04a','#f0d08a'); crown(c,J,[(.100,.004,.150),(.107,.004,.176),(.104,.006,.208),(.076,.008,.236),(.036,.01,.250),(.012,.01,.262)])
    c.add('up',loft([((0,.004*q,h+.146*q),.103*q,.117*q),((0,.004*q,h+.15*q),.113*q,.128*q),((0,.004*q,h+.186*q),.115*q,.130*q),((0,.004*q,h+.192*q),.106*q,.12*q)],18,lip=0)[:2],'cloth',2,uv=c.colour('#1a1a2c'),hi=130,lo=64); ball(c,(0,.01*q,h+.272*q),(.015,.015,.017),'#d8342c')
    c.add('up',ribbon([(0,.01*q,h+.266*q),(0,.07*q,h+.262*q),(0,.125*q,h+.205*q),(0,.142*q,h+.10*q)],lambda t:.022+.016*t,.007),'cloth',2,uv=c.colour('#d8342c'),hi=30,lo=30)
    rig=lambda co:(2,ss(co[:,2],z(.47),h+.02))
    for s in(1,-1):
        Q=braid(c,[(s*.080*q,.012,h+.075*q),(s*.094,-.012,h-.02),(s*.092,-.095,z(.44)),(s*.080,-.135,z(.33)),(s*.074,-.128,z(.20))],.0205,o['hair'],14,rig=rig); e=Q[-1]
        c.add('up',loft([(e+A(0,0,.016),.02,.02),(e-A(0,0,.012),.02,.02)],9,lip=.004)[:2],'shine',1,uv=c.colour('#dfe5ea'),hi=36,lo=18); c.add('up',tube([e-A(0,0,.01),e-A(0,.002,.045),e-A(0,.0,.10)],lambda t:.013+.008*t,6),'cloth',1,uv=c.colour('#d8342c'),hi=36,lo=18)
        ball(c,(s*.088*q,-.004,h+.045*q),(.008,.008,.012),'#dfe5ea',lo=0)
# 2: a grandmother
def face2(f): f.blush('#c4553f',.5); f.eyes('#2e1c12',h=.0058,lash=7,tilt=-.003,w=.0185); f.brows('#a39c95',10,-.001,.1275); f.nose_mouth('#a9614f',w=.018,shade='#9a5f45',smirk=.003); wrinkles(f,'#8f5438'); [f.L([(i*.0062,.047),(i*.0058,.0435)],3,'#8f5438',.55) for i in(-2,-1,0,1,2)]
def scarf(n,a,b,art):
    def f(c,J,o,L):
        h=J['head'];q=J['hs']; p=Paint(f'people{n}_h',400,392,a); p.rect(0,0,1,.13,b); p.rect(0,.14,1,.016,art)
        for i in range(6):
            for j in range(4): x,y=(i+.5+.5*(j%2))/6,.27+j*.2; [p.blob(x+d*.022,y+e*.024,.017,.018,art,1,False) for d,e in((1,0),(-1,0),(0,1),(0,-1))]; p.blob(x,y,.012,.013,b,1,False)
        for i in range(9): x=.06+i*.11; P=p.smooth([(x+(.5-x)*.5,.02),(x+(.5-x)*.22,.4),(x,.95)]); p.line(P,12,dark(a,.45),.30); p.line(P[:16],3,dark(a,.75),.65)
        c.tile('hat',p); b_=S().add(ell((0,.014*q-.005,h+.140*q),(.099*q,.117*q,.114*q))); b_.add(ell((0,.080*q,h+.09*q),(.080*q,.060*q,.085*q)),.05).add(cap((0,.10*q,h+.02*q),(0,.085*q+.02,h-.075*q),.052*q,.030*q),.05)
        b_.mir(lambda s_:cap((s_*.085*q,.02*q,h+.10*q),(s_*.060*q,.075*q,h+.0*q),.030*q,.030*q),.03)
        b_.cut(box((0,-.14*q,h+(.170-.2)*q),(.074*q,.115*q,.2*q),.05),.012); b_.cut(cap((0,-.2,h-.05*q),(0,.012*q,h-.05*q),.075*q),.02); b_.keep(plane((0,0,-1),-(h-.085*q)),.02)
        c.add('up',sculpt(b_,(-.15*q,-.16*q,h-.11*q),(.15*q,.19*q,h+.28*q),.0075),'cloth',lambda co:(2,ss(co[:,2],h-.13,h-.02)),uv=c.round('hat',h-.085*q,h+.262*q,(0,.01)),hi=620,lo=150)
        E_=[(x*q,(.004-math.sqrt(max(0,1-(x/.099)**2))*.119)*q,h+(.172-.55*abs(x)**1.6*2.2)*q) for x in np.linspace(-.090,.090,11)]; sd_=lambda g:[(g*.1015*q,.012*q,h+.112*q),(g*.0985*q,.020*q,h+.07*q),(g*.088*q,.022*q,h+.02*q)]; E_=sd_(-1)[::-1]+E_+sd_(1); c.add('up',tube(E_,lambda t:.0085*q*min(1,.35+4*t,.35+4*(1-t)),6,ref=(0,0,1)),'cloth',2,uv=c.colour(b),hi=170,lo=56)
        rig=lambda co:(2,ss(co[:,2],h-.16,h-.02)*.8+.2); u=lambda V,N:(c.at('hat',np.full(len(V),.5),np.full(len(V),.07)),False)
        c.add('up',sculpt(S().add(ell((0,.150*q,h+.035*q),(.030,.022,.024))).add(cap((.012,.15*q,h+.03*q),(.060,.165*q,h-.07*q),.014,.026),.012).add(cap((-.012,.15*q,h+.03*q),(-.050,.17*q,h-.10*q),.014,.026),.012),(-.11,.09*q,h-.15*q),(.11,.22*q,h+.08*q),.008),'cloth',rig,uv=u,hi=150,lo=44)
        ball(c,(.081*q,-.002,h+.043*q),(.009,.008,.012),'#e2b04a',lo=0); ball(c,(-.081*q,-.002,h+.043*q),(.009,.008,.012),'#e2b04a',lo=0)
        if o.get('then'): o['then'](c,J,o,L)
    return f
# 3: an old man with a beard one could count
def face3(f): f.blush('#a8523c',.35); f.eyes('#33241a',h=.0055,lash=7,tilt=-.002,w=.0185); f.brows('#d9d4cc',15,-.001,.1275,.001); f.nose_mouth('#9a5a4a',w=.018,shade='#8a553e',smirk=.001); wrinkles(f,'#7f4a33'); [f.L([(g*.004,.053),(g*.016,.0505),(g*.027,.042),(g*.034,.022)],9,'#e4e0d8') for g in(1,-1)]; f.L([(0,.024),(0,.008)],12,'#e4e0d8')
def more3(c,J,o,L):
    h=J['head'];q=J['hs']; gores(c,3,'#3a2438','#442b42','#8a6a3a'); crown(c,J,[(.100,.006,.150),(.106,.006,.19),(.10,.008,.225),(.068,.01,.252),(.022,.012,.264)])
    b=S(); N=24                                                             # the brim is folded up and dips over the eyes
    for i in range(N): t=i/N*2*math.pi; b.add(ell((math.sin(t)*.112*q,(.004-math.cos(t)*.126)*q,h+(.172-.016*math.cos(t)**2)*q),(.022*q,.020*q,.030*q)),.014)
    c.add('up',sculpt(b,(-.16*q,-.17*q,h+.1*q),(.16*q,.17*q,h+.22*q),.0085),'fur',2,uv=c.colour('#4b3527'),hi=300,lo=110); ball(c,(0,.012*q,h+.272*q),(.014,.014,.016),'#c23a2c')
    B=S(); [B.add(cap((x,-.088*q-.002,h+.004*q),(x*.55+.006*math.sin(i*3),-.112*q,h-(.085-.02*abs(i-2))*q),.0085,.0022),.006) for i,x in enumerate((-.017,-.008,0,.008,.017))]; B.mir(lambda s:cap((s*.022*q,-.103*q,h+.040*q),(s*.037*q,-.097*q,h-.012*q),.0052,.002),.0)
    c.add('up',sculpt(B,(-.06,-.15*q,h-.11*q),(.06,-.05*q,h+.06*q),.0045),'hair',2,uv=c.colour('#e4e0d8'),hi=230,lo=56)
# 4: a young man who should be with the horses
def face4(f): f.blush('#c4553a',.5); f.eyes('#2f1c10',h=.0090,lash=10,tilt=.003,w=.0205); f.brows(ink,15,.002,.128); f.nose_mouth('#b45f4a',w=.0195,smirk=.003); cheeks(f,'#cf9062')
def more4(c,J,o,L):
    h=J['head'];q=J['hs']; b=S(); rng=np.random.default_rng(5)               # cropped hair that stands up a little in front
    for i in range(15): x=(i%5-2)*.026; y=-.075+.05*(i//5); b.add(cap((x*q,(y+.03)*q,h+(.200-.25*x*x)*q),((x*1.15+rng.uniform(-.012,.012)+.012)*q,(y-.022)*q,h+(.236-.012*(i//5)-3.6*x*x)*q),.026*q,.010*q),.014)
    c.add('up',sculpt(b,(-.13*q,-.15*q,h+.14*q),(.13*q,.12*q,h+.31*q),.0075),'hair',2,uv=c.colour(o['hair']),hi=260,lo=70)
# 5: a girl of eight, with ribbons
def face5(f): f.blush('#e0503f',.6); f.eyes('#4a2a14',tilt=.001,h=.0128,lash=10,w=.0232); f.brows('#241510',8,.003,.136); f.nose_mouth('#cc5248',w=.0135,shade='#b06a4c',smirk=.0015)
def more5(c,J,o,L):
    h=J['head'];q=J['hs'];z=J['z']; rig=lambda co:(2,ss(co[:,2],z(.40),h+.0))
    for s in(1,-1):
        Q=braid(c,[(s*.092*q,.03,h+.10*q),(s*.125,.015,h+.02),(s*.122,-.035,h-.08),(s*.112,-.05,h-.17)],.019,o['hair'],10,hi=170,lo=50,rig=rig); e=Q[0]
        b=S(); e=np.array((s*.118*q,.02,h+.115*q)); [b.add(ell(e+A(s*.012,0,d*.036),(.013,.034,.032),rotm(rx=d*22)),.006) for d in(1,-1)]; b.add(ell(e,(.016,.016,.014)),.004); c.add('up',sculpt(b,e-.08,e+.08,.0065),'cloth',2,uv=c.colour('#fff3f0' if s else ''),hi=130,lo=44); b=S(); e=Q[-1]; c.add('up',tube([e+A(0,0,.012),e-A(0,0,.012),e-A(0,0,.055)],lambda t:.017-.003*t,6),'cloth',lambda co:(2,.15),uv=c.colour('#fff3f0'),hi=36,lo=18)
# 6: a boy of five, best seen from a pair of shoulders
def face6(f): f.blush('#e0503f',.7); f.eyes('#3a2210',tilt=-.001,h=.0132,lash=9,w=.0232); f.brows('#1a110e',10,.002,.1365); f.nose_mouth('#c25a4c',w=.014,shade='#a9694c',smirk=.001)
def more6(c,J,o,L):
    h=J['head'];q=J['hs'];lk=o['sk']['leg']; gores(c,6,'#c23a2c','#a92f25','#f2c65a'); crown(c,J,[(.101,.004,.158),(.108,.004,.186),(.099,.006,.222),(.06,.008,.248),(.018,.01,.258)]); c.add('up',loft([((0,.004*q,h+.152*q),.104*q,.118*q),((0,.004*q,h+.157*q),.113*q,.127*q),((0,.004*q,h+.19*q),.114*q,.128*q),((0,.004*q,h+.195*q),.106*q,.119*q)],18,lip=0)[:2],'cloth',2,uv=c.colour('#1c2b52'),hi=130,lo=60); ball(c,(0,.01*q,h+.268*q),(.014,.014,.015),'#f2c65a')
    b=S().add(ell((0,.0,.045),(L['R0']*1.08,L['R1']*1.1,.085))).mir(lambda s:cap((s*.05,-.02,.03),(s*.098,-.17,.035),.062,.05),.03).mir(lambda s:cap((s*.098,-.17,.035),(s*.105,-.185,-.10),.048,.040),.02)      # astride: 0 is where he sits
    c.add('ride',sculpt(b,(-.2,-.28,-.14),(.2,.16,.16),.010),'cloth',0,uv=c.colour(o['deel']),hi=420,lo=130)
    b=S().mir(lambda s:cap((s*.105,-.187,-.09),(s*.108,-.185,-.175),.043,.036)).mir(lambda s:cap((s*.108,-.19,-.185),(s*.113,-.265,-.18),.037,.026),.02).mir(lambda s:cap((s*.113,-.265,-.18),(s*.115,-.285,-.15),.022,.008),.015); c.add('ride',sculpt(b,(-.19,-.33,-.25),(.19,-.11,-.05),.009),'cloth',0,uv=c.colour('#6b3a22'),hi=280,lo=80)
# 7: a mother, with somebody who sleeps through everything
def face7(f): f.blush('#d8583f',.5); f.eyes('#3c2413',tilt=.003,h=.0088,lash=10,w=.0205); f.brows('#22140f',10,.003,.128); f.nose_mouth('#b9524a',w=.0175,shade='#a9684c',smirk=.0025)
def baby(c,J,o,L):
    z=J['z']; y=-L['ry']-.075; a,b_=(-.105,y-.012,z(.315)),(.145,y+.03,z(.225)); B=S().add(cap(a,b_,.074,.052)).add(ell((-.112,y-.012,z(.325)),(.08,.076,.078)),.02); B.cut(ell((-.126,y-.100,z(.343)),(.055,.055,.058)),.008)
    p=Paint('people7_y',128,192,'#e6ad86'); p.blob(.5,.30,.62,.2,'#e0705a',.45,True)
    for g in(-1,1): p.line(p.smooth([(.5+g*.12,.52),(.5+g*.24,.485),(.5+g*.36,.525)]),6,ink); p.line(p.smooth([(.5+g*.12,.66),(.5+g*.24,.685),(.5+g*.35,.665)]),3,'#6b4030')
    p.line(p.smooth([(.40,.26),(.5,.235),(.60,.26)]),6,'#a8433a'); p.line(p.smooth([(.46,.385),(.5,.37),(.54,.385)]),3,'#a8674c'); p.rect(0,.86,1,.14,'#1a1210'); c.tile('baby',p)
    e=(-.125,y-.062,z(.342)); c.add('up',sculpt(S().add(ell(e,(.054,.046,.058))),A(*e)-.08,A(*e)+.08,.009),'skin',1,uv=lambda V,N:(c.at('baby',(V[:,0]-e[0]+.057)/.114,(V[:,2]-e[2]+.062)/.124),False),hi=150,lo=48)
    c.add('up',sculpt(B,(-.24,y-.13,z(.12)),(.24,y+.14,z(.47)),.0105),'cloth',1,uv=c.colour('#f0e4c8'),hi=400,lo=110)
    c.add('up',tube([(e[0]+.057*math.cos(t),e[1]-.012-.012*math.sin(t),e[2]+.060*math.sin(t)) for t in np.linspace(0,2*math.pi,15)],.0095,5,closed=(False,False)),'fur',1,uv=c.colour('#fffaf0'),hi=140,lo=56)
    for t in(.42,.60,.78): q=np.array(a)*(1-t)+np.array(b_)*t; d=np.array(b_)-np.array(a); d/=np.linalg.norm(d); r=.074+(.052-.074)*t+.010; c.add('up',loft([(q-d*.012,r,r),(q+d*.012,r,r)],14,lip=.006)[:2],'cloth',1,uv=c.colour('#d8432f'),hi=60,lo=28)
# 8: a man with a khadag, who has come to honour the winner
def face8(f): f.blush('#b5482e',.35); f.eyes('#2b1a10',h=.0070,lash=10,tilt=.002,w=.02); f.brows('#2a2320',16,0,.1275,.001); f.nose_mouth('#a55a48',w=.019); wrinkles(f,'#96583e',0); [f.L([(g*.004,.0525),(g*.015,.0505),(g*.025,.0455)],10,'#2a2320') for g in(1,-1)]; f.P([(-.007,.021),(0,.0235),(.007,.021),(.005,.004),(0,-.002),(-.005,.004)],'#2a2320')
def more8(c,J,o,L):
    h=J['head'];q=J['hs'];z=J['z']; p=Paint('people8_h',400,392,'#22324f'); [p.rect(i/8-.005,0,.01,1,'#e2b04a') for i in range(9)]; p.rect(0,0,1,.12,'#e2b04a'); [p.ugalz((i+.5)/8,.36,.12,.4,'#7f93bd',4) for i in range(8)]; c.tile('hat',p)
    crown(c,J,[(.100,.006,.150),(.104,.006,.19),(.088,.008,.236),(.05,.01,.285),(.024,.01,.322),(.012,.01,.345)]); ball(c,(0,.01*q,h+.355*q),(.015,.015,.02),'#d8342c')
    wv=lambda t,v:.10*v*max(0,-math.cos(t))                                 # a general's hat: the brim stands up, higher at the back
    c.add('up',loft([((0,.005*q,h+.146*q),.102*q,.116*q),((0,.005*q,h+.160*q),.120*q,.135*q),((0,.006*q,h+.215*q),.150*q,.164*q)],24,lip=.010,wave=wv)[:2],'cloth',2,uv=c.colour('#14161f'),hi=240,lo=96)
    y,zz=-L['ry']-.21,z(.255); w=.17; P=curve([(-w-.035,y+.01,zz-.38),(-w-.03,y-.02,zz-.10),(-w-.012,y-.012,zz+.002),(-w*.5,y-.012,zz-.03),(0,y-.012,zz-.045),(w*.5,y-.012,zz-.03),(w+.012,y-.012,zz+.002),(w+.03,y-.02,zz-.12),(w+.036,y+.01,zz-.45)],26)
    c.add('up',ribbon(P,lambda t:.12+.014*math.sin(t*26),.008,side=(0,1,0)),'cloth',1,uv=c.colour('#a4d8ff'),hi=208,lo=90); c.khadag=[w,zz,-y]
# 9: a long thin herder with a bowl of airag
def face9(f): f.blush('#a8472e',.5); f.eyes('#2b1a10',h=.0062,lash=9,tilt=.001,w=.0195); f.brows('#1a1210',13,.001,.1265); f.nose_mouth('#9a5643',w=.0195,smirk=.0035); [f.L([(g*.0215,.064),(g*.033,.05),(g*.036,.034)],5,'#7a4630',.8) for g in(1,-1)]; [f.L([(g*.058,.1015),(g*.068,b_)],4,'#7a4630',.8) for g in(1,-1) for b_ in(.109,.1015,.094)]
def more9(c,J,o,L):
    h=J['head'];q=J['hs']; fe,bd=c.colour('#b79a6c'),c.colour('#3a2a24'); W=J['W']
    crown(c,J,[(.101,.006,.158),(.100,.007,.205),(.090,.008,.250),(.074,.010,.266),(.03,.012,.258)],tile=False,uv=fe,hi=200,lo=80); c.add('up',loft([((0,.006*q,h+.162*q),.1035*q,.117*q),((0,.006*q,h+.19*q),.103*q,.1165*q)],18,lip=0)[:2],'cloth',2,uv=bd,hi=36,lo=36)
    c.add('up',loft([((0,y*q,h+zz*q),r*q,(r+.013)*q,UP) for r,y,zz in((.097,.006,.176),(.135,.005,.164),(.172,.003,.160),(.186,.002,.166),(.183,.002,.174),(.140,.004,.177),(.099,.006,.187))],24,lip=0,wave=lambda t,v:-.05*math.cos(2*t)*min(1,4*v*(1-v)))[:2],'cloth',2,uv=fe,hi=260,lo=104)
    # the bowl stands in his open left hand: in the hand's own frame, on the palm side
    n=np.array((-.694,0,-.72)); g=W+AD*.075+n*.022; R=[(.026,.0),(.030,.008),(.060,.026),(.076,.052),(.080,.064)]; c.add('up',loft([(g+n*d,r,r) for r,d in R],16,closed=(True,False),lip=.006,ref=(0,-1,0))[:2],'shine',5,uv=c.colour('#c9a05a'),hi=150,lo=60)
    c.add('up',loft([(g+n*.05,.069,.069),(g+n*.0505,.069,.069)],14,closed=(False,True),lip=0)[:2],'cloth',5,uv=c.colour('#f7f3ea'),hi=42,lo=20)

SK=lambda leg,sw,hip,arm,torso,head:dict(leg=leg,sw=sw,hip=hip,arm=arm,torso=torso,head=head)
CAST=[
 dict(sk=SK(.96,.235,.12,1.0,1.02,1.06),M=1.4,belly=.75,skin='#c58455',hair='#15100f',head=dict(jaw=1.16,nose=1.15,brow=1.2),face=face0,deel='#a5322e',trim='#1f3f78',pipe='#e8b64c',sash='#e0952c',hem=.27,wide=1.1,pattern=pat('coin',.13),more=more0,sit='cross',body=1000,hand=1.12,boot='#5e3320',cuff='#7a4a2a',furcuff=1),
 dict(sk=SK(.955,.165,.09,.95,.95,1.0),M=.80,fem=1,skin='#e6ac82',hair='#1a1113',head=dict(jaw=.9,nose=.78,brow=.7),face=face1,deel='#2f7fc4',trim='#143a6e',pipe='#f0d08a',sash='#e8a12f',hem=.20,wide=.9,pattern=pat('knot',.22),more=more1,boot='#8a3a2c',hand=.88),
 dict(sk=SK(.80,.168,.10,.88,.9,1.03),M=.98,fem=1,belly=.7,skin='#d29a72',hair='#cfcac4',hairline=dict(front=.158,side=.12,back=.02,t=.006),head=dict(jaw=1.0,nose=1.0,brow=.8),face=face2,deel='#3f7d4e',trim='#23344f',pipe='#e6c56a',sash='#b0562a',hem=.15,wide=1.0,pattern=pat('horn',.14),more=scarf(2,'#d9b24a','#8c2f36','#fff0cc'),boot='#4a2a1c',hand=.92,knot=0),
 dict(sk=SK(.89,.182,.10,.95,.93,1.03),M=.92,skin='#bf8860',hair='#d8d3cb',head=dict(jaw=.95,nose=1.15,brow=1.1),face=face3,deel='#7a5434',trim='#33241c',pipe='#caa25a',sash='#35608c',hem=.19,wide=.95,pattern=pat('cloud',.10,5),more=more3,boot='#3f271c',sleeve=.017),
 dict(sk=SK(1.0,.205,.105,1.0,.99,1.0),M=1.1,skin='#cf9062',hair='#17110f',head=dict(jaw=1.04,nose=1.0,brow=1.05),face=face4,hairline=dict(front=.172,side=.135,back=.045,t=.006),deel='#d79a2c',trim='#7a3a1c',pipe='#fff0c8',sash='#2f8a6a',hem=.31,pattern=pat('dots',.3),more=more4,boot='#6b3a22',sit='cross',cuff='#7a3a1c'),
 dict(sk=SK(.665,.118,.066,.665,.68,1.0),M=.58,fem=0,child=1,skin='#e3a67c',hair='#1c1210',head=dict(jaw=1.0,nose=.5,brow=.35),face=face5,hairline=dict(front=.158,side=.10,back=-.01),deel='#e0607c',trim='#7c2a56',pipe='#ffe9b8',sash='#3aa39a',hem=.17,wide=.6,pattern=pat('dots',.45),more=more5,boot='#a8432e',sleeve=.010,body=620,folds=7,hand=.95),
 dict(sk=SK(.525,.104,.058,.55,.59,1.0),M=.52,child=1,skin='#d99a6e',hair='#17110f',head=dict(jaw=1.04,nose=.5,brow=.35),face=face6,hairline=dict(front=.155,side=.105,back=.0),deel='#3a86c8',trim='#d8902c',pipe='#fff0c8',sash='#d8432f',hem=.15,wide=.55,pattern=pat('stripe',.18,7),more=more6,sleeve=.010,body=560,folds=6,hemart=0,hand=.95),
 dict(sk=SK(.93,.172,.095,.93,.95,1.0),M=.90,fem=1,belly=.2,skin='#dca077',hair='#1a1113',hairline=dict(front=.160,side=.12,back=.02,t=.006),head=dict(jaw=.95,nose=.85,brow=.7),face=face7,deel='#7d4a94',trim='#2c2350',pipe='#f0c86a',sash='#d9622f',hem=.18,wide=1.,pattern=pat('knot',.18),more=scarf(7,'#e9e2d4','#b8455a','#6a9ac4'),then=baby,boot='#5a2f28',hand=.9),
 dict(sk=SK(1.0,.212,.11,1.0,1.02,1.03),M=1.2,belly=.35,skin='#c68e64',hair='#2a2320',head=dict(jaw=1.06,nose=1.1,brow=1.1),face=face8,deel='#2f4f8f',vest='#231f33',trim='#e2b04a',pipe='#8a5a1c',sash='#e8a12f',hem=.22,pattern=pat('coin',.16),more=more8,sit='cross',boot='#2e2320'),
 dict(sk=SK(1.07,.196,.1,1.06,1.04,1.0),M=.96,skin='#b97b52',hair='#17110f',head=dict(jaw=.96,nose=1.2,brow=1.05),face=face9,hairline=dict(back=.03,side=.12),deel='#5f7f86',trim='#2d3b40',pipe='#d9c08a',sash='#c8662c',hem=.30,wide=.95,pattern=pat('horn',.10),more=more9,sit='cross',boot='#54301f',sleeve=.016),
]
if __name__=='__main__':
    os.makedirs(TEX,exist_ok=True); os.makedirs(os.path.join(HERE,'..','glb_raw'),exist_ok=True); t=time.time() if (time:=__import__('time')) else 0
    c=Folk(); c.vals={}; c.info={}; only=[int(a) for a in sys.argv[1:]]
    for i,o in enumerate(CAST):
        if not only or i in only: person(c,i,o); print('person',i,'%.0fs'%(time.time()-t),flush=True)
    if hasattr(c,'khadag'): c.info['fan8']['khadag']=[round(float(x),4) for x in c.khadag]
    objs=c.finish()
    for i,ob in enumerate(objs): ob.location=(0,0,0)
    export_glb(os.path.join(HERE,'..','glb_raw','people.glb'),anim=False)
    for ob in objs:                                         # in the .blend they stand in rows; the game file has them all at the middle
        n,_,g=ob.name.partition('_'); ob.location=(int(n[3:])*1.1,('up','leg','up_lo','leg_lo','lap','lap_lo','ride','ride_lo').index(g)//2*1.6,0)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE,'people.blend'),compress=True); print('people ok %.0fs'%(time.time()-t))
