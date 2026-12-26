// Stages: sky, mountains, ground, grass, weather, and the Blender-made props, all driven by one palette per place.
import * as THREE from 'three';
import { toonify, toonUniforms } from './toon.js';
import { GER, room } from './ger.js';
import { TIMES } from './places.js';
import { water } from './water.js';
const C = (h) => new THREE.Color(h),
  rnd = (s) => {
    let x = s;
    return () => (x = (x * 16807) % 2147483647) / 2147483647;
  };
export const PAL = {
  ger: GER, // the same home as the next line, made wide enough to fight in
  home: { home: 1, fog: ['#1c1210', 30, 80], key: ['#ffd2a0', 1.15], hemi: ['#d8a98a', '#3a2440', 0.95], sun: [0.3], rim: '#ff9a48' },
  naadam: {
    sky: ['#2f7fd0', '#7fc0ea', '#f6e7c4'],
    sun: [-0.45, 0.42, '#fff3cf', 0.035],
    cloud: ['#ffffff', 0.55],
    key: ['#fff1d4', 2.7],
    hemi: ['#dcefff', '#8a8a52', 1.5],
    fog: ['#dfe6cf', 26, 120],
    ground: ['#86a648', '#6b8f3a', '#c2a468'],
    grass: ['#557a2c', '#a9c357'],
    mount: ['#7d9a63', '#a9b7a6', 0],
    rim: '#ffe2ad',
    fans: 1,
    gers: 1,
    tug: 'tug_white',
    ponies: 1,
    weather: 'seed',
  },
  orkhon: {
    sky: ['#3b2f6b', '#d9604f', '#ffc46b'],
    sun: [0.25, 0.1, '#ffe9a8', 0.06],
    cloud: ['#ff9a6e', 0.6],
    key: ['#ffd29a', 2.7],
    hemi: ['#e9a08f', '#5a4a6a', 1.45],
    fog: ['#f0a06a', 18, 100],
    ground: ['#8d7a3e', '#6d5a37', '#b0834f'],
    grass: ['#5c4a24', '#e0a94c'],
    mount: ['#6a4468', '#c4736a', 0],
    rim: '#ffb35c',
    gers: 1,
    ponies: 1,
    tug: 'tug_white',
    weather: 'seed',
    falcon: 1,
  },
  altai: {
    sky: ['#3f6f9f', '#86b0cc', '#cfdde2'],
    sun: [-0.5, 0.34, '#fbf4e4', 0.026],
    cloud: ['#c3d5df', 0.6],
    key: ['#fbf3e6', 2.4],
    hemi: ['#cfe2f4', '#7f93b4', 1.55],
    fog: ['#bccfda', 18, 110],
    ground: ['#c3d1da', '#a3b8c8', '#a9aeac'],
    grass: ['#8c8a72', '#d9d2b0'],
    sparse: 0.35,
    mount: ['#6c86a4', '#c7d8e6', 1],
    rim: '#cfe8ff',
    gers: 1,
    tug: 'tug_black',
    weather: 'snow',
  },
  khuvsgul: {
    sky: ['#0a1338', '#1c3a74', '#3f7fa0'],
    sun: [0.32, 0.45, '#dfeaff', 0.032],
    stars: 1,
    aurora: 1,
    cloud: ['#35568c', 0.35],
    key: ['#b9cdff', 2.3],
    hemi: ['#6f8fd8', '#2c2a58', 1.7],
    fog: ['#2b4f7c', 16, 95],
    ground: ['#2f5a55', '#264747', '#4d5b62'],
    grass: ['#1b3f3f', '#4f9a86'],
    mount: ['#1c2c56', '#335a86', 1],
    rim: '#9fd8ff',
    ovoo: 1,
    tug: 'tug_white',
    fires: 1,
    weather: 'fly',
  },
  waste: {
    sky: ['#1a0a12', '#7a1f1a', '#ff8a3a'],
    sun: [-0.12, 0.2, '#ffdf9a', 0.075],
    cloud: ['#3a1418', 0.8],
    key: ['#ffc09a', 2.5],
    hemi: ['#d8624a', '#3a1a2c', 1.45],
    fog: ['#a8402a', 14, 80],
    ground: ['#7a3526', '#4f1f1e', '#92492f'],
    grass: ['#2c1216', '#7a3020'],
    sparse: 0.4,
    mount: ['#35121a', '#8a3324', 0],
    rim: '#ff9a4a',
    tug: 'tug_black',
    bones: 1,
    fires: 1,
    weather: 'ember',
  },
};
const NOISE = `float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+7.1;a*=.5;}return s;}`;
export class Stage {
  constructor(scene, props, low) {
    this.scene = scene;
    this.props = props;
    this.low = low;
    this.time = { value: 0 };
    this.wave = { value: new THREE.Vector4() }; // a ring of pressed-down grass: x, z, radius, strength (js/brute.js)
    this.pull = { value: new THREE.Vector3() }; // grass that leans toward somebody: x, strength
    this.breath = { value: 1 }; // the wind in the grass: 0 is the story, until its last picture
    this.sag = 0; // how much of the light somebody is swallowing
    this.still = 0; // 1: nothing in the world moves, whatever its speed (js/aura.js)
    this.lull = { value: new THREE.Vector2() }; // no wind in the grass around somebody: x, how much
    this.g = null;
    this.cheer = 0;
    this.key = new THREE.DirectionalLight('#fff', 2.5);
    this.key.castShadow = true;
    this.key.shadow.mapSize.set(low ? 1024 : 2048, low ? 1024 : 2048);
    const c = this.key.shadow.camera;
    c.left = -5;
    c.right = 5;
    c.top = 4.6;
    c.bottom = -2.5;
    c.near = 1;
    c.far = 22;
    this.key.shadow.bias = -0.0012;
    this.key.shadow.normalBias = 0.02;
    this.key.shadow.radius = 3;
    this.hemi = new THREE.HemisphereLight('#fff', '#888', 1.5);
    this.flash = new THREE.PointLight('#bfe8ff', 0, 14, 1.2);
    this.flash.position.set(0, 2.5, 1.5);
    this.hearth = new THREE.PointLight('#ff8a3a', 0, 7, 1.2);
    this.hearth.position.set(0.1, 0.5, 1.1);
    scene.add(this.key, this.key.target, this.hemi, this.flash, this.hearth);
  }
  /** go to a place, at one of its times (js/places.js; none is the light it always has).
   *  air: is there any wind; absent: what is not there today; poles: the nine of them stand at the back;
   *  water: the 'river' or the 'ice' of an arena (js/water.js) */
  set(id, time = '', { air = 1, absent = null, poles = 0, water: wet = null } = {}) {
    const there = this.id === id,
      T = TIMES[id]?.[time];
    if (
      there &&
      this.hour === time &&
      this.air === air &&
      this.absent === absent &&
      (this.nine ? this.poles : 0) === poles &&
      (this.wet || null) === wet
    )
      return;
    this.ease(null);
    this.hour = time;
    this.air = air;
    this.absent = absent;
    this.P = T ? { ...PAL[id], ...T } : PAL[id];
    const hills = T?.mount ? time : '';
    if (!there) this.build(id);
    if (this.u.mt.length && (!there || this.hills !== hills)) this.paint(hills ? this.P : PAL[id]);
    this.hills = hills;
    if ((this.nine ? this.poles : 0) !== poles) this.stand(poles);
    if ((this.wet || null) !== wet) water(this, wet);
    this.calm = air;
    this.look(null);
    this.dress(null);
  }
  /** where a fight is: the small ger is only for sitting in */
  at({ stage, time, ...o }) {
    this.set(stage === 'home' ? 'ger' : stage, time, o);
  }
  build(id) {
    this.id = id;
    this.nine = this.wet = this.pond = null;
    this.onSet?.(id);
    const P = PAL[id],
      s = this.scene;
    if (this.g) {
      this.crowd?.dispose();
      this.crowd = null;
      s.remove(this.g);
      this.g.traverse((o) => {
        if (o.isInstancedMesh) o.dispose(); // the crowd has a list of places of its own
        if (o.userData.own) {
          o.geometry?.dispose(); // the material stays, so its compiled shader does too: a cut between places must not stutter
        }
      });
    }
    const g = (this.g = new THREE.Group());
    s.add(g);
    const own = (m) => ((m.userData.own = true), g.add(m), m),
      R = rnd(id.length * 7919 + 13);
    this.keyOff = new THREE.Vector3(P.sun[0] < 0 ? -3.2 : 3.2, 7.5, 6);
    this.u = { mt: [] };
    this.live = null;
    this.jolt = null;
    if (P.room) {
      return room(this);
    }
    if (P.home) {
      this.fans = [];
      this.sway = [];
      this.fires = [];
      this.falcon = null;
      for (const [n, x, y, z] of [
        ['home', 0, 0, 0],
        ['stool', -0.95, 0, -0.6],
        ['fiddle', 0.56, 0.98, -2.72],
      ]) {
        const o = this.props[n].clone(true);
        toonify(o, 0.007);
        o.position.set(x, y, z);
        g.add(o);
      }
      g.traverse((o) => {
        if (o.isMesh) o.receiveShadow = false;
      });
      return;
    }
    // sky dome
    const dome = own(
      new THREE.Mesh(
        new THREE.SphereGeometry(180, 40, 24),
        new THREE.ShaderMaterial({
          side: THREE.BackSide,
          depthWrite: false,
          fog: false,
          uniforms: {
            a: { value: C(P.sky[0]) },
            b: { value: C(P.sky[1]) },
            c: { value: C(P.sky[2]) },
            sc: { value: C(P.sun[2]) },
            cc: { value: C(P.cloud[0]) },
            sun: { value: new THREE.Vector3(P.sun[0], P.sun[1], -1).normalize() },
            k: { value: new THREE.Vector4(P.sun[3], P.cloud[1], P.stars || 0, P.aurora || 0) },
            t: this.time,
          },
          vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
          fragmentShader: `varying vec3 d;uniform vec3 a,b,c,sc,cc,sun;uniform vec4 k;uniform float t;${NOISE}
      void main(){vec3 n=normalize(d);float h=max(n.y,0.);vec3 q=mix(c,b,smoothstep(0.,.20,h));q=mix(q,a,smoothstep(.14,.62,h));float s=distance(n,sun);
      vec2 u=vec2(atan(n.x,-n.z)*3.2,n.y*9.);float st=step(.9965,h21(floor(u*vec2(60.,36.))))*k.z*smoothstep(.05,.3,h);q+=st*(.55+.45*sin(t*2.+u.x*40.));
      float au=k.w*smoothstep(.10,.24,h)*smoothstep(.62,.3,h);if(au>0.){float w=fbm(vec2(u.x*1.1+t*.03,1.+t*.02));float r=pow(1.-abs(fract(w*3.+u.y*.10)-.5)*2.,3.);r*=.55+.45*sin(u.x*26.+w*30.);q+=au*r*mix(vec3(.10,.85,.62),vec3(.45,.3,.95),smoothstep(.2,.5,h))*.62;}
      q+=sc*(exp(-s*5.)*.42+exp(-s*18.)*.35);q=mix(q,sc,smoothstep(k.x+.004,k.x,s));
      float cl=fbm(vec2(u.x*.75+t*.006,u.y*.95+3.));float e=smoothstep(1.02-k.y*.62,1.10-k.y*.62,cl+.12*smoothstep(.5,.0,h));float lit=fbm(vec2(u.x*.75+t*.006+sun.x*.2,u.y*.95+3.25));vec3 cq=mix(cc*.80+q*.12,cc*1.06,smoothstep(.0,.13,cl-lit+.05));q=mix(q,cq,e*.85*smoothstep(.0,.07,h)*(1.-smoothstep(.45,.75,h)));gl_FragColor=vec4(q,1.);
      #include <colorspace_fragment>
      }`,
        }),
      ),
    );
    dome.renderOrder = -10;
    this.u.sky = dome.material.uniforms;
    // mountain ranges: faceted, two-tone, optional snow caps
    const hash = (x, z) => {
        const v = Math.sin(x * 127.1 + z * 311.7 + id.length * 17) * 43758.5453;
        return v - Math.floor(v);
      },
      vn = (x, z) => {
        const i = Math.floor(x),
          j = Math.floor(z),
          f = x - i,
          k = z - j,
          a = f * f * (3 - 2 * f),
          b = k * k * (3 - 2 * k);
        return (hash(i, j) * (1 - a) + hash(i + 1, j) * a) * (1 - b) + (hash(i, j + 1) * (1 - a) + hash(i + 1, j + 1) * a) * b;
      };
    [
      [-34, 5.5, 0.055, 0.0],
      [-56, 13, 0.036, 0.42],
      [-84, 25, 0.024, 0.78],
    ].forEach(([z, H, fr, far], n) => {
      const geo = new THREE.PlaneGeometry(260, 26, 130, 9).rotateX(-Math.PI / 2),
        p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i),
          w = p.getZ(i),
          t = 1 - Math.abs(w) / 13;
        const v = 1 - Math.abs(vn(x * fr + n * 31, 5 + n) * 2 - 1);
        p.setY(i, Math.max(-0.6, (v * 0.72 + vn(x * fr * 3.1, w * 0.14 + n) * 0.42) * H * Math.pow(Math.max(0, t), 0.8) - 0.4));
        p.setX(i, x + (hash(i, n) - 0.5) * 1.6);
      }
      const f = geo.toNonIndexed();
      f.computeVertexNormals();
      f.setAttribute('color', new THREE.BufferAttribute(new Float32Array(f.attributes.position.count * 3), 3)); // paint() fills it
      const m = own(new THREE.Mesh(f, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false })));
      m.position.z = z;
      m.material.userData = { geo: f, H, far };
      this.u.mt.push(m.material);
    });
    // ground
    const gm = new THREE.MeshLambertMaterial({ color: '#fff' }),
      gu = { ga: { value: C(P.ground[0]) }, gb: { value: C(P.ground[1]) }, gd: { value: C(P.ground[2]) } };
    gm.onBeforeCompile = (q) => {
      Object.assign(q.uniforms, gu);
      q.vertexShader = q.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec2 gp;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\ngp=position.xz;');
      q.fragmentShader = q.fragmentShader
        .replace('#include <common>', `#include <common>\nvarying vec2 gp;uniform vec3 ga,gb,gd;${NOISE}`)
        .replace(
          '#include <color_fragment>',
          `float n=fbm(gp*vec2(.35,.7));vec3 q=mix(gb,ga,smoothstep(.38,.60,n));float f2=fbm(gp*vec2(2.2,5.));q*=.93+.14*step(.52,f2);
      float r=length(vec2(max(abs(gp.x)-5.2,0.),gp.y*1.05))+(.5-fbm(gp*1.6))*1.1;float dd=smoothstep(1.75,1.35,r);vec3 dq=gd*(.90+.16*step(.5,fbm(gp*vec2(3.,8.))));q=mix(q,dq,dd*.92);diffuseColor.rgb=q;`,
        );
    };
    this.u.gr = gu;
    const gr = own(new THREE.Mesh(new THREE.PlaneGeometry(260, 130, 1, 1).rotateX(-Math.PI / 2), gm));
    gr.position.z = -45;
    gr.geometry.translate(0, 0, 0);
    gm.userData.z = -45;
    gr.receiveShadow = true;
    gr.geometry.attributes.position.needsUpdate = true;
    gr.geometry.translate(0, 0, -45);
    gr.position.z = 0;
    // grass tufts
    const n = Math.round((this.low ? 2600 : 7000) * (P.sparse || 1)),
      bl = new THREE.InstancedBufferGeometry();
    const vv = [],
      hh = [];
    for (let b = 0; b < 5; b++) {
      const a = b * 1.256,
        r = 0.05,
        x = Math.cos(a) * r,
        z = Math.sin(a) * r,
        lx = Math.cos(a) * 0.1,
        lz = Math.sin(a) * 0.1;
      vv.push(x - 0.014, 0, z, x + 0.014, 0, z, x + lx, 1, z + lz);
      hh.push(0, 0, 1);
    }
    bl.setAttribute('position', new THREE.Float32BufferAttribute(vv, 3));
    bl.setAttribute('hh', new THREE.Float32BufferAttribute(hh, 1));
    const ip = new Float32Array(n * 4);
    let k = 0;
    while (k < n) {
      const near = R() < 0.5,
        z = near ? 2.5 - R() * 5.5 : -3 - Math.pow(R(), 1.4) * 22,
        x = (R() - 0.5) * (13 + Math.abs(z) * 1.5);
      const inR = Math.hypot(Math.max(Math.abs(x) - 5, 0), z) < 1.35;
      if (inR && R() < 0.965) continue;
      ip.set([x, z, (0.1 + R() * 0.2) * (z > 0.9 ? 0.8 : 1.15) * (inR ? 0.45 : 1), R()], k++ * 4);
    }
    bl.setAttribute('ip', new THREE.InstancedBufferAttribute(ip, 4));
    bl.instanceCount = n;
    const gs = own(
      new THREE.Mesh(
        bl,
        new THREE.ShaderMaterial({
          side: THREE.DoubleSide,
          uniforms: {
            t: this.time,
            br: this.breath,
            wv: this.wave,
            pl: this.pull,
            lu: this.lull,
            a: { value: C(P.grass[0]) },
            b: { value: C(P.grass[1]) },
            f: { value: C(P.fog[0]) },
          },
          vertexShader:
            'attribute float hh;attribute vec4 ip;uniform float t,br;uniform vec4 wv;uniform vec3 pl;uniform vec2 lu;varying float v,z,r;void main(){v=hh;r=ip.w;vec3 p=position;p.y*=ip.z;p.xz*=1.+ip.z*2.;float w=sin(t*1.9+ip.x*.55+ip.y*.4)+.45*sin(t*4.3+ip.x*1.7);if(lu.y>.01)w=mix(w,-.4,lu.y*exp(-pow(ip.x-lu.x,2.)*.22-ip.y*ip.y*.10));p.x+=hh*w*.045*br+hh*.03;if(wv.w>.01){vec2 d=ip.xy-wv.xy;float l=length(d)+.01,k=wv.w*exp(-pow((l-wv.z)*1.7,2.));p.xz+=d/l*k*hh*.22;p.y*=1.-min(.75,k*.6);}if(pl.y>.01){vec2 d=ip.xy-vec2(pl.x,0.);float l=length(d)+.01;p.xz-=d/l*hh*pl.y*.14*exp(-l*l*.16);}p.x+=ip.x;p.z+=ip.y;vec4 m=viewMatrix*vec4(p,1.);z=-m.z;gl_Position=projectionMatrix*m;}',
          fragmentShader: `varying float v,z,r;uniform vec3 a,b,f;void main(){vec3 c=mix(a,b,v*.85+r*.15);c=mix(c,f,smoothstep(16.,70.,z)*.8);gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
      }`,
        }),
      ),
    );
    gs.frustumCulled = false;
    this.u.gs = gs.material.uniforms;
    this.u.gsM = gs;
    this.decor(P, R);
    this.weather(P, R);
  }
  /** let the light of an opening go back to that of the place, over some seconds; ease(null) stops it where it belongs */
  ease(look, sec = 5) {
    this.easing = look ? { look, sec, k: 0 } : null;
  }
  /** the light of the place at this hour. A cutscene can lay changes over it (same fields as PAL, and off, mt, wx, speed, air, lamp, reach, walls),
   *  or stand k of the way between two sets of changes; look(null) is the place as it always is */
  look(o, o2, k = 0) {
    const P = this.P,
      base = { off: this.keyOff.toArray(), mt: '#fff', wx: 1, speed: 1, air: this.air, lamp: P.home ? 3 : 0, reach: 5, walls: 0, tufts: 1 },
      A = { ...base, ...P, ...o },
      B = o2 ? { ...base, ...P, ...o2 } : A,
      n = (a, b) => a + (b - a) * k,
      c = (t, a, b) => (t.set(a), k && t.lerp(_f.set(b), k), t),
      s = this.scene;
    s.fog ??= new THREE.Fog();
    c(s.fog.color, A.fog[0], B.fog[0]);
    s.fog.near = n(A.fog[1], B.fog[1]);
    s.fog.far = n(A.fog[2], B.fog[2]);
    s.background = c(s.background || new THREE.Color(), A.fog[0], B.fog[0]);
    c(this.key.color, A.key[0], B.key[0]);
    this.key.intensity = n(A.key[1], B.key[1]);
    c(this.hemi.color, A.hemi[0], B.hemi[0]);
    c(this.hemi.groundColor, A.hemi[1], B.hemi[1]);
    this.hemi.intensity = this.hemiI = n(A.hemi[2], B.hemi[2]);
    this.keyI = this.key.intensity;
    c(toonUniforms.rimColor.value, A.rim, B.rim);
    this.off = A.off.map((x, i) => n(x, B.off[i]));
    this.aim = A.aim || null;
    this.speed = n(A.speed, B.speed);
    this.breath.value = n(A.air, B.air);
    // the rim light comes over the shoulder that the sun is behind
    if (!P.home && !P.room)
      toonUniforms.rimDir.value.set(Math.max(-0.5, Math.min(0.5, n(A.sun[0], B.sun[0]) * 4)), 0.55, -0.65).normalize();
    else toonUniforms.rimDir.value.set(-0.5, 0.55, -0.65).normalize();
    this.lampI = n(A.lamp, B.lamp);
    this.hearth.position.set(...(A.lampAt || [0.1, 0.5, 1.1]));
    this.hearth.color.set(A.lampC || '#ff8a3a');
    const q = this.key.shadow.camera;
    if (q.right !== A.reach) {
      q.right = A.reach;
      q.left = -A.reach;
      q.top = A.reach * 0.92;
      q.bottom = -A.reach * 0.5;
      q.updateProjectionMatrix();
    }
    const u = this.u;
    if (u.sky) {
      ['a', 'b', 'c'].forEach((x, i) => c(u.sky[x].value, A.sky[i], B.sky[i]));
      c(u.sky.sc.value, A.sun[2], B.sun[2]);
      c(u.sky.cc.value, A.cloud[0], B.cloud[0]);
      u.sky.sun.value.set(n(A.sun[0], B.sun[0]), n(A.sun[1], B.sun[1]), -1).normalize();
      u.sky.k.value.set(n(A.sun[3], B.sun[3]), n(A.cloud[1], B.cloud[1]), n(A.stars || 0, B.stars || 0), n(A.aurora || 0, B.aurora || 0));
      u.mt.forEach((m) => c(m.color, A.mt, B.mt));
      ['ga', 'gb', 'gd'].forEach((x, i) => c(u.gr[x].value, A.ground[i], B.ground[i]));
      c(u.gs.a.value, A.grass[0], B.grass[0]);
      c(u.gs.b.value, A.grass[1], B.grass[1]);
      c(u.gs.f.value, A.fog[0], B.fog[0]);
      u.gsM.visible = !!A.tufts;
      this.pond?.(c, A, B);
      // seeds do not fly without wind; snow falls straight down and sparks still rise
      const w = n(+A.wx, +B.wx) * (P.weather === 'seed' ? this.breath.value : 1);
      u.wx.visible = w > 0.02;
      u.wx.material.uniforms.k.value = u.wx.userData.k * w;
      u.wx.material.uniforms.b.value = this.breath.value;
    }
    if (P.home)
      this.g.traverse((m) => {
        if (m.isMesh) m.receiveShadow = !!A.walls;
        if (m.isMesh) m.castShadow = !A.walls;
      });
  }
  /** leave things out of the picture: 'all', or the names of props ('fans' is the crowd) */
  dress(hide) {
    const no = (n) => hide === 'all' || !!hide?.includes(n) || !!this.absent?.includes(n);
    for (const o of this.g?.children || []) if (o.userData.prop) o.visible = !no(o.userData.name);
    this.fans?.forEach((m) => (m.visible = !no('fans')));
    if (this.falcon) this.falcon.visible = !no('falcon');
    this.cold = no('fires');
  }
  /** clear the left side for the title lettering */
  hero(on) {
    if (!on) return this.dress(null);
    this.g.children.forEach((o) => {
      if (o.userData.prop && (o.position.x < -1.5 || o.userData.name === 'tug_white')) o.visible = false; // the only pole is hers
    });
  }
  put(name, x, z, s = 1, ry = 0, ink = 0.012) {
    const src = this.props[name];
    if (!src) return null;
    const o = src.clone(true),
      lk = toonify(o, ink / s);
    lk.materials.forEach((m) => m.color.multiplyScalar(this.id === 'khuvsgul' ? 0.9 : 0.74));
    o.position.set(x, 0, z);
    o.scale.setScalar(s);
    o.rotation.y = ry;
    o.userData.prop = 1;
    o.userData.name = name;
    this.g.add(o);
    return o;
  }
  /** the mountains carry their light in their corners. Hours that change them have a `mount` of their own, the others only a tint (mt) */
  paint(P) {
    const L = new THREE.Vector3(...(P.off || this.keyOff.toArray())).setZ(3).normalize(),
      haze = C(P.fog[0]),
      o = new THREE.Color();
    for (const { userData } of this.u.mt) {
      const { geo, H, far } = userData,
        base = C(P.mount[0]).lerp(C(P.mount[1]), far),
        hi = base.clone().lerp(C(P.key[0]), 0.34),
        lo = base.clone().lerp(C(P.sky[0]), 0.3),
        snow = C('#f4f9ff').lerp(C(P.mount[1]), 0.22),
        q = geo.attributes.position,
        N = geo.attributes.normal,
        col = geo.attributes.color;
      for (let i = 0; i < q.count; i += 3) {
        const y = (q.getY(i) + q.getY(i + 1) + q.getY(i + 2)) / 3,
          lit = N.getX(i) * L.x + N.getY(i) * L.y * 0.55 + N.getZ(i) * L.z * 0.5;
        if (P.mount[2] && y > H * 0.52) o.copy(snow).lerp(lo, lit > 0.4 ? 0 : 0.35);
        else o.copy(lit > 0.52 ? hi : lit > 0.3 ? base : lo);
        o.lerp(haze, Math.max(0, 0.5 - y / H) * 0.85);
        for (let k = 0; k < 3; k++) o.toArray(col.array, (i + k) * 3);
      }
      col.needsUpdate = true;
    }
  }
  /** the nine poles of the hill in the Altai, in a half circle behind the fight. 8: one has been pulled out, and there is a hole */
  stand(n) {
    this.nine?.forEach((o) => o.removeFromParent());
    this.nine = null;
    this.poles = n;
    if (!n || !this.u.gr) return;
    this.nine = Array.from({ length: 9 }, (_, i) => {
      const a = ((i - 4) / 4) * 1.35,
        x = Math.sin(a) * 4.6,
        z = -3.6 - Math.cos(a) * 2.4,
        o = n === 8 && i === 5 ? this.hole(x, z) : this.put('tug_white', x, z, 1, i * 0.7);
      o.userData.name = 'poles';
      return o;
    });
  }
  hole(x, z) {
    const g = new THREE.Group();
    for (const [r, c, y] of [
      [0.34, '#f4f8fb', 0.014],
      [0.12, '#26313d', 0.018],
    ]) {
      const m = new THREE.Mesh(new THREE.CircleGeometry(r, 32).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: c }));
      m.position.y = y;
      g.add(m);
    }
    g.position.set(x, 0, z);
    g.userData.prop = 1;
    this.g.add(g);
    return g;
  }
  decor(P, R) {
    this.fans = [];
    this.sway = [];
    if (P.gers) {
      this.put('ger', -7.4, -9.5, 1.05, 0.45);
      this.put('ger', 8.6, -12.5, 1.1, -0.35);
      this.put('ger', 2.4, -19, 1.05, 0.1);
      if (P.fans) this.put('ger', -15, -17, 1.1, 0.6);
    }
    if (P.ovoo) this.put('ovoo', 2.9, -7.2, 1.35, 0.4, 0.014);
    if (P.tug) {
      const xs = P.fans ? [-3.5, -2.45, 2.45, 3.5] : P.bones ? [-5.2, -2.9, 0.4, 3.2, 5.6] : P.ovoo ? [-4.6, -3.2, -1.8] : [-3.9, 3.9];
      xs.forEach((x, i) => {
        const t = this.put(P.tug, x, -4.6 - (i % 2) * 0.9 - (P.bones ? R() * 2 : 0), P.bones ? 0.95 + R() * 0.3 : 1, R());
        if (P.bones) t.rotation.z = (R() - 0.5) * 0.35;
        this.sway.push(t);
      });
    }
    if (P.ponies) {
      this.put('pony', -11.2, -8, 1, 1.9);
      this.put('pony', 5.4, -9.6, 1, -1.2);
      this.put('pony', 12.2, -9, 1, -0.7);
      if (!P.fans) this.put('pony', -2.2, -11, 1, 1.4);
    }
    if (P.fans) {
      const paint = (l) => l.forEach((m) => m.color.lerp(_f.set(P.fog[0]), 0.16).multiplyScalar(0.7));
      this.crowd = this.folk.crowd({ R, paint }, this.low);
      this.fans = this.crowd.meshes;
      this.g.add(...this.fans);
      this.jolt = (k) => this.crowd.jolt(k);
    }
    this.fr = 1;
    this.fires = P.fires
      ? P.bones
        ? [
            [-6.4, -5],
            [1.9, -6.2],
            [6.8, -5.6],
          ]
        : [
            [-5.6, -5.4],
            [6.4, -5.2],
          ]
      : [];
    if (P.bones)
      for (let i = 0; i < 9; i++) {
        const x = -9 + i * 2.3 + R(),
          g = new THREE.CylinderGeometry(0.02, 0.17, 2.2 + R() * 1.6, 6, 6);
        const q = g.attributes.position;
        for (let j = 0; j < q.count; j++) {
          const y = q.getY(j) + 1.4;
          q.setX(j, q.getX(j) + y * y * 0.12);
        }
        const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: '#d8bf98', flatShading: true }));
        m.position.set(x, 0.8, -7 - R() * 3);
        m.rotation.y = i % 2 ? 0 : Math.PI;
        m.userData.own = true;
        m.userData.prop = 1;
        m.userData.name = 'bones';
        this.g.add(m);
      }
    if (P.falcon) {
      const f = (this.falcon = new THREE.Group());
      for (const n of ['falcon_body', 'falcon_wingL', 'falcon_wingR']) f.add(this.props[n].clone(true));
      toonify(f, 0.01);
      f.scale.setScalar(1.6);
      this.g.add(f);
    } else this.falcon = null;
    this.g.traverse((o) => {
      if (o.isMesh && o.position) o.castShadow = false;
    });
  }
  weather(P, R) {
    const kind = P.weather,
      n = kind === 'snow' ? 520 : kind === 'ember' ? 220 : 90,
      p = new Float32Array(n * 3),
      s = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      p.set([(R() - 0.5) * 20, R() * 7, 3.2 - R() * 12], i * 3);
      s[i] = R();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    g.setAttribute('s', new THREE.BufferAttribute(s, 1));
    const col = { snow: '#ffffff', ember: '#ff9a3c', seed: '#fff6d8', fly: '#c9ff9a' }[kind],
      v = { snow: [-0.55, -0.75], ember: [0.4, 0.8], seed: [0.7, 0.06], fly: [0.12, 0.05] }[kind];
    const m = new THREE.Points(
      g,
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: kind === 'ember' || kind === 'fly' ? THREE.AdditiveBlending : THREE.NormalBlending,
        uniforms: {
          t: this.time,
          c: { value: C(col) },
          v: { value: new THREE.Vector2(...v) },
          b: { value: 1 },
          k: { value: kind === 'snow' ? 34 : kind === 'ember' ? 26 : 22 },
        },
        vertexShader:
          'attribute float s;uniform float t,k,b;uniform vec2 v;varying float a;void main(){vec3 p=position;float q=t*(.6+s*.8);p.x=mod(p.x+v.x*q*b+sin(t*1.3+s*40.)*.3+10.,20.)-10.;p.y=mod(p.y+v.y*q+cos(t+s*30.)*.12,7.);vec4 m=modelViewMatrix*vec4(p,1.);gl_PointSize=k*(.4+s)/max(-m.z,1.)*3.;a=max(0.,.45+.55*sin(t*3.*(.4+s)+s*60.))*smoothstep(.0,.6,p.y);gl_Position=projectionMatrix*m;}',
        fragmentShader:
          'uniform vec3 c;varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(c,smoothstep(.5,.15,d)*a);\n#include <colorspace_fragment>\n}',
      }),
    );
    m.frustumCulled = false;
    m.userData.own = true;
    m.userData.k = m.material.uniforms.k.value;
    this.u.wx = m;
    this.g.add(m);
  }
  update(dt, camX) {
    const e = this.easing;
    if (e && dt) {
      e.k = Math.min(1, e.k + dt / e.sec);
      this.look(e.look, {}, e.k * e.k * (3 - 2 * e.k));
      if (e.k === 1) this.ease(null);
    }
    const t = (this.time.value += dt * this.speed * (1 - this.still)),
      [ax, ay, az] = this.aim || [camX * 0.6, 0.8, 0];
    this.key.position.set(ax + this.off[0], (this.aim ? ay : 0) + this.off[1], az + this.off[2]);
    this.key.target.position.set(ax, ay, az);
    this.flash.intensity *= Math.pow(0.0008, dt);
    if (this.sag || this.sagged) {
      this.sagged = this.sag;
      this.hemi.intensity = this.hemiI * (1 - 0.45 * this.sag);
      this.key.intensity = this.keyI * (1 - 0.3 * this.sag);
    }
    this.hearth.intensity = this.lampI && this.lampI * (1 + (Math.sin(t * 9) + Math.sin(t * 23)) / 6);
    this.cheer = Math.max(0, this.cheer - dt);
    this.live?.(t, dt);
    if (this.fans?.length && this.fans[0].visible && this.fr++ % 2 === 1)
      this.crowd.step(t, 2 * dt * this.speed * (1 - this.still), Math.min(1, this.cheer), camX);
    if (this.falcon) {
      const a = t * 0.35,
        f = this.falcon;
      f.position.set(Math.sin(a) * 7, 5.4 + Math.sin(a * 2.3) * 0.5, -9 + Math.cos(a) * 3);
      f.rotation.y = Math.atan2(Math.cos(a) * 7, -Math.sin(a) * 3);
      const w = Math.sin(t * 5) * 0.35 * (Math.sin(t * 0.6) > 0 ? 1 : 0.15) + 0.1;
      f.children.forEach((c) => {
        if (c.name.endsWith('wingL')) c.rotation.z = w;
        if (c.name.endsWith('wingR')) c.rotation.z = -w;
      });
    }
  }
}
const _f = new THREE.Color();
