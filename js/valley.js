// One camp in one valley, in the pictures of the story that are about the whole country and not about one person: the prologue, before and
// after the wind is taken, and the last pictures, when it comes back. Always the same place, so that one sees what has changed.
// Everything stands on the ground of js/steppe.js and reads the one s.wind. `lite` is what a phone gets.
import * as THREE from 'three';
import { span } from './cine.js';
import { dye } from './people.js';
import {
  CAMP,
  banners,
  birds,
  cart,
  churn,
  dog,
  fuel,
  handOf,
  herd,
  khadag,
  land,
  pail,
  plume,
  prepare,
  smoke,
  steppe,
  washing,
} from './steppe.js';
const V = (...a) => new THREE.Vector3(...a);
const VALLEY = {
  ...CAMP,
  yards: [
    [7.4, -10.5, 4.3],
    [-9.6, -13.5, 4.0],
    [4.4, -4.6, 2.0],
  ],
  /** the hill of the nine banners is so near that one can count them */
  h(x, z) {
    return CAMP.h.call(this, x, z) + 5.4 * Math.exp(-((x + 6.5) ** 2 / 90 + (z + 34) ** 2 / 46));
  },
};
/** the same valley from the top of a hill where the snow stays: the poles stand up here, and the country lies below */
const HIGH = {
  ...CAMP,
  level: -8.6,
  tracks: [[[-3, -26], [2, -40], [1, -62]]], // prettier-ignore
  yards: [
    [7, -33, 5],
    [-7.5, -38, 5],
  ],
  river: (x) => -66 + 6 * Math.sin(x * 0.05 + 1.4),
  h(x, z) {
    const top = 1 - THREE.MathUtils.smoothstep(Math.hypot(x * 0.55, Math.min(0, z + 1)), 4.6, 21),
      far = CAMP.h.call({ ...CAMP, river: () => 500 }, x, z);
    return 0.12 * Math.sin(x * 0.7) * Math.sin(z * 0.9) + 0.35 * Math.sin(x * 0.21 + 1) * (1 - top) - 7.6 * (1 - top) + (z < -58 ? (far + 3) * THREE.MathUtils.smoothstep(-z, 58, 84) : 0) - 1.6 * Math.exp(-(((z - this.river(x)) / 7) ** 2)); // prettier-ignore
  },
};
const lite = (view) => view.low || view.quality < 2,
  size = (view) => (lite(view) ? { fine: 0.5, trees: 300 } : { fine: 0.62, trees: 700 }),
  /** what takes long to build, in small pieces: js/cine.js does them while other pictures are shown */
  warm = (L) =>
    function* (view) {
      yield* prepare(view);
      land(L, size(view)).dispose();
      yield;
      dog().dispose();
    };
// ---------- the light. off, aim and reach belong to the sun of steppe()
const FROM = [-0.72, 0.42, -0.36],
  LIGHT = { off: V(...FROM).normalize().multiplyScalar(30).toArray(), aim: [0, 0, -4], reach: 13, tufts: 0, wx: 0 }, // prettier-ignore
  DAY = {
    ...LIGHT,
    sky: ['#4f8fc8', '#a9cbd8', '#ffe6b6'], sun: [-1.3, 0.3, '#fff0c4', 0.04], cloud: ['#fff2dc', 0.62], stars: 0,
    key: ['#ffdca8', 2.3], hemi: ['#d6d9ea', '#8a7850', 1.2], fog: ['#f4dcb0', 40, 260], rim: '#ffe2a6',
  }, // prettier-ignore
  EVENING = {
    ...LIGHT,
    sky: ['#39407c', '#c9706a', '#ffc27c'], sun: [-1.1, 0.1, '#ffe0a0', 0.05], cloud: ['#ff9c74', 0.6], stars: 0,
    key: ['#ffb27a', 2.4], hemi: ['#a58ab4', '#4d3f5c', 1.15], fog: ['#e09a78', 34, 230], rim: '#ffbe84',
  }, // prettier-ignore
  NIGHT = {
    ...LIGHT,
    sky: ['#0a1128', '#16264c', '#2c466e'], sun: [-1.1, 0.02, '#8fa8d8', 0.0], cloud: ['#22345c', 0.45], stars: 1,
    key: ['#8ea6e4', 1.25], hemi: ['#4b63a0', '#1c1c34', 1.1], fog: ['#22365c', 24, 200], rim: '#9fc4ff',
  }, // prettier-ignore
  GREY = {
    ...LIGHT,
    sky: ['#8a959d', '#aab1b4', '#cfd1ce'], sun: [-1.3, 0.3, '#c9ccca', 0], cloud: ['#a2abb0', 0.95], stars: 0,
    key: ['#dfe3e6', 1.05], hemi: ['#c2cad2', '#74767c', 1.6], fog: ['#b4babb', 26, 230], rim: '#c8d0d4', speed: 0.15,
  }; // prettier-ignore
const GREEN = {},
  DUSK = { grass: '#8a7a48', patch: '#6c6a3c', earth: '#a0744e', shade: '#4c4658', rock: '#8a6a66', water: '#ffc890', forest: '#33343c', blade: ['#5a5230', '#d0a058'], plume: '#ffe0b8' }, // prettier-ignore
  DARK = { grass: '#3a5258', patch: '#2f464e', earth: '#4a5262', shade: '#1c2a40', rock: '#46567a', water: '#6f8cc0', forest: '#16222e', blade: ['#1e3236', '#5a7c80'], plume: '#a8bcd8', cloud: 0.1 }, // prettier-ignore
  ASH = { grass: '#7d8073', patch: '#6c7068', earth: '#837e77', shade: '#5c646a', rock: '#7e8488', water: '#b4bcc0', forest: '#444e50', blade: ['#4e554e', '#94968a'], plume: '#c6c6c0', cloud: 0.05 }; // prettier-ignore
const COATS = ['bay', 'black', 'grey', 'chestnut', 'dun', 'brown', 'white', 'gold'];
/** n horses in a loose bunch round x, z: never two of the same coat beside each other, never in a row */
const bunch = (n, x, z, wide, deep, ry, seed = 1) => {
  const h = (i, k) => { const v = Math.sin((i + seed * 13) * 127.1 + k * 311.7) * 43758.5; return v - Math.floor(v); }; // prettier-ignore
  return Array.from({ length: n }, (_, i) => ({
    coat: COATS[(i * 3 + seed) % 8],
    x: x + ((i + 0.5) / n - 0.5) * wide + (h(i, 1) - 0.5) * 1.6,
    z: z + (((i * 2) % 5) / 4 - 0.5) * deep + (h(i, 2) - 0.5) * 1.2,
    ry: ry + (h(i, 3) - 0.5) * 0.24,
    size: 0.92 + 0.13 * h(i, 4),
    graze: h(i, 5) > 0.55 ? 1 : 0,
  }));
};
/** somebody who runs or walks along a line, and whose feet know how far. at(v): v is 0 to 1 */
const mover = (S, g, from, to, stride) => {
  const [ax, az] = from,
    [bx, bz] = to,
    L = Math.hypot(bx - ax, bz - az);
  g.rotation.y = Math.atan2(bx - ax, bz - az);
  return (v) => {
    const x = ax + (bx - ax) * v,
      z = az + (bz - az) * v;
    g.position.set(x, S.h(x, z), z);
    g.userData.folk && (g.userData.folk.soul.o.stride = (v * L) / stride);
  };
};
/**
 * the camp. o.wind: how much there is at the start; o.pal: the colours of the ground; o.eye, o.to: where the grass has to be
 * o.herd: false leaves the herd out; o.near: more horses, close to the eye
 */
const camp = (s, o = {}) => {
  const less = lite(s.view),
    S = steppe(s, { land: VALLEY, sun: FROM, reach: LIGHT.reach, aim: LIGHT.aim, pal: o.pal, ...size(s.view) }),
    h = S.h,
    T = { S, less };
  s.wind = o.wind ?? 1;
  const tall = innerWidth < innerHeight,
    [ex, ez] = o.eye || [0.2, 7.4]; // on a screen held upright the camera stands further back
  S.grass({ from: [ex, ez + 4 * tall], to: o.to || [0.6, -4], wide: tall ? 0.36 : 0.8, first: tall ? 0.7 : 1.2, n: less ? 3300 : 6800, plumes: less ? 130 : 330, reach: (less ? 30 : 42) + 4 * tall, lean: 1 }); // prettier-ignore
  // ---- the washing, and whoever hangs it up
  if (o.line !== 0)
    S.put(
      washing(
        [-5.2, h(-5.2, 1.2) + 2.15, 1.2],
        [-3.1, h(-3.1, -4.4) + 2.0, -4.4],
        [
          { at: 0.15, wide: 1.25, len: 1.25, color: '#efe4cf', second: '#b8432e', light: 0.62 },
          { at: 0.36, wide: 0.75, len: 0.8, color: '#c8622e', second: '#e6cd98', kind: 'edge', light: 0.7 },
          { at: 0.58, wide: 1.25, len: 1.3, color: '#efe6d6', second: '#2f62a0', kind: 'edge', light: 0.58 },
          { at: 0.82, wide: 0.85, len: 0.75, color: '#7f9a5a', second: '#e6d9b0', light: 0.7 },
        ].map((q) => (less ? { ...q, nu: 6, nv: 8 } : q)),
        { foot: h, w: s.wind },
      ),
    );
  if (o.line !== 0) T.aunt = S.prop('fan1', -3.55, -0.7, 1, 2.75, { pose: 'pin', quiet: 1 });
  // ---- work: a mare that is milked, tea, a cart
  if (o.work !== 0) {
    T.yard = S.put(herd(s.view, S.G, [{ coat: 'dun', x: 4.6, z: -4.8, ry: -1.45 }, { coat: 'gold', x: 3.1, z: -4.3, ry: 1.5, size: 0.62 }], { close: 1 })); // prettier-ignore
    T.milk = S.prop('fan9', 5.3, -3.9, 1, -2.0, { sit: 1, pose: 'milk', quiet: 1 });
    S.put(pail(), 4.85, -4.15);
    T.old = S.prop('fan3', 6.1, -6.9, 1, -0.3, { sit: 1, pose: 'bowl', quiet: 1 });
    if (!less) {
      T.man = S.prop('fan4', 9.0, -6.2, 1, -0.9, { pose: 'hips', quiet: 1 });
      S.put(churn(), 5.0, -7.4, 0.2);
      S.put(fuel(), 8.8, -5.9);
      S.put(cart(), 9.6, -7.2, 0.5);
    }
  }
  S.prop('ger', 7.4, -10.5, 1.05, -0.35, { dim: 0.8 });
  S.prop('ger', -9.6, -13.5, 1.05, 0.7, { dim: 0.8 });
  T.smoke = [
    [7.4, -10.5, 1],
    [-9.6, -13.5, 2],
  ].map(
    ([x, z, seed]) =>
    S.put(smoke(x + 0.33, h(x, z) + 3.75, z - 0.3, { seed, high: 5, lie: 2.4, n: 30, ...(o.dead ? { color: ['#c9cccb', '#9da3a6'], alpha: 0.55, dead: 1, high: 2.6 } : {}) })), // prettier-ignore
  );
  // ---- the herd: it goes past behind the camp, and there is no end of it
  if (o.herd !== false) {
    T.herd = S.put(
      herd(s.view, S.G, bunch(o.work === 0 ? 9 : less ? 9 : 14, 3, -17.5, 34, 8, -1.32, 2), {
        from: 21,
        to: -17,
        ink: less || o.work === 0 ? 0 : 0.012,
      }),
    );
    T.far = S.put(herd(s.view, S.G, bunch(less || o.work === 0 ? 4 : 7, -2, -53, 22, 4, -1.45, 5), { from: 22, to: -30, ink: 0 }));
    T.herd.v = T.far.v = o.speed ?? 8.5;
    T.dust = [
      [-6, 24, -15.5, 3],
      [2, 22, -21, 5],
    ]
      .slice(0, less ? 1 : 2)
      .map(([x, w, z, seed]) =>
        S.put(
          plume({
            seed,
            alpha: 0.7,
            color: ['#f8e2b8', '#d2ab7a'],
            long: 9,
            n: 24,
            path: (a, t, w0, p) => p.set(x + a * w, h(x + a * w, z - a * 5) + 0.6 + a * 1.9, z - a * 5),
            wide: (a) => 0.7 + 1.9 * a,
          }),
        ),
      );
  }
  // ---- the nine, on their hill, not in a row
  if (o.nine !== 0)
    T.nine = S.put(
      banners(
        s.view,
        S.G,
        Array.from({ length: 9 }, (_, i) => {
          const a = ((i - 4) / 4) * 1.5;
          return [-6.5 + Math.sin(a) * 7.4 + 0.5 * Math.sin(i * 2.7), -34 - Math.cos(a) * 3.2 + 0.7 * Math.cos(i * 4.1), 1.5, i * 1.3];
        }),
        0.008 * !less,
      ),
    );
  if (!less) S.prop('ovoo', 13, -66, 1.5, 0.4);
  if (o.birds !== 0) S.put(birds([[2, 13, -40, 0.7, 0], [3.2, 13.5, -41, 0.7, 0.2], [4.4, 14.1, -42, 0.7, 0.5], [3.4, 12.4, -40, 0.7, 0.4], [4.8, 12.1, -40, 0.7, 0.8], [6.1, 11.7, -40, 0.7, 0.1], [5.7, 14.8, -43, 0.7, 0.6]], '#5a4a4a')); // prettier-ignore
  return T;
};
/** the two children, the dog, and the scarf that got away from them */
const chase = (s, T, o = {}) => {
  const { S } = T,
    girl = S.prop('fan5', 0, 0, 1, 0, { body: 'run', pose: 'reach', quiet: 1, look: [6, 3.4, 1] }),
    boy = S.prop('fan6', 0, 0, 1, 0, { body: 'run', pose: 'arms', quiet: 1, look: [6, 3.0, 1] }),
    hound = S.put(dog({ do: 'run' }));
  Object.assign(T, { girl, boy, hound });
  T.goGirl = mover(S, girl, o.girl?.[0] || [-1.9, 1.3], o.girl?.[1] || [1.9, 0.5], 1.7);
  T.goBoy = mover(S, boy, o.boy?.[0] || [-3.0, -0.8], o.boy?.[1] || [0.5, -1.2], 1.35);
  const D = o.dog || [[-0.9, 0.1], [3.4, -0.9]], // prettier-ignore
    L = Math.hypot(D[1][0] - D[0][0], D[1][1] - D[0][1]);
  T.goDog = (v) => {
    const x = D[0][0] + (D[1][0] - D[0][0]) * v,
      z = D[0][1] + (D[1][1] - D[0][1]) * v;
    hound.root.position.set(x, S.h(x, z), z);
    hound.root.rotation.y = Math.atan2(D[1][0] - D[0][0], D[1][1] - D[0][1]);
    hound.at?.((v * L) / 1.75);
  };
  return T;
};
const COUNTRY = { set: 'orkhon', time: 'clear', hide: 'all', cast: {}, warm: warm(VALLEY) };
export const valley = {
  /** nine banners, one wind, and everybody who lives in it */
  alive: () => ({
    ...COUNTRY,
    look: DAY,
    build(s) {
      const T = (s.T = chase(s, camp(s)));
      s.sfx('wind', 0.8);
      s.sfx('hoof', 0.4, 0.3);
      T.scarf = T.S.put(
        khadag((t, w, p) => p.set(T.girl.position.x + 0.75, T.girl.position.y + 2.35 + 0.12 * Math.sin(t * 2.3), T.girl.position.z + 0.1), {
          len: 1.75,
          wide: 0.24,
        }),
      );
    },
    run(s) {
      const v = s.t / 1.55;
      s.T.goGirl(v * 0.72);
      s.T.goBoy(v * 0.7);
      s.T.goDog(v * 0.74);
    },
    cam: {
      p: [
        [-0.7, 1.55, 7.6],
        [0.5, 1.95, 7.2],
      ],
      t: [
        [-0.5, 2.15, -4],
        [0.1, 2.25, -4],
      ],
      ease: 'lin',
      fov: 42,
      fit: (s) => [s.T.girl.position.x + 0.5, 2.4, s.T.girl.position.z],
      w: 1.15,
      far: 6.6,
    },
  }),
  /** the evening on which it drops: all of it happens in this picture */
  drops: () => ({
    ...COUNTRY,
    look: EVENING,
    build(s) {
      const T = (s.T = chase(s, camp(s, { pal: DUSK, birds: 0 }), { girl: [[-0.9, 1.6], [0.35, 1.35]], boy: [[-2.4, -0.4], [-1.3, -0.6]], dog: [[0.6, 0.5], [2.3, 0.1]] })); // prettier-ignore
      T.scarf = T.S.put(khadag((t, w, p) => (handOf(T.girl, 1, p), p), { len: 1.2, wide: 0.22, light: 1.15, across: [0.5, 0.3, -0.45] }));
    },
    run(s) {
      const T = s.T,
        k = span(s.u, 0.22, 0.62), // how much of the wind is gone
        v = Math.min(1, s.u / 0.5),
        run = 1 - (1 - v) ** 2; // they slow down, and stand
      s.wind = 1 - k;
      s.stage.look(EVENING, NIGHT, span(s.u, 0.12, 0.9));
      T.S.tone(DUSK, DARK, span(s.u, 0.12, 0.9));
      T.S.drain(0.45 * k);
      T.goGirl(run);
      T.goBoy(run);
      T.goDog(run);
      T.herd.v = T.far.v = s.u > 0.4 ? 0 : 8;
      T.dust.forEach((d) => (d.u.k.value.x = 0.7 * (1 - k)));
      T.smoke.forEach((q) => (q.u.cut.value = 0.75 * span(s.u, 0.6, 1))); // the fires go out from below
      if (v === 1 && !T.stood) {
        T.stood = 1;
        const g = T.girl.userData.folk.soul.o,
          b = T.boy.userData.folk.soul.o;
        ((g.body = b.body = 'stand'), (g.pose = 'hang'), (b.pose = 'clasp'));
        T.girl.userData.folk.soul.base = 'hang';
        T.boy.userData.folk.soul.base = 'clasp';
        T.hound.o.do = 'stand';
        T.hound.o.up = 1;
        s.stage.speed = 0.3;
      }
    },
    on: [
      [0.02, (s) => s.sfx('wind', 0.6)],
      [0.5, (s) => s.sfx('drum', 0.35)],
    ],
    cam: {
      p: [
        [0.3, 1.75, 7.4],
        [0.25, 1.6, 6.5],
      ],
      t: [
        [0.0, 2.1, -4],
        [-0.1, 2.0, -4],
      ],
      ease: 'io',
      fov: 42,
      fit: [0.2, 2.2, 1.3],
      w: 1.05,
      far: 6.2,
    },
  }),
  /** and in the morning it is not there. A child who has never heard this before */
  still: () => ({
    ...COUNTRY,
    look: GREY,
    build(s) {
      const T = (s.T = camp(s, { pal: ASH, wind: 0, dead: 1, birds: 0, speed: 0, eye: [0.4, 4.6], to: [-0.6, -4] }));
      T.S.drain(0.72);
      T.smoke.forEach((q) => (q.u.cut.value = 0.3));
      T.dust.forEach((d) => (d.root.visible = false));
      T.girl = T.S.prop('fan5', -0.15, 1.5, 1, 0.5, { pose: 'hang', quiet: 1, look: [1.4, 5.2, 6] });
      T.boy = T.S.prop('fan6', -1.35, 0.5, 1, 1.0, { pose: 'clasp', quiet: 1, look: [-0.2, 1.3, 1.6] });
      T.S.put(dog({ up: 1 }), 1.25, -0.4, 2.0);
      T.S.put(khadag((t, w, p) => (handOf(T.girl, 0, p), (p.y -= 0.05), p), { len: 0.66, wide: 0.2, seed: 2, across: [0.9, 0, -0.3] }));
      for (const g of [T.aunt, T.milk, T.old, T.man]) if (g) g.userData.folk.soul.base = g === T.aunt ? 'heart' : 'lap';
    },
    cam: {
      p: [
        [0.75, 1.25, 5.0],
        [0.55, 1.2, 4.1],
      ],
      t: [
        [-0.05, 1.55, 0],
        [-0.12, 1.5, 0],
      ],
      ease: 'io',
      fov: 40,
      fit: [-0.15, 1.45, 1.5],
      w: 0.75,
    },
  }),
  /** herds stand still */
  stand: () => ({
    ...COUNTRY,
    look: GREY,
    build(s) {
      const T = (s.T = camp(s, { pal: ASH, wind: 0, dead: 1, birds: 0, speed: 0, herd: false, line: 0, eye: [-1.6, -4.6], to: [-2, -20] }));
      T.S.drain(0.72);
      T.smoke.forEach((q) => (q.u.cut.value = 0.3));
      const L = bunch(T.less ? 7 : 14, -3.2, -18, 14, 9, -1.1, 3).map((q, i) => ({
        ...q,
        ry: q.ry + [0.2, -0.8, 1.4, 0.3, -2.2, 0.9, 0, 2.6][i % 8],
      }));
      // two of them are so near that one could touch them
      const near = [{ coat: 'white', x: -3.3, z: -9.6, ry: 0.9, size: 1 }, { coat: 'bay', x: 0.5, z: -10.8, ry: -1.0, size: 1.02 }, { coat: 'dun', x: -1.7, z: -13.0, ry: 2.3, size: 0.97, graze: 1 }]; // prettier-ignore
      T.S.put(herd(s.view, T.S.G, near, { close: 1, ink: 0.007, shade: '#23262a' }));
      T.S.put(herd(s.view, T.S.G, L, { ink: 0.007, shade: '#23262a' }));
    },
    cam: {
      p: (k, o, s) => (o.set(-1.9 + 0.7 * k, 0, -5.0 - 0.3 * k), (o.y = s.T.S.h(o.x, o.z) + 1.05), o),
      t: (k, o, s) => (o.set(-1.9 + 0.2 * k, 0, -13), (o.y = s.T.S.h(o.x, o.z) + 1.55), o),
      ease: 'lin',
      fov: 40,
      fit: (s) => [-2.3, s.T.S.h(-2.3, -11) + 1.3, -11],
      w: 1.6,
      far: 8,
    },
  }),
  /** it comes back: she has tied the last hair, and below her the whole valley starts to move */
  returns: (o) => ({
    ...COUNTRY,
    warm: warm(HIGH),
    look: { ...EVENING, sky: ['#5a7ab4', '#e2b4a4', '#ffe6b8'], cloud: ['#ffd9c0', 0.55], key: ['#ffd9b0', 2.3], hemi: ['#c8bcd6', '#67648a', 1.3], fog: ['#f0c8ac', 40, 250], reach: 9, aim: [0, 0, 0] }, // prettier-ignore
    ...o,
    build(s) {
      const less = lite(s.view),
        S = steppe(s, { land: HIGH, sun: FROM, reach: 9, aim: [0, 0, 0], pal: { snow: -3.2, grass: '#93924c', shade: '#6a6478', plume: '#fff2d6' }, ...size(s.view) }), // prettier-ignore
        T = (s.T = { S });
      s.wind = 0;
      T.nine = S.put(banners(s.view, S.G, [[-2.1, -2.0, 1, 0.3], [1.75, -2.2, 1, 1.2], [3.5, -3.6, 1, 2.2], [-3.9, -3.5, 1, 0.8], [5.4, -5.6, 1, 0.1], [-5.6, -5.4, 1, 1.9], [0.9, -5.2, 1, 2.9], [-1.6, -6.4, 1, 1.1]])); // prettier-ignore
      s.tug(0.15, -0.35, { ry: 0.15, y: S.h(0.15, -0.35) - 0.04 }); // hers, the ninth
      S.prop('ger', 7, -33, 1.1, -0.35, { dim: 0.85 });
      S.prop('ger', -7.5, -38, 1.1, 0.5, { dim: 0.85 });
      S.prop('ger', 1.5, -48, 1.1, 0.1, { dim: 0.85 });
      T.smoke = [[7, -33], [-7.5, -38], [1.5, -48]].map(([x, z], i) => S.put(smoke(x + 0.4, S.h(x, z) + 3.9, z - 0.4, { seed: i + 1, high: 8, thick: 1.5, n: 30 }))); // prettier-ignore
      T.herd = S.put(herd(s.view, S.G, bunch(less ? 12 : 24, 2, -43, 34, 9, -1.35, 4), { from: 30, to: -28, ink: 0 }));
      T.dust = S.put(plume({ seed: 3, alpha: 0, color: ['#fff0d8', '#d8b494'], long: 8, n: 24, path: (a, t, w, p) => p.set(-10 + a * 34, S.h(-10 + a * 34, -44) + 0.8 + a * 2.4, -44 - a * 4), wide: (a) => 0.8 + 2.4 * a })); // prettier-ignore
    },
    run(s) {
      const k = span(s.u, 0.2, 0.55);
      s.wind = k * 0.85;
      s.T.herd.v = s.u > 0.3 ? 9 : 0;
      s.T.dust.u.k.value.x = 0.7 * span(s.u, 0.5, 0.8);
      if (Math.random() < 0.5 * k) s.gust(-6 + Math.random() * 7, 0.6 + Math.random() * 3, -1.5 + Math.random() * 2.6, { a: 0.35 });
    },
    on: [
      [0.2, (s) => s.sfx('wind', 0.8)],
      [0.42, (s) => s.sfx('hoof', 0.5)],
    ],
  }),
  /** what the friends stand in on the first clear morning */
  morning: (s) => {
    const T = (s.T = camp(s, { line: 0, nine: 0, work: 0, eye: [0.2, 7], to: [0, -4] }));
    s.wind = 1;
    // the nine, among the people
    T.S.put(
      banners(
        s.view,
        T.S.G,
        Array.from({ length: 9 }, (_, i) => [
          (i - 4) * 1.35 + 0.12 * Math.sin(i * 5),
          -1.0 - Math.abs(i - 4) ** 1.4 * 0.34,
          1,
          i * 1.3 + 0.4,
        ]),
      ),
    );
    return T;
  },
  DAY,
  COUNTRY,
};
