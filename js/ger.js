// The inside of Dolgor's ger as a place to fight in: wider than the one in the cutscenes, open toward the camera like a theatre,
// with her furniture along the walls. The wind is shut in here, so everything that can hang or roll moves round and round.
import * as THREE from 'three';
import { toonify } from './toon.js';
import { MAKE } from './cine.js';
/** how far from the middle a fighter can go in here */
export const GER_WALL = 4.2;
export const GER = {
  room: 1,
  fog: ['#2a1810', 14, 60],
  key: ['#ffe9cc', 2.3],
  hemi: ['#e6c4b0', '#4a3450', 1.45],
  sun: [0.3],
  rim: '#a5683e',
  lamp: 2.4,
  lampAt: [0, 0.8, -1.7],
};
const RX = 6.7,
  RZ = 3.7,
  ZC = -1.1, // the wall is an oval round this depth
  H = 1.8,
  TOP = [0, 3.35, -1.9]; // the roof ring
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const oval = (a, r = 1) => [Math.cos(a) * RX * r, ZC - Math.sin(a) * RZ * r];
/** a strip of wall or roof between two rows of points */
function strip(lo, hi, rep) {
  const n = lo.length,
    p = [],
    uv = [],
    ix = [];
  let L = 0;
  const at = lo.map((q, i) => (L += i ? q.distanceTo(lo[i - 1]) : 0));
  for (let i = 0; i < n; i++) {
    p.push(...lo[i].toArray(), ...hi[i].toArray());
    uv.push((at[i] / L) * rep, 0, (at[i] / L) * rep, 1);
    if (i < n - 1) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(ix);
  g.computeVertexNormals();
  return g;
}
/** the triangles of a prop that lie inside a box, as a new prop: the furniture of the small ger comes as one piece */
function cut(src, [x0, x1, y0, y1, z0, z1]) {
  const g = new THREE.Group();
  src.traverse((o) => {
    if (!o.isMesh) return;
    const q = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry,
      p = q.attributes.position,
      keep = [];
    for (let i = 0; i < p.count; i += 3) {
      const m = (k) => (p[k](i) + p[k](i + 1) + p[k](i + 2)) / 3,
        x = m('getX'),
        y = m('getY'),
        z = m('getZ');
      if (x > x0 && x < x1 && y > y0 && y < y1 && z > z0 && z < z1) keep.push(i, i + 1, i + 2);
    }
    if (!keep.length) return;
    const n = new THREE.BufferGeometry(),
      cx = (x0 + x1) / 2,
      cz = (z0 + z1) / 2;
    for (const k of Object.keys(q.attributes)) {
      const a = q.attributes[k],
        s = a.itemSize,
        b = new Float32Array(keep.length * s);
      keep.forEach((v, i) => {
        for (let c = 0; c < s; c++) b[i * s + c] = a.getComponent(v, c) - (k !== 'position' ? 0 : c === 0 ? cx : c === 2 ? cz : 0);
      });
      n.setAttribute(k, new THREE.BufferAttribute(b, s));
    }
    g.add(new THREE.Mesh(n, o.material));
  });
  return g;
}
const wavy = (color, amp, time, add) =>
  new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    transparent: !!add,
    depthWrite: !add,
    blending: add ? THREE.AdditiveBlending : THREE.NormalBlending,
    uniforms: { c: { value: new THREE.Color(color) }, t: time, a: { value: amp } },
    vertexShader:
      'uniform float t,a;varying float v,s;void main(){v=uv.y;vec3 p=position;vec4 w=modelMatrix*vec4(p,1.);float k=pow(1.-uv.y,1.4);float q=sin(t*3.1+w.x*1.7+uv.y*5.)+.5*sin(t*7.3+w.x*3.+uv.y*9.);w.x+=a*k*(.55+.45*q);w.z+=a*k*.5*cos(t*2.3+w.x);w.y+=a*k*.22*(1.+q);s=q;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:
      'uniform vec3 c;varying float v,s;void main(){vec3 q=c*(.72+.34*smoothstep(-.6,.9,s));q=mix(q,c*1.25,step(.94,v));gl_FragColor=vec4(q,1.);\n#include <colorspace_fragment>\n}',
  });

export function room(S) {
  const g = S.g,
    home = S.props.home,
    M = {};
  home.traverse((o) => o.isMesh && (M[o.material.name] = o.material));
  const own = (m) => ((m.userData.own = true), g.add(m), m);
  // walls and roof: half an oval, the open side toward us
  const A = Array.from({ length: 49 }, (_, i) => -0.42 + (i / 48) * (Math.PI + 0.84)),
    lo = A.map((a) => V(oval(a)[0], 0, oval(a)[1])),
    mid = A.map((a) => V(oval(a)[0], H, oval(a)[1])),
    eave = A.map((a) => V(oval(a, 1.01)[0], H - 0.04, oval(a, 1.01)[1])),
    ring = A.map((a) => V(TOP[0] + Math.cos(a) * 1.15, TOP[1], TOP[2] - Math.sin(a) * 0.75)),
    lam = (src, k = 1) => new THREE.MeshLambertMaterial({ map: src.map, color: new THREE.Color(k, k, k), side: THREE.DoubleSide });
  const wall = own(new THREE.Mesh(strip(lo, mid, 3), lam(M.hwall, 0.5))),
    roof = own(new THREE.Mesh(strip(eave, ring, 2), lam(M.hroof, 0.36)));
  wall.receiveShadow = roof.receiveShadow = true;
  const night = own(new THREE.Mesh(new THREE.CircleGeometry(1.2, 28), new THREE.MeshBasicMaterial({ color: '#2b3f6e', fog: false })));
  night.position.set(TOP[0], TOP[1] + 0.1, TOP[2]);
  night.rotation.x = Math.PI / 2;
  const wood = new THREE.MeshLambertMaterial({ color: '#a8501f' }),
    crown = own(new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.075, 8, 40), wood));
  crown.position.set(...TOP);
  crown.rotation.x = Math.PI / 2;
  crown.scale.y = 0.65;
  for (let i = 0; i < 4; i++) {
    const s = own(new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 2.3, 6), wood)),
      a = (i / 4) * Math.PI;
    s.rotation.set(Math.PI / 2, 0, a, 'ZYX');
    s.position.set(...TOP);
    s.scale.y = 0.65 + 0.35 * Math.abs(Math.sin(a));
  }
  // floor and carpet
  const floor = own(
    new THREE.Mesh(new THREE.PlaneGeometry(20, 9).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: '#4f3524' })),
  );
  floor.position.set(0, 0, -0.6);
  const rug = own(new THREE.Mesh(new THREE.CircleGeometry(1, 64).rotateX(-Math.PI / 2), lam(M.hrug, 0.55)));
  rug.scale.set(4.9, 1, 2.05);
  rug.position.set(0, 0.012, 0.05);
  floor.receiveShadow = rug.receiveShadow = true;
  // furniture, well behind the line they fight on
  const put = (o, x, z, ry = 0, s = 1, dark = 0.6) => {
    const lk = toonify(o, 0.008);
    lk.materials.forEach((m) => m.color.multiplyScalar(dark));
    o.position.set(x, 0, z);
    o.rotation.y = ry;
    o.scale.setScalar(s);
    o.traverse((q) => {
      q.castShadow = false;
      if (q.isMesh) q.userData.own = !q.userData.ink;
    });
    g.add(o);
    return o;
  };
  put(cut(home, [-0.42, 0.42, 0.02, 2.4, -0.7, 0.12]), 0, -2.35, 0, 1.08); // the stove and its pipe
  put(cut(home, [-0.42, 0.42, 2.2, 3.1, -0.7, 0.12]), 0, -2.35, 0, 1.12); // the rest of the pipe, up through the ring
  put(cut(home, [-1.06, 0.26, 0.02, 1.1, -2.8, -2.12]), -2.45, -3.95, 0.12, 1.15);
  put(cut(home, [1.18, 2.42, 0.02, 0.7, -2.4, -0.6]), 4.75, -2.75, -0.5);
  put(cut(home, [-2.52, -1.38, 0.02, 0.6, -2.1, -0.5]), -5.05, -2.35, 0.45);
  // a low table with two bowls. It is always laid for two
  const hop = [], // what jumps when somebody hits the floor
    loose = (o, k = 1) => hop.push({ o, k, y0: o.position.y, z0: o.rotation.z, y: 0, v: 0, r: 0, w: 0 });
  const table = new THREE.Group(),
    red = new THREE.MeshStandardMaterial({ color: '#c8541c' }),
    top = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.05, 0.6), red);
  top.position.y = 0.36;
  table.add(top);
  for (const x of [-0.42, 0.42])
    for (const z of [-0.22, 0.22]) {
      const l = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.36, 0.06), red);
      l.position.set(x, 0.18, z);
      table.add(l);
    }
  table.traverse((o) => o.isMesh && white(o));
  put(table, 1.75, -2.55, -0.08);
  for (const [x, z] of [
    [-0.24, 0.05],
    [0.26, -0.02],
  ]) {
    const b = MAKE.bowl();
    b.position.set(1.75 + x, 0.385, -2.55 + z);
    b.scale.setScalar(1.15);
    b.traverse((q) => (q.userData.own = q.isMesh)); // made anew at every visit
    g.add(b);
    loose(b, 1.25);
  }
  loose(put(S.props.stool.clone(true), 2.75, -2.3, 0.3), 0.6);
  loose(put(S.props.stool.clone(true), 0.88, -2.95, 0.2), 0.6);
  loose(table, 0.35);
  // her brother's fiddle, still without strings
  const f = S.props.fiddle.clone(true);
  f.children.filter((o) => o.material?.name === 'white').forEach((o) => o.removeFromParent());
  put(f, -1.25, -3.75, 0.25, 1.15).rotation.x = -0.16;
  loose(f, 0.5);
  // blue silk from the roof, a lamp on a cord, and what the wind carries round
  const time = S.time,
    silk = wavy('#2f78d8', 0.42, time),
    felt = wavy('#e9dcc4', 0.3, time);
  for (const [x, z, len, m] of [
    [-3.6, -3.6, 0.95, silk],
    [-1.55, -3.4, 0.7, felt],
    [0.5, -3.6, 0.85, silk],
    [3.3, -3.7, 0.75, felt],
    [4.9, -2.6, 0.9, silk],
    [-5.1, -2.5, 0.7, silk],
  ]) {
    const r = own(new THREE.Mesh(new THREE.PlaneGeometry(0.13, len, 1, 10).translate(0, -len / 2, 0), m));
    r.position.set(x, 2.5 - Math.abs(x) * 0.09, z);
    r.frustumCulled = false;
  }
  const lamp = new THREE.Group(),
    glow = MAKE.glow('#ffb24a', 1.5, 0.5),
    can = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.1, 0.16, 8), new THREE.MeshBasicMaterial({ color: '#ffdc8a', fog: false })),
    cord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.95, 4), wood);
  cord.position.y = -0.47;
  can.position.y = glow.position.y = -1.0;
  lamp.add(cord, can, glow);
  lamp.position.set(-0.95, 3.2, -2.1);
  lamp.traverse((o) => (o.userData.own = !!o.geometry && !o.isSprite));
  g.add(lamp);
  const n = S.low ? 90 : 150,
    p = new Float32Array(n * 3),
    s = new Float32Array(n);
  let q = 7;
  const R = () => (q = (q * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < n; i++) {
    p.set([R() * 6.283, 0.15 + R() * 2.5, 0.35 + R() * 0.6], i * 3); // angle, height, how far out
    s[i] = R();
  }
  const pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.BufferAttribute(p, 3));
  pg.setAttribute('s', new THREE.BufferAttribute(s, 1));
  const dust = own(
    new THREE.Points(
      pg,
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { t: time, c: { value: new THREE.Color('#fff0d0') }, k: { value: 11 } },
        vertexShader: `attribute float s;uniform float t,k;varying float a;void main(){float w=position.x+t*(.55+s*.5);vec3 p=vec3(cos(w)*${RX}*position.z,position.y+sin(t*1.7+s*30.)*.12,${ZC}-sin(w)*${RZ}*position.z);vec4 m=viewMatrix*vec4(p,1.);gl_PointSize=k*(.4+s)/max(-m.z,1.)*3.;a=(.25+.45*s)*step(.5,-m.z);gl_Position=projectionMatrix*m;}`,
        fragmentShader:
          'uniform vec3 c;varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(c,smoothstep(.5,.15,d)*a);\n#include <colorspace_fragment>\n}',
      }),
    ),
  );
  dust.frustumCulled = false;
  // drawn lines of wind that run along the wall
  const lines = [0, 1, 2, 3].map((i) => {
    const y = 0.7 + i * 0.5,
      r = 0.93 - i * 0.09,
      c = new THREE.CatmullRomCurve3(
        Array.from({ length: 25 }, (_, j) => {
          const a = -0.3 + (j / 24) * 3.75,
            [x, z] = oval(a, r);
          return V(x, y + Math.sin(a * 3 + i * 2) * 0.16, z);
        }),
      ),
      m = own(
        new THREE.Mesh(
          new THREE.TubeGeometry(c, 90, 0.011, 4),
          new THREE.ShaderMaterial({
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
            uniforms: { t: time, o: { value: i * 0.27 }, v: { value: 0.3 + i * 0.05 }, k: { value: 0.55 } },
            vertexShader: 'varying float u;void main(){u=uv.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
            fragmentShader:
              'uniform float t,o,v,k;varying float u;void main(){float h=fract(t*v+o)*1.5-.1,d=h-u;gl_FragColor=vec4(vec3(.8,.92,1.),smoothstep(.32,.0,d)*step(0.,d)*k);\n#include <colorspace_fragment>\n}',
          }),
        ),
      );
    m.frustumCulled = false;
    return m;
  });
  const fire = MAKE.glow('#ff7a2a', 0.95, 0.75);
  fire.position.set(0, 0.38, -2.2);
  g.add(fire);
  const mouth = own(new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.2), new THREE.MeshBasicMaterial({ color: '#ffa040', fog: false })));
  mouth.position.set(0, 0.38, -2.255);
  S.fans = [];
  S.sway = [];
  S.fires = [];
  S.falcon = null;
  S.gust = S.air ? 1 : 0; // how hard it blows in here: 0 is the moment she lets go
  /** the wall as a screen for the shadow play */
  S.bright = (k) => {
    wall.material.color.setScalar(0.5 + 0.5 * k);
    roof.material.color.setScalar(0.36 - 0.2 * k);
  };
  let knock = 0,
    awake = 0;
  /** somebody landed on the floor in here. k: how hard, 0 to 1. The bowls on the table hop, the lamp swings, the stove spits */
  S.jolt = (k) => {
    knock = Math.max(knock, k);
    awake = 1;
    for (const q of hop) {
      q.v = Math.max(q.v, (0.7 + Math.random() * 0.6) * q.k * k * 1.5);
      q.w = (Math.random() - 0.5) * 5 * k * q.k;
    }
  };
  S.live = (t, dt) => {
    const w = S.gust;
    if (awake && dt > 0) {
      awake = 0;
      for (const q of hop) {
        q.v -= 9 * dt;
        q.y += q.v * dt;
        q.r = (q.r + q.w * dt) * Math.pow(0.002, dt);
        if (q.y <= 0) {
          q.y = 0;
          q.v = q.v < -0.5 ? -q.v * 0.42 : 0;
          q.w *= -0.5;
        }
        if (q.y > 0 || q.v > 0 || Math.abs(q.r) > 0.002) awake = 1;
        q.o.position.y = q.y0 + q.y;
        q.o.rotation.z = q.z0 + q.r;
      }
      knock *= Math.pow(0.05, dt);
      if (knock > 0.02) awake = 1;
    }
    lamp.rotation.z = (0.2 * Math.sin(t * 1.6) + 0.07 * Math.sin(t * 3.7)) * (0.3 + 0.7 * w);
    lamp.rotation.z += knock * 0.5 * Math.sin(t * 13);
    lamp.rotation.x = 0.1 * Math.cos(t * 1.9) * w;
    fire.material.opacity = 0.62 + knock * 0.5 + 0.16 * Math.sin(t * 11) + 0.1 * Math.sin(t * 27);
    dust.visible = w > 0.02;
    for (const m of lines) m.material.uniforms.k.value += (0.55 * w - m.material.uniforms.k.value) * Math.min(1, dt * 3);
    silk.uniforms.a.value += (0.42 * w + 0.03 - silk.uniforms.a.value) * Math.min(1, dt * 3);
    felt.uniforms.a.value = silk.uniforms.a.value * 0.7;
    if (S.gust !== (S.calm ?? 1)) S.gust += ((S.calm ?? 1) - S.gust) * Math.min(1, dt * 2);
  };
}
/** the toon material reads occlusion from the vertex colours */
export function white(m) {
  const n = m.geometry.attributes.position.count;
  m.geometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).fill(1), 3));
  return m;
}
