from g2 import *
from PIL import Image; import io
errs=[]
def shot(pg,n=1,sz=(640,360)):
    pg.evaluate('n=>{for(let i=0;i<n;i++){TT.tickCut?.(1/60);if(TT.G.screen!=="hud")TT.view.idleActors(1/60);TT.view.camera(1/60);TT.view.stage.update(1/60,0)}TT.view.render(1/60)}',n); return Image.open(io.BytesIO(pg.screenshot(type='jpeg',quality=86))).resize(sz)
