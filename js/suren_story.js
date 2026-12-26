// The pictures for the lines of js/suren_lines.js: the story as Süren walks it. Told in the cuts of js/cine.js, with the tools of js/scenes.js.
// Her pole is 3.85 m tall. It stands beside her ('stand') or she walks with it; inside a ger she has left it at the door.
// Things that come back: the book, the height of the cuts (her flat hand under her chin), the tea bowl, and somebody small in the distance.
import {
  CanvasTexture,
  CatmullRomCurve3,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  PlaneGeometry,
  SRGBColorSpace,
  TubeGeometry,
  Vector3,
} from 'three';
import { MAKE, ease, span } from './cine.js';
const rnd = Math.random;
/** three words in a column, always the same three: "Nine banners. Wind. None missing." No real letters, only their rhythm */
const WORDS = [
  [0.0, 0.36, [0.05, 0.1, 0.17, 0.27, 0.31]],
  [0.42, 0.6, [0.45, 0.52]],
  [0.66, 0.95, [0.69, 0.75, 0.84, 0.9]],
];
/** the book, open. cols: [how many words, colour] for each column; the last one is written while one looks: draw(0..1) */
const book = (cols, o = {}) => {
  const c = document.createElement('canvas');
  c.width = 704;
  c.height = 448;
  const x = c.getContext('2d'),
    g = new Group(),
    tex = new CanvasTexture(c),
    col = (i, k, ink) => {
      const X = 60 + i * 62 + (i > 4 ? 34 : 0),
        y = (v) => 46 + v * 356;
      x.strokeStyle = x.fillStyle = ink;
      for (const [a, b, teeth] of WORDS) {
        if (k <= a) break;
        const e = Math.min(b, k);
        x.lineWidth = 5;
        x.beginPath();
        x.moveTo(X, y(a));
        x.lineTo(X, y(e));
        if (k >= b) x.quadraticCurveTo(X + 2, y(b) + 12, X + 17, y(b) + 5);
        x.stroke();
        for (const t of teeth) {
          if (t > e) break;
          x.beginPath();
          x.moveTo(X + 2, y(t) - 7);
          x.lineTo(X - 17, y(t) + 4);
          x.lineTo(X + 2, y(t) + 6);
          x.fill();
        }
      }
    },
    ends = [0, 0.38, 0.62, 1],
    draw = (k) => {
      const n = Math.round(k * 60);
      if (n === g.userData.n) return;
      g.userData.n = n;
      x.fillStyle = '#e9d9b4';
      x.fillRect(0, 0, 704, 448);
      const s = x.createLinearGradient(300, 0, 404, 0);
      s.addColorStop(0, '#7a5a3000');
      s.addColorStop(0.5, '#6a4a24b0');
      s.addColorStop(1, '#7a5a3000');
      x.fillStyle = s;
      x.fillRect(300, 0, 104, 448);
      cols.forEach(([w, ink = '#2a1a16'], i) => col(i, ends[w] * (i === cols.length - 1 ? k : 1), ink));
      tex.needsUpdate = true;
    };
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = 8;
  const page = new Mesh(
    new PlaneGeometry(0.44, 0.28).rotateX(-Math.PI / 2),
    new (o.glow ? MeshBasicMaterial : MeshLambertMaterial)({ map: tex }),
  );
  page.position.y = 0.021;
  page.userData.tex = tex;
  page.receiveShadow = true;
  g.add(o.box(0.47, 0.035, 0.31, '#4a2418'), page);
  draw(o.k ?? 1);
  g.userData.draw = draw;
  return g;
};
const FULL = (n, ink) => Array.from({ length: n }, () => [3, ink]);
// ---------- poses
/** a flat hand under her chin: this high */
const chin = () => ({ aL: [-72, 0, -28], fL: [0, -116, 0], hL: [0, 0, 0] }),
  /** the left hand holds something up to be looked at */
  lift = () => ({ aL: [-66, 0, -30], fL: [0, -50, 0], hL: [0, 0, 0] }),
  /** both hands under the open book */
  read = () => ({ aL: [-34, 0, -34], fL: [0, -78, 0], aR: [-34, 0, 34], fR: [0, 78, 0], nk: [13, 0, 0], hd: [12, 0, 0] }),
  offerL = () => ({ aL: [-62, 0, -40], fL: [0, -24, 0], hL: [0, 0, 20] }),
  /** a bowl put away in the breast of her deel */
  breast = () => ({ aL: [-38, 0, -30], fL: [0, -106, 0], hL: [0, 0, 0] }),
  pour = () => ({ aR: [-52, 0, 34], fR: [0, 34, 0], hR: [0, 0, 0], aL: [-40, 0, -34], fL: [0, -50, 0], nk: [12, 0, 0], hd: [8, 0, 0] }),
  low = () => ({ nk: [15, 0, 0], hd: [13, 0, 0], ch: [5, 0, 0] });

export function surenStory({ who, others, STANDS, KHAAN, OLD, AWAY, R, L, DAWN, NIGHT, HOME_NIGHT, NINE, HEAD, ...K }) {
  const { flow, door, steam, ring, box, table, wrists, people, indoors, barefoot, mound } = K,
    S = { id: 'suren', talks: false },
    SPEAKS = { id: 'suren', talks: true },
    /** without the pole: in a ger, or when her hands are busy */
    EMPTY = { without: /^blade$/ },
    HILL = { set: 'altai', hide: 'all', air: 0 },
    MORNING = { ...HILL, time: 'morning' },
    still = (s) => (s.wind = 0),
    say = (k) => (s) => (s.a[k].talks = true),
    /** eight banners on the hill, their hair hanging dead; the place of the ninth is at x, z */
    eight = (s, x = 0, z = 0, gap = 1.3) => {
      for (let i = 0; i < 9; i++) if (i !== 5) s.tug(x + (i - 5) * gap, z - 1.7 - (i % 2) * 0.55, { ry: i * 1.3 });
    },
    hole = (s, x, z, k = 1) => {
      s.add(MAKE.flat(0.2 * k, '#f6fafc', 1, 0.075 * k), x, 0.02, z);
      s.add(MAKE.flat(0.085 * k, '#26313d'), x, 0.022, z);
    },
    /** the cord that held the hair, still round the pole: loosened by somebody who knew how. Nothing is torn */
    knot = (s, x, z, y = 1.62) => {
      const g = new Group(),
        cord = new MeshLambertMaterial({ color: '#3f78b8' }),
        tube = (P, w = 0.011) => g.add(new Mesh(new TubeGeometry(new CatmullRomCurve3(P.map((p) => new Vector3(...p))), 40, w, 7), cord));
      for (let i = 0; i < 3; i++) {
        const r = 0.066 + i * 0.012;
        tube(
          Array.from({ length: 15 }, (_, j) => [
            Math.cos(j * 0.45) * r,
            y - i * 0.034 + Math.sin(j * 0.45 + i) * 0.012,
            Math.sin(j * 0.45) * r,
          ]),
        );
      }
      tube([[0.05, y, 0.06], [0.12, y - 0.03, 0.1], [0.1, y - 0.16, 0.12], [0.16, y - 0.27, 0.1], [0.13, y - 0.36, 0.12]]); // prettier-ignore
      tube([[-0.02, y - 0.05, 0.08], [-0.07, y - 0.1, 0.12], [-0.03, y - 0.22, 0.13], [-0.08, y - 0.3, 0.12]]); // prettier-ignore
      return s.add(g, x, 0, z);
    },
    /** one white hair that hangs from a hand */
    one = (s, k, hand, o = {}) => flow(s, 1, (i, v) => s.a[k].at(hand, v), { len: 0.55, w: 0.02, wide: 0.007, ...o }),
    bowl = (s, k, hand = 'handL', tea = 0, off = [0.02, 0.02, 0.06]) => s.give(k, hand, MAKE.bowl(tea), off),
    /** small prints in the snow, from a to b */
    prints = (s, a, b, n, size = 0.95, color = '#56718c') => {
      const r = Math.atan2(b[0] - a[0], b[1] - a[1]);
      s.add(
        MAKE.marks(
          Array.from({ length: n }, (_, i) => {
            const k = i / (n - 1),
              d = (i % 2 ? 1 : -1) * 0.09;
            return [a[0] + (b[0] - a[0]) * k + Math.cos(r) * d, a[1] + (b[1] - a[1]) * k - Math.sin(r) * d, r, size];
          }),
          color,
          0.85,
        ),
      );
    },
    steps = (s, k, v = 0.7, on = 'step_snow') => {
      const f = Math.floor(s.a[k].gone / 0.6);
      if (f !== s['f' + k]) s.sfx(on, v);
      s['f' + k] = f;
    };
  return {
    // ================= before the title
    // “Nine banners. Wind. None missing.” My family has written that every night for eight hundred years. This morning it was a lie.
    open_su_0: () => [
      {
        // the same three words, column after column, and the wind still has hold of the flame
        ...HILL,
        time: 'night',
        air: 1,
        in: ['#0d0710', 0.3],
        music: 'title',
        cast: {},
        build(s) {
          s.wind = 0.9;
          s.add(box(0.9, 0.3, 0.6, '#5d6b7c'), 0, 0.15, 0, 0.1);
          s.add(MAKE.flat(0.9, '#aebfd6'), 0, 0.016, 0);
          s.b = s.add(book([...FULL(6), [3]], { box, k: 0 }), 0, 0.32, 0.02, 0.1);
          s.c = s.make('candle', 0.33, 0.3, -0.14, 0, 0.9);
          s.lamp(0.42, 1.0, -0.25, 0.7, '#ffb25a');
          for (let i = 0; i < 5; i++) s.tug(-2.2 + i * 1.1, -2.6, { ry: i });
          s.sfx('wind', 0.4);
        },
        run(s) {
          s.b.userData.draw(span(s.u, 0.08, 0.92));
          const f = s.c.getObjectByName('flame');
          f.rotation.z = -0.5 + 0.25 * Math.sin(s.t * 9) + 0.12 * Math.sin(s.t * 23);
        },
        cam: {
          p: [
            [-0.1, 1.2, 0.72],
            [0.06, 0.98, 0.54],
          ],
          t: [
            [0.05, 0.3, -0.02],
            [0.07, 0.31, -0.01],
          ],
          ease: 'lin',
          fov: 34,
          fit: null,
          w: 0.3,
        },
      },
      {
        // mother and daughter, eight hundred years of them
        at: 0.33,
        ...HILL,
        time: 'sunset',
        air: 1,
        cast: Object.fromEntries(
          [0, 1, 2, 3, 4].map((i) => [
            'k' + i,
            {
              ...S,
              ...EMPTY,
              as: 'dark',
              dark: '#1a1026',
              do: 'walk',
              wind: 1.4,
              size: [1, 0.94, 1.02, 0.97, 1][i],
              x: -3.4 + i * 1.5,
              z: 0.6,
              path: {
                p: [
                  [-4.6 + i * 1.75, 0.6],
                  [-2.9 + i * 1.75, 0.6],
                ],
              },
            },
          ]),
        ),
        build(s) {
          s.wind = 1;
          NINE(s, 0, -0.9, 1.3);
          s.sfx('wind', 0.9);
        },
        cam: {
          p: [
            [-0.6, 0.5, 8.6],
            [0.5, 0.55, 8.2],
          ],
          t: [
            [0, 2.05, -0.6],
            [0.2, 2.05, -0.6],
          ],
          ease: 'lin',
          fov: 38,
          fit: [0, 1.9, 0],
          w: 2.6,
          far: 13,
        },
      },
      {
        // and this morning nothing moves
        at: 0.68,
        ...MORNING,
        music: null,
        cast: { me: { ...SPEAKS, ...EMPTY, x: 0.1, z: 0.1, yaw: -0.3, do: 'stand', gaze: [0.4, 2.7, 0.6] } },
        build(s) {
          still(s);
          eight(s, 0.9, -0.6, 1.15);
          s.over('me', lift, 1, 1);
          s.h = flow(s, 26, (i, v) => (s.a.me.at('handL', v), (v.x += ((i % 9) - 4) * 0.0055), (v.z += ((i * 7) % 5) * 0.006 - 0.012), v), {
            len: 0.42,
            w: 0,
            wide: 0.0042,
          });
          s.sfx('step_snow', 0.5);
        },
        on: [[0.42, (s) => s.gaze('me', [-0.4, 1.1, 1.2])]],
        cam: {
          p: [
            [0.45, 1.3, 2.9],
            [0.3, 1.4, 2.1],
          ],
          t: [
            [0.2, 1.5, 0],
            [0.14, 1.46, 0],
          ],
          ease: 'io',
          fov: 34,
          fit: [0.12, 1.58, 0],
          w: 0.6,
        },
      },
    ],
    // Nine knots. Not one is torn. They were undone, one after another, by hand. Few people know this knot.
    open_su_1: () => [
      {
        ...MORNING,
        cast: { me: { ...SPEAKS, ...EMPTY, x: -0.42, z: 0.12, yaw: 0.5, do: 'stand', gaze: [0.42, 1.5, 0.1] } },
        build(s) {
          still(s);
          s.tug(0.38, 0, { ry: 0.4 });
          knot(s, 0.38, 0, 1.66);
          s.over('me', lift, 1, 1);
          for (let i = 0; i < 4; i++) s.tug(-2.6 + i * 1.5, -2.4 - (i % 2) * 0.5, { ry: i });
          s.sfx('cloth', 0.5);
        },
        cam: {
          p: [
            [0.5, 1.45, 2.7],
            [0.3, 1.5, 2.15],
          ],
          t: [0.02, 1.55, 0],
          ease: 'io',
          fov: 34,
          fit: [0.0, 1.56, 0],
          w: 0.85,
        },
      },
      {
        // whoever it was went down the hill, with short steps
        at: 0.52,
        ...MORNING,
        cast: {
          me: { ...SPEAKS, ...EMPTY, x: 0.75, z: -0.7, yaw: -0.55, do: 'kneel', gaze: [-0.25, 0.1, 0.4] },
        },
        build(s) {
          still(s);
          eight(s, 1.9, -1.0, 1.2);
          prints(s, [0.5, -1.2], [-0.95, 2.9], 13, 1.3);
          s.sfx('step_snow', 0.7);
        },
        on: [[0.55, (s) => s.gaze('me', [-1.4, 0.6, 3.4])]],
        cam: {
          p: [
            [-1.5, 0.75, 3.9],
            [-1.15, 0.85, 3.3],
          ],
          t: [
            [0.0, 0.42, 0],
            [0.15, 0.6, -0.3],
          ],
          ease: 'lin',
          fov: 38,
          fit: [0.3, 0.8, -0.5],
          w: 0.85,
        },
      },
    ],
    // A banner with even one hair missing is not flown. I took down the rest myself. Until it is whole, I carry the pole.
    open_su_2: () => [
      {
        ...MORNING,
        cast: { me: { ...SPEAKS, x: 0.2, z: 0, yaw: 0.3, do: 'intro', tt: 40, rate: 0, tie: 0 } },
        build(s) {
          still(s);
          eight(s, 0.6, -0.8, 1.35);
        },
        run(s) {
          // the ground lets go of it
          s.a.me.tt = 40 + 58 * span(s.u, 0.3, 0.95);
          if (s.a.me.tt > 55 && !s.up) {
            s.up = 1;
            const b = s.a.me.at('butt');
            hole(s, b.x, b.z);
            s.sfx('step_snow', 1);
            s.sfx('swing_pole', 0.5, 0, 0.12);
            s.sfx('plant', 0.35);
            s.shake(0.03);
            s.fx.dust = [0.95, 0.97, 1];
            s.fx.puff(b.x, 0, 14, 0.045, 0.16);
          }
        },
        cam: {
          p: [
            [-1.7, 0.35, 5.6],
            [-1.2, 0.6, 5.0],
          ],
          t: [
            [0.05, 1.75, 0],
            [0.15, 1.45, 0],
          ],
          fov: 40,
          fit: [0.1, 1.5, 0],
          w: 1.3,
          far: 10,
        },
      },
      {
        // she goes, and the hole stays
        at: 0.55,
        ...MORNING,
        cast: {
          me: {
            ...SPEAKS,
            tie: 0,
            x: 0.3,
            z: -0.6,
            do: 'walk',
            gaze: [0.6, 1.5, 9],
            path: {
              p: [
                [0.1, -1.3],
                [0.62, 1.9],
              ],
            },
          },
        },
        build(s) {
          still(s);
          eight(s, 0, -2.4, 1.5);
          hole(s, -0.75, 1.6, 1.4);
        },
        run: (s) => steps(s, 'me'),
        cam: {
          p: [
            [-1.0, 0.3, 5.3],
            [-0.85, 0.42, 5.5],
          ],
          t: [
            [0.05, 1.35, 0],
            [0.12, 1.5, 0],
          ],
          ease: 'lin',
          fov: 40,
          fit: [0.1, 1.35, 0.6],
          w: 1.2,
          far: 9,
        },
      },
    ],
    // The first person she met on the way down was an old woman with a kettle. “Who did this?” she asked. “The tea is ready,” I said.
    open_su_3: () => {
      const OLDW = { ...STANDS, talks: false };
      return [
        {
          ...MORNING,
          cast: {
            me: {
              ...S,
              tie: 0,
              do: 'walk',
              gaze: 'd',
              path: {
                p: [
                  [3.1, -5.2],
                  [1.35, -1.6],
                ],
              },
            },
            d: { ...OLDW, x: -1.15, z: 0.9, yaw: AWAY - 0.5, do: 'stand', gaze: 'me' },
          },
          build(s) {
            still(s);
            for (let i = 0; i < 9; i++) if (i !== 5) s.tug(2.4 + (i - 5) * 0.95, -12 - (i % 2) * 0.6, { ry: i });
            s.add(mound('#e9f0f5', 9, 1.1, 3.6), 2.2, -0.35, -12);
            s.k = s.give('d', 'handR', MAKE.kettle(), [0.02, -0.27, 0.03]);
            prints(s, [2.9, -5.4], [-0.9, 0.3], 22);
          },
          run(s) {
            steps(s, 'me', 0.5);
            if (rnd() < 0.5)
              s.smoke(s.k.position.x + 0.2, s.k.position.y + 0.18, s.k.position.z, { s: 0.05, gs: 0.004, a: 0.4, life: 70, vy: 0.008 });
          },
          cam: {
            p: [
              [-2.5, 1.15, 5.6],
              [-2.2, 1.2, 5.1],
            ],
            t: [
              [0.35, 1.35, -1.6],
              [0.2, 1.3, -1.2],
            ],
            ease: 'lin',
            fov: 38,
            fit: [0.0, 1.35, -0.4],
            w: 1.6,
            far: 11,
          },
        },
        {
          // who did this?
          at: 0.42,
          ...MORNING,
          cast: {
            me: { ...S, tie: 0, x: 0.62, z: -0.35, yaw: L + 0.75, do: 'stand', gaze: 'd', talks: true },
            d: { ...OLDW, x: -0.62, z: 0.55, yaw: AWAY - 0.75, do: 'stand', gaze: 'me' },
          },
          build(s) {
            still(s);
            for (let i = 0; i < 9; i++) if (i !== 5) s.tug(2.0 + (i - 5) * 0.9, -9 - (i % 2) * 0.6, { ry: i });
          },
          cam: {
            p: [
              [-1.35, 1.5, 2.9],
              [-1.15, 1.5, 2.6],
            ],
            t: [
              [0.25, 1.5, -0.2],
              [0.3, 1.5, -0.2],
            ],
            ease: 'lin',
            fov: 34,
            fit: [0.25, 1.52, -0.1],
            w: 1.1,
          },
        },
        {
          // the tea is ready
          at: 0.68,
          ...MORNING,
          cast: { d: { ...OLDW, x: 0, z: 0, yaw: 0.28, do: 'stand', over: pour, gaze: [0.9, 1.75, 1.6], talks: true } },
          build(s) {
            still(s);
            s.b = bowl(s, 'd', 'handL', 1, [0, 0.03, 0.05]);
            s.give('d', 'handR', MAKE.kettle(), [0.0, -0.27, 0.04], [0, 2.6, 0]);
            s.sfx('pour', 0.7);
          },
          run: (s) => steam(s, s.b, 0.3),
          on: [[0.5, (s) => s.gaze('d', [-0.9, 0.7, 1.5])]],
          cam: {
            p: [
              [0.45, 1.3, 2.5],
              [0.35, 1.3, 2.2],
            ],
            t: [0.02, 1.22, 0],
            ease: 'lin',
            fov: 32,
            fit: [0.02, 1.24, 0.1],
            w: 0.46,
          },
          out: ['#0d0710', 0.16],
        },
      ];
    },
    // the title of her story: one woman, one pole, and all that white
    open_su_t: () => [
      {
        ...MORNING,
        time: 'dawn',
        in: ['#0d0710', 0.16],
        music: 'title',
        cast: {
          me: {
            ...S,
            tie: 0,
            do: 'walk',
            path: {
              p: [
                [-0.3, -1.6],
                [-1.5, -5.2],
              ],
            },
          },
        },
        build(s) {
          still(s);
          for (let i = 0; i < 9; i++) if (i !== 5) s.tug(4.2 + (i - 5) * 0.75, -11 - (i % 2) * 0.6, { ry: i });
          s.add(mound('#d5cfd6', 6, 1.0, 3), 4.2, -0.3, -11);
          prints(s, [0.3, 1.8], [-1.5, -5.2], 26, 0.95, '#8c8fae');
          s.sfx('horn', 0.35);
        },
        run: (s) => steps(s, 'me', 0.4),
        cam: {
          p: [
            [0.5, 1.1, 5.6],
            [0.35, 3.1, 6.6],
          ],
          t: [
            [0, 1.7, -4],
            [0, 1.5, -5],
          ],
          ease: 'io',
          fov: 38,
          fit: [-0.3, 1.6, -3.5],
          w: 1.7,
          far: 12,
        },
        out: ['#0d0710', 0.12],
      },
    ],
    // ================= night 1
    // A Naadam with no prize. Everybody on the steppe will come. My hairs are there too.
    saga_1su_0: () => [
      {
        set: 'naadam',
        hide: ['tug_white'],
        in: ['#0d0710', 0.16],
        cast: { me: { ...SPEAKS, x: -1.05, z: 2.2, yaw: AWAY - 0.35, do: 'stand', gaze: [0.6, 1.2, -6] } },
        build(s) {
          still(s);
          for (const x of [-4.4, -2.9, 2.6, 4.1]) s.tug(x, -4.4, { ry: x });
          s.sfx('cheer', 0.25);
        },
        cam: {
          p: [
            [0.35, 1.1, 6.6],
            [0.1, 2.2, 6.3],
          ],
          t: [
            [0.05, 1.7, -2],
            [0.05, 1.5, -2],
          ],
          fov: 40,
          fit: [-0.5, 1.6, 0],
          w: 1.5,
          far: 10,
        },
      },
      {
        // face by face along the row. The last one is looking somewhere else
        at: 0.46,
        set: 'naadam',
        hide: ['tug_white', 'fans', 'pony'],
        cast: { d: { ...STANDS, x: 1.62, z: -0.72, yaw: -0.2, do: 'stand', gaze: [2.6, 0.7, 1.4], talks: false } },
        build(s) {
          still(s);
          s.f = people(s, [
            [-1.9, -0.1, 0.1, 0],
            [-1.25, -0.3, 0.05, 3],
            [-0.6, -0.1, 0, 7],
            [0.08, -0.3, -0.05, 9],
            [0.76, -0.12, -0.1, 1],
            [2.35, -0.3, -0.2, 8],
          ]);
        },
        cam: {
          p: [
            [-1.5, 1.45, 2.5],
            [1.15, 1.4, 2.3],
          ],
          t: [
            [-1.4, 1.5, 0],
            [1.2, 1.36, -0.2],
          ],
          ease: 'io',
          fov: 32,
          fit: (s) => [-1.4 + 2.6 * ease.io(s.u), 1.42, -0.1],
          w: 0.6,
        },
      },
    ],
    // I know. He has never learned to bend. The one I want is small.
    saga_1su_k0: () => [
      {
        set: 'naadam',
        hide: ['tug_white'],
        cast: {
          me: { ...SPEAKS, x: -0.55, z: 0.7, yaw: 0.35, do: 'stand', gaze: [1.6, 1.6, 2.4] },
          h: { id: 'khuder', x: 1.3, z: -1.7, yaw: -0.3, do: 'stand', gaze: [-3, 1.9, 2], talks: false },
        },
        build: still,
        on: [[0.35, (s) => s.gaze('me', 'h')]],
        cam: {
          p: [
            [0.15, 1.45, 4.3],
            [0.1, 1.45, 3.9],
          ],
          t: [0.25, 1.5, 0],
          ease: 'lin',
          fov: 34,
          fit: [0.2, 1.55, 0],
          w: 1.35,
        },
      },
      {
        // she looks at her own hand: smaller than his
        at: 0.55,
        set: 'naadam',
        hide: ['tug_white', 'fans'],
        cast: { me: { ...SPEAKS, x: 0, z: 0, yaw: -0.25, do: 'stand', over: lift, gaze: [-1.1, 1.35, 1.8] } },
        build: still,
        on: [[0.6, (s) => s.gaze('me', 'cam')]],
        cam: {
          p: [
            [-0.2, 1.55, 2.35],
            [-0.12, 1.57, 1.95],
          ],
          t: [0.0, 1.6, 0],
          ease: 'lin',
          fov: 30,
          fit: 'me',
          w: 0.42,
        },
      },
    ],
    // ================= night 2
    // This is from my banners. There is no wind, and a hair does not walk. Somebody is carrying them, on the same road as me.
    saga_2su_k0: () => [
      {
        set: 'orkhon',
        hide: 'all',
        cast: {
          me: { ...SPEAKS, x: -0.1, z: 0, yaw: 0.3, do: 'stand', over: lift, gaze: [0.45, 1.35, 0.75] },
          h: { id: 'salkhi', x: 1.9, z: -2.3, yaw: -0.7, do: 'idle', talks: false },
        },
        build(s) {
          still(s);
          s.h = one(s, 'me', 'handL', { len: 0.62, w: 0 });
          s.sfx('strand', 0.8);
        },
        cam: {
          p: [
            [0.75, 1.45, 2.7],
            [0.6, 1.45, 2.2],
          ],
          t: [0.14, 1.45, 0.1],
          ease: 'lin',
          fov: 32,
          fit: [0.14, 1.46, 0.1],
          w: 0.52,
        },
      },
      {
        // she looks along the road that lies ahead. One should look at the other end of it, too
        at: 0.58,
        set: 'orkhon',
        hide: 'all',
        cast: {
          me: { ...SPEAKS, x: -0.75, z: 0.5, yaw: 0.35, do: 'stand', gaze: [2.6, 1.5, 6] },
          d: {
            ...STANDS,
            as: 'dark',
            dark: '#2c3238',
            do: 'walk',
            talks: false,
            path: {
              p: [
                [4.1, -17],
                [3.3, -14.5],
              ],
            },
          },
        },
        build(s) {
          still(s);
          s.sfx('wind', 0.2);
        },
        cam: {
          p: [
            [0.4, 1.35, 4.9],
            [0.7, 1.4, 4.9],
          ],
          t: [
            [0.15, 1.45, -1],
            [0.55, 1.4, -2],
          ],
          ease: 'io',
          fov: 34,
          fit: [0.1, 1.5, 0],
          w: 1.3,
          far: 8,
        },
      },
    ],
    // ================= night 3
    // Three heads, and no feet. It smelled the pole from the bottom to the top. Then it looked at Süren the way a dog looks at whoever ties it up.
    saga_3su_0: () => {
      const dust = (s, n = 2) => {
        if (s.a.m.doing === 'slump' && s.low) n = 0;
        for (let i = 0; i < n; i++)
          s.smoke(s.a.m.px + (rnd() - 0.5) * 1.1, 0.12 + rnd() * 0.45, s.a.m.pz + 0.4 + rnd() * 0.3, { k: 4, r: 0.1, g: 0.06, b: 0.08, a: 0.75, s: 0.2, vy: 0.003, life: 26 }); // prettier-ignore
      };
      return [
        {
          // from the butt to the iron
          set: 'naadam',
          hide: ['fans', 'tug_white', 'pony'],
          cast: {
            me: { ...S, x: -0.35, z: 0.15, yaw: 0.15, do: 'stand', gaze: [0.9, 1.6, 2.5] },
            m: { id: 'mangas', as: 'dark', x: -1.15, z: -0.75, yaw: 0.55, do: 'slump', talks: false },
          },
          build(s) {
            still(s);
            s.e = [-1, 0, 1].map(() => s.make('glow', 0, 1, 0, 0, 1, '#ff5a24', 0.2, 0));
            s.sfx('wind', 0.4);
          },
          run(s) {
            dust(s);
            s.a.m.k = 0.95;
            s.a.m.size = 1 + 0.25 * span(s.u, 0.2, 0.9);
            s.e.forEach((g, i) => {
              s.headOf('m', i - 1, g.position);
              g.position.z += 0.16;
              g.material.opacity = 0.9;
            });
          },
          on: [
            [0.4, (s) => (s.act('m', 'idle'), s.sfx('wind', 0.6))],
            [0.7, (s) => s.sfx('wind', 0.6)],
          ],
          cam: {
            p: [
              [0.35, 0.35, 3.3],
              [0.6, 1.9, 6.2],
            ],
            t: [
              [-0.75, 0.5, 0],
              [-0.5, 2.4, 0],
            ],
            ease: 'io',
            fov: 38,
            fit: (s) => [-0.65, 0.6 + 1.6 * ease.io(s.u), 0],
            w: 1.0,
            far: 8,
          },
        },
        {
          // three heads go down
          at: 0.56,
          set: 'naadam',
          hide: ['fans', 'tug_white', 'pony'],
          cast: {
            me: { ...S, x: 0.85, z: 0.25, yaw: L + 0.4, do: 'stand', gaze: 'm' },
            m: { id: 'mangas', as: 'dark', x: -0.85, z: -0.3, yaw: R - 0.6, do: 'idle', size: 1.25, talks: false },
          },
          build(s) {
            still(s);
            s.e = [-1, 0, 1].map(() => s.make('glow', 0, 1, 0, 0, 1, '#ff5a24', 0.24, 0));
          },
          run(s) {
            dust(s);
            s.a.m.k = 0.95;
            s.e.forEach((g, i) => {
              s.headOf('m', i - 1, g.position);
              g.position.x += 0.1;
              g.position.z += 0.14;
              g.material.opacity = 0.9;
            });
          },
          on: [[0.34, (s) => ((s.low = 1), s.act('m', 'slump'), s.sfx('hush', 0.8))]],
          cam: {
            p: [
              [0.3, 1.0, 5.2],
              [0.25, 0.95, 4.6],
            ],
            t: [0, 1.25, -0.1],
            ease: 'lin',
            fov: 36,
            fit: [0, 1.25, 0],
            w: 1.5,
            far: 9,
          },
          out: ['#0d0710', 0.12],
        },
      ];
    },
    // It is afraid of one pole. It would never have gone near nine. It was a person’s hand that took them.
    saga_3su_k0: () => [
      {
        set: 'naadam',
        hide: ['fans', 'tug_white', 'pony'],
        cast: { me: { ...SPEAKS, x: 0.1, z: 0, yaw: -0.3, do: 'stand', gaze: [0.6, 0.1, 1.3] } },
        build(s) {
          still(s);
          s.ash(0.75, 0.75, 0.5, 130);
        },
        on: [[0.35, (s) => s.gaze('me', [-0.7, 3.1, 0.6])]],
        cam: {
          p: [
            [0.7, 0.7, 4.2],
            [0.5, 0.8, 3.7],
          ],
          t: [
            [0.05, 1.55, 0],
            [0.0, 1.75, 0],
          ],
          fov: 38,
          fit: [0, 1.7, 0],
          w: 0.85,
        },
      },
      {
        // black against the moon: fingers
        at: 0.62,
        ...HILL,
        time: 'night',
        cast: {
          d: {
            ...STANDS,
            as: 'dark',
            dark: '#0a0814',
            x: -0.42,
            z: 0,
            yaw: R - 0.25,
            do: 'stand',
            over: 'untie',
            gaze: [0.6, 2.4, 0],
            talks: false,
          },
        },
        build(s) {
          still(s);
          one(s, 'd', 'handL', { len: 0.42, w: 0, wide: 0.012 });
          const m = s.make('glow', 0.35, 1.72, -2.4, 0, 1, '#dfeaff', 3.4, 0.55);
          m.renderOrder = -1;
          s.tug(0.45, -0.25, { ry: 0.5, dark: '#120f20' });
        },
        on: [[0.45, (s) => s.sfx('strand', 1)]],
        cam: {
          p: [
            [0.5, 1.6, 1.6],
            [0.46, 1.62, 1.4],
          ],
          t: [0.3, 1.66, 0],
          ease: 'lin',
          fov: 24,
          fit: [0.3, 1.66, 0],
          w: 0.26,
        },
      },
    ],
    // ================= night 4
    // My falcon circled your hill that night. Once, and then he let it be. He only does that for a child.
    saga_4su_k0: () => [
      {
        set: 'orkhon',
        hide: 'all',
        cast: {
          n: { id: 'nomin', x: 0, z: 0, yaw: -0.3, do: 'stand', gaze: [0.7, 3.0, 0.5], talks: true, without: /^(bow|horn|string)$/ },
        },
        build: still,
        cam: {
          p: [
            [-0.45, 1.35, 2.5],
            [-0.35, 1.4, 2.2],
          ],
          t: [0.02, 1.58, 0],
          ease: 'lin',
          fov: 32,
          fit: 'n',
          w: 0.46,
        },
      },
      {
        // what he saw: nine poles, and one that was not a pole
        at: 0.34,
        ...HILL,
        time: 'night',
        cast: { d: { ...STANDS, as: 'dark', dark: '#1a1830', x: 0.15, z: 0.35, yaw: 2.2, do: 'stand', over: 'untie', talks: false } },
        build(s) {
          still(s);
          for (let i = 0; i < 9; i++) s.tug(Math.sin((i / 9) * 6.283) * 2.1, Math.cos((i / 9) * 6.283) * 2.1, { ry: i });
          s.lamp(0.3, 0.6, 0.8, 1.8, '#ffb25a');
          s.make('glow', 0.45, 0.25, 0.75, 0, 1, '#ffb25a', 0.9, 0.7);
          prints(s, [0.2, 0.6], [2.4, 5.4], 18, 0.72, '#4c6794');
          s.w = s.falcon(1.2);
          s.sfx('falcon', 0.5);
        },
        run(s) {
          s.w.position.set(2.6 - 4.4 * s.u, 5.4, 2.0 - 0.4 * Math.sin(s.u * 3));
          s.w.rotation.y = L;
          s.w.flap = 0.25;
        },
        cam: {
          p: (k, o) => o.set(Math.sin(-0.5 + 1.1 * k) * 3.0, 11.5 - k * 0.8, Math.cos(-0.5 + 1.1 * k) * 3.0 + 1.0),
          t: [0.1, 0.3, 0.35],
          ease: 'lin',
          fov: 38,
          roll: [-0.1, 0.08],
          fit: [0.1, 0.3, 0.4],
          w: 2.5,
          far: 16,
        },
      },
    ],
    // A child does not know that knot.
    saga_4su_k1: () => [
      {
        set: 'orkhon',
        hide: 'all',
        cast: {
          me: { ...SPEAKS, x: 0.05, z: 0, yaw: 0.3, do: 'stand', gaze: [1.5, 1.5, 1.4] },
          n: { id: 'nomin', x: 1.35, z: -1.5, yaw: -0.65, do: 'stand', gaze: 'me', talks: false },
        },
        build: still,
        on: [[0.55, (s) => s.gaze('me', [-1.2, 1.5, 4])]],
        cam: {
          p: [
            [0.4, 1.55, 2.6],
            [0.33, 1.56, 2.25],
          ],
          t: [0.2, 1.6, 0],
          ease: 'lin',
          fov: 32,
          fit: [0.12, 1.62, 0],
          w: 0.5,
        },
      },
    ],
    // ================= night 5
    // Eight poles, and a hole where the ninth had been. Tömör was guarding the hole as well.
    saga_5su_0: () => {
      const spots = Array.from({ length: 9 }, (_, i) => [Math.sin((i / 9) * 6.283) * 1.7, Math.cos((i / 9) * 6.283) * 1.7 - 0.6]),
        poles = (s) => {
          still(s);
          spots.forEach(([x, z], i) => i && s.tug(x, z, { ry: i }));
          hole(s, ...spots[0], 1.5);
          ring(s, 0, -0.6, 2.75, 0.5);
        };
      return [
        {
          set: 'altai',
          hide: 'all',
          in: ['#e8eff4', 0.25],
          cast: { t: { id: 'tomor', do: 'walk', talks: false } },
          build: poles,
          run(s) {
            const t = s.a.t,
              a = -2.2 + 2.0 * s.u,
              o = [t.px, t.pz];
            t.px = Math.sin(a) * 2.75;
            t.pz = Math.cos(a) * 2.75 - 0.6;
            if (s.t > 0) t.gone += Math.hypot(t.px - o[0], t.pz - o[1]);
            t.yaw = a + R;
            t.turn = R - t.yaw;
            steps(s, 't', 0.8);
          },
          cam: {
            p: [
              [0.2, 7.6, 7.0],
              [0.1, 4.6, 7.4],
            ],
            t: [
              [0, 0.5, 0.2],
              [0, 1.1, 0.0],
            ],
            fov: 38,
            fit: [0, 0.8, 0.3],
            w: 2.7,
            far: 16,
          },
        },
        {
          // attention, in front of nothing
          at: 0.52,
          set: 'altai',
          hide: 'all',
          cast: { t: { id: 'tomor', x: -0.72, z: -0.15, yaw: 0.2, do: 'stand', gaze: [0.1, 1.5, 5], talks: false } },
          build(s) {
            still(s);
            [-3.2, -2.1, 1.2, 2.3, 3.4].forEach((x, i) => s.tug(x, -2.2 - (i % 2) * 0.5, { ry: i }));
            hole(s, 0.0, 0.55, 1.9);
          },
          on: [
            [0.38, (s) => s.gaze('t', [0.12, 0, 0.75])],
            [0.74, (s) => s.gaze('t', [0.1, 1.5, 5])],
          ],
          cam: {
            p: [
              [0.9, 1.5, 4.9],
              [0.75, 1.55, 4.5],
            ],
            t: [
              [-0.18, 0.95, 0],
              [-0.18, 0.98, 0],
            ],
            ease: 'lin',
            fov: 38,
            fit: [-0.2, 0.95, 0.2],
            w: 0.85,
          },
        },
      ];
    },
    // Nine knots, and every one undone cleanly. Nobody does that in his sleep. It was not you.
    saga_5su_k0: () => [
      {
        set: 'altai',
        hide: 'all',
        cast: {
          me: { ...SPEAKS, ...EMPTY, x: -0.55, z: 0.25, yaw: R - 0.55, do: 'stand', over: lift, gaze: [0.1, 1.5, 0.2] },
          t: { id: 'tomor', x: 1.15, z: -0.75, yaw: -0.5, do: 'stand', gaze: [0.6, 1.6, 5], talks: false },
        },
        build(s) {
          still(s);
          s.tug(0.12, 0, { ry: 0.4 });
          knot(s, 0.12, 0, 1.6);
          s.tug(-1.9, -2.2);
          s.tug(2.5, -2.3);
        },
        cam: {
          p: [
            [-0.5, 1.5, 3.4],
            [-0.3, 1.52, 2.9],
          ],
          t: [0.12, 1.55, 0],
          ease: 'lin',
          fov: 34,
          fit: [0.1, 1.58, 0],
          w: 1.25,
        },
      },
      {
        // he does not dare to hear it
        at: 0.6,
        set: 'altai',
        hide: 'all',
        cast: {
          t: { id: 'tomor', x: 0.1, z: 0, yaw: -0.2, do: 'stand', over: low, gaze: [0.3, 0.7, 1.6], talks: false },
          me: { ...SPEAKS, x: -0.95, z: 0.95, yaw: 2.4, do: 'stand', gaze: 't' },
        },
        build(s) {
          still(s);
          s.tug(1.5, -2.0);
          s.tug(-1.7, -2.4);
        },
        on: [[0.5, (s) => (s.over('t', low, 0), s.gaze('t', 'me'))]],
        cam: {
          p: [
            [-0.35, 1.6, 2.9],
            [-0.25, 1.62, 2.5],
          ],
          t: [-0.08, 1.62, 0],
          ease: 'lin',
          fov: 32,
          fit: [0.05, 1.64, 0],
          w: 0.55,
        },
      },
    ],
    // It was my watch.
    saga_5su_k1: () => [
      {
        set: 'altai',
        hide: 'all',
        cast: { t: { id: 'tomor', x: 0, z: 0, yaw: 0.2, do: 'stand', gaze: [0.35, 1.68, 3], talks: true } },
        build(s) {
          still(s);
          s.tug(-0.9, -1.8);
          s.tug(1.2, -2.2);
        },
        cam: {
          p: [
            [0.35, 1.62, 1.95],
            [0.3, 1.63, 1.75],
          ],
          t: [0, 1.66, 0],
          ease: 'lin',
          fov: 30,
          fit: 't',
          w: 0.4,
        },
      },
    ],
    // Yes. That I will not forget. Who brought you the tea?
    saga_5su_k2: () => [
      {
        set: 'altai',
        hide: 'all',
        cast: {
          me: { ...SPEAKS, x: -0.35, z: 0.1, yaw: 0.35, do: 'stand', gaze: 't' },
          t: { id: 'tomor', x: 1.0, z: -0.45, yaw: -0.75, do: 'stand', gaze: 'me', talks: false },
        },
        build: still,
        on: [[0.7, (s) => s.gaze('me', [0.1, 0, 1.2])]],
        cam: {
          p: [
            [0.2, 1.5, 3.3],
            [0.2, 1.48, 3.0],
          ],
          t: [0.25, 1.52, 0],
          ease: 'lin',
          fov: 34,
          fit: [0.25, 1.58, 0],
          w: 1.25,
        },
      },
      {
        // a year in the snow, and she is the first to pick it up
        at: 0.5,
        set: 'altai',
        hide: 'all',
        cast: { me: { ...SPEAKS, ...EMPTY, x: 0.05, z: 0, yaw: -0.15, do: 'kneel', gaze: [0.1, 0.4, 0.8] } },
        build(s) {
          still(s);
          s.tug(-1.3, -2.2);
          s.tug(1.4, -2.5);
          s.add(MAKE.flat(0.3, '#eef4f8', 1, 0.1), 0.16, 0.018, 0.75);
          s.b = s.make('bowl', 0.16, 0.02, 0.75, 0, 1.15, 0);
          s.over('me', offerL, 1, 1);
          s.sfx('step_snow', 0.5);
        },
        run(s) {
          const h = s.a.me.at('handL'),
            k = span(s.u, 0.12, 0.5);
          s.b.position.set(0.16 + (h.x - 0.16) * k, 0.02 + (h.y + 0.02 - 0.02) * k, 0.75 + (h.z + 0.08 - 0.75) * k);
        },
        on: [[0.62, (s) => s.gaze('me', [1.2, 1.7, 1.4])]],
        cam: {
          p: [
            [0.55, 0.55, 2.7],
            [0.45, 0.8, 2.35],
          ],
          t: [
            [0.08, 0.7, 0],
            [0.06, 0.95, 0],
          ],
          fov: 36,
          fit: [0.08, 0.85, 0.2],
          w: 0.55,
        },
      },
    ],
    // “An old woman,” he said. So Süren came and asked me whose bowl it was. “A bowl is a bowl,” I said. “They all look alike.”
    saga_5su_k3: () => [
      {
        set: 'altai',
        hide: 'all',
        cast: {
          me: { ...S, ...EMPTY, x: 0.72, z: 0.0, yaw: L + 0.6, do: 'stand', over: offerL, gaze: 'd' },
          d: { ...STANDS, x: -0.62, z: 0.25, yaw: R - 0.6, do: 'stand', gaze: 'me', talks: false },
        },
        build(s) {
          still(s);
          for (const x of [-3, -1.8, 1.7, 3]) s.tug(x, -5.5, { ry: x });
          bowl(s, 'me');
          s.k = s.give('d', 'handR', MAKE.kettle(), [0.02, -0.27, 0.03]);
        },
        on: [
          [0.35, (s) => s.gaze('d', [0.2, 1.05, 0.3])],
          [0.8, (s) => s.gaze('d', [-1.2, 0.8, 1.6])],
        ],
        cam: {
          p: [
            [0.05, 1.4, 4.1],
            [0.02, 1.4, 3.6],
          ],
          t: [0.05, 1.28, 0],
          ease: 'lin',
          fov: 34,
          fit: [0.05, 1.36, 0.1],
          w: 1.0,
        },
      },
      {
        // two of them, side by side. One is full
        at: 0.62,
        set: 'altai',
        hide: 'all',
        cast: {
          d: { ...STANDS, x: 0, z: 0, yaw: 0.15, do: 'stand', over: offerL, gaze: [-0.9, 1.6, 0.6], talks: true },
          me: { ...S, ...EMPTY, x: -0.82, z: 0.62, yaw: R + 0.35, do: 'stand', over: offerL, gaze: 'd' },
        },
        build(s) {
          still(s);
          s.n = bowl(s, 'd', 'handL', 1, [0, 0.03, 0.05]);
          bowl(s, 'me');
          s.sfx('hush', 0.4);
        },
        run(s) {
          steam(s, s.n, 0.25);
        },
        on: [[0.45, (s) => s.gaze('d', [1.5, 0.9, 1.4])]],
        cam: {
          p: [
            [0.25, 1.42, 2.1],
            [0.2, 1.4, 1.85],
          ],
          t: [0.0, 1.32, 0.1],
          ease: 'lin',
          fov: 32,
          fit: [0.0, 1.32, 0.2],
          w: 0.6,
        },
      },
    ],
    // ================= night 6
    // My khaan. You were there that night. Whose hand was it?
    saga_6su_k0: () => [
      {
        set: 'khuvsgul',
        hide: 'all',
        cast: {
          me: { ...SPEAKS, x: -0.95, z: 0.35, yaw: R - 0.45, do: 'kneel', gaze: 'k' },
          k: { ...KHAAN, x: 0.75, z: -0.25, yaw: L + 0.65, do: 'idle', gaze: 'me', talks: false },
        },
        build(s) {
          still(s);
          s.tug(1.35, -0.8, { ry: 0.4 });
        },
        cam: {
          p: [
            [0.15, 0.95, 5.0],
            [0.05, 0.98, 4.4],
          ],
          t: [
            [-0.05, 1.25, 0],
            [-0.1, 1.2, 0],
          ],
          ease: 'lin',
          fov: 34,
          fit: [-0.05, 1.25, 0],
          w: 1.35,
        },
      },
      {
        at: 0.55,
        set: 'khuvsgul',
        hide: 'all',
        cast: { me: { ...SPEAKS, x: 0, z: 0, yaw: 0.35, do: 'kneel', gaze: [1.1, 1.8, 1.0] } },
        build: still,
        cam: {
          p: [
            [0.75, 1.25, 1.95],
            [0.65, 1.24, 1.7],
          ],
          t: [0.03, 1.16, 0],
          ease: 'lin',
          fov: 32,
          fit: [0.02, 1.18, 0],
          w: 0.42,
        },
      },
    ],
    // “Who” is the easy question, keeper. Ask why.
    saga_6su_k1: () => [
      {
        set: 'khuvsgul',
        hide: 'all',
        cast: { k: { ...KHAAN, x: 0, z: 0, yaw: -0.2, do: 'idle', gaze: [-0.9, 1.15, 1.6] } },
        build(s) {
          still(s);
          s.tug(0.75, -0.7, { ry: 0.4 });
        },
        on: [[0.62, (s) => s.gaze('k', 'cam')]],
        cam: {
          p: [
            [-0.35, 1.5, 2.2],
            [-0.25, 1.53, 1.75],
          ],
          t: [0.04, 1.56, 0],
          ease: 'push',
          fov: 30,
          fit: 'k',
          w: 0.42,
        },
      },
    ],
    // …I understand. Not who. Why.
    saga_6su_k2: () => [
      {
        // she gets up. It takes her as long as it takes
        set: 'khuvsgul',
        hide: 'all',
        cast: { me: { ...SPEAKS, x: 0, z: 0, yaw: -0.3, do: 'stand', gaze: [1.0, 1.9, 0.9] } },
        build: still,
        on: [
          [0.18, (s) => s.gaze('me', [-0.2, 0.4, 1.4])],
          [0.6, (s) => s.gaze('me', 'cam')],
        ],
        cam: {
          p: [
            [0.32, 1.52, 2.2],
            [0.2, 1.56, 1.6],
          ],
          t: [0.02, 1.6, 0],
          ease: 'io',
          fov: 30,
          fit: 'me',
          w: 0.4,
        },
      },
    ],
    // ================= night 7
    // “Nine banners. Wind. None missing.” You wrote that on the night they were taken, too. When did you write it?
    saga_7su_0: () => {
      const cast = () => ({
          me: { ...S, x: -0.85, z: 0.1, yaw: R - 0.35, do: 'stand', gaze: 'g' },
          g: { ...SPEAKS, ...EMPTY, as: 'spirit', x: 0.75, z: -0.05, yaw: L + 0.35, do: 'stand', over: read, gaze: [0.1, 1.1, 0.2] },
        }),
        open = (s) => {
          still(s);
          s.b = s.give('g', 'chest', book(FULL(7, '#16324a'), { box, glow: 1 }), [0, -0.2, 0.42], [0.55, AWAY, 0]);
          s.lamp(0.3, 1.3, 0.5, 1.2, '#8fdcff');
        };
      return [
        {
          set: 'khuvsgul',
          hide: 'all',
          cast: cast(),
          build(s) {
            open(s);
            s.sfx('hush', 0.8);
          },
          cam: {
            p: [
              [0.1, 1.4, 4.6],
              [0.05, 1.45, 3.9],
            ],
            t: [0, 1.45, 0],
            ease: 'lin',
            fov: 34,
            fit: [0, 1.5, 0],
            w: 1.4,
          },
        },
        {
          // the last column
          at: 0.36,
          set: 'khuvsgul',
          hide: 'all',
          cast: {},
          build(s) {
            still(s);
            s.stage.key.intensity *= 0.6;
            s.add(book(FULL(7, '#16324a'), { box, glow: 1 }), 0, 1, 0);
          },
          cam: {
            p: [
              [-0.08, 1.62, 0.3],
              [0.05, 1.42, 0.2],
            ],
            t: [
              [0.0, 1.0, 0],
              [0.09, 1.0, 0.0],
            ],
            ease: 'io',
            fov: 36,
            fit: null,
            w: 0.2,
          },
        },
        {
          at: 0.62,
          set: 'khuvsgul',
          hide: 'all',
          cast: cast(),
          build: open,
          on: [
            [0.1, (s) => s.gaze('g', 'me')],
            [0.55, (s) => s.gaze('me', [0.0, 0.6, 1.2])],
          ],
          cam: {
            p: [
              [-1.75, 1.75, 1.55],
              [-1.6, 1.72, 1.35],
            ],
            t: [
              [0.35, 1.5, 0],
              [0.4, 1.52, 0],
            ],
            ease: 'lin',
            fov: 34,
            hand: 0.6,
            roll: 0.03,
            fit: [0.45, 1.55, 0],
            w: 0.6,
          },
        },
      ];
    },
    // Before I went to bed. I did not go out to look.
    saga_7su_z: () => [
      {
        set: 'khuvsgul',
        hide: 'all',
        in: ['#0d0710', 0.14],
        cast: {
          me: { ...SPEAKS, x: 0, z: 0, yaw: 0.15, do: 'stand', gaze: [0.2, 0.5, 1.2] },
          g: { ...S, ...EMPTY, as: 'spirit', x: 0.75, z: -1.1, yaw: -0.15, do: 'stand', gaze: 'me' },
        },
        build: still,
        on: [
          [0.45, (s) => s.gaze('me', 'cam')],
          [0.7, (s) => (s.over('g', low), s.gaze('g', null))],
        ],
        cam: {
          p: [
            [-0.2, 1.5, 3.1],
            [-0.05, 1.56, 2.2],
          ],
          t: [0.1, 1.58, 0],
          ease: 'io',
          fov: 32,
          fit: [0.08, 1.6, 0],
          w: 0.5,
        },
      },
    ],
    // ================= night 8
    // My grandmother never let a stranger’s hand touch this pole. Tie it tighter.
    saga_8su_k0: (x) => {
      const few = [...new Set([...(x.met || []).filter((c) => !/salkhi|suren|zairan/.test(c)), ...others(x)])]
          .filter((c) => c !== 'salkhi')
          .slice(0, 3),
        BARE = /^(bow|horn|string|blade|drum)$/,
        KNOT = () => ({ aL: [-62, 0, -26], fL: [0, -36, 0], aR: [-62, 0, 26], fR: [0, 36, 0], nk: [12, 0, 0], hd: [10, 0, 0] }),
        WASTE = { set: 'waste', hide: ['tug_black', 'fires', 'bones'] };
      return [
        {
          // for the first time in eight hundred years it comes down to somebody
          ...WASTE,
          look: { reach: 7 },
          cast: {
            me: { ...SPEAKS, x: -1.7, z: 0.1, yaw: R - 0.12, do: 'idle', rate: 0.25, gaze: [0.7, 1.5, 0.2] },
            ...Object.fromEntries(
              few.map((id, i) => [
                'f' + i,
                {
                  id,
                  x: [-0.82, -0.02, 0.95][i],
                  z: [-0.62, -0.66, -0.4][i],
                  yaw: [0.35, -0.4, L + 0.6][i],
                  do: 'stand',
                  over: KNOT,
                  gaze: [-0.45, 1.2, 0.1],
                  without: BARE,
                  talks: false,
                },
              ]),
            ),
          },
          build(s) {
            still(s);
            s.sfx('strand', 0.6);
          },
          cam: {
            p: [
              [-0.5, 1.15, 5.0],
              [-0.45, 1.25, 4.4],
            ],
            t: [
              [-0.42, 1.4, 0],
              [-0.42, 1.38, 0],
            ],
            ease: 'lin',
            fov: 36,
            fit: [-0.45, 1.4, 0],
            w: 1.7,
            far: 11,
          },
        },
        {
          // she looks at the knot, not at the hand
          at: 0.66,
          keep: 1,
          start: (s) => s.sfx('strand', 1.1),
          on: [
            [0.35, (s) => s.gaze('f0', 'me')],
            [0.62, (s) => s.gaze('me', 'f0')],
          ],
          cam: {
            p: [
              [-0.6, 1.4, 3.0],
              [-0.65, 1.42, 2.7],
            ],
            t: [-1.1, 1.45, 0],
            ease: 'lin',
            fov: 34,
            fit: [-1.1, 1.48, 0],
            w: 0.95,
          },
        },
      ];
    },
    // ================= the edge of the waste
    // You think it was me, keeper? I would have cut them to the wood. Whoever takes one hair from each does not want to destroy a banner. They needed the hair.
    saga_8zsu_0: () => [
      {
        set: 'waste',
        hide: ['tug_black', 'fires', 'bones'],
        cast: {
          z: { id: 'zairan', x: 0.62, z: 0, yaw: L + 0.65, do: 'stand', gaze: 'me', talks: true },
          me: { ...S, x: -0.95, z: 0.75, yaw: AWAY - 0.75, do: 'stand', gaze: 'z' },
        },
        build: still,
        cam: {
          p: [
            [-1.35, 1.6, 3.5],
            [-1.15, 1.6, 3.1],
          ],
          t: [
            [0.15, 1.5, 0],
            [0.2, 1.5, 0],
          ],
          ease: 'lin',
          fov: 34,
          fit: [0.1, 1.55, 0.1],
          w: 1.3,
        },
      },
      {
        // from each of them, one
        at: 0.42,
        ...HILL,
        time: 'night',
        cast: {},
        build(s) {
          still(s);
          s.t9 = NINE(s, 0, -0.6, 1.0);
          s.h = Array.from({ length: 9 }, (_, i) => {
            const x = (i - 4) * 1.0,
              z = -0.6 - Math.abs(i - 4) ** 1.4 * 0.34 + 0.2;
            return s.hair(
              [
                [x, 2.4, z],
                [x + 0.03, 2.05, z + 0.02],
                [x - 0.02, 1.7, z],
              ],
              0.007,
              0.3,
            );
          });
        },
        run(s) {
          s.h.forEach((m, i) => {
            const k = span(s.u, 0.04 + i * 0.085, 0.22 + i * 0.085);
            m.position.y = -1.6 * k * k;
            m.visible = m.userData.halo.visible = s.u > 0.02 + i * 0.085;
            m.userData.halo.position.y = 2.05 - 1.6 * k * k;
            if (m.visible && !m.rung) s.sfx('strand', 0.45, (i - 4) * 0.15);
            m.rung = m.visible;
          });
        },
        cam: {
          p: [
            [-3.4, 1.3, 4.6],
            [3.0, 1.5, 4.8],
          ],
          t: [
            [-2.0, 1.85, -0.8],
            [1.8, 1.85, -0.8],
          ],
          ease: 'lin',
          fov: 38,
          fit: (s) => [-2 + 3.8 * s.u, 1.8, -0.8],
          w: 1.4,
        },
      },
      {
        at: 0.72,
        set: 'waste',
        hide: ['tug_black', 'fires', 'bones'],
        cast: { z: { id: 'zairan', x: 0, z: 0, yaw: -0.25, do: 'stand', gaze: [-1.0, 1.6, 1.8], talks: true } },
        build: still,
        on: [[0.6, (s) => s.gaze('z', [0.8, 1.3, 2.5])]],
        cam: {
          p: [
            [-0.4, 1.55, 2.2],
            [-0.3, 1.56, 1.9],
          ],
          t: [0.02, 1.58, 0],
          ease: 'lin',
          fov: 30,
          fit: 'z',
          w: 0.42,
        },
      },
    ],
    // ================= night 9
    // I have known who for a long time. I walked all this way to learn why.
    saga_9su_k0: () => [
      {
        set: 'waste',
        hide: ['tug_black', 'fires'],
        music: null,
        cast: { me: { ...SPEAKS, x: 0, z: 0, yaw: -0.3, do: 'stand', gaze: [-0.9, 1.0, 1.4] } },
        build: still,
        cam: {
          p: [
            [-0.4, 1.52, 2.3],
            [-0.3, 1.54, 2.0],
          ],
          t: [0, 1.62, 0],
          ease: 'lin',
          fov: 30,
          fit: 'me',
          w: 0.42,
        },
      },
      {
        // the bowl from Tömör's path. She had it with her all along
        at: 0.52,
        set: 'waste',
        hide: ['tug_black', 'fires'],
        cast: { me: { ...SPEAKS, ...EMPTY, x: 0, z: 0, yaw: -0.2, do: 'stand', over: offerL, gaze: [0.15, 1.0, 0.7] } },
        build(s) {
          still(s);
          bowl(s, 'me');
          s.sfx('hush', 0.4);
        },
        on: [[0.55, (s) => s.gaze('me', [-0.9, 1.0, 1.4])]],
        cam: {
          p: [
            [0.4, 1.5, 2.9],
            [0.34, 1.5, 2.6],
          ],
          t: [0.05, 1.42, 0.1],
          ease: 'lin',
          fov: 34,
          fit: [0.03, 1.45, 0.1],
          w: 0.72,
        },
      },
    ],
    // Eight of them I left along your road. I needed somebody strong enough to bring me to him.
    saga_9su_k1: () => [
      {
        // some night or other, ahead of her
        set: 'orkhon',
        hide: 'all',
        time: 'late',
        air: 0,
        music: null,
        look: { ...NIGHT, aurora: 0, speed: 0.02 },
        cast: { d: { ...STANDS, x: 0, z: 0, yaw: 0.6, do: 'stand', over: [K.clasp, low], gaze: [0.35, 0.6, 0.9], talks: false } },
        build(s) {
          still(s);
          one(s, 'd', 'handL', { len: 0.45, w: 0 });
          s.sfx('strand', 0.8);
        },
        on: [[0.7, (s) => s.gaze('d', [-2.5, 1.2, 1.0])]],
        cam: {
          p: [
            [0.9, 1.1, 4.0],
            [0.75, 1.12, 3.5],
          ],
          t: [0.05, 1.0, 0.1],
          ease: 'lin',
          fov: 34,
          fit: [0.05, 1.05, 0.1],
          w: 0.85,
        },
      },
      {
        // those hands
        at: 0.5,
        set: 'waste',
        hide: ['tug_black', 'fires'],
        cast: { d: { ...STANDS, x: 0, z: 0, yaw: 0.2, do: 'stand', over: [K.clasp, low], gaze: [0.1, 0.8, 0.8], talks: true } },
        build(s) {
          still(s);
          one(s, 'd', 'handL', { len: 0.5, w: 0 });
        },
        cam: {
          p: [
            [0.35, 1.35, 2.3],
            [0.28, 1.33, 2.0],
          ],
          t: [0.0, 1.28, 0.05],
          ease: 'lin',
          fov: 32,
          fit: [0, 1.3, 0.1],
          w: 0.5,
        },
      },
    ],
    // ================= before morning
    // No, my khaan. I will ask her.
    saga_10su_0: () => [
      {
        // a guest leaves such things at the door
        set: 'khuvsgul',
        hide: 'all',
        time: 'late',
        air: 0,
        look: { ...NIGHT, aurora: 0, speed: 0.02 },
        cast: {
          me: { ...SPEAKS, x: 0.55, z: 0.2, yaw: -0.4, do: 'stand', gaze: [-0.9, 1.75, 0.2] },
          k: { ...KHAAN, x: -1.0, z: -0.15, yaw: 0.6, do: 'idle', gaze: 'me', talks: false },
        },
        build(s) {
          still(s);
          s.prop('ger', 1.2, -4.6, 1.05, -0.3, { dim: 0.85 });
          s.make('glow', 0.35, 0.85, -1.6, 0, 1, '#ff9a3a', 1.7, 0.55);
          s.lamp(0.3, 1.0, -1.0, 2.4);
          s.sfx('wind', 0.3);
        },
        run(s) {
          if (s.u > 0.5) s.yaw('me', 2.5, 0.05);
          if (rnd() < 0.8) s.smoke(1.2, 3.1, -4.5, { a: 0.3, s: 0.16, gs: 0.008, life: 80, vy: 0.04, vx: 0.01, r: 0.7, g: 0.74, b: 0.88 });
        },
        on: [[0.5, (s) => s.gaze('me', [0.4, 1, -2.6])]],
        cam: {
          p: [
            [-0.3, 1.3, 4.6],
            [-0.15, 1.35, 4.0],
          ],
          t: [-0.05, 1.5, 0],
          ease: 'lin',
          fov: 36,
          fit: [-0.1, 1.55, 0],
          w: 1.4,
        },
      },
    ],
    // I have brought back your bowl. You left it beside my banners.
    saga_10su_1: () => [
      {
        set: 'home',
        look: { ...HOME_NIGHT, lampAt: [0.1, 0.8, 0.9] },
        cast: {
          me: { ...SPEAKS, ...EMPTY, x: 0.1, z: 1.95, yaw: AWAY + 0.1, do: 'stand', over: offerL, gaze: 'd', wind: 1.6 },
          d: { ...STANDS, x: -0.98, z: 0.5, yaw: AWAY + 0.05, do: 'stand', gaze: [-0.3, 0.7, -0.4], talks: false },
        },
        build(s) {
          door(s);
          bowl(s, 'me');
          wrists(s, { len: 0.7, w: 0.6, dir: [0.8, 0.45, 0.3] });
        },
        run: (s) => indoors(s, 1),
        cam: {
          p: [
            [-0.72, 1.35, -1.3],
            [-0.68, 1.36, -1.1],
          ],
          t: [
            [-0.4, 1.3, 1.2],
            [-0.38, 1.32, 1.2],
          ],
          ease: 'lin',
          fov: 40,
          fit: [0.08, 1.4, 1.8],
          w: 0.6,
        },
      },
      {
        // it still has a rim of frost
        at: 0.5,
        set: 'home',
        look: { ...HOME_NIGHT, lampAt: [-0.7, 1.2, 0.1], lamp: 2.6 },
        cast: { me: { ...SPEAKS, ...EMPTY, x: 0.35, z: 1.6, yaw: AWAY + 0.05, do: 'kneel', over: offerL, gaze: [0.5, 0.35, 0.8] } },
        build(s) {
          s.b = table(s, 0.35, 0.75, [1, 1]);
          s.o = s.make('bowl', 0, 1, 0, 0, 1.12, 0);
        },
        run(s) {
          const h = s.a.me.at('handL'),
            k = span(s.u, 0.15, 0.55);
          s.o.position.set(h.x + (0.35 - h.x) * k, h.y + 0.03 + (0.303 - h.y - 0.03) * k, h.z - 0.06 + (0.62 - h.z + 0.06) * k);
          if (k > 0.98 && !s.set) ((s.set = 1), s.sfx('shelf', 0.8), s.over('me', offerL, 0));
          steam(s, s.b[0], 0.2);
        },
        on: [[0.7, (s) => s.gaze('me', [-0.6, 1.2, -0.3])]],
        cam: {
          p: [
            [-1.65, 1.2, -0.1],
            [-1.5, 1.12, 0.0],
          ],
          t: [
            [0.35, 0.92, 1.2],
            [0.35, 0.74, 1.12],
          ],
          ease: 'lin',
          fov: 38,
          fit: [0.33, 0.75, 1.1],
          w: 0.6,
        },
      },
    ],
    // So that is where it was. It is my brother’s. Put it down where he sits.
    saga_10su_2: () => [
      {
        set: 'home',
        look: { ...HOME_NIGHT, lampAt: [-0.9, 1.1, 1.5], lamp: 2.2 },
        cast: { d: { ...STANDS, x: 0, z: 0.2, yaw: 0.2, do: 'stand', gaze: [0.3, 0.75, 1.2], talks: true } },
        build(s) {
          wrists(s, { len: 0.7, w: 0.55, dir: [-0.8, 0.45, 0.2], wide: 0.005 });
        },
        run: (s) => indoors(s, 0.8),
        cam: {
          p: [
            [0.35, 1.2, 2.2],
            [0.28, 1.22, 1.95],
          ],
          t: [0, 1.28, 0.2],
          ease: 'lin',
          fov: 32,
          fit: 'd',
          w: 0.4,
        },
      },
      {
        // the one that has stood there for him moves aside
        at: 0.5,
        set: 'home',
        look: { ...HOME_NIGHT, lampAt: [0.1, 0.9, 0.3] },
        cast: {},
        build(s) {
          s.b = table(s, 0, 0.75, [1, 1]);
          s.o = s.make('bowl', -0.02, 0.303, 0.9, 0, 1.12, 0);
          s.prop('stool', 0.55, 0.05, 0.85, 0.3);
          s.sfx('shelf', 0.6);
        },
        run(s) {
          s.b[1].position.x = 0.24 + 0.15 * span(s.u, 0.05, 0.4);
          s.b[1].position.z = 0.77 - 0.13 * span(s.u, 0.05, 0.4);
          const k = span(s.u, 0.35, 0.75);
          s.o.position.x = -0.02 + 0.2 * k;
          s.o.position.z = 0.9 - 0.06 * k;
          steam(s, s.b[0], 0.3);
          indoors(s, 0.5);
        },
        cam: {
          p: [
            [-0.35, 1.0, 2.35],
            [-0.2, 0.85, 2.0],
          ],
          t: [
            [0.1, 0.38, 0.6],
            [0.14, 0.36, 0.6],
          ],
          ease: 'lin',
          fov: 34,
          fit: [0.12, 0.38, 0.7],
          w: 0.5,
        },
      },
    ],
    // Sixty years ago my grandmother had the watch. I have read what she wrote that night. “One man went under the hill. Wind. None missing.”
    turn_su: () => [
      {
        set: 'home',
        look: { ...HOME_NIGHT, lampAt: [-0.9, 1.0, 1.5], lamp: 2.2 },
        cast: { me: { ...SPEAKS, ...EMPTY, x: 0, z: 0.3, yaw: -0.25, do: 'stand', gaze: [-0.9, 0.7, 1.2] } },
        build: still,
        cam: {
          p: [
            [-0.35, 1.45, 2.5],
            [-0.28, 1.5, 2.2],
          ],
          t: [0, 1.58, 0.3],
          ease: 'lin',
          fov: 32,
          fit: 'me',
          w: 0.44,
        },
      },
      {
        // he goes, she writes
        at: 0.32,
        ...HILL,
        time: 'night',
        air: 1,
        absent: null,
        cast: {
          g: { ...S, ...EMPTY, as: 'spirit', glow: '#d8b98a', x: -1.25, z: 1.3, yaw: 2.3, do: 'stand', over: read, gaze: [-0.8, 1.1, 0.8] },
          o: {
            ...OLD,
            as: 'dark',
            dark: '#0d0a1a',
            do: 'walk',
            path: {
              p: [
                [0.6, -1.0],
                [1.35, -4.6],
              ],
            },
          },
        },
        build(s) {
          s.wind = 0.9;
          s.add(mound('#8ea4c8', 4.6, 2.3, 2.6), 1.9, -0.2, -7.2);
          const h = s.add(mound('#07050c', 0.75, 1.25, 0.3), 1.45, -0.05, -4.9);
          h.castShadow = false;
          for (let i = 0; i < 5; i++) s.tug(-3.6 + i * 1.0, -4.6 - (i % 2) * 0.5, { ry: i });
          for (let i = 0; i < 4; i++) s.tug(3.2 + i * 1.0, -5.0 - (i % 2) * 0.5, { ry: i });
          s.give('g', 'chest', book(FULL(6), { box }), [0, -0.2, 0.42], [0.55, AWAY, 0]);
          s.sfx('wind', 0.7);
        },
        run: (s) => steps(s, 'o', 0.35),
        cam: {
          p: [
            [-1.0, 1.6, 4.9],
            [-0.7, 1.65, 4.4],
          ],
          t: [
            [0.15, 1.55, -1.5],
            [0.35, 1.45, -1.5],
          ],
          ease: 'lin',
          fov: 38,
          fit: [0.1, 1.45, -1],
          w: 2,
          far: 10,
        },
      },
      {
        // and the ink dries
        at: 0.7,
        set: 'home',
        look: { ...HOME_NIGHT, lampAt: [0.5, 1.7, 0.5], lamp: 1.7 },
        cast: {},
        build(s) {
          s.b = s.add(book([...FULL(6), [3, '#5a2418']], { box, k: 0 }), 0, 1, 0);
        },
        run: (s) => s.b.userData.draw(span(s.u, 0.02, 0.8)),
        cam: {
          p: [
            [0.02, 1.5, 0.42],
            [0.08, 1.42, 0.32],
          ],
          t: [
            [0.05, 1.0, 0],
            [0.07, 1.0, 0],
          ],
          ease: 'lin',
          fov: 34,
          fit: null,
          w: 0.24,
        },
      },
    ],
    // ================= how it ends
    // That night I wrote: “Nine banners. Wind.” The last two words I left out.
    fin_strike_su: () => [
      {
        ...HILL,
        time: 'night',
        air: 1,
        cast: { me: { ...SPEAKS, ...EMPTY, x: 0.1, z: 0, yaw: -0.2, do: 'stand', over: read, gaze: [0, 1.1, 0.6], wind: 0.9 } },
        build(s) {
          s.wind = 0.9;
          NINE(s, 0, -2.6, 1.2);
          s.b = s.give('me', 'chest', book([...FULL(6), [2]], { box, k: 0 }), [0, -0.2, 0.42], [0.55, AWAY, 0]);
          s.sfx('wind', 0.6);
        },
        cam: {
          p: [
            [-0.8, 1.35, 4.6],
            [-0.5, 1.45, 3.6],
          ],
          t: [
            [0.05, 1.75, 0],
            [0.08, 1.55, 0],
          ],
          fov: 36,
          fit: [0.08, 1.6, 0],
          w: 0.9,
        },
      },
      {
        // two words, and room for a third
        at: 0.46,
        ...HILL,
        time: 'night',
        air: 1,
        cast: {},
        build(s) {
          s.b = s.add(book([...FULL(6), [2]], { box, k: 0 }), 0, 1, 0);
          s.lamp(-0.1, 1.5, 0.25, 1.6, '#ffc27a');
        },
        run: (s) => s.b.userData.draw(span(s.u, 0.02, 0.5)),
        cam: {
          p: [
            [0.0, 1.5, 0.4],
            [0.1, 1.38, 0.26],
          ],
          t: [
            [0.05, 1.0, 0],
            [0.1, 1.0, 0.02],
          ],
          ease: 'io',
          fov: 34,
          fit: null,
          w: 0.22,
        },
      },
    ],
    // “Nine banners. Wind. The tea was bad.” My grandmother would have crossed that out. I let it stand.
    fin_enough_su: () => [
      {
        set: 'home',
        look: HOME_NIGHT,
        cast: {},
        build(s) {
          s.t2 = table(s, 0, 0.75, [1, null]);
          s.b = s.add(book([...FULL(6), [3]], { box, k: 0 }), 0.12, 0.32, 0.76);
          s.sfx('shelf', 0.4);
        },
        run(s) {
          s.b.userData.draw(span(s.u, 0.04, 0.9));
          steam(s, s.t2[0], 0.3);
        },
        cam: {
          p: [
            [-0.25, 1.1, 1.55],
            [-0.05, 0.98, 1.35],
          ],
          t: [
            [0.02, 0.32, 0.72],
            [0.1, 0.32, 0.74],
          ],
          ease: 'lin',
          fov: 34,
          fit: null,
          w: 0.4,
        },
      },
      {
        // the second bowl. One does not leave anything
        at: 0.45,
        set: 'home',
        look: { ...HOME_NIGHT, lampAt: [0.05, 0.9, 1.0] },
        cast: {
          me: { ...SPEAKS, ...EMPTY, x: 0.5, z: 0.35, yaw: -0.35, do: 'kneel', gaze: [0.2, 0.6, 1.0] },
          d: { ...STANDS, x: -0.62, z: 0.3, yaw: 0.6, do: 'kneel', gaze: 'me', talks: false },
        },
        build(s) {
          s.t2 = table(s, 0, 0.95, [1, null]);
          s.b = bowl(s, 'me', 'chest', 1, [0, -0.13, 0.33]);
          s.over('me', K.clasp, 1, 1);
        },
        run: (s) => steam(s, s.b, 0.05),
        on: [
          // she looks at it for as long as it deserves
          [0.35, (s) => s.gaze('me', 'd')],
          [0.55, (s) => s.gaze('d', [0.0, 0.4, 1.0])],
          [0.7, (s) => s.gaze('me', [0.5, 1.25, 3])],
        ],
        cam: {
          p: [
            [0.0, 1.15, 2.75],
            [0.02, 1.12, 2.5],
          ],
          t: [-0.02, 1.0, 0.3],
          ease: 'lin',
          fov: 38,
          fit: [0, 1.02, 0.4],
          w: 0.85,
        },
      },
    ],
    // Under my grandmother’s line I wrote one of my own. “Galsan. Came home. None missing.”
    fin_name_su: () => [
      {
        set: 'orkhon',
        hide: ['tug_white', 'falcon', 'pony'],
        time: 'dawn',
        air: 1,
        cast: {},
        build(s) {
          s.wind = 0.8;
          s.b = s.add(
            book(
              [
                [3, '#8a6a48'],
                [3, '#2a1a16'],
              ],
              { box, k: 0 },
            ),
            0,
            1,
            0,
          );
        },
        run: (s) => s.b.userData.draw(span(s.u, 0.12, 0.92)),
        cam: {
          p: [
            [-0.05, 1.52, 0.45],
            [-0.12, 1.4, 0.32],
          ],
          t: [
            [-0.05, 1.0, 0],
            [-0.11, 1.0, 0],
          ],
          ease: 'lin',
          fov: 34,
          fit: null,
          w: 0.24,
        },
      },
      {
        // two old people on the way back to the ger. One of them has boots on
        at: 0.5,
        set: 'orkhon',
        hide: ['tug_white', 'falcon', 'pony', 'ger'],
        time: 'dawn',
        air: 1,
        cast: {
          me: { ...SPEAKS, x: -0.85, z: 0.6, yaw: 0.5, do: 'stand', gaze: [1.4, 1.1, -5], wind: 1 },
          o: {
            ...OLD,
            tint: '#a9b6d8',
            do: 'walk',
            path: {
              p: [
                [1.7, -5.0],
                [2.2, -7.4],
              ],
            },
          },
          d: {
            ...STANDS,
            talks: false,
            do: 'walk',
            path: {
              p: [
                [0.95, -5.1],
                [1.45, -7.5],
              ],
            },
          },
        },
        build(s) {
          s.wind = 0.9;
          s.prop('ger', 3.0, -12, 1.05, -0.2);
          for (let i = 0; i < 4; i++) s.tug(-5 + i * 1.3, -6 - (i % 2) * 0.6, { ry: i });
          s.sfx('wind', 0.6);
        },
        cam: {
          p: [
            [0.35, 1.5, 4.9],
            [0.25, 1.6, 4.5],
          ],
          t: [
            [0.2, 1.45, -1],
            [0.25, 1.45, -1.5],
          ],
          ease: 'lin',
          fov: 36,
          fit: [0.2, 1.5, 0],
          w: 1.8,
          far: 9,
        },
      },
    ],
  };
}
