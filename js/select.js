// Choosing the fighters: a living poster. The fighter moves in real 3D, is printed in flat colours like the posters of js/poster.js,
// and stands in front of a ground of ink, ornament and their own name. js/main.js opens it, sends it the buttons and hears who was chosen.
// A frame: every fighter in sight is drawn into `raw`, printed into a texture of their side, and then flat sheets are laid on top of each
// other (LAYERS below). Nothing here is made while somebody browses: textures, fighters and shaders are made once, behind the loading bar.
// To give a new fighter a place here: an entry in POSE, and a painter in ORN. The colours are `pal` and `look` in js/victory.js.
import * as THREE from 'three';
import { CHARS, ORDER } from './data.js';
import { shown } from './lines.js';
import { Actor } from './view.js';
import { extras } from './outcome.js';
import { TASTE, TASTE_F } from './aura.js';
import { VIC, rider } from './victory.js';
import { toonify, toonUniforms } from './toon.js';
import { rng, brush, spatter, hammer, horns, cloud, trident, strands, beast, poly, fit, word } from './poster.js';
import { MAP, DIRS, ACTS } from './input.js';
import { promptArt as promptLabel } from './padart.js';
import * as settings from './settings.js';
const RAD = Math.PI / 180,
  TAU = Math.PI * 2,
  clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)),
  mix = (a, b, t) => a + (b - a) * t,
  ease = (t) => ((t = clamp(t)), t * t * (3 - 2 * t)),
  out3 = (t) => 1 - (1 - clamp(t)) ** 3,
  _v = new THREE.Vector3();
const LOCK = 1.05, // seconds from the choice to the next step
  SWEEP = 0.19, // the brush crosses their side
  LEAN = 0.13, // how far the names rise
  FOV = 24;

// ---------- who does what
/* top    the height of the crown in metres, h how many metres fit on the height of the screen, x moves them sideways, turn 0 is in profile
   land   [clip, first frame]: they arrive in this one, and it goes on into the breathing hold at its end
   lock   [clip, from, to, frames per frame, turn, crown, metres]: the signature move; the last two only where it is much taller than they are
   hear   what is heard when they are looked at, and when they are taken: [sound, loudness]
   back   they stand the other way round until they are taken, 2: on both sides. What they hold would cover their name
   alone  [clip, frame, turn, crown, metres]: what they do instead when nobody else stands beside them; they look to the right
   other  what they do on the right side instead of land; front: their turn there when they are taken
   hard   how hard they are to play: 0 easy, 1 medium, 2 hard
   tile   the small picture: [clip, frame, turn, metres in sight, up, sideways]
   move   what the two layers of the ground do: [turn, sway, breath, along] for each */
export const POSE = {
  khuder: {
    top: 1.86,
    h: 1.75,
    turn: 34,
    land: ['win', 128],
    lock: ['vic', 82, 126, 1.25, 90],
    hear: [
      ['stomp', 0.55],
      ['stamp', 1],
    ],
    hard: 0,
    tile: ['win', 170, 40, 0.86, 0.04, 0.02],
  },
  nomin: {
    back: 1, // the falcon would sit on her name
    other: ['win2', 40], // and on the right side on the face of the first one
    front: 78, // so would her bow
    top: 1.76,
    h: 1.6,
    turn: 30,
    land: ['win', 84],
    lock: ['s1', 2, 30, 0.72, 40],
    hear: [
      ['bow_draw', 0.7],
      ['bow', 1.1],
    ],
    hard: 1,
    tile: ['sup', 34, 36, 0.8, 0.05, 0.04],
  },
  tomor: {
    top: 2.02,
    h: 1.62,
    turn: 40,
    land: ['win2', 24],
    lock: ['vic', 98, 160, 1.35, 138, 2.02, 2.1],
    hear: [
      ['swing_blade', 0.9],
      ['sheathed', 1.1],
    ],
    hard: 0,
    tile: ['win2', 60, 42, 0.86, 0.1, 0.02],
  },
  tselmeg: {
    top: 2.02,
    h: 1.7,
    turn: 36,
    land: ['win2', 62],
    lock: ['vic', 62, 106, 1.15, 8],
    hear: [
      ['drum', 0.8],
      ['onebeat', 1.1],
    ],
    hard: 2,
    tile: ['idle', 0, 40, 0.95, 0.12, 0.02],
  },
  salkhi: {
    top: 2.1,
    h: 1.95,
    turn: 20,
    land: ['win', 96],
    lock: ['vic', 2, 50, 1.1, 0, 2.62, 2.35],
    hear: [
      ['hoof', 1],
      ['neigh', 1],
    ],
    hard: 1,
    tile: ['idle', 0, 8, 1.15, 0.0, 0.1],
  },
  suren: {
    back: 2,
    front: 104, // the hair on her pole would sweep over the face of the first one
    top: 1.86,
    h: 1.65,
    turn: 38,
    land: ['win2', 46],
    alone: ['idle', 0, 62, 1.92, 1.76], // the banner comes out of the picture, past the camera
    lock: ['s1', 2, 26, 0.85, 44],
    hear: [
      ['pole', 0.8],
      ['plant', 1.1],
    ],
    hard: 1,
    tile: ['idle', 0, 40, 0.84, 0.03, 0.03],
  },
  erkhem: {
    top: 1.9,
    h: 1.6,
    turn: 38,
    land: ['win2', 58],
    lock: ['vic', 78, 126, 1.2, 0],
    hear: [
      ['caught', 0.9],
      ['oneclap', 1.2],
    ],
    hard: 2,
    tile: ['idle', 30, 40, 0.84, 0.04, 0.02],
  },
  zairan: {
    top: 2.0,
    h: 1.6,
    turn: 44,
    land: ['intro', 66],
    then: 'idle',
    lock: ['vic', 84, 128, 1.05, 0],
    hear: [
      ['hollow', 1],
      ['onebeat', 1.1],
    ],
    hard: 2,
    tile: ['idle', 0, 40, 0.95, 0.06, 0.02],
  },
  mangas: {
    top: 2.42,
    h: 1.95,
    turn: 48,
    land: ['win2', 34],
    lock: ['win', 64, 120, 1.4, 56],
    hear: [
      ['hey_mangas', 0.9],
      ['jaws', 1.2],
    ],
    hard: 0,
    tile: ['idle', 0, 54, 1.3, 0.12, 0.0],
  },
};
/* where everything stands. Left and right in parts of the width, up and down in parts of the height
   border  between the two sides: while the first one chooses, when both have the same room, while the second one chooses
   name    [left end (of the right side: right end), foot, room to the side, room upward]
   body    [middle, crown, size]; ink: the edge between ink and colour; seal [middle, height over the row, size]
   of two sides: [the other one is choosing, both, this one is choosing] */
const s4 = (name, body, ink, seal, floor, text) => ({ name, body, ink, seal, floor, text }),
  SLOT = {
    wide: {
      border: [0.65, 0.5, 0.35],
      solo: s4([0.045, 0.49, 0.68, 0.36], [0.745, 0.12, 1], 0.44, [0.53, 0.17, 0.12]),
      0: [
        s4([0.02, 0.36, 0.3, 0.24], [0.165, 0.2, 0.9], -0.3, [0.275, 0.15, 0.09]),
        s4([0.03, 0.375, 0.37, 0.26], [0.392, 0.18, 0.9], 0.25, [0.3, 0.17, 0.1]),
        s4([0.035, 0.42, 0.5, 0.31], [0.49, 0.17, 0.95], 0.3, [0.36, 0.19, 0.11]),
      ],
      1: [
        s4([0.975, 0.39, 0.25, 0.24], [0.8, 0.2, 0.9], 1.3, [0.735, 0.15, 0.09]),
        s4([0.975, 0.375, 0.34, 0.26], [0.608, 0.19, 0.9], 0.76, [0.71, 0.17, 0.1]),
        s4([0.97, 0.4, 0.43, 0.3], [0.515, 0.18, 0.95], 0.73, [0.68, 0.19, 0.11]),
      ],
    },
    // text: where the words begin
    tall: {
      border: [0.52, 0.37, 0.25],
      solo: s4([0.05, 0.235, 0.9, 0.2], [0.52, 0.17, 0.8], -1, [0.83, 0.44, 0.062], 0.52, 0.572),
      0: [
        s4([0.05, 0.155, 0.8, 0.085], [0.72, 0.085, 0.43], -1, [0.42, 0.19, 0.045]),
        s4([0.05, 0.175, 0.88, 0.11], [0.84, 0.11, 0.47], 0.47, [0.62, 0.3, 0.045], 0, 0.207),
        s4([0.05, 0.215, 0.88, 0.13], [0.84, 0.14, 0.55], 0.47, [0.62, 0.41, 0.05], 0, 0.262),
      ],
      1: [
        s4([0.05, 0.64, 0.8, 0.09], [0.66, 0.57, 0.5], -1, [0.4, 0.68, 0.045]),
        s4([0.05, 0.515, 0.88, 0.11], [0.84, 0.435, 0.47], 0.47, [0.62, 0.65, 0.045], 0, 0.545),
        s4([0.05, 0.44, 0.88, 0.13], [0.84, 0.365, 0.55], 0.47, [0.62, 0.64, 0.05], 0, 0.488),
      ],
    },
  };
const BASE = { top: 1.9, h: 1.7, turn: 36, land: ['win', 60], lock: ['win2', 0, 40, 1, 40], hear: [['ui_move', 1], ['stamp', 1]], hard: 1, tile: ['idle', 0, 40, 0.9, 0.05, 0] }, // prettier-ignore
  poseOf = (id) => POSE[id] || BASE,
  BONE = 'shagai', // the tenth tile
  NOBODY = '?';
const NAMES = { [BONE]: ['Shagai', 'Шагай'], [NOBODY]: ['?', '?'] },
  PAL = {
    [BONE]: { A: '#1f66b8', A2: '#18549c', B: '#0f1930', C: '#e8702a', P: '#fbf1da', T: '#f6bf45', G: '#f6bf45' },
    [NOBODY]: { A: '#1a1315', A2: '#251b1e', B: '#120c0e', C: '#33272a', P: '#54464a', G: '#251b1e' },
  },
  palOf = (id) => PAL[id] || VIC[id]?.pal || PAL[BONE];

// ---------- the ground of every fighter: two layers of one colour each, painted white on black on a square of 100 x 100
/* a, b    where the middle of a layer is, seen from the figure (in heights of the screen), and how large it is; ca, cb its colour
   ma, mb  what it does: r turns (rad/s), s sways, b breathes, x runs along, w waves like hair */
const disc = (x, a, b, q) => (x.beginPath(), x.arc(a, b, q, 0, 7), x.fill());
export const ORN = {
  tomor: {
    a: [0.16, 0.5, 1.5],
    b: [-0.62, 0.62, 1.05],
    cb: '#c98312',
    ma: { s: 0.02 },
    mb: { s: 0.035 },
    A(x) {
      x.translate(50, 56);
      horns(x, 46, 2, '#fff');
    },
    B(x) {
      x.translate(50, 88);
      trident(x, 80, '#fff');
    },
  },
  khuder: {
    a: [0, 0.42, 2.1],
    b: [0, 0.42, 1.05],
    ca: '#8d1518',
    cb: '#e8a13a',
    ma: { s: 0.05, b: 0.015 },
    mb: { b: 0.012 },
    A(x, r) {
      for (const d of [1, -1])
        for (let i = 0; i < 9; i++) {
          const a = -0.95 + i * 0.2,
            l = 47 * (1 - 0.05 * i),
            p = (t, b) => [50 + d * (3 + Math.cos(a + b) * l * t), 52 + Math.sin(a + b) * l * t];
          brush(x, [p(0.1, -0.1), p(0.5, -0.03), p(1, 0.12)], 3.7, '#fff', r, 0.45, 12);
        }
    },
    B: (x) => disc(x, 50, 50, 46),
  },
  nomin: {
    a: [0, 0.4, 1.7],
    b: [-0.1, 0.32, 1.7],
    cb: '#0c7d9b',
    ma: { b: 0.05 },
    mb: { x: 0.012 },
    A(x) {
      x.strokeStyle = '#fff';
      x.lineWidth = 1.7;
      for (let i = 0; i < 5; i++) (x.beginPath(), x.arc(50, 50, 8 + i * 9, 0, 7), x.stroke());
      disc(x, 50, 50, 2.4);
    },
    B(x) {
      for (const [a, b, s] of [
        [22, 22, 11],
        [66, 42, 8],
        [26, 76, 9],
        [80, 88, 7],
      ]) {
        x.save();
        x.translate(a, b);
        cloud(x, s, s * 0.12, '#fff');
        x.restore();
      }
    },
  },
  tselmeg: {
    a: [0.05, 0.3, 0.95],
    b: [0, 0.52, 1.35],
    ca: '#8a68e0',
    cb: '#1d1042',
    ma: { r: 0.02 },
    mb: { w: 0.004 },
    A(x) {
      disc(x, 50, 50, 46);
      x.globalCompositeOperation = 'destination-out';
      x.lineWidth = 1.6;
      x.beginPath();
      x.arc(50, 50, 39, 0, 7);
      x.stroke();
      for (let i = 0; i < 12; i++) disc(x, 50 + 32 * Math.cos((i / 12) * TAU), 50 + 32 * Math.sin((i / 12) * TAU), 1.5);
      x.globalCompositeOperation = 'source-over';
    },
    B(x) {
      for (const [a, s, seed, d] of [
        [16, 92, 3, 1],
        [84, 86, 8, -1],
        [52, 66, 5, 1],
      ]) {
        x.save();
        x.translate(a, 99);
        beast(x, s, seed, '#fff', '#000', 1, d);
        x.restore();
      }
    },
  },
  salkhi: {
    a: [0, 0.36, 1.0],
    b: [0, 0.6, 1.8],
    ca: '#f5bd48',
    cb: '#c4631a',
    ma: { b: 0.012 },
    mb: { x: 0.16 },
    A: (x) => disc(x, 50, 50, 46),
    B(x, r) {
      for (let i = 0; i < 15; i++) {
        const y = 4 + i * 6.4 + r() * 3,
          a = r() * 90,
          l = 22 + r() * 40,
          w = 0.9 + r() * 2.4;
        for (const o of [0, -100])
          brush(
            x,
            [
              [a + o, y],
              [a + l / 2 + o, y - 0.6],
              [a + l + o, y],
            ],
            w,
            '#fff',
            rng(i * 31 + 5),
            0.8,
            7,
          );
      }
    },
  },
  suren: {
    a: [0.05, 0.46, 1.6],
    b: [0.0, 0.46, 1.6],
    cb: '#d8d5cc',
    ma: { w: 0.02 },
    mb: { w: 0.028 },
    A(x, r) {
      x.translate(50, -3);
      strands(x, 98, 104, 0.12, '#fff', r, 11);
    },
    B(x, r) {
      x.translate(44, -3);
      strands(x, 84, 96, 0.2, '#fff', r, 4);
    },
  },
  erkhem: {
    a: [0, 0.4, 1.9],
    b: [0, 0.62, 1.7],
    cb: '#142a5c',
    ma: { b: 0.05 },
    mb: { x: 0.008 },
    A(x) {
      x.strokeStyle = '#fff';
      for (let i = 0; i < 5; i++) {
        x.lineWidth = 2.6 - i * 0.35;
        x.beginPath();
        x.arc(50, 50, 12 + i * 8.4, 0, 7);
        x.stroke();
      }
    },
    B(x, r) {
      const n = 10;
      for (let i = 0; i < n; i++) {
        const X = 100 * ((i + 0.5) / n),
          q = 4.2,
          y = 74 - r() * 3;
        poly(x, '#fff', [X - q * 1.1, 101], [X - q, y - q * 0.6], [X - q * 0.45, y - q * 1.1], [X + q * 0.45, y - q * 1.1], [X + q, y - q * 0.6], [X + q * 1.1, 101]); // prettier-ignore
        disc(x, X, y - q * 1.5, q * 0.48);
        poly(x, '#fff', [X - q * 0.66, y - q * 1.62], [X, y - q * 2.8], [X + q * 0.66, y - q * 1.62]);
      }
    },
  },
  zairan: {
    a: [0, 0.52, 1.5],
    b: [0, 0.36, 1.5],
    cb: '#d8661c',
    ma: { b: 0.018 },
    mb: { s: 0.02, b: 0.03 },
    A(x) {
      for (let i = 0; i < 4; i++) {
        const q = 1 - i * 0.2,
          w = 40 * q,
          t = 2 + i * 7;
        poly(x, i % 2 ? '#000' : '#fff', [50 - w, 101], [50 - w * 0.9, t], [50 + w * 0.94, t - 2], [50 + w, 101]);
      }
    },
    B(x, r) {
      // lashes of an eye that is behind him
      for (let i = 0; i < 26; i++) {
        const a = (i / 26) * TAU,
          k = 0.55 + 0.45 * Math.abs(Math.cos(a)),
          p = (q) => [50 + Math.cos(a) * q * 1.05, 50 + Math.sin(a) * q * 0.72];
        brush(x, [p(27), p(32 + 8 * k), p(36 + 12 * k * (0.6 + 0.6 * r()))], 1.9, '#fff', r, 0.7, 6);
      }
    },
  },
  mangas: {
    a: [0, 0.42, 2.3],
    b: [0, 0.2, 1.9],
    ca: '#b32c08',
    cb: '#8e1408',
    ma: { r: 0.03 },
    mb: { b: 0.012, x: 0.004 },
    A(x, r) {
      for (let i = 0; i < 30; i++) {
        const a = (i / 30) * TAU + r() * 0.1,
          p = (t) => [50 + Math.cos(a) * 49 * t, 50 + Math.sin(a) * 49 * t];
        brush(x, [p(0.22 + r() * 0.15), p(0.6), p(0.98)], 1.4 + r() * 4, '#fff', r, 0.8, 9);
      }
    },
    B(x, r) {
      const n = 10,
        P = [[0, 0]];
      for (let i = 0; i < n; i++) P.push([i * 10, 34 + (i ? r() * 2 : 0)], [i * 10 + 5 + (r() - 0.5) * 3, 46 + r() * 12]);
      poly(x, '#fff', ...P, [100, 34], [100, 0]);
    },
  },
  [BONE]: {
    a: [0, 0.42, 1.9],
    b: [0, 0.4, 1.5],
    cb: '#1a5aa8',
    ma: { r: 0.06 },
    mb: { r: -0.04 },
    A(x) {
      for (let i = 0; i < 4; i++) {
        x.save();
        x.translate(50, 50);
        x.rotate((i * TAU) / 4);
        x.translate(0, -23);
        horns(x, 22, 1.7, '#fff');
        x.restore();
      }
    },
    B(x) {
      x.strokeStyle = '#fff';
      x.lineWidth = 1.4;
      for (let i = 0; i < 3; i++) (x.beginPath(), x.arc(50, 50, 34 + i * 5, 0, 7), x.stroke());
    },
  },
  [NOBODY]: {
    a: [0, 0.45, 1.6],
    b: [0, 0.45, 1],
    ma: { s: 0.02 },
    mb: {},
    A(x) {
      x.translate(50, 56);
      horns(x, 46, 2, '#fff');
    },
    B() {},
  },
};
/** the seal of a fighter: their sign cut into a square stone. Drawn on 100 x 100, black is what the stone leaves white */
const SIGN = {
  tomor: (x) => (x.translate(50, 84), trident(x, 66, '#000')),
  khuder: (x) => (x.translate(50, 56), horns(x, 40, 6, '#000')),
  nomin(x) {
    poly(x, '#000', [50, 12], [60, 32], [53, 29], [53, 70], [47, 70], [47, 29], [40, 32]);
    for (let i = 0; i < 3; i++) for (const d of [1, -1]) poly(x, '#000', [50, 60 + i * 9], [50 + d * 14, 70 + i * 9], [50 + d * 14, 77 + i * 9], [50, 67 + i * 9]); // prettier-ignore
  },
  tselmeg(x) {
    x.strokeStyle = '#000';
    x.lineWidth = 6;
    x.beginPath();
    x.arc(50, 50, 32, 0, 7);
    x.stroke();
    for (let i = 0; i < 4; i++) disc(x, 50 + 16 * Math.cos((i * TAU) / 4), 50 + 16 * Math.sin((i * TAU) / 4), 5);
    disc(x, 50, 50, 6);
  },
  salkhi(x) {
    x.strokeStyle = '#000';
    x.lineWidth = 13;
    x.beginPath();
    x.arc(50, 46, 26, Math.PI * 0.8, Math.PI * 2.2);
    x.stroke();
    poly(x, '#000', [20, 58], [34, 54], [38, 84], [27, 84]);
    poly(x, '#000', [80, 58], [66, 54], [62, 84], [73, 84]);
  },
  suren(x) {
    x.fillRect(46, 12, 8, 76);
    x.fillRect(24, 20, 52, 7);
    for (let i = 0; i < 6; i++) if (i !== 2 && i !== 3) x.fillRect(25 + i * 9, 27, 5, 34 + (i % 2) * 9);
    for (const o of [35, 60]) x.fillRect(o, 27, 5, 44);
  },
  erkhem(x) {
    x.translate(20, 78);
    hammer(x, 1, 56, 9, '#000');
  },
  zairan(x) {
    x.beginPath();
    x.ellipse(50, 50, 36, 23, 0, 0, 7);
    x.fill();
    x.fillStyle = '#fff';
    x.beginPath();
    x.ellipse(50, 50, 8, 21, 0, 0, 7);
    x.fill();
  },
  mangas(x) {
    poly(x, '#000', [14, 14], [86, 14], [86, 24], [74, 48], [62, 24], [50, 54], [38, 24], [26, 48], [14, 24]);
    poly(x, '#000', [14, 86], [86, 86], [86, 78], [68, 58], [56, 78], [44, 78], [32, 58], [14, 78]);
  },
};

// ---------- shaders. P is the place on the screen in heights of the screen, y goes down
const NOISE = `float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
`,
  SCREEN = `varying vec2 P;uniform float asp,zoom;uniform vec2 shk;void main(){vec2 q=vec2((position.x*.5+.5)*asp,.5-position.y*.5),c=vec2(asp*.5,.45);P=(q-c)/zoom+c+shk;gl_Position=vec4(position.xy,0.,1.);}`,
  // a sheet of its own size: at is its middle and half its size, tw turns it
  PIECE = `varying vec2 P,u;uniform float asp,zoom,tw;uniform vec2 shk;uniform vec4 at;void main(){u=uv;float s=sin(tw),k=cos(tw);vec2 o=vec2(position.x,-position.y)*at.zw;o=vec2(o.x*k-o.y*s,o.x*s+o.y*k);P=at.xy+o;
vec2 c=vec2(asp*.5,.45),q=(P-shk-c)*zoom+c;gl_Position=vec4(q.x/asp*2.-1.,1.-q.y*2.,0.,1.);}`,
  // the brush that wipes a side: wp is its direction and how far it is; > 0 where the new picture already is
  WIPE = `uniform vec4 wp;float passed(vec2 p){float s=dot(p,wp.xy),t=dot(p,vec2(-wp.y,wp.x));return wp.z-s-n(vec2(t*46.,wp.w))*.10-n(vec2(t*9.,wp.w+4.))*.20;}
`,
  // three strokes of a dry brush are painted one under the other in strokeT
  STROKE = `uniform sampler2D strokeT;float cutout(float v){float w=max(fwidth(v)*.8,.02);return smoothstep(.5-w,.5+w,v);}
float stroke(float row,float along,float across){if(across<0.||across>1.||along<0.||along>1.)return 0.;return cutout(texture2D(strokeT,vec2(along,(row+.04+across*.92)/3.)).r);}
`;
const SHEET = `varying vec2 P;uniform float time,fl,al,nmK,nmD,cutW,cutS,sg,wv1,wv2;uniform vec3 cA,cB,cC,cP,c1,c2,k1,k2,cut,sp;uniform vec4 nm,l1,l2;uniform vec2 run;uniform sampler2D nameT,ornT;
${NOISE}${WIPE}${STROKE}
vec2 turn(vec2 p,float a){float s=sin(a),c=cos(a);return vec2(p.x*c+p.y*s,p.y*c-p.x*s);}
vec2 on(vec4 l,float w){vec2 q=turn(P-l.xy,l.w)/l.z+.5;q.x+=w*sin(q.y*7.-time*1.1+q.x*3.)*q.y;return q;}
float in01(vec2 q){return step(0.,q.x)*step(q.x,1.)*step(0.,q.y)*step(q.y,1.);}
float letters(vec2 o){vec2 q=turn(P-nm.xy-o,-${LEAN.toFixed(2)});vec2 b=vec2(nm.z*nm.w,nm.z),c=vec2(b.x*.5,-b.y*.5);q=(q-c)/nmK+c;q=vec2(q.x/b.x,1.+q.y/b.y);return in01(q)*cutout(texture2D(nameT,q).r);}
void main(){if(sg*(dot(sp.xy,P)-sp.z)<0.||passed(P)<0.)discard;
float d=cutS*(dot(cut.xy,P)-cut.z),ink=step(0.,d);
vec2 q1=on(l1,wv1),q2=on(l2,wv2);float x2=q2.x+run.y*time;
float a=in01(q1)*cutout(texture2D(ornT,q1).r),b=step(0.,q2.y)*step(q2.y,1.)*(run.y>0.?1.:in01(q2))*cutout(texture2D(ornT,vec2(run.y>0.?fract(x2):q2.x,q2.y)).g);
vec3 c=mix(cA,c1,a);c=mix(c,c2,b);vec3 i=mix(cB,k1,a);i=mix(i,k2,b);c=mix(c,i,ink);
float along=dot(vec2(-cut.y,cut.x),P)*.62+.42+.03*sin(time*.23);
c=mix(c,cC,stroke(0.,along,d/cutW+.5));
c=mix(c,cC,letters(nmD*nm.z*vec2(1.,.92)));c=mix(c,cP,letters(vec2(0.)));
c+=(h(floor(gl_FragCoord.xy*.7))-.5)*.045;
c=mix(c,cP,fl);gl_FragColor=vec4(c,al);}`,
  // the figure, already printed: with a hard shadow, cut by the brush and, on a tall screen, by the border between the two
  BODY = `varying vec2 P,u;uniform sampler2D m;uniform vec3 cS,cF,sp;uniform vec2 off;uniform float sg,keep,al,fl;
${NOISE}${WIPE}
void main(){if(sg*(dot(sp.xy,P)-sp.z)<0.)discard;float w=passed(P)*keep;if(w<0.)discard;
vec4 s=texture2D(m,u);float d=texture2D(m,u+off).a*.92;s.rgb=mix(s.rgb,cF*s.a,fl);gl_FragColor=vec4(s.rgb+cS*d*(1.-s.a),s.a+d*(1.-s.a))*al;}`,
  // what the world does when this one is there: js/aura.js
  AURA = `varying vec2 P;uniform vec3 sp;uniform float sg;
${NOISE}${WIPE}${TASTE_F}`,
  // the brush itself
  SWISH = `varying vec2 P;uniform vec3 cA,cB,cC,cP,sp;uniform float sg;
${NOISE}${WIPE}
void main(){if(sg*(dot(sp.xy,P)-sp.z)<0.)discard;float f=passed(P),t=dot(P,vec2(-wp.y,wp.x)),b=n(vec2(t*70.,1.));float len=.20+.34*n(vec2(t*13.,wp.w+2.))+.22*b;
if(f<0.||f>len||(f>len*.55&&n(vec2(t*120.,f*5.))>1.35-f/len))discard;vec3 c=b>.80?cP:b<.22?cB:cC;gl_FragColor=vec4(c,1.);}`,
  // the border between the two sides: a stroke of ink with a bare edge
  BORDER = `varying vec2 P;uniform vec3 sp,cB,cP;uniform float time,wide;
${NOISE}${STROKE}
void main(){float d=dot(sp.xy,P)-sp.z,l=dot(vec2(-sp.y,sp.x),P)*.5+.45;float a=stroke(1.,l+.02*sin(time*.31),d/wide+.5),b=stroke(2.,1.-l+.02*sin(time*.27),(d+wide*.40)/(wide*.34)+.5);
if(a+b<.01)discard;vec3 c=mix(cB,cP,b);gl_FragColor=vec4(c,max(a,b));}`,
  // ink that lies in front of everybody: the buttons and, on a tall screen, the words stand on it
  FLOOR = `varying vec2 P;uniform vec3 cB,cC;uniform float y0,rise,time,asp;
${NOISE}${STROKE}
void main(){float d=P.y-(y0+rise*(.5-P.x/asp));float e=stroke(1.,P.x/asp*.86+.07+.015*sin(time*.21),d/.05+.62);float i=smoothstep(-.001,.001,d-.004);
if(i+e<.01)discard;vec3 c=mix(cB,cC,e*(1.-smoothstep(.012,.02,d)));c+=(h(floor(gl_FragCoord.xy*.7))-.5)*.03;gl_FragColor=vec4(c,max(i,e));}`,
  STAMP = `varying vec2 P,u;uniform sampler2D m;uniform vec3 cC;uniform float al;
${NOISE}
void main(){float v=texture2D(m,vec2(u.x,1.-u.y)).r,g=n(u*60.)*.6+n(u*23.)*.4;v=smoothstep(.45,.55,v)*smoothstep(.12,.22,g);if(v<.01)discard;gl_FragColor=vec4(cC+(g-.5)*.05,v*al);}`,
  // from light to flat colours: the same idea as in js/poster.js, cheap enough for every frame
  PRINT = `varying vec2 u;uniform sampler2D m;uniform vec2 px,dir;uniform vec3 ink,rimC;uniform float rimW,lineW;
${NOISE}vec3 srgb(vec3 c){return mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));}
void main(){vec4 s=texture2D(m,u);float a=min(s.a,1.);vec3 c=clamp(srgb(s.rgb/max(a,.004)),0.,1.);
float L=dot(c,vec3(.32,.56,.12)),w=n(u/px*.05);
float lo=smoothstep(.23,.32,L+(w-.5)*.05),mi=smoothstep(.44,.54,L+(w-.5)*.06),hi=smoothstep(.80,.88,L);
vec3 sat=clamp(mix(vec3(L),c,1.24),0.,1.);vec3 p=mix(mix(ink,sat,.42+.3*L),sat*.88,lo);p=mix(p,min(sat*1.16+.02,vec3(1.)),mi);p=mix(p,mix(p,vec3(1.,.98,.93),.55),hi);
float hatch=step(.62,fract((gl_FragCoord.x+gl_FragCoord.y)*.5*px.y*110.))*(1.-lo);p=mix(p,ink,hatch*.3);
float q=rimW*(.5+w),r=max(1.-texture2D(m,u+dir*px*q).a,1.-texture2D(m,u+dir*px*q*.5).a);p=mix(p,rimC,smoothstep(.35,.65,r));
float o=0.;if(a<.98)for(int i=0;i<12;i++){float g=float(i)*.5236;vec2 d=vec2(cos(g),sin(g))*px*lineW*(.6+.6*w);o=max(o,texture2D(m,u+d).a);if(mod(float(i),2.)<1.)o=max(o,texture2D(m,u+d*.5).a);}
o=smoothstep(.4,.6,o);gl_FragColor=vec4(p*a+ink*o*(1.-a),max(a,o));}`;
const FLAT = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
  tone = (s, to = new THREE.Vector3()) => {
    const v = parseInt(s.slice(1), 16);
    return to.set((v >> 16) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255);
  },
  blend = (a, b, t) => tone(a).lerp(tone(b), t);

// ---------- the ankle bone: four sides, and it can lie on any of them
function bone() {
  const g = new THREE.BoxGeometry(1, 1, 1, 40, 24, 28),
    p = g.attributes.position,
    q = 4.2,
    at = (v, m, w) => Math.exp(-((v - m) ** 2) / w);
  for (let i = 0; i < p.count; i++) {
    let [x, y, z] = [p.getX(i) * 2, p.getY(i) * 2, p.getZ(i) * 2];
    const l = (Math.abs(x) ** q + Math.abs(y) ** q + Math.abs(z) ** q) ** (1 / q);
    [x, y, z] = [x / l, y / l, z / l];
    const [X, Y, Z] = [x, y, z],
      end = Math.abs(X) ** 2;
    y *= 1 - 0.2 * at(X, 0.05, 0.14); // a waist
    z *= 1 - 0.26 * at(X, 0, 0.16);
    x -= Math.sign(X) * 0.34 * at(Z, X > 0 ? 0.12 : -0.05, 0.07) * end; // the pulley: two ridges at each end
    y += 0.16 * at(X, 0.78, 0.05) * at(Z, 0.62, 0.12) - 0.1 * at(X, -0.7, 0.06) * at(Z, -0.6, 0.12); // and none of them alike
    if (Y > 0) y -= 0.62 * at(X, 0, 0.12) * at(Z, 0, 0.16);
    else y += 0.34 * at(X, 0.25, 0.07) * at(Z, -0.1, 0.1);
    if (Z > 0) z -= 0.42 * at(X, -0.1, 0.13) * at(Y, 0.05, 0.16);
    p.setXYZ(i, x * 0.62, y * 0.38, z * 0.43);
  }
  g.computeVertexNormals();
  g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(p.count * 3).fill(0.92), 3));
  const m = new THREE.MeshStandardMaterial({ color: '#cbb697' });
  m.userData = { kind: 'wood' };
  const o = new THREE.Group();
  o.add(new THREE.Mesh(g, m));
  toonify(o, 0.008);
  return o;
}

let E = null; // what js/main.js lends us: G, view, snd, inp, t, tx, lang, voice, prefs(...), placeName..., done(), leave()
const $ = (s) => document.querySelector(s),
  l2sink = (l, k) => (l.y += 0.045 * k);
export class Select {
  constructor(env) {
    E = env;
    this.on = false;
    this.cast = {}; // every fighter once, and a second time where both sides want the same one
    this.tex = {};
    this.lang = -1;
    this.S = [0, 1].map((i) => ({ i, id: null, was: null, t: 9, k: {}, locked: false, lt: 0, flip: 0 }));
    this.t = 0;
    this.kick = 0;
    this.live = $('#pickL');
  }

  // ---------- once, behind the loading bar
  load() {
    if (this.flat) return;
    const plane = new THREE.PlaneGeometry(2, 2),
      sheet = (vertexShader, fragmentShader, uniforms, order) => {
        const m = new THREE.Mesh(
          plane,
          new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms, transparent: true, depthTest: false, depthWrite: false }),
        );
        m.frustumCulled = false;
        m.renderOrder = order;
        this.flat.add(m);
        return m;
      },
      v3 = () => ({ value: new THREE.Vector3() }),
      v4 = () => ({ value: new THREE.Vector4() }),
      f = (v = 0) => ({ value: v });
    this.flat = new THREE.Scene();
    this.eye = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.U = { asp: f(1), zoom: f(1), shk: { value: new THREE.Vector2() }, time: f(), strokeT: f(null) };
    const { asp, zoom, shk, time, strokeT } = this.U,
      sp = (this.sp = v3());
    // LAYERS, from back to front: the ground that was there, the ground that comes, who was there, who comes, the brush, the border, the floor
    for (const S of this.S) {
      const sg = f(),
        wp = v4(),
        gone = { value: new THREE.Vector4(1, 0, 99, 0) };
      S.wp = wp;
      S.sg = sg;
      const ground = (w, order) =>
        sheet(
          SCREEN,
          SHEET,
          { asp, zoom, shk, time, strokeT, sp, sg, wp: w, fl: f(), al: f(1), nmK: f(1), nmD: f(0.028), cutW: f(0.1), cutS: f(-1), wv1: f(), wv2: f(), cut: v3(), run: { value: new THREE.Vector2() }, nm: v4(), l1: v4(), l2: v4(), nameT: f(null), ornT: f(null), cA: v3(), cB: v3(), cC: v3(), cP: v3(), c1: v3(), c2: v3(), k1: v3(), k2: v3() }, // prettier-ignore
          order,
        );
      const body = (keep, order) => {
        const m = sheet(PIECE, BODY, { asp, zoom, shk, tw: f(), at: v4(), m: f(null), cS: v3(), cF: v3(), sp, sg: f(), wp, off: { value: new THREE.Vector2() }, keep: f(keep), al: f(1), fl: f() }, order); // prettier-ignore
        m.material.blending = THREE.CustomBlending;
        m.material.blendSrc = THREE.OneFactor;
        m.material.blendDst = THREE.OneMinusSrcAlphaFactor;
        return m;
      };
      S.g = [ground(gone, 1), ground(wp, 2)];
      S.b = [body(-1, 4), body(1, 5)];
      S.aura = sheet(SCREEN, AURA, { asp, zoom, shk, sp, sg, wp, kind: f(), t: f(), d: f(1), z: f(1), f: { value: new THREE.Vector2() }, ink: v3(), pap: v3(), cut: v3(), cutS: f(-1) }, 3.5); // prettier-ignore
      S.swish = sheet(SCREEN, SWISH, { asp, zoom, shk, sp, sg, wp, cA: v3(), cB: v3(), cC: v3(), cP: v3() }, 7);
      S.stamp = sheet(PIECE, STAMP, { asp, zoom, shk, tw: f(-0.16), at: v4(), m: f(null), cC: v3(), al: f(1) }, 9);
    }
    this.border = sheet(SCREEN, BORDER, { asp, zoom, shk, time, strokeT, sp, wide: f(0.085), cB: v3(), cP: v3() }, 3);
    this.floor = sheet(SCREEN, FLOOR, { asp, zoom, shk, time, strokeT, y0: f(0.8), rise: f(0.03), cB: v3(), cC: v3() }, 8);
    this.print = new THREE.Scene();
    this.pm = new THREE.ShaderMaterial({
      vertexShader: FLAT,
      fragmentShader: PRINT,
      uniforms: {
        m: f(null),
        px: { value: new THREE.Vector2() },
        dir: { value: new THREE.Vector2() },
        ink: v3(),
        rimC: v3(),
        rimW: f(6),
        lineW: f(5),
      },
      depthTest: false,
      depthWrite: false,
      blending: THREE.NoBlending,
    });
    const q = new THREE.Mesh(plane, this.pm);
    q.frustumCulled = false;
    this.print.add(q);
    this.cam = new THREE.PerspectiveCamera(FOV, 1, 0.3, 40);
    // one canvas for all pictures: each is sent to the graphics card before the next one is painted
    this.cv = document.createElement('canvas');
    this.x = this.cv.getContext('2d', { willReadFrequently: true });
    this.U.strokeT.value = this.strokes();
    for (const id of [...ORDER, BONE, NOBODY]) this.tex[id] = { orn: this.ornament(id), seal: SIGN[id] && this.seal(id) };
    this.names();
    this.tiles();
  }
  /** what is on the canvas, as a texture that only has as many channels as it needs */
  send(ch, wrap) {
    const t = new THREE.CanvasTexture(this.cv);
    t.format = ch === 2 ? THREE.RGFormat : THREE.RedFormat;
    t.flipY = false;
    t.colorSpace = THREE.NoColorSpace;
    t.unpackAlignment = 1;
    if (wrap) t.wrapS = THREE.RepeatWrapping;
    t.anisotropy = 4;
    E.view.r.initTexture(t);
    return t;
  }
  blank(w, h) {
    this.cv.width = w;
    this.cv.height = h;
    this.x.setTransform(1, 0, 0, 1, 0, 0);
    this.x.fillStyle = '#000';
    this.x.fillRect(0, 0, w, h);
    return this.x;
  }
  strokes() {
    const x = this.blank(1536, 480);
    [0.75, 0.55, 0.9].forEach((dry, i) => {
      const y = 80 + i * 160,
        r = rng(911 + i * 77);
      brush(
        x,
        [
          [14, y],
          [770, y + (i - 1) * 5],
          [1524, y],
        ],
        138,
        '#fff',
        r,
        dry,
        46,
      );
      if (!i) spatter(x, 1200, y, 0, 320, 16, '#fff', r);
    });
    return this.send(1);
  }
  ornament(id) {
    const o = ORN[id] || ORN[NOBODY],
      N = 640,
      x = this.blank(N, N),
      two = document.createElement('canvas'),
      y = two.getContext('2d');
    two.width = two.height = N;
    for (const [k, col] of [
      ['A', '#f00'],
      ['B', '#0f0'],
    ]) {
      y.setTransform(1, 0, 0, 1, 0, 0);
      y.globalCompositeOperation = 'source-over';
      y.clearRect(0, 0, N, N);
      y.scale(N / 100, N / 100);
      y.fillStyle = '#fff';
      o[k](y, rng(177 + id.length * 31));
      // white is the layer, everything else is not: one channel for each
      y.setTransform(1, 0, 0, 1, 0, 0);
      y.globalAlpha = 1;
      for (const [how, c] of [
        ['destination-over', '#000'],
        ['multiply', col],
      ]) {
        y.globalCompositeOperation = how;
        y.fillStyle = c;
        y.fillRect(0, 0, N, N);
      }
      x.globalCompositeOperation = 'lighter';
      x.drawImage(two, 0, 0);
    }
    x.globalCompositeOperation = 'source-over';
    return this.send(2, true);
  }
  seal(id) {
    const x = this.blank(200, 200),
      r = rng(id.length * 53 + 7);
    x.scale(2, 2);
    // a stone that has been used for a long time
    const P = [];
    for (const [a, b, c, d] of [
      [4, 5, 95, 4],
      [95, 4, 96, 95],
      [96, 95, 4, 96],
      [4, 96, 4, 5],
    ])
      for (let i = 0; i < 14; i++) P.push([mix(a, c, i / 14) + (r() - 0.5) * 2.2, mix(b, d, i / 14) + (r() - 0.5) * 2.2]);
    poly(x, '#fff', ...P);
    x.strokeStyle = '#000';
    x.lineWidth = 2.6;
    x.strokeRect(9.5, 9.5, 81, 81);
    x.save();
    x.fillStyle = '#000';
    x.translate(50, 50);
    x.scale(0.8, 0.8);
    x.translate(-50, -50);
    SIGN[id](x);
    x.restore();
    return this.send(1);
  }
  /** all names in the present language */
  names() {
    const L = E.lang();
    if (this.lang === L) return;
    this.lang = L;
    for (const id of [...ORDER, BONE, NOBODY]) {
      const T = this.tex[id],
        W = 1280,
        H = 512,
        r = rng(id.length * 91 + 3),
        s = (NAMES[id] || CHARS[id].name)[L].toUpperCase(),
        c = this.cv.getContext('2d'),
        q = fit(c, s, W - 40, H * 0.8),
        up = q.h + 22, // the height of the capitals, and room for the breve of Й
        w = Math.ceil(q.w + 36),
        top = /[ЙЁÜÖ]/.test(s) ? q.size * 0.02 : 0,
        hh = Math.ceil(up + q.d + top + 12),
        x = this.blank(w, hh);
      x.save();
      x.translate(14, up + top - 6);
      word(x, s, q.size, '#fff');
      x.restore();
      for (let i = 0; i < 24; i++) {
        x.fillStyle = '#000';
        x.globalAlpha = 0.7 + r() * 0.3;
        x.fillRect(r() * w * 0.95, up - r() * q.h, (0.03 + r() ** 2 * 0.26) * w, Math.max(1.5, 5 * r()));
      }
      x.globalAlpha = 1;
      T.name?.dispose();
      T.name = this.send(1);
      T.asp = w / hh;
      T.cap = q.h / hh; // how much of the picture is letters
      T.foot = (hh - up - top + 6) / hh;
    }
  }
  /** a fighter in a small world of their own, where nothing else stands */
  actor(id, twin) {
    const key = id + (twin ? 2 : '');
    if (this.cast[key]) return this.cast[key];
    const scene = new THREE.Scene(),
      hemi = new THREE.HemisphereLight('#ffffff', '#404050', 0.5),
      sun = new THREE.DirectionalLight('#fff6e6', 3.5);
    scene.add(hemi, sun, sun.target);
    const own = Object.create(E.view, { scene: { value: scene }, F: { value: null }, mode: { value: 'select' }, actors: { value: [] }, speaker: { value: null, writable: true } }); // prettier-ignore
    let a;
    if (id === BONE) {
      a = { id, root: bone(), bone: true };
      scene.add(a.root);
    } else {
      a = new Actor(own, id, twin ? '#9fb0ff' : null);
      own.actors.push(a);
      if (id === 'salkhi') {
        a.boy = new Actor(own, 'boy');
        a.boyS = 'ride';
      }
    }
    return (this.cast[key] = { a, own, scene, hemi, sun, id });
  }
  /** on the right half of the screen everything is mirrored */
  right(S) {
    return S.i === 1 && !this.tall;
  }
  /** how they arrive */
  arrive(S) {
    const P = poseOf(S.id),
      one = !this.two && P.alone;
    if (one) return { clip: one[0], f: one[1], rate: 1, turn: one[2], alone: one };
    const [clip, f] = (this.right(S) && P.other) || P.land;
    return { clip, f, rate: 1, turn: P.turn };
  }
  /** one step of a fighter: clip, frame, where they look, side */
  pose(C, clip, f, turn, face, blend = 8) {
    const { a, own } = C;
    if (a.bone) return;
    a.play(clip, f, blend);
    a.place(0, 0, face);
    a.pivot.rotation.y = Math.PI / 2 - turn * RAD;
    if (a.scab) a.scab.k = clip === 'vic' ? ease((f - 84) / 8) : 0;
    extras(a, clip, f);
    a.physics(1.1);
    a.look.smear.value = a.look.flash.value = 0;
    if (a.kit?.in) {
      for (const m of [a.kit.low, a.kit.high, a.kit.big]) m.visible = false; // his shadow stays at home
      a.kit.in.material.uniforms.eye.value = clip === 'vic' ? ease((f - 96) / 14) : 0;
      if (clip === 'vic') a.kit.in.material.uniforms.look.value.set(0, 0);
    }
    if (a.boy) {
      if (clip === 'vic') rider({ r: { a } }, 90 + f);
      else own.rider(a, null, null);
      a.boy.root.visible = true;
      a.boy.trail.m.visible = false;
    }
    a.trail.m.visible = a.trail2.m.visible = false;
  }
  /** draws a fighter and prints them into `to`. cam is ready; look, ink and light as on their poster */
  shoot(C, to, w, h, side, scale) {
    const { r } = E.view,
      q = VIC[C.id] || {},
      L = q.look || { ink: '#0f1930', rim: '#fff3d2', light: [-0.7, 0.6] },
      lx = Math.abs(L.light[0]) * (side ? 1 : -1),
      ly = L.light[1],
      U = this.pm.uniforms,
      cam = this.cam,
      raw = this.raw;
    C.sun.color.set(L.key || '#fff6e6');
    C.sun.intensity = Math.max(3, L.keyI ?? 3.5);
    C.sun.position
      .set(lx * 5, ly * 5 + 1.5, L.front ?? 1.8)
      .applyQuaternion(cam.quaternion)
      .add(_v.set(0, 1.2, 0));
    C.sun.target.position.set(0, 1.2, 0);
    C.hemi.intensity = Math.max(0.34, L.hemiI ?? 0.5);
    const rim = toonUniforms.rimColor.value,
      dir = toonUniforms.rimDir.value,
      was = [rim.clone(), dir.clone()];
    rim.set(L.rim).multiplyScalar(1.8);
    dir.set(-lx, ly, -0.55).normalize();
    raw.setSize(w, h);
    r.setRenderTarget(raw);
    r.setClearColor(0, 0);
    r.clear();
    r.render(C.scene, cam);
    U.m.value = raw.texture;
    U.px.value.set(1 / w, 1 / h);
    U.dir.value.set(lx, ly).normalize();
    tone(L.ink, U.ink.value);
    tone(L.rim, U.rimC.value);
    U.rimW.value = 0.0085 * scale;
    U.lineW.value = 0.0065 * scale;
    r.setRenderTarget(to);
    r.render(this.print, this.eye);
    r.setRenderTarget(null);
    rim.copy(was[0]);
    dir.copy(was[1]);
  }
  targets(on) {
    const go = (t) => (t?.dispose(), null);
    if (!on) {
      this.raw = go(this.raw);
      for (const S of this.S) S.rt = S.rt?.map(go) && null;
      return;
    }
    this.raw ??= new THREE.WebGLRenderTarget(8, 8, { type: THREE.HalfFloatType, samples: E.view.quality ? 4 : 0 });
    for (const S of this.S) S.rt ??= [0, 1].map(() => new THREE.WebGLRenderTarget(8, 8, { depthBuffer: false }));
  }
  /** the small pictures, printed like the large ones. This also builds every shader and sends every skin to the graphics card */
  tiles() {
    this.targets(true);
    this.pic = {};
    const { r } = E.view,
      W = 220,
      H = 300,
      rt = new THREE.WebGLRenderTarget(W, H, { depthBuffer: false }),
      small = new THREE.WebGLRenderTarget(8, 8, { depthBuffer: false }),
      px = new Uint8Array(W * H * 4);
    for (const id of [...ORDER, BONE]) {
      const C = this.actor(id),
        a = C.a,
        c = document.createElement('canvas');
      c.width = W;
      c.height = H;
      if (a.bone) {
        a.root.rotation.set(0.5, 0.6, -0.5);
        this.aim(0, 0.05, 1.95, W / H, 0);
      } else {
        const [clip, f, turn, see, up, sx] = poseOf(id).tile;
        a.resetDyn = 3;
        for (let k = 5; k >= 0; k--) this.pose(C, clip, Math.max(0, f - k), turn, 1, 1);
        const h = a.bones.head.getWorldPosition(_v),
          j = a.bones.jaw?.getWorldPosition(new THREE.Vector3());
        this.aim((j && id === 'salkhi' ? (h.x + j.x) / 2 : h.x) + sx, h.y + up, see, W / H, h.z, 2);
      }
      this.shoot(C, rt, W, H, 0, H * 1.5);
      r.readRenderTargetPixels(rt, 0, 0, W, H, px);
      this.rehearse(C, small);
      const x = c.getContext('2d'),
        d = x.createImageData(W, H);
      for (let y = 0; y < H; y++)
        for (let i = 0; i < W; i++) {
          const s = ((H - 1 - y) * W + i) * 4,
            o = (y * W + i) * 4,
            al = px[s + 3];
          for (let k = 0; k < 3; k++) d.data[o + k] = al ? Math.min(255, (px[s + k] * 255) / al) : 0;
          d.data[o + 3] = al;
        }
      x.putImageData(d, 0, 0);
      this.pic[id] = c;
    }
    rt.dispose();
    small.dispose();
    // the flat sheets as well
    r.setRenderTarget(null);
    r.compile(this.flat, this.eye);
    r.setClearColor(0, 1);
    this.targets(false);
  }
  /** what somebody takes in their hand on the way (a falcon, a rope) has shaders of its own: each clip once, on a stamp of 8 x 8 */
  rehearse(C, small) {
    if (C.a.bone) return;
    const P = poseOf(C.id);
    this.aim(0, 1.2, 4, 1);
    for (const [clip, f] of [[P.lock[0], P.lock[2]], P.other, P.land].filter(Boolean)) {
      const to = f + (clip === P.land[0] ? 40 : 0);
      for (let k = 8; k >= 0; k--) this.pose(C, clip, Math.max(0, to - k), P.turn, 1, 1);
      this.shoot(C, small, 8, 8, 0, 8);
    }
  }
  /** the camera: looks at (x, y), `see` metres fit on its height */
  aim(x, y, see, asp, z = 0, low = 5) {
    const c = this.cam,
      d = see / 2 / Math.tan((FOV * RAD) / 2);
    c.aspect = asp;
    c.updateProjectionMatrix();
    c.position.set(x, y - Math.sin(low * RAD) * d, z + Math.cos(low * RAD) * d);
    c.lookAt(x, y, z);
    c.updateMatrixWorld();
  }

  // ---------- opening and closing
  get two() {
    return E.G.mode !== 'arcade' && E.G.mode !== 'story';
  }
  /** two people choose at the same time */
  get both() {
    return E.G.mode === 'two';
  }
  get list() {
    return [...(E.G.mode === 'story' ? ORDER.filter((c) => c !== 'mangas') : ORDER), BONE];
  }
  get calm() {
    return E.view.amp < 1;
  }
  /** turn 1: the first fighter stands already, the second is to be chosen (again) */
  open() {
    const { G, view, inp } = E;
    this.on = true;
    view.own = (dt) => this.frame(dt);
    view.mode = 'select';
    // the story and the night in the ger leave people behind who are not to be chosen
    if (!this.list.includes(G.p[0])) this.keep(0, ORDER[0]);
    if (this.two && !ORDER.includes(G.p[1])) G.p[1] = ORDER[1];
    this.names();
    if (!this.warm) for (const t of Object.values(view.faces)) view.r.initTexture(t); // they open their mouths here for the first time
    this.warm = true;
    this.targets(true);
    this.size();
    inp.two = this.both;
    this.roll = null;
    this.sent = false;
    this.dwell = 0;
    const [A, B] = this.S;
    for (const S of this.S)
      Object.assign(S, { id: null, was: null, C: null, swap: false, t: 9, locked: false, lt: 9, run: null, slot: null, hot: false });
    this.build();
    A.locked = this.two && G.turn === 1;
    if (A.locked) A.lt = 9;
    this.set(A, G.p[0]);
    if (this.two) this.set(B, G.turn === 1 || this.both ? G.p[1] : NOBODY);
    this.draw();
    this.lay(1e3);
  }
  /** the language has changed */
  relang() {
    this.names();
    for (const S of this.S) {
      if (S.n1) S.g[1].material.uniforms.nameT.value = S.n1.name;
      if (S.n0) S.g[0].material.uniforms.nameT.value = S.n0.name;
    }
    this.build();
    this.draw();
  }
  /** called for every other screen, too */
  close() {
    if (!this.on) return;
    this.on = false;
    const { view } = E;
    view.own = null;
    view.cut = true;
    this.targets(false);
    for (const S of this.S) for (const m of [...S.g, ...S.b]) for (const k of ['m', 'nameT', 'ornT']) if (m.material.uniforms[k]) m.material.uniforms[k].value = null; // prettier-ignore
    this.pm.uniforms.m.value = null;
    clearTimeout(this.dwell);
    $('#grid').replaceChildren();
    view.r.setClearColor(0, 1);
    view.size();
  }
  size() {
    const { r, quality } = E.view,
      w = innerWidth,
      h = innerHeight,
      pr = Math.min(devicePixelRatio, [1, 1.6, 2][quality], 2200 / Math.max(w, h));
    r.setPixelRatio(pr);
    r.setSize(w, h, false);
    this.w = w;
    this.h = h;
    this.pr = pr;
    this.q = quality;
    this.asp = w / h;
    this.tall = w < h;
    this.U.asp.value = this.asp;
    this.dock();
  }
  dock() {
    const d = $('#dock').getBoundingClientRect();
    this.dockY = d.height ? d.top / innerHeight : 0.78;
    $('#select').style.setProperty('--dock', `${Math.round(innerHeight - d.top)}px`);
  }

  // ---------- where everything stands
  /** the places of side i: from the tables SLOT, in heights of the screen */
  place(i) {
    const a = this.asp,
      even = this.both || (this.S[0].locked && this.S[1].locked) || this.sent,
      act = !this.two ? 1 : even ? 0.5 : E.G.turn === i ? 1 : 0,
      T = SLOT[this.tall ? 'tall' : 'wide'],
      q = this.two ? T[i][act * 2] : T.solo,
      low = !this.tall && this.h < 520 ? 0.02 : 0;
    return {
      act,
      sp: this.two ? T.border[even ? 1 : E.G.turn * 2] * (this.tall ? 1 : a) : 9,
      n: [q.name[0] * a, q.name[1] + low, q.name[2] * a, q.name[3]],
      f: [q.body[0] * a, q.body[1], q.body[2]],
      cut: q.ink * a,
      st: [q.seal[0] * a, this.tall ? q.seal[1] : this.dockY - q.seal[1], q.seal[2]],
      floor: q.floor,
      text: q.text,
    };
  }
  /** moves everything to its place; dt seconds, or a lot of them at once */
  lay(dt) {
    const k = this.calm && dt < 1 ? 1 - Math.exp(-dt * 9) : 1 - Math.exp(-dt * 15);
    for (const S of this.S) {
      if (!this.two && S.i) continue;
      const P = this.place(S.i);
      if (!S.slot) S.slot = P;
      else {
        const go = (a, b) => (Array.isArray(a) ? a.map((v, j) => mix(v, b[j], k)) : mix(a, b, k));
        for (const q of ['sp', 'n', 'f', 'cut', 'st']) S.slot[q] = go(S.slot[q], P[q]);
        S.slot.act = P.act;
        S.slot.floor = P.floor;
      }
    }
  }

  // ---------- somebody else
  set(S, id) {
    if (S.id === id) return;
    S.was = S.id;
    S.id = id;
    S.t = 0;
    S.flip = 1 - S.flip; // the last picture of the one before stays in the other texture
    S.seed = (S.seed || 0) + 7.3;
    const other = this.S[1 - S.i];
    S.swap = other.id === id && !other.swap; // the same fighter twice: the one who comes second wears the second colour
    S.C = id === NOBODY ? null : other.C && other.C === this.cast[id] ? this.actor(id, true) : this.actor(id);
    if (S.C && !S.C.a.bone) {
      S.C.a.resetDyn = 3;
      S.C.a.name = null;
      S.run = this.arrive(S);
      if (S.C.a.boy) S.C.a.boy.resetDyn = 3;
    } else S.run = null;
    this.dress(S, id);
  }
  /** the colours, the name and the ornament of a fighter on a sheet; the sheet behind it gets those of the one before */
  dress(S, id) {
    const U = S.g[1].material.uniforms,
      B = S.g[0].material.uniforms;
    for (const k of ['cA', 'cB', 'cC', 'cP', 'c1', 'c2', 'k1', 'k2']) B[k].value.copy(U[k].value);
    for (const k of ['nameT', 'ornT']) B[k].value = U[k].value;
    S.o0 = S.o1;
    S.n0 = S.n1;
    const p = palOf(id),
      o = (S.o1 = ORN[id] || ORN[NOBODY]),
      { swap } = S;
    const [A, C] = swap ? [p.C, p.A] : [p.A, p.C];
    tone(A, U.cA.value);
    tone(p.B, U.cB.value);
    tone(C, U.cC.value);
    tone(p.P, U.cP.value);
    const c1 = swap ? blend(p.C, p.B, 0.28) : tone(o.ca || p.A2 || p.A),
      c2 = swap ? blend(p.C, p.B, 0.45) : tone(o.cb || p.G || p.A2 || p.A);
    U.c1.value.copy(c1);
    U.c2.value.copy(c2);
    U.k1.value.copy(tone(p.B)).lerp(c1, 0.2);
    U.k2.value.copy(tone(p.B)).lerp(c2, 0.26);
    S.n1 = this.tex[id];
    U.nameT.value = S.n1.name;
    U.ornT.value = S.n1.orn;
    const W = S.swish.material.uniforms;
    tone(A, W.cA.value);
    tone(p.B, W.cB.value);
    tone(C, W.cC.value);
    tone(p.P, W.cP.value);
    S.ink = p.B;
    S.stampC = C;
    S.accent = p.T || '#' + new THREE.Color(p.A).lerp(new THREE.Color(p.P), 0.45).getHexString();
    S.a = A;
    S.c = C;
    S.p = p.P;
  }
  /** somebody looks at a fighter; i is the side that is choosing */
  pick(id, i = this.who, dir = 0) {
    const S = this.S[i],
      { snd } = E;
    if (!this.on || this.roll?.S === S || S.id === id || S.locked) return;
    if (!dir) dir = Math.sign(this.list.indexOf(id) - this.list.indexOf(S.id)) || 1;
    S.dir = dir;
    this.set(S, id);
    if (id !== BONE) this.keep(i, id);
    const now = performance.now();
    if (now - (this.heard || 0) > 70) {
      this.heard = now;
      const [s, v] = id === BONE ? ['shelf', 0.8] : poseOf(id).hear[0];
      snd.play('swing_l', 0.45, i ? 0.3 : -0.3);
      snd.play(s, v, 0, 0.06);
    } else snd.play('ui_move');
    this.draw();
  }
  keep(i, id) {
    const { G } = E;
    G.p[i] = id;
    if (i === 0) [G.stage, G.time] = [CHARS[id].stage];
  }
  /** who chooses now, when only one can: the mouse, a finger, one gamepad */
  get who() {
    return this.both ? (this.S[0].locked ? 1 : 0) : E.G.turn;
  }

  // ---------- buttons
  /** a direction or a button, from side i if it is known */
  nav(k, i) {
    if (this.sent) return;
    const S = this.S[i ?? this.who],
      row = this.list;
    if (k === 'left' || k === 'right') {
      if (this.busy) this.pass();
      const T = this.S[i ?? this.who],
        n = row.indexOf(T.id);
      T.hot = false;
      this.marks();
      return this.pick(row[(n + (k === 'right' ? 1 : row.length - 1)) % row.length], T.i, k === 'right' ? 1 : -1);
    }
    if (k === 'ok') {
      if (this.busy && (!this.both || this.S.every((q) => q.locked))) return this.pass();
      if (S.hot) return $('#opts [data-a=keys]')?.click();
      return this.lock(S.i);
    }
    if (k === 'up' || k === 'down') {
      const b = $('#opts [data-a=level]');
      if (b) return b.click();
      S.hot = k === 'down' && !!$('#opts [data-a=keys]');
      return this.marks();
    }
    if (k === 'esc' || k === 'back') return this.back(i);
  }
  /** a gamepad: with two players it belongs to one of them */
  pad(k, index) {
    if (!this.both) return this.nav(k);
    const i = [0, 1].find((q) => E.inp.mine(q).some((p) => p.index === index)) ?? 0;
    this.nav(k, this.S[i].locked && k !== 'back' ? 1 - i : i);
  }
  /** the keyboard. Two players: left half and right half, until one of them is ready; then all of it belongs to the other */
  key(e) {
    if (!this.both || e.repeat) return false;
    const own = (q) => [...DIRS, ...ACTS].find((a) => MAP.two[q][a].includes(e.code));
    const q = [0, 1].find(own) ?? (/^(Numpad)?Enter$/.test(e.code) ? 1 : -1);
    if (q < 0) return false;
    const a = own(q) || 'ok',
      k = { l: 'left', r: 'right', u: 'up', d: 'down' }[a] || 'ok',
      i = this.S[q].locked && !this.S[1 - q].locked ? 1 - q : q;
    this.nav(k, i);
    return true;
  }
  back(i) {
    const { G, snd } = E;
    snd.play('ui_move');
    if (this.roll) return this.stopRoll();
    if (this.both) {
      const S = i !== undefined && this.S[i].locked ? this.S[i] : this.S.findLast((q) => q.locked);
      return S ? this.free(S) : E.leave();
    }
    if (this.S[G.turn].locked) return this.free(this.S[G.turn]);
    if (!G.turn) return E.leave();
    G.turn = 0;
    this.free(this.S[0]);
    this.S[1].dir = -1;
    this.set(this.S[1], NOBODY);
    this.draw();
  }
  free(S) {
    S.locked = false;
    S.lt = 9;
    if (S.C && !S.C.a.bone) S.run = this.arrive(S);
    if (S.C) S.C.own.speaker = null;
    E.snd.hush();
    this.draw();
  }
  /** one of them is showing who they are */
  get busy() {
    return this.S.some((S) => S.locked && S.lt < LOCK);
  }
  lock(i = this.who) {
    const S = this.S[i],
      { snd } = E;
    if (!this.on || S.locked || this.sent) return;
    if (this.roll) return this.stopRoll();
    if (S.id === BONE) return this.throw(S);
    if (S.id === NOBODY) return;
    S.locked = true;
    S.lt = 0;
    S.hit = false;
    const P = poseOf(S.id),
      [clip, f, to, rate, turn] = P.lock;
    S.run = { clip, f, to, rate, turn: (this.right(S) && P.front) || turn, lock: true };
    if (!this.calm) this.kick = 1;
    for (const [n, v] of [P.hear[1]]) snd.play(n, v);
    const C = CHARS[S.id];
    if (S.C.a.boy) S.C.own.speaker = { who: 'boy', side: 0 }; // she says nothing: the boy on her back does
    snd.say('line_' + S.id, E.voice(S.id), E.tx(C.line), E.lang() ? 'mn' : 'en');
    this.live.textContent = `${E.tx(C.name)}. ${shown(E.tx(C.line))}`;
    this.draw();
  }
  /** the show of the one who was taken is over, or somebody does not want to see it */
  pass() {
    const { G } = E;
    for (const S of this.S) if (S.locked) S.lt = Math.max(S.lt, LOCK);
    if (this.both ? this.S.every((S) => S.locked) : !this.two || G.turn) return this.end();
    if (this.both) return;
    G.turn = 1;
    this.S[1].dir = 1;
    this.set(this.S[1], G.p[1]);
    E.snd.play('swing_h', 0.5);
    this.draw();
  }
  end() {
    if (!this.on || this.sent) return;
    this.sent = true; // once: from here the next screen has the buttons
    E.G.turn = this.two ? 1 : 0;
    E.done();
  }

  // ---------- the ankle bone
  throw(S) {
    const row = this.list.filter((c) => c !== BONE),
      last = E.G.p[S.i],
      pool = row.filter((c) => c !== last),
      to = pool[Math.floor(Math.random() * pool.length)];
    // it runs over the tiles from the right, ever slower, and stops on somebody
    const n = row.length + row.length - row.indexOf(to);
    this.roll = { S, to, n, i: 0, t: 0, dur: 0.95 };
    E.snd.play('shelf', 0.9);
    this.boneAt(row.length);
    this.draw();
  }
  boneAt(j, y = 0, turn = 0) {
    const el = $('#bone'),
      row = this.list,
      a = this.cells?.[row[Math.floor(j)]],
      b = this.cells?.[row[Math.min(row.length - 1, Math.ceil(j))]];
    if (!a) return;
    const k = j - Math.floor(j),
      m = (p, q) => [p.offsetLeft + p.offsetWidth / 2, p.offsetTop + p.offsetHeight / 2, p.offsetHeight].map((v, i) => mix(v, [q.offsetLeft + q.offsetWidth / 2, q.offsetTop + q.offsetHeight / 2, q.offsetHeight][i], k)), // prettier-ignore
      [x, z, h] = m(a, b);
    el.classList.add('on');
    el.style.transform = `translate(${x}px,${z - y * h}px) translate(-50%,-50%) rotate(${turn}deg)`;
  }
  rolling(dt) {
    const R = this.roll,
      row = this.list,
      N = row.length - 1;
    R.t += dt;
    const k = out3(R.t / R.dur) * R.n, // steps from the right end, once around if it must
      at = (((N - k) % N) + N) % N;
    if (Math.floor(k) !== R.i) {
      R.i = Math.floor(k);
      const c = row[Math.round(at) % N];
      for (const id in this.cells) this.cells[id].classList.toggle('hit', id === c);
      E.snd.play('step_rug', 0.7);
    }
    this.boneAt(at, 0.35 * Math.abs(Math.sin(k * Math.PI)) * (1 - R.t / R.dur) + 0.1, k * -140);
    if (R.t >= R.dur) this.stopRoll();
  }
  /** it lies still. Who it chose is only chosen, not taken: throw again or press once more */
  stopRoll() {
    const { S, to } = this.roll;
    this.roll = null;
    $('#bone').classList.remove('on');
    for (const id in this.cells) this.cells[id].classList.remove('hit');
    E.snd.play('caught', 0.6);
    this.pick(to, S.i, -1);
  }

  // ---------- words and buttons
  build() {
    const g = $('#grid'),
      { tx } = E;
    this.cells = {};
    g.replaceChildren();
    for (const id of this.list) {
      const b = document.createElement('button'),
        p = palOf(id);
      b.dataset.id = id;
      b.style.setProperty('--a', p.A);
      b.style.setProperty('--b', p.B);
      b.style.setProperty('--c', p.C);
      b.style.setProperty('--p', p.P);
      b.setAttribute('aria-label', id === BONE ? E.t('chance') : tx(CHARS[id].name));
      b.innerHTML = '<i class="fire"></i><i class="bg"></i><span class="cut"></span><b class="m m1"></b><b class="m m2"></b>';
      b.querySelector('.cut').append(this.pic[id]);
      b.onpointermove = (e) => {
        if (e.pointerType !== 'mouse' || (!e.movementX && !e.movementY) || this.over === id) return;
        this.over = id;
        clearTimeout(this.dwell);
        this.dwell = setTimeout(() => this.over === id && !this.busy && !this.roll && this.pick(id), 55); // passing over is not choosing
      };
      b.onpointerleave = () => ((this.over = null), clearTimeout(this.dwell));
      b.onclick = () => {
        clearTimeout(this.dwell);
        const late = this.busy && !this.both; // they are still showing themselves: this one is meant for the other side
        if (late) this.pass();
        if (!this.on || this.sent || this.roll) return;
        if (this.S[this.who].id === id && !late) this.lock();
        else this.pick(id);
      };
      this.cells[id] = b;
      g.append(b);
    }
    const bone = document.createElement('i');
    bone.id = 'bone';
    const c = document.createElement('canvas');
    [c.width, c.height] = [this.pic[BONE].width, this.pic[BONE].height];
    c.getContext('2d').drawImage(this.pic[BONE], 0, 0);
    bone.append(c);
    g.append(bone);
  }
  marks() {
    const { t } = E,
      [A, B] = this.S;
    for (const id in this.cells) {
      const b = this.cells[id],
        p1 = A.id === id,
        p2 = this.two && B.id === id;
      b.classList.toggle('p1', p1);
      b.classList.toggle('p2', p2);
      b.classList.toggle('ok1', p1 && A.locked);
      b.classList.toggle('ok2', p2 && B.locked);
      b.setAttribute('aria-pressed', p1 || p2);
      b.querySelector('.m1').textContent = this.both ? '1' : t('markYou');
      b.querySelector('.m2').textContent = this.both ? '2' : t('markCpu');
    }
    const keys = $('#opts [data-a=keys]');
    keys?.classList.toggle('hot', A.hot || B.hot);
  }
  facts(S) {
    const { t, tx } = E,
      id = S.id;
    if (id === NOBODY) return '';
    if (id === BONE)
      return `<div class="f-nm">${tx(NAMES[BONE])}</div><b class="f-ti">${t('chance')}</b><div class="f-st">${t('chanceD')}</div>`;
    const c = CHARS[id],
      P = poseOf(id),
      bars = ['power', 'reach', 'speed']
        .map(
          (k, i) =>
            `<span><em>${t(k)}</em><i class="f-b" role="img" aria-label="${c.stats[i]} / 5">${[1, 2, 3, 4, 5].map((n) => `<u class="${n <= c.stats[i] ? 'f' : ''}"></u>`).join('')}</i></span>`,
        ) // prettier-ignore
        .join(''),
      who = this.both ? S.i : 0,
      sp = promptLabel(who, 'sp', this.both),
      arrow = ['', '→', '↓'];
    return `<div class="f-nm">${tx(c.name)}</div><b class="f-ti">${tx(c.title)}</b><div class="f-st">${tx(c.style)}</div><div class="f-nu"><span><strong>${c.hp}</strong><em>${t('health')}</em></span><span class="f-hd h${P.hard}"><strong>${t(['easy', 'normal', 'hard'][P.hard])}</strong><em>${t('toPlay')}</em></span></div><div class="f-bs">${bars}</div><ul class="f-sp">${['s1', 's2', 's3'].map((k, i) => `<li><kbd>${arrow[i] ? `${arrow[i]} ` : ''}${sp}</kbd>${tx(c.moves[k].name)}</li>`).join('')}</ul><p class="f-ln">${shown(tx(c.line))}</p>`; // prettier-ignore
  }
  draw() {
    if (!this.on) return;
    const { G, t } = E;
    $('#pickT').textContent = this.both ? t('pick') : G.turn === 0 ? t('pick') : t('pick2');
    $('#select').className = `scr on ${this.two ? (this.both ? 'duo' : 'pair') : 'solo'} t${G.turn}`;
    for (const S of this.S) {
      const w = $('#w' + S.i),
        P = !this.two && S.i ? null : this.place(S.i),
        show = P && S.id !== NOBODY;
      const h = show ? this.facts(S) : '';
      if (w._h !== h) {
        w._h = h;
        w.innerHTML = h;
        w.classList.remove('new');
        void w.offsetWidth;
        w.classList.add('new');
      }
      w.classList.toggle('off', !P || P.act === 0);
      w.classList.toggle('lock', S.locked);
      w.classList.toggle('done', S.locked && S.lt >= LOCK);
      w.style.top = P?.text ? `${Math.round(P.text * innerHeight)}px` : '';
      if (S.a) {
        w.style.setProperty('--a', S.accent);
        w.style.setProperty('--c', S.c);
        w.style.setProperty('--p', S.p);
        w.style.setProperty('--b', S.ink);
      }
    }
    const S = this.S[this.who];
    this.live.textContent = S.id === BONE ? t('chance') : CHARS[S.id] ? E.tx(CHARS[S.id].name) : '';
    this.marks();
    const o = [`<button class="btn" data-a="back">${t('back')}</button>`];
    if (G.mode !== 'two' && G.mode !== 'train')
      o.push(`<button class="btn" data-a="level">${t('level')}: <b>${t(['easy', 'normal', 'hard'][G.level])}</b></button>`);
    if (G.mode === 'two')
      o.push(`<button class="btn" data-a="keys">${t('keysB')}: <b>${settings.layoutTitle('two', E.lang())}</b></button>`);
    const word = S.id === BONE ? t('toss') : this.two ? t('next') : t('fight');
    o.push(`<button class="btn go" data-a="go">${word}</button>`);
    const h = o.join(''),
      box = $('#opts');
    if (box._h !== h || !box.children.length) {
      const had = document.activeElement?.dataset?.a;
      box._h = h;
      box.innerHTML = h;
      for (const b of box.children) b.onclick = () => this.button(b.dataset.a);
      if (had) box.querySelector(`[data-a=${had}]`)?.focus();
    }
    this.dock();
  }
  button(a) {
    if (this.sent) return;
    const { G, snd, store } = E;
    if (a === 'back') this.back();
    if (a === 'level') {
      G.level = (G.level + 1) % 3;
      store.set('level', G.level);
      snd.play('ui_move');
      this.draw();
    }
    if (a === 'keys') {
      for (const S of this.S) S.hot = false;
      E.prefs(() => ((E.inp.two = this.both), this.draw()), 'keys', true);
    }
    if (a === 'go') {
      if (this.busy && (!this.both || this.S.every((q) => q.locked))) this.pass();
      else this.lock();
    }
  }

  // ---------- a picture
  frame(dt) {
    if (!this.on) return;
    const { view } = E,
      r = view.r;
    dt = Math.min(dt, 0.1);
    if (innerWidth !== this.w || innerHeight !== this.h || view.quality !== this.q) {
      this.size();
      this.draw();
      for (const S of this.S) S.slot = null;
    }
    this.t += dt;
    if (this.roll) this.rolling(dt);
    let ready = false;
    const wait = $('#over').classList.contains('on'); // the settings lie on top: nobody goes on without us
    for (const S of this.S) {
      S.t += dt;
      if (!wait && S.locked && S.lt < LOCK && (S.lt += dt) >= LOCK) ready = true;
    }
    if (ready && !this.sent) {
      if (!this.both || (this.S.every((S) => S.locked) && !this.busy)) this.pass();
      else this.draw();
      if (!this.on) return;
    }
    this.lay(dt);
    const U = this.U,
      T = this.t;
    this.kick *= Math.exp(-dt * 11);
    U.time.value = T;
    let shk = 0,
      zoom = 1 + 0.004 * Math.sin(T * 0.4);
    if (!this.calm) {
      for (const S of this.S) if (S.id && S.t < 0.4 && S.t > 0.12) shk = Math.max(shk, 0.007 * Math.exp((0.12 - S.t) * 22));
      zoom += 0.075 * this.kick;
      shk = Math.max(shk, 0.012 * this.kick);
    }
    U.zoom.value = zoom;
    U.shk.value.set(Math.sin(T * 97) * shk, Math.cos(T * 113) * shk);
    // the border
    const sl = this.S[0].slot,
      two = this.two,
      n = this.tall ? [0.24, 1] : [1, 0.2],
      l = Math.hypot(...n),
      c = this.tall ? 0.24 * this.asp * 0.5 : 0.1;
    if (two) this.sp.value.set(n[0] / l, n[1] / l, (sl.sp + c) / l);
    this.border.visible = two;
    const act = this.S[this.who];
    this.border.material.uniforms.wide.value = this.tall ? 0.045 : 0.075;
    tone('#120c0e', this.border.material.uniforms.cB.value);
    tone('#fbf1da', this.border.material.uniforms.cP.value);
    for (const S of this.S) this.side(S, dt, two || !S.i);
    const F = this.floor.material.uniforms,
      fl = sl.floor && !two ? sl.floor : this.dockY - (this.tall ? 0.022 : 0.028);
    F.y0.value = fl;
    F.rise.value = this.tall ? (sl.floor && !two ? 0.055 : 0.02) : 0.03;
    tone(act.ink, F.cB.value);
    tone(act.c, F.cC.value);
    // the sheets, one on the other
    r.setRenderTarget(null);
    r.setClearColor(0x120c0e, 1);
    r.render(this.flat, this.eye);
    view.pace?.(dt);
  }
  side(S, dt, on) {
    const [G0, G1] = S.g,
      [B0, B1] = S.b,
      calm = this.calm,
      two = this.two;
    for (const m of [G0, G1, B0, B1, S.swish, S.stamp, S.aura]) m.visible = false;
    if (!on || !S.id) return;
    const wipe = S.t < 0.5 && S.was,
      a = this.asp,
      sl = S.slot;
    S.sg.value = two ? (S.i ? 1 : -1) : 0;
    // the way of the brush: across their side, in the direction in which somebody went along the row
    const d = (S.dir || 1) * (this.tall ? 0.94 : 0.9),
      dy = S.dir < 0 ? 0.43 : -0.43,
      ends = [0, a].flatMap((x) => [0, 1].map((y) => x * d + y * dy)),
      lo = Math.min(...ends) + (two && !this.tall && (S.i ? S.dir >= 0 : S.dir < 0) ? a * 0.3 : 0),
      hi = Math.max(...ends) - (two && !this.tall && (S.i ? S.dir < 0 : S.dir >= 0) ? a * 0.3 : 0);
    S.wp.value.set(d, dy, wipe && !calm ? mix(lo + 0.14, hi + 1.05, S.t / (SWEEP * 1.8)) : 99, S.seed || 0);
    G1.visible = true;
    G0.visible = !!wipe;
    this.ground(S, G1, S.o1, S.n1, sl, S.t);
    if (wipe) this.ground(S, G0, S.o0, S.n0, sl, 9);
    G1.material.uniforms.al.value = wipe && calm ? ease(S.t / 0.22) : 1;
    S.swish.visible = !!wipe && !calm;
    this.taste(S, sl);
    // the figure
    const C = S.C;
    if (C) {
      this.step(S, dt);
      this.portrait(S, C, sl);
      B1.visible = true;
      this.body(S, B1, S.rt[S.flip], calm ? 1 : clamp((S.t - 0.03) / 0.15), S.ink);
      B1.material.uniforms.al.value = wipe && calm ? ease(S.t / 0.22) : 1;
    }
    if (wipe && S.had?.[1 - S.flip]) {
      B0.visible = true;
      this.body(S, B0, S.rt[1 - S.flip], 1, S.ink);
      B0.material.uniforms.al.value = calm ? 1 - ease(S.t / 0.22) : 1;
      B0.material.uniforms.keep.value = calm ? 0 : -1;
    }
    // taken: a flash, and the seal comes down
    const fl = S.locked && !calm && S.lt < 0.05 ? 1 : 0;
    G1.material.uniforms.fl.value = fl;
    B1.material.uniforms.fl.value = fl;
    if (S.locked) {
      const u = S.stamp.material.uniforms,
        q = clamp((S.lt - 0.2) / 0.1);
      if (q > 0) {
        if (q >= 1 && !S.hit) {
          S.hit = true;
          if (S.lt < LOCK) {
            E.snd.play('pin', 1);
            E.snd.play('sub_l', 0.8);
            if (!calm) this.kick = Math.max(this.kick, 0.45);
          }
        }
        S.stamp.visible = true;
        const z = sl.st[2] * (calm ? 1 : 1 + 1.4 * (1 - q) ** 2);
        u.at.value.set(sl.st[0], sl.st[1], z, z);
        u.al.value = calm ? q : 0.4 + 0.6 * q;
        u.m.value = this.tex[S.id].seal;
        tone(/khuder|zairan|mangas/.test(S.id) ? S.p : '#c3301f', u.cC.value); // red on red would not be seen
      }
    }
  }
  /** a little of what they do to a place (js/aura.js), once the brush has gone and before they are taken */
  taste(S, sl) {
    const [kind, front, again] = TASTE[S.id] || [];
    let t = S.t - 0.45;
    if (!kind || t < 0 || (this.tall && kind > 4) || (S.locked && this.two) || (this.calm && front) || (this.calm && kind === 5)) return;
    if (again) t %= again;
    const U = S.aura.material.uniforms;
    S.aura.visible = true;
    S.aura.renderOrder = front ? 6 : 3.5;
    U.kind.value = kind;
    U.cut.value.copy(S.g[1].material.uniforms.cut.value); // never where the words are
    U.cutS.value = S.g[1].material.uniforms.cutS.value;
    U.t.value = this.calm ? 9 : t;
    U.d.value = S.i && !this.tall ? -1 : 1;
    U.z.value = sl.f[2];
    U.f.value.set(sl.f[0], sl.f[1]);
    tone(S.ink, U.ink.value);
    tone(S.p, U.pap.value);
  }
  ground(S, m, o, T, sl, t) {
    const U = m.material.uniforms,
      time = this.t,
      [nx, ny, nw, nh] = sl.n,
      [fx, fy] = sl.f,
      calm = this.calm,
      z = this.tall ? (this.two ? 0.55 : 0.62) : this.two ? 0.94 : 1.08;
    // the name: as large as its place allows
    const h = Math.min(nh / T.cap, nw / T.asp / Math.cos(LEAN)),
      w = h * T.asp,
      slam = calm ? 1 : 1 + 0.55 * (1 - out3((t - 0.03) / 0.13)) ** 1.5,
      mid = T === this.tex[NOBODY],
      x = mid ? fx - w / 2 : S.i && !this.tall ? nx - w * 0.99 : nx,
      y = mid ? fy + (this.tall ? 0.2 : 0.42) : S.i && !this.tall ? ny + 0.02 : ny;
    U.nm.value.set(x + 0.0016 * Math.sin(time * 0.5) * (calm ? 0 : 1), y + h * T.foot * 0.4, h, T.asp);
    U.nmK.value = slam * (1 + 0.006 * Math.sin(time * 0.33));
    U.nmD.value = 0.03 + (calm ? 0 : 0.14 * (1 - out3((t - 0.12) / 0.16)));
    for (const [l, p, q, wv] of [
      [U.l1, o.a, o.ma, U.wv1],
      [U.l2, o.b, o.mb, U.wv2],
    ]) {
      const dir = S.i && !this.tall ? -1 : 1,
        land = calm ? 1 : 1 + 0.25 * (1 - out3((t - 0.02) / 0.3));
      l.value.set(
        fx + p[0] * z * dir,
        (this.tall ? fy - 0.1 : 0) + p[1] * (this.tall ? z : 1),
        p[2] * z * land * (1 + (q.b || 0) * Math.sin(time * 0.9)),
        (q.r || 0) * time * dir + (q.s || 0) * Math.sin(time * 0.6) - LEAN,
      );
      wv.value = q.w || 0;
    }
    // the field behind Erkhem stops, and sinks to its knees
    if (o === ORN.erkhem) l2sink(U.l2.value, calm ? 1 : ease((t - 0.6) / 0.7));
    U.run.value.set(0, o.mb.x || 0);
    const s = this.tall ? [1, 0.16] : [1, 0.24],
      k = Math.hypot(...s);
    U.cut.value.set(s[0] / k, s[1] / k, (sl.cut + s[1] * 0.5) / k);
    U.cutS.value = S.i && !this.tall ? 1 : -1;
    U.cutW.value = this.tall ? 0.045 : this.two ? 0.075 : 0.1;
  }
  step(S, dt) {
    const { a } = S.C;
    if (a.bone) {
      const k = this.roll?.S === S ? 16 : 0.7;
      a.spin = (a.spin || 0) + dt * k;
      a.root.rotation.set(0.5 + (this.roll ? a.spin * 0.7 : 0.25 * Math.sin(a.spin)), a.spin, -0.45);
      return;
    }
    const R = S.run,
      P = poseOf(S.id),
      fd = a.fd;
    let f = R.f;
    R.f += dt * 60 * (R.rate || 1) * (R.lock || S.t > 0.12 || this.calm ? 1 : 0.5);
    if (R.to && R.f > R.to) {
      // the accent of the move: from here it only breathes
      R.f = R.to + (1 - Math.exp(-(R.f - R.to) / 30)) * 6;
      f = Math.min(f, R.to + 6);
      if (S.lt >= LOCK && !this.sent) {
        const { clip, turn, alone } = this.arrive(S);
        S.run = { clip, f: fd[clip].h ?? 0, turn, alone, slow: 1 };
      }
    }
    if (P.then && R.clip === P.land[0] && R.f >= fd[R.clip].n - 1) S.run = { clip: P.then, f: 0, turn: P.turn, slow: 1 };
    S.turn = R.f === R.f && S.t < 0.05 ? R.turn : mix(S.turn ?? R.turn, R.turn, 1 - Math.exp(-dt * 14));
    this.pose(
      S.C,
      R.clip,
      f,
      S.turn + 2.5 * Math.sin(this.t * 0.45),
      this.right(S) ? (P.back === 2 && !R.lock ? 1 : -1) : P.back && !R.lock && !R.alone ? -1 : 1,
      R.slow ? 14 : 5,
    );
    const loud = E.snd.said && !E.snd.said.dead && S.locked && S.lt < 4 ? E.snd.mouth() : 0;
    a.express(
      loud > 0.62 ? 'shout' : loud > 0.16 ? 'talk' : S.locked && S.lt < 0.5 && S.id !== 'tomor' ? 'shout' : a.blink() ? 'blink' : null,
    );
  }
  /** draws a figure and prints it into the texture of its side */
  portrait(S, C, sl) {
    const P = C.a.bone ? { top: 0.72, h: 2.7 } : poseOf(C.id),
      [, crown, size] = sl.f,
      wide = (S.wide = this.tall ? Math.min(1.1, this.asp * 1.5) : 1.25),
      [tall, room] = S.run?.lock ? P.lock.slice(5) : S.run?.alone?.slice(3) || [],
      k = S.t < 0.02 ? 1 : 0.16,
      top = (S.top = mix(S.top ?? P.top, tall || P.top, k)), // a horse that rears needs more room
      see = (S.see = mix(S.see ?? P.h, room || P.h, k)) / size,
      px = Math.min(this.pr, 1500 / this.h) * this.h,
      H = Math.max(8, Math.round(px)),
      W = Math.max(8, Math.round(px * wide));
    this.aim(0.02 * Math.sin(this.t * 0.3), top - (0.5 - crown) * see, see, W / H);
    const rt = S.rt[S.flip];
    rt.setSize(W, H);
    this.shoot(C, rt, W, H, this.right(S), H);
    (S.had ??= [])[S.flip] = true;
  }
  /** lays the printed figure on the screen; k 0 to 1: it lands */
  body(S, m, rt, k, ink) {
    const U = m.material.uniforms,
      e = 1 - out3(k),
      z = 1 + 0.2 * e + (S.locked && !this.calm ? 0.05 * Math.exp(-S.lt * 5) + 0.03 : 0);
    U.m.value = rt.texture;
    U.at.value.set(S.slot.f[0], 0.5 - 0.05 * e - (z - 1) * 0.35, (S.wide / 2) * z, 0.5 * z);
    U.tw.value = 0.06 * e * (S.dir || 1);
    U.off.value.set((S.i ? 0.016 : -0.016) / S.wide, 0.012);
    tone(ink, U.cS.value);
    tone(S.p, U.cF.value);
    tone(ink, U.cF.value);
    U.sg.value = this.tall && this.two ? S.sg.value : 0;
    if (m === S.b[1]) U.keep.value = this.calm ? 0 : 1;
  }
}
