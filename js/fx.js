// Effects: pooled billboards (sparks, dust, rings, flashes), blade trails, lightning.
import * as THREE from 'three';
const VS = `attribute vec3 p,v;attribute vec4 c,d;varying vec2 u;varying vec4 q;varying float k;
void main(){u=position.xy*2.;q=c;k=d.z;vec4 m=viewMatrix*vec4(p,1.);vec2 s=(viewMatrix*vec4(v,0.)).xy;float L=length(s);vec2 e;if((k>5.5||k>.5&&k<1.5)&&L>.0001){vec2 a=s/L;e=a*position.x*d.x*(1.+L*d.w)*2.+vec2(-a.y,a.x)*position.y*d.x*.32;}else{float a=d.y;e=mat2(cos(a),sin(a),-sin(a),cos(a))*position.xy*d.x*2.;}m.xy+=e;gl_Position=projectionMatrix*m;}`;
const FS = `varying vec2 u;varying vec4 q;varying float k;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
void main(){float r=length(u),a=0.;vec3 c=q.rgb;
if(k<.5)a=smoothstep(1.,.0,r)*smoothstep(1.,.0,r);
else if(k<1.5){a=smoothstep(1.,.0,abs(u.y))*smoothstep(1.,.55,abs(u.x));c=mix(c,vec3(1.),smoothstep(.55,.0,abs(u.y))*.7);}
else if(k<2.5){a=smoothstep(.80,.9,r)*smoothstep(1.,.93,r);}
else if(k<3.5){float t=atan(u.y,u.x);float w=.34+.30*abs(sin(t*4.+1.))+.36*pow(abs(sin(t*2.5)),6.);a=smoothstep(w,w-.12,r);c=mix(c,vec3(1.),smoothstep(w*.75,w*.3,r));}
else if(k<4.5){float t=atan(u.y,u.x);float w=.78+.12*sin(t*5.)+.09*sin(t*3.+2.);a=smoothstep(w,w-.08,r);c*=mix(.72,1.05,smoothstep(-.5,.5,u.y+u.x*.3));}
else if(k>5.5){float w=.85*(1.-pow(max(0.,-u.x),1.5))*smoothstep(1.,-.2,u.x);a=smoothstep(w,w*.55,abs(u.y))*(1.-step(.62,h(floor(vec2(u.y*7.+3.,1.))))*smoothstep(-.2,.7,u.x));}
else{a=pow(max(0.,1.-r),2.)*1.4+max(0.,(1.-abs(u.y)*26.))*(1.-abs(u.x));}
gl_FragColor=vec4(c,a*q.a);
#include <colorspace_fragment>
}`;
const REST = {
    x: 0,
    y: 0,
    z: 0,
    vx: 0,
    vy: 0,
    vz: 0,
    g: 0,
    drag: 1,
    life: 20,
    r: 1,
    gc: 1,
    b: 1,
    a: 1,
    s: 0.1,
    gs: 0,
    rot: 0,
    vr: 0,
    k: 0,
    st: 8,
    floor: 0,
  },
  KEYS = Object.keys(REST),
  VALS = Object.values(REST),
  NONE = {};
class Pool {
  constructor(scene, n, add) {
    this.n = n;
    this.i = 0;
    this.L = Array.from({ length: n }, () => ({ life: 0 }));
    const g = (this.geo = new THREE.InstancedBufferGeometry());
    g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    for (const [k, s] of [
      ['p', 3],
      ['v', 3],
      ['c', 4],
      ['d', 4],
    ]) {
      this[k] = new THREE.InstancedBufferAttribute(new Float32Array(n * s), s).setUsage(THREE.DynamicDrawUsage);
      g.setAttribute(k, this[k]);
    }
    const m = new THREE.Mesh(
      g,
      new THREE.ShaderMaterial({
        vertexShader: VS,
        fragmentShader: FS,
        transparent: true,
        depthWrite: false,
        depthTest: true,
        blending: add ? THREE.AdditiveBlending : THREE.NormalBlending,
      }),
    );
    m.frustumCulled = false;
    m.renderOrder = add ? 12 : 10;
    scene.add(m);
  }
  /** o: what differs from REST. Nothing is allocated here: the pool is reused */
  emit(o) {
    const q = this.L[(this.i = (this.i + 1) % this.n)];
    for (let i = 0; i < KEYS.length; i++) {
      const v = o[KEYS[i]];
      q[KEYS[i]] = v === undefined ? VALS[i] : v;
    }
    q.max = q.life;
    return q;
  }
  /** the same without an object to describe it; set the rest on what comes back */
  put(k, x, y, z, vx, vy, vz, s, life, r, gc, b, a) {
    const q = this.emit(NONE);
    q.k = k;
    q.x = x;
    q.y = y;
    q.z = z;
    q.vx = vx;
    q.vy = vy;
    q.vz = vz;
    q.s = s;
    q.life = q.max = life;
    q.r = r;
    q.gc = gc;
    q.b = b;
    q.a = a;
    return q;
  }
  update() {
    let n = 0;
    const { p, v, c, d } = this;
    for (const q of this.L) {
      if (q.life <= 0) continue;
      q.life--;
      q.vx *= q.drag;
      q.vy = q.vy * q.drag - q.g;
      q.vz *= q.drag;
      q.x += q.vx;
      q.y += q.vy;
      q.z += q.vz;
      q.s += q.gs;
      q.rot += q.vr;
      if (q.floor && q.y < 0.03) {
        q.y = 0.03;
        q.vy *= -0.35;
        q.vx *= 0.7;
      }
      const t = q.life / q.max;
      p.setXYZ(n, q.x, q.y, q.z);
      v.setXYZ(n, q.vx, q.vy, q.vz);
      c.setXYZW(n, q.r, q.gc, q.b, q.a * Math.min(1, t * 2.2));
      d.setXYZW(n, Math.max(0, q.s * (q.k === 1 ? 0.4 + 0.6 * t : 1)), q.rot, q.k, q.st);
      n++;
    }
    this.geo.instanceCount = n;
    for (const a of [p, v, c, d]) {
      a.clearUpdateRanges();
      a.addUpdateRange(0, n * a.itemSize);
      a.needsUpdate = true;
    }
  }
}
export class Trail {
  constructor(scene, color = '#dff2ff', max = 9) {
    this.max = max;
    const n = (this.n = max * 5);
    this.pts = [];
    const g = (this.g = new THREE.BufferGeometry());
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 6), 3));
    g.setAttribute('a', new THREE.BufferAttribute(new Float32Array(n * 2), 1));
    const ix = [];
    for (let i = 0; i < n - 1; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    g.setIndex(ix);
    this.m = new THREE.Mesh(
      g,
      new THREE.ShaderMaterial({
        side: THREE.DoubleSide,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { c: { value: new THREE.Color(color) } },
        vertexShader:
          'attribute float a;varying float v,e;void main(){v=a;e=mod(float(gl_VertexID),2.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:
          'uniform vec3 c;varying float v,e;void main(){float k=v*v*(.25+.75*smoothstep(.0,.9,e));gl_FragColor=vec4(mix(c,vec3(1.),smoothstep(.82,.97,e)*v),k*.62);\n#include <colorspace_fragment>\n}',
      }),
    );
    this.m.frustumCulled = false;
    this.m.renderOrder = 11;
    scene.add(this.m);
  }
  push(a, b) {
    this.pts.unshift([a.x, a.y, a.z, b.x, b.y, b.z]);
    if (this.pts.length > this.max) this.pts.pop();
  }
  fade() {
    this.pts.pop();
  }
  update() {
    const p = this.g.attributes.position,
      a = this.g.attributes.a,
      L = this.pts;
    this.m.visible = L.length > 1;
    if (!this.m.visible) return;
    const m = L.length - 1,
      at = (i) => L[Math.max(0, Math.min(m, i))];
    for (let i = 0; i < this.n; i++) {
      const u = i / (this.n - 1),
        s = u * m,
        k = Math.min(m - 1, Math.floor(s)),
        t = s - k,
        A = at(k - 1),
        B = at(k),
        C = at(k + 1),
        D = at(k + 2);
      for (let j = 0; j < 6; j++)
        _t[j] =
          0.5 *
          (2 * B[j] +
            (C[j] - A[j]) * t +
            (2 * A[j] - 5 * B[j] + 4 * C[j] - D[j]) * t * t +
            (3 * B[j] - A[j] - 3 * C[j] + D[j]) * t * t * t);
      p.setXYZ(i * 2, _t[0], _t[1], _t[2]);
      p.setXYZ(i * 2 + 1, _t[3], _t[4], _t[5]);
      a.setX(i * 2, 1 - u);
      a.setX(i * 2 + 1, 1 - u);
    }
    p.needsUpdate = a.needsUpdate = true;
  }
}
const _t = [0, 0, 0, 0, 0, 0];
class Bolt {
  /** dark: not light but the hole it leaves */
  constructor(scene, dark) {
    this.dark = dark;
    const N = (this.N = 18),
      g = (this.g = new THREE.BufferGeometry());
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 6), 3));
    const ix = [],
      e = [];
    for (let i = 0; i < N; i++) e.push(-1, 1);
    for (let i = 0; i < N - 1; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    g.setIndex(ix);
    g.setAttribute('e', new THREE.Float32BufferAttribute(e, 1));
    this.u = { a: { value: 0 } };
    this.m = new THREE.Mesh(
      g,
      new THREE.ShaderMaterial({
        side: THREE.DoubleSide,
        transparent: true,
        depthWrite: false,
        blending: dark ? THREE.NormalBlending : THREE.AdditiveBlending,
        uniforms: this.u,
        vertexShader: 'attribute float e;varying float v;void main(){v=e;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: dark
          ? 'varying float v;uniform float a;void main(){float r=abs(v);gl_FragColor=vec4(mix(vec3(.01,.01,.04),vec3(.12,.2,.42),smoothstep(.35,.9,r)),smoothstep(1.,.35,r)*a*.85);\n#include <colorspace_fragment>\n}'
          : 'varying float v;uniform float a;void main(){float r=abs(v);gl_FragColor=vec4(mix(vec3(.45,.75,1.),vec3(1.),smoothstep(.45,.1,r)),(smoothstep(.45,.1,r)+pow(1.-r,2.)*.55)*a);\n#include <colorspace_fragment>\n}',
      }),
    );
    this.m.frustumCulled = false;
    this.m.renderOrder = 13;
    this.m.visible = false;
    scene.add(this.m);
    this.life = 0;
  }
  fire(x, w, life = 14, lean = x) {
    this.x = x;
    this.lean = lean;
    this.w = w;
    this.life = this.max = life;
    this.jag();
  }
  jag() {
    const p = this.g.attributes.position;
    const x = this.dark ? this.x + Math.max(-2.6, Math.min(2.6, (this.lean - this.x) * 1.3)) : this.x + (Math.random() - 0.5) * 2.4;
    for (let i = 0; i < this.N; i++) {
      const t = i / (this.N - 1),
        y = 8.5 * (1 - t);
      const cx = x + (this.x - x) * t + (Math.random() - 0.5) * (this.dark ? 0.42 : 0.5 * (1 - t * 0.8)),
        w = this.w * (0.6 + Math.random() * 0.5);
      p.setXYZ(i * 2, cx - w, y, 0.06);
      p.setXYZ(i * 2 + 1, cx + w, y + 0.1, 0.06);
    }
    p.needsUpdate = true;
  }
  update() {
    this.m.visible = this.life > 0;
    if (this.life > 0) {
      this.life--;
      if (this.life % (this.dark ? 11 : 3) === 0 && this.life > 4) this.jag();
      this.u.a.value = Math.min(1, (this.life / this.max) * 1.8);
    }
  }
}
const SPARK = { g: 0.0035, drag: 0.93, st: 26, floor: 1 };
const RGB = {
  spark: [1, 0.82, 0.42],
  block: [0.55, 0.8, 1],
  gold: [1, 0.78, 0.3],
  spirit: [0.5, 0.85, 1],
  fire: [1, 0.45, 0.12],
  slash: [0.85, 0.95, 1],
  dust: [1, 0.8, 0.5],
  tea: [1, 0.86, 0.66],
  hair: [1, 0.97, 0.88],
  song: [0.8, 0.9, 1],
  void: [0.95, 0.26, 0.2],
};
export class FX {
  // kinds: 0 glow, 1 spark, 2 ring, 3 star, 4 dust, 5 flare, 6 a stroke of ink
  constructor(scene, low) {
    this.add = new Pool(scene, low ? 420 : 900, true);
    this.mix = new Pool(scene, 260, false);
    this.bolts = Array.from({ length: 6 }, () => new Bolt(scene));
    this.scar = new Bolt(scene, true);
    this.dust = [0.8, 0.68, 0.48];
    this.bare = false; // a floor without stones
    this.earth = null; // what the ground is made of here, while a fight goes on (js/brute.js); otherwise the usual dust
    // stones and clods: one mesh for all of them, so they cost one draw call
    const n = (this.rockN = low ? 44 : 84);
    this.rockM = new THREE.MeshLambertMaterial({ color: ROCK, flatShading: true });
    this.rock = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.1, 0), this.rockM, n);
    this.rock.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.rock.frustumCulled = false;
    this.rock.count = 0;
    scene.add(this.rock);
    this.rocks = Array.from({ length: n }, () => ({ life: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, s: 1, a: 0, b: 0, rest: 0 }));
    this.rockI = 0;
  }
  /** throws one stone. stay: it lies where it falls until the round is over */
  stone(x, y, z, vx, vy, vz, s, stay) {
    const q = this.rocks[(this.rockI = (this.rockI + 1) % this.rockN)];
    q.x = x;
    q.y = y;
    q.z = z;
    q.vx = vx;
    q.vy = vy;
    q.vz = vz;
    q.s = s;
    q.a = Math.random() * 6;
    q.b = Math.random() * 6;
    q.life = stay ? 1e9 : 60;
    q.rest = 0;
  }
  /** everything in the air and on the ground disappears */
  clear() {
    for (const q of this.rocks) q.life = 0;
    this.scar.life = 0;
    this.scar.m.visible = false;
    this.rockD = 1;
    this.bare = false;
    this.earth = null;
    this.rockM.color.set(ROCK);
  }
  hit(x, y, dir, kind, heavy, big) {
    const [r, gc, b] = RGB[kind] || RGB.spark,
      z = 0.35,
      R = Math.random,
      n = big ? 26 : heavy ? 18 : 8;
    if (kind === 'line') {
      // a guardsman's cut: one line, and a few sparks along it
      const q = this.add.put(1, x, y, z, dir * 0.03, -0.012, 0, big ? 0.075 : 0.05, big ? 13 : 9, 0.86, 0.94, 1, 1);
      q.st = big ? 640 : 420;
      q.drag = 0.96;
      for (let i = heavy ? 5 : 2; i--;)
        Object.assign(this.add.put(1, x, y, z, dir * (0.09 + R() * 0.12), 0.01 + R() * 0.05, 0, 0.035, 16, 1, 0.94, 0.8, 1), SPARK);
      return;
    }
    this.mix.emit({
      x,
      y,
      z,
      k: 3,
      s: big ? 0.32 : heavy ? 0.23 : 0.19,
      gs: big ? 0.017 : 0.013,
      life: big ? 8 : 6,
      r,
      gc,
      b,
      a: 0.72,
      rot: R() * 6,
    });
    this.add.emit({ x, y, z, k: 5, s: big ? 0.85 : heavy ? 0.68 : 0.42, life: 5, r, gc, b, rot: (R() - 0.5) * 0.8, a: big ? 0.13 : 0.2 });
    if (heavy) this.add.emit({ x, y, z, k: 2, s: 0.2, gs: big ? 0.075 : 0.055, life: 12, r, gc, b, a: 0.55 });
    for (let i = 0; i < n; i++) {
      const a = (R() - 0.5) * 2.5 + (dir > 0 ? 0 : Math.PI),
        v = (0.05 + R() * 0.16) * (heavy ? 1.2 : 0.85);
      this.add.emit({
        x,
        y,
        z,
        k: 1,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v + 0.02,
        vz: (R() - 0.3) * 0.05,
        g: 0.0035,
        drag: 0.93,
        s: 0.045 + R() * 0.05,
        st: 26,
        life: 12 + R() * 16,
        r,
        gc,
        b,
        floor: 1,
      });
    }
    if (kind === 'fire') this.fire(x, y, 8, 0.5);
    if (kind === 'spirit')
      for (let i = 0; i < 8; i++)
        this.add.emit({ x, y, z, vx: (R() - 0.5) * 0.06, vy: R() * 0.05, s: 0.22, gs: -0.006, life: 26, r: 0.35, gc: 0.7, b: 1, a: 0.6 });
  }
  block(x, y, dir) {
    const [r, gc, b] = RGB.block;
    this.add.emit({ x, y, z: 0.35, k: 2, s: 0.15, gs: 0.05, life: 11, r, gc, b });
    this.add.emit({ x, y, z: 0.35, k: 5, s: 0.8, life: 7, r, gc, b });
    for (let i = 0; i < 8; i++) {
      const a = Math.random() * 6.28;
      this.add.emit({
        x,
        y,
        z: 0.35,
        k: 1,
        vx: Math.cos(a) * 0.07,
        vy: Math.sin(a) * 0.07,
        drag: 0.9,
        s: 0.04,
        st: 26,
        life: 12,
        r,
        gc,
        b,
      });
    }
  }
  puff(x, y, n = 6, v = 0.03, s = 0.16) {
    const [r, gc, b] = this.earth || this.dust;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI,
        l = 0.9 + Math.random() * 0.2;
      this.mix.emit({
        x: x + (Math.random() - 0.5) * 0.25,
        y: y + s * 0.8,
        z: 0.25 + Math.random() * 0.4,
        k: 4,
        vx: Math.cos(a) * v * (0.5 + Math.random()),
        vy: Math.sin(a) * v * 0.45,
        drag: 0.93,
        s: s * (0.6 + Math.random() * 0.7),
        gs: 0.006,
        life: 14 + Math.random() * 14,
        r: r * l,
        gc: gc * l,
        b: b * l,
        a: 0.8,
        rot: Math.random() * 6,
        vr: (Math.random() - 0.5) * 0.05,
      });
    }
  }
  quake(x, big) {
    this.puff(x, 0, big ? 26 : 12, big ? 0.1 : 0.06, big ? 0.3 : 0.2);
    this.add.emit({ x, y: 0.1, z: 0.1, k: 2, s: 0.25, gs: big ? 0.09 : 0.06, life: 15, r: 1, gc: 0.8, b: 0.45, a: 0.4 });
    for (let n = this.bare ? 0 : big ? 14 : 6; n--;)
      this.stone(
        x + (Math.random() - 0.5) * (big ? 1.6 : 0.7),
        0.05,
        (Math.random() - 0.4) * 0.8,
        (Math.random() - 0.5) * 0.07,
        0.06 + Math.random() * 0.08,
        (Math.random() - 0.3) * 0.03,
        0.4 + Math.random() * 1.1,
      );
  }
  fire(x, y, n = 3, sp = 0.2, vx = 0) {
    for (let i = 0; i < n; i++) {
      const h = Math.random();
      this.add.emit({
        x: x + (Math.random() - 0.5) * sp,
        y: y + (Math.random() - 0.5) * sp,
        z: 0.1 + (Math.random() - 0.5) * 0.3,
        vx: vx + (Math.random() - 0.5) * 0.02,
        vy: 0.012 + Math.random() * 0.025,
        drag: 0.97,
        s: 0.14 + Math.random() * 0.16,
        gs: vx ? 0.012 : -0.003,
        life: 14 + Math.random() * 14,
        r: 1,
        gc: 0.28 + h * 0.4,
        b: 0.06 + h * 0.1,
        a: 0.55,
      });
      if (Math.random() < 0.3)
        this.add.emit({
          x,
          y,
          z: 0.2,
          k: 1,
          vx: vx * 1.2 + (Math.random() - 0.5) * 0.04,
          vy: 0.02 + Math.random() * 0.05,
          s: 0.025,
          st: 20,
          life: 30,
          r: 1,
          gc: 0.7,
          b: 0.3,
        });
    }
  }
  bolt(x, w) {
    const b = this.bolts.find((q) => q.life <= 0) || this.bolts[0];
    b.fire(x, w);
    for (let i = 0; i < 18; i++) {
      const a = Math.random() * Math.PI,
        v = 0.05 + Math.random() * 0.12;
      this.add.emit({
        x,
        y: 0.1,
        z: 0.2,
        k: 1,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v,
        g: 0.004,
        s: 0.05,
        st: 24,
        life: 22,
        r: 0.55,
        gc: 0.85,
        b: 1,
        floor: 1,
      });
    }
    this.add.emit({ x, y: 0.15, z: 0.1, k: 5, s: 1.1, life: 9, r: 0.5, gc: 0.8, b: 1, a: 0.7 });
    this.puff(x, 0, 6, 0.05);
  }
  aura(x, y, col) {
    const [r, gc, b] = col;
    const a = Math.random() * 6.28;
    this.add.emit({
      x: x + Math.cos(a) * 0.4,
      y: y + Math.random() * 1.2,
      z: Math.sin(a) * 0.3,
      k: 1,
      vy: 0.03 + Math.random() * 0.05,
      s: 0.03,
      st: 40,
      life: 22,
      r,
      gc,
      b,
      a: 0.9,
    });
    this.add.emit({
      x: x + (Math.random() - 0.5) * 0.5,
      y: y + Math.random() * 1.3,
      z: -0.2,
      vy: 0.02,
      s: 0.28,
      gs: -0.006,
      life: 20,
      r,
      gc,
      b,
      a: 0.22,
    });
  }
  update() {
    this.add.update();
    this.mix.update();
    this.bolts.forEach((b) => b.update());
    this.scar.update();
    this.stones();
  }
  stones() {
    let n = 0,
      moved = this.rockD;
    this.rockD = 0;
    for (const q of this.rocks) {
      if (q.life <= 0) continue;
      q.life--;
      if (q.life < 12) {
        q.s *= 0.85;
        moved = 1;
      }
      if (q.life === 0) this.rockD = 1;
      if (!q.rest) {
        moved = 1;
        q.vy -= 0.005;
        q.x += q.vx;
        q.y += q.vy;
        q.z += q.vz;
        q.a += q.vy * 3;
        q.b += q.vx * 4;
        const low = 0.045 * q.s;
        if (q.y < low) {
          q.y = low;
          q.vy *= -0.3;
          q.vx *= 0.6;
          q.vz *= 0.6;
          if (Math.abs(q.vy) < 0.006 && Math.abs(q.vx) < 0.004) q.rest = 1;
        }
      }
      n++;
    }
    this.rock.visible = n > 0 || this.warm;
    if (this.warm) this.rock.count = Math.max(1, n); // drawn once before it is needed (js/brute.js)
    if (!moved) return;
    let i = 0;
    for (const q of this.rocks) {
      if (q.life <= 0) continue;
      _e.set(q.a, 0, q.b);
      _m.compose(_p.set(q.x, q.y, q.z), _q.setFromEuler(_e), _s.setScalar(q.s));
      this.rock.setMatrixAt(i++, _m);
    }
    this.rock.count = n;
    this.rock.instanceMatrix.needsUpdate = true;
  }
}
const ROCK = '#8a7460',
  _m = new THREE.Matrix4(),
  _p = new THREE.Vector3(),
  _s = new THREE.Vector3(),
  _q = new THREE.Quaternion(),
  _e = new THREE.Euler();
