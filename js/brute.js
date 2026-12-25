// Weight: what a blow does to the picture. Kick and push of the camera, the ground that breaks, bodies that bounce and skid, dress that comes
// apart, and a last blow of each fighter's own. js/sim.js decides what happens; nothing in here ever changes a fight.
// Everything is made once and used again: a fixed number of marks, slabs, stones, scraps and arrows, one draw call for each kind.
import * as THREE from 'three';
import { AT, RAGS, Wear, prepare } from './wear.js';
import { Wraiths } from './wraith.js';
import { quiet, settles } from './erkhem.js';
import { hush, shuts } from './zairan.js';
const R = Math.random,
  clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)),
  out = (t) => 1 - (1 - clamp(t)) ** 3,
  _m = new THREE.Matrix4(),
  _p = new THREE.Vector3(),
  _s = new THREE.Vector3(),
  _q = new THREE.Quaternion(),
  _e = new THREE.Euler(),
  _c = new THREE.Color();
const GROUND = { altai: 'snow', waste: 'ash', ger: 'rug', home: 'rug' };
/** the colour of dust in each place */
const DUST = {
  naadam: [0.72, 0.56, 0.34],
  orkhon: [0.6, 0.39, 0.22],
  altai: [0.86, 0.92, 0.98],
  khuvsgul: [0.2, 0.27, 0.32],
  waste: [0.42, 0.19, 0.11],
  ger: [0.5, 0.36, 0.26],
};
/** marks on the ground */
const CRATER = 0,
  CRACK = 1,
  FURROW = 2,
  LINE = 3,
  HOOF = 4,
  SOOT = 5,
  FOLD = 6,
  SAG = 7;
const MARK_F = `
float mh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float mn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mh(i),mh(i+vec2(1,0)),f.x),mix(mh(i+vec2(0,1)),mh(i+vec2(1,1)),f.x),f.y);}
varying vec2 mp;varying vec4 mk;uniform vec3 deep,lit,soil,glow;
vec4 rays(vec2 p,float n,float sd,float wide){float r=length(p),q=atan(p.y,p.x)/6.28319*n+(mn(vec2(r*5.+sd,sd))-.5)*.9+(mn(p*9.+sd)-.5)*.35,id=mod(floor(q+.5),n),d=abs(q-floor(q+.5))*r*6.28319/n,len=.45+.55*mh(vec2(id,sd)),w=wide*(1.-r/len)*(.6+.6*mn(p*14.+sd));return vec4(r<len?smoothstep(w,w*.35,d):0.,r<len?smoothstep(w*3.2,w*1.3,d):0.,r,id);}
vec4 mark(vec2 p,float ty,float sd,float gr){
  float al=0.;vec3 c=soil;
  if(ty<1.5){float big=step(ty,.5);p/=max(.05,gr);vec4 k=rays(p,big>.5?11.:7.,sd,big>.5?.13:.15);float r=k.z,wb=(mn(p*4.+sd)-.5)*.3;
    float halo=smoothstep(1.,.25,r+wb*1.4)*(big>.5?.62:.3),bowl=big*smoothstep(.50,.12,r+wb*.6),rr=.50+wb*.5,rd=abs(r-rr),ring=big*smoothstep(.022,.008,rd)*step(.28,mh(vec2(floor(k.w*1.7),sd)));
    float rim=big*smoothstep(.13,.0,abs(r-rr-.07))*(.5-.5*p.y);
    c=mix(soil,lit,rim*.8);c=mix(c,deep,bowl*(.62+.35*mn(p*11.+sd)));al=max(halo,bowl*.92);
    c=mix(c,lit,k.y*.55*(1.-bowl));al=max(al,k.y*.6);
    float cr=max(k.x,ring);c=mix(c,deep*.4+glow*smoothstep(.7,.1,r),cr);al=max(al,cr);al*=smoothstep(1.,.92,r);}
  else if(ty<2.5){float a=.5+.5*p.x,v=p.y+(mn(vec2(p.x*7.+sd,sd))-.5)*.35,w=mix(.25,.62,smoothstep(0.,.55,a))*smoothstep(1.02,.86,a)*smoothstep(-.02,.12,a);
    float g=smoothstep(w,w*.45,abs(v)),e=smoothstep(.26,.0,abs(abs(v)-w-.06))*step(.05,w),str=.62+.38*mn(vec2(p.x*3.,p.y*17.+sd));
    float eb=e*smoothstep(.25,.7,mn(p*vec2(9.,5.)+sd));c=mix(soil*.8,deep,g*str);c=mix(c,lit,eb*.8);al=max(g*.92,eb*.7)*smoothstep(1.,.8,abs(p.y));}
  else if(ty<3.5){float w=.10*(1.-p.x*p.x)+.012,v=abs(p.y+(mn(vec2(p.x*20.,sd))-.5)*.05);float g=smoothstep(w,w*.5,v),e=smoothstep(w*5.,w,v);c=mix(lit,deep*.3,g);al=max(g,e*.55)*smoothstep(1.,.9,abs(p.x));}
  else if(ty<4.5){vec2 q=p*1.1+vec2(.1,0.);float r=length(q),u=smoothstep(.2,.1,abs(r-.62))*step(-.55,q.x)+smoothstep(.45,.1,r)*.25;float e=smoothstep(.16,.02,abs(r-.86))*.6;c=mix(lit,deep,clamp(u*1.3,0.,1.));al=max(u*.95,e*.6);}
  else if(ty<5.5){float r=length(p)+(mn(p*4.+sd)-.5)*.5;c=deep*.5+glow*.25*smoothstep(.4,.0,r);al=smoothstep(1.,.1,r)*.62;}
  else if(ty<6.5){float v=p.y*2.6+(mn(vec2(p.x*2.+sd,sd))-.5)*1.6,a=smoothstep(1.,.3,abs(p.x))*smoothstep(1.,.4,abs(p.y)),s=sin(v*4.2);c=mix(deep,lit,smoothstep(-.3,.6,s));al=a*(.16+.44*abs(s));}
  else{float r=length(p);float rg=.5+.5*sin(r*r*26.-gr*.0+sd*0.);float ln=smoothstep(.72,.98,rg);c=mix(deep*.35,lit*.7,ln*.35*smoothstep(.1,.6,r));al=smoothstep(1.,.2,r)*(.86+.14*ln);vec4 k=rays(p,9.,3.,.03);c=mix(c,deep*.15+glow,k.x);al=max(al,k.x*.9);al*=smoothstep(1.,.8,r);}
  return vec4(c,al);
}`;

/** n things that share one mesh. Each keeps its own numbers; only those that move are written again */
class Lot {
  constructor(scene, geometry, material, n, make) {
    this.n = n;
    this.i = 0;
    this.used = 0;
    this.L = Array.from({ length: n }, () => ({ on: 0, ...make() }));
    const m = (this.m = new THREE.InstancedMesh(geometry, material, n));
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    m.frustumCulled = false;
    _m.makeScale(0, 0, 0).setPosition(0, -50, 0);
    for (let i = 0; i < n; i++) m.setMatrixAt(i, _m);
    m.count = 0;
    m.visible = false;
    scene.add(m);
  }
  next() {
    const k = this.i;
    this.i = (this.i + 1) % this.n;
    this.used = Math.max(this.used, k + 1);
    const q = this.L[k];
    q.on = 1;
    q.k = k;
    return q;
  }
  put(q, x, y, z, rx, ry, rz, sx, sy, sz) {
    _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.set(sx, sy, sz));
    this.m.setMatrixAt(q.k, _m);
    this.m.instanceMatrix.needsUpdate = true;
  }
  tint(q, c) {
    this.m.setColorAt(q.k, c);
    this.m.instanceColor.needsUpdate = true;
  }
  draw(warm) {
    this.m.count = Math.max(this.used, warm ? 1 : 0);
    this.m.visible = this.m.count > 0;
  }
  clear() {
    _m.makeScale(0, 0, 0).setPosition(0, -50, 0);
    for (let k = 0; k < this.used; k++) {
      this.L[k].on = 0;
      this.m.setMatrixAt(k, _m);
    }
    if (this.used) this.m.instanceMatrix.needsUpdate = true;
    this.i = this.used = 0;
    this.m.count = 0;
    this.m.visible = false;
  }
}
const slabGeo = () => {
    const g = new THREE.BoxGeometry(1, 0.42, 0.72, 1, 1, 1).toNonIndexed(),
      p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i),
        k = y > 0 ? 1 : 0.55;
      p.setXYZ(i, x * k + (z > 0 ? 0.12 : -0.05), y, z * k * (x > 0 ? 0.7 : 1.1));
    }
    g.computeVertexNormals();
    return g;
  },
  scrapGeo = () => {
    const g = new THREE.PlaneGeometry(1, 0.7, 2, 1),
      p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, Math.abs(p.getX(i)) > 0.1 ? 0.12 : 0);
    g.computeVertexNormals();
    return g;
  },
  arrowGeo = () => {
    // stands with its head in the ground, at the origin
    const L = [],
      add = (g, c) => {
        const q = g.toNonIndexed(),
          n = q.attributes.position.count,
          k = _c.set(c).toArray();
        q.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: n }, () => k).flat(), 3));
        L.push(q);
      };
    add(new THREE.CylinderGeometry(0.011, 0.011, 0.72, 5).translate(0, 0.34, 0), '#c9a26a');
    for (const a of [0, 2.09, 4.19]) add(new THREE.PlaneGeometry(0.04, 0.13).translate(0.028, 0.61, 0).rotateY(a), '#f1e8da');
    add(new THREE.CylinderGeometry(0.014, 0.014, 0.03, 5).translate(0, 0.49, 0), '#d8342c');
    const n = L.reduce((s, g) => s + g.attributes.position.count, 0),
      o = new THREE.BufferGeometry();
    for (const k of ['position', 'normal', 'color']) {
      const b = new Float32Array(n * 3);
      let i = 0;
      for (const g of L) {
        b.set(g.attributes[k].array, i);
        i += g.attributes[k].array.length;
      }
      o.setAttribute(k, new THREE.BufferAttribute(b, 3));
    }
    return o;
  };

export class Brute {
  constructor(view) {
    this.view = view;
    this.fx = view.fx;
    this.st = view.stage;
    const s = view.scene,
      low = view.low;
    prepare(view.assets);
    this.u = { deep: { value: _c.clone() }, lit: { value: _c.clone() }, soil: { value: _c.clone() }, glow: { value: _c.clone() } };
    const mm = new THREE.MeshLambertMaterial({
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    mm.onBeforeCompile = (q) => {
      Object.assign(q.uniforms, this.u);
      q.vertexShader = q.vertexShader
        .replace('#include <common>', '#include <common>\nattribute vec4 dk;varying vec2 mp;varying vec4 mk;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nmp=vec2(position.x,position.z)*2.;mk=dk;');
      q.fragmentShader = q.fragmentShader
        .replace('#include <common>', '#include <common>' + MARK_F)
        .replace(
          '#include <color_fragment>',
          'vec4 mq=mark(mp,mk.x,mk.y,mk.w);diffuseColor=vec4(mq.rgb,mq.a*mk.z);if(diffuseColor.a<.01)discard;',
        );
    };
    this.marks = new Lot(s, new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), mm, low ? 26 : 44, () => ({
      x: 0,
      z: 0,
      w: 1,
      d: 1,
      ry: 0,
      t: 0,
      grow: 0,
      a: 1,
    }));
    this.dk = new THREE.InstancedBufferAttribute(new Float32Array(this.marks.n * 4), 4).setUsage(THREE.DynamicDrawUsage);
    this.marks.m.geometry.setAttribute('dk', this.dk);
    this.marks.m.receiveShadow = true;
    this.marks.m.renderOrder = 1;
    const lam = (o) => new THREE.MeshLambertMaterial({ color: '#fff', flatShading: true, ...o });
    this.slabs = new Lot(s, slabGeo(), lam(), low ? 30 : 54, () => ({ x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, s: 1, t: 0, n: 7 }));
    this.slabs.m.receiveShadow = true;
    this.scraps = new Lot(s, scrapGeo(), lam({ side: THREE.DoubleSide }), low ? 22 : 40, () => ({
      x: 0,
      y: 0,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      a: 0,
      b: 0,
      c: 0,
      va: 0,
      vb: 0,
      s: 1,
      soft: 0,
      rest: 0,
    }));
    for (const q of [this.slabs, this.scraps]) for (let i = 0; i < q.n; i++) q.m.setColorAt(i, _c.set('#fff')); // now, or the shader changes with the first one
    this.arrows = new Lot(s, arrowGeo(), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), 10, () => ({
      x: 0,
      z: 0,
      t: 0,
      a: 0,
      b: 0,
    }));
    this.lots = [this.marks, this.slabs, this.scraps, this.arrows];
    this.wraiths = new Wraiths(view);
    // the one clean line of a guardsman, across the whole picture
    this.line = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        depthTest: false,
        blending: THREE.AdditiveBlending,
        uniforms: { a: { value: 0 }, w: { value: 1 } },
        vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:
          'varying vec2 u;uniform float a,w;void main(){float t=1.-u.x*u.x,k=smoothstep(t*w,0.,abs(u.y));gl_FragColor=vec4(mix(vec3(.6,.8,1.),vec3(1.),k),k*a+smoothstep(t,0.,abs(u.y))*.12*a);\n#include <colorspace_fragment>\n}',
      }),
    );
    this.line.renderOrder = 14;
    this.line.visible = false;
    this.line.frustumCulled = false;
    s.add(this.line);
    this.k = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, r: 0, vr: 0 }; // the kick of the camera: a spring
    this.warm = 40; // steps, or two pictures, whichever comes first
    this.reset();
  }
  // ---------- how much of it the player wants: 1, 0.4 or 0 (js/settings.js)
  get amp() {
    return this.view.amp;
  }
  /** fewer pieces for somebody who asked for a quiet picture */
  get many() {
    return this.view.amp ? 1 : 0.5;
  }
  say(k, v = 1, x = 0, late = 0) {
    this.view.say?.(k, v, x, late);
  }
  reset() {
    this.hold = 0; // seconds in which nothing at all moves
    this.owed = null; // the blow whose consequence comes after the silence
    this.last = null;
    this.fin = null;
    this.heat = 0;
    this.push = 0;
    this.pushX = this.pushY = 0;
    this.sag = null;
    this.sagV = 0;
    this.waveV = 0;
    this.dark = 0;
    Object.assign(this.k, { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, r: 0, vr: 0 });
    this.frozen = false; // js/outcome.js stops the clock for a last blow
  }
  /** the fight is over but the place is still in the picture: nothing swings or sinks any more, the broken ground stays */
  settle() {
    this.reset();
    this.line.visible = false;
    this.st.wave.value.w = this.st.pull.value.y = this.st.sag = this.st.sagged = 0;
    this.st.hemi.intensity = this.st.hemiI;
    this.st.key.intensity = this.st.keyI;
  }
  /** no slab stands between us and somebody at x */
  open(x) {
    for (let i = 0; i < this.slabs.used; i++) {
      const q = this.slabs.L[i];
      q.t = q.n;
      if (q.z > -0.1 && Math.abs(q.x - x) < 2.6) this.slabs.put(q, 0, -50, 0, 0, 0, 0, 0, 0, 0);
    }
  }
  /** the ground, the air and the clothes as they were. Between rounds, fights, scenes and menus */
  clear() {
    this.reset();
    this.view.shake = this.view.inkK = 0;
    for (const q of this.lots) q.clear();
    this.wraiths.clear();
    this.fx.clear();
    this.line.visible = false;
    this.st.wave.value.w = this.st.pull.value.y = this.st.sag = 0;
    this.place = null;
    for (const a of this.view.actors) {
      a.wear?.mend();
      a.fall = null;
      a.ox = a.oy = a.shiver = a.edge = 0;
    }
  }
  /** what this place is made of, in the colours of the place */
  ground() {
    const id = this.st.id,
      P = this.st.P || {};
    if (this.place === P) return;
    this.place = P;
    const kind = (this.kind = GROUND[id] || 'earth'),
      u = this.u,
      G = P.ground || ['#a0522d', '#5a2c1c', '#8a4a2c'];
    u.soil.value.set(G[2]);
    u.lit.value.set(G[2]).lerp(_c.set('#fff'), kind === 'snow' ? 0.75 : 0.28);
    u.deep.value.set(G[2]).multiplyScalar(0.22);
    u.glow.value.set('#000');
    if (kind === 'snow') {
      u.soil.value.set('#dfe9f1');
      u.deep.value.set('#3c5068');
    }
    if (kind === 'ash') {
      u.deep.value.set('#1c0a0c');
      u.glow.value.set('#ff5a18').multiplyScalar(1.6);
    }
    if (kind === 'rug') {
      u.deep.value.set('#2a0f0c');
      u.lit.value.set('#d98a5a');
    }
    this.fx.earth = DUST[id] || DUST.naadam;
    this.fx.bare = kind === 'rug';
    this.fx.rockM.color.set(G[2]).multiplyScalar(kind === 'snow' ? 1.25 : 0.8);
    if (kind === 'snow') this.fx.rockM.color.set('#dfeaf3');
    for (const a of this.view.actors)
      if (a.wear)
        a.look.dirtC.value.copy(
          kind === 'snow' ? _c.set('#e6eef4') : kind === 'rug' ? _c.set('#5a4032') : _c.set(G[2]).multiplyScalar(0.55),
        );
  }
  get rug() {
    return this.kind === 'rug';
  }

  // ---------- marks, slabs, scraps, arrows
  mark(type, x, z, w, d, ry = 0, a = 1, grow = 0) {
    const q = this.marks.next();
    Object.assign(q, { type, x, z, w, d, ry, a, grow, t: 0 });
    q.seed = 1 + R() * 40;
    this.lay(q);
    return q;
  }
  lay(q) {
    const g = q.grow ? out(q.t / q.grow) : 1;
    this.marks.put(q, q.x, (this.rug ? 0.02 : 0.008) + q.k * 0.0004, q.z, 0, q.ry, 0, q.w * 2, 1, q.d * 2);
    this.dk.setXYZW(q.k, q.type, q.seed, q.a, q.type === FURROW || q.type === SAG ? 1 : 0.25 + 0.75 * g);
    this.dk.needsUpdate = true;
  }
  /** a slab of ground that is pushed up and stays */
  slab(x, z, ry, tilt, s, late = 0) {
    const q = this.slabs.next();
    Object.assign(q, { x, z, ry, rx: 0, rz: tilt, s, t: -late, n: 6 });
    q.y = 0.1 * s;
    const k = 0.75 + R() * 0.5;
    this.slabs.tint(
      q,
      _c.copy(this.kind === 'snow' ? this.u.lit.value : this.u.soil.value).multiplyScalar(this.kind === 'snow' ? 0.9 + 0.1 * k : k * 0.8),
    );
    this.slabs.put(q, x, -1, z, 0, 0, 0, 0, 0, 0);
  }
  /** the ground gives way. size in metres from the middle to the rim */
  crater(x, size, slabs = 0) {
    if (this.rug) return this.shock(x, size);
    this.st.jolt?.(size); // the first row of the crowd feels it
    x = clamp(x, -9, 9);
    this.mark(CRATER, x, 0.05, size, size * 0.72, R() * 0.6 - 0.3, 1, 6);
    slabs = Math.round(slabs * (this.view.low ? 0.7 : 1));
    for (let i = 0; i < slabs; i++) {
      const a = (i / slabs) * 6.283 + (R() - 0.5) * 0.3,
        r = size * (0.52 + R() * 0.16),
        c = Math.cos(a),
        s = Math.sin(a),
        front = s > 0.25; // toward us they stay low, or they would hide the fighters
      this.slab(
        x + c * r,
        0.05 + s * r * 0.72,
        -a,
        (front ? 0.22 : 0.5) + R() * 0.25,
        size * (0.24 + R() * 0.16) * (front ? 0.62 : 1),
        i % 3,
      );
    }
  }
  /** stones and clods from x. dir 0 is every way */
  clods(x, n, dir = 0, v = 1, wide = 0.4) {
    if (this.rug) return;
    n = Math.ceil(n * this.many * (this.view.low ? 0.65 : 1));
    for (let i = 0; i < n; i++)
      this.fx.stone(
        x + (R() - 0.5) * wide,
        0.06,
        (R() - 0.45) * 0.6,
        (dir * (0.02 + R() * 0.075) + (R() - 0.5) * (dir ? 0.03 : 0.1)) * v,
        (0.045 + R() * 0.085) * v,
        (R() - 0.35) * 0.035,
        0.2 + R() * R() * 0.85,
        i % 2,
      );
  }
  /** dust blown one way along the ground */
  sweep(x, dir, n, v = 1, s = 0.2) {
    const [r, g, b] = this.fx.earth || this.fx.dust;
    n = Math.ceil(n * this.many);
    for (let i = 0; i < n; i++) {
      const l = 0.88 + R() * 0.2,
        q = this.fx.mix.put(
          4,
          x + (R() - 0.5) * 0.3,
          0.06 + R() * 0.12,
          0.15 + R() * 0.45,
          dir * (0.03 + R() * 0.08) * v,
          0.004 + R() * 0.016,
          0,
          s * (0.5 + R() * 0.7),
          18 + R() * 20,
          r * l,
          g * l,
          b * l,
          0.72,
        );
      q.drag = 0.93;
      q.gs = 0.007;
      q.rot = R() * 6;
      q.vr = (R() - 0.5) * 0.05;
    }
  }
  /** no holes in a carpet: everything that is not nailed down jumps */
  shock(x, k) {
    k = clamp(k);
    this.st.jolt?.(k);
    this.mark(FOLD, x, 0.1, 0.5 + k * 0.45, 0.42 + k * 0.2, R() * 0.8 - 0.4, 0.9);
    this.sweep(x, 0.3, 3 + k * 5, 0.8, 0.16);
    this.sweep(x, -0.3, 3 + k * 5, 0.8, 0.16);
    if (k < 0.35) return;
    this.say('shelf', 0.5 + k * 0.6, 1.5, 0.05);
    for (let i = 0; i < 6 + k * 16; i++) {
      // the stove spits
      const q = this.fx.add.put(
        1,
        (R() - 0.5) * 0.2,
        0.42 + R() * 0.1,
        -2.1,
        (R() - 0.5) * 0.09,
        0.04 + R() * 0.09,
        0.02 + R() * 0.05,
        0.034,
        26 + R() * 26,
        1,
        0.62,
        0.22,
        1,
      );
      q.g = 0.003;
      q.st = 22;
      q.floor = 1;
    }
  }
  /** scraps in the colours of whoever was hit. what: 0 cloth, 1 plates */
  rags(a, x, y, dir, n, what, v = 1) {
    const C = RAGS[a.id]?.[what];
    if (!C?.length) return;
    n = Math.ceil(n * this.many);
    for (let i = 0; i < n; i++) {
      const q = this.scraps.next();
      Object.assign(q, {
        x: x + (R() - 0.5) * 0.3,
        y: y + (R() - 0.5) * 0.5,
        z: 0.1 + R() * 0.3,
        soft: 1 - what,
        rest: 0,
        a: R() * 6,
        b: R() * 6,
        c: R() * 6,
      });
      q.vx = (dir * (0.02 + R() * 0.07) + (R() - 0.5) * 0.03) * v;
      q.vy = (0.02 + R() * 0.07) * v;
      q.vz = (R() - 0.3) * 0.03;
      q.va = (R() - 0.5) * 0.5;
      q.vb = (R() - 0.5) * 0.5;
      q.s = what ? 0.05 + R() * 0.045 : 0.07 + R() * 0.09;
      this.scraps.tint(q, _c.set(C[(R() * C.length) | 0]).multiplyScalar(0.75 + R() * 0.3));
    }
  }
  /** an arrow that stays in the ground with a scrap under it */
  nail(a, x, z, dir, late = 0) {
    const q = this.arrows.next();
    Object.assign(q, { x: clamp(x, -7, 7), z, t: -late, a: 0.35 + R() * 0.3, b: dir, who: a });
    this.arrows.put(q, 0, -50, 0, 0, 0, 0, 0, 0, 0);
  }
  /** grass lies down in a ring that runs outward */
  gust(x, k) {
    this.st.wave.value.set(x, 0, 0.1, k);
    this.waveV = 0.13 + k * 0.05;
  }

  // ---------- the camera
  kick(dir, up, k, push, x, y) {
    const a = this.amp / (1 + 0.3 * Math.max(0, this.heat - 2)); // a long combo must not become tiring
    this.k.vx += dir * k * 0.055 * a;
    this.k.vy += up * k * 0.045 * a;
    this.k.vr += -dir * k * 0.006 * a;
    if (push * a > this.push) {
      this.push = push * a;
      this.pushX = x;
      this.pushY = y;
    }
  }
  rock(v) {
    this.view.shake = Math.max(this.view.shake, v / (1 + 0.25 * Math.max(0, this.heat - 2)));
  }
  /** once a picture, after the camera has decided where it wants to be. cam is moved, never the place it is heading for */
  lens(cam, T, dt) {
    const k = this.k,
      n = Math.min(4, dt * 60);
    if (n > 0) {
      for (const [p, v] of SPR) {
        k[v] += -k[p] * 0.16 * n;
        k[v] *= Math.pow(0.72, n);
        k[p] += k[v] * n;
      }
      this.push *= Math.pow(0.9, n);
    }
    cam.position.x += k.x;
    cam.position.y += k.y;
    if (this.push > 0.002) {
      cam.position.x += (this.pushX - cam.position.x) * this.push;
      cam.position.y += (this.pushY - cam.position.y) * this.push * 0.6;
      cam.position.z *= 1 - this.push;
    }
    this.roll = k.r;
  }

  // ---------- time
  /** how fast the fight runs, 0 to 1. Only ever stops the picture between two steps, so the fight itself is the same */
  rate(dt) {
    if (this.hold <= 0) return 1;
    this.hold -= dt;
    return 0;
  }
  /** nothing moves now, not even the grass */
  get still() {
    return this.hold > 0 || (this.frozen && /^(tomor|suren|hush|erkhem|zairan)$/.test(this.fin?.id));
  }

  // ---------- events of the fight
  /** how hard: 0 light, 1 heavy, 2 a blow that ends an argument */
  grade(e) {
    const stop = e.o.stop || 0;
    if (this.F?.yielded) return Math.min(1, e.heavy ? 1 : 0);
    if (this.view.fallen && e.o.hp <= 0) return 0;
    if (e.big && stop >= 9) return 2;
    if (e.big && e.o.state === 'launch' && e.dmg > 34) return 1;
    return e.heavy && stop >= 8 ? 1 : 0;
  }
  event(e, F) {
    this.F = F;
    this.ground();
    const A = this.view.actors,
      p = e.p && A[e.p.idx],
      o = e.o && A[e.o.idx];
    switch (e.type) {
      case 'hit': {
        this.heat++;
        const g = this.grade(e);
        this.last = e;
        e.g = g;
        e.t = F.t;
        // the strongest cut: a line, silence, and only then what it did
        if (e.p.id === 'tomor' && !e.armour && g > 0 && this.sharp(e) && !F.yielded) {
          this.owed = e;
          this.hold = this.amp ? 0.2 : 0.12;
          this.cut(e, 1);
          this.say('cutline', 1, e.x);
          this.view.duck?.(0.02, 0.22);
          return;
        }
        this.blow(e, p, o);
        break;
      }
      case 'cineHit':
        this.last = e;
        e.t = F.t;
        this.kick(e.dir, 0.4, e.end ? 3 : 1, 0, e.x, e.y);
        if (o) o.shiver = e.end ? 0.06 : 0.03;
        if (e.end) {
          this.gust(e.x, 1.1);
          this.worn(e.o, e.dir);
        }
        break;
      case 'block':
        if (e.heavy) {
          this.kick(e.dir, 0, 0.7, 0, e.x, e.y);
          this.sweep(e.o.x, e.dir, 3, 0.7, 0.13);
          this.say('sub_l', 0.6, e.x);
        }
        if (this.flew(e, 'arrow')) this.glance(e);
        break;
      case 'gone':
        if (e.q.kind === 'arrow') this.pin(e.q, F);
        break;
      case 'quake':
        this.stomp(e);
        break;
      case 'slam':
        this.slam(e, F);
        break;
      case 'fall':
        this.fell(e, F);
        break;
      case 'land':
        this.landed(e.p);
        break;
      case 'dash':
        if (e.p.id === 'salkhi') this.hoof(e.p.x, 0.7, e.p.face);
        break;
      case 'shoot':
        if (e.q.kind === 'arrow') this.say('whistle', 0.9, e.q.x);
        if (e.q.kind === 'bolt') {
          if (!this.rug) this.mark(SOOT, e.q.x, 0.05, 0.62, 0.45, 0, 0.9);
          this.mark(this.rug ? FOLD : CRACK, e.q.x, 0.05, 0.6, 0.42, 0, 0.9, 5);
          this.clods(e.q.x, 4, 0, 0.9);
          this.gust(e.q.x, 0.7);
          this.shadowOf(e.q);
        }
        break;
      case 'ko':
        this.finish(e, F);
        break;
      case 'wind':
      case 'gust':
        this.gust(e.x, 0.8);
        break;
      case 'super':
        if (e.p.id === 'mangas') this.sagV = 1;
        this.gust(e.p.x, 0.5 + e.lv * 0.25);
        break;
      case 'roar':
        this.gust(e.x + e.p.face, 1.5);
        this.sweep(e.x + e.p.face * 0.5, e.p.face, 14, 1.6, 0.26);
        this.clods(e.x + e.p.face * 0.7, 10, e.p.face, 1.2, 0.8);
        break;
    }
  }
  /** Wind Cut, the second half of Twin Cut */
  sharp(e) {
    return e.m === 's1' || (e.m === 'sup1' && e.p.hitDone > 1) || (e.o.hp <= 0 && /^(hp|chp|jp|s\d|sup1)$/.test(e.m || ''));
  }
  cut(e, k) {
    const L = this.line;
    L.visible = true;
    L.userData.k = 1;
    L.position.set(e.x, e.y, 0.6);
    L.rotation.z = -e.dir * (e.m === 'chp' || e.m === 's2' ? 1.15 : 0.1);
    L.scale.set(4.6 + k * 4, 0.05 + 0.03 * k, 1);
    L.material.uniforms.a.value = this.amp ? 1 : 0.6;
  }
  /** what a blow does, once it is allowed to */
  blow(e, p, o) {
    const g = e.g,
      { fx, view } = this,
      x = e.x,
      y = e.y,
      d = e.dir,
      id = e.p.id;
    if (e.armour) return this.shrug(e, o);
    const kind = id === 'tomor' && e.fx === 'slash' ? 'line' : e.fx;
    fx.hit(x, y, d, kind, e.heavy && g > 0, g > 1);
    o.flash = (g > 1 ? 6 : g ? 4 : 2) * (this.amp ? 1 : 0.5);
    o.sq = [0.02, 0.065, 0.11][g];
    o.shiver = [0.016, 0.042, 0.072][g];
    o.look.flashColor.value.set(e.fx === 'fire' ? '#ffb066' : e.fx === 'spirit' ? '#9fe6ff' : '#fff6e0');
    this.rock([0.008, 0.055, 0.12][g]);
    this.kick(d, y > 1.2 ? 0.3 : -0.2, [0.25, 1, 2.1][g], [0, 0.05, 0.1][g], x, y);
    if (!g) return;
    this.st.cheer = Math.min(2, this.st.cheer + 0.5);
    this.say(g > 1 ? 'sub_h' : 'sub_l', g > 1 ? 1 : 0.75, x);
    if (!e.o.air) {
      this.sweep(e.o.x, d, g > 1 ? 9 : 4, g > 1 ? 1.2 : 0.8, g > 1 ? 0.22 : 0.15);
      if (g > 1) this.clods(e.o.x, 6, d, 1);
    }
    this.gust(e.o.x, g > 1 ? 0.95 : 0.45);
    if (o.wear) this.rags(o, x, y, d, g > 1 ? 3 : 1, R() < 0.4 ? 1 : 0, g > 1 ? 1.2 : 0.8);
    if (id === 'salkhi') {
      this.clods(e.p.x + d * 0.6, 5, d, 1.1);
      this.rock(g > 1 ? 0.16 : 0.08);
      if (e.m === 's3' || e.m === 'hk') this.say('trample', 0.9, x);
    }
    if (id === 'mangas') {
      this.sagV = Math.max(this.sagV, g > 1 ? 1 : 0.55);
      this.drain(x, y, e.p, g > 1 ? 16 : 8);
    }
    if (id === 'khuder' && g > 1 && !e.p.air) this.mark(this.rug ? FOLD : CRACK, e.p.x + d * 0.15, 0.05, 0.55, 0.4, 0, 0.9, 5);
  }
  /** a light blow against somebody who is already on his way: nothing about him changes, and that is the point */
  shrug(e, o) {
    const { fx } = this,
      n = Math.ceil(16 * this.many);
    for (let i = 0; i < n; i++) {
      // sparks run along the shoulder and off his back instead of bursting
      const up = i % 2 ? 1 : -1,
        q = fx.add.put(
          1,
          e.x + e.dir * i * 0.012,
          e.y + up * (0.03 + i * 0.006),
          0.4,
          e.dir * (0.07 + R() * 0.09),
          up * (0.012 + R() * 0.03),
          0,
          0.04,
          16 + R() * 10,
          1,
          0.8,
          0.45,
          1,
        );
      q.st = 34;
      q.g = 0.0022;
      q.drag = 0.96;
      q.floor = 1;
    }
    o.flash = this.amp ? 4 : 2;
    o.look.flashColor.value.set('#ffb648');
    o.shiver = 0.006;
    this.say('shrug', 1, e.x);
    this.sweep(e.o.x, 1, 2, 0.6, 0.12);
    this.sweep(e.o.x, -1, 2, 0.6, 0.12);
    this.mark(this.rug ? FOLD : CRACK, e.o.x, 0.12, 0.38, 0.28, 0, 0.75, 4);
    this.kick(0, -1, 0.4, 0, e.x, e.y);
  }
  /** the Mangas does not throw things away from itself */
  drain(x, y, p, n) {
    const c = this.fx.earth || this.fx.dust;
    for (let i = 0; i < n * this.many; i++) {
      const X = x + (R() - 0.5) * 2.4,
        Y = 0.05 + R() * 0.5,
        t = 20 + R() * 14;
      this.fx.mix.put(
        4,
        X,
        Y,
        0.2 + R() * 0.4,
        (p.x - X) / t,
        (0.9 - Y) / t,
        0,
        0.07 + R() * 0.1,
        t,
        c[0] * 0.7,
        c[1] * 0.6,
        c[2] * 0.62,
        0.7,
      ).gs = -0.002;
    }
  }
  /** a horse's foot: shakes the camera, throws clods and leaves its print */
  hoof(x, k, dir) {
    this.rock(0.025 + 0.05 * k);
    this.kick(0, -1, 0.5 * k, 0, x, 1);
    this.clods(x - dir * 0.2, 2 + k * 3, -dir, 0.8 + k * 0.3, 0.3);
    this.sweep(x, -dir, 2 + k * 2, 0.7, 0.16);
    if (this.rug) {
      if (k > 0.8) this.st.jolt?.(k * 0.35);
      return;
    }
    if (this.F && this.F.t - (this.printT || 0) < 5 && this.F.t >= this.printT) return;
    this.printT = this.F?.t || 0;
    for (const z of [-0.14, 0.2]) this.mark(HOOF, x + (R() - 0.5) * 0.2, z, 0.11, 0.1, dir > 0 ? 0 : Math.PI, 0.9);
  }
  stomp(e) {
    const p = this.F.p.find((q) => q.move && q.state === 'attack' && Math.abs(q.x - e.x) < 1.6),
      id = p?.id;
    if (id === 'khuder') {
      if (e.big) this.crater(e.x, 1.5, 15);
      else {
        this.crater(e.x, 0.8, 6);
        this.mark(this.rug ? FOLD : CRACK, e.x + p.face * 0.9, 0.05, 1.1, 0.45, 0, 1, 12);
      }
      this.clods(e.x, e.big ? 16 : 8, 0, e.big ? 1.3 : 1);
      this.say('crack', e.big ? 1 : 0.8, e.x);
    } else if (id === 'mangas') {
      this.crater(e.x, 1.15, 9);
      this.sagV = 1;
      this.drain(e.x, 0.3, p, 14);
      this.say('crack', 0.8, e.x);
    } else if (id === 'salkhi') this.hoof(e.x, 1.2, p.face);
    else if (this.rug) this.shock(e.x, 0.5);
    this.say(e.big ? 'sub_h' : 'sub_l', 1, e.x);
    this.gust(e.x, e.big ? 1.4 : 0.8);
    this.kick(0, -1, e.big ? 3 : 1.4, e.big ? 0.06 : 0, e.x, 0.6);
  }
  slam(e, F) {
    const id = e.p?.id,
      a = this.view.actors[e.o.idx],
      dir = -e.o.face;
    this.last = e;
    e.t = F.t;
    e.g = e.big || id === 'khuder' ? 2 : 1;
    if (id === 'khuder') {
      this.crater(e.x, e.big ? 1.35 : 0.85, e.big ? 13 : 6);
      this.clods(e.x, e.big ? 16 : 8, 0, e.big ? 1.35 : 1, 0.8);
      this.say('crack', e.big ? 1 : 0.7, e.x, 0.02);
    } else {
      this.crater(e.x, e.big ? 0.9 : 0.6, e.big ? 5 : 0);
      this.clods(e.x, e.big ? 9 : 4, 0, 1, 0.6);
    }
    if (id === 'mangas') this.drain(e.x, 0.2, e.p, 12);
    this.say('sub_h', e.big ? 1.1 : 0.85, e.x);
    this.kick(0, -1, e.big ? 3.4 : 2, e.big ? 0.09 : 0.05, e.x, 0.5);
    this.gust(e.x, e.big ? 1.5 : 0.9);
    this.drop(a, e.o, dir, e.big ? 1 : 0.6);
    a.shiver = 0.05;
    this.worn(e.o, dir);
  }
  /** somebody comes down on the ground */
  fell(e, F) {
    const p = e.p,
      a = this.view.actors[p.idx],
      dir = -p.face,
      k = e.big ? 1 : 0.55;
    this.drop(a, p, dir, k);
    this.kick(0, -1, e.big ? 1.6 : 0.7, 0, e.x, 0.5);
    this.gust(e.x, 0.4 + k * 0.5);
    this.clods(e.x, e.big ? 6 : 2, dir, 0.8, 0.5);
    if (this.rug) this.shock(e.x, k * 0.6);
    else this.st.jolt?.(k * 0.6);
    if (e.big) {
      this.rock(0.075);
      this.say('sub_l', 1, e.x);
    }
    if (this.fin && p === this.fin.o && !this.fin.down) this.ends(F);
  }
  /** the body bounces, then skids and leaves a furrow. Only the picture of it moves; on its feet again it is where the fight says */
  drop(a, p, dir, k) {
    const f = (a.fall ??= { t: 0 });
    f.t = 0;
    f.k = k;
    f.dir = dir;
    f.up = false;
    f.far = Math.min(
      (0.14 + 0.2 * k) * (this.amp ? 1 : 0.5),
      Math.max(0, (this.F.wall + 0.25 - Math.abs(p.x)) * (Math.sign(p.x) === dir ? 1 : 9)),
    );
    f.x0 = p.x;
    a.wear?.soil(0.1 + 0.12 * k);
    f.mark = this.rug
      ? this.mark(FOLD, p.x, 0.15, 0.4, 0.3, 0, 0.9)
      : this.mark(FURROW, p.x, 0.16, 0.3, 0.32 + 0.16 * k, dir > 0 ? 0 : Math.PI, 1);
    this.say('skid', 0.5 + 0.5 * k, p.x, 0.07);
  }
  /** where the body is drawn, measured from where the fight has it */
  body(a, p) {
    const f = a.fall;
    a.ox = a.oy = 0;
    if (!f) return;
    if (p.state === 'getup') {
      const n = p.fd.getup.n * 0.6;
      a.ox = f.dir * f.far * (1 - out(p.f / n));
      if (p.f >= n) a.fall = null;
      return;
    }
    if (p.state !== 'ground') return void (a.fall = null);
    if (p.stop > 0) return;
    const t = ++f.t,
      h = this.amp ? 0.05 + 0.15 * f.k : 0.03,
      hop = (from, n, y) => (t > from && t < from + n ? y * 4 * ((t - from) / n) * (1 - (t - from) / n) : 0);
    a.oy = hop(1, 11, h) + hop(12, 7, h * 0.28);
    a.ox = f.dir * f.far * out(t / 20);
    if (t === 12) {
      this.fx.puff(p.x + a.ox, 0, 3 + f.k * 6, 0.045, 0.17);
      this.sweep(p.x + a.ox, f.dir, 3 + 4 * f.k, 0.9);
      this.clods(p.x + a.ox, 3 * f.k, f.dir, 0.6);
      this.say('bounce', 0.5 + 0.5 * f.k, p.x);
      this.rock(0.02 + 0.03 * f.k);
      if (this.rug) this.st.jolt?.(0.25 * f.k);
    }
    if (t === 20 && !this.rug)
      for (let i = 0; i < 2 + 3 * f.k; i++)
        this.fx.stone(p.x + a.ox + f.dir * (0.2 + R() * 0.35), 0.05, -0.1 + R() * 0.55, f.dir * 0.008, 0.012, 0, 0.45 + R() * 0.5, true); // what it has pushed in front of itself
    if (t > 11 && t < 22 && t % 2) this.sweep(p.x + a.ox, f.dir, 1, 0.5, 0.15);
    if (t <= 20 && f.mark && f.mark.type === FURROW) {
      const x1 = p.x + a.ox + f.dir * 0.3,
        x0 = f.x0 - f.dir * 0.25;
      f.mark.x = (x0 + x1) / 2;
      f.mark.w = Math.abs(x1 - x0) / 2 + 0.12;
      this.lay(f.mark);
    }
  }
  landed(p) {
    if (p.id === 'khuder') {
      this.mark(this.rug ? FOLD : CRACK, p.x, 0.05, 0.62, 0.42, 0, 0.9, 5);
      this.clods(p.x, 5, 0, 0.7, 0.6);
      this.rock(0.045);
      this.say('sub_l', 0.7, p.x);
      if (this.rug) this.st.jolt?.(0.3);
    }
    if (p.id === 'mangas') {
      this.mark(this.rug ? FOLD : CRACK, p.x, 0.05, 0.75, 0.5, 0, 1, 5);
      this.rock(0.06);
      this.sagV = Math.max(this.sagV, 0.6);
    }
    if (p.id === 'salkhi') this.hoof(p.x, 1.1, p.face);
  }
  /** thrown against the end of the place */
  edge(a, p, v) {
    const s = Math.sign(p.x),
      w = this.F.wall,
      k = clamp(v / 0.09, 0.45, 1);
    this.rock(0.09 + 0.09 * k);
    this.kick(s, 0.2, 2.6 * k, 0.05 * k, p.x, 1);
    a.shiver = 0.06 * k;
    a.sq = 0.09;
    this.say('edge', 0.8 + 0.3 * k, p.x);
    this.say('sub_h', 0.8 * k, p.x);
    this.gust(p.x, 1.2 * k);
    if (this.rug) {
      this.shock(p.x, 0.9 * k);
      // felt dust comes down from the roof
      for (let i = 0; i < 14 * this.many; i++)
        this.fx.mix.put(
          4,
          p.x * (0.5 + R() * 0.6),
          2.3 + R() * 0.4,
          -0.6 - R(),
          0,
          -0.012 - R() * 0.014,
          0,
          0.05 + R() * 0.09,
          46,
          0.75,
          0.62,
          0.5,
          0.5,
        ).gs = 0.002;
    } else {
      // the ground at the end of the track is thrown up like a wall
      const n = this.view.low ? 5 : 8;
      for (let i = 0; i < n; i++) {
        const z = -0.75 + (i / (n - 1)) * 1.35;
        this.slab(
          s * (w + 0.62 + R() * 0.2 + Math.abs(z) * 0.1),
          z,
          1.57 + (R() - 0.5) * 0.6,
          (z > 0.2 ? 0.25 : 0.6) + R() * 0.25,
          (0.34 + R() * 0.26) * (z > 0.2 ? 0.7 : 1.1),
          i % 3,
        );
      }
      this.mark(CRACK, s * (w + 0.35), 0.05, 0.9, 0.95, 0, 1, 5);
      this.clods(s * (w + 0.4), 13, -s, 1.15, 0.5);
      const c = this.fx.earth || this.fx.dust;
      for (let i = 0; i < 16 * this.many; i++) {
        const q = this.fx.mix.put(
          4,
          s * (w + 0.4 + R() * 0.3),
          0.1 + R() * 0.2,
          -0.5 + R(),
          -s * R() * 0.02,
          0.02 + R() * 0.055,
          0,
          0.16 + R() * 0.2,
          26 + R() * 22,
          c[0],
          c[1],
          c[2],
          0.8,
        );
        q.gs = 0.008;
        q.drag = 0.94;
        q.rot = R() * 6;
      }
    }
    this.rags(a, p.x, p.y + 1, -s, 3, 0);
    a.wear?.soil(0.12);
    this.st.cheer = Math.max(this.st.cheer, 1.2);
  }
  // ---------- arrows
  flew(e, kind) {
    return e.p.id === 'nomin' && Math.abs(e.p.x - e.o.x) > 1.05 && this.F.proj.some((q) => q.kind === kind && q.o === e.p);
  }
  glance(e) {
    const q = this.fx.add.put(1, e.x, e.y, 0.3, -e.dir * 0.07, 0.09, 0.02, 0.05, 20, 1, 0.92, 0.7, 1);
    q.st = 60;
    q.g = 0.004;
  }
  /** an arrow that has done its work goes on, with a piece of cloth or a plate, and nails it to the ground behind */
  pin(q, F) {
    const e = this.last;
    if (!e || e.type !== 'hit' || e.t !== F.t || e.p !== q.o || q.hits > 0) return;
    const a = this.view.actors[e.o.idx],
      d = Math.sign(q.vx) || 1,
      s = this.fx.add.put(1, e.x + d * 0.9, e.y - 0.35, 0.2, d * 0.17, -0.07, 0, 0.05, 7, 1, 0.95, 0.8, 1);
    s.st = 90;
    if (this.arrowT && F.t - this.arrowT < 9 && F.t >= this.arrowT) return; // one in a volley
    this.arrowT = F.t;
    this.rags(a, e.x, e.y, d, 2, a.id === 'tomor' ? 1 : 0, 1.3);
    this.nail(a, e.o.x + d * (1.0 + R() * 0.7), -0.35 + R() * 0.8, d, 5);
  }
  /** the light of a strike goes; the shape of it stands there a moment longer, black, and bent toward her */
  shadowOf(q) {
    if (q.o?.id !== 'tselmeg') return;
    this.fx.scar?.fire(q.x, 0.05, 34, this.view.actors[q.o.idx]?.root.position.x ?? q.x);
  }

  // ---------- clothes
  /** has somebody lost enough for a piece to come away? */
  worn(p, dir) {
    const a = this.view.actors[p.idx];
    if (!a?.wear || this.F?.yielded) return;
    const r = p.hp / (p.hp0 || p.c.hp),
      lv = r <= AT[1] ? 2 : r <= AT[0] ? 1 : 0;
    if (r > 0.97 && a.wear.level) return a.wear.mend();
    if (lv <= a.wear.level) return;
    a.wear.rip(lv, dir, 1);
    const x = a.root.position.x,
      y = a.root.position.y + p.c.h * 0.62;
    this.rags(a, x, y, dir, 5, 0, 1.2);
    this.rags(a, x, y, dir, 6, 1, 1.3);
    this.say(/^(tomor|mangas|tselmeg)$/.test(p.id) ? 'shatter' : 'rip', 1, x);
    if (p.id === 'salkhi' && lv > 1) this.say('shatter', 0.7, x);
    this.kick(dir, 0.3, 1, 0.03, x, y);
  }

  // ---------- the last blow
  finish(e, F) {
    const L = this.last;
    if (this.view.fallen && F.winner && !e.double && !e.draw) {
      // the night of the ninth pole: these two do not want to hurt each other. No crater, no rays; it is over, and one hears it
      const p = F.winner,
        o = F.p[1 - p.idx];
      this.fin = { id: 'hush', p, o, d: p.face, x: o.x, t: 0, down: 0 };
      this.hold = 0;
      this.view.duck?.(0);
      return;
    }
    if (
      F.yielded ||
      !L ||
      e.double ||
      e.draw ||
      !F.winner ||
      F.winner.id === 'dolgor' ||
      F.t - L.t > 1 ||
      L.type === 'cineHit' ||
      L.p !== F.winner
    )
      return;
    const strong = L.type === 'slam' || L.heavy || L.big;
    if (!strong) return;
    const p = L.p,
      o = L.o,
      d = L.dir || p.face,
      f = (this.fin = { id: p.id, p, o, d, x: o.x, t: 0, down: 0, slam: L.type === 'slam' });
    const { view } = this;
    L.g = 2;
    this.hold = 0; // js/outcome.js stops the clock now
    switch (f.id) {
      case 'khuder':
        // the ground breaks from under his feet to where the other one is standing
        this.crater(p.x, 0.9, 5);
        this.mark(this.rug ? FOLD : CRACK, (p.x + o.x) / 2, 0.05, 1.5, 0.6, 0, 1, 14);
        this.say('crack', 1.1, p.x);
        break;
      case 'tomor':
        if (!this.owed) this.owed = L.type === 'hit' ? L : null;
        this.cut({ x: L.x, y: Math.max(0.7, L.y), dir: d, m: L.m }, 2.4);
        this.say('cutline', 1.2, L.x);
        view.duck?.(0, 0.8);
        break;
      case 'nomin': {
        this.say('whistle', 1.2, p.x);
        const q = this.fx.add.put(1, (p.x + o.x) / 2 + d, L.y, 0.4, d * 0.05, 0, 0, 0.07, 14, 1, 0.93, 0.7, 1);
        q.st = 1100;
        q.drag = 1;
        break;
      }
      case 'tselmeg':
        // they were here before she called
        for (let i = 0; i < 3; i++)
          this.wraiths.add({
            x: o.x + [-1.15, 0.2, 1.3][i],
            z: [-0.8, -1.25, -0.75][i],
            face: [1, -1, -1][i],
            stay: 1,
            life: 120,
            look: i === 1 ? 2 : 1,
            home: () => p.x,
            s: 1.05 + i * 0.12,
            dark: 1,
          });
        this.say('wrong', 1, o.x);
        break;
      case 'suren':
        // she has said it. Now she puts the pole down (last60), and the ground may answer
        f.pl = /^(s1|sup)$/.test(L.m || '') ? 8 : 0;
        view.duck?.(0, 1);
        break;
      case 'salkhi':
        this.say('trample', 1.1, o.x);
        break;
      case 'erkhem':
        quiet(this, f);
        break;
      case 'zairan':
        hush(this, f);
        break;
      case 'mangas':
        this.sagV = 1.6;
        this.say('sag', 1, p.x);
        break;
    }
  }
  /** runs on with the fight, step by step, after the long stop */
  last60(F) {
    const f = this.fin;
    if (!f) return;
    const t = f.t++,
      { fx } = this;
    if (f.id === 'mangas') {
      this.sagV = Math.max(this.sagV, 1.5 - t * 0.012);
      if (t < 60 && t % 3 === 0) this.drain(f.o.x, 0.6, f.p, 4);
    }
    if (f.id === 'salkhi' && t < 34 && t % 8 === 1) {
      const n = (t - 1) / 8;
      this.hoof(f.x - f.d * (1.4 - n * 0.75), 1.5, f.d);
      this.rock(0.1);
      this.say('hoof', 1.2, f.x);
      this.view.guest('mount', f.x - f.d * (3.6 - n * 0.3), [-0.9, -1.4, -0.7, -1.1, -0.9][n], f.d * 0.24, 34, '#ffd98a');
    }
    if (f.id === 'khuder' && t === 1) {
      this.clods(f.x, 14, f.d, 1.4, 0.8);
      this.gust(f.x, 1.6);
    }
    if (f.id === 'suren' && t && f.p.state !== 'win') this.answer(f, F);
    if (f.id === 'hush' && t === 1) {
      this.say('hairwind', 0.8, f.p.x);
      for (const a of this.view.actors) a.kit?.blow?.(1);
      this.gust(f.p.x, 0.5);
    }
    if (f.id === 'suren' && f.down && (t === f.down + 7 || t === f.down + 15)) {
      // and again, a little further away each time
      const n = t === f.down + 7 ? 1 : 2,
        x = clamp(f.o.x + f.d * n * 1.05, -F.wall - 0.6, F.wall + 0.6);
      this.mark(this.rug ? FOLD : CRACK, x, 0.05, 0.8 - n * 0.15, 0.5, 0, 1, 5);
      this.clods(x, 8 - n * 2, 0, 1.1 - n * 0.2, 0.4);
      this.say('crack', 0.75 - n * 0.2, x);
      this.rock(0.09 - n * 0.03);
    }
    if (f.id === 'tselmeg' && t === 1) {
      fx.bolt(f.x, 0.12);
      this.st.flash.color.set('#bfe8ff');
      this.st.flash.position.set(f.x, 0.3, 1.2);
      this.st.flash.intensity = 20 * (this.amp ? 1 : 0.4);
    }
    if (f.down && t === f.down + 8 && f.id === 'tselmeg') this.say('wrong', 0.7, f.x);
    if (f.o.state === 'ground' && !f.down) this.ends(F);
  }
  /** Süren: the pole is planted. Nothing. Then the hair that is not there moves in a wind that is not there, and something is on its way */
  answer(f, F) {
    if (f.p.air || f.p.y > 0) return;
    const n = ++f.pl;
    if (n === 9) {
      f.from = clamp(this.view.actors[f.p.idx].at('butt', _p).x, f.p.x - 1, f.p.x + 1);
      this.mark(this.rug ? FOLD : CRACK, f.from, 0.05, 0.55, 0.4, 0, 1, 5);
      this.say('plant', 1.2, f.from);
      this.hold = this.amp ? 0.5 : 0.25; // the beat
    }
    if (n === 10) {
      this.say('hairwind', 1.4, f.p.x);
      this.view.actors[f.p.idx].kit?.blow(1.8);
      this.gust(f.p.x, 1);
    }
    if (n > 15 && n < 40 && n % 5 === 0 && !f.down) {
      const k = (n - 15) / 25;
      this.mark(this.rug ? FOLD : CRACK, f.from + (f.o.x - f.from) * k, 0.05, 0.42, 0.26, 0, 0.9, 4);
      this.say('sub_l', 0.3 + 0.4 * k, f.x);
    }
  }
  /** the clip and frame of a last blow, when it is not the one of the fight. Only the picture of her does this */
  clip(p) {
    const f = this.fin;
    if (f?.id !== 'suren' || f.p !== p || !f.pl || p.state === 'win' || p.air) return null;
    return ['s1', f.pl < 9 ? 11 + f.pl : Math.min(29, 11 + f.pl)];
  }
  /** and the ground at the end of it */
  ends(F) {
    const f = this.fin,
      x = f.o.x,
      a = this.view.actors[f.o.idx];
    f.down = f.t || 1;
    switch (f.id) {
      case 'khuder':
        this.crater(x, 1.85, 18);
        this.clods(x, 26, 0, 1.6, 1);
        this.rock(0.26);
        this.kick(0, -1, 5, 0.08, x, 0.4);
        this.say('crack', 1.2, x);
        this.say('sub_h', 1.2, x);
        break;
      case 'tomor':
        // nothing but the line, now in the ground as well
        if (!this.rug) this.mark(LINE, x - f.d * 0.3, 0.22, 2.4, 0.3, 0.05, 1);
        this.say('sheath', 0.5, f.p.x, 0.25);
        break;
      case 'nomin':
        for (let i = 0; i < 4; i++) this.nail(a, x + [-0.75, -0.3, 0.35, 0.8][i], [0.42, -0.42, 0.5, -0.3][i], i % 2 ? 1 : -1, 6 + i * 6);
        this.rags(a, x, 0.4, f.d, 6, 0);
        break;
      case 'tselmeg':
        if (!this.rug) this.mark(SOOT, x, 0.05, 1.2, 0.8, 0, 1);
        this.mark(this.rug ? FOLD : CRACK, x, 0.05, 1.1, 0.8, 0, 1, 20);
        break;
      case 'suren':
        this.crater(x, 1.3, 11);
        this.clods(x, 18, 0, 1.35, 0.7);
        this.rock(0.2);
        this.kick(0, -1, 3.4, 0.05, x, 0.5);
        this.say('crack', 1.1, x);
        this.say('sub_h', 1.1, x);
        this.gust(x, 1.4);
        break;
      case 'hush':
        this.sweep(x, 1, 3, 0.6, 0.15);
        this.sweep(x, -1, 3, 0.6, 0.15);
        break;
      case 'salkhi':
        this.crater(x, 1, 6);
        this.clods(x, 14, f.d, 1.4, 0.8);
        break;
      case 'erkhem':
        settles(this, f);
        break;
      case 'zairan':
        shuts(this, f);
        break;
      case 'mangas':
        this.crater(x, 1.4, 11);
        this.drain(x, 0.3, f.p, 26);
        this.rock(0.16);
        this.say('sub_h', 1.1, x);
        break;
    }
  }
  /** how long everything stops for this last blow, on top of the usual, in seconds */
  get stop() {
    return this.fin
      ? {
          khuder: 0.12,
          nomin: 0.14,
          tomor: 0.34,
          tselmeg: 0.26,
          salkhi: 0.08,
          mangas: 0.24,
          suren: 0.42,
          hush: 0.3,
          erkhem: 0.3,
          zairan: 0.36,
        }[this.fin.id] || 0
      : 0;
  }

  // ---------- every step of the fight
  step(F) {
    if (F.phase === 'end') return; // the results have taken over
    this.F = F;
    this.ground();
    if (this.owed && this.owed.t !== F.t) {
      // the silence is over
      const e = this.owed;
      this.owed = null;
      this.hold = 0;
      this.blow(e, this.view.actors[e.p.idx], this.view.actors[e.o.idx]);
      if (!this.rug) this.mark(LINE, e.o.x + e.dir * 0.2, 0.1, 0.9, 0.16, 0.06, 0.85);
      this.view.onBlow?.(e);
      this.worn(e.o, e.dir);
    }
    this.heat *= 0.975;
    let man = null;
    for (const p of F.p) {
      const a = this.view.actors[p.idx];
      if (!a) continue;
      if (this.owed?.o !== p) this.worn(p, -p.face);
      // the end of the place
      const at = Math.abs(p.x) >= F.wall - 0.004,
        v = Math.max(Math.abs(a.pv || 0), p.state === 'launch' ? Math.abs(p.vx) : 0);
      if (at && !a.edge && /^(launch|hit)$/.test(p.state) && v > 0.042) this.edge(a, p, v);
      a.edge = at ? 26 : Math.max(0, (a.edge || 0) - 1);
      a.pv = p.x - (a.pxs ?? p.x);
      a.pxs = p.x;
      // a throw that flies low drags its feet
      if (p.state === 'launch' && p.y < 0.35 && p.vy < 0 && Math.abs(p.vx) > 0.035 && F.t % 2 === 0)
        this.sweep(p.x, Math.sign(p.vx), 1, 0.6, 0.13);
      if (p.id === 'mangas' && p.hp > 0) man = p;
      const mv = p.state === 'attack' && p.stop <= 0 ? p.move : null;
      if (p.id === 'salkhi' && mv) {
        const fd = p.fd[mv];
        if ((mv === 's2' && p.f >= 11 && p.f <= 34 && p.f % 6 === 0) || (mv === 'sup1' && p.f >= 9 && p.f <= 30 && p.f % 5 === 0))
          this.hoof(p.x + p.face * 0.3, mv === 's2' ? 1 : 1.3, p.face);
        if (mv === 's3' && p.f === fd.s) this.hoof(p.x + p.face * 0.4, 1.3, p.face);
      }
      // while he cannot be stopped by a light blow, it shows
      const hard = p.c.armour && mv && /^s/.test(mv) && p.id === 'khuder';
      a.hard = hard ? 0.08 + 0.03 * Math.sin(p.f * 0.5) : 0;
      if (hard && a.flash <= 0) a.look.flashColor.value.set('#ff9a3c');
    }
    if (man) this.sink(man, F);
    else if (this.sag) {
      this.sag = null;
      this.st.sag = this.st.pull.value.y = 0;
    }
    this.last60(F);
    // wave in the grass
    const W = this.st.wave.value;
    if (W.w > 0.01) {
      W.z += this.waveV;
      this.waveV *= 0.965;
      W.w *= 0.93;
    } else W.w = 0;
    this.move(F);
  }
  /** the ground and the light bend toward it, a little more each time it strikes */
  sink(p, F) {
    this.sagV *= 0.965;
    const k = 0.62 + 0.4 * Math.min(1.4, this.sagV);
    if (!this.sag) {
      this.sag = this.mark(SAG, p.x, 0, 1, 0.7, 0, 0);
      this.sag.x = p.x;
    }
    const q = this.sag;
    if (q.type !== SAG) return void (this.sag = null); // its place was needed for something else
    q.x += (p.x - q.x) * 0.2;
    q.w = 1.15 + 0.55 * k;
    q.d = 0.72 + 0.3 * k;
    q.a = (this.rug ? 0.5 : 0.95) * k * (1 - Math.min(0.7, p.y));
    this.lay(q);
    this.st.pull.value.set(q.x, k * 1.3, 0);
    this.st.sag = 0.12 + 0.6 * Math.min(1, this.sagV);
    if (F.t % 9 === 0 && F.phase !== 'intro') this.drain(q.x, 0.1, p, 1);
  }
  /** everything is drawn once, far below the ground, so that no shader has to be built in the middle of a blow */
  ready(on) {
    const w = this.wraiths.L[0],
      L = this.line,
      s = this.fx.scar.m;
    if (!w.on) {
      w.g.visible = w.more.visible = on;
      w.g.position.set(0, -50, 0);
    }
    if (on || L.position.y < -40) {
      L.visible = on;
      L.position.set(0, on ? -50 : 0, 0);
    }
    this.fx.warm = on;
    if (this.fx.scar.life <= 0) {
      s.visible = on;
      this.fx.scar.u.a.value = 0;
    }
  }
  /** a picture has been drawn */
  drawn() {
    if (this.warm > 1) this.warm = Math.max(1, this.warm > 20 ? 20 : 1);
    for (const a of this.view.actors) if (a.wear?.warm) a.wear.warm > 20 ? (a.wear.warm = 20) : a.wear.cool();
  }
  move(F) {
    const { marks, slabs, scraps, arrows } = this,
      warm = this.warm > 0;
    if (warm) this.ready(--this.warm > 0);
    for (let i = 0; i < marks.used; i++) {
      const q = marks.L[i];
      if (q.grow && q.t < q.grow) {
        q.t++;
        this.lay(q);
      }
    }
    for (let i = 0; i < slabs.used; i++) {
      const q = slabs.L[i];
      if (q.t >= q.n) continue;
      if (++q.t <= 0) continue;
      const k = q.t / q.n,
        e = 1 - (1 - k) ** 2 + Math.sin(k * 3.14) * 0.35; // up too far, then back
      slabs.put(q, q.x, (q.y + 0.12 * q.s) * e - 0.14 * q.s, q.z, 0, q.ry, q.rz * e, q.s, q.s, q.s);
    }
    for (let i = 0; i < scraps.used; i++) {
      const q = scraps.L[i];
      if (q.rest) continue;
      if (q.soft) {
        q.vy -= q.vy < 0 ? 0.0011 : 0.004;
        q.vx = q.vx * 0.95 + Math.sin(F.t * 0.21 + q.k) * 0.0011;
        q.vz *= 0.95;
        q.vy = Math.max(q.vy, -0.022);
      } else q.vy -= 0.0052;
      q.x += q.vx;
      q.y += q.vy;
      q.z += q.vz;
      q.a += q.va;
      q.b += q.vb;
      const low = this.rug ? 0.03 : 0.018;
      if (q.y < low) {
        q.y = low;
        if (q.soft || Math.abs(q.vy) < 0.016) {
          q.rest = 1;
          q.a = -Math.PI / 2 + (R() - 0.5) * 0.3;
          q.b = 0;
          q.c = R() * 6;
        } else {
          q.vy *= -0.42;
          q.vx *= 0.6;
          q.va *= 0.6;
        }
      }
      if (q.rest) scraps.put(q, q.x, q.y, q.z, q.a, 0, q.c, q.s, q.s, q.s);
      else scraps.put(q, q.x, q.y, q.z, q.a, q.b, q.c, q.s, q.s, q.s);
    }
    for (let i = 0; i < arrows.used; i++) {
      const q = arrows.L[i];
      if (q.t >= 8 || !q.on) continue;
      if (++q.t <= 0) continue;
      const e = Math.sin(q.t * 2.2) * 0.13 * (1 - q.t / 8);
      arrows.put(q, q.x, 0.0, q.z, 0.15, 0, q.b * q.a + e, 1, 1, 1);
      if (q.t === 1) {
        this.fx.puff(q.x, 0, 3, 0.03, 0.1);
        this.say('pin', 0.8, q.x);
        const s = scraps.next();
        Object.assign(s, { x: q.x, y: this.rug ? 0.035 : 0.022, z: q.z, a: -Math.PI / 2, b: 0, c: R() * 6, s: 0.17, soft: 1, rest: 1 });
        scraps.tint(s, _c.set(RAGS[q.who.id]?.[0]?.[0] || '#ddd').multiplyScalar(0.85));
        scraps.put(s, s.x, s.y, s.z, s.a, 0, s.c, s.s, s.s, s.s);
      }
    }
    for (const a of this.view.actors) a.wear?.step(F.wall, this.rug ? 0.014 : 0);
    for (const q of this.lots) q.draw(warm);
    const L = this.line;
    if (L.visible) {
      L.userData.k *= 0.8;
      L.scale.y *= 0.82;
      L.material.uniforms.a.value *= 0.8;
      if (L.userData.k < 0.04) L.visible = false;
    }
  }
}
const SPR = [
  ['x', 'vx'],
  ['y', 'vy'],
  ['r', 'vr'],
];
