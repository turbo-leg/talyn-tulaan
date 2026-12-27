import numpy as np,subprocess
from scipy.signal import butter,sosfilt,fftconvolve
SR=48000;D=11.6;N=int(D*SR);t=np.arange(N)/SR;R=np.random.default_rng(7);HIT=7.1
db=lambda x:10**(x/20)
def ss(a,b,x):x=np.clip((x-a)/(b-a),0,1);return x*x*(3-2*x)
def bp(x,lo,hi,o=2):return sosfilt(butter(o,[lo,hi],'bandpass',fs=SR,output='sos'),x)
def lp(x,f,o=2):return sosfilt(butter(o,f,'low',fs=SR,output='sos'),x)
def hp(x,f,o=2):return sosfilt(butter(o,f,'high',fs=SR,output='sos'),x)
def env(pts):p=np.array(pts,float);return np.interp(t,p[:,0],p[:,1])
def slow(f,seed,amp=1):r=np.random.default_rng(seed);n=int(D*f)+4;return np.interp(t*f,np.arange(n),r.standard_normal(n))*amp
def pan(x,p):a=(p+1)*np.pi/4;return np.stack([x*np.cos(a),x*np.sin(a)],1)*1.2
def put(buf,x,at,g=1):
    i=int(at*SR);x=x[:max(0,N-i)];buf[i:i+len(x)]+=x*g
# a throat: harmonics of one low note, shaped by the mouth; whistle picks one of them out
def throat(f0,forms,wh=None,whg=None,seed=1,nh=48,rough=.0,vib=.006):
    f=f0*(1+vib*np.sin(2*np.pi*5.1*t+seed)*ss(0,1,t)+slow(7,seed,.0025)+slow(31,seed+50,.0012));ph=2*np.pi*np.cumsum(f)/SR;o=np.zeros(N)
    for n in range(1,nh+1):
        F=f0*n
        if F>7000:break
        a=np.zeros(N)
        for(fr,w,g) in forms:a=a+g*np.exp(-((F-fr)/w)**2)
        a=a/n**.55
        if wh is not None:a=a+whg*np.exp(-((n-wh)/.42)**2)*1.0
        o+=a*np.sin(n*ph+n*n*.13)
    if rough:o*=1+rough*np.sin(ph/2)+rough*.4*np.sin(ph/2*3+1)
    return o
dry=np.zeros((N,2));wet=np.zeros((N,2))
O=lambda k:[(300*k,170,1.0),(620*k,190,.75),(1000*k,260,.22),(2600,600,.17),(3500,700,.09)]
# ---- the voice before
mel=[(0,9),(2.9,9),(3.0,9),(3.45,9),(3.52,8),(4.0,8),(4.07,6),(4.5,6),(4.57,8),(5.0,8),(5.07,9),(5.5,9),(5.57,10),(5.9,10),(5.96,12),(6.7,12)]
w=env(mel);wg=env([(0,0),(2.5,0),(3.1,.45),(4.6,.6),(6.0,1.0),(6.62,1.25),(6.68,0),(D,0)])*(1+.18*np.sin(2*np.pi*5.6*t))
lead=throat(146.83,O(1),w,wg,3);e=env([(0,0),(.35,0),(1.4,.30),(1.6,.55),(3,.6),(5.5,.95),(6.6,1.35),(6.67,0),(D,0)])
v1=pan(lead*e*.11,.12);dry+=v1*.7;wet+=v1*1.1
low=throat(73.42,O(.85),seed=5,rough=.45)*env([(0,0),(.1,0),(1.2,.45),(3,.6),(6.6,1.3),(6.67,0),(D,0)]);dry+=pan(low*.12,-.15);wet+=pan(low*.09,-.3)
# ---- and after: many of them, and one far below
ea=env([(0,0),(HIT-.001,0),(HIT+.02,.6),(HIT+.35,1.0),(8.6,.72),(8.76,1.05),(10.2,.62),(11.5,0),(D,0)])
for k,(f,p,g,s) in enumerate([(73.42,-.6,1,11),(73.7,.55,1,12),(110.0,-.35,.75,13),(110.4,.35,.75,14),(146.83,0,.7,15),(36.71,0,.6,16),(220.3,.75,.28,17),(219.7,-.75,.28,18)]):
    x=throat(f,O(.95+.03*(k%3)),seed=s,rough=.4 if f<80 else .12)*ea*g*.10;dry+=pan(x,p)*.75;wet+=pan(x,p)*.9
w2=env([(0,12),(7.6,12),(8.6,12),(8.72,9),(9.4,9),(9.5,8),(D,8)]);x=throat(146.83,[(400,1,0)],w2,env([(0,0),(7.35,0),(8.0,.7),(10,.6),(11.3,0),(D,0)])*(1+.2*np.sin(2*np.pi*5.4*t)),21);wet+=pan(x*.06,.25);dry+=pan(x*.025,.25)
# ---- horse-head fiddle: a long bow
def khuur(fr,e,seed):
    f=fr*(1+.007*np.sin(2*np.pi*5.7*t+seed)*ss(7.8,8.6,t)+slow(11,seed,.0012));ph=2*np.pi*np.cumsum(f)/SR;o=np.zeros(N)
    for n in range(1,26):
        F=fr*n;g=(1.2*np.exp(-((F-330)/160)**2)+.9*np.exp(-((F-700)/220)**2)+.55*np.exp(-((F-1500)/500)**2)+.18*np.exp(-((F-3000)/800)**2)+.05);o+=np.sin(n*ph+n*.7)*g/n**.5
    b=bp(R.standard_normal(N),900,5200)*.10*(1+.6*np.sin(ph));return (o*.3+b)*e
fr=env([(0,146.83),(8.66,146.83),(8.80,220.0),(9.94,220.0),(10.06,293.66),(D,293.66)]) if False else None
a=khuur(146.83,env([(0,0),(7.3,0),(8.2,.8),(8.70,.9),(8.80,0),(D,0)]),1)+khuur(220.0,env([(0,0),(8.70,0),(8.80,1),(9.9,.85),(10.0,0),(D,0)]),2)+khuur(293.66,env([(0,0),(9.93,0),(10.02,1.0),(10.6,.7),(11.45,0),(D,0)]),3)+khuur(73.42,env([(0,0),(7.3,0),(8.7,.6),(10.3,.6),(11.4,0),(D,0)]),4)
dry+=pan(a*.10,-.3);wet+=pan(a*.10,-.45)
# ---- drums
def drum(f=52,dec=.75,click=.5,seed=0,n=2.4):
    u=np.arange(int(n*SR))/SR;r=np.random.default_rng(seed);ph=2*np.pi*np.cumsum(f*(1+1.1*np.exp(-u/.028)))/SR;o=np.sin(ph)*np.exp(-u/dec)
    for m,g,d in((1.59,.45,.32),(2.14,.30,.22),(2.65,.20,.16),(3.6,.12,.10)):o+=g*np.sin(2*np.pi*f*m*u+m)*np.exp(-u/(dec*d*1.5))
    nn=r.standard_normal(len(u));o+=click*(lp(nn,1800)*np.exp(-u/.018)*1.6+bp(nn,250,900)*np.exp(-u/.06)*.7);return np.tanh(o*1.3)
K=np.zeros((N,2));Kw=np.zeros((N,2))
def hit(at,g,**k):
    x=pan(drum(**k),k.get('seed',0)%3*.2-.2);put(K,x,at,g);put(Kw,x,at,g*.55)
hit(1.42,.50,f=48,seed=1)
for i,at in enumerate([3.0,3.75,4.35,4.85,5.25,5.57,5.83,6.04,6.21,6.35,6.46,6.55,6.62]):hit(at,.30+.030*i,f=56+i*1.2,dec=.5 if i<5 else .22,seed=i+2)
hit(HIT,1.25,f=38,dec=1.5,click=.9,seed=20,n=4.4);hit(HIT+.012,.7,f=61,dec=.8,click=.6,seed=21);hit(8.72,.72,f=46,dec=1.0,seed=22,n=3);hit(10.0,.55,f=46,dec=1.0,seed=23,n=1.6)
u=np.arange(int(4*SR))/SR;put(K,pan(np.sin(2*np.pi*np.cumsum(26+34*np.exp(-u/.35))/SR)*np.exp(-u/1.1)*ss(0,.004,u),0),HIT,.75)
nn=R.standard_normal((len(u),2));bl=np.stack([lp(nn[:,c],5200)*np.exp(-u/.22)+lp(nn[:,c],900)*np.exp(-u/.9)*1.2 for c in(0,1)],1);put(K,bl,HIT,.28);put(Kw,bl,HIT,.28)
# ---- wind, felt, the pull before the silence
W=np.stack([bp(R.standard_normal(N),180,700)*.5+bp(R.standard_normal(N),500,1500)*.25*(1+slow(1.5,40+c,.5)) for c in(0,1)],1);we=env([(0,0),(.2,.22),(1.4,.35),(1.9,1.3),(2.9,.55),(4.5,.9),(6.3,1.5),(6.66,1.8),(6.69,0),(HIT,0),(7.3,1.9),(8.4,.6),(10.5,.35),(11.5,0),(D,0)]);dry+=W*we[:,None]*.13
g=(R.random(N)<.004*env([(0,0),(1.4,0),(1.45,1),(2.5,1),(2.8,0),(D,0)]))*R.standard_normal(N);dr=bp(R.standard_normal(N),220,1100)*(1+.7*slow(24,60))*env([(0,0),(1.40,0),(1.47,1),(2.2,.8),(2.75,0),(D,0)])+bp(g,300,2500)*9;dry+=np.stack([dr*np.interp(t,[1.4,2.8],[1,.3]),dr*np.interp(t,[1.4,2.8],[.35,1])],1)*.16;wet+=pan(dr,0)*.07
c1=bp(R.standard_normal(N),300,900)*env([(0,0),(.45,0),(.6,.5),(1.0,.12),(1.2,.3),(1.4,0),(D,0)]);dry+=pan(c1,-.4)*.07
sw=np.zeros(N);ph=0
for k in range(9):
    f=55*2**((k+ (np.clip(t-4.4,0,2.27)/2.27)**1.5*2.2));a=np.exp(-((np.log2(f/700))/1.5)**2);sw+=np.sin(2*np.pi*np.cumsum(f)/SR+k)*a
se=env([(0,0),(4.4,0),(5.8,.35),(6.6,1),(6.67,0),(D,0)])**1.6;dry+=pan(sw*se*.06,-.2);wet+=pan(sw*se*.05,.3)
# ---- one star in the silence, and metal when the word opens
def bell(f,dec,g=(1,.5,.3,.18),m=(1,2.76,5.4,8.9)):
    u=np.arange(int(5*SR))/SR;return sum(a*np.sin(2*np.pi*f*q*u)*np.exp(-u/dec*(1+.6*i)) for i,(a,q) in enumerate(zip(g,m)))*ss(0,.003,u)
put(wet,pan(bell(1174.7,1.4,(1,.12,.03,0)),.1),6.80,.042);put(dry,pan(bell(1174.7,.8,(1,.1,.02,0)),.1),6.80,.020)
for i,(at,f) in enumerate([(7.48,587.3),(7.62,880),(7.78,1174.7),(7.95,1318.5),(8.72,293.7),(8.74,587.3),(9.22,1760)]):x=pan(bell(f,1.3),(-1)**i*.5);put(wet,x,at,.045);put(dry,x,at,.018)
# ---- the room: a great empty one
def ir(d,seed,pre=.018):
    r=np.random.default_rng(seed);n=int(d*3*SR/2);u=np.arange(n)/SR;x=r.standard_normal((n,2));o=np.stack([lp(x[:,c],2600)*np.exp(-u/(d*.33))+hp(lp(x[:,c],7000),2600)*np.exp(-u/(d*.14))*.6 for c in(0,1)],1);o=np.vstack([np.zeros((int(pre*SR),2)),o]);return o/np.sqrt((o**2).sum(0))
I=ir(3.6,5);cut=ss(6.70,6.60,t)[:,None] if False else None
def rev(x):return np.stack([fftconvolve(x[:,c],I[:,c])[:N] for c in(0,1)],1)
bef=(t<HIT-.0005)[:,None]
def split(x): # what rang before the silence dies quickly: the room holds its breath
    a=rev(x*(t<6.70)[:,None])*env([(0,1),(6.66,1),(6.80,.03),(7.08,.0),(D,0)])[:,None];return a+rev(x*(t>=6.70)[:,None])
hold=np.where(t<6.9,ss(6.74,6.665,t) if False else 1-ss(6.665,6.74,t),1);hold[t>=HIT-.001]=1;hold[(t>=6.74)&(t<HIT-.001)]=0;K*=hold[:,None];Kw*=hold[:,None]
mix=dry+split(wet)*.95+K*.95+split(Kw)*.55
mix=np.stack([hp(mix[:,c],26)+.95*hp(mix[:,c],2300,1)-.30*lp(mix[:,c],55,1) for c in(0,1)],1);mix*=env([(0,1),(10.9,1),(11.55,0),(D,0)])[:,None]**1.3
mix=np.tanh(mix*.85/np.percentile(np.abs(mix),99.7))
mix.astype('f4').tofile('mix.f32')
subprocess.run('ffmpeg -y -loglevel error -f f32le -ar 48000 -ac 2 -i mix.f32 pre.wav',shell=True,check=True)
import re
m=subprocess.run('ffmpeg -hide_banner -i pre.wav -af ebur128 -f null -',shell=True,capture_output=True,text=True).stderr;g=-14.5-float(re.findall(r'I:\s+(-?[\d.]+) LUFS',m)[-1])
subprocess.run(f'ffmpeg -y -loglevel error -i pre.wav -af "volume={g}dB,alimiter=limit=0.75:attack=2:release=80:level=0" -ar 48000 mix.wav',shell=True,check=True)
a=np.frombuffer(subprocess.run('ffmpeg -loglevel error -i mix.wav -f f32le -',shell=True,capture_output=True).stdout,'f4').reshape(-1,2)
print('gain',round(g,1),'| level each .4 s:',[round(20*np.log10(np.sqrt((a[int(s*SR):int((s+.4)*SR)]**2).mean())+1e-9)) for s in np.arange(0,11.2,.4)]);print('silence',round(20*np.log10(np.sqrt((a[int(6.9*SR):int(7.08*SR)]**2).mean())),1),'peak',np.abs(a).max())

B=[(20,60),(60,120),(120,250),(250,500),(500,1000),(1000,2000),(2000,5000),(5000,12000)]
for n,(x,y) in dict(build=(3,6.6),silence=(6.78,7.08),hit=(7.1,7.6),hold=(8.7,10.5)).items():
    seg=a[int(x*SR):int(y*SR)].mean(1);F=np.abs(np.fft.rfft(seg*np.hanning(len(seg))))**2;f=np.fft.rfftfreq(len(seg),1/SR);print(n,[int(round(10*np.log10(F[(f>=l)&(f<h)].sum()/len(seg)**2*4+1e-12))) for l,h in B])
