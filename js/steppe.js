// The living steppe: a piece of country with hills, a river and a camp in it, and everything that shows which way the wind blows.
// Every maker gives back { root, step(t, w) }; w is the wind, 0 (dead) to 1, and it always blows toward +x, as in the rest of the game.
// A scene (js/cine.js) puts them down with `steppe(s, o)`: things stand on the ground of `land`, and all of them read the one s.wind.
//
//   build(s) {
//     s.wind = 1;
//     const S = steppe(s, { land: CAMP, sun: [-0.8, 0.35, -0.5] });
//     S.put(line([-3, 2, 4], [-4, 2, -3], [...]));
//     S.horse('dun', x, z, yaw, { do: 'gallop', f: 12 });
//   }
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { toonify, toonUniforms } from './toon.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z),
  C = (c) => new THREE.Color(c),
  clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)),
  mix = (a, b, k) => a + (b - a) * k,
  smooth = (a, b, v) => ((v = clamp((v - a) / (b - a))), v * v * (3 - 2 * v)),
  hash = (x, z = 0) => {
    const v = Math.sin(x * 127.1 + z * 311.7 + 4.7) * 43758.5453;
    return v - Math.floor(v);
  },
  noise = (x, z) => {
    const i = Math.floor(x),
      j = Math.floor(z),
      f = x - i,
      k = z - j,
      a = f * f * (3 - 2 * f),
      b = k * k * (3 - 2 * k);
    return (hash(i, j) * (1 - a) + hash(i + 1, j) * a) * (1 - b) + (hash(i, j + 1) * (1 - a) + hash(i + 1, j + 1) * a) * b;
  },
  dice = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
const NOISE = `float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+7.1;a*=.5;}return s;}`;

// ---------- shapes in the look of the game
/** a material that js/toon.js understands */
const stuff = (color, kind = 'cloth', o = {}) => {
  const m = new THREE.MeshStandardMaterial({ color, side: o.side ?? THREE.FrontSide, map: o.map || null });
  m.userData = { kind, gloss: o.gloss ?? 0, outline: o.ink === 0 ? 0 : 1 };
  if (o.glow) ((m.emissive = C(color).multiplyScalar(o.glow)), (m.emissiveMap = o.map || null)); // the light that comes through cloth
  return m;
};
/** give a shape the corners that the shader asks for (color.r is how open to the light a corner is) */
const plain = (g) => (
  g.attributes.color || g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(1), 3)),
  g
);
/** round every edge of the light, so that the ink line does not break at corners */
const soft = (g) => {
  g.deleteAttribute('uv');
  g.deleteAttribute('normal');
  const m = mergeVertices(g, 1e-4);
  m.computeVertexNormals();
  return m;
};
const solid = (g, color, kind, o) => {
  const m = new THREE.Mesh(plain(g), stuff(color, kind, o));
  m.userData.own = true; // its shape goes when the picture goes
  return m;
};
/** a stick from a to b */
const stick = (a, b, r = 0.03, r1 = r, n = 8) => {
  const A = V(...a),
    d = V(...b).sub(A),
    g = new THREE.CylinderGeometry(r1, r, d.length(), n, 1);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize()));
  return soft(g.translate(A.x + d.x / 2, A.y + d.y / 2, A.z + d.z / 2));
};
const box = (w, h, d, x = 0, y = 0, z = 0) => soft(new THREE.BoxGeometry(w, h, d).translate(x, y, z));
const lathe = (p, n = 18) => {
  const g = new THREE.LatheGeometry(
    p.map((q) => new THREE.Vector2(...q)),
    n,
  );
  g.deleteAttribute('uv');
  return g;
};
const tube = (p, r = 0.012, n = 24, m = 6) => {
  const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map((q) => (q.isVector3 ? q : V(...q)))), n, r, m);
  g.deleteAttribute('uv');
  return g;
};
const thing = (parts, ink = 0.007) => {
  const root = new THREE.Group();
  root.add(...parts.filter(Boolean));
  root.userData.lk = toonify(root, ink);
  return { root, step() {} };
};

/** a soft body out of capsules and balls that run into each other, for what has no hard edge: animals, hands.
 *  parts: [a, b, ra, rb] or [centre, radius]; k is how far they melt into each other, bump(p) pushes the skin out */
export function sculpt(parts, cell = 0.02, k = 0.03, bump) {
  const P = parts.map((p) => (typeof p[1] === 'number' ? { a: V(...p[0]), b: V(...p[0]), r: p[1], q: p[1] } : { a: V(...p[0]), b: V(...p[1]), r: p[2], q: p[3] ?? p[2] })), // prettier-ignore
    box3 = new THREE.Box3();
  for (const p of P) for (const [c, r] of [[p.a, p.r], [p.b, p.q]]) box3.expandByPoint(V(c.x - r, c.y - r, c.z - r)).expandByPoint(V(c.x + r, c.y + r, c.z + r)); // prettier-ignore
  box3.expandByScalar(cell * 2 + k * 0.5);
  const o = box3.min,
    n = box3
      .getSize(V())
      .divideScalar(cell)
      .toArray()
      .map((v) => Math.ceil(v) + 1),
    D = new Float32Array(n[0] * n[1] * n[2]),
    at = (x, y, z) => x + n[0] * (y + n[1] * z),
    v = V(),
    pa = V(),
    ba = V(),
    f = (x, y, z) => {
      let d = 1e3;
      for (const p of P) {
        pa.set(x - p.a.x, y - p.a.y, z - p.a.z);
        ba.subVectors(p.b, p.a);
        const L = ba.lengthSq(),
          h = L ? clamp(pa.dot(ba) / L) : 0,
          e = pa.addScaledVector(ba, -h).length() - mix(p.r, p.q, h),
          m = Math.max(k - Math.abs(d - e), 0) / k;
        d = Math.min(d, e) - m * m * k * 0.25;
      }
      return d - (bump ? bump(v.set(x, y, z)) : 0);
    };
  for (let z = 0; z < n[2]; z++)
    for (let y = 0; y < n[1]; y++) for (let x = 0; x < n[0]; x++) D[at(x, y, z)] = f(o.x + x * cell, o.y + y * cell, o.z + z * cell);
  const pos = [],
    id = new Int32Array(D.length).fill(-1),
    idx = [];
  for (let z = 0; z < n[2] - 1; z++)
    for (let y = 0; y < n[1] - 1; y++)
      for (let x = 0; x < n[0] - 1; x++) {
        let c = 0,
          X = 0,
          Y = 0,
          Z = 0;
        for (let e = 0; e < 12; e++) {
          const ax = e >> 2,
            i = e & 1,
            j = (e >> 1) & 1,
            a = ax === 0 ? [0, i, j] : ax === 1 ? [i, 0, j] : [i, j, 0],
            b = [...a];
          b[ax] = 1;
          const p = D[at(x + a[0], y + a[1], z + a[2])],
            q = D[at(x + b[0], y + b[1], z + b[2])];
          if (p < 0 === q < 0) continue;
          const t = p / (p - q);
          X += a[0] + (b[0] - a[0]) * t;
          Y += a[1] + (b[1] - a[1]) * t;
          Z += a[2] + (b[2] - a[2]) * t;
          c++;
        }
        if (!c) continue;
        id[at(x, y, z)] = pos.length / 3;
        pos.push(o.x + (x + X / c) * cell, o.y + (y + Y / c) * cell, o.z + (z + Z / c) * cell);
      }
  for (let z = 1; z < n[2] - 1; z++)
    for (let y = 1; y < n[1] - 1; y++)
      for (let x = 1; x < n[0] - 1; x++) {
        const p = D[at(x, y, z)] < 0;
        for (const [q, a, b, c, d] of [
          [at(x + 1, y, z), at(x, y - 1, z - 1), at(x, y, z - 1), at(x, y, z), at(x, y - 1, z)],
          [at(x, y + 1, z), at(x - 1, y, z - 1), at(x - 1, y, z), at(x, y, z), at(x, y, z - 1)],
          [at(x, y, z + 1), at(x - 1, y - 1, z), at(x, y - 1, z), at(x, y, z), at(x - 1, y, z)],
        ]) {
          if (p === D[q] < 0) continue;
          const [A, B, G, H] = [id[a], id[b], id[c], id[d]];
          if (p) idx.push(A, B, G, A, G, H);
          else idx.push(A, G, B, A, H, G);
        }
      }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return plain(g);
}

// ---------- the ground
const near = (x, z, L) => {
  let d = 1e9;
  for (let i = 1; i < L.length; i++) {
    const [ax, az] = L[i - 1],
      [bx, bz] = L[i],
      ux = bx - ax,
      uz = bz - az,
      k = clamp(((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz));
    d = Math.min(d, Math.hypot(x - ax - ux * k, z - az - uz * k));
  }
  return d;
};
/** a country: h(x, z) how high the ground is, level and river(x): the water, worn(x, z) 0 to 1 where feet have killed the grass */
export const CAMP = {
  level: -3.0,
  river: (x) => -45 + 6 * Math.sin(x * 0.05 + 1.4) + 2.5 * Math.sin(x * 0.11 + 2),
  tracks: [
    [[2.2, 9], [1.7, 2], [2.6, -4], [6.5, -10], [8, -17], [3, -27], [-5, -36], [-6, -60], [6, -84]], // prettier-ignore
  ],
  yards: [
    [7.4, -10.5, 4.3],
    [-5.6, -16.5, 4.0],
    [4.4, -4.6, 2.0],
  ],
  peaks: [
    [-92, -140, 27, 34],
    [-69, -134, 39, 31],
    [-59, -128, 30, 20],
    [-47, -139, 34, 25],
    [-31, -133, 21, 24],
    [-14, -142, 15, 24],
    [96, -150, 17, 40],
  ],
  h(x, z) {
    let y = (noise(x * 0.3 + 3, z * 0.3) - 0.5) * 0.22 + (noise(x * 0.07, z * 0.07) - 0.5) * 0.9;
    y -= 2.9 * clamp((-6 - z) / 30) * (1 - 0.25 * smooth(-6, -36, z)); // down to the river, never so steep that the valley hides behind the camp
    y += 3.4 * Math.exp(-((x - 13) ** 2 + (z + 66) ** 2) / 70); // the knoll of the ovoo
    const up = smooth(-54, -160, z + 9 * Math.sin(x * 0.03 + 1)),
      r = noise(x * 0.019 + 5.2, z * 0.024 + 2.4),
      q = noise(x * 0.047 + 1, z * 0.05 + 7);
    y += up * (3 + 9 * r + 7 * q * r + 9 * smooth(50, 115, x));
    y += 9 * Math.exp(-((x + 21) ** 2 / 420 + (z + 84) ** 2 / 260)); // the hill of the nine
    // behind it a ridge of bare rock, off to one side: broken tops, and sharp edges that run down from them
    let top = 0;
    const wx = x + 9 * (noise(x * 0.09 + 3, z * 0.09) - 0.5) + 3 * (noise(x * 0.31, z * 0.31 + 5) - 0.5);
    for (const [a, b, H, w] of this.peaks) {
      const e = Math.hypot((wx - a) * (wx > a ? 1 : 0.82), (z - b) * 0.9) / w;
      if (e < 1) top = Math.max(top, H * (1 - e) ** 0.86);
    }
    const crag = 1 - Math.abs(noise(wx * 0.13 + 8, z * 0.11) * 2 - 1);
    y += top * (0.8 + 0.34 * crag * crag + 0.1 * noise(x * 0.5, z * 0.5));
    const d = Math.abs(z - this.river(x));
    return y - 1.5 * smooth(11, 5, d) * (1 - up);
  },
  worn(x, z) {
    let w = 0;
    for (const t of this.tracks) w = Math.max(w, 1 - near(x, z, t) / (0.75 + Math.max(0, -z) * 0.012));
    for (const [a, b, r] of this.yards) w = Math.max(w, 1.5 - (1.5 * Math.hypot(x - a, z - b)) / r);
    return clamp(w);
  },
};
/** the colours of a day: near grass, grass in patches, bare earth, far slopes that look away from the sun, water, forest, blades low and high, plumes */
export const DAY = {
  grass: '#a3a24a',
  patch: '#7f8a3c',
  earth: '#b98d5c',
  shade: '#5d6a58',
  water: '#f3dcae',
  rock: '#97897c',
  forest: '#3d5240',
  blade: ['#6c7430', '#d9c56a'],
  plume: '#fff2d6',
  cloud: 0.34, // how dark the shadows of the clouds on the ground are
};
const paint = (u, vertex, extra) => (m) => {
  m.onBeforeCompile = (q) => {
    Object.assign(q.uniforms, u);
    vertex(q);
    q.fragmentShader = q.fragmentShader
      .replace('#include <common>', `#include <common>\n${NOISE}\n${extra.head}`)
      .replace('#include <color_fragment>', extra.color)
      .replace(
        '#include <normal_fragment_begin>',
        '#include <normal_fragment_begin>\nnormal = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz);',
      ); // the ground and the grass take the light as one
  };
  return m;
};
let KEPT = new Map();
/** the shapes and the herd that were kept for the next picture go: when a scene is over (js/cine.js) */
export const forget = () => {
  for (const q of KEPT.values()) for (const { g, cone } of Object.values(q)) (g.dispose(), cone?.dispose());
  KEPT = new Map();
  for (const k in HERD) (HERD[k].dispose(), delete HERD[k]);
  for (const k in BAKE) (BAKE[k].drop?.(), delete BAKE[k]);
};
export function land(L, o = {}) {
  // the shape of a country is worked out once, and kept until somebody calls forget(): three pictures of one place must not cost three times
  const key = `${o.fine ?? 1}|${o.trees ?? 4200}`,
    had = (KEPT.get(L) || KEPT.set(L, {}).get(L))[key];
  const fine = o.fine ?? 1,
    pal = { ...DAY, ...o.pal },
    sun = V(...(o.sun || [-0.6, 0.5, 0.3])).normalize(),
    // finer near the eye, coarser toward the sky
    X = [],
    Z = [];
  const nx = Math.round(84 * fine),
    nz = Math.round(190 * fine);
  for (let i = -nx; i <= nx; i++) X.push(Math.sign(i) * (Math.abs(i / nx) * 18.5 + Math.abs(i / nx) ** 3 * 150));
  for (let i = 0; i <= nz; i++) Z.push(12 - (i / nz) * 41.8 - (i / nz) ** 2.6 * 135);
  const n = X.length,
    p = new Float32Array(n * Z.length * 3),
    a = new Float32Array(n * Z.length * 2),
    idx = [];
  const shape = () => {
    Z.forEach((z, j) =>
      X.forEach((x, i) => {
        const k = j * n + i,
          y = L.h(x, z);
        p.set([x, y, z], k * 3);
        a.set([L.worn?.(x, z) ?? 0, z < -24 && z > -68 ? L.level - y : -9], k * 2);
        if (i && j) idx.push(k - n - 1, k, k - 1, k - n - 1, k - n, k);
      }),
    );
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    // the water lies flat
    for (let i = 0; i < a.length / 2; i++) if (a[i * 2 + 1] > 0) p[i * 3 + 1] = L.level;
    g.setAttribute('lay', new THREE.BufferAttribute(a, 2));
    g.setAttribute('up', g.attributes.normal.clone());
    g.attributes.normal.array.fill(0);
    for (let i = 1; i < g.attributes.normal.array.length; i += 3) g.attributes.normal.array[i] = 1; // the light of the slopes is painted, below
    return g;
  };
  const g = had?.g || shape();
  const u = { ga: { value: C(pal.grass) }, gb: { value: C(pal.patch) }, gd: { value: C(pal.earth) }, gs: { value: C(pal.shade) }, gk: { value: C(pal.rock) }, gw: { value: C(pal.water) }, sd: { value: sun }, gt: { value: 0 }, gc: { value: pal.cloud }, sn: { value: new THREE.Vector2(pal.snow ?? 1e3, 0) }, sc: { value: C('#dfe6f2') } }, // prettier-ignore
    m = paint(
      u,
      (q) =>
        (q.vertexShader = q.vertexShader
          .replace('#include <common>', '#include <common>\nattribute vec2 lay;attribute vec3 up;varying vec2 vL;varying vec3 vN,vP;')
          .replace('#include <begin_vertex>', '#include <begin_vertex>\nvL=lay;vN=up;vP=position;')),
      {
        head: 'varying vec2 vL;varying vec3 vN,vP;uniform vec3 ga,gb,gd,gs,gw,gk,sd;uniform float gt,gc;uniform vec2 sn;uniform vec3 sc;',
        color: `vec2 q=vP.xz;float far=smoothstep(18.,70.,-vP.z),a=fbm(q*vec2(.16,.34)),b=fbm(q*vec2(1.6,3.8)+3.);
        vec3 c=mix(gb,ga,smoothstep(.40,.50,a+(b-.5)*.22));c*=.95+.09*step(.5,b);
        c=mix(c,gk*(.94+.12*step(.5,b)),smoothstep(-.4,.4,vP.y-13.+(a-.5)*16.-6.*(normalize(vN).y-.75))*far);
        float nl=dot(normalize(vN),sd)/max(.2,sd.y),j=(fbm(q*vec2(.22,.5))-.5)*.30*far;
        c=mix(c,mix(c,gs,.72),smoothstep(.80,.70,nl+j)*far);c=mix(c,mix(c,gs*.8,.6),smoothstep(.42,.32,nl+j)*far);c=mix(c,c*1.16+.03,smoothstep(1.30,1.40,nl+j)*far);
        float w=vL.x+(fbm(q*2.6)-.5)*.75;c=mix(c,gd*(.92+.14*step(.5,fbm(q*vec2(3.,8.)))),smoothstep(.36,.48,w)*.9);
        float cl=fbm(q*vec2(.021,.030)+vec2(-gt*.02,1.7));c*=1.-gc*smoothstep(.50,.55,cl)*smoothstep(12.,34.,-vP.z);
        float d=vL.y;c=mix(c,gd*1.12,smoothstep(-.42,-.30,d+(b-.5)*.2)*.8);if(d>0.){float r=fbm(vec2(q.x*.35+gt*.25,q.y*2.6));c=gw*mix(.74,1.,smoothstep(.0,.7,d));c=mix(c,vec3(1.),step(.64,r)*.55);}
        if(sn.x<999.){float s=smoothstep(-.5,.5,vP.y-sn.x+(a-.5)*5.+(b-.5)*1.6);c=mix(c,mix(sc*.86,sc,smoothstep(.42,.5,a))*mix(1.,.82,smoothstep(.8,.6,nl)),s);}
        diffuseColor.rgb=c;`,
      },
    )(new THREE.MeshLambertMaterial({ color: '#fff' })),
    root = new THREE.Group(),
    ground = new THREE.Mesh(g, m);
  ground.receiveShadow = true;
  root.add(ground);
  // larches high on the slopes: nothing tells better how far away a hill is
  let t = null;
  if (o.trees !== 0) {
    const forest =
        had?.forest ||
        (() => {
          const R = dice(77),
            list = [];
          for (let i = 0; i < 40000 && list.length < (o.trees ?? 4200); i++) {
            const x = (R() - 0.5) * 260,
              z = -78 - R() * 88,
              y = L.h(x, z);
            if (
              noise(x * 0.045 + 9, z * 0.05) * 0.75 + noise(x * 0.16, z * 0.17) * 0.25 < 0.53 ||
              y < 1 ||
              y > 15 + 9 * noise(x * 0.09, z * 0.09)
            )
              continue;
            list.push([x, y, z, 0.95 + R() * 0.95]);
          }
          return list;
        })(),
      list = forest;
    const cone =
        had?.cone ||
        mergeGeometries([0, 1, 2].map((k) => new THREE.ConeGeometry(0.42 - k * 0.11, 0.62, 5, 1, true).translate(0, 0.42 + k * 0.27, 0))),
      q = new THREE.Object3D();
    t = new THREE.InstancedMesh(cone, new THREE.MeshLambertMaterial({ color: pal.forest, flatShading: true }), list.length);
    list.forEach(([x, y, z, s], i) => {
      q.position.set(x, y - 0.2, z);
      q.rotation.y = x;
      q.scale.set(s, s * 1.25, s);
      q.updateMatrix();
      t.setMatrixAt(i, q.matrix);
      t.setColorAt(i, C('#fff').multiplyScalar(0.82 + 0.36 * hash(i)));
    });
    t.frustumCulled = false;
    root.add(t);
    KEPT.get(L)[key] = { g, forest: list, cone };
  } else KEPT.get(L)[key] = { g };
  const names = { ga: 'grass', gb: 'patch', gd: 'earth', gs: 'shade', gk: 'rock', gw: 'water' };
  return {
    root,
    h: (x, z) => L.h(x, z),
    sun,
    pal,
    step: (time) => (u.gt.value = time),
    /** the colours k of the way from one day to another */
    tone(A, B, k) {
      const a = { ...DAY, ...A },
        b = { ...DAY, ...B };
      for (const [n, q] of Object.entries(names)) u[n].value.set(a[q]).lerp(_c.set(b[q]), k);
      u.gc.value = mix(a.cloud, b.cloud, k);
      t?.material.color.set(a.forest).lerp(_c.set(b.forest), k);
    },
    dispose: () => t?.dispose(),
  };
}
/** blades and plumes where the camera can see them. from: [x, z] of the eye, to: a point it looks at, wide: half of the angle (radians) */
export function grass(L, G, o = {}) {
  const { from = [0, 6], to = [0, -10], wide = 0.55, n = 26000, plumes = 900, reach = 46, tall = 1, clear = [], first = 1.2 } = o,
    R = dice(o.seed || 991),
    dir = Math.atan2(to[0] - from[0], to[1] - from[1]),
    spots = (count, r0, r1, pow, keep) => {
      const out = [];
      for (let i = 0; out.length < count && i < count * 6; i++) {
        const d = r0 + (r1 - r0) * R() ** pow,
          a = dir + (R() - 0.5) * 2 * wide,
          x = from[0] + Math.sin(a) * d,
          z = from[1] + Math.cos(a) * d;
        if (clear.some(([p, q, r]) => Math.hypot(x - p, z - q) < r)) continue;
        if (keep(x, z, d)) out.push([x, L.h(x, z), z, d]);
      }
      return out;
    },
    u = {
      gt: { value: 0 },
      gw: { value: 1 },
      gq: { value: new THREE.Vector3(...(o.burst || [0, 0, 0])) },
      ga: { value: C(G.pal.blade[0]) },
      gb: { value: C(G.pal.blade[1]) },
    },
    tip = { value: C(G.pal.plume) },
    root = new THREE.Group(),
    make = (list, plume) => {
      const S = plume ? (o.lean ? 5 : 7) : o.lean ? 2 : 3,
        B = plume ? (o.lean ? 6 : 9) : o.lean ? 4 : 5,
        pos = [],
        nor = [],
        idx = [];
      for (let b = 0; b < B; b++) {
        const a = b * (6.283 / B) + 0.3,
          k = pos.length / 3;
        for (let j = 0; j <= S; j++) {
          const v = j / S,
            w = plume
              ? 0.004 + 0.011 * Math.sin(Math.min(1, v * 1.15) * 2.8) * smooth(0.25, 0.6, v)
              : (o.lean ? 0.0125 : 0.0085) * (1 - v * 0.96);
          for (const s of [-1, 1]) {
            pos.push(s * w, v, a);
            nor.push(0, 1, 0);
          }
          if (j === S) idx.push(k + j * 2 - 2, k + j * 2 - 1, k + j * 2);
          else if (j) idx.push(k + j * 2 - 2, k + j * 2 - 1, k + j * 2, k + j * 2 - 1, k + j * 2 + 1, k + j * 2);
        }
      }
      const g = new THREE.InstancedBufferGeometry(),
        ip = new Float32Array(list.length * 4),
        iq = new Float32Array(list.length * 2);
      list.forEach(([x, y, z, d], i) => {
        const far = 1 + d * 0.03;
        ip.set(
          [x, y - 0.01, z, (plume ? (0.34 + R() * 0.26) / far : (0.06 + R() * 0.11) * (0.7 + 0.8 * noise(x * 0.5, z * 0.5))) * tall * far],
          i * 4,
        );
        iq.set([R(), far], i * 2);
      });
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
      g.setIndex(idx);
      g.setAttribute('ip', new THREE.InstancedBufferAttribute(ip, 4));
      g.setAttribute('iq', new THREE.InstancedBufferAttribute(iq, 2));
      g.instanceCount = list.length;
      const m = new THREE.Mesh(
        g,
        paint(
          u,
          (q) =>
            (q.vertexShader = q.vertexShader
              .replace(
                '#include <common>',
                `#include <common>\nattribute vec4 ip;attribute vec2 iq;uniform float gt,gw;uniform vec3 gq;varying float gv,gr,gg;varying vec2 gp;${NOISE}`,
              )
              .replace(
                '#include <begin_vertex>',
                `float v=position.y,a=position.z+iq.x*6.3,H=ip.w;vec2 o=vec2(cos(a),sin(a));
              float gust=smoothstep(.34,.66,vn(vec2(ip.x*.22-gt*1.5,ip.z*.16)));gg=gust*gw;
              float bend=gw*(.55+.75*gust+.10*sin(gt*7.+ip.x*2.+iq.x*9.))+(1.-gw)*${plume ? '.0' : '.12'}*sin(iq.x*20.);
              vec2 dw=vec2(1.,0.);if(gq.z>0.){vec2 e=ip.xz-gq.xy;dw=normalize(e+.001);bend=min(1.15,gq.z*(.75+.5*gust)*smoothstep(26.,4.,length(e)))*(e.y>0.?1.-.5*smoothstep(2.,6.,e.y):1.);}
              vec2 lean=dw*bend+o*${plume ? '(.20+.62*(1.-gw)*(.7+.6*iq.x))' : '.42'};float l=length(lean)*v*${plume ? '1.15' : '1.'}+.001;
              vec3 transformed=vec3(ip.x,ip.y,ip.z);transformed.xz+=o*${plume ? '.03' : '.05'}*iq.y+normalize(lean+.0001)*sin(min(l,2.2))/1.3*H*v;transformed.y+=H*v*(${plume ? 'mix(1.-.35*v*v*(1.-gw),1.,gw)*' : ''}cos(min(l,2.2)*.75));
              transformed.xz+=vec2(cos(a+1.57),sin(a+1.57))*position.x*iq.y*${plume ? '1.' : '1.25'};gv=v;gr=iq.x;gp=ip.xz;`,
              )),
          {
            head: 'uniform vec3 ga,gb;varying float gv,gr,gg;varying vec2 gp;',
            color: plume
              ? 'diffuseColor.rgb=mix(mix(ga,gb,.5),gb,smoothstep(.0,.35,gv));diffuseColor.rgb*=.86+.2*gr+.12*gg;'
              : 'float pa=fbm(gp*vec2(.16,.34));diffuseColor.rgb=mix(ga,gb,clamp(gv*.8+gr*.18-.1+gg*.28*gv+smoothstep(.4,.5,pa)*.12,0.,1.));',
          },
        )(new THREE.MeshLambertMaterial({ color: '#fff', side: THREE.DoubleSide })),
      );
      if (plume) {
        const own = { ...u, gb: tip },
          was = m.material.onBeforeCompile;
        m.material.onBeforeCompile = (q) => (was(q), Object.assign(q.uniforms, own));
      }
      m.material.customProgramCacheKey = () => 'steppe' + plume;
      m.userData.shared = true;
      m.frustumCulled = false;
      m.receiveShadow = true;
      root.add(m);
    },
    open = (x, z, w) => (L.worn?.(x, z) ?? 0) + (noise(x * 2.6, z * 2.6) - 0.5) * 0.5 < w && (z > -20 || Math.abs(z - L.river(x)) > 9);
  make(
    spots(n, first, reach, 1.5, (x, z) => open(x, z, 0.3 + 0.1 * R())),
    false,
  );
  if (plumes) make(spots(plumes, first, reach * 0.6, 1.5, (x, z, d) => noise(x * 0.42 + 4, z * 0.42) > 0.56 - (o.more || 0) && open(x, z, 0.12)), true); // prettier-ignore
  return {
    root,
    step: (t, w) => ((u.gt.value = t), (u.gw.value = w)),
    tone(A, B, k) {
      const a = { ...DAY, ...A },
        b = { ...DAY, ...B };
      u.ga.value.set(a.blade[0]).lerp(_c.set(b.blade[0]), k);
      u.gb.value.set(a.blade[1]).lerp(_c.set(b.blade[1]), k);
      tip.value.set(a.plume).lerp(_c.set(b.plume), k);
    },
    dispose: () => root.children.forEach((m) => (m.geometry.dispose(), m.material.dispose())),
  };
}

// ---------- cloth: one upper edge is held, the rest hangs, or lies on the wind
const PATTERN = {};
/** a border and a few woven bands, so that a sheet of cloth is somebody's */
const woven = (a, b, kind) =>
  (PATTERN[a + b + kind] ??= (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const x = c.getContext('2d');
    x.fillStyle = a;
    x.fillRect(0, 0, 128, 128);
    x.fillStyle = b;
    if (kind === 'bands') for (const [y, h] of [[8, 5], [18, 12], [36, 3], [92, 3], [102, 12], [118, 4]]) x.fillRect(0, y, 128, h); // prettier-ignore
    if (kind === 'edge') ((x.lineWidth = 7), (x.strokeStyle = b), x.strokeRect(9, 9, 110, 110));
    if (kind === 'silk') {
      // a khadag: woven lines along both edges, and bands across the ends
      for (const y of [3, 6, 9, 115, 118, 121]) x.fillRect(0, y, 128, 1.4);
      for (const q of [12, 20, 104, 112]) x.fillRect(q, 12, 3, 100);
    }
    if (kind === 'dots') for (let i = 0; i < 25; i++) (x.beginPath(), x.arc(13 + (i % 5) * 25.5, 13 + Math.floor(i / 5) * 25.5, 5, 0, 7), x.fill()); // prettier-ignore
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  })());
/** hold(u, t, w, out) puts out where the upper edge is held; len how long it hangs, light 0..1 how easily the wind lifts it */
export function cloth({
  hold,
  len,
  color,
  second,
  kind = '',
  nu = 8,
  nv = 14,
  light = 1,
  seed = 1,
  thick = 0.006,
  glow = 0.05,
  ink = 0.007,
  taper = 0,
  ripple = 0.05,
  floor,
}) {
  const N = (nu + 1) * (nv + 1),
    P = new Float32Array(N * 6),
    Q = new Float32Array(N * 6),
    uv = new Float32Array(N * 4),
    idx = [],
    g = new THREE.BufferGeometry(),
    top = V(),
    mid = V(),
    q = V(),
    a = V(),
    b = V();
  for (let i = 0; i <= nu; i++)
    for (let j = 0; j <= nv; j++) {
      const k = i * (nv + 1) + j;
      for (const s of [0, N]) uv.set([i / nu, 1 - j / nv], (k + s) * 2);
      if (!i || !j) continue;
      const [A, B, D, E] = [k - nv - 2, k - nv - 1, k - 1, k];
      idx.push(A, B, D, D, B, E, A + N, D + N, B + N, D + N, E + N, B + N);
    }
  const rim = [];
  for (let j = 0; j <= nv; j++) rim.push(j);
  for (let i = 1; i <= nu; i++) rim.push(i * (nv + 1) + nv);
  for (let j = nv - 1; j >= 0; j--) rim.push(nu * (nv + 1) + j);
  for (let i = nu - 1; i > 0; i--) rim.push(i * (nv + 1));
  rim.forEach((k, i) => {
    const m = rim[(i + 1) % rim.length];
    idx.push(k, k + N, m, m, k + N, m + N);
  });
  g.setAttribute('position', new THREE.BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(Q, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setIndex(idx);
  const T = thing([solid(g, second ? '#ffffff' : color, 'cloth', { map: second ? woven(color, second, kind || 'bands') : null, glow, side: THREE.DoubleSide })], ink), // prettier-ignore
    at = (i, j, v) => v.fromArray(P, (i * (nv + 1) + j) * 3);
  T.step = (t, w0) => {
    const w = w0 * light,
      d = len / nv;
    hold(0.5, t, w0, mid);
    for (let i = 0; i <= nu; i++) {
      const u = i / nu;
      hold(u, t, w0, top);
      q.copy(top);
      for (let j = 0; j <= nv; j++) {
        const v = j / nv,
          k = i * (nv + 1) + j;
        if (j) {
          const wave = Math.sin(t * 7.2 - v * 5.2 + seed * 2.3 + u * 1.1) * 0.55 + Math.sin(t * 4.1 - v * 3 + seed + u * 2.6) * 0.35,
            th = w * (1.22 + 0.22 * Math.sin(t * 1.7 + seed)) * smooth(-0.35, 0.25, v) + w * wave * (0.2 + 0.45 * v),
            fold = Math.sin(u * 9.5 + seed * 3) * 0.05 * (1 - 0.6 * w) * Math.min(1, v * 2); // what hangs falls into folds
          q.x += Math.sin(th) * d;
          q.y -= Math.cos(th) * d;
          q.z += w * Math.sin(t * 3.3 - v * 4 + seed * 1.7) * 0.22 * d;
          q.x += fold * d * 2.4;
          // the waves that run along it
          const r = w * ripple * Math.sin(v * len * 7.5 - t * 9 + seed + u * 1.6) * Math.min(1, v * 3);
          q.y += r * d * 6 * (0.6 + 0.4 * v);
          q.z += r * d * 7;
        }
        if (floor !== undefined && q.y < floor + 0.012) {
          // it has reached the ground, and lies in folds there
          q.y = floor + 0.012 + 0.02 * Math.abs(Math.sin(v * 21 + u));
          q.z += d * 0.55;
          q.x += d * 0.5 * Math.sin(v * 9 + seed);
        }
        // a narrow end, or a gathered one
        const pull = taper * v;
        P[k * 3] = q.x + (mid.x - top.x) * pull;
        P[k * 3 + 1] = q.y + (mid.y - top.y) * pull;
        P[k * 3 + 2] = q.z + (mid.z - top.z) * pull;
      }
    }
    for (let i = 0; i <= nu; i++)
      for (let j = 0; j <= nv; j++) {
        const k = i * (nv + 1) + j;
        at(Math.min(nu, i + 1), j, a).sub(at(Math.max(0, i - 1), j, b));
        at(i, Math.min(nv, j + 1), q).sub(at(i, Math.max(0, j - 1), b));
        q.cross(a).normalize();
        for (let c = 0; c < 3; c++) {
          Q[k * 3 + c] = q.getComponent(c);
          Q[(k + N) * 3 + c] = -q.getComponent(c);
          P[(k + N) * 3 + c] = P[k * 3 + c] - q.getComponent(c) * thick;
        }
      }
    g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true;
  };
  T.root.traverse((m) => (m.frustumCulled = false));
  return T;
}
/** a blessing scarf: tied at one point, blue unless you say otherwise */
export const khadag = (at, o = {}) => {
  const { wide = 0.16, len = 1.5, across = [0, 0.5, 0.5], ...r } = o,
    p = V();
  return cloth({
    color: '#2866bd',
    second: '#4f8ad0',
    kind: 'silk',
    len,
    nu: 5,
    nv: 34,
    light: 1.02,
    glow: 0.03,
    ripple: 0.13,
    taper: 0,
    ...r,
    hold: (u, t, w, out) => (typeof at === 'function' ? at(t, w, p) : p.set(...at), out.set(p.x + across[0] * wide * (u - 0.5), p.y + across[1] * wide * (u - 0.5), p.z + across[2] * wide * (u - 0.5))), // prettier-ignore
  });
};
/** a washing line from a to b on two crossed poles. cloths: [{ at: 0..1, wide, len, color, second, kind, light }] */
export function washing(a, b, cloths, o = {}) {
  const A = V(...a),
    B = V(...b),
    L = A.distanceTo(B),
    sag = o.sag ?? 0.16,
    rope = (k, t, w, out) => {
      out.lerpVectors(A, B, k);
      out.y -= Math.sin(Math.PI * k) * sag * (1 - 0.35 * w);
      out.x += Math.sin(Math.PI * k) * w * (0.1 + 0.03 * Math.sin(t * 3));
      return out;
    },
    P = Array.from({ length: 15 }, (_, i) => rope(i / 14, 0, o.w ?? 1, V())),
    root = new THREE.Group(),
    foot = o.foot || (() => 0),
    parts = [solid(tube(P, 0.011, 40), '#8a6a48', 'rope', { ink: 0 })];
  for (const [q, s] of [
    [A, -1],
    [B, 1],
  ]) {
    const d = V().subVectors(B, A).setY(0).normalize(),
      n = V(-d.z, 0, d.x);
    for (const k of [-1, 1]) {
      const x = q.x + n.x * 0.42 * k + d.x * s * 0.2,
        z = q.z + n.z * 0.42 * k + d.z * s * 0.2;
      parts.push(solid(stick([x, foot(x, z) - 0.05, z], [q.x - n.x * 0.06 * k, q.y + 0.14, q.z - n.z * 0.06 * k], 0.032, 0.022), '#7a5434', 'wood')); // prettier-ignore
    }
    const x = q.x + d.x * s * 1.1,
      z = q.z + d.z * s * 1.1;
    parts.push(solid(tube([q.clone(), V(x, foot(x, z), z)], 0.009, 2), '#8a6a48', 'rope', { ink: 0 }));
  }
  const T = thing(parts, 0.006);
  root.add(T.root);
  const list = cloths.map((c, i) =>
    cloth({ nu: 9, nv: 12, seed: i * 1.7 + 1, ...c, hold: (u, t, w, out) => rope(c.at + ((u - 0.5) * c.wide) / L, t, w, out) }),
  );
  root.add(...list.map((c) => c.root));
  return { root, rope, step: (t, w) => list.forEach((c) => c.step(t, w)) };
}

// ---------- smoke and dust: one ribbon that always looks at the camera, with a drawn edge and two tones
export function plume({ path, wide, color = ['#f4eee2', '#c9c2c4'], alpha = 0.85, seed = 1, n = 48, speed = 1, long = 10, rough = 1 }) {
  const P = new Float32Array((n + 1) * 6),
    uv = new Float32Array((n + 1) * 4),
    idx = [],
    g = new THREE.BufferGeometry(),
    a = V(),
    b = V(),
    d = V();
  for (let i = 0; i <= n; i++) {
    uv.set([i / n, 0, i / n, 1], i * 4);
    if (i) idx.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2);
  }
  g.setAttribute('position', new THREE.BufferAttribute(P, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setIndex(idx);
  const u = {
      t: { value: 0 },
      a: { value: C(color[0]) },
      b: { value: C(color[1]) },
      k: { value: new THREE.Vector4(alpha, seed, long, rough) },
      cut: { value: 0 },
      fogC: { value: C('#fff') },
      fogD: { value: new THREE.Vector2(1e4, 2e4) },
    },
    m = new THREE.Mesh(
      g,
      new THREE.ShaderMaterial({
        uniforms: u,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        vertexShader:
          'varying vec2 q;varying float z;void main(){q=uv;vec4 m=modelViewMatrix*vec4(position,1.);z=-m.z;gl_Position=projectionMatrix*m;}',
        fragmentShader: `varying vec2 q;varying float z;uniform float t,cut;uniform vec3 a,b,fogC;uniform vec2 fogD;uniform vec4 k;${NOISE}
        void main(){float s=(q.y-.5)*2.;vec2 p=vec2(q.x*k.z-t,s*1.15+k.y*7.);float f=fbm(p*1.25),f2=fbm(p*1.25+vec2(.10,-.30)),e=1.-s*s;
        float d=e*1.05+(f-.5)*1.5*k.w-smoothstep(.45,1.,q.x)*.85-.12;float al=smoothstep(.30,.42,d)*smoothstep(cut-.001,cut+.05,q.x)*smoothstep(1.,.8,q.x)*smoothstep(0.,.045,q.x);
        vec3 c=mix(b,a,smoothstep(-.03,.05,f-f2+s*.10));c=mix(c,fogC,smoothstep(fogD.x,fogD.y,z)*.85);gl_FragColor=vec4(c,al*k.x*mix(1.,.45,q.x));
        #include <colorspace_fragment>
        }`,
      }),
    );
  m.frustumCulled = false;
  m.renderOrder = 3;
  m.userData.own = true;
  const root = new THREE.Group();
  root.add(m);
  return {
    root,
    u,
    step(t, w, view) {
      u.t.value = t * speed;
      const eye = view?.camP || V(0, 2, 10),
        fog = view?.scene.fog;
      if (fog) (u.fogC.value.copy(fog.color), u.fogD.value.set(fog.near, fog.far));
      for (let i = 0; i <= n; i++) {
        const s = i / n;
        path(s, t, w, a);
        path(s + 0.01, t, w, b);
        d.copy(eye).sub(a).cross(b.sub(a)).normalize().multiplyScalar(wide(s, w)); // prettier-ignore
        P.set([a.x - d.x, a.y - d.y, a.z - d.z, a.x + d.x, a.y + d.y, a.z + d.z], i * 6);
      }
      g.attributes.position.needsUpdate = true;
    },
  };
}
/** from a roof ring: with wind it lies down and runs, without it goes straight up and stays there */
export const smoke = (x, y, z, o = {}) => {
  const H = o.high ?? 7,
    L = o.far ?? 13;
  return plume({
    long: 7,
    speed: o.dead ? 0.05 : 1.1,
    alpha: 0.8,
    ...o,
    path: (s, t, w, p) =>
      p.set(
        x + w * L * s ** 1.15 + (1 - w) * (0.25 * Math.sin(s * 7 + x) * s + (o.lie ?? 0) * smooth(0.7, 1, s)),
        y +
          (1 - w) * H * Math.sin(Math.min(1, s * 1.05) * 1.571) +
          w * (1.7 * (1 - Math.exp(-s * 5)) + 1.6 * s + 0.35 * Math.sin(s * 9 - t * 2.2) * s),
        z + w * s * 1.5,
      ),
    wide: (s, w) => (o.thick ?? 1) * mix(0.13 + 0.75 * s ** 2.2, 0.16 + 1.25 * s, w),
  });
};

// ---------- animals
const COATS = {
  // the coat, the legs and the nose, mane and tail
  bay: ['', '', ''],
  chestnut: ['#b0592a', '#a9552a', '#8a4422'],
  dun: ['#cfa468', '#3a2c26', '#241a1a'],
  black: ['#40363a', '#2c2428', '#1c161a'],
  grey: ['#c3beb8', '#8d8688', '#ded9d2'],
  white: ['#efe8dc', '#d8cfc2', '#f7f1e6'],
  gold: ['#dcab5a', '#d2a052', '#f1e2bd'],
  brown: ['#6b4430', '#3c2822', '#2a1c1c'],
};
/** loose hair: every lock is a ribbon that looks at the camera, with an inked edge. L: [{ at(v), len, wide, seed }] */
export const hair = (L, color, flow, edge = 0.007) => {
  const N = 9,
    n = L.length,
    P = new Float32Array(n * N * 12),
    K = new Float32Array(n * N * 12),
    U = new Float32Array(n * N * 12),
    idx = [],
    ink = C('#160c12'),
    c = C(color),
    g = new THREE.BufferGeometry(),
    q = V(),
    d = V(),
    e = V(),
    D = V();
  for (let i = 1; i < U.length; i += 3) U[i] = 1;
  for (let i = 0; i < n * 2; i++)
    for (let j = 0; j < N; j++) {
      const k = (i * N + j) * 2,
        tone = i < n ? ink : _c.copy(c).multiplyScalar(0.78 + 0.5 * hash(i * 3.1));
      for (const s of [0, 1]) tone.toArray(K, (k + s) * 3);
      if (j) idx.push(k - 2, k - 1, k, k - 1, k + 1, k);
    }
  g.setAttribute('position', new THREE.BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(U, 3));
  g.setAttribute('color', new THREE.BufferAttribute(K, 3));
  g.setIndex(idx);
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  m.material.onBeforeCompile = (s) =>
    (s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz);')); // prettier-ignore
  m.frustumCulled = false;
  return {
    m,
    step(t, w, view, size = 1) {
      L.forEach((l, i) => {
        l.at(q);
        const len = l.len * size;
        for (let j = 0; j < N; j++) {
          const v = j / (N - 1);
          if (j) {
            const F = flow(D, w, l),
              th = Math.min(1.75, F * 1.5) * smooth(-0.3, 0.35, v) + Math.min(1, F) * (0.34 * Math.sin(t * 8 - v * 5 + l.seed * 2.1) + 0.16 * Math.sin(t * 13 + l.seed)) * v + (l.out || 0) * (1 - v); // prettier-ignore
            q.addScaledVector(D, (Math.sin(th) * len) / (N - 1));
            q.y -= (Math.cos(th) * len) / (N - 1);
            q.z += (Math.sin(l.seed * 5 + v * 2) * 0.12 * len) / (N - 1);
          }
          d.copy(view.camP).sub(q).normalize();
          e.copy(D).multiplyScalar(0.7).setY(-0.7).cross(d).normalize();
          const W = l.wide * size * Math.sin(0.5 + 2.55 * v) ** 0.7;
          for (const [o, r, b] of [
            [0, W + edge * size, 0],
            [n, W, edge * 1.7 * size],
          ])
            for (const s of [0, 1]) {
              const k = (((o + i) * N + j) * 2 + s) * 3,
                x = s ? r : -r;
              P[k] = q.x + e.x * x + d.x * b;
              P[k + 1] = q.y + e.y * x + d.y * b;
              P[k + 2] = q.z + e.z * x + d.z * b;
            }
        }
      });
      g.attributes.position.needsUpdate = true;
    },
  };
};
const _c = C('#fff');
/** the mane and the tail of a horse that nobody has plaited */
const mane = (a, color, o) => {
  let coat;
  a.model.traverse((m) => (coat ??= m.isMesh && m.material.name === 'coat' ? m : null));
  const S = a.look.skeleton,
    pin = (bone, p) => {
      const i = S.bones.findIndex((b) => b.name === bone),
        q = new THREE.Object3D();
      q.position.copy(p).applyMatrix4(S.boneInverses[i]);
      S.bones[i].add(q);
      return q;
    },
    // how high the neck is, at so and so far forward
    p = coat.geometry.attributes.position,
    crest = (z) => {
      let y = 0;
      for (let i = 0; i < p.count; i++) if (Math.abs(p.getZ(i) - z) < 0.025 && Math.abs(p.getX(i)) < 0.035) y = Math.max(y, p.getY(i));
      return y - 0.015;
    },
    L = [];
  for (let i = 0; i < 17; i++) {
    const z = 0.3 + (i / 16) * 0.62,
      q = pin(z < 0.52 ? 'neck' : z < 0.78 ? 'neck2' : 'head', V(((i % 3) - 1) * 0.018, crest(z), z));
    L.push({ at: (v) => q.getWorldPosition(v), len: 0.24 + 0.1 * hash(i, 3), wide: 0.026, seed: i * 1.3, out: 0.5 });
  }
  const root = pin('dock', V(0, 1.27, -0.6));
  for (let i = 0; i < 9; i++) L.push({ at: (v) => (root.getWorldPosition(v), (v.y -= (i % 3) * 0.02), v), len: 0.62 + 0.24 * hash(i, 9), wide: 0.034, seed: i * 1.9 + 3, tail: 1, out: 0.3 }); // prettier-ignore
  const back = V(),
    H = hair(L, color, (D, w, l) => {
      // the air of the day, and the air of one's own speed
      const v = (o.speed ?? (/gallop/.test(o.do) ? 0.75 : /trot/.test(o.do) ? 0.35 : 0)) + (l.tail ? 0.12 : 0);
      back.set(-Math.sin(o.ry || 0), 0, -Math.cos(o.ry || 0));
      D.set(w * (o.air2 ?? 0.6), 0, w * 0.06).addScaledVector(back, v);
      const f = D.length();
      f > 1e-3 ? D.divideScalar(f) : D.copy(back);
      return f;
    });
  a.view.scene.add(H.m);
  return { m: H.m, step: H.step, dispose: () => (H.m.removeFromParent(), H.m.geometry.dispose(), H.m.material.dispose()) };
};
/** one horse of a herd: the body of the game's own horse, with nothing on it. o.do: a clip, o.f: its frame, o.head: 1 grazes, o.size, o.tack: 1 saddled */
export function horse(view, coat, o = {}) {
  const a = view.make('salkhi'),
    [c, p, h] = COATS[coat] || COATS.bay,
    bare = o.tack ? /^khadag$/ : /^(pad|leather|red|gold|khadag|white|mane)$/;
  a.model.traverse((m) => {
    if (!m.isMesh || m.userData.ink || !bare.test(m.material.name)) return;
    m.visible = false;
    const ink = m.parent.children.find((q) => q.userData.ink && q.geometry === m.geometry);
    if (ink) ink.visible = false;
  });
  for (const m of a.look.materials) {
    if (c && m.name === 'coat') ((m.map = null), m.color.set(c));
    if (c && /^(point|cream)$/.test(m.name)) m.color.set(p);
    if (h && m.name === 'mane') m.color.set(h);
  }
  for (const m of a.look.materials)
    if (!o.tack && m.name === 'coat') {
      // the shadow of the saddle is baked into the coat
      const was = m.onBeforeCompile;
      m.onBeforeCompile = (q) => (
        was(q),
        (q.fragmentShader = q.fragmentShader.replace('ao = min(ao * 1.25 + .1, mix(.3, 1., mask.r));', 'ao = .9; mask.g *= .25;'))
      );
      m.customProgramCacheKey = () => 'bareback';
    }
  const locks = o.tack ? null : mane(a, h || '#241a1c', o);
  a.trail.m.visible = a.trail2.m.visible = false;
  const size = o.size ?? 1,
    Q = new THREE.Quaternion(),
    X = V(1, 0, 0),
    Y = V(0, 1, 0),
    turn = (b, ax, v) => a.bones[b] && v && a.bones[b].quaternion.multiply(Q.setFromAxisAngle(ax, v));
  let first = 1;
  return {
    root: a.root,
    a,
    locks: locks?.m,
    step(t, w, see = view) {
      const f = (o.f || 0) + (o.go ? t * 60 * (o.rate || 1) : 0);
      a.play(o.do || 'idle', f, 1);
      a.root.position.set(o.x || 0, o.y || 0, o.z || 0);
      a.root.scale.setScalar(size);
      a.root.rotation.set(o.tilt || 0, 0, 0);
      a.pivot.rotation.y = o.ry || 0;
      const g = o.head || 0,
        s = o.look || 0;
      for (const [b, x, y] of [
        ['neck', 0.75, 0.3],
        ['neck2', 0.55, 0.4],
        ['head', 0.1, 0.35],
      ]) {
        turn(b, X, g * x);
        turn(b, Y, s * y);
      }
      a.resetDyn = first ? 2 : a.resetDyn;
      for (let i = first ? 70 : 1; i--;) a.physics(w * (o.air ?? 2.6));
      first = 0;
      a.look.smear.value = 0;
      if (locks) {
        a.root.updateMatrixWorld(true);
        locks.step(t, w, see, size);
      }
    },
    dispose: () => (a.dispose(), locks?.dispose()),
  };
}
// ---------- a whole herd in two draw calls
// The game's horse, without a saddle, with fewer corners, in 33 moments: sixteen of the gallop, twelve of the trot, and five of standing about.
// They are worked out once and kept in a texture; every horse of the herd is an instance that is somewhere between two or three of them.
const HERD = {}; // by how fine it is
const WIDE = 1024;
const BAKE = {}; // what is being worked out just now: { work, drop }
/** the 33 moments, at once. If somebody has begun them already (prepare), only what is left */
const moments = (view, step) => {
  while (!HERD[step]) start(view, step).work.next();
  return HERD[step];
};
const start = (view, step) => {
  if (!BAKE[step]) {
    const job = (BAKE[step] = {});
    job.work = bake(view, step, job);
  }
  return BAKE[step];
};
/** the herd in small pieces, a few milliseconds each: js/cine.js does one between two frames, long before the picture is needed */
export function* prepare(view, steps = [0.055, 0.028]) {
  for (const s of steps)
    while (!HERD[s]) {
      start(view, s).work.next();
      yield;
    }
}
function* bake(view, step, job) {
  const o = { do: 'gallop', f: 0, x: 0, y: 0, z: 0, ry: 0 },
    T = horse(view, 'bay', o);
  job.drop = () => T.dispose();
  T.a.root.visible = T.locks.visible = false;
  const a = T.a,
    part = { coat: 0, cream: 1, point: 1, mane: 2, hoof: 3, eye: 4 },
    eye = { camP: V(40, 1, 0.2) },
    see = Object.assign(Object.create(view), eye),
    src = [],
    kept = [],
    idx = [];
  a.model.traverse((m) => m.isSkinnedMesh && !m.userData.ink && part[m.material.name] !== undefined && m.visible && src.push(m));
  // corners that share a cell of `step` metres become one
  src.forEach((m, k) => {
    const p = m.geometry.attributes.position,
      cell = new Map(),
      to = new Int32Array(p.count),
      tiny = /eye|hoof/.test(m.material.name) ? 0.75 : 1;
    for (let i = 0; i < p.count; i++) {
      const q = [p.getX(i), p.getY(i), p.getZ(i)].map((v) => Math.round(v / (step * tiny))).join();
      if (!cell.has(q)) (cell.set(q, kept.length), kept.push([k, i]));
      to[i] = cell.get(q);
    }
    const I = m.geometry.index;
    for (let i = 0; i < I.count; i += 3) {
      const t = [0, 1, 2].map((j) => to[I.getX(i + j)]);
      if (t[0] !== t[1] && t[1] !== t[2] && t[0] !== t[2]) idx.push(...t);
    }
  });
  const body = kept.length,
    LK = T.locks.geometry,
    half = LK.attributes.position.count / 2; // the outline of the mane is left out
  for (let i = 0; i < half; i++) kept.push([-1, half + i]);
  const li = LK.index.array;
  for (let i = li.length / 2; i < li.length; i++) idx.push(body + li[i] - half);
  const n = kept.length,
    F = 33,
    rows = Math.ceil(n / WIDE),
    D = new Float32Array(WIDE * rows * F * 4),
    v = V(),
    nor = new THREE.BufferGeometry(),
    P = new Float32Array(n * 3);
  nor.setAttribute('position', new THREE.BufferAttribute(P, 3));
  nor.setIndex(idx);
  yield;
  for (let f = 0; f < F; f++) {
    yield;
    const still = f >= 28;
    Object.assign(o, still ? { do: 'idle', f: 40 + f * 31 } : f < 16 ? { do: 'gallop', f: f * 3 } : { do: 'trot', f: (f - 16) * 3.5 });
    Object.assign(o, { head: [0, -0.12, 0.95, 0, 0.95][f - 28] || 0, look: [0, 0.55, 0.1, 0.1, 0][f - 28] || 0 });
    a.resetDyn = 2;
    T.step(f * 0.37, still && f < 31 ? 0 : 0.55, see);
    a.root.updateMatrixWorld(true);
    kept.forEach(([k, i], j) => {
      if (k < 0) v.fromBufferAttribute(LK.attributes.position, i);
      else (src[k].getVertexPosition(i, v), v.applyMatrix4(src[k].matrixWorld));
      v.toArray(P, j * 3);
    });
    nor.attributes.position.needsUpdate = true;
    nor.computeVertexNormals();
    const N = nor.attributes.normal,
      at = f * rows * WIDE * 4;
    for (let j = 0; j < n; j++) {
      D.set([P[j * 3], P[j * 3 + 1], P[j * 3 + 2]], at + j * 4);
      const L = Math.hypot(N.getX(j), N.getY(j), N.getZ(j)) || 1; // three numbers of eight bits in one
      D[at + j * 4 + 3] = [N.getX(j), N.getY(j), N.getZ(j)].reduce((s, q) => s * 256 + Math.round((q / L) * 127 + 128), 0);
    }
  }
  const g = new THREE.BufferGeometry(),
    col = new Float32Array(n * 3).fill(0.9),
    kind = new Float32Array(n * 3);
  kept.forEach(([k], j) => (kind[j * 3] = k < 0 ? 2 : part[src[k].material.name]));
  g.setAttribute('position', new THREE.BufferAttribute(kind, 3)); // which part of a horse a corner is; where it is stands in the texture
  g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3).fill(1), 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setIndex(idx);
  const tex = new THREE.DataTexture(D, WIDE, rows * F, THREE.RGBAFormat, THREE.FloatType);
  tex.needsUpdate = true;
  T.dispose();
  nor.dispose();
  delete BAKE[step];
  HERD[step] = { g, tex, rows, dispose: () => (g.dispose(), tex.dispose()) };
}
const HERD_V = (rows) => `attribute vec4 hA;attribute vec2 hB;uniform highp sampler2D hT;varying float hK;
  vec4 hAt(float f){int i=gl_VertexID;return texelFetch(hT,ivec2(i%${WIDE},int(f+.5)*${rows}+i/${WIDE}),0);}
  vec3 hN(float w){vec3 q=vec3(floor(w/65536.),mod(floor(w/256.),256.),mod(w,256.));return (q-128.)/127.;}`,
  HERD_M = `vec4 a0=hAt(hA.x),a1=hAt(hA.y),b0=hAt(hB.x);vec3 herdP=mix(mix(a0.xyz,a1.xyz,hA.z),b0.xyz,hB.y),herdN=normalize(mix(hN(a0.w),hN(b0.w),step(.5,hB.y)));hK=position.x;`;
/** list: [{ coat, x, z, ry, size, graze }]. T.v is how fast they go, in metres a second: above 4 they gallop, below 0.5 they stand.
 *  o.close: with all the corners it needs near the eye. o.from, o.to: along x, whoever has gone past `to` comes in again at `from` */
export function herd(view, G, list, o = {}) {
  const H = moments(view, o.close ? 0.028 : 0.055),
    n = list.length,
    root = new THREE.Group(),
    A = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4),
    B = new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2),
    g = new THREE.BufferGeometry(),
    coats = [0, 1, 2].map((k) => {
      const q = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3);
      list.forEach((l, i) => {
        const c = COATS[l.coat][k] || ['#8a4a26', '#2a1c1a', '#1c1416'][k];
        _c.set(c).multiplyScalar(0.9 + 0.2 * hash(i, k)).toArray(q.array, i * 3); // prettier-ignore
      });
      return q;
    });
  for (const k of ['position', 'normal', 'color']) g.setAttribute(k, H.g.attributes[k]);
  g.setIndex(H.g.index);
  g.setAttribute('hA', A);
  g.setAttribute('hB', B);
  coats.forEach((q, i) => g.setAttribute('hC' + i, q));
  const m = new THREE.InstancedMesh(g, stuff('#ffffff', 'coat'), n);
  root.add(m);
  const lk = toonify(root, o.ink ?? 0.008),
    line = m.children[0],
    follow = (mat, key) => {
      const was = mat.onBeforeCompile;
      mat.onBeforeCompile = (q, R) => {
        was.call(mat, q, R);
        q.uniforms.hT = { value: H.tex };
        q.vertexShader = q.vertexShader
          .replace('void main() {', `${HERD_V(H.rows)}\nattribute vec3 hC0,hC1,hC2;varying vec3 hC;void main() {${HERD_M}\nhC=hK<.5?hC0:hK<1.5?hC1:hK<2.5?hC2:hK<3.5?vec3(.035,.02,.015):vec3(.004);`)
          .replace('#include <beginnormal_vertex>', 'vec3 objectNormal=herdN;')
          .replace('position + normal * inkW', 'herdP + herdN * inkW * step(hK, 1.5)')
          .replace('#include <begin_vertex>', 'vec3 transformed=herdP;'); // prettier-ignore
        q.fragmentShader = q.fragmentShader
          .replace('#include <common>', '#include <common>\nvarying vec3 hC;varying float hK;')
          .replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb*=hC;');
      };
      mat.customProgramCacheKey = () => 'herd' + key + H.rows;
      return mat;
    };
  follow(m.material, 'body');
  follow(lk.ink, 'ink');
  line.removeFromParent();
  const ink = new THREE.InstancedMesh(g, lk.ink, n),
    blob = new THREE.InstancedMesh(
      new THREE.CircleGeometry(1, 16).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: o.shade || '#2c2a18', transparent: true, opacity: 0.42, depthWrite: false }),
      n,
    );
  ink.instanceMatrix = m.instanceMatrix;
  m.castShadow = false;
  if (o.ink !== 0) root.add(ink);
  root.add(blob);
  for (const q of [m, ink, blob]) ((q.frustumCulled = false), q.instanceMatrix.setUsage(THREE.DynamicDrawUsage));
  const q = new THREE.Object3D(),
    all = list.map((l, i) => ({ ...l, i, h: hash(i, 7), d: hash(i, 3) * 9, x0: l.x, z0: l.z, v: 0 }));
  let last = null;
  const T = {
    root,
    all,
    v: 0,
    step(t, w) {
      const dt = last === null ? 0 : Math.min(0.1, Math.max(0, t - last));
      last = t;
      for (const l of all) {
        const i = l.i,
          want = T.v * (0.93 + 0.14 * l.h);
        l.v += (want - l.v) * (dt ? Math.min(1, dt * (want < l.v ? 1.3 + l.h : 1.1 + l.h)) : 1); // nobody stops at once, and not all together
        const v = l.v,
          s = l.size || 1;
        l.d += v * dt;
        l.x += Math.sin(l.ry) * v * dt;
        l.z += Math.cos(l.ry) * v * dt;
        if (o.to !== undefined) {
          const back = o.from - o.to;
          if ((l.x - o.to) * Math.sign(back) < 0) ((l.x += back), (l.z = l.z0)); // out of the picture, and in again on the other side
        }
        const ga = ((l.d / (2.52 * s)) % 1) * 16,
          tr = ((l.d / (2 * s)) % 1) * 12,
          // standing: the head goes up, or down into the grass, and slowly back
          own = w > 0.5 ? (l.graze ? 32 : 31) : l.graze ? 30 : 28 + (l.h > 0.5 ? 1 : 0),
          sway = 0.5 + 0.5 * Math.sin(t * 0.5 + l.h * 40);
        if (v > 3.6) {
          A.setXYZ(i, Math.floor(ga), (Math.floor(ga) + 1) % 16, ga % 1);
          B.setXY(i, 16 + (Math.round(tr) % 12), 1 - smooth(3.6, 5.2, v));
        } else if (v > 0.45) {
          A.setXYZ(i, 16 + Math.floor(tr), 16 + ((Math.floor(tr) + 1) % 12), tr % 1);
          B.setXY(i, own, 1 - smooth(0.4, 1.8, v));
        } else {
          A.setXYZ(i, own, l.graze ? own : w > 0.5 ? 29 : 28 + (own === 28 ? 1 : 0), sway * 0.55);
          B.setXY(i, own, clamp((0.45 - v) / 0.45) * 0);
        }
        const y = G.h(l.x, l.z),
          e = 0.6,
          rise = Math.atan2(
            G.h(l.x - Math.sin(l.ry) * e, l.z - Math.cos(l.ry) * e) - G.h(l.x + Math.sin(l.ry) * e, l.z + Math.cos(l.ry) * e),
            2 * e,
          );
        q.position.set(l.x, y - 0.02, l.z);
        q.rotation.set(rise * 0.8, l.ry, 0, 'YXZ');
        q.scale.setScalar(s);
        q.updateMatrix();
        m.setMatrixAt(i, q.matrix);
        q.position.y = y + 0.04;
        q.rotation.set(rise, l.ry, 0, 'YXZ');
        q.scale.set(0.42 * s, 1, 1.05 * s);
        q.updateMatrix();
        blob.setMatrixAt(i, q.matrix);
      }
      A.needsUpdate = B.needsUpdate = m.instanceMatrix.needsUpdate = blob.instanceMatrix.needsUpdate = true;
    },
    dispose() {
      for (const k of ['position', 'normal', 'color']) g.deleteAttribute(k); // those are kept for the next herd
      g.setIndex(null);
      g.dispose();
      for (const k of [m, ink, blob]) k.dispose();
      blob.geometry.dispose();
    },
  };
  return T;
}
/** white banners in eight draw calls, however many there are: [[x, z, size, turn], ...] */
export function banners(view, G, list, ink = 0.007) {
  const src = view.props.tug_white,
    root = new THREE.Group(),
    hair = [],
    rest = [];
  src.updateMatrixWorld(true);
  const inv = src.matrixWorld.clone().invert();
  src.traverse((o) => {
    if (!o.isMesh) return;
    o.geometry.computeBoundingBox();
    const b = o.geometry.boundingBox,
      m = new THREE.InstancedMesh(o.geometry, o.material, list.length);
    m.userData.local = new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld);
    (b.min.y > 1.9 && b.min.y < 2.1 ? hair : rest).push(m);
    root.add(m);
  });
  const lk = toonify(root, ink || 0.007),
    lines = [];
  lk.materials.forEach((m) => m.color.multiplyScalar(0.92));
  for (const m of [...hair, ...rest]) {
    const was = m.children[0];
    if (!was) continue;
    was.removeFromParent();
    m.frustumCulled = false;
    if (!ink) continue;
    const l = new THREE.InstancedMesh(m.geometry, lk.ink, list.length);
    l.instanceMatrix = m.instanceMatrix;
    l.frustumCulled = m.frustumCulled = false;
    root.add(l);
    lines.push(l);
  }
  const q = new THREE.Object3D(),
    M = new THREE.Matrix4(),
    N = new THREE.Matrix4(),
    at = list.map(([x, z, k = 1, ry = 0]) => {
      q.position.set(x, G.h(x, z) - 0.08, z);
      q.rotation.set(0, ry, 0);
      q.scale.setScalar(k);
      q.updateMatrix();
      return q.matrix.clone();
    });
  for (const m of rest) at.forEach((a, i) => m.setMatrixAt(i, N.multiplyMatrices(a, m.userData.local)));
  return {
    root,
    step(t, w) {
      at.forEach((a, i) => {
        const [x, z, , ry = 0] = list[i],
          ph = x * 1.7 + z,
          k = w * (0.75 + 0.22 * Math.sin(t * 5 + ph) + 0.1 * Math.sin(t * 11 + ph * 2)),
          c = k * Math.cos(ry),
          n = k * Math.sin(ry),
          up = Math.min(0.35, k * 0.3);
        M.set(1, -c, 0, 3.16 * c, 0, 1 - up, 0, 3.16 * up, 0, -n, 1, 3.16 * n, 0, 0, 0, 1);
        for (const m of hair) m.setMatrixAt(i, N.multiplyMatrices(a, M).multiply(m.userData.local));
      });
      for (const m of hair) m.instanceMatrix.needsUpdate = true;
    },
    dispose: () => [...hair, ...rest, ...lines].forEach((m) => m.dispose()),
  };
}
let SHEEP;
const sheepShape = () =>
  (SHEEP ??= (() => {
    const wool = sculpt([[[0, 0.52, -0.26], [0, 0.54, 0.24], 0.22, 0.2], [[0, 0.6, 0.36], 0.13]], 0.026, 0.06, (p) => 0.022 * Math.sin(p.x * 46) * Math.sin(p.y * 43 + 1) * Math.sin(p.z * 45)), // prettier-ignore
      skin = sculpt(
        [
          [[0, 0.68, 0.42], [0, 0.6, 0.62], 0.075, 0.042],
          [[0.06, 0.7, 0.42], [0.17, 0.66, 0.4], 0.024, 0.016],
          [[-0.06, 0.7, 0.42], [-0.17, 0.66, 0.4], 0.024, 0.016],
          ...[[0.1, 0.2], [-0.1, 0.24], [0.1, -0.28], [-0.1, -0.22]].map(([x, z]) => [[x, 0.42, z], [x, 0.02, z + 0.02], 0.04, 0.026]), // prettier-ignore
        ],
        0.017,
        0.02,
      ),
      down = skin.clone(),
      p = down.attributes.position;
    // the same animal with its nose in the grass
    for (let i = 0; i < p.count; i++)
      if (p.getZ(i) > 0.36 && p.getY(i) > 0.5) {
        const y = p.getY(i) - 0.62,
          z = p.getZ(i) - 0.36;
        p.setXYZ(i, p.getX(i), 0.44 + y * 0.5 - z * 1.25, 0.42 + z * 0.55 + y * 0.5);
      }
    down.computeVertexNormals();
    return { wool, skin, down };
  })());
/** o.graze: nose in the grass, o.face: the colour of the head */
export const sheep = (o = {}) => {
  const S = sheepShape();
  return thing([solid(S.wool, o.color || '#efe4cd', 'fur'), solid(o.graze ? S.down : S.skin, o.face || '#3a2a26', 'coat')], 0.007);
};
/** an animal out of capsules with bones in it. bones: { name: [parent, [x, y, z]] }, skins: [{ parts: [[bone, a, b, ra, rb], ...], color, kind, cell }].
 *  Every corner of the skin follows the bones of the capsules it is near. Gives back { root, B } with the bones by name */
const beast = (bones, skins, ink) => {
  const names = Object.keys(bones),
    B = {},
    root = new THREE.Group(),
    list = names.map((n) => ((B[n] = new THREE.Bone()), (B[n].name = n), B[n]));
  for (const n of names) {
    const [p, at] = bones[n],
      from = p ? bones[p][1] : [0, 0, 0];
    B[n].position.set(at[0] - from[0], at[1] - from[1], at[2] - from[2]);
    (p ? B[p] : root).add(B[n]);
  }
  root.updateMatrixWorld(true);
  const sk = new THREE.Skeleton(list),
    pa = V(),
    ba = V();
  for (const { parts, color, kind = 'fur', cell = 0.019, k = 0.04, bump, geo } of skins) {
    const g = geo.clone(),
      p = g.attributes.position,
      I = new Uint16Array(p.count * 4),
      W = new Float32Array(p.count * 4);
    for (let i = 0; i < p.count; i++) {
      const best = {};
      for (const [b, a, c, r, q = r] of parts) {
        pa.fromBufferAttribute(p, i).sub(V(...a));
        ba.set(c[0] - a[0], c[1] - a[1], c[2] - a[2]);
        const L = ba.lengthSq(),
          h = L ? clamp(pa.dot(ba) / L) : 0,
          d = Math.max(0.004, pa.addScaledVector(ba, -h).length() - mix(r, q, h) + 0.012);
        best[b] = Math.max(best[b] || 0, d ** -2.6);
      }
      const L = Object.entries(best)
          .sort((x, y) => y[1] - x[1])
          .slice(0, 3),
        sum = L.reduce((x, y) => x + y[1], 0);
      L.forEach(([b, w], n) => ((I[i * 4 + n] = names.indexOf(b)), (W[i * 4 + n] = w / sum)));
    }
    g.setAttribute('skinIndex', new THREE.BufferAttribute(I, 4));
    g.setAttribute('skinWeight', new THREE.BufferAttribute(W, 4));
    const m = new THREE.SkinnedMesh(g, stuff(color, kind));
    m.userData.own = true;
    root.add(m);
    m.bind(sk);
  }
  root.userData.lk = toonify(root, ink);
  return { root, B, sk };
};
const DOG = {
  bones: {
    hip: [null, [0, 0.52, -0.2]], chest: ['hip', [0, 0.54, 0.04]], neck: ['chest', [0, 0.62, 0.26]], head: ['neck', [0, 0.76, 0.4]],
    earL: ['head', [0.085, 0.86, 0.38]], earR: ['head', [-0.085, 0.86, 0.38]], jaw: ['head', [0, 0.73, 0.46]],
    t0: ['hip', [0, 0.6, -0.36]], t1: ['t0', [0, 0.7, -0.5]], t2: ['t1', [0, 0.83, -0.56]],
    fL: ['chest', [0.09, 0.46, 0.2]], fl: ['fL', [0.095, 0.25, 0.17]], fR: ['chest', [-0.09, 0.46, 0.2]], fr: ['fR', [-0.095, 0.25, 0.17]],
    bL: ['hip', [0.09, 0.46, -0.24]], bl: ['bL', [0.1, 0.28, -0.17]], bh: ['bl', [0.1, 0.16, -0.3]], bR: ['hip', [-0.09, 0.46, -0.24]], br: ['bR', [-0.1, 0.28, -0.17]], bg: ['br', [-0.1, 0.16, -0.3]],
  }, // prettier-ignore
  dark: [
    ['hip', [0, 0.52, -0.24], [0, 0.53, -0.08], 0.135, 0.145], ['chest', [0, 0.53, -0.02], [0, 0.54, 0.18], 0.155, 0.185], ['neck', [0, 0.62, 0.24], [0, 0.75, 0.36], 0.16, 0.135],
    ['head', [0, 0.79, 0.4], [0, 0.79, 0.42], 0.126, 0.12], ['head', [0, 0.765, 0.48], [0, 0.755, 0.6], 0.06, 0.042],
    ['earL', [0.09, 0.86, 0.38], [0.145, 0.74, 0.4], 0.034, 0.036], ['earR', [-0.09, 0.86, 0.38], [-0.145, 0.74, 0.4], 0.034, 0.036],
    ['t0', [0, 0.58, -0.33], [0, 0.7, -0.5], 0.05, 0.062], ['t1', [0, 0.7, -0.5], [0, 0.83, -0.56], 0.065, 0.064], ['t2', [0, 0.83, -0.56], [0, 0.97, -0.53], 0.062, 0.03],
    ['fL', [0.09, 0.48, 0.19], [0.095, 0.34, 0.175], 0.078, 0.052], ['fR', [-0.09, 0.48, 0.19], [-0.095, 0.34, 0.175], 0.078, 0.052],
    ['bL', [0.085, 0.47, -0.23], [0.1, 0.33, -0.18], 0.1, 0.066], ['bR', [-0.085, 0.47, -0.23], [-0.1, 0.33, -0.18], 0.1, 0.066],
  ], // prettier-ignore
  tan: [
    ['head', [0, 0.725, 0.47], [0, 0.72, 0.585], 0.055, 0.04], ['head', [0.05, 0.858, 0.505], [0.05, 0.86, 0.505], 0.019], ['head', [-0.05, 0.858, 0.505], [-0.05, 0.86, 0.505], 0.019],
    ['fL', [0.095, 0.36, 0.178], [0.095, 0.25, 0.17], 0.05, 0.042], ['fl', [0.095, 0.25, 0.17], [0.095, 0.05, 0.175], 0.042, 0.032], ['fl', [0.095, 0.035, 0.18], [0.095, 0.03, 0.23], 0.036, 0.032],
    ['fR', [-0.095, 0.36, 0.178], [-0.095, 0.25, 0.17], 0.05, 0.042], ['fr', [-0.095, 0.25, 0.17], [-0.095, 0.05, 0.175], 0.042, 0.032], ['fr', [-0.095, 0.035, 0.18], [-0.095, 0.03, 0.23], 0.036, 0.032],
    ['bL', [0.1, 0.35, -0.185], [0.1, 0.28, -0.17], 0.062, 0.052], ['bl', [0.1, 0.28, -0.17], [0.1, 0.16, -0.3], 0.05, 0.034], ['bh', [0.1, 0.16, -0.3], [0.1, 0.05, -0.27], 0.034, 0.03], ['bh', [0.1, 0.035, -0.26], [0.1, 0.03, -0.2], 0.036, 0.032],
    ['bR', [-0.1, 0.35, -0.185], [-0.1, 0.28, -0.17], 0.062, 0.052], ['br', [-0.1, 0.28, -0.17], [-0.1, 0.16, -0.3], 0.05, 0.034], ['bg', [-0.1, 0.16, -0.3], [-0.1, 0.05, -0.27], 0.034, 0.03], ['bg', [-0.1, 0.035, -0.26], [-0.1, 0.03, -0.2], 0.036, 0.032],
  ], // prettier-ignore
  nose: [['head', [0, 0.775, 0.632], [0, 0.775, 0.636], 0.024]],
  tongue: [['jaw', [0.012, 0.705, 0.54], [0.03, 0.655, 0.62], 0.021, 0.02], ['jaw', [0.03, 0.655, 0.62], [0.045, 0.6, 0.615], 0.021, 0.017]], // prettier-ignore
};
let KENNEL;
const flesh = (L, cell, k, bump) => sculpt(L.map((q) => q.slice(1)), cell, k, bump); // prettier-ignore
/** the camp's dog: black, with a tan face and tan legs. o.do: 'stand', 'run' or 'lie'; o.f: where in its stride (0 to 1), o.pace: strides a second */
export function dog(o = {}) {
  const shag = (p) => 0.01 * Math.sin(p.x * 38) * Math.sin(p.y * 31) * Math.sin(p.z * 36);
  KENNEL ??= [
    flesh(DOG.dark, 0.019, 0.05, shag),
    flesh(DOG.tan, 0.016, 0.022),
    flesh(DOG.nose, 0.011, 0.01),
    flesh(DOG.tongue, 0.011, 0.02),
  ];
  const T = beast(
      DOG.bones,
      [
        { parts: DOG.dark, color: '#2c2326', geo: KENNEL[0] },
        { parts: DOG.tan, color: '#a9713c', geo: KENNEL[1] },
        { parts: DOG.nose, color: '#120d10', kind: 'horn', geo: KENNEL[2] },
        { parts: DOG.tongue, color: '#d8606a', kind: 'skin', geo: KENNEL[3] },
      ],
      0.006,
    ),
    { B } = T,
    y0 = B.hip.position.y,
    // at rest everything goes where it belongs a little at a time
    set = (n, x, y = 0, z = 0) => {
      const q = B[n].rotation;
      q.set(q.x + (x - q.x) * soon, q.y + (y - q.y) * soon, q.z + (z - q.z) * soon);
    };
  let soon = 1;
  let gone = 0;
  T.o = o;
  /** how many strides it has run: whoever moves it says so, and its feet do not slide */
  T.at = (n) => (gone = n);
  T.step = (t, w = 0) => {
    const run = o.do === 'run',
      lie = o.do === 'lie',
      f = ((o.f || 0) + (o.pace ? t * o.pace : 0) + gone) * 6.2832,
      c = Math.cos(f), // 1: stretched out, -1: gathered under itself
      late = Math.cos(f - 0.55),
      fl = Math.sin(t * 11) * 0.5 + 0.5;
    soon = run || !T.been ? 1 : 0.13;
    T.been = 1;
    if (run) {
      B.hip.position.y = y0 + 0.075 + 0.05 * Math.cos(f * 2 + 0.5);
      set('hip', 0.1 - 0.24 * late); // the back opens and closes like a bow
      set('chest', 0.02 + 0.36 * late);
      set('neck', 0.16 - 0.16 * late);
      set('head', -0.22 - 0.04 * late);
      for (const [a, b, d] of [
        ['fL', 'fl', 0],
        ['fR', 'fr', 0.32],
      ]) {
        const q = Math.cos(f - d);
        set(a, -0.15 - 1.12 * q);
        set(b, 0.12 + 0.95 * Math.max(0, -Math.cos(f - d - 0.9)));
      }
      for (const [a, b, h, d] of [
        ['bL', 'bl', 'bh', 0.1],
        ['bR', 'br', 'bg', -0.2],
      ]) {
        const q = Math.cos(f - d);
        set(a, 0.1 + 0.98 * q);
        set(b, 0.05 + 0.4 * Math.max(0, -q) - 0.25 * Math.max(0, q));
        set(h, 0.1 + 0.75 * Math.max(0, q) - 0.3 * Math.max(0, -q));
      }
      // what is loose is a moment late
      set('t0', -0.35 + 0.3 * late, 0.12 * Math.sin(f));
      set('t1', -0.55 + 0.3 * Math.cos(f - 1.1), 0.18 * Math.sin(f - 0.5));
      set('t2', -0.45 + 0.35 * Math.cos(f - 1.7), 0.2 * Math.sin(f - 1));
      const ear = 1.15 + 0.4 * late + 0.12 * fl;
      set('earL', ear, 0, 0.55);
      set('earR', ear + 0.1, 0, -0.55);
      set('jaw', 0.35 + 0.15 * late, 0.5);
    } else {
      const br = Math.sin(t * (lie ? 1.6 : 5)) * 0.012;
      B.hip.position.y += ((lie ? 0.17 : y0) - B.hip.position.y) * soon;
      set('hip', lie ? 0.02 : 0);
      set('chest', br - (lie ? 0.05 : 0));
      set('neck', o.up ? -0.35 : lie ? 0.05 : 0);
      set('head', o.up ? -0.25 : 0, (o.look || 0) + 0.1 * Math.sin(t * 0.4));
      if (!lie) for (const n of ['fL', 'fl', 'fR', 'fr', 'bL', 'bl', 'bh', 'bR', 'br', 'bg']) set(n, 0);
      if (lie) {
        for (const n of ['fL', 'fR']) set(n, -1.35);
        for (const n of ['fl', 'fr']) set(n, -0.12);
        for (const [a, b, h, s] of [['bL', 'bl', 'bh', 1], ['bR', 'br', 'bg', -1]]) (set(a, -1.2, 0, s * 0.35), set(b, 1.9), set(h, -1.9)); // prettier-ignore
        (set('t0', -1.5), set('t1', -0.4, 0.6), set('t2', -0.2, 0.6));
      } else (set('t0', 0, 0.16 * Math.sin(t * 6) * (o.glad || 0)), set('t1', 0, 0.2 * Math.sin(t * 6 - 0.6) * (o.glad || 0)), set('t2', w * 0.3)); // prettier-ignore
      set('earL', 0, 0, w * 0.35 * fl);
      set('earR', 0, 0, w * 0.5 * fl);
      // the mouth is shut: the tongue is in it
      B.jaw.scale.setScalar(0.01);
    }
  };
  T.step(0, 0);
  T.dispose = () => T.sk.dispose();
  return T;
}
/** birds far away, in one mesh: [x, y, z, size, how far the beat is] */
export function birds(list, color = '#3a3038', o = {}) {
  const g = new THREE.BufferGeometry(),
    P = new Float32Array(list.length * 18);
  g.setAttribute('position', new THREE.BufferAttribute(P, 3));
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }));
  m.frustumCulled = false;
  m.userData.own = true;
  const root = new THREE.Group(),
    dir = o.dir ?? -1; // which way they fly along x
  root.add(m);
  return {
    root,
    step(t) {
      list.forEach(([x, y, z, s, f = 0], i) => {
        const b = Math.sin(t * 6 + f * 6.3) * 0.5 + 0.22,
          X = x + dir * t * (o.v ?? 1.2);
        P.set(
          [X + dir * s * 0.16, y, z, X - dir * s * 0.12, y, z, X - dir * s * 0.3, y + b * s, z + s * 0.75, X + dir * s * 0.16, y, z, X - dir * s * 0.12, y, z, X - dir * s * 0.3, y + b * s * 0.9, z - s * 0.75], // prettier-ignore
          i * 18,
        );
      });
      g.attributes.position.needsUpdate = true;
    },
  };
}

// ---------- what stands about in a camp
/** what is left standing of a ger when something has put its hand on it: the lattice, the poles of the roof, the ring, and one side of the felt */
export const wreck = () => {
  const lat = [],
    pole = [],
    R = 3,
    ring = V(-0.35, 2.55, 0.1);
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * 6.283;
    if (a > 1.1 && a < 1.75) continue; // the door
    for (const k of [-1, 1]) {
      const P = [];
      for (let j = 0; j <= 4; j++) {
        const b = a + (k * j * 0.314) / 4;
        P.push([Math.cos(b) * R, (j / 4) * 1.5, Math.sin(b) * R]);
      }
      if (hash(i, k) > 0.12) lat.push(tube(P, 0.02, 4, 4));
    }
  }
  for (let i = 0; i < 30; i++) {
    const a = (i / 30) * 6.283 + 0.05,
      out = hash(i, 5) > 0.72 ? 1 : 0; // some have jumped out of the ring
    pole.push(
      stick(
        [Math.cos(a) * R, 1.5, Math.sin(a) * R],
        out
          ? [Math.cos(a) * 1.5 + hash(i, 2) - 0.5, 3.0 + hash(i, 3), Math.sin(a) * 1.5 + hash(i, 4) - 0.5]
          : [ring.x + Math.cos(a) * 0.6, ring.y, ring.z + Math.sin(a) * 0.6],
        0.034,
        0.022,
        6,
      ),
    );
  }
  const crown = new THREE.TorusGeometry(0.62, 0.07, 8, 26).rotateX(Math.PI / 2 + 0.25).translate(ring.x, ring.y, ring.z);
  crown.deleteAttribute('uv');
  const flat = (q) => mergeGeometries(q.map((g) => (g.index ? g.toNonIndexed() : g))),
    // the felt that is still on it, torn along the edge
    felt = (y0, r0, x0, z0, y1, r1, x1, z1, a0, a1) => {
      const g = new THREE.PlaneGeometry(1, 1, 30, 7),
        p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const u = p.getX(i) + 0.5,
          v = p.getY(i) + 0.5,
          a = mix(a0, a1, u) + (u > 0.97 || u < 0.03 ? 0.22 * (noise(v * 9, a0) - 0.5) : 0),
          t = v - (v > 0.99 ? 0.3 * noise(u * 13, 3) : 0),
          r = mix(r0, r1, t) + 0.05 * Math.sin(a * 14) * (1 - t);
        p.setXYZ(i, mix(x0, x1, t) + Math.cos(a) * r, mix(y0, y1, t), mix(z0, z1, t) + Math.sin(a) * r);
      }
      g.deleteAttribute('uv');
      g.computeVertexNormals();
      return g;
    };
  return thing(
    [
      solid(flat(lat), '#b9783e', 'wood', { ink: 0 }),
      solid(flat(pole), '#c8622e', 'wood'),
      solid(crown, '#b8432e', 'wood'),
      solid(flat([felt(0, 3.06, 0, 0, 1.55, 3.08, 0, 0, 2.3, 5.4), felt(1.5, 3.14, 0, 0, 2.6, 0.7, ring.x, ring.z, 2.5, 4.9)]), '#e8ddc6', 'cloth', { side: THREE.DoubleSide }), // prettier-ignore
    ],
    0.014,
  );
};
/** a two-wheeled cart, its shafts on the ground */
export const cart = () => {
  const wheel = (z) => {
    const parts = [new THREE.TorusGeometry(0.52, 0.04, 8, 30)];
    parts[0].deleteAttribute('uv');
    parts[0].translate(0, 0, z);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 6.283;
      parts.push(stick([0, 0, z], [Math.cos(a) * 0.5, Math.sin(a) * 0.5, z], 0.026, 0.02, 6));
    }
    parts.push(stick([0, 0, z - 0.09], [0, 0, z + 0.09], 0.075, 0.06, 10));
    return mergeGeometries(parts.map((q) => (q.index ? q.toNonIndexed() : q)));
  };
  const T = thing([
    solid(mergeGeometries([wheel(-0.62), wheel(0.62)]), '#7a4a2a', 'wood'),
    solid(mergeGeometries([stick([0, 0, -0.62], [0, 0, 0.62], 0.04), box(1.7, 0.06, 0.95, -0.05, 0.12, 0), ...[-1, 1].map((s) => stick([-0.9, 0.12, 0.42 * s], [2.05, 0.04, 0.3 * s], 0.036, 0.026)), ...[-0.8, -0.3, 0.2, 0.7].flatMap((x) => [-1, 1].map((s) => stick([x, 0.12, 0.46 * s], [x, 0.42, 0.5 * s], 0.02))), ...[-1, 1].map((s) => stick([-0.86, 0.41, 0.5 * s], [0.78, 0.41, 0.5 * s], 0.024))]), '#9a6a3e', 'wood'), // prettier-ignore
  ]);
  T.root.children.forEach((m) => ((m.position.y = 0.56), (m.rotation.z = -0.22)));
  return T;
};
export const pail = (milk = 1, color = '#8a5a34') =>
  thing(
    [
      solid(lathe([[0.001, 0.01], [0.105, 0.01], [0.115, 0], [0.145, 0.26], [0.132, 0.26], [0.125, 0.2]], 20), color, 'wood', { side: THREE.DoubleSide }), // prettier-ignore
      solid(
        lathe(
          [
            [0.122, 0.075],
            [0.13, 0.08],
            [0.13, 0.1],
            [0.122, 0.105],
          ],
          20,
        ),
        '#c9963c',
        'metal',
        { gloss: 0.6, ink: 0 },
      ),
      milk ? solid(new THREE.CircleGeometry(0.128, 20).rotateX(-Math.PI / 2).translate(0, 0.21, 0), '#fffaf0', 'none', { ink: 0 }) : null,
      solid(tube([[-0.138, 0.25, 0], [-0.1, 0.4, 0], [0, 0.45, 0], [0.1, 0.4, 0], [0.138, 0.25, 0]], 0.009), '#3a2a24', 'leather', { ink: 0 }), // prettier-ignore
    ],
    0.005,
  );
/** the leather sack in its wooden frame, in which the milk is beaten a thousand times a day */
export const churn = () =>
  thing(
    [
      solid(
        sculpt(
          [
            [[0, 0.42, 0], [0, 0.95, 0], 0.26, 0.17],
            [[0, 0.95, 0], [0, 1.16, 0], 0.13, 0.11],
          ],
          0.03,
          0.05,
        ),
        '#8a5534',
        'leather',
      ),
      solid(mergeGeometries([stick([-0.42, -0.03, 0], [-0.36, 1.35, 0], 0.03), stick([0.42, -0.03, 0], [0.36, 1.35, 0], 0.03), stick([-0.42, 1.28, 0], [0.42, 1.28, 0], 0.026)]), '#a8683a', 'wood'), // prettier-ignore
      solid(stick([0.02, 0.9, 0.02], [0.1, 1.72, 0.2], 0.018), '#d9b27a', 'wood'),
    ],
    0.006,
  );
/** what one burns: a heap of dry dung, with a basket */
export const fuel = (seed = 3) => {
  const R = dice(seed * 101 + 7),
    L = [];
  for (let i = 0; i < 46; i++) {
    const r = R() ** 0.6 * 0.62,
      a = R() * 6.283,
      g = new THREE.SphereGeometry(0.11 + R() * 0.05, 7, 5).scale(1, 0.5, 1).rotateX(R() * 0.8).translate(Math.cos(a) * r, 0.04 + (0.62 - r) * 0.75 * R(), Math.sin(a) * r); // prettier-ignore
    g.deleteAttribute('uv');
    L.push(g);
  }
  return thing([solid(mergeGeometries(L), '#6b543c', 'cloth')], 0.005);
};
/** a rope along the ground, with the foals on it */
export const tether = (h, a, b, n = 4) =>
  thing(
    [
      solid(tube(Array.from({ length: 12 }, (_, i) => [mix(a[0], b[0], i / 11), h(mix(a[0], b[0], i / 11), mix(a[1], b[1], i / 11)) + 0.05, mix(a[1], b[1], i / 11)]), 0.014, 30), '#caa778', 'rope', { ink: 0 }), // prettier-ignore
      ...Array.from({ length: n }, (_, i) => {
        const k = i / (n - 1),
          x = mix(a[0], b[0], k),
          z = mix(a[1], b[1], k);
        return solid(stick([x, h(x, z) - 0.05, z], [x + 0.03, h(x, z) + 0.26, z], 0.03, 0.026), '#7a5434', 'wood');
      }),
    ],
    0.005,
  );
/** the long pole with a loop, for a horse that does not want to be caught */
export const uurga = (len = 4.4) =>
  thing([solid(stick([0, 0, 0], [0, len, 0], 0.02, 0.011), '#b98a54', 'wood'), solid(tube([[0, len, 0], [0.16, len - 0.35, 0.05], [0.1, len - 0.9, 0.08], [-0.02, len - 0.75, 0.03], [0, len - 0.2, 0]], 0.008), '#6a4a30', 'rope', { ink: 0 })], 0.005); // prettier-ignore

/** a hand of nobody in particular, in the space of the hand: x toward the thumb, y out of its back, z along the fingers. Metres.
 *  bend: for each finger, first the forefinger, [to the side, first joint, second, third] in degrees; thumb: its last three points */
export function hand(o = {}) {
  const bend = o.bend || [[4, 48, 56, 30], [1, 30, 40, 22], [-3, 24, 34, 18], [-8, 20, 30, 16]], // prettier-ignore
    thumb = o.thumb || [[0.05, -0.028, 0.052], [0.05, -0.052, 0.078], [0.036, -0.071, 0.094]], // prettier-ignore
    at = [[0.031, 0, 0.092], [0.0105, 0.003, 0.097], [-0.0105, 0.001, 0.093], [-0.03, -0.004, 0.084]], // prettier-ignore
    long = [[0.043, 0.027, 0.021], [0.047, 0.031, 0.022], [0.043, 0.029, 0.021], [0.034, 0.022, 0.019]], // prettier-ignore
    parts = [[[0, -0.003, -0.05], [0, -0.002, 0.012], 0.024, 0.025], [[0.02, -0.012, 0.022], thumb[0], 0.019, 0.0135], [thumb[0], thumb[1], 0.0125, 0.0108], [thumb[1], thumb[2], 0.0112, 0.0088]], // prettier-ignore
    tips = [thumb[2]];
  at.forEach((p, i) => {
    parts.push([[p[0] * 0.55, -0.004, 0.012], p, 0.019, 0.0128]);
    let q = p,
      c = 0;
    for (let j = 0; j < 3; j++) {
      c += (bend[i][j + 1] * Math.PI) / 180;
      const a = (bend[i][0] * Math.PI) / 180,
        l = long[i][j],
        e = [q[0] + Math.sin(a) * l * Math.max(0.3, Math.cos(c)), q[1] - Math.sin(c) * l, q[2] + Math.cos(c) * l];
      parts.push([q, e, 0.0105 - j * 0.0012 - (i === 3 ? 0.001 : 0), 0.0098 - j * 0.0012 - (i === 3 ? 0.001 : 0)]);
      q = e;
    }
    tips.push(q);
  });
  const g = sculpt(parts, o.cell || 0.0032, 0.011),
    T = thing([solid(g, o.color || '#b98a6a', o.kind || 'skin'), o.sleeve === 0 ? null : solid(lathe([[0.034, 0.035], [0.05, 0.03], [0.062, -0.12], [0.085, -0.5], [0.08, -0.5]].map(([a, b]) => [a, b]), 26).rotateX(Math.PI / 2).translate(0, 0, -0.04), o.sleeve || '#20222c', 'cloth', { side: THREE.DoubleSide })], 0.0016); // prettier-ignore
  if (o.left) T.root.children[0].parent.scale.x = -1;
  T.tips = tips.map((p) => V(...p));
  /** put the hand so that `grip` (a point of it) is at p, fingers along f, its back toward n */
  T.hold = (p, f, n, grip = tips[0]) => {
    const Z = V(...f).normalize(),
      Y = V(...n);
    Y.addScaledVector(Z, -Y.dot(Z)).normalize();
    const X = V().crossVectors(Y, Z),
      m = new THREE.Matrix4().makeBasis(X, Y, Z);
    T.root.quaternion.setFromRotationMatrix(m);
    const G = V(...grip);
    if (o.left) G.x *= -1;
    T.root.position.set(...p).sub(G.applyQuaternion(T.root.quaternion));
    return T;
  };
  return T;
}
/** two strands laid round each other: a cord one can see the twist of */
export const cord = (pts, w = 0.006, color = '#3f78b8', o = {}) => {
  const c = new THREE.CatmullRomCurve3(pts.map((p) => V(...p))),
    len = c.getLength(),
    n = Math.ceil(len / (w * 1.1)),
    F = c.computeFrenetFrames(n);
  return thing([0, 1].map((k) => {
    const P = Array.from({ length: n + 1 }, (_, i) => {
      const a = (i * w * 1.1 * 6.283) / (w * 9) + k * Math.PI;
      return c.getPointAt(i / n).addScaledVector(F.normals[i], Math.cos(a) * w * 0.55).addScaledVector(F.binormals[i], Math.sin(a) * w * 0.55); // prettier-ignore
    });
    return solid(tube(P, w * 0.62, n, 6), color, 'rope');
  }), o.ink ?? 0.0014); // prettier-ignore
};
/** where a hand of one of the ordinary people (js/people.js, s.prop('fan3', ...)) is now: 0 the left one, 1 the right one */
export const handOf = (g, h, out = V()) => {
  const { soul, b } = g.userData.folk;
  g.updateMatrixWorld();
  return out
    .copy(b.J[h].W)
    .applyMatrix4(soul.M[5 + h * 3])
    .applyMatrix4(g.matrixWorld);
};
// ---------- all of it in a scene of js/cine.js
/** o.land: a country (CAMP), o.pal: other colours, o.sun: where the light comes from, o.reach: how wide its shadows are kept */
export function steppe(s, o = {}) {
  const st = s.stage,
    L = o.land || CAMP,
    G = land(L, o),
    sun = G.sun,
    key = st.key,
    cam = key.shadow.camera,
    was = [st.off, st.aim, cam.far, cam.left, cam.right, cam.top, cam.bottom, key.shadow.mapSize.x],
    hid = st.g.children.filter((m) => m.renderOrder !== -10 && m.visible),
    R = o.reach ?? 13;
  hid.forEach((m) => (m.visible = false)); // only the sky stays
  st.off = sun.clone().multiplyScalar(30).toArray();
  st.aim = o.aim || [0, 0, -4];
  Object.assign(cam, { far: 70, left: -R, right: R, top: R, bottom: -R });
  cam.updateProjectionMatrix();
  if (o.map) {
    key.shadow.mapSize.set(o.map, o.map);
    key.shadow.map?.dispose();
    key.shadow.map = null;
  }
  s.g.add(G.root);
  const all = [G];
  const S = {
    G,
    h: G.h,
    /** put a thing down at x, z: on the ground, or y above it. Without x it is already where it belongs */
    put(T, x, z, ry = 0, k = 1, y = 0) {
      if (x !== undefined) {
        T.root.position.set(x, L.h(x, z) + y, z);
        T.root.rotation.y = ry;
        T.root.scale.setScalar(k);
      }
      s.g.add(T.root);
      all.push(T);
      return T;
    },
    prop: (name, x, z, k = 1, ry = 0, q = {}) => s.prop(name, x, z, k, ry, { ...q, y: L.h(x, z) + (q.y || 0) }),
    horse(coat, x, z, ry, q = {}) {
      const e = 0.5,
        c = Math.cos(ry),
        n = Math.sin(ry),
        rise = q.flat ? 0 : Math.atan2(L.h(x - n * e, z - c * e) - L.h(x + n * e, z + c * e), 2 * e),
        T = horse(s.view, coat, { x, y: L.h(x, z) + (q.y || 0), z, ry, ...q });
      T.rise = rise;
      all.push(T);
      return T;
    },
    grass: (q) => S.put(grass(L, G, q)),
    /** the light of the ground, k of the way from one set of colours to another */
    tone: (A, B, k) => all.forEach((T) => T.tone?.(A, B, k)),
    /** and how much colour people and things have lost, 0 to 1 */
    drain: (k) => (toonUniforms.drain.value = k),
    all,
  };
  s.tick.push(() => all.forEach((T) => T.step(s.life, s.wind ?? 1, s.view)));
  (s.undo ??= []).push(() => {
    all.forEach((T) => (T.dispose?.(), T.root?.traverse((m) => m.userData.own && m.geometry.dispose())));
    toonUniforms.drain.value = 0;
    hid.forEach((m) => (m.visible = true));
    [st.off, st.aim, cam.far, cam.left, cam.right, cam.top, cam.bottom] = was;
    if (o.map) {
      key.shadow.mapSize.set(was[7], was[7]);
      key.shadow.map?.dispose();
      key.shadow.map = null;
    }
    cam.updateProjectionMatrix();
  });
  return S;
}
