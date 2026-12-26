# What is heard when somebody is knocked out (js/cries.js), in the real game at real speed: python3 tests/cries.py [en|mn] [wav]
#   the voice starts once the picture moves again, and is silent from the moment the back is on the ground. wav: writes tests/out/cry_<id>_<round|match>.wav
from outcome import *
import sys,base64
lang=(sys.argv[1:]+['mn'])[0]; wav='wav' in sys.argv; IDS=['khuder','nomin','tomor','tselmeg','salkhi','suren','erkhem','zairan','mangas']; bad=[]
RUN='''async([W,Z,round,mv,wav])=>{const T=TT,G=T.G,S=T.snd;G.mode='cpu';G.demo=0;G.S=null;G.p=[W,Z];G.stage='naadam';G.auto=1;T.fight();const F=T.F;for(let k=0;k<300&&F.phase!=='fight';k++)T.tick();
 const cr=['ow_'+Z];for(const k of cr)for(const f of S.sx[k]||[])await S.load(f);
 for(const k of [`mn/cut_${Z}`,`mn/fall_${Z}_1`,`mn/fall_${Z}_2`,`mn/lose_${Z}`,`en/lose_${Z}`])if(S.vm[k])await S.clip(k);
 const w=F.p[0],l=F.p[1];w.wins=round?0:1;l.hp=1;w.meter=300;let rec,parts=[];
 if(wav){const d=S.x.createMediaStreamDestination();S.vol.connect(d);rec=new MediaRecorder(d.stream);rec.ondataavailable=e=>parts.push(e.data);rec.start()}
 for(let k=0;k<500&&F.phase==='fight';k++){l.move=null;l.hp=Math.min(l.hp,1);if(l.free||l.state==='block'){l.set('hit','hitH');l.stun=30;l.inv=0}if(w.free){w.x=l.x-(w.c.w+l.c.w+.2);w.face=1;F.start(w,mv)}T.tick()}
 if(F.phase!=='ko')return {phase:F.phase};
 let acc=0,last=performance.now(),t0=last,o={blow:0};const said0=S.said;
 while(F.phase==='ko'&&performance.now()-t0<6000){await new Promise(r=>setTimeout(r,8));const n=performance.now(),dt=Math.min(.1,(n-last)/1000);last=n;acc+=dt*60*T.out.rate(dt)*T.view.brute.rate(dt);while(acc>=1&&F.phase==='ko'){acc--;T.tick();T.out.k&&(o.stops??=+T.out.stops().toFixed(2))}
  const s=(n-t0)/1000,h=S.said;if(h&&h!==said0&&o.start===undefined){o.start=+s.toFixed(2);o.len=+h.len.toFixed(2);o.h=h}if(l.state==='ground'&&o.ground===undefined)o.ground=+s.toFixed(2);if(o.h?.dead&&o.dead===undefined)o.dead=+s.toFixed(2);
  const q=document.querySelector('#lastL');if(q.classList.contains('on')&&!o.text)o.text=q.innerText.split('\\n').pop()}
 o.end=+((performance.now()-t0)/1000).toFixed(2);o.own=!!(o.h&&S.said&&S.said!==o.h);delete o.h;
 if(rec){await new Promise(r=>{rec.onstop=r;rec.stop()});const b=await S.x.decodeAudioData(await new Blob(parts).arrayBuffer()),d=b.getChannelData(0),i=new Int16Array(d.length);for(let k=0;k<d.length;k++)i[k]=Math.max(-1,Math.min(1,d[k]))*32767;let s='';const u=new Uint8Array(i.buffer);for(let k=0;k<u.length;k+=8192)s+=String.fromCharCode(...u.subarray(k,k+8192));o.pcm=btoa(s);o.rate=b.sampleRate;o.dur=b.duration}
 return o}'''
with sync_playwright() as p:
    br,pg=game(p,320,180); pg.on('pageerror',lambda e:bad.append(str(e))); pg.evaluate("TT.view.render=()=>{}")
    if lang=='mn': pg.evaluate("document.querySelector('#lang').onclick()")
    pg.mouse.click(5,5); pg.evaluate("TT.snd.start()"); pg.wait_for_function("TT.snd.vm&&TT.snd.x&&TT.snd.sx",timeout=20000)
    for i,z in enumerate(IDS):
        w=IDS[(i+4)%9]
        for rnd,mv in ((1,'hp'),(0,'hp'),(0,'throw')):
            if wav and mv=='throw': continue
            o=pg.evaluate(RUN,[w,z,rnd,mv,wav]); pcm=o.pop('pcm',None)
            if pcm:
                import wave; f=f"{ROOT}/tests/out/cry_{z}_{'round' if rnd else 'match'}.wav"; q=wave.open(f,'wb'); q.setnchannels(1); q.setsampwidth(2); q.setframerate(int(o['rate'])); q.writeframes(base64.b64decode(pcm)); q.close()
            print(z,'round' if rnd else 'match',mv,o)
            if o.get('phase')=='fight': continue # she cannot be thrown like that
            if o.get('start') is None and not (z=='mangas' and mv=='throw'): bad.append((z,rnd,mv,'silent'))
            elif mv=='hp':
                if o['start']<o['stops']-.03: bad.append((z,rnd,'too early'))
                if o.get('dead') is None and o['start']+o['len']>o['ground']+.12: bad.append((z,rnd,'the ground did not end it'))
                if o.get('dead') and abs(o['dead']-o['ground'])>.12: bad.append((z,rnd,'not cut at the ground'))
                if o.get('ground') and o['start']>o['ground']-.25: bad.append((z,rnd,'nothing heard in the air'))
                if not rnd and z!='mangas' and o['ground']-o['start']-o['len']>.2: bad.append((z,rnd,'silent long before the ground'))
            if not rnd and not o.get('text'): bad.append((z,mv,'no text'))
            if rnd and o.get('text'): bad.append((z,mv,'text in a round'))
    print('BAD',bad); br.close(); sys.exit(1 if bad else 0)
