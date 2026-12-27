// the studio intro, one frame after the other: ./r from to step [W] > rgb24
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <omp.h>
typedef float F; typedef struct{F x,y,z;}V;
#define PI 3.14159265f
static inline V v(F x,F y,F z){V a={x,y,z};return a;} static inline V add(V a,V b){return v(a.x+b.x,a.y+b.y,a.z+b.z);} static inline V sub(V a,V b){return v(a.x-b.x,a.y-b.y,a.z-b.z);}
static inline V mul(V a,F k){return v(a.x*k,a.y*k,a.z*k);} static inline V had(V a,V b){return v(a.x*b.x,a.y*b.y,a.z*b.z);} static inline F dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;} static inline V nrm(V a){return mul(a,1/sqrtf(dot(a,a)+1e-12f));}
static inline V mixv(V a,V b,F k){return add(mul(a,1-k),mul(b,k));}
static inline F cl(F x){return x<0?0:x>1?1:x;} static inline F ss(F a,F b,F x){x=cl((x-a)/(b-a));return x*x*(3-2*x);} static inline F mx(F a,F b){return a>b?a:b;} static inline F mn(F a,F b){return a<b?a:b;} static inline F mix(F a,F b,F k){return a+(b-a)*k;}
static inline F at2(F y,F x){F ax=fabsf(x),ay=fabsf(y),a=mn(ax,ay)/(mx(ax,ay)+1e-9f),s=a*a,r=((-0.0464964749f*s+0.15931422f)*s-0.327622764f)*s*a+a;if(ay>ax)r=1.57079637f-r;if(x<0)r=PI-r;return y<0?-r:r;}
// noise
#define NN 64
static F N3[NN][NN][NN];
static unsigned rs=12345; static F rnd(){rs^=rs<<13;rs^=rs>>17;rs^=rs<<5;return (rs&0xffffff)/16777216.f;}
static inline F noise(F x,F y,F z){F fx=floorf(x),fy=floorf(y),fz=floorf(z);int i=(int)fx&63,j=(int)fy&63,k=(int)fz&63,i1=(i+1)&63,j1=(j+1)&63,k1=(k+1)&63;x-=fx;y-=fy;z-=fz;x=x*x*(3-2*x);y=y*y*(3-2*y);z=z*z*(3-2*z);
 F a=mix(mix(N3[k][j][i],N3[k][j][i1],x),mix(N3[k][j1][i],N3[k][j1][i1],x),y),b=mix(mix(N3[k1][j][i],N3[k1][j][i1],x),mix(N3[k1][j1][i],N3[k1][j1][i1],x),y);return mix(a,b,z);}
static F fbm(F x,F y,F z,int o){F s=0,a=.5f;for(int i=0;i<o;i++){s+=a*noise(x,y,z);F t=x*1.62f+y*1.18f;y=y*1.62f-x*1.18f+7.1f;x=t+3.3f;z=z*1.7f+5.2f;a*=.5f;}return s;}
// ---- time
#define THIT 7.1f
typedef struct{F t,open,day,dusk,night,sel,saz,P,A,L,imp,d,roll,ox,oz,cy,hit,flash,pulse,shx,shy,bounce,moon;}T;
static F Ptab[1000],Atab[1000];
static void init_time(){F p=0,a=0;for(int i=0;i<1000;i++){F t=i/60.f;p+=(.05f+2.1f*ss(3.0f,4.6f,t)*(1-ss(5.6f,6.3f,t))+.06f*ss(7,8,t))/60;a+=(.03f+2.6f*powf(ss(4.3f,6.4f,t),1.6f)*(1-ss(6.5f,6.9f,t)))/60;Ptab[i]=p;Atab[i]=a;}}
static F tab(F*q,F t){t=mx(0,t)*60;int i=(int)t;if(i>998)i=998;return mix(q[i],q[i+1],t-i);}
static T at(F t){T q;memset(&q,0,sizeof q);q.t=t;F h=t-THIT;
 q.open=.075f*ss(.45f,.8f,t)+.055f*ss(.95f,1.35f,t)+2.6f*powf(cl((t-1.42f)/1.35f),2.1f); // how far the felt has been dragged
 q.day=1-ss(3.7f,4.9f,t);q.dusk=ss(3.35f,4.05f,t)*(1-ss(4.35f,5.0f,t));q.night=ss(4.4f,5.2f,t);
 q.sel=mix(58,-6,powf(ss(2.6f,4.9f,t),1.15f))*PI/180;q.saz=(-140+150*ss(1.8f,5.0f,t))*PI/180;
 q.P=tab(Ptab,t);q.A=tab(Atab,t);q.L=1.9f*powf(ss(4.7f,6.3f,t),1.5f);q.imp=powf(cl((t-6.05f)/.62f),2.0f);
 q.d=3.5f-.5f*ss(0,3.4f,t)-1.42f*powf(ss(3.1f,6.5f,t),1.25f)-.05f*cl((t-6.4f)/.7f);
 if(h>0){F e=1-powf(1-cl(h/1.25f),4);q.d=mix(1.53f,3.05f,e)-.16f*ss(.8f,5,h);}
 q.roll=-.62f*(1-ss(0,7.1f,t));q.ox=.55f*(1-ss(.6f,4.6f,t));q.oz=-.32f*(1-ss(.6f,4.6f,t));q.cy=mix(540,432,h>0?1-powf(1-cl(h/1.25f),3):0);
 if(h>0){q.hit=1;q.flash=expf(-h/.10f);q.moon=ss(0,.22f,h);F p1=h-1.62f,p2=h-2.9f;q.pulse=.9f*expf(-h/.8f)+(p1>0?.55f*expf(-p1/.45f)*ss(0,.06f,p1):0)+(p2>0?.4f*expf(-p2/.5f)*ss(0,.06f,p2):0);
  F k=26*expf(-h/.22f)+(p1>0?4*expf(-p1/.12f):0);q.shx=k*sinf(h*71)*.8f;q.shy=k*sinf(h*83+1);}
 F g=t-1.42f;if(g>0&&g<1.4f){F k=5*expf(-g/.35f);q.shx+=k*sinf(g*60);q.shy+=k*sinf(g*47+1);}
 q.bounce=ss(.1f,1.0f,q.open)*(q.day*.9f+q.dusk*.35f);return q;}
// ---- the crown and the roof
#define RM .62f
static inline F hh(F r){return .2f*(1-r*r);} static inline F roof(F r){return -(r-1.03f)*.55f;}
static inline F bx(F x,F y,F a,F b,F r){x=fabsf(x)-a+r;y=fabsf(y)-b+r;F X=mx(x,0),Y=mx(y,0);return sqrtf(X*X+Y*Y)+mn(mx(x,y),0)-r;}
static inline F map(V p,int*id){F r=sqrtf(p.x*p.x+p.z*p.z),a=at2(p.z,p.x),d,e;int k;*id=0;
 d=bx(r-1,p.y+.01f,.07f,.085f,.014f); e=bx(r-RM,p.y-hh(RM),.036f,.05f,.012f);if(e<d){d=e;*id=1;} e=bx(r-.115f,p.y-hh(.115f),.03f,.055f,.012f);if(e<d){d=e;*id=2;}
 if(r<1.02f){F st=2*PI/24;F q=roundf(a/st);k=(int)q;int m=((k%3)+3)%3==0;F lat=r*sinf(a-q*st),h=p.y-hh(r);e=bx(lat,h,m?.030f:.017f,m?.042f:.03f,.01f)*.93f;e=mx(e,mx((m?.125f:RM)-r,r-1));if(e<d){d=e;*id=m?3:4;}}
 if(r>.95f){F st=2*PI/72,q=roundf(a/st);F lat=r*sinf(a-q*st),h=(p.y-roof(r))*.876f;e=mx(bx(lat,h,.019f,.023f,.009f),.98f-r);if(e<d){d=e;*id=5;}
  e=mx((roof(r)+.085f-p.y)*.876f,1.05f-r);if(e<d){d=e;*id=6;}}
 return d;}
static F *M[3];
static void masks(){int n=512;F*b=malloc(n*n*4);for(int j=0;j<n;j++)for(int i=0;i<n;i++){F x=(i-255.5f)/220,z=(j-255.5f)/220,r=sqrtf(x*x+z*z),a=at2(z,x);F st=2*PI/24,q=roundf(a/st);int k=(int)q,m=((k%3)+3)%3==0;F l=fabsf(r*sinf(a-q*st));int hitm=r>.93f||fabsf(r-RM)<.036f||fabsf(r-.115f)<.03f||(m&&r>.12f&&l<.03f)||(!m&&r>RM&&l<.017f);b[j*n+i]=!hitm;}
 F sg[3]={1.2f,4,10};for(int s=0;s<3;s++){F*o=malloc(n*n*4),*t=malloc(n*n*4);int R=(int)(sg[s]*3);for(int p=0;p<2;p++){F*S=p?t:b,*D=p?o:t;for(int j=0;j<n;j++)for(int i=0;i<n;i++){F c=0,w=0;for(int k=-R;k<=R;k++){int x=p?i:i+k,y=p?j+k:j;if(x<0||y<0||x>=n||y>=n)continue;F g=expf(-.5f*k*k/sg[s]/sg[s]);c+=g*S[y*n+x];w+=g;}D[j*n+i]=c/w;}}M[s]=o;}}
static inline F msk(int s,F x,F z){x=x*220+255.5f;z=z*220+255.5f;if(x<1||z<1||x>509||z>509)return 0;int i=x,j=z;x-=i;z-=j;F*m=M[s]+j*512+i;return mix(mix(m[0],m[1],x),mix(m[512],m[513],x),z);}
// felt over the crown: >0 where it still lies
static inline F felt(const T*q,F x,F z){F c=.83f,s=.56f,u=x*c+z*s,w=-x*s+z*c;F fl=ss(.5f,1.4f,q->t);return u+.965f-q->open*1.0f-.16f*w*w*mn(q->open,1)+fl*(.018f*sinf(w*7+q->t*11)+.012f*sinf(w*17-q->t*17)) ;}
static inline V sund(const T*q){F c=cosf(q->sel);return v(c*cosf(q->saz),sinf(q->sel),c*sinf(q->saz));}
static inline V sunc(const T*q){V a=mixv(v(1.0f,.86f,.66f),v(1.0f,.30f,.07f),q->dusk+(1-q->day)*(1-q->dusk));return mul(a,(q->day*7+q->dusk*5)*ss(-.02f,.10f,q->sel));}
static inline F beam(const T*q,V s,V p){if(s.y<.03f)return 0;F k=(.06f-p.y)/s.y;if(k<0)return 1;F x=p.x+s.x*k,z=p.z+s.z*k;F m=msk(k<.8f?0:k<2.4f?1:2,x,z);return m>0?m*(1-ss(-.03f,.03f,felt(q,x,z))):0;}
// ---- sky. d: direction over its height; R: screen distance measure is the same
static F corona(F x,F z,F R,const T*q,F*blue){F r=sqrtf(x*x+z*z),a=at2(z,x),e=(r-R)/R;if(e<-.02f){*blue=0;return 0;}e=mx(e,0);F ca=cosf(a),sa=sinf(a),tt=q->t;
 F f=0;f+=noise(ca*3.1f+9,sa*3.1f+5,e*.8f-tt*.7f);f=f*.6f+.4f*noise(ca*9+20,sa*9+31,e*1.6f-tt*1.4f);F g=noise(ca*26+3,sa*26+7,e*1.2f-tt*2.2f),g2=noise(ca*70+3,sa*70+7,e*.6f-tt*1.5f);
 F st=powf(cl(f*1.35f-.08f),3.2f)*(0.45f+.8f*g*g+.35f*g2);F I=1+q->pulse*1.6f;
 F in=2.6f*expf(-e*15)+.75f*expf(-e*5)*(.35f+1.3f*f*f)+(st*2.9f*expf(-e*2.0f)+.022f/(e+.12f)*(.3f+st))*(1-.92f*ss(.30f,.62f,e));F rim=6*expf(-e*70);*blue=(st*1.9f*expf(-e*.75f)*ss(.30f,.75f,e)+.16f*ss(.28f,.62f,e)*expf(-e*.6f))*I;return (in+rim)*I;}
static V sky(F x,F z,const T*q){V c=v(0,0,0);F r2=x*x+z*z;F di=q->day;
 if(q->hit<.5f||1){V dayc=mixv(v(.022f,.115f,.52f),v(.07f,.25f,.78f),cl(r2*1.6f)),dc=mixv(v(.10f,.05f,.20f),v(.75f,.16f,.06f),cl(.35f+x*.9f*cosf(q->saz)+z*.9f*sinf(q->saz))),nc=mixv(v(.0022f,.0045f,.017f),v(.006f,.014f,.045f),cl(r2*2));
  F w=1-q->night;V b=mixv(nc,mixv(mul(dayc,1.5f),mul(dc,1.2f),q->dusk>0?ss(3.35f,4.05f,q->t):0),w);
  F px=x*2.3f+q->P*1.1f,pz=z*2.3f+q->P*.55f;F n=fbm(px,pz,q->P*.35f,6);F cov=ss(.47f,.74f,n+.10f*q->dusk);
  if(cov>0){F sx=cosf(q->saz)*.22f,sz=sinf(q->saz)*.22f;F n2=fbm(px+sx,pz+sz,q->P*.35f,4);F li=cl(.55f+(n-n2)*3.2f);V cd=mixv(v(.20f,.27f,.42f),v(1.35f,1.28f,1.16f),li),cs=mixv(v(.16f,.045f,.10f),v(3.1f,.62f,.12f),li),cn=mixv(v(.002f,.003f,.009f),v(.010f,.016f,.036f),li);
   V k=mixv(cn,mixv(cd,cs,ss(3.35f,4.05f,q->t)),w);F a=cov*mix(.85f,.55f*(1-ss(5.2f,6.2f,q->t))+.0f,q->night);b=mixv(b,k,a);}
  if(q->night>0){F u=x*.8f+z*.6f+.06f,m=expf(-u*u*22)*(.4f+fbm(x*5+3,z*5,2,5));b=add(b,mul(v(.018f,.020f,.040f),m*q->night*(1-ss(5.0f,5.8f,q->t))));}
  F k=q->hit?0.8f:1-.85f*ss(6.2f,6.8f,q->t);c=mul(b,k);}
 if(q->hit){F R=.200f,bl;F i=corona(x,z,R,q,&bl);F r=sqrtf(r2);F in=1-ss(R*.985f,R*1.005f,r);c=mul(c,1-in*q->moon);F g=mix(1,1-in,q->moon);
  V gold=mixv(v(1,.93f,.80f),v(1.0f,.43f,.075f),ss(-.02f,.22f,(r-R)/R));c=add(c,mul(gold,i*.62f*g));c=add(c,mul(v(.0f,.32f,1.0f),bl*1.45f));
  if(q->moon<1){F f=(1-q->moon);c=add(c,mul(v(1,.9f,.72f),f*7*expf(-r*r*42)));}}
 return c;}
static const unsigned char KEY[8]={0xFF,0x01,0x7D,0x45,0x5D,0x41,0x7F,0x00}; // a meander
static V shade(V p,V rd,int id,const T*q,V s,V sc){V n;F e=.0012f;int j;F d0=map(p,&j);n=nrm(v(map(v(p.x+e,p.y,p.z),&j)-d0,map(v(p.x,p.y+e,p.z),&j)-d0,map(v(p.x,p.y,p.z+e),&j)-d0));
 F r=sqrtf(p.x*p.x+p.z*p.z),a=at2(p.z,p.x);V al=v(.50f,.050f,.014f);F met=0,gl=.25f;V gold=v(1.0f,.60f,.17f);
 F wood=.75f+.5f*noise(a*60+p.y*30,r*9,id*3.f);
 if(id==0||id==1){al=mul(al,wood);if(n.y<-.5f){F w=id?.036f:.07f,ce=id?RM:1.f,u=(r-ce)/w;F cells=id?48:72;F b=(u*.5f+.5f);if(!id&&b>.18f&&b<.82f){int yy=(int)((b-.18f)/.64f*8),xx=(int)(floorf((a/(2*PI)+1)*cells*8))&7;if((KEY[yy&7]>>xx)&1){al=gold;met=1;}}else if(fabsf(u)>.80f||(id&&fabsf(u)<.22f)){al=gold;met=1;}}}
 else if(id==2){al=gold;met=1;} else if(id<=4){al=mul(al,wood);if(id==3&&n.y<-.6f){F st=2*PI/24,l=r*sinf(a-roundf(a/st)*st);if(fabsf(fabsf(l)-.019f)<.0045f){al=gold;met=1;}}}
 else if(id==5){al=mul(v(.56f,.10f,.022f),wood);if(r<1.62f){F u=(r-1.09f)/.53f;if(u>0){F w=u*6;int b=(int)w;F fr=w-b;if(fr<.13f){al=gold;met=1;}else al=b==0?v(.02f,.09f,.42f):b==1?v(.55f,.05f,.02f):b==2?v(.02f,.22f,.13f):b==3?v(.60f,.30f,.05f):b==4?v(.02f,.09f,.42f):al;}}}
 else{F wv=.8f+.25f*noise(a*r*46,r*46,1)+.2f*noise(p.x*5,p.z*5,4);al=mul(v(.50f,.42f,.32f),wv);gl=0;}
 if(q->hit&&r<.60f&&(id==2||id==3)){al=mul(al,1-ss(.05f,.40f,q->t-THIT));if(q->t-THIT>.40f)met=0,gl=0;}
 V L=v(0,0,0);F ao=cl(.35f+d0*0+ (id==6?.35f+ .65f*cl(fabsf(sinf(a*36))*1.4f):.65f));
 F op=ss(.05f,1.1f,q->open);
 // light that comes in through the crown
 V to=sub(v(0,.12f,0),p);F D2=dot(to,to);V l=mul(to,1/sqrtf(D2));V sk=add(mul(v(.45f,.75f,1.35f),q->day*op),add(mul(v(1.3f,.32f,.12f),q->dusk*op),mul(v(.010f,.022f,.06f),q->night)));
 V hl=v(0,0,0);if(q->hit){hl=mul(v(1.0f,.60f,.24f),(.17f+.85f*q->pulse+6*q->flash));}else if(q->t>6.3f)hl=mul(v(1,.7f,.35f),.010f*ss(6.3f,6.7f,q->t));
 if(r>1.0f){F c=mx(dot(n,l),0),co=mx(l.y,.06f);F ff=c*co/(D2*.35f+.12f)*1.5f;F gr=.35f+.65f*powf(.5f+.5f*cosf(a*24),2);L=add(L,mul(sk,ff*2.2f));L=add(L,mul(hl,ff*2.6f*gr));}
 else{F up=.5f+.5f*n.y,si=1-fabsf(n.y);L=add(L,mul(sk,up*.55f+si*.22f));F o=cl(-(n.x*p.x+n.z*p.z)/(r+1e-3f));if(id<2||id==4)L=add(L,mul(hl,si*(.35f+1.5f*o)+.05f));else L=add(L,mul(hl,(si*.35f+.02f)*ss(.45f,.75f,r)));}
 // the beam
 F b=dot(n,s);if(b>0&&sc.x>0){F m;if(r<1.02f){F k=(.14f-p.y)/mx(s.y,.05f);m=1-ss(-.03f,.03f,felt(q,p.x+s.x*k,p.z+s.z*k));}else m=beam(q,s,add(p,mul(n,.01f)));L=add(L,mul(sc,b*m*.9f));}
 // and what the floor gives back
 L=add(L,mul(mixv(v(.75f,.52f,.32f),v(.9f,.25f,.08f),q->dusk),q->bounce*(.55f-.45f*n.y)*(r<1.1f?.34f:.13f*expf(-(r-1)*.5f))));
 L=add(L,mul(v(.006f,.008f,.014f),.35f+.4f*q->hit));
 V c=had(al,L);if(met)c=mul(c,1.5f);
 if(gl>0||met){V h=nrm(sub(l,rd));F k=powf(mx(dot(n,h),0),met?22:38)*(met?1.6f:.5f);if(r<1)k*=.4f;c=add(c,mul(add(mul(sk,.9f),mul(hl,.8f)),k*(id==6?0:1)));}
 return mul(c,ao);}
static int W=1920,H=1080;static F SC=1;
#define FO (970.f*SC)
typedef struct{F ox,oz,cr,sr,cx,cy;V C;}Cam;static Cam cam(const T*q){Cam c;c.C=v(q->ox,-q->d,q->oz);c.cr=cosf(q->roll);c.sr=sinf(q->roll);c.cx=W/2.f+q->shx*SC;c.cy=(q->cy+q->shy)*SC;F k=1/q->d;c.ox=-q->ox*k*.75f;c.oz=-q->oz*k*.75f;return c;}
static inline V ray(const Cam*c,F x,F y){F u=(x-c->cx)/FO,w=-(y-c->cy)/FO;return v(u*c->cr-w*c->sr+c->ox,1,u*c->sr+w*c->cr+c->oz);}
static inline void unray(const Cam*c,F X,F Z,F*x,F*y){X-=c->ox;Z-=c->oz;F u=X*c->cr+Z*c->sr,w=-X*c->sr+Z*c->cr;*x=c->cx+u*FO;*y=c->cy-w*FO;}
static void blur(F*a,int w,int h,F s){int R=(int)ceilf(s*2.6f);F k[200];F t=0;for(int i=-R;i<=R;i++)t+=k[i+R]=expf(-.5f*i*i/s/s);for(int i=0;i<=2*R;i++)k[i]/=t;F*b=malloc(w*h*12);
 #pragma omp parallel for
 for(int y=0;y<h;y++)for(int x=0;x<w;x++){F c0=0,c1=0,c2=0;for(int i=-R;i<=R;i++){int X=x+i;X=X<0?0:X>=w?w-1:X;F*p=a+(y*w+X)*3;F g=k[i+R];c0+=g*p[0];c1+=g*p[1];c2+=g*p[2];}F*o=b+(y*w+x)*3;o[0]=c0;o[1]=c1;o[2]=c2;}
 #pragma omp parallel for
 for(int y=0;y<h;y++){F*o=a+y*w*3;memset(o,0,w*12);for(int i=-R;i<=R;i++){int Y=y+i;Y=Y<0?0:Y>=h?h-1:Y;F*p=b+Y*w*3,g=k[i+R];for(int x=0;x<w*3;x++)o[x]+=g*p[x];}}free(b);}
static F*half(F*a,int w,int h){int w2=w/2,h2=h/2;F*o=malloc(w2*h2*12);
 #pragma omp parallel for
 for(int y=0;y<h2;y++)for(int x=0;x<w2;x++)for(int c=0;c<3;c++)o[(y*w2+x)*3+c]=.25f*(a[(2*y*w+2*x)*3+c]+a[(2*y*w+2*x+1)*3+c]+a[((2*y+1)*w+2*x)*3+c]+a[((2*y+1)*w+2*x+1)*3+c]);return o;}
static inline V smp(F*a,int w,int h,F x,F y){x=x<0?0:x>w-1.001f?w-1.001f:x;y=y<0?0:y>h-1.001f?h-1.001f:y;int i=x,j=y;x-=i;y-=j;F*p=a+(j*w+i)*3,*r=p+w*3;return v(mix(mix(p[0],p[3],x),mix(r[0],r[3],x),y),mix(mix(p[1],p[4],x),mix(r[1],r[4],x),y),mix(mix(p[2],p[5],x),mix(r[2],r[5],x),y));}
#define NS 1700
static F ST[NS][6]; typedef struct{V p,vl;F s,ph;}Mo; 
#define NM 900
static Mo MO[NM];
static inline void sp(F*b,F x,F y,V c){x-=.5f;y-=.5f;int i=floorf(x),j=floorf(y);x-=i;y-=j;if(i<0||j<0||i>=W-1||j>=H-1)return;F w[4]={(1-x)*(1-y),x*(1-y),(1-x)*y,x*y};int o[4]={0,1,W,W+1};for(int k=0;k<4;k++){F*p=b+((j*W+i)+o[k])*3;p[0]+=c.x*w[k];p[1]+=c.y*w[k];p[2]+=c.z*w[k];}}
static void disc(F*b,F x,F y,F r,V c){F a=1/(PI*r*r+1);int R=ceilf(r+1);for(int j=-R;j<=R;j++)for(int i=-R;i<=R;i++){int X=(int)x+i,Y=(int)y+j;if(X<0||Y<0||X>=W||Y>=H)continue;F d=sqrtf((X+.5f-x)*(X+.5f-x)+(Y+.5f-y)*(Y+.5f-y)),k=cl(r-d+.5f)*a*(.75f+.4f*ss(.5f,1,d/r));F*p=b+(Y*W+X)*3;p[0]+=c.x*k;p[1]+=c.y*k;p[2]+=c.z*k;}}
static inline F aces(F x){return cl((x*(2.51f*x+.03f))/(x*(2.43f*x+.59f)+.14f));}
int main(int c,char**g){int f0=atoi(g[1]),f1=atoi(g[2]),st=atoi(g[3]);if(c>4){W=atoi(g[4]);H=W*9/16;SC=W/1920.f;}int SS=c>5?atoi(g[5]):4;omp_set_num_threads(2);
 for(int i=0;i<NN*NN*NN;i++)((F*)N3)[i]=rnd();init_time();masks();
 for(int i=0;i<NS;i++){ST[i][0]=.012f+.86f*sqrtf(rnd());ST[i][1]=rnd()*2*PI;F m=rnd();ST[i][2]=.10f+1.6f*powf(m,9)+.25f*m*m;F k=rnd();V a=k<.55f?v(.70f,.84f,1.25f):k<.82f?v(1.1f,1,.88f):v(1.35f,.80f,.42f);ST[i][3]=a.x;ST[i][4]=a.y;ST[i][5]=a.z;}
 for(int i=0;i<NM;i++){F a=rnd()*2*PI,r=1.7f*sqrtf(rnd());MO[i].p=v(r*cosf(a),-.2f-3.2f*rnd(),r*sinf(a));MO[i].vl=v(rnd()-.5f,rnd()-.5f,rnd()-.5f);MO[i].s=.3f+rnd()*rnd()*1.6f;MO[i].ph=rnd()*6.28f;}
 int ww,wh,wsp;FILE*f=fopen("word.txt","r");if(fscanf(f,"%d %d %d",&ww,&wh,&wsp)!=3)return 1;fclose(f);F*wd=malloc(ww*wh*4),*nm=malloc(1920*1080*4);f=fopen("word.f32","rb");if(!fread(wd,4,ww*wh,f))return 1;fclose(f);f=fopen("name.f32","rb");if(!fread(nm,4,1920*1080,f))return 1;fclose(f);
 F*im=malloc(W*H*12),*cov=malloc(W*H*4),*sb=malloc(W*H*12),*br=malloc(W*H*12);unsigned char*out=malloc(W*H*3);int hw=W/2,hh2=H/2;F*vo=malloc(hw*hh2*12);
 for(int fr=f0;fr<f1;fr+=st){F t=fr/30.f;T q=at(t);Cam cm=cam(&q);V s=sund(&q),sc=sunc(&q);T qs[24];Cam cs[24];int S0=SS;if(t>=THIT&&t<THIT+.45f)SS*=5;if(SS>20)SS=20;for(int k=0;k<SS;k++){qs[k]=at(t+(k-(SS-1)*.5f)/SS*.55f/30);qs[k].shx=q.shx;qs[k].shy=q.shy;cs[k]=cam(&qs[k]);}
  static const F J[8][2]={{.375f,.125f},{.875f,.375f},{.625f,.875f},{.125f,.625f},{.5f,.5f},{.2f,.2f},{.8f,.8f},{.3f,.7f}};
  #pragma omp parallel for schedule(dynamic,6)
  for(int y=0;y<H;y++)for(int x=0;x<W;x++){V G=v(0,0,0);F A=0;for(int k=0;k<SS;k++){const T*qq=&qs[k];V R=ray(&cs[k],x+J[k&3][0],y+J[k&3][1]);V C=cs[k].C;V rd=nrm(R);
    // start under the roof: first where the ray meets the cone a little below it
    F t0;{F rr=sqrtf(rd.x*rd.x+rd.z*rd.z);F oo=(C.x*rd.x+C.z*rd.z)/(rr+1e-6f);t0=mx(.02f,(-.13f-.0f-C.y)/rd.y);F r1=oo+rr*t0;if(r1>1){/* y=-(r-1.03)*.55-.05 */F tt=(-.55f*(oo-1.03f)-.06f-C.y)/(rd.y+.55f*rr);tt-=.12f*fabsf(oo-sqrtf(C.x*C.x+C.z*C.z))+.0f;if(tt<t0)t0=mx(.02f,tt-.03f);}}
    F tt=t0;int id=0,hit=0;for(int i=0;i<46;i++){V p=add(C,mul(rd,tt));F d=map(p,&id);if(d<.0007f){hit=1;break;}tt+=d*.95f;if(p.y>.30f&&p.x*p.x+p.z*p.z<1.1f){hit=-1;break;}if(tt>14){break;}}
    if(hit>=0){V p=add(C,mul(rd,tt));V cc=tt>14?v(0,0,0):shade(p,rd,id,qq,s,sc);F r=sqrtf(p.x*p.x+p.z*p.z);if(r>2)cc=mul(cc,expf(-(r-2)*.45f));G=add(G,cc);A+=1;}
    else{F k2=(.15f-C.y)/rd.y;V p=add(C,mul(rd,k2));F fe=felt(qq,p.x,p.z);if(fe>0){F w=.6f+.5f*noise(p.x*30,p.z*30,1)+.35f*noise(p.x*7,p.z*7,2);V cc=mul(v(.30f,.24f,.17f),w*(.010f*ss(.2f,1.2f,t)+.5f*qq->bounce));cc=add(cc,mul(v(1.0f,.72f,.42f),w*(1.1f*expf(-fe*34)+.10f*expf(-fe*6))*ss(.5f,.9f,t)*qq->day));G=add(G,cc);A+=1;}}}
   F*o=im+(y*W+x)*3;o[0]=G.x/SS;o[1]=G.y/SS;o[2]=G.z/SS;cov[y*W+x]=A/SS;}
  SS=S0;
  // sky
  #pragma omp parallel for schedule(dynamic,6)
  for(int y=0;y<H;y++)for(int x=0;x<W;x++){F a=1-cov[y*W+x];F*b=sb+(y*W+x)*3;b[0]=b[1]=b[2]=0;if(a<=0)continue;V R=ray(&cm,x+.5f,y+.5f);V k=sky(R.x,R.z,&q);b[0]=k.x;b[1]=k.y;b[2]=k.z;}
  if(q.night>0&&!q.hit){F vis=q.night*(1-ss(6.62f,6.82f,t));if(vis>0)for(int i=0;i<NS;i++){F r0=ST[i][0],I=ST[i][2]*vis;F L=q.L*(.6f+.4f*sinf(i*7.f)*sinf(i*7.f));F im1=q.imp;F ar=L*r0*FO*(1-im1);int n=1+(int)(ar*1.15f);F r1=r0*powf(1-im1,1.6f);if(n<2&&im1>0)n=2;if(im1>0)n+=(int)(r0*FO*im1*.5f);F B=I*2.3f*SC*(n>1?mx(.20f,1.6f/powf(n,.42f)):1)*(1+3*im1);
    for(int k=0;k<n;k++){F u=n>1?k/(F)(n-1):1;F a=ST[i][1]+q.A-L*(1-u)+im1*2.2f*(1-u*.4f);F r=r1+(r0*powf(1-im1*.75f,1.6f)-r1)*(1-u)*(im1>0);F X,Y;unray(&cm,r*cosf(a),r*sinf(a),&X,&Y);F w=B*(.25f+.75f*u*u);sp(sb,X,Y,v(ST[i][3]*w,ST[i][4]*w,ST[i][5]*w));}}}
  if(!q.hit&&q.night>0){F X,Y;unray(&cm,0,0,&X,&Y);F b=.8f*q.night+4*powf(cl((t-6.0f)/.8f),3)+.5f*sinf(t*31)*ss(6.6f,6.9f,t);F dip=1-.55f*ss(6.8f,7.08f,t);b*=dip;int R=90*SC;for(int j=-R;j<=R;j++)for(int i=-R;i<=R;i++){int xx=X+i,yy=Y+j;if(xx<0||yy<0||xx>=W||yy>=H)continue;F d2=((xx+.5f-X)*(xx+.5f-X)+(yy+.5f-Y)*(yy+.5f-Y))/SC/SC;F k=b*(3*expf(-d2/5)+.16f*expf(-d2/110)+.02f*expf(-d2/1200));F*p=sb+(yy*W+xx)*3;p[0]+=k*1.0f;p[1]+=k*.72f;p[2]+=k*.36f;}}
  // compose; br keeps the light that comes through, for the shafts
  #pragma omp parallel for
  for(int i=0;i<W*H;i++){F a=1-cov[i];for(int k=0;k<3;k++){F z=sb[i*3+k]*a;im[i*3+k]+=z;br[i*3+k]=mn(z,14);}}
  // dust in the beam
  int doV=sc.x>.02f&&q.open>.005f;if(doV){
   #pragma omp parallel for schedule(dynamic,6)
   for(int y=0;y<hh2;y++)for(int x=0;x<hw;x++){V R=ray(&cm,2*x+1,2*y+1);F len=sqrtf(dot(R,R));V rd=mul(R,1/len);F end=mn((-.02f-cm.C.y)/rd.y,4.5f);F rr=sqrtf(rd.x*rd.x+rd.z*rd.z);{F tt=(.55f*1.03f-cm.C.y)/(rd.y+.55f*rr);end=mn(end,mx(tt,.1f));}int n=44;F ds=end/n,j=fmodf(52.9829189f*fmodf(.06711056f*x+.00583715f*y+fr*.0f,1),1);F a=0;for(int k=0;k<n;k++){V p=add(cm.C,mul(rd,(k+j)*ds));F b=beam(&q,s,p);if(b>.002f){F d=.35f+1.5f*powf(noise(p.x*2.6f+t*.3f,p.y*2.6f-t*.22f,p.z*2.6f)*.6f+noise(p.x*8+t*.5f,p.y*8,p.z*8-t*.4f)*.4f,2);a+=b*d;}}
    F mu=dot(rd,s),ph=.35f+.65f*powf(cl(.5f+.5f*mu),4);F*o=vo+(y*hw+x)*3;F k=a*ds*ph*.115f;o[0]=k*sc.x;o[1]=k*sc.y;o[2]=k*sc.z;}
   blur(vo,hw,hh2,1.6f*SC+.3f);
   #pragma omp parallel for
   for(int y=0;y<H;y++)for(int x=0;x<W;x++){V k=smp(vo,hw,hh2,x*.5f-.25f,y*.5f-.25f);F*o=im+(y*W+x)*3;o[0]+=k.x;o[1]+=k.y;o[2]+=k.z;}}
  // motes and sparks
  {F h=t-THIT;for(int i=0;i<NM;i++){Mo*m=&MO[i];V p=m->p;p.x+=m->vl.x*.10f*t+.05f*sinf(t*.9f+m->ph);p.y+=m->vl.y*.10f*t+.04f*sinf(t*1.1f+m->ph*2);p.z+=m->vl.z*.10f*t;V cc;if(h>0){F e=1-expf(-h*1.9f);F a=m->ph*3.7f,ro=.12f+1.5f*m->s*e+.12f*h*m->s;p=v(ro*cosf(a+.25f*h),-.15f-(1.5f*fabsf(m->vl.y)*2)*e-.05f*h,ro*sinf(a+.25f*h));F tw=.55f+.45f*sinf(t*(7+m->ph*2)+m->ph*9);cc=mul(i%5?v(1.0f,.52f,.14f):v(.35f,.62f,1.3f),30*(.35f+m->s*.5f)*tw*(.10f+1.6f*expf(-h*1.1f))*(1-ss(3.4f,4.6f,h)));}
     else{F b=sc.x>0?beam(&q,s,p):0;cc=mul(add(mul(sc,b*2.6f),v(.02f*q.bounce,.015f*q.bounce,.01f*q.bounce)),m->s*2.4f);if(b<.01f)continue;}
     V D=sub(p,cm.C);if(D.y<.12f)continue;F X,Y;unray(&cm,D.x/D.y,D.z/D.y,&X,&Y);F r=(.8f+7.0f*fabsf(1/D.y-.42f))*SC;if(r>26*SC)r=26*SC;disc(im,X,Y,r,mul(cc,SC*SC*(1/(D.y*D.y)+.25f)));}}
  // shafts through the wheel
  if(t>5.6f){F*a=half(br,W,H),*b=half(a,W/2,H/2);free(a);int w=W/4,h=H/4;for(int i=0;i<w*h*3;i++)b[i]=mx(0,b[i]-.25f);F*o=malloc(w*h*12);F X,Y;unray(&cm,0,0,&X,&Y);X/=4;Y/=4;F G=(q.hit?.62f+.75f*q.pulse+1.6f*q.flash:.6f);
   #pragma omp parallel for
   for(int y=0;y<h;y++)for(int x=0;x<w;x++){V a=v(0,0,0);F wt=0,k=1;F jj=fmodf(52.98f*fmodf(.0671f*x+.00584f*y,1),1);for(int i=0;i<56;i++){F u=1-(i+jj)/56*.80f;a=add(a,mul(smp(b,w,h,X+(x-X)*u,Y+(y-Y)*u),k));wt+=k;k*=.972f;}a=mul(a,G/wt);F rr=sqrtf((x-X)*(x-X)+(y-Y)*(y-Y))*4/FO,mk=q.hit?mix(1,.10f+.90f*ss(.150f,.235f,rr),q.moon):1;V ti=q.hit?mixv(v(1,1,1),v(1.30f,.92f,.42f),q.moon):v(1,1,1);F*p=o+(y*w+x)*3;p[0]=a.x*mk*ti.x;p[1]=a.y*mk*ti.y;p[2]=a.z*mk*ti.z;}
   blur(o,w,h,.8f);
   #pragma omp parallel for
   for(int y=0;y<H;y++)for(int x=0;x<W;x++){V k=smp(o,w,h,(x-1.5f)/4,(y-1.5f)/4);F*p=im+(y*W+x)*3;p[0]+=k.x;p[1]+=k.y;p[2]+=k.z;}free(b);free(o);}
  // the word, out of the light: first the stem, then everything that hangs on it
  if(q.hit){F h=t-THIT;F X,Y;unray(&cm,0,0,&X,&Y);F hgt=302*SC*(3.05f/q.d>1?1+(3.05f/q.d-1)*.35f:1),k=wh/hgt;F line=ss(.10f,.42f,h),grow=powf(cl((h-.38f)/.85f),1.5f),hot=expf(-mx(0,h-.5f)*1.5f);F lx=X,wid=(ww/2.f-wsp)/k*ss(.38f,1.2f,h);
   int x0=X-hgt*.8f,x1=X+hgt*.8f,y0=Y-hgt*2.2f,y1=Y+hgt*2.2f;F fl=(1-ss(.42f,1.1f,h))*line;
   #pragma omp parallel for
   for(int y=0;y<H;y++)for(int x=x0<0?0:x0;x<W&&x<x1;x++){if(y<y0||y>=y1)break;F u=(x+.5f-lx+wid)*k+wsp,w=(y+.5f-Y)*k+wh*.5f;/* centre of the word on the axis once it is open */F a=0;if(u>=1&&w>=1&&u<ww-2&&w<wh-2){int i=u,j=w;F fx=u-i,fy=w-j;F*p=wd+j*ww+i;a=mix(mix(p[0],p[1],fx),mix(p[ww],p[ww+1],fx),fy);}
     F ds=fabsf(u-wsp)/ww,dy=fabsf(w-wh*.5f)/(wh*.5f);F ed=grow*1.0f-ds;a*=ss(-.02f,.05f,ed)*(1-ss(line*1.05f-.05f,line*1.05f,dy));F fro=expf(-powf((ed-.03f)*16,2))*(1-ss(.9f,1.3f,h));
     F ln=fl*expf(-powf((u-wsp)/(k*2.2f*SC),2))*expf(-dy*dy*.9f)*(1-ss(line*2.0f,line*2.2f,dy))*9;
     F sh=ss(.2f,1,h);V cc=mixv(v(1.0f,.86f,.62f),v(1.6f,1.45f,1.2f),1-w/wh);cc=mul(cc,a*(1.05f+5*hot+4*fro+1.1f*q.pulse)*sh+ln);F*p=im+(y*W+x)*3;F dk=1-.9f*a*sh*(1-hot);p[0]=p[0]*dk+cc.x;p[1]=p[1]*dk+cc.y;p[2]=p[2]*dk+cc.z;}
   // the name
   F nn=h-1.62f;if(nn>-.1f){
   #pragma omp parallel for
   for(int y=(int)(790*SC);y<H;y++)for(int x=0;x<W;x++){int i=mn(1919,x/SC),j=mn(1079,y/SC);F a=nm[j*1920+i];if(a<=0)continue;F dx=fabsf(i-960.f)/520;F low=j>950;F r=ss(0,.16f,(nn-(low?.5f:0))*1.25f-dx*.55f);F ho=expf(-mx(0,nn-dx*.45f)*3.2f);F gl2=expf(-powf((i-960.f+j*.35f-(nn-1.15f)*1500)/95,2));V cc=mul(mixv(v(1.15f,1.02f,.82f),v(.62f,.72f,.95f),low),(low?.55f:.95f)*(1+4*ho*(1-low)+1.6f*gl2));F*p=im+(y*W+x)*3;a*=r;p[0]=mix(p[0],cc.x,a);p[1]=mix(p[1],cc.y,a);p[2]=mix(p[2],cc.z,a);}}}
  // the blow runs outwards and bends what is behind it
  if(q.hit&&t-THIT<1.1f){F h=t-THIT,R=(60+1700*powf(h,.72f))*SC,wd2=(60+130*h)*SC,am=46*SC*expf(-h*2.6f);F X,Y;unray(&cm,0,0,&X,&Y);F*o=malloc(W*H*12);
   #pragma omp parallel for
   for(int y=0;y<H;y++)for(int x=0;x<W;x++){F dx=x-X,dy=y-Y,r=sqrtf(dx*dx+dy*dy)+1e-3f,z=(r-R)/wd2;F e=expf(-z*z),k=am*e*z*1.6f/r;F*p=o+(y*W+x)*3;if(e<.002f){memcpy(p,im+(y*W+x)*3,12);continue;}V a=smp(im,W,H,x-dx*k*1.25f,y-dy*k*1.25f),b=smp(im,W,H,x-dx*k,y-dy*k),c2=smp(im,W,H,x-dx*k*.75f,y-dy*k*.75f);F g2=.10f*e*expf(-h*3);p[0]=a.x+g2;p[1]=b.y+g2*.9f;p[2]=c2.z+g2*1.1f;}memcpy(im,o,W*H*12);free(o);}
  // glow
  {F*l[5];int w=W,h=H;l[0]=half(im,w,h);w/=2;h/=2;F*b=half(l[0],w,h);w/=2;h/=2;for(int i=0;i<w*h*3;i++)b[i]=mn(b[i],16);F*a1=b;blur(a1,w,h,2.2f*SC+.2f);F*a2=half(a1,w,h);int w2=w/2,h2=h/2;blur(a2,w2,h2,4*SC+.2f);F*a3=half(a2,w2,h2);int w3=w2/2,h3=h2/2;blur(a3,w3,h3,6*SC+.2f);
   F vg0=.42f;F end=1-ss(10.75f,11.45f,t);F X,Y;unray(&cm,0,0,&X,&Y);
   #pragma omp parallel for
   for(int y=0;y<H;y++){unsigned r=(y*7919u+fr*104729u)*2654435761u|1;for(int x=0;x<W;x++){F*p=im+(y*W+x)*3;V g1=smp(a1,w,h,(x-1.5f)/4,(y-1.5f)/4),g2=smp(a2,w2,h2,(x-3.5f)/8,(y-3.5f)/8),g3=smp(a3,w3,h3,(x-7.5f)/16,(y-7.5f)/16);F dx=(x-W*.5f)/(W*.5f),dy=(y-H*.5f)/(H*.5f),vg=1-vg0*powf(cl((dx*dx+dy*dy*.8f)/1.7f),1.2f);
     F ex=1.0f;V k=v(p[0]*.86f+.055f*g1.x+.06f*g2.x+.075f*g3.x,p[1]*.86f+.055f*g1.y+.06f*g2.y+.075f*g3.y,p[2]*.86f+.055f*g1.z+.06f*g2.z+.080f*g3.z);k=mul(k,vg*ex*end);
     F wh2=q.flash*.0f;F lum=k.x*.3f+k.y*.6f+k.z*.1f;r^=r<<13;r^=r>>17;r^=r<<5;F n=((r&0xffff)/65536.f+((r>>16)&0xffff)/65536.f-1);unsigned char*o=out+(y*W+x)*3;F cc[3]={k.x+wh2,k.y+wh2,k.z+wh2};(void)lum;for(int i=0;i<3;i++){F z=aces(cc[i]*.82f);z=z<=.0031308f?12.92f*z:1.055f*powf(z,1/2.4f)-.055f;z+=n*(.004f+.018f*z*(1-z)*1.6f)*(end>0?1:0);o[i]=(unsigned char)(cl(z)*255+.5f);}}}
   free(l[0]);free(a1);free(a2);free(a3);}
  fwrite(out,1,W*H*3,stdout);fflush(stdout);}
 return 0;}
