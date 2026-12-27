// The nine pictures of the promo (and a small tenth). Each is a cut of js/cine.js, so that it can be filmed or go into the game as it is.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { MAKE } from '../js/cine.js';
import { dye } from '../js/people.js';
import { toonify } from '../js/toon.js';
import {
  sculpt,
  CAMP,
  cloth,
  khadag,
  washing,
  plume,
  smoke,
  hair,
  dog,
  birds,
  wreck,
  cart,
  pail,
  churn,
  fuel,
  hand,
  cord,
  handOf,
  steppe,
} from '../js/steppe.js';
const V = (...a) => new THREE.Vector3(...a);
/** a shape with the light of the game */
const stuffed = (g, color, kind = 'cloth', ink = 0.0016) => {
  g.deleteAttribute('uv');
  g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(1), 3));
  const m = new THREE.MeshStandardMaterial({ color, side: THREE.DoubleSide });
  m.userData = { kind, gloss: 0, outline: 1 };
  const o = new THREE.Group();
  o.add(new THREE.Mesh(g, m));
  toonify(o, ink);
  return o;
};
// ================= 1, 4 and 9: one camp, one camera
const MORNING = {
  sky: ['#4f8fc8', '#a9cbd8', '#ffe6b6'],
  sun: [-1.3, 0.3, '#fff0c4', 0.04],
  cloud: ['#fff2dc', 0.62],
  key: ['#ffdca8', 2.3],
  hemi: ['#d6d9ea', '#8a7850', 1.2],
  fog: ['#f4dcb0', 40, 260],
  rim: '#ffe2a6',
  wx: 1,
};
const DEAD = {
  sky: ['#8a959d', '#aab1b4', '#cfd1ce'],
  sun: [-1.3, 0.3, '#c9ccca', 0],
  cloud: ['#a2abb0', 0.95],
  key: ['#dfe3e6', 1.1],
  hemi: ['#c8d0d6', '#77787a', 1.75],
  fog: ['#b4babb', 26, 230],
  rim: '#c8d0d4',
  wx: 0,
  speed: 0.02,
};
const EYE = { p: [0.2, 1.75, 7.4], t: [0.6, 1.62, -4], fov: 40 };
const HERD = [
  ['bay', -0.6, -12.6],
  ['black', 1.0, -13.8],
  ['grey', 2.2, -12.4],
  ['chestnut', 3.4, -14.8],
  ['gold', 0.2, -16.2],
  ['brown', 2.4, -17],
  ['white', 4.4, -17.4],
  ['dun', 5.8, -15.6],
  ['bay', 6.8, -19.4],
  ['black', 4.0, -20.4],
  ['chestnut', 8.8, -21],
  ['grey', 7.0, -23.4],
  ['brown', 10.6, -24],
  ['bay', 1.6, -20.6],
];
/** day: 'alive' with the wind in everything, 'dead' without, 'back' when it has returned */
/** a picture that is filmed: somebody who runs gets somewhere. v metres a second the way he faces; at `mid` seconds he is where the board has him */
const goes = (s, S, o, x, z, ry, v, mid) => {
  const g = o.root || o,
    y = g.position.y - S.h(x, z);
  let t0;
  const at = () => {
    t0 ??= s.life;
    const d = v * (s.life - t0 - mid),
      a = x + Math.sin(ry) * d,
      b = z + Math.cos(ry) * d;
    g.position.set(a, S.h(a, b) + y, b);
  };
  s.tick.push(at);
  at();
  return o;
};
const camp = (s, day) => {
  const dead = day === 'dead',
    W = (s.wind = dead ? 0 : 1);
  const S = steppe(s, {
      land: CAMP,
      sun: [-0.72, 0.42, -0.36],
      reach: 15,
      aim: [0, 0, -4],
      pal: dead
        ? { cloud: 0.05, water: '#b9c0c2', blade: ['#5c6350', '#a3a184'], plume: '#d8d4c8', grass: '#8e8f6c', patch: '#7b8062' }
        : {},
    }),
    h = S.h;
  const far = [-21, 12, -84]; // where the banners are: in picture 4 everybody looks there, or up
  S.grass({ from: [0.2, 7.2], to: [0.6, -4], wide: 0.62 });
  // ---- near: the washing
  S.put(
    washing(
      [-5.2, h(-5.2, 1.2) + 2.15, 1.2],
      [-3.1, h(-3.1, -4.4) + 2.0, -4.4],
      [
        { at: 0.15, wide: 1.25, len: 1.25, color: '#efe4cf', second: '#b8432e', light: 0.62 },
        { at: 0.36, wide: 0.75, len: 0.8, color: '#c8622e', second: '#e6cd98', kind: 'edge', light: 0.7 },
        { at: 0.58, wide: 1.25, len: 1.3, color: '#efe6d6', second: '#2f62a0', kind: 'edge', light: 0.58 },
        { at: 0.82, wide: 0.85, len: 0.75, color: '#7f9a5a', second: '#e6d9b0', light: 0.7 },
      ],
      { foot: h, w: W },
    ),
  );
  if (day !== 'back')
    S.prop('fan1', -3.55, -0.7, 1, dead ? 2.5 : 2.75, { pose: dead ? 'heart' : 'pin', quiet: 1, look: dead ? far : null });
  // ---- the children and what they run after
  const run = (id, x, z, ry, up, lean, q) => {
    const g = S.prop(id, x, z, 1, ry, { quiet: 1, ...q, y: up });
    g.rotation.order = 'YXZ';
    g.rotation.x = lean;
    return g;
  };
  if (dead) {
    const k = run('fan5', -0.75, 1.5, 0.75, 0, 0, { pose: 'hang', look: [2.2, 6.2, 5.5] });
    run('fan6', -1.95, -0.6, 1.7, 0, 0, { pose: 'clasp', look: [3, 7, 0] });
    S.put(dog({ up: 1 }), 1.15, -0.2, 2.0);
    S.put(khadag((t, w, p) => (handOf(k, 0, p), (p.y -= 0.05), p), { len: 0.66, wide: 0.2, seed: 2, across: [0.9, 0, -0.3] }));
  } else if (day === 'back') {
    // she has caught it
    const k = goes(s, S, run('fan5', 1.0, 0.4, 1.25, 0, 0, { body: 'run', pace: 1.55, pose: 'reach', joy: 0, look: [40, 2.2, 6] }), 1.0, 0.4, 1.45, 1.25, 2.4);
    goes(s, S, run('fan6', 0.1, -0.9, 1.15, 0, 0, { body: 'run', pace: 1.75, pose: 'arms', look: [40, 2.4, 6] }), 0.1, -0.9, 1.45, 1.2, 2.4);
    goes(s, S, S.put(dog({ do: 'run', f: 0.98, pace: 2.1 }), 2.5, 1.6, 1.3), 2.5, 1.6, 1.5, 1.35, 2.4);
    S.put(khadag((t, w, p) => handOf(k, 1, p), { len: 1.9, wide: 0.22, light: 1.22 }));
  } else {
    goes(s, S, run('fan5', -0.75, 1.1, 1.2, 0, 0, { body: 'run', pace: 1.6, pose: 'reach', look: [40, 9, 8] }), -0.75, 1.1, 1.45, 1.35, 2.3);
    goes(s, S, run('fan6', -1.95, -0.9, 1.15, 0, 0, { body: 'run', pace: 1.8, pose: 'arms', look: [40, 9, 8] }), -1.95, -0.9, 1.4, 1.3, 2.3);
    goes(s, S, S.put(dog({ do: 'run', f: 0.98, pace: 2.1 }), 1.0, -0.1, 1.3), 1.0, -0.1, 1.45, 1.5, 2.3);
    const fly = S.put(khadag([-0.3, h(0, 1) + 2.62, 1.2], { len: 1.75, wide: 0.24 })),
      f0 = s.life || 0;
    s.tick.push(() => (fly.root.position.x = 1.35 * (s.life - f0 - 2.3)));
  }
  // ---- the middle: work
  S.horse('dun', 4.6, -4.8, -1.45, { do: 'idle', f: 40, look: dead ? -0.9 : 0 });
  S.prop('fan9', 5.3, -3.9, 1, -2.0, { sit: 1, pose: dead ? 'lap' : 'milk', quiet: 1, look: dead ? far : null });
  S.put(pail(), 4.85, -4.15);
  S.horse('dun', 3.1, -4.3, 1.5, { size: 0.62, f: 100, look: dead ? 0.8 : 0 });
  S.prop('fan4', 9.0, -6.2, 1, dead ? -2.2 : -0.9, { pose: dead ? 'shade' : 'hips', quiet: 1, look: dead ? far : null });
  S.prop('ger', 7.4, -10.5, 1.05, -0.35, { dim: 0.8 });
  S.prop('ger', -5.6, -16.5, 1.05, 0.5, { dim: 0.8 });
  for (const [x, z, sd] of [
    [7.4, -10.5, 1],
    [-5.6, -16.5, 2],
  ]) {
    const p = S.put(
      smoke(x + 0.33, h(x, z) + 3.75, z - 0.3, {
        seed: sd,
        ...(dead ? { dead: 1, high: 2.6, lie: 2.4, color: ['#d4d6d4', '#a4a9ab'], alpha: 0.6 } : {}),
      }),
    );
    if (dead) p.u.cut.value = 0.28; // the fire is out: what was the last of it hangs over the roof
  }
  S.prop('fan3', 6.1, -6.9, 1, -0.3, { sit: 1, pose: 'bowl', quiet: 1, look: dead ? far : null });
  S.prop('fan1', 6.8, -7.0, 1, -0.2, { quiet: 1, dye: dye(1, 2), look: dead ? far : null });
  S.put(cart(), 9.6, -7.2, 0.5);
  S.put(churn(), 5.0, -7.4, 0.2);
  S.put(fuel(), 8.8, -5.9);
  // ---- further: the herd in the wind
  HERD.forEach(([c, x, z], i) =>
    dead
      ? S.horse(c, x, z, -1.2 + [0.1, -0.5, 0.5, 0.9, -0.3, 0.2, -0.9, 2.6, 0.3, -0.4, 1.9, 0, -0.6, 0.6][i], {
          f: i * 31,
          size: 0.95 + ((i * 5) % 4) * 0.03,
          head: [0, 0.1, 0, 0.5, 0, 0, 0.2, 0, 0.6, 0, 0, 0.3, 0, 0][i],
          look: [-0.4, 0.25, -0.2, 0.6, 0, 0.5, -0.4, 0, 0, 0.3, 0, 0, 0, 0][i],
        })
      : S.horse(c, x, z, -1.2 - (i % 3) * 0.09, {
          do: 'gallop',
          f: [0, 30, 6, 40, 12, 3, 34, 9, 44, 27, 5, 37, 1, 32][i],
          go: 1,
          size: 0.95 + ((i * 5) % 4) * 0.03,
        }),
  );
  const dust = { alpha: 0.75, color: ['#f8e2b8', '#d2ab7a'] };
  if (!dead)
    for (const [x, z, k, sd] of [
      [1, -15.5, 15, 3],
      [4, -21, 18, 5],
    ])
      S.put(
        plume({
          ...dust,
          seed: sd,
          long: 9,
          path: (a, t, w, p) => p.set(x + a * k, h(x + a * k, z - a * 6) + 0.6 + a * 1.9, z - a * 6),
          wide: (a) => 0.7 + 1.9 * a,
        }),
      );
  // ---- far: riders beyond the river, the ovoo, the hill of the nine banners
  [
    [2.0, -58, 'black', 4],
    [4.6, -59.5, 'chestnut', 0],
    [7.6, -58.6, 'bay', 9],
  ].forEach(([x, z, c, n], i) => {
    S.horse(c, x, z, dead ? -1.4 + i : -1.45, { do: dead ? 'idle' : 'gallop', f: i * 15, go: 1, tack: 1 });
    S.prop('fan' + n, x, z, 1, dead ? -1.4 + i : -1.45, { y: 0.62, pose: 'reins', quiet: 1 });
  });
  [
    ['grey', -3, -52],
    ['bay', -1.4, -53.4],
    ['black', -5.4, -53],
    ['white', -7.2, -51.6],
    ['dun', 0.4, -52.4],
    ['brown', -9.4, -53],
    ['chestnut', -4.2, -55],
  ].forEach(([c, x, z], i) => S.horse(c, x, z, dead ? -1.4 + i : -1.45, { do: dead ? 'idle' : 'gallop', f: i * 11, go: 1 }));
  if (!dead)
    S.put(
      plume({
        ...dust,
        seed: 8,
        long: 6,
        path: (a, t, w, p) => p.set(-4 + a * 16, h(-4 + a * 16, -57) + 0.5 + a * 1.8, -57),
        wide: (a) => 0.6 + 1.5 * a,
      }),
    );
  S.prop('ovoo', 13, -66, 1.5, 0.4);
  for (let i = 0; i < (day === 'back' ? 8 : 9); i++) {
    const a = i * 0.698 + 0.3,
      x = -21 + Math.cos(a) * 6.5,
      z = -84 + Math.sin(a) * 5;
    s.tug(x, z, { y: h(x, z) - 0.1, k: 2.1, ry: i * 1.3 });
  }
  if (!dead)
    S.put(
      birds(
        [
          [2, 13, -40, 0.7, 0],
          [3.2, 13.5, -41, 0.7, 0.2],
          [4.4, 14.1, -42, 0.7, 0.5],
          [3.4, 12.4, -40, 0.7, 0.4],
          [4.8, 12.1, -40, 0.7, 0.8],
          [6.1, 11.7, -40, 0.7, 0.1],
          [5.7, 14.8, -43, 0.7, 0.6],
        ],
        '#5a4a4a',
      ),
    );
  return S;
};
// ================= 5
const RED = {
  sky: ['#22090f', '#a82a1a', '#ff8436'],
  sun: [0.16, 0.3, '#ffb45c', 0.0],
  cloud: ['#2c0e14', 0.62],
  key: ['#ff9a5a', 2.6],
  hemi: ['#8a3a3c', '#1c0c18', 0.85],
  fog: ['#8c2616', 30, 340],
  rim: '#ff8a4a',
  wx: 0,
};
/** a dark shape, and the light is inside it. k: how much of its colour is left */
const matt = (a, k = 0.2) =>
  a.look.materials.forEach((m) => {
    m.fog = false;
    if (m.name === 'ember') return;
    m.color.multiplyScalar(m.name === 'horn' || m.name === 'gold' ? k * 1.3 : k);
    if (m.defines.KIND === 6 || m.defines.KIND === 2) m.defines.KIND = 7;
    m.customProgramCacheKey = () => 'matt' + m.name;
    m.needsUpdate = true;
  });
const night = (s) => {
  s.wind = 0;
  const S = steppe(s, {
      land: { ...CAMP, peaks: CAMP.peaks.map(([x, z, h, w]) => [x - 8, z, h * 0.8, w]) },
      sun: [0.3, 0.3, -0.72],
      reach: 15,
      aim: [0, 0, -4],
      pal: { grass: '#3a1c1a', patch: '#2a1516', earth: '#4a2620', shade: '#12070b', water: '#d8602a', rock: '#2a1216', forest: '#0e0508', blade: ['#12080a', '#5a261c'], plume: '#8a4232', cloud: 0.1 }, // prettier-ignore
    }),
    h = S.h,
    it = [10, 24, -60];
  S.grass({ from: [-0.6, 7.6], to: [1.4, -4], wide: 0.7, plumes: 360, clear: [[-0.2, 3.2, 1.5], [2.5, 2.6, 1.3]] }); // prettier-ignore
  const one = (id, x, z, ry, q) => S.prop(id, x, z, 1, ry, { quiet: 1, dim: 0.62, ...q });
  // she has him by the hand and does not look back
  const m = goes(s, S, one('fan1', -2.75, 3.2, -0.62, { body: 'run', pace: 1.6, pose: 'haul', cry: 1, look: [-5, 1.4, 9] }), -2.75, 3.2, -0.62, 0.8, 1.0),
    c = one('fan6', -1.75, 2.35, -0.5, { body: 'dragged', pace: 1.7, pose: 'held', cry: 1, look: it });
  s.tick.push(() => {
    // his hand is in hers
    const a = handOf(m, 1),
      b = handOf(c, 1);
    c.position.x += a.x - b.x;
    c.position.z += a.z - b.z;
  });
  // one has fallen, and goes on backwards
  goes(s, S, one('fan4', 0.55, 3.1, 1.95, { body: 'crawl', pace: 0.8, pose: 'prop', cry: 1, look: it }), 0.55, 3.1, 1.95, -0.3, 1.2);
  // and one cannot move
  one('fan3', 2.75, 1.9, 2.75, { body: 'frozen', pose: 'ward', cry: 1, look: it });
  // whoever can run, runs this way
  [
    ['grey', -4.6, -2.8, -0.5, 6],
    ['black', -3.0, -7.5, -0.3, 34],
    ['bay', 1.5, -9.5, 0.35, 3],
    ['chestnut', -6.0, -12, -0.5, 40],
    ['dun', 0.0, -15, 0.2, 9],
  ].forEach(([q, x, z, ry, f]) => goes(s, S, S.horse(q, x, z, ry, { do: 'gallop', f, go: 1 }), x, z, ry, 3.2, 1.2));
  S.prop('ger', -8.4, -17.5, 1.05, 0.5, { dim: 0.3 });
  // the hand has come down on this one
  const g = S.put(wreck(), 8.8, -11.5, 0.7, 1.15, -0.35);
  g.root.rotation.set(0.16, 2.5, 0.24, 'YXZ');
  g.root.userData.lk.materials.forEach((q) => q.color.multiplyScalar(0.5));
  s.lamp(7.8, 0.6, -10.8, 6, '#ff7a30'); // its fire is on the floor
  const dust = (x0, x1, z, y, w, sd, col, al = 0.9) =>
    S.put(
      plume({
        seed: sd,
        alpha: al,
        speed: 0.3,
        color: col,
        long: 8,
        path: (a, t, v, p) => p.set(x0 + a * (x1 - x0), h(x0, z) + y + 2.2 * Math.sin(a * 3.1), z),
        wide: (a) => w * (0.4 + Math.sin(a * 3.1)),
      }),
    );
  dust(-34, 60, -58, 1, 4, 6, ['#54170f', '#1c070a']);
  dust(-26, 38, -34, 0.2, 2.2, 9, ['#3a100c', '#160608']);
  dust(3, 19, -15.5, 0.6, 1.6, 4, ['#8a3420', '#2c0d0d'], 0.8);
  return S;
};
/** asleep on its knees, folded over its own arms: the back is the highest thing about it */
const CURL = () => ({
  full: 1,
  y: 0.5,
  hp: [70, 0, 0],
  sp: [16, 0, 0],
  ch: [12, 0, 0],
  nk: [-30, -34, 0],
  hd: [-28, -38, 0],
  tL: [-138, 0, 12],
  tR: [-134, 0, -12],
  sL: [156, 0, 0],
  sR: [158, 0, 0],
  kL: [30, 0, 0],
  kR: [30, 0, 0],
  aL: [-172, 0, -20],
  aR: [-160, 0, 34],
  fL: [0, -60, 0],
  fR: [0, 62, 0],
});
// ================= 2: a cut through the hill
const DEEP = {
  sky: ['#5f86cc', '#5f86cc', '#3f66ae'],
  sun: [0.33, 0.62, '#dfeaff', 0.05],
  stars: 0,
  cloud: ['#1c2c54', 0.4],
  key: ['#8fa8f0', 1.3],
  hemi: ['#3a4c86', '#1c0c14', 0.75],
  fog: ['#1c2f58', 30, 160],
  rim: '#9fc0ff',
  wx: 0,
  tufts: 0,
};
const stars = (s, n, far = 90) => {
  const p = [];
  for (let i = 0; i < n; i++) {
    const a = Math.sin(i * 127.1) * 43758.5,
      b = Math.sin(i * 311.7) * 23421.6,
      f = (v) => v - Math.floor(v);
    p.push((f(a) - 0.5) * far * 1.3, f(b) * far * 0.5 + 1, -far);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  s.g.add(new THREE.Points(g, new THREE.PointsMaterial({ color: '#cfdcff', size: 2.6, sizeAttenuation: false, fog: false })));
};
/** dust along the floor, from the mouth of somebody who sleeps toward us */
const breath = (s, w, seed) => {
  const P = plume({
    seed,
    alpha: 0.55,
    long: 5,
    speed: 0.5,
    color: ['#c98a5c', '#4a3a4a'],
    path: (a, t, _, p) => p.set(-1.1 + a * 4.6, 0.55 - 0.3 * Math.sin(a * 3.1) + 0.5 * a * a, -1.5 + a * 2.6),
    wide: (a) => w * (0.35 + 1.5 * a),
  });
  s.g.add(P.root);
  s.tick.push((q) => P.step(q.life, 0, q.view));
  return P;
};
const under = (s) => {
  s.wind = 1;
  const st = s.stage,
    hid = st.g.children.filter((m) => m.renderOrder !== -10 && m.visible),
    far = st.hearth.distance;
  hid.forEach((m) => (m.visible = false));
  st.hearth.distance = 40;
  (s.undo ??= []).push(() => (hid.forEach((m) => (m.visible = true)), (st.hearth.distance = far)));
  // the hollow, and the crack that goes up out of it: 40 metres
  const a = [6.9, 10.2, -16.5],
    b = [15.5, 28, -52],
    rough = (p) =>
      0.55 * Math.sin(p.x * 0.9 + Math.sin(p.z * 0.7)) * Math.sin(p.y * 1.1 + 1) +
      0.4 * Math.sin(p.z * 1.7 + p.x) * Math.sin(p.y * 2.1 + p.x * 0.6) +
      0.2 * Math.sin(p.x * 3.7 + p.y * 2.3) * Math.sin(p.z * 3.1 + p.y),
    g = sculpt([[[-7, 2, 7], [-5, 3, -10], 7.5, 8.5], [[8, 2, 6], [6, 3, -12], 6, 8], [a, b, 5.2, 4.2]], 0.62, 3, rough); // prettier-ignore
  const O = { value: V(-2.6, 0.6, -4.2) },
    u = { t: { value: 0 }, O, A: { value: V(...a) }, B: { value: V(...b) } },
    rock = new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      uniforms: u,
      vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 p;uniform vec3 O,A,B;uniform float t;
        float h(vec3 q){return fract(sin(dot(floor(q),vec3(12.9,78.2,37.7)))*43758.5);}
        void main(){ if(p.y>25.+.5*sin(p.x*2.)*sin(p.z*1.7)) discard;
          vec3 n=normalize(cross(dFdx(p),dFdy(p)));if(dot(n,cameraPosition-p)<0.)n=-n;
          float lay=step(.5,fract(p.y*.55+.25*sin(p.x*.6)+.2*sin(p.z*.8)));vec3 c=mix(vec3(.030,.034,.060),vec3(.044,.047,.078),lay);c*=.8+.4*h(p*1.3);
          vec3 lo=O-p;float d=length(lo);float o=max(0.,dot(n,lo/d)*.6+.4)*exp(-d*.20);o=floor(o*7.)/7.*.6+o*.4;
          vec3 ax=normalize(A-B);float k=clamp(dot(p-B,ax),0.,70.);float r=length(p-(B+ax*k));float bl=max(0.,dot(n,-ax)*.7+.3)*smoothstep(10.5,2.,r);
          float up=smoothstep(4.,24.,p.y);bl=max(bl,up*(.35+.65*max(0.,dot(n,-ax)*.5+.5)));bl=floor(bl*6.)/6.*.55+bl*.45;
          float fl=step(p.y,.35);vec3 q=c*.5+vec3(.95,.30,.07)*o*.62+vec3(.30,.48,.95)*bl*(.42+.5*up)*(1.-.55*fl);gl_FragColor=vec4(q,1.);
          #include <colorspace_fragment>
        }`,
    }),
    cave = new THREE.Mesh(g, rock);
  s.g.add(cave);
  // the floor he lies on
  const f = new THREE.PlaneGeometry(60, 60, 60, 60).rotateX(-Math.PI / 2),
    q = f.attributes.position;
  for (let i = 0; i < q.count; i++) q.setY(i, 0.22 * Math.sin(q.getX(i) * 1.3) * Math.sin(q.getZ(i) * 1.1 + 2) + 0.1 * Math.sin(q.getX(i) * 3.1 + q.getZ(i) * 2) - 0.1); // prettier-ignore
  s.g.add(new THREE.Mesh(f, rock));
  // loose stones near the eye
  const st1 = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: '#3a3444', flatShading: true }), 46), // prettier-ignore
    o = new THREE.Object3D();
  for (let i = 0; i < 46; i++) {
    const v = (n) => { const z = Math.sin(i * 91.7 + n * 37.1) * 4373.1; return z - Math.floor(z); }; // prettier-ignore
    const k = 0.05 + 0.32 * v(4) ** 3;
    o.position.set(-6 + 14 * v(1), k * 0.3, 5.5 - 9 * v(2));
    o.rotation.set(i, i * 2, 0);
    o.scale.set(k * 1.4, k * 0.8, k);
    o.updateMatrix();
    st1.setMatrixAt(i, o.matrix);
  }
  st1.frustumCulled = false;
  s.g.add(st1);
  // the light that comes down: a shaft one can see because of the dust in it
  const A = V(...a),
    B = V(...b),
    foot = V(1.4, 0, -7.5),
    beam = new THREE.CylinderGeometry(3.0, 3.2, B.distanceTo(foot), 40, 1, true),
    bm = new THREE.Mesh(
      beam,
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        uniforms: u,
        vertexShader:
          'varying vec3 n,e;varying vec2 w;void main(){w=uv;vec4 m=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);e=normalize(-m.xyz);gl_Position=projectionMatrix*m;}',
        fragmentShader: `varying vec3 n,e;varying vec2 w;uniform float t;void main(){float f=pow(abs(dot(normalize(n),normalize(e))),1.6);float s=.72+.28*sin(w.x*41.)*sin(w.x*17.+1.);gl_FragColor=vec4(vec3(.34,.52,.98)*f*s*smoothstep(.0,.35,w.y)*.55*(.45+.55*w.y),1.);
        #include <colorspace_fragment>
        }`,
      }),
    );
  bm.position.copy(B).lerp(foot, 0.5);
  bm.quaternion.setFromUnitVectors(V(0, 1, 0), B.clone().sub(foot).normalize());
  bm.renderOrder = 4;
  s.g.add(bm);
  // the nine round the edge, far above; what holds them comes down here
  const back = (i) =>
    V(-2.9 + (i % 3) * 0.85 - Math.floor(i / 3) * 0.25, 3.1 - Math.abs((i % 3) - 1) * 0.3, -5.6 - Math.floor(i / 3) * 1.3);
  for (let i = 0; i < 9; i++) {
    const t = -0.2 + (i / 8) * 3.5 + 0.12 * Math.sin(i * 2.7),
      x = b[0] - 1.2 + Math.cos(t) * 5.2,
      z = b[2] + 3 - Math.sin(t) * 6.5;
    s.tug(x, z, { y: 24.7, k: 1.25, ry: i * 1.3, ink: 0.03 });
    const P = [],
      e = back(i);
    for (let k = 0; k <= 12; k++) {
      const v = k / 12,
        p = V(x, 24.9, z).lerp(e, v),
        c = B.clone().lerp(A, Math.min(1, v * 1.25));
      p.lerp(c, 0.35 * Math.sin(v * Math.PI)); // they hang through the crack
      p.x += 0.35 * Math.sin(v * 8 + i * 2) * Math.sin(v * Math.PI);
      p.y -= 1.2 * Math.sin(v * Math.PI);
      P.push(p.toArray());
    }
    s.g.add(cord(P, 0.085, '#4f86d8', { ink: 0.012 }).root);
  }
  // roots
  const root = new THREE.MeshLambertMaterial({ color: '#2c2226' });
  for (let i = 0; i < 15; i++) {
    const v = (n) => { const z = Math.sin(i * 53.7 + n * 17.1) * 4373.1; return z - Math.floor(z); }; // prettier-ignore
    const x = -9 + 17 * v(1), z = 2 - 13 * v(2), L = 2.5 + 3.5 * v(3); // prettier-ignore
    const m = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 7 }, (_, k) => V(x + Math.sin(k * 1.2 + i) * 0.3 * k * 0.4, 11 - (L * k) / 6 - 0.4, z + Math.cos(k * 1.4 + i) * 0.2 * k * 0.4))), 26, 0.11, 6), // prettier-ignore
        root,
      ),
      p = m.geometry.attributes.position;
    // thinner toward the end
    for (let k = 0; k < p.count; k++) {
      const r = Math.floor(k / 7),
        w = 1 - (r / 26) * 0.93,
        c = m.geometry.parameters.path.getPointAt(r / 26);
      p.setXYZ(k, c.x + (p.getX(k) - c.x) * w, c.y + (p.getY(k) - c.y) * w, c.z + (p.getZ(k) - c.z) * w);
    }
    s.g.add(m);
  }
  s.lamp(O.value.x + 1.6, 0.5, O.value.z + 1.4, 15, '#ff6a24');
  s.over('m', ASLEEP, 1, 1);
  s.tick.push((q) => (u.t.value = q.life));
};
/** on his chest, the chin on the ground, one arm out in front: the face is what one sees first */
const ASLEEP = () => ({
  full: 1, y: 0.24, hp: [94, 0, 0], sp: [2, 0, 0], ch: [-6, 0, 0], nk: [-34, 8, 0], hd: [-36, 10, 16],
  aL: [-150, 0, -8], fL: [0, -64, 0], hL: [0, 0, 0], aR: [-168, 0, 20], fR: [0, 40, 0], hR: [0, 0, 0],
  tL: [-8, 0, 14], sL: [20, 0, 0], tR: [-40, 0, -24], sR: [70, 0, 0], kL: [60, 0, 0], kR: [60, 0, 0],
}); // prettier-ignore
// ================= 3: somebody's hands
const KNOT = {
  sky: ['#050816', '#0b1533', '#1c3560'],
  sun: [-0.16, 0.13, '#a9c2f0', 0.115],
  stars: 0,
  cloud: ['#16244a', 0.3],
  key: ['#a9c0ff', 1.6],
  hemi: ['#22305c', '#0a0c18', 0.5],
  fog: ['#142448', 12, 70],
  rim: '#cfe0ff',
  wx: 0,
  tufts: 0,
  off: [-3, 4, -4],
  aim: [0, 1.6, 0],
  reach: 1.2,
};
const untie = (s) => {
  s.wind = 0;
  s.g.add(solidPole(0.09, 0));
  stars(s, 160);
  const C = 1.63,
    T = [];
  // the hair of the banner: it comes down along the pole, is bound at the cord, and hangs open under it
  for (let i = 0; i < 84; i++) {
    const a = i * 2.39996,
      q = 0.6 + 0.4 * Math.sqrt((i % 21) / 21),
      P = [];
    for (let k = 0; k <= 16; k++) {
      const y = C + 0.36 - k * 0.055,
        d = y - C,
        R = 0.0385 + 0.014 * THREE.MathUtils.smoothstep(d, 0.06, 0.3) + 0.026 * THREE.MathUtils.smoothstep(-d, 0.05, 0.4),
        b = a + 0.12 * Math.sin(k * 0.9 + i);
      P.push(V(0.09 + Math.cos(b) * R * q, y, Math.sin(b) * R * q));
    }
    const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 34, 0.0031, 5);
    g.deleteAttribute('uv');
    T.push(g);
  }
  ['#dfe4f2', '#c3cbe2', '#f3f5fb'].forEach((c, n) =>
    s.g.add(stuffed(mergeGeometries(T.filter((_, i) => i % 3 === n)), c, 'none', 0.0006)),
  );
  // the cord: three turns still lie round it, two are open
  const turn = (y, r, a0, a1, dy = 0, off = 0) =>
    Array.from({ length: 12 }, (_, i) => {
      const a = a0 + ((a1 - a0) * i) / 11;
      return [0.09 + Math.cos(a) * (r + off * Math.max(0, -Math.cos(a))), y + (dy * i) / 11, Math.sin(a) * (r + off * 0.4)];
    });
  const col = '#2f6fc4';
  for (const c of [
    cord(turn(C + 0.045, 0.049, 0, 6.6, 0.006), 0.0062, col),
    cord(turn(C + 0.028, 0.05, 1, 7.6, 0.004), 0.0062, col),
    cord(
      [
        ...turn(C + 0.008, 0.054, 0.4, 5.2, -0.016, 0.03),
        [0.13, C - 0.03, -0.03],
        [0.165, C - 0.03, 0.05],
        [0.16, C - 0.055, 0.085],
        [0.155, C - 0.075, 0.09],
        [0.17, C - 0.16, 0.07],
        [0.15, C - 0.25, 0.075],
        [0.17, C - 0.36, 0.06],
      ],
      0.0062,
      col,
    ),
    cord(
      [
        [0.05, C + 0.02, 0.05],
        [0.0, C - 0.005, 0.075],
        [-0.02, C - 0.06, 0.08],
        [0.02, C - 0.1, 0.085],
        [0.07, C - 0.07, 0.08],
        [0.06, C - 0.02, 0.07],
        [0.02, C - 0.03, 0.09],
        [0.0, C - 0.13, 0.085],
        [0.02, C - 0.24, 0.08],
        [-0.005, C - 0.34, 0.075],
      ],
      0.0062,
      col,
    ),
  ])
    s.g.add(c.root);
  const pinch = [-0.165, C + 0.035, 0.06];
  const a = hand({ kind: 'none', color: '#5c5260', sleeve: '#12141e' }).hold(pinch, [0.75, 0.25, 0.1], [-0.35, 0.85, 0.35]);
  const b = hand({ kind: 'none', color: '#5c5260', sleeve: '#12141e', left: 1 }).hold(
    [0.158, C - 0.068, 0.088],
    [-0.8, 0.35, -0.1],
    [0.4, 0.75, 0.5],
  );
  s.g.add(a.root, b.root);
  s.g.add(
    MAKE.line(
      [
        [0.05, C + 0.02, 0.045],
        [-0.02, C + 0.03, 0.055],
        [-0.1, C + 0.042, 0.06],
        pinch,
        [-0.185, C - 0.01, 0.062],
        [-0.2, C - 0.09, 0.06],
        [-0.185, C - 0.19, 0.055],
        [-0.21, C - 0.3, 0.05],
      ],
      '#f4f6ff',
      0.0013,
    ),
  );
};
const solidPole = (x, z) => {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 4, 20), new THREE.MeshLambertMaterial({ color: '#5a3422' }));
  m.position.set(x, 2, z);
  return m;
};
// ================= 6 and 7: the hill in the snow
const COLD = {
  sky: ['#8fa9c0', '#c2d0da', '#eef1f0'],
  sun: [-1.3, 0.3, '#ffffff', 0],
  cloud: ['#dbe3e8', 0.8],
  key: ['#fdf6ea', 2.0],
  hemi: ['#d3e0ee', '#8794ac', 1.5],
  fog: ['#dfe7ec', 14, 150],
  rim: '#ffffff',
  wx: 0.5,
  tufts: 0,
};
const SNOW = {
  grass: '#e6edf3',
  patch: '#d2dee9',
  earth: '#c0cedb',
  shade: '#8ea6c4',
  forest: '#4a5c6c',
  cloud: 0.1,
  blade: ['#9a947c', '#d9cfae'],
  plume: '#efe9da',
};
const HILL = {
  ...CAMP,
  level: -99,
  tracks: [
    [
      [0, 30],
      [0, 31],
    ],
  ],
  yards: [],
  worn: () => 0,
};
const snowy = (s, o = {}) => steppe(s, { land: HILL, sun: [-0.62, 0.55, 0.42], reach: 7, aim: [0, 0, 0], pal: SNOW, ...o });
/** loose snow thrown up along a path */
const spray = (S, path, wide, o = {}) =>
  S.put(plume({ alpha: 0.95, long: 6, color: ['#ffffff', '#b7cbe0'], rough: 1.25, n: 60, ...o, path, wide }));
/** nobody blinks in a still */
const awake = (s) => Object.values(s.a).forEach((a) => (a.bl = 1e4));
/** the pole stands that much deeper in the ground: it is back where it belongs */
const sunk = (s, k, d) => {
  const a = s.a[k],
    was = a.rig,
    q = V(),
    p = V();
  a.rig = (b, dt) => {
    was(b, dt);
    b.root.updateWorldMatrix(true, true);
    const w = b.bones.pole;
    p.copy(b.at('blade1', q)).sub(b.at('butt', V())).normalize().multiplyScalar(-d);
    w.getWorldPosition(q).add(p);
    w.position.copy(w.parent.worldToLocal(q));
  };
};
/** an open mouth over the painted one: the dark, what burns in it, and more teeth than before. n: which head */
const maw = (s, k, open = 1, n = 0) => {
  const a = s.a[k],
    sk = a.look.skeleton,
    i = sk.bones.findIndex((b) => b.name === (n < 0 ? 'dyn_hR_0' : n > 0 ? 'dyn_hL_0' : 'head')),
    size = n ? 0.7 : 1,
    g = new THREE.Group(),
    flat = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, fog: false, ...o }),
    hole = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16).scale(0.058, 0.07 * open, 0.03), flat('#0a0306')),
    fire = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14).scale(0.05, 0.052 * open, 0.028), flat('#a8300c')),
    core = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14).scale(0.036, 0.03 * open, 0.028), flat('#ff8a2a')),
    lip = new THREE.Mesh(new THREE.TorusGeometry(1, 0.16, 8, 30).scale(0.06, 0.073 * open, 0.05), flat('#2a0e12'));
  fire.position.set(0, -0.012 * open, 0.008);
  core.position.set(0, -0.026 * open, 0.0125);
  g.add(hole, fire, core, lip);
  for (let j = 0; j < 14; j++) {
    const up = j < 7,
      u = ((j % 7) - 3) / 3.4,
      L = (j % 7 === 1 || j % 7 === 5 ? 0.05 : 0.03) * (up ? 1 : 0.85),
      t = new THREE.Mesh(new THREE.ConeGeometry(0.0085, L, 6).translate(0, -L / 2, 0), flat('#d9b98a'));
    t.position.set(u * 0.054, (up ? 1 : -1) * 0.068 * open * Math.sqrt(1 - u * u * 0.9), 0.026);
    t.rotation.z = up ? 0 : Math.PI;
    g.add(t);
  }
  g.scale.setScalar(size);
  g.position.set(0, n ? 1.77 : 1.782, n ? 0.16 : 0.182);
  if (n) g.position.x = n * 0.29;
  const h = new THREE.Group();
  h.matrixAutoUpdate = false;
  h.matrix.copy(sk.boneInverses[i]);
  h.add(g);
  sk.bones[i].add(h);
  (s.undo ??= []).push(() => h.removeFromParent());
  return g;
};
/** a mouth that is shut, over the painted teeth: he sleeps */
const shut = (s, k) => {
  const sk = s.a[k].look.skeleton,
    i = sk.bones.findIndex((b) => b.name === 'head'),
    h = new THREE.Group(),
    lip = stuffed(new THREE.SphereGeometry(1, 24, 16).scale(0.058, 0.032, 0.026), '#3a2028', 'hide', 0.0018),
    line = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-0.05, -0.012, 0.018), V(-0.025, 0.002, 0.0275), V(0, 0.005, 0.029), V(0.025, 0.002, 0.0275), V(0.05, -0.012, 0.018)]), 20, 0.0022, 6), // prettier-ignore
      new THREE.MeshBasicMaterial({ color: '#0d0508' }),
    );
  lip.add(line);
  lip.position.set(0, 1.782, 0.176);
  h.matrixAutoUpdate = false;
  h.matrix.copy(sk.boneInverses[i]);
  h.add(lip);
  sk.bones[i].add(h);
  (s.undo ??= []).push(() => h.removeFromParent());
};
/** the two small heads of somebody who lies on his chest */
const lookUp = (s, k, v) => {
  const a = s.a[k],
    q = new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), v);
  const was = a.rig;
  a.rig = (b, dt) => {
    was(b, dt);
    a.heads = { hL: q, hR: q };
  };
  (s.undo ??= []).push(() => (a.heads = null));
};
/** eyes that can be seen from the other side of a valley */
const eyes = (s, k, at = 1) => {
  const a = s.a[k],
    sk = a.look.skeleton,
    i = sk.bones.findIndex((b) => b.name === 'head'),
    h = new THREE.Group();
  h.matrixAutoUpdate = false;
  h.matrix.copy(sk.boneInverses[i]);
  for (const x of [-1, 1]) {
    const e = new THREE.Mesh(
      new THREE.SphereGeometry(1, 14, 10).scale(0.027, 0.0135, 0.01),
      new THREE.MeshBasicMaterial({ color: '#ffb42e', fog: false }),
    );
    e.position.set(x * 0.041, 1.868, 0.163);
    e.rotation.z = x * 0.28;
    h.add(e);
  }
  h.visible = !!at;
  sk.bones[i].add(h);
  (s.undo ??= []).push(() => h.removeFromParent());
};
/** a finer line round somebody who is very near */
const thin = (s, k, w) => {
  const u = s.a[k].look.ink.userData.w,
    was = u.value;
  u.value = w;
  (s.undo ??= []).push(() => (u.value = was));
};
const lathing = (pts, color, kind = 'cloth') => {
  const g = new THREE.LatheGeometry(
    pts.map((p) => new THREE.Vector2(...p)),
    26,
  ).rotateX(Math.PI / 2);
  return stuffed(g, color, kind);
};
const tieing = (s) => {
  const a = s.a.me,
    b = a.at('butt', V()),
    ax = a.at('blade1', V()).sub(b).normalize(),
    mid = b.addScaledVector(ax, 3.05),
    u = a.at('eye0', V()).sub(mid),
    v = a.at('eye1', V()).sub(mid);
  const ring = Array.from({ length: 9 }, (_, i) =>
    mid
      .clone()
      .addScaledVector(u, Math.cos((i / 9) * 6.283))
      .addScaledVector(v, Math.sin((i / 9) * 6.283)),
  ).sort((p, q) => q.z - p.z);
  // four that are back already
  const L = [];
  [2, 4, 5, 8].forEach((n, j) => {
    for (let i = 0; i < 26; i++) {
      const k = i * 2.4,
        r = 0.013 * Math.sqrt(i / 26);
      L.push({
        at: (o) => o.set(ring[n].x + Math.cos(k) * r, ring[n].y - 0.01, ring[n].z + Math.sin(k) * r),
        len: 0.66 + 0.012 * ((i * 7) % 9),
        wide: 0.0042,
        seed: i * 1.7 + j,
        out: 0.02 * Math.cos(k),
      });
    }
  });
  const H = hair(L, '#f1ece2', (D) => (D.set(1, 0, 0), 0), 0.0007);
  s.g.add(H.m);
  s.tick.push((q) => H.step(q.life, 0, q.view));
  H.step(0, 0, s.view);
  // and the fifth: through the ring, and both ends in her fingers
  const o = ring[0],
    p = [o.x - 0.085, o.y - 0.13, o.z + 0.035],
    q = [o.x + 0.1, o.y - 0.17, o.z + 0.04],
    SK = { color: '#b9805a', sleeve: 0 };
  const A = hand(SK).hold(p, [0.8, 0.35, -0.25], [-0.3, 0.8, 0.5]),
    B = hand({ ...SK, left: 1 }).hold(q, [-0.8, 0.3, -0.2], [0.35, 0.8, 0.45]);
  // her sleeves, both of them: the brown of her coat, turned back once, with the white edge
  for (const q of [A, B])
    q.root.add(
      lathing([[0.036, 0.002], [0.05, 0.004], [0.054, -0.012], [0.052, -0.03], [0.04, -0.03]], '#efe7d8', 'fur'), // prettier-ignore
      lathing([[0.05, -0.024], [0.064, -0.028], [0.07, -0.1], [0.06, -0.1]], '#5d4c41'), // prettier-ignore
      lathing([[0.06, -0.095], [0.073, -0.098], [0.0745, -0.112], [0.062, -0.112]], '#efe7d8', 'fur'), // prettier-ignore
      lathing([[0.058, -0.105], [0.07, -0.108], [0.09, -0.5], [0.08, -0.5]], '#5d4c41'), // prettier-ignore
    );
  s.g.add(A.root, B.root);
  s.g.add(
    MAKE.line(
      [
        [p[0] - 0.02, p[1] - 0.34, p[2] + 0.01],
        [p[0] + 0.02, p[1] - 0.2, p[2] + 0.015],
        [p[0] - 0.012, p[1] - 0.08, p[2] + 0.012],
        p,
        [o.x - 0.03, o.y - 0.045, o.z + 0.02],
        [o.x - 0.004, o.y - 0.012, o.z + 0.016],
        [o.x + 0.006, o.y - 0.012, o.z - 0.012],
        [o.x + 0.03, o.y - 0.055, o.z + 0.02],
        q,
        [q[0] + 0.005, q[1] - 0.09, q[2] + 0.012],
        [q[0] - 0.03, q[1] - 0.22, q[2] + 0.01],
        [q[0] + 0.0, q[1] - 0.34, q[2] + 0.01],
      ],
      '#ffffff',
      0.0017,
    ),
  );
};
// ================= 8: from the left the wind is back, on the right it is still night
const TURN = {
  sky: ['#6a7694', '#efc9b8', '#fffaf2'],
  sun: [-1.5, 0.5, '#ffffff', 0.0],
  cloud: ['#b0635a', 0.4],
  key: ['#fff2e0', 2.9],
  hemi: ['#f0b8a4', '#4a1c22', 1.1],
  fog: ['#f3cdb9', 12, 110],
  rim: '#fff4e4',
  wx: 0,
  tufts: 0,
};
/** all nine tufts, and more hair in them than anybody can count: it stands in the wind of its own banner */
const full = (s, k, n = 99) => {
  const a = s.a[k],
    P = Array.from({ length: 5 }, () => V()),
    L = Array.from({ length: n }, (_, i) => {
      const t = (Math.floor(i / (n / 9)) / 9) * 6.283 + ((i * 7) % 11) * 0.02;
      return {
        at: (v) => v.copy(P[0]).addScaledVector(P[1], Math.cos(t) * 0.97).addScaledVector(P[2], Math.sin(t) * 0.97), // prettier-ignore
        len: 1.05 + 0.5 * (((i * 37) % 17) / 17),
        wide: 0.036,
        seed: i * 1.37,
        out: 0.2,
        q: (((i * 53) % 29) / 29 - 0.5) * 1.5,
        z: (((i * 31) % 23) / 23 - 0.5) * 1.3,
      };
    }),
    H = hair(L, '#fbf6ee', (D, w, l) => (D.set(1, 0.12 + l.q * 0.55, l.z * 0.5).normalize(), 1.02), 0.0034);
  H.m.material.emissive.set('#4a4642');
  s.g.add(H.m);
  s.tick.push((q) => {
    a.at('butt', P[3]);
    a.at('blade1', P[4]).sub(P[3]).normalize();
    P[0].copy(P[3]).addScaledVector(P[4], 3.05 * a.root.scale.y);
    s.disc.copy(P[0]); // all of the wind begins here
    a.at('eye0', P[1]).sub(P[0]);
    a.at('eye1', P[2]).sub(P[0]);
    H.step(q.life, 1, q.view);
  });
};
const blow = (s) => {
  s.wind = 1;
  const S = steppe(s, {
      land: HILL,
      sun: [-0.75, 0.45, 0.5],
      reach: 12,
      aim: [1, 2, -1],
      pal: { grass: '#b98468', patch: '#9a614c', earth: '#c8977a', shade: '#6a3638', rock: '#8a5a50', forest: '#4a2428', cloud: 0.2, blade: ['#6a3a2e', '#e0b088'], plume: '#fff6ec' }, // prettier-ignore
    }),
    h = S.h,
    from = s.disc.toArray();
  S.grass({ from: [-2.6, 8.4], to: [0.8, 0], wide: 0.75, plumes: 1100, n: 18000, burst: [from[0], from[2], 1.3], more: 0.12, first: 4.4 });
  const ray = (to, wide, seed, o = {}) =>
    S.put(
      plume({
        alpha: 0.96,
        long: 3.4,
        speed: 3,
        color: ['#ffffff', '#ecd9d2'],
        n: 60,
        seed,
        ...o,
        path: (k, t, _, p) =>
          p.set(
            s.disc.x + (to[0] - s.disc.x) * k,
            s.disc.y + (to[1] - s.disc.y) * k + 0.4 * Math.sin(k * 5 + seed) * k,
            s.disc.z + (to[2] - s.disc.z) * k,
          ),
        wide: (k) => 0.12 + wide * k ** 0.8,
      }),
    );
  // at him, and along the ground
  ray([15, 5.0, -5], 1.3, 1);
  ray([11, 0.7, 1.5], 0.55, 15);
  ray([-13, 6.5, -9], 0.9, 12);
  ray([-12, 2.0, -5], 0.7, 18);
  // the clouds far behind are torn open, away from the same point
  const eye = V(-3.6, 0.75, 6.6),
    far = (x, y) =>
      eye.clone().add(
        V(from[0] + x, from[1] + y, from[2])
          .sub(eye)
          .multiplyScalar(7.5),
      );
  [0.35, 0.62, 0.95, 1.2, 1.52, 1.9, 2.2, 2.62].forEach((a, i) => {
    const A = far(Math.cos(a) * (1.5 + (i % 3) * 0.5), Math.sin(a) * (1.5 + (i % 3) * 0.5)),
      B = far(Math.cos(a) * 7.5, Math.sin(a) * 7.5);
    S.put(
      plume({
        alpha: 0.7,
        long: 2.6,
        speed: 1,
        rough: 1.3,
        color: ['#fff6ee', '#c9b2bc'],
        n: 50,
        seed: 30 + i * 3,
        path: (k, t, _, p) => p.copy(A).lerp(B, k),
        wide: (k) => 0.3 + (2.4 + (i % 3)) * k,
      }),
    );
  });
  // what he was made of comes off him, away from her
  for (const [x, y, z, k, sd] of [
    [7, 8.5, -9, 9, 9],
    [6, 4, -9, 12, 13],
    [6, 1.6, -8, 12, 17],
  ])
    S.put(
      plume({
        alpha: 0.95,
        long: 5,
        speed: 2,
        color: ['#8a5a5e', '#3e2230'],
        seed: sd,
        path: (a, t, w, p) => p.set(x + a * k, y + a * 3.5, z - a * 2),
        wide: (a) => 0.9 + 2.6 * a,
      }),
    );
  bits(s, 150, '#ffffff', (a, b, c, p) => p.set(from[0] + 0.5 + a * 7, from[1] + (b - 0.42) * 7 * a, from[2] - 0.5 - a * 3 + c), 0.05);
  bits(s, 60, '#3a1a26', (a, b, c, p) => p.set(4 + a * 7, 2 + b * 7, -3 - c * 2), 0.16);
};
/** she strikes with the iron on the butt: the pole the other way round in her hands, `out` metres further along */
const turned = (s, k, out) => {
  const a = s.a[k],
    was = a.rig,
    c = V(),
    d = V(),
    M = new THREE.Matrix4(),
    T = new THREE.Matrix4();
  a.rig = (b, dt) => {
    was(b, dt);
    b.root.updateWorldMatrix(true, true);
    const w = b.bones.pole;
    d.copy(b.at('blade1', V())).sub(b.at('butt', c)).normalize();
    c.copy(b.at('handL', V())).add(b.at('handR', V())).multiplyScalar(0.5);
    const up = V(0, 1, 0).addScaledVector(d, -d.y).normalize();
    M.makeTranslation(c.x + d.x * out, c.y + d.y * out, c.z + d.z * out)
      .multiply(T.makeRotationAxis(up, Math.PI))
      .multiply(new THREE.Matrix4().makeTranslation(-c.x, -c.y, -c.z))
      .multiply(w.matrixWorld);
    T.copy(w.parent.matrixWorld).invert().multiply(M).decompose(w.position, w.quaternion, w.scale);
  };
};
/** thrown back: the chest opens, the head goes last, one foot is off the ground */
const FLUNG = () => ({
  full: 1, y: 1.0, hp: [-10, 0, -8], sp: [-12, 8, 0], ch: [-10, 8, 0], nk: [-8, -10, 6], hd: [-12, -14, 0],
  aL: [20, 0, 42], fL: [10, -20, 24], hL: [20, 0, 0], aR: [26, 0, -46], fR: [6, 26, -20], hR: [20, 0, 0],
  tL: [-46, 0, 10], sL: [40, 0, 0], tR: [6, 0, -16], sR: [44, 0, 0], kL: [10, 0, 0], kR: [20, 0, 0],
}); // prettier-ignore
/** hit in the middle: the back goes away, and the head, the arms and the legs have not heard of it yet */
const FOLDED = () => ({
  full: 1, y: 1.15, hp: [34, 0, 6], sp: [30, 0, 0], ch: [26, 0, 0], nk: [-4, 0, 0], hd: [-26, 0, 8],
  aL: [-128, 0, -44], aR: [-108, 0, 40], fL: [0, -10, 0], fR: [0, 16, 0], hL: [0, 0, 0], hR: [0, 0, 0],
  tL: [-128, 0, 10], tR: [-104, 0, -8], sL: [30, 0, 0], sR: [20, 0, 0], kL: [26, 0, 0], kR: [30, 0, 0],
}); // prettier-ignore
/** what flies off: at(a, b, c, p) puts one of n crumbs somewhere, a, b and c are 0 to 1 */
const bits = (s, n, color, at, size) => {
  const R = (i) => {
      const v = Math.sin(i * 91.7) * 4373.1;
      return v - Math.floor(v);
    },
    m = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color }), n),
    q = new THREE.Object3D();
  for (let i = 0; i < n; i++) {
    at(R(i) ** 0.8, R(i + 400), R(i + 900), q.position);
    q.rotation.set(i, i * 2, 0);
    const k = size * (0.25 + R(i + 77) ** 3);
    q.scale.set(k * 1.7, k, k);
    q.updateMatrix();
    m.setMatrixAt(i, q.matrix);
  }
  m.frustumCulled = false;
  s.g.add(m);
};
const COUNTRY = { set: 'orkhon', time: 'clear', hide: 'all', cast: {} };
export const SHOTS = {
  p1: {
    grade: { sat: 1.06, con: 1.03, edge: 0.12, up: 0.012 },
    cut: () => ({ ...COUNTRY, look: MORNING, build: (s) => camp(s, 'alive'), cam: EYE }),
  },
  p4: {
    grade: { sat: 0.3, con: 1.02, lo: '#0c1014', hi: '#eef2f2', edge: 0.16 },
    bloom: 0,
    cut: () => ({ ...COUNTRY, look: DEAD, build: (s) => camp(s, 'dead'), cam: EYE }),
  },
  p9: {
    grade: { sat: 1.06, con: 1.03, edge: 0.12, up: 0.012 },
    cut: () => ({
      ...COUNTRY,
      look: MORNING,
      cast: {
        me: {
          id: 'suren',
          talks: false,
          x: -1.33,
          z: 3.72,
          y: CAMP.h(-1.33, 3.72),
          yaw: 0.35,
          do: 'stand',
          tie: 9,
          wind: 1.7,
          gaze: [-1.0, 1.2, 3.4],
        },
      },
      build(s) {
        camp(s, 'back');
        thin(s, 'me', 0.0036);
        sunk(s, 'me', 0.42);
        awake(s);
        s.over('me', () => ({ aL: [-52, 0, -26], fL: [0, -62, 0], hL: [0, 0, 0], nk: [8, 6, 0], hd: [6, 6, 0] }), 1, 1);
        // what is left of the knot: a blue cord in her hand
        const c = cord(
            [
              [0, 0.05, 0.05],
              [0.02, 0.02, 0.09],
              [0.05, -0.08, 0.08],
              [0.02, -0.2, 0.05],
              [0.07, -0.33, 0.06],
              [0.05, -0.46, 0.04],
            ],
            0.011,
            '#2f74c4',
            { ink: 0.003 },
          ),
          d = cord(
            [
              [0, 0.05, 0.05],
              [-0.03, 0.0, 0.09],
              [-0.05, -0.1, 0.07],
              [-0.02, -0.22, 0.06],
              [-0.06, -0.31, 0.05],
            ],
            0.011,
            '#2f74c4',
            { ink: 0.003 },
          );
        s.give('me', 'handL', c.root);
        s.give('me', 'handL', d.root);
      },
      cam: EYE,
    }),
  },
  // ================= 2: under the ground, with him
  p2: {
    grade: { sat: 1.04, con: 1.06, edge: 0.34 },
    bloom: 0.2,
    cut: () => ({
      set: 'altai',
      time: 'night',
      hide: 'all',
      look: { ...DEEP, off: [6, 22, -18], aim: [0, 2, -6], reach: 14 },
      cast: { m: { id: 'mangas', x: -3.4, z: -9.4, y: 0, yaw: 0.22, size: 7.5, do: 'idle', rate: 0, mood: 'blink', wind: 0 } },
      build(s) {
        under(s);
        thin(s, 'm', 0.0028);
        shut(s, 'm');
        lookUp(s, 'm', -1.05);
        // his breath goes over the ground
        breath(s, 0.5, 6);
      },
      cam: { p: [1.9, 0.62, 5.2], t: [0.7, 3.1, -6], fov: 56, roll: 0.02 },
    }),
  },
  // ================= 3: the knot
  p3: {
    grade: { sat: 1, con: 1.08, edge: 0.35 },
    bloom: 0.1,
    dof: { at: 0.86, k: 0.5, max: 0.02 },
    cut: () => ({
      set: 'altai',
      time: 'night',
      hide: 'all',
      look: { ...KNOT },
      cast: {},
      build(s) {
        untie(s);
      },
      cam: { p: [-0.05, 1.5, 0.86], t: [-0.02, 1.62, 0], fov: 32 },
    }),
  },
  // ================= 6: she
  p6: {
    grade: { sat: 0.86, con: 1.06, edge: 0.18, lo: '#060a12' },
    bloom: 0.08,
    dof: { at: 1.12, k: 0.6, max: 0.015, free: 0.14 },
    cut: () => ({
      set: 'altai',
      time: 'morning',
      hide: 'all',
      look: COLD,
      cast: { me: { id: 'suren', talks: false, x: 0, z: 0, yaw: -0.28, do: 'stand', tie: 0, wind: 0, gaze: [0.3, 1.68, 3] } },
      build(s) {
        s.wind = 0;
        const S = snowy(s);
        s.a.me.py = S.h(0, 0);
        thin(s, 'me', 0.0028);
        awake(s);
        for (const [x, z, k] of [
          [1.5, -2.2, 1],
          [3.1, -4.6, 1],
          [2.4, -7.5, 1.05],
          [-2.2, -5.2, 1],
          [-3.9, -3.4, 1],
          [-1.3, -9, 1],
          [5.6, -8.8, 1],
          [-5.8, -9.5, 1],
        ])
          s.tug(x, z, { y: S.h(x, z), k, ry: x * 2 });
        s.over('me', () => ({ nk: [2, 0, 0], hd: [3, 0, 0] }), 1, 1);
      },
      late(s) {
        if (s.kn) return;
        const a = s.a.me,
          b = a.at('butt', V()),
          t = a.at('blade1', V()),
          y = a.at('mouth', V()).y - 0.17,
          k = (y - b.y) / (t.y - b.y),
          x = b.x + (t.x - b.x) * k,
          z = b.z + (t.z - b.z) * k,
          col = '#2f6fc4';
        s.kn = 1;
        const turn = (Y, r, a0, a1, dy, off = 0) =>
          Array.from({ length: 12 }, (_, i) => {
            const q = a0 + ((a1 - a0) * i) / 11;
            return [x + Math.cos(q) * (r + off * Math.max(0, Math.cos(q))), Y + (dy * i) / 11, z + Math.sin(q) * (r + off * 0.3)];
          });
        for (const c of [
          cord(turn(y, 0.036, 0, 7, 0.01), 0.0065, col),
          cord(turn(y - 0.02, 0.037, 1, 8, 0.005), 0.0065, col),
          cord(
            [
              ...turn(y - 0.045, 0.042, 2, 7.4, -0.02, 0.05),
              [x + 0.05, y - 0.13, z + 0.05],
              [x + 0.07, y - 0.25, z + 0.05],
              [x + 0.045, y - 0.38, z + 0.05],
            ],
            0.0065,
            col,
          ),
          cord(
            [
              [x - 0.03, y - 0.03, z + 0.03],
              [x - 0.07, y - 0.08, z + 0.06],
              [x - 0.045, y - 0.18, z + 0.06],
              [x - 0.08, y - 0.3, z + 0.05],
            ],
            0.0065,
            col,
          ),
        ])
          s.g.add(c.root);
      },
      cam: {
        p: (k, o, s) => (s.a.me.at('mouth', o), o.set(o.x + 0.02, o.y - 0.05, o.z + 1.12)),
        t: (k, o, s) => (s.a.me.at('mouth', o), o.set(o.x - 0.17, o.y - 0.02, o.z)),
        fov: 34,
      },
    }),
  },
  // ================= 7: a fight for every hair
  p7: {
    grade: { sat: 1.02, con: 1.07, edge: 0.16 },
    bloom: 0.08,
    cut: () => ({
      set: 'altai',
      time: 'morning',
      hide: 'all',
      look: { ...COLD, sky: ['#7f9fbe', '#b9cbd9', '#eef1f0'] },
      cast: {
        me: { id: 'suren', talks: false, x: -1.1, z: 0, yaw: Math.PI / 2 - 0.15, do: 'hp', tt: 15, rate: 0, tie: 4, wind: 9 },
        o: {
          id: 'tomor',
          talks: false,
          x: 1.05,
          z: 0.05,
          y: 0.3,
          yaw: -Math.PI / 2 + 0.2,
          do: 'idle',
          tt: 7,
          rate: 0,
          wind: 160,
          mood: 'shout',
        },
      },
      build(s) {
        s.wind = 0;
        const S = snowy(s, { sun: [-0.7, 0.5, 0.3] }),
          h = S.h;
        s.a.me.py = h(-1.1, 0);
        s.a.o.py = h(-1.1, 0) + 0.1;
        s.over('o', FOLDED, 1, 1);
        turned(s, 'me', 0.62);
        // the iron is in the middle of his chest, wherever her hands have it
        s.tick.push(() => {
          const b = s.a.me.at('butt', V()),
            c = s.a.o.at('chest', V());
          s.a.o.px += b.x + 0.04 - c.x;
          s.a.o.py += b.y + 0.1 - c.y;
          s.a.o.pz += b.z - c.z;
        });
        awake(s);
        spray(
          S,
          (a, t, w, p) => p.set(-0.9 + a * 4.2, h(0, 0) + 0.1 + 1.35 * a ** 0.7 + 0.2 * Math.sin(a * 9), -0.8 - a * 0.8),
          (a) => 0.14 + 0.8 * a,
          { seed: 2 },
        );
        bits(
          s,
          130,
          '#ffffff',
          (a, b, c, p) => p.set(-0.6 + a * 3.6, h(0, 0) + 0.05 + b * 1.7 * Math.sin(Math.min(1, a * 1.25) * 2.7), 0.7 - 2.2 * c),
          0.03,
        );
        spray(
          S,
          (a, t, w, p) => p.set(-0.65 + a * 3.2, h(0, 0) + 0.02 + 0.3 * a, 0.9 + a * 0.5),
          (a) => 0.05 + 0.16 * a,
          { seed: 8 },
        );
        spray(
          S,
          (a, t, w, p) => p.set(-1.2 - a * 2.4, h(0, 0) + 0.05 + 1.0 * a, 0.35 + a * 0.6),
          (a) => 0.1 + 0.5 * a,
          { seed: 5 },
        );
      },
      cam: { p: [0.85, 0.34, 2.85], t: [0.36, 1.1, 0], fov: 52, roll: -0.16 },
    }),
  },
  p7b: {
    grade: { sat: 0.95, con: 1.05, edge: 0.2 },
    bloom: 0.08,
    dof: { at: 0.8, k: 0.45, max: 0.018, free: 0.1 },
    cut: () => ({
      set: 'altai',
      time: 'morning',
      hide: 'all',
      look: COLD,
      cast: { me: { id: 'suren', talks: false, x: 0.66, z: 0, yaw: 0, do: 'stand', tie: 0, wind: 0 } },
      build(s) {
        s.wind = 0;
        const S = snowy(s);
        s.a.me.py = S.h(0.66, 0);
        thin(s, 'me', 0.0022);
      },
      late(s) {
        if (!s.kn) {
          s.kn = 1;
          tieing(s);
        }
      },
      cam: {
        p: (k, o, s) => (s.a.me.at('blade0', o), o.set(o.x - 0.1, o.y + 0.02, o.z + 1.0)),
        t: (k, o, s) => (s.a.me.at('blade0', o), (o.y -= 0.16), o),
        fov: 34,
      },
    }),
  },
  // ================= 8: the blow
  p8: {
    grade: { sat: 1.02, con: 1.08, edge: 0.14, lo: '#0a0408' },
    bloom: 0.12,
    cut: () => ({
      ...COUNTRY,
      look: TURN,
      cast: {
        me: { id: 'suren', talks: false, x: -3.1, z: 2.1, y: 0.9, yaw: Math.PI / 2 + 0.25, do: 'jp', tt: 9, rate: 0, tie: 9, wind: 6 },
        m: {
          id: 'mangas',
          tint: '#fffffd',
          x: 4.9,
          z: -4.4,
          y: -8.7,
          yaw: -0.62,
          size: 10.6,
          do: 'idle',
          tt: 9,
          rate: 0,
          wind: 14,
          mood: 'pain',
        },
      },
      build(s) {
        s.disc = V(-0.9, 2.5, 1.5);
        blow(s);
        awake(s);
        full(s, 'me');
        maw(s, 'm', 1.25);
        s.over('m', FLUNG, 1, 1);
        s.a.me.root.rotation.z = 0.12;
        s.undo.push((q) => (q.a.me.root.rotation.z = 0));
      },
      cam: { p: [-3.6, 0.75, 6.6], t: [0.6, 3.0, 0], fov: 52, roll: 0.1 },
    }),
  },
  // ================= 5: it wakes
  p5: {
    grade: { sat: 0.95, con: 1.05, edge: 0.18, lo: '#080204', hi: '#ffe6d2' },
    bloom: 0.22,
    cut: () => ({
      ...COUNTRY,
      look: RED,
      cast: { m: { id: 'mangas', tint: '#fffffe', x: 14, z: -62, y: -15, yaw: -0.12, size: 23, do: 's1', tt: 24, rate: 0, wind: 0 } },
      build(s) {
        night(s);
        matt(s.a.m, 0.14);
        awake(s);
        maw(s, 'm', 1.15);
        eyes(s, 'm');
        // one hand up against the sky, the other one on somebody's roof; and it is looking at us
        s.over(
          'm',
          () => ({
            aR: [-20, 0, -86],
            fR: [-30, 34, 0],
            hR: [-20, 0, 0],
            aL: [-14, 0, -6],
            fL: [-10, 0, 0],
            ch: [2, -4, 0],
            nk: [-4, 6, 0],
            hd: [-2, 4, 6],
          }),
          1,
          1,
        );
      },
      cam: { p: [-0.6, 0.85, 7.6], t: [1.0, 2.6, -4], fov: 48, roll: 0.03 },
    }),
  },
};
