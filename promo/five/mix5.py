from film5 import *; import re
SR=48000; F=OUT+'frames/'
def wr(p,a): subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar','48000','-ac','2','-i','-',p],input=a.astype('f4').tobytes(),check=True)
rms=lambda a: float(np.sqrt((a**2).mean()+1e-12)); db=lambda v: round(20*np.log10(v),1)
if __name__=='__main__':
    E=json.load(open(OUT+'edit.json')); T={};U={};t=0; logs={}
    for i,kind,d in E:
        j=json.load(open(f'{F}{i}.json')) if os.path.exists(f'{F}{i}.json') else dict(dur=round(d*30)/30,log=[]); T[i]=round(t,4); U[i]=j['dur']; logs[i]=j['log']; t+=j['dur']
    sec=t; print('length',round(sec,2)); 
    with sync_playwright() as p:
        b,pg=open_page(p,'index.html',320,180); pg.on('pageerror',lambda e:print('PAGEERR',e)); pg.wait_for_function('window.TT&&TT.G.screen==="title"',timeout=180000)
        go=lambda f,*a: np.frombuffer(base64.b64decode(pg.evaluate("([f,a])=>import('/promo/five/score5.js').then(m=>m[f](...a))",[f,list(a)])),'f4').reshape(-1,2).copy()
        C='/tmp/mx5.npz'; hit='-c' in sys.argv and os.path.exists(C)
        if hit: z=np.load(C); M,X=z['M'],z['X']
        else: M=go('music',T,U,sec); X=go('effects',logs,T,U,sec); np.savez(C,M=M,X=X)
        b.close()
    n=len(M); V=np.zeros((n,2),'f4'); lens={}
    for i,at,f,a,c in VO:
        x=piece(f,a,c); her=f.startswith(('prologue','night','mirror_d')); r=np.sqrt((x[np.abs(x)>.02]**2).mean()); x=x*(.16 if her else .175)/r*{'c1':1.2,'c2':1.3,'q3a':1.22,'q4b':1.12,'a1':1.1}.get(i,1); s=int((T[i]+at)*SR); x=x[:max(0,n-s)]; w=np.zeros(len(x)+SR,'f4')
        for d,k in(((.03,.10),(.055,.07)) if her else ((.08,.13),(.16,.08),(.3,.05))): w[int(d*SR):int(d*SR)+len(x)]+=x*k
        w[:len(x)]+=x; w=w[:n-s]; V[s:s+len(w)]+=w[:,None]; lens[(i,at)]=(s,s+len(x))
        lead=[q for q in E if q[0]==i]; 
    e=np.abs(V[:,0]); k=int(.02*SR); on=(np.convolve(e,np.ones(k)/k,'same')>.012).astype('f4'); k=int(.24*SR); duck=1-.72*np.clip(np.convolve(on,np.ones(k)/k,'same')*1.6,0,1)
    seg=lambda a,i,j: a[int(T[i]*SR):int(T[j]*SR)]
    M*=.18/rms(seg(M,'q1c','q2a')); X*=.15/rms(seg(X,'q1c','q2a'))
    q=np.ones(n,'f4')
    for i,_,_ in E: q[int(T[i]*SR):int((T[i]+U[i])*SR)]= .72 if i=='c2' else 1.0 if i in('q1c','q2c','q3c','q4c','n1','n2','n3','n4','b3') else .95 if i in('roar','a5','a1','end') else .6
    k=int(.05*SR); q=np.convolve(np.pad(q,k,'edge'),np.ones(k)/k,'same')[k:-k][:n]; X*=q[:,None]
    u=np.ones(n,'f4')
    for i,_,_ in E:
        g={'a1':1.6,'a2':1.4,'a3':1.5,'a4':1.4,'a5':1.1,'b1':1.6,'b2':1.6,'c1':1.05,'q1a':1.5,'q1b':1.5,'q2a':1.5,'q2b':1.5,'q3a':1.25,'q3b':1.5,'q4a':1.5,'q4b':1.5,'m1':1.5,'m2':1.5,'fin':1.4}.get(i,1); u[int(T[i]*SR):int((T[i]+U[i])*SR)]=g
    u[int(T['end']*SR):]=1.35; k=int(.03*SR); u=np.convolve(np.pad(u,k,'edge'),np.ones(k)/k,'same')[k:-k][:n]; M*=u[:,None]
    Z=M*duck[:,None]*.85+X*(1-(1-duck[:,None])*.7)+V*1.2; f=int(.6*SR); Z[-f:]*=np.linspace(1,0,f)[:,None]**1.4; wr('/home/claude/promo/out/pre5.wav',Z)
    m=subprocess.run(['ffmpeg','-hide_banner','-i','/home/claude/promo/out/pre5.wav','-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr; g0=g=-14.5-float(re.findall(r'I:\s+(-?[\d.]+) LUFS',m)[-1])
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/home/claude/promo/out/pre5.wav','-af',f'volume={g}dB,alimiter=limit=0.7:attack=3:release=70:level=0','-ar','48000','/home/claude/promo/out/mix5.wav'],check=True); print('gain',round(g,1))
    print({i:float(round(db(rms(Z[int(T[i]*SR):int((T[i]+U[i])*SR)]))+g0,1)) for i,_,_ in E}); bed=Z-V*1.2; print('voice over bed',{f'{i}@{a}':float(round(db(rms(V[s:c]*1.2))-db(rms(bed[s:c])),1)) for (i,a),(s,c) in lens.items()})
    print('runs past the reveal:',[(i,a,round(c/SR-T[i],2)) for (i,a),(s,c) in lens.items() if c/SR>T[i]+U[i]]); json.dump([T,U],open(OUT+'time.json','w'))
    print(subprocess.run("ffmpeg -hide_banner -i /home/claude/promo/out/mix5.wav -af ebur128=peak=true -f null - 2>&1 | grep -E 'I:|Peak:|LRA:' | tail -3",shell=True,capture_output=True,text=True).stdout)
