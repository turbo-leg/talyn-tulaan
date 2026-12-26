# Süren's story (js/suren_lines.js, js/suren_story.js): python3 tests/hers.py        the sheet behind "Story", then the whole story to each of the three endings
#   python3 tests/hers.py pics <en|mn> <WxH> [ids]   one picture out of the middle of every cut of her own lines: tests/out/hers_<WxH>_<lang>_<n>.jpg
from g1 import *
from PIL import Image, ImageDraw; import io, sys
errs=[]; bad=[]
def ok(n,v,x=''): print('ok  ' if v else 'FAIL',n,x if not v or x!='' else '',flush=True); v or bad.append(n)
os.makedirs(ROOT+'/tests/out',exist_ok=True)
def press(p):
    b,pg=game(p,844,390); pg.on('pageerror',lambda e:errs.append(str(e))); E=pg.evaluate; E("TT.view.render=()=>{};TT.G.auto=0")
    k=lambda x,w=110:(pg.keyboard.press(x),pg.wait_for_timeout(w)); keep=lambda s:E("s=>localStorage.setItem('tt.saga',s)",s)
    btn=lambda:E("[...document.querySelectorAll('#sheet .row button')].map(b=>b.dataset.k).join()"); hot=lambda:E("document.querySelector('#sheet .hot')?.dataset.k"); at=lambda:E("[TT.G.screen,TT.G.p.join(),TT.cut?.shots[0].say?.id,!!document.querySelector('#over.on')]")
    ok('chosen when nobody has been',E("TT.G.p.join()")=='suren,khuder' and E("TT.view.actors[0].id")=='suren')
    E("localStorage.setItem('tt.met','1');TT.title()"); ok('Story is lit',E("document.querySelector('#menu .hot').dataset.k")=='story'); k('Enter'); ok('first visit: her sheet, Begin is lit',btn()=='begin,level,other,back' and hot()=='begin',btn())
    k('Enter',400); ok('two presses and she speaks',at()[:3]==['cut','suren,','open_su_0'],at())
    E("TT.title();localStorage.removeItem('tt.saga');TT.story()"); lv=E('TT.G.level'); k('ArrowRight'); k('Enter'); ok('the difficulty steps in place',E('TT.G.level')!=lv and hot()=='level'); k('ArrowRight'); k('Enter'); s=at(); ok('someone else: the choosing screen, and not her',s[0]=='select' and s[1]=='khuder,',s)
    k('Enter'); k('Enter'); pg.wait_for_function("TT.G.screen==='cut'&&!TT.cut.busy",timeout=9000); s=at(); ok('the old way in is as it was',s[0]=='cut' and s[2]=='prologue_0' and E("TT.G.S.me")=='khuder',s)
    S='{"me":"khuder","ch":4,"got":["curd"],"met":["nomin"],"flags":{"boy":"yes"}}'
    E("TT.title()"); keep(S); E("TT.story()"); ok('saved: Continue is lit',btn()=='cont,fresh,level,other,back' and hot()=='cont',btn()); k('Enter',400); ok('and goes on as him',at()[1]=='khuder,tomor' and E('TT.G.S.ch')==4,at())
    E("TT.title()"); keep(S); E("TT.story()"); k('ArrowRight'); k('Enter'); ok('hers would be written over his: it asks',btn()=='fresh,back'); k('Escape'); ok('no',btn()[:4]=='cont' and 'khuder' in E("localStorage.getItem('tt.saga')")); k('ArrowRight'); k('Enter'); k('Enter',400); ok('yes',at()[2]=='open_su_0' and E('TT.G.S.me')=='suren',at())
    E("TT.title();TT.settings.prefs.dev=true;TT.story()"); ok('developer mode: the jump',btn()=='cont,fresh,level,other,jump,back',btn()); k('Escape'); ok('Escape closes',not at()[3] and at()[0]=='title')
    own=E("import('./js/story.js').then(m=>m.allLines().map(l=>l.id).filter(i=>/su[_-]|_su$/.test(i)&&!/^(fin|open)/.test(i)))"); E("Object.assign(TT.settings.prefs,{dev:true,skipF:true,hold:true})")
    for end in ('strike','enough','name'):
        E("TT.title();localStorage.removeItem('tt.saga');TT.G.p=['suren',null];TT.newStory()"); ids=[]; hud=0; n=0
        while n<260:
            n+=1; s=E("[TT.G.screen,document.querySelector('#over').classList.contains('on'),document.querySelector('#dev.on code')?.textContent,document.querySelectorAll('#sheet .ch button').length]"); hud+=s[0]=='hud'; s[2] and s[2] not in ids and ids.append(s[2])
            if s[0]=='title': break
            if s[1] and s[3]==3 and TURN(ids): [k('ArrowRight') for _ in range(('strike','enough','name').index(end))]
            k('Enter',70 if s[1] else 130)
        early=[i for i in ids if ids.index(i)<ids.index('saga_9_k2') and E("i=>import('./js/story.js').then(m=>/I took them\. All nine|Би тайлж авсан/.test((m.allLines().find(l=>l.id===i)||{}).en))",i)]
        ok(f'to the end: {end}',s[0]=='title' and not hud and [i for i in own if i not in ids]==[] and f'fin_{end}_su' in ids and ids[-1]=='fin_last' and not early,(len(ids),[i for i in own if i not in ids],ids[-4:]))
    b.close()
    # by finger, on a phone held upright, and by gamepad
    b,pg=game(p,390,844,has_touch=True); pg.on('pageerror',lambda e:errs.append(str(e))); E=pg.evaluate; E("TT.view.render=()=>{};TT.G.auto=0;localStorage.setItem('tt.met','1');TT.title()")
    pg.tap('#menu [data-k=story]'); pg.tap('#sheet [data-k=begin]'); pg.wait_for_function("TT.cut&&!TT.cut.busy"); ok('finger: Story, Begin, and she speaks',at()[:3]==['cut','suren,','open_su_0'],at())
    E("TT.title();localStorage.removeItem('tt.saga')"); pg.tap('#menu [data-k=story]'); pg.tap('#sheet [data-k=other]'); ok('finger: someone else',at()[:2]==['select','khuder,'],at())
    E("()=>{TT.title();window.PAD={index:0,id:'x',mapping:'standard',connected:true,buttons:Array.from({length:17},()=>({pressed:false})),axes:[0,0,0,0]};navigator.getGamepads=()=>[PAD]}")
    press=lambda n:(E("n=>PAD.buttons[n].pressed=true",n),pg.wait_for_timeout(90),E("n=>PAD.buttons[n].pressed=false",n),pg.wait_for_timeout(90))
    press(0); ok('gamepad: the sheet',hot()=='begin',hot()); press(15); ok('gamepad: along the row',hot()=='level',hot()); press(1); ok('gamepad: B closes',not at()[3]); press(0); press(0); pg.wait_for_function("TT.cut&&!TT.cut.busy",timeout=5000); ok('gamepad: and she speaks',at()[:3]==['cut','suren,','open_su_0'],at())
    print('ERR',errs[:4],'BAD',bad); b.close()
TURN=lambda ids:'turn_su' in ids
TO='''async([id,lang,U])=>{const S=await import('./js/story.js'),C=await import('./js/scenes.js'),T=TT,G=T.G,q=S.allLines().find(l=>l.id===id);
 const foe={1:'khuder',2:'salkhi',3:'mangas',4:'nomin',5:'tomor',6:'tselmeg',7:'suren',8:'tomor',9:'mangas'}[/^saga_(\\d)su/.exec(id)?.[1]]||(/8z/.test(id)?'zairan':'dolgor');
 if(window.L0!==id){window.L0=id;G.p=['suren',foe];G.stage='home';G.mode='story';G.C=null;G.S={me:'suren',met:['khuder','salkhi','nomin','tomor','tselmeg'],got:[],flags:{boy:'yes'},ch:parseInt(/\\d+/.exec(id)?.[0]||0)};
 const x={me:'suren',op:foe,stage:'home',met:G.S.met,boy:true,n:1};window.CU=C.scene(id,x);T.play([{title:id==='open_su_t'?(lang==='mn'?'Есөн шөнө<small>Ес дэх тугийг сахигч</small>':'Nine nights<small>Keeper of the ninth banner</small>'):'',say:q&&{id:q.id,who:q.who,text:[q.en,q.mn]},dur:4.6,cuts:window.CU},{dur:9,cuts:window.CU}],()=>{});while(T.cut.busy)await new Promise(r=>setTimeout(r,5))}
 const c=T.cut,L=c.v?.len||4.6,go=u=>{while(c.t/L<u-.001&&T.cut===c&&c.i===0){const d=Math.min(1/24,Math.max(.002,(u-c.t/L)*L));T.tickCut(d);T.view.idleActors(d);T.view.camera(d);T.view.stage.update(d,0)}},at=window.CU.map(q=>q.at||0),k=U;
 if(k>=at.length)return null;go(at[k]+((at[k+1]??1)-at[k])*.62);T.view.render(1/60);return L}'''
def pics(p,lang,size,ids):
    w,h=map(int,size.split('x')); b,pg=game(p,w,h); pg.on('pageerror',lambda e:errs.append(str(e))); lang=='mn' and pg.evaluate("document.querySelector('#lang').onclick()"); pg.evaluate('TT.view.fade=0')
    ids=ids or pg.evaluate("import('./js/story.js').then(m=>['open_su_t',...m.allLines().map(l=>l.id).filter(i=>/su_|_su$/.test(i))])"); ims=[]; short=[]
    for i in ids:
        k=0
        while True:
            L=pg.evaluate(TO,[i,lang,k])
            if L is None: break
            im=Image.open(io.BytesIO(pg.screenshot(type='jpeg',quality=88))); im=im.resize((im.width*640//w,im.height*640//w) if w>h else (300,300*h//w)); ImageDraw.Draw(im).text((4,2),f'{i} {k} {L:.1f}s',fill='yellow'); ims.append(im); k+=1
    b.close(); cols=3 if w>h else 7; per=cols*(5 if w>h else 2)
    for n in range(0,len(ims),per):
        q=ims[n:n+per]; W,H=q[0].size; S=Image.new('RGB',(W*cols,H*((len(q)+cols-1)//cols)))
        for i,im in enumerate(q): S.paste(im,(i%cols*W,i//cols*H))
        f=f'{ROOT}/tests/out/hers_{size}_{lang}_{n//per}.jpg'; S.save(f,quality=88); print(f)
    print('ERR',errs[:4])
with sync_playwright() as p:
    if len(sys.argv)>1: pics(p,sys.argv[2],sys.argv[3],sys.argv[4:])
    else: press(p)
