// The choice of the ground they will meet on, «Дэвжээ»: the real place fills the screen, alive, with the two of them small in it.
// Left and right go from place to place under one stroke of the brush, up and down turn the hour. Then, before the opening of the
// pair, a moment of two poster halves that clash (VS). js/main.js knows only: init, arena, update, nav, close.
import * as THREE from 'three';
import { PAL } from './stage.js';
import { ARENAS, TIMES, hourName, where } from './places.js';
import { ARENA_TEXT, CHARS } from './data.js';
import { rng, brush, spatter, hammer, horns, cloud, trident, grain, poly, fit, word } from './poster.js';
import { Clash } from './clash.js';
const TAU = Math.PI * 2,
  clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)),
  io = (t) => ((t = clamp(t)), t * t * (3 - 2 * t)),
  out3 = (t) => 1 - (1 - clamp(t)) ** 3,
  mix = (a, b, k) => a + (b - a) * k,
  IDS = [...Object.keys(ARENAS), 'any'];

// ---------- the flat colours of a place: A ground, C second, P paper, B ink; an hour may have its own
const INK = {
  naadam: { A: '#d2302a', C: '#f0b02c', P: '#fdf3dc', B: '#1a0d10', sunset: { A: '#23539f', C: '#ff9a4a' } },
  orkhon: {
    ...{ A: '#d8501f', C: '#5b2b63', P: '#fff0d2', B: '#1e0d18' },
    dawn: { A: '#c65a63', C: '#3d4a86' },
    clear: { A: '#1d6fc0', C: '#f2b632' },
    overcast: { A: '#4c5d6a', C: '#b9402c', P: '#f6efdf' },
    night: { A: '#2c55b0', C: '#9fd0ff', B: '#070c20', P: '#f1f6ff' },
  },
  altai: {
    ...{ A: '#2f6ba0', C: '#d8402c', P: '#f7fbff', B: '#0f1a2a' },
    dawn: { A: '#c4604e', C: '#34598f' },
    sunset: { A: '#6b3f8e', C: '#ff9c6e' },
    night: { A: '#2a4c9c', C: '#cfe0ff', B: '#080e22' },
  },
  khuvsgul: {
    ...{ A: '#12806f', C: '#6b4bd0', P: '#eefcf6', B: '#060d22' },
    dawn: { A: '#b9566a', C: '#2f5f94', B: '#141426' },
    clear: { A: '#0f66b4', C: '#ff7a3c', B: '#071c30' },
    still: { A: '#33489a', C: '#8fb4ff' },
  },
  waste: {
    A: '#e0561a',
    C: '#8a1512',
    P: '#ffe9c9',
    B: '#120609',
    noon: { A: '#a8301c', C: '#f3c46c' },
    night: { A: '#b8281a', C: '#ff8a3a' },
  },
  home: {
    A: '#c1521c',
    C: '#1f57a6',
    P: '#ffeccb',
    B: '#160c0c',
    cold: { A: '#2f4fa0', C: '#ff9a48' },
    dark: { A: '#8e2f2a', C: '#f0a03c' },
  },
  any: { A: '#b3261f', C: '#d9a03a', P: '#fdf3dc', B: '#15100f' },
};
const _f = new THREE.Vector3(),
  _r = new THREE.Vector3(),
  _d = new THREE.Vector3(),
  UP = new THREE.Vector3(0, 1, 0);
const ink = (p, h) => ({ ...INK[p], ...INK[p][h] });

// ---------- the flight over each place. p, t: where the camera goes and what it looks at; there and back again in 2 * sec seconds
const FLY = {
  naadam: {
    sec: 15,
    p: [
      [5.4, 0.6, 7.6],
      [3.4, 1.4, 9.4],
      [-2.4, 3.3, 11.2],
    ],
    t: [
      [0, 2.6, -5],
      [0, 2.2, -5],
      [0, 1.9, -5],
    ],
    fov: 38,
  },
  orkhon: {
    sec: 17,
    p: [
      [-8.2, 6.4, 9.4],
      [-6.2, 5.0, 11],
      [-1.5, 2.6, 12],
    ],
    t: [
      [2.4, 0.9, -7],
      [1.8, 1.4, -7],
      [0.6, 2.0, -7],
    ],
    fov: 40,
  },
  altai: {
    sec: 15,
    p: [
      [5.0, 0.5, 7.6],
      [1.6, 1.1, 9.6],
      [-4.2, 2.6, 10.6],
    ],
    t: [
      [-0.6, 2.6, -5],
      [0, 2.3, -5],
      [0.3, 2.0, -5],
    ],
    fov: 40,
  },
  khuvsgul: {
    sec: 16,
    p: [
      [-3.6, 0.42, 7.8],
      [-0.6, 0.8, 9.0],
      [3.2, 2.2, 10.2],
    ],
    t: [
      [0, 3.5, -8],
      [0, 3.1, -8],
      [0, 2.5, -8],
    ],
    fov: 46,
  },
  waste: {
    sec: 15,
    p: [
      [5.2, 0.35, 8.0],
      [3.6, 0.8, 9.4],
      [1.6, 2.3, 10.6],
    ],
    t: [
      [0, 2.9, -8],
      [0, 2.6, -8],
      [0, 2.2, -8],
    ],
    fov: 40,
  },
  home: {
    sec: 14,
    p: [
      [-2.6, 0.4, 6.4],
      [-0.4, 0.7, 7.2],
      [2.4, 1.6, 7.4],
    ],
    t: [
      [0, 1.75, -2],
      [0, 1.6, -2],
      [0, 1.25, -2],
    ],
    fov: 42,
  },
};
/** what is heard when a place is there */
const CALL = {
  naadam: ['cheer', 0.4],
  orkhon: ['neigh', 0.35],
  altai: ['wind', 0.7],
  khuvsgul: ['crack', 0.5],
  waste: ['onebeat', 0.8],
  home: ['shelf', 0.7],
};

// ---------- small pictures in flat ink: w by h, drawn once
const line = (x, col, lw, ...p) => {
  x.strokeStyle = col;
  x.lineWidth = lw;
  x.lineJoin = x.lineCap = 'round';
  x.beginPath();
  p.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b)));
  x.stroke();
};
const disc = (x, px, py, q, col) => {
  x.fillStyle = col;
  x.beginPath();
  x.arc(px, py, q, 0, TAU);
  x.fill();
};
const gerInk = (x, cx, y, s, wall, roof) => {
  poly(x, wall, [cx - s, y], [cx + s, y], [cx + s * 0.96, y - s * 0.62], [cx - s * 0.96, y - s * 0.62]);
  poly(x, roof, [cx - s * 1.06, y - s * 0.58], [cx + s * 1.06, y - s * 0.58], [cx + s * 0.22, y - s * 1.12], [cx - s * 0.22, y - s * 1.12]);
};
/** a war banner: a pole, a ring of hair, a point */
const tug = (x, cx, y, h, pole, hair) => {
  line(x, pole, h * 0.035, [cx, y], [cx, y - h]);
  poly(x, hair, [cx - h * 0.09, y - h * 0.82], [cx + h * 0.09, y - h * 0.82], [cx + h * 0.12, y - h * 0.42], [cx - h * 0.12, y - h * 0.42]);
  x.save();
  x.translate(cx, y - h * 0.84);
  trident(x, h * 0.24, pole);
  x.restore();
};
const PICTURE = {
  naadam(x, w, h, c) {
    poly(x, '#3f93d6', [0, 0], [w, 0], [w, h], [0, h]);
    disc(x, w * 0.26, h * 0.26, h * 0.13, c.P);
    poly(x, '#2f6d3c', [0, h * 0.56], [w * 0.3, h * 0.36], [w * 0.62, h * 0.52], [w, h * 0.34], [w, h], [0, h]);
    for (let i = 0; i < 11; i++) {
      const X = (i + 0.4) * w * 0.094,
        y = h * (0.74 + (i % 2) * 0.05);
      poly(
        x,
        ['#d2302a', '#f0b02c', '#1a3f86', '#7a4a2a'][i % 4],
        [X - h * 0.09, h],
        [X + h * 0.09, h],
        [X + h * 0.05, y],
        [X - h * 0.05, y],
      );
      disc(x, X, y - h * 0.04, h * 0.05, '#7c4527');
      poly(x, c.B, [X - h * 0.07, y - h * 0.06], [X + h * 0.07, y - h * 0.06], [X, y - h * 0.17]);
    }
    tug(x, w * 0.58, h * 0.94, h * 0.84, c.B, c.P);
    tug(x, w * 0.8, h * 0.98, h * 0.84, c.B, c.P);
  },
  orkhon(x, w, h, c) {
    poly(x, '#e8703a', [0, 0], [w, 0], [w, h], [0, h]);
    disc(x, w * 0.7, h * 0.3, h * 0.17, '#ffe2a0');
    poly(x, '#7d3a5c', [0, h * 0.42], [w * 0.26, h * 0.2], [w * 0.55, h * 0.46], [w * 0.8, h * 0.3], [w, h * 0.44], [w, h], [0, h]);
    poly(x, '#a8752e', [0, h * 0.52], [w, h * 0.48], [w, h], [0, h]);
    x.fillStyle = '#ffd9a0';
    x.beginPath();
    x.moveTo(w, h * 0.54);
    x.bezierCurveTo(w * 0.45, h * 0.55, w * 0.95, h * 0.72, w * 0.5, h * 0.78);
    x.bezierCurveTo(w * 0.15, h * 0.83, w * 0.1, h * 0.92, w * 0.05, h);
    x.lineTo(w * 0.52, h);
    x.bezierCurveTo(w * 0.6, h * 0.88, w * 1.05, h * 0.82, w * 0.98, h * 0.68);
    x.bezierCurveTo(w * 0.93, h * 0.6, w * 0.8, h * 0.6, w, h * 0.585);
    x.fill();
    gerInk(x, w * 0.28, h * 0.68, h * 0.2, c.P, c.B);
  },
  altai(x, w, h, c) {
    poly(x, '#5f93bd', [0, 0], [w, 0], [w, h], [0, h]);
    poly(
      x,
      '#2d5680',
      [w * 0.08, h * 0.72],
      [w * 0.4, h * 0.1],
      [w * 0.66, h * 0.5],
      [w * 0.82, h * 0.3],
      [w, h * 0.55],
      [w, h * 0.8],
      [0, h * 0.8],
    );
    poly(
      x,
      '#fff',
      [w * 0.4, h * 0.1],
      [w * 0.52, h * 0.31],
      [w * 0.44, h * 0.28],
      [w * 0.39, h * 0.42],
      [w * 0.33, h * 0.3],
      [w * 0.25, h * 0.42],
    );
    x.fillStyle = '#e6eff6';
    x.beginPath();
    x.moveTo(0, h * 0.8);
    x.quadraticCurveTo(w * 0.5, h * 0.58, w, h * 0.78);
    x.lineTo(w, h);
    x.lineTo(0, h);
    x.fill();
    for (let i = 0; i < 9; i++) {
      const q = (i - 4) / 4;
      tug(x, w * (0.5 + q * 0.42), h * (0.9 - 0.13 * (1 - q * q)), h * (0.4 + 0.06 * q * q), c.B, i === 4 ? '#d8402c' : c.B);
    }
  },
  khuvsgul(x, w, h, c) {
    poly(x, '#0f2350', [0, 0], [w, 0], [w, h], [0, h]);
    for (let i = 0; i < 9; i++) {
      const X = w * (0.04 + i * 0.12),
        y = h * (0.1 + 0.09 * Math.sin(i * 1.3));
      poly(
        x,
        i % 3 === 2 ? '#7a5be0' : '#2fc79a',
        [X, y + h * 0.36],
        [X + w * 0.055, y + h * 0.3],
        [X + w * 0.1, y - h * 0.04],
        [X + w * 0.05, y],
      );
    }
    poly(x, '#dbe9f8', [0, h * 0.56], [w * 0.24, h * 0.36], [w * 0.5, h * 0.54], [w * 0.72, h * 0.4], [w, h * 0.56]);
    poly(x, '#1d4c74', [0, h * 0.55], [w, h * 0.55], [w, h], [0, h]);
    const L = [
      [0, 0.72, 0.3, 0.66, 0.44, 0.8, 0.8, 0.7, 1, 0.76],
      [0.3, 0.66, 0.36, 0.55],
      [0.44, 0.8, 0.36, 1],
      [0.8, 0.7, 0.88, 1],
    ];
    for (const q of L) line(x, '#bfeaf4', h * 0.018, ...Array.from({ length: q.length / 2 }, (_, i) => [q[i * 2] * w, q[i * 2 + 1] * h]));
    poly(x, c.B, [w * 0.6, h * 0.62], [w * 0.88, h * 0.62], [w * 0.78, h * 0.44], [w * 0.7, h * 0.44]);
    for (const q of [-0.05, 0, 0.05]) line(x, c.B, h * 0.02, [w * 0.74, h * 0.46], [w * (0.74 + q), h * 0.24]);
  },
  waste(x, w, h, c) {
    poly(x, '#7c1a16', [0, 0], [w, 0], [w, h], [0, h]);
    disc(x, w * 0.5, h * 0.46, h * 0.3, '#ffb45c');
    poly(x, '#4a0f12', [0, h * 0.62], [w * 0.2, h * 0.46], [w * 0.4, h * 0.6], [w * 0.78, h * 0.42], [w, h * 0.62], [w, h], [0, h]);
    poly(x, '#c23c1a', [0, h * 0.74], [w, h * 0.7], [w, h], [0, h]);
    for (const [q, s] of [
      [0.2, 0.62],
      [0.52, 0.76],
      [0.86, 0.6],
    ])
      for (const d of [1, -1]) {
        x.strokeStyle = c.P;
        x.lineCap = 'round';
        x.lineWidth = h * 0.045;
        x.beginPath();
        x.moveTo(w * q + d * h * 0.24 * s, h * 0.95);
        x.quadraticCurveTo(w * q + d * h * 0.42 * s, h * (0.95 - 0.7 * s), w * q + d * h * 0.04, h * (0.95 - s));
        x.stroke();
      }
  },
  home(x, w, h, c) {
    poly(x, '#5a1f14', [0, 0], [w, 0], [w, h], [0, h]);
    const cx = w * 0.5,
      cy = h * 0.3;
    for (let i = 0; i < 30; i++) {
      const a = (i / 30) * TAU;
      line(
        x,
        i % 2 ? '#8a3518' : '#7a2c16',
        h * 0.03,
        [cx + Math.cos(a) * w * 0.17, cy + Math.sin(a) * h * 0.17],
        [cx + Math.cos(a) * w, cy + Math.sin(a) * h * 1.2],
      );
    }
    x.save();
    x.translate(cx, cy);
    x.scale(1, 0.72);
    disc(x, 0, 0, h * 0.3, '#e8802c');
    disc(x, 0, 0, h * 0.23, '#28498f');
    for (const a of [0.3, 1.35, 2.4])
      line(x, '#e8802c', h * 0.045, [-Math.cos(a) * h * 0.24, -Math.sin(a) * h * 0.24], [Math.cos(a) * h * 0.24, Math.sin(a) * h * 0.24]);
    x.restore();
    poly(x, c.B, [cx - h * 0.05, h * 0.7], [cx + h * 0.05, h * 0.7], [cx + h * 0.03, cy], [cx - h * 0.03, cy]);
    poly(x, c.B, [cx - h * 0.24, h * 0.7], [cx + h * 0.24, h * 0.7], [cx + h * 0.2, h], [cx - h * 0.2, h]);
    poly(x, '#ffc04a', [cx - h * 0.1, h * 0.78], [cx + h * 0.1, h * 0.78], [cx + h * 0.1, h * 0.92], [cx - h * 0.1, h * 0.92]);
  },
  any(x, w, h, c) {
    poly(x, c.A, [0, 0], [w, 0], [w, h], [0, h]);
    x.save();
    x.translate(w * 0.5, h * 0.36);
    horns(x, h * 0.5, h * 0.035, '#8e1a17');
    x.restore();
    bones(x, w, h, c.P, c.B);
  },
};
/** four anklebones as they have fallen: waisted, two knuckles at one end */
function bones(x, w, h, col, ink) {
  for (const [X, Y, a, s] of [
    [0.26, 0.38, -0.5, 1],
    [0.63, 0.3, 0.9, 0.9],
    [0.42, 0.72, 0.25, 1.05],
    [0.79, 0.68, -0.9, 0.95],
  ]) {
    x.save();
    x.translate(w * X, h * Y);
    x.rotate(a);
    x.scale(h * 0.19 * s, h * 0.19 * s);
    const shape = () => {
      x.beginPath();
      x.moveTo(-0.62, -0.9);
      x.bezierCurveTo(-0.3, -1.15, -0.12, -0.8, 0, -0.78);
      x.bezierCurveTo(0.12, -0.8, 0.3, -1.15, 0.62, -0.9);
      x.bezierCurveTo(0.95, -0.55, 0.42, -0.25, 0.44, 0.05);
      x.bezierCurveTo(0.46, 0.35, 0.86, 0.5, 0.6, 0.88);
      x.bezierCurveTo(0.35, 1.12, -0.35, 1.12, -0.6, 0.88);
      x.bezierCurveTo(-0.86, 0.5, -0.46, 0.35, -0.44, 0.05);
      x.bezierCurveTo(-0.42, -0.25, -0.95, -0.55, -0.62, -0.9);
    };
    shape();
    x.lineWidth = 0.34;
    x.strokeStyle = ink;
    x.stroke();
    x.fillStyle = col;
    x.fill();
    x.lineWidth = 0.13;
    x.lineCap = 'round';
    x.beginPath();
    x.moveTo(0, -0.4);
    x.lineTo(0, 0.42);
    x.stroke();
    x.restore();
  }
}
/** an hour as a round picture: the sky of the place in two flat bands, and what stands in it */
function medal(x, s, place, hour) {
  const P = { ...PAL[place], ...TIMES[place]?.[hour] },
    c = s / 2,
    [a, b, d] =
      P.sky ||
      { '': ['#3a1410', '#8e3416', '#ff9a3c'], cold: ['#0c1230', '#22386e', '#6f8fd8'], dark: ['#12080f', '#33161c', '#c4602a'] }[hour],
    night = !!P.stars || hour === 'cold';
  x.save();
  x.beginPath();
  x.arc(c, c, c * 0.94, 0, TAU);
  x.clip();
  poly(x, a, [0, 0], [s, 0], [s, s], [0, s]);
  poly(x, b, [0, s * 0.34], [s, s * 0.26], [s, s], [0, s]);
  poly(x, d, [0, s * 0.62], [s, s * 0.56], [s, s], [0, s]);
  if (place === 'home') {
    if (night) moon(x, c, c * 0.86, s * 0.2, '#e6eeff', b);
    else {
      x.fillStyle = hour ? '#ffb04a' : '#ffe08a';
      x.beginPath();
      x.moveTo(c, s * (hour ? 0.4 : 0.2));
      x.bezierCurveTo(s * 0.76, s * 0.5, s * 0.72, s * 0.8, c, s * 0.8);
      x.bezierCurveTo(s * 0.28, s * 0.8, s * 0.3, s * 0.56, c, s * (hour ? 0.4 : 0.2));
      x.fill();
    }
  } else {
    const y = s * (0.66 - Math.min(0.44, P.sun[1] * 1.05)),
      col = P.sun[2];
    if (hour === 'ice')
      for (let i = 0; i < 5; i++)
        poly(
          x,
          i % 2 ? '#8b6cf0' : '#3fe0ad',
          [s * (0.1 + i * 0.18), s * 0.62],
          [s * (0.2 + i * 0.18), s * 0.56],
          [s * (0.26 + i * 0.18), s * 0.1],
          [s * (0.17 + i * 0.18), s * 0.18],
        );
    else if (P.sun[3] < 0.01)
      for (const [f, g] of [
        [0.28, 0.24],
        [0.5, 0.4],
        [0.7, 0.2],
        [0.76, 0.5],
        [0.3, 0.56],
      ])
        disc(x, s * f, s * g, s * 0.045, '#f6f3ea');
    else if (night && P.stars >= 1) moon(x, c, y, s * 0.17, col, b);
    else {
      disc(x, c, y, s * 0.17, col);
      if (P.sun[1] > 0.3)
        for (let i = 0; i < 8; i++) {
          const g = (i / 8) * TAU;
          line(
            x,
            col,
            s * 0.045,
            [c + Math.cos(g) * s * 0.23, y + Math.sin(g) * s * 0.23],
            [c + Math.cos(g) * s * 0.3, y + Math.sin(g) * s * 0.3],
          );
        }
    }
    poly(
      x,
      (P.mount || ['#222'])[0],
      [0, s * 0.74],
      [s * 0.3, s * 0.6],
      [s * 0.55, s * 0.73],
      [s * 0.8, s * 0.62],
      [s, s * 0.72],
      [s, s],
      [0, s],
    );
  }
  x.restore();
}
function moon(x, px, py, q, col, back) {
  disc(x, px, py, q, col);
  disc(x, px + q * 0.52, py - q * 0.22, q * 0.86, back);
}

// ---------- the name
const LEAN = -0.085;
const ORNAMENT = {
  naadam: (x, u, c) => (x.translate(u * 9, u * 2), trident(x, u * 30, c)),
  orkhon: (x, u, c) => (x.translate(u * 6, u * -5), cloud(x, u * 10, u * 1.5, c)),
  altai: (x, u, c) => {
    for (let i = 0; i < 9; i++)
      poly(x, c, [i * u * 3.6, 0], [i * u * 3.6 + u * 1.1, 0], [i * u * 3.6 + u * 1.1, -u * 14], [i * u * 3.6, -u * 15.5]);
  },
  khuvsgul: (x, u, c) => {
    for (const q of [
      [0, 0, 9, -5, 13, -13, 24, -16],
      [9, -5, 20, -3, 30, 0],
      [13, -13, 9, -21],
      [20, -3, 23, 5],
    ])
      line(x, c, u * 0.9, ...Array.from({ length: q.length / 2 }, (_, i) => [q[i * 2] * u, q[i * 2 + 1] * u]));
  },
  waste: (x, u, c) => {
    for (let i = 0; i < 4; i++) {
      x.strokeStyle = c;
      x.lineWidth = u * 2.2;
      x.lineCap = 'round';
      x.beginPath();
      x.moveTo(i * u * 8, 0);
      x.quadraticCurveTo(i * u * 8 + u * 9, -u * 9, i * u * 8 + u * 2, -u * 19);
      x.stroke();
    }
  },
  home: (x, u, c) => {
    x.translate(u * 12, -u * 8);
    x.strokeStyle = c;
    x.lineWidth = u * 1.8;
    x.beginPath();
    x.ellipse(0, 0, u * 12, u * 10, 0, 0, TAU);
    x.stroke();
    for (const a of [0.3, 1.35, 2.4])
      line(x, c, u * 1.2, [-Math.cos(a) * u * 12, -Math.sin(a) * u * 10], [Math.cos(a) * u * 12, Math.sin(a) * u * 10]);
  },
  any: (x, u, c) => (x.translate(u * 12, -u * 8), horns(x, u * 17, u * 1.2, c)),
};
/** W by H is the plate, low the height of the line of words at its foot; the letters lean with the brush */
function plate(cv, W, H, text, c, id, low) {
  cv.width = W;
  cv.height = H;
  const x = cv.getContext('2d'),
    u = H / 100,
    r = rng(977 + id.length * 131),
    L = text.toUpperCase().split('|'),
    two = L.length > 1,
    f = L.map((s) => fit(x, s, W * (two ? 0.62 : 0.66), H * (two ? 0.28 : 0.46)));
  if (two) f.forEach((q, i) => q.size > f[1 - i].size * 1.35 && (f[i] = scale(q, (f[1 - i].size * 1.35) / q.size)));
  const wide = Math.max(...f.map((q, i) => q.w + (i ? W * 0.06 : 0))) + W * 0.06,
    end = Math.min(W * 0.97, wide + u * 34),
    gap = u * 5,
    tall = f.reduce((n, q) => n + q.h, 0) + (two ? gap + f[0].d * 0.6 : 0),
    foot = H * 0.95 - low - W * 0.035 - f.at(-1).d, // the letters stand here
    mid = foot - tall * 0.52;
  x.translate(0, W * 0.04);
  x.rotate(LEAN);
  // colour first, wide and dry; ink under the letters, wet: it carries the line of words
  brush(
    x,
    [
      [-W * 0.06, mid + u * 3],
      [W * 0.4, mid - u * 2],
      [end, mid + u * 2],
    ],
    tall * 0.96,
    c.A,
    r,
    0.42,
  );
  x.save();
  x.translate(wide + u * 1, mid + u * 14);
  x.scale(1.35, 1.35);
  ORNAMENT[id](x, u, c.C);
  x.restore();
  brush(
    x,
    [
      [-W * 0.05, foot + u * 12.5],
      [W * 0.3, foot + u * 12],
      [Math.min(W * 0.99, Math.max(wide * 1.05, W * 0.8)), foot + u * 11.5],
    ],
    u * 16,
    c.B,
    r,
    0.26,
  );
  let y = foot - tall + f[0].h;
  L.forEach((s, i) => {
    const q = f[i],
      X = W * 0.055 + i * W * 0.06;
    for (const [d, col] of [
      [0.05, c.B],
      [0, c.P],
    ]) {
      x.save();
      x.translate(X + q.size * d * 0.9, y + q.size * d);
      word(x, s, q.size, col);
      x.restore();
    }
    if (i < L.length - 1) y += f[i + 1].h + gap + q.d * 0.6;
  });
  spatter(x, end * 0.96, mid - tall * 0.3, -0.4, W * 0.16, 12, c.A, r);
}
const scale = (q, k) => Object.fromEntries(Object.entries(q).map(([a, v]) => [a, v * k]));

// ---------- the screen
const CSS = `#arena{--a:#d2302a;--c:#f0b02c;--p:#fdf3dc;--b:#15100f;overflow:hidden;color:var(--p);touch-action:none}
#arena.pre{display:block;pointer-events:none}#arena.pre>:not(.wipe,.calm){visibility:hidden}#arena.pre~#corner{opacity:0;pointer-events:none;transition:opacity .08s}#arena>*{position:absolute}#arena canvas{display:block}
#arena .shade{inset:0;pointer-events:none;background:linear-gradient(0deg,#0b0709d0,#0b070900 26%)}
#arena .wipe{inset:0;pointer-events:none;visibility:hidden}#arena .wipe canvas{position:absolute;top:-6%;height:112%;left:-45%;width:190%}
#arena .calm{inset:0;background:#0d0710;opacity:0;pointer-events:none}
#arena .plate{left:0;bottom:var(--dock);width:var(--pw);height:var(--ph);pointer-events:none}
#arena .say{margin:0;left:4.4vw;bottom:calc(var(--dock) + var(--ph)*.015);font:800 clamp(16px,3.1vh,33px)/1.2 var(--txt);transform:rotate(-4.87deg);transform-origin:0 100%;max-width:62vw}
#arena .in{animation:arIn .26s cubic-bezier(.15,1.5,.4,1) both}#arena .say.in{animation:arSay .3s .08s ease-out both}
@keyframes arIn{from{opacity:0;transform:translateX(-9%) scale(1.12)}}@keyframes arSay{from{opacity:0;transform:translateX(-5vw) rotate(-4.87deg)}}
#arena .head{left:0;top:max(12px,2.6vh);margin:0;padding:.16em 1.1em .24em 4.4vw;font-size:clamp(24px,4.6vh,44px);background:var(--b);clip-path:polygon(0 0,100% 0,calc(100% - .7em) 100%,0 100%)}
#arena .tiles{left:50%;transform:translateX(-50%);bottom:var(--low);display:flex;gap:var(--gap);height:var(--th)}
#arena .tiles button{position:relative;width:var(--tw);height:100%;padding:0;transform:skewX(-12deg);background:var(--ink);transition:transform .13s cubic-bezier(.2,1.5,.4,1);flex:none}
#arena .tiles i{position:absolute;inset:0;overflow:hidden;border:3px solid var(--ink)}#arena .tiles canvas{position:absolute;left:-14%;top:0;width:128%;height:100%;transform:skewX(12deg);filter:brightness(.62) saturate(.8);transition:filter .13s}
#arena .tiles .on{transform:skewX(-12deg) translateY(-9%) scale(1.1);z-index:1}#arena .tiles .on i{border-color:var(--p);box-shadow:0 5px 0 var(--a)}#arena .tiles .on canvas,#arena .tiles button:hover canvas{filter:none}
#arena .tiles img{position:absolute;left:3px;top:-11px;width:30px;height:30px;object-fit:cover;border:2px solid var(--gold);background:var(--khadag);transform:skewX(0);border-radius:2px}#arena .tiles img.b{border-color:var(--door);left:auto;right:3px}
#arena .go,#arena .back{bottom:calc(var(--low) + (var(--th) - 48px)/2);min-height:48px;font:italic 900 clamp(22px,3.6vh,32px)/1 var(--big);transform:skewX(-12deg);padding:4px 22px 7px;box-shadow:0 4px 0 var(--ink)}#arena .go{right:max(18px,3vw);background:var(--a)}#arena .back{left:max(18px,3vw);background:#170e1ccc;box-shadow:none}#arena .go:hover,#arena .back:hover{background:var(--door)}
#arena .ring{right:0;top:var(--ry);width:0;height:0;--r:var(--rr)}
#arena .ring::before{content:"";position:absolute;left:calc(var(--rr)*-.84);top:calc(var(--rr)*-1);width:calc(var(--rr)*2);height:calc(var(--rr)*2);border-radius:50%;border:5px solid var(--b);box-shadow:inset 0 0 0 3px var(--a);opacity:.9}
#arena .ring button{position:absolute;left:calc(var(--rr)*.16 - var(--rm)/2);top:calc(var(--rm)/-2);width:var(--rm);height:var(--rm);padding:0;border-radius:50%;transition:transform .34s cubic-bezier(.3,.9,.3,1),opacity .3s;transform:rotate(calc(var(--g)*1deg)) translateX(calc(var(--rr)*-1)) rotate(calc(var(--g)*-1deg)) scale(var(--s));opacity:var(--o)}
#arena .ring canvas{width:100%;height:100%;border-radius:50%;box-shadow:0 0 0 3px var(--b)}#arena .ring .on canvas{box-shadow:0 0 0 3px var(--p),0 0 0 7px var(--b)}
#arena .hour{right:calc(var(--rr)*.84 + var(--rm)*.72);top:var(--ry);transform:translateY(-50%) skewX(-12deg);white-space:nowrap;font:italic 900 clamp(22px,4.2vh,40px)/1 var(--big);background:var(--b);padding:.12em .6em .2em}
#arena.any .ring,#arena.any .hour{visibility:hidden}
#arena{--dock:calc(var(--low) + var(--th) + 1.6vh);--low:3vh;--th:11.5vh;--tw:clamp(64px,8.2vw,158px);--gap:clamp(5px,.6vw,12px);--pw:60vw;--ph:50vh;--ry:37vh;--rr:min(23vh,190px);--rm:clamp(50px,9vh,88px)}
@media(max-height:520px){#arena{--low:8px;--th:54px;--tw:66px;--gap:4px;--ry:41vh;--rr:100px;--rm:56px;--pw:58vw;--ph:50vh}#arena .go,#arena .back{padding:4px 14px 6px;font-size:21px}#arena .tiles img{width:22px;height:22px;top:-9px}}
@media(max-aspect-ratio:1/1){#arena{--low:74px;--th:60px;--tw:calc((100vw - 58px)/7);--gap:5px;--ry:23vh;--rr:min(118px,15vh);--rm:56px;--pw:96vw;--ph:27vh}#arena .go,#arena .back{bottom:14px}#arena .say{font-size:17px;max-width:84vw}#arena .tiles canvas{left:-60%;width:220%}#arena .tiles img{width:22px;height:22px;top:-10px}}
#clash{position:fixed;inset:0;z-index:5;overflow:hidden;display:none;cursor:pointer}#clash.on{display:block}#clash canvas{position:absolute;display:block}`;
let E, // what main.js lends: view, snd, store, G, t(), tx(), lang(), faces(), show()
  el,
  S = null, // the open screen, or null
  clash;
const q = (s) => el.querySelector(s),
  span = (k, v) => el.style.setProperty(k, v);
export function init(h) {
  E = h;
  document.head.append(Object.assign(document.createElement('style'), { textContent: CSS }));
  el = Object.assign(document.createElement('section'), { id: 'arena', className: 'scr' });
  el.innerHTML = `<div class="wipe"><canvas></canvas><canvas></canvas></div><div class="calm"></div><div class="shade"></div><canvas class="plate" aria-hidden="true"></canvas><p class="say" role="status"></p><h2 class="head big"></h2><div class="hour" aria-hidden="true"></div><div class="ring" role="group"></div><button class="btn back"></button><div class="tiles" role="group"></div><button class="btn go"></button>`;
  document.querySelector('#over').before(el);
  clash = new Clash(E);
  q('.back').onclick = () => nav('back');
  q('.go').onclick = () => nav('ok');
  // a finger on the picture turns it
  let at = null;
  el.addEventListener('pointerdown', (e) => (at = e.target.closest('button') ? null : [e.clientX, e.clientY]));
  el.addEventListener('pointerup', (e) => {
    if (!at) return;
    const x = e.clientX - at[0],
      y = e.clientY - at[1];
    at = null;
    if (Math.max(Math.abs(x), Math.abs(y)) < 36) return;
    nav(Math.abs(x) > Math.abs(y) ? (x < 0 ? 'right' : 'left') : y < 0 ? 'down' : 'up');
  });
  let late;
  addEventListener('resize', () => {
    clearTimeout(late);
    late = setTimeout(() => S && (words(), wipeInk(), (S.print = 0.5)), 120);
  });
}
/** choose an arena. The brush comes over the screen that is still there; when it covers everything, ready() is called and this one opens
    under it. done(): the place is in G.stage and G.time, and the VS has been seen; back(): to the fighters */
export function arena({ done, back, ready }) {
  const { G, store } = E,
    was = [G.stage, G.time],
    home = CHARS[G.p[0]].stage;
  let [p, h] = (store.get('arena', '') || '').split(' ');
  if (!IDS.includes(p)) [p, h] = [home];
  S = {
    done,
    back,
    ready,
    was,
    pre: true,
    i: IDS.indexOf(p),
    hour: {},
    x: -1,
    step: '',
    t: 0,
    fly: 0,
    idle: 0,
    walk: 1,
    print: 0.7,
    tw: null,
    cast: false,
  };
  for (const k in ARENAS) S.hour[k] = ARENAS[k].first;
  if (ARENAS[p]?.hours.includes(h || '')) S.hour[p] = h || '';
  if (p === 'any') S.at = home;
  el.classList.add('pre');
  wipeInk();
  E.snd.play('swing_h', 0.7);
  sweep();
}
/** covered: the other screen goes, this one is there */
function open() {
  const { view } = E;
  S.pre = false;
  el.classList.remove('pre');
  E.show('arena');
  S.ready?.();
  view.mode = 'arena';
  view.F = null;
  view.aim = aim;
  tiles();
  hush(true);
}
const id = () => IDS[S.i],
  /** the place that is to be seen: for the bones it is whatever comes by */
  place = () => (id() === 'any' ? S.at || 'naadam' : id());
/** the place is quieter than its music everywhere else: here one should hear where one is */
function hush(on) {
  const { snd } = E,
    t = snd.x?.currentTime;
  if (t === undefined) return;
  snd.mus.gain.cancelScheduledValues(t);
  snd.amb.gain.cancelScheduledValues(t);
  snd.mus.gain.setTargetAtTime(on ? 0.13 : 0.34, t, 0.25);
  snd.amb.gain.setTargetAtTime(on ? 1.5 : 0.8, t, 0.25);
}
function tiles() {
  const { G, tx, faces } = E,
    f = faces();
  q('.head').textContent = E.t('arena');
  q('.back').textContent = E.t('back');
  q('.go').textContent = E.t('enter');
  q('.tiles').innerHTML = IDS.map((k) => {
    const [a, b] = G.p.map((c) => c && CHARS[c].stage === k);
    return `<button data-p="${k}" aria-label="${tx(ARENA_TEXT[k].name).replace('|', ' ')}"><i><canvas></canvas></i>${a ? `<img src="${f[G.p[0]]}" alt="">` : ''}${b && !(a && G.p[0] === G.p[1]) ? `<img class="b" src="${f[G.p[1]]}" alt="">` : ''}</button>`;
  }).join('');
  for (const b of el.querySelectorAll('.tiles button')) {
    const c = b.querySelector('canvas'),
      k = b.dataset.p,
      z = Math.min(2, devicePixelRatio || 1),
      w = Math.round(Math.max(c.offsetWidth, 60) * z),
      h = Math.round(Math.max(c.offsetHeight, 40) * z);
    c.width = w;
    c.height = h;
    const x = c.getContext('2d');
    PICTURE[k](x, w, h, ink(k));
    grain(x, w, h, 0.12);
    b.onclick = () => (id() === k ? null : pick(IDS.indexOf(k)));
  }
}
/** the ring of the hours of this place */
function ring() {
  const k = id(),
    box = q('.ring');
  el.classList.toggle('any', k === 'any');
  if (k === 'any') return;
  if (box.dataset.k !== k + E.lang()) {
    box.dataset.k = k + E.lang();
    box.innerHTML = ARENAS[k].hours
      .map((h) => `<button data-h="${h}" aria-label="${E.tx(hourName(k, h))}"><canvas width="128" height="128"></canvas></button>`)
      .join('');
    for (const b of box.children) {
      medal(b.firstChild.getContext('2d'), 128, k, b.dataset.h);
      b.onclick = () => turn(ARENAS[k].hours.indexOf(b.dataset.h));
    }
  }
  const n = ARENAS[k].hours.indexOf(S.hour[k]);
  [...box.children].forEach((b, i) => {
    const d = i - n;
    b.style.setProperty('--g', -d * 33); // the later hour is below
    b.style.setProperty('--s', d ? 0.8 : 1.12);
    b.style.setProperty('--o', Math.abs(d) > 2 ? 0 : d ? 0.85 : 1);
    b.classList.toggle('on', !d);
    b.setAttribute('aria-pressed', !d);
    b.style.pointerEvents = Math.abs(d) > 2 ? 'none' : '';
  });
  q('.hour').textContent = E.tx(hourName(k, S.hour[k]));
}
/** which tile, which colours */
function marks() {
  const k = id(),
    c = ink(k, S.hour[k]);
  for (const b of el.querySelectorAll('.tiles button')) {
    b.classList.toggle('on', b.dataset.p === k);
    b.setAttribute('aria-pressed', b.dataset.p === k);
  }
  span('--a', c.A);
  span('--c', c.C);
  span('--p', c.P);
  span('--b', c.B);
  ring();
}
/** the name and the line of the place */
function words() {
  const k = id(),
    c = q('.plate'),
    z = Math.min(devicePixelRatio || 1, 1.5),
    s = q('.say');
  s.textContent = E.tx(ARENA_TEXT[k].line);
  plate(
    c,
    Math.round(c.offsetWidth * z),
    Math.round(c.offsetHeight * z),
    E.tx(ARENA_TEXT[k].name),
    ink(k, S.hour[k]),
    k,
    s.offsetHeight * z,
  );
}
function enter() {
  for (const e of [q('.plate'), q('.say')]) {
    e.classList.remove('in');
    void e.offsetWidth;
    if (!E.view.calm) e.classList.add('in');
  }
}
/** the stroke that takes the old place away: ink with a colour running ahead of it, wide enough to hide everything for a moment */
function wipeInk() {
  const [a, b] = el.querySelectorAll('.wipe canvas'),
    W = 760,
    H = 300,
    r = rng(31);
  for (const c of [a, b]) {
    c.width = W;
    c.height = H;
  }
  const x = b.getContext('2d');
  poly(x, '#0f0a0c', [W * 0.2, 0], [W * 0.86, 0], [W * 0.8, H], [W * 0.14, H]);
  for (let i = 0; i < 6; i++)
    brush(
      x,
      [
        [W * (0.05 + r() * 0.06), H * (i + 0.5) * 0.17],
        [W * (0.95 + r() * 0.06), H * (i + 0.3) * 0.17],
      ],
      H * 0.24,
      '#0f0a0c',
      r,
      0.35,
      34,
    );
  S.lead = null;
}
function leadInk(col) {
  if (S.lead === col) return;
  S.lead = col;
  const a = q('.wipe canvas'),
    x = a.getContext('2d'),
    r = rng(57);
  x.clearRect(0, 0, 760, 300);
  for (let i = 0; i < 4; i++)
    brush(
      x,
      [
        [30 + r() * 40, 38 + i * 75],
        [735 + r() * 20, 30 + i * 74],
      ],
      84,
      col,
      r,
      0.55,
      26,
    );
}
/** the picture, the light and the people of the chosen place, at once */
function go() {
  const { G, view } = E,
    k = place();
  G.stage = k;
  G.time = id() === 'any' ? ARENAS[k].hours[Math.floor(Math.random() * ARENAS[k].hours.length)] : S.hour[k];
  settle();
  const t0 = performance.now();
  view.stage.at(where(G));
  S.cost = performance.now() - t0;
  view.stage.hero(false);
  S.fly = S.idle = 0;
  S.shown = k;
  people();
  marks();
  words();
  enter();
}
/** dark figures against the light: they come in from both sides */
function people() {
  const { view } = E,
    c = ink(place(), E.G.time).B,
    k = view.calm ? 1 : 2.6;
  view.actors.forEach((a, i) => {
    const s = i ? 1 : -1;
    Object.assign(a, {
      px: s * 1.45 * k,
      pz: 0,
      py: 0,
      pf: -s,
      turn: 0,
      show: 'idle',
      tt: i * 57,
      to: view.calm ? undefined : s * 1.45,
      rate: 1,
      resetDyn: 4,
    });
    for (const b of a.boy ? [a, a.boy] : [a]) {
      b.look.flashColor.value.set(c);
      b.look.flash.value = 1;
    }
  });
}
function aim(P, T, asp) {
  const f = FLY[S?.shown];
  if (!f) return null;
  const w = f,
    tall = asp < 1,
    fov = tall ? (S.shown === 'home' ? 62 : 50) : w.fov,
    tan = Math.tan((fov * Math.PI) / 360),
    s = E.view.calm ? 0.45 : 0.5 - 0.5 * Math.cos((Math.PI * S.fly) / w.sec),
    c = (w.curve ??= [w.p, w.t].map((l) => new THREE.CatmullRomCurve3(l.map((v) => new THREE.Vector3(...v)))));
  c[0].getPoint(s, P);
  c[1].getPoint(s, T);
  const push = E.view.calm ? 0 : 0.22 * (1 - out3(S.fly / 1.1)); // it arrives, and then it glides
  P.sub(T)
    .multiplyScalar(1 + push)
    .add(T);
  if (tall) {
    // far enough for both of them, and their feet over the name
    P.multiplyScalar(2.15 / (tan * asp) / Math.hypot(P.x, P.z));
    const d = Math.hypot(P.x, P.z);
    T.setY(P.y - Math.hypot(T.x - P.x, T.z - P.z) * Math.tan(Math.atan2(P.y, d) - Math.atan(0.2 * tan)));
  }
  P.y = Math.max(0.2, P.y);
  // the two of them stand right of the name; on a tall screen in the middle
  const F = _f.subVectors(T, P).normalize(),
    R = _r.crossVectors(F, UP).normalize(),
    d = _d.set(0, 0.9, 0).sub(P),
    m = d.dot(R) - (tall ? 0 : 0.34) * d.dot(F) * tan * asp;
  P.addScaledVector(R, m);
  T.addScaledVector(R, m);
  return { k: 1, fov };
}

// ---------- another place, another hour
function pick(i) {
  if (S.step === 'leave') return;
  S.i = (i + IDS.length) % IDS.length;
  S.idle = 0;
  if (id() === 'any') S.at = other();
  marks();
  E.snd.play('swing_h', 0.55);
  sweep();
}
/** the brush comes; if it is still leaving, it turns round */
function sweep() {
  leadInk(ink(id(), S.hour[id()]).A);
  if (S.step === 'hold') S.t = 0;
  else if (S.step !== 'in') {
    S.x = S.step === 'out' ? S.x : -1;
    S.step = 'in';
  }
}
const other = () => {
  const L = Object.keys(ARENAS).filter((k) => k !== S.shown);
  return L[Math.floor(Math.random() * L.length)];
};
/** the look of the place as it is now, complete enough to be mixed with another one */
const look = (st) => ({ off: st.keyOff.toArray(), mt: '#fff', wx: 1, speed: 1, lamp: 0, tufts: 1, stars: 0, aurora: 0, reach: 5, ...st.P });
function turn(n) {
  const k = id(),
    H = ARENAS[k]?.hours;
  if (!H || n < 0 || n >= H.length || H[n] === S.hour[k]) return;
  if (S.step === 'in' || S.step === 'hold') return ((S.hour[k] = H[n]), marks()); // the place is not there yet
  const { G, view, snd } = E,
    st = view.stage;
  S.hour[k] = G.time = H[n];
  settle();
  const from = look(st),
    m0 = st.u.mt.map((m) => m.userData.geo.attributes.color.array.slice());
  st.at(where(G));
  S.tw = { from, m0, m1: st.u.mt.map((m) => m.userData.geo.attributes.color.array.slice()), k: 0, people: ink(k, H[n]).B };
  blend(0);
  snd.play('ui_move', 0.8);
  snd.play('silk', 0.5);
  marks();
  words();
}
/** k of the way from the hour that was to the hour that is */
function blend(k) {
  const st = E.view.stage,
    { from, m0, m1 } = S.tw;
  st.look(from, {}, k);
  if (k > 0.5 && !!st.P.tufts !== !!from.tufts && st.u.gsM) st.u.gsM.visible = st.P.tufts ?? true;
  st.u.mt.forEach(({ userData: { geo } }, i) => {
    const c = geo.attributes.color,
      [a, b] = [m0[i], m1[i]];
    for (let j = 0; j < a.length; j++) c.array[j] = a[j] + (b[j] - a[j]) * k;
    c.needsUpdate = true;
  });
}
/** whatever was still turning is there now */
function settle() {
  if (!S.tw) return;
  blend(1);
  E.view.stage.look(null);
  S.tw = null;
}
/** the buttons, also of a gamepad */
export function nav(k) {
  if (clash.on) return (clash.skip(), true);
  if (!S) return false;
  press(k);
  return true;
}
function press(k) {
  if (k === 'start') k = 'ok';
  if (S.pre) return;
  if (S.step === 'leave') return k === 'ok' ? (S.t = 9) : 0;
  if (k === 'left' || k === 'right') pick(S.i + (k === 'left' ? -1 : 1));
  if (k === 'up' || k === 'down') turn(ARENAS[id()]?.hours.indexOf(S.hour[id()]) + (k === 'up' ? -1 : 1));
  if (k === 'back' || k === 'esc') {
    const { back, was } = S;
    [E.G.stage, E.G.time] = was;
    E.snd.play('ui_move');
    close();
    back();
  }
  if (k === 'ok') {
    E.snd.play('ui_ok');
    if (id() !== 'any' && (S.step === 'in' || S.step === 'hold')) swap();
    E.store.set('arena', id() === 'any' ? 'any' : `${id()} ${S.hour[id()]}`);
    if (id() !== 'any') return leave();
    // the bones have fallen: one sees where before it begins
    S.at = other();
    const h = ARENAS[S.at].hours;
    S.i = IDS.indexOf(S.at);
    S.hour[S.at] = h[Math.floor(Math.random() * h.length)];
    E.snd.play('shelf', 1);
    S.cast = true;
    sweep();
  }
}
function swap() {
  if (S.pre) open();
  go();
  S.step = 'out';
  S.x = 0;
  E.snd.play(...CALL[place()]);
}
function leave() {
  const { done } = S;
  settle();
  if (E.G.mode === 'train' || E.G.demo) {
    close();
    return done();
  }
  clash.play(done);
}
/** every frame */
export function update(dt) {
  clash.update(dt);
  if (!S || clash.on) return;
  const { view } = E,
    W = q('.wipe'),
    calm = view.calm;
  S.fly += dt;
  S.idle += dt;
  if (S.tw) {
    S.tw.k = Math.min(1, S.tw.k + dt / 0.45);
    if (S.tw.k === 1) settle();
    else blend(io(S.tw.k));
  }
  if (S.step === 'hold' && (S.t += dt) > 0.05)
    swap(); // the picture is covered: whatever this costs is not seen
  else if (S.step === 'in') {
    const v = dt / (calm ? 0.2 : 0.13);
    S.x = S.x > 0 ? Math.max(0, S.x - v * 2) : Math.min(0, S.x + v);
    if (!S.x) ((S.step = 'hold'), (S.t = 0));
  } else if (S.step === 'out' && (S.x += dt / (calm ? 0.35 : 0.24)) >= 1) {
    S.x = -1;
    S.step = S.cast ? 'leave' : '';
    S.t = 0;
    S.cast = false;
  }
  const shown = /in|hold|out/.test(S.step);
  if (calm) q('.calm').style.opacity = shown ? 1 - Math.abs(S.x) : 0;
  else if (shown || S.inked) {
    S.inked = shown;
    W.style.visibility = shown ? 'visible' : 'hidden';
    const e = S.x > 0 ? S.x ** 1.4 : -((-S.x) ** 1.4),
      [a, b] = W.children;
    b.style.transform = `translateX(${(e * 82).toFixed(2)}%)`;
    a.style.transform = `translateX(${(e * 82 + 6).toFixed(2)}%)`;
  }
  if (S.step === 'leave' && (S.t += dt) > 0.7) {
    S.step = '';
    return leave();
  }
  if (id() === 'any' && !S.step && !calm && S.idle > 2.2) {
    S.at = other();
    S.idle = 0;
    sweep();
  }
  // the two halves of the VS are printed while somebody is still looking round
  if (S.print && E.G.mode !== 'train' && !S.step && !S.tw && (S.print -= dt) <= 0) {
    if (clash.prepare()) S.print = 0;
    else S.print = 0.03;
  }
}
/** nothing stays behind: neither the camera nor the ink. js/main.js calls it whenever another screen comes */
export function close(next) {
  if (clash.on && next !== 'cut') clash.stop();
  if (!S) return;
  settle();
  S = null;
  el.classList.remove('pre');
  hush(false);
  E.view.aim = null;
  q('.wipe').style.visibility = 'hidden';
  q('.calm').style.opacity = 0;
  q('.plate').width = q('.plate').height = 1;
  for (const c of el.querySelectorAll('.tiles canvas,.ring canvas,.wipe canvas')) c.width = c.height = 1;
  q('.ring').dataset.k = '';
  if (!clash.on) clash.clear();
}
/** for the tests */
export const state = () => ({ S, clash, id: S && id(), IDS });
