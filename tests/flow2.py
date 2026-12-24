from g2 import *
with sync_playwright() as p:
    b,pg=open_page(p,'index.html',960,540); fonts(pg); pg.wait_for_function('window.TT&&TT.G.screen==="title"',timeout=120000); pg.evaluate('TT.view.locked=1;TT.view.quality=0;TT.view.size();TT.view.render=dt=>TT.view.camera(dt)')
    scr=lambda:pg.evaluate('TT.G.screen+(document.querySelector("#over").classList.contains("on")?"+sheet":"")'); line=lambda:pg.evaluate('document.querySelector("#cutS").textContent')
    k=lambda *a:[(pg.keyboard.press(x),pg.wait_for_timeout(120)) for x in a]
    print('has voice',pg.evaluate('TT.snd.hasVoice')); pg.click('[data-k=arcade]'); k('ArrowRight','Enter'); pg.wait_for_timeout(700); print(scr(),'|',line()[:70]); print('voice len',pg.evaluate('TT.cut.v.len'),pg.evaluate('TT.snd.x.state'))
    a=line(); pg.wait_for_timeout(9000); print('auto-advanced after recording:',line()!=a,'|',line()[:60]); k('Escape'); pg.wait_for_timeout(500); print('duel',scr(),pg.evaluate('TT.G.path'),'|',line()[:80]); k('Enter'); pg.wait_for_timeout(500); k('Enter'); pg.wait_for_timeout(300); print(' ',line()[:80]); k('Enter'); pg.wait_for_timeout(200); print(' ',line()[:80]); k('Escape'); print('fight',scr())
    for bout in range(4):
        pg.evaluate('()=>{const G=TT.G;G.auto=1;let n=0;const F=TT.F;F.p[0].dmgMul=6;while(F.phase!=="end"&&n++<30000){F.p[1].hp=Math.min(F.p[1].hp,40);if(F.phase==="fight"&&F.p[0].free&&F.pt%30===0){F.p[0].x=F.p[1].x-1*Math.sign(F.p[1].x-F.p[0].x||1);if(F.round===2&&F.p[0].meter<300&&F.pt<40){F.p[0].meter=300;F.start(F.p[0],"sup3")}else F.start(F.p[0],"hp")}TT.tick()}G.auto=0}'); pg.wait_for_timeout(200); print('bout',bout,scr(),pg.evaluate('TT.F.p.map(p=>p.wins)')); k('Enter'); pg.wait_for_timeout(350); print('  panel',scr()); k('Enter'); pg.wait_for_timeout(500)
        if bout<3: print('  next',scr(),pg.evaluate('TT.G.p[1]')); k('Escape'); pg.wait_for_timeout(300)
    print('ending',scr(),line()[:70]); k('Escape'); print(scr()); k('ArrowDown','ArrowDown','ArrowDown','ArrowDown','ArrowDown','Enter'); print('tales',scr()); k('ArrowDown','Enter'); pg.wait_for_timeout(500); print(scr(),line()[:60]); k('Escape'); pg.wait_for_timeout(300); print('back',scr()); b.close()
