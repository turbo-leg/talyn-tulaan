# The sounds of the Mangas, rendered to files so that one can look at them (and listen): python3 cues.py <folder>
from pw import *
out=sys.argv[1]; os.makedirs(out,exist_ok=True)
with sync_playwright() as p:
    b,pg=open_page(p,'tools/voices.json')
    R=pg.evaluate('''async()=>{const {CUES,cue}=await import('/js/cues.js');const res={};for(const id in CUES){const x=new OfflineAudioContext(2,44100*6,44100),nb=x.createBuffer(1,44100*2,44100),q=nb.getChannelData(0);for(let i=0;i<q.length;i++)q[i]=Math.random()*2-1;
      const S={x,nb,out:x.destination,said:null};const {Sound}=await import('/js/audio.js');for(const k of ['noise','tone','hum'])S[k]=Sound.prototype[k];S.bus={voice:x.destination};
      const d=cue(S,id,0.05,x.destination,[]);const b=await x.startRendering();const L=b.getChannelData(0),M=b.getChannelData(1),o=new Int16Array(L.length*2);let pk=0,e=0,n=0,last=0;for(let i=0;i<L.length;i++){const v=Math.max(Math.abs(L[i]),Math.abs(M[i]));pk=Math.max(pk,v);if(v>.01){last=i;e+=(L[i]**2+M[i]**2)/2;n++}o[2*i]=Math.max(-1,Math.min(1,L[i]))*32767;o[2*i+1]=Math.max(-1,Math.min(1,M[i]))*32767}
      let s='';const u=new Uint8Array(o.buffer);for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));res[id]={d,pk,rms:Math.sqrt(e/n),last:last/44100,w:btoa(s)}}return res}''')
    import wave
    for k,r in R.items():
        w=wave.open(f'{out}/{k}.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(44100);w.writeframes(base64.b64decode(r['w']));w.close();print(f"{k:18} says {r['d']:.2f}s, ends {r['last']:.2f}s, peak {r['pk']:.2f}, loud {r['rms']:.3f}")
    b.close()
