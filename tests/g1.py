from pw import *; import glob
FN=DEPS+'/@fontsource-variable/'
def fonts(pg):
    css=''
    for fam,d in(('Sofia Sans Extra Condensed','sofia-sans-extra-condensed'),('Sofia Sans Semi Condensed','sofia-sans-semi-condensed')):
        for sub,rng in(('cyrillic-ext','U+0460-052F'),('cyrillic','U+0301,U+0400-045F'),('latin','U+0000-00FF,U+2000-206F')):
            for st in('normal','italic'):
                fs=glob.glob(f'{FN}{d}/files/{d}-{sub}-wght-{st}.woff2')
                if fs: css+=f"@font-face{{font-family:'{fam}';font-weight:1 1000;font-style:{st};unicode-range:{rng};src:url(data:font/woff2;base64,{base64.b64encode(open(fs[0],'rb').read()).decode()})}}"
    pg.add_style_tag(content=css); pg.evaluate('document.fonts.ready')
def game(p,w=1280,h=720,**k):
    b,pg=open_page(p,'index.html',w,h,**k); fonts(pg); pg.wait_for_function('window.TT&&TT.G.screen==="title"',timeout=120000); pg.evaluate('TT.G.auto=1;TT.view.locked=1'); return b,pg
def snap(pg,f,n=1): # settle the camera, render, screenshot
    pg.evaluate('n=>{for(let i=0;i<n;i++){if(TT.G.screen!=="hud")TT.view.idleActors(1/60);TT.view.camera(1/60)}TT.view.render(1/60)}',n); pg.screenshot(path=f,type='jpeg',quality=88)
if __name__=='__main__':
    with sync_playwright() as p:
        b,pg=game(p); snap(pg,'out/t.jpg',60); pg.evaluate("TT.G.mode='cpu';TT.G.turn=0;TT.select()"); snap(pg,'out/s.jpg',70)
        pg.evaluate("TT.G.demo=1;TT.G.p=['khuder','nomin'];TT.G.stage='naadam';TT.fight();for(let i=0;i<210;i++)TT.tick()"); snap(pg,'out/f1.jpg',30); b.close()
