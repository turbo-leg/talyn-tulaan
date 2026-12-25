"""Draws the Mongolian letters that Sofia Sans lacks, out of its own O and Y, and prints the @font-face rules for index.html.
Needs: pip install fonttools brotli, and the npm packages @fontsource/sofia-sans-extra-condensed and -semi-condensed unpacked in one folder:
  python3 tools/letters.py <folder> > letters.css"""
import sys
import base64,io,glob
from fontTools.ttLib import TTFont
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.areaPen import AreaPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.basePen import BasePen
import math
class Flat(BasePen):
    def __init__(s,gs): super().__init__(gs); s.c=[]
    def _moveTo(s,p): s.c.append([p])
    def _lineTo(s,p): s.c[-1].append(p)
    def _curveToOne(s,a,b,c):
        p=s._getCurrentPoint()
        for i in range(1,13):
            t=i/12; s.c[-1].append(tuple((1-t)**3*p[k]+3*(1-t)**2*t*a[k]+3*(1-t)*t*t*b[k]+t**3*c[k] for k in(0,1)))
def cross(cs,y):
    xs=[]
    for c in cs:
        for p,q in zip(c,c[1:]+c[:1]):
            if (p[1]<=y)!=(q[1]<=y): xs.append(p[0]+(y-p[1])*(q[0]-p[0])/(q[1]-p[1]))
    return sorted(xs)
def make(src,fam,weight,italic):
    f=TTFont(src); gs=f.getGlyphSet(); cm=f.getBestCmap(); up=f['head'].unitsPerEm; H=f['hhea']
    name=lambda ch:cm[ord(ch)]
    def flat(ch): p=Flat(gs); gs[name(ch)].draw(p); return p.c
    def bounds(ch): p=BoundsPen(gs); gs[name(ch)].draw(p); return p.bounds
    xh=bounds('x')[3]; desc=bounds('p')[1]
    G={'.notdef':TTGlyphPen(None).glyph()}; W={'.notdef':(500,0)}
    def add(gn,ch,tr,adv,bar):
        T=TTGlyphPen(None); C=Cu2QuPen(T,1.0,reverse_direction=False); gs[name(ch)].draw(TransformPen(C,tr))
        if bar:
            cs=flat(ch); b=bounds(ch); mid=(b[1]+b[3])/2; xs=cross(cs,mid); assert len(xs)==4,xs
            top=cross([ [(y,x) for x,y in c] for c in cs],(xs[1]+xs[2])/2); th=(top[1]-top[0])*(.92 if len(top)==4 else .8) # thickness of the curve at the bottom
            th=min(th,(top[2]-top[1])*.42); l0,l1=xs[0],xs[1]; r0,r1=xs[2],xs[3]; sl=math.tan(math.radians(12)) if italic else 0
            a=AreaPen(gs); gs[name(ch)].draw(a)
            x0=l1-(l1-l0)*.45; x1=r0+(r1-r0)*.45; y0=mid-th/2; y1=mid+th/2; q=[(x0-sl*th/2,y0),(x0+sl*th/2,y1),(x1+sl*th/2,y1),(x1-sl*th/2,y0)] # clockwise, like an outer contour
            if a.value>0: q=q[::-1]
            C.moveTo(q[0]); [C.lineTo(p) for p in q[1:]]; C.closePath()
        G[gn]=T.glyph(); g=G[gn]; W[gn]=(round(adv),0)
    adv=lambda ch:f['hmtx'][name(ch)][0]
    add('Obar','O',(1,0,0,1,0,0),adv('O'),1); add('obar','o',(1,0,0,1,0,0),adv('o'),1)
    add('Ustraight','Y',(1,0,0,1,0,0),adv('Y'),0)
    b=bounds('Y'); sy=(xh-desc)/(b[3]-b[1]); sx=.92; k=math.tan(math.radians(12)) if italic else 0
    dy=xh-sy*b[3]; add('ustraight','Y',(sx,0,k*(sy-1)*0,sy,k*dy,dy),adv('Y')*sx,0)
    B=FontBuilder(up,isTTF=True); B.setupGlyphOrder(list(G)); B.setupCharacterMap({0x4E8:'Obar',0x4E9:'obar',0x4AE:'Ustraight',0x4AF:'ustraight'}); B.setupGlyf(G)
    gl=B.font['glyf']; B.setupHorizontalMetrics({n:(W[n][0],getattr(gl[n],'xMin',0) or 0) for n in G}); B.setupHorizontalHeader(ascent=H.ascent,descent=H.descent); 
    B.setupNameTable({'familyName':fam,'styleName':f'{weight}{"i" if italic else ""}','licenseDescription':'SIL Open Font License 1.1. Letters built from Sofia Sans.'}); o=f['OS/2']
    B.setupOS2(sTypoAscender=o.sTypoAscender,sTypoDescender=o.sTypoDescender,usWinAscent=o.usWinAscent,usWinDescent=o.usWinDescent,usWeightClass=weight); B.setupPost()
    s=io.BytesIO(); B.font.flavor='woff2'; B.font.save(s); return s.getvalue()
css=''
for fam,d,L in (('Talyn Big','extra',[(700,0),(900,0),(900,1)]),('Talyn Text','semi',[(400,0),(600,0),(800,0)])):
    for w,i in L:
        src=glob.glob(f'{sys.argv[1]}/*{d}*/package/files/*-latin-{w}-{"italic" if i else "normal"}.woff2')[0]
        b=make(src,fam,w,i); css+=f"@font-face{{font-family:'{fam}';font-weight:{w};font-style:{'italic' if i else 'normal'};unicode-range:U+04AE-04AF,U+04E8-04E9;src:url(data:font/woff2;base64,{base64.b64encode(b).decode()}) format('woff2')}}"
print(css)
