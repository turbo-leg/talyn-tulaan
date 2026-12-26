# writes words in the upright script as pen strokes: shape with HarfBuzz, take the middle of every stroke, go over it with a broad nib, trace the edge
import uharfbuzz as hb,numpy as np,json,cv2,potrace,sys
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.freetypePen import FreeTypePen
from skimage.morphology import skeletonize
W={
 'title1':('Талын','ᠲᠠᠯ᠎ᠠ ᠶᠢᠨ'),'title2':('Тулаан','ᠲᠤᠯᠤᠭᠠᠨ'),
 'suren':('Сүрэн','ᠰᠦᠷᠦᠨ'),'khuder':('Хүдэр','ᠬᠦᠳᠡᠷ'),'nomin':('Номин','ᠨᠣᠮᠢᠨ'),'tomor':('Төмөр','ᠲᠡᠮᠦᠷ'),'tselmeg':('Цэлмэг','ᠴᠡᠯᠮᠡᠭ'),
 'salkhi':('Салхи','ᠰᠠᠯᠬᠢ'),'erkhem':('Эрхэм','ᠡᠷᠬᠢᠮ'),'zairan':('Зайран','ᠵᠠᠶᠢᠷᠠᠩ'),'mangas':('Мангас','ᠮᠠᠩᠭᠤᠰ'),'dolgor':('Долгор','ᠳᠣᠯᠭᠣᠷ'),
 'khaan':('Чингис хаан','ᠴᠢᠩᠭᠢᠰ ᠬᠠᠭᠠᠨ'),
 'rec1':('Есөн туг.','ᠶᠢᠰᠦᠨ ᠲᠤᠭ᠃'),'rec2':('Салхитай.','ᠰᠠᠯᠬᠢᠲᠠᠢ᠃'),'rec3':('Бүгд бүрэн.','ᠪᠦᠭᠦᠳᠡ ᠪᠦᠷᠢᠨ᠃')}
FONT='noto.ttf'
def shape(t):
    f=hb.Font(hb.Face(open(FONT,'rb').read())); b=hb.Buffer(); b.add_str(t.replace(' ','\u202f' if 'ᠶᠢᠨ' in t else ' ')); b.guess_segment_properties(); b.direction='ltr'; hb.shape(f,b); return b.glyph_infos,b.glyph_positions
def raster(t,px=560):
    tt=TTFont(FONT); gs=tt.getGlyphSet(); order=tt.getGlyphOrder(); I,P=shape(t); upm=tt['head'].unitsPerEm; k=px/upm
    from fontTools.pens.transformPen import TransformPen
    pen=FreeTypePen(gs); x=0; miss=0
    for i,p in zip(I,P):
        miss+=i.codepoint==0; gs[order[i.codepoint]].draw(TransformPen(pen,(k,0,0,k,(x+p.x_offset)*k+80,p.y_offset*k+400))); x+=p.x_advance
    a=pen.array(width=int(x*k)+160,height=1100); return (np.array(a)>.5).astype(np.uint8),miss
SP=462
def nib(L=58,w=13,ang=38):
    n=L+9; m=np.zeros((n,n),np.uint8); cv2.ellipse(m,(n//2,n//2),(L//2,w//2),ang,0,360,1,-1); return m
def word(t):
    a,miss=raster(t); a=cv2.rotate(a,cv2.ROTATE_90_CLOCKWISE) # upright
    sk=skeletonize(a>0).astype(np.uint8); d=cv2.distanceTransform(a,cv2.DIST_L2,5)
    b=cv2.dilate(sk,nib()); b=np.maximum(b,cv2.dilate(sk,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(15,15))))
    g=cv2.GaussianBlur(b.astype(np.float32)*255,(0,0),4.2); b=(g>122)
    ys,xs=np.where(b); y0,x0=ys.min()-4,xs.min()-4; b=b[y0:ys.max()+5,x0:xs.max()+5]; h,w=b.shape
    pl=potrace.Bitmap(~b).trace(turdsize=20,alphamax=1.1,opttolerance=.6); s=.25; f=lambda p:f'{p.x*s:.1f} {p.y*s:.1f}'
    D=''
    for c in pl:
        D+='M'+f(c.start_point)
        for q in c.segments: D+=('L'+f(q.c)+'L'+f(q.end_point)) if q.is_corner else 'C'+f(q.c1)+' '+f(q.c2)+' '+f(q.end_point)
        D+='Z'
    # where the spine is: words hang on one line
    sp=a.shape[1]-SP-x0; return dict(d=D,w=round(w*s,1),h=round(h*s,1),s=round(sp*s,1)),miss,b
if __name__=='__main__':
    TTFont('/tmp/bichig/package/files/noto-sans-mongolian-mongolian-400-normal.woff2').save(FONT) if True else 0
    f=TTFont(FONT); f.flavor=None; f.save(FONT)
    out={}
    for k,(c,t) in W.items():
        o,m,b=word(t); out[k]=o; print(k,c,t,'missing',m,o['w'],o['h'],len(o['d']))
    json.dump(out,open('bichig.json','w'))
