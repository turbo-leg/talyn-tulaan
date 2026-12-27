// The end of a match. The winner makes one move, the move has an accent, and on the accent time stops: the picture becomes a poster
// (js/poster.js) that stays until somebody presses a button. Then the results slide in over the same poster (js/outcome.js).
// To give a fighter their own: a clip `vic` in blender/vic.py and one entry in VIC. Without an entry they get BASE and the clip `win`.
import * as THREE from 'three';
import { toonify } from './toon.js';
import { isCue, shown } from './lines.js';
import { Poster, rng, brush, spatter, hammer, horns, cloud, trident, strands, beast, grain, poly, fit, word } from './poster.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z),
  RAD = Math.PI / 180,
  clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)),
  ease = (t) => ((t = clamp(t)), t * t * (3 - 2 * t)),
  _a = V(),
  _b = V(),
  _c = V(),
  _d = V(),
  _m = new THREE.Matrix4(),
  _q = new THREE.Quaternion();

// ---------- who does what
/* at     the frame of the accent
   turn   where they face: 0 along the line of the fight, 90 straight at us
   foe    where the fallen one lies, seen from the winner: [x, z]
   shots  [first frame, camera, camera at the end of the shot, how]: T what it looks at, A and E angle from the side and from below,
          w h the metres that must fit, fov, roll, sx sy how far the figure stands off the middle (parts of the picture)
   beats  [frame, sound, loudness, effect]
      end    what is heard on the accent
   act    [clip, frame] at a frame of the move, when it is put together from several clips; go: [x, z, y] where they are then
   live   called every frame; halt on the accent; gone when the poster is put away; keep: what else belongs to the figure

   look   how the figure is printed, back and front: what is drawn behind and before it */
export const VIC = {
  tomor: {
    at: 148,
    turn: 138,
    foe: [1.9, -1.4],
    wind: 2.4,
    shots: [
      [0, { T: [0.1, 0.92, 0], A: 16, E: -4, w: 2.3, h: 2.35 }, { A: 10, h: 2.1, T: [0, 0.95, 0] }],
      [52, { T: [-0.2, 1.36, 0], A: -22, E: 3, w: 1.35, h: 1.2 }, { T: [-0.12, 1.26, 0], A: -14, h: 1.08 }],
      [
        104,
        { T: [0.05, 1.0, 0], A: 2, E: -9, w: 1.7, h: 1.75, fov: 36, sx: 0.2, roll: 2, tall: { w: 1.25, ty: -0.015 } },
        { h: 1.62, roll: 5, tall: { w: 1.1 } },
      ],
    ],
    dim: (f) => 0.62 * ease((f - 96) / 44),
    beats: [
      [26, 'swing_blade', 1],
      [28, 'cloth', 0.6],
      [58, 'plates', 0.4],
      [93, 'scabbard', 0.7],
      [98, 'slide', 0.8],
    ],
    cut: [26, 33],
    end: [['sheathed', 1.2]],
    look: { ink: '#15100f', rim: '#fff3d2', light: [-0.8, 0.5], rimW: 0.011, hemiI: 0.42, front: 1.7, keyI: 3.6 },
    pal: { A: '#dd9a1f', A2: '#c98312', B: '#17110f', C: '#b0201f', P: '#fbf1da' },
    draw: tomorBack,
    fore: tomorFore,
  },
  khuder: {
    at: 114,
    turn: (f) => -90 + 180 * ease((f - 44) / 20),
    go: (f) => [0, 0.9 - 1.0 * Math.min(1, f / 42)],
    foe: [-1.75, -1.1],
    wind: 0.4,
    shots: [
      [0, { T: [0, 1.15, 0], A: 14, E: -4, w: 2.0, h: 2.3 }, { h: 2.0, A: 8 }],
      [58, { T: [0, 1.25, 0], A: -16, E: -8, w: 2.6, h: 2.1, fov: 40 }, { A: -9, h: 2.0 }],
      [
        96,
        { T: [0, 1.24, 0], A: 5, E: -21, w: 2.1, h: 1.95, fov: 58, sx: 0.09, roll: -4, tall: { w: 1.9, ty: 0.03 } },
        { h: 1.75, roll: -7 },
        'in',
      ],
    ],
    dim: (f) => 0.5 * ease((f - 80) / 26),
    beats: [...[10, 29].map((f) => [f, 'step_heavy', 0.7, 'puff']), [60, 'cloth', 0.8], [70, 'swing_h', 0.7], [92, 'cloth', 0.6]],
    face: (f) => (f > 100 ? 'shout' : null),
    end: [
      ['stamp', 1.2],
      ['hey_khuder', 1, 0.02],
    ],
    halt(v) {
      const B = v.view.brute;
      B.crater(v.r.x, 1.7, 16);
      B.clods(v.r.x, 40, 0, 1.7, 1.6);
      const no = () => {
        // none of them flies through the words
        for (const q of v.view.fx.rocks) if (q.life > 0 && _a.set(q.x, q.y, q.z).project(v.view.cam).x < 0.05 && _a.y < -0.1) q.life = 0;
      };
      for (let i = 0; i < 9; i++) v.view.fx.stones(); // the stones are in the air when time stops
      no();
      v.hang(9);
      no();
      v.view.fx.stones();
    },
    keep: (v) => [v.view.fx.rock],
    look: { ink: '#170c10', rim: '#ffe9c0', light: [0.75, 0.65], rimW: 0.011, hemiI: 0.45, front: 1.8, keyI: 3.6 },
    pal: { A: '#c92a26', A2: '#a81d1e', B: '#170c10', C: '#1f62b4', P: '#fbf1da', T: '#eda53f' },
    draw: khuderBack,
    fore: khuderFore,
  },
  nomin: {
    at: 140,
    turn: 22,
    go: (f) => [-0.55 + 0.55 * Math.min(1, f / 32), 0],
    foe: [-1.3, -0.3],
    wind: 1.1,
    shots: [
      [0, { T: [-0.1, 1.05, 0], A: 20, E: -3, w: 2.1, h: 2.3 }, { A: 12, h: 2.05 }],
      [48, { T: [0.02, 1.75, 0], A: -28, E: -16, w: 1.5, h: 1.6 }, { T: [0.02, 1.85, 0], h: 1.5 }],
      [76, { T: [0.12, 1.4, 0], A: 26, E: 1, w: 1.7, h: 1.6 }, { A: 18, h: 1.5 }],
      [118, { T: [0.02, 1.06, 0], A: 4, E: -5, w: 1.8, h: 2.05, sx: 0.18, roll: -2, tall: { w: 1.5, ty: 0.02 } }, { h: 1.86, roll: -4 }],
    ],
    beats: [
      [6, 'step_grass', 0.7],
      [24, 'step_grass', 0.7],
      [46, 'bow_draw', 1],
      [64, 'bow', 1.1],
      [86, 'falcon', 0.8],
      [94, 'wings', 1],
      [106, 'cloth', 0.6],
      [131, 'whistle', 0.8],
    ],
    end: [['arrowfall', 1.2]],
    live: fallingArrow,
    halt: (v) => v.view.fx.puff(v.shaft.position.x, 0, 7, 0.04, 0.12),

    gone: (v) => (v.shaft.removeFromParent(), (v.shaft = null)),
    look: { ink: '#0c1a30', rim: '#fff6dc', light: [-0.6, 0.7], rimW: 0.01, hemiI: 0.5, front: 2, keyI: 3.6, foe: 0 },
    pal: { A: '#1295b4', A2: '#0c7d9b', B: '#0c1a30', C: '#ee7d23', P: '#fbf3df', T: '#ee9a4b' },
    draw: nominBack,
    fore: nominFore,
  },
  tselmeg: {
    at: 108,
    turn: (f) => 180 - 172 * ease((f - 50) / 38),
    foe: [-1.6, 0.9],
    wind: 0.5,
    shots: [
      [0, { T: [0, 1.25, 0], A: 8, E: -5, w: 2.0, h: 2.5 }, { h: 2.2, A: 4 }],
      [48, { T: [0, 1.8, 0], A: -8, E: -12, w: 3.0, h: 3.3, fov: 42 }, { h: 3.0, T: [0, 1.7, 0] }],
      [92, { T: [0.02, 1.3, 0], A: 2, E: -8, w: 1.7, h: 2.1, fov: 34, sx: 0.23, roll: 2, tall: { w: 1.4 } }, { h: 1.86, roll: 3 }],
    ],
    dim: (f) => 0.88 * ease((f - 6) / 40),
    beats: [
      [16, 'jingle', 0.5],
      [40, 'wrong', 0.9],
      [70, 'jingle', 0.6],
      [92, 'cloth', 0.5],
    ],
    end: [['onebeat', 1.25]],
    live: shadows,
    gone: (v) => (v.crowd?.forEach((m) => (m.removeFromParent(), m.material.map.dispose(), m.material.dispose())), (v.crowd = null)),
    look: { ink: '#100824', rim: '#c9f1ff', light: [-0.5, 0.75], rimW: 0.01, hemiI: 0.5, front: 1.8, keyI: 3.5, key: '#e6e0ff' },
    pal: { A: '#6335c4', A2: '#4f27a3', B: '#100824', C: '#35b8dc', P: '#f4efe4', T: '#8fd8ee' },
    draw: tselmegBack,
    fore: tselmegFore,
  },
  salkhi: {
    at: 138,
    turn: 0,
    act: (f) => (f < 60 ? ['gallop', f < 16 ? 0.038 * f * f : 9.7 + 1.25 * (f - 16)] : f < 90 ? ['vic', 0] : ['vic', f - 90]),
    go: (f) =>
      f < 60
        ? [0.4 + 0.004 * f * f, -0.3]
        : f < 90
          ? [-1.6 + 1.6 * ((f - 60) / 30), 5.2 - 5.2 * ((f - 60) / 30), 2.6 * (1 - ((f - 60) / 30) ** 2)]
          : [0, 0],
    foe: [-1.9, -1.2],
    wind: (f) => (f > 104 ? 3 : 1),
    shots: [
      [0, { T: [0.6, 1.05, 0], A: 0, E: -3, w: 3.4, h: 2.7 }, { T: [1.3, 1.05, 0] }],
      [40, { T: [0.2, 1.15, 0], A: 0, E: -6, w: 2.8, h: 2.6 }, { h: 2.4 }],
      [98, { T: [0.1, 1.42, 0], A: 4, E: -14, w: 2.5, h: 2.5, fov: 42, sx: 0.15, roll: 2, tall: { w: 2 } }, { h: 2.2, roll: 4 }],
    ],
    beats: [
      ...[1, 10, 14, 18, 27, 30, 34, 38, 47, 50].map((f) => [f, 'hoof', 0.8, /^(1|14|27)$/.test(f) ? 'puff' : '']), // as each hoof lands
      [62, 'wind', 0.9],
      [90, 'trample', 0.9, 'dust'],
      [112, 'cloth', 0.6],
    ],
    end: [
      ['neigh', 1.2],
      ['onebeat', 0.8],
    ],
    live: rider,
    keep: (v) => (v.r.a.boy ? [v.r.a.boy.root] : []),
    look: { ink: '#2b0f12', rim: '#fff0c2', light: [0.55, 0.75], rimW: 0.012, hemiI: 0.5, front: 1.6, keyI: 3.6 },
    pal: { A: '#e07d22', A2: '#c4631a', B: '#2b0f12', C: '#b3261f', P: '#fcefd0', T: '#f09a45' },
    draw: salkhiBack,
    fore: salkhiFore,
  },
  mangas: {
    at: 116,
    turn: 12,
    foe: [-1.9, -1.3],
    wind: 0.2,
    shots: [
      [0, { T: [0, 1.22, 0], A: 0, E: 2, w: 1.5, h: 1.15 }, { h: 1.0, T: [0, 1.26, 0] }],
      [
        84,
        { T: [0, 1.62, 0], A: 0, E: -14, w: 1.5, h: 1.55, fov: 44, sx: 0.23, tall: { w: 1.35 } },
        { h: 1.3, T: [0, 1.52, 0], roll: 3 },
        'in',
      ],
    ],
    dim: () => 1,
    beats: [
      [18, 'hide', 0.4],
      [34, 'hey_mangas', 0.5],
      [56, 'hey_mangas', 0.6],
      [84, 'wrong', 0.8],
      [98, 'roar', 0.5],
    ],
    end: [['jaws', 1.3]],
    live: lids,
    gone: (v) => v.light(1),
    look: { ink: '#0b0608', rim: '#ff7a22', light: [0.35, 0.85], rimW: 0.007, hemiI: 0.16, front: 1.1, keyI: 2.4, line: '#0b0608' },
    pal: { A: '#f0560f', A2: '#cf3d08', B: '#0b0608', C: '#8e1408', P: '#ffe9c9', T: '#ff8a3d' },
    draw: mangasBack,
    fore: mangasFore,
  },
  dolgor: {
    at: 112,
    turn: 10,
    foe: [-1.5, -0.9],
    wind: 0,
    shots: [
      [0, { T: [0, 0.95, 0], A: 14, E: -2, w: 1.7, h: 1.9 }, { h: 1.65, A: 8 }],
      [58, { T: [-0.12, 1.02, 0], A: -10, E: 4, w: 1.2, h: 1.25 }, { h: 1.12 }],
      [96, { T: [0, 0.98, 0], A: 4, E: -6, w: 1.3, h: 1.45, sx: 0.18, roll: -2, tall: { w: 1.1 } }, { h: 1.36, roll: -3 }],
    ],
    dim: (f) => 0.6 * ease((f - 30) / 60),
    beats: [
      [16, 'cloth', 0.4],
      [62, 'pour', 0.9],
    ],
    end: [['lastdrop', 1.3]],
    name: ['Dolgor', 'Долгор'],
    live: libation,
    keep: (v) => [v.view.kit.ink, v.view.kit.hair],

    look: { ink: '#241210', rim: '#fff2d8', light: [-0.6, 0.6], rimW: 0.01, hemiI: 0.5, front: 1.8, keyI: 3.4 },
    pal: { A: '#d9c49a', A2: '#c5ab7b', B: '#241210', C: '#9c2a20', P: '#fbf3e2' },
    draw: dolgorBack,
  },
  erkhem: {
    at: 112,
    turn: 0,
    foe: [1.9, -1.4],
    wind: 1.6,
    shots: [
      [0, { T: [0.05, 1.42, 0], A: 14, E: 1, w: 1.2, h: 1.0 }, { h: 0.88, A: 8 }],
      [54, { T: [0.15, 0.98, 0], A: -8, E: -5, w: 2.4, h: 2.3 }, { h: 2.15, A: -2 }],
      [
        92,
        { T: [0, 1.12, 0], A: -8, E: 0, w: 1.7, h: 1.8, fov: 36, sx: 0.2, roll: 2, tall: { w: 1.3, ty: 0.0 } },
        { h: 1.62, roll: 4, tall: { w: 1.15 } },
        'in',
      ],
    ],
    dim: (f) => 0.6 * ease((f - 70) / 36),
    beats: [
      [36, 'rope', 0.8],
      [62, 'silk', 0.6],
      [76, 'step_heavy', 0.5, 'puff'],
      [90, 'step_heavy', 0.5, 'puff'],
      [102, 'silk', 0.4],
    ],
    end: [['oneclap', 1.25]],
    look: { ink: '#0e1424', rim: '#fff0cf', light: [-0.75, 0.6], rimW: 0.011, hemiI: 0.45, front: 1.7, keyI: 3.6 },
    pal: { A: '#2c5bb8', A2: '#224a9c', B: '#0e1424', C: '#d59a2c', P: '#fbf1da', T: '#e6b04a' },
    draw: erkhemBack,
    fore: erkhemFore,
  },
  shalav: {
    at: 112, // arms folded, chin up. He did it all by himself
    turn: 0,
    foe: [1.7, -1.3],
    wind: 0.8,
    shots: [
      [0, { T: [0, 1.3, 0], A: 12, E: 0, w: 1.3, h: 1.1 }, { h: 0.95, A: 7 }],
      [54, { T: [0.05, 0.85, 0], A: -9, E: -5, w: 2.0, h: 2.0 }, { h: 1.85, A: -3 }],
      [
        92,
        { T: [0, 0.98, 0], A: -8, E: -2, w: 1.5, h: 1.55, fov: 36, sx: 0.19, roll: 3, tall: { w: 1.2 } },
        { h: 1.4, roll: 5, tall: { w: 1.05 } },
        'in',
      ],
    ],
    beats: [
      [24, 'cloth', 0.5],
      [88, 'cloth', 0.6],
      [108, 'caught', 0.5],
    ],
    name: ['The Three Brothers', 'Ах дүү гурав'],
    pal: { A: '#b5322c', A2: '#8e2420', B: '#1a1212', C: '#c98a2e', P: '#fbf1da' },
  },
  zairan: {
    at: 112,
    turn: 0,
    foe: [-1.9, -1.4],
    wind: 0.5,
    shots: [
      [0, { T: [0, 1.15, 0], A: 12, E: -4, w: 2.0, h: 2.3 }, { h: 2.0, A: 6 }],
      [58, { T: [0.02, 1.62, 0], A: -14, E: 2, w: 1.2, h: 1.1 }, { h: 0.92, A: -6 }],
      [
        96,
        { T: [0, 1.52, 0], A: 0, E: -5, w: 1.4, h: 1.5, sx: 0.19, roll: -2, tall: { w: 1.15 } },
        { h: 1.22, roll: -4, tall: { w: 0.98 } },
        'in',
      ],
    ],
    dim: (f) => 0.92 * ease((f - 20) / 60),
    beats: [
      [20, 'jingle', 0.4],
      [52, 'wrong', 0.8],
      [88, 'cloth', 0.4],
    ],
    end: [
      ['hollow', 1.3],
      ['onebeat', 0.7],
    ],
    halt(v) {
      // the eye in the drum is open, and it looks at us (js/zairan.js)
      const I = v.r.a.kit?.in;
      if (!I) return;
      I.u.eye.value = 1;
      I.u.look.value.set(0, 0);
    },
    keep: (v) => (v.r.a.kit?.in ? [v.r.a.kit.in] : []),
    look: { ink: '#0d0709', rim: '#ffd9b8', light: [0.7, 0.6], rimW: 0.01, hemiI: 0.42, front: 1.7, keyI: 3.4 },
    pal: { A: '#a01c2a', A2: '#7f1220', B: '#0d0709', C: '#d8661c', P: '#f3e6d2', T: '#e98a4a' },
    draw: zairanBack,
  },
  suren: {
    // she waits, longer than is comfortable. Then the banner goes up, all four metres of it, and lands on her shoulder on frame 24 of the clip
    at: 98,
    act: (f) => (f < 74 ? ['idle', f] : ['vic', f - 74]),
    turn: 0,
    foe: [-2, -1.6],
    shots: [
      [0, { T: [0, 1.5, 0], A: 22, E: 1, w: 1.1, h: 0.95 }, { h: 0.82, A: 16 }],
      [44, { T: [0, 1.2, 0], A: -14, E: -4, w: 4.2, h: 2.7 }, { h: 2.45, A: -8 }],
      [
        78,
        { T: [0.3, 1.56, 0], A: 2, E: -9, w: 2.4, h: 2.75, sx: 0.175, roll: 2, tall: { w: 2.75, ty: 0.02 } },
        { h: 2.5, roll: 4, tall: { w: 2.5 } },
        'in',
      ],
    ],
    dim: (f) => 0.6 * ease((f - 40) / 44),
    beats: [[46, 'hairwind', 0.6]],
    end: [['stamp', 0.7]],
    look: { ink: '#14161b', rim: '#ffffff', light: [-0.7, 0.6], rimW: 0.0075, hemiI: 0.45, front: 1.8, keyI: 3.6 },
    pal: { A: '#8e99a3', A2: '#7a858f', B: '#14161b', C: '#a11f26', P: '#f6f1e6' },
    draw: surenBack,
  },
};
const BASE = {
  at: 0,
  turn: 0,
  wind: 0.7,
  foe: [-2, -1.6],
  beats: [],
  end: [['drum', 1]],
  shots: [[0, { T: [0, 1.0, 0], A: 0, E: -4, w: 1.6, h: 2.1, sx: 0.17 }, { h: 1.7 }]],
  look: { ink: '#15100f', rim: '#fff3d2', light: [-0.75, 0.6] },
};

// ---------- backs. k: x and f are the canvas behind and in front of the figure, W H their size, u a hundredth of the height, r random
const lean = (k) => (k.tall ? -0.2 : -0.13);
/** the diagonal: ink on the left, colour on the right; on a tall screen ink below, colour above */
function halves(k, a, b, top = 0.5, low = 0.3) {
  const { x, W, H, tall } = k;
  poly(x, a, [0, 0], [W, 0], [W, H], [0, H]);
  if (tall)
    k.cut = [
      [0, H * 0.72],
      [W, H * 0.61],
      [W, H * 1.02],
      [0, H * 1.02],
    ];
  else
    k.cut = [
      [0, 0],
      [W * top, 0],
      [W * low, H],
      [0, H],
    ];
  poly(tall ? k.f : x, b, ...k.cut); // on a tall screen the ink lies over the legs and carries the words
}
/** a stroke of the brush along the diagonal, w hundredths wide */
function edge(k, col, w, dry = 0.7, off = 0) {
  const [[ax, ay], [bx, by]] = k.tall ? k.cut : k.cut.slice(1),
    o = k.tall ? [0, off * k.u] : [off * k.u, 0],
    p = (t) => [ax + (bx - ax) * t + o[0], ay + (by - ay) * t + o[1]];
  brush(k.tall ? k.f : k.x, [p(-0.1), p(0.5), p(1.1)], w * k.u, col, k.r, dry);
}
const inCut = (k, fn, out) => {
  const x = k.tall && !out ? k.f : k.x;
  x.save();
  x.beginPath();
  if (out) x.rect(0, 0, k.W, k.H);
  k.cut.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b)));
  x.closePath();
  x.clip('evenodd');
  fn(x);
  x.restore();
};
/** the name: huge, slanted, behind the figure; printed twice, a little out of place, as on cheap paper */
function title(k, o = {}) {
  const { W, H, tall, pal, r } = k,
    N = tall
      ? { x: 0.04, y: 0.265, w: 0.92, h: 0.2, ...o.tall }
      : { x: 0.045, y: innerHeight < 520 ? 0.57 : 0.61, w: 0.86, h: 0.47, ...o.wide },
    c = document.createElement('canvas'),
    x = c.getContext('2d');
  c.width = W;
  c.height = H;
  let q = fit(x, k.name, N.w * W, N.h * H);
  // a last letter that would disappear behind the figure (from hide[0] to hide[1]) is brought out in front of it
  const last = N.x + q.w / W;
  if (!tall && o.hide && last > o.hide[0] && last < o.hide[1]) q = fit(x, k.name, (o.hide[0] - N.x) * W, N.h * H);
  const put = (dx, dy, col) => {
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.translate(N.x * W + dx, N.y * H - q.d * 0.8 + dy);
    x.rotate(lean(k));
    word(x, k.name, q.size, col);
  };
  put(q.size * 0.03, q.size * 0.028, pal.C);
  put(0, 0, pal.P);
  // the brush was not quite wet enough
  x.globalCompositeOperation = 'destination-out';
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.translate(N.x * W, N.y * H);
  x.rotate(lean(k));
  for (let i = 0; i < 26; i++) {
    const y = -r() * q.h,
      a = r() * q.w * 0.95;
    x.globalAlpha = 0.5 + r() * 0.5;
    x.fillRect(a, y, (0.04 + r() ** 2 * 0.3) * q.w, Math.max(1, q.size * 0.006 * r()));
  }
  if (!o.slice) return void k.x.drawImage(c, 0, 0);
  // cut through along a line, and the lower half has slipped
  for (const low of [0, 1]) {
    const y = low ? H : 0;
    k.x.save();
    k.x.beginPath();
    k.x.moveTo(0, o.slice(0));
    k.x.lineTo(W, o.slice(1));
    k.x.lineTo(W, y);
    k.x.lineTo(0, y);
    k.x.clip();
    k.x.drawImage(c, low * k.u * 2.2, low * k.u * 1.1);
    k.x.restore();
  }
}
/** where the line of light goes: height at the part q of the width */
const cutLine = (k, q) => k.H * (k.tall ? 0.178 : 0.425) + (q - 0.5) * k.W * lean(k);
function* tomorBack(k) {
  const { x, W, H, u, r, pal, tall } = k;
  halves(k, pal.A, pal.B, 0.56, 0.36);
  inCut(
    k,
    (x) => {
      x.save();
      x.translate(W * (tall ? 0.62 : 0.8), H * (tall ? 0.36 : 0.46));
      x.rotate(-0.13);
      horns(x, u * (tall ? 46 : 78), u * 3.1, pal.A2);
      x.restore();
    },
    true,
  );
  yield;
  // the banner he guards, upside down in the dark
  inCut(k, (x) => {
    x.save();
    x.translate(W * (tall ? 0.2 : 0.13), H * (tall ? 0.98 : 0.66));
    x.rotate(-0.13);
    trident(x, u * (tall ? 30 : 74), '#3b2a1f');
    x.restore();
  });
  yield;
  edge(k, pal.C, tall ? 5 : 9);
  yield;
  title(k, { slice: (q) => cutLine(k, q), hide: [0.62, 0.86] });
}
function tomorFore(k) {
  const { f: x, W, H, u, r, pal } = k;
  // the line of light that left with the click
  const y = (q) => cutLine(k, q);
  x.save();
  const g = x.createLinearGradient(0, 0, W, 0);
  g.addColorStop(0, '#fff0');
  g.addColorStop(0.15, '#fff');
  g.addColorStop(0.9, '#fff');
  g.addColorStop(1, '#fff0');
  x.fillStyle = g;
  x.beginPath();
  x.moveTo(-1, y(0));
  x.quadraticCurveTo(W * 0.62, y(0.62) - u * 0.55, W + 1, y(1));
  x.quadraticCurveTo(W * 0.62, y(0.62) + u * 0.55, -1, y(0));
  x.fill();
  x.restore();
  spatter(x, W * 0.1, H * 0.95, -0.6, W * 0.3, 16, pal.A, r); // sparks off the blade
}
/** something placed, turned and drawn */
const set = (x, px, py, a, fn) => {
  x.save();
  x.translate(px, py);
  x.rotate(a);
  fn(x);
  x.restore();
};
const disc = (x, px, py, q, col) => {
  x.fillStyle = col;
  x.beginPath();
  x.arc(px, py, q, 0, 7);
  x.fill();
};
function* khuderBack(k) {
  const { x, W, H, u, r, pal, tall } = k;
  halves(k, pal.A, pal.B, 0.5, 0.26);
  const cx = W * (tall ? 0.5 : 0.59),
    cy = H * (tall ? 0.36 : 0.5);
  inCut(k, (x) => disc(x, cx, cy, u * (tall ? 27 : 47), '#e8a13a'), true);
  yield;
  // Garuda: nine feathers a side
  for (const d of [1, -1])
    for (let i = 0; i < 9; i++) {
      const a = -0.95 + i * 0.2,
        l = u * (tall ? 40 : 98) * (1 - 0.055 * i),
        p = (t, b) => [cx + d * (u * 7 + Math.cos(a + b) * l * t), cy + u * 4 + Math.sin(a + b) * l * t];
      brush(x, [p(0.1, -0.1), p(0.5, -0.03), p(1, 0.12)], u * (tall ? 4 : 7.6), d < 0 && !tall ? '#43151a' : '#8d1518', r, 0.45);
      if (i % 3 === 2) yield;
    }
  // the ground, open
  const gy = tall ? H * 0.665 : H * 1.0;
  for (let i = 0; i < 13; i++) {
    const a = Math.PI + (i / 12) * Math.PI,
      l = u * (tall ? 26 : 62) * (0.45 + r() * 0.55),
      P = [[cx + Math.cos(a) * u * 3, gy]];
    for (let j = 1; j < 6; j++) {
      const g = a + (r() - 0.5) * 0.5;
      P.push([P[j - 1][0] + (Math.cos(g) * l) / 5, P[j - 1][1] + (Math.sin(g) * l * 0.34) / 5]);
    }
    x.strokeStyle = pal.B;
    x.lineJoin = 'miter';
    for (let j = 1; j < P.length; j++) {
      x.lineWidth = u * 1.5 * (1 - j / 6.2);
      x.beginPath();
      x.moveTo(...P[j - 1]);
      x.lineTo(...P[j]);
      x.stroke();
    }
  }
  title(k);
}
function khuderFore(k) {
  const { f: x, W, H, u, r, pal, tall } = k;
  const cx = W * (tall ? 0.5 : 0.59);
  for (let i = 0; i < 16; i++) {
    const a = r() * 6.28,
      q = u * (0.7 + r() ** 3 * 4.5),
      X = r() * W,
      Y = H * (tall ? 0.25 + 0.36 * r() : 0.3 + 0.65 * r());
    if (Math.abs(X - cx) < u * 26 && Y < H * 0.75) continue; // not over him
    poly(
      x,
      i % 3 ? pal.B : pal.A2,
      ...[0, 1.3, 2.5, 3.9, 5.2].map((o) => [X + Math.cos(a + o) * q * (0.6 + r() * 0.6), Y + Math.sin(a + o) * q * (0.5 + r() * 0.5)]),
    );
  }
  if (tall) edge(k, pal.C, 5);
}
function* nominBack(k) {
  const { x, W, H, u, r, pal, tall } = k;
  halves(k, pal.A, pal.B, 0.47, 0.33);
  // where it fell from
  const X = W * (tall ? 0.5 : 0.74);
  inCut(
    k,
    (x) => {
      for (let i = 0; i < 4; i++) {
        x.strokeStyle = pal.A2;
        x.lineWidth = u * 2.2;
        x.beginPath();
        x.arc(X, H * (tall ? 0.34 : 0.42), u * (12 + i * (tall ? 8 : 14)), 0, 7);
        x.stroke();
      }
    },
    true,
  );
  yield;
  set(x, W * (tall ? 0.24 : 0.2), H * (tall ? 0.09 : 0.13), -0.13, (x) =>
    cloud(x, u * (tall ? 12 : 26), u * (tall ? 1.4 : 2.6), tall ? pal.A2 : '#1a3354'),
  );
  set(x, W * (tall ? 0.82 : 0.12), H * (tall ? 0.46 : 0.86), -0.13, (x) =>
    cloud(x, u * (tall ? 11 : 20), u * (tall ? 1.3 : 2.2), tall ? pal.A2 : '#1a3354'),
  );
  yield;
  edge(k, pal.C, tall ? 5 : 8);
  yield;
  title(k, { hide: [0.62, 0.82] });
}
function nominFore(k) {
  const { f: x, W, H, u, r, pal, tall } = k,
    X = W * (tall ? 0.93 : 0.945);
  // the arrow, too large and too near
  const g = x.createLinearGradient(0, 0, 0, H * 0.6);
  g.addColorStop(0, pal.C + '00');
  g.addColorStop(1, pal.C);
  set(x, X, tall ? H * 0.22 : 0, 0.05, (x) => {
    x.fillStyle = g;
    const h = tall ? H * 0.42 : H;
    x.fillRect(-u * 0.35, 0, u * 0.7, h);
    for (const d of [1, -1])
      for (let i = 0; i < 9; i++)
        poly(
          x,
          i % 4 === 3 ? pal.C : pal.P,
          [0, h * (0.1 + i * 0.024)],
          [d * u * 3.1, h * (0.06 + i * 0.024)],
          [d * u * 3.1, h * (0.078 + i * 0.024)],
          [0, h * (0.12 + i * 0.024)],
        );
  });
  // two feathers that hang in the air
  for (const [a, b, t, s] of [
    [tall ? 0.12 : 0.56, tall ? 0.62 : 0.2, 0.7, tall ? 4 : 7],
    [tall ? 0.2 : 0.5, tall ? 0.8 : 0.78, -0.5, tall ? 3 : 5],
    [tall ? 0.8 : 0.88, tall ? 0.86 : 0.62, 2.2, tall ? 3 : 5],
  ])
    set(x, W * a, H * (tall ? b * 0.6 : b), t, (x) => {
      x.fillStyle = pal.P;
      x.beginPath();
      x.moveTo(0, -u * s);
      x.quadraticCurveTo(u * s * 0.34, -u * s * 0.2, 0, u * s * 0.8);
      x.quadraticCurveTo(-u * s * 0.22, -u * s * 0.2, 0, -u * s);
      x.fill();
      x.strokeStyle = pal.B;
      x.lineWidth = u * 0.18;
      x.beginPath();
      x.moveTo(0, -u * s * 0.8);
      x.lineTo(0, u * s * 1.05);
      x.stroke();
    });
}
function* tselmegBack(k) {
  const { x, W, H, u, r, pal, tall } = k;
  halves(k, pal.A, pal.B, 0.46, 0.3);
  const cx = W * (tall ? 0.5 : 0.73);
  disc(x, cx, H * (tall ? 0.2 : 0.3), u * (tall ? 19 : 36), '#7f5ad8');
  disc(x, cx, H * (tall ? 0.2 : 0.3), u * (tall ? 17.6 : 33.6), '#9a7be8');
  yield;
  // they stand behind her and look at us: place, height, seed, which way they stand
  const L = tall
    ? [
        [0.16, 0.66, 0.5, 3, 1],
        [0.9, 0.64, 0.56, 8, -1],
        [0.42, 0.62, 0.4, 5, -1],
      ]
    : [
        [0.37, 1.05, 1.2, 3, 1],
        [1.05, 1.05, 0.82, 8, -1],
        [0.72, 1.0, 0.66, 5, -1],
      ];
  if (!tall) set(x, W * 0.2, H * 1.05, 0, (x) => beast(x, H * 1.06, 21, '#1f1246', '#8fe6ff', 1, -1));
  for (const [a, b, s, seed, d] of L) {
    set(x, W * a, H * b, 0, (x) => beast(x, H * s, seed, pal.B, '#eaffff', 1, d));
    yield;
  }
  yield;
  title(k, { wide: { w: 0.65 } });
}
function tselmegFore(k) {
  const { f: x, W, H, u, r, pal, tall } = k;
  if (!tall) return;
  set(x, W * 0.5, -u * 2, 0, (x) => strands(x, W * 1.05, u * 12, -0.22, pal.B, r)); // nine strands from above
  edge(k, pal.C, 4);
}
function* salkhiBack(k) {
  const { x, W, H, u, r, pal, tall } = k;
  halves(k, pal.A, pal.B, 0.42, 0.22);
  const cx = W * (tall ? 0.55 : 0.66),
    cy = H * (tall ? 0.3 : 0.36);
  inCut(k, (x) => disc(x, cx, cy, u * (tall ? 26 : 45), '#f5bd48'), true);
  yield;
  set(x, W * (tall ? 0.2 : 0.9), H * (tall ? 0.52 : 0.2), -0.13, (x) => cloud(x, u * (tall ? 12 : 17), u * (tall ? 1.4 : 2), pal.A2));
  set(x, W * (tall ? 0.8 : 0.13), H * (tall ? 0.09 : 0.16), -0.13, (x) =>
    cloud(x, u * (tall ? 11 : 22), u * (tall ? 1.3 : 2.4), tall ? pal.A2 : '#4a1a1c'),
  );
  yield;
  // the road she has made
  for (let i = 0; i < 7; i++) {
    const y = H * (tall ? 0.56 : 0.86) + i * u * 2.6;
    brush(
      x,
      [
        [-W * 0.05, y + W * 0.1],
        [W * 0.5, y + W * 0.03],
        [W * 1.05, y - W * 0.05],
      ],
      u * (1.6 + r() * 2.4),
      i % 2 ? pal.C : pal.A2,
      r,
      0.9,
    );
  }
  yield;
  edge(k, pal.C, tall ? 5 : 8);
  title(k);
}
function salkhiFore(k) {
  const { f: x, W, H, u, r, pal, tall } = k;
  for (let i = 0; i < 6; i++)
    spatter(x, W * (0.3 + 0.13 * i), H * (tall ? 0.6 : 0.97), -1.9 + i * 0.16, u * 26, 9, i % 2 ? pal.B : pal.C, r);
}
/** a row of teeth from an edge of the picture. d 1: they grow downward */
function teeth(x, W, y0, h, n, d, col, r) {
  const P = [[-W * 0.02, y0 - d * h * 3]];
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * W,
      b = ((i + 0.5) / n) * W,
      m = 1 - 0.55 * Math.abs(i / n - 0.5) * 2,
      l = h * (0.65 + 0.5 * r()) * (1.35 - m * 0.55);
    P.push([a - (W / n) * 0.05, y0 + d * h * 0.1 * r()], [b + (r() - 0.5) * (W / n) * 0.25, y0 + d * l]);
  }
  P.push([W * 1.02, y0], [W * 1.02, y0 - d * h * 3]);
  poly(x, col, ...P);
}
function* mangasBack(k) {
  const { x, W, H, u, r, pal, tall } = k;
  k.cut = [
    [0, 0],
    [0, 0],
    [0, H],
    [0, H],
  ];
  poly(x, pal.A, [0, 0], [W, 0], [W, H], [0, H]);
  for (let i = 0; i < 26; i++) {
    // the breath of it
    const a = r() * 6.28,
      cx = W * (tall ? 0.5 : 0.6),
      cy = H * (tall ? 0.34 : 0.5),
      p = (t) => [cx + Math.cos(a) * W * t, cy + Math.sin(a) * W * t];
    brush(x, [p(0.2 + r() * 0.2), p(0.6), p(0.95)], u * (2 + r() * 6), i % 3 ? pal.A2 : pal.C, r, 0.8);
    if (i % 6 === 5) yield;
  }
  teeth(x, W, H * (tall ? 0.02 : 0.05), H * (tall ? 0.1 : 0.2), tall ? 6 : 9, 1, pal.C, r);
  yield;
  title(k, { wide: { w: 0.66 } });
}
function mangasFore(k) {
  const { f: x, W, H, u, r, pal, tall } = k;
  if (tall) {
    teeth(x, W, H * 0.7, H * 0.09, 7, -1, pal.B, r);
    poly(x, pal.B, [0, H * 0.69], [W, H * 0.69], [W, H * 1.02], [0, H * 1.02]);
  } else {
    // the lower jaw closes over the words
    const n = 11,
      P = [[-1, H + 1]];
    for (let i = 0; i <= n; i++) {
      const base = H * (0.66 + 0.24 * ease((i / n - 0.28) / 0.35));
      P.push([(i / n) * W, base], [((i + 0.5) / n) * W, base - H * (0.07 + 0.07 * r())]);
    }
    P.push([W + W * 0.1, H * 0.9], [W + W * 0.1, H + 1]);
    poly(x, pal.B, ...P);
  }
}
function* dolgorBack(k) {
  const { x, W, H, u, r, pal, tall } = k;
  halves(k, pal.A, pal.B, 0.52, 0.34);
  inCut(
    k,
    (x) => {
      for (let i = -1; i < 3; i++)
        set(x, W * (tall ? 0.1 : 0.3), H * (0.24 + i * (tall ? 0.2 : 0.36)), -0.13, (x) =>
          hammer(x, 9, u * (tall ? 9 : 17), u * (tall ? 1.6 : 2.9), pal.A2),
        );
    },
    true,
  );
  yield;
  // the nine strands she has tied to her wrists, hanging where there is no wind
  x.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const X = W * (tall ? 0.5 + 0.055 * i : 0.66 + 0.037 * i),
      l = H * (0.1 + 0.16 * r()),
      sway = u * (r() - 0.5) * 5;
    x.strokeStyle = pal.P;
    x.lineWidth = u * (0.22 + r() * 0.2);
    x.beginPath();
    x.moveTo(X, -2);
    x.bezierCurveTo(X, l * 0.4, X + sway, l * 0.6, X + sway * 0.6, l);
    x.stroke();
  }
  edge(k, pal.C, tall ? 5 : 9);
  yield;
  title(k);
}
function* erkhemBack(k) {
  const { x, W, H, u, r, pal, tall } = k;
  halves(k, pal.A, pal.B, 0.54, 0.34);
  // the clap goes out over the field
  const cx = W * (tall ? 0.43 : 0.655),
    cy = H * (tall ? 0.33 : 0.3);
  inCut(
    k,
    (x) => {
      x.strokeStyle = pal.A2;
      for (let i = 0; i < 5; i++) {
        x.lineWidth = u * (3.4 - i * 0.5);
        x.beginPath();
        x.arc(cx, cy, u * (tall ? 12 : 22) * (1 + i * 0.62), 0, 7);
        x.stroke();
      }
    },
    true,
  );
  yield;
  // the front row. Nobody sits beside him
  const n = tall ? 7 : 13,
    y0 = H * (tall ? 0.7 : 1.02);
  for (let i = 0; i < n; i++) {
    if (i === (tall ? 5 : 11)) continue;
    const X = W * ((i + 0.5) / n),
      q = (W / n) * (0.4 + 0.05 * r()),
      y = y0 - (tall ? (X / W) * H * 0.1 : 0) - u * r() * 1.5,
      c = !tall && X < W * 0.4 ? '#1b2540' : pal.B;
    poly(
      x,
      c,
      [X - q * 1.05, y + q],
      [X - q * 0.95, y - q * 0.6],
      [X - q * 0.45, y - q * 1.1],
      [X + q * 0.45, y - q * 1.1],
      [X + q * 0.95, y - q * 0.6],
      [X + q * 1.05, y + q],
    );
    disc(x, X, y - q * 1.5, q * 0.46, c);
    poly(x, c, [X - q * 0.62, y - q * 1.62], [X, y - q * 2.7], [X + q * 0.62, y - q * 1.62]);
  }
  yield;
  edge(k, pal.C, tall ? 5 : 8);
  yield;
  title(k, { hide: [0.635, 0.9] });
}
function erkhemFore(k) {
  const { f: x, W, H, u, r, pal, tall } = k,
    cx = W * (tall ? 0.43 : 0.655),
    cy = H * (tall ? 0.33 : 0.3);
  // short strokes away from the palms
  for (let i = 0; i < 11; i++) {
    const a = Math.PI * (0.78 + (i / 10) * 0.62) + (r() - 0.5) * 0.08,
      d = u * (tall ? 13 : 21),
      l = u * (tall ? 5 : 9) * (0.5 + r()),
      p = (q) => [cx + Math.cos(a) * q, cy + Math.sin(a) * q],
      w = u * 0.5;
    poly(x, pal.P, [p(d)[0] - Math.sin(a) * w, p(d)[1] + Math.cos(a) * w], p(d + l), [
      p(d)[0] + Math.sin(a) * w,
      p(d)[1] - Math.cos(a) * w,
    ]);
  }
}
function* zairanBack(k) {
  const { x, W, H, u, pal, tall } = k;
  halves(k, pal.A, pal.B, 0.52, 0.34);
  // the door that was never closed: frame inside frame, and nothing in the last one
  const cx = W * (tall ? 0.5 : 0.69),
    h = u * (tall ? 58 : 118),
    y0 = H * (tall ? 0.7 : 1.1);
  for (let i = 0; i < 4; i++) {
    const q = 1 - i * 0.17,
      w = h * 0.31 * q,
      t = y0 - h * (0.99 - i * 0.055);
    poly(x, i === 3 ? pal.B : i % 2 ? pal.A : pal.A2, [cx - w, y0], [cx - w * 0.9, t], [cx + w * 0.94, t - u * 2], [cx + w, y0]);
  }
  yield;
  edge(k, pal.C, tall ? 4 : 7);
  yield;
  title(k, { hide: [0.62, 0.96] });
}
function* surenBack(k) {
  const { x, W, H, u, r, pal, tall } = k;
  halves(k, pal.A, pal.B, 0.55, 0.34);
  yield;
  // the ninth banner, all of it hair
  for (let i = 0; i < 9; i++) {
    const X = W * (tall ? 0.04 + i * 0.12 : 0.46 + i * 0.072),
      p = (t) => [X + Math.sin(t * 3 + i) * u * 2 + t * t * u * 14, -u * 3 + t * H * (tall ? 0.62 : 1.02)];
    brush(x, [0, 0.2, 0.4, 0.6, 0.8, 1].map(p), u * (tall ? 4 : 6.5), i % 3 === 1 ? pal.P : pal.A2, r, 0.8);
    if (i % 3 === 2) yield;
  }
  edge(k, pal.C, tall ? 4 : 6);
  title(k, { hide: [0.545, 0.8] });
}
function* baseBack(k) {
  const { x, W, H, u, pal, tall } = k;
  halves(k, pal.A, pal.B, 0.56, 0.36);
  inCut(
    k,
    (x) => {
      x.translate(W * (tall ? 0.62 : 0.78), H * (tall ? 0.36 : 0.46));
      x.rotate(-0.13);
      horns(x, u * (tall ? 46 : 78), u * 3.1, pal.A2);
    },
    true,
  );
  yield;
  title(k);
}

// ---------- what happens around the move
/** Nomin's arrow: it left at frame 64, straight up, and comes back on the accent, a hand from the head of the one who lies there */
function fallingArrow(v, f) {
  const { view, r } = v;
  if (!v.shaft) {
    const g = (v.shaft = new THREE.Group()),
      o = view.props.arrow.clone(true);
    toonify(o, 0.006);
    o.rotation.x = Math.PI / 2; // the point is down
    o.scale.setScalar(1.25);
    g.add(o);
    view.scene.add(g);
  }
  const h = r.b.pt.mouth ? r.b.at('mouth', _a) : _a.set(r.bx, 0, 0.7),
    left = v.q.at - f;
  v.shaft.visible = left <= 7;
  v.shaft.position.set(h.x + 0.3, 0.56 + Math.max(0, left) * 0.75, h.z + 0.12);
  v.shaft.rotation.z = -0.1;
  if (f === 64) {
    const p = r.a.at('handL', _a);
    view.fx.add.emit({ x: p.x, y: p.y + 0.5, z: p.z, k: 1, vy: 0.55, drag: 1, s: 0.05, st: 60, life: 14, r: 1, gc: 0.93, b: 0.75, a: 1 });
  }
}
/** the tea leaves the ladle in one thin thread, and then in drops */
function libation(v, f) {
  const { view, q } = v,
    p = view.kit.it.ladle.localToWorld(_a.set(0, 0.4, 0)),
    left = q.at - f;
  if (f > 60 && f < 92)
    for (let i = 0; i < 2; i++)
      view.fx.add.emit({
        x: p.x + (Math.random() - 0.5) * 0.012,
        y: p.y - 0.03 - i * 0.02,
        z: p.z,
        k: 1,
        vy: -0.012,
        g: 0.0028,
        s: 0.014,
        st: 30,
        drag: 1,
        life: 34,
        r: 0.95,
        gc: 0.62,
        b: 0.3,
        a: 0.75,
      });
  if (left === 19)
    view.fx.mix.emit({
      x: p.x,
      y: p.y - 0.04,
      z: p.z,
      k: 0,
      vy: -0.002,
      g: 0.0042,
      s: 0.035,
      drag: 1,
      life: 20,
      r: 0.9,
      gc: 0.6,
      b: 0.32,
      a: 1,
    });
}
/** what stands up behind Tselmeg: flat, black, taller than the gers. On the beat all the heads have turned */
function shadows(v, f) {
  const { view, r, q } = v;
  if (!v.crowd) {
    v.crowd = [
      [-2.0, 3.1, 3],
      [-0.75, 2.7, 5],
      [1.15, 2.9, 12],
      [2.3, 3.4, 8],
    ].map(([x, h, seed], i) => {
      const c = document.createElement('canvas'),
        g = c.getContext('2d');
      c.width = 512; // the two pictures of it side by side: head away, head toward us
      c.height = 384;
      for (const k of [0, 1]) {
        g.setTransform(1, 0, 0, 1, 128 + k * 256, 380);
        beast(g, 350, seed, '#05030f', '#dff8ff', k, i % 2 ? 1 : -1);
      }
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.repeat.x = 0.5;
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(256 / 384, 1).translate(0, 0.5, 0),
        new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, fog: false }),
      );
      m.position.set(r.x + x, -0.02, -1.5 + i * 0.01);
      m.scale.setScalar(h * 1.09);
      m.renderOrder = 6;
      m.userData.t = 18 + i * 9;
      view.scene.add(m);
      return m;
    });
  }
  v.crowd.forEach((m, i) => {
    const t = ease((f - m.userData.t) / 34);
    m.visible = t > 0;
    m.scale.y = m.scale.x * (0.12 + 0.88 * t);
    m.material.opacity = Math.min(1, t * 2);
    m.material.map.offset.x = f > q.at - 14 + i * 3 ? 0.5 : 0;
  });
}
/** Temüülen holds on: he leans with the back of the horse */
export function rider(v, f) {
  const { a } = v.r,
    b = a.boy;
  if (!b) return;
  const s = a.at('saddle', _a),
    n = a.bones.neck.getWorldPosition(_b),
    up = Math.atan2(n.y - s.y, Math.hypot(n.x - s.x, n.z - s.z)) - 0.62;
  b.play('ride', f, 1);
  b.place(s.x, 0, 1, s.z);
  b.pivot.rotation.y = a.pivot.rotation.y - (f >= 60 ? 34 * RAD : 0.35);
  b.model.rotation.x = -up * 0.8;
  _c.set(0, 0.68, 0).applyEuler(b.model.rotation).applyAxisAngle(UP, b.pivot.rotation.y);
  b.root.position.set(s.x - _c.x, s.y - _c.y, s.z - _c.z);
  b.physics(0.8);
  b.express('shout');
  b.look.smear.value = 0;
  b.root.visible = a.root.visible = f < 60 || f > 63;
}
const UP = V(0, 1, 0);
/** the three heads of the Mangas open their eyes one after the other. They share one painted face, so the mesh is divided into three */
function lids(v, f) {
  const { a } = v.r,
    shut = v.view.faces.mangas_blink,
    wide = v.view.faces.mangas_shout;
  v.light(0.015 + 0.5 * ease((f - 88) / 24));
  if (!a.three) {
    a.three = [];
    a.model.traverse((o) => {
      if (!o.isSkinnedMesh || o.material.name !== 'face') return;
      const g = o.geometry,
        J = g.attributes.skinIndex,
        N = o.skeleton.bones.map((b) => (b.name.startsWith('dyn_hL') ? 1 : b.name.startsWith('dyn_hR') ? 2 : 0)),
        ix = [[], [], []];
      for (let i = 0; i < g.index.count; i += 3) {
        const t = [0, 1, 2].map((k) => g.index.getX(i + k));
        ix[N[J.getX(t[0])]].push(...t);
      }
      const n = new THREE.BufferGeometry();
      Object.assign(n.attributes, g.attributes);
      n.setIndex(ix.flat());
      ix.reduce((s, q, k) => (n.addGroup(s, q.length, k), s + q.length), 0);
      o.geometry = n;
      const m0 = o.material;
      a.three = o.material = [0, 1, 2].map(() => {
        const m = m0.clone();
        Object.assign(m, { defines: m0.defines, onBeforeCompile: m0.onBeforeCompile, customProgramCacheKey: m0.customProgramCacheKey });
        m.userData = m0.userData;
        m.emissive.set('#ff8a22'); // seen in the dark, the painted eyes are the only bright thing in the face
        m.emissiveMap = m0.userData.rest || m0.map;
        m.emissiveIntensity = 0;

        return m;
      });
      a.rest = m0.userData.rest || m0.map;
    });
  }
  [92, 40, 62].forEach((t, i) => {
    if (!a.three[i]) return;
    const open = f >= t;
    a.three[i].emissiveIntensity = open ? 0.75 + 1.2 * Math.exp((t - f) / 5) : 0;
    a.three[i].map = f > 102 ? wide || a.rest : open ? a.rest : shut || a.rest;
  });
}

// ---------- the scabbard of Tömör: hangs on his left hip in every fight, and takes the blade back when he has won
const DROP = 0.203; // how much the sabre curves: the same as in blender/chars.py, so that one slides in the other
export class Scabbard {
  constructor(a) {
    this.a = a;
    const sk = a.look.skeleton,
      i = sk.bones.findIndex((b) => b.name === 'hips'),
      on = (x, y, z) => {
        const o = new THREE.Object3D();
        o.position.set(x, z, -y).applyMatrix4(sk.boneInverses[i]);
        sk.bones[i].add(o);
        return o;
      };
    this.m = on(0.185, -0.13, 1.054); // the mouth; blender/vic.py aims for the same place
    this.e = on(0.185 + 0.26, -0.13 + 0.62, 1.054 - 0.5); // the way it points when nothing holds it
    this.g = new THREE.Group();
    const part = (s0, s1, w, col, kind, gloss = 0) => {
      const pts = [];
      for (let k = 0; k <= 14; k++) {
        const s = s0 + ((s1 - s0) * k) / 14;
        pts.push(V(0, -DROP * s * s, s));
      }
      const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 14, w, 10),
        p = g.attributes.position,
        n = p.count;
      for (let j = 0; j < n; j++) p.setX(j, p.getX(j) * 0.55);
      if (s1 > 0.8) for (let j = n - 11; j < n; j++) p.setXYZ(j, 0, -DROP * s1 * s1, s1 + 0.006); // closed at the end
      g.computeVertexNormals();
      g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(n * 3).fill(0.9), 3));
      const m = new THREE.MeshStandardMaterial({ color: col, side: THREE.DoubleSide });
      m.userData = { kind, gloss };
      this.g.add(new THREE.Mesh(g, m));
    };
    part(0.0, 0.86, 0.031, '#5b1a18', 'leather');
    part(-0.004, 0.05, 0.036, '#d9a441', 'metal', 0.9);
    part(0.2, 0.225, 0.036, '#d9a441', 'metal', 0.9);
    part(0.42, 0.445, 0.036, '#d9a441', 'metal', 0.9);
    part(0.74, 0.872, 0.034, '#d9a441', 'metal', 0.9);
    toonify(this.g, 0.0052);
    a.root.add(this.g);
    this.k = 0; // 1: it holds the blade
  }
  step() {
    const { a, g } = this,
      loc = (o, v) => a.root.worldToLocal(o.getWorldPosition(v)),
      M = loc(this.m, _a),
      D = loc(this.e, _b).sub(M).normalize(),
      U = _c.set(0, 1, 0);
    if (this.k > 0) {
      const h = loc(a.pt.handR, V()),
        f = loc(a.pt.blade0, V()).sub(h).divideScalar(0.22),
        up = loc(a.pt.blade1, V()).sub(h).addScaledVector(f, -0.875).divideScalar(-0.11),
        t = clamp((M.distanceTo(h) - 0.075) / 0.8, 0, 1),
        P = h.addScaledVector(f, 0.075 + 0.8 * t).addScaledVector(up, -0.13 * t * t + 0.02 * t),
        T = f
          .multiplyScalar(0.8)
          .addScaledVector(up, 0.02 - 0.26 * t)
          .normalize();
      M.lerp(P, this.k);
      D.lerp(T, this.k).normalize();
      U.lerp(up, this.k);
    }
    U.addScaledVector(D, -U.dot(D)).normalize();
    _m.makeBasis(_d.crossVectors(U, D), U, D);
    g.quaternion.setFromRotationMatrix(_m);
    g.position.copy(M);
  }
}

// ---------- words that are only here
const W = {
  untouched: ['Untouched', 'Цэвэр ялалт'],
  comeback: ['Turned the tide', 'Эргэлт хийв'],
};
export const CSS = `#win{cursor:pointer;overflow:hidden}
.vp{position:absolute;inset:0;display:none;background:var(--vb);overflow:hidden}.vp.on{display:block}
.vp canvas{position:absolute;inset:0;width:100%;height:100%}
.vp.k canvas{animation:vpB 14s cubic-bezier(.1,.6,.3,1) forwards}.vp.k canvas:nth-child(2){animation-name:vpF}.vp.k canvas:nth-child(3){animation-name:vpN}
@keyframes vpB{to{transform:scale(1.012)}}@keyframes vpF{0%{transform:scale(1.045)}1.2%{transform:scale(1.002)}100%{transform:scale(1.03)}}@keyframes vpN{0%{transform:scale(1.09)}1.2%{transform:scale(1.004)}100%{transform:scale(1.055)}}
.vp.i1{background:var(--vp)}.vp.i1 canvas:not(:nth-child(2)),.vp.i2 canvas:not(:nth-child(2)){visibility:hidden}.vp.i1 canvas{filter:brightness(0)}
.vp.i2{background:#0b0709}.vp.i2 canvas{filter:brightness(0) invert(1)}
.vt{position:absolute;display:none;left:4.6vw;bottom:calc(var(--low) + 3vh);width:min(38vw,680px);color:var(--vp);--low:104px;translate:0 calc(-1*var(--up,0px));transition:translate .26s cubic-bezier(.2,.9,.3,1)}.vt.on{display:block}
.vt div{display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px;margin-bottom:.35em}.vt b{font:800 clamp(14px,2.3vh,19px)/1.2 var(--txt);letter-spacing:.02em;color:var(--va)}
.vt p{margin:0;font-weight:800;font-size:clamp(17px,4vh,38px);line-height:1.2;text-wrap:balance}.vt p.short{font-size:clamp(20px,5.2vh,50px);line-height:1.08}.vt small{display:block;font-size:clamp(13px,2vh,17px);font-weight:600;margin-top:.3em;opacity:.85}
.vt p.cue{font-style:italic;font-weight:600}.vt i{font:italic 900 clamp(16px,3.2vh,28px)/1 var(--big);background:var(--vc);color:var(--vp);padding:.16em .5em .22em;transform:rotate(-3deg)}
@media(max-height:520px){.vt{--low:70px;width:36vw}}
@media(max-aspect-ratio:1/1){.vt{--low:0px;left:5vw;width:88vw}.vt.read{opacity:0;transition:opacity .2s}}`;
/** the move, the freeze and the poster. o is the Outcome: it has the view, the sounds, the texts and the fight */
export class Victory {
  constructor(o) {
    this.o = o;
    this.view = o.view;
    this.r = null;
    this.poster = new Poster(o.view, o.el);
    this.say = document.createElement('div');
    this.say.className = 'vt';
    this.say.setAttribute('role', 'status');
    this.poster.el.after(this.say);
    let late;
    addEventListener('resize', () => {
      clearTimeout(late);
      late = setTimeout(() => {
        if (!this.r?.still) return;
        this.print();
        if (this.r.step === 'C') this.lift();
      }, 120);
    });
  }
  /** r: the Outcome's results, with the actors a and b */
  begin(r) {
    const { view } = this,
      e = VIC[r.a.id] || {},
      fd = r.a.fd,
      q = (this.q = { ...BASE, ...e, clip: e.clip || 'vic' });
    if (!fd[q.clip]) Object.assign(q, { clip: 'win', shots: BASE.shots, at: 0, act: null, live: null }); // no clip of their own yet
    q.at ||= fd[q.clip].h ?? fd[q.clip].n - 1;
    this.r = r;
    Object.assign(r, { f: -1, still: false, acc: 0, t: 0, shot: null });
    const F = this.o.fight(),
      l = F.p[1 - r.w],
      wall = Math.max(0.5, F.wall - 3);
    r.bx = clamp(l.x, -wall - 1.5, wall + 1.5);
    r.x = clamp(r.bx - q.foe[0], -wall, wall);
    if (Math.abs(r.x - r.bx) < 1) r.bx = r.x + q.foe[0]; // against the wall there is no room behind the winner: the fallen one is moved
    r.down = l.dead;
    view.aim = (P, T, asp) => this.aim(P, T, asp);
    view.brute.open(r.x);
    this.poster.ready();
    if (view.quality < 2) this.poster.warm(r.a.root, r.b.root);
    this.jobs = this.paint();
    this.hush(q.at / 60);
    this.step();
  }
  /** everything grows quiet toward the accent */
  hush(s) {
    const { snd } = this.o,
      t = snd.x?.currentTime;
    if (t === undefined) return;
    const m = snd.mus.gain,
      a = snd.amb.gain;
    m.setTargetAtTime(0.1, t, 0.2);
    m.setTargetAtTime(0, t + Math.max(0, s - 0.9), 0.16);
    a.setTargetAtTime(0.02, t + Math.max(0, s - 1.1), 0.25);
  }
  /** and comes back: slowly behind the poster, at once when the player goes on */
  loud(now) {
    const { snd } = this.o,
      t = snd.x?.currentTime;
    if (t === undefined) return;
    for (const [g, v] of [
      [snd.mus.gain, now ? 0.34 : 0.24],
      [snd.amb.gain, 0.8],
    ]) {
      g.cancelScheduledValues(t);
      g.setTargetAtTime(v, now ? t : t + 0.9, now ? 0.1 : 0.7);
    }
  }
  /** one sixtieth of a second */
  step() {
    const { r, q, view } = this,
      { a, b } = r,
      f = ++r.f;
    const now = q.act?.(f) || [q.clip, f];
    a.play(...now, 1);
    const [gx, gz, gy] = q.go?.(f) || [0, 0, 0];
    a.place(r.x + gx, gy || 0, 1, gz);
    a.pivot.rotation.y = Math.PI / 2 - (q.turn.call ? q.turn(f) : q.turn) * RAD;
    if (!f) a.resetDyn = b.resetDyn = 3;
    if (a.scab) a.scab.k = ease((f - 84) / 8);
    this.o.extras(a, ...now);
    a.physics(q.wind.call ? q.wind(f) : q.wind);
    a.look.flash.value = a.look.smear.value = 0;
    if (q.cut && f >= q.cut[0] && f <= q.cut[1]) a.trail.push(a.at('blade0'), a.at('blade1'));
    else a.trail.fade();
    a.trail.update();
    a.express(q.face?.(f) ?? null);
    b.play(r.down ? 'ground' : 'timeup', r.down ? 60 : 60 + f, 1);
    b.place(r.bx, 0, b.face, q.foe[1]);
    b.physics(0.5);
    b.look.flash.value = b.look.smear.value = 0;
    b.express(r.down ? 'pain' : null);
    for (const [c, glad] of [
      [view.fan, r.w === 0],
      [b.boy, false],
    ])
      if (c) {
        c.play(glad ? 'cheer' : 'sit', (c.tt = (c.tt || 0) + 1), 8);
        c.physics(0.5);
        c.express(glad ? 'shout' : null);
      }

    q.live?.(this, f);
    this.o.beat(a, ...now);

    for (const [n, s, v, fx] of q.beats) if (n === f) this.o.beatFx(a, s, v, fx);
    view.brute.move({ t: f, wall: this.o.fight().wall }); // scraps that were still in the air come down
    view.runGuests();
    if (view.stage.fires?.length) view.burnFires();
    view.fx.update();
  }
  aim(P, T, asp) {
    const { r, q } = this;
    if (!r) return null;
    const L = q.shots,
      tall = asp < 1,
      f = Math.max(0, r.f);
    let i = 0;
    while (i < L.length - 1 && L[i + 1][0] <= f) i++;
    const [f0, c0, c1, how] = L[i],
      end = L[i + 1]?.[0] ?? q.at,
      t = clamp((f - f0) / (end - f0)),
      e = how === 'out' ? 1 - (1 - t) ** 3 : how === 'in' ? t * t : t,
      O = { A: 0, E: 0, w: 1.5, h: 2, fov: 30, roll: 0, sx: 0, sy: 0, ty: 0, ...c0, ...(tall ? c0.tall : null) },
      Z = { ...O, ...c1, ...(tall ? c1.tall : null) },
      m = (k) => O[k] + (Z[k] - O[k]) * e,
      fov = m('fov'),
      tan = Math.tan((fov * RAD) / 2),
      A = m('A') * RAD,
      E = m('E') * RAD,
      d = Math.max(m('h') / 2 / tan, m('w') / 2 / (tan * asp));
    T.set(r.x, 0, 0);
    ['x', 'y', 'z'].forEach((k, j) => (T[k] += O.T[j] + (Z.T[j] - O.T[j]) * e));
    const sx = tall ? 0 : m('sx') * 2 * d * tan * asp,
      sy = m(tall ? 'ty' : 'sy') * 2 * d * tan;
    T.x -= Math.cos(A) * sx;
    T.z += Math.sin(A) * sx;
    T.y -= sy;
    P.set(T.x + Math.sin(A) * Math.cos(E) * d, Math.max(0.12, T.y + Math.sin(E) * d), T.z + Math.cos(A) * Math.cos(E) * d);
    return { k: 1, roll: m('roll') * RAD, fov, dim: q.dim?.(f) || 0 };
  }
  update(dt) {
    const { r, q } = this;
    if (!r) return;
    if (!r.still) {
      r.acc = Math.min(r.acc + dt * 60, 6);
      while (r.acc >= 1 && r.f < q.at) {
        r.acc--;
        this.step();
      }
      // the poster is painted a little at a time while the winner is moving
      const t0 = performance.now();
      while (this.jobs && r.f > 4 && performance.now() - t0 < 4) if (this.jobs.next().done) this.jobs = null;
      if (r.f >= q.at) this.freeze();
      return;
    }
    r.t += dt;
    const el = this.poster.el,
      kind = r.calm ? '' : r.t < 0.02 ? 'i1' : r.t < 0.045 ? 'i2' : 'k';
    if (r.calm) el.style.opacity = ease(r.t / 0.6);
    if (r.kind !== kind) {
      r.kind = kind;
      el.className = 'vp on ' + kind;
    }
    if (!r.read && r.t > (r.calm ? 0.6 : 0.12)) {
      r.read = 1;
      this.say.classList.add('on');
    }
    if (!r.cheer && r.t > 0.7) {
      r.cheer = 1;
      if (!r.lost) this.o.snd.play('cheer', 0.6);
    }
    if (!r.spoke && r.t > 1) {
      r.spoke = 1;
      const o = this.o,
        id = r.a.id;
      o.snd.say('win_' + id, o.voice(id), o.tx(o.CHARS[id].win), o.lang() ? 'mn' : 'en');
    }
  }
  /** straight to the accent */
  jump() {
    const { r, q } = this;
    while (r.f < q.at) this.step();
    this.freeze();
  }
  /** time stops */
  freeze() {
    const { r, q, o } = this;
    r.still = true;
    document.querySelector('#lastL')?.classList.remove('on'); // the loser's last line (js/main.js) belongs to the move, not to the poster
    r.t = 0;
    r.calm = this.view.amp < 1;
    r.kind = null;
    this.view.camera(1 / 60);
    q.halt?.(this);
    r.a.trail.pts.length = 0;
    r.a.trail.update();
    for (const [s, v, late] of q.end) o.snd.play(s, v, 0, late || 0);
    this.loud();
    if (this.jobs) while (!this.jobs.next().done);
    this.jobs = null;
    this.print(true);
    if (r.calm) this.view.render(1e-6); // the poster grows out of the living picture
    this.poster.el.style.opacity = r.calm ? 0 : '';
    this.poster.el.className = 'vp on' + (r.calm ? '' : ' i1');
    this.words();
  }
  get pal() {
    const id = this.r.a.id,
      c = new THREE.Color(this.o.CHARS[id].color),
      hx = (k) => '#' + c.clone().multiplyScalar(k).getHexString();
    return (
      this.q.pal || {
        A: hx(0.8),
        A2: hx(0.6),
        B: '#17110f',
        C: hx(0.35),
        P: '#fbf1da',
        T: '#' + c.lerp(new THREE.Color('#fff'), 0.4).getHexString(),
      }
    );
  }
  /** the light of the place, on the fighters only: the ground behind them has `dim` */
  light(k) {
    const st = this.view.stage;
    st.key.intensity = st.keyI * k;
    st.hemi.intensity = st.hemiI * k;
  }
  /** a few steps in which only things in the air move: they hang there when time stops */
  hang(n) {
    while (n--) this.view.fx.update();
  }
  *paint() {
    const { r, q, o, poster } = this,
      M = poster.measure();
    const k = {
      ...M,
      x: poster.back.getContext('2d'),
      f: poster.front.getContext('2d'),
      u: M.H / 100,
      r: rng(4711 + r.a.id.length * 97),
      pal: this.pal,
      name: o.tx(q.name || o.CHARS[r.a.id].name).toUpperCase(),
      id: r.a.id,
    };
    yield;
    yield* (q.draw || baseBack)(k);
    yield;
    grain(k.x, k.W, k.H, 0.1);
    yield;
    q.fore?.(k);
  }
  /** the figure, and on a new window everything else as well */
  print(first) {
    const { r, q, poster, view } = this,
      p = this.pal;
    if (!first) for (const _ of this.paint());
    view.shake = 0;
    view.camera(1 / 60);
    view.cam.updateMatrixWorld();
    const L = { ink: p.B, rim: p.P, line: p.B, ...q.look, at: _a.set(r.x, 1.1, 0).clone() },
      passes = [];
    if (r.down && q.look?.foe !== 0) passes.push([[r.b.root], { flat: p.B, rim: p.A, lineW: 0, rimW: 0.004, ...q.look?.foe }]);
    passes.push([[r.a.root, ...(q.keep?.(this) || [])], {}]);
    poster.shoot(passes, L);
  }
  words() {
    const { r, o } = this,
      id = r.a.id,
      C = o.CHARS[id],
      who = o.voice(id),
      p = this.pal,
      mk = [];
    if (o.stat[r.w].unt) mk.push(o.tx(W.untouched));
    if (o.come[r.w]) mk.push(o.tx(W.comeback));
    const h = this.o.el.style;
    h.setProperty('--va', p.T || p.A);
    h.setProperty('--vb', p.B);
    h.setProperty('--vc', p.C);
    h.setProperty('--vp', p.P);
    this.say.innerHTML = '<div><b></b></div><p></p><small></small>';
    const [m, t, s] = this.say.children,
      b = m.firstChild;
    for (const q of mk) b.before(Object.assign(document.createElement('i'), { textContent: q }));
    b.textContent = o.tx(C.title);
    t.textContent = shown(o.tx(C.win));
    t.className = (t.textContent.length < 44 ? 'short' : '') + (isCue(C.win[0]) ? ' cue' : '');
    if (who !== id) s.textContent = o.tx(o.CHARS[who].name);
    else s.remove();
  }
  /** the results have come up from below: the words make room for them */
  lift() {
    if (innerHeight > innerWidth) return void this.say.classList.add('read'); // on a tall screen the strip takes their place
    const h = document.querySelector('#sheet').offsetHeight,
      b = this.say.getBoundingClientRect().bottom;
    this.o.el.style.setProperty('--up', Math.max(0, Math.round(b - (innerHeight - h - 14))) + 'px');
  }
  stop() {
    if (!this.r) return;
    this.o.el.style.removeProperty('--up');
    const { a } = this.r;
    if (a.scab) a.scab.k = 0;
    this.q.gone?.(this);
    this.r = null;
    this.jobs = null;
    this.say.className = 'vt';
    this.say.textContent = '';
    this.poster.clear();
    this.loud(true);
  }
}
