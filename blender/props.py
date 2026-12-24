"""Stage pieces and spirit animals -> assets/props.glb (each object is a separate named node)."""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from kit import *
import kit
class Props(Char):
    def finish(s,groups):
        objs=[]
        for name,parts in groups.items():
            for o in bpy.context.selected_objects: o.select_set(False)
            s.parts=parts; vs=[];fs=[];o0=0
            for ob in parts:
                me=ob.data; vs+=[v.co[:] for v in me.vertices]; fs+=[tuple(i+o0 for i in q.vertices) for q in me.polygons]; o0+=len(me.vertices)
            bvh=BVHTree.FromPolygons(vs,fs); rng=np.random.default_rng(1); R=[Vector(r).normalized() for r in rng.normal(size=(14,3))]; big=max(np.ptp(np.array(vs),0))*.16
            for ob in parts:
                me=ob.data; col=me.color_attributes.new('Col','BYTE_COLOR','POINT'); vals=np.ones((len(me.vertices),4),np.float32)
                for i,v in enumerate(me.vertices):
                    h=0
                    for r in R:
                        d=r if r.dot(v.normal)>0 else -r; q=bvh.ray_cast(v.co+v.normal*.01,d,big)
                        if q[0] is not None: h+=1-q[3]/big
                    vals[i,:3]=max(.25,1-1.4*h/len(R))
                col.data.foreach_set('color',vals.ravel()); me.color_attributes.active_color=col; ob.select_set(True)
            bpy.context.view_layer.objects.active=parts[0]; bpy.ops.object.join(); q=bpy.context.view_layer.objects.active; q.name=name; q.vertex_groups.clear(); objs.append(q)
        return objs
c=Props('props'); c.bone('b',(0,0,0),(0,0,1)); G={}
def grp(n): c.parts=[]; G[n]=c.parts
M=c.mat
M('spirit',(.75,.92,1.)); M('wood',hexc('#a8562a')); M('white',hexc('#f3ede0')); M('rope',hexc('#a9854f')); M('gold',hexc('#e0a83c'),gloss=.8); M('stone',hexc('#8d8078')); M('stone2',hexc('#a89a8c')); M('blue',hexc('#1f74c9')); M('red',hexc('#c62f2a')); M('hair',hexc('#1a1416')); M('yellow',hexc('#f0c23a')); M('steel',hexc('#c9d3dc'),gloss=.9); M('brown',hexc('#6b3d24')); M('green',hexc('#2c9a5b')); M('skin',hexc('#c98c62')); M('body',hexc('#ffffff')); M('feather',hexc('#5f4028')); M('cream',hexc('#e9dcc0'))
# --- running wolf (forward = -Y)
def leg(b,x,y,z,k1,k2,r): b.add(cap((x,y,z),k1,r,r*.62),.05).add(cap(k1,k2,r*.6,r*.34),.02).add(cap(k2,(k2[0],k2[1]-.07,k2[2]-.02),r*.4,r*.3),.02)
grp('wolf'); b=S(); b.add(ell((0,-.28,.62),(.15,.26,.19))).add(ell((0,.18,.62),(.12,.28,.145)),.1).add(cap((0,-.45,.70),(0,-.72,.84),.125,.095),.08).add(ell((0,-.80,.88),(.09,.12,.085)),.05).add(cap((0,-.88,.86),(0,-1.05,.82),.05,.03),.03).add(cap((0,-.88,.81),(0,-1.0,.755),.032,.018),.01)
b.mir(lambda s:cap((s*.055,-.76,.95),(s*.075,-.70,1.07),.034,.006),.015).add(cap((0,.42,.66),(0,.72,.74),.05,.075),.06).add(cap((0,.72,.74),(0,.98,.68),.075,.01),.05)
leg(b,.08,-.36,.55,(.09,-.66,.42),(.09,-.95,.30),.075); leg(b,-.08,-.34,.55,(-.09,-.52,.32),(-.09,-.74,.12),.075); leg(b,.08,.32,.58,(.09,.50,.40),(.09,.82,.24),.09); leg(b,-.08,.30,.56,(-.09,.40,.32),(-.09,.62,.08),.09)
for i in range(9): b.add(cap((.0,-.62+i*.11,.80-.012*i),(.03*(-1)**i,-.50+i*.11,.92-.02*i),.05,.006),.03)
c.part('w',sculpt(b,(-.25,-1.15,-.02),(.25,1.05,1.12),.014),'spirit','b',tris=6000,smooth=1)
# --- horse in gallop, with rider
grp('horse'); b=S(); b.add(ell((0,-.40,1.18),(.24,.42,.29))).add(ell((0,.38,1.18),(.25,.42,.28)),.15).add(cap((0,-.72,1.32),(0,-1.08,1.72),.19,.115),.1).add(cap((0,-1.06,1.76),(0,-1.42,1.52),.115,.062),.05).mir(lambda s:cap((s*.055,-1.06,1.86),(s*.065,-1.05,1.98),.028,.006),.02)
leg(b,.14,-.62,1.0,(.15,-1.02,.92),(.15,-1.12,.56),.11); leg(b,-.14,-.60,1.0,(-.15,-1.08,.74),(-.15,-1.45,.56),.11); leg(b,.15,.62,1.05,(.16,.86,.70),(.16,1.28,.44),.14); leg(b,-.15,.58,1.05,(-.16,.66,.62),(-.16,1.02,.22),.14)
for i in range(9): t=i/8; b.add(cap((0,-1.10+t*.52,1.84-t*.36),(.04*(-1)**i,-.86+t*.55,1.96-t*.34),.05,.008),.03)
b.add(cap((0,.76,1.28),(0,1.15,1.30),.07,.10),.06).add(cap((0,1.15,1.30),(0,1.55,1.08),.10,.01),.05)
b.add(cap((0,-.02,1.45),(0,-.10,1.95),.16,.17),.05).add(ell((0,-.16,2.20),(.095,.11,.12)),.03).add(cap((0,-.15,2.28),(0,-.14,2.50),.07,.004),.02).mir(lambda s:cap((s*.16,-.02,1.45),(s*.27,-.25,1.05),.09,.06),.04).add(cap((.17,-.12,1.92),(.22,-.45,1.72),.065,.045),.03).add(cap((-.17,-.12,1.92),(-.28,-.48,2.02),.065,.045),.03).add(cap((-.28,-.40,2.0),(-.28,-1.9,2.12),.02,.014),.01).add(cap((-.28,-1.88,2.12),(-.28,-2.12,2.14),.05,.003),.01)
c.part('h',sculpt(b,(-.45,-2.18,.1),(.45,1.62,2.56),.024),'spirit','b',tris=9000,smooth=1)
# --- standing horse (Mongol pony)
grp('pony'); b=S(); b.add(ell((0,-.34,.98),(.22,.36,.26))).add(ell((0,.34,.98),(.23,.38,.26)),.15).add(cap((0,-.6,1.12),(0,-.94,1.48),.17,.105),.1).add(cap((0,-.92,1.50),(0,-1.18,1.18),.105,.06),.05).mir(lambda s:cap((s*.05,-.90,1.6),(s*.06,-.9,1.71),.026,.006),.02)
for s in(1,-1):
    for y in(-.5,.55): b.add(cap((s*.13,y,.9),(s*.13,y+(.03 if y>0 else 0),.45),.1,.055),.06).add(cap((s*.13,y+(.03 if y>0 else 0),.45),(s*.13,y,.03),.05,.045),.02)
c.part('h',sculpt(b,(-.35,-1.32,-.03),(.35,.85,1.78),.022),'brown','b',tris=3500,smooth=1)
m=S(); [m.add(cap((0,-.95+i*.045,1.62-i*.035),(.06*(-1)**i,-.86+i*.05,1.42-i*.03),.05,.02),.02) for i in range(9)]; m.add(cap((0,.72,1.12),(0,.86,.5),.06,.05),.04); c.part('m',sculpt(m,(-.2,-1.1,.35),(.2,1.0,1.78),.018),'hair','b',tris=1200)
c.part('sad',loft([((0,-.18,.0),.1,.1),((0,.18,0),.1,.1)],8),'red','b'); q=c.parts[-1]; q.scale=(2.55,1,2.9); q.location=(0,0,.98); bpy.context.view_layer.update(); q.data.transform(q.matrix_world); q.matrix_world=Matrix()
# --- falcon: body + two wings
grp('falcon_body'); b=S().add(ell((0,0,0),(.055,.17,.055))).add(ell((0,-.17,.02),(.04,.05,.042)),.03).add(cap((0,-.21,.015),(0,-.245,-.005),.016,.004),.01).add(box((0,.24,.0),(.05,.11,.006),.005),.03); c.part('f',sculpt(b,(-.1,-.27,-.09),(.1,.38,.09),.007),'feather','b',tris=1400,smooth=1)
c.part('bk',sculpt(S().add(cap((0,-.21,.015),(0,-.25,-.008),.017,.004)),(-.03,-.27,-.03),(.03,-.18,.05),.004),'yellow','b',tris=150)
for s,n in((1,'L'),(-1,'R')):
    grp('falcon_wing'+n); V=[];F=[];pts=[(0,-.09),(.16,-.15),(.34,-.13),(.60,.0)]; tr=[(0,.09),(.14,.12),(.30,.17),(.44,.16),(.60,.02)]
    top=curve([(x,y,0) for x,y in pts],10); bot=curve([(x,y,0) for x,y in tr],10); V=[p+A(0,0,.012) for p in top]+[p for p in bot]+[p-A(0,0,.008) for p in top]; F=[(i,i+1,12+i,11+i) for i in range(10)]+[(22+i+1,22+i,11+i,12+i) for i in range(10)]
    V=np.array(V)*np.array((s,1,1)); F=F if s<0 else [tuple(reversed(f)) for f in F]; c.part('w',(V,F),'feather','b',flat=True)
# --- arrow
grp('arrow'); c.part('s',tube([(0,.45,0),(0,-.42,0)],.009,6),'cream','b'); c.part('t',tube([(0,-.40,0),(0,-.56,0)],lambda t:.028*(1-t)+.001,6),'steel','b'); 
for a in(0,120,240): c.part('fl',ribbon([(0,.45,0),(0,.28,0)],.075,.004,side=(math.cos(math.radians(a)),0,math.sin(math.radians(a)))),'red','b')
# --- ger
p=Paint('ger_wall',2048,512,'#f3ede0'); p.rect(0,.80,1,.2,'#1f5fb0'); [p.ugalz((i+.5)/18,.86,.06,.28,'#f3ede0',6) for i in range(18)]; p.rect(0,.785,1,.02,'#c62f2a')
for y in(.28,.55): p.rect(0,y,1,.022,'#8a6a3a')
M('gwall',tex=p.save()); p=Paint('ger_roof',2048,512,'#f6f1e6')
for i in range(12): p.line([(i/12,0),(i/12,1)],5,'#b89a66'); p.ulzii((i+.5)/12,.35,.16,.22,'#1f5fb0',7)
p.rect(0,0,1,.05,'#1f5fb0'); M('groof',tex=p.save()); p=Paint('ger_door',512,1024,'#d8601c'); 
for x in(.05,.52): p.rect(x,.05,.43,.9,'#e8782a'); p.ulzii(x+.215,.66,.13,1.4,'#f6d24a',12); p.ugalz(x+.215,.28,.1,1.2,'#1f74c9',12); p.line([(x,.05),(x+.43,.05),(x+.43,.95),(x,.95)],10,'#1f74c9',close=True)
M('gdoor',tex=p.save())
grp('ger'); c.part('w',loft([((0,0,0),3,3),((0,0,1.55),3,3)],48),'gwall','b'); c.part('r',loft([((0,0,1.5),3.12,3.12),((0,0,1.62),3.08,3.08),((0,0,2.75),.75,.75)],48),'groof','b'); c.part('to',loft([((0,0,2.7),.78,.78),((0,0,2.84),.74,.74),((0,0,2.92),.3,.3)],24,closed=(False,True)),'wood','b')
V=np.array([(-.52,-3.12,.05),(.52,-3.12,.05),(.52,-3.12,1.5),(-.52,-3.12,1.5)]); c.part('d',(V,[(0,1,2,3)],np.array([(0,0),(1,0),(1,1),(0,1)])),'gdoor','b'); c.part('df',tube([(-.58,-3.1,0),(-.58,-3.1,1.56),(.58,-3.1,1.56),(.58,-3.1,0)],.07,6),'blue','b'); c.part('ch',tube([(.4,.2,2.7),(.4,.2,3.5)],.09,10),'stone','b')
# --- ovoo: cairn, poles, khadag
grp('ovoo'); rng=np.random.default_rng(7)
for i in range(120):
    t=rng.random()**.8; a=rng.random()*6.283; r=(1-t)*1.55+.12; q=np.array((math.cos(a)*r,math.sin(a)*r,t*1.7)); s_=.16+.17*rng.random()*(1.2-t*.6)
    n=rng.normal(size=(26,3)); n/=np.linalg.norm(n,axis=1)[:,None]; import bmesh
    bm=bmesh.new(); [bm.verts.new(q+v*np.array((1,.9,.68))*s_*(.85+.3*rng.random())) for v in n]; g=bmesh.ops.convex_hull(bm,input=bm.verts); me=bpy.data.meshes.new('x'); bm.to_mesh(me); V=[v.co[:] for v in me.vertices]; F=[tuple(f.vertices) for f in me.polygons]; bm.free(); c.part('st',(V,F),'stone' if i%3 else 'stone2','b',flat=True)
c.part('pole',tube([(0,0,1.2),(0,0,3.7)],.05,8),'wood','b')
for i in range(6): a=i/6*6.283; c.part('br',tube([(.15*math.cos(a),.15*math.sin(a),1.4),(.55*math.cos(a),.55*math.sin(a),2.9+.3*(i%2))],.022,6),'brown','b')
cols=['blue','blue','white','yellow','blue','green','red']
for i in range(26):
    a=i*2.4; h0=1.6+(i%9)*.23; r0=.08; L=.5+.35*(i%3); P=curve([(r0*math.cos(a),r0*math.sin(a),h0),(.34*math.cos(a)+.1,.34*math.sin(a),h0-.12),(.42*math.cos(a)+.3,.42*math.sin(a),h0-.12-L*.6),(.40*math.cos(a)+.5,.4*math.sin(a),h0-.1-L)],8); c.part('kh',ribbon(P,.13,.01,side=(-math.sin(a),math.cos(a),0)),cols[i%7],'b')
# --- white spirit banner (tug)
def tug(name,hm):
    grp(name); c.part('p',tube([(0,0,0),(0,0,3.35)],.035,8),'wood','b'); c.part('d',loft([((0,0,3.08),.05,.05),((0,0,3.12),.26,.26),((0,0,3.17),.26,.26),((0,0,3.22),.05,.05)],24),'gold','b')
    b=S(); [b.add(cap((math.cos(a)*.2,math.sin(a)*.2,3.1),(math.cos(a)*.25,math.sin(a)*.25,2.15+.1*math.cos(a*5)),.055,.02),.03) for a in np.linspace(0,6.283,17)[:-1]]; c.part('hr',sculpt(b,(-.36,-.36,1.98),(.36,.36,3.2),.02),hm,'b',tris=2200)
    c.part('sp',tube([(0,0,3.3),(0,0,3.85)],lambda t:.05*math.sin(.3+t*2.8)+.004,8),'steel','b'); [c.part('sd',tube(curve([(0,0,3.4),(s*.15,0,3.45),(s*.17,0,3.66)],8),lambda t:.022*(1-t)+.004,8),'steel','b') for s in(1,-1)]
tug('tug_white','white'); tug('tug_black','hair')
# --- spectators
hats=['red','blue','yellow','green']; 
for i,(d,h) in enumerate((('red','blue'),('blue','gold'),('green','red'),('brown','hair'),('yellow','brown'))):
    grp(f'fan{i}'); b=S().add(cap((0,0,.5),(0,0,1.3),.2,.17)).mir(lambda s:cap((s*.17,0,1.32),(s*.27,-.05,.85),.075,.055),.03); c.part('b',sculpt(b,(-.4,-.3,.25),(.4,.3,1.55),.03),d,'b',tris=500,smooth=1); c.part('s',loft([((0,0,.05),.3,.26),((0,0,.75),.2,.18)],14),d,'b'); c.part('sa',loft([((0,0,.82),.215,.2),((0,0,.95),.215,.2)],14),'yellow' if d!='yellow' else 'blue','b')
    c.part('h',sculpt(S().add(ell((0,0,1.60),(.1,.11,.125))),(-.14,-.15,1.44),(.14,.15,1.76),.025),'skin','b',tris=200); [c.part('ey',sculpt(S().add(ell((sx*.038,-.104,1.605),(.016,.012,.01 if sx else .01))),(sx*.038-.03,-.13,1.57),(sx*.038+.03,-.08,1.64),.006),'hair','b',tris=60) for sx in(1,-1)]; c.part('mo',tube([(-.03,-.1,1.545),(0,-.109,1.535),(.03,-.1,1.545)],.006,5),'red','b'); c.part('hr',sculpt(S().add(ell((0,.03,1.62),(.108,.108,.12))).keep(plane((0,-1,0),.01),.01),(-.14,-.05,1.46),(.14,.16,1.76),.02),'hair','b',tris=160); c.part('bt',loft([((0,0,0),.2,.2),((0,0,.07),.2,.2)],10),'hair','b')
    c.part('ht',loft([((0,0,1.67),.15,.16),((0,0,1.71),.13,.14),((0,0,1.86),.015,.015)],14,closed=(False,True)),h,'b')
# --- Dolgor's ger, seen from inside (north wall is at +Y)
p=Paint('home_wall',2048,512,'#e8d8b6'); 
for i in range(40): x=i/40; p.line([(x,0),(x+.10,.86)],9,'#b8672e'); p.line([(x+.10,0),(x,.86)],9,'#c4743a')
p.rect(0,.84,1,.16,'#1f5fb0'); [p.ugalz((i+.5)/16,.89,.05,.3,'#f3ede0',6) for i in range(16)]; p.rect(0,.825,1,.018,'#e0a83c')
M('hwall',tex=p.save(),outline=0); p=Paint('home_roof',2048,512,'#efe2c4')
for i in range(44): p.rect(i/44,0,.0085,1,'#c9551f'); p.rect(i/44+.0012,.04,.0060,.12,'#1f74c9'); p.rect(i/44+.0012,.09,.006,.02,'#f0c23a')
M('hroof',tex=p.save(),outline=0)
p=Paint('home_rug',1024,1024,'#8d2a2a'); p.blob(.5,.5,.5,.5,'#8d2a2a')
for r,cc in((.49,'#3a1420'),(.455,'#d8a640'),(.44,'#8d2a2a'),(.33,'#1f4f8a'),(.315,'#d8a640'),(.30,'#7a2030')): p.blob(.5,.5,r,r,cc)
for i in range(16): a=i/16*6.283; p.ugalz(.5+.385*math.cos(a),.5+.385*math.sin(a),.035,1,'#e8c870',7)
p.ulzii(.5,.5,.24,1,'#e8c870',14); M('hrug',tex=p.save(),outline=0); M('floor',hexc('#6f4a2f'),outline=0)
p=Paint('home_chest',1024,512,'#d8601c'); 
for i in range(3): p.rect(.03+i*.325,.1,.29,.8,'#e8782a'); p.line([(.03+i*.325,.1),(.32+i*.325,.1),(.32+i*.325,.9),(.03+i*.325,.9)],9,'#1f74c9',close=True); p.ulzii(.175+i*.325,.55,.24,.5,'#f6d24a',10); p.ugalz(.175+i*.325,.24,.09,.45,'#2c9a5b',9)
M('hchest',tex=p.save()); M('iron',hexc('#33302f'),gloss=.5); M('glow',(1,.55,.18),emit=2.2,outline=0); M('blanket',hexc('#2f6f8f')); M('pillow',hexc('#c9414a')); M('lwood',hexc('#c98a4b')); M('sky2',(.36,.46,.62),outline=0)
def quad(n,a,b,d,e,m): c.part(n,(np.array([a,b,d,e],float),[(0,1,2,3)],np.array([(0,0),(1,0),(1,1),(0,1)])),m,'b')
def bx(n,x0,x1,y0,y1,z0,z1,m): c.part(n,sculpt(S().add(box(((x0+x1)/2,(y0+y1)/2,(z0+z1)/2),((x1-x0)/2,(y1-y0)/2,(z1-z0)/2),.02)),(x0-.05,y0-.05,z0-.05),(x1+.05,y1+.05,z1+.05),.035),m,'b',tris=300,flat=True)
grp('home'); c.part('w',loft([((0,0,0),3.1,3.1),((0,0,1.55),3.1,3.1)],64,lip=0,urep=3),'hwall','b'); c.part('r',loft([((0,0,1.52),3.1,3.1),((0,0,2.75),.8,.8)],64,lip=0,urep=2),'hroof','b')
c.part('to',tube([(math.cos(a)*.8,math.sin(a)*.8,2.75) for a in np.linspace(0,6.283,33)],.06,8),'wood','b'); [c.part('sp',tube([(math.cos(a)*.8,math.sin(a)*.8,2.75),(0,0,2.95)],.028,6),'wood','b') for a in np.linspace(0,6.283,9)[:-1]]; c.part('sk',loft([((0,0,2.98),.82,.82),((0,0,3.0),.82,.82)],24,closed=(True,True),lip=0),'sky2','b')
V=[(0,0,.0)]+[(math.cos(a)*3.1,math.sin(a)*3.1,.0) for a in np.linspace(0,6.283,41)[:-1]]; c.part('fl',(np.array(V),[(0,i+1,(i+1)%40+1) for i in range(40)]),'floor','b')
V=[(0,.2,.012)]+[(math.cos(a)*2.0,.2+math.sin(a)*2.0,.012) for a in np.linspace(0,6.283,49)[:-1]]; U=[(.5,.5)]+[(.5+.5*math.cos(a),.5+.5*math.sin(a)) for a in np.linspace(0,6.283,49)[:-1]]; c.part('rug',(np.array(V),[(0,i+1,(i+1)%48+1) for i in range(48)],np.array(U)),'hrug','b')
bx('ch',-1.0,.2,2.25,2.7,.0,.62,'lwood'); quad('chf',(-1.0,2.195,.02),(.2,2.195,.02),(.2,2.195,.62),(-1.0,2.195,.62),'hchest'); bx('mir',-.75,-.05,2.55,2.62,.64,1.02,'gold'); quad('mg',(-.70,2.50,.68),(-.10,2.50,.68),(-.10,2.50,.98),(-.70,2.50,.98),'sky2')
bx('bed',1.25,2.35,.7,2.3,.0,.38,'wood'); bx('bl',1.22,2.38,.66,2.32,.36,.50,'blanket'); bx('pi',1.4,2.2,1.95,2.3,.48,.66,'pillow'); bx('bed2',-2.45,-1.45,.6,2.0,.0,.38,'wood'); bx('bl2',-2.48,-1.42,.56,2.02,.36,.48,'pillow')
bx('st',-.34,.34,-.02,.62,.14,.62,'iron'); [c.part('lg',tube([(x,y,0),(x,y,.16)],.03,6),'iron','b') for x in(-.26,.26) for y in(.08,.52)]; c.part('pp',tube([(0,.42,.6),(0,.42,2.95)],.07,10),'iron','b'); quad('gl',(-.17,-.075,.24),(.17,-.075,.24),(.17,-.075,.46),(-.17,-.075,.46),'glow'); c.part('pot',loft([((0,.12,.62),.12,.12),((0,.12,.68),.17,.17),((0,.12,.74),.165,.165),((0,.12,.79),.05,.05)],20,closed=(True,True)),'iron','b')
for x in(-.92,.72): c.part('bg',tube([(x,-.6+.0,.2),(x,-.6,.2)],.0,3) if 0 else tube([(x,2.62,1.05),(x,2.62,1.5)],.02,6),'gold','b')
grp('stool'); bx('s',-.2,.2,-.17,.17,.33,.39,'wood'); [c.part('l',tube([(x,y,0),(x*.85,y*.85,.34)],.024,6),'wood','b') for x in(-.16,.16) for y in(-.13,.13)]
# --- the fiddle
grp('fiddle'); b=S().add(box((0,0,.17),(.15,.045,.16),.03)); b.cut(plane((1,0,.22),-.105),.01).cut(plane((-1,0,.22),-.105),.01); c.part('bd',sculpt(b,(-.2,-.08,-.02),(.2,.08,.36),.012),'lwood','b',tris=700,smooth=1); c.part('nk',tube([(0,.0,.3),(0,0,.92)],.021,8),'brown','b')
hh=S().add(cap((0,.0,.90),(0,-.01,1.0),.03,.028)).add(cap((0,-.01,1.0),(0,-.095,.965),.028,.014),.02).mir(lambda s:cap((s*.014,.008,1.015),(s*.018,.012,1.055),.009,.002),.005); c.part('hh',sculpt(hh,(-.06,-.13,.86),(.06,.06,1.08),.007),'green','b',tris=700,smooth=1); c.part('mn',sculpt(S().add(cap((0,.02,1.03),(0,.035,.88),.014,.02)),(-.04,-.01,.84),(.04,.08,1.06),.007),'hair','b',tris=200)
for s in(1,-1): c.part('pg',tube([(0,0,.86),(s*.10,0,.875)],.009,6),'brown','b'); c.part('str',tube([(s*.012,-.035,.88),(s*.02,-.062,.22),(s*.012,-.05,.04)],.0045,5),'white','b')
c.part('br',tube([(-.05,-.055,.20),(.05,-.055,.20)],.009,6),'brown','b')
# --- riderless galloping horse for Salkhi's herd
grp('mount'); b=S(); b.add(ell((0,-.40,1.18),(.23,.42,.28))).add(ell((0,.38,1.18),(.24,.42,.27)),.15).add(cap((0,-.72,1.30),(0,-1.12,1.66),.18,.11),.1).add(cap((0,-1.10,1.70),(0,-1.46,1.46),.11,.06),.05).mir(lambda s:cap((s*.05,-1.10,1.80),(s*.06,-1.07,1.92),.028,.006),.02)
leg(b,.14,-.62,1.0,(.15,-1.02,.92),(.15,-1.12,.56),.11); leg(b,-.14,-.60,1.0,(-.15,-1.08,.74),(-.15,-1.45,.56),.11); leg(b,.15,.62,1.05,(.16,.86,.70),(.16,1.28,.44),.14); leg(b,-.15,.58,1.05,(-.16,.66,.62),(-.16,1.02,.22),.14)
for i in range(9): t=i/8; b.add(cap((0,-1.12+t*.52,1.80-t*.36),(.04*(-1)**i,-.80+t*.55,1.98-t*.34),.05,.008),.03)
b.add(cap((0,.76,1.28),(0,1.15,1.30),.07,.10),.06).add(cap((0,1.15,1.30),(0,1.62,1.08),.10,.01),.05); c.part('h',sculpt(b,(-.45,-1.7,.1),(.45,1.72,2.1),.024),'spirit','b',tris=6000,smooth=1)
objs=c.finish(G)
for o in list(bpy.data.objects): o.hide_set(False)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE,'props.blend'),compress=True); export_glb(os.path.join(HERE,'..','glb_raw','props.glb'),anim=False); print('props ok',len(objs), sum(len(o.data.polygons) for o in objs))
