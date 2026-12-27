# One fighter alone, from close by and from any side, in any clip: python3 tests/look.py <id> <out> "clip:frame:yaw[:height of the picture:height of its middle]" ...
#   yaw in degrees: 0 from the front, 90 from their left, 180 from behind. -> tests/out/<out>.jpg, a sheet with four pictures to a row
import sys; from st3h import *; from PIL import ImageDraw
JS='''async([id,L,foe])=>{const {Actor}=await import('/js/view.js');const V=TT.view,THREE=await import('three');const out=[];TT.G.auto=1;
 const sc=new THREE.Scene();sc.background=new THREE.Color('#8b93a3');sc.add(new THREE.HemisphereLight('#fff4e2','#6a6a80',1.7));const k=new THREE.DirectionalLight('#fff0d8',2.4);k.position.set(2.5,4,4);sc.add(k);
 const own=Object.create(V,{scene:{value:sc},F:{value:null},mode:{value:'select'},actors:{value:[]},speaker:{value:null,writable:true}});const a=new Actor(own,id);own.actors.push(a);sc.add(a.root);a.root.visible=true;
 const cam=new THREE.PerspectiveCamera(16,4/3,.05,60),cv=document.createElement('canvas');cv.width=640;cv.height=480;const r=V.r,g=cv.getContext('2d');
 const rt=new THREE.WebGLRenderTarget(640,480,{samples:4,colorSpace:THREE.SRGBColorSpace});
 for(const [clip,f,yaw,H,Y] of L){a.root.position.set(0,0,0);a.root.rotation.set(0,0,0);a.resetDyn=3;for(let q=8;q>=0;q--){a.play(clip,Math.max(0,f-q),1);a.physics?.(0)}a.root.updateMatrixWorld(true);
  const d=H/2/Math.tan(8*Math.PI/180),t=yaw*Math.PI/180;const c=a.bones.hips?a.bones.hips.getWorldPosition(new THREE.Vector3()):new THREE.Vector3();const y=Y<0?c.y:Y;cam.position.set(c.x+Math.sin(t)*d,y+.12*d*.3,c.z+Math.cos(t)*d);cam.lookAt(c.x,y,c.z);cam.updateMatrixWorld();
  if(a.look){a.look.smear&&(a.look.smear.value=0);a.look.flash&&(a.look.flash.value=0)}
  r.setRenderTarget(rt);r.setClearColor(0x8b93a3,1);r.clear();r.render(sc,cam);const px=new Uint8Array(640*480*4);r.readRenderTargetPixels(rt,0,0,640,480,px);r.setRenderTarget(null);
  const im=g.createImageData(640,480);for(let j=0;j<480;j++)im.data.set(px.subarray((479-j)*2560,(480-j)*2560),j*2560);for(let i=3;i<im.data.length;i+=4)im.data[i]=255;g.putImageData(im,0,0);out.push(cv.toDataURL('image/jpeg',.92))}
 return out}'''
def spec(s):
    q=s.split(':'); return [q[0],float(q[1]),float(q[2]) if len(q)>2 else 0,float(q[3]) if len(q)>3 else 2.3,float(q[4]) if len(q)>4 else 1.0]
if __name__=='__main__':
    i,out,L=sys.argv[1],sys.argv[2],sys.argv[3:]
    with sync_playwright() as p:
        b,pg=game(p,640,480); pg.on('pageerror',lambda e:print('ERR',e)); R=pg.evaluate(JS,[i,[spec(s) for s in L],None]); b.close()
    ims=[Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))) for u in R]; S=Image.new('RGB',(640*4,480*((len(ims)+3)//4)))
    for n,(im,s) in enumerate(zip(ims,L)): ImageDraw.Draw(im).text((8,6),s,fill='yellow',stroke_width=2,stroke_fill='black'); S.paste(im,(n%4*640,n//4*480))
    os.makedirs(ROOT+'/tests/out',exist_ok=True); S.save(f'{ROOT}/tests/out/{out}.jpg',quality=90); print(f'{ROOT}/tests/out/{out}.jpg')
