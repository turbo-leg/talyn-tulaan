// What the pictures show while a line is spoken. One entry per line id (without the fighter's name), told in js/cine.js cuts.
// x is who is in the story: me, op, tint, stage, met, boy, and what is handy: x.y the height of my face, x.k how much room I need.
// Rule of thumb: show the thing, not the person telling it. Grandmother is in the picture when the line is about her.
import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CylinderGeometry,
  DoubleSide,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  SphereGeometry,
  TorusGeometry,
  Vector3,
} from 'three';
import { CHARS } from './data.js';
import { LIES, MAKE, ease, span } from './cine.js';
import { DAWN, NIGHT, SUNSET, lit, ofLine } from './places.js';
import { surenScenes, surenMeets, ninthNight, flip } from './suren_scenes.js';
import { erkhemScenes, erkhemMeets } from './erkhem_scenes.js';
import { zairanScenes, zairanMeets, veiled } from './zairan_scenes.js';
const R = Math.PI / 2, // facing the right of the picture, the left, the camera, away from it
  L = -R,
  CAM = 0,
  AWAY = Math.PI,
  rnd = Math.random;
const FACE = {
  khuder: 1.68,
  nomin: 1.62,
  tomor: 1.72,
  tselmeg: 1.62,
  suren: 1.7,
  erkhem: 1.72,
  zairan: 1.66,
  mangas: 1.86,
  salkhi: 1.62,
  boy: 1.14,
  dolgor: 1.46,
};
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
const UNDER = {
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
/** takes one mesh of a person away until the next cut, and its outline with it */
const hideMesh = (o) => {
  o.visible = false;
  const ink = o.parent.children.find((k) => k.userData.ink && k.geometry === o.geometry);
  if (ink) ink.visible = false;
};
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

// ---------- the last chapter: her ger at night, the nine strands, and the man from the middle banner
const KHAAN = { id: 'khaan', talks: true };
/** who sits down to tea: a horse does not come in, the boy does */
const guest = (x, o = {}) => ({ id: x.me === 'salkhi' ? 'boy' : x.me, without: /^(bow|horn|string|blade|drum)$/, ...o });
const box = (w, h, d, c, o = {}) => {
  const m = new Mesh(new BoxGeometry(w, h, d), new (o.flat ? MeshBasicMaterial : MeshLambertMaterial)({ color: c, fog: !o.flat }));
  m.castShadow = !o.flat;
  return m;
};
/** loose white hairs, held at one end: root(i, v) puts v where hair i is held. f.w is the wind in them: 0 hangs, 1 streams along f.dir */
const flow = (s, n, root, o = {}) => {
  const N = 12,
    g = new BufferGeometry(),
    P = new Float32Array(n * N * 6),
    I = [],
    a = new Vector3(),
    b = new Vector3(),
    c = new Vector3(),
    d = new Vector3(),
    r = new Vector3();
  for (let i = 0; i < n; i++)
    for (let j = 0; j < N - 1; j++) {
      const k = (i * N + j) * 2;
      I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
    }
  g.setAttribute('position', new BufferAttribute(P, 3));
  g.setIndex(I);
  const m = new Mesh(g, new MeshBasicMaterial({ color: WHITE, side: DoubleSide })),
    f = { m, w: 0, dir: [1, 0.25, 0], len: 0.5, wide: 0.0045, n, ...o };
  m.frustumCulled = false;
  s.g.add(m);
  s.tick.push((q) => {
    const t = q.life,
      w = f.w;
    for (let i = 0; i < n; i++) {
      root(i, r, q);
      const L = i < f.n ? f.len * (0.8 + 0.2 * Math.sin(i * 2.4)) : 0;
      a.copy(r);
      for (let j = 0; j < N; j++) {
        const u = j / (N - 1),
          v = Math.sin(t * 7.5 - u * 6 + i * 1.9) * w * u,
          fan = ((i % 5) - 2) * 0.16 * w * u;
        b.set(
          r.x + (f.dir[0] * w * u + Math.sin(i * 1.7) * 0.07 * u + f.dir[1] * v * 0.16) * L,
          r.y + (f.dir[1] * w * u - u * (1 - w) + (v * 0.2 + fan) * (1 - Math.abs(f.dir[1]) * 0.6)) * L,
          r.z + (f.dir[2] * w * u + Math.cos(i * 2.1) * 0.07 * u + v * 0.12) * L,
        );
        c.copy(b).sub(a);
        if (!j) c.set(0, -1, 0);
        d.copy(q.view.camP)
          .sub(b)
          .cross(c)
          .normalize()
          .multiplyScalar(f.wide * (1 - u * 0.75));
        const k = (i * N + j) * 6;
        P[k] = b.x + d.x;
        P[k + 1] = b.y + d.y;
        P[k + 2] = b.z + d.z;
        P[k + 3] = b.x - d.x;
        P[k + 4] = b.y - d.y;
        P[k + 5] = b.z - d.z;
        a.copy(b);
      }
    }
    g.attributes.position.needsUpdate = true;
  });
  return f;
};
/** the nine, tied round her wrists */
const wrists = (s, o = {}, k = 'd') =>
  flow(s, 9, (i, v) => (s.a[k].at(i % 2 ? 'handL' : 'handR', v), (v.y += 0.02 + (i % 3) * 0.012), v), { len: 0.75, ...o });
/** the nine white banners in one line; the fifth is the middle one, at x and z */
const NINE = (s, x = 0, z = 0, gap = 1.35, o = {}) =>
  Array.from({ length: 9 }, (_, i) => s.tug(x + (i - 4) * gap, z - Math.abs(i - 4) ** 1.4 * 0.34, { ry: i * 1.3 + 0.4, ...o }));
/** a low table with her two bowls on it: full, or empty */
const table = (s, x, z, tea = [1, 1], o = {}) => {
  const top = box(0.92, 0.045, 0.52, '#c4551f'),
    edge = box(0.96, 0.05, 0.56, '#1f5fa0');
  s.add(edge, x, 0.262, z, o.ry || 0);
  s.add(top, x, 0.28, z, o.ry || 0);
  for (const [a, b] of [
    [-0.4, -0.2],
    [0.4, -0.2],
    [-0.4, 0.2],
    [0.4, 0.2],
  ])
    s.add(box(0.05, 0.25, 0.05, '#8a3a16'), x + a, 0.125, z + b);
  return [-1, 1].map((k, i) => (tea[i] === null ? null : s.make('bowl', x + k * 0.24, 0.303, z + 0.02, 0, 1.12, tea[i])));
};
const steam = (s, b, k = 0.4) => {
  if (b && rnd() < k)
    s.smoke(b.position.x, b.position.y + 0.1, b.position.z, { s: 0.04, gs: 0.0022, a: 0.24, life: 70, vy: 0.006, w: 0.06 });
};
/** the door of the ger, open to the night: at the south, behind the place we usually look from */
const door = (s, o = {}) => {
  const g = new Group(),
    put = (m, x, y, z) => (m.position.set(x, y, z), g.add(m), m),
    H = 1.62;
  put(box(1.1, H, 0.02, o.sky || '#182b58', { flat: 1 }), 0, H / 2, 0.06);
  put(box(1.1, 0.42, 0.02, o.ground || '#0d1830', { flat: 1 }), 0, 0.21, 0.045);
  if (!o.sky)
    for (let i = 0; i < 11; i++)
      put(box(0.012, 0.012, 0.01, '#cfe0ff', { flat: 1 }), Math.sin(i * 7.3) * 0.46, 0.62 + ((i * 0.377) % 0.9), 0.045);
  for (const x of [-0.6, 0.6]) put(box(0.13, H + 0.06, 0.12, '#c4551f'), x, H / 2, 0);
  put(box(1.34, 0.14, 0.14, '#1f5fa0'), 0, H + 0.03, 0);
  put(box(1.2, 0.09, 0.16, '#8a3a16'), 0, 0.045, 0);
  const roll = new Mesh(new CylinderGeometry(0.1, 0.1, 1.3, 12).rotateZ(R), new MeshLambertMaterial({ color: '#e8dcc0' }));
  put(roll, 0, H + 0.2, -0.05);
  return s.add(g, o.x || 0, 0, o.z ?? 2.86, o.ry || 0);
};
/** the wind is in the room: sparks from the stove, long pale lines round the walls */
const indoors = (s, k = 1) => {
  const a = rnd() * 6.3,
    q = 1.5 + rnd() * 1.1;
  if (rnd() < 0.5 * k)
    s.fx.add.emit({
      x: Math.cos(a) * q,
      y: 0.4 + rnd() * 1.4,
      z: Math.sin(a) * q,
      k: 1,
      vx: -Math.sin(a) * 0.075,
      vz: Math.cos(a) * 0.075,
      vy: 0.002,
      s: 0.022,
      st: 60,
      drag: 0.99,
      life: 26,
      r: 0.85,
      gc: 0.93,
      b: 1,
      a: 0.5 * k,
    });
  if (rnd() < 0.3 * k)
    s.spark(rnd() * 0.4 - 0.2, 0.5, 0.1, {
      vx: Math.cos(a) * 0.02,
      vy: 0.012 + rnd() * 0.012,
      vz: Math.sin(a) * 0.02,
      s: 0.035,
      gc: 0.5,
      b: 0.15,
    });
};
/** Galsan, who has been sixty years under the ground: her face, older, in the colour of the night */
const OLD = { id: 'dolgor', tint: '#7d95c8', size: 1.13, talks: false, without: /^(bone|tea|scarf|gold)$/ };
const barefoot = (s, k = 'g') => {
  const foot = () => {
    const g = new SphereGeometry(1, 14, 10).scale(0.05, 0.036, 0.115),
      m = new Mesh(g, new MeshLambertMaterial({ color: '#c08a64' })),
      t = new Mesh(new CylinderGeometry(0.032, 0.036, 0.2, 10).translate(0, 0.1, -0.06), m.material);
    m.add(t);
    return m;
  };
  for (const f of ['footL', 'footR']) s.give(k, f, foot(), [0, -0.055, -0.02]);
};
/** two people at the low table sit closer together when the screen is tall */
const near = (v) => v * (innerWidth < innerHeight ? 0.72 : 1);
/** both hands bring a bowl to the mouth */
const drink = () => ({
  aR: [-46, 0, 30],
  fR: [-84, 40, 0],
  aL: [-46, 0, -30],
  fL: [-84, -40, 0],
  nk: [-4, 0, 0],
  hd: [-6, 0, 0],
  sp: [3, 0, 0],
});
/** nine strands pressed to her heart */
const clasp = () => ({ aL: [-44, 0, -34], fL: [0, -98, 0], aR: [-44, 0, 34], fR: [0, 98, 0], nk: [10, 0, 0], hd: [6, 0, 0] });
/** on one knee, as she went down in the fight */
const KNEEL = (s, k = 'd') => s.cine.act(s.a[k], 'knee', 1);
const HOME_NIGHT = { ...DARK_GER, key: ['#ffb066', 0.55], hemi: ['#8a6484', '#1e142a', 0.95], lamp: 3.2, lampAt: [0.05, 0.75, 0.3] };
/** everybody she told the story about, except {me}: the ones who were met */
const others = (x) => ['khuder', 'nomin', 'tomor', 'tselmeg', 'salkhi'].filter((c) => c !== x.me);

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
      cast: {
        // no head-cloth and no measure of how tall: nothing in the shadow says whose it is
        h: {
          ...STANDS,
          without: /^(bone|tea|scarf|gold)$/,
          as: 'shade',
          x: -0.55,
          z: 1.35,
          yaw: R + 0.25,
          do: 'stand',
          over: 'shears',
          size: 1.32,
        },
      },
      build(s) {
        // only a shadow on the ground, with something in its hands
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
  // draft: nine poles, one of them bare; she takes it out of the ground
  story_suren: () => [
    {
      set: 'altai',
      hide: 'all',
      look: { ...NIGHT, aurora: 0, ground: ['#7f95ab', '#6c839c', '#8398ab'], tufts: 0 },
      in: ['#0d0710', 0.15],
      cast: { me: { id: 'suren', x: 0, z: 0.3, yaw: 0.2, do: 'stand', gaze: [-1.2, 1.9, -1] } },
      build(s) {
        for (let i = 0; i < 8; i++) s.tug((i < 4 ? i - 4 : i - 3) * 1.15, -1.4 - (i % 2) * 0.6, { ry: i });
        s.wind = 0;
      },
      cam: {
        p: [
          [-3.0, 1.1, 5.0],
          [-1.4, 1.3, 4.0],
        ],
        t: [
          [0.1, 1.5, -0.6],
          [0, 1.5, -0.2],
        ],
        fov: 36,
        fit: 'me',
        w: 1.1,
      },
    },
    {
      at: 0.52,
      set: 'altai',
      hide: 'all',
      look: { ...DAWN, ground: ['#d8d6da', '#bfc4d0', '#cbc6c4'], tufts: 0 },
      cast: {
        me: {
          id: 'suren',
          x: -1.4,
          z: 0.2,
          yaw: R - 0.25,
          do: 'walk',
          path: {
            p: [
              [-1.5, 0.1],
              [1.0, 0.6],
            ],
          },
        },
      },
      build(s) {
        for (let i = 0; i < 8; i++) s.tug((i - 4) * 1.15 - 1, -2.6 - (i % 2) * 0.6, { ry: i });
        s.wind = 0;
      },
      cam: {
        p: [
          [0.6, 0.9, 3.9],
          [1.9, 1.3, 3.6],
        ],
        t: [
          [-0.9, 1.3, 0],
          [0.7, 1.4, 0.4],
        ],
        fov: 36,
        fit: 'me',
        w: 1,
      },
    },
  ],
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
  // An old man was sitting under the middle banner, holding up his hand for a wind that was not there. I said that I did not know him.
  // That is the first lie in this story. Count them.
  saga_1_k0: () => {
    const man = { ...KHAAN, talks: false, do: 'sit_hand', tt: 78 };
    return [
      {
        set: 'naadam',
        hide: ['tug_white', 'fans', 'pony'],
        look: { ...FLAT, speed: 0.02 },
        music: null,
        cast: { k: { ...man, do: 'sit', x: 0, z: 0.55, yaw: AWAY + 0.35 } },
        build(s) {
          s.wind = 0;
          NINE(s, 0, -0.35);
          s.sfx('wind', 0.12);
        },
        on: [[0.35, (s) => s.act('k', 'sit_hand')]],
        cam: {
          p: [
            [3.4, 0.7, 6.4],
            [1.5, 0.95, 4.6],
          ],
          t: [
            [0.2, 1.75, -0.4],
            [0.1, 0.82, 0],
          ],
          fov: 36,
          fit: [0.1, 1.2, 0],
          w: 1.0,
        },
      },
      {
        at: 0.27,
        set: 'naadam',
        hide: ['tug_white', 'fans', 'pony', 'ger'],
        look: { ...FLAT, speed: 0.02 },
        cast: { k: { ...man, x: 0, z: 0.55, yaw: AWAY + 0.35 } },
        build(s) {
          s.wind = 0;
          s.tug(0.55, -0.55, { ry: 0.4 });
        },
        cam: {
          // his open hand, and above it the hair that hangs dead
          p: (u, o) => o.set(1.0 - 0.2 * u, 0.75, 2.3 - 0.35 * u),
          t: (u, o, s) => (s.a.k.at('handR', o), o.set(o.x - 0.12, o.y + 0.02 + 0.06 * u, o.z)),
          fov: [30, 27],
          fit: [0.12, 1.2, 0.4],
          w: 0.6,
        },
      },
      {
        at: 0.47,
        set: 'naadam',
        hide: ['tug_white', 'pony'],
        look: { ...FLAT, speed: 0.02 },
        cast: {
          d: { ...STANDS, x: -0.35, z: 1.5, yaw: 0.75, do: 'stand', gaze: [-3.2, 1.35, 3.6], talks: false },
          k: { ...man, x: 1.25, z: -2.2, yaw: AWAY - 0.25 },
        },
        build(s) {
          s.wind = 0;
          NINE(s, 1.25, -3.1, 1.35);
        },
        // somebody asks; she looks where they point
        on: [[0.3, (s) => s.gaze('d', [1.6, 0.9, -2])]],
        run(s) {
          if (s.u > 0.55) s.yaw('d', 0.1, 0.03);
        },
        cam: {
          p: [
            [0.35, 1.32, 4.1],
            [0.2, 1.36, 3.75],
          ],
          t: [
            [0.15, 1.18, 0],
            [0.12, 1.2, 0],
          ],
          fov: 32,
          fit: [0.0, 1.25, 1.2],
          w: 0.6,
        },
      },
      {
        at: 0.8,
        keep: 1,
        // she says it to our face, and then looks at something else
        start: (s) => s.gaze('d', 'cam'),
        on: [[0.5, (s) => s.gaze('d', [-3.5, 0.7, 3.4])]],
        cam: {
          p: [
            [-0.35, 1.36, 3.25],
            [-0.36, 1.37, 3.0],
          ],
          t: [-0.33, 1.3, 1.5],
          ease: 'lin',
          fov: 32,
          fit: 'd',
          w: 0.32,
        },
      },
    ];
  },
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
  // You fight well, for somebody who is asking the wrong question. (He is only an old man in the last light.)
  saga_3_k0: (x) => {
    const dusk = {
      ...SUNSET,
      sky: ['#15163c', '#7a3550', '#e08a4a'],
      sun: [0.16, 0.035, '#ffd9a0', 0.06],
      key: ['#ff8f58', 0.25],
      hemi: ['#5c4a78', '#1c1530', 0.75],
      rim: '#ffb070',
    };
    return [
      {
        set: 'naadam',
        hide: ['tug_white', 'fans', 'pony', 'ger'],
        look: dusk,
        cast: { k: { ...KHAAN, x: -0.1, z: 0, yaw: 2.35, do: 'sit_talk', tt: 20 } },
        build(s) {
          s.wind = 0;
          NINE(s, 0.75, -1.5, 1.4);
          s.ash(1.05, -0.55, 0.32, 70);
          s.e = [0, 1, 2, 3].map((i) =>
            s.make('glow', 1.05 + Math.sin(i * 2.3) * 0.16, 0.05, -0.55 + Math.cos(i * 1.7) * 0.1, 0, 1, '#ff6a2a', 0.16, 0.8),
          );
        },
        run(s) {
          s.e.forEach((g, i) => (g.material.opacity = 0.35 + 0.4 * Math.abs(Math.sin(s.life * 1.3 + i))));
          if (rnd() < 0.1) s.smoke(1.05, 0.08, -0.55, { a: 0.2, s: 0.05, gs: 0.002, r: 0.7, g: 0.55, b: 0.55 });
        },
        cam: {
          p: [
            [-1.5, 0.62, 2.9],
            [-1.1, 0.68, 2.45],
          ],
          t: [
            [0.12, 0.88, 0],
            [0.1, 0.9, 0],
          ],
          fov: 32,
          fit: [0.05, 0.85, 0],
          w: 0.62,
        },
      },
      {
        // the one he is talking to: a white hair in one hand, and no idea what the right question is
        at: 0.5,
        set: 'naadam',
        hide: ['tug_white', 'fans', 'pony', 'ger'],
        look: { ...dusk, key: ['#ffa468', 1.25] },
        cast: {
          k: { ...KHAAN, talks: false, x: -0.72 * x.k, z: 1.15, yaw: AWAY - 0.5, do: 'sit', tt: 60 },
          me: who(x, { x: 0.42, z: -0.5, yaw: -0.3, do: 'stand', gaze: [0.3, 0.9, 0.6] }),
        },
        build(s) {
          s.wind = 0;
          s.tug(-1.7, -2.2, { ry: 0.4 });
          s.tug(1.75 * x.k, -2.0, { ry: 1.7 });
          if (x.me !== 'salkhi') flow(s, 1, (i, v) => s.a.me.at('handR', v), { len: 0.42, wide: 0.0055 });
        },
        on: [[0.4, (s) => s.gaze('me', 'k')]],
        cam: {
          p: [
            [-1.05, 1.3, 3.2 * x.k],
            [-0.85, 1.35, 2.75 * x.k],
          ],
          t: [
            [0.1, x.y - 0.5, 0],
            [0.16, x.y - 0.38, 0],
          ],
          ease: 'lin',
          fov: 34,
          fit: [0.16, x.y - 0.4, 0],
          w: 0.72 * x.k,
        },
      },
    ];
  },
  // He is very old. Old people say things. Drink your tea. (She pours it too fast.)
  saga_3_k1: () => [
    {
      set: 'home',
      look: HOME_NIGHT,
      cast: { d: { ...STANDS, x: -0.68, z: 0.72, yaw: 1.15, do: 'kneel', over: 'reach', gaze: [0.6, 1.3, 2.2], talks: false } },
      build(s) {
        s.b = table(s, 0.12, 0.98, [1, 1]);
        s.k = s.make('kettle', -0.38, 0.62, 1.0, 0, 1);
        s.k.rotation.z = -0.62;
        s.j = s.add(new Mesh(new CylinderGeometry(0.011, 0.016, 1, 8).translate(0, -0.5, 0), new MeshBasicMaterial({ color: '#d9ac7c' })));
        s.w = s.add(MAKE.flat(0.2, '#c99a6a', 0.9), -0.12, 0.306, 1.02);
      },
      run(s) {
        // the bowl was full a while ago
        const p = s.k.localToWorld(new Vector3(0.235, 0.14, 0)),
          b = s.b[0].position,
          e = span(s.u, 0, 0.45);
        s.k.rotation.z = -0.58 - 0.12 * Math.sin(s.t * 9) * 0.25;
        s.j.position.copy(p);
        s.j.scale.set(1 + 0.2 * Math.sin(s.t * 31), Math.max(0.02, p.y - b.y - 0.07), 1);
        s.b[0].getObjectByName('tea').position.y = 0.05 + 0.034 * e;
        s.w.scale.set(0.35 + 1.0 * span(s.u, 0.3, 1), 1, 0.3 + 0.75 * span(s.u, 0.3, 1));
        s.w.visible = s.u > 0.3;
        for (let i = 0; i < 2; i++)
          s.spark(b.x + (rnd() - 0.5) * 0.1, b.y + 0.09, b.z + (rnd() - 0.5) * 0.08, {
            vx: (rnd() - 0.5) * 0.012,
            vy: 0.012 + rnd() * 0.012,
            g: 0.0012,
            s: 0.009,
            life: 14,
            r: 0.8,
            gc: 0.5,
            b: 0.25,
            a: 0.5,
          });
        steam(s, s.b[0], 0.7);
      },
      cam: {
        p: [
          [0.75, 0.82, 2.05],
          [0.55, 0.74, 1.85],
        ],
        t: [
          [-0.2, 0.55, 0.9],
          [-0.16, 0.5, 0.95],
        ],
        ease: 'out',
        fov: 34,
        fit: [-0.18, 0.55, 0.95],
        w: 0.46,
      },
    },
    {
      at: 0.5,
      set: 'home',
      look: HOME_NIGHT,
      cast: { d: { ...STANDS, x: -0.68, z: 0.72, yaw: 0.6, do: 'kneel', gaze: [1.8, 0.75, 1.6] } },
      build(s) {
        s.b = table(s, 0.12, 0.98, [1, 1]);
        s.make('kettle', 0.02, 0.303, 0.86, 0.4, 0.8);
      },
      run: (s) => steam(s, s.b[0], 0.5),
      on: [[0.42, (s) => s.gaze('d', 'cam')]],
      cam: {
        p: [
          [0.35, 0.98, 2.1],
          [0.18, 0.98, 1.9],
        ],
        t: [
          [-0.52, 0.92, 0.75],
          [-0.55, 0.98, 0.75],
        ],
        fov: 30,
        fit: 'd',
        w: 0.42,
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
      build(s) {
        s.sfx('bow_draw', 0.7);
        s.wind = 0;
        s.r = s.prop('arrow', 0, 0, 1);
        s.p = new Vector3();
        s.q = new Vector3();
      },
      run(s) {
        // from the hand at her cheek past the hand on the bow
        s.a.n.at('handR', s.p);
        s.a.n.at('handL', s.q).sub(s.p).normalize();
        s.r.quaternion.setFromUnitVectors((s.x ??= new Vector3(0, 0, 1)), s.q);
        s.r.position.copy(s.p).addScaledVector(s.q, 0.42);
      },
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
  // She counted her arrows and gave up her strand. Keep going that way. If you hear a bird, do not answer it.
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
  // I had the shears in my hand, he said, and I do not remember it. A tea bowl was standing in the snow beside the path. (Nobody says why.)
  saga_5_1: (x) => [
    {
      set: 'altai',
      hide: ['ger', 'tug_black'],
      look: { mt: '#dfeaf2', tufts: 0 },
      cast: {
        t: { id: 'tomor', x: 0.8, z: 0, yaw: L + 0.45, do: 'stand', gaze: [0.4, 1.3, 1.2], without: /^blade$/ },
        me: who(x, { x: x.k > 1 ? -1.75 : -0.85, z: 0.25, yaw: R - 0.35, do: 'stand', gaze: 't' }),
      },
      build(s) {
        s.wind = 0;
        s.tug(1.9, -1.6);
        s.tug(-2.0, -2.2);
        s.over('t', 'behold', 1, 1);
        s.sh = s.give('t', 'handR', MAKE.shears(), [0, 0.13, 0.05], [0.1, 0.5, 0.2]);
        s.sh.scale.setScalar(1.45);
      },
      on: [[0.45, (s) => s.gaze('t', 'me')]],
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
      // it stands beside the path, not in it: a whole year of steps went round it
      at: 0.4,
      set: 'altai',
      hide: 'all',
      look: { mt: '#dfeaf2', key: ['#eef2f8', 2.0], tufts: 0, reach: 6 },
      cast: { t: { id: 'tomor', do: 'walk' } },
      build(s) {
        s.wind = 0;
        for (let i = 0; i < 9; i++) s.tug(Math.sin((i / 9) * 6.283) * 1.3, Math.cos((i / 9) * 6.283) * 1.3 - 0.6, { ry: i });
        ring(s, 0, -0.6, 2.5, 0.62);
        s.add(MAKE.flat(0.26, '#eef4f8'), 2.5, 0.018, 1.45);
        s.make('bowl', 2.5, 0.02, 1.45, 0, 1.8, 0);
      },
      run(s) {
        const t = s.a.t,
          a = -0.7 + 1.35 * s.u,
          o = [t.px, t.pz];
        t.px = Math.sin(a) * 2.5;
        t.pz = Math.cos(a) * 2.5 - 0.6;
        if (s.t > 0) t.gone += Math.hypot(t.px - o[0], t.pz - o[1]);
        t.yaw = a + R;
        t.turn = R - t.yaw;
        const f = Math.floor(t.gone / 0.75);
        if (f !== s.f) s.sfx('step_snow', 0.7);
        s.f = f;
      },
      cam: {
        p: [
          [2.7, 2.5, 6.0],
          [2.75, 1.5, 4.9],
        ],
        t: [
          [0.3, 0.6, 0.6],
          [1.5, 0.35, 0.9],
        ],
        fov: 38,
        fit: [1.7, 0.5, 1.3],
        w: 1.25,
      },
    },
    {
      // snow on the rim, and nothing in it but ice
      at: 0.72,
      set: 'altai',
      hide: 'all',
      look: { mt: '#dfeaf2', key: ['#eef2f8', 2.0], tufts: 0, reach: 6 },
      cast: {
        t: {
          id: 'tomor',
          do: 'walk',
          x: -1.8,
          z: -0.75,
          path: {
            p: [
              [-1.7, -0.75],
              [1.5, -0.75],
            ],
          },
        },
      },
      build(s) {
        s.wind = 0;
        s.tug(-1.4, -2.6);
        s.tug(1.3, -2.9);
        s.add(MAKE.flat(30, '#6d879e', 0.9), 0, 0.014, -0.75).scale.set(1, 1, 0.012);
        s.make('bowl', 0.12, 0.015, 0.3, 0, 1.5, 0);
        s.add(MAKE.flat(0.125, '#dfeaf2'), 0.12, 0.112, 0.3);
        const rim = s.add(
          new Mesh(new TorusGeometry(0.143, 0.013, 6, 26).rotateX(R), new MeshLambertMaterial({ color: '#f4f8fb' })),
          0.12,
          0.142,
          0.3,
        );
        rim.scale.y = 0.7;
        s.add(mound('#eef4f8', 0.36, 0.05, 0.24), 0.12, 0, 0.27);
        s.sfx('step_snow', 0.5);
      },
      run(s) {
        const f = Math.floor(s.a.t.gone / 0.75);
        if (f !== s.f) s.sfx('step_snow', 0.6);
        s.f = f;
      },
      cam: {
        p: [
          [0.35, 0.42, 2.0],
          [0.25, 0.36, 1.6],
        ],
        t: [
          [0.08, 0.2, 0],
          [0.1, 0.17, 0],
        ],
        ease: 'lin',
        fov: 32,
        fit: [0.12, 0.2, 0.2],
        w: 0.36,
      },
    },
  ],
  // He did not sit down when he had lost. He put away his sword, turned back to the poles, and went on guard again.
  saga_5_z: (x) => [
    {
      set: 'altai',
      hide: 'all',
      look: { mt: '#dfeaf2', tufts: 0 },
      cast: {
        t: { id: 'tomor', x: 0, z: 0, yaw: -0.3, do: 'stand', gaze: [-1.4, 1.7, 1.6] },
        me: who(x, { x: -1.35 * x.k, z: 1.3, yaw: 2.3, do: 'stand', gaze: 't' }),
      },
      build(s) {
        s.wind = 0.1;
        s.tug(1.2, -1.2);
        s.tug(-1.5, -2.0);
      },
      run(s) {
        // across the body to the hip, and home
        s.k = span(s.u, 0.22, 0.5) - span(s.u, 0.68, 0.85);
        s.put ??=
          (s.over(
            't',
            (s.arm = () => ({
              aR: [-6 - 34 * s.k, 0, 40 - 26 * s.k],
              fR: [0, 14 + 62 * s.k, 0],
              nk: [10 * s.k, 0, 0],
              hd: [8 * s.k, 0, 0],
            })),
            1,
            1,
          ),
          1);
        if (s.u > 0.6 && s.put === 1) {
          s.put = 2;
          s.sfx('sheath', 1);
          s.a.t.model.traverse((o) => o.isMesh && !o.userData.ink && o.material.name === 'blade' && hideMesh(o));
        }
      },
      on: [
        [0.16, (s) => s.gaze('t', [-0.2, 0.9, 0.4])],
        [0.72, (s) => s.gaze('t', [-1.4, 1.7, 1.6])],
        [0.9, (s) => s.gaze('t', [2.4, 1.6, -1.6])],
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
        t: {
          id: 'tomor',
          x: 1.2,
          z: -2.2,
          do: 'walk',
          without: /^blade$/,
          path: {
            p: [
              [0.95, -1.4],
              [0.95, -2.35],
              [0.55, -2.6],
            ],
            u: [0, 0.42],
          },
        },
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
          f = Math.floor(t.gone / 0.75);
        if (f !== s.f) s.sfx('step_snow', 0.5);
        s.f = f;
        if (s.u > 0.43) {
          // his back to the poles, his face to whatever comes next
          if (!s.on) ((s.on = 1), s.act('t', 'stand'), s.sfx('plates', 0.5));
          s.yaw('t', 0.1, 0.08);
        }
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
  // I raised those nine banners the year they made me khaan. White, for peace. I have slept in the middle one ever since.
  // Somebody woke me with a pair of shears.
  saga_6_k0: () => [
    {
      // he has sat with his back to us long enough
      set: 'khuvsgul',
      hide: 'all',
      look: { ...NIGHT, aurora: 0.5, key: ['#c4d6ff', 1.2], off: [2.6, 4.2, 4.8], tufts: 0, ground: ['#5c7f92', '#46697e', '#6d8c9a'] },
      cast: { k: { ...KHAAN, x: 0, z: 0, yaw: 0.12, do: 'turn', tt: 0, rate: 0.62 } },
      build(s) {
        s.wind = 0;
        s.tug(0.62, -0.5, { ry: 0.4 });
        s.tug(-2.1, -2.6);
        s.tug(3.2, -2.4);
        s.sfx('drum', 0.5);
      },
      run(s) {
        // the moon finds his face as he turns
        s.stage.key.intensity = 0.7 + 2.3 * span(s.u, 0.3, 0.85);
        if (s.a.k.show === 'turn' && s.a.k.tt > 88) s.act('k', 'idle');
      },
      cam: {
        p: [
          [-0.7, 1.35, 3.6],
          [-0.25, 1.6, 1.9],
        ],
        t: [
          [0.15, 1.3, 0],
          [0.06, 1.5, 0],
        ],
        ease: 'io',
        fov: [34, 28],
        fit: 'k',
        w: 0.42,
      },
    },
    {
      // the year 1206
      at: 0.3,
      set: 'orkhon',
      hide: ['tug_white', 'falcon', 'pony'],
      look: { ...SUMMER, sky: ['#4a8fd0', '#a8d4ea', '#fbeed0'], sun: [0.3, 0.2, '#fff3cf', 0.05], speed: 1.8 },
      cast: { k: { ...KHAAN, alive: 1, wind: 1.2, talks: false, x: 0, z: -1.25, yaw: AWAY - 0.12, do: 'idle' } },
      build(s) {
        s.wind = 1;
        s.t9 = NINE(s, 0, -2.6, 1.35);
        s.add(mound('#7f9a4a', 2.2, 0.3, 0.9), 0, -0.02, -1.35);
        s.a.k.py = 0.24;
        people(s, [
          [-3.0, 0.6, 2.7, 0],
          [-2.1, 0.95, 2.9, 1],
          [-1.35, 0.7, 3.0, 3],
          [1.3, 0.8, -2.95, 2],
          [2.05, 0.6, -2.8, 0],
          [2.9, 0.95, -2.6, 4],
          [-3.6, -0.2, 2.4, 2],
          [3.6, -0.1, -2.4, 1],
        ]);
        s.prop('pony', -4.6, -1.6, 1, 0.9);
        s.prop('pony', 4.7, -1.4, 1, -0.9);
        s.sfx('wind', 0.8);
        s.sfx('cheer', 0.5, 0, 0.6);
      },
      run(s) {
        s.t9.forEach((g, i) => {
          // the middle one last
          const k = 0.02 + Math.abs(4 - Math.abs(i - 4)) * 0.09,
            q = ease.out(Math.min(1, Math.max(0, (s.u - k) / 0.3)));
          g.rotation.set(-1.42 * (1 - q), 0, 0, 'XYZ');
          g.visible = s.u > k;
        });
        if (rnd() < 0.5) s.gust(-7 + rnd() * 9, 0.6 + rnd() * 3, -2 + rnd() * 3, { a: 0.35 });
      },
      cam: {
        p: [
          [0.5, 0.75, 4.6],
          [0.2, 1.7, 6.6],
        ],
        t: [
          [0, 1.6, -2],
          [0, 1.95, -2],
        ],
        ease: 'out',
        fov: [36, 38],
        fit: [0, 1.7, -1.8],
        w: 1.7,
      },
    },
    {
      at: 0.58,
      set: 'khuvsgul',
      hide: 'all',
      look: { ...NIGHT, aurora: 0, speed: 0.2 },
      build(s) {
        s.wind = 0.2;
        s.tug(0, 0, { ry: 0.4 });
        s.gl = s.make('glow', 0, 2.6, 0.1, 0, 1, '#a8ccff', 1.5, 0.4);
        s.sh = s.make('shears', 0.95, 2.35, 0.42, 0, 1.5);
        s.sh.rotation.set(0, 0, 1.25);
        s.st = flow(s, 4, (i, v) => v.set(0.06 + i * 0.03, 2.5, 0.3), { len: 0.5, w: 0, wide: 0.004 });
        s.sfx('wind', 0.3);
      },
      run(s) {
        // something breathes in the hair, until the steel comes
        const c = span(s.u, 0.42, 0.62),
          cut = s.u > 0.66;
        s.wind = cut ? 0 : 0.16 + 0.12 * Math.sin(s.t * 1.7);
        s.gl.material.opacity = cut ? 0.05 : 0.3 + 0.16 * Math.sin(s.t * 1.7);
        s.sh.position.x = 0.95 - 0.62 * c;
        const open = cut ? 0.02 : 0.34 - 0.1 * c;
        s.sh.traverse((m) => m.userData.blade && (m.rotation.z = -m.userData.blade * open));
        const f = Math.max(0, s.u - 0.66);
        s.st.m.position.set(-0.4 * f, -9 * f * f, 0);
      },
      on: [[0.66, (s) => (s.sfx('sheath', 0.9), s.sfx('strand', 1.2), s.shake(0.03))]],
      cam: {
        p: [
          [-0.5, 1.9, 2.5],
          [-0.15, 2.05, 1.7],
        ],
        t: [
          [0.16, 2.28, 0],
          [0.2, 2.18, 0.1],
        ],
        ease: 'io',
        fov: 34,
        fit: [0.14, 2.45, 0.1],
        w: 0.48,
      },
    },
    {
      at: 0.85,
      set: 'khuvsgul',
      hide: 'all',
      look: { ...NIGHT, aurora: 0, key: ['#c4d6ff', 2.4], off: [2.6, 4.2, 4.8] },
      cast: { k: { ...KHAAN, x: 0, z: 0, yaw: -0.1, do: 'idle', mood: 'blink' } },
      build(s) {
        s.wind = 0;
        s.tug(0.45, -0.6, { ry: 0.4 });
      },
      on: [[0.2, (s) => ((s.a.k.mood = null), s.gaze('k', 'cam'))]],
      cam: {
        p: [
          [0.12, 1.66, 1.5],
          [0.1, 1.68, 1.35],
        ],
        t: [0.03, 1.55, 0],
        ease: 'lin',
        fov: 24,
        fit: 'k',
        w: 0.26,
      },
    },
  ],
  // You will have guessed who he is. Everybody does. He never learned to sit like an ordinary man.
  saga_6_k1: () => [
    {
      set: 'khuvsgul',
      hide: 'all',
      look: { ...NIGHT, aurora: 0.3, key: ['#c4d6ff', 2.3], off: [3, 4.2, 5], tufts: 0, ground: ['#5c7f92', '#46697e', '#6d8c9a'] },
      cast: {
        d: { ...STANDS, x: -0.45, z: 1.3, yaw: 0.35, do: 'stand', gaze: 'cam', talks: true },
        k: { ...KHAAN, talks: false, x: 1.0, z: -2.0, yaw: -0.05, do: 'sit' },
      },
      build(s) {
        s.wind = 0;
        NINE(s, 1.0, -3.0, 1.5);
      },
      on: [[0.6, (s) => s.gaze('d', 'k')]],
      cam: {
        p: [
          [0.2, 1.3, 4.1],
          [0.24, 1.3, 3.7],
        ],
        t: [
          [0.18, 1.02, 0],
          [0.2, 1.04, 0],
        ],
        fov: 34,
        fit: [0.0, 1.2, 0.9],
        w: 0.68,
      },
    },
    {
      // the ground under him might as well be a throne
      at: 0.5,
      set: 'khuvsgul',
      hide: 'all',
      look: { ...NIGHT, aurora: 0.5, key: ['#c4d6ff', 2.3], off: [2.4, 4.2, 5], tufts: 0, ground: ['#5c7f92', '#46697e', '#6d8c9a'] },
      cast: { k: { ...KHAAN, talks: false, x: 0, z: 0, yaw: 0, do: 'sit', tt: 70 } },
      build(s) {
        s.wind = 0;
        NINE(s, 0, -0.95, 1.25);
      },
      on: [[0.62, (s) => s.gaze('k', 'cam')]],
      cam: {
        p: [
          [0, 0.42, 4.6],
          [0, 0.5, 3.3],
        ],
        t: [
          [0, 1.05, 0],
          [0, 0.52, 0],
        ],
        ease: 'io',
        fov: 34,
        fit: [0, 0.72, 0],
        w: 0.72,
      },
    },
  ],
  // Somebody had lit the stove in an empty ger. A man’s deel still hung on the hook, sixty years out of fashion.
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
          [0.4, 2.0, -4],
          [0.6, 1.7, -4],
        ],
        fov: 40,
        fit: [0.6, 1.8, -3],
        w: 1.9,
      },
    },
    {
      at: 0.36,
      set: 'home',
      look: { ...COLD_GER, lamp: 3.4 },
      build(s) {
        s.sfx('fire', 0.12);
        s.b = s.make('kettle', 0.0, 0.62, 0.0, 0.5, 0.9);
      },
      run(s) {
        s.fire(0, 0.34, 0.12, 0.3);
        if (rnd() < 0.4) s.smoke(0.2, 0.8, 0.05, { s: 0.04, gs: 0.003, a: 0.22, life: 60, vy: 0.008 });
      },
      cam: {
        p: [
          [-1.5, 1.0, 2.5],
          [-1.15, 0.95, 2.1],
        ],
        t: [
          [0.25, 0.5, -0.6],
          [0.2, 0.52, -0.5],
        ],
        fov: 38,
        fit: [0.1, 0.55, -0.1],
        w: 0.95,
      },
    },
    {
      // whoever he was, he was a big man, and he meant to come back for it
      at: 0.6,
      set: 'home',
      look: { ...COLD_GER, key: ['#b0bff0', 1.0], lamp: 3.2, lampAt: [-1.0, 0.9, -0.6] },
      build(s) {
        s.dl = s.make('deel', -1.62, 1.78, -2.02, 0.62, 1.0);
      },
      run: (s) => (s.dl.rotation.z = Math.sin(s.t * 0.7) * 0.006),
      cam: {
        p: [
          [-0.15, 1.35, 0.75],
          [-0.5, 1.4, 0.05],
        ],
        t: [
          [-1.52, 1.1, -2],
          [-1.58, 1.16, -2],
        ],
        ease: 'lin',
        fov: 40,
        hand: 0.2,
        fit: [-1.6, 1.3, -2],
        w: 0.55,
      },
    },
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
        // there is not one string on it
        s.f.traverse((m) => {
          if (m.isMesh && m.material.name === 'white') m.parent.children.forEach((q) => q.geometry === m.geometry && (q.visible = false));
        });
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
          carry(s, -0.9);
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
  // One after another they tied their hairs to {me}’s banner. That made eight. Nobody could say where the ninth had gone.
  saga_8_z: (x) => {
    const three = others(x)
      .filter((c) => c !== 'salkhi')
      .slice(0, 3);
    return [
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
        // eight. They look at each other. Behind them all somebody small looks at the ground
        at: 0.6,
        set: 'waste',
        hide: ['tug_black', 'fires'],
        look: { hemi: ['#e8866a', '#4a2438', 1.4], reach: 6 },
        cast: {
          ...Object.fromEntries(
            three.map((id, i) => [
              'f' + i,
              {
                id,
                x: [-1.45, -0.35, 1.5][i],
                z: [0.1, -0.35, 0.05][i],
                yaw: [0.45, 0.15, -0.4][i],
                do: 'idle',
                tt: i * 45,
                gaze: [0.2, 2.5, 2.2],
              },
            ]),
          ),
          d: { ...STANDS, x: 0.62, z: -1.9, yaw: -0.05, do: 'hug', gaze: [0.2, 2.2, 2.2], talks: false },
        },
        on: [
          [0.42, (s) => (s.gaze('f0', 'f1'), s.gaze('f2', 'f1'))],
          [0.55, (s) => s.gaze('f1', 'f2')],
          [0.66, (s) => s.gaze('d', [0.6, 0.2, -0.9])],
        ],
        cam: {
          p: [
            [0.15, 1.6, 4.3],
            [0.3, 1.55, 3.5],
          ],
          t: [
            [0.05, 1.25, 0],
            [0.25, 1.28, -0.3],
          ],
          fov: 34,
          fit: [0.2, 1.35, -0.2],
          w: 1.15,
        },
      },
    ];
  },
  // Eight. I counted my people every night of my life, and I always knew who was standing at the back.
  saga_8_k0: (x) => {
    const dawn = { ...DAWN, sky: ['#3a2246', '#a8483a', '#ffb45a'], mt: '#8a5a5a', ground: ['#7a3526', '#4f1f1e', '#92492f'], tufts: 0 },
      three = others(x)
        .filter((c) => c !== 'salkhi')
        .slice(0, 3);
    return [
      {
        set: 'waste',
        hide: ['tug_black', 'fires', 'bones'],
        look: { ...dawn, key: ['#ffd0a0', 2.5] },
        cast: { k: { ...KHAAN, x: -0.32, z: 0, yaw: 0.45, do: 'talk', tt: 20, gaze: [0.75, 2.0, 0.4] } },
        build(s) {
          s.wind = 0.1;
          s.tug(0.6, -0.15, { ry: 0.5 });
          flow(s, 8, (i, v) => v.set(0.42 + i * 0.045, 2.25, 0.2), { len: 0.62, w: 0.06 });
        },
        on: [[0.55, (s) => s.gaze('k', [2.2, 1.5, 4])]],
        cam: {
          p: [
            [0.9, 1.5, 3.0],
            [0.65, 1.58, 2.5],
          ],
          t: [
            [0.05, 1.68, 0],
            [-0.02, 1.68, 0],
          ],
          fov: 30,
          fit: [0.02, 1.66, 0.1],
          w: 0.6,
        },
      },
      {
        // face after face, a light for each, the way he did it every night
        at: 0.36,
        set: 'waste',
        hide: ['tug_black', 'bones'],
        look: {
          ...NIGHT,
          aurora: 0,
          ground: ['#4a3440', '#382a38', '#5a4048'],
          tufts: 0,
          key: ['#b8c8ff', 1.5],
          hemi: ['#5b62a8', '#1a1838', 1.2],
        },
        cast: {
          ...Object.fromEntries(
            three.map((id, i) => [
              'f' + i,
              { id, x: -2.1 + i * 1.5, z: 0.1 - (i % 2) * 0.35, yaw: 0.12 - i * 0.1, do: 'idle', tt: i * 40 },
            ]),
          ),
          b: { id: 'boy', x: 2.0, z: 0.35, yaw: -0.2, do: 'idle' },
          d: { ...STANDS, x: 2.75, z: -1.55, yaw: -0.05, do: 'hug', gaze: [1.5, 0.6, 2], talks: false },
        },
        build(s) {
          s.wind = 0;
          people(
            s,
            [
              [-3.2, -1.1, 0.2, 0],
              [-2.4, -1.5, 0.1, 3],
              [-1.35, -1.25, 0, 2],
              [-0.5, -1.6, 0.1, 1],
              [0.35, -1.2, 0, 4],
              [1.1, -1.5, -0.1, 0],
              [1.75, -1.1, -0.1, 2],
              [3.55, -1.1, -0.2, 1],
            ],
            { dim: 0.6 },
          );
          s.l = [...three.map((_, i) => [-2.1 + i * 1.5, 2.05]), [2.0, 1.5]].map(([a, h]) =>
            s.make('glow', a, h, 0.25, 0, 1, '#ffe0a0', 0.28, 0),
          );
          s.lamp(0, 1.0, 1.6, 2.2, '#ffb066');
          s.n = 0;
        },
        run(s) {
          s.l.forEach((g, i) => (g.material.opacity = 0.85 * span(s.u, i * 0.2, i * 0.2 + 0.08)));
          const n = Math.min(4, Math.floor(s.u / 0.2) + 1);
          if (n > s.n) s.sfx('strand', 0.45);
          s.n = n;
        },
        cam: {
          p: [
            [-2.5, 1.55, 3.0],
            [1.95, 1.45, 2.7],
          ],
          t: [
            [-2.0, 1.5, 0],
            [2.25, 1.3, -0.4],
          ],
          ease: 'lin',
          fov: 32,
          w: 0.62,
        },
      },
      {
        at: 0.76,
        keep: 1,
        start: (s) => (s.sfx('wind', 0.3), s.gaze('d', [1.9, 1.5, 3])),
        on: [[0.55, (s) => (s.gaze('d', [2.3, 0.4, -0.6]), s.over('d', 'down'))]],
        cam: {
          p: [
            [2.5, 1.4, 0.95],
            [2.6, 1.36, 0.35],
          ],
          t: [2.74, 1.26, -1.55],
          ease: 'io',
          fov: 30,
          fit: 'd',
          w: 0.4,
        },
      },
    ];
  },
  // ---- 9. It was sitting down when {me} found it, with its back to the way in, like somebody who has stopped expecting guests.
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
      // from in front: it knows that somebody is there, and goes on looking at nothing
      at: 0.7,
      set: 'waste',
      hide: ['tug_black', 'fires'],
      look: { hemi: ['#e8866a', '#4a2438', 1.2], reach: 7 },
      cast: {
        m: { id: 'mangas', as: 'dark', dark: '#1a0a12', x: 0.75, z: 1.0, yaw: 0.1, do: 'slump', size: 1.35 },
        me: who(x, { x: -0.85, z: -2.6, yaw: 0.32, do: 'stand', gaze: 'm' }),
      },
      cam: {
        p: [
          [-0.5, 1.15, 4.6],
          [-0.55, 1.2, 4.1],
        ],
        t: [
          [-0.3, 1.0, 0],
          [-0.35, 1.02, 0],
        ],
        ease: 'lin',
        fov: 36,
        fit: [-0.05, 1.2, -0.6],
        w: 1.35,
      },
      out: ['#0d0710', 0.12],
    },
  ],
  // It did not turn round. We had your scent at the first banner, it said. What kept you?
  saga_9_1: (x) => {
    return [
      {
        set: 'waste',
        hide: ['tug_black', 'fires'],
        look: { hemi: ['#d0705a', '#3a1c30', 1.25], reach: 7 },
        in: ['#0d0710', 0.2],
        music: null,
        cast: {
          me: who(x, { x: 1.25 * x.k, z: 1.5, yaw: AWAY + 0.45, do: 'stand', gaze: 'm' }),
          m: { id: 'mangas', x: -0.45, z: -1.3, yaw: AWAY - 0.12, do: 'slump', size: 1.45 },
        },
        cam: {
          p: [
            [0.5, 1.55, 4.9 * x.k],
            [0.3, 1.5, 4.4 * x.k],
          ],
          t: [
            [0.1, 1.05, -0.6],
            [0.05, 1.1, -0.6],
          ],
          fov: 36,
          fit: [0.2, 1.15, -0.2],
          w: 1.75 * x.k,
        },
      },
      {
        // from in front: three heads that know, and do not turn. Somebody is standing behind them
        at: 0.5,
        set: 'waste',
        hide: ['tug_black', 'fires'],
        look: { hemi: ['#c06a58', '#2c1428', 1.2], reach: 7 },
        cast: {
          m: { id: 'mangas', x: 0.35, z: 0.4, yaw: 0.05, do: 'slump', size: 1.25, mood: 'blink', talks: false },
          me: who(x, { x: -1.25 * x.k, z: -3.0, yaw: 0.35, do: 'stand', gaze: 'm' }),
        },
        on: [
          // the eyes open. Nothing else
          [0.42, (s) => ((s.a.m.mood = null), (s.a.m.bl = 1e4), s.sfx('wrong', 0.6))],
        ],
        cam: {
          p: [
            [-0.1, 0.55, 3.5],
            [-0.05, 0.58, 3.0],
          ],
          t: [
            [0.05, 1.05, 0],
            [0.08, 1.08, 0],
          ],
          ease: 'lin',
          fov: 36,
          hand: 0.15,
          fit: [0.05, 1.15, 0],
          w: 1.05,
        },
      },
    ];
  },
  // It went down. Two of the heads shut their eyes. The third one opened his, and they were my brother’s.
  saga_9_z: () => [
    {
      set: 'waste',
      hide: ['tug_black'],
      look: { hemi: ['#c85a42', '#2a1020', 1.2] },
      in: ['#fff2d8', 0.16],
      cast: { m: { id: 'mangas', x: 0, z: 0, yaw: -0.45, do: 'hitL', rate: 0.35, mood: 'pain' } },
      build(s) {
        s.sfx('slam', 0.9);
      },
      run(s) {
        if (s.u > 0.25 && s.a.m.doing !== 'slump') (s.act('m', 'slump'), (s.a.m.mood = null));
        if (s.u > 0.4 && !s.hit) {
          s.hit = 1;
          s.shake(0.26);
          s.sfx('stomp', 1.2);
          s.sfx('bodyfall', 1);
          s.fx.puff(0, 0, 26, 0.09, 0.28);
        }
        if (s.u > 0.4 && rnd() < 0.5)
          s.smoke(-1.6 + rnd() * 3.2, 0.1 + rnd() * 0.3, 0.4 + rnd(), {
            k: 4,
            r: 0.72,
            g: 0.42,
            b: 0.28,
            a: 0.42,
            s: 0.2,
            gs: 0.01,
            life: 55,
            w: 0.4,
          });
      },
      cam: {
        p: [
          [1.5, 0.3, 4.3],
          [1.0, 0.5, 3.7],
        ],
        t: [
          [0, 1.4, 0],
          [0, 0.85, 0],
        ],
        fov: 36,
        hand: 0.6,
        fit: [0, 1.0, 0],
        w: 1.15,
      },
    },
    {
      at: 0.27,
      set: 'waste',
      hide: ['tug_black', 'fires', 'bones'],
      look: { hemi: ['#b0584a', '#2a1020', 1.1], key: ['#ffb890', 1.7], tufts: 0 },
      cast: { m: { id: 'mangas', x: 0, z: 0, yaw: -0.15, do: 'slump' } },
      music: null,
      build: (s) => (s.slow = 0.5),
      on: [[0.35, (s) => ((s.a.m.mood = 'blink'), s.sfx('wind', 0.2))]],
      cam: {
        // from below, because they have sunk on his chest
        p: (u, o, s) => (s.headOf('m', 0, o), o.set(o.x + 0.55 - 0.2 * u, o.y - 0.62, o.z + 1.75 - 0.2 * u)),
        t: (u, o, s) => (s.headOf('m', 0, o), o.set(o.x - 0.05, o.y - 0.08, o.z)),
        fov: 34,
        hand: 0.2,
        w: 0.55,
      },
    },
    {
      at: 0.54,
      set: 'waste',
      hide: ['tug_black', 'fires'],
      look: { hemi: ['#c08a86', '#3a2238', 1.35], key: ['#ffe0c0', 1.9], rim: '#ffe8c8' },
      cast: { m: { id: 'mangas', x: 0, z: 0, yaw: -0.15, do: 'slump', mood: 'blink' } },
      build(s) {
        s.slow = 0.4;
        s.gl = s.make('glow', 0, 0, 0, 0, 1, '#ffe2b0', 0.9, 0);
      },
      run(s) {
        const h = s.headOf('m', 1);
        s.gl.position.set(h.x, h.y, h.z - 0.35);
        s.gl.material.opacity = 0.4 * span(s.u, 0.3, 0.8);
      },
      on: [[0.36, (s) => ((s.a.m.mood = null), s.sfx('strand', 0.6))]],
      cam: { ...HEAD('m', 1, 0.05, 1.05), fov: [30, 25], hand: 0.12, w: 0.24 },
    },
    {
      at: 0.83,
      set: 'waste',
      hide: ['tug_black', 'fires'],
      look: { hemi: ['#e8866a', '#4a2438', 1.4] },
      cast: { d: { ...STANDS, x: 0, z: 0, yaw: -0.3, do: 'hug', gaze: [-0.8, 1.1, 2.4], talks: false } },
      build: (s) => carry(s),
      cam: {
        p: [
          [-0.35, 1.32, 1.8],
          [-0.3, 1.34, 1.55],
        ],
        t: [-0.02, 1.35, 0],
        ease: 'lin',
        fov: 28,
        fit: 'd',
        w: 0.34,
      },
    },
  ],
  // Now tie the strands back. The wind returns, and he sleeps. That is what the banners are for.
  saga_9_k0: (x) => {
    const warm = { hemi: ['#d8826a', '#3a1c30', 1.35], key: ['#ffd0a8', 2.3] },
      set = (o = {}) => ({
        set: 'waste',
        hide: ['tug_black', 'fires'],
        look: warm,
        cast: {
          k: { ...KHAAN, x: -1.35, z: -0.1, yaw: 0.85, do: 'talk', gaze: 'me' },
          me: who(x, { x: x.k > 1 ? 0.85 : 0.05, z: -0.35, yaw: -0.35, do: 'stand', gaze: 'k' }),
          d: { ...STANDS, x: 1.35 * (x.k > 1 ? 1.65 : 1), z: 0.05, yaw: -0.7, do: 'hug', gaze: [0.4, 0.6, 1.2], talks: false },
          m: { id: 'mangas', x: 0.5, z: -3.6, yaw: 0.1, do: 'slump', mood: 'blink' },
        },
        build(s) {
          s.wind = 0;
          s.tug(-2.1, -0.7, { ry: 0.4 });
          carry(s, 0.4);
        },
        ...o,
      });
    return [
      {
        ...set(),
        in: ['#0d0710', 0.12],
        cam: {
          p: [
            [0.35, 1.15, 5.4],
            [0.0, 1.3, 4.6],
          ],
          t: [
            [-0.05, 1.25, 0],
            [-0.05, 1.3, 0],
          ],
          fov: 34,
          fit: [0, 1.25, 0],
          w: 1.9,
          far: 8.5,
        },
      },
      {
        at: 0.36,
        keep: 1,
        cam: {
          p: [
            [0.0, 1.62, 2.0],
            [-0.3, 1.64, 1.65],
          ],
          t: [-1.3, 1.64, 0],
          fov: 30,
          hand: 0.2,
          fit: 'k',
          w: 0.4,
        },
      },
      {
        // over his shoulder: the one who has to do it, and the banner that is waiting
        at: 0.72,
        ...set({
          cast: {
            k: { ...KHAAN, talks: false, x: -0.75, z: 1.1, yaw: AWAY - 0.35, do: 'talk', tt: 80 },
            me: who(x, { x: 0.8 * x.k, z: -0.5, yaw: -0.45, do: 'stand', gaze: [-0.75, 1.7, 1.1] }),
          },
          build(s) {
            s.wind = 0;
            s.tug(1.65 * x.k, -1.1, { ry: 0.4 });
            s.h = flow(s, 9, (i, v) => (s.a.me.at('handR', v), (v.y -= i * 0.004), v), { len: 0.42, w: 0.05 });
          },
        }),
        on: [[0.4, (s) => s.gaze('me', [1.65, 2.6, -1.1])]],
        cam: {
          p: [
            [-1.35, 1.75, 2.75],
            [-1.15, 1.72, 2.5],
          ],
          t: [
            [0.45, 1.65, -0.6],
            [0.55, 1.72, -0.6],
          ],
          fov: 36,
          fit: [0.2, 1.7, -0.4],
          w: 0.85 * x.k,
        },
      },
    ];
  },
  // Sleeps. That is a nice word for it. I have been listening to that word for sixty years.
  saga_9_k1: (x) => [
    {
      set: 'waste',
      hide: ['tug_black', 'fires'],
      look: { hemi: ['#c87860', '#3a1c30', 1.25] },
      cast: {
        d: { ...STANDS, x: 0, z: 0, yaw: -0.55, do: 'hug', gaze: [-0.1, 0.7, 0.8], talks: true },
        m: { id: 'mangas', x: 1.7, z: -4.2, yaw: -0.1, do: 'slump', mood: 'blink' },
      },
      music: null,
      build: (s) => carry(s, 0.3),
      on: [[0.42, (s) => s.gaze('d', [-2.4, 1.75, 1.2])]],
      cam: {
        p: [
          [-0.65, 1.3, 2.1],
          [-0.5, 1.34, 1.7],
        ],
        t: [
          [0.16, 1.27, 0],
          [0.1, 1.34, 0],
        ],
        fov: 30,
        hand: 0.3,
        fit: 'd',
        w: 0.4,
      },
    },
    {
      // sixty years: from where she stands
      at: 0.56,
      set: 'waste',
      hide: ['tug_black', 'fires'],
      look: { hemi: ['#d8826a', '#3a1c30', 1.35], key: ['#ffd0a8', 2.3] },
      cast: {
        d: { ...STANDS, x: 0.75, z: 1.35, yaw: AWAY + 0.4, do: 'hug', talks: false },
        k: { ...KHAAN, talks: false, x: -0.85, z: -1.35, yaw: 0.55, do: 'idle', gaze: 'd' },
        me: who(x, { x: 0.5 * x.k, z: -1.1, yaw: 0.1, do: 'stand', gaze: 'd' }),
      },
      build(s) {
        s.wind = 0;
        s.tug(-1.6, -2.0, { ry: 0.4 });
      },
      on: [
        [0.4, (s) => s.act('k', 'bow')],
        [0.45, (s) => s.gaze('k', [-0.3, 0.6, 0.6])],
      ],
      cam: {
        p: [
          [1.5, 1.6, 3.3 * x.k],
          [1.3, 1.6, 3.0 * x.k],
        ],
        t: [
          [-0.1, 1.45, -0.6],
          [-0.12, 1.45, -0.6],
        ],
        fov: 34,
        fit: [0, 1.5, -0.6],
        w: 1.15 * x.k,
      },
    },
  ],
  // I cut them. All nine. The last one has been in my sleeve since the first night. I only wanted to string his fiddle,
  // so that he would hear it and come home. (Until now nothing in the pictures has said so.)
  saga_9_k2: (x) => {
    const red = { hemi: ['#c06a5a', '#2c1428', 1.25] },
      sleeve = () => ({ aR: [-58, 0, 30], fR: [0, 74, 0], hR: [0, 0, 0], nk: [12, 0, 0], hd: [6, 0, 0], sp: [3, 0, 0] });
    return [
      {
        set: 'waste',
        hide: ['tug_black', 'fires'],
        look: red,
        music: null,
        cast: { d: { ...STANDS, x: 0, z: 0, yaw: -0.2, do: 'stand', gaze: [-0.3, 0.7, 1.4], talks: true } },
        on: [[0.35, (s) => s.gaze('d', 'cam')]],
        cam: {
          p: [
            [-0.2, 1.38, 1.75],
            [-0.18, 1.39, 1.62],
          ],
          t: [0, 1.31, 0],
          ease: 'lin',
          fov: 28,
          fit: 'd',
          w: 0.32,
        },
      },
      {
        at: 0.14,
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
            0.16,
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
        // out of her sleeve, a long thin thing that has been there all the time
        at: 0.36,
        set: 'waste',
        hide: ['tug_black', 'fires'],
        look: red,
        cast: {
          d: { ...STANDS, x: 0, z: 0, yaw: 0.25, do: 'stand', gaze: [0, 0.95, 0.5], talks: true },
          me: who(x, { x: -1.75 * x.k, z: -2.6, yaw: 0.5, do: 'stand', gaze: 'd' }),
        },
        build(s) {
          s.p = new Vector3();
          s.q = new Vector3();
          // the left hand has hold of the end of it, and goes up and away
          s.pull = () => {
            const k = span(s.u, 0.12, 0.7);
            return { aL: [-48 - 22 * k, 0, -34 + 40 * k], fL: [0, -100 + 34 * k, 0], hL: [0, 0, 0] };
          };
          s.over('d', sleeve, 1, 1);
          s.over('d', s.pull, 1, 1);
          s.h = flow(s, 1, (i, v) => s.a.d.at('handL', v), { len: 0.1, w: 1, wide: 0.006 });
          s.gl = s.give('d', 'handL', MAKE.glow('#dff1ff', 0.4, 0), [0, 0, 0.04]);
        },
        run(s) {
          s.a.d.at('handL', s.p);
          s.a.d.at('handR', s.q);
          s.q.y -= 0.015;
          s.q.sub(s.p);
          const L = s.q.length(),
            out = span(s.u, 0.72, 0.84);
          s.q.divideScalar(L || 1);
          // tight between the two hands, then free, and hanging as it hung on the pole
          s.h.dir = [s.q.x, s.q.y, s.q.z];
          s.h.len = L + (0.5 - L) * out;
          s.h.w = 1 - 0.97 * out;
          s.gl.material.opacity = 0.5 * span(s.u, 0.1, 0.4);
        },
        on: [
          [0.1, (s) => s.sfx('strand', 0.8)],
          [0.74, (s) => (s.sfx('strand', 1.1), s.gaze('d', [0.4, 1.3, 0.8]))],
        ],
        cam: {
          p: [
            [0.45, 1.3, 2.2],
            [0.35, 1.3, 1.95],
          ],
          t: [
            [0.06, 1.2, 0],
            [0.08, 1.24, 0],
          ],
          ease: 'lin',
          fov: 32,
          hand: 0.2,
          fit: [0.06, 1.16, 0.1],
          w: 0.46,
        },
      },
      {
        at: 0.64,
        set: 'home',
        look: DARK_GER,
        cast: { d: { ...SIT, do: 'idle', without: /^(bone|tea)$/, gaze: [-0.45, 0.6, 0.2] } },
        build(s) {
          s.f = s.prop('fiddle', -0.34, 0.12, 0.92, 0.5, { y: 0.14 });
          s.f.rotation.set(-0.35, 0.5, 0.12);
          s.st = [0, 1].map((i) =>
            s.hair(
              [
                [-0.34 + i * 0.03, 0.24, 0.17],
                [-0.35 + i * 0.03, 0.6, 0.04],
                [-0.39 + i * 0.03, 1.0, -0.12],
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
    ];
  },
  // No. I am sorry, {me}. Give me back what I tied on you.
  saga_9s_k0: (x) => [
    {
      set: 'waste',
      hide: ['tug_black', 'fires'],
      look: { hemi: ['#c06a5a', '#2c1428', 1.2] },
      cast: {
        d: { ...STANDS, x: 0.85, z: 0.25, yaw: L + 0.35, do: 'stand', gaze: 'me', talks: true },
        me: who(x, { x: -0.8 * x.k, z: 0, yaw: R - 0.35, do: 'stand', gaze: 'd' }),
        k: { ...KHAAN, talks: false, x: 0.1, z: -2.9, yaw: 0.1, do: 'idle' },
      },
      build(s) {
        s.wind = 0;
        s.tug(-0.75, -3.4, { ry: 0.4 });
        s.sfx('wind', 0.6);
        // from the chest of the one to the hand of the other
        s.p = Array.from({ length: 9 }, () => new Vector3());
        s.h = flow(s, 9, (i, v) => v.copy(s.p[i]), { len: 0.5, w: 0.95, dir: [-1, 0.12, 0.1] });
      },
      run(s) {
        const a = s.a.me.at('chest'),
          b = s.a.d.at('handR');
        s.p.forEach((p, i) => {
          const k = span(s.u, 0.22 + i * 0.05, 0.5 + i * 0.05);
          p.copy(a).lerp(b, k);
          p.y += Math.sin(k * Math.PI) * (0.18 + (i % 3) * 0.1) + (i - 4) * 0.02;
          p.z += Math.sin(k * Math.PI) * ((i % 4) - 1.5) * 0.14 + 0.12;
        });
        s.h.n = Math.floor(9 * span(s.u, 0.18, 0.5));
        if (s.h.n > (s.n || 0)) s.sfx('strand', 0.6);
        s.n = s.h.n;
      },
      on: [
        [0.16, (s) => s.over('d', 'reach')],
        [0.45, (s) => s.gaze('me', [0.2, 1.4, 0.3])],
      ],
      cam: {
        p: [
          [0.35, 1.2, 4.3 * (x.k > 1 ? 1.15 : 1)],
          [0.2, 1.3, 3.7 * (x.k > 1 ? 1.15 : 1)],
        ],
        t: [
          [0, 1.28, 0],
          [0.05, 1.3, 0],
        ],
        fov: 34,
        fit: [0.05, 1.35, 0],
        w: 1.2 * x.k,
      },
    },
    {
      at: 0.66,
      set: 'waste',
      hide: ['tug_black', 'fires'],
      look: { hemi: ['#a85a58', '#2c1428', 1.15] },
      cast: {
        d: { ...STANDS, x: 0.1, z: 0.2, yaw: 0.45, do: 'stand', over: clasp, gaze: [0.4, 0.8, 1], talks: true },
        k: { ...KHAAN, talks: false, x: -0.75, z: -2.2, yaw: 0.3, do: 'idle', gaze: 'd' },
      },
      build(s) {
        s.wind = 0;
        s.w = wrists(s, { w: 0.5, dir: [0.9, 0.35, 0.1], len: 0.6 });
        s.sfx('wind', 0.8);
      },
      run(s) {
        s.w.w = 0.3 + 0.7 * s.u;
        if (rnd() < 0.5) s.gust(-1.6, 0.8 + rnd(), 0.4, { vx: 0.08, st: 60, a: 0.4 });
      },
      cam: {
        p: [
          [0.75, 1.3, 2.4],
          [0.62, 1.32, 2.1],
        ],
        t: [0.02, 1.22, 0],
        fov: 32,
        fit: [0.05, 1.22, 0.1],
        w: 0.5,
      },
      out: ['#0d0710', 0.25],
    },
  ],
  // She has stopped telling it. Then I will. (Her stool is empty.)
  saga_10_0: () => [
    {
      set: 'home',
      look: { ...COLD_GER, lamp: 1.6 },
      in: ['#0d0710', 0.25],
      music: null,
      cast: { k: { ...KHAAN, x: 0.42, z: 0.62, yaw: -0.35, do: 'sit', gaze: [-0.95, 0.5, -0.6] } },
      build(s) {
        s.make('bowl', -0.95, 0.395, -0.6, 0, 1.1, 1);
        s.sfx('fire', 0.1);
      },
      cam: {
        p: [
          [-0.35, 0.85, 1.35],
          [-0.42, 0.82, 1.15],
        ],
        t: [-0.95, 0.42, -0.6],
        ease: 'lin',
        fov: 32,
        fit: [-0.95, 0.5, -0.6],
        w: 0.42,
      },
    },
    {
      at: 0.44,
      keep: 1,
      start: (s) => (s.act('k', 'sit_talk'), s.gaze('k', 'cam')),
      cam: {
        p: [
          [-0.25, 0.95, 2.6],
          [-0.12, 0.96, 2.3],
        ],
        t: [
          [0.28, 0.78, 0.5],
          [0.3, 0.82, 0.55],
        ],
        ease: 'io',
        fov: 34,
        fit: [0.35, 0.85, 0.6],
        w: 0.55,
      },
    },
  ],
  // She took all nine strands home, tied them round her own wrists, and put the kettle on for two.
  // When {me} came to the door, the wind was inside.
  saga_10_1: (x) => [
    {
      set: 'home',
      look: HOME_NIGHT,
      cast: { d: { ...STANDS, x: 0.05, z: 0.75, yaw: 0.35, do: 'stand', over: clasp, gaze: [0.2, 0.9, 1.4], talks: false } },
      build(s) {
        s.w = wrists(s, { n: 2, len: 0.5, w: 0.1, dir: [0.8, 0.4, 0.2] });
        s.n = 2;
      },
      run(s) {
        s.w.n = Math.min(9, 2 + Math.floor(s.u * 9));
        s.w.w = 0.1 + 0.55 * s.u;
        if (s.w.n > s.n) s.sfx('strand', 0.7);
        s.n = s.w.n;
      },
      cam: {
        p: [
          [0.55, 1.25, 2.1],
          [0.45, 1.22, 1.85],
        ],
        t: [
          [0.08, 1.04, 0.8],
          [0.1, 1.08, 0.8],
        ],
        fov: 32,
        fit: [0.1, 1.08, 0.9],
        w: 0.45,
      },
    },
    {
      at: 0.29,
      set: 'home',
      look: HOME_NIGHT,
      cast: { d: { ...STANDS, x: -0.85, z: -0.1, yaw: 1.35, do: 'stand', gaze: [0, 0.8, -0.1], talks: false } },
      build(s) {
        s.b = table(s, 0.35, 1.05, [1, 1]);
        s.k = s.make('kettle', 0.02, 0.63, -0.02, -0.5, 1);
        wrists(s, { len: 0.6, w: 0.45, dir: [0.7, 0.5, 0.3] });
        s.sfx('fire', 0.2);
      },
      run(s) {
        if (rnd() < 0.8) s.smoke(0.2, 0.95, 0.08, { s: 0.06, gs: 0.004, a: 0.3, life: 60, vy: 0.012, vx: 0.006, w: 0.03 });
        s.b.forEach((b) => steam(s, b, 0.2));
        s.fire(0, 0.32, 0.1, 0.3);
      },
      cam: {
        p: [
          [1.5, 0.95, 2.5],
          [1.05, 0.85, 2.3],
        ],
        t: [
          [0.0, 0.52, 0.3],
          [0.08, 0.42, 0.5],
        ],
        ease: 'lin',
        fov: 36,
        fit: [0.1, 0.65, 0.5],
        w: 0.75,
      },
    },
    {
      // outside not a blade of grass moves
      at: 0.54,
      set: 'khuvsgul',
      hide: 'all',
      look: { ...NIGHT, aurora: 0, speed: 0.02 },
      cast: {
        me: who(x, {
          as: 'dark',
          x: -1.7,
          z: 1.7,
          yaw: 2.5,
          do: 'walk',
          path: {
            p: [
              [-1.9, 1.9],
              [-0.7, -0.6],
            ],
          },
        }),
      },
      build(s) {
        s.wind = 0;
        s.prop('ger', 1.4, -5.4, 1.05, -0.3, { dim: 0.85 });
        s.make('glow', 0.35, 0.8, -2.1, 0, 1, '#ff9a3a', 1.6, 0.6);
        s.make('glow', 1.4, 3.1, -5.2, 0, 1, '#ffb060', 1.8, 0.45);
        s.lamp(0.3, 0.9, -1.4, 2.6);
        s.sfx('wind', 0.35);
      },
      run(s) {
        // the smoke is thrown out of the roof as if by a storm
        for (let i = 0; i < 2; i++)
          s.smoke(1.4 + Math.sin(s.t * 9) * 0.3, 3.2, -5.3 + Math.cos(s.t * 9) * 0.3, {
            a: 0.3,
            s: 0.16,
            gs: 0.008,
            life: 80,
            vy: 0.035 + rnd() * 0.02,
            vx: Math.cos(s.t * 9) * 0.02,
            r: 0.7,
            g: 0.74,
            b: 0.88,
          });
      },
      cam: {
        p: [
          [-3.0, 0.9, 5.6],
          [-2.3, 1.1, 4.9],
        ],
        t: [
          [0.3, 2.0, -4],
          [0.5, 1.9, -4],
        ],
        fov: 40,
        fit: [0.3, 1.8, -2.6],
        w: 1.7,
      },
    },
    {
      at: 0.79,
      set: 'home',
      look: { ...HOME_NIGHT, lampAt: [0.1, 0.8, 0.9] },
      cast: { me: guest(x, { x: 0.05, z: 2.45, yaw: AWAY + 0.12, do: 'stand', gaze: [-0.4, 1.3, -0.6], wind: 2.6 }) },
      build(s) {
        door(s);
        s.sfx('wind', 1);
        // spoons, felt and hair: everything that hangs in the room points the same way
        flow(s, 7, (i, v) => v.set(-1.5 + i * 0.36, 0.95 + (i % 3) * 0.28, 1.7 - Math.abs(i - 3) * 0.12), {
          len: 0.8,
          w: 0.95,
          dir: [1, 0.1, 0.25],
          wide: 0.006,
        });
      },
      run: (s) => indoors(s, 1.6),
      cam: {
        p: [
          [-0.75, 1.2, -0.75],
          [-0.55, 1.28, -0.3],
        ],
        t: [
          [0.02, 1.12, 2.4],
          [0.04, 1.2, 2.4],
        ],
        ease: 'out',
        fov: 40,
        hand: 0.8,
        fit: [0.04, 1.2, 2.3],
        w: 0.62,
      },
    },
  ],
  // Sit down, child. I know every move you have. Who do you think has been telling them? (She does not turn round.)
  saga_10_2: (x) => {
    const both = () => ({
      d: { ...STANDS, x: -0.28, z: 0.55, yaw: AWAY - 0.12, do: 'stand', gaze: [0, 0.7, -0.5], talks: true },
      me: guest(x, { x: 1.0, z: 1.95, yaw: AWAY + 0.25, do: 'stand', gaze: 'd', wind: 1.6 }),
    });
    return [
      {
        set: 'home',
        look: { ...HOME_NIGHT, lampAt: [0, 0.75, 0.15] },
        cast: both(),
        build(s) {
          s.w = wrists(s, { len: 0.95, w: 0.8, dir: [0.8, 0.45, 0.4], wide: 0.006 });
          s.make('kettle', 0.05, 0.63, -0.02, 0.5, 1);
        },
        run(s) {
          indoors(s, 1.1);
          s.w.w = 0.72 + 0.2 * Math.sin(s.t * 1.3);
        },
        cam: {
          p: [
            [0.1, 1.5, 2.72],
            [-0.02, 1.5, 2.5],
          ],
          t: [
            [-0.2, 1.05, 0],
            [-0.22, 1.08, 0],
          ],
          ease: 'lin',
          fov: 44,
          fit: [-0.2, 1.1, 0.5],
          w: 0.62,
        },
      },
      {
        at: 0.42,
        set: 'home',
        look: { ...HOME_NIGHT, lampAt: [-0.1, 0.72, -0.35], lamp: 3.4 },
        cast: both(),
        build(s) {
          door(s, { x: 0.95, z: 2.7, ry: -0.3 });
          s.w = wrists(s, { len: 0.8, w: 0.75, dir: [-0.8, 0.45, 0.2], wide: 0.005 });
        },
        run: (s) => indoors(s, 0.8),
        on: [
          [0.45, (s) => s.gaze('d', [-1.5, 0.9, 0.0])],
          [0.72, (s) => s.gaze('d', 'cam')],
        ],
        cam: {
          p: [
            [-0.72, 1.3, -1.15],
            [-0.62, 1.31, -0.92],
          ],
          t: [
            [0.02, 1.27, 0.6],
            [0.0, 1.31, 0.6],
          ],
          ease: 'io',
          fov: 38,
          fit: [-0.2, 1.24, 0.6],
          w: 0.42,
        },
      },
    ];
  },
  // ---- the turn. Sixty years I have put out two bowls. Do you know how loud an empty bowl is?
  turn_0: () => [
    {
      set: 'home',
      look: { ...HOME_NIGHT, lampAt: [-0.5, 0.75, 1.5] },
      in: ['#0d0710', 0.2],
      build(s) {
        s.b = table(s, 0, 0.95, [1, 0]);
      },
      run(s) {
        // sixty winters go over the table in a few seconds
        const q = s.u * 16,
          d = 0.5 + 0.5 * Math.sin(q * 6.28);
        if (s.u < 0.8 && !s.calm) {
          s.stage.lampI = 2.4 + 2.6 * d;
          s.stage.key.intensity = 0.35 + 0.5 * (1 - d);
        }
        steam(s, s.b[0], 0.45);
      },
      cam: {
        p: [
          [-0.85, 0.85, 2.5],
          [0.1, 0.62, 2.0],
        ],
        t: [
          [0, 0.33, 0.9],
          [0.14, 0.34, 0.95],
        ],
        ease: 'io',
        fov: 32,
        fit: [0.04, 0.36, 0.97],
        w: 0.46,
      },
    },
    {
      at: 0.45,
      set: 'home',
      look: { ...HOME_NIGHT, lampAt: [0.1, 0.5, 0.75] },
      cast: { d: { ...STANDS, x: -0.55, z: 0.45, yaw: 0.45, do: 'kneel', gaze: [0.35, 0.35, 1.1], talks: true } },
      build(s) {
        KNEEL(s);
        s.over('d', clasp, 1, 1);
        s.w = wrists(s, { len: 0.45, w: 0.25, dir: [0.6, 0.3, 0.3] });
        s.b = table(s, 0.45, 1.05, [1, 0]);
      },
      run: (s) => (s.w.w = 0.12 + 0.1 * Math.sin(s.t * 2.2)),
      on: [[0.62, (s) => s.gaze('d', 'cam')]],
      cam: {
        p: [
          [0.35, 0.95, 2.15],
          [0.12, 0.96, 1.8],
        ],
        t: [
          [-0.42, 0.94, 0.5],
          [-0.46, 1.02, 0.5],
        ],
        fov: 30,
        fit: 'd',
        w: 0.4,
      },
    },
    {
      at: 0.8,
      set: 'home',
      look: { ...HOME_NIGHT, lampAt: [-0.5, 0.75, 1.5], lamp: 2.6 },
      music: null,
      build(s) {
        s.b = s.make('bowl', 0, 0.303, 0.95, 0, 1.12, 0);
        s.add(box(1.6, 0.045, 0.9, '#c4551f'), 0, 0.28, 0.95);
        // the sound of it: rings that go out over the red table, as over water
        s.w = [0, 1, 2, 3].map(() => {
          const m = s.add(MAKE.flat(1, '#ffe2b8', 0.4, 0.93), 0, 0.306, 0.95);
          m.material.depthWrite = false;
          return m;
        });
      },
      run(s) {
        s.w.forEach((m, i) => {
          const k = (s.t * 0.42 + i / 4) % 1;
          m.scale.set(0.06 + 0.5 * k, 1, 0.06 + 0.5 * k);
          m.material.opacity = 0.55 * (1 - k) ** 1.5;
        });
      },
      cam: {
        p: [
          [0.3, 0.72, 1.62],
          [0.2, 0.68, 1.45],
        ],
        t: [0, 0.35, 0.95],
        ease: 'lin',
        fov: 26,
        fit: [0, 0.36, 0.95],
        w: 0.17,
      },
    },
  ],
  // I had a brother called Bekhter. I was a boy with a bow, and I was angry about a fish. I would have given back half the world
  // to hear him at the door. (What happened between them is not shown.)
  turn_1: () => {
    const gold = {
        ...SUNSET,
        sky: ['#6f8fc0', '#e8b088', '#ffe6b0'],
        sun: [0.2, 0.06, '#fff4d0', 0.06],
        mt: '#d8a890',
        hemi: ['#c8a0a8', '#5a4a68', 1.2],
        tufts: 1,
      },
      lad = { id: 'boy', as: 'dark', dark: '#3a2420', k: 0.8, without: /^(hat|red)$/, talks: false },
      river = (s) => {
        s.add(box(26, 0.01, 3.4, '#8fc0d8', { flat: 1 }), 0, 0.02, -3.1);
        s.add(box(26, 0.012, 0.3, '#f4e2b8', { flat: 1 }), 0, 0.021, -4.5);
      },
      glitter = (s) => {
        for (let i = 0; i < 2; i++)
          s.spark(-5 + rnd() * 10, 0.05, -4.6 + rnd() * 3, { s: 0.05, vy: 0, life: 14, r: 1, gc: 0.95, b: 0.75, a: 0.9 });
      };
    return [
      {
        set: 'home',
        look: { ...HOME_NIGHT, key: ['#c4d2ff', 1.9], off: [-1.2, 2.2, 4] },
        cast: { k: { ...KHAAN, x: 0.1, z: 0.9, yaw: -0.25, do: 'idle', gaze: [-0.75, 1.35, 3.0] } },
        cam: {
          p: [
            [-0.35, 1.6, 2.95],
            [-0.28, 1.62, 2.7],
          ],
          t: [0.06, 1.5, 0.9],
          ease: 'lin',
          fov: 30,
          fit: 'k',
          w: 0.36,
        },
        out: ['#fff0cf', 0.3],
      },
      {
        // a boy with a bow by a river, and a fish
        at: 0.16,
        set: 'orkhon',
        hide: 'all',
        look: gold,
        in: ['#fff0cf', 0.25],
        cast: { b: { ...lad, x: -0.35, z: -0.6, yaw: 0.9, do: 'idle', gaze: [0.6, 0.9, -1.2] } },
        build(s) {
          river(s);
          s.give('b', 'handL', MAKE.bow(), [0.02, 0.0, 0.03], [0, 0.4, 0.12]);
          s.f = s.add(MAKE.fish('#3a2a30'), 0.75, 0, -2.2);
          s.sfx('wind', 0.3);
        },
        run(s) {
          glitter(s);
          // it jumps once, and hangs in the light
          const k = span(s.u, 0.1, 0.75);
          s.f.position.set(0.95 - 0.55 * k, 0.05 + Math.sin(k * Math.PI) * 0.95, -1.9);
          s.f.rotation.z = 1.0 - 2.1 * k;
          s.f.visible = k > 0.01 && k < 0.99;
        },
        cam: {
          p: [
            [-0.7, 1.25, 3.1],
            [-0.3, 1.3, 2.8],
          ],
          t: [
            [0.1, 0.72, -1],
            [0.15, 0.72, -1],
          ],
          ease: 'lin',
          fov: 34,
          fit: [0.05, 0.8, -0.9],
          w: 0.75,
        },
      },
      {
        // his brother has the fish, and walks away with it
        at: 0.38,
        set: 'orkhon',
        hide: 'all',
        look: gold,
        cast: {
          a: {
            ...lad,
            x: 0.35,
            z: -0.9,
            yaw: AWAY - 0.2,
            size: 1.22,
            do: 'walk',
            path: {
              p: [
                [0.3, -0.75],
                [0.75, -2.0],
              ],
              ease: ease.out,
            },
          },
          b: { ...lad, x: -1.0, z: 0.7, yaw: AWAY - 0.45, do: 'idle', gaze: 'a' },
        },
        build(s) {
          river(s);
          s.give('b', 'handL', MAKE.bow(), [0.02, 0.0, 0.03], [0, 0.3, 0.1]);
          s.f = s.give('a', 'handR', MAKE.fish('#3a2a30'), [0, -0.24, 0], [0, 0, 1.45]);
        },
        run: glitter,
        on: [[0.75, (s) => s.over('b', 'down')]],
        cam: {
          p: [
            [-1.0, 1.35, 3.1],
            [-0.85, 1.35, 2.8],
          ],
          t: [
            [0.0, 0.94, -0.8],
            [0.05, 0.94, -0.8],
          ],
          ease: 'lin',
          fov: 34,
          fit: [-0.1, 0.9, -0.3],
          w: 0.85,
        },
        out: ['#fff0cf', 0.28],
      },
      {
        // half the world: he listens at a door where nobody is. She is on one knee, and the strands have begun to move
        at: 0.62,
        set: 'home',
        look: { ...HOME_NIGHT, lampAt: [0.1, 0.55, 0.8], key: ['#b0b8f0', 0.7] },
        in: ['#fff0cf', 0.3],
        cast: { k: { ...KHAAN, x: 0.15, z: 2.0, yaw: 0.4, do: 'idle', tt: 30, gaze: [0.5, 1.4, 3.4] } },
        build(s) {
          door(s, { x: 0.45, z: 2.84 });
        },
        on: [[0.7, (s) => s.act('k', 'bow')]],
        cam: {
          p: [
            [-1.0, 1.5, -0.2],
            [-0.85, 1.52, 0.1],
          ],
          t: [
            [0.2, 1.42, 2.1],
            [0.2, 1.45, 2.1],
          ],
          ease: 'lin',
          fov: 38,
          fit: [0.2, 1.4, 2.1],
          w: 0.55,
        },
      },
      {
        at: 0.84,
        set: 'home',
        look: { ...HOME_NIGHT, lampAt: [0.25, 0.5, 0.6] },
        cast: { d: { ...STANDS, x: -0.62, z: 0.55, yaw: 0.6, do: 'kneel', gaze: [-0.1, 0.5, 1.2] } },
        build(s) {
          KNEEL(s);
          s.over('d', clasp, 1, 1);
          s.w = wrists(s, { len: 0.5, w: 0, dir: [0.7, 0.35, 0.3] });
        },
        run: (s) => (s.w.w = 0.05 + 0.3 * s.u + 0.05 * Math.sin(s.life * 2)),
        cam: {
          p: [
            [0.85, 0.92, 2.5],
            [0.72, 0.9, 2.25],
          ],
          t: [
            [-0.3, 0.86, 0.45],
            [-0.33, 0.86, 0.45],
          ],
          fov: 32,
          fit: [-0.45, 0.75, 0.55],
          w: 0.55,
        },
      },
    ];
  },
  // ---- the three ends
  // She let go of the last strand herself. People forget that part. The wind went out through the roof ring and took the smoke with it.
  fin_strike_0: () => [
    {
      set: 'home',
      look: { ...HOME_NIGHT, lampAt: [0.1, 0.6, 0.9] },
      in: ['#fff2d8', 0.16],
      cast: { d: { ...STANDS, x: -0.35, z: 0.75, yaw: 0.35, do: 'stand', over: 'offer', gaze: 'cam', talks: false } },
      build(s) {
        s.w = flow(s, 3, (i, v) => (s.a.d.at('handR', v), (v.y += 0.03), (v.x += 0.02), v), {
          len: 0.8,
          w: 0.9,
          dir: [0.75, 0.6, 0.2],
          wide: 0.006,
        });
        s.gl = s.give('d', 'handR', MAKE.glow('#dff1ff', 0.5, 0.5), [0, 0.05, 0.04]);
        s.sfx('wind', 0.9);
        s.gaze('d', [0.0, 1.0, 1.4]);
      },
      run(s) {
        indoors(s, 1);
        // one by one, and she opens her fingers for the last
        s.w.n = s.u < 0.25 ? 3 : s.u < 0.5 ? 2 : 1;
        if (s.w.n !== s.n) s.sfx('strand', 0.8);
        s.n = s.w.n;
        const f = span(s.u, 0.72, 1);
        s.w.m.position.set(0.5 * f, 1.5 * f * f, 0.1 * f);
        s.gl.material.opacity = 0.5 * (1 - f);
      },
      on: [
        [0.7, (s) => s.sfx('strand', 1.2)],
        [0.76, (s) => s.gaze('d', [0.4, 2.6, 0.8])],
      ],
      cam: {
        p: [
          [0.6, 1.2, 2.65],
          [0.4, 1.2, 2.5],
        ],
        t: [
          [-0.22, 1.28, 0.8],
          [-0.2, 1.36, 0.8],
        ],
        ease: 'io',
        fov: 32,
        fit: [-0.25, 1.15, 0.9],
        w: 0.5,
      },
    },
    {
      at: 0.45,
      set: 'home',
      look: { ...HOME_NIGHT, lamp: 3.4, key: ['#c8d6ff', 1.4], off: [0.4, 7, 0.8] },
      build(s) {
        s.o = s.make('glow', 0, 2.85, 0, 0, 1, '#cfe2ff', 1.9, 0.4);
        s.c = [0, 0];
        s.h = flow(s, 1, (i, v) => v.set(s.c[0], s.y, s.c[1]), { len: 0.85, w: 0.9, dir: [0.4, -0.8, 0.2], wide: 0.008 });
        s.y = 1.0;
        s.sfx('wind', 1);
      },
      run(s) {
        const k = ease.in(s.u),
          a = s.t * 3.4;
        s.y = 1.1 + 2.1 * k;
        s.c = [Math.cos(a) * 0.55 * (1 - k * 0.75), Math.sin(a) * 0.55 * (1 - k * 0.75)];
        s.h.dir = [Math.sin(a) * 0.8, -0.55, -Math.cos(a) * 0.8];
        s.h.n = k > 0.95 ? 0 : 1;
        for (let i = 0; i < 3; i++) {
          const b = a + rnd() * 6.3,
            r = 0.25 + rnd() * 0.7;
          s.smoke(Math.cos(b) * r, 1.0 + rnd() * 1.4, Math.sin(b) * r, {
            a: 0.17 * (1 - 0.6 * s.u),
            s: 0.16,
            gs: 0.002,
            life: 50,
            vy: 0.03,
            vx: -Math.sin(b) * 0.022 - Math.cos(b) * 0.006,
            vz: Math.cos(b) * 0.022 - Math.sin(b) * 0.006,
          });
        }
      },
      cam: {
        p: [
          [0.55, 0.45, 1.15],
          [0.35, 0.6, 0.9],
        ],
        t: [
          [0, 2.2, -0.1],
          [0, 2.75, -0.05],
        ],
        ease: 'io',
        fov: [52, 44],
        roll: [0.08, -0.05],
        fit: [0, 2.5, 0],
        w: 0.7,
      },
    },
    {
      at: 0.76,
      set: 'orkhon',
      hide: 'all',
      look: { ...NIGHT, aurora: 0.2, speed: 2.4 },
      build(s) {
        s.prop('ger', 0, -4.6, 1.05, 0.1, { dim: 0.9 });
        s.make('glow', 0, 3.2, -4.6, 0, 1, '#ffb060', 2.2, 0.5);
        s.tug(-3.3, -5.6);
        s.tug(3.5, -5.8);
        s.wind = 0;
        s.sfx('wind', 1);
      },
      run(s) {
        s.wind = span(s.u, 0.05, 0.45);
        // out of the ring, up, and away over the grass on every side
        for (let i = 0; i < 2; i++)
          s.smoke((rnd() - 0.5) * 0.5, 3.1, -4.6, {
            a: 0.3,
            s: 0.16,
            gs: 0.014,
            life: 90,
            vy: 0.05,
            vx: (rnd() - 0.4) * 0.035,
            r: 0.8,
            g: 0.85,
            b: 1,
          });
        for (let i = 0; i < 2; i++) {
          const d = rnd() < 0.5 ? -1 : 1;
          s.gust(d * (0.5 + rnd() * 2), 0.3 + rnd() * 3, -4 + rnd() * 4, { vx: d * 0.15, a: 0.45 });
        }
      },
      cam: {
        p: [
          [0.6, 1.0, 4.6],
          [0.4, 1.5, 5.6],
        ],
        t: [
          [0, 2.2, -4],
          [0, 2.5, -4],
        ],
        ease: 'out',
        fov: [38, 42],
        fit: [0, 2.2, -4],
        w: 2.4,
      },
    },
  ],
  // He is asleep. In the evenings I go out and tell him who won the wrestling. One of you pour the tea. My hands are not good today.
  fin_strike_1: (x) => [
    {
      set: 'orkhon',
      hide: ['tug_white', 'falcon', 'pony'],
      look: { ...SUNSET, sun: [0.3, 0.06, '#ffe3a0', 0.06], key: ['#ffc48a', 2.7] },
      cast: { d: { ...STANDS, x: 0.35, z: 0.65, yaw: L - 0.45, do: 'sit', gaze: [-1.7, 0.8, -0.8], talks: false } },
      music: 'title',
      build(s) {
        s.wind = 0.55;
        s.add(mound('#98a350', 3.1, 0.66, 1.5), -1.7, -0.05, -1.3);
        s.tug(-1.7, -1.5, { ry: 0.4 }).position.y = 0.5;
        s.make('boots', -0.25, 0.03, 0.4, 0.6, 0.95);
        s.sfx('wind', 0.4);
      },
      run(s) {
        if (rnd() < 0.3) s.gust(-6 + rnd() * 7, 0.4 + rnd() * 2, -2 + rnd() * 2, { a: 0.3 });
      },
      on: [
        [0.4, (s) => s.over('d', 'offer')],
        [0.75, (s) => s.over('d', 'offer', 0)],
      ],
      cam: {
        p: [
          [1.9, 0.75, 4.3],
          [1.5, 0.95, 4.7],
        ],
        t: [
          [-0.35, 0.5, -0.4],
          [-0.45, 0.6, -0.4],
        ],
        fov: 36,
        fit: [-0.5, 1.0, -0.2],
        w: 1.4,
      },
    },
    {
      at: 0.6,
      set: 'home',
      look: { ...GER, lamp: 2.6, lampAt: [0, 0.8, 1.9] },
      cast: {
        me: guest(x, { x: near(1.12), z: 0.62, yaw: L + 0.2, do: 'kneel', over: 'reach', gaze: [0.0, 0.4, 1.0] }),
        d: { ...STANDS, x: near(-0.85), z: 0.7, yaw: 0.85, do: 'sit', over: clasp, gaze: [-0.45, 0.55, 1.2], talks: true },
        ...(x.boy && x.me !== 'salkhi' ? { b: { id: 'boy', x: 0.12, z: -0.05, yaw: 0, do: 'sit', gaze: 'd', talks: false } } : {}),
      },
      build(s) {
        s.b = table(s, 0.02, 1.05, [1, 1]);
        s.k = s.give('me', 'handR', MAKE.kettle(), [0, -0.27, 0.02], [0, L, -0.5]);
        s.j = s.add(new Mesh(new CylinderGeometry(0.008, 0.012, 1, 8).translate(0, -0.5, 0), new MeshBasicMaterial({ color: '#d9ac7c' })));
      },
      run(s) {
        const p = s.k.localToWorld(new Vector3(0.235, 0.14, 0));
        s.j.position.copy(p);
        s.b[1].position.set(p.x, 0.303, p.z);
        s.j.scale.set(1, Math.max(0.02, p.y - 0.38), 1);
        s.b.forEach((b) => steam(s, b, 0.3));
        // her hands
        s.a.d.bones.hand_R.rotation.z += Math.sin(s.t * 38) * 0.05;
      },
      on: [[0.45, (s) => s.gaze('d', 'cam')]],
      cam: {
        p: [
          [0.15, 1.05, 3.0],
          [-0.05, 1.02, 2.8],
        ],
        t: [
          [0.08, 0.84, 0.7],
          [0.05, 0.86, 0.7],
        ],
        fov: 42,
        fit: [0.0, 0.7, 0.85],
        w: 1.05,
      },
    },
  ],
  // {me} sat down and drank it. It had gone cold. It was the worst tea I ever made, and {me} asked for a second bowl.
  fin_enough_0: (x) => {
    const pair = (o, p) => ({
      me: guest(x, { x: near(0.86), z: 0.72, yaw: L + 0.6, do: 'sit', gaze: 'd', ...o }),
      d: { ...STANDS, x: near(-0.86), z: 0.68, yaw: R - 0.6, do: 'sit', over: clasp, gaze: 'me', talks: false, ...p },
    });
    return [
      {
        set: 'home',
        look: { ...HOME_NIGHT, lampAt: [0, 0.8, 1.9], lamp: 2.2 },
        in: ['#0d0710', 0.2],
        music: null,
        cast: pair({ over: drink }),
        build(s) {
          s.b = table(s, 0, 1.0, [0, null]);
          s.c = s.give('me', 'handR', MAKE.bowl(1), [-0.06, 0.02, 0.07]);
          s.w = wrists(s, { len: 0.3, w: 0.1 });
          s.sfx('fire', 0.12);
        },
        run: (s) => (s.w.w = 0.12 + 0.06 * Math.sin(s.t * 1.6)),
        on: [[0.62, (s) => s.gaze('d', [0.1, 0.45, 1.0])]],
        cam: {
          p: [
            [0.35, 1.0, 2.75],
            [0.15, 0.96, 2.6],
          ],
          t: [
            [0.02, 0.68, 0.7],
            [0.02, 0.7, 0.7],
          ],
          ease: 'lin',
          fov: 40,
          fit: [0.02, 0.72, 0.8],
          w: 1.02,
        },
      },
      {
        at: 0.42,
        set: 'home',
        look: { ...HOME_NIGHT, lampAt: [0.2, 0.8, 1.9], lamp: 2.2 },
        cast: pair({ over: drink, gaze: null }),
        build(s) {
          s.c = s.give('me', 'handR', MAKE.bowl(1), [-0.06, 0.02, 0.07]);
          table(s, 0, 1.0, [0, null]);
        },
        on: [[0.6, (s) => (s.over('me', drink, 0), s.over('me', 'offer'), s.gaze('me', 'd'))]],
        cam: {
          p: [
            [-0.35, 1.0, 2.1],
            [-0.2, 0.98, 1.9],
          ],
          t: [
            [0.72, x.me === 'salkhi' ? 0.56 : 0.78, 0.75],
            [0.7, x.me === 'salkhi' ? 0.56 : 0.78, 0.75],
          ],
          fov: 32,
          fit: [near(0.72), 0.8, 0.75],
          w: 0.48,
        },
      },
      {
        // a second bowl. Nobody has ever asked her that
        at: 0.72,
        set: 'home',
        look: { ...HOME_NIGHT, lampAt: [-0.2, 0.8, 1.9], lamp: 2.4 },
        cast: pair({ over: 'offer' }, { gaze: [0.4, 0.5, 1.1] }),
        build(s) {
          s.c = s.give('me', 'handR', MAKE.bowl(0), [-0.02, 0.05, 0.06]);
          table(s, 0, 1.0, [0, null]);
          s.w = wrists(s, { len: 0.3, w: 0.05 });
        },
        on: [
          [0.3, (s) => s.gaze('d', 'me')],
          [0.62, (s) => (s.a.d.mood = 'blink')],
          [0.8, (s) => (s.a.d.mood = null)],
        ],
        cam: {
          p: [
            [0.42, 0.96, 2.05],
            [0.2, 0.95, 1.8],
          ],
          t: [
            [-0.68, 0.68, 0.7],
            [-0.74, 0.68, 0.7],
          ],
          ease: 'io',
          fov: 32,
          fit: 'd',
          w: 0.42,
        },
      },
    ];
  },
  // In the morning we tied the strands back, all of us, one each. When the wind came he closed his eyes, like a boy riding home in the back of a cart.
  fin_enough_1: (x) => {
    const all = [x.me, ...others(x)].filter((c) => c !== 'salkhi').slice(0, 4),
      at = [
        [-1.75, -0.15, 0.95],
        [-0.55, 0.2, 0.75],
        [0.75, 0.15, -0.55],
        [1.95, -0.2, -0.95],
      ];
    return [
      {
        set: 'orkhon',
        hide: ['tug_white', 'falcon', 'ger', 'pony'],
        look: { ...DAWN, speed: 0.15 },
        music: 'title',
        cast: {
          ...Object.fromEntries(
            all.map((id, i) => [
              'f' + i,
              {
                id,
                x: at[i][0],
                z: at[i][1],
                yaw: AWAY + at[i][2] * 0.6,
                do: 'stand',
                over: 'tie',
                gaze: [at[i][0] * 0.8, 2.3, -1.2],
                without: /^(bow|horn|string|blade|drum)$/,
              },
            ]),
          ),
          d: { ...STANDS, x: 0.12, z: 1.35, yaw: AWAY + 0.25, do: 'stand', gaze: [0.2, 2.2, -1.2], talks: false },
          b: { id: 'boy', x: 1.25, z: 0.9, yaw: AWAY - 0.3, do: 'stand', over: 'point', talks: false },
        },
        build(s) {
          s.wind = 0;
          NINE(s, 0.1, -0.75, 0.82);
          s.h = all.map((_, i) => flow(s, 1, (j, v) => (s.a['f' + i].at('handL', v), v), { len: 0.5, w: 0, wide: 0.006 }));
          s.sfx('strand', 0.5);
        },
        run(s) {
          const k = Math.floor(s.u * 5);
          if (k !== s.n) s.sfx('strand', 0.5);
          s.n = k;
        },
        cam: {
          p: [
            [-2.0, 1.1, 5.4],
            [-0.9, 1.35, 5.0],
          ],
          t: [
            [-0.1, 1.6, 0],
            [0.05, 1.65, 0],
          ],
          ease: 'lin',
          fov: 36,
          fit: [0, 1.6, 0.2],
          w: 1.9,
          far: 9,
        },
      },
      {
        // the third head
        at: 0.4,
        set: 'waste',
        hide: ['tug_black', 'fires'],
        look: { ...DAWN, sky: ['#5a5a8a', '#d99a8c', '#ffe0a8'], ground: ['#7a4a36', '#5f3a30', '#92604a'], tufts: 0 },
        cast: { m: { id: 'mangas', x: 0, z: 0, yaw: -0.15, do: 'slump' } },
        build(s) {
          s.slow = 0.45;
          s.wind = 0;
          s.tug(1.5, -1.6);
          s.tug(-1.7, -2.0);
          s.sfx('wind', 0.7);
        },
        run(s) {
          s.wind = span(s.u, 0.1, 0.5);
          if (rnd() < 0.5 * s.wind) s.gust(-3, 1.2 + rnd() * 1.4, -0.5 + rnd(), { a: 0.4 });
        },
        on: [[0.55, (s) => (s.a.m.mood = 'blink')]],
        cam: { ...HEAD('m', 1, 0.15, 1.5), fov: [32, 27], hand: 0.15, w: 0.34 },
      },
      {
        at: 0.68,
        set: 'orkhon',
        hide: ['tug_white', 'falcon', 'pony'],
        look: { ...SUNSET, sun: [-0.3, 0.07, '#ffe3a0', 0.06], key: ['#ffc48a', 2.9], off: [-4, 4, 5] },
        cast: {
          g: { id: 'boy', x: 0, z: 0, y: 0.5, yaw: 0.35, do: 'sit', without: /^(hat|red)$/, over: 'down', mood: 'blink', talks: false },
        },
        build(s) {
          // the back of a cart, going home
          s.c = s.add(new Group());
          const put = (m, a, b, c) => (m.position.set(a, b, c), s.c.add(m), m);
          put(box(1.15, 0.07, 1.7, '#8a5a34'), 0, 0.5, -0.45);
          for (const q of [-0.56, 0.56]) put(box(0.05, 0.26, 1.7, '#a06a3c'), q, 0.64, -0.45);
          put(box(1.15, 0.3, 0.05, '#a06a3c'), 0, 0.66, -1.28);
          for (const q of [-0.36, 0.36]) put(box(0.07, 0.07, 1.7, '#7a4a2a'), q, 0.5, -2.05);
          s.r = [-0.7, 0.7].map((q) => {
            const w = new Group(),
              rim = new Mesh(new TorusGeometry(0.44, 0.045, 8, 26).rotateY(R), new MeshLambertMaterial({ color: '#6a4228' }));
            w.add(rim);
            for (let i = 0; i < 4; i++) {
              const p = box(0.04, 0.84, 0.05, '#8a5a34');
              p.rotation.x = (i * Math.PI) / 4;
              w.add(p);
            }
            return put(w, q, 0.47, -0.45);
          });
          s.p = s.prop('pony', 0, -3.3, 1, AWAY);
          s.wind = 0.8;
          s.sfx('wind', 0.4);
          s.stage.speed = 1.4;
        },
        run(s) {
          // the road runs out behind him
          const b = Math.abs(Math.sin(s.t * 5)) * 0.012 + Math.sin(s.t * 3.1) * 0.006;
          s.c.position.y = b;
          s.c.rotation.z = Math.sin(s.t * 2.3) * 0.012;
          s.a.g.py = 0.5 + b;
          s.r.forEach((w) => (w.rotation.x = -s.t * 1.6));
          s.p.position.y = Math.abs(Math.sin(s.t * 3)) * 0.03;
          s.a.g.poses.push([(a, t) => ({ hd: [16 + 7 * Math.sin(t * 1.5), 0, 6 * Math.sin(t * 1.1)] }), 1, 0]);
          if (rnd() < 0.5)
            s.smoke((rnd() < 0.5 ? -0.7 : 0.7) + rnd() * 0.1, 0.06, 0.1, {
              r: 0.85,
              g: 0.68,
              b: 0.5,
              a: 0.28,
              s: 0.14,
              gs: 0.006,
              vz: 0.02,
              life: 70,
            });
        },
        cam: {
          p: [
            [0.9, 1.05, 2.9],
            [1.0, 1.25, 4.1],
          ],
          t: [
            [0, 0.78, 0],
            [0, 0.76, -0.4],
          ],
          ease: 'lin',
          fov: 34,
          fit: [0, 0.98, 0],
          w: 0.85,
        },
        out: ['#fff3d8', 0.15],
      },
    ];
  },
  // Galsan, said {say}. The strands stopped moving. And outside in the dark somebody answered. Coming, he said.
  fin_name_0: (x) => [
    {
      set: 'home',
      look: { ...HOME_NIGHT, lampAt: [-0.55, 0.85, 1.75], lamp: 2.4 },
      in: ['#0d0710', 0.15],
      cast: { me: guest(x, { x: 0.35, z: 0.9, yaw: -0.25, do: 'stand', gaze: [-0.8, 1.35, 2.2], wind: 2 }) },
      build(s) {
        s.f = flow(s, 5, (i, v) => v.set(-1.1 + i * 0.12, 1.0 + i * 0.16, 1.2 - i * 0.12), {
          len: 1.0,
          w: 0.95,
          dir: [0.95, 0.1, -0.1],
          wide: 0.005,
        });
        s.sfx('wind', 0.9);
      },
      run: (s) => indoors(s, 1.2),
      on: [
        [0.3, (s) => (s.a.me.mood = 'talk')],
        [0.7, (s) => (s.a.me.mood = null)],
      ],
      cam: {
        p: [
          [-0.35, (x.me === 'salkhi' ? 1.1 : x.y) - 0.1, 2.6],
          [-0.2, (x.me === 'salkhi' ? 1.1 : x.y) - 0.06, 2.35],
        ],
        t: [0.3, (x.me === 'salkhi' ? 1.1 : x.y) - 0.06, 0.9],
        fov: 32,
        fit: 'me',
        w: 0.4,
      },
    },
    {
      // from one breath to the next, nothing moves
      at: 0.2,
      set: 'home',
      look: { ...HOME_NIGHT, lampAt: [0.1, 0.6, 1.0] },
      cast: { d: { ...STANDS, x: -0.3, z: 0.6, yaw: 0.25, do: 'stand', over: 'offer', gaze: [0.3, 1.0, 1.6], talks: false } },
      build(s) {
        s.w = wrists(s, { len: 0.75, w: 0.9, dir: [0.8, 0.4, 0.2], wide: 0.0055 });
      },
      run(s) {
        const k = 1 - span(s.u, 0.28, 0.5);
        s.w.w = 0.9 * k;
        if (k > 0.3) indoors(s, k);
      },
      on: [
        [0.3, (s) => (s.cine.snd.music(null), s.sfx('strand', 0.8))],
        [0.72, (s) => s.gaze('d', [1.4, 1.35, 3.0])],
      ],
      cam: {
        p: [
          [0.35, 1.2, 2.7],
          [0.25, 1.22, 2.35],
        ],
        t: [
          [-0.18, 1.2, 0.6],
          [-0.2, 1.24, 0.6],
        ],
        fov: 34,
        fit: [-0.22, 1.12, 0.7],
        w: 0.6,
      },
    },
    {
      // the door, and the dark in it
      at: 0.46,
      set: 'home',
      look: { ...HOME_NIGHT, lamp: 3, lampAt: [0, 0.6, 0.4] },
      cast: { d: { ...STANDS, x: 0.62, z: 1.0, yaw: 0.5, do: 'stand', gaze: [0, 1.3, 3.4], talks: false } },
      build(s) {
        door(s, { x: -0.1 });
      },
      cam: {
        p: [
          [0.35, 1.35, -0.9],
          [0.22, 1.32, -0.35],
        ],
        t: [
          [0.06, 1.18, 2.8],
          [0.04, 1.18, 2.8],
        ],
        ease: 'lin',
        fov: 38,
        fit: [0.1, 1.05, 2.4],
        w: 0.7,
      },
    },
    {
      at: 0.8,
      set: 'home',
      look: { ...HOME_NIGHT, lampAt: [0.5, 0.7, 1.3] },
      cast: { d: { ...STANDS, x: 0, z: 0.9, yaw: 0.35, do: 'stand', over: clasp, gaze: [0.5, 1.35, 3.4], talks: false } },
      build: (s) => wrists(s, { len: 0.5, w: 0 }),
      on: [[0.55, (s) => (s.a.d.mood = 'talk')]],
      cam: {
        p: [
          [0.35, 1.3, 2.4],
          [0.28, 1.31, 2.2],
        ],
        t: [0.02, 1.37, 0.9],
        ease: 'lin',
        fov: 26,
        fit: 'd',
        w: 0.32,
      },
    },
  ],
  // He stood in my door in bare feet. I gave him his boots. They still fitted. We did not say anything clever.
  // In the morning the wind came down the hill like a dog that knows the way.
  fin_name_1: () => {
    const night = { ...HOME_NIGHT, lampAt: [0.1, 0.8, 1.1], lamp: 2.4 };
    return [
      {
        set: 'home',
        look: night,
        in: ['#0d0710', 0.2],
        cast: { g: { ...OLD, without: /^(bone|tea|scarf|gold|boot|sole)$/, x: 0, z: 2.35, yaw: AWAY, do: 'stand', gaze: [0.1, 1.2, 0] } },
        build(s) {
          door(s);
          barefoot(s);
        },
        cam: {
          // from his feet to his face
          p: (k, o) => o.set(-0.4, 0.35 + 1.1 * span(k, 0.2, 0.66), 0.18),
          t: (k, o) => o.set(0.02, 0.16 + 1.38 * span(k, 0.2, 0.66), 2.33),
          ease: 'lin',
          fov: 34,
          fit: (s) => [0, 0.2 + 1.35 * span(s.u, 0.2, 0.66), 2.35],
          w: 0.5,
        },
      },
      {
        at: 0.22,
        set: 'home',
        look: night,
        cast: {
          g: {
            ...OLD,
            without: /^(bone|tea|scarf|gold|boot|sole)$/,
            x: 0.42,
            z: 0.95,
            yaw: L + 0.35,
            do: 'stand',
            over: 'down',
            gaze: [-0.3, 0.3, 1.1],
          },
          d: { ...STANDS, x: -0.5, z: 0.85, yaw: R - 0.35, do: 'kneel', over: 'reach', gaze: [0.2, 0.1, 1.05], talks: false },
        },
        build(s) {
          barefoot(s);
          s.b = s.make('boots', -0.16, 0.02, 1.12, 0.3, 0.86);
        },
        run(s) {
          s.b.position.x = -0.16 + 0.2 * span(s.u, 0.15, 0.5);
        },
        cam: {
          p: [
            [-0.1, 0.95, 2.72],
            [0.0, 0.85, 2.62],
          ],
          t: [
            [0.0, 0.52, 0.9],
            [0.02, 0.4, 0.95],
          ],
          ease: 'io',
          fov: 48,
          fit: [0.02, 0.62, 0.95],
          w: 0.72,
        },
      },
      {
        // two bowls, and neither of them is empty
        at: 0.42,
        set: 'home',
        look: { ...night, lampAt: [0, 0.8, 1.9], lamp: 2.2 },
        cast: {
          g: { ...OLD, x: near(0.84), z: 0.7, yaw: L + 0.6, do: 'sit', gaze: [0.2, 0.35, 1.0] },
          d: { ...STANDS, x: near(-0.84), z: 0.7, yaw: R - 0.6, do: 'sit', gaze: 'g', talks: false },
        },
        build(s) {
          s.b = table(s, 0, 1.0, [1, 1]);
          s.sfx('fire', 0.15);
        },
        run: (s) => s.b.forEach((b) => steam(s, b, 0.35)),
        on: [
          [0.45, (s) => s.gaze('g', 'd')],
          [0.7, (s) => s.gaze('d', [-0.1, 0.35, 1.0])],
        ],
        cam: {
          p: [
            [0, 1.0, 2.75],
            [0, 0.92, 2.6],
          ],
          t: [0, 0.68, 0.7],
          ease: 'lin',
          fov: 40,
          fit: [0, 0.7, 0.8],
          w: 1.0,
        },
        out: ['#ffe9c8', 0.16],
      },
      {
        at: 0.66,
        set: 'orkhon',
        hide: ['tug_white', 'falcon', 'ger'],
        look: { ...DAWN, speed: 1.6 },
        in: ['#ffe9c8', 0.25],
        music: 'title',
        cast: {
          g: { ...OLD, x: 1.0, z: -0.9, yaw: -0.35, do: 'stand', gaze: [-1.6, 1.0, 2] },
          d: { ...STANDS, x: 0.3, z: -0.75, yaw: -0.25, do: 'stand', gaze: [-1.6, 0.8, 2], talks: false },
        },
        build(s) {
          s.add(mound('#6f7d56', 9, 2.4, 4), -5, -0.2, -8.5);
          s.prop('ger', 1.9, -3.7, 0.95, -0.15);
          s.wind = 0;
          s.sfx('wind', 0.9);
          s.sfx('neigh', 0.25, 0.6, 1.2);
          s.d = new Vector3();
        },
        run(s) {
          // down the hill in loops, a look back, then once round their feet
          const k = span(s.u, 0, 0.72),
            a = s.t * 2.1,
            r = k > 0.98 ? 0.75 : 0;
          s.d.set(
            r ? 0.65 + Math.cos(a) * r : -5.5 + 6.0 * k + Math.sin(k * 9) * 0.8,
            r ? 0.2 : 2.0 * (1 - k) ** 1.6 + 0.25,
            r ? -0.6 + Math.sin(a) * r : -8 + 7.2 * k + Math.cos(k * 8) * 0.6,
          );
          const p = s.o || s.d.clone();
          for (let i = 0; i < 3; i++)
            s.spark(s.d.x + (rnd() - 0.5) * 0.4, s.d.y + rnd() * 0.35, s.d.z + (rnd() - 0.5) * 0.3, {
              k: 1,
              vx: (s.d.x - p.x) * 0.7,
              vy: (s.d.y - p.y) * 0.5,
              vz: (s.d.z - p.z) * 0.7,
              s: 0.03,
              st: 55,
              life: 30,
              r: 1,
              gc: 0.96,
              b: 0.8,
              a: 0.7,
            });
          s.o = s.d.clone();
          if (r && !s.w) ((s.w = 1), s.gaze('g', [0.6, 0.2, 0]), s.gaze('d', [0.6, 0.2, 0]));
          s.a.g.wind = s.a.d.wind = r ? 1.6 : 0.2;
          if (rnd() < 0.2) s.gust(-6 + rnd() * 7, 0.4 + rnd() * 2, -5 + rnd() * 4, { a: 0.3 });
        },
        cam: {
          p: [
            [1.4, 1.2, 4.6],
            [1.0, 1.15, 3.7],
          ],
          t: [
            [-0.6, 1.3, -3],
            [0.35, 1.05, -1],
          ],
          ease: 'io',
          fov: [40, 36],
          fit: [0.55, 1.1, -0.8],
          w: 1.0,
        },
        out: ['#fff3d8', 0.1],
      },
    ];
  },
  /** an old woman brought him tea: the fifth tale, which opens only when the story has been told to the end */
  tea: () => [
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
  /** the red waste, with nobody in it but whoever is walking there: it breathes in, and you take two steps */
  red: (x) => [
    {
      set: 'waste',
      hide: ['tug_black'],
      look: { reach: 7 },
      cast: {
        me: who(x, {
          as: 'dark',
          x: 0.4,
          z: 1.2,
          yaw: AWAY,
          do: 'walk',
          path: {
            p: [
              [0.5, 1.6],
              [0.1, -1.2],
            ],
          },
        }),
      },
      build: (s) => s.sfx('wind', 0.5),
      run(s) {
        // in, and out
        s.stage.key.intensity = 1.6 + 0.5 * Math.sin(s.u * 12.6);
        if (Math.cos(s.u * 12.6) < 0 && rnd() < 0.5)
          s.smoke(-3 + rnd() * 6, 0.05, -4 + rnd() * 4, { r: 0.75, g: 0.32, b: 0.24, a: 0.3, s: 0.25, gs: 0.006, life: 70 });
      },
      cam: {
        p: [
          [-1.2, 0.6, 6.4],
          [-0.8, 0.85, 5.4],
        ],
        t: [
          [0.2, 1.3, -3],
          [0.1, 1.3, -3],
        ],
        fov: 36,
        fit: [0.2, 1.2, -1],
        w: 1.4,
      },
    },
  ],
  /** I gave him his boots: only the older tales still tell it out here in the red waste */
  boots: () => [
    {
      set: 'waste',
      hide: ['tug_black', 'fires'],
      look: { hemi: ['#f0a888', '#5a3448', 1.6], tufts: 0 },
      cast: {
        g: { ...OLD, x: 0.55, z: -0.05, yaw: L + 0.3, do: 'stand', over: 'offer', gaze: 'd' },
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
  ],
  // The banner is not mine. It never was. Look how many horses are in it. (The first real wind of the game.)
  fin_last: (x) => {
    const day = { ...SUMMER, sun: [0.3, 0.24, '#fff3cf', 0.05], speed: 2 },
      crowd = [x.me, ...others(x)].filter((c) => c !== 'salkhi').slice(0, 4);
    return [
      {
        set: 'orkhon',
        hide: ['tug_white', 'falcon', 'ger', 'pony'],
        look: day,
        in: ['#fff3d8', 0.3],
        music: 'title',
        cast: { k: { ...KHAAN, x: -0.12, z: 0, yaw: 0.2, do: 'talk', tt: 10, wind: 0, gaze: 'cam' } },
        build(s) {
          s.wind = 0;
          NINE(s, 0.55, -0.6, 1.6);
          s.sfx('wind', 1);
        },
        run(s) {
          // it reaches the hair first, and then, for the first time, him
          s.wind = span(s.u, 0.1, 0.5);
          s.a.k.wind = 2.4 * span(s.u, 0.35, 0.7);
          if (rnd() < 0.7 * s.wind) s.gust(-6 + rnd() * 7, 0.4 + rnd() * 3, -1.5 + rnd() * 2.6, { a: 0.4 });
        },
        on: [[0.55, (s) => s.gaze('k', [0.9, 3.0, -0.4])]],
        cam: {
          p: [
            [0.55, 1.5, 3.4],
            [0.45, 1.35, 3.9],
          ],
          t: [
            [0.08, 1.55, 0],
            [0.15, 1.75, 0],
          ],
          ease: 'io',
          fov: 32,
          fit: [0.1, 1.65, 0],
          w: 0.6,
        },
      },
      {
        at: 0.46,
        set: 'orkhon',
        hide: ['tug_white', 'falcon', 'ger', 'pony'],
        look: day,
        cast: {
          ...Object.fromEntries(
            crowd.map((id, i) => [
              'f' + i,
              {
                id,
                x: [-2.5, -1.4, 1.65, 2.7][i],
                z: [0.4, 0.75, 0.75, 0.35][i],
                yaw: [0.5, 0.25, -0.25, -0.5][i],
                do: 'idle',
                tt: i * 37,
                gaze: [0, 2.6, -0.5],
              },
            ]),
          ),
          d: { ...STANDS, x: 0.62, z: 1.0, yaw: -0.1, do: 'stand', gaze: [0, 2.6, -0.5], talks: false },
          h: { id: 'salkhi', x: -4.4, z: -0.9, yaw: 0.75, do: 'idle' },
        },
        build(s) {
          s.wind = 1;
          NINE(s, 0, -1.0, 1.35);
          people(s, [
            [-3.6, -0.9, 0.4, 0],
            [-2.0, -0.5, 0.2, 1],
            [2.15, -0.5, -0.2, 3],
            [3.5, -0.6, -0.4, 2],
            [4.4, -0.1, -0.5, 4],
          ]);
          // every horse that gave a hair
          s.m = Array.from({ length: 9 }, (_, i) => {
            const o = s.prop('mount', 0, -5.5 - (i % 3) * 1.6, 1.15, L, { spirit: '#e8f4ff', noShadow: 1 });
            o.userData.o = i;
            return o;
          });
          s.prop('pony', 5.8, -2.6, 1, -0.9);
          s.prop('pony', -6.2, -3.0, 1, 0.8);
          s.sfx('hoof', 0.7);
          s.sfx('neigh', 0.5, 0.4, 0.5);
        },
        run(s) {
          s.m.forEach((o, i) => {
            const q = s.t * 5.2 - 9 + ((i * 2.35) % 12);
            o.position.x = q;
            o.position.y = 1.35 + (i % 3) * 0.55 + Math.sin(s.t * 9 + i * 2) * 0.12;
            o.rotation.z = Math.sin(s.t * 9 + i * 2) * 0.05;
          });
          if (rnd() < 0.8) s.gust(-7 + rnd() * 7, 0.4 + rnd() * 3.4, -2 + rnd() * 3.6, { a: 0.4 });
        },
        cam: {
          p: [
            [0.5, 0.85, 5.4],
            [0.0, 1.75, 7.6],
          ],
          t: [
            [0, 2.1, -1.5],
            [0, 2.0, -1.5],
          ],
          ease: 'out',
          fov: [38, 42],
          fit: [0, 1.95, -0.4],
          w: 2.4,
          far: 10.5,
        },
      },
      {
        // and nobody is standing under it
        at: 0.85,
        set: 'orkhon',
        hide: ['tug_white', 'falcon', 'ger', 'pony'],
        look: day,
        build(s) {
          s.wind = 1;
          NINE(s, 0.55, -0.6, 1.6);
          s.h = flow(s, 3, (i, v) => v.set(-0.12 + i * 0.05 + 0.9 * s.u + s.t * 0.5, 0.4 + i * 0.3 + s.t * 0.5, 0), {
            len: 0.4,
            w: 0.9,
            dir: [0.9, 0.4, 0],
          });
        },
        run(s) {
          if (rnd() < 0.7) s.gust(-6 + rnd() * 7, 0.4 + rnd() * 3, -1.5 + rnd() * 2.6, { a: 0.4 });
        },
        cam: {
          p: [
            [0.45, 1.35, 3.9],
            [0.45, 1.35, 4.0],
          ],
          t: [0.15, 1.75, 0],
          ease: 'lin',
          fov: 32,
          fit: [0.1, 1.65, 0],
          w: 0.6,
        },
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
  // draft: she puts the pole back, ties the hair to it, and takes her hand away
  end_suren: () => [
    {
      set: 'altai',
      hide: 'all',
      look: { mt: '#dfeaf2', tufts: 0 },
      cast: { me: { id: 'suren', x: -0.42, z: 0.1, yaw: 1.3, do: 'stand', over: 'tie', gaze: [0.4, 1.8, 0.3], without: /^blade$/ } },
      build(s) {
        s.wind = 0;
        s.tug(0.2, 0, { k: 0.86, ry: 0.4 });
        s.tug(-2.2, -2.4);
        s.tug(2.5, -2.4);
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
      at: 0.55,
      set: 'altai',
      look: { ...DAWN, ground: ['#d8d6da', '#bfc4d0', '#cbc6c4'], tufts: 0, speed: 0.6 },
      hide: 'all',
      cast: { me: { id: 'suren', x: -0.75, z: 0.35, yaw: 0.9, do: 'stand', gaze: [0.1, 2.4, -0.3], without: /^blade$/ } },
      build(s) {
        s.wind = 0;
        for (const [a, b] of [
          [0.15, -0.35],
          [-1.9, -1.8],
          [1.6, -1.9],
          [3.3, -3],
          [-3.6, -3],
        ])
          s.tug(a, b, { ry: a });
      },
      run(s) {
        s.wind = span(s.u, 0.2, 0.6) * 0.7;
      },
      on: [[0.2, (s) => s.sfx('wind', 0.6)]],
      cam: {
        p: [
          [0.9, 1.2, 3.4],
          [1.3, 1.9, 6.4],
        ],
        t: [
          [-0.3, 1.5, 0],
          [-0.1, 1.55, -0.6],
        ],
        fov: 36,
        fit: [-0.3, 1.5, 0],
        w: 0.9,
      },
    },
  ],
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
const KIT = {
  ...{ who, foe, others, people, STANDS, KHAAN, OLD, CAM, AWAY, R, L, DAWN, NIGHT, FLAT, SUNSET, HOME_NIGHT, NINE, HEAD, FACE },
  ...{ flow, door, barefoot, steam, ring, box, knock },
};
Object.assign(SCENES, surenScenes(KIT), erkhemScenes(KIT), zairanScenes(KIT));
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
  night_5_0: ['tea', 0],
  night_5_1: ['story_tomor', 2],
  night_6_0: ['story_tselmeg', 0],
  night_6_1: ['saga_6_0', 1],
  night_7_0: ['prologue_2', 0],
  night_7_1: ['prologue_2', 2],
  night_8_0: ['red', 0],
  night_8_1: ['saga_8_1', 0],
  night_9_0: ['saga_9_k2', 3],
  night_9_1: ['boots', 0],
};
const tale = (id, x) => {
  const [from, i] = TALE[id],
    n = x.n || 0;
  return [
    { ...seat(n), in: ['#0d0710', 0.2] },
    { ...lit(SCENES[from](x), ofLine(from))[i], at: 0.32, in: null, out: null, music: undefined },
    { ...seat(n + 1, { d: { do: n % 2 ? 'sip' : 'talk' } }), at: 0.74 },
  ];
};
const ID = (id) => id.replace(/--.*/, '');
export function scene(id, x) {
  x = { ...x, y: FACE[x.me] || 1.6, k: x.me === 'salkhi' ? 1.35 : x.me === 'mangas' ? 1.2 : 1, oy: FACE[x.op] || 1.6 };
  id = ID(id);
  const w = ofLine(id) || (/^home_/.test(id) ? x : null); // the night that this line belongs to
  return lit(SCENES[id] ? SCENES[id](x) : TALE[id] ? tale(id, x) : [seat(x.n || 0)], w && { ...w, poles: 0 });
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
/** the dust that the Mangas brings with it, no lighter than the hour is */
const dust = (x, [near, far] = [2.5, 13]) => {
  const dark = /night|late|ice|cold/.test(x.time || '') || x.stage === 'khuvsgul';
  if (x.stage !== 'waste') return ((c) => ({ fog: [c, near, far], mt: c, cloud: [c, 0] }))(dark ? '#3a3444' : '#8a6a5a');
  if (!dark) return { ...DUST, fog: [DUST.fog[0], near, far] };
  return { ...DUST, fog: ['#6b3024', near, far], mt: '#7a3a2c', sky: ['#2a0e12', '#5a2620', '#8a4028'], cloud: ['#6b3024', 0], sun: [-0.2, 0.32, '#e8764a', 0.05] };
};
// d is the way they face: 1 to the right, -1 to the left
const ENTER = {
  khuder: (x, a) => ({
    set: x.stage,
    cast: { a: { ...a, x: 0, z: 0, yaw: 0.5, do: 'win', tt: 6, rate: 1 } },
    build(s) {
      s.stage.cheer = 3;
      s.sfx('cheer', 0.6);
      s.sfx('hey_khuder', 0.7, 0, 0.3);
    },
    run(s) {
      s.yaw('a', 0.5 + s.u, 0.05);
    },
    cam: {
      p: [
        [-1.6, 0.3, 2.6],
        [0.9, 0.45, 3.0],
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
  // his back, and the drum. Nobody has said anything. Then his head comes round, further than it should
  zairan: (x, a, d) => ({
    set: x.stage,
    cast: { a: { ...a, x: 0, z: 0, yaw: R * d, do: 'intro', tt: 8, rate: 0.62, pf: d, turn: 0, gaze: null } },
    build(s) {
      s.sfx('hush', 0.8);
      s.wind = 0;
      s.stage.speed = 0.12;
    },
    run(s) {
      // the head snaps round at frame 40 of that clip
      if (s.a.a.tt >= 36 && !s.hit) {
        s.hit = 1;
        s.sfx('hollow', 0.8);
      }
    },
    cam: {
      p: [
        [0.35 * d, 1.35, 3.9],
        [0.1 * d, 1.6, 2.8],
      ],
      t: [
        [0, 1.25, 0],
        [0, 1.56, 0],
      ],
      ease: 'lin',
      fov: 34,
      fit: 'a',
      w: 0.6,
    },
  }),
  // one palm shuts on the other wrist, and then the hands are open
  erkhem: (x, a, d) => ({
    set: x.stage,
    cast: { a: { ...a, x: 0, z: 0, yaw: d * 0.6, do: 'win2', tt: 4, rate: 0.8 } },
    build(s) {
      s.sfx('silk', 0.7);
    },
    run(s) {
      // the hands come down on the thighs at frame 18 of that clip
      if (s.a.a.tt >= 18 && !s.hit) {
        s.hit = 1;
        s.sfx('caught', 1.1);
        s.sfx('hey_erkhem', 0.7, 0, 0.05);
        s.shake(0.04);
      }
    },
    cam: {
      p: [
        [1.5 * d, 0.55, 2.7],
        [0.8 * d, 0.95, 3.3],
      ],
      t: [
        [0, 1.25, 0],
        [0, 1.35, 0],
      ],
      fov: 36,
      hand: 0.3,
      fit: 'a',
      w: 0.95,
    },
  }),
  suren: (x, a, d) => ({
    set: x.stage,
    cast: { a: { ...a, x: 0, z: 0, yaw: d * 0.55, do: 'win2', tt: 4, rate: 0.85 } },
    build(s) {
      s.sfx('swing_pole', 0.6);
    },
    run(s) {
      // the butt goes into the ground at frame 25 of that clip
      if (s.a.a.tt >= 25 && !s.hit) {
        s.hit = 1;
        s.sfx('plant', 0.9);
        s.sfx('hairwind', 1, 0, 0.05);
        s.shake(0.06);
        s.fx.puff(s.a.a.at('butt').x, 0, 9, 0.05, 0.18);
      }
    },
    cam: {
      p: [
        [1.9 * d, 0.3, 2.4],
        [0.9 * d, 0.8, 3.1],
      ],
      t: [
        [0, 0.55, 0],
        [0, 1.45, 0],
      ],
      ease: 'out',
      fov: 36,
      fit: 'a',
      w: 0.75,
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
    look: dust(x),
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
/** Khüder and the Mangas: he walks up to it with open hands, as one walks up to an ox; and only then sees how many heads it has */
const palms = () => ({ aL: [-40, 0, -14], fL: [0, -34, 0], hL: [0, 0, 40], aR: [-40, 0, 14], fR: [0, 34, 0], hR: [0, 0, -40] });
const ox = (x, d, quiet) => {
  const m = { id: 'mangas', tint: x.tint };
  return [
    {
      at: quiet ? 0 : 0.2,
      set: x.stage,
      look: x.stage === 'waste' ? dust(x, [4, 20]) : undefined,
      hide: ['falcon'],
      cast: {
        a: {
          id: 'khuder',
          x: -2.4 * d,
          z: 0.35,
          yaw: R * d,
          do: 'walk',
          over: palms,
          gaze: [2.2 * d, 1.5, -0.9],
          path: {
            p: [
              [-2.5 * d, 0.5],
              [-0.35 * d, 0.1],
            ],
            u: [0, 0.86],
            ease: ease.out,
          },
        },
        m: { ...m, x: 1.85 * d, z: -1.5, yaw: -0.95 * d, do: 'idle', size: 1.25 },
      },
      run(s) {
        const f = Math.floor(s.a.a.gone / 0.75);
        if (f !== s.f && s.u < 0.86) s.sfx('step_grass', 0.6);
        s.f = f;
      },
      on: [[0.86, (s) => (s.act('a', 'stand'), s.over('a', palms))]],
      cam: {
        p: [
          [-0.7 * d, 1.35, 4.9],
          [-0.2 * d, 1.45, 4.3],
        ],
        t: [
          [-0.5 * d, 1.3, 0],
          [0.45 * d, 1.32, -0.4],
        ],
        fov: 36,
        hand: 0.3,
        fit: [0.3 * d, 1.45, -0.4],
        w: 1.35,
      },
    },
    {
      // the one in the middle, and then, at the edges of the picture, the other two
      at: quiet ? 0.58 : 0.66,
      set: x.stage,
      look: x.stage === 'waste' ? dust(x, [4, 20]) : undefined,
      hide: ['falcon', 'tug_black'],
      cast: { m: { ...m, x: 0, z: 0, yaw: 0.05, do: 'idle' } },
      build: (s) => s.sfx('wind', 0.4),
      cam: {
        p: (u, o, s) => (s.headOf('m', 0, o), o.set(o.x * 0.5 + 0.05, 1.5, o.z + 1.15 + 1.4 * u)),
        t: (u, o, s) => (s.headOf('m', 0, o), o.set(o.x * 0.5, o.y - 0.1 - 0.12 * u, o.z)),
        ease: 'push',
        fov: [25, 33],
        hand: 0.5,
        w: 0.5,
      },
    },
  ];
};
/** Süren and each of the others have pictures of their own: js/suren_scenes.js */
const MEETS = surenMeets({ ...KIT, ENTER });
/** something that keeps low in the grass: the shape of a wolf, darker than the evening, and two eyes. look(0) shuts them */
const thing = (s, x, z, k = 1, ry = 0) => {
    const g = s.add(new Group(), x, 0, z, ry, k),
      w = s.prop('wolf', 0, 0, 1, 0, { dark: '#0a0812', noShadow: 1, ink: 0.004 });
    g.add(w);
    return eyes(s, g, [0.06, 0.93, 0.86], 0.1);
  },
  /** two small lights on g at [half the distance, height, how far in front] */
  eyes = (s, g, [a, y, z], size) => {
    const L = [-a, a].map((q) => {
      const e = MAKE.glow('#ffd27a', size, 1);
      e.position.set(q, y, z);
      e.material.depthTest = false;
      g.add(e);
      return e;
    });
    g.look = (v) => L.forEach((e) => (e.scale.set(size, size * Math.max(0.05, v), 1), (e.material.opacity = v < 0.06 ? 0 : 1)));
    return g;
  },
  /** the light goes out of the day for a moment */
  DIM = { key: ['#a994c4', 1.0], hemi: ['#6f6488', '#241c38', 0.95] };
/** one face, and nothing in it moves */
const held = (id, x, way, o = {}) => ({
  set: x.stage,
  hide: ['falcon'],
  cast: { a: { id, x: 0, z: 0, yaw: 0.55 * way, do: 'stand', gaze: [2 * way, FACE[id] - 0.05, 1.8], mood: 'rest', talks: false, ...o.a } },
  build: (s) => ((s.stage.speed = 0.2), (s.a.a.bl = 1e4), o.build?.(s)),
  cam: {
    p: [
      [0.3 * way, FACE[id] - 0.22, 1.7],
      [0.27 * way, FACE[id] - 0.2, 1.5],
    ],
    t: [0, FACE[id] - 0.06, 0],
    ease: 'lin',
    fov: 28,
    fit: 'a',
    w: 0.32,
  },
});
/** some lines of the others that need a picture of their own. Written with the second name on the right; flip() turns them round */
Object.assign(MEETS, {
  'khuder-nomin': {
    // You have time for one arrow. Use it. — I already have. Look down.
    nomin: (x, m) => {
      const boots = (s) => {
        s.r = s.prop('arrow', 0.02, 0.3, 1.3, 0);
        s.r.rotation.set(R - 0.14, 0, 0.1); // its head is in the ground
        s.r.position.y = 0.6;
      };
      return flip(m, [
        held('nomin', x, -1, { a: { talks: true, mood: null } }),
        {
          at: 0.46,
          set: x.stage,
          hide: ['falcon'],
          cast: { o: { id: 'khuder', x: 0, z: -0.05, yaw: 0.1, do: 'stand', gaze: [1.5, 1.6, 2], talks: false } },
          look: { tufts: 0 },
          build(s) {
            boots(s);
            s.sfx('pin', 1);
          },
          run: (s) => (s.r.rotation.z = 0.1 + Math.sin(s.t * 60) * 0.05 * Math.max(0, 1 - s.t * 2.2)),
          cam: {
            p: [
              [0.55, 0.5, 2.3],
              [0.48, 0.5, 2.1],
            ],
            t: [0.02, 0.3, 0.1],
            ease: 'lin',
            fov: 34,
            fit: [0, 0.4, 0.05],
            w: 0.42,
          },
        },
        {
          at: 0.76,
          set: x.stage,
          hide: ['falcon'],
          cast: { o: { id: 'khuder', x: 0, z: -0.05, yaw: 0.25, do: 'stand', gaze: [1.5, 1.6, 2], talks: false } },
          on: [
            [0.1, (s) => (s.gaze('o', null), s.over('o', 'down'))],
            [0.72, (s) => (s.over('o', 'down', 0), s.gaze('o', [1.6, 1.62, 2]))],
          ],
          cam: { p: [0.35, 0.95, 2.1], t: [0, 1.5, 0], fov: 32, fit: [0, 1.55, 0], w: 0.45 },
        },
      ]);
    },
  },
  'khuder-tselmeg': {
    // His brother was standing behind him. Only she could see it.
    d: (x, m) => {
      const him = (behind) => ({
        set: x.stage,
        hide: ['falcon', 'fans'],
        look: behind ? { key: ['#8fa2d8', 1.1] } : undefined,
        cast: {
          o: { id: 'khuder', x: 0, z: 0, yaw: 0.35, do: 'stand', gaze: [2, 1.5, 2.2], talks: false },
          ...(behind
            ? { b: { id: 'khuder', as: 'dark', dark: '#07060d', x: -0.6, z: -0.7, yaw: 0.35, do: 'stand', size: 1.2, talks: false } }
            : {}),
        },
        build(s) {
          s.stage.speed = 0.15;
          if (behind) (s.sfx('wrong', 0.8), (s.wind = 0));
        },
        cam: {
          p: [
            [0.75, 0.5, 3.4],
            [0.68, 0.52, 3.2],
          ],
          t: [-0.05, 1.3, 0],
          ease: 'lin',
          fov: 36,
          fit: [-0.08, 1.4, 0],
          w: 0.85,
        },
      });
      return flip(m, [him(0), { ...held('tselmeg', x, -1), at: 0.4 }, { ...him(1), at: 0.68 }]);
    },
  },
  'nomin-tselmeg': {
    // Neither of them blinked. Something in the grass did.
    d: (x, m) =>
      flip(m, [
        held('nomin', x, 1),
        { ...held('tselmeg', x, -1), at: 0.34 },
        {
          at: 0.66,
          set: x.stage,
          hide: ['falcon', 'fans', 'pony'],
          look: DIM,
          build(s) {
            s.stage.speed = 0.15;
            s.e = thing(s, 0.05, -3.4, 1, 0.12);
            s.e.position.y = -0.42; // not much more than ears and eyes
            s.sfx('wrong', 0.5);
          },
          run: (s) => s.e.look(1 - span(s.u, 0.45, 0.5) + span(s.u, 0.56, 0.62)),
          cam: {
            p: [
              [0.35, 0.42, 0.6],
              [0.3, 0.44, 0.1],
            ],
            t: [0.05, 0.4, -3.4],
            ease: 'lin',
            fov: 30,
            fit: [0.05, 0.55, -3.3],
            w: 0.5,
          },
        },
      ]),
    // They are not on you. They are on your bird.
    tselmeg: (x, m) =>
      flip(m, [
        held('tselmeg', x, -1, { a: { talks: true, mood: null } }),
        {
          at: 0.52,
          set: x.stage,
          hide: ['falcon', 'fans'],
          look: DIM,
          cast: {
            o: {
              id: 'nomin',
              x: -0.35,
              z: -0.1,
              yaw: 0.45,
              do: 'stand',
              gaze: [2, 1.5, 1.6],
              without: /^(bow|horn|string)$/,
              talks: false,
            },
          },
          build(s) {
            s.over('o', m > 0 ? 'up' : 'upR', 1, 1);
            s.f = s.falcon(1.0);
            s.f.flap = 0;
            s.f.fold = 1;
            // another one, black, that nobody whistled for
            s.e = s.falcon(0.72, '#05040a');
            s.e.flap = 0;
            s.e.fold = 1;
            eyes(s, s.e, [0.022, 0.05, 0.24], 0.06);
            s.sfx('wrong', 0.8);
            s.stage.speed = 0.15;
          },
          run(s) {
            const h = s.a.o.at(m > 0 ? 'handL' : 'handR');
            s.f.position.set(h.x, h.y + 0.12, h.z);
            s.f.rotation.set(-0.75, -0.9 * m, 0);
            s.e.position.set(h.x + 0.1 * m, h.y + 0.34, h.z - 0.14);
            s.e.rotation.set(-0.3, -0.35 * m, 0);
            s.e.look(1 - span(s.u, 0.5, 0.54) + span(s.u, 0.6, 0.65));
          },
          on: [[0.68, (s) => s.gaze('o', [0.4, 1.9, 0.3])]],
          cam: {
            p: [
              [0.65, 1.5, 2.7],
              [0.55, 1.55, 2.2],
            ],
            t: [0.22, 1.98, 0],
            ease: 'lin',
            fov: 34,
            fit: [0.15, 1.98, 0],
            w: 0.66,
          },
        },
      ]),
  },
  'tomor-tselmeg': {
    // You slept. It stepped over you.
    tselmeg: (x, m) =>
      flip(m, [
        held('tselmeg', x, -1, { a: { talks: true, mood: null } }),
        {
          at: 0.38,
          set: 'altai',
          hide: 'all',
          look: {
            ...NIGHT,
            aurora: 0,
            ground: ['#8aa4ae', '#76909a', '#94a9b2'],
            tufts: 0,
            key: ['#d2deff', 3.6],
            hemi: ['#34447c', '#10102a', 0.85],
            aim: [0, 0.4, -0.2],
            off: [-0.8, 3.0, -4.6],
          },
          cast: {
            t: { id: 'tomor', x: 0.1, z: -0.4, yaw: -0.15, do: 'sit', over: 'down', mood: 'blink', talks: false },
            // nothing to see of it but the shadow. The moon is behind it, and it is too long to belong to anybody
            h: {
              id: 'dolgor',
              without: /^(bone|tea|scarf|gold)$/,
              as: 'shade',
              x: -2.6,
              z: 1.7,
              yaw: R,
              do: 'walk',
              size: 1.75,
              talks: false,
              path: {
                p: [
                  [-3.0, -1.75],
                  [2.0, -1.95],
                ],
                u: [0, 1],
              },
            },
          },
          build(s) {
            s.wind = 0;
            s.stage.speed = 0.03;
            for (let i = 0; i < 5; i++) s.tug(-2.4 + i * 1.2, -2.2 - (i % 2) * 0.5, { ry: i });
          },
          on: [
            [0.2, (s) => s.sfx('step_snow', 0.5)],
            [0.5, (s) => s.sfx('step_snow', 0.7)],
            [0.8, (s) => s.sfx('step_snow', 0.4)],
          ],
          cam: {
            p: [
              [0.6, 1.75, 4.5],
              [0.5, 1.7, 4.2],
            ],
            t: [0.05, 0.4, 0],
            ease: 'lin',
            fov: 36,
            fit: [0.05, 0.72, -0.3],
            w: 0.95,
          },
        },
      ]),
  },
});
const { mirror: twins, ...his } = erkhemMeets({ ...KIT, ENTER, held, thing, DIM });
Object.assign(MEETS, his);
MEETS.mirror.erkhem = twins;
const { mirror: both, ...theirs } = zairanMeets({ ...KIT, held, DIM });
Object.assign(MEETS, theirs);
MEETS.mirror.zairan = both;
MEETS.mirror.line = {
  // Something behind you has just sat up. Do not turn round.
  tselmeg: (x) => [
    {
      set: x.stage,
      hide: ['falcon', 'fans', 'pony'],
      look: DIM,
      cast: {
        op: { id: 'tselmeg', tint: x.tint, x: 0.1, z: 0.35, yaw: -0.5, do: 'stand', gaze: [-1.8, 1.55, 1.8], talks: false },
        me: { id: 'tselmeg', x: -1.05, z: 1.35, yaw: AWAY - 0.75, do: 'stand', gaze: 'op', talks: true },
      },
      build(s) {
        s.stage.speed = 0.15;
        s.a.op.bl = 1e4;
        s.e = thing(s, 1.55, -1.5, 1.5, -0.45);
        s.e.look(0);
      },
      run(s) {
        // it lies in the grass, and then it does not
        const k = span(s.u, 0.36, 0.56);
        s.e.position.y = -1.15 * (1 - k);
        s.e.look(span(s.u, 0.5, 0.56));
        if (k > 0 && !s.n) ((s.n = 1), s.sfx('wrong', 0.9));
      },
      cam: {
        p: [
          [-0.35, 1.35, 3.9],
          [-0.2, 1.35, 3.5],
        ],
        t: [
          [0.3, 1.3, 0],
          [0.45, 1.25, -0.3],
        ],
        ease: 'lin',
        fov: 34,
        fit: [0.45, 1.3, -0.2],
        w: 0.95,
      },
    },
  ],
};
/** the empty ger of the smoke road: something that was sitting by the stove gets up, and the door has already shut behind you */
const guestless = (x, A, B) => [
  {
    set: x.stage,
    cast: { b: { ...B, x: 0.75, z: -1.1, yaw: 0.35, do: 'slump', gaze: null, talks: false } },
    build: (s) => s.sfx('fire', 0.2),
    on: [[0.5, (s) => (s.act('b', 'idle'), s.gaze('b', 'cam'), s.sfx('wrong', 0.6))]],
    cam: {
      p: [
        [-1.5, 0.8, 3.0],
        [-0.8, 1.1, 2.8],
      ],
      t: [
        [0.6, 0.9, -1.2],
        [0.7, 1.35, -1.1],
      ],
      fov: 36,
      hand: 0.4,
      fit: [0.75, 1.3, -1.0],
      w: 0.95,
    },
  },
  {
    at: 0.55,
    set: x.stage,
    cast: { a: { ...A, x: -0.6, z: 0.4, yaw: 0.75, do: A.id === 'salkhi' ? 'idle' : 'stand', gaze: [2.4, 1.6, -0.4], talks: false } },
    build: (s) => s.sfx('cloth', 0.6),
    cam: {
      p: [
        [0.9 * x.k, 1.0, 3.6 * x.k],
        [0.5 * x.k, 1.25, 2.9 * x.k],
      ],
      t: [-0.5, 1.35, 0.3],
      fov: 34,
      hand: 0.3,
      fit: 'a',
      w: 0.75 * x.k,
    },
  },
];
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
  if (x.stage === 'home') x = { ...x, stage: 'ger' }; // where they will fight, not where she tells it
  x = { ...x, k: x.me === 'salkhi' ? 1.35 : 1, ok: x.op === 'salkhi' ? 1.35 : 1 };
  const A = { id: x.me },
    B = { id: x.op, tint: x.tint },
    same = x.me === x.op,
    big = Math.max(x.k, x.ok),
    key = [`${x.me}-${x.op}`, `${x.op}-${x.me}`].find((k) => MEETS[k]),
    meet = same ? MEETS.mirror : MEETS[key],
    // those pictures are written with one of the two on the right: Süren, or the second name
    side0 = x.me === (/suren/.test(key) ? 'suren' : key?.split('-')[1]) ? -1 : 1;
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
  else if ((x.me === 'khuder' && x.op === 'mangas') || (x.me === 'mangas' && x.op === 'khuder'))
    arrive.push(...ox(x, x.me === 'khuder' ? 1 : -1, quiet));
  else if (x.stage === 'ger') arrive.push(...guestless(x, A, B));
  else if (x.fallen) arrive.push(...ninthNight(x, KIT));
  else if (!same && meet?.d && !quiet) arrive.push(...meet.d(x, side0).map((c) => ({ ...c, at: 0.17 + 0.83 * (c.at || 0) })));
  else arrive.push({ ...ENTER[x.op](x, B, -1), at: quiet ? 0 : 0.22 }, { ...ENTER[x.me](x, A, 1), at: quiet ? 0.52 : 0.62 });
  let n = 0;
  /** first over the shoulder of the one who listens, then low and close, from the other side */
  const speak = (side) => {
    const d = side ? -1 : 1,
      id = side ? x.op : x.me,
      wide = side ? x.ok : x.k,
      y = id === 'salkhi' ? 1.75 : FACE[id],
      X = -1.05 * d * (big > 1 ? 1.25 : 1),
      over = n++ === 0,
      own = (same && !side ? meet.line : meet)?.[CHARS[id].voice || id];
    if (own) return own(x, same ? 1 : side0);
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
      cast: {
        me: { ...A, x: -1.35, pf: 1, turn: 0, do: 'idle', tt: 94 },
        op: { ...B, x: 1.35, pf: -1, turn: 0, do: 'idle', tt: 94 },
        ...(x.fallen ? { m: { id: 'mangas', do: 'slump', talks: false, ...LIES } } : {}),
      },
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
  // Zairan darkens the place he comes to. That is the light in which the fight begins; it goes back by itself (Stage.ease)
  const veil = !x.story && /zairan/.test(x.me + x.op) ? veiled(x) : null;
  if (veil) face[0].look = veil;
  return { arrive: lit(arrive, x), speak: (side) => lit(speak(side), x), face: lit(face, x), veil };
}
