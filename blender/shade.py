"""Surface shading, made with Blender shader nodes and baked with Cycles.
Each material gets a KIND (skin, cloth, metal, fur ...). Its node network draws folds, plates, strands or dents as a height,
plus drawn ink lines. Two textures come out, laid out on a second UV map called 'Bake':
  tex/<name>_nrm.png   normal map
  tex/<name>_mask.png  red = ambient occlusion, green = ink lines, blue = raised edges
Tweak a number in height(), run  python3 build.py <name>  and  node pack.mjs, and the game picks it up."""
import bpy, os, math, time
HERE=os.path.dirname(os.path.abspath(__file__)); TEX=os.path.join(HERE,'..','tex')
KIND={**dict.fromkeys(('skin','face'),'skin'),'hair':'hair',**dict.fromkeys(('fur','owl'),'fur'),**dict.fromkeys(('gold','silver','steel','bronze','blade','helm'),'metal'),
 **dict.fromkeys(('aven','cuir','paul','tass'),'plate'),**dict.fromkeys(('boot','sole','leather'),'leather'),**dict.fromkeys(('horn','bone'),'horn'),'bow':'wood','rope':'rope','string':'rope','drum':'hide','ember':'none','tea':'none','coat':'coat','point':'coat','cream':'coat','hoof':'horn','mane':'hair','eye':'none','gum':'none','khadag':'cloth','pad':'cloth'}
ZONE={'skirt':'skirt','cloth':'skirt','sleeve':'sleeve'}
SIZE=1536
FINE={('suren','face'):'visage'}      # a face that is seen from close by: every line on it is painted, none is guessed from its shape
def kind(char,mat):
    if (char,mat) in FINE: return FINE[char,mat]
    if char=='mangas' and mat in('skin','face','dark'): return 'hide'
    return KIND.get(mat,'cloth')

class Net:
    """a few lines of sugar for wiring shader nodes"""
    def __init__(s,mat):
        s.t=mat.node_tree; s.fr=s.t.nodes.new('NodeFrame'); s.fr.label='Surface detail (baked)'; s.n=0
    def node(s,typ,**k):
        n=s.t.nodes.new(typ); n.parent=s.fr; s.n+=1; n.location=(-2400+(s.n%9)*200,-500-(s.n//9)*260)
        for a,v in k.items(): setattr(n,a,v)
        return n
    def put(s,sock,v):
        if isinstance(v,bpy.types.NodeSocket): s.t.links.new(v,sock)
        elif isinstance(v,(tuple,list)): sock.default_value=v if len(sock.default_value)==len(v) else (*v,1)
        else: sock.default_value=v
    def m(s,op,a,b=0,c=0,clamp=False):
        n=s.node('ShaderNodeMath',operation=op,use_clamp=clamp); [s.put(n.inputs[i],v) for i,v in enumerate((a,b,c))]; return n.outputs[0]
    def v(s,op,a,b=(0,0,0),scale=1):
        n=s.node('ShaderNodeVectorMath',operation=op); s.put(n.inputs[0],a)
        if op=='SCALE': s.put(n.inputs['Scale'],scale)
        elif op!='NORMALIZE': s.put(n.inputs[1],b)
        return n.outputs[0]
    def xyz(s,a): return s.node_out('ShaderNodeSeparateXYZ',a)
    def node_out(s,typ,a): n=s.node(typ); s.put(n.inputs[0],a); return n.outputs
    def vec(s,x,y,z): n=s.node('ShaderNodeCombineXYZ'); [s.put(n.inputs[i],q) for i,q in enumerate((x,y,z))]; return n.outputs[0]
    def noise(s,p,scale=1,detail=2,rough=.5,dist=0):
        n=s.node('ShaderNodeTexNoise'); s.put(n.inputs['Vector'],p); s.put(n.inputs['Scale'],scale); s.put(n.inputs['Detail'],detail); s.put(n.inputs['Roughness'],rough); s.put(n.inputs['Distortion'],dist); return n.outputs[0]
    def voro(s,p,scale,feature='SMOOTH_F1'):
        n=s.node('ShaderNodeTexVoronoi',feature=feature); s.put(n.inputs['Vector'],p); s.put(n.inputs['Scale'],scale); return n.outputs[0]
    def step(s,x,a,b,to=(0,1)):
        n=s.node('ShaderNodeMapRange',interpolation_type='SMOOTHSTEP'); s.put(n.inputs['Value'],x); s.put(n.inputs['From Min'],a); s.put(n.inputs['From Max'],b); s.put(n.inputs['To Min'],to[0]); s.put(n.inputs['To Max'],to[1]); return n.outputs[0]
    def stroke(s,n,w,brk): return s.m('MULTIPLY',s.step(s.m('ABSOLUTE',s.m('SUBTRACT',n,.5)),0,w,(1,0)),brk)     # a drawn line that follows a fold, broken up

def height(N,k,zone,waist,base,J=None,muscle=0):
    """returns (height in metres, ink 0..1)"""
    P=N.node('ShaderNodeTexCoord').outputs['Object']; uv=N.node('ShaderNodeUVMap',uv_map='UVMap').outputs[0]; x,y,z=N.xyz(P); u,v,_=N.xyz(uv); M=N.m
    around=lambda f,g:N.v('ADD',N.v('SCALE',N.v('NORMALIZE',N.vec(x,y,0)),scale=f),N.vec(0,0,M('MULTIPLY',z,g)))
    limb=lambda f,g:N.vec(M('MULTIPLY',M('COSINE',M('MULTIPLY',u,2*math.pi)),f),M('MULTIPLY',M('SINE',M('MULTIPLY',u,2*math.pi)),f),M('MULTIPLY',v,g))
    def body():   # muscle on bare legs, drawn round the axis of each thigh and shin
        ax=M('SUBTRACT',M('ABSOLUTE',x),J['hip']*1.04); a=M('ARCTAN2',ax,M('MULTIPLY',y,-1)); kn,hj=J['knee'],J['hipj']
        th=M('MULTIPLY',N.step(z,kn+.05,kn+.13),N.step(z,hj-.06,hj-.16)); drift=M('MULTIPLY',M('SUBTRACT',z,kn),1.6)
        g1=M('ABSOLUTE',M('SUBTRACT',a,M('SUBTRACT',.62,drift))); g2=M('ABSOLUTE',M('ADD',a,M('SUBTRACT',.80,M('MULTIPLY',drift,.8)))); g3=M('ABSOLUTE',M('SUBTRACT',a,1.75)); gr=M('MINIMUM',M('MINIMUM',g1,g2),g3)
        cap=M('MULTIPLY',N.step(z,kn-.07,kn-.03),N.step(z,kn+.10,kn+.05)); kc=M('SQRT',M('ADD',M('POWER',M('DIVIDE',ax,.055),2),M('POWER',M('DIVIDE',M('SUBTRACT',z,kn),.062),2))); front=N.step(y,.02,-.03)
        h=M('ADD',M('MULTIPLY',M('MULTIPLY',N.step(gr,0,.46),.0115),th),M('MULTIPLY',M('MULTIPLY',N.step(kc,1.25,.7),.008),M('MULTIPLY',cap,front)))
        ink=M('MAXIMUM',M('MULTIPLY',M('MULTIPLY',N.step(gr,.050,.012),th),N.step(N.noise(P,6),.42,.56)),M('MULTIPLY',M('MULTIPLY',N.step(M('ABSOLUTE',M('SUBTRACT',kc,1.02)),.10,.03),N.step(z,kn+.01,kn-.04)),M('MULTIPLY',cap,.7)))
        return M('MULTIPLY',h,muscle),M('MULTIPLY',ink,.75*min(1,muscle))
    brk=N.step(N.noise(P,9),.44,.58); lum=N.node_out('ShaderNodeRGBToBW',base)[0] if base else None
    if k=='cloth':
        if zone=='skirt':
            n=N.noise(around(2.6,1.1),1,1.5,.45,.25); fall=N.step(z,waist,waist-.45,(.25,1)); return M('MULTIPLY',M('MULTIPLY',n,.030),fall),M('MULTIPLY',N.stroke(n,.022,brk),N.step(z,waist-.02,waist-.16))
        if zone=='sleeve':
            n=N.noise(limb(.75,5.5),1,1.5,.5,.5); at=M('ADD',N.step(M('ABSOLUTE',M('SUBTRACT',v,.5)),.24,.02,(.25,1)),N.step(v,.8,.97,(0,.5))); return M('MULTIPLY',M('MULTIPLY',n,.022),at),M('MULTIPLY',N.stroke(n,.026,brk),N.step(at,.4,.9))
        q=N.vec(M('ADD',M('MULTIPLY',x,5),M('MULTIPLY',z,3.2)),M('MULTIPLY',y,5),M('SUBTRACT',M('MULTIPLY',z,11),M('MULTIPLY',M('ABSOLUTE',x),9))); n=N.noise(q,1,1.5,.45,.5); near=N.step(M('ABSOLUTE',M('SUBTRACT',z,waist+.10)),.30,.02,(.45,1))
        return M('MULTIPLY',M('MULTIPLY',n,.017),near),M('MULTIPLY',N.stroke(n,.022,brk),N.step(near,.62,.95))
    if k=='plate':
        return M('ADD',M('MULTIPLY',lum,.012),M('MULTIPLY',N.noise(P,26,2),.0012)),0.
    if k=='metal':
        d=N.voro(P,34); n=N.noise(P,7,2); return M('ADD',M('MULTIPLY',d,.0042),M('MULTIPLY',n,.003)),M('MULTIPLY',N.stroke(N.noise(N.v('MULTIPLY',P,(1,1,.2)),38,1),.016,N.step(N.noise(P,14),.56,.64)),.45)
    if k=='leather':
        n=N.noise(N.v('MULTIPLY',P,(5,5,17)),1,1.5,.5,.7); g=N.voro(P,150); at=N.step(M('ABSOLUTE',M('SUBTRACT',z,.17)),.13,.03,(.2,1)); return M('ADD',M('MULTIPLY',M('MULTIPLY',n,.017),at),M('MULTIPLY',g,.0007)),M('MULTIPLY',N.stroke(n,.028,brk),N.step(at,.5,.9))
    if k=='fur':
        n=N.noise(N.v('ADD',N.v('MULTIPLY',P,(95,95,22)),N.v('SCALE',N.vec(N.noise(P,12),0,0),scale=9)),1,2,.6); c=N.voro(P,30); return M('ADD',M('MULTIPLY',n,.010),M('MULTIPLY',c,.016)),M('MULTIPLY',N.stroke(n,.02,N.step(c,.3,.5)),.55)
    if k=='hair':
        n=N.noise(around(15,2.2),1,2,.55,.3); return M('MULTIPLY',n,.009),0.
    if k=='combed':      # strands that lie along v of their own picture (finer.py): shallow, so that the light on them stays in one piece
        a=M('MULTIPLY',u,2*math.pi); n=N.noise(N.vec(M('MULTIPLY',M('COSINE',a),13),M('MULTIPLY',M('SINE',a),13),M('MULTIPLY',v,1.4)),1,1.5,.5); return M('MULTIPLY',n,.0022),0.
    if k=='horn':
        w=N.noise(N.v('MULTIPLY',P,(6,6,46)),1,1,.5,.4); return M('ADD',M('MULTIPLY',w,.006),M('MULTIPLY',N.noise(P,70),.0012)),M('MULTIPLY',N.stroke(w,.03,brk),.6)
    if k=='wood': return M('MULTIPLY',N.noise(N.v('MULTIPLY',P,(60,60,7)),1,2),.003),0.
    if k=='rope':
        w=M('SINE',M('MULTIPLY',M('ADD',M('ADD',x,y),z),330)); return M('MULTIPLY',w,.0016),0.
    if k=='hide':
        c=N.voro(P,20,'DISTANCE_TO_EDGE'); c2=N.voro(P,62,'DISTANCE_TO_EDGE'); at=N.step(N.noise(P,5.5),.40,.62); cr=M('MULTIPLY',N.step(c,0,.055,(1,0)),at)
        bh,bi=body(); return M('ADD',bh,M('ADD',M('MULTIPLY',N.step(c,0,.13),M('MULTIPLY',at,.0048)),M('ADD',M('MULTIPLY',N.step(c2,0,.2),.0008),M('MULTIPLY',N.noise(P,14,2),.005)))),M('MAXIMUM',bi,M('MULTIPLY',cr,.62))
    if k=='coat':     # short hair lying along the body, muscle under it
        q=N.noise(N.v('MULTIPLY',P,(70,16,40)),1,2,.6); g=N.noise(N.v('MULTIPLY',P,(5,7,9)),1,1.5,.5,.6); return M('ADD',M('MULTIPLY',q,.0016),M('MULTIPLY',g,.022)),M('MULTIPLY',N.stroke(g,.012,brk),.38)
    if k=='visage': return M('MULTIPLY',N.noise(P,9,1),.0002),0.
    if k=='skin':
        if muscle: bh,bi=body(); return M('ADD',bh,M('MULTIPLY',N.noise(P,17,1.5),.0012)),bi
        return M('MULTIPLY',N.noise(P,17,1.5),.0008),0.
    return M('MULTIPLY',N.noise(P,20),.0005),0.

def shade(c,waist=None):
    t0=time.time(); ob=c.body; me=ob.data; sc=bpy.context.scene; waist=waist or c.J['z'](.05)
    for o in bpy.context.selected_objects: o.select_set(False)
    ob.select_set(True); bpy.context.view_layer.objects.active=ob
    uv=me.uv_layers.new(name='Bake'); me.uv_layers.active=uv
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(62),island_margin=.0022,area_weight=.3,margin_method='FRACTION'); bpy.ops.uv.pack_islands(rotate=True,scale=True,margin_method='FRACTION',margin=.0022,shape_method='AABB'); bpy.ops.object.mode_set(mode='OBJECT')
    sc.render.engine='CYCLES'; sc.cycles.device='CPU'; img={k:bpy.data.images.new(f'{c.name}_{k}',SIZE,SIZE,alpha=False,float_buffer=False,is_data=True) for k in('nrm','mask')}; todo=[]
    for m in me.materials:
        T=m.node_tree; b=T.nodes['Principled BSDF']; out=next(n for n in T.nodes if n.type=='OUTPUT_MATERIAL'); base=b.inputs['Base Color'].links[0].from_socket if b.inputs['Base Color'].links else None
        if base:  # the painted texture keeps using the first UV map
            q=T.nodes.new('ShaderNodeUVMap'); q.uv_map='UVMap'; T.links.new(q.outputs[0],base.node.inputs[0])
        k=kind(c.name,m.name); m['kind']=k; N=Net(m); h,ink=height(N,k,ZONE.get(m.name),waist,base,c.J,{'khuder':1,'mangas':1.25}.get(c.name,0) if m.name!='face' else 0)
        bump=N.node('ShaderNodeBump'); bump.inputs['Strength'].default_value=1; bump.inputs['Distance'].default_value=1; N.put(bump.inputs['Height'],h)
        geo=N.node('ShaderNodeNewGeometry').outputs['Pointiness']; occ=N.node('ShaderNodeAmbientOcclusion',samples=16); occ.inputs['Distance'].default_value=.24
        cav=N.step(geo,.476,.43) if k in('coat','skin','cloth','hide','leather') else 0.; cb=N.node('ShaderNodeCombineColor'); N.put(cb.inputs[0],occ.outputs['AO']); N.put(cb.inputs[1],N.m('MAXIMUM',ink,N.m('MULTIPLY',cav,.8 if k in('skin','hide') else .5))); N.put(cb.inputs[2],N.step(geo,.515,.60))
        em=N.node('ShaderNodeEmission'); T.links.new(cb.outputs[0],em.inputs[0]); tg=N.node('ShaderNodeTexImage'); T.nodes.active=tg; todo.append((m,T,b,out,bump,em,tg))
        T.links.new(bump.outputs[0],b.inputs['Normal'])
    def bake(key,typ,spp):
        for m,T,b,out,bump,em,tg in todo: tg.image=img[key]; T.nodes.active=tg; T.links.new((b if typ=='NORMAL' else em).outputs[0],out.inputs[0])
        sc.cycles.samples=spp; bpy.ops.object.bake(type=typ,margin=6,use_clear=True,target='IMAGE_TEXTURES'); img[key].filepath_raw=os.path.join(TEX,f'{c.name}_{key}.png'); img[key].file_format='PNG'; img[key].save()
    bake('nrm','NORMAL',4); bake('mask','EMIT',8)
    for m,T,b,out,bump,em,tg in todo:  # use the baked result from here on; the network stays in the file, ready to tweak
        T.links.new(b.outputs[0],out.inputs[0]); T.nodes.remove(em); tg.image=img['mask']; tg.label='Baked masks'; q=T.nodes.new('ShaderNodeUVMap'); q.uv_map='Bake'; T.links.new(q.outputs[0],tg.inputs[0])
        t=T.nodes.new('ShaderNodeTexImage'); t.image=img['nrm']; t.label='Baked normals'; t.location=(-700,-250); T.links.new(q.outputs[0],t.inputs[0]); nm=T.nodes.new('ShaderNodeNormalMap'); nm.uv_map='Bake'; nm.location=(-350,-250); T.links.new(t.outputs[0],nm.inputs['Color']); T.links.new(nm.outputs[0],b.inputs['Normal']); m['_mask']=tg.name
    for i in img.values(): i.pack()
    me.uv_layers.active=me.uv_layers['UVMap']; me.uv_layers['UVMap'].active_render=True
    print(c.name,'shaded in %.0fs'%(time.time()-t0),flush=True)

RAMP={'metal':((0,.16),(.34,.42),(.5,.72),(.72,1.0),(.9,1.6)),'plate':((0,.2),(.4,.55),(.62,.9),(.88,1.4)),'skin':((0,.42),(.40,.66),(.52,1.0)),'hide':((0,.30),(.42,.6),(.55,1.0))}
def toon(c):
    """what you see in Blender's viewport (EEVEE, Material Preview): stepped light, tinted shadow, ink lines"""
    for m in c.body.data.materials:
        if m.get('kind')=='none': continue
        T=m.node_tree; b=T.nodes['Principled BSDF']; out=next(n for n in T.nodes if n.type=='OUTPUT_MATERIAL'); base=b.inputs['Base Color'].links[0].from_socket if b.inputs['Base Color'].links else None
        L=lambda a,z:T.links.new(a,z); mk=T.nodes[m['_mask']]; sp=T.nodes.new('ShaderNodeSeparateColor'); L(mk.outputs[0],sp.inputs[0])
        s=T.nodes.new('ShaderNodeShaderToRGB'); L(b.outputs[0],s.inputs[0]); bw=T.nodes.new('ShaderNodeRGBToBW'); L(s.outputs[0],bw.inputs[0])
        r=T.nodes.new('ShaderNodeValToRGB'); r.color_ramp.interpolation='CONSTANT'; st=RAMP.get(m.get('kind'),((0,.40),(.36,.68),(.5,1.0))); e=r.color_ramp.elements
        while len(e)<len(st): e.new(.5)
        for i,(p,v) in enumerate(st): e[i].position=p*.55; e[i].color=(v*(1 if v>.7 else .86),v*(1 if v>.7 else .80),v,1)
        L(bw.outputs[0],r.inputs[0]); mul=T.nodes.new('ShaderNodeVectorMath'); mul.operation='MULTIPLY'; L(r.outputs[0],mul.inputs[0])
        if base: L(base,mul.inputs[1])
        else: mul.inputs[1].default_value=b.inputs['Base Color'].default_value[:3]
        ik=T.nodes.new('ShaderNodeMix'); ik.data_type='RGBA'; L(sp.outputs[1],ik.inputs[0]); L(mul.outputs[0],ik.inputs[6]); ik.inputs[7].default_value=(.02,.008,.012,1); em=T.nodes.new('ShaderNodeEmission'); L(ik.outputs[2],em.inputs[0]); L(em.outputs[0],out.inputs[0])
        for i,n in enumerate((sp,s,bw,r,mul,ik,em)): n.location=(300+i*190,-200); n.label=n.label or 'Toon look'
        out.location=(300+7*190,-200)
