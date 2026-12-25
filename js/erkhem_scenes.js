// The pictures for Erkhem: his chapter, what he tells Khüder on the eighth night, and how he meets each of the others.
// Told in the cuts of js/cine.js; js/scenes.js hands over its tools. He is a man who waits, so very little in here moves.
import { Vector3 } from 'three';
import { ease, span } from './cine.js';
import { flip } from './suren_scenes.js';
/** a camera: from, to, where it looks (one point, or two), lens, what a tall screen turns to and how much room that needs */
const cam = (p0, p1, t, fov, fit, w, more = {}) => ({ p: [p0, p1], t, ease: 'lin', fov, fit, w, ...more });
/** an arm that is held out, the hand open; who takes it is lost */
const open = () => ({ aL: [-78, 0, -34], fL: [0, -10, 0], hL: [-22, 0, 0], sp: [5, 0, 0] }),
  openR = () => ({ aR: [-78, 0, 34], fR: [0, 10, 0], hR: [-22, 0, 0], sp: [5, 0, 0] }),
  /** a hand pressed to the ribs */
  sore = () => ({ aR: [-26, 0, 26], fR: [0, 92, 0], sp: [12, 0, 7], ch: [8, 0, 5], nk: [8, 0, 0] }),
  bow = () => ({ nk: [14, 0, 0], hd: [12, 0, 0] });
const E = { id: 'erkhem', talks: false },
  K = { id: 'khuder', talks: false },
  BRO = { id: 'khuder', tint: '#8fa2d8', talks: false };
/** an arrow on the string of k, from the hand at her cheek past the hand on the bow. Returns what keeps it there */
const nock = (s, k) => {
  const r = s.prop('arrow', 0, 0, 1),
    a = new Vector3(),
    b = new Vector3(),
    z = new Vector3(0, 0, 1);
  return () => {
    s.a[k].at('handR', a);
    s.a[k].at('handL', b).sub(a).normalize();
    r.quaternion.setFromUnitVectors(z, b);
    r.position.copy(a).addScaledVector(b, 0.42);
  };
};
/** the first rows of the crowd round (x, z), with a gap where somebody sits. sit: they are on the ground as well */
const rows = (people, s, x, z, gap = 0.75, sit = 0) => {
  for (let j = 0; j < 3; j++) {
    const L = [];
    for (let i = -5; i <= 5; i++) {
      const a = x + i * 0.72 + (j % 2) * 0.36;
      if (j || Math.abs(a - x) > gap) L.push([a, z - j * 0.62, 0.04 * i, (i + 7 * j + 20) % 5]);
    }
    people(s, L, { y: sit ? -0.72 + j * 0.16 : 0 });
  }
};
/** what he won: a blue silk round the neck, both ends down the front */
const silk = (s, k, box) => {
  const g = box(0.05, 0.02, 0.012, '#3f7fd0');
  for (const d of [-1, 1]) {
    const a = box(0.055, 0.56, 0.014, d > 0 ? '#3f7fd0' : '#5a97e0'),
      b = box(0.055, 0.2, 0.014, '#3f7fd0');
    a.position.set(d * 0.075, -0.16 - d * 0.04, 0.035);
    a.rotation.set(-0.06, 0, d * 0.07);
    b.position.set(d * 0.085, 0.17, -0.02);
    b.rotation.set(-0.75, 0, d * -0.1);
    g.add(a, b);
  }
  return s.give(k, 'chest', g, [0, 0.02, 0.09]);
};

export function erkhemScenes({ who, others, people, box, AWAY, R, L, FLAT, DAWN, SUNSET }) {
  const FIELD = ['falcon', 'fans', 'pony', 'ger', 'tug_white'],
    WASTE = {
      set: 'waste',
      hide: ['tug_black', 'fires', 'bones'],
      look: {
        ...DAWN,
        sky: ['#3a2246', '#a8483a', '#ffb45a'],
        mt: '#8a5a5a',
        ground: ['#7a3526', '#4f1f1e', '#92492f'],
        tufts: 0,
        key: ['#ffd0a0', 2.3],
        reach: 7,
      },
    };
  return {
    // Erkhem sat in the front row, next in line, on the day Khüder put his own brother down in the ninth round. He says that the title
    // belongs to a dead man, and he has come to say it where everybody can hear.
    story_erkhem: () => [
      {
        set: 'naadam',
        hide: FIELD,
        look: { ...FLAT, reach: 7 },
        in: ['#0d0710', 0.15],
        cast: {
          me: { ...E, x: 0.35, z: -2.1, yaw: -0.05, do: 'sit', gaze: [-0.5, 0.6, 0.8] },
          k: { ...K, x: -0.35, z: 1.0, yaw: AWAY + 0.5, do: 'kneel', gaze: [-1.1, 0.1, 1.2] },
          b: { ...BRO, x: -1.35, z: 1.15, yaw: R, do: 'ground', tt: 55, mood: 'blink' },
        },
        build(s) {
          s.wind = 0;
          rows(people, s, 0.35, -2.15, 0.75, 1);
          s.sfx('wind', 0.25);
        },
        cam: cam(
          [0.75, 1.55, 5.4],
          [0.6, 1.4, 4.7],
          [
            [0, 0.85, -0.8],
            [0.1, 0.85, -1],
          ],
          34,
          [0.1, 0.9, -0.6],
          1.3,
        ),
      },
      {
        // the only one who did not look at the man on the ground
        at: 0.42,
        set: 'naadam',
        hide: FIELD,
        look: FLAT,
        cast: { me: { ...E, x: 0, z: 0, yaw: -0.25, do: 'sit', gaze: [-0.9, 1.0, 2.4] } },
        build(s) {
          rows(people, s, 0, -0.15, 0.75, 1);
          s.a.me.bl = 1e4;
        },
        cam: cam([-0.35, 0.78, 2.1], [-0.28, 0.8, 1.75], [0, 0.88, 0], 30, 'me', 0.42),
      },
      {
        // eleven years later, on his feet
        at: 0.68,
        set: 'naadam',
        hide: ['falcon'],
        cast: {
          me: {
            ...E,
            x: 0,
            z: -3.4,
            yaw: 0,
            do: 'walk',
            gaze: 'cam',
            path: {
              p: [
                [0.1, -3.6],
                [0, -0.6],
              ],
              u: [0, 0.85],
            },
          },
        },
        run(s) {
          const f = Math.floor(s.a.me.gone / 0.53);
          if (f !== s.f && s.u < 0.85) s.sfx('step_grass', 0.7);
          s.f = f;
        },
        on: [[0.86, (s) => (s.act('me', 'stand'), (s.stage.cheer = 0))]],
        cam: cam(
          [0.35, 0.35, 3.0],
          [0.3, 0.4, 2.8],
          [
            [0, 1.05, -1],
            [0, 1.25, -0.6],
          ],
          38,
          'me',
          0.85,
        ),
      },
    ],
    // Erkhem goes home with the silk round his neck. At the next Naadam he sits in the front row again, and leaves the place beside him empty.
    end_erkhem: () => [
      {
        set: 'orkhon',
        hide: ['falcon', 'ger', 'pony', 'tug_white'],
        look: { ...SUNSET, speed: 0.6 },
        cast: {
          me: {
            ...E,
            x: 0.4,
            z: 1.5,
            yaw: AWAY,
            do: 'walk',
            path: {
              p: [
                [0.5, 1.6],
                [0.1, -2.6],
              ],
            },
          },
        },
        build(s) {
          silk(s, 'me', box);
          s.sfx('wind', 0.4);
        },
        cam: cam(
          [-0.6, 1.0, 5.2],
          [-0.5, 1.15, 4.6],
          [
            [0.3, 1.2, 0],
            [0.1, 1.2, -1.5],
          ],
          36,
          'me',
          0.9,
        ),
      },
      {
        at: 0.42,
        set: 'naadam',
        hide: ['falcon', 'fans'],
        cast: { me: { ...E, x: -0.42, z: 0, yaw: 0.1, do: 'sit', gaze: [0.6, 1.1, 4] } },
        build(s) {
          silk(s, 'me', box);
          rows(people, s, 0, -0.1, 1.15, 1);
          // a felt mat, and nobody on it
          const m = box(0.8, 0.03, 0.62, '#ece4d4');
          s.add(m, 0.55, 0.016, 0.22, 0.06);
          s.add(box(0.7, 0.034, 0.52, '#3f66b8'), 0.55, 0.018, 0.22, 0.06);
          s.stage.cheer = 1.5;
          s.sfx('cheer', 0.4);
        },
        on: [
          [0.34, (s) => s.gaze('me', [0.55, 0.25, 0.3])],
          [0.74, (s) => s.gaze('me', [0.6, 1.1, 4])],
        ],
        cam: cam([0.1, 0.8, 2.9], [0.15, 1.05, 4.2], [0.08, 0.5, 0], 34, [0.05, 0.7, 0], 0.98),
      },
    ],
    // ---- 1. You put down the wrong man. That title was never his to lose.
    saga_1_ke: (x) => [
      {
        set: 'naadam',
        hide: FIELD,
        look: { ...FLAT, reach: 7 },
        cast: {
          me: who(x, { x: 0.8 * x.k, z: 1.05, yaw: AWAY - 0.55, do: 'stand', gaze: 'e', talks: false }),
          e: { ...E, x: -0.35, z: -1.15, yaw: 0.35, do: 'stand', gaze: 'me', talks: true },
          k: { ...K, x: -2.0, z: -0.4, yaw: 0.7, do: 'kneel', gaze: [-1.6, 0, 0.8] },
        },
        build(s) {
          s.wind = 0;
          rows(people, s, -0.2, -2.3, 0.6);
        },
        cam: cam([0.6, 0.95, 4.6 * x.k], [0.45, 1.0, 4.2 * x.k], [-0.25, 1.2, -0.6], 34, [-0.2, 1.3, -0.5], 1.15),
      },
      {
        at: 0.45,
        set: 'naadam',
        hide: FIELD,
        look: FLAT,
        cast: {
          e: { ...E, x: 0, z: 0, yaw: 0.3, do: 'stand', gaze: [1.5, 1.6, 2], talks: true },
          k: { ...K, x: -1.35, z: -2.2, yaw: 0.6, do: 'kneel', gaze: [-1, 0, -1] },
        },
        build: (s) => rows(people, s, 0, -3.2, 0),
        // one look at the man he means, and back
        on: [
          [0.35, (s) => s.gaze('e', [-1.6, 0.9, 0.2])],
          [0.72, (s) => s.gaze('e', [1.5, 1.6, 2])],
        ],
        cam: cam([0.35, 1.4, 2.3], [0.3, 1.42, 1.95], [-0.08, 1.56, 0], 31, 'e', 0.46),
      },
    ],
    // ---- 1, for Khüder. He walked out to the middle, and the crowd went quiet, as it always did. Then a man in the front row stood up.
    saga_1e_0: () => [
      {
        set: 'naadam',
        hide: FIELD,
        look: { ...FLAT, reach: 7 },
        in: ['#0d0710', 0.15],
        cast: {
          k: {
            ...K,
            x: 0,
            z: 2.6,
            yaw: AWAY,
            do: 'walk',
            path: {
              p: [
                [0.1, 2.8],
                [0, 0.2],
              ],
              u: [0, 0.8],
            },
          },
        },
        build(s) {
          s.wind = 0;
          rows(people, s, 0.3, -2.6, 0, 1);
          s.stage.cheer = 2;
          s.sfx('cheer', 0.5);
        },
        on: [
          [0.55, (s) => (s.stage.cheer = 0)],
          [0.81, (s) => s.act('k', 'stand')],
        ],
        cam: cam(
          [0.5, 0.45, 5.6],
          [0.35, 0.5, 4.6],
          [
            [0, 1.5, 0],
            [0, 1.25, -0.4],
          ],
          36,
          'k',
          1.15,
        ),
      },
      {
        // rows of people who sit still. One of them does not stay down
        at: 0.52,
        set: 'naadam',
        hide: FIELD,
        look: FLAT,
        cast: { e: { ...E, x: 0, z: -0.1, yaw: 0.05, do: 'sit', gaze: [0, 1.4, 5] } },
        build(s) {
          s.wind = 0;
          rows(people, s, 0, -0.1, 0.62, 1);
          s.a.e.bl = 1e4;
        },
        on: [[0.38, (s) => (s.act('e', 'stand'), s.sfx('silk', 0.8))]],
        cam: cam(
          [0.3, 0.5, 3.7],
          [0.25, 0.52, 3.3],
          [
            [0, 0.8, 0],
            [0, 1.15, 0],
          ],
          36,
          [0, 1.1, 0],
          0.9,
        ),
      },
      {
        at: 0.84,
        set: 'naadam',
        hide: FIELD,
        look: FLAT,
        cast: { k: { ...K, x: 0, z: 0, yaw: 0.2, do: 'stand', gaze: [-0.6, 1.62, 3], mood: null } },
        build: (s) => (s.a.k.bl = 1e4),
        cam: cam([-0.15, 1.42, 1.85], [-0.12, 1.44, 1.65], [0, 1.6, 0], 28, 'k', 0.36),
      },
    ],
    // Eleven years you have worn a dead man’s title. That day I was next in line. I still am.
    saga_1e_1: () => [
      {
        set: 'naadam',
        hide: FIELD,
        look: { ...FLAT, reach: 7 },
        cast: {
          e: {
            ...E,
            x: -1.7,
            z: -1.6,
            yaw: 0.8,
            do: 'walk',
            gaze: 'k',
            talks: true,
            path: {
              p: [
                [-1.7, -1.9],
                [-0.35, -0.35],
              ],
              u: [0, 0.75],
            },
          },
          k: { ...K, x: 0.75, z: 1.05, yaw: AWAY - 0.7, do: 'stand', gaze: 'e' },
        },
        build(s) {
          s.wind = 0;
          rows(people, s, -0.4, -2.7, 0);
        },
        run(s) {
          const f = Math.floor(s.a.e.gone / 0.53);
          if (f !== s.f && s.u < 0.75) s.sfx('step_grass', 0.6);
          s.f = f;
        },
        on: [[0.76, (s) => s.act('e', 'stand')]],
        cam: cam([0.7, 0.7, 4.5], [0.5, 0.75, 4.0], [-0.3, 1.2, -0.4], 36, [-0.25, 1.3, -0.3], 1.1),
      },
      {
        at: 0.42,
        set: 'naadam',
        hide: FIELD,
        look: FLAT,
        cast: { e: { ...E, x: 0, z: 0, yaw: 0.35, do: 'stand', gaze: [1.6, 1.62, 1.9], talks: true } },
        build: (s) => rows(people, s, 0, -2.4, 0),
        cam: cam([0.3, 1.36, 2.0], [0.24, 1.4, 1.65], [0, 1.56, 0], 29, 'e', 0.36),
      },
      {
        // I still am. An arm's length, and neither of them moves
        at: 0.8,
        set: 'naadam',
        hide: FIELD,
        look: { ...FLAT, reach: 7 },
        cast: {
          k: { ...K, x: -0.62, z: 0, yaw: R, do: 'stand', gaze: 'e' },
          e: { ...E, x: 0.62, z: 0, yaw: L, do: 'stand', gaze: 'k', talks: true },
        },
        build(s) {
          s.wind = 0;
          s.stage.speed = 0;
          rows(people, s, 0, -3.4, 0);
        },
        cam: cam([0, 0.55, 3.7], [0, 0.57, 3.5], [0, 1.2, 0], 36, ['k', 'e'], 0.8),
      },
    ],
    // Softly. You put me down softly. That is just how you did it to him.
    saga_1e_z: () => [
      {
        set: 'naadam',
        hide: FIELD,
        look: { ...FLAT, reach: 7 },
        in: ['#0d0710', 0.12],
        music: null,
        cast: {
          e: { ...E, x: 0.35, z: 0.55, yaw: R, do: 'ground', tt: 58, rate: 0.001, talks: true },
          k: { ...K, x: 0.35, z: -0.45, yaw: 0.1, do: 'kneel', gaze: [0, 0.3, 0.7] },
        },
        build: (s) => ((s.wind = 0), rows(people, s, 0, -3.4, 0)),
        cam: cam([-0.9, 1.35, 3.8], [-0.7, 1.15, 3.2], [0.1, 0.62, 0], 34, [0.1, 0.75, 0], 1.05),
      },
      {
        // the grass, the sky, and what he says to it
        at: 0.36,
        set: 'naadam',
        hide: FIELD,
        look: FLAT,
        cast: { e: { ...E, x: 0.6, z: 0, yaw: R, do: 'ground', tt: 58, rate: 0.001, talks: true } },
        build: (s) => (s.wind = 0),
        cam: {
          p: (k, o, s) => (s.a.e.at('mouth', o), o.set(o.x - 0.25 + 0.06 * k, o.y + 0.75 - 0.08 * k, o.z + 0.95 - 0.1 * k)),
          t: (k, o, s) => (s.a.e.at('mouth', o), (o.x += 0.08), o),
          ease: 'lin',
          fov: 34,
          w: 0.34,
        },
      },
      {
        // the hands that did it, both times
        at: 0.7,
        set: 'naadam',
        hide: FIELD,
        look: FLAT,
        cast: {
          k: {
            ...K,
            x: 0,
            z: 0,
            yaw: -0.2,
            do: 'kneel',
            over: () => ({ aL: [-50, 0, -30], fL: [0, -58, 0], hL: [0, 0, 40], aR: [-50, 0, 30], fR: [0, 58, 0], hR: [0, 0, -40] }),
            gaze: [-0.1, 0.85, 0.55],
          },
        },
        build: (s) => (s.wind = 0),
        cam: cam([-0.45, 1.05, 2.4], [-0.35, 1.05, 2.05], [0, 1.0, 0], 32, [0, 1.02, 0.1], 0.5),
        out: ['#0d0710', 0.15],
      },
    ],
    // ---- 8. Your brother was hurt before he stepped onto that field. He asked me to say nothing. I said nothing.
    saga_8_k2: () => [
      {
        // two big men side by side who look at anything but each other
        ...WASTE,
        music: null,
        cast: {
          k: { ...K, x: -0.85, z: 0, yaw: -0.3, do: 'stand', gaze: [-2.4, 1.5, 3] },
          e: { ...E, x: 0.85, z: 0.05, yaw: 0.3, do: 'stand', gaze: [2.4, 1.4, 3], talks: true },
        },
        build: (s) => ((s.wind = 0), s.sfx('wind', 0.25)),
        cam: cam([0.05, 1.15, 5.2], [0.0, 1.2, 4.6], [0, 1.22, 0], 34, ['k', 'e'], 1.0),
      },
      {
        // the place beside him, that day. Somebody was sitting on it
        at: 0.34,
        set: 'naadam',
        hide: FIELD,
        look: { ...FLAT, sky: ['#8f9aa6', '#c2c8c8', '#dcdccf'], key: ['#e8e4dc', 1.6], hemi: ['#d4d8dc', '#84847a', 1.5] },
        cast: {
          e: { ...E, x: -0.5, z: 0, yaw: 0.45, do: 'sit', gaze: 'b' },
          b: { ...BRO, x: 0.55, z: 0.05, yaw: -0.35, do: 'sit', over: sore, gaze: [0.6, 0.3, 1.2] },
        },
        build(s) {
          s.slow = 0.6;
          s.wind = 0;
          rows(people, s, 0, -0.2, 1.2, 1);
        },
        on: [
          [0.42, (s) => s.gaze('b', 'e')],
          // a small shake of the head
          [0.6, (s) => s.over('b', (s.no = () => ({ hd: [4, 16 * Math.sin(s.t * 7), 0] })), 1)],
          [0.86, (s) => s.over('b', s.no, 0)],
        ],
        cam: cam([0.1, 0.85, 3.2], [0.08, 0.85, 2.8], [0.02, 0.78, 0], 34, ['e', 'b'], 0.7),
      },
      {
        at: 0.68,
        ...WASTE,
        cast: {
          e: { ...E, x: 0.15, z: 0.35, yaw: 0.3, do: 'stand', gaze: [1.6, 1.4, 2.2], talks: true },
          k: { ...K, x: -0.95, z: -0.9, yaw: -0.4, do: 'stand', gaze: [-2.4, 1.2, 2] },
        },
        build: (s) => (s.wind = 0),
        on: [[0.45, (s) => (s.gaze('e', [0.8, 0.5, 1.2]), s.over('e', bow))]],
        cam: cam([0.35, 1.5, 2.8], [0.28, 1.5, 2.45], [-0.05, 1.5, 0], 32, [0.05, 1.55, 0.2], 0.55),
      },
    ],
    // Then the two of us have been carrying him.
    saga_8_k3: () => [
      {
        ...WASTE,
        cast: {
          k: { ...K, x: -0.85, z: 0, yaw: -0.3, do: 'stand', gaze: [-2.4, 1.0, 3], talks: true },
          e: { ...E, x: 0.85, z: 0.05, yaw: 0.3, do: 'stand', gaze: [1.6, 0.6, 2] },
        },
        build: (s) => (s.wind = 0),
        // and then they do
        on: [
          [0.42, (s) => s.gaze('k', 'e')],
          [0.7, (s) => s.gaze('e', 'k')],
        ],
        cam: cam([0.0, 1.35, 4.4], [0.0, 1.4, 3.6], [0, 1.36, 0], 34, ['k', 'e'], 0.95),
      },
      {
        // from behind: for a moment there are three of them
        at: 0.58,
        ...WASTE,
        cast: {
          k: { ...K, x: -0.72, z: 0, yaw: AWAY - 0.2, do: 'stand', gaze: 'e', talks: true },
          e: { ...E, x: 0.72, z: 0, yaw: AWAY + 0.2, do: 'stand', gaze: 'k' },
          b: {
            id: 'khuder',
            as: 'spirit',
            glow: '#a9c8f0',
            x: 0,
            z: -0.12,
            yaw: AWAY,
            do: 'stand',
            over: () => ({ aL: [0, 0, 20], aR: [0, 0, -20], fL: [0, 0, 0], fR: [0, 0, 0], nk: [10, 0, 0], hd: [8, 0, 0] }),
            talks: false,
          },
        },
        build(s) {
          s.wind = 0;
          s.sfx('hairwind', 0.4);
          for (const m of s.a.b.look.materials) m.opacity = 0;
        },
        run(s) {
          const k = 0.6 * span(s.u, 0.08, 0.34) * (1 - span(s.u, 0.66, 0.92));
          for (const m of s.a.b.look.materials) m.opacity = k;
        },
        cam: cam([0, 1.3, 3.9], [0, 1.35, 4.6], [0, 1.3, 0], 34, ['k', 'e'], 0.95),
        out: ['#0d0710', 0.15],
      },
    ],
  };
}

/** Each opening has the picture for grandmother's line (d) and one for each of the two who speak. Written with him on the right,
 *  except beside Süren and the Mangas, where he is on the left; flip() turns them round */
export function erkhemMeets({ people, AWAY, R, L, HEAD, ENTER, held, thing, DIM }) {
  const at = (x, o) => ({ set: x.stage, hide: ['falcon', 'fans', 'pony'], ...o }),
    him = (x, way, o) => held('erkhem', x, way, { a: { talks: true, mood: null, ...o } }),
    /** he does not raise his hands until there is something to take */
    HE = { ...E, x: 0.95, z: 0, yaw: L + 0.3, do: 'stand', gaze: 'o' };
  return {
    // One of them had the title. The other had the next seat.
    'khuder-erkhem': {
      d: (x, m) =>
        flip(m, [
          at(x, {
            cast: { o: { ...K, x: 0, z: 0, yaw: 0.3, do: 'stand', gaze: [2, 1.5, 2.4] } },
            build: (s) => (s.stage.speed = 0.2),
            cam: cam([0.7, 0.4, 3.3], [0.62, 0.42, 3.1], [0, 1.25, 0], 36, [0, 1.35, 0], 0.85),
          }),
          at(x, {
            // the seat; and then there is nobody on it
            at: 0.45,
            cast: { e: { ...E, x: 0, z: 0, yaw: -0.3, do: 'sit', gaze: [-2, 1.4, 2.4] } },
            build(s) {
              s.stage.speed = 0.2;
              rows(people, s, 0, 0, 0.7, 1);
              s.a.e.bl = 1e4;
            },
            on: [[0.5, (s) => (s.act('e', 'stand'), s.sfx('silk', 0.8))]],
            cam: cam(
              [-0.4, 0.42, 3.3],
              [-0.36, 0.44, 3.0],
              [
                [0, 0.75, 0],
                [0, 1.15, 0],
              ],
              36,
              [0, 1.1, 0],
              0.85,
            ),
          }),
        ]),
      // You want my title. Come and take it off me.
      khuder: (x, m) =>
        flip(m, [
          at(x, {
            cast: {
              o: { ...K, x: -0.35, z: -0.3, yaw: 0.45, do: 'stand', gaze: 'e', talks: true },
              e: { ...HE, x: 0.95, z: 0.95, yaw: AWAY + 0.7 },
            },
            cam: cam([0.85, 1.1, 4.5], [0.65, 1.12, 4.1], [-0.2, 1.35, -0.2], 34, [-0.2, 1.45, -0.2], 0.8),
          }),
        ]),
      // It is not yours to give. It belongs to a dead man.
      erkhem: (x, m) => flip(m, [him(x, -1)]),
    },
    // She wanted distance. He wanted her arm.
    'nomin-erkhem': {
      d: (x, m) =>
        flip(m, [
          at(x, {
            cast: {
              o: { id: 'nomin', x: -2.3, z: 0, yaw: R, do: 's1', tt: 14, rate: 0.0001, talks: false },
              e: { ...HE, x: 2.2, yaw: L + 0.15 },
            },
            build: (s) => ((s.stage.speed = 0.15), s.sfx('bow_draw', 0.6), (s.nock = nock(s, 'o'))),
            run: (s) => s.nock(),
            cam: cam([-0.3, 0.6, 7.2], [0.1, 0.62, 6.7], [0, 1.15, 0], 32, [0, 1.2, 0], 2.6, { far: 12 }),
          }),
          at(x, {
            // the hand, and the man behind it
            at: 0.55,
            cast: { e: { ...E, x: 0.25, z: -0.4, yaw: -0.25, do: 'stand', over: open, gaze: 'cam' } },
            cam: cam([-0.25, 1.35, 1.75], [-0.2, 1.36, 1.55], [0.15, 1.42, -0.3], 38, [0.15, 1.45, -0.2], 0.55),
          }),
        ]),
      // One more step, and this goes through your hand.
      nomin: (x, m) =>
        flip(m, [
          at(x, {
            cast: { o: { id: 'nomin', x: 0, z: 0, yaw: 0.9, do: 's1', tt: 14, rate: 0.0001, gaze: [2.6, 1.4, 2.6], talks: true } },
            build: (s) => ((s.stage.speed = 0.15), (s.nock = nock(s, 'o'))),
            run: (s) => s.nock(),
            cam: cam([0.9, 1.3, 2.3], [0.8, 1.34, 1.95], [0.12, 1.46, 0.05], 32, 'o', 0.45),
          }),
        ]),
      // Shoot. Then your bow is empty, and you are mine.
      erkhem: (x, m) =>
        flip(m, [
          at(x, {
            cast: {
              e: {
                ...E,
                x: 1.1,
                z: -1.7,
                yaw: -0.5,
                do: 'walk',
                gaze: [-1.6, 1.5, 1.8],
                talks: true,
                path: {
                  p: [
                    [1.0, -1.8],
                    [0.3, -0.4],
                  ],
                  u: [0, 0.5],
                },
              },
            },
            run(s) {
              const f = Math.floor(s.a.e.gone / 0.53);
              if (f !== s.f && s.u < 0.5) s.sfx('step_grass', 0.7);
              s.f = f;
            },
            // the step she warned him about
            on: [[0.52, (s) => (s.act('e', 'stand'), s.over('e', open))]],
            cam: cam(
              [-0.75, 0.7, 2.6],
              [-0.6, 0.85, 2.3],
              [
                [0.6, 1.3, -1],
                [0.2, 1.4, -0.4],
              ],
              36,
              'e',
              0.62,
            ),
          }),
        ]),
    },
    // Behind every sword there is a hand. That is all he looks at.
    'tomor-erkhem': {
      d: (x, m) =>
        flip(m, [
          at(x, {
            cast: { o: { id: 'tomor', x: 0, z: 0, yaw: m > 0 ? R - 0.2 : 0.35, do: 'idle', tt: 30, rate: 0.4, talks: false } },
            build: (s) => (s.stage.speed = 0.15),
            cam: {
              p: (k, o, s) => (s.a.o.at('handR', o), o.set(o.x * m + 0.4, o.y + 0.05, o.z + 1.2 - 0.15 * k)),
              t: (k, o, s) => (s.a.o.at('handR', o), (o.x = o.x * m + 0.02), o),
              ease: 'lin',
              fov: 32,
              w: 0.36,
            },
          }),
          { ...held('erkhem', x, -1, { a: { gaze: [-1.5, 0.95, 1.4] } }), at: 0.55 },
        ]),
      // Open hands, against this sword?
      tomor: (x, m) =>
        flip(m, [
          at(x, {
            cast: { o: { id: 'tomor', x: -0.9, z: -0.1, yaw: R - 0.35, do: 'idle', gaze: 'e', talks: true }, e: { ...HE, x: 1.2, yaw: L } },
            cam: cam([0.5, 0.6, 3.9], [0.35, 0.65, 3.5], [-0.15, 1.25, 0], 36, [-0.05, 1.35, 0], 1.25),
          }),
        ]),
      // Swing it. I only need your wrist.
      erkhem: (x, m) =>
        flip(m, [
          at(x, {
            cast: { e: { ...E, x: 0, z: 0, yaw: -0.5, do: 'stand', gaze: [-1.5, 0.95, 1.4], talks: true } },
            on: [
              [0.3, (s) => s.gaze('e', [-1.6, 1.66, 1.8])],
              [0.55, (s) => s.over('e', open)],
            ],
            cam: cam([-0.6, 1.1, 2.7], [-0.5, 1.15, 2.4], [-0.05, 1.42, 0], 34, [-0.05, 1.48, 0.1], 0.58),
          }),
        ]),
    },
    // She called the others. He waited until they came.
    'tselmeg-erkhem': {
      d: (x, m) =>
        flip(m, [
          at(x, {
            cast: { o: { id: 'tselmeg', x: 0, z: 0, yaw: 0.6 * m, do: 's2', tt: 6, rate: 0.9, talks: false } },
            build: (s) => s.sfx('drum', 0.9),
            cam: cam([0.7, 0.6, 3.6], [0.6, 0.65, 3.3], [0.05, 1.3, 0], 36, [0.05, 1.35, 0], 0.8),
          }),
          at(x, {
            // one pair of eyes after another. He does not even stand up
            at: 0.42,
            look: DIM,
            cast: { e: { ...E, x: 0, z: 0, yaw: -0.15, do: 'sit', gaze: [-1.4, 1.1, 2.6] } },
            build(s) {
              s.stage.speed = 0.15;
              s.a.e.bl = 1e4;
              s.w = [
                [-1.7, -2.2, 0.35],
                [1.5, -2.5, -0.3],
                [-0.55, -3.3, 0.1],
                [2.5, -1.6, -0.6],
              ].map(([a, b, r]) => {
                const g = thing(s, a, b, 1.15, r);
                g.look(0);
                g.visible = false;
                return g;
              });
              s.n = 0;
            },
            run(s) {
              const n = Math.min(4, Math.floor(s.u / 0.19));
              if (n > s.n) s.sfx('wrong', 0.45);
              s.n = n;
              s.w.forEach((g, i) => ((g.visible = i < n), g.look(i < n ? 1 : 0)));
            },
            cam: cam([-0.35, 0.62, 3.5], [-0.3, 0.65, 3.2], [0.05, 0.78, 0], 36, [0.05, 0.85, -0.2], 1.0),
          }),
        ]),
      // Four of them are standing behind me.
      tselmeg: (x, m) =>
        flip(m, [
          at(x, {
            look: DIM,
            cast: { o: { id: 'tselmeg', x: 0, z: 0.2, yaw: 0.4, do: 'stand', gaze: [1.8, 1.55, 2], talks: true } },
            build(s) {
              s.stage.speed = 0.15;
              s.w = [
                [-1.15, -0.9, 0.35],
                [1.1, -1.0, 0.1],
                [-2.1, -1.7, 0.4],
                [1.95, -1.9, 0],
              ].map(([a, b, r]) => thing(s, a, b, 1.35, r));
              s.sfx('wrong', 0.7);
            },
            run: (s) => s.w.forEach((g, i) => g.look(Math.abs(s.u - 0.55 - i * 0.05) < 0.02 ? 0 : 1)),
            cam: cam([0.45, 0.75, 3.7], [0.38, 0.78, 3.3], [0, 1.25, 0], 36, [0, 1.35, 0], 0.95),
          }),
        ]),
      // Then five of you will lie here.
      erkhem: (x, m) =>
        flip(m, [
          at(x, {
            cast: { e: { ...E, x: 0, z: 0, yaw: -0.4, do: 'kneel', gaze: [-1.8, 1.5, 2.2], talks: true } },
            build: (s) => ((s.stage.speed = 0.15), (s.a.e.bl = 1e4)),
            on: [[0.5, (s) => (s.act('e', 'stand'), s.sfx('silk', 0.7))]],
            cam: cam(
              [-0.55, 0.55, 2.9],
              [-0.48, 0.58, 2.6],
              [
                [0, 0.95, 0],
                [0, 1.35, 0],
              ],
              36,
              'e',
              0.6,
            ),
          }),
        ]),
    },
    // Nobody had ever thrown that mare.
    'salkhi-erkhem': {
      d: (x, m) =>
        flip(m, [
          at(x, {
            cast: { o: { id: 'salkhi', x: -0.8, z: -9, yaw: 0.05, do: 'gallop', path: { v: [0.12, 5.2] }, talks: false } },
            build: (s) => s.sfx('horse', 1.1),
            run(s) {
              // straight at us, and over
              if (s.a.o.pz > 0.6) s.a.o.path = null;
            },
            cam: cam([0.35, 0.3, 4.6], [0.3, 0.3, 4.4], [-0.3, 1.0, -2], 40, null, 1.2),
          }),
          at(x, {
            at: 0.52,
            cast: { e: { ...E, x: 0, z: 0, yaw: -0.1, do: 'stand', gaze: [-0.4, 1.2, 5] } },
            build: (s) => ((s.stage.speed = 0.15), (s.a.e.bl = 1e4)),
            cam: cam([-0.2, 0.35, 3.6], [-0.18, 0.36, 3.4], [0, 1.2, 0], 36, [0, 1.3, 0], 0.8),
          }),
        ]),
      // Nobody can stop her! Get out of the way!
      boy: (x, m) =>
        flip(m, [
          at(x, {
            cast: { o: { id: 'salkhi', x: -1.0, z: -0.2, yaw: R - 0.45, do: 'gallop', talks: true } },
            build(s) {
              s.sfx('horse', 0.9);
              s.stage.speed = 3;
            },
            run(s) {
              s.smoke(-1.3 * m + Math.random() * 0.4, 0.1, 0, {
                k: 4,
                r: s.fx.dust[0],
                g: s.fx.dust[1],
                b: s.fx.dust[2],
                a: 0.5,
                s: 0.14,
                gs: 0.01,
                life: 30,
                vx: -0.05 * m,
              });
            },
            cam: cam([0.75, 0.75, 3.7], [0.6, 0.8, 3.4], [-0.7, 1.6, 0], 36, [-0.75, 1.75, 0], 0.95, { hand: 1 }),
          }),
        ]),
      // She only has to put one foot wrong.
      erkhem: (x, m) =>
        flip(m, [
          at(x, {
            cast: { e: { ...E, x: 0, z: 0, yaw: -0.4, do: 'kneel', gaze: [-1.6, 0.05, 1.8], talks: true } },
            build: (s) => ((s.stage.speed = 0.15), (s.a.e.bl = 1e4)),
            on: [[0.62, (s) => s.gaze('e', [-1.8, 1.7, 2.2])]],
            cam: cam([-0.5, 0.5, 2.6], [-0.42, 0.52, 2.2], [0, 1.0, 0], 34, 'e', 0.55),
          }),
        ]),
    },
    // The pole is longer than his arms. He came anyway. (She is on the right here.)
    'suren-erkhem': {
      d: (x, m) =>
        flip(m, [
          at(x, {
            cast: {
              e: {
                ...E,
                x: -2.9,
                z: 0,
                yaw: R,
                do: 'walk',
                gaze: 's',
                path: {
                  p: [
                    [-3.0, 0],
                    [-0.66, 0],
                  ],
                  u: [0, 0.62],
                  ease: ease.out,
                },
              },
              s: { id: 'suren', x: 0.95, z: 0, yaw: L, do: 'idle', gaze: 'e', talks: false },
            },
            build: (s) => (s.stage.speed = 0.2),
            run(s) {
              const f = Math.floor(s.a.e.gone / 0.53);
              if (f !== s.f && s.u < 0.62) s.sfx('step_grass', 0.7);
              s.f = f;
            },
            // as far as the iron, and no less
            on: [[0.63, (s) => s.act('e', 'stand')]],
            cam: cam(
              [0.3, 0.55, 4.7],
              [0.0, 0.58, 4.1],
              [
                [0.1, 1.2, 0],
                [0.05, 1.25, 0],
              ],
              36,
              [0.05, 1.3, 0],
              1.55,
            ),
          }),
        ]),
      // Come closer, and I plant you here.
      suren: (x, m) =>
        flip(m, [
          at(x, {
            cast: { s: { id: 'suren', x: 0.85, z: -0.4, yaw: L + 0.55, do: 'idle', tt: 60, gaze: [-1.4, 1.72, 1.4], talks: true } },
            build: (s) => ((s.stage.speed = 0.15), (s.a.s.bl = 1e4)),
            cam: cam([-0.6, 1.05, 2.2], [-0.5, 1.08, 2.0], [0.5, 1.42, -0.32], 33, [0.55, 1.48, -0.3], 0.6),
          }),
          { ...ENTER.suren(x, { id: 'suren', talks: true }, -1), at: 0.52 },
        ]),
      // Hit me with it. Once.
      erkhem: (x, m) =>
        flip(m, [
          at(x, {
            cast: {
              e: { ...E, x: -0.15, z: -0.1, yaw: 0.6, do: 'stand', gaze: [2, 1.62, 1.4], talks: true },
              s: { id: 'suren', x: 1.62, z: 0.75, yaw: L - 0.35, do: 'idle', gaze: 'e', talks: false },
            },
            build: (s) => ((s.stage.speed = 0.15), (s.a.e.bl = 1e4)),
            cam: cam([0.35, 1.05, 2.7], [0.3, 1.1, 2.4], [0.0, 1.42, 0], 34, [0, 1.48, 0], 0.62),
          }),
        ]),
    },
    // Nobody had ever taken hold of it before. (He is on the left here.)
    'erkhem-mangas': {
      d: (x, m) =>
        flip(m, [
          at(x, {
            hide: ['falcon', 'fans', 'pony', 'tug_black'],
            cast: {
              o: { id: 'mangas', tint: x.op === 'mangas' ? x.tint : undefined, x: 0, z: -0.8, yaw: -0.35, do: 'idle', talks: false },
            },
            build: (s) => s.sfx('wind', 0.4),
            cam: cam([-0.6, 0.35, 3.6], [-0.5, 0.38, 3.3], [0, 1.5, -0.7], 38, null, 0.95, { hand: 0.4 }),
          }),
          at(x, {
            // everybody else has always kept away from that shoulder
            at: 0.45,
            hide: ['falcon', 'fans', 'pony', 'tug_black'],
            cast: {
              e: { ...E, x: -0.85, z: 0.95, yaw: AWAY - 0.65, do: 'stand', gaze: 'o' },
              o: {
                id: 'mangas',
                tint: x.op === 'mangas' ? x.tint : undefined,
                x: 0.55,
                z: -0.55,
                yaw: -0.5,
                do: 'idle',
                rate: 0.3,
                talks: false,
              },
            },
            on: [[0.4, (s) => (s.over('e', openR), s.sfx('silk', 0.7))]],
            cam: cam([-0.75, 0.9, 3.9], [-0.6, 0.92, 3.6], [0.1, 1.35, 0], 36, [0.05, 1.45, 0], 1.15),
          }),
        ]),
      // Three heads. One neck is enough for me.
      erkhem: (x, m) =>
        flip(m, [
          at(x, {
            hide: ['falcon', 'fans', 'pony', 'tug_black'],
            cast: { e: { ...E, x: 0, z: 0, yaw: 0.45, do: 'stand', gaze: [1.2, 1.9, 2.2], talks: true } },
            build: (s) => ((s.stage.speed = 0.2), (s.a.e.bl = 1e4)),
            // the first, the second, the third
            on: [
              [0.2, (s) => s.gaze('e', [1.9, 1.95, 1.9])],
              [0.4, (s) => s.gaze('e', [2.6, 1.9, 1.5])],
              [0.62, (s) => s.gaze('e', [1.8, 1.55, 1.9])],
            ],
            cam: cam([0.4, 1.05, 2.2], [0.34, 1.12, 1.9], [0, 1.52, 0], 32, 'e', 0.42),
          }),
        ]),
      // Put your hand in. You will not get it back.
      mangas: (x, m) =>
        flip(m, [
          at(x, {
            hide: ['falcon', 'fans', 'pony', 'tug_black'],
            cast: { o: { id: 'mangas', tint: x.op === 'mangas' ? x.tint : undefined, x: 0, z: 0, yaw: -0.3, do: 'idle', talks: true } },
            cam: { ...HEAD('o', 0, -0.5, 1.9), fov: [34, 28], ease: 'push', hand: 0.8, w: 0.45 },
          }),
        ]),
    },
    // You wait. I wait. One of us will not get up.
    mirror: (x) => [
      at(x, {
        cast: {
          o: { ...E, x: -0.95, z: 0, yaw: R - 0.15, do: 'kneel', gaze: 'e' },
          e: { ...E, tint: x.tint, x: 0.95, z: 0, yaw: L + 0.15, do: 'kneel', gaze: 'o', talks: true },
        },
        build: (s) => ((s.stage.speed = 0), s.sfx('wind', 0.25), (s.a.o.bl = s.a.e.bl = 1e4)),
        cam: cam([0, 0.5, 4.0], [0, 0.52, 3.7], [0, 0.95, 0], 36, ['o', 'e'], 0.95),
      }),
      { ...held('erkhem', x, -1, { a: { tint: x.tint, talks: true, mood: null } }), at: 0.58 },
    ],
  };
}
