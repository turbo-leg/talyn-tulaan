import b as B,numpy as np,cv2
from fontTools.ttLib import TTFont
from PIL import Image,ImageDraw,ImageFont
# the word: clean strokes thinned, then gone over with a broad nib held at a slant
a,_=B.raster('ᠲᠩᠷᠢ',px=900); a=cv2.rotate(a,cv2.ROTATE_90_CLOCKWISE); a=cv2.copyMakeBorder(a,80,80,80,80,cv2.BORDER_CONSTANT)
d=cv2.distanceTransform(a,cv2.DIST_L2,5); w=np.percentile(d[d>0],97); print('half stroke',w)
thin=(d>w*.62).astype('u1')
n=int(w*2.1)|1; nib=np.zeros((n*2+1,)*2,'u1'); cv2.ellipse(nib,(n,n),(int(w*1.12),int(w*.34)),35,0,360,1,-1)
s=cv2.dilate(thin,nib).astype('f4'); s=cv2.GaussianBlur(s,(0,0),w*.16); s=np.clip((s-.5)*5+.5,0,1)
ys,xs=np.where(s>.05); s=s[ys.min()-6:ys.max()+7,xs.min()-6:xs.max()+7]; h=1100; s=cv2.resize(s,(round(s.shape[1]*h/s.shape[0]),h),interpolation=cv2.INTER_AREA)
col=(s>.5).mean(0); spine=int(np.argmax(np.convolve(col,np.ones(9)/9,'same'))); print(s.shape,'spine',spine)
s.astype('f4').tofile('word.f32'); open('word.txt','w').write(f'{s.shape[1]} {s.shape[0]} {spine}'); cv2.imwrite('word.png',255-(s*255).astype('u1'))
# the name in Cyrillic and Latin
def font(name,sub):
    p=f'node_modules/@fontsource/{name}/files/{name}-{sub}-400-normal.woff2'; o=f'{name}-{sub}.ttf'; f=TTFont(p); f.flavor=None; f.save(o); return o
def line(dr,txt,f,cx,y,sp):
    ws=[f.getlength(c) for c in txt]; x=cx-(sum(ws)+sp*(len(txt)-1))/2
    for c,q in zip(txt,ws): dr.text((x,y),c,font=f,fill=255,anchor='ls'); x+=q+sp
def card(fc,fl,out):
    S=2; im=Image.new('L',(1920*S,1080*S)); dr=ImageDraw.Draw(im)
    line(dr,'ТЭНГЭР',ImageFont.truetype(fc,150*S),960*S,928*S,46*S); line(dr,'TENGER',ImageFont.truetype(fl,34*S),960*S,1000*S,40*S)
    a=np.asarray(im.resize((1920,1080),Image.LANCZOS)); 
    if out: (a.astype('f4')/255).tofile(out)
    return a[780:1030]
rows=[card(font(n,'cyrillic'),font(n,'latin'),'name.f32' if n=='tenor-sans' else None) for n in('forum','tenor-sans','oranienbaum')]
cv2.imwrite('names.png',np.vstack(rows))
# a meander for the ring
