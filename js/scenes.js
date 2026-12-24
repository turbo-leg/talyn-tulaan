// What the pictures show while a line is spoken. One entry per line id (without the fighter's name), told in js/cine.js cuts.
// x is who is in the story: me, op, tint, stage, met, boy, and what is handy: x.y the height of my face, x.k how much room I need.
// Rule of thumb: show the thing, not the person telling it. Grandmother is in the picture when the line is about her.
import { Mesh, MeshLambertMaterial, SphereGeometry } from 'three';
import { CHARS } from './data.js';
import { MAKE, ease, span } from './cine.js';
const R = Math.PI / 2, // facing the right of the picture, the left, the camera, away from it
  L = -R,
  CAM = 0,
  AWAY = Math.PI,
  rnd = Math.random;
const FACE = { khuder: 1.68, nomin: 1.62, tomor: 1.72, tselmeg: 1.62, mangas: 1.86, salkhi: 1.62, boy: 1.14, dolgor: 1.46 };
const WHITE = '#fffaf0',
  SIT = { id: 'dolgor', x: -0.95, z: -0.55, yaw: 0.45 }, // her stool in the ger
  STANDS = { id: 'dolgor', without: /^(bone|tea)$/ }; // on her feet she carries no bowl
// ---------- light
const GER = { key: ['#ffcf9a', 0.75], hemi: ['#b98474', '#2c1c38', 0.8], lamp: 4 },
  DARK_GER = { key: ['#ffb066', 0.25], hemi: ['#6d4a6c', '#170e22', 0.62], lamp: 4.6 },
  COLD_GER = { key: ['#8fa8e8', 0.7], hemi: ['#50619c', '#15122a', 0.75], lamp: 0 },
  WALL = {
    ...DARK_GER,
    walls: 1,
    reach: 3.4,
    aim: [0, 1.2, -1.5],
    key: ['#ffab5c', 1.9],
    off: [-0.6, 0.35, 7],
    hemi: ['#5d3c5e', '#150c1e', 0.55],
  };
const NIGHT = {
    sky: ['#070b20', '#101d44', '#27466f'],
    sun: [0.42, 0.52, '#dfeaff', 0.028],
    stars: 1,
    cloud: ['#22345c', 0.35],
    key: ['#9db6ff', 1.7],
    hemi: ['#4b63a8', '#1a1838', 1.25],
    fog: ['#1c3358', 12, 70],
    ground: ['#2b4a4a', '#213a3e', '#3f4a58'],
    grass: ['#16302f', '#3f7568'],
    mt: '#4a5f94',
    rim: '#9fc4ff',
  },
  UNDER = {
    sky: ['#050308', '#0a0508', '#160809'],
    sun: [0, -1, '#2a0c08', 0.01],
    cloud: ['#0a0508', 0],
    key: ['#ff8a4a', 0.55],
    hemi: ['#4a2430', '#0c0610', 0.7],
    fog: ['#0c0508', 5, 17],
    ground: ['#2a1210', '#1c0c0e', '#341813'],
    grass: ['#120608', '#2a1010'],
    mt: '#0c0608',
    rim: '#ff7a3a',
    wx: 0.6,
    tufts: 0,
  },
  SUNSET = {
    sky: ['#2c2a5e', '#c65a48', '#ffb45a'],
    sun: [-0.62, 0.075, '#ffe3a0', 0.06],
    cloud: ['#ff8f62', 0.6],
    key: ['#ffb26a', 3.1],
    hemi: ['#a87a9a', '#4a3a62', 1.15],
    fog: ['#d98a5c', 20, 95],
    ground: ['#8a8a42', '#6d7236', '#bd8a55'],
    grass: ['#5a5a28', '#d3a951'],
    mt: '#c98f86',
    rim: '#ffb060',
    off: [-7.5, 3, 0.9],
    reach: 9,
  },
  DAWN = {
    sky: ['#40598f', '#d99a8c', '#ffe0a8'],
    sun: [0.1, 0.05, '#fff1c4', 0.05],
    cloud: ['#ffc9a8', 0.6],
    key: ['#ffd9a8', 2.3],
    hemi: ['#d0b4c4', '#5a5478', 1.4],
    fog: ['#e8b896', 16, 90],
    ground: ['#6f7d56', '#5b6a4a', '#8f8468'],
    grass: ['#4c6040', '#c3b878'],
    mt: '#f0c0b0',
    rim: '#ffd49a',
    stars: 0,
    aurora: 0,
  },
  FLAT = {
    // a day without weather
    sky: ['#7d97ab', '#b3c3c9', '#dcdccd'],
    sun: [-0.45, 0.42, '#f3efe2', 0.02],
    cloud: ['#d9dfdf', 0.8],
    key: ['#f4eee0', 1.9],
    hemi: ['#d4dcdf', '#7c7c62', 1.55],
    fog: ['#d3d4c8', 18, 90],
    ground: ['#8b9b63', '#75854f', '#b3a37c'],
    grass: ['#66753e', '#b3b678'],
    mt: '#cfd6d2',
    speed: 0.05,
    wx: 0,
  },
  SUMMER = {
    ...{
      sky: ['#3a86d4', '#8ccaee', '#f3ecd2'],
      sun: [-0.45, 0.42, '#fff3cf', 0.03],
      cloud: ['#ffffff', 0.6],
      key: ['#fff1d4', 2.6],
      hemi: ['#dcefff', '#8a8a52', 1.5],
      fog: ['#dfe6cf', 26, 120],
      ground: ['#7da644', '#63903a', '#8fae55'],
      grass: ['#4f7a2c', '#b4cf5f'],
      mt: '#d8ffd0',
      rim: '#ffe2ad',
    },
  },
  DUST = {
    fog: ['#c98a5a', 2.5, 13],
    mt: '#d09a6a',
    sky: ['#a8623f', '#c98a5a', '#e0a874'],
    cloud: ['#c98a5a', 0],
    sun: [-0.12, 0.2, '#ffe2b0', 0.05],
  },
  BLACK = {
    ...UNDER,
    fog: ['#05030a', 3, 9],
    ground: ['#0a0710', '#07050c', '#0c0912'],
    key: ['#c8d6ff', 1.4],
    hemi: ['#3a3f68', '#08060e', 0.7],
    rim: '#bcd0ff',
    wx: 0,
  };
// ---------- people
const who = (x, o = {}) => ({
    id: x.me,
    ...o,
    ...(x.me === 'salkhi' && o.path && !o.path.v ? { path: { ...o.path, clip: 25, show: 'walkF' } } : {}),
  }),
  foe = (x, o = {}) => ({ id: x.op, tint: x.tint, ...o });
const hold =
  (g, k = 0.02) =>
  (s) => {
    s.stage.speed = k;
    g?.(s);
  };
/** faces of the crowd: still people from the props */
const people = (s, list, o = {}) => list.map(([x, z, r = 0, n = 0, k = 1]) => s.prop('fan' + (n % 5), x, z, k, r, { ink: 0.008, ...o }));
/** snow that somebody has walked round and round in */
const ring = (s, x, z, r, w = 0.42) => {
  s.add(MAKE.flat(r + w / 2, '#6d879e', 0.9, r - w / 2), x, 0.016, z);
  s.add(MAKE.flat(r + w / 2 + 0.16, '#e6eff5', 0.9, r + w / 2), x, 0.017, z);
  s.add(MAKE.flat(r - w / 2, '#e6eff5', 0.9, r - w / 2 - 0.13), x, 0.017, z);
};
/** her own ger, from five places */
const SEAT = [
  {
    p: [
      [0.75, 1.22, 2.3],
      [0.3, 1.16, 1.75],
    ],
    t: [
      [-0.55, 0.96, -0.8],
      [-0.7, 1.0, -0.7],
    ],
    fov: [32, 30],
  },
  {
    p: [
      [-0.05, 1.08, 1.0],
      [-0.22, 1.06, 0.72],
    ],
    t: [-0.86, 1.03, -0.58],
    fov: 30,
  },
  {
    p: [
      [-2.1, 0.92, 1.1],
      [-1.75, 0.96, 0.95],
    ],
    t: [-0.86, 0.98, -0.6],
    fov: 32,
  },
  {
    p: [
      [1.35, 0.55, 0.75],
      [1.05, 0.66, 0.65],
    ],
    t: [-0.8, 0.92, -0.65],
    fov: 34,
  },
  {
    p: [
      [-0.3, 1.75, 1.9],
      [-0.35, 1.4, 1.35],
    ],
    t: [-0.85, 0.9, -0.6],
    fov: 32,
  },
];
const seat = (n, o = {}) => ({
  set: 'home',
  look: GER,
  cast: { d: { ...SIT, do: 'talk', tt: 20 + n * 37, ...o.d } },
  cam: { ease: 'io', hand: 0.35, fit: 'd', w: 0.42, ...SEAT[n % 5], ...o.cam },
  ...(o.more || {}),
});

/** a hollow in the ground the shape of a man sitting */
const hollow = (s, x = 0, z = 0) => {
  for (const [a, b, r, kx, kz, c] of [
    [0, 0, 0.62, 1.15, 0.85, '#8a4030'],
    [0, 0, 0.5, 1.15, 0.85, '#4a1c18'],
    [0, 0.02, 0.36, 1.2, 0.8, '#2f100f'],
    [-0.42, 0.38, 0.3, 1.5, 0.5, '#4a1c18'],
    [0.42, 0.38, 0.3, 1.5, 0.5, '#4a1c18'],
    [0, -0.46, 0.27, 1.15, 0.9, '#4a1c18'],
    [0, -0.46, 0.17, 1.15, 0.9, '#2f100f'],
  ]) {
    const m = s.add(MAKE.flat(r, c), x + a, 0.014 + (s.hn = (s.hn || 0) + 0.002), z + b);
    m.scale.set(kx, 1, kz);
    if (kz === 0.5) m.rotation.y = a < 0 ? -0.35 : 0.35;
  }
};
/** the hill it became */
const mound = (c, rx, ry, rz) => {
  const g = new SphereGeometry(1, 28, 14, 0, 6.283, 0, 1.571),
    p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const a = Math.sin(p.getX(i) * 5 + 1) * Math.cos(p.getZ(i) * 6) * 0.06 + 1;
    p.setXYZ(i, p.getX(i) * a * rx, p.getY(i) * a * ry, p.getZ(i) * a * rz);
  }
  g.computeVertexNormals();
  const m = new Mesh(g, new MeshLambertMaterial({ color: c, flatShading: true }));
  m.castShadow = m.receiveShadow = true;
  return m;
};
/** the boots, held against her with the toes to the side, where one can see what they are */
const carry = (s, turn = -0.25, k = 'd') => {
  const b = MAKE.boots();
  b.scale.setScalar(0.82);
  return s.give(k, 'chest', b, [-0.04, -0.21, 0.25], [0.12, turn, 0]);
};
/** somebody on the other side of the drum */
const knock = (s) => {
  s.sfx('drum', 0.45);
  const h = s.a.t.at('drum');
  s.ring(h.x, h.y, h.z + 0.05, { gs: 0.014, life: 22, a: 0.7 });
};
/** close on one head of the Mangas, from an angle, as far as d */
const HEAD = (k, n, ang, d) => ({
  p: (u, o, s) => (s.headOf(k, n, o), o.set(o.x + Math.sin(ang) * (d - 0.25 * u), o.y - 0.16, o.z + Math.cos(ang) * (d - 0.25 * u))),
  t: (u, o, s) => (s.headOf(k, n, o), (o.y -= 0.02), o),
  fov: 28,
  hand: 1,
  w: 0.3,
});

// ================================================================= the lines
const SCENES = {
  // Nine white banners... asleep under the earth... the wind drops for one night... it did not come back.
  prologue_0: () => [
    {
      set: 'orkhon',
      look: { ...DAWN, speed: 1.4 },
      hide: 'all',
      in: ['#0d0710', 0.35],
      build(s) {
        s.wind = 1;
        for (let i = 0; i < 9; i++) s.tug((i - 4) * 1.35, -2.4 - Math.abs(i - 4) ** 1.5 * 0.42, { ry: i, k: 1.05 });
        s.sfx('wind', 0.8);
      },
      run(s) {
        if (rnd() < 0.5) s.gust(-7 + rnd() * 9, 0.5 + rnd() * 3.2, -3 + rnd() * 3);
      },
      cam: {
        p: [
          [-4.6, 0.35, 3.2],
          [-1.2, 0.8, 4.6],
          [1.6, 2.6, 7.2],
        ],
        t: [
          [-0.6, 2.4, -2],
          [0, 2.3, -3],
          [0, 2.0, -3],
        ],
        fov: [38, 34],
        roll: [0.03, 0],
        lift: 0.02,
      },
    },
    {
      at: 0.23,
      set: 'waste',
      look: UNDER,
      hide: 'all',
      cast: { m: { id: 'mangas', x: 0, z: -0.6, yaw: R, do: 'ground', tt: 55, mood: 'blink' } },
      build(s) {
        // roots of the banners hang through the roof of the place where it sleeps
        for (let i = 0; i < 9; i++)
          s.add(
            MAKE.line(
              [
                [-3 + i * 0.75, 3.4, -1.6],
                [-3 + i * 0.75 + 0.1, 2.5 - (i % 3) * 0.2, -1.5],
                [-2.95 + i * 0.75, 1.9 - (i % 4) * 0.22, -1.4],
              ],
              '#8a6a4a',
              0.012,
            ),
          );
        s.lamp(0.1, 0.35, 0.5, 1.6);
        s.sfx('wind', 0.25);
      },
      run(s) {
        const b = 0.5 + 0.5 * Math.sin(s.t * 1.7);
        s.stage.lampI = 1 + b * 1.6;
        if (rnd() < 0.2) s.smoke(-0.75, 0.42, -0.4, { vy: 0.008, vx: -0.006, a: 0.13 * (0.4 + b), s: 0.1, r: 1, g: 0.62, b: 0.4 });
      },
      cam: {
        p: [
          [-2.6, 1.7, 3.4],
          [-1.5, 0.85, 2.3],
        ],
        t: [
          [0, 0.7, -0.6],
          [-0.5, 0.45, -0.6],
        ],
        fov: [36, 30],
        hand: 0.3,
        fit: [-0.4, 0.5, -0.6],
        w: 0.9,
      },
    },
    {
      at: 0.47,
      set: 'khuvsgul',
      hide: 'all',
      look: { ...NIGHT, aurora: 0 },
      build(s) {
        s.wind = 1;
        for (const [x, z] of [
          [0.9, 0],
          [2.5, -1.4],
          [-1.3, -2.2],
          [-3.2, -3.6],
          [4.6, -4],
        ])
          s.tug(x, z, { ry: x });
      },
      run(s) {
        // sixty years in four seconds, then nothing moves
        const f = 1 - span(s.u, 0.35, 0.8);
        s.wind = f;
        s.stage.speed = 0.02 + f * (s.u < 0.35 ? 9 : 1);
        if (rnd() < 0.4 * f) s.gust(-3 + rnd() * 4, 1 + rnd() * 2.6, 0.4);
        const u = s.stage.u.sky;
        u?.sun.value.set(-0.9 + s.u * 1.3, 0.28 + Math.sin(s.u * 2.6) * 0.32, -1).normalize();
      },
      on: [[0.72, (s) => s.sfx('drum', 0.35)]],
      cam: {
        p: [
          [0.2, 1.1, 2.9],
          [0.45, 1.5, 2.3],
        ],
        t: [
          [0.9, 2.5, 0],
          [0.88, 2.6, 0],
        ],
        fov: [40, 34],
        fit: [0.9, 2.5, 0],
        w: 0.7,
      },
    },
    {
      ...seat(1, {
        d: { do: 'idle' },
        cam: {
          p: [
            [0.5, 1.12, 1.35],
            [0.12, 1.08, 0.95],
          ],
          t: [-0.84, 1.02, -0.58],
          ease: 'push',
          fov: 30,
        },
      }),
      at: 0.76,
      look: DARK_GER,
      build(s) {
        s.gaze('d', [1.6, 1.4, 2.6]);
      },
      on: [[0.55, (s) => s.gaze('d', [0, 0.35, -0.2])]],
    },
  ],
  // Someone had cut a strand... The Mangas woke, it eats khiimori... Herds stand still. Hearths burn low.
  prologue_1: () => [
    {
      set: 'khuvsgul',
      hide: 'all',
      look: {
        ...NIGHT,
        aurora: 0,
        aim: [0.3, 0.6, -0.6],
        off: [1.4, 4.2, 5.2],
        reach: 5.5,
        key: ['#c4d4ff', 2.9],
        ground: ['#8aa4ae', '#76909a', '#94a9b2'],
        tufts: 0,
      },
      cast: { h: { ...STANDS, as: 'shade', x: -0.55, z: 1.35, yaw: R + 0.25, do: 'stand', over: 'shears', size: 1.15 } },
      build(s) {
        // only a shadow on the ground, small, with something in its hands
        s.wind = 0;
        s.stage.speed = 0.03;
        s.tug(0.55, 0.35, { ry: 0.4 });
        s.sh = s.give('h', 'handL', MAKE.shears(), [0.12, 0.05, 0], [0, 0, -1.2]);
        s.sh.traverse((m) => m.isMesh && ((m.material = m.material.clone()), (m.material.colorWrite = m.material.depthWrite = false)));
        s.strand = s.hair(
          [
            [0.7, 2.15, 0.5],
            [0.73, 1.7, 0.54],
            [0.72, 1.25, 0.52],
          ],
          0.005,
          0.4,
        );
      },
      run(s) {
        const f = span(s.u, 0.55, 0.95);
        s.strand.position.set(-0.25 * f, -1.2 * f * f, 0.1 * f);
        s.strand.userData.halo.position.set(0.73 - 0.25 * f, 1.7 - 1.2 * f * f, 0.54 + 0.1 * f);
      },
      on: [[0.5, (s) => (s.sfx('strand', 1.2), s.sfx('sheath', 0.4))]],
      cam: {
        p: [
          [0.4, 4.3, 3.6],
          [0.15, 3.9, 3.0],
        ],
        t: [
          [0.1, 0.3, -0.7],
          [0.0, 0.3, -0.6],
        ],
        fov: 38,
        fit: [0, 0.4, -0.6],
        w: 1.05,
      },
    },
    {
      at: 0.2,
      set: 'waste',
      hide: ['tug_black'],
      look: { hemi: ['#a8483a', '#240f20', 1.0], key: ['#ff9a5a', 1.7] },
      cast: { m: { id: 'mangas', x: 0, z: -0.4, yaw: 0.35, do: 'getup', tt: 0, rate: 0.32 } },
      build(s) {
        s.sfx('stomp', 0.9);
        s.shake(0.14);
      },
      run(s) {
        if (s.u < 0.6 && rnd() < 0.6)
          s.smoke(-0.7 + rnd() * 1.6, 0.1, 0.2 + rnd() * 0.5, { k: 4, r: 0.55, g: 0.24, b: 0.16, a: 0.6, s: 0.14, vy: 0.014, life: 40 });
      },
      on: [
        [0.42, (s) => (s.act('m', 'sup'), (s.a.m.rate = 1))],
        [0.6, (s) => (s.sfx('roar', 1), s.shake(0.22), (s.a.m.mood = 'shout'))],
      ],
      cam: {
        p: [
          [0.9, 0.18, 2.9],
          [0.5, 0.3, 3.5],
        ],
        t: [
          [0.05, 0.95, -0.4],
          [0, 1.7, -0.4],
        ],
        fov: [40, 38],
        roll: [-0.04, 0.02],
        hand: 0.8,
        fit: [0, 1.5, -0.4],
        w: 1.0,
        liftP: 0.06,
      },
    },
    {
      at: 0.42,
      set: 'khuvsgul',
      hide: 'all',
      look: { ...NIGHT, aurora: 0.7 },
      cast: { m: { id: 'mangas', as: 'dark', x: 3.0, z: -1.4, yaw: L, do: 'idle' } },
      build(s) {
        s.h = s.prop('mount', -5.2, -1.2, 1.15, R, { spirit: '#ffcf6a' });
        s.e = [0.95, 1.08, 1.2].map((k, i) =>
          s.make('glow', 2.55 + (i - 1) * 0.36, 1.86 + (i === 1 ? 0.12 : 0), -1.0, 0, 1, '#ff6a2a', 0.34, 0.9),
        );
        s.sfx('horse', 0.8, -0.6);
      },
      run(s) {
        const k = s.u,
          x = -5.2 + 7.6 * ease.io(Math.min(1, k * 1.15)),
          g = 1 - span(k, 0.66, 0.9),
          h = s.h;
        h.position.set(x, 0.15 + Math.abs(Math.sin(s.t * 10)) * 0.16, -1.2);
        h.rotation.z = Math.sin(s.t * 10) * 0.07;
        h.scale.setScalar(1.15 * (0.25 + 0.75 * g));
        h.visible = g > 0.03;
        if (g > 0.1)
          for (let i = 0; i < 2; i++)
            s.spark(x - 0.8 + rnd() * 0.5, 0.5 + rnd() * 1.2, -1.2 + rnd() * 0.3, { s: 0.14, gs: -0.003, r: 1, gc: 0.78, b: 0.3, a: 0.6 });
        if (k > 0.55 && rnd() < 0.8) {
          const y = 0.7 + rnd() * 1.2;
          s.spark(1.4 + rnd() * 0.5, y, -1.1, { vx: 0.045, vy: (1.85 - y) / 26, s: 0.12, life: 26, r: 1, gc: 0.75, b: 0.35 });
        }
      },
      on: [[0.62, (s) => (s.act('m', 'cine'), (s.a.m.tt = 60), s.sfx('wind', 0.9), s.sfx('neigh', 0.5))]],
      cam: {
        p: [
          [-1.6, 0.7, 6.2],
          [0.9, 0.9, 5.2],
        ],
        t: [
          [-1.4, 1.3, -1.2],
          [1.7, 1.45, -1.2],
        ],
        fov: 34,
        fit: (s) => [Math.min(s.h.position.x + 0.4, 1.7), 1.35, -1.2],
        w: 1.35,
      },
    },
    {
      at: 0.68,
      set: 'orkhon',
      hide: 'all',
      look: { ...FLAT },
      build(s) {
        for (const [x, z, k] of [
          [-0.9, 1.0, 1],
          [0.7, -0.4, 1],
          [2.4, -2, 1],
          [-2.6, -1.6, 1],
          [-0.6, -3.4, 1],
          [4.2, -4.4, 1],
          [-4.8, -4.6, 1],
          [1.8, -6, 1],
        ])
          s.prop('pony', x, z, k * 1.12, 2.35, { ink: 0.01 });
      },
      cam: {
        p: [
          [-3.4, 1.25, 4.4],
          [-2.6, 1.3, 4.5],
        ],
        t: [
          [-0.2, 1.15, -1],
          [0.1, 1.15, -1],
        ],
        ease: 'lin',
        fov: 34,
        fit: [-0.6, 1.2, 0.8],
        w: 1.2,
      },
    },
    {
      ...seat(3, { d: { do: 'idle' } }),
      at: 0.84,
      cam: {
        p: [
          [0.95, 0.62, 1.5],
          [0.75, 0.66, 1.2],
        ],
        t: [
          [-0.45, 0.72, -0.5],
          [-0.62, 0.86, -0.55],
        ],
        fov: [36, 32],
        fit: [-0.75, 0.9, -0.5],
        w: 0.5,
      },
      out: ['#0d0710', 0.25],
      build(s) {
        s.gaze('d', [0, 0.4, -0.2]);
      },
      run(s) {
        const k = 1 - span(s.u, 0.1, 0.85) * 0.8;
        s.look({ ...DARK_GER, lamp: 5 * k, key: ['#ffb066', 0.3 * k], hemi: ['#6d4a6c', '#170e22', 0.3 + 0.35 * k] });
      },
    },
  ],
  // So a Naadam is called with no prize. Whoever is left standing takes the ninth strand into the red waste, alone.
  prologue_2: (x) => [
    {
      set: 'naadam',
      cast: Object.fromEntries(
        ['khuder', 'nomin', 'tomor', 'tselmeg'].map((id, i) => [
          id,
          { id, x: (i - 1.5) * 1.15, z: 0.2 - (i % 2) * 0.5, yaw: AWAY + (i - 1.5) * 0.12, do: 'stand' },
        ]),
      ),
      build(s) {
        s.sfx('horn', 0.7);
        s.stage.cheer = 0;
      },
      cam: {
        p: [
          [-2.4, 0.5, 3.4],
          [0.4, 1.9, 5.6],
        ],
        t: [
          [-0.4, 1.35, -2],
          [0, 1.2, -3],
        ],
        fov: [36, 34],
        fit: [0, 1.4, 0],
        w: 1.7,
      },
    },
    {
      at: 0.4,
      set: 'waste',
      hide: 'all',
      look: BLACK,
      build(s) {
        s.h = s.hair(
          [
            [0, 1.95, 0],
            [0.05, 1.6, 0.03],
            [-0.02, 1.25, 0],
            [0.03, 0.95, 0.02],
          ],
          0.0055,
          0.9,
        );
        s.sfx('strand', 1);
      },
      run(s) {
        s.h.rotation.z = Math.sin(s.t * 1.2) * 0.02;
        if (rnd() < 0.15) s.spark((rnd() - 0.5) * 0.2, 1 + rnd(), 0.05, { s: 0.02, r: 0.9, gc: 0.95, b: 1, vy: 0.002 });
      },
      cam: {
        p: [
          [0.3, 1.45, 2.1],
          [0.1, 1.5, 1.7],
        ],
        t: [0, 1.42, 0],
        fov: 32,
        fit: [0, 1.42, 0],
        w: 0.3,
      },
    },
    {
      at: 0.6,
      set: 'waste',
      look: { reach: 7 },
      hide: ['bones'],
      cast: {
        me: who(x, {
          as: 'dark',
          x: -0.6,
          z: 1.6,
          yaw: AWAY,
          do: 'walk',
          path: {
            p: [
              [-0.5, 2.2],
              [-0.9, -2.6],
            ],
          },
        }),
      },
      build(s) {
        s.add(
          MAKE.marks(
            Array.from({ length: 16 }, (_, i) => [-0.42 - (i % 2 ? 0.09 : -0.09) - (3.8 - i * 0.1) * 0.0, 4.2 - i * 0.32, 0, 1]),
            '#3a1512',
            0.55,
          ),
        );
        s.sfx('wind', 0.6);
      },
      cam: {
        p: [
          [-0.3, 0.55, 5.4],
          [-0.2, 0.8, 6.4],
        ],
        t: [
          [-0.7, 1.5, -2],
          [-0.8, 1.9, -4],
        ],
        ease: 'out',
        fov: [30, 28],
        fit: [-0.8, 1.4, -1],
        w: 1.1,
      },
    },
  ],
  // ---- who you are
  story_khuder: () => [
    {
      set: 'naadam',
      look: { speed: 0.3 },
      in: ['#0d0710', 0.2],
      cast: {
        me: { id: 'khuder', x: 0.35, z: 0, yaw: -0.5, do: 'stand', over: 'down' },
        b: { id: 'khuder', tint: '#8fa2d8', x: -0.75, z: 0.35, yaw: R, do: 'ground', tt: 55, mood: 'blink' },
      },
      build(s) {
        s.gaze('me', [-1.3, 0.1, 0.4]);
      },
      cam: {
        p: [
          [2.6, 2.3, 5.2],
          [1.5, 1.5, 4.0],
        ],
        t: [
          [-0.1, 0.8, 0],
          [-0.05, 0.95, 0],
        ],
        fov: 32,
        fit: [-0.1, 1.0, 0],
        w: 1.1,
      },
    },
    {
      at: 0.36,
      keep: 1,
      cam: {
        p: [
          [-0.55, 1.0, 1.5],
          [-0.35, 1.15, 1.25],
        ],
        t: [
          [0.32, 1.55, 0],
          [0.33, 1.6, 0],
        ],
        fov: 32,
        roll: -0.03,
        fit: 'me',
        w: 0.34,
      },
      start(s) {
        s.gaze('me', [-0.9, 0.3, 0.6]);
      },
    },
    {
      at: 0.64,
      set: 'naadam',
      cast: { me: { id: 'khuder', x: 0, z: 0, yaw: 0.2, do: 'win', rate: 0.8 } },
      build(s) {
        s.stage.cheer = 3;
        s.sfx('cheer', 0.7);
      },
      cam: {
        p: [
          [1.7, 0.35, 2.6],
          [-0.4, 0.45, 3.1],
        ],
        t: [
          [0, 1.35, 0],
          [0, 1.4, 0],
        ],
        fov: [40, 36],
        hand: 0.3,
        fit: 'me',
        w: 0.95,
      },
    },
  ],
  story_nomin: () => [
    {
      set: 'waste',
      hide: ['bones'],
      in: ['#0d0710', 0.15],
      build(s) {
        s.f = s.falcon(1.7);
        s.h = MAKE.line(
          [
            [0, 0, 0],
            [-0.05, -0.18, -0.05],
            [-0.02, -0.34, -0.16],
            [0.03, -0.5, -0.3],
          ],
          WHITE,
          0.007,
        );
        s.f.add(s.h);
        s.sfx('falcon', 0.9);
        s.wind = 0.4;
      },
      run(s) {
        const k = s.u;
        s.f.position.set(-2.6 + 4.2 * k, 2.1 + Math.sin(k * 3) * 0.5, -2 + 2.6 * k);
        s.f.rotation.set(-0.1, 1.0, Math.sin(s.t * 2) * 0.15);
        s.f.flap = Math.sin(s.t * 2.2) > 0.2 ? 0.2 : 1;
      },
      cam: {
        p: [
          [1.4, 1.2, 4.4],
          [2.0, 1.7, 4.2],
        ],
        t: (k, o, s) => o.copy(s.f.position),
        ease: 'lin',
        fov: [30, 34],
        w: 0.8,
        fit: null,
      },
    },
    {
      at: 0.44,
      set: 'orkhon',
      hide: ['falcon'],
      cast: { me: { id: 'nomin', x: 0, z: 0, yaw: 0.75, do: 'stand', without: /^(bow|horn|string)$/ } },
      build(s) {
        s.over('me', 'up', 1, 1);
        s.f = s.falcon(1.15);
        s.sfx('wind', 0.5);
      },
      run(s) {
        const h = s.a.me.at('handL', (s.v ??= s.f.position.clone())),
          k = ease.out(Math.min(1, s.u / 0.55));
        s.f.position.set(h.x + (1 - k) * 3.2, h.y + 0.12 + (1 - k) * 1.3, h.z - (1 - k) * 1.4);
        s.f.rotation.set(-0.25 - k * 0.5, -1.0, 0);
        s.f.flap = 1 - k * 0.98;
        s.f.fold = k;
        s.a.me.look2 = [h.x + (1 - k) * 2, h.y + 0.2 + (1 - k), h.z + 0.1];
      },
      on: [[0.5, (s) => s.sfx('cloth', 0.8)]],
      cam: {
        p: [
          [-0.9, 1.15, 2.6],
          [-0.35, 1.35, 1.9],
        ],
        t: [
          [0.35, 1.75, 0],
          [0.2, 1.8, 0],
        ],
        fov: 34,
        hand: 0.4,
        fit: 'me',
        w: 0.55,
      },
    },
    {
      at: 0.72,
      set: 'orkhon',
      hide: ['falcon', 'ger', 'tug_white', 'pony'],
      look: SUNSET,
      cast: {
        me: {
          id: 'nomin',
          as: 'dark',
          x: 0,
          z: 0,
          do: 'walk',
          path: {
            p: [
              [-1.7, -0.5],
              [1.5, -0.9],
            ],
          },
        },
      },
      build(s) {
        s.l = MAKE.line(
          [
            [-9, 4.6, -8],
            [-3, 5.4, -9],
            [3, 4.2, -10],
            [9, 2.4, -12],
            [16, 0.6, -14],
          ],
          '#ffe6a0',
          0.03,
          0.9,
        );
        s.g.add(s.l);
      },
      run(s) {
        s.l.userData.draw(0.15 + s.u);
      },
      cam: {
        p: [
          [-0.6, 0.7, 6.4],
          [0.5, 0.8, 6.6],
        ],
        t: [
          [-0.2, 2.0, -1],
          [0.7, 2.0, -1],
        ],
        ease: 'lin',
        fov: 34,
        fit: null,
        w: 1.8,
      },
    },
  ],
  story_tomor: () => [
    {
      set: 'altai',
      hide: 'all',
      look: { ...NIGHT, aurora: 0, ground: ['#7f95ab', '#6c839c', '#8398ab'], tufts: 0 },
      in: ['#0d0710', 0.15],
      cast: { me: { id: 'tomor', x: 0, z: 0.3, yaw: 0, do: 'stand' } },
      build(s) {
        for (let i = 0; i < 9; i++) s.tug((i - 4) * 1.25 + 0.4, -1.4 - (i % 2) * 0.7, { ry: i });
        s.wind = 0.5;
      },
      run(s) {
        s.wind = 0.5 * (1 - span(s.u, 0.3, 0.9));
      },
      cam: {
        p: [
          [-3.0, 1.1, 5.0],
          [-1.6, 1.2, 4.2],
        ],
        t: [
          [0.1, 1.6, -0.6],
          [0, 1.6, -0.4],
        ],
        fov: 36,
        fit: 'me',
        w: 1.2,
      },
    },
    {
      at: 0.5,
      set: 'altai',
      hide: 'all',
      look: { ...NIGHT, aurora: 0, ground: ['#7f95ab', '#6c839c', '#8398ab'], tufts: 0 },
      cast: { me: { id: 'tomor', x: 0, z: 0, yaw: 0.25, do: 'ground', tt: 59, mood: 'blink', without: /^blade$/ } },
      build(s) {
        s.wind = 0;
        s.tug(-0.9, -0.9);
        s.tug(1.3, -1.6);
        s.sh = s.give('me', 'handR', MAKE.shears(), [0.02, 0, 0.06], [1.2, 0.4, 0]);
        s.act('me', 'getup');
        s.a.me.rate = 0.0001;
      },
      on: [
        [0.3, (s) => ((s.a.me.rate = 0.3), (s.a.me.mood = null), s.sfx('plates', 0.7))],
        [0.62, (s) => (s.act('me', 'kneel'), s.gaze('me', [0.1, 0.5, 0.8]))],
      ],
      cam: {
        p: [
          [0.9, 0.6, 2.9],
          [0.55, 0.95, 2.4],
        ],
        t: [
          [0, 0.5, 0],
          [0, 1.02, 0],
        ],
        fov: 34,
        fit: 'me',
        w: 0.6,
      },
    },
    {
      at: 0.82,
      set: 'altai',
      hide: 'all',
      look: { ...BLACK },
      cast: { me: { id: 'tomor', x: 0, z: 0, yaw: 0.1, do: 'stand', without: /^blade$/, over: 'behold' } },
      build(s) {
        s.sh = s.give('me', 'handR', MAKE.shears(), [0, 0.1, 0.04], [0.1, 0.5, 0.2]);
        s.a.me.mood = 'blink';
      },
      on: [[0.3, (s) => ((s.a.me.mood = null), s.gaze('me', 'cam'))]],
      cam: {
        p: [
          [0.15, 1.5, 2.0],
          [0.05, 1.55, 1.6],
        ],
        t: [
          [-0.06, 1.5, 0],
          [-0.06, 1.56, 0],
        ],
        fov: 32,
        fit: 'me',
        w: 0.4,
      },
    },
  ],
  story_tselmeg: () => [
    {
      set: 'khuvsgul',
      hide: ['ovoo', 'tug_white'],
      in: ['#0d0710', 0.15],
      cast: { me: { id: 'tselmeg', x: 0, z: 0, yaw: 0.5, do: 's2', tt: 0, rate: 0.7 } },
      build(s) {
        s.beat = 0;
      },
      run(s) {
        const b = Math.floor(s.u * 4);
        if (b !== s.beat && b < 4) {
          s.beat = b;
          s.a.me.tt = 0;
          s.sfx('drum', 1 - b * 0.22);
          const h = s.a.me.at('drum');
          for (const g of [0.05, 0.03]) s.ring(h.x, h.y, h.z + 0.1, { gs: g, a: 0.9 - b * 0.22, life: 34 });
        }
      },
      cam: {
        p: [
          [2.0, 1.0, 3.6],
          [0.6, 1.2, 4.2],
        ],
        t: [
          [0, 1.35, 0],
          [0, 1.4, 0],
        ],
        fov: 36,
        fit: 'me',
        w: 0.9,
      },
    },
    {
      at: 0.5,
      set: 'khuvsgul',
      hide: 'all',
      look: { ...NIGHT, aurora: 0.2, fog: ['#142746', 6, 26] },
      cast: { me: { id: 'tselmeg', x: -0.5, z: 0.3, yaw: 0.5, do: 'stand', over: 'listen' } },
      build(s) {
        s.d = s.prop('fan3', 1.15, -1.5, 1.05, -0.4, { spirit: '#8fdcff' });
      },
      run(s) {
        const k = span(s.u, 0.15, 0.6);
        s.d.userData.lk.flashColor.value.setRGB(0.4 * k, 0.75 * k, k);
        s.d.visible = k > 0.02;
        if (rnd() < 0.3 * k) s.smoke(1.15 + (rnd() - 0.5) * 0.6, 0.2 + rnd() * 1.4, -1.4, { r: 0.4, g: 0.7, b: 1, a: 0.16, s: 0.2 });
      },
      on: [
        [0.4, (s) => (s.sfx('drum', 0.4), s.ring(-0.1, 1.5, 0.7, { gs: 0.015, a: 0.5 }))],
        [0.52, (s) => (s.sfx('drum', 0.4), s.ring(-0.1, 1.5, 0.7, { gs: 0.015, a: 0.5 }))],
        [0.75, (s) => s.gaze('me', 'cam')],
      ],
      cam: {
        p: [
          [-0.3, 1.45, 2.4],
          [-0.35, 1.5, 1.8],
        ],
        t: [
          [0.05, 1.45, 0],
          [-0.25, 1.5, 0],
        ],
        ease: 'push',
        fov: 34,
        fit: 'me',
        w: 0.55,
      },
    },
  ],
  story_salkhi: () => [
    {
      set: 'orkhon',
      hide: ['tug_white', 'pony', 'falcon'],
      in: ['#0d0710', 0.12],
      cast: { me: { id: 'salkhi', x: -7, z: 0, yaw: R, do: 'gallop', path: { v: [6.6, 0] } } },
      build(s) {
        s.sfx('horse', 1);
      },
      run(s) {
        if (s.a.me.px > 7) s.a.me.px = -7;
        if (rnd() < 0.7) s.smoke(s.a.me.px - 0.8, 0.12, 0.1, { k: 4, r: 0.72, g: 0.55, b: 0.38, a: 0.6, s: 0.12, gs: 0.01, life: 34 });
      },
      cam: {
        p: (k, o, s) => o.set(s.a.me.px * 0.96 + 0.9, 0.9, 4.0 - k * 0.6),
        t: (k, o, s) => o.set(s.a.me.px * 0.96 + 0.2, 1.45, 0),
        fov: 38,
        hand: 1.4,
        fit: null,
        w: 1.3,
      },
    },
    {
      at: 0.36,
      set: 'orkhon',
      hide: 'all',
      look: { ...NIGHT, speed: 0.03 },
      build(s) {
        s.wind = 0;
        for (const [x, z] of [
          [-1.2, 0.6],
          [0.9, 0],
          [3, -1.2],
          [-3.1, -1.2],
          [-0.4, -2.6],
          [5, -3.2],
          [2, -4.4],
          [-4.8, -4],
        ])
          s.prop('pony', x, z, 1.1, -2.4);
      },
      cam: {
        p: [
          [2.6, 1.3, 4.6],
          [1.6, 1.35, 4.4],
        ],
        t: [
          [0, 1.2, -0.6],
          [-0.2, 1.2, -0.6],
        ],
        ease: 'lin',
        fov: 34,
        fit: [0, 1.2, 0],
        w: 1.3,
      },
    },
    {
      at: 0.6,
      set: 'orkhon',
      hide: ['tug_white', 'ger', 'pony', 'falcon'],
      look: { ...NIGHT },
      cast: { me: { id: 'salkhi', x: 0, z: -7, yaw: 0.12, do: 'gallop', path: { v: [0.5, 5.4] } } },
      build(s) {
        s.sfx('horse', 0.9);
        s.sfx('neigh', 0.6, 0, 1.2);
      },
      run(s) {
        if (s.a.me.pz > 1.2) s.a.me.path = null;
        if (s.a.me.pz > 1 && s.a.me.show === 'gallop') s.act('me', 'win');
        if (rnd() < 0.6) s.smoke(s.a.me.px, 0.12, s.a.me.pz - 0.8, { k: 4, r: 0.4, g: 0.46, b: 0.6, a: 0.5, s: 0.12, gs: 0.01, life: 34 });
      },
      cam: {
        p: [
          [1.1, 0.45, 5.6],
          [1.9, 0.6, 6.0],
        ],
        t: (k, o, s) => o.set(s.a.me.px, 1.35, s.a.me.pz + 0.4),
        fov: [30, 36],
        hand: 0.8,
        fit: null,
        w: 1.1,
      },
    },
  ],
  // Three heads, one stomach. The first is hungry, the second angry, and the third remembers being a man.
  story_mangas: () => {
    const m = { id: 'mangas', x: 0, z: 0, yaw: 0, do: 'idle' };
    return [
      {
        set: 'waste',
        look: { hemi: ['#a8483a', '#240f20', 1.1] },
        in: ['#0d0710', 0.2],
        cast: { m },
        cam: {
          p: [
            [0.3, 0.3, 4.4],
            [0.1, 0.45, 3.6],
          ],
          t: [
            [0, 1.4, 0],
            [0, 1.6, 0],
          ],
          fov: 36,
          hand: 0.5,
          fit: [0, 1.6, 0],
          w: 0.95,
        },
      },
      { at: 0.24, keep: 1, start: (s) => ((s.a.m.mood = 'shout'), s.sfx('roar', 0.5)), cam: HEAD('m', 0, -0.35, 1.6) },
      { at: 0.4, keep: 1, start: (s) => s.shake(0.05), cam: { ...HEAD('m', -1, -1.25, 1.25), roll: 0.08, hand: 1.6 } },
      {
        at: 0.56,
        keep: 1,
        start: (s) => ((s.a.m.mood = null), (s.slow = 0.35), s.sfx('wind', 0.4)),
        cam: { ...HEAD('m', 1, 0.35, 1.15), fov: [32, 27], hand: 0.2 },
      },
    ];
  },
  // ---- 1. Nobody had put up a flag, because a flag with no wind is only washing. {me} came anyway, and stood in the middle.
  saga_1_0: (x) => [
    {
      set: 'naadam',
      look: FLAT,
      hide: ['fans', 'tug_white', 'pony'],
      in: ['#0d0710', 0.3],
      build(s) {
        s.wind = 0;
        s.tug(1.5, 0.7, { ry: 0.3 });
        s.tug(-3.4, -2.6);
        s.tug(3.9, -3.4);
        s.sfx('wind', 0.12);
      },
      cam: {
        p: [
          [0.5, 0.55, 3.5],
          [0.2, 1.6, 4.0],
        ],
        t: [
          [0.9, 2.3, -1],
          [0.7, 1.7, -2],
        ],
        fov: 38,
        fit: [1.4, 2.4, 0.5],
        w: 0.8,
        lift: 0.03,
      },
    },
    {
      at: 0.36,
      set: 'naadam',
      look: FLAT,
      hide: ['tug_white', 'pony', 'ger'],
      cast: {
        me: who(x, {
          x: 0,
          z: -4.2,
          yaw: 0,
          do: 'walk',
          path: {
            p: [
              [0, -4.3],
              [0, -0.2],
            ],
          },
        }),
      },
      build(s) {
        s.wind = 0;
      },
      run(s) {
        const f = Math.floor(s.a.me.gone / 0.72);
        if (f !== s.f) s.sfx('step_grass', 0.7);
        s.f = f;
      },
      cam: {
        p: [
          [0.5, 1.0, 9.5],
          [0.35, 1.05, 8.8],
        ],
        t: [
          [0, 1.3, -2],
          [0, 1.25, 0],
        ],
        ease: 'lin',
        fov: [17, 19],
        fit: 'me',
        w: 0.95,
      },
    },
    {
      at: 0.72,
      set: 'naadam',
      look: { ...FLAT, reach: 7 },
      hide: ['tug_white', 'pony'],
      cast: { me: who(x, { x: 0, z: 0, yaw: 0, do: 'stand', gaze: x.me === 'salkhi' ? null : [-3, 1.5, 3] }) },
      build(s) {
        s.wind = 0;
      },
      on: [
        [0.35, (s) => s.gaze('me', [3, 1.5, 3])],
        [0.7, (s) => (s.gaze('me', 'cam'), s.sfx('ooh', 0.35))],
      ],
      cam: {
        p: [
          [-1.5 * x.k, 0.4, 2.6 * x.k],
          [0.1, x.y - 0.1, 2.0 * x.k],
        ],
        t: [
          [0, 1.3, 0],
          [0, x.y, 0],
        ],
        ease: 'io',
        fov: 34,
        fit: 'me',
        w: 0.6 * x.k,
      },
    },
  ],
  // Lose, and you go home. Win, and the old people tie a white hair to your banner and stop looking you in the eye.
  saga_1_1: (x) => [
    {
      set: 'naadam',
      look: { ...FLAT, speed: 0.1 },
      hide: ['tug_white', 'pony'],
      cast: { me: who(x, { x: -1.0 * x.k, z: 0, yaw: R, do: 'idle' }), op: foe(x, { x: 1.0, z: 0, yaw: L, do: 'idle' }) },
      cam: {
        p: [
          [0, 0.35, 5.0],
          [0, 0.6, 4.3],
        ],
        t: [0, 1.25, 0],
        fov: 32,
        fit: [0, 1.3, 0],
        w: 1.45 * x.k,
      },
    },
    {
      at: 0.36,
      set: 'naadam',
      look: { ...FLAT },
      hide: ['fans', 'tug_white', 'pony'],
      build(s) {
        s.wind = 0;
        s.tug(0.2, 0, { ry: 0.5 });
        s.old = people(s, [[-0.55, 0.25, 0.9, 3, 0.96]])[0];
        s.h = s.hair(
          [
            [0.56, 2.3, 0.26],
            [0.6, 1.95, 0.29],
            [0.57, 1.55, 0.27],
          ],
          0.004,
          0.3,
        );
      },
      run(s) {
        s.h.userData.draw(span(s.u, 0.05, 0.45));
      },
      on: [[0.1, (s) => s.sfx('strand', 1)]],
      cam: {
        p: [
          [1.4, 1.5, 2.4],
          [1.1, 1.75, 2.0],
        ],
        t: [
          [-0.05, 1.75, 0],
          [0.05, 1.85, 0],
        ],
        fov: 34,
        fit: [0, 1.85, 0.1],
        w: 0.7,
      },
    },
    {
      at: 0.72,
      set: 'naadam',
      look: { ...FLAT },
      hide: ['fans', 'tug_white', 'pony'],
      cast: { me: who(x, { x: 0, z: 0.9, yaw: 0.35, do: 'stand', gaze: [2, 1.5, -2] }) },
      build(s) {
        s.old = people(s, [
          [-1.7, -0.7, 0.4, 3],
          [-0.8, -1.3, 0.2, 1],
          [0.85, -1.2, -0.2, 0],
          [1.8, -0.6, -0.5, 2],
          [2.8, -1.3, -0.4, 4],
          [-2.8, -1.4, 0.5, 2],
        ]);
        s.r = s.old.map((o) => o.rotation.y);
      },
      run(s) {
        // one after another they turn their backs
        s.old.forEach((o, i) => (o.rotation.y = s.r[i] + span(s.u, 0.08 + i * 0.09, 0.4 + i * 0.09) * (i % 2 ? 2.9 : -2.9)));
      },
      cam: {
        p: [
          [0.3, 1.45, 4.4 * x.k],
          [0.15, 1.5, 3.6 * x.k],
        ],
        t: [0, 1.4, -0.3],
        fov: 32,
        fit: 'me',
        w: 0.8,
      },
    },
  ],
  // The first hair went on. It should have moved a little. We all watched it not move.
  saga_1_z: (x) => [
    {
      set: 'naadam',
      look: { ...FLAT, speed: 0.02 },
      hide: ['tug_white', 'pony'],
      cast: { me: who(x, { x: -1.15, z: -0.9, yaw: 0.6, do: 'stand', gaze: [0.4, 2.3, 0.4] }) },
      music: null,
      build(s) {
        s.wind = 0;
        s.tug(0.35, 0, { ry: 0.5 });
        s.h = s.hair(
          [
            [0.68, 2.35, 0.26],
            [0.72, 2.0, 0.29],
            [0.69, 1.55, 0.27],
          ],
          0.0035,
          0.3,
        );
      },
      cam: {
        p: [
          [1.3, 1.3, 4.6],
          [0.95, 1.6, 3.0],
        ],
        t: [
          [-0.2, 1.55, 0],
          [0.1, 1.72, 0.1],
        ],
        ease: 'io',
        fov: [34, 30],
        fit: [0.25, 1.95, 0.1],
        w: 0.65,
      },
    },
    {
      at: 0.52,
      keep: 1,
      start: (s) => s.sfx('strand', 0.5),
      cam: {
        p: [
          [0.95, 1.7, 1.6],
          [0.86, 1.72, 1.35],
        ],
        t: [0.62, 1.78, 0.2],
        ease: 'lin',
        fov: 26,
        fit: [0.66, 1.8, 0.25],
        w: 0.2,
      },
    },
  ],
  // ---- 2. Every herd standing still, facing the same way. One horse was running. There was a boy on her, for the moment.
  saga_2_0: () => [
    {
      set: 'orkhon',
      hide: 'all',
      look: {
        ...FLAT,
        key: ['#e6ecf4', 1.7],
        fog: ['#c2ccd4', 12, 60],
        sky: ['#6f8494', '#a4b4bd', '#cfd6d8'],
        ground: ['#9a946a', '#827d58', '#b0a27c'],
      },
      in: ['#0d0710', 0.3],
      build(s) {
        for (let i = 0; i < 15; i++)
          s.prop('pony', -6 + (i % 5) * 2.7 + Math.floor(i / 5) * 0.9, 1.2 - Math.floor(i / 5) * 2.4 - (i % 2) * 0.7, 1.05, R);
      },
      cam: {
        p: [
          [-5.4, 1.35, 5.2],
          [-2.6, 1.2, 5.0],
        ],
        t: [
          [-1.6, 1.15, -1],
          [0.4, 1.15, -1],
        ],
        ease: 'lin',
        fov: 34,
        fit: [0, 1.2, 0],
        w: 1.8,
      },
    },
    {
      at: 0.5,
      set: 'orkhon',
      hide: 'all',
      cast: { h: { id: 'salkhi', x: -6.5, z: 0.4, yaw: R, do: 'gallop', path: { v: [6.4, 0] } } },
      build(s) {
        for (let i = 0; i < 7; i++) s.prop('pony', -7 + i * 2.4, -2.2 - (i % 2) * 1.2, 1.05, L);
        s.sfx('horse', 1.1, -0.4);
      },
      run(s) {
        if (s.a.h.px > 9) s.a.h.px = -9;
        if (rnd() < 0.8) s.smoke(s.a.h.px - 0.8, 0.12, 0.6, { k: 4, r: 0.72, g: 0.55, b: 0.38, a: 0.6, s: 0.12, gs: 0.01, life: 34 });
      },
      cam: {
        p: (k, o, s) => o.set(s.a.h.px * 0.97 + 1.5 - k, 0.75, 4.2),
        t: (k, o, s) => o.set(s.a.h.px * 0.97 + 0.3, 1.35, 0),
        fov: 36,
        hand: 1.5,
        fit: null,
        w: 1.3,
      },
    },
    {
      at: 0.76,
      set: 'orkhon',
      hide: ['tug_white', 'ger', 'pony', 'falcon'],
      cast: {
        h: { id: 'salkhi', bare: 1, x: -2.4, z: 0, yaw: R, do: 'gallop', path: { v: [6.2, 0] } },
        b: { id: 'boy', x: 0, z: 0, yaw: R, do: 'ride' },
      },
      build(s) {
        s.sfx('horse', 1);
      },
      run(s) {
        const b = s.a.b,
          h = s.a.h;
        if (s.t < 0.55) {
          const q = h.at('saddle');
          b.px = q.x - 0.02;
          b.py = q.y - 0.7;
          b.pz = q.z;
          b.mood = 'shout';
        } else {
          if (!s.off) {
            s.off = [b.px, b.py, s.t];
            s.act('b', 'fall');
            b.tt = 8;
            s.sfx('cloth', 1);
          }
          const k = Math.min(1, (s.t - s.off[2]) / 0.6);
          b.px = s.off[0] + (0.9 - s.off[0]) * k;
          b.py = Math.max(0, s.off[1] * (1 - k) + Math.sin(k * Math.PI) * 0.8);
          b.pz = 0.5 * k;
          if (k === 1 && !s.down) {
            s.down = 1;
            s.sfx('bodyfall', 0.8);
            s.fx.puff(b.px, 0, 12, 0.05);
            b.mood = 'pain';
          }
          if (s.down && s.t > s.off[2] + 1.6) b.mood = null;
        }
        if (s.t < 1 && rnd() < 0.7)
          s.smoke(h.px - 0.8, 0.12, 0.2, { k: 4, r: 0.72, g: 0.55, b: 0.38, a: 0.6, s: 0.12, gs: 0.01, life: 34 });
      },
      on: [[0.8, (s) => s.gaze('b', [8, 1.2, 0])]],
      cam: {
        p: [
          [1.0, 0.45, 4.2],
          [0.95, 0.55, 2.9],
        ],
        t: [
          [0.4, 1.1, 0],
          [0.8, 0.75, 0.3],
        ],
        fov: 36,
        hand: 0.5,
        fit: [0.8, 0.9, 0.4],
        w: 0.9,
      },
    },
  ],
  // She was not running away. She was running to find out how big the quiet was.
  saga_2_1: () => [
    {
      set: 'orkhon',
      hide: 'all',
      look: { ...DAWN, fog: ['#e0b49c', 24, 110] },
      cast: { h: { id: 'salkhi', bare: 1, x: -5, z: -9, yaw: R, do: 'gallop', path: { v: [2.6, 0] } } },
      build(s) {
        s.sfx('horse', 0.4);
      },
      run(s) {
        if (rnd() < 0.7)
          s.smoke(s.a.h.px - 0.9, 0.2, -9, { k: 0, r: 0.85, g: 0.66, b: 0.5, a: 0.3, s: 0.2, gs: 0.014, life: 120, vx: -0.004 });
      },
      cam: {
        p: [
          [0, 2.2, 6],
          [0, 5.2, 10],
        ],
        t: [
          [0, 2.2, -14],
          [0, 3.2, -14],
        ],
        ease: 'out',
        fov: [34, 40],
        fit: null,
      },
    },
    {
      at: 0.5,
      set: 'orkhon',
      hide: 'all',
      look: { ...DAWN },
      cast: { h: { id: 'salkhi', bare: 1, x: 0, z: 0, yaw: 0.9, do: 'idle' } },
      music: null,
      build(s) {
        s.wind = 0;
      },
      run(s) {
        const m = s.a.h.at('mouth');
        if (s.life % 1.9 < 0.5 && rnd() < 0.6)
          s.smoke(m.x + 0.1, m.y, m.z + 0.05, { vx: 0.007, vy: 0.002, s: 0.05, gs: 0.004, a: 0.4, life: 46, r: 1, g: 0.95, b: 0.92 });
      },
      cam: {
        p: [
          [2.5, 1.35, 3.0],
          [2.0, 1.45, 2.4],
        ],
        t: [
          [0.55, 1.5, 0.5],
          [0.62, 1.55, 0.5],
        ],
        ease: 'io',
        fov: [32, 28],
        fit: [0.6, 1.6, 0.5],
        w: 0.55,
      },
    },
  ],
  // She let {me} touch her neck. There was a white hair in her mane that was not hers.
  saga_2_z: (x) => [
    {
      set: 'orkhon',
      hide: ['pony', 'tug_white', 'falcon'],
      look: SUNSET,
      cast: {
        h: { id: 'salkhi', bare: 1, x: 0.35, z: -0.25, yaw: L, do: 'idle' },
        me: who(x, { x: -1.0, z: 0.72, yaw: 1.95, do: 'stand', gaze: [-0.3, 1.6, -0.1], without: /^(bow|horn|string|blade|drum)$/ }),
      },
      on: [[0.12, (s) => s.over('me', 'reach')]],
      build(s) {
        s.sfx('neigh', 0.25);
      },
      cam: {
        p: [
          [-1.7, 1.3, 4.0],
          [-1.1, 1.45, 3.1],
        ],
        t: [
          [-0.5, 1.35, 0],
          [-0.55, 1.45, 0],
        ],
        fov: 32,
        fit: [-0.7, 1.5, 0.2],
        w: 0.95,
      },
    },
    {
      at: 0.46,
      keep: 1,
      start(s) {
        const n = s.a.h.at('mouth');
        s.h = s.hair(
          [
            [n.x + 0.44, 1.72, 0.0],
            [n.x + 0.5, 1.5, 0.04],
            [n.x + 0.47, 1.26, 0.06],
            [n.x + 0.53, 1.06, 0.05],
          ],
          0.0032,
          0.4,
        );
        s.sfx('strand', 1);
      },
      cam: {
        p: [
          [-0.6, 1.5, 1.75],
          [-0.45, 1.5, 1.45],
        ],
        t: [
          [-0.32, 1.42, 0],
          [-0.32, 1.42, 0],
        ],
        fov: 28,
        fit: [-0.32, 1.45, 0.05],
        w: 0.32,
      },
    },
  ],
  // ---- 3. At sunset every shadow on the field lay pointing east, except one. That one was walking.
  saga_3_0: () => [
    {
      set: 'naadam',
      look: { ...SUNSET, aim: [0, 0.4, 0] },
      hide: ['fans', 'tug_white', 'pony', 'ger'],
      in: ['#0d0710', 0.25],
      build(s) {
        s.wind = 0;
        for (const [x, z] of [
          [-3.6, -2.4],
          [-1.2, -2.9],
          [1.4, -2.4],
          [3.8, -3],
        ])
          s.tug(x, z);
        people(
          s,
          [
            [-2.6, 0.6, 0.6, 0],
            [-0.6, -0.8, -0.3, 1],
            [1.4, 0.9, 0.2, 2],
            [2.9, -0.6, -0.4, 3],
            [0.2, 1.9, 0.1, 4],
          ],
          { noShadow: 0 },
        );
      },
      cam: {
        p: [
          [-2.2, 2.4, 7.6],
          [0.2, 6.6, 6.4],
        ],
        t: [
          [0, 0.9, -0.6],
          [0.6, 0, -0.4],
        ],
        fov: 36,
        fit: [0.3, 0.5, 0],
        w: 2.2,
      },
    },
    {
      at: 0.52,
      set: 'naadam',
      look: { ...SUNSET, tufts: 0, aim: [0.4, 0.4, 0], off: [-6, 4.4, 0.9] },
      hide: 'all',
      cast: {
        m: {
          id: 'mangas',
          as: 'shade',
          x: -2.6,
          z: 0.6,
          do: 'walk',
          path: {
            p: [
              [-2.9, 0.5],
              [-1.0, 0.35],
            ],
          },
        },
      },
      build(s) {
        people(s, [
          [-3.2, -1.1, 0.4, 0],
          [-1.0, -1.7, -0.3, 1],
          [1.3, -1.3, 0.2, 2],
        ]);
        s.sfx('step_heavy', 0.3);
      },
      on: [
        [0.3, (s) => s.sfx('step_heavy', 0.4)],
        [0.55, (s) => s.sfx('step_heavy', 0.4)],
        [0.8, (s) => s.sfx('step_heavy', 0.4)],
      ],
      cam: {
        p: [
          [0.3, 5.4, 4.4],
          [1.9, 5.0, 4.4],
        ],
        t: [
          [0.1, 0, 0.2],
          [1.7, 0, 0.1],
        ],
        ease: 'lin',
        fov: 36,
        fit: (s) => [s.a.m.px + 1.5, 0.1, s.a.m.pz - 0.2],
        w: 1.7,
      },
    },
  ],
  // Three heads and no feet. From banner to banner, smelling each one, and then it smelled {me}.
  saga_3_1: (x) => [
    {
      set: 'naadam',
      hide: ['fans', 'tug_white', 'pony'],
      look: { ...SUNSET, key: ['#ff9a58', 2.6] },
      cast: {
        m: {
          id: 'mangas',
          as: 'dark',
          x: 0,
          z: -1.2,
          do: 'walk',
          path: {
            p: [
              [2.6, -1.1],
              [-0.5, -1.1],
            ],
          },
        },
      },
      build(s) {
        s.wind = 0;
        for (const q of [-2.7, -0.9, 0.9, 2.7]) s.tug(q, -0.45);
      },
      run(s) {
        // no feet: from the knees down it is only dust
        for (let i = 0; i < 2; i++)
          s.smoke(s.a.m.px + (rnd() - 0.5) * 1.1, 0.15 + rnd() * 0.45, -0.75 + rnd() * 0.3, {
            k: 4,
            r: 0.1,
            g: 0.06,
            b: 0.08,
            a: 0.75,
            s: 0.2,
            vy: 0.003,
            life: 26,
          });
      },
      on: [
        [0.3, (s) => s.sfx('wind', 0.35)],
        [0.7, (s) => s.sfx('wind', 0.35)],
      ],
      cam: {
        p: [
          [1.7, 0.9, 5.0],
          [-0.1, 1.0, 4.6],
        ],
        t: [
          [1.3, 1.6, -0.6],
          [-0.4, 1.6, -0.6],
        ],
        ease: 'lin',
        fov: 34,
        fit: [0.4, 1.7, -0.6],
        w: 1.5,
      },
    },
    {
      at: 0.62,
      set: 'naadam',
      hide: ['fans', 'tug_white', 'pony'],
      look: { ...SUNSET, key: ['#ff9a58', 2.2] },
      cast: {
        me: who(x, { x: 0.35, z: 0.9, yaw: 0.25, do: 'stand', gaze: [1, 1.5, 6] }),
        m: { id: 'mangas', as: 'dark', x: -0.5, z: -1.6, yaw: 0.3, do: 'idle' },
      },
      build(s) {
        s.wind = 0;
        s.e = [-0.33, 0, 0.33].map((q) => s.make('glow', q - 0.4, 1.84, -1.1, 0, 1, '#ff5a24', 0.26, 0));
      },
      run(s) {
        const k = span(s.u, 0.15, 0.7);
        s.a.m.pz = -1.9 + k * 1.15;
        s.a.m.k = 0.96;
        const h = s.a.m.at('mouth');
        s.e.forEach((g, i) => (g.position.set(h.x + (i - 1) * 0.34, h.y + 0.1, h.z + 0.2), (g.material.opacity = 0.85 * k)));
      },
      on: [
        [0.4, (s) => s.sfx('wind', 0.5)],
        [0.62, (s) => (s.yaw('me', -0.6, 1), s.gaze('me', [-0.6, 1.9, -1]))],
      ],
      cam: {
        p: [
          [1.1, 1.35, 4.2 * x.k],
          [0.7, 1.5, 3.2 * x.k],
        ],
        t: [
          [0.05, 1.55, 0],
          [0.05, 1.65, 0],
        ],
        fov: 32,
        hand: 0.5,
        fit: [0.1, 1.65, 0],
        w: 0.8,
      },
      out: ['#0d0710', 0.12],
    },
  ],
  // It went out like a lamp. There was a white hair in the ash, and the ash was still warm.
  saga_3_z: (x) => [
    {
      set: 'naadam',
      hide: ['fans', 'tug_white', 'pony'],
      look: { ...SUNSET, sky: ['#1c1c4a', '#8a3f58', '#e08a52'], key: ['#ff8f58', 1.8] },
      cast: {
        m: { id: 'mangas', as: 'dark', x: 0.7, z: -0.3, yaw: -0.5, do: 'hitL', rate: 0.4 },
        me: who(x, { x: -1.4 * x.k, z: 0.4, yaw: 1.3, do: 'stand', gaze: [0.7, 1.2, -0.3] }),
      },
      build(s) {
        s.sfx('vanish', 1);
      },
      run(s) {
        const k = 1 - span(s.u, 0.2, 0.75);
        s.a.m.size = 0.25 + 0.75 * k;
        s.a.m.root.visible = k > 0.02;
        for (let i = 0; i < 2; i++)
          s.smoke(0.7 + (rnd() - 0.5) * 0.9 * k, rnd() * 1.9 * k, -0.2, {
            k: 4,
            r: 0.14,
            g: 0.08,
            b: 0.1,
            a: 0.6,
            s: 0.12,
            vy: 0.012,
            life: 40,
          });
        if (rnd() < 0.5) s.spark(0.7 + (rnd() - 0.5) * 0.8, rnd() * 1.6 * k, 0, { r: 1, gc: 0.45, b: 0.15, vy: 0.012, s: 0.04 });
      },
      cam: {
        p: [
          [1.0, 1.1, 4.8],
          [0.6, 0.9, 4.3],
        ],
        t: [
          [-0.25, 1.15, 0],
          [-0.25, 1.0, 0],
        ],
        fov: 34,
        fit: [-0.2, 1.1, 0],
        w: 1.65,
      },
    },
    {
      at: 0.4,
      set: 'naadam',
      hide: 'all',
      look: { ...SUNSET, sky: ['#1c1c4a', '#8a3f58', '#e08a52'], key: ['#ff8f58', 1.3], tufts: 0 },
      build(s) {
        s.ash(0, 0, 0.5);
        s.em = Array.from({ length: 9 }, (_, i) =>
          s.make('glow', Math.sin(i * 2.3) * 0.26, 0.05, Math.cos(i * 1.7) * 0.2, 0, 1, '#ff6a2a', 0.14, 0.9),
        );
        s.hair(
          [
            [-0.2, 0.06, 0.05],
            [-0.06, 0.12, 0.0],
            [0.08, 0.07, 0.04],
            [0.24, 0.1, -0.03],
          ],
          0.0022,
          0.35,
        );
        s.lamp(0, 0.3, 0.1, 0.6, '#ff6a2a');
      },
      run(s) {
        s.em.forEach((g, i) => (g.material.opacity = (0.35 + 0.55 * Math.abs(Math.sin(s.life * 1.3 + i * 1.7))) * (1 - 0.55 * s.u)));
        if (rnd() < 0.12) s.smoke(0, 0.08, 0, { a: 0.2, s: 0.05, gs: 0.002, r: 0.7, g: 0.6, b: 0.62 });
      },
      cam: {
        p: [
          [0.5, 1.05, 1.25],
          [0.25, 0.8, 0.9],
        ],
        t: [0.02, 0.1, 0],
        fov: 32,
        fit: [0.02, 0.1, 0],
        w: 0.4,
      },
    },
  ],
  // ---- 4. Not enough wind to bend a candle. The only kind of night an archer trusts.
  saga_4_0: () => [
    {
      set: 'orkhon',
      hide: 'all',
      look: { ...BLACK, speed: 0, tufts: 0 },
      in: ['#0d0710', 0.25],
      build(s) {
        s.wind = 0;
        s.make('candle', 0, 1.0, 0);
        s.add(MAKE.flat(0.001, '#000'), 0, 0, 0);
        s.prop('stool', 0, 0, 2.55, 0.4, { dim: 0.6 });
        s.lamp(0.1, 1.45, 0.4, 2.2, '#ffb45a');
      },
      cam: {
        p: [
          [0.12, 1.32, 1.35],
          [0.02, 1.3, 1.0],
        ],
        t: [0, 1.24, 0],
        fov: 30,
        fit: [0, 1.25, 0],
        w: 0.26,
      },
    },
    {
      at: 0.45,
      set: 'orkhon',
      hide: 'all',
      look: { ...NIGHT, speed: 0, fog: ['#101c38', 5, 24], wx: 0 },
      cast: { n: { id: 'nomin', x: -1.3, z: -1.2, yaw: R, do: 's1', tt: 14, rate: 0.0001 } },
      build(s) {
        s.wind = 0;
        s.c = s.make('candle', 0.95, 0.6, 0.6, 0, 1.15);
        s.prop('stool', 0.95, 0.6, 1.53, 0.4, { dim: 0.7 });
        s.lamp(0.7, 1.0, 1.0, 1.7, '#ffb45a');
        s.gaze('n', [6, 1.5, -1.2]);
        s.sfx('bow_draw', 1);
      },
      on: [
        [
          0.62,
          (s) => {
            s.a.n.rate = 0.7;
            s.sfx('bow', 1);
            const h = s.a.n.at('handL');
            s.arrow = s.prop('arrow', h.x, h.z, 1, R, { y: h.y, noShadow: 1 });
          },
        ],
        [0.74, (s) => s.sfx('block', 0.4, 0.8)],
      ],
      run(s) {
        if (s.arrow) s.arrow.position.x += 24 * s.dt;
      },
      cam: {
        p: [
          [0.5, 1.05, 3.4],
          [0.25, 1.2, 3.0],
        ],
        t: [
          [-0.1, 1.15, -0.4],
          [-0.25, 1.25, -0.4],
        ],
        fov: 34,
        fit: [-0.3, 1.25, -0.5],
        w: 1.5,
      },
    },
  ],
  // She had followed her falcon’s line as far as it went. It ended at {me}. She had hoped for something that would hold still.
  saga_4_1: (x) => [
    {
      set: 'orkhon',
      hide: 'all',
      look: { ...NIGHT, speed: 0 },
      cast: {
        n: {
          id: 'nomin',
          x: -2,
          z: 0,
          do: 'walk',
          gaze: [2, 5, -6],
          path: {
            p: [
              [-2.2, 0.2],
              [0.6, -0.4],
            ],
          },
        },
      },
      build(s) {
        s.wind = 0;
        s.l = MAKE.line(
          [
            [-8, 5.6, -7],
            [-3, 4.9, -7],
            [2, 4.6, -7],
            [6, 3.4, -7],
            [11, 1.5, -7],
          ],
          '#ffe09a',
          0.022,
          0.95,
        );
        s.g.add(s.l);
      },
      run(s) {
        s.l.userData.draw(0.2 + s.u * 0.8);
      },
      cam: {
        p: [
          [-1.6, 0.5, 4.6],
          [0.6, 0.55, 4.8],
        ],
        t: [
          [-1.0, 2.0, -1],
          [0.8, 1.9, -1],
        ],
        ease: 'lin',
        fov: 40,
        fit: null,
        w: 1.6,
      },
    },
    {
      at: 0.4,
      set: 'orkhon',
      hide: 'all',
      look: { ...NIGHT, speed: 0 },
      cast: {
        me: who(x, { x: 1.3, z: -1.2, yaw: L + 0.25, do: 'stand' }),
        n: { id: 'nomin', x: -1.5, z: 0.7, yaw: 2.0, do: 'stand' },
      },
      build(s) {
        s.wind = 0;
        s.l = MAKE.line(
          [
            [-6, 5.2, -5],
            [-2, 4.2, -4],
            [0.6, 3.1, -2],
            [1.28, x.y + 0.45, -1.2],
          ],
          '#ffe09a',
          0.012,
          0.95,
        );
        s.g.add(s.l);
      },
      run(s) {
        s.l.userData.draw(0.25 + s.u * 1.6);
      },
      on: [[0.45, (s) => (s.sfx('strand', 0.8), s.gaze('me', 'n'))]],
      cam: {
        p: [
          [-2.5, 1.7, 3.0],
          [-2.2, 1.65, 2.5],
        ],
        t: [
          [0.5, 1.7, -1],
          [0.7, 1.6, -1],
        ],
        fov: 36,
        fit: [0.5, 1.65, -0.6],
        w: 1.2,
      },
    },
    {
      at: 0.7,
      set: 'orkhon',
      hide: 'all',
      look: { ...NIGHT, speed: 0 },
      cast: { n: { id: 'nomin', x: 0, z: 0, yaw: 0.9, do: 's1', tt: 14, rate: 0.0001, gaze: [3, 1.5, 3] } },
      on: [
        [0.5, (s) => (s.act('n', 'stand'), s.sfx('bow_draw', 0.5))],
        [0.62, (s) => s.gaze('n', [2, 0.8, 2.4])],
      ],
      cam: {
        p: [
          [0.9, 1.5, 2.1],
          [0.75, 1.55, 1.6],
        ],
        t: [
          [0.15, 1.5, 0.1],
          [0.08, 1.56, 0.05],
        ],
        fov: 30,
        fit: 'n',
        w: 0.38,
      },
    },
  ],
  // She counted her arrows and gave up her strand. Keep going that way, she said, and pointed at nothing at all.
  saga_4_z: (x) => [
    {
      set: 'orkhon',
      hide: 'all',
      look: { ...NIGHT, speed: 0.05 },
      cast: {
        n: { id: 'nomin', x: 0.75, z: 0, yaw: L + 0.35, do: 'stand', gaze: 'me', without: /^(bow|horn|string)$/ },
        me: who(x, { x: -0.85 * x.k, z: 0.1, yaw: R - 0.2, do: 'stand', gaze: 'n' }),
      },
      build(s) {
        s.over('n', 'offer', 1, 1);
        s.h = s.give(
          'n',
          'handR',
          MAKE.line(
            [
              [0, 0.06, 0],
              [0.02, -0.1, 0.02],
              [0, -0.26, 0],
              [0.03, -0.42, 0.01],
            ],
            WHITE,
            0.005,
          ),
        );
        s.give('n', 'handR', MAKE.glow('#dff1ff', 0.5, 0.45), [0, -0.12, 0]);
        s.sfx('strand', 0.9);
      },
      cam: {
        p: [
          [-0.4, 1.2, 3.3],
          [-0.05, 1.3, 2.6],
        ],
        t: [
          [0, 1.3, 0],
          [0.12, 1.32, 0],
        ],
        fov: 32,
        fit: [0, 1.35, 0],
        w: 1.05,
      },
    },
    {
      at: 0.55,
      set: 'orkhon',
      hide: 'all',
      look: { ...NIGHT, speed: 0.05 },
      cast: {
        n: { id: 'nomin', x: -0.7, z: 0.3, yaw: AWAY - 0.5, do: 'stand', without: /^(bow|horn|string)$/ },
        me: who(x, { x: 0.75, z: 0.5, yaw: AWAY - 0.25, do: 'stand' }),
      },
      on: [[0.12, (s) => (s.over('n', 'point'), s.sfx('cloth', 0.6))]],
      cam: {
        p: [
          [0.05, 1.5, 4.0],
          [0.1, 2.2, 6.4],
        ],
        t: [
          [0.1, 1.5, -2],
          [0.3, 1.9, -4],
        ],
        ease: 'io',
        fov: 34,
        fit: [0, 1.5, 0],
        w: 1.25,
      },
    },
  ],
  // ---- 5. Nine poles, and one man walking round them in the snow. A path as deep as his knee.
  saga_5_0: () => {
    const poles = (s) => {
        for (let i = 0; i < 9; i++) s.tug(Math.sin((i / 9) * 6.283) * 1.35, Math.cos((i / 9) * 6.283) * 1.35 - 0.6, { ry: i });
        ring(s, 0, -0.6, 2.5);
        s.wind = 0;
      },
      round = (r, a0, da) => (s) => {
        const t = s.a.t,
          a = a0 + da * s.u,
          px = t.px,
          pz = t.pz;
        t.px = Math.sin(a) * r;
        t.pz = Math.cos(a) * r - 0.6;
        if (s.t > 0) t.gone += Math.hypot(t.px - px, t.pz - pz);
        t.yaw = a + R;
        t.turn = R - t.yaw;
        const f = Math.floor(t.gone / 0.75);
        if (f !== s.f) s.sfx('step_snow', 0.8);
        s.f = f;
      },
      look = { mt: '#dfeaf2', key: ['#eef2f8', 2.0], tufts: 0, reach: 6 };
    return [
      {
        set: 'altai',
        hide: 'all',
        look,
        in: ['#e8eff4', 0.3],
        cast: { t: { id: 'tomor', do: 'walk' } },
        build: poles,
        run: round(2.5, -1.5, 2.1),
        cam: {
          p: [
            [0.6, 9.4, 5.2],
            [-0.3, 6.0, 7.4],
          ],
          t: [
            [0, 0, 0.6],
            [0, 0.3, 0.5],
          ],
          fov: 36,
          fit: [0, 0.6, 0],
          w: 2.6,
          far: 16,
        },
      },
      {
        at: 0.42,
        set: 'altai',
        hide: 'all',
        look,
        cast: { t: { id: 'tomor', do: 'walk' } },
        build: poles,
        run: round(2.5, -0.62, 1.15),
        cam: {
          p: [
            [-0.5, 0.28, 4.1],
            [0.4, 0.3, 4.2],
          ],
          t: [
            [-0.7, 0.42, 1.9],
            [0.7, 0.5, 1.9],
          ],
          ease: 'lin',
          fov: 34,
          fit: null,
          w: 0.9,
        },
      },
      {
        at: 0.7,
        set: 'altai',
        hide: 'all',
        look,
        cast: { t: { id: 'tomor', do: 'walk' } },
        build: poles,
        run: round(2.5, -0.35, 1.0),
        cam: {
          p: (k, o, s) => o.set(s.a.t.px + 1.15, 1.5, s.a.t.pz + 1.75 - k * 0.3),
          t: (k, o, s) => o.set(s.a.t.px + 0.12, 1.62, s.a.t.pz),
          fov: 32,
          hand: 0.8,
          fit: null,
          w: 0.55,
        },
      },
    ];
  },
  // I had the shears in my hand, he said. I could not look at the fire when I heard that. I had made his tea that night.
  saga_5_1: (x) => [
    {
      set: 'altai',
      hide: ['ger', 'tug_black'],
      look: { mt: '#dfeaf2', tufts: 0 },
      cast: {
        t: { id: 'tomor', x: 0.8, z: 0, yaw: L + 0.45, do: 'stand', gaze: 'me', without: /^blade$/ },
        me: who(x, { x: -0.85 * x.k, z: 0.25, yaw: R - 0.35, do: 'stand', gaze: 't' }),
      },
      build(s) {
        s.wind = 0;
        s.tug(1.9, -1.6);
        s.tug(-2.0, -2.2);
        s.over('t', 'behold');
      },
      on: [[0.4, (s) => s.gaze('t', [0.5, 1.1, 0.5])]],
      cam: {
        p: [
          [-1.9, 1.75, 2.4 * x.k],
          [-1.3, 1.7, 2.1 * x.k],
        ],
        t: [
          [0.25, 1.5, 0],
          [0.45, 1.55, 0],
        ],
        fov: 34,
        fit: [0.1, 1.6, 0],
        w: 0.95,
      },
    },
    {
      at: 0.4,
      set: 'home',
      look: DARK_GER,
      cast: { d: { ...SIT, do: 'idle', gaze: [0.1, 0.4, -0.1] } },
      on: [[0.3, (s) => s.gaze('d', [-3, 0.8, 1.2])]],
      cam: {
        p: [
          [0.45, 0.95, 1.0],
          [0.2, 1.02, 0.8],
        ],
        t: [
          [-0.8, 0.98, -0.58],
          [-0.86, 1.02, -0.58],
        ],
        fov: 32,
        hand: 0.25,
        fit: 'd',
        w: 0.36,
      },
    },
    {
      at: 0.7,
      set: 'altai',
      hide: 'all',
      look: { ...NIGHT, aurora: 0, ground: ['#7f95ab', '#6c839c', '#8398ab'], tufts: 0 },
      cast: {
        t: { id: 'tomor', x: -0.35, z: -0.75, yaw: 0.5, do: 'sit', mood: 'blink', over: 'down' },
        d: {
          ...STANDS,
          x: 1.7,
          z: -1.5,
          yaw: 2.5,
          do: 'walk',
          path: {
            p: [
              [1.35, -1.3],
              [2.4, -3.0],
            ],
          },
        },
      },
      build(s) {
        s.wind = 0;
        s.tug(-0.75, -1.25);
        s.tug(1.0, -2.6);
        s.tug(-2.4, -2.4);
        s.make('bowl', 0.5, 0.0, 0.3, 0, 1.4);
        s.lamp(0.6, 0.5, 0.7, 1.1, '#ffb066');
      },
      run(s) {
        if (rnd() < 0.3 * (1 - s.u * 0.7)) s.smoke(0.5, 0.16, 0.3, { s: 0.04, gs: 0.002, a: 0.24, life: 60, vy: 0.006 });
      },
      cam: {
        p: [
          [1.0, 0.5, 2.7],
          [0.9, 0.55, 2.5],
        ],
        t: [
          [0.35, 0.36, -0.2],
          [0.4, 0.48, -0.4],
        ],
        fov: 40,
        fit: [0.2, 0.5, -0.1],
        w: 0.8,
      },
    },
  ],
  // He asked if he could keep walking until {me} was out of sight.
  saga_5_z: (x) => [
    {
      set: 'altai',
      hide: 'all',
      look: { mt: '#dfeaf2', tufts: 0 },
      cast: {
        t: { id: 'tomor', x: 0, z: 0, yaw: -0.3, do: 'kneel', gaze: [-1.4, 1.7, 1.6] },
        me: who(x, { x: -1.35 * x.k, z: 1.3, yaw: 2.3, do: 'stand', gaze: 't' }),
      },
      build(s) {
        s.wind = 0.1;
        s.tug(1.2, -1.2);
        s.tug(-1.5, -2.0);
      },
      on: [
        [0.3, (s) => (s.act('t', 'stand'), s.sfx('plates', 0.8))],
        [0.6, (s) => s.gaze('t', [3, 1.3, 0.5])],
      ],
      cam: {
        p: [
          [-1.1, 1.7, 4.4 * x.k],
          [-0.8, 1.7, 4.0 * x.k],
        ],
        t: [
          [-0.3, 1.15, 0],
          [-0.25, 1.4, 0],
        ],
        fov: 32,
        fit: [-0.1, 1.45, 0.2],
        w: 0.8,
      },
    },
    {
      at: 0.45,
      set: 'altai',
      hide: 'all',
      look: { mt: '#dfeaf2', tufts: 0, fog: ['#c4d5df', 8, 46], reach: 6 },
      cast: {
        t: { id: 'tomor', do: 'walk' },
        me: who(x, {
          x: 1.0,
          z: 3,
          yaw: 0.3,
          do: 'walk',
          path: {
            p: [
              [0.9, 2.6],
              [1.9, 6.6],
            ],
          },
        }),
      },
      build(s) {
        s.wind = 0.15;
        for (let i = 0; i < 9; i++) s.tug(Math.sin((i / 9) * 6.283) * 1.35 - 0.8, Math.cos((i / 9) * 6.283) * 1.35 - 4.6, { ry: i });
        ring(s, -0.8, -4.6, 2.5);
        s.add(
          MAKE.marks(
            Array.from({ length: 22 }, (_, i) => [0.5 + i * 0.1 + (i % 2 ? 0.1 : -0.1), -1.8 + i * 0.37, 0.25, 1.1]),
            '#7f97ab',
            0.8,
          ),
        );
      },
      run(s) {
        const t = s.a.t,
          a = 0.4 + s.u * 1.9,
          px = t.px,
          pz = t.pz;
        t.px = Math.sin(a) * 2.5 - 0.8;
        t.pz = Math.cos(a) * 2.5 - 4.6;
        if (s.t > 0) t.gone += Math.min(0.1, Math.hypot(t.px - px, t.pz - pz));
        t.yaw = a + R;
        t.turn = R - t.yaw;
        if (rnd() < 0.5)
          s.fx.mix.emit({
            x: -3 + rnd() * 7,
            y: 3.6,
            z: 1 + rnd() * 3,
            vy: -0.018,
            vx: -0.012,
            s: 0.035,
            life: 150,
            r: 1,
            gc: 1,
            b: 1,
            a: 0.85,
          });
      },
      cam: {
        p: [
          [0.1, 1.7, 8.6],
          [0.4, 2.0, 11.5],
        ],
        t: [
          [0, 1.3, -1.5],
          [0, 1.45, -1.5],
        ],
        ease: 'lin',
        fov: 26,
        fit: [0.1, 1.3, -1],
        w: 1.7,
      },
      out: ['#e8eff4', 0.25],
    },
  ],
  // ---- 6. Tselmeg sat on the ice with her ear against the drum. There is a man knocking, she said.
  saga_6_0: () => {
    const ice = (s) => {
      s.add(MAKE.flat(9, '#4d86ac', 1), 0, 0.008, 0);
      s.add(MAKE.flat(9.4, '#bcd6e2', 1, 9), 0, 0.009, 0);
      for (let i = 0; i < 11; i++) {
        const a = i * 2.4,
          r = 1.2 + (i % 4) * 1.5,
          x = Math.sin(a) * r,
          z = Math.cos(a) * r * 0.8 - 0.5;
        s.g.add(
          MAKE.line(
            [
              [x, 0.012, z],
              [x + Math.sin(a + 1) * 0.8, 0.012, z + 0.35],
              [x + Math.sin(a + 0.6) * 1.9, 0.012, z + Math.cos(a) * 0.9],
            ],
            '#a9cfe0',
            0.008,
          ),
        );
      }
    };
    return [
      {
        set: 'khuvsgul',
        look: { fog: ['#2b4f7c', 14, 90], tufts: 0 },
        hide: ['tug_white', 'fires', 'ovoo'],
        in: ['#0d0710', 0.25],
        cast: { t: { id: 'tselmeg', x: 0, z: 0, yaw: 0.45, do: 'sit', over: 'listen' } },
        build: ice,
        run(s) {
          const n = Math.floor(s.u * 3.4 - 0.4);
          if (n >= 0 && n !== s.n) {
            s.n = n;
            s.sfx('drum', 0.4);
            for (const g of [0.05, 0.075])
              s.fx.add.emit({ x: 0.2, y: 0.75, z: 0.25, k: 2, s: 0.1, gs: g, life: 44, r: 0.4, gc: 0.8, b: 1, a: 0.4 });
          }
        },
        cam: {
          p: [
            [-2.6, 2.6, 10.5],
            [-0.6, 1.0, 5.2],
          ],
          t: [
            [0, 1.8, -1],
            [0.05, 1.0, 0],
          ],
          ease: 'out',
          fov: 34,
          fit: 't',
          w: 1.0,
        },
      },
      {
        at: 0.45,
        set: 'khuvsgul',
        hide: ['tug_white', 'fires', 'ovoo'],
        look: { tufts: 0 },
        cast: { t: { id: 'tselmeg', x: 0, z: 0, yaw: 0.45, do: 'sit', over: 'listen', mood: 'blink' } },
        build: ice,
        on: [
          [0.12, knock],
          [0.2, knock],
          [0.28, knock],
          [0.42, (s) => (s.a.t.mood = null)],
          [0.5, (s) => s.gaze('t', 'cam')],
          [0.74, knock],
          [0.8, knock],
        ],
        cam: {
          p: [
            [1.0, 0.95, 2.5],
            [0.6, 0.95, 2.0],
          ],
          t: [
            [0.12, 0.72, 0],
            [0.08, 0.8, 0],
          ],
          ease: 'io',
          fov: 30,
          fit: 't',
          w: 0.42,
        },
      },
    ];
  },
  // She would tell {me} his name, but not for free. Nothing that comes through that drum is free.
  saga_6_1: (x) => [
    {
      set: 'khuvsgul',
      hide: ['tug_white'],
      look: { tufts: 0 },
      cast: {
        t: { id: 'tselmeg', x: 0.75, z: 0, yaw: L + 0.5, do: 'stand', gaze: 'me' },
        me: who(x, { x: -0.95 * x.k, z: 0.35, yaw: R - 0.4, do: 'stand', gaze: 't' }),
      },
      build(s) {
        s.add(MAKE.flat(9, '#4d86ac', 1), 0, 0.008, 0);
        s.over('t', 'offer', 1, 1);
      },
      cam: {
        p: [
          [-1.75, 1.75, 2.7 * x.k],
          [-1.2, 1.7, 2.3 * x.k],
        ],
        t: [
          [0.25, 1.45, 0],
          [0.45, 1.5, 0],
        ],
        fov: 34,
        fit: [0.2, 1.55, 0],
        w: 0.9,
      },
    },
    {
      at: 0.5,
      set: 'khuvsgul',
      hide: 'all',
      look: { ...NIGHT, aurora: 0.4, fog: ['#142746', 5, 24], tufts: 0 },
      cast: { t: { id: 'tselmeg', x: -0.35, z: 0.3, yaw: 0.35, do: 's2', tt: 0, rate: 0.45, gaze: 'cam' } },
      build(s) {
        s.add(MAKE.flat(9, '#2f5c80', 1), 0, 0.008, 0);
        s.w = [
          s.prop('fan3', 1.25, -1.3, 1.05, -0.5, { spirit: '#8fdcff' }),
          s.prop('wolf', -2.0, -1.8, 1, 1.0, { spirit: '#8fdcff' }),
          s.prop('fan1', 2.5, -2.6, 1, -0.6, { spirit: '#8fdcff' }),
        ];
      },
      run(s) {
        s.w.forEach((o, i) => {
          const k = span(s.u, 0.2 + i * 0.16, 0.55 + i * 0.16);
          o.userData.lk.flashColor.value.setRGB(0.4 * k, 0.75 * k, k);
          o.visible = k > 0.02;
        });
      },
      on: [[0.18, (s) => (s.sfx('drum', 1), s.ring(...s.a.t.at('drum').toArray(), { gs: 0.06, life: 40 }), s.shake(0.03))]],
      cam: {
        p: [
          [0.5, 0.6, 3.6],
          [0.3, 0.75, 4.3],
        ],
        t: [
          [0.1, 1.35, 0],
          [0.2, 1.35, 0],
        ],
        fov: 34,
        fit: [0.1, 1.45, 0],
        w: 1.0,
      },
    },
  ],
  // Galsan, she said. The third head is called Galsan. I dropped a cup when they told me that. I said it was my hands.
  saga_6_z: () => [
    {
      set: 'khuvsgul',
      hide: 'all',
      look: { ...NIGHT, aurora: 0.4, tufts: 0 },
      cast: { t: { id: 'tselmeg', x: 0, z: 0, yaw: 0.3, do: 'stand', gaze: 'cam' } },
      music: null,
      build(s) {
        s.sfx('drum', 0.5);
      },
      cam: {
        p: [
          [0.45, 1.5, 1.9],
          [0.3, 1.54, 1.6],
        ],
        t: [0.02, 1.56, 0],
        fov: 30,
        fit: 't',
        w: 0.36,
      },
    },
    {
      at: 0.2,
      set: 'waste',
      hide: 'all',
      look: { ...UNDER, key: ['#ff9a5a', 1.2], tufts: 0 },
      cast: { m: { id: 'mangas', x: 0, z: 0, yaw: 0.2, do: 'crouch' } },
      build(s) {
        s.slow = 0.5;
        s.sfx('wind', 0.3);
      },
      cam: { ...HEAD('m', 1, 0.5, 1.2), hand: 0.3 },
    },
    {
      at: 0.46,
      set: 'home',
      look: DARK_GER,
      cast: { d: { ...SIT, do: 'idle', without: /^(bone|tea)$/, mood: 'pain' } },
      build(s) {
        s.b = s.make('bowl', -0.55, 0.62, -0.05, 0, 0.9);
      },
      run(s) {
        // it falls, rolls on its rim, and lies still
        const t = s.life,
          b = s.b,
          k = Math.min(1, t / 0.36);
        if (k < 1) b.position.y = 0.72 * (1 - k * k);
        else {
          if (!s.hit) {
            s.hit = 1;
            s.sfx('block', 0.8);
            s.sfx('strand', 0.4);
            for (let i = 0; i < 9; i++)
              s.fx.mix.emit({
                x: b.position.x,
                y: 0.05,
                z: b.position.z,
                vx: (rnd() - 0.5) * 0.05,
                vy: 0.02 + rnd() * 0.03,
                vz: (rnd() - 0.3) * 0.04,
                g: 0.003,
                s: 0.02,
                life: 26,
                r: 0.8,
                gc: 0.62,
                b: 0.42,
              });
            b.getObjectByName('tea').visible = false;
            s.add(MAKE.flat(0.17, '#6a3a26', 0.85), b.position.x + 0.05, 0.022, b.position.z + 0.05);
          }
          const q = Math.min(1, (t - 0.36) / 1.6),
            e = 1 - (1 - q) ** 2;
          b.position.set(-0.55 + 0.55 * e, 0.07, -0.05 + 0.42 * e);
          b.rotation.set(1.45, 0, -7 * e);
        }
      },
      cam: {
        p: [
          [0.5, 0.42, 1.75],
          [0.45, 0.4, 1.6],
        ],
        t: [
          [-0.3, 0.3, 0],
          [-0.2, 0.24, 0.1],
        ],
        fov: 34,
        fit: [-0.3, 0.3, 0.1],
        w: 0.5,
      },
    },
    {
      at: 0.72,
      keep: 1,
      start: (s) => ((s.a.d.mood = null), s.gaze('d', [-0.6, 0.5, 0.2])),
      on: [[0.5, (s) => s.gaze('d', 'cam')]],
      cam: {
        p: [
          [-0.05, 1.1, 0.95],
          [-0.2, 1.08, 0.75],
        ],
        t: [-0.86, 1.03, -0.56],
        fov: 30,
        hand: 0.3,
        fit: 'd',
        w: 0.34,
      },
    },
  ],
  // Somebody had lit the stove in an empty ger. I knew that ger. I did not say so.
  saga_6b_0: (x) => [
    {
      set: 'khuvsgul',
      hide: 'all',
      look: { ...NIGHT, aurora: 0.35 },
      in: ['#0d0710', 0.25],
      cast: {
        me: who(x, {
          as: 'dark',
          x: -1.6,
          z: 2.2,
          yaw: 2.6,
          do: 'walk',
          path: {
            p: [
              [-2.0, 2.4],
              [-0.9, -0.2],
            ],
          },
        }),
      },
      build(s) {
        s.ger = s.prop('ger', 1.6, -5.2, 1.05, -0.35, { dim: 0.85 });
        s.make('glow', 0.45, 0.9, -1.9, 0, 1, '#ff9a3a', 1.5, 0.5);
        s.lamp(0.4, 0.9, -1.2, 2.4);
      },
      run(s) {
        if (rnd() < 0.5)
          s.smoke(1.95, 3.75, -5.2, { a: 0.3, s: 0.12, gs: 0.007, life: 170, vy: 0.013, vx: 0.003, r: 0.62, g: 0.68, b: 0.82 });
      },
      cam: {
        p: [
          [-3.4, 1.0, 6.0],
          [-2.4, 1.3, 5.2],
        ],
        t: [
          [0.4, 2.3, -4],
          [0.6, 2.0, -4],
        ],
        fov: 40,
        fit: [0.6, 1.8, -3],
        w: 1.9,
      },
    },
    {
      at: 0.4,
      set: 'home',
      look: { ...COLD_GER, lamp: 3.4 },
      build(s) {
        s.sfx('fire', 0.12);
      },
      cam: {
        p: [
          [0.9, 1.5, 2.9],
          [0.5, 1.25, 2.1],
        ],
        t: [
          [-0.1, 0.8, -1],
          [-0.15, 0.75, -1],
        ],
        fov: 38,
        fit: [-0.1, 0.8, -0.6],
        w: 1.2,
      },
    },
    { ...seat(2, { d: { do: 'idle', gaze: 'cam' } }), at: 0.68, look: DARK_GER, on: [[0.4, (s) => s.gaze('d', [0.4, 0.3, 0.6])]] },
  ],
  // A shadow was sitting by the fire with strands in its lap. It had put out two bowls. {me} was not the guest.
  saga_6b_1: (x) => [
    {
      set: 'home',
      look: { ...WALL, key: ['#ffab5c', 2.4], hemi: ['#4a3050', '#0e0818', 0.4], lamp: 0.3, off: [-4, 0.25, 6], reach: 4 },
      cast: { m: { id: 'mangas', as: 'shade', x: 0.05, z: 0.5, yaw: -0.45, do: 'slump', size: 1.5 } },
      build(s) {
        for (let i = 0; i < 6; i++)
          s.hair(
            [
              [1.3 + i * 0.05, 0.56, -1.0],
              [1.24 + i * 0.07, 0.42, -0.6],
              [1.15 + i * 0.09, 0.05, -0.5 + (i % 3) * 0.05],
            ],
            0.0035,
            i ? 0 : 0.2,
          );
        s.sfx('fire', 0.12);
      },
      cam: {
        p: [
          [-1.3, 1.15, 2.2],
          [-0.9, 1.15, 1.8],
        ],
        t: [
          [1.25, 0.9, -1.8],
          [1.3, 0.95, -1.8],
        ],
        fov: 42,
        fit: [1.35, 1.0, -1.8],
        w: 1.1,
      },
    },
    {
      at: 0.4,
      set: 'home',
      look: { ...DARK_GER, lampAt: [0.1, 0.6, 1.4] },
      build(s) {
        s.make('bowl', -0.22, 0.03, 1.15, 0, 1.3);
        s.make('bowl', 0.3, 0.03, 0.95, 0, 1.3);
      },
      run(s) {
        if (rnd() < 0.3) s.smoke(rnd() < 0.5 ? -0.22 : 0.3, 0.16, 1.05, { s: 0.035, gs: 0.002, a: 0.24, life: 60, vy: 0.006 });
      },
      cam: {
        p: [
          [0.6, 0.62, 2.3],
          [0.35, 0.55, 2.1],
        ],
        t: [
          [0.05, 0.12, 1.0],
          [0.04, 0.14, 1.0],
        ],
        fov: 32,
        fit: [0.04, 0.15, 1.05],
        w: 0.5,
      },
    },
    {
      at: 0.72,
      set: 'khuvsgul',
      hide: 'all',
      look: { ...NIGHT, aurora: 0 },
      cast: { me: who(x, { x: 0, z: 0, yaw: 0.35, do: 'stand', gaze: [2.5, 1.2, 4] }) },
      build(s) {
        s.lamp(0.9, 1.2, 1.4, 3.2);
        s.sfx('fire', 0.1);
      },
      cam: {
        p: [
          [0.75, 1.5, 2.5 * x.k],
          [0.55, 1.55, 2.0 * x.k],
        ],
        t: [0, x.y - 0.03, 0],
        fov: 32,
        fit: 'me',
        w: 0.45 * x.k,
      },
    },
  ],
  // Under the bed there were three more strands, and a fiddle with no strings. I told {me} to leave the fiddle where it was.
  saga_6b_z: () => [
    {
      set: 'home',
      look: { ...COLD_GER, lamp: 1.6, lampAt: [0.5, 0.5, 1.0] },
      build(s) {
        // on the floor in front of the bed, as if just drawn out
        s.f = s.prop('fiddle', 1.35, 0.95, 1.0, 0, { y: 0.06, ink: 0.006 });
        s.f.rotation.set(-R, 0, 0.9);
        for (let i = 0; i < 3; i++)
          s.hair(
            [
              [1.35 + i * 0.1, 0.03, 0.95],
              [1.2 + i * 0.1, 0.05, 1.12 + i * 0.03],
              [0.85 + i * 0.13, 0.03, 1.16 + i * 0.05],
            ],
            0.0028,
            i ? 0 : 0.25,
          );
      },
      cam: {
        p: [
          [0.5, 1.15, 2.6],
          [0.65, 0.95, 2.3],
        ],
        t: [
          [1.02, 0.02, 0.85],
          [1.0, 0.02, 0.85],
        ],
        fov: 32,
        fit: [1.0, 0.1, 0.85],
        w: 0.6,
      },
    },
    {
      at: 0.52,
      set: 'home',
      look: DARK_GER,
      cast: { d: { ...SIT, do: 'idle', gaze: [0.6, 0.2, 0.4] } },
      build(s) {
        s.gaze('d', [0.7, 0.2, 0.3]);
      },
      on: [[0.55, (s) => (s.gaze('d', [-0.9, 0.5, 0.6]), (s.a.d.mood = 'blink'))]],
      cam: {
        p: [
          [0.35, 1.0, 1.05],
          [0.1, 1.05, 0.8],
        ],
        t: [-0.86, 1.02, -0.57],
        fov: 30,
        hand: 0.25,
        fit: 'd',
        w: 0.34,
      },
    },
  ],
  // ---- 7. A person’s khiimori walks behind them. On the seventh night {me} turned round.
  saga_7_0: (x) => {
    const two = (o = {}) => ({
      me: who(x, {
        x: 0,
        z: 0,
        yaw: 0,
        do: 'walk',
        path: {
          p: [
            [0, -2.4],
            [0, 1.0],
          ],
        },
        ...o.me,
      }),
      g: {
        ...who(x, {
          x: 0,
          z: 0,
          yaw: 0,
          do: 'walk',
          path: {
            p: [
              [1.7 * x.k, -4.6],
              [1.35 * x.k, -1.3],
            ],
          },
          ...o.g,
        }),
        as: 'spirit',
        glow: '#8fdcff',
      },
    });
    const steps = (s) => {
      const f = Math.floor(s.a.me.gone / 0.72);
      if (f !== s.f) {
        s.sfx('step_grass', 0.7);
        s.sfx('step_grass', 0.35, 0.2, 0.14);
      }
      s.f = f;
    };
    return [
      {
        set: 'khuvsgul',
        hide: 'all',
        look: { ...NIGHT, aurora: 0.25, fog: ['#142746', 6, 34] },
        in: ['#0d0710', 0.25],
        cast: two(),
        build(s) {
          s.wind = 0;
          s.stage.speed = 0.1;
        },
        run: steps,
        cam: {
          p: (k, o, s) => o.set(-0.75, 1.35, s.a.me.pz + 3.3 * x.k),
          t: (k, o, s) => o.set(0.42, 1.4, s.a.me.pz),
          fov: 36,
          hand: 0.4,
          fit: null,
          w: 0.95 * x.k,
        },
      },
      {
        at: 0.48,
        set: 'khuvsgul',
        hide: 'all',
        look: { ...NIGHT, aurora: 0.25, tufts: 0 },
        cast: two({
          me: {
            yaw: R,
            path: {
              p: [
                [-0.2, 0],
                [1.4, 0],
              ],
            },
          },
          g: {
            yaw: R,
            path: {
              p: [
                [-2.2, 0],
                [-0.6, 0],
              ],
            },
          },
        }),
        run: steps,
        cam: {
          p: [
            [-0.5, 0.32, 3.3],
            [0.9, 0.32, 3.2],
          ],
          t: [
            [-0.7, 0.5, 0],
            [0.7, 0.5, 0],
          ],
          ease: 'lin',
          fov: 32,
          fit: null,
          w: 1.7,
        },
      },
      {
        at: 0.72,
        set: 'khuvsgul',
        hide: 'all',
        look: { ...NIGHT, aurora: 0.25, fog: ['#142746', 6, 34] },
        cast: {
          me: who(x, { x: 0, z: 0, yaw: 0.2, do: 'stand' }),
          g: { ...who(x, { x: 0.85 * x.k, z: -1.6, yaw: -0.35, do: 'stand', gaze: 'me' }), as: 'spirit', glow: '#8fdcff' },
        },
        music: null,
        run(s) {
          if (s.u > 0.4) s.yaw('me', 2.4, 0.05);
        },
        on: [[0.3, (s) => (s.gaze('me', [2, 1.5, -0.6]), s.sfx('wind', 0.25))]],
        cam: {
          p: [
            [0.15, 1.55, 2.1 * x.k],
            [0.0, 1.55, 2.4 * x.k],
          ],
          t: [
            [0.12, 1.55, 0],
            [0.35, 1.52, -0.6],
          ],
          fov: 34,
          fit: [0.3, 1.6, -0.4],
          w: 0.65 * x.k,
        },
      },
    ];
  },
  // It had the same face, and it was angry, and it was right about most things.
  saga_7_1: (x) => [
    {
      set: 'khuvsgul',
      hide: 'all',
      look: { ...NIGHT, aurora: 0.25, fog: ['#142746', 6, 34] },
      cast: {
        me: who(x, { x: -0.62 * x.k * x.k, z: 0, yaw: R, do: 'stand', gaze: 'g' }),
        g: { ...who(x, { x: 0.62 * x.k * x.k, z: 0, yaw: L, do: 'stand', gaze: 'me' }), as: 'spirit', glow: '#8fdcff' },
      },
      cam: {
        p: [
          [0, 1.5, 3.4 * x.k],
          [0, 1.55, 2.2 * x.k],
        ],
        t: [0, x.y - 0.08, 0],
        ease: 'io',
        fov: 32,
        fit: [0, x.y - 0.05, 0],
        w: 0.85 * x.k,
      },
    },
    {
      at: 0.38,
      keep: 1,
      start(s) {
        s.over('g', 'point');
        s.a.g.mood = 'shout';
        s.sfx('wind', 0.7);
        s.shake(0.03);
      },
      cam: {
        p: [
          [-0.95, 1.65, 0.95 * x.k],
          [-0.85, 1.62, 0.8 * x.k],
        ],
        t: [0.55 * x.k, x.y - 0.05, 0],
        fov: 34,
        hand: 1.2,
        roll: 0.04,
        fit: [0.5 * x.k, x.y, 0],
        w: 0.4 * x.k,
      },
    },
    {
      at: 0.68,
      keep: 1,
      start(s) {
        s.a.g.mood = null;
        s.gaze('me', [0.1, 0.6, 0.9]);
      },
      cam: {
        p: [
          [0.6, 1.4, 1.5 * x.k],
          [0.45, 1.45, 1.25 * x.k],
        ],
        t: [-0.6 * x.k, x.y - 0.05, 0],
        fov: 32,
        fit: 'me',
        w: 0.4 * x.k,
      },
    },
  ],
  // You last until morning, and it gets tired, and the two of you go on.
  saga_7_z: (x) => [
    {
      set: 'khuvsgul',
      hide: 'all',
      look: { ...NIGHT },
      cast: {
        me: who(x, { x: -0.6, z: 0, yaw: 0.5, do: 'sit', over: 'down' }),
        g: { ...who(x, { x: 0.65, z: -0.15, yaw: -0.5, do: 'sit', over: 'down' }), as: 'spirit', glow: '#8fdcff' },
      },
      run(s) {
        s.stage.look({ ...NIGHT }, DAWN, span(s.u, 0.1, 1) * 0.75);
      },
      cam: {
        p: [
          [0.5, 0.9, 4.0 * x.k],
          [0.2, 0.95, 3.5 * x.k],
        ],
        t: [0.02, 0.95 * x.k, 0],
        fov: 34,
        fit: [0, 1.0, 0],
        w: 1.2,
      },
    },
    {
      at: 0.55,
      set: 'khuvsgul',
      hide: 'all',
      look: DAWN,
      cast: {
        me: who(x, {
          x: -0.5,
          z: 0,
          yaw: AWAY,
          do: 'walk',
          path: {
            p: [
              [-0.5 * x.k, 1.2],
              [-0.45 * x.k, -2.6],
            ],
          },
        }),
        g: {
          ...who(x, {
            x: 0.5,
            z: 0,
            yaw: AWAY,
            do: 'walk',
            path: {
              p: [
                [0.5 * x.k, 1.1],
                [0.45 * x.k, -2.7],
              ],
            },
          }),
          as: 'spirit',
          glow: '#ffd98a',
        },
      },
      build(s) {
        s.sfx('wind', 0.3);
      },
      run(s) {
        const g = s.a.g;
        if (rnd() < 0.5) s.spark(g.px + (rnd() - 0.5) * 0.5, 0.4 + rnd() * 1.3, g.pz, { r: 1, gc: 0.85, b: 0.5, s: 0.03, vy: 0.008 });
      },
      cam: {
        p: [
          [0.3, 1.2, 5.2],
          [0.2, 1.8, 6.4],
        ],
        t: [
          [0, 1.4, -1],
          [0, 1.7, -3],
        ],
        ease: 'out',
        fov: 34,
        fit: [0, 1.4, -1],
        w: 1.2,
      },
    },
  ],
  // ---- 8. They were all waiting at the edge of the red waste... So we have come to stop you. Or else to be sure of you.
  saga_8_0: (x) => {
    const met = x.met.filter((c) => c !== x.me && CHARS[c]).slice(-4),
      row = (o) => Object.fromEntries(met.map((id, i) => ['p' + i, { id, ...o(i, (i - (met.length - 1) / 2) * 1.35, id) }]));
    return [
      {
        set: 'waste',
        hide: ['tug_black', 'fires'],
        look: { hemi: ['#d8624a', '#3a1a2c', 1.2], reach: 6 },
        in: ['#0d0710', 0.2],
        cast: row((i, px, id) => ({ x: px * (met.length > 3 ? 0.95 : 1), z: -0.5 - (i % 2) * 0.5, yaw: 0, do: 'stand', as: 'dark' })),
        cam: {
          p: [
            [-1.6, 0.35, 7.0],
            [0.3, 0.45, 5.8],
          ],
          t: [
            [0, 1.7, -1],
            [0, 1.6, -1],
          ],
          fov: 34,
          fit: [0, 1.6, -0.6],
          w: 2.1,
        },
      },
      {
        at: 0.3,
        set: 'waste',
        hide: ['tug_black', 'fires'],
        look: { hemi: ['#e8866a', '#4a2438', 1.5] },
        cast: row((i, px, id) => ({ x: px, z: 0 - (i % 2) * 0.25, yaw: 0.15, do: 'stand', gaze: 'cam' })),
        cam: {
          p: [
            [-1.35 * ((met.length - 1) / 2) - 0.3, 1.5, 2.6],
            [1.35 * ((met.length - 1) / 2) - 0.1, 1.5, 2.5],
          ],
          t: [
            [-1.35 * ((met.length - 1) / 2), 1.55, 0],
            [1.35 * ((met.length - 1) / 2), 1.55, 0],
          ],
          ease: 'lin',
          fov: 34,
          hand: 0.3,
          fit: null,
          w: 0.6,
        },
      },
      {
        at: 0.72,
        set: 'waste',
        hide: ['tug_black', 'fires'],
        look: { hemi: ['#e8866a', '#4a2438', 1.4], reach: 6 },
        cast: {
          ...row((i, px) => ({ x: px * 0.9, z: -2.4 + Math.abs(px) * 0.35, yaw: -px * 0.16, do: i === 1 ? 'idle' : 'stand', gaze: 'me' })),
          me: who(x, { x: 0.35, z: 1.7, yaw: AWAY, do: 'stand' }),
        },
        build(s) {
          s.sfx('wind', 0.4);
        },
        cam: {
          p: [
            [1.4, 1.75, 5.0 * x.k],
            [1.0, 1.7, 4.4 * x.k],
          ],
          t: [
            [-0.1, 1.35, -1],
            [-0.1, 1.4, -1],
          ],
          fov: 34,
          fit: [0, 1.5, -1],
          w: 1.7,
        },
      },
    ];
  },
  // I had walked there too, with a pair of boots under my coat. I stood at the back. I am small. Nobody saw me.
  saga_8_1: (x) => {
    const met = x.met.filter((c) => c !== x.me && CHARS[c] && c !== 'salkhi').slice(-3);
    return [
      {
        set: 'waste',
        hide: ['tug_black', 'fires'],
        look: { hemi: ['#e8866a', '#4a2438', 1.4], reach: 6 },
        cast: {
          d: {
            ...STANDS,
            x: 0.4,
            z: 1.2,
            yaw: 0.4,
            do: 'hugwalk',
            path: {
              p: [
                [-1.9, 0.5],
                [0.05, 0.9],
              ],
              u: [0, 0.8],
            },
          },
        },
        build(s) {
          carry(s, -1.35);
          s.add(
            MAKE.marks(
              Array.from({ length: 12 }, (_, i) => [-4.4 + i * 0.3, 0.1 + i * 0.06 + (i % 2 ? 0.07 : -0.07), 1.35, 0.85]),
              '#4a1c17',
              0.6,
            ),
          );
          s.sfx('wind', 0.4);
        },
        on: [[0.82, (s) => s.act('d', 'hug')]],
        cam: {
          p: [
            [0.2, 0.8, 4.2],
            [0.7, 0.95, 3.9],
          ],
          t: [
            [-0.9, 0.95, 0.6],
            [0.1, 1.0, 0.8],
          ],
          fov: 32,
          fit: 'd',
          w: 0.7,
        },
      },
      {
        at: 0.48,
        set: 'waste',
        hide: ['tug_black', 'fires'],
        look: { hemi: ['#e8866a', '#4a2438', 1.4], reach: 6 },
        cast: {
          ...Object.fromEntries(
            met.map((id, i) => [
              'p' + i,
              { id, x: [-0.95, 1.15, 2.4][i], z: 0.9 - (i === 2 ? 0.5 : 0), yaw: AWAY + [0.15, -0.1, -0.2][i], do: 'stand' },
            ]),
          ),
          d: { ...STANDS, x: 0.1, z: -0.5, yaw: 0.1, do: 'hug', gaze: 'cam' },
        },
        build(s) {
          carry(s);
        },
        on: [[0.6, (s) => s.gaze('d', [0.1, 0.9, 1.2])]],
        cam: {
          p: [
            [0.1, 1.35, 4.6],
            [0.1, 1.2, 3.0],
          ],
          t: [
            [0.1, 1.3, 0],
            [0.1, 1.25, 0],
          ],
          ease: 'push',
          fov: 32,
          fit: 'd',
          w: 0.95,
        },
      },
    ];
  },
  // One after another they tied their hairs to {me}’s banner. That made eight. The ninth was in my sleeve.
  saga_8_z: () => [
    {
      set: 'waste',
      hide: ['tug_black', 'fires', 'bones'],
      look: { ...DAWN, sky: ['#3a2246', '#a8483a', '#ffb45a'], mt: '#8a5a5a', ground: ['#7a3526', '#4f1f1e', '#92492f'], tufts: 0 },
      build(s) {
        s.wind = 0.12;
        s.tug(-0.2, 0, { ry: 0.5 });
        s.h = Array.from({ length: 8 }, (_, i) => {
          const q = -0.42 + i * 0.075;
          return s.hair(
            [
              [q, 2.3, 0.3],
              [q + 0.02 * Math.sin(i), 1.95, 0.33],
              [q + 0.03 * Math.cos(i), 1.5 + (i % 3) * 0.06, 0.32],
            ],
            0.0035,
            0,
          );
        });
        s.n = 0;
      },
      run(s) {
        const n = Math.min(8, Math.floor(s.u * 9));
        s.h.forEach((m, i) => {
          m.visible = i < n;
          if (m.userData.halo) m.userData.halo.visible = i < n;
        });
        if (n > s.n) s.sfx('strand', 0.8);
        s.n = n;
      },
      cam: {
        p: [
          [1.0, 1.6, 2.6],
          [0.4, 1.7, 2.0],
        ],
        t: [
          [-0.15, 1.78, 0.2],
          [-0.15, 1.8, 0.2],
        ],
        fov: 32,
        fit: [-0.15, 1.85, 0.3],
        w: 0.5,
      },
    },
    {
      at: 0.62,
      set: 'waste',
      hide: ['tug_black', 'fires'],
      look: { hemi: ['#e8866a', '#4a2438', 1.4] },
      cast: { d: { ...STANDS, x: 0, z: 0, yaw: 0.3, do: 'stand', over: 'behold' } },
      build(s) {
        const h = s.a.d;
        s.k = s.give(
          'd',
          'handR',
          MAKE.line(
            [
              [0, 0.02, 0],
              [0.03, -0.1, 0.03],
              [0.0, -0.22, 0.05],
            ],
            WHITE,
            0.003,
          ),
        );
        s.gl = s.give('d', 'handR', MAKE.glow('#dff1ff', 0.42, 0.7), [0, -0.05, 0.03]);
        s.sfx('strand', 1);
      },
      run(s) {
        s.gl.material.opacity = 0.5 + 0.25 * Math.sin(s.t * 3);
      },
      on: [[0.6, (s) => (s.gaze('d', [2, 1.5, 3]), s.over('d', 'behold', 0))]],
      cam: {
        p: [
          [0.1, 1.35, 1.9],
          [0.05, 1.4, 1.6],
        ],
        t: [-0.06, 1.36, 0],
        fov: 30,
        fit: 'd',
        w: 0.38,
      },
    },
  ],
  // ---- 9. It was sitting down when {me} found it... the way my brother used to sit, with his back to the door.
  saga_9_0: (x) => [
    {
      set: 'waste',
      hide: ['tug_black'],
      look: { reach: 7 },
      in: ['#0d0710', 0.2],
      cast: {
        m: { id: 'mangas', x: 0, z: -4.4, yaw: AWAY, do: 'slump', size: 1.7 },
        me: who(x, {
          as: 'dark',
          x: 1.9,
          z: 1.2,
          yaw: AWAY,
          do: 'walk',
          path: {
            p: [
              [2.0, 1.4],
              [1.45, -0.8],
            ],
          },
        }),
      },
      build(s) {
        s.sfx('wind', 0.5);
      },
      cam: {
        p: [
          [1.5, 0.7, 6.6],
          [1.0, 1.0, 5.6],
        ],
        t: [
          [0.2, 1.6, -3],
          [0.1, 1.6, -3],
        ],
        ease: 'out',
        fov: 34,
        fit: [0.3, 1.5, -2],
        w: 1.5,
      },
    },
    {
      at: 0.42,
      set: 'waste',
      hide: ['tug_black', 'fires'],
      cast: { m: { id: 'mangas', x: 0, z: 0, yaw: AWAY, do: 'slump' } },
      music: null,
      cam: {
        p: [
          [0, 0.95, 4.2],
          [0, 0.95, 3.3],
        ],
        t: [0, 0.85, 0],
        ease: 'lin',
        fov: 34,
        fit: [0, 1.0, 0],
        w: 0.95,
      },
    },
    {
      // the same picture, thirty years earlier
      at: 0.68,
      set: 'home',
      look: { ...GER, lampAt: [0, 0.6, -0.9] },
      cast: {
        g: { id: 'dolgor', as: 'dark', dark: '#1c0f12', x: 0, z: 0.75, yaw: AWAY, do: 'slump', size: 1.12, without: /^(bone|tea)$/ },
      },
      build(s) {
        s.lamp(0, 0.7, -0.5, 6);
      },
      cam: {
        p: [
          [0, 0.95, 3.0],
          [0, 0.95, 2.75],
        ],
        t: [0, 0.8, 0],
        ease: 'lin',
        fov: 38,
        fit: [0, 0.75, 0.7],
        w: 0.8,
      },
      out: ['#0d0710', 0.12],
    },
  ],
  // I was the one who cut the strands. There. I wanted to string his fiddle, so that he would hear it and come home.
  saga_9_1: () => [
    {
      set: 'home',
      look: DARK_GER,
      in: ['#0d0710', 0.2],
      music: null,
      cast: { d: { ...SIT, do: 'idle', gaze: [0, 0.4, -0.2] } },
      on: [[0.3, (s) => s.gaze('d', 'cam')]],
      cam: {
        p: [
          [-0.05, 1.08, 0.75],
          [-0.2, 1.09, 0.62],
        ],
        t: [-0.88, 1.07, -0.56],
        ease: 'lin',
        fov: 30,
        hand: 0.2,
        fit: 'd',
        w: 0.3,
      },
    },
    {
      at: 0.38,
      set: 'khuvsgul',
      hide: 'all',
      look: { ...NIGHT, aurora: 0, key: ['#c4d4ff', 2.4], tufts: 0, ground: ['#6f8a96', '#5c7683', '#7c94a0'] },
      cast: { d: { ...STANDS, x: -0.5, z: 0.15, yaw: 1.2, do: 'stand', over: 'shears', gaze: [0.2, 2.2, 0] } },
      build(s) {
        // the shadow of the first night, and now we see who threw it
        s.wind = 0;
        s.stage.speed = 0.03;
        s.tug(0.25, 0, { ry: 0.4, k: 0.86 });
        s.tug(-2.2, -2.6);
        s.tug(2.6, -2.8);
        s.sh = s.give('d', 'handL', MAKE.shears(), [0.06, 0.06, 0.02], [0, 0.4, -0.9]);
        s.h = s.hair(
          [
            [0.42, 1.95, 0.14],
            [0.45, 1.6, 0.18],
            [0.43, 1.25, 0.16],
          ],
          0.0035,
          0.4,
        );
      },
      run(s) {
        const f = span(s.u, 0.5, 0.9);
        s.h.position.set(-0.3 * f, -0.75 * f * f, 0.1 * f);
        s.h.userData.halo.position.set(0.45 - 0.3 * f, 1.6 - 0.75 * f * f, 0.18 + 0.1 * f);
      },
      on: [
        [0.45, (s) => (s.sfx('strand', 1.1), s.sfx('sheath', 0.35))],
        [0.6, (s) => (s.over('d', 'shears', 0), s.gaze('d', [0.1, 0.9, 0.6]))],
      ],
      cam: {
        p: [
          [-2.4, 1.7, 1.9],
          [1.5, 1.4, 2.0],
        ],
        t: [
          [-0.3, 1.45, 0],
          [-0.25, 1.45, 0],
        ],
        ease: 'io',
        fov: 34,
        fit: 'd',
        w: 0.6,
      },
    },
    {
      at: 0.68,
      set: 'home',
      look: DARK_GER,
      cast: { d: { ...SIT, do: 'idle', without: /^(bone|tea)$/, gaze: [-0.45, 0.6, 0.2] } },
      build(s) {
        s.f = s.prop('fiddle', -0.42, 0.12, 0.92, 0.5, { y: 0.14 });
        s.f.rotation.set(-0.35, 0.5, 0.12);
        s.st = [0, 1].map((i) =>
          s.hair(
            [
              [-0.42 + i * 0.03, 0.24, 0.17],
              [-0.43 + i * 0.03, 0.6, 0.04],
              [-0.47 + i * 0.03, 1.0, -0.12],
            ],
            0.0028,
            i ? 0 : 0.3,
          ),
        );
      },
      run(s) {
        s.st.forEach((m, i) => m.userData.draw(span(s.u, 0.05 + i * 0.22, 0.35 + i * 0.22)));
      },
      on: [
        [0.3, (s) => s.sfx('strand', 1)],
        [0.55, (s) => s.sfx('strand', 1.2)],
        [0.62, (s) => s.gaze('d', [0.8, 1.2, 3])],
      ],
      cam: {
        p: [
          [0.95, 0.75, 1.5],
          [0.7, 0.85, 1.25],
        ],
        t: [
          [-0.55, 0.78, -0.2],
          [-0.62, 0.86, -0.3],
        ],
        fov: 32,
        fit: [-0.65, 0.85, -0.2],
        w: 0.5,
      },
    },
  ],
  // ---- the turn
  turn_0: (x) => {
    const cast = {
      me: who(x, { x: -1.6 * x.k, z: 0.5, yaw: R, do: 'stand' }),
      m: { id: 'mangas', x: 1.1, z: 0, yaw: -0.55, do: 'crouch', talks: true },
    };
    return [
      {
        set: 'waste',
        hide: ['tug_black'],
        look: { hemi: ['#b84a38', '#2a1020', 1.1] },
        cast,
        in: ['#ffe2b0', 0.4],
        build: (s) => (s.shake(0.12), s.sfx('roar', 0.7)),
        cam: { ...HEAD('m', 0, -0.8, 1.9), hand: 1.5 },
      },
      {
        at: 0.34,
        keep: 1,
        start: (s) => (s.shake(0.08), s.sfx('stomp', 0.5)),
        cam: { ...HEAD('m', -1, -1.7, 1.35), roll: 0.12, hand: 1.6 },
      },
      {
        at: 0.68,
        keep: 1,
        start: (s) => (s.shake(0.1), s.sfx('stomp', 0.7)),
        cam: {
          p: [
            [-1.3, 0.35, 3.0],
            [-0.9, 0.3, 2.5],
          ],
          t: [
            [1.0, 1.35, 0],
            [1.05, 1.45, 0],
          ],
          fov: 36,
          roll: -0.06,
          hand: 1.4,
          fit: [1, 1.5, 0.2],
          w: 0.8,
        },
      },
    ];
  },
  // Two of the heads were roaring. The third was looking past {me}, at an old woman holding a pair of boots.
  turn_1: (x) => {
    const m = { id: 'mangas', x: 1.4, z: -1.2, yaw: L + 0.7, do: 'crouch' };
    return [
      {
        set: 'waste',
        hide: ['tug_black'],
        look: { hemi: ['#b84a38', '#2a1020', 1.1] },
        cast: { m: { ...m, mood: 'shout' } },
        build: (s) => s.sfx('roar', 0.8),
        run: (s) => s.shake(0.015),
        cam: { ...HEAD('m', 0, -0.95, 1.9), hand: 1.6 },
      },
      {
        at: 0.26,
        keep: 1,
        music: null,
        start: (s) => ((s.a.m.mood = null), (s.slow = 0.3), s.sfx('wind', 0.5)),
        cam: { ...HEAD('m', 1, -0.55, 1.15), fov: [32, 26], hand: 0.15 },
      },
      {
        at: 0.52,
        set: 'waste',
        hide: ['tug_black', 'fires'],
        look: { fog: ['#c07048', 3.5, 22], hemi: ['#e8866a', '#4a2438', 1.5] },
        cast: {
          me: who(x, { x: 0.75 * x.k, z: 1.4, yaw: -0.4, do: 'stand', gaze: [0, 1.6, 6] }),
          d: { ...STANDS, x: -0.35, z: -2.2, yaw: 0.05, do: 'hug', gaze: 'cam' },
        },
        build(s) {
          carry(s);
        },
        run(s) {
          if (rnd() < 0.5)
            s.smoke(-3 + rnd() * 6, 0.2 + rnd() * 1.0, -3 + rnd() * 2, {
              r: 0.85,
              g: 0.55,
              b: 0.36,
              a: 0.18,
              s: 0.4,
              gs: 0.004,
              vx: 0.012,
              life: 90,
            });
        },
        cam: {
          p: [
            [-0.1, 1.55, 3.9],
            [-0.3, 1.45, 2.6],
          ],
          t: [
            [0.1, 1.4, 0],
            [-0.3, 1.3, -1.5],
          ],
          ease: 'push',
          fov: [34, 28],
          fit: [-0.2, 1.4, -0.6],
          w: 0.75,
        },
      },
      {
        at: 0.82,
        keep: 1,
        cam: {
          p: [
            [-0.2, 1.3, 0.1],
            [-0.25, 1.32, -0.2],
          ],
          t: [-0.35, 1.24, -2.2],
          fov: 30,
          fit: 'd',
          w: 0.42,
        },
      },
    ];
  },
  // ---- the three ends
  // It went down the way a hill goes down. When the dust had settled there was a hollow in the ground the shape of a man sitting.
  fin_strike_0: (x) => [
    {
      set: 'waste',
      hide: ['tug_black'],
      look: { hemi: ['#c85a42', '#2a1020', 1.2] },
      in: ['#fff2d8', 0.16],
      cast: { m: { id: 'mangas', x: 0, z: 0, yaw: -0.5, do: 'thrown', tt: 0, rate: 0.2, mood: 'pain' } },
      build(s) {
        s.slow = 0.6;
        s.sfx('slam', 1);
        s.act('m', 'hitL');
        s.a.m.rate = 0.35;
      },
      run(s) {
        if (s.u > 0.42 && s.a.m.show !== 'ground') {
          s.act('m', 'ground');
          s.a.m.rate = 0.5;
          s.sfx('stomp', 1.2);
          s.sfx('bodyfall', 1);
        }
        if (s.u > 0.5 && !s.hit) {
          s.hit = 1;
          s.shake(0.3);
          s.fx.puff(0, 0, 30, 0.1, 0.3);
        }
        if (s.u > 0.5 && rnd() < 0.3 + s.u)
          s.smoke(-1.8 + rnd() * 3.6, 0.1 + rnd() * 0.4, 0.4 + rnd() * 1.2, {
            k: 4,
            r: 0.72,
            g: 0.42,
            b: 0.28,
            a: 0.5,
            s: 0.22,
            gs: 0.012,
            life: 60,
            vy: 0.008,
            w: 0.4,
          });
      },
      cam: {
        p: [
          [1.4, 0.25, 4.4],
          [1.0, 0.35, 4.0],
        ],
        t: [
          [0, 1.4, 0],
          [0, 0.8, 0],
        ],
        fov: 36,
        hand: 0.6,
        fit: [0, 1.0, 0],
        w: 1.2,
      },
      out: ['#c98a5a', 0.18],
    },
    {
      at: 0.4,
      set: 'waste',
      hide: ['tug_black', 'fires'],
      look: { ...DUST, tufts: 0 },
      in: ['#c98a5a', 0.4],
      music: null,
      build: (s) => hollow(s),
      run(s) {
        s.stage.look({ ...DUST, tufts: 0 }, { hemi: ['#f0a888', '#5a3448', 1.6], tufts: 0 }, span(s.u, 0.1, 0.8));
        if (rnd() < 0.4 * (1 - s.u))
          s.smoke(-2 + rnd() * 4, 0.3 + rnd(), -1 + rnd() * 2, {
            r: 0.82,
            g: 0.56,
            b: 0.38,
            a: 0.2,
            s: 0.4,
            gs: 0.004,
            vx: 0.006,
            life: 100,
          });
      },
      cam: {
        p: [
          [0.8, 3.1, 3.6],
          [0.2, 3.7, 2.8],
        ],
        t: [
          [0, 0, 0.1],
          [0, 0, 0.2],
        ],
        fov: 34,
        fit: [0, 0, 0],
        w: 1.0,
      },
    },
    {
      at: 0.78,
      set: 'waste',
      hide: ['tug_black', 'fires'],
      look: { hemi: ['#f0a888', '#5a3448', 1.6] },
      cast: {
        me: who(x, { x: 0.9, z: 0.9, yaw: AWAY + 0.5, do: 'stand', gaze: [0, 0, -0.4] }),
        d: {
          ...STANDS,
          x: -1.5,
          z: 0.6,
          yaw: 1.6,
          do: 'hugwalk',
          path: {
            p: [
              [-2.6, 0.7],
              [-1.2, 0.5],
            ],
          },
        },
      },
      build(s) {
        hollow(s, 0, -0.4);
        carry(s, -1.35);
      },
      cam: {
        p: [
          [0.3, 1.5, 4.8 * x.k],
          [0.1, 1.6, 4.5 * x.k],
        ],
        t: [-0.2, 1.05, 0],
        fov: 34,
        fit: [-0.3, 1.2, 0.4],
        w: 1.6,
      },
    },
  ],
  // I put the boots in it. Then I felt something on the back of my neck, and I thought it was his hand, and it was the wind.
  fin_strike_1: () => [
    {
      set: 'waste',
      hide: ['tug_black', 'fires'],
      look: { hemi: ['#f0a888', '#5a3448', 1.6], tufts: 0 },
      cast: { d: { ...STANDS, x: -0.5, z: -0.35, yaw: 0.9, do: 'kneel', gaze: [0, 0.2, 0.2] } },
      build(s) {
        hollow(s, 0.15, 0.2);
        s.make('boots', 0.2, 0.02, 0.25, 0.5, 1);
        s.wind = 0;
      },
      cam: {
        p: [
          [1.7, 1.2, 2.7],
          [1.35, 0.95, 2.3],
        ],
        t: [
          [0, 0.45, 0],
          [0, 0.5, 0],
        ],
        fov: 34,
        fit: [0, 0.55, 0],
        w: 0.7,
      },
    },
    {
      at: 0.27,
      set: 'waste',
      hide: ['tug_black', 'fires'],
      look: { hemi: ['#f0a888', '#5a3448', 1.6] },
      cast: { d: { ...STANDS, x: 0, z: 0, yaw: AWAY + 0.35, do: 'stand', over: 'down' } },
      build(s) {
        s.wind = 0;
      },
      run(s) {
        s.wind = span(s.u, 0.3, 0.6) * 0.9;
        if (s.u > 0.35 && rnd() < 0.35) s.gust(-1.4, 1.1 + rnd() * 0.5, 0.5, { vx: 0.05, st: 70, a: 0.55 });
      },
      on: [
        [0.32, (s) => s.sfx('wind', 0.7)],
        [0.5, (s) => (s.over('d', 'down', 0), s.gaze('d', [-3, 1.5, 0.4]))],
        [0.8, (s) => s.gaze('d', [2.5, 1.9, 0.5])],
      ],
      cam: {
        p: [
          [0.5, 1.35, 2.1],
          [0.2, 1.4, 1.6],
        ],
        t: [
          [0, 1.32, 0],
          [0, 1.36, 0],
        ],
        fov: 32,
        fit: 'd',
        w: 0.4,
      },
    },
    {
      at: 0.66,
      set: 'orkhon',
      hide: ['tug_white', 'ger'],
      look: { ...DAWN, speed: 1 },
      cast: { d: { ...STANDS, x: 0.2, z: -0.3, yaw: AWAY - 0.2, do: 'stand', gaze: [0.5, 2.4, -6] } },
      music: 'title',
      build(s) {
        for (let i = 0; i < 9; i++) s.tug((i - 4) * 1.5, -3.2 - Math.abs(i - 4) * 0.5, { ry: i });
        s.wind = 0;
        s.sfx('wind', 1);
        s.sfx('neigh', 0.4, 0.5, 1);
      },
      run(s) {
        s.wind = span(s.u, 0, 0.35);
        if (rnd() < 0.6 * s.wind) s.gust(-6 + rnd() * 7, 0.4 + rnd() * 3, -2 + rnd() * 3);
      },
      cam: {
        p: [
          [0.3, 1.1, 3.6],
          [0.5, 2.4, 6.6],
        ],
        t: [
          [0.2, 1.7, -2],
          [0.2, 1.9, -3],
        ],
        fov: [34, 38],
        fit: [0.2, 1.8, -1],
        w: 1.4,
      },
    },
  ],
  // It took the strand between two claws, very carefully. Is this enough? And {me} said yes, that is enough.
  fin_enough_0: (x) => {
    const me = who(x, { x: -0.95 * x.k, z: 0.1, yaw: R - 0.15, do: 'stand', gaze: 'm', without: /^(bow|horn|string|blade|drum)$/ }),
      m = { id: 'mangas', x: 1.05, z: -0.1, yaw: L + 0.2, do: 'kneel', gaze: 'me', over: 'offer' },
      look = { hemi: ['#d87858', '#3a1c30', 1.4] };
    const thread = (s, on) => {
      const a = s.a.me.at('handR'),
        b = s.a.m.at('handR');
      if (s.h) {
        s.h.removeFromParent();
        s.h.geometry.dispose();
      }
      const c = on ? a : b;
      s.h = MAKE.line(
        [
          [c.x + 0.02, c.y + 0.06, c.z + 0.05],
          [c.x + 0.05, c.y - 0.08, c.z + 0.08],
          [c.x + 0.02, c.y - 0.24, c.z + 0.07],
          [c.x + 0.06, c.y - 0.38, c.z + 0.08],
        ],
        WHITE,
        0.0045,
      );
      s.g.add(s.h);
      s.gl ??= s.add(MAKE.glow('#dff1ff', 0.6, 0.5));
      s.gl.position.set(c.x, c.y - 0.1, c.z + 0.05);
    };
    return [
      {
        set: 'waste',
        hide: ['tug_black'],
        look,
        in: ['#0d0710', 0.2],
        cast: { me, m },
        build: (s) => s.over('me', 'offer', 1, 1),
        run: (s) => thread(s, s.u < 0.62),
        on: [[0.62, (s) => s.sfx('strand', 1)]],
        cam: {
          p: [
            [0.3, 1.2, 4.4],
            [0.1, 1.3, 3.2],
          ],
          t: [
            [0, 1.2, 0],
            [0.1, 1.25, 0],
          ],
          ease: 'io',
          fov: 32,
          fit: [0.05, 1.35, 0],
          w: 1.25,
        },
      },
      {
        at: 0.42,
        keep: 1,
        music: null,
        start: (s) => ((s.a.m.look2 = [0.3, 1.0, 0.5]), s.sfx('wind', 0.25)),
        run: (s) => thread(s, false),
        cam: { ...HEAD('m', 1, -0.6, 1.4), fov: [32, 27], hand: 0.2 },
      },
      {
        at: 0.68,
        keep: 1,
        run: (s) => thread(s, false),
        on: [
          [0.25, (s) => s.over('me', 'down')],
          [0.55, (s) => s.over('me', 'down', 0)],
        ],
        cam: {
          p: [
            [0.6, 1.5, 2.0 * x.k],
            [0.35, 1.5, 1.7 * x.k],
          ],
          t: [-0.8 * x.k, x.y - 0.06, 0],
          fov: 32,
          fit: 'me',
          w: 0.42 * x.k,
        },
      },
    ];
  },
  // It lay down and went to sleep, and the grass came back over it by the summer. People picnic there. I have never told them.
  fin_enough_1: () => [
    {
      set: 'orkhon',
      hide: 'all',
      look: { ...NIGHT },
      cast: { m: { id: 'mangas', x: 0.3, z: -0.4, yaw: R, do: 'ground', tt: 55, mood: 'blink' } },
      build(s) {
        s.wind = 0.5;
        s.grass = s.add(mound('#6f9a45', 1.75, 0.62, 0.95), 0.1, -0.7, -0.45);
      },
      run(s) {
        // a season goes by
        const k = ease.io(s.u);
        s.stage.look(
          { ...NIGHT, ground: ['#7a3526', '#4f1f1e', '#92492f'], grass: ['#2c1216', '#7a3020'], speed: 3 },
          { ...SUMMER, speed: 3 },
          k,
        );
        s.grass.position.y = -0.72 + span(s.u, 0.35, 0.95) * 0.68;
        s.a.m.py = -0.5 * span(s.u, 0.5, 0.95);
      },
      cam: {
        p: [
          [-1.6, 1.3, 4.4],
          [-0.6, 1.9, 5.0],
        ],
        t: [
          [0.1, 0.5, -0.4],
          [0.1, 0.7, -0.4],
        ],
        fov: 34,
        fit: [0.1, 0.5, -0.4],
        w: 1.5,
      },
    },
    {
      at: 0.5,
      set: 'orkhon',
      hide: ['tug_white', 'falcon'],
      look: SUMMER,
      cast: { b: { id: 'boy', x: 1.0, z: 0.8, yaw: -0.3, do: 'cheer' } },
      build(s) {
        s.add(mound('#6f9a45', 3.4, 1.05, 1.7), 0, -0.05, -2.6);
        people(s, [
          [-0.8, -2.2, 0.5, 0, 0.95],
          [0.15, -2.35, -0.3, 1, 0.95],
          [1.1, -2.1, -0.8, 3, 0.9],
        ]).forEach((o, i) => (o.position.y = [0.98, 1.0, 0.94][i] - 0.1));
        s.add(MAKE.flat(0.55, '#c43a3a', 1), -1.3, 0.02, 0.4);
        s.make('bowl', -1.4, 0.04, 0.5, 0, 1.2);
        s.make('bowl', -1.1, 0.04, 0.35, 0, 1.2);
        s.prop('pony', 3.4, -1.6, 1, -1.0);
        s.sfx('neigh', 0.2, 0.5);
      },
      cam: {
        p: [
          [-1.8, 0.9, 4.6],
          [-0.4, 1.9, 6.4],
        ],
        t: [
          [-0.2, 1.1, -1.5],
          [0, 1.4, -2],
        ],
        fov: 36,
        fit: [0, 1.4, -1.6],
        w: 1.7,
      },
    },
    {
      ...seat(0, { d: { do: 'sip', gaze: null } }),
      at: 0.8,
      on: [[0.5, (s) => (s.act('d', 'idle'), s.gaze('d', 'cam'))]],
      cam: {
        p: [
          [0.1, 1.12, 1.4],
          [-0.1, 1.08, 1.0],
        ],
        t: [-0.86, 1.0, -0.58],
        fov: 30,
        fit: 'd',
        w: 0.4,
      },
    },
  ],
  // Galsan, said {say}. And the third head answered. It said, coming. Then it bit the other two.
  fin_name_0: (x) => [
    {
      set: 'waste',
      hide: ['tug_black'],
      look: { hemi: ['#b84a38', '#2a1020', 1.1] },
      in: ['#0d0710', 0.15],
      cast: { me: who(x, { x: -0.8, z: 0.6, yaw: 0.9, do: 'stand', gaze: [1.6, 1.9, 0.6] }) },
      on: [
        [0.3, (s) => ((s.a.me.mood = 'shout'), s.sfx('wind', 0.5))],
        [0.6, (s) => (s.a.me.mood = null)],
      ],
      cam: {
        p: [
          [0.3, 1.45, 2.8 * x.k],
          [0.05, 1.5, 2.2 * x.k],
        ],
        t: [-0.65, x.y - 0.04, 0.5],
        fov: 32,
        fit: 'me',
        w: 0.42 * x.k,
      },
    },
    {
      at: 0.24,
      set: 'waste',
      hide: ['tug_black'],
      look: { hemi: ['#b84a38', '#2a1020', 1.2] },
      cast: { m: { id: 'mangas', x: 0, z: 0, yaw: 0, do: 'idle' } },
      music: null,
      build(s) {
        s.slow = 0.3;
      },
      cam: { ...HEAD('m', 1, 0.45, 1.35), fov: [34, 26], hand: 0.15 },
    },
    {
      at: 0.72,
      set: 'waste',
      hide: ['tug_black'],
      look: { hemi: ['#ff7a4a', '#2a1020', 1.3], key: ['#ffb070', 3] },
      cast: { m: { id: 'mangas', x: 0, z: 0, yaw: -0.2, do: 'hitH', mood: 'pain', rate: 1.2 } },
      build(s) {
        s.sfx('roar', 1);
        s.sfx('hide', 1);
      },
      run(s) {
        // it fights itself
        const n = Math.floor(s.t / 0.38);
        if (n !== s.n) {
          s.n = n;
          s.act('m', ['hitH', 'hitL', 's3', 'hitH'][n % 4]);
          s.a.m.rate = 1.1;
          s.shake(0.16);
          s.sfx(n % 2 ? 'hide' : 'stomp', 0.9);
          const h = s.headOf('m', (n % 2) * 2 - 1);
          s.fx.hit(h.x, h.y, n % 2 ? 1 : -1, 'spirit', 1, 0);
          s.stage.flash.color.set('#bfe8ff');
          s.stage.flash.position.set(0, 2, 1.4);
          s.stage.flash.intensity = 14;
        }
      },
      cam: {
        p: [
          [0.9, 0.5, 3.6],
          [-0.4, 0.7, 3.2],
        ],
        t: [0, 1.5, 0],
        fov: 36,
        roll: [0.07, -0.06],
        hand: 2,
        fit: [0, 1.6, 0],
        w: 0.95,
      },
      out: ['#ffe9c8', 0.25],
    },
  ],
  // An old man walked out of the dust in bare feet. I gave him his boots. We walked home, and the wind walked in front of us.
  fin_name_1: () => {
    const old = { id: 'dolgor', tint: '#7d95c8', size: 1.13, without: /^(bone|tea|scarf|gold)$/ },
      warm = { hemi: ['#f0a888', '#5a3448', 1.6], tufts: 0 };
    return [
      {
        set: 'waste',
        hide: ['tug_black', 'fires', 'bones'],
        look: { ...DUST, tufts: 0 },
        in: ['#ffe9c8', 0.35],
        music: null,
        cast: {
          g: {
            ...old,
            as: 'dark',
            dark: '#4a2a22',
            x: 0,
            z: -5,
            yaw: 0,
            do: 'walk',
            path: {
              p: [
                [0.3, -5.4],
                [0, -1.6],
              ],
            },
          },
        },
        build(s) {
          s.make('glow', 0, 1.6, -7.5, 0, 1, '#ffe6b8', 7, 0.5);
        },
        run(s) {
          if (rnd() < 0.6)
            s.smoke(-3 + rnd() * 6, 0.2 + rnd() * 1.4, -3 + rnd() * 3, {
              r: 0.9,
              g: 0.66,
              b: 0.46,
              a: 0.2,
              s: 0.5,
              gs: 0.005,
              vx: 0.01,
              life: 100,
            });
        },
        cam: {
          p: [
            [0.2, 0.9, 3.4],
            [0.1, 1.1, 3.0],
          ],
          t: [
            [0, 1.1, -3],
            [0, 1.15, -2],
          ],
          ease: 'lin',
          fov: 32,
          fit: [0, 1.2, -2],
          w: 0.8,
        },
      },
      {
        at: 0.27,
        set: 'waste',
        hide: ['tug_black', 'fires'],
        look: warm,
        cast: {
          g: { ...old, x: 0.55, z: -0.05, yaw: L + 0.3, do: 'stand', over: 'offer', gaze: 'd' },
          d: { ...STANDS, x: -0.55, z: 0.05, yaw: R - 0.3, do: 'hug', gaze: 'g' },
        },
        build(s) {
          s.b = carry(s, -1.35);
          s.wind = 0.15;
        },
        run(s) {
          // from her arms to his
          const k = span(s.u, 0.3, 0.6),
            h = s.held[0];
          h[3][0] = -0.04 - 0.02 * k;
          h[3][2] = 0.25 + 0.42 * k;
          h[3][1] = -0.21 + 0.06 * k;
        },
        on: [
          [0.3, (s) => s.act('g', 'hug')],
          [0.62, (s) => s.act('d', 'stand')],
          [0.7, (s) => (s.gaze('g', [0, 0.9, 0.4]), s.gaze('d', [0, 0.9, 0.4]))],
        ],
        cam: {
          p: [
            [0.4, 1.15, 3.2],
            [0.1, 1.2, 2.5],
          ],
          t: [
            [0, 1.15, 0],
            [0, 1.2, 0],
          ],
          fov: 32,
          fit: [0, 1.25, 0],
          w: 0.95,
        },
      },
      {
        at: 0.58,
        set: 'orkhon',
        hide: ['tug_white', 'falcon'],
        look: { ...DAWN, speed: 1.6 },
        music: 'title',
        cast: {
          g: {
            ...old,
            x: 0.45,
            z: 1,
            yaw: AWAY,
            do: 'walk',
            path: {
              p: [
                [0.5, 1.6],
                [0.35, -3.4],
              ],
            },
          },
          d: {
            ...STANDS,
            x: -0.45,
            z: 1,
            yaw: AWAY,
            do: 'walk',
            path: {
              p: [
                [-0.35, 1.7],
                [-0.4, -3.3],
              ],
            },
          },
        },
        build(s) {
          s.wind = 0.8;
          s.sfx('wind', 0.9);
          s.sfx('neigh', 0.3, 0.6, 1.5);
        },
        run(s) {
          // the wind goes ahead, and looks back now and then
          const z = Math.min(s.a.g.pz, s.a.d.pz) - 1.6 - Math.abs(Math.sin(s.t * 0.9)) * 2.2,
            wx = Math.sin(s.t * 1.7) * 1.5;
          for (let i = 0; i < 2; i++)
            s.spark(wx + (rnd() - 0.5) * 0.5, 0.25 + rnd() * 0.45, z + rnd() * 0.5, {
              k: 1,
              vx: Math.cos(s.t * 1.7) * 0.03,
              vz: -0.03,
              s: 0.03,
              st: 60,
              life: 34,
              r: 1,
              gc: 0.95,
              b: 0.75,
              a: 0.7,
            });
          if (rnd() < 0.4) s.gust(-5 + rnd() * 6, 0.4 + rnd() * 2, -4 + rnd() * 3, { a: 0.35 });
        },
        cam: {
          p: [
            [0.1, 0.9, 4.4],
            [0.0, 3.2, 8.2],
          ],
          t: [
            [0, 1.2, -1],
            [0, 1.5, -6],
          ],
          ease: 'io',
          fov: [32, 36],
          fit: [0, 1.3, -1.5],
          w: 1.3,
        },
        out: ['#fff3d8', 0.1],
      },
    ];
  },
  // ---- what became of each of them
  // He dances the eagle in the silent field, slowly, for his brother. Halfway through, the wind joins in.
  end_khuder: () => [
    {
      set: 'naadam',
      hide: ['fans', 'tug_white', 'pony'],
      look: { ...SUNSET },
      cast: {
        me: {
          id: 'khuder',
          x: 0,
          z: 0,
          do: 'walk',
          path: {
            p: [
              [-2.4, -0.6],
              [0.6, -0.1],
            ],
          },
        },
      },
      build(s) {
        s.wind = 0;
        s.h = s.give(
          'me',
          'chest',
          MAKE.line(
            [
              [-0.42, 0.2, 0.05],
              [-0.15, 0.3, -0.1],
              [0.15, 0.3, -0.1],
              [0.42, 0.18, 0.08],
              [0.5, -0.2, 0.05],
            ],
            WHITE,
            0.007,
          ),
        );
      },
      cam: {
        p: [
          [-1.0, 0.7, 4.8],
          [0.7, 0.8, 4.6],
        ],
        t: [
          [-1.2, 1.35, 0],
          [0.4, 1.35, 0],
        ],
        ease: 'lin',
        fov: 34,
        fit: null,
        w: 1.1,
      },
    },
    {
      at: 0.36,
      set: 'naadam',
      look: { ...SUNSET, reach: 6 },
      hide: ['fans', 'tug_white', 'pony'],
      cast: { me: { id: 'khuder', x: 0, z: 0, yaw: 0.3, do: 'win', tt: 0, rate: 0.35 } },
      music: null,
      build(s) {
        s.wind = 0;
        for (const q of [-3, -1.5, 1.6, 3.1]) s.tug(q, -2.8 - Math.abs(q) * 0.2);
      },
      run(s) {
        if (s.a.me.tt > 98) s.a.me.tt = 0;
        s.yaw('me', 0.3 + Math.sin(s.t * 0.5) * 0.7, 0.03);
        s.wind = span(s.u, 0.55, 0.8);
        s.stage.speed = 0.1 + s.wind;
        if (rnd() < 0.7 * s.wind) s.gust(-5 + rnd() * 6, 0.4 + rnd() * 2.6, -1 + rnd() * 2);
      },
      on: [[0.55, (s) => (s.sfx('wind', 1), s.cine.snd.music('title'))]],
      cam: {
        p: [
          [-1.8, 0.5, 4.2],
          [1.9, 0.7, 4.8],
        ],
        t: [0, 1.45, 0],
        ease: 'lin',
        fov: 36,
        fit: [0, 1.5, 0],
        w: 1.15,
      },
    },
  ],
  // Her last arrow carries the strand up. Nomin waits all night with her glove raised. At dawn two falcons land on it.
  end_nomin: () => [
    {
      set: 'orkhon',
      hide: ['falcon', 'tug_white'],
      look: SUNSET,
      cast: { me: { id: 'nomin', x: 0, z: 0, yaw: 0.9, do: 's1', tt: 13, rate: 0.0001, gaze: [3, 6, 2] } },
      build: (s) => s.sfx('bow_draw', 0.9),
      on: [
        [
          0.45,
          (s) => {
            const h = s.a.me.at('handL');
            s.arrow = s.prop('arrow', h.x, h.z, 1, 0.9, { y: h.y });
            s.arrow.rotation.set(-1.0, 0.9, 0, 'YXZ');
            const t = MAKE.line(
              [
                [0, 0, -0.4],
                [0.02, -0.04, -0.9],
                [0, 0.03, -1.5],
              ],
              WHITE,
              0.008,
            );
            s.arrow.add(t);
            s.a.me.rate = 0.7;
            s.sfx('bow', 1);
          },
        ],
      ],
      run(s) {
        if (s.arrow) {
          s.arrow.position.y += 5.2 * s.dt;
          s.arrow.position.x += 1.9 * s.dt;
          s.arrow.position.z += 0.5 * s.dt;
        }
      },
      cam: {
        p: [
          [1.2, 0.4, 3.2],
          [1.2, 0.4, 4.4],
        ],
        t: [
          [0.2, 1.5, 0],
          [0.5, 2.3, 0],
        ],
        fov: 38,
        fit: [0.1, 1.7, 0],
        w: 0.8,
      },
    },
    {
      at: 0.38,
      set: 'orkhon',
      hide: ['falcon', 'tug_white', 'pony'],
      cast: { me: { id: 'nomin', x: 0, z: 0, yaw: 0.6, do: 'stand', gaze: [2, 3, 1], without: /^(bow|horn|string)$/ } },
      look: NIGHT,
      build: (s) => s.over('me', 'up', 1, 1),
      run(s) {
        s.stage.look(NIGHT, DAWN, span(s.u, 0.1, 1));
        s.stage.speed = 7 * (1 - span(s.u, 0.7, 1)) + 1;
      },
      cam: {
        p: [
          [-1.4, 0.8, 4.8],
          [-0.8, 0.9, 4.2],
        ],
        t: [
          [0.2, 1.7, 0],
          [0.2, 1.7, 0],
        ],
        ease: 'lin',
        fov: 34,
        fit: [0.15, 1.7, 0],
        w: 0.8,
      },
    },
    {
      at: 0.72,
      set: 'orkhon',
      hide: ['falcon', 'tug_white', 'pony'],
      look: DAWN,
      cast: { me: { id: 'nomin', x: 0, z: 0, yaw: 0.6, do: 'stand', without: /^(bow|horn|string)$/ } },
      build(s) {
        s.over('me', 'up', 1, 1);
        s.f = [s.falcon(1.0), s.falcon(1.0, '#ffd98a')];
        s.sfx('falcon', 0.7);
      },
      run(s) {
        const h = s.a.me.at('handL');
        s.f.forEach((f, i) => {
          const k = ease.out(Math.min(1, Math.max(0, (s.u - i * 0.16) / 0.5)));
          f.position.set(
            h.x - 0.14 + i * 0.2 + (1 - k) * (i ? -3 : 3.4),
            h.y + 0.12 + (1 - k) * 1.5,
            h.z + 0.02 - i * 0.14 - (1 - k) * 1.2,
          );
          f.rotation.set(-0.75 * k, (i ? 0.9 : -0.9) * (1 - k * 0.2), 0);
          f.flap = 1 - k * 0.98;
          f.fold = k;
        });
        s.a.me.look2 = [h.x, h.y + 0.25, h.z + 0.2];
      },
      on: [[0.5, (s) => (s.a.me.mood = 'talk')]],
      cam: {
        p: [
          [-0.7, 1.4, 2.6],
          [-0.4, 1.5, 2.2],
        ],
        t: [0.22, 1.82, 0],
        fov: 34,
        fit: [0.15, 1.8, 0],
        w: 0.6,
      },
    },
  ],
  // Tömör ties the last strand back, sits down under the banner, and sleeps. Nobody wakes him.
  end_tomor: () => [
    {
      set: 'altai',
      hide: 'all',
      look: { mt: '#dfeaf2', tufts: 0 },
      cast: { me: { id: 'tomor', x: -0.42, z: 0.1, yaw: 1.3, do: 'stand', over: 'tie', gaze: [0.4, 1.8, 0.3], without: /^blade$/ } },
      build(s) {
        s.wind = 0;
        s.tug(0.2, 0, { k: 0.86, ry: 0.4 });
        s.tug(-2.2, -2.4);
        s.tug(2.5, -2.4);
        s.hair(
          [
            [0.33, 1.98, 0.14],
            [0.36, 1.7, 0.18],
            [0.34, 1.4, 0.16],
          ],
          0.0035,
          0.35,
        );
        s.sfx('strand', 1);
      },
      cam: {
        p: [
          [1.5, 1.55, 2.4],
          [1.1, 1.6, 2.1],
        ],
        t: [
          [-0.15, 1.6, 0],
          [-0.1, 1.65, 0],
        ],
        fov: 34,
        fit: [-0.15, 1.7, 0.1],
        w: 0.6,
      },
    },
    {
      at: 0.4,
      set: 'altai',
      look: { ...DAWN, ground: ['#d8d6da', '#bfc4d0', '#cbc6c4'], tufts: 0, speed: 0.6 },
      hide: 'all',
      cast: { me: { id: 'tomor', x: -0.15, z: 0.25, yaw: 0.3, do: 'sit', over: 'down', without: /^blade$/ } },
      build(s) {
        s.wind = 0;
        s.tug(-0.15, -0.35, { ry: 0.3 });
        for (const [a, b] of [
          [-1.9, -1.8],
          [1.6, -1.9],
          [3.3, -3],
          [-3.6, -3],
        ])
          s.tug(a, b);
      },
      run(s) {
        s.wind = span(s.u, 0.35, 0.7) * 0.7;
      },
      on: [
        [0.22, (s) => ((s.a.me.mood = 'blink'), s.sfx('plates', 0.4))],
        [0.4, (s) => s.sfx('wind', 0.6)],
      ],
      cam: {
        p: [
          [0.7, 0.85, 2.6],
          [1.3, 1.9, 6.4],
        ],
        t: [
          [-0.1, 0.8, 0],
          [-0.1, 1.55, -0.6],
        ],
        ease: 'io',
        fov: 36,
        fit: [-0.1, 1.0, 0],
        w: 0.9,
      },
    },
  ],
  // She hangs the strand inside her drum and strikes it once. From every valley on the steppe, something strikes back.
  end_tselmeg: () => [
    {
      set: 'khuvsgul',
      hide: ['tug_white', 'fires'],
      cast: { me: { id: 'tselmeg', x: 0, z: 0, yaw: 0.5, do: 's2', tt: 0, rate: 0.0001 } },
      build(s) {
        s.act('me', 's2');
        s.a.me.rate = 0.0001;
      },
      on: [
        [0.45, (s) => (s.a.me.rate = 0.7)],
        [
          0.62,
          (s) => {
            const h = s.a.me.at('drum');
            s.sfx('drum', 1.2);
            s.shake(0.05);
            for (const g of [0.09, 0.06, 0.035]) s.ring(h.x, h.y, h.z + 0.1, { gs: g, life: 60, a: 0.9 });
          },
        ],
      ],
      cam: {
        p: [
          [1.6, 1.2, 2.9],
          [0.7, 1.2, 3.4],
        ],
        t: [0, 1.45, 0],
        fov: 34,
        fit: 'me',
        w: 0.7,
      },
    },
    {
      at: 0.5,
      set: 'khuvsgul',
      hide: ['tug_white', 'fires', 'ovoo'],
      cast: { me: { id: 'tselmeg', x: -0.4, z: 1.2, yaw: AWAY - 0.3, do: 'stand' } },
      build(s) {
        s.n = 0;
      },
      run(s) {
        const L = [
          [-13, 5, -34, 0.5],
          [9, 6, -36, -0.4],
          [-2, 9, -54, 0],
          [20, 8, -50, 0.8],
          [-24, 9, -52, -0.8],
        ];
        const n = Math.min(L.length, Math.floor(s.u * 6.5));
        while (s.n < n) {
          const [a, b, c, pan] = L[s.n++];
          for (const g of [0.22, 0.14]) s.ring(a, b, c, { s: 0.6, gs: g, life: 60, a: 0.95 });
          s.sfx('drum', 0.75 - s.n * 0.08, pan);
        }
        s.a.me.look2 = [
          [-13, 5, -34],
          [9, 6, -36],
          [-2, 9, -54],
          [20, 8, -50],
          [-24, 9, -52],
        ][Math.max(0, s.n - 1)];
      },
      cam: {
        p: [
          [0.2, 1.4, 5.0],
          [0.3, 2.2, 6.6],
        ],
        t: [
          [0, 2.2, -6],
          [0, 2.8, -8],
        ],
        fov: 38,
        fit: null,
        w: 2,
      },
    },
  ],
  // Salkhi runs, and behind her, one after another, the herds begin to move. Temüülen runs after them, shouting that he won.
  end_salkhi: () => [
    {
      set: 'orkhon',
      hide: ['tug_white', 'pony', 'ger', 'falcon'],
      look: DAWN,
      cast: { me: { id: 'salkhi', bare: 1, x: -4, z: 0.4, yaw: R, do: 'gallop', path: { v: [6, 0] } } },
      build(s) {
        s.sfx('horse', 1);
        s.k = Array.from({ length: 7 }, (_, i) => s.prop('pony', -7 - i * 1.5, -1.3 - (i % 3) * 1.1, 1.05, R));
      },
      run(s) {
        if (s.a.me.px > 10) s.a.me.px = -10;
        s.k.forEach((o, i) => {
          const g = span(s.u, 0.2 + i * 0.07, 0.4 + i * 0.07);
          o.position.x = s.a.me.px - 2.6 - i * 1.15 - (1 - g) * 5;
          o.position.y = Math.abs(Math.sin(s.t * 9 + i)) * 0.16 * g;
          o.rotation.x = Math.sin(s.t * 9 + i) * 0.09 * g;
        });
        for (let i = 0; i < 2; i++)
          s.smoke(s.a.me.px - 0.8 - rnd() * 6, 0.12, -0.5 - rnd() * 1.5, {
            k: 4,
            r: 0.8,
            g: 0.62,
            b: 0.46,
            a: 0.5,
            s: 0.14,
            gs: 0.01,
            life: 36,
          });
      },
      cam: {
        p: (k, o, s) => o.set(s.a.me.px + 1.6 - k * 3.4, 1.0 + k * 0.7, 4.8 + k * 1.4),
        t: (k, o, s) => o.set(s.a.me.px + 0.1 - k * 2.4, 1.3, -0.4),
        fov: 38,
        hand: 1,
        fit: null,
        w: 1.6,
      },
    },
    {
      at: 0.68,
      set: 'orkhon',
      hide: ['tug_white', 'pony', 'ger', 'falcon'],
      look: DAWN,
      cast: { b: { id: 'boy', x: 0, z: -4, yaw: 0, do: 'walkF', path: { v: [0.1, 2.6], clip: 14, show: 'walkF' }, mood: 'shout' } },
      build: (s) => s.sfx('horse', 0.4),
      run(s) {
        if (s.a.b.pz > 0.6) {
          s.a.b.path = null;
          if (s.a.b.show !== 'cheer') s.act('b', 'cheer');
        }
        if (rnd() < 0.5) s.smoke(-2 + rnd() * 4, 0.2, 1 + rnd(), { r: 0.85, g: 0.68, b: 0.52, a: 0.25, s: 0.3, gs: 0.006, life: 70 });
      },
      cam: {
        p: [
          [0.8, 0.7, 4.6],
          [0.5, 0.85, 4.2],
        ],
        t: (k, o, s) => o.set(s.a.b.px, 0.95, s.a.b.pz),
        fov: 32,
        hand: 0.8,
        fit: null,
        w: 0.8,
      },
    },
  ],
  // No banner, no wind, no hoofbeats. There is nobody left to be feared by.
  end_mangas: () => [
    {
      set: 'orkhon',
      hide: 'all',
      look: { ...FLAT, sky: ['#5a5a66', '#8f8c90', '#bdb4a8'], ground: ['#8a7f66', '#756b56', '#988a72'], grass: ['#6b6248', '#a39a7a'] },
      music: null,
      cast: { me: { id: 'mangas', x: 0, z: 0, yaw: 0.3, do: 'slump' } },
      on: [
        [0.5, (s) => s.gaze('me', [3, 1.2, 2])],
        [0.7, (s) => s.gaze('me', [-3, 1.2, 2])],
      ],
      cam: {
        p: [
          [0.5, 1.0, 3.0],
          [0.9, 2.6, 13],
        ],
        t: [
          [0, 1.0, 0],
          [0, 1.6, 0],
        ],
        ease: 'in',
        fov: [34, 28],
        fit: [0, 1.0, 0],
        w: 1.2,
      },
    },
  ],
  // the last picture of all: she drinks her tea
  last: () => [
    {
      ...seat(0, { d: { do: 'sip', tt: 0 } }),
      out: ['#0d0710', 0.3],
      cam: {
        p: [
          [-0.2, 1.1, 1.1],
          [0.7, 1.35, 2.5],
        ],
        t: [
          [-0.86, 1.0, -0.58],
          [-0.4, 0.95, -0.8],
        ],
        ease: 'out',
        fov: 32,
        fit: 'd',
        w: 0.45,
      },
    },
  ],
  // ---- the night that would have been a fight with yourself. It was the shape of the Mangas with nothing inside.
  home_0: (x) => [
    {
      set: x.stage,
      hide: ['fans', 'pony'],
      cast: { me: who(x, { x: 0, z: 0, yaw: 0.5, do: 'stand' }) },
      in: ['#0d0710', 0.2],
      cam: {
        p: [
          [-3.4, 1.0, 5.4],
          [-1.9, 1.2, 4.6],
        ],
        t: [
          [0, 1.5, -0.5],
          [0, 1.4, 0],
        ],
        fov: 34,
        fit: 'me',
        w: 0.9,
      },
    },
    {
      at: 0.5,
      set: x.stage,
      hide: ['fans', 'pony'],
      look: { speed: 0.1 },
      cast: {
        m: {
          id: 'mangas',
          as: 'spirit',
          glow: '#7a4ad0',
          x: 0.2,
          z: -1.6,
          yaw: 0,
          do: 'walk',
          path: {
            p: [
              [0.3, -3.6],
              [0.1, -0.6],
            ],
          },
        },
      },
      build: (s) => s.sfx('vanish', 0.8),
      run(s) {
        if (rnd() < 0.6)
          s.smoke(s.a.m.px + (rnd() - 0.5), 0.1 + rnd() * 0.6, s.a.m.pz + 0.3, {
            k: 4,
            r: 0.2,
            g: 0.08,
            b: 0.26,
            a: 0.5,
            s: 0.16,
            vy: 0.006,
            life: 40,
          });
      },
      cam: {
        p: [
          [0.9, 0.6, 4.4],
          [0.6, 0.8, 4.0],
        ],
        t: [
          [0.2, 1.4, -1],
          [0.1, 1.5, -0.6],
        ],
        fov: 36,
        hand: 0.5,
        fit: [0.1, 1.6, -1],
        w: 1.0,
      },
    },
  ],
  // It did not say a word. It only held out its hand for the strands, the way a child does for sweets.
  home_1: (x) => [
    {
      set: x.stage,
      hide: ['fans', 'pony'],
      look: { speed: 0.1 },
      cast: {
        me: who(x, { x: -1.15 * x.k, z: 0.5, yaw: R - 0.3, do: 'stand', gaze: 'm' }),
        m: { id: 'mangas', as: 'spirit', glow: '#7a4ad0', x: 1.0, z: -0.3, yaw: L + 0.6, do: 'stand', gaze: 'me' },
      },
      on: [[0.3, (s) => (s.over('m', 'offer'), s.sfx('wind', 0.4))]],
      cam: {
        p: [
          [-1.7, 1.8, 3.2 * x.k],
          [-1.0, 1.65, 2.9 * x.k],
        ],
        t: [
          [0.3, 1.4, 0],
          [0.35, 1.45, 0],
        ],
        fov: 34,
        fit: [0.2, 1.6, 0],
        w: 1.05,
      },
    },
    {
      at: 0.6,
      keep: 1,
      start: (s) => s.gaze('me', [0.4, 1.0, 0.2]),
      cam: {
        p: [
          [0.75, 1.5, 2.2 * x.k],
          [0.5, 1.5, 1.9 * x.k],
        ],
        t: [-1.05 * x.k, x.y - 0.06, 0.45],
        fov: 32,
        fit: 'me',
        w: 0.4 * x.k,
      },
    },
  ],
  // When it fell there was only red dust, and one white hair that had never belonged to it.
  home_z: (x) => [
    {
      set: x.stage,
      hide: 'all',
      look: { tufts: 0 },
      cast: { me: who(x, { x: -0.75, z: -0.7, yaw: 0.8, do: 'kneel', gaze: [0.05, 0, 0.1] }) },
      build(s) {
        s.ash(0.1, 0.1, 0.55, 150, ['#7a2c20', '#96402c', '#b45a3c']);
        s.hair(
          [
            [-0.12, 0.05, 0.12],
            [0.03, 0.11, 0.08],
            [0.16, 0.06, 0.13],
            [0.34, 0.09, 0.04],
          ],
          0.0028,
          0.35,
        );
        s.sfx('strand', 0.9);
      },
      run(s) {
        if (rnd() < 0.2) s.smoke(rnd() * 0.5 - 0.1, 0.06, 0.1, { r: 0.7, g: 0.3, b: 0.22, a: 0.3, s: 0.06, vx: 0.004, life: 60 });
      },
      cam: {
        p: [
          [1.1, 1.2, 2.8 * x.k],
          [0.6, 0.85, 1.9 * x.k],
        ],
        t: [
          [-0.25, 0.6, -0.2],
          [-0.15, 0.48, 0],
        ],
        fov: 34,
        fit: [-0.2, 0.5, 0],
        w: 0.7,
      },
    },
  ],
};
/** the older tales: she tells them in the ger, and we look away to a picture that another scene already has */
const TALE = {
  night_1_0: ['prologue_0', 0],
  night_1_1: ['prologue_0', 1],
  night_2_0: ['prologue_1', 3],
  night_2_1: ['saga_9_0', 1],
  night_3_0: ['story_khuder', 2],
  night_3_1: ['story_khuder', 0],
  night_4_0: ['saga_4_1', 2],
  night_4_1: ['story_nomin', 1],
  night_5_0: ['saga_5_1', 2],
  night_5_1: ['story_tomor', 2],
  night_6_0: ['story_tselmeg', 0],
  night_6_1: ['saga_6_0', 1],
  night_7_0: ['prologue_2', 0],
  night_7_1: ['prologue_2', 2],
  night_8_0: ['saga_9_0', 0],
  night_8_1: ['saga_8_1', 0],
  night_9_0: ['saga_9_1', 2],
  night_9_1: ['fin_name_1', 1],
};
const tale = (id, x) => {
  const [from, i] = TALE[id],
    n = x.n || 0;
  return [
    { ...seat(n), in: ['#0d0710', 0.2] },
    { ...SCENES[from](x)[i], at: 0.32, in: null, out: null, music: undefined },
    { ...seat(n + 1, { d: { do: n % 2 ? 'sip' : 'talk' } }), at: 0.74 },
  ];
};
const ID = (id) => id.replace(/--.*/, '');
export function scene(id, x) {
  x = { ...x, y: FACE[x.me] || 1.6, k: x.me === 'salkhi' ? 1.35 : x.me === 'mangas' ? 1.2 : 1, oy: FACE[x.op] || 1.6 };
  id = ID(id);
  return SCENES[id] ? SCENES[id](x) : TALE[id] ? tale(id, x) : [seat(x.n || 0)];
}

// ================================================================= before a fight: how each of them arrives
/** a falcon comes down to the raised glove of s.a[k]; from which side, and how far along (0 to 1) */
const land = (s, k, f, from, q) => {
  const h = s.a[k].at(from > 0 ? 'handL' : 'handR'),
    e = ease.out(Math.min(1, q));
  f.position.set(h.x + (1 - e) * 3.0 * from, h.y + 0.12 + (1 - e) * 1.3, h.z - (1 - e) * 1.4);
  f.rotation.set(-0.25 - e * 0.5, -1.0 * from, 0);
  f.flap = 1 - e * 0.98;
  f.fold = e;
  s.a[k].look2 = [h.x + (1 - e) * 2 * from, h.y + 0.2 + (1 - e), h.z + 0.1];
};
// d is the way they face: 1 to the right, -1 to the left
const ENTER = {
  khuder: (x, a, d) => ({
    set: x.stage,
    cast: { a: { ...a, x: 0, z: 0, yaw: d * 0.5, do: 'win', tt: 6, rate: 1 } },
    build(s) {
      s.stage.cheer = 3;
      s.sfx('cheer', 0.6);
      s.sfx('hey_khuder', 0.7, 0, 0.3);
    },
    run(s) {
      s.yaw('a', d * (0.5 + s.u), 0.05);
    },
    cam: {
      p: [
        [-1.6 * d, 0.3, 2.6],
        [0.9 * d, 0.45, 3.0],
      ],
      t: [0, 1.4, 0],
      ease: 'lin',
      fov: 38,
      hand: 0.4,
      fit: 'a',
      w: 0.95,
    },
  }),
  nomin: (x, a, d) => ({
    set: x.stage,
    hide: ['falcon'],
    cast: { a: { ...a, x: 0, z: 0, yaw: d * 0.8, do: 'stand', without: /^(bow|horn|string)$/ } },
    build(s) {
      s.over('a', d > 0 ? 'up' : 'upR', 1, 1);
      s.f = s.falcon(1.0);
      s.sfx('falcon', 0.8, 0.4 * d);
    },
    run(s) {
      land(s, 'a', s.f, d, s.u / 0.62);
    },
    on: [
      [0.56, (s) => s.sfx('cloth', 0.9)],
      [0.74, (s) => s.gaze('a', [6 * d, 1.5, 0.5])],
    ],
    cam: {
      p: [
        [-1.0 * d, 1.2, 2.7],
        [-0.6 * d, 1.4, 2.1],
      ],
      t: [
        [0.25, 1.75, 0],
        [0.12, 1.75, 0],
      ],
      fov: 34,
      hand: 0.4,
      fit: 'a',
      w: 0.55,
    },
  }),
  tomor: (x, a, d) => ({
    set: x.stage,
    cast: {
      a: {
        ...a,
        x: -1.2 * d,
        z: 0,
        yaw: d * R,
        do: 'walk',
        path: {
          p: [
            [-1.7 * d, 0],
            [0, 0],
          ],
          u: [0, 0.55],
        },
      },
    },
    run(s) {
      const f = Math.floor(s.a.a.gone / 0.75);
      if (f !== s.f && s.u < 0.55) (s.sfx('plates', 0.6), s.sfx(x.stage === 'altai' ? 'step_snow' : 'step_grass', 0.8));
      s.f = f;
    },
    on: [
      [0.55, (s) => (s.act('a', 'idle'), s.sfx('sheath', 0.8))],
      [0.62, (s) => s.yaw('a', d * 0.95, 1)],
    ],
    cam: {
      p: (k, o) => o.set((0.75 - 0.4 * k) * d, 0.28 + 1.1 * span(k, 0.45, 0.9), 2.7 - 0.4 * k),
      t: (k, o) => o.set((-0.6 + 0.62 * k) * d, 0.42 + 1.18 * span(k, 0.45, 0.9), 0),
      ease: 'lin',
      fov: 34,
      fit: null,
      w: 0.6,
    },
  }),
  tselmeg: (x, a, d) => ({
    set: x.stage,
    cast: { a: { ...a, x: 0, z: 0, yaw: d * 0.6, do: 's2', tt: 34, rate: 0.0001 } },
    build(s) {
      s.n = 0;
    },
    run(s) {
      // the drum first, and only then the one who beats it
      const n = [0.02, 0.24, 0.52].filter((q) => s.u >= q).length;
      if (n > s.n) {
        s.n = n;
        s.a.a.tt = 6;
        s.a.a.rate = 0.9;
        s.sfx('drum', 0.7 + n * 0.15, -0.3 * d);
        s.sfx('jingle', 0.5, 0, 0.1);
        const h = s.a.a.at('drum');
        for (const g of [0.06, 0.035]) s.ring(h.x, h.y, h.z + 0.1, { gs: g, life: 30, a: 0.45 });
        s.shake(0.03);
      }
    },
    cam: {
      p: [
        [2.4 * d, 1.0, 4.4],
        [0.7 * d, 1.1, 3.0],
      ],
      t: [
        [3.0 * d, 1.2, 0],
        [1.6 * d, 1.3, 0],
        [0, 1.45, 0],
        [0, 1.45, 0],
      ],
      ease: 'io',
      fov: 36,
      fit: null,
      w: 0.8,
    },
  }),
  salkhi: (x, a, d) => ({
    set: x.stage,
    hide: ['pony', 'ger', 'fans', 'tug_white', 'tug_black', 'bones', 'ovoo'],
    cast: { a: { ...a, x: -1.4 * d, z: -7.5, yaw: 0.25 * d, do: 'gallop', path: { v: [1.35 * d, 6.6] } } },
    build(s) {
      s.sfx('horse', 1.1, -0.4 * d);
    },
    run(s) {
      const b = s.a.a;
      if (b.path && b.pz > -0.4) {
        b.path = null;
        s.act('a', 'win');
        b.tt = 6;
        b.rate = 1.1;
        s.sfx('neigh', 0.9);
        s.fx.puff(b.px, 0, 16, 0.08, 0.22);
        s.shake(0.05);
      }
      if (b.path && rnd() < 0.8)
        s.smoke(b.px, 0.12, b.pz - 0.8, { k: 4, r: s.fx.dust[0], g: s.fx.dust[1], b: s.fx.dust[2], a: 0.55, s: 0.13, gs: 0.01, life: 34 });
    },
    cam: {
      p: [
        [1.5 * d, 0.4, 4.6],
        [1.9 * d, 0.55, 4.9],
      ],
      t: (k, o, s) => o.set(s.a.a.px, 1.45, s.a.a.pz + 0.3),
      fov: 36,
      hand: 0.8,
      fit: null,
      w: 1.1,
    },
  }),
  mangas: (x, a, d) => ({
    set: x.stage,
    look: x.stage === 'waste' ? { ...DUST } : { fog: ['#8a6a5a', 2.5, 13], mt: '#8a6a5a', cloud: ['#8a6a5a', 0] },
    cast: {
      a: {
        ...a,
        x: -0.6 * d,
        z: -5,
        yaw: 0.2 * d,
        do: 'walk',
        path: {
          p: [
            [-0.9 * d, -5.2],
            [0, -0.7],
          ],
          u: [0, 0.62],
        },
      },
    },
    build(s) {
      s.e = [-1, 0, 1].map(() => s.make('glow', 0, 0, 0, 0, 1, '#ff6a2a', 0.3, 0.9));
    },
    run(s) {
      const f = Math.floor(s.a.a.gone / 0.95);
      if (f !== s.f && s.u < 0.62) (s.sfx('step_heavy', 0.9), s.shake(0.06), s.fx.puff(s.a.a.px, 0, 8, 0.05));
      s.f = f;
      s.e.forEach(
        (g, i) => (g.position.copy(s.headOf('a', i - 1)), (g.position.z += 0.12), (g.material.opacity = 0.9 * (1 - span(s.u, 0.4, 0.65)))),
      );
      if (rnd() < 0.7)
        s.smoke(-2 + rnd() * 4, 0.1 + rnd() * 0.8, -3 + rnd() * 3, {
          r: 0.8,
          g: 0.55,
          b: 0.4,
          a: 0.25,
          s: 0.4,
          gs: 0.006,
          vx: 0.012 * d,
          life: 80,
        });
    },
    on: [[0.64, (s) => (s.act('a', 'sup'), (s.a.a.tt = 18), (s.a.a.rate = 0.8), (s.a.a.mood = 'shout'), s.sfx('roar', 1), s.shake(0.2))]],
    cam: {
      p: [
        [0.4 * d, 0.35, 3.4],
        [0.7 * d, 0.5, 3.0],
      ],
      t: [
        [-0.2 * d, 1.5, -2],
        [0, 1.7, -0.7],
      ],
      fov: 38,
      hand: 1,
      fit: null,
      w: 0.95,
    },
  }),
};
/** the ground, seen for the first time */
const WIDE = {
  naadam: {
    p: [
      [-3.2, 0.5, 5.2],
      [-1.4, 2.4, 8.4],
    ],
    t: [
      [0.4, 1.9, -6],
      [0, 1.2, -4],
    ],
  },
  orkhon: {
    p: [
      [4.2, 3.4, 9],
      [2.4, 1.5, 8],
    ],
    t: [
      [-1, 2.6, -8],
      [-0.5, 1.6, -4],
    ],
  },
  altai: {
    p: [
      [0.5, 5.5, 9.5],
      [0, 2.2, 8.5],
    ],
    t: [
      [0, 1.2, -6],
      [0, 1.6, -5],
    ],
  },
  khuvsgul: {
    p: [
      [-3.4, 0.4, 6.4],
      [-1.6, 0.8, 7.2],
    ],
    t: [
      [1.6, 3.2, -8],
      [1, 2.0, -6],
    ],
  },
  waste: {
    p: [
      [3.5, 0.35, 6.0],
      [1.8, 1.0, 7.4],
    ],
    t: [
      [-1, 2.2, -8],
      [-0.6, 1.8, -6],
    ],
  },
};
export function staged(x, quiet) {
  x = { ...x, k: x.me === 'salkhi' ? 1.35 : 1, ok: x.op === 'salkhi' ? 1.35 : 1 };
  const A = { id: x.me },
    B = { id: x.op, tint: x.tint },
    same = x.me === x.op,
    big = Math.max(x.k, x.ok);
  const twin = {
    // against oneself: the other one steps out from behind
    set: x.stage,
    hide: ['fans'],
    cast: {
      me: { ...A, x: -0.2, z: 0.3, yaw: 0, do: 'stand', gaze: 'cam' },
      b: {
        ...B,
        x: -0.2,
        z: -0.5,
        yaw: R,
        do: 'walk',
        path: {
          p: [
            [-0.2, -0.45],
            [1.05 * x.k, 0.1],
          ],
          u: [0.15, 0.8],
          ...(same && x.me === 'salkhi' ? { clip: 25, show: 'walkF' } : {}),
        },
      },
    },
    on: [
      [0.05, (s) => s.sfx('vanish', 0.7)],
      [0.82, (s) => (s.act('b', 'stand'), s.gaze('b', 'me'), s.gaze('me', 'b'))],
    ],
    cam: {
      p: [
        [0.3, 1.1, 4.4 * x.k],
        [0.35, 1.25, 3.7 * x.k],
      ],
      t: [0.35, 1.35, 0],
      fov: 34,
      fit: [0.35, 1.5, 0],
      w: 1.15 * x.k,
    },
  };
  const arrive = quiet
    ? []
    : [{ set: x.stage, in: ['#0d0710', 0.3], hide: ['falcon'], cam: { ...WIDE[x.stage], fov: 38, ease: 'out', fit: null } }];
  if (same) arrive.push({ ...ENTER[x.me](x, A, 1), at: quiet ? 0 : 0.24 }, { ...twin, at: quiet ? 0.5 : 0.6 });
  else arrive.push({ ...ENTER[x.op](x, B, -1), at: quiet ? 0 : 0.22 }, { ...ENTER[x.me](x, A, 1), at: quiet ? 0.52 : 0.62 });
  let n = 0;
  /** first over the shoulder of the one who listens, then low and close, from the other side */
  const speak = (side) => {
    const d = side ? -1 : 1,
      id = side ? x.op : x.me,
      wide = side ? x.ok : x.k,
      y = id === 'salkhi' ? 1.75 : FACE[id],
      X = -1.05 * d * (big > 1 ? 1.25 : 1),
      over = n++ === 0;
    const stand = (q, s, o) => ({
      ...q,
      x: (s ? 1.05 : -1.05) * (big > 1 ? 1.25 : 1),
      z: 0,
      yaw: (s ? L : R) * 0.82,
      do: 'idle',
      tt: 30 + s * 50,
      gaze: s ? 'me' : 'op',
      talks: s === side,
      ...o,
    });
    return [
      {
        set: x.stage,
        cast: { me: stand(A, 0), op: stand(B, 1) },
        on: [[0.7, (s) => s.gaze(side ? 'me' : 'op', [X, 1.1, 0.8])]],
        cam:
          id === 'mangas'
            ? { ...HEAD(side ? 'op' : 'me', 0, side ? -1.15 : 0.75, over ? 2.5 : 1.9), fov: [34, 30], hand: 0.8, w: 0.5 }
            : over
              ? {
                  p: [
                    [2.15 * d * big, 1.85, 2.0 * big],
                    [1.7 * d * big, 1.8, 1.75 * big],
                  ],
                  t: [
                    [X * 0.7, y - 0.12, 0],
                    [X * 0.85, y - 0.06, 0],
                  ],
                  fov: 34,
                  hand: 0.4,
                  fit: [X, y, 0],
                  w: 0.62 * wide,
                }
              : {
                  p: [
                    [X + 1.15 * d, 0.95, 2.1 * wide],
                    [X + 0.85 * d, 1.1, 1.7 * wide],
                  ],
                  t: [
                    [X + 0.12 * d, y - 0.1, 0],
                    [X + 0.1 * d, y - 0.03, 0],
                  ],
                  fov: [36, 32],
                  roll: 0.03 * d,
                  hand: 0.4,
                  fit: [X + 0.1 * d, y, 0.1],
                  w: 0.42 * wide,
                },
      },
    ];
  };
  const face = [
    {
      set: x.stage,
      cast: { me: { ...A, x: -1.35, pf: 1, turn: 0, do: 'idle', tt: 94 }, op: { ...B, x: 1.35, pf: -1, turn: 0, do: 'idle', tt: 94 } },
      build: (s) => s.sfx('drum', 0.6),
      cam: {
        ease: 'out',
        // ends exactly where view.js puts the fight camera when two fighters stand 2.7 apart
        raw(k, P, T, asp) {
          const z = Math.max(6.1, Math.max(2.5, asp < 1 ? 1.75 : 2.5) / (0.2679 * asp)),
            up = x.me === 'mangas' || x.op === 'mangas' ? 0.14 : 0,
            e = 1 - k;
          P.set(0, 1.32 + up * 0.4 + (z - 6) * 0.05 - e * 0.85, z + up * 0.7 - e * 1.5);
          T.set(0, 1.08 + up * 0.42 + (asp < 1 ? 0.25 : 0) + e * 0.1, 0);
        },
      },
    },
  ];
  return { arrive, speak, face };
}
