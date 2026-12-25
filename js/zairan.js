// Zairan in motion: what is inside the hole in his drum, the holes that he makes in the ground, and his shadow, which is not the shadow of a man.
// js/sim.js decides what hits and when; nothing here changes a fight.
import * as THREE from 'three';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z),
  R = Math.random,
  clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)),
  io = (t) => ((t = clamp(t)), t * t * (3 - 2 * t)),
  span = (f, a, b) => io((f - a) / (b - a)),
  hill = (f, a, b, c, d) => span(f, a, b) * (1 - span(f, c, d)),
  _a = V(),
  _b = V(),
  _c = V(),
  _m = new THREE.Matrix4();
/** the frame of `vic` at which the eye opens (blender/zairan.py) */
export const OPENS = 112;
const NOISE = `float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float cap(vec2 p,vec2 a,vec2 b,float r0,float r1){vec2 q=p-a,d=b-a;float t=clamp(dot(q,d)/dot(d,d),0.,1.);return length(q-d*t)-mix(r0,r1,t);}
`,
  UVV = 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  END = '\n#include <colorspace_fragment>\n}';
/** inside the drum: nearly nothing, now and then something that goes past, and sometimes it has noticed you */
const INSIDE = `varying vec2 u;uniform float t,eye,stir;uniform vec2 look;${NOISE}
void main(){float r=length(u);if(r>1.)discard;vec2 p=u*1.3;float s=n1(p*2.2+vec2(t*.21,-t*.13))*n1(p*4.1-vec2(t*.17,t*.1));vec3 c=vec3(.020,.0022,.0032)*smoothstep(.18,.55,s)*(.5+stir*1.6);
float g=fract(t*.045),x=mix(-1.7,1.7,g);float back=smoothstep(.34,.1,abs(length((u-vec2(x,.10*sin(t)))*vec2(1.,1.9))-.45));c+=vec3(.045,.007,.007)*back*stir;
if(eye>.001){float w=.80,y=u.y*1.05,l=w*w-u.x*u.x;float lid=max(0.,l)*.72*eye;float in_=smoothstep(.0,.03,lid-abs(y+.05*u.x));vec2 q=vec2(u.x,y)-look*vec2(.26,.12);float d=length(q);
float fib=n1(vec2(atan(q.y,q.x)*7.,d*5.));vec3 iris=mix(vec3(1.,.30,.05),vec3(1.,.66,.16),smoothstep(.12,.36,d+fib*.10))*(.62+.55*fib);iris*=smoothstep(.42,.36,d);vec3 ball=mix(vec3(.23,.045,.035),vec3(.10,.01,.015),smoothstep(.3,.8,d));
vec3 e=mix(ball,iris,smoothstep(.43,.40,d));float pu=smoothstep(.055,.03,abs(q.x)+.16*abs(q.y)*abs(q.y)*3.);e*=1.-pu*smoothstep(.40,.30,abs(q.y));e+=vec3(1.,.85,.7)*smoothstep(.055,.03,length(q-vec2(-.13,.15)));
e*=.45+.55*smoothstep(0.,.22,lid-abs(y));c=mix(c*(1.-.5*eye),e,in_);c+=vec3(.55,.10,.03)*eye*smoothstep(.16,.0,abs(lid-abs(y)))*step(abs(u.x),w)*.35;}
gl_FragColor=vec4(c,1.);${END}`;
/** a hole in the ground, torn like the skin of the drum. k: how far open, w: how close the answer is */
const HOLE = `varying vec2 u;uniform float t,k,w,sd,a;${NOISE}
void main(){float r=length(u),q=atan(u.y,u.x),j=.60+.13*sin(q*5.+sd)+.09*sin(q*11.+sd*2.)+.10*(n1(vec2(q*3.+sd,t*.6))-.5);j*=k*(1.+.05*w*sin(t*40.));
float in_=smoothstep(j,j-.05,r),rim=smoothstep(.16,.0,abs(r-j));float cr=smoothstep(.05,.0,abs(fract(q*1.114+n1(vec2(r*5.,sd))*.5)-.5)*r)*smoothstep(j+.42,j,r)*step(j,r);
vec3 c=mix(vec3(.75,.10,.09),vec3(1.,.42,.16),w)*rim*(.55+.9*w);c*=1.-in_*.92;float al=max(in_,max(rim*(.5+.4*w),cr*.85))*smoothstep(1.,.9,r);gl_FragColor=vec4(c,al*a);${END}`;
/** an arm that comes up out of it. It has one joint more than an arm should have. g: how far out, f: how far the fingers are shut */
const ARM = `varying vec2 u;uniform float t,g,f,sd,a,lit;${NOISE}
void main(){vec2 p=vec2(u.x,(u.y+1.)*.5);float top=.70*g;vec2 b0=vec2(.0,-.1),b1=vec2(.16*sin(sd),top*.36),b2=vec2(-.15*sin(sd+.8),top*.70),b3=vec2(.05*sin(sd*2.),top);
float d=min(cap(p,b0,b1,.115,.070),min(cap(p,b1,b2,.074,.054),cap(p,b2,b3,.058,.070)));
for(int i=0;i<5;i++){float s=(float(i)-2.)*.5,l=(i==0||i==4?.17:.25);vec2 k0=b3+vec2(s*.12,.02),k1=k0+vec2(s*.22*(1.-f*.7),l*.62),k2=k1+vec2(-s*.36*f+s*.06*(1.-f),l*.62*(1.-1.35*f));d=min(d,min(cap(p,k0,k1,.030,.022),cap(p,k1,k2,.022,.004)));}
d+=(n1(p*vec2(16.,11.)+vec2(sd,-t*2.))-.5)*.020;float in_=smoothstep(.006,-.006,d),e=smoothstep(.055,.0,abs(d))*(1.-in_*.75);
vec3 c=vec3(.012,.006,.012)*in_+mix(vec3(.62,.07,.07),vec3(1.,.36,.14),lit)*e*(.55+.7*lit);float lo=smoothstep(.0,.05,p.y);gl_FragColor=vec4(c,max(in_*.97,e*.55)*a*lo);${END}`;
/** his shadow. n: 0 a man in feathers, 1 three heads and arms that are too long. up: 1 when it stands, 0 when it lies on the ground */
const SHADOW = `varying vec2 u;uniform float t,n,a,arms,up;${NOISE}
float head(vec2 p,vec2 c,float s,float tilt){p-=c;p=mat2(cos(tilt),sin(tilt),-sin(tilt),cos(tilt))*p;p/=s;float d=length(p*vec2(1.15,1.))-.115;for(int i=0;i<2;i++){float g=i==0?1.:-1.;d=min(d,cap(p,vec2(g*.07,.07),vec2(g*.17,.21),.030,.018));d=min(d,cap(p,vec2(g*.17,.21),vec2(g*.13,.34),.018,.002));}d=min(d,cap(p,vec2(.0,-.06),vec2(.02,-.17),.075,.05));return d*s;}
void main(){vec2 p=vec2(u.x*1.5,(u.y+1.)*.75);float w=sin(t*1.3)*.02;p.x+=(p.y*p.y)*.05*sin(t*.7);
float robe=max(abs(p.x)-mix(.30,.13,smoothstep(.0,.92,p.y))-.02*sin(p.x*40.)*step(p.y,.1),p.y-.95);robe=min(robe,cap(p,vec2(-.20,.90),vec2(.20,.90),.075,.075));float d=robe;
d=min(d,head(p,vec2(w,1.13),mix(1.+.5*n,1.,up),w*3.));if(n>.01){float o=mix(.60,.31,up)*n,y=1.13-mix(.16,.16,up)*n;d=min(d,head(p,vec2(-o,y+w),mix(1.55,1.,up)*(.4+.6*n),.42*n+w*4.));d=min(d,head(p,vec2(o,y-w),mix(1.55,1.,up)*(.4+.6*n),-.42*n+w*3.));d=min(d,min(cap(p,vec2(-.1,.92),vec2(-o,y-.12),.07,.05),cap(p,vec2(.1,.92),vec2(o,y-.12),.07,.05)));}
for(int i=0;i<2;i++){float g=i==0?1.:-1.;vec2 s=vec2(g*.22,.90),e=mix(vec2(g*.30,.58),vec2(g*(.60+.05*sin(t+g)),1.12+.06*g),arms),k=mix(vec2(g*.27,.34),vec2(g*(1.02+.03*sin(t*1.7)),.70+.10*sin(t*.9+g)),arms),h=mix(vec2(g*.27,.30),vec2(g*1.14,.30+.10*sin(t*.9+g)),arms);d=min(d,min(cap(p,s,e,.052,.036),min(cap(p,e,k,.036,.028),cap(p,k,h,.028,.030))));
for(int j=0;j<4;j++){float q=(float(j)-1.5);vec2 f0=h+vec2(q*.022,-.02),f1=f0+vec2(q*.05,-.13)*mix(.35,1.,arms);d=min(d,cap(p,f0,f1,.014,.002));}}
float soft=mix(.045,.012,up);d+=(n1(p*13.+vec2(0.,-t*1.6))-.5)*mix(.012,.030,up);float in_=smoothstep(soft,-soft,d);float e=up*smoothstep(.07,.0,abs(d))*(1.-in_);float foot=smoothstep(.0,.06,p.y);
gl_FragColor=vec4(vec3(.62,.09,.05)*e*.8,max(in_,e*.5)*a*mix(1.,foot,up));${END}`;
const mesh = (scene, w, h, frag, uni, order) => {
  const u = Object.fromEntries(Object.entries(uni).map(([k, v]) => [k, { value: v }])),
    m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.ShaderMaterial({
        uniforms: u,
        vertexShader: UVV,
        fragmentShader: frag,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );
  m.frustumCulled = false;
  m.renderOrder = order;
  m.visible = false;
  m.u = u;
  scene.add(m);
  return m;
};
/** the same things for a picture in js/zairan_scenes.js, added to g */
export const DARK = {
  inside: (g) => mesh(g, 0.4, 0.4, INSIDE, { t: 0, eye: 0, stir: 0.5, look: new THREE.Vector2() }, 0),
  hole: (g) => mesh(g, 1, 1, HOLE, { t: 0, k: 0, w: 0, sd: 2.4, a: 1 }, 3),
  arm: (g) => mesh(g, 1.5, 2.3, ARM, { t: 0, g: 0, f: 0, sd: 1.9, a: 1, lit: 0 }, 9),
};
const N = 7; // holes that can be open at once

/** goes with every actor called zairan: the Actor in view.js makes one */
export class Hollow {
  constructor(a) {
    this.a = a;
    this.view = a.view;
    this.t = R() * 50;
    this.f = 0;
    /** what a cutscene wants instead: eye 0 to 1, look [x, y]; shade { to, n, a, arms, k } lies on the ground toward `to` (as yaw),
     *  k times as long as he is, and 0 leaves him the shadow of a man; wall { x, y, z, k, a, n, arms } stands */
    this.ask = null;
    this.eye = this.stir = this.dim = this.three = this.stand = this.flat = 0;
    const s = this.view.scene;
    this.in = mesh(s, 0.4, 0.4, INSIDE, { t: 0, eye: 0, stir: 0.4, look: new THREE.Vector2() }, 0);
    this.in.material.transparent = false;
    this.in.material.depthWrite = true;
    this.holes = Array.from({ length: N }, (_, i) => {
      const g = mesh(s, 1, 1, HOLE, { t: 0, k: 0, w: 0, sd: i * 2.4, a: 1 }, 3),
        arm = mesh(s, 1.5, 2.3, ARM, { t: 0, g: 0, f: 0, sd: i * 1.9 + 1, a: 1, lit: 0 }, 9);
      g.rotation.x = -Math.PI / 2;
      return { g, arm, on: 0, t: 0, q: null };
    });
    this.big = mesh(s, 1.9, 3.4, ARM, { t: 0, g: 0, f: 0, sd: 0.6, a: 1, lit: 0 }, 8);
    this.low = mesh(s, 2.7, 1.75, SHADOW, { t: 0, n: 0, a: 0, arms: 0, up: 0 }, 2); // on the ground
    this.low.rotation.x = -Math.PI / 2;
    this.high = mesh(s, 6.4, 4.9, SHADOW, { t: 0, n: 1, a: 0, arms: 1, up: 1 }, 7); // standing, in front of the light of a super
    // the hair at the back of his head, between the braids: in a story he is seen from behind more often than in a fight
    const sk = a.look.skeleton,
      head = sk.bones.findIndex((b) => b.name === 'head'),
      G = new THREE.SphereGeometry(1, 40, 12, Math.PI - 0.2, Math.PI + 0.4, 0.3, 2.2),
      q = G.attributes.position;
    for (let i = 0; i < q.count; i++) {
      const k = 1 + 0.035 * Math.sin(Math.atan2(q.getX(i), -q.getZ(i)) * 22);
      q.setXYZ(i, q.getX(i) * 0.098 * k, q.getY(i) * 0.14 + 1.7, q.getZ(i) * 0.108 * k - 0.004);
    }
    G.computeVertexNormals();
    this.nape = new THREE.Mesh(G, new THREE.MeshLambertMaterial({ color: '#201820', side: THREE.DoubleSide, flatShading: true }));
    this.nape.applyMatrix4(sk.boneInverses[head]);
    this.nape.frustumCulled = false;
    sk.bones[head].add(this.nape);
    const play = a.play.bind(a),
      phys = a.physics.bind(a);
    a.play = (c, f, blend) => ((this.f = f), play(c, f, blend));
    a.physics = (w) => {
      phys(w);
      this.tick();
    };
  }
  get all() {
    return [this.in, this.big, this.low, this.high, ...this.holes.flatMap((h) => [h.g, h.arm])];
  }
  dispose() {
    for (const m of [...this.all, this.nape]) {
      m.removeFromParent();
      m.geometry.dispose();
      m.material.dispose();
    }
  }
  stiff() {}
  /** the picture that he was in is over */
  hide() {
    this.ask = null;
    this.flat = this.three = this.eye = 0;
    this.cast(true);
    for (const m of this.all) m.visible = false;
  }
  /** the shadow of the man himself, which is in the way when the other one is there */
  cast(on) {
    if (this.own === !on) return;
    this.own = !on;
    this.a.model.traverse((o) => o.isMesh && !o.userData.ink && (o.castShadow = on));
  }
  /** in cutscenes: he only has another lap when he sits, not when he kneels; and where he leaves the drum outside, all of it stays there */
  lay(on, no) {
    this.drumOn = !no?.test('drum');
    return [on === 'kneel' ? false : on, this.drumOn ? no : new RegExp(`${no.source}|^(hole|hoof)$`)];
  }
  /** which part of him leads a blow, for the line it draws in the air */
  lead(m) {
    return { hp: 'hoof', jp: 'hoof', chp: 'drum', s2: 'hoof' }[m];
  }
  get p() {
    const v = this.view,
      i = v.actors.indexOf(this.a);
    return v.mode === 'fight' && i >= 0 ? v.F?.p[i] : null;
  }
  mine(p) {
    return !!p && this.view.F?.p[p.idx] === p && this.view.actors[p.idx] === this.a;
  }

  // ---------- events
  event(e) {
    if (e.type === 'gone' && e.q.kind === 'hole') {
      const h = this.holes.find((q) => q.q === e.q);
      if (h && h.q.t < h.q.from) h.on = 2; // struck in time: it closes and nothing comes
      return;
    }
    if (!this.mine(e.p)) return;
    const { fx } = this.view;
    switch (e.type) {
      case 'hollow':
        this.stir = 2.2;
        this.breath(e.x, 1.2, 14, 0.5);
        break;
      case 'into':
        this.stir = 2.4;
        this.breath(e.x, 1.0, 26, 0.9);
        break;
      case 'outof':
        this.smoke(e.x, 0.15, 16, 0.05);
        this.view.brute.gust(e.x, 0.6);
        break;
      case 'cost': {
        // the light in him goes down for a moment, and what he has paid goes into the drum
        this.dim = 1;
        const c = this.a.at('chest', _a),
          d = this.a.at('drum', _b);
        for (let i = 0; i < 12; i++) {
          const n = 14 + i;
          const q = fx.add.put(
            0,
            c.x + (R() - 0.5) * 0.12,
            c.y + (R() - 0.5) * 0.2,
            c.z + 0.12,
            (d.x - c.x) / n,
            (d.y - c.y) / n,
            0,
            0.075,
            n,
            1,
            0.82,
            0.5,
            0.8,
          );
          q.gs = -0.003;
        }
        fx.add.put(2, c.x, c.y, c.z + 0.2, 0, 0, 0, 0.42, 16, 1, 0.75, 0.45, 0.8).gs = -0.024;
        break;
      }
      case 'drain': {
        const o = this.view.actors[1 - e.p.idx].at('chest', _a),
          d = this.a.at('drum', _b);
        for (let i = 0; i < 5 + e.n / 6; i++) {
          const n = 16 + R() * 12,
            q = fx.add.put(
              1,
              o.x,
              o.y + (R() - 0.5) * 0.5,
              0.3,
              (d.x - o.x) / n,
              (d.y - o.y) / n + 0.006 * (R() - 0.5),
              0,
              0.04,
              n,
              0.55,
              0.85,
              1,
              0.9,
            );
          q.st = 60;
          q.drag = 1;
        }
        this.stir = 2;
        break;
      }
      case 'unheard':
        // no sound, no flash: the air is simply not there any more
        for (let i = 0; i < 3; i++)
          fx.mix.put(2, e.x, 1.1, 0.25, 0, 0, 0, 0.35 + i * 0.22, 18 + i * 3, 0.03, 0.01, 0.03, 0.85).gs = 0.075 + i * 0.012;
        fx.add.put(2, e.x, 1.1, 0.3, 0, 0, 0, 0.3, 18, 0.95, 0.2, 0.14, 0.7).gs = 0.1;
        this.smoke(e.x, 0.1, 22, 0.13);
        this.view.brute.gust(e.x, 1.7);
        this.view.brute.crater(e.x, 0.85, 5);
        this.view.shake = Math.max(this.view.shake, 0.14);
        this.view.brute.hold = this.view.amp ? 0.12 : 0.06;
        this.view.duck?.(0.02);
        this.quiet = 26;
        break;
      case 'super':
        this.view.duck?.(e.lv > 1 ? 0.02 : 0.1);
        this.quiet = e.lv > 1 ? 80 : 30;
        break;
      case 'cineHit':
        if (e.end) {
          const x = e.o.x;
          this.view.brute.crater(x, 1.5, 12);
          this.smoke(x, 0.1, 34, 0.14);
          this.quiet = 1;
        }
        break;
    }
  }
  /** dark that runs along the ground, away from x */
  smoke(x, y, n, v) {
    const M = this.view.fx.mix;
    for (let i = 0; i < n; i++) {
      const s = i % 2 ? 1 : -1,
        q = M.put(
          4,
          x + s * R() * 0.25,
          y + R() * 0.12,
          -0.35 + R() * 0.8,
          s * (0.2 + R()) * v,
          0.004 + R() * 0.014,
          0,
          0.1 + R() * 0.16,
          26 + R() * 22,
          0.045,
          0.025,
          0.045,
          0.72,
        );
      q.gs = 0.005;
      q.drag = 0.93;
      q.rot = R() * 6;
    }
  }
  /** the drum breathes in: small dark things come to it from everywhere */
  breath(x, y, n, r) {
    const d = this.a.at('drum', _b),
      M = this.view.fx.mix;
    for (let i = 0; i < n; i++) {
      const a = R() * 6.28,
        l = r * (0.6 + R() * 0.8),
        k = 9 + R() * 9,
        X = d.x + Math.cos(a) * l,
        Y = d.y + Math.sin(a) * l;
      const q = M.put(4, X, Y, d.z + 0.2, (d.x - X) / k, (d.y - Y) / k, 0, 0.07 + R() * 0.05, k, 0.05, 0.02, 0.04, 0.8);
      q.gs = -0.002;
      q.rot = R() * 6;
    }
    this.view.fx.add.put(2, d.x, d.y, d.z + 0.25, 0, 0, 0, r * 0.9, 12, 0.9, 0.2, 0.14, 0.7).gs = -r * 0.07;
  }
  /** what he throws is drawn here */
  spawn(q) {
    if (!/^(hole|gate|hand)$/.test(q.kind)) return false;
    if (!this.mine(q.o)) return false;
    const h = this.holes.find((k) => !k.on) || this.holes[0];
    Object.assign(h, {
      on: 1,
      t: 0,
      q,
      x: q.x,
      size: q.kind === 'hand' ? (q.n === 5 ? 2.3 : 1.7) : q.kind === 'gate' ? 1.7 : 1.75,
      big: q.kind === 'hand' && q.n === 5,
    });
    return true;
  }

  // ---------- every step
  tick() {
    const a = this.a,
      c = a.name,
      f = this.f,
      calm = this.view.calm;
    this.t += 1 / 60;
    if (this.quiet && --this.quiet === 0 && this.p && this.view.F.phase === 'fight') this.view.duck?.(0.34);
    // the inside of the drum sits where the tear is, and faces where the drum faces
    const show = a.root.visible && this.drumOn !== false && !a.dark,
      I = this.in,
      C = a.at('drum', _a),
      Nn = a.at('drumN', _b).sub(C).normalize(),
      U = a.at('drumU', _c).sub(C).normalize();
    I.visible = show;
    _m.makeBasis(V().crossVectors(U, Nn), U.clone(), Nn.clone());
    I.quaternion.setFromRotationMatrix(_m);
    I.position.copy(C).addScaledVector(Nn, -0.006);
    I.scale.setScalar(a.size || 1);
    const want =
      this.ask?.eye ??
      (c === 'vic'
        ? f < OPENS
          ? 0
          : 1
        : c === 'cine'
          ? hill(f, 40, 44, 66, 72)
          : c === 'win2'
            ? hill(f, 38, 42, 70, 76)
            : c === 's3'
              ? hill(f, 10, 13, 20, 26) * 0.8
              : 0);
    this.eye += (want - this.eye) * (c === 'vic' ? 0.42 : 0.3);
    this.stir += ((this.eye > 0.1 ? 1.4 : 0.55) - this.stir) * 0.05;
    const u = I.u;
    u.t.value = this.t;
    u.eye.value = this.eye < 0.02 ? 0 : this.eye * (calm ? 1 : 1 + 0.05 * Math.sin(this.t * 31));
    u.stir.value = this.stir;
    const g = Math.floor(this.t / 0.85); // it looks about in jerks, and then at you
    if (this.ask?.look) u.look.value.lerp(_z.set(...this.ask.look), 0.3);
    else if (c === 'vic' && f > OPENS + 16) u.look.value.lerp(_z.set(0, 0), 0.5);
    else u.look.value.lerp(_z.set(Math.sin(g * 4.1), Math.sin(g * 7.7) * 0.7), 0.4);
    this.openings();
    this.shadows(c, f);
  }
  openings() {
    for (const h of this.holes) {
      if (!h.on) continue;
      const q = h.q,
        live = this.p && this.view.F.proj.includes(q);
      if (!this.p || h.t > 200) {
        h.on = 0;
        h.g.visible = h.arm.visible = false;
        continue;
      }
      if (!(this.view.brute.still || this.view.F.freeze > 0)) h.t++;
      const due = q.kind === 'gate' ? 15 : q.from,
        t = h.on === 2 ? 0 : live ? q.t : Math.max(due, h.t),
        G = h.g.u,
        A = h.arm.u,
        w = span(t, due - 13, due);
      if (h.on === 2) h.shut = (h.shut || 0) + 0.12;
      else h.shut = 0;
      const open = span(t, 0, 9) * (1 + 0.16 * w) * (1 - span(t, due + 14, due + 30)) * (1 - Math.min(1, h.shut));
      if (open <= 0.01 && h.t > 9) {
        h.on = 0;
        h.g.visible = h.arm.visible = false;
        continue;
      }
      h.g.visible = true;
      h.g.position.set(h.x, 0.022, 0.05);
      h.g.scale.set(h.size, h.size * 0.86, 1);
      G.t.value = this.t;
      G.k.value = open;
      G.w.value = q.kind === 'gate' ? 0.5 + 0.5 * w : w;
      const M = this.view.fx;
      if (h.on === 1 && h.t % 3 === 0 && t < due)
        M.mix.put(
          4,
          h.x + (R() - 0.5) * h.size * 0.5,
          0.05,
          0.15 + R() * 0.2,
          0,
          0.012 + 0.03 * w + R() * 0.01,
          0,
          0.07 + R() * 0.06,
          20 + 16 * w,
          0.05,
          0.02,
          0.04,
          0.6,
        ).gs = 0.002;
      // the last moments before it answers: a line of light goes up out of the hole. This is the time to block
      if (h.on === 1 && q.kind !== 'gate' && w > 0 && t < due && h.t % 2 === 0) {
        const s = M.add.put(1, h.x + (R() - 0.5) * h.size * 0.55, 0.05, 0.3, 0, 0.05 + R() * 0.06, 0, 0.035, 16, 1, 0.34, 0.16, 0.9);
        s.st = 40;
      }
      const up = q.kind === 'gate' || h.on === 2 ? 0 : t < due ? 0.13 * w : hill(t, due - 1, due + 3, due + 12, due + 24);
      h.arm.visible = up > 0.01;
      const H = h.big ? 1.45 : q.kind === 'hand' ? 1.0 : 1.12;
      h.arm.scale.set(H, H, 1);
      h.arm.position.set(h.x, 1.15 * H - 0.02, 0.22);
      A.t.value = this.t;
      A.g.value = up;
      A.f.value = span(t, due + 2, due + 8);
      A.lit.value = 1 - span(t, due, due + 9);
      A.a.value = 1 - span(t, due + 14, due + 24);
      if (t >= due && !h.done && h.on === 1) {
        h.done = q;
        this.smoke(h.x, 0.1, h.big ? 24 : 12, 0.09);
        this.view.brute.gust(h.x, h.big ? 1.3 : 0.6);
        this.view.brute.clods?.(h.x, h.big ? 12 : 5, 0, 1);
        this.view.brute.rock(h.big ? 0.14 : 0.05);
        this.view.say?.('opens', h.big ? 1.2 : 0.85, h.x);
      }
      if (h.done !== q) h.done = null;
    }
  }
  shadows(c, f) {
    if (this.ask?.shade !== undefined || this.ask?.wall) return this.told();
    const a = this.a,
      p = this.p,
      F = this.view.F,
      x = a.root.position.x,
      z = a.root.position.z,
      sup = p && (/^sup3?$/.test(p.move || '') || c === 'cine') && F.phase !== 'end',
      full = p && p.meter >= 300 && F.phase === 'fight',
      vic = c === 'vic' || c === 'win2';
    // on the ground, whenever the bar is full: it has come up to him and is waiting
    const n = sup || full || vic ? 1 : 0;
    this.three += (n - this.three) * (n ? 0.06 : 0.12);
    this.flat += ((n && a.root.visible ? 1 : 0) - this.flat) * 0.09;
    const L = this.low;
    L.visible = this.flat > 0.02;
    this.cast(!L.visible);
    if (L.visible) {
      // it lies beside him, on the side away from the other one, where it can be seen
      const d = vic ? 1 : -a.face,
        q = 1.44; // almost straight to the side: the ground is seen from so low that nothing else would be readable
      L.rotation.z = -d * q;
      L.position.set(x + d * Math.sin(q) * 0.86, 0.018, z - Math.cos(q) * 0.86);
      L.u.t.value = this.t;
      L.u.n.value = this.three;
      L.u.arms.value = this.three * (sup ? 1 : 0.55 + 0.25 * Math.sin(this.t * 0.8));
      L.u.a.value = 0.82 * this.flat * (1 - 0.6 * Math.min(1, a.root.position.y));
    }
    // and behind him, as tall as a hill, while it uses him
    const k = !p ? 0 : c === 'cine' ? hill(f, 72, 100, 160, 186) : p.move === 'sup' ? hill(f, 4, 22, 74, 96) : p.move === 'sup3' ? 0 : 0;
    const H = this.high;
    H.visible = k > 0.01;
    if (H.visible) {
      const s = (c === 'cine' ? 0.9 : 0.6) * (0.7 + 0.3 * k);
      H.position.set(x - a.face * 0.3, 2.3 * s, -1.28);
      H.scale.set(s, s, 1);
      H.u.t.value = this.t;
      H.u.a.value = k * 0.93;
      H.u.arms.value = c === 'cine' ? 0.55 + 0.45 * hill(f, 90, 120, 150, 158) : 1;
    }
    // in the last super the shadow's hand goes where he cannot reach
    const B = this.big,
      o = p && F.other(p),
      g = p && c === 'cine' ? hill(f, 84, 102, 158, 178) : 0;
    B.visible = g > 0.01;
    if (B.visible) {
      B.position.set(o.x, 1.7 - 0.02, -0.32);
      B.u.t.value = this.t;
      B.u.g.value = g * (0.52 + 0.16 * clamp(o.y / 1.4));
      B.u.f.value = 0.62 * span(f, 96, 112);
      B.u.lit.value = hill(f, 94, 97, 98, 112) + hill(f, 124, 127, 128, 140) + hill(f, 158, 160, 162, 176);
      B.u.a.value = 1 - span(f, 164, 178);
    }
  }
  /** the shadow in a cutscene lies where the picture needs it */
  told() {
    const { shade: q, wall: w } = this.ask,
      { x, y, z } = this.a.root.position,
      L = this.low,
      H = this.high;
    L.visible = !!q && q.a > 0.01;
    this.cast(!L.visible);
    if (L.visible) {
      const k = q.k ?? 1;
      L.rotation.z = q.to + Math.PI;
      L.scale.set(q.wide ?? 1, k, 1);
      L.position.set(x + Math.sin(q.to) * 0.86 * k, 0.018, z + Math.cos(q.to) * 0.86 * k);
      L.u.t.value = this.t;
      L.u.n.value = q.n ?? 1;
      L.u.arms.value = q.arms ?? 0.6;
      L.u.a.value = 0.86 * q.a;
    }
    H.visible = !!w && w.a > 0.01;
    if (H.visible) {
      H.position.set(x + (w.x || 0), y + (w.y ?? 2.3), z + (w.z ?? -1.4));
      H.scale.set(w.k ?? 1, w.k ?? 1, 1);
      H.u.t.value = this.t;
      H.u.n.value = w.n ?? 1;
      H.u.arms.value = w.arms ?? 1;
      H.u.a.value = w.a;
    }
  }
  /** after both have been posed */
  late(F) {
    const p = this.p,
      a = this.a;
    if (!p) return;
    if (this.dim > 0.02 && p.stop <= 0) this.dim *= 0.93;
    const gone = p.state === 'cine' ? hill(this.f, 70, 90, 160, 190) * 0.72 : p.move === 'sup' ? hill(p.f, 8, 22, 76, 96) * 0.72 : 0,
      k = Math.max(this.dim > 0.02 ? this.dim * 0.8 : 0, gone);
    if (k > 0.02 && !(a.flash > 0)) {
      a.look.flashColor.value.set('#050207');
      a.look.flash.value = k;
    }
    // stepping into the drum: he folds up into it
    if (p.move === 's2' && p.stop <= 0) {
      const s = p.f < 13 ? 1 - span(p.f, 9, 13) * 0.85 : p.f > 25 ? span(p.f, 25, 31) : 1;
      if (s < 1) {
        a.root.scale.y *= Math.max(0.12, s);
        this.in.visible = false;
      }
      if (p.f > 24 && p.f < 32) this.smoke(p.x, 0.1, 3, 0.05);
    }
  }
}
const _z = new THREE.Vector2();

// ---------- the last blow (js/brute.js asks for these)
/** first everything is silent, and the hole is already open under them */
export function hush(B, L) {
  B.view.duck?.(0);
  B.view.stage.cheer = 0;
  B.say('hush', 1.1, L.o.x);
  const k = B.view.actors[L.p.idx]?.kit;
  if (k?.holes) k.last(L.o);
}
/** and when they are down, something looks out at them and shuts */
export function shuts(B, L) {
  const x = L.o.x,
    k = B.view.actors[L.p.idx]?.kit;
  B.crater(x, 1.2, 7);
  B.kick(0, -1, 3.2, 0.05, x, 0.4);
  B.rock(0.16);
  B.gust(x, 1.7);
  B.say('opens', 1.3, x);
  B.view.stage.cheer = 0;
  k?.smoke?.(x, 0.1, 30 * B.many, 0.13);
}
Hollow.prototype.last = function (o) {
  const h = this.holes.find((k) => !k.on) || this.holes[0],
    q = { kind: 'hand', from: 34, t: 0, n: 5 };
  Object.assign(h, { on: 1, t: 0, q, x: o.x, size: 2.6, big: true });
};
/** what comes away from his dress (js/wear.js): crow feathers, iron plates, strips and a bell. He stays dressed */
export const PIECES = [
  [1, 'cloth', [['crow', (x, y, z) => x < -0.02 && y > 1.7]]],
  [1, 'plate', [['plate', (x, y, z) => z > 0.05 && x < -0.03 && y > 1.2]]],
  [1, 'cloth', [['t1', (x, y, z) => y < 1.0 && z > 0.1]]],
  [1, 'cloth', [['mantle', (x, y, z) => x > 0.1 && y > 1.3]]],
  [2, 'plate', [['plate', (x, y, z) => z > 0.05 && x > 0.03 && y > 1.2]]],
  [2, 'plate', [['iron', (x, y) => x > 0.03 && y > 1.85]]],
  [2, 'cloth', [['crow', (x, y) => x > 0.02 && y > 1.7]]],
  [2, 'cloth', [['t0', (x, y, z) => y < 1.0 && x > 0.1]]],
  [2, 'plate', [['plate', (x, y, z) => z < -0.05 && y > 1.1 && x < 0]]],
  [2, 'cloth', [['mantle', (x, y, z) => x < -0.1 && y > 1.3]]],
];
