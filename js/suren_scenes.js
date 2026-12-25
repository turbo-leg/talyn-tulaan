// The pictures for the lines that Süren speaks, or that are spoken about her, and for how she meets each of the others.
// Told in the cuts of js/cine.js. js/scenes.js hands over its tools, so that light and people look the same everywhere.
import { LIES, MAKE, ease, span } from './cine.js';
const rnd = Math.random,
  PI = Math.PI;
/** poses of her own hands and of the people in front of her */
const palms = () => ({ aL: [-40, 0, -14], fL: [0, -34, 0], hL: [0, 0, 40], aR: [-40, 0, 14], fR: [0, 34, 0], hR: [0, 0, -40] }),
  hold = () => ({
    aR: [-80, 0, 40],
    fR: [0, 30, 0],
    hR: [-14, 0, 0],
    aL: [-8, 0, -40],
    fL: [0, -18, 0],
    sp: [5, 0, 0],
    nk: [10, 0, 0],
    hd: [12, 0, 0],
  }),
  low = () => ({ ...hold(), aR: [-56, 0, 40], fR: [0, 34, 0] }),
  head = () => ({ nk: [15, 0, 0], hd: [13, 0, 0], ch: [5, 0, 0] }),
  /** a thing held up between two fingers, for somebody else to see */
  show = () => ({ aR: [-52, 0, 34], fR: [-78, 30, 0], hR: [0, 0, 0] }),
  /** an arm out to the side, a door on the end of it */
  aside = () => ({ aL: [-14, 0, 2], fL: [0, -10, 0], hL: [0, 0, 0] }),
  give = () => ({ aL: [-64, 0, -40], fL: [0, -18, 0], hL: [0, 0, 26], sp: [3, 0, 0] });
/** the same picture seen from the other side: she may stand left or right */
export const flip = (m, cuts) => {
  if (m > 0) return cuts;
  const v3 = (p) => (typeof p === 'function' ? (k, o, s) => ((o = p(k, o, s)), (o.x = -o.x), o) : [-p[0], p[1], p[2]]),
    way = (p) => (typeof p === 'function' ? v3(p) : typeof p[0] === 'number' ? v3(p) : p.map(v3)),
    man = (q) => ({
      ...q,
      x: -(q.x || 0),
      yaw: -(q.yaw || 0),
      ...(Array.isArray(q.gaze) ? { gaze: v3(q.gaze) } : {}),
      ...(q.path?.p ? { path: { ...q.path, p: q.path.p.map((a) => [-a[0], a[1]]) } } : {}),
      ...(q.path?.v ? { path: { ...q.path, v: [-q.path.v[0], q.path.v[1]] } } : {}),
    }),
    fit = (f) => (Array.isArray(f) ? (typeof f[0] === 'number' ? v3(f) : f.map((q) => (Array.isArray(q) ? v3(q) : q))) : f);
  return cuts.map((c) => ({
    ...c,
    ...(c.cast ? { cast: Object.fromEntries(Object.entries(c.cast).map(([k, q]) => [k, man(q)])) } : {}),
    cam: {
      ...c.cam,
      p: way(c.cam.p),
      t: way(c.cam.t),
      fit: fit(c.cam.fit),
      roll: c.cam.roll && (Array.isArray(c.cam.roll) ? c.cam.roll.map((r) => -r) : -c.cam.roll),
    },
  }));
};

export function surenScenes({
  who,
  foe,
  others,
  STANDS,
  KHAAN,
  OLD,
  CAM,
  AWAY,
  R,
  L,
  DAWN,
  NIGHT,
  HOME_NIGHT,
  NINE,
  HEAD,
  flow,
  door,
  barefoot,
  steam,
  ring,
  box,
}) {
  const S = { id: 'suren' },
    SNOW = { mt: '#dfeaf2', key: ['#eef2f8', 2.0], tufts: 0 },
    // the red waste after everything has been said
    RED = { hemi: ['#c87860', '#3a1c30', 1.3], key: ['#ffd0a8', 2.0] },
    NO = ['tug_black', 'fires'],
    /** he lies where he fell, and the third head has its eyes open */
    LIES = { id: 'mangas', do: 'slump', talks: false },
    /** the pole held up over somebody, upright, both hands on it: the top of her great blow */
    RAISED = { do: 'sup', tt: 36, rate: 0.03 },
    raise = (tt = 14, rate = 0.45) => ({ do: 'sup', tt, rate }),
    upTo = (s, k, f = 40) => s.a[k].show === 'sup' && s.a[k].tt >= f && (s.a[k].rate = 0.02);
  const out = {
    // ---- 5. That same morning a woman came up the hill and pulled the ninth pole out of the ground. Her family had put it there.
    // She asked me who had cut the hair. I said that the tea was ready.
    saga_5_k0: () => {
      const hill = (s) => {
          s.wind = 0;
          for (let i = 0; i < 8; i++) s.tug(-2.6 + i * 0.95 - (i > 3 ? -0.75 : 0), -2.3 - (i % 2) * 0.7, { ry: i });
        },
        far = {
          t: {
            id: 'tomor',
            x: -4,
            z: -8.5,
            do: 'walk',
            path: {
              p: [
                [-4.2, -8.6],
                [-1.2, -9.4],
              ],
            },
          },
        };
      return [
        {
          set: 'altai',
          hide: 'all',
          look: { ...SNOW, reach: 6 },
          in: ['#e8eff4', 0.2],
          cast: { ...far, s: { ...S, x: 0.25, z: 0, yaw: 0.35, do: 'intro', tt: 40, rate: 0, talks: false } },
          build(s) {
            hill(s);
            s.sfx('wind', 0.2);
          },
          run(s) {
            // the ground lets go of it: a hole, and the snow that was round it
            s.a.s.tt = 40 + 58 * span(s.u, 0.12, 0.95);
            if (s.a.s.tt > 55 && !s.up) {
              s.up = 1;
              const b = s.a.s.at('butt');
              s.add(MAKE.flat(0.07, '#3d4a58'), b.x, 0.02, b.z);
              s.add(MAKE.flat(0.17, '#f4f8fb', 0.9, 0.07), b.x, 0.018, b.z);
              s.sfx('step_snow', 1);
              s.sfx('swing_pole', 0.35, 0, 0.12);
              s.fx.dust = [0.95, 0.97, 1];
              s.fx.puff(b.x, 0, 9, 0.035, 0.13);
            }
          },
          cam: {
            p: [
              [-1.5, 0.5, 4.2],
              [-1.1, 0.95, 4.4],
            ],
            t: [
              [0.0, 0.98, 0],
              [0.05, 1.12, 0],
            ],
            fov: 36,
            fit: [0.1, 1.15, 0],
            w: 0.95,
          },
        },
        {
          // she asks. The old woman has her hands full
          at: 0.45,
          set: 'altai',
          hide: 'all',
          look: { ...SNOW, reach: 6 },
          cast: {
            ...far,
            s: { ...S, x: 0.72, z: 0, yaw: L + 0.5, do: 'stand', gaze: 'd', talks: false },
            d: { ...STANDS, x: -0.72, z: 0.28, yaw: R - 0.45, do: 'stand', over: hold, gaze: [-0.1, 0.75, 0.75], talks: false },
          },
          build(s) {
            hill(s);
            s.b = s.give('d', 'handR', MAKE.bowl(1), [0.05, 0.0, 0.06]);
          },
          run: (s) => steam(s, s.b, 0.12),
          on: [
            [0.08, (s) => (s.a.s.mood = 'talk')],
            [0.42, (s) => (s.a.s.mood = null)],
          ],
          cam: {
            p: [
              [0.15, 1.45, 4.5],
              [0.05, 1.4, 4.1],
            ],
            t: [0.02, 1.08, 0],
            ease: 'lin',
            fov: 34,
            fit: [0.0, 1.42, 0.1],
            w: 1.12,
          },
        },
        {
          // tea, held out to nobody's eyes
          at: 0.74,
          set: 'altai',
          hide: 'all',
          look: { ...SNOW, reach: 6 },
          cast: {
            d: { ...STANDS, x: 0, z: 0, yaw: 0.5, do: 'stand', over: low, gaze: [0.5, 0.55, 1.2], talks: true },
            s: { ...S, x: 1.25, z: 0.55, yaw: L - 0.15, do: 'stand', gaze: 'd', talks: false },
          },
          build(s) {
            hill(s);
            s.b = s.give('d', 'handR', MAKE.bowl(1), [0.05, 0.0, 0.06]);
          },
          run: (s) => steam(s, s.b, 0.14),
          on: [[0.55, (s) => s.gaze('d', [-1.4, 0.8, 1.4])]],
          cam: {
            p: [
              [0.62, 1.4, 2.9],
              [0.5, 1.38, 2.6],
            ],
            t: [0.12, 1.1, 0],
            ease: 'lin',
            fov: 32,
            fit: [0.12, 1.24, 0.1],
            w: 0.46,
          },
          out: ['#e8eff4', 0.15],
        },
      ];
    },
    // ---- 8. When it falls, do not sing to it. I am coming behind you, and I have not brought a song.
    saga_8_k1: (x) => {
      const dawn = { ...DAWN, sky: ['#3a2246', '#a8483a', '#ffb45a'], mt: '#8a5a5a', ground: ['#7a3526', '#4f1f1e', '#92492f'], tufts: 0 },
        few = others(x)
          .filter((c) => c !== 'salkhi')
          .slice(0, 3);
      return [
        {
          // all of them on one side, and she on the other
          set: 'waste',
          hide: ['tug_black', 'fires', 'bones'],
          look: { ...dawn, key: ['#ffd0a0', 2.2], reach: 7 },
          music: null,
          cast: {
            ...Object.fromEntries(
              few.map((id, i) => [
                'f' + i,
                { id, x: -3.1 + i * 0.85, z: -3.4 - (i % 2) * 0.5, yaw: 0.5 - i * 0.5, do: 'idle', tt: i * 50, talks: false },
              ]),
            ),
            me: who(x, { x: -0.75, z: -2.2, yaw: 0.65, do: 'stand', gaze: 's', talks: false }),
            s: { ...S, x: 1.25, z: 0.4, yaw: -0.35, do: 'stand', gaze: [-2.4, 1.5, -2.6], talks: true },
          },
          build(s) {
            s.wind = 0;
            s.sfx('wind', 0.25);
          },
          cam: {
            p: [
              [0.9, 1.25, 4.9],
              [1.05, 1.35, 4.2],
            ],
            t: [
              [-0.2, 1.3, -1],
              [0.15, 1.35, -1],
            ],
            ease: 'lin',
            fov: 36,
            fit: [0.55, 1.4, 0],
            w: 1.15,
          },
        },
        {
          at: 0.44,
          set: 'waste',
          hide: ['tug_black', 'fires', 'bones'],
          look: { ...dawn, key: ['#ffd0a0', 2.3], hemi: ['#d8a090', '#4a2a3c', 1.3] },
          cast: { s: { ...S, x: 0, z: 0, yaw: 0.3, do: 'stand', gaze: [-1.8, 1.45, 1.2], talks: true } },
          build: (s) => (s.wind = 0),
          on: [[0.6, (s) => s.gaze('s', [0.6, 1.5, 3])]],
          cam: {
            p: [
              [-0.55, 1.62, 2.15],
              [-0.42, 1.62, 1.85],
            ],
            t: [-0.02, 1.62, 0],
            ease: 'lin',
            fov: 30,
            hand: 0.15,
            fit: 's',
            w: 0.4,
          },
        },
      ];
    },
    // ---- the same night. So it was you. For eight hundred years we have combed those banners, mother and daughter.
    // You cut them to string a fiddle.
    saga_9s_0: (x) =>
      flip(-1, [
        {
          set: 'waste',
          hide: NO,
          look: { ...RED, reach: 8 },
          in: ['#0d0710', 0.16],
          music: null,
          cast: {
            m: { ...LIES, x: -1.5, z: -2.7, yaw: 0.35, size: 1.4 },
            d: { ...STANDS, x: -0.35, z: 0.55, yaw: R - 0.35, do: 'hug', gaze: 's', talks: false },
            me: who(x, { x: -1.75 * x.k, z: 0.0, yaw: R - 0.3, do: 'stand', gaze: 's', talks: false }),
            s: { ...S, x: 2.35, z: -1.0, yaw: L + 0.35, do: 'stand', gaze: 'd', talks: true },
          },
          build(s) {
            s.wind = 0;
            s.sfx('wind', 0.3);
          },
          cam: {
            p: [
              [0.9, 1.75, 6.4],
              [0.75, 1.6, 5.7],
            ],
            t: [
              [0.35, 1.25, -0.8],
              [0.4, 1.3, -0.8],
            ],
            ease: 'lin',
            fov: 34,
            fit: ['s', 'd'],
            w: 1.0,
            far: 13,
          },
        },
        {
          // eight hundred years, on one face
          at: 0.27,
          set: 'waste',
          hide: NO,
          look: RED,
          cast: { s: { ...S, x: 0, z: 0, yaw: -0.35, do: 'stand', gaze: [-1.4, 1.2, 1.3], talks: true } },
          build: (s) => (s.wind = 0),
          on: [
            [0.42, (s) => s.gaze('s', [-0.75, 2.35, 0.35])],
            [0.8, (s) => s.gaze('s', [-1.4, 1.2, 1.3])],
          ],
          cam: {
            p: [
              [0.25, 1.62, 2.3],
              [0.15, 1.63, 1.95],
            ],
            t: [-0.06, 1.65, 0],
            ease: 'lin',
            fov: 30,
            fit: 's',
            w: 0.42,
          },
        },
        {
          // and what is left of her answer
          at: 0.7,
          set: 'waste',
          hide: NO,
          look: RED,
          cast: {
            s: { ...S, x: 0.95, z: 1.25, yaw: AWAY - 0.45, do: 'stand', gaze: 'd', talks: true },
            d: { ...STANDS, x: -0.25, z: -0.9, yaw: 0.45, do: 'stand', gaze: 's', talks: false },
            m: { ...LIES, x: -1.5, z: -3.6, yaw: 0.3, size: 1.3 },
          },
          build(s) {
            s.wind = 0;
            s.h = flow(s, 1, (i, v) => s.a.d.at('handR', v), { len: 0.5, w: 0, wide: 0.006 });
          },
          on: [[0.45, (s) => (s.over('d', head), s.gaze('d', [0.1, 0.6, 0.2]))]],
          cam: {
            p: [
              [1.15, 1.95, 3.3],
              [1.0, 1.9, 3.05],
            ],
            t: [
              [-0.05, 1.15, -0.8],
              [-0.1, 1.1, -0.8],
            ],
            ease: 'lin',
            fov: 32,
            fit: [0.05, 1.2, -0.5],
            w: 0.85,
          },
        },
      ]),
    // Step away from him, {me}. What sleeps wakes up. Who will you send out here in sixty years?
    saga_9s_1: (x) =>
      flip(-1, [
        {
          set: 'waste',
          hide: NO,
          look: { ...RED, reach: 8 },
          cast: {
            m: { ...LIES, x: -1.75, z: -1.5, yaw: 0.55, size: 1.35 },
            me: who(x, {
              x: -1.5,
              z: 0.7,
              yaw: R,
              do: x.me === 'salkhi' ? 'stand' : 'walk',
              gaze: 's',
              talks: false,
              path: {
                p: [
                  [-1.4, 0.75],
                  [-0.62, 0.0],
                ],
                u: [0.1, 0.62],
                ease: ease.out,
              },
            }),
            s: {
              ...S,
              x: 2.5,
              z: 0,
              yaw: L,
              do: 'walk',
              gaze: [-1.6, 1.1, -1.4],
              talks: true,
              path: {
                p: [
                  [2.6, -0.1],
                  [0.95, 0.0],
                ],
                u: [0, 0.6],
                ease: ease.out,
              },
            },
          },
          build: (s) => (s.wind = 0),
          run(s) {
            const f = Math.floor(s.a.s.gone / 0.53);
            if (f !== s.f && s.u < 0.6) s.sfx('step_grass', 0.7);
            s.f = f;
          },
          on: [[0.62, (s) => (s.act('s', 'stand'), s.act('me', 'stand'), s.gaze('s', 'me'), s.gaze('me', 's'))]],
          cam: {
            p: [
              [0.75, 1.35, 5.4 * x.k],
              [0.25, 1.35, 4.7 * x.k],
            ],
            t: [
              [0.2, 1.2, -0.3],
              [0.0, 1.25, -0.3],
            ],
            fov: 34,
            fit: [0.05, 1.3, -0.2],
            w: 1.45 * x.k,
            far: 9,
          },
        },
        {
          // the ninth pole, over all three of them
          at: 0.36,
          set: 'waste',
          hide: NO,
          look: { ...RED, reach: 7 },
          cast: {
            m: { ...LIES, x: -1.55, z: -1.5, yaw: 0.5, size: 1.35 },
            me: who(x, { x: -0.55 * x.k, z: 0.15, yaw: R - 0.25, do: 'stand', gaze: 's', talks: false }),
            s: { ...S, x: 0.85, z: 0, yaw: L - 0.1, ...raise(), gaze: 'me', talks: true },
          },
          build(s) {
            s.wind = 0;
            s.sfx('swing_pole', 0.4);
          },
          run: (s) => upTo(s, 's'),
          cam: {
            p: [
              [-1.5, 0.45, 3.9 * x.k],
              [-1.2, 0.5, 3.6 * x.k],
            ],
            t: [
              [0.1, 1.35, 0],
              [0.12, 1.55, 0],
            ],
            fov: 38,
            fit: [0.1, 1.5, 0],
            w: 1.1 * x.k,
          },
        },
        {
          // the question she really has
          at: 0.66,
          set: 'waste',
          hide: NO,
          look: RED,
          cast: { s: { ...S, x: 0, z: 0, yaw: -1.95, ...RAISED, gaze: [-1.2, 1.55, 1.3], talks: true } },
          build: (s) => (s.wind = 0),
          on: [[0.3, (s) => s.gaze('s', [1.2, 0.9, 0.9])]],
          cam: {
            p: [
              [-0.3, 1.5, 2.5],
              [-0.25, 1.52, 2.15],
            ],
            t: [-0.08, 1.6, 0],
            ease: 'lin',
            fov: 32,
            fit: 's',
            w: 0.44,
          },
        },
      ]),
    // Then you watch over him. If he wakes again, let it be your name they say, and not mine. I have carried it long enough.
    saga_9s_z: (x) => [
      {
        set: 'waste',
        hide: NO,
        look: { ...RED, reach: 7 },
        in: ['#0d0710', 0.12],
        music: null,
        cast: {
          m: { ...LIES, x: -1.9, z: -2.5, yaw: 0.45, size: 1.35 },
          me: who(x, { x: -0.8 * x.k, z: 0.35, yaw: R + 0.1, do: 'stand', gaze: 's', talks: false }),
          s: { ...S, x: 0.75, z: 0, yaw: -0.55, do: 'kneel', gaze: [0.2, 0.3, 1.1], talks: true },
        },
        build(s) {
          s.wind = 0;
          s.sfx('plant', 0.3);
        },
        on: [[0.35, (s) => s.gaze('s', 'me')]],
        cam: {
          p: [
            [0.55, 1.1, 4.5 * x.k],
            [0.45, 1.05, 4.0 * x.k],
          ],
          t: [
            [0, 1.0, 0],
            [0.05, 1.0, 0],
          ],
          ease: 'lin',
          fov: 34,
          fit: ['me', 's'],
          w: 0.8 * x.k,
        },
      },
      {
        at: 0.32,
        set: 'waste',
        hide: NO,
        look: RED,
        cast: { s: { ...S, x: 0, z: 0, yaw: -0.4, do: 'kneel', gaze: [-1.3, 1.65, 1.0], talks: true } },
        build: (s) => (s.wind = 0),
        on: [
          // first at the one who beat her, then at him
          [0.5, (s) => s.gaze('s', [-1.6, 0.85, 0.2])],
          [0.82, (s) => s.over('s', head)],
        ],
        cam: {
          p: [
            [-0.75, 1.18, 2.15],
            [-0.6, 1.16, 1.85],
          ],
          t: [0.02, 1.12, 0],
          ease: 'lin',
          fov: 32,
          fit: [0.0, 1.16, 0.05],
          w: 0.44,
        },
      },
      {
        // he does not know that they are talking about him
        at: 0.78,
        set: 'waste',
        hide: NO,
        look: { hemi: ['#c08a86', '#3a2238', 1.35], key: ['#ffe0c0', 1.9], rim: '#ffe8c8' },
        cast: { m: { ...LIES, x: 0, z: 0, yaw: -0.1 } },
        build: (s) => ((s.slow = 0.5), (s.wind = 0), (s.a.m.bl = 1e4)),
        cam: { ...HEAD('m', 1, 0.05, 1.3), fov: [30, 28], hand: 0.1, w: 0.3 },
      },
    ],
    // ---- and when it is she who stands there. Süren raised the pole over him, and there was nobody who could say that she was wrong.
    // Khüder walked in under it, and stood there with his hands open.
    saga_9t_0: () => [
      {
        set: 'waste',
        hide: NO,
        look: { ...RED, reach: 7 },
        in: ['#0d0710', 0.16],
        music: null,
        cast: {
          m: { ...LIES, x: 0.95, z: -0.75, yaw: -0.35, size: 1.25 },
          s: { ...S, x: -0.75, z: 0.1, yaw: R + 0.15, ...raise(10, 0.3), gaze: [0.9, 1.0, -0.6], talks: false },
        },
        build(s) {
          s.wind = 0;
          s.sfx('swing_pole', 0.4);
        },
        run: (s) => upTo(s, 's'),
        cam: {
          p: [
            [0.9, 0.35, 4.2],
            [0.6, 0.45, 3.9],
          ],
          t: [
            [-0.15, 1.15, 0],
            [-0.2, 1.5, 0],
          ],
          fov: 38,
          fit: [-0.1, 1.4, 0],
          w: 1.15,
        },
      },
      {
        // nobody who could say it
        at: 0.3,
        set: 'waste',
        hide: NO,
        look: RED,
        cast: {
          d: { ...STANDS, x: 0.55, z: 0, yaw: -0.35, do: 'hug', gaze: [-1.2, 1.7, 1.2], talks: false },
          k: { ...KHAAN, x: -0.75, z: -0.85, yaw: 0.15, do: 'idle', gaze: [-1.2, 1.7, 1.2], talks: false },
        },
        build: (s) => (s.wind = 0),
        on: [
          [0.45, (s) => (s.over('d', head), s.gaze('d', [0.4, 0.5, 1]))],
          [0.6, (s) => s.gaze('k', [-0.6, 0.5, 0.8])],
        ],
        cam: {
          p: [
            [0.0, 1.5, 3.3],
            [0.0, 1.5, 3.0],
          ],
          t: [-0.05, 1.42, 0],
          ease: 'lin',
          fov: 32,
          fit: [-0.05, 1.5, -0.2],
          w: 0.95,
        },
      },
      {
        at: 0.56,
        set: 'waste',
        hide: NO,
        look: { ...RED, reach: 8 },
        cast: {
          m: { ...LIES, x: 1.75, z: -1.3, yaw: -0.5, size: 1.3 },
          s: { ...S, x: -1.0, z: 0.05, yaw: R + 0.15, ...RAISED, gaze: [1.6, 1.0, -1], talks: false },
          h: {
            id: 'khuder',
            x: 2.3,
            z: 1.0,
            yaw: L,
            do: 'walk',
            over: palms,
            gaze: 's',
            talks: false,
            path: {
              p: [
                [2.5, 1.15],
                [1.2, 0.5],
                [0.42, 0.12],
              ],
              u: [0, 0.68],
              ease: ease.out,
            },
          },
        },
        build: (s) => (s.wind = 0),
        run(s) {
          const f = Math.floor(s.a.h.gone / 0.75);
          if (f !== s.f && s.u < 0.7) s.sfx('step_heavy', 0.45);
          s.f = f;
        },
        on: [
          [0.34, (s) => s.gaze('s', 'h')],
          [0.69, (s) => (s.act('h', 'stand'), s.over('h', palms))],
        ],
        cam: {
          p: [
            [0.5, 1.25, 5.3],
            [0.05, 1.2, 4.5],
          ],
          t: [
            [0.35, 1.25, 0],
            [-0.15, 1.35, 0],
          ],
          fov: 36,
          fit: [-0.1, 1.35, 0],
          w: 1.4,
          far: 9,
        },
      },
    ],
    // You are right, sister. Nearly all of it. But his mother might be watching.
    saga_9t_1: () => [
      {
        // from under the pole
        set: 'waste',
        hide: NO,
        look: RED,
        cast: {
          s: { ...S, x: -0.75, z: 0.95, yaw: AWAY - 0.75, ...RAISED, gaze: 'h', talks: false },
          h: { id: 'khuder', x: 0.35, z: -0.35, yaw: -0.55, do: 'stand', over: palms, gaze: 's', talks: true },
          m: { ...LIES, x: 1.55, z: -2.7, yaw: -0.35, size: 1.3 },
        },
        build: (s) => (s.wind = 0),
        cam: {
          p: [
            [-1.05, 1.62, 3.3],
            [-0.75, 1.6, 2.9],
          ],
          t: [
            [0.2, 1.42, -0.3],
            [0.25, 1.45, -0.3],
          ],
          ease: 'lin',
          fov: 34,
          fit: [0.2, 1.5, -0.2],
          w: 0.8,
        },
      },
      {
        at: 0.56,
        set: 'waste',
        hide: NO,
        look: RED,
        cast: {
          h: { id: 'khuder', x: 0, z: 0, yaw: -0.3, do: 'stand', over: palms, gaze: [-1.4, 1.7, 1.4], talks: true },
          m: { ...LIES, x: 1.35, z: -2.6, yaw: -0.25, size: 1.25 },
        },
        build: (s) => (s.wind = 0),
        // a look over his shoulder at the one on the ground, the way you look at a sleeping child
        on: [
          [0.3, (s) => s.gaze('h', [1.1, 1.1, 0.7])],
          [0.72, (s) => s.gaze('h', [-1.4, 1.7, 1.4])],
        ],
        cam: {
          p: [
            [-0.35, 1.55, 2.6],
            [-0.25, 1.56, 2.3],
          ],
          t: [0.12, 1.55, 0],
          ease: 'lin',
          fov: 32,
          fit: [0.1, 1.6, 0],
          w: 0.5,
        },
      },
    ],
    // I do not forgive it. But I have looked at him too long. Now I know the colour of his eyes.
    saga_9t_z: () => [
      {
        set: 'waste',
        hide: NO,
        look: { ...RED, reach: 7 },
        in: ['#0d0710', 0.14],
        music: null,
        cast: {
          m: { ...LIES, x: 1.05, z: -0.9, yaw: -0.5, size: 1.25 },
          s: { ...S, x: -0.6, z: 0.15, yaw: R - 0.55, do: 'sup', tt: 43, rate: 0.02, gaze: [1.0, 1.1, -0.6], talks: true },
        },
        build: (s) => (s.wind = 0),
        // it comes down, and nothing answers
        on: [[0.3, (s) => (s.act('s', 'stand'), (s.a.s.tt = 60), s.sfx('plant', 0.28, 0, 0.12))]],
        cam: {
          p: [
            [0.7, 1.2, 4.4],
            [0.5, 1.25, 3.9],
          ],
          t: [
            [0.1, 1.35, -0.2],
            [0.1, 1.25, -0.2],
          ],
          fov: 34,
          fit: [0.05, 1.35, -0.1],
          w: 1.15,
        },
      },
      {
        at: 0.33,
        set: 'waste',
        hide: NO,
        look: RED,
        cast: { s: { ...S, x: 0, z: 0, yaw: 0.35, do: 'stand', gaze: [0.7, 1.25, 1.2], talks: true } },
        build: (s) => (s.wind = 0),
        cam: {
          p: [
            [0.55, 1.5, 2.15],
            [0.45, 1.52, 1.8],
          ],
          t: [0.02, 1.62, 0],
          ease: 'lin',
          fov: 30,
          fit: 's',
          w: 0.4,
        },
      },
      {
        at: 0.62,
        set: 'waste',
        hide: NO,
        look: { hemi: ['#c08a86', '#3a2238', 1.35], key: ['#ffe0c0', 1.9], rim: '#ffe8c8' },
        cast: { m: { ...LIES, x: 0, z: 0, yaw: -0.12 } },
        build(s) {
          s.slow = 0.4;
          s.wind = 0;
          s.a.m.bl = 1e4; // he looks back, and does not blink
          s.sfx('strand', 0.5);
        },
        cam: { ...HEAD('m', 1, 0.05, 1.12), fov: [30, 26], hand: 0.1, w: 0.25 },
        out: ['#0d0710', 0.12],
      },
    ],
    // ---- the ends. I tied the ninth one myself, and pulled the knot tight. I did not do it for her.
    fin_strike_2: () => {
      const at = { s: { ...S, without: /^blade$/ } };
      return [
        {
          set: 'orkhon',
          hide: ['tug_white', 'falcon', 'pony', 'ger'],
          look: { ...DAWN, speed: 0.5 },
          music: 'title',
          cast: {
            s: { ...at.s, x: -0.42, z: 0, yaw: R - 0.35, do: 'stand', over: 'tie', gaze: [0.35, 1.95, 0.1], talks: true },
            d: { ...STANDS, x: 1.75, z: -1.7, yaw: -0.65, do: 'hug', gaze: 's', talks: false },
          },
          build(s) {
            s.wind = 0.15;
            s.tug(0.18, 0, { k: 0.86, ry: 0.4 });
            for (let i = 0; i < 4; i++) s.tug(-1.3 - i * 1.2, -1.5 - i * 0.5, { ry: i });
            s.sfx('strand', 0.8);
          },
          cam: {
            p: [
              [0.75, 1.5, 4.0],
              [0.6, 1.5, 3.6],
            ],
            t: [
              [0.2, 1.4, 0],
              [0.18, 1.42, 0],
            ],
            ease: 'lin',
            fov: 34,
            fit: [0.1, 1.5, 0],
            w: 0.95,
          },
        },
        {
          // the knot
          at: 0.42,
          set: 'orkhon',
          hide: ['tug_white', 'falcon', 'pony', 'ger'],
          look: { ...DAWN, speed: 0.5 },
          cast: { s: { ...at.s, x: -0.36, z: 0.02, yaw: R - 0.55, do: 'stand', gaze: [0.3, 1.86, 0.2], talks: true } },
          build(s) {
            s.wind = 0.15;
            s.tug(0.18, 0, { k: 0.86, ry: 0.4 });
            s.k = 0;
            // both hands at the knot, and then apart
            s.pull = () => ({
              aL: [-108 + 10 * s.k, 0, -30 - 16 * s.k],
              fL: [0, -52 + 26 * s.k, 0],
              aR: [-66 + 14 * s.k, 0, 24 + 24 * s.k],
              fR: [0, 62 - 24 * s.k, 0],
              sp: [2 - 3 * s.k, 0, 0],
            });
            s.over('s', s.pull, 1, 1);
            s.h = [0, 1].map((i) => flow(s, 1, (j, v) => s.a.s.at(i ? 'handR' : 'handL', v), { len: 0.3, w: 0.1, wide: 0.006 }));
          },
          run(s) {
            s.k = 0.35 * span(s.u, 0, 0.25) + 0.65 * span(s.u, 0.34, 0.42);
          },
          on: [
            [0.36, (s) => s.sfx('strand', 1.2)],
            // away from the pole, straight ahead. Not at her
            [0.64, (s) => (s.over('s', s.pull, 0), s.gaze('s', [1.6, 1.55, 2.6]))],
          ],
          cam: {
            p: [
              [0.95, 1.72, 1.9],
              [0.85, 1.7, 2.0],
            ],
            t: [
              [-0.12, 1.72, 0],
              [-0.2, 1.68, 0],
            ],
            fov: 32,
            fit: [-0.2, 1.7, 0.05],
            w: 0.48,
          },
        },
      ];
    },
    // Süren would not come in. She held the ninth pole straight while we tied it, and she has not drunk my tea, that year or any other.
    fin_enough_2: (x) => {
      const hands = [x.me, ...others(x)].filter((c) => c !== 'salkhi').slice(0, 2),
        bare = /^(bow|horn|string|blade|drum)$/;
      return [
        {
          set: 'orkhon',
          hide: ['tug_white', 'falcon', 'ger', 'pony'],
          look: { ...DAWN, speed: 0.3 },
          cast: {
            s: { ...S, x: 0.35, z: -0.1, yaw: -0.15, do: 'kneel', gaze: [0.3, 1.4, 3], talks: false },
            a: {
              id: hands[0],
              x: -0.65,
              z: 0.05,
              yaw: R - 0.35,
              do: 'stand',
              over: 'tie',
              gaze: [0.15, 1.95, 0.2],
              without: bare,
              talks: false,
            },
            b: {
              id: hands[1],
              x: 1.2,
              z: -0.1,
              yaw: L + 0.45,
              do: 'stand',
              over: 'point',
              gaze: [0.2, 1.9, 0.2],
              without: bare,
              talks: false,
            },
          },
          build(s) {
            // she stands with both hands on it: the clip of the kneeling woman gives the hands, her legs are straight
            s.cine.act(s.a.s, 'stand', 1);
            s.wind = 0.1;
            for (let i = 0; i < 6; i++) s.tug(i < 3 ? -2.2 - i * 1.1 : 2.3 + (i - 3) * 1.1, -1.7 - (i % 3) * 0.4, { ry: i });
            s.h = flow(
              s,
              12,
              (i, v) => {
                s.a.s.at('hoop', v);
                v.x += Math.cos(i * 0.524) * 0.085;
                v.z += Math.sin(i * 0.524) * 0.085;
                return v;
              },
              { len: 0.55, w: 0, wide: 0.007 },
            );
          },
          run(s) {
            s.h.n = 2 + Math.floor(10 * span(s.u, 0.05, 0.9));
            if (s.h.n !== s.n) s.sfx('strand', 0.35);
            s.n = s.h.n;
          },
          cam: {
            p: [
              [-0.6, 1.3, 4.3],
              [-0.35, 1.4, 3.9],
            ],
            t: [0.12, 1.45, 0],
            ease: 'lin',
            fov: 36,
            fit: [0.15, 1.55, 0],
            w: 1.15,
          },
        },
        // the bowl that was put out for her: that morning, and every year after it
        ...[
          [0.44, { ...DAWN, speed: 0.6 }, 1],
          [
            0.74,
            {
              sky: ['#8fa2b8', '#c2ced8', '#e4e8ea'],
              sun: [-0.45, 0.42, '#f3efe2', 0.02],
              cloud: ['#e4eaee', 0.8],
              key: ['#eef2f8', 2.0],
              hemi: ['#dce6ee', '#8a94a4', 1.5],
              fog: ['#dfe6ea', 9, 46],
              ground: ['#e6edf2', '#d6e0e8', '#eef3f6'],
              grass: ['#b8b8a4', '#dfe4e2'],
              mt: '#e6eef4',
              tufts: 0,
            },
            0,
          ],
        ].map(([at, look, first]) => ({
          at,
          set: 'orkhon',
          hide: ['tug_white', 'falcon', 'ger', 'pony'],
          look,
          cast: { s: { ...S, x: 1.35, z: -8.6, yaw: AWAY - 0.35, do: 'stand', talks: false } },
          build(s) {
            s.wind = first ? 0.5 : 0.25;
            s.prop('stool', -0.42, 0.25, 0.9, 0.3);
            s.b = s.make('bowl', -0.42, 0.37, 0.25, 0, 1.25, 1);
            s.h = flow(
              s,
              12,
              (i, v) => {
                s.a.s.at('hoop', v);
                v.x += Math.cos(i * 0.524) * 0.085;
                v.z += Math.sin(i * 0.524) * 0.085;
                return v;
              },
              { len: 0.6, w: s.wind, wide: 0.009 },
            );
            for (let i = 0; i < 5; i++) s.tug(-3.6 + i * 1.5 + (i > 1 ? 1.1 : 0), -10.2 - (i % 2) * 0.5, { ry: i });
          },
          run(s) {
            if (first) return steam(s, s.b, 0.4);
            if (rnd() < 0.6)
              s.fx.mix.emit({
                x: -2.5 + rnd() * 5,
                y: 2.6,
                z: -2 + rnd() * 3,
                vy: -0.016,
                vx: 0.004,
                s: 0.03,
                life: 150,
                r: 1,
                gc: 1,
                b: 1,
                a: 0.85,
              });
          },
          cam: {
            p: first
              ? [
                  [0.02, 0.8, 2.75],
                  [0.0, 0.78, 2.6],
                ]
              : [
                  [0.0, 0.78, 2.6],
                  [-0.02, 0.76, 2.45],
                ],
            t: [0.0, 0.5, -0.4],
            ease: 'lin',
            fov: 36,
            fit: [-0.12, 0.62, -0.4],
            w: 0.72,
          },
          ...(first ? {} : { out: ['#fff3d8', 0.3] }),
        })),
      ];
    },
    // I had eight hundred years of things to say to him. He was an old man with bare feet. I held the door.
    fin_name_2: () => {
      const night = { ...HOME_NIGHT, lampAt: [0.1, 0.8, 1.1], lamp: 2.6 },
        g = { ...OLD, without: /^(bone|tea|scarf|gold|boot|sole)$/ },
        leaf = (s, x = 0.93, z = 2.36, ry = 1.05) => {
          // the wooden door, swung in against the wall, and her hand on it
          const d = s.add(box(0.98, 1.5, 0.05, '#b5522a'), x, 0.83, z, ry);
          for (const y of [-0.42, 0.2]) {
            const p = box(0.7, 0.42, 0.065, '#d8a23a');
            p.position.y = y;
            d.add(p);
          }
          return d;
        };
      return [
        {
          set: 'home',
          look: night,
          in: ['#0d0710', 0.14],
          cast: {
            s: { ...S, without: /^blade$/, x: 0.82, z: 1.72, yaw: -0.95, do: 'stand', over: give, gaze: [-0.25, 1.4, 2.4], talks: true },
          },
          build(s) {
            door(s);
            leaf(s);
          },
          on: [[0.72, (s) => s.gaze('s', [-0.1, 0.3, 2.3])]],
          cam: {
            p: [
              [-0.75, 1.5, 0.05],
              [-0.6, 1.52, 0.2],
            ],
            t: [
              [0.72, 1.55, 1.72],
              [0.74, 1.55, 1.72],
            ],
            ease: 'lin',
            fov: 32,
            fit: 's',
            w: 0.42,
          },
        },
        {
          at: 0.44,
          set: 'home',
          look: night,
          cast: { g: { ...g, x: -0.08, z: 2.3, yaw: AWAY, do: 'stand', gaze: [0, 0.9, 0], talks: false } },
          build(s) {
            door(s);
            leaf(s);
            barefoot(s);
          },
          cam: {
            p: (k, o) => o.set(-0.35, 0.3 + 1.15 * span(k, 0.3, 0.8), 0.35),
            t: (k, o) => o.set(-0.04, 0.14 + 1.4 * span(k, 0.3, 0.8), 2.3),
            ease: 'lin',
            fov: 36,
            fit: (s) => [-0.05, 0.2 + 1.36 * span(s.u, 0.3, 0.8), 2.3],
            w: 0.5,
          },
        },
        {
          at: 0.7,
          set: 'home',
          look: night,
          cast: {
            s: { ...S, without: /^blade$/, x: 0.72, z: 1.62, yaw: -0.45, do: 'stand', over: aside, gaze: 'g', talks: true },
            g: {
              ...g,
              x: -0.05,
              z: 2.3,
              yaw: AWAY,
              do: 'walk',
              gaze: [-0.3, 0.9, 0.2],
              talks: false,
              path: {
                p: [
                  [-0.05, 2.3],
                  [-0.35, 1.25],
                ],
                u: [0.05, 0.85],
              },
            },
          },
          build(s) {
            door(s);
            leaf(s, 1.4, 1.95, 1.35);
            barefoot(s);
          },
          on: [
            [0.6, (s) => (s.over('s', head), s.gaze('s', [0.0, 0.4, 1.5]))],
            [0.86, (s) => s.act('g', 'stand')],
          ],
          cam: {
            p: [
              [-0.95, 1.45, -0.95],
              [-0.9, 1.42, -0.8],
            ],
            t: [0.3, 1.14, 2.1],
            ease: 'lin',
            fov: 38,
            fit: [0.25, 1.15, 1.9],
            w: 0.95,
          },
          out: ['#ffe9c8', 0.2],
        },
      ];
    },
  };
  return out;
}

// ================================================================= how she meets each of them, and what they say
/** Written with Süren on the right and the other one on the left; flip() turns it round when it is the player who is Süren.
 *  Each has the picture for grandmother's line (d) and one for each of the two who speak. The ground is where the fight will be. */
export function surenMeets({ STANDS, AWAY, R, L, NIGHT, FACE, HEAD, flow, knock, people, ENTER }) {
  const S = { id: 'suren', talks: false },
    /** the two of them in the ordinary distance of a talk, and the camera on one */
    pair = (x, who, a, b, cam, more = {}) => ({
      set: x.stage,
      hide: ['falcon'],
      cast: {
        o: { id: who, x: -1.0, z: 0, yaw: R - 0.35, do: 'stand', gaze: 's', talks: false, ...a },
        s: { ...S, x: 1.0, z: 0, yaw: L + 0.35, do: 'stand', gaze: 'o', ...b },
      },
      cam: { ease: 'lin', hand: 0.2, ...cam },
      ...more,
    }),
    /** on her: from the front, a little to the side of whoever listens */
    her = (z = 2.0) => ({
      p: [
        [0.0, 1.55, z + 0.25],
        [0.15, 1.57, z],
      ],
      t: [
        [0.95, 1.55, 0],
        [0.97, 1.56, 0],
      ],
      fov: 32,
      fit: 's',
      w: 0.45,
    }),
    arrive = (x, m, at) => ({ ...ENTER.suren(x, { id: 'suren', tint: x.op === 'suren' ? x.tint : undefined }, m > 0 ? -1 : 1), at });
  return {
    // He puts everybody down gently. She does not think that everything should be put down gently.
    'khuder-suren': {
      d: (x, m) => [
        ...flip(m, [
          {
            // from the ground, where the last one is lying. He straightens up, and looks at the next
            set: x.stage,
            hide: ['falcon', 'fans'],
            cast: {
              o: { id: 'khuder', x: -0.1, z: -0.4, yaw: 0.5, do: 'kneel', gaze: [1.2, 0.2, -1.2], talks: false },
              b: {
                id: 'tomor',
                x: 1.15,
                z: -1.5,
                yaw: L,
                do: 'ground',
                tt: 58,
                rate: 0.001,
                mood: 'blink',
                without: /^blade$/,
                talks: false,
              },
            },
            build: (s) => s.sfx('wind', 0.35),
            on: [
              [0.3, (s) => s.act('o', 'stand')],
              [0.55, (s) => s.gaze('o', [2.4, 1.6, 2.2])],
            ],
            cam: {
              p: [
                [0.75, 0.32, 3.7],
                [0.65, 0.36, 3.4],
              ],
              t: [
                [0.0, 0.85, -0.3],
                [0.02, 1.12, -0.3],
              ],
              ease: 'lin',
              fov: 38,
              fit: [0, 1.15, -0.2],
              w: 0.95,
            },
          },
        ]),
        arrive(x, m, 0.58), // hers is not a gentle way to put a thing down
      ],
      // Put the pole down, sister. I have only hands.
      khuder: (x, m) =>
        flip(m, [
          pair(
            x,
            'khuder',
            { x: -0.45, z: -0.45, yaw: 0.5, over: palms, gaze: 's', talks: true },
            { x: 0.72, z: 0.95, yaw: AWAY + 0.75 },
            {
              p: [
                [1.0, 1.05, 4.2],
                [0.8, 1.08, 3.9],
              ],
              t: [
                [-0.3, 1.42, -0.3],
                [-0.34, 1.45, -0.3],
              ],
              fov: 34,
              fit: [-0.3, 1.5, -0.3],
              w: 0.8,
            },
          ),
        ]),
      // We have held it up for eight hundred years. Your arms would shake by noon.
      suren: (x, m) =>
        flip(m, [
          pair(
            x,
            'khuder',
            { x: -1.5 },
            { talks: true, yaw: -0.5, gaze: [0.7, 2.4, 0.3] },
            {
              p: (k, o) => o.set(0.15 + 0.1 * k, 1.9 - 0.32 * span(k, 0.1, 0.6), 2.3),
              t: (k, o) => o.set(0.86 + 0.1 * k, 1.9 - 0.36 * span(k, 0.1, 0.6), 0),
              fov: 34,
              fit: (s) => [0.92, 1.9 - 0.32 * span(s.u, 0.1, 0.6), 0],
              w: 0.5,
            },
            { on: [[0.52, (s) => s.gaze('s', 'o')]] },
          ),
        ]),
    },
    // Both of them look at a thing for a long time before they strike it.
    'nomin-suren': {
      d: (x, m) =>
        flip(m, [
          pair(
            x,
            'nomin',
            { x: -2.3, yaw: R - 0.2 },
            { x: 2.3, yaw: L + 0.2 },
            {
              p: [
                [-0.5, 0.9, 7.6],
                [0.3, 0.95, 7.0],
              ],
              t: [0, 1.15, 0],
              fov: 32,
              fit: [0, 1.2, 0],
              w: 2.7,
              far: 12,
            },
            { build: (s) => ((s.stage.speed = 0.25), s.sfx('wind', 0.4)) },
          ),
          ...['o', 's'].map((k, i) => ({
            at: 0.42 + i * 0.28,
            set: x.stage,
            hide: ['falcon'],
            cast: {
              a: { id: i ? 'suren' : 'nomin', x: 0, z: 0, yaw: i ? -0.55 : 0.55, do: 'stand', gaze: [i ? -2 : 2, 1.6, 1.7], talks: false },
            },
            build: (s) => (s.stage.speed = 0.25),
            cam: {
              p: [
                [i ? -0.3 : 0.3, FACE[i ? 'suren' : 'nomin'], 1.75],
                [i ? -0.26 : 0.26, FACE[i ? 'suren' : 'nomin'], 1.5],
              ],
              t: [0, FACE[i ? 'suren' : 'nomin'] - 0.05, 0],
              ease: 'lin',
              fov: 27,
              fit: 'a',
              w: 0.32,
            },
          })),
        ]),
      // I found a white hair. Answer me one question and it is yours.
      nomin: (x, m) =>
        flip(m, [
          pair(
            x,
            'nomin',
            { x: -0.55, yaw: 0.6, over: show, gaze: 's', talks: true, without: /^(bow|horn|string)$/ },
            { x: 1.35, z: 0.2 },
            {
              p: [
                [0.05, 1.55, 2.7],
                [-0.05, 1.55, 2.3],
              ],
              t: [
                [-0.5, 1.48, 0],
                [-0.52, 1.5, 0],
              ],
              fov: 32,
              fit: [-0.52, 1.52, 0.1],
              w: 0.55,
            },
            { build: (s) => (s.h = flow(s, 1, (i, v) => s.a.o.at('handR', v), { len: 0.42, w: 0.04, wide: 0.007 })) },
          ),
        ]),
      // It was tied with my grandmother’s knot. I do not answer for it. I take it back.
      suren: (x, m) =>
        flip(m, [
          pair(
            x,
            'nomin',
            { x: -0.62, over: 'offer', without: /^(bow|horn|string)$/, gaze: 's' },
            { x: 0.7, yaw: -0.75, talks: true, gaze: [-0.4, 1.0, 0.4] },
            {
              p: [
                [-0.15, 1.5, 3.7],
                [-0.05, 1.5, 3.3],
              ],
              t: [
                [-0.02, 1.36, 0],
                [0.05, 1.4, 0],
              ],
              fov: 34,
              fit: [0.05, 1.5, 0],
              w: 0.95,
            },
            {
              build(s) {
                s.p = s.a.o.at('handR').clone();
                s.h = flow(s, 1, (i, v) => v.copy(s.p), { len: 0.5, w: 0.04, wide: 0.007 });
              },
              run(s) {
                // out of the one hand, into the other
                s.p.copy(s.a.o.at('handR')).lerp(s.a.s.at('handL'), span(s.u, 0.62, 0.72));
              },
              on: [
                [0.3, (s) => s.gaze('s', 'o')],
                [0.5, (s) => s.over('s', give)],
                [0.66, (s) => s.sfx('strand', 0.8)],
              ],
            },
          ),
        ]),
    },
    // He was on guard the night the banners were cut. She had slept that night, because he was on guard.
    'tomor-suren': {
      d: (x, m) => {
        const night = { ...NIGHT, aurora: 0, ground: ['#7f95ab', '#6c839c', '#8398ab'], tufts: 0 },
          hill = (s) => {
            for (let i = 0; i < 9; i++) s.tug((i - 4) * 1.15, -3.4 - (i % 2) * 0.6, { ry: i });
            s.wind = 0;
          };
        return flip(m, [
          {
            set: 'altai',
            hide: 'all',
            look: night,
            cast: { o: { id: 'tomor', x: -0.4, z: -0.6, yaw: 0.35, do: 'idle', gaze: [3, 1.6, 3], talks: false } },
            build(s) {
              hill(s);
              s.sfx('wind', 0.2);
            },
            cam: {
              p: [
                [-1.4, 1.2, 4.2],
                [-1.1, 1.3, 3.7],
              ],
              t: [-0.3, 1.45, -0.6],
              ease: 'lin',
              fov: 34,
              fit: 'o',
              w: 0.8,
            },
          },
          {
            at: 0.46,
            set: 'altai',
            hide: 'all',
            look: { ...night, key: ['#c4d4ff', 2.1] },
            cast: {
              o: { id: 'tomor', x: -1.55, z: -3.0, yaw: 0.2, do: 'idle', gaze: [3, 1.6, 3], talks: false },
              s: {
                ...S,
                x: 0.45,
                z: 0.2,
                yaw: -0.3,
                do: 'sit',
                without: /^blade$/,
                over: () => ({ nk: [9, 0, -8], hd: [12, 0, -12] }),
                mood: 'blink',
              },
            },
            build(s) {
              hill(s);
              s.prop('ger', 2.9 * m, -3.3, 0.9, -0.55 * m, { dim: 0.55 });
            },
            cam: {
              p: [
                [0.0, 0.95, 3.6],
                [0.15, 0.85, 3.0],
              ],
              t: [
                [-0.05, 0.62, 0],
                [0.15, 0.5, 0],
              ],
              ease: 'lin',
              fov: 34,
              fit: [0.3, 0.8, 0.1],
              w: 0.75,
            },
          },
        ]);
      },
      // It was my watch. I have nothing to say for myself. Strike.
      tomor: (x, m) =>
        flip(m, [
          pair(
            x,
            'tomor',
            { x: -0.4, z: -0.3, yaw: 0.55, without: /^blade$/, talks: true, gaze: [0.1, 0.5, 1.2] },
            { x: 0.85, z: 0.95, yaw: AWAY + 0.7 },
            {
              p: [
                [0.85, 1.62, 3.3],
                [0.55, 1.62, 2.8],
              ],
              t: [
                [-0.25, 1.48, -0.2],
                [-0.3, 1.52, -0.2],
              ],
              fov: 34,
              fit: [-0.3, 1.58, -0.2],
              w: 0.7,
            },
            { on: [[0.68, (s) => (s.gaze('o', 's'), s.over('o', head, 0))]], build: (s) => s.over('o', head, 1, 1) },
          ),
        ]),
      // No. You want to be punished. I want to know whose tea bowl that is.
      suren: (x, m) =>
        flip(m, [
          pair(x, 'tomor', { without: /^blade$/ }, { talks: true, yaw: -0.6 }, her(), {
            on: [[0.8, (s) => s.gaze('s', [-0.42, 0.1, 0.75])]],
          }),
          pair(
            x,
            'tomor',
            { x: -0.95, z: -1.1, yaw: 0.6, without: /^blade$/, gaze: [-0.42, 0.1, 0.75] },
            { x: 0.95, z: -1.0, yaw: -0.6, gaze: [-0.42, 0.1, 0.75], talks: true },
            {
              p: [
                [0.25, 1.35, 4.6],
                [0.15, 1.3, 4.1],
              ],
              t: [
                [-0.05, 0.85, 0],
                [-0.05, 0.82, 0],
              ],
              fov: 36,
              fit: [0, 0.75, -0.2],
              w: 1.25,
            },
            {
              at: 0.55,
              build(s) {
                s.make('bowl', -0.42 * m, 0.012, 0.75, 0, 1.5, 0);
                s.add(MAKE.flat(0.24, '#2a1c1a', 0.25), -0.4 * m, 0.01, 0.76);
              },
              on: [[0.6, (s) => s.gaze('s', 'o')]],
            },
          ),
        ]),
    },
    // One of them could hear that there was a person in there. The other could hear what he had done.
    'tselmeg-suren': {
      d: (x, m) => [
        ...flip(m, [
          {
            set: x.stage,
            hide: ['falcon', 'fans'],
            cast: { t: { id: 'tselmeg', x: 0, z: 0, yaw: 0.72 * m, do: 'stand', over: 'listen', mood: 'blink', talks: false } },
            build: (s) => s.sfx('wind', 0.2),
            on: [
              [0.2, (s) => knock(s)],
              [0.5, (s) => knock(s)],
              [0.8, (s) => knock(s)],
            ],
            cam: {
              p: [
                [0.7, 1.45, 2.9],
                [0.6, 1.47, 2.5],
              ],
              t: [0.05, 1.42, 0],
              ease: 'lin',
              fov: 32,
              fit: [0.05, 1.45, 0.05],
              w: 0.55,
            },
          },
          { ...lost(x), at: 0.5 },
        ]),
      ],
      // He asks about the salt in the tea, Süren. He is still somebody.
      tselmeg: (x, m) =>
        flip(m, [
          pair(
            x,
            'tselmeg',
            { x: -0.6, yaw: 0.65 * m, talks: true, over: 'listen', gaze: null },
            { x: 1.15, z: 0.55, yaw: L - 0.25 },
            {
              p: [
                [0.45, 1.55, 2.9],
                [0.25, 1.55, 2.5],
              ],
              t: [
                [-0.45, 1.45, 0],
                [-0.5, 1.46, 0],
              ],
              fov: 34,
              fit: [-0.45, 1.5, 0.05],
              w: 0.62,
            },
            { on: [[0.62, (s) => (s.over('o', 'listen', 0), s.gaze('o', 's'))]] },
          ),
        ]),
      // So were the people he ate.
      suren: (x, m) => flip(m, [{ ...lost(x, 1) }]),
    },
    // There is hair from that mare’s grandmother in the ninth banner.
    'salkhi-suren': {
      d: (x, m) => [
        ...flip(m, [
          {
            // the ninth banner as it was, and somebody who once ran past it
            set: x.stage,
            hide: 'all',
            look: { ...NIGHT, aurora: 0, tufts: 0.4, air: 1 },
            build(s) {
              s.wind = 0.9;
              s.tug(0.55, 0, { ry: 0.4 });
              s.h = s.prop('mount', -4, -1.6, 1.0, R, { spirit: '#dff1ff' });
              s.sfx('wind', 0.6);
              s.sfx('hoof', 0.4, -0.3, 0.3);
            },
            run(s) {
              s.h.position.x = -4.2 + 7.2 * s.u;
              s.h.position.y = Math.abs(Math.sin(s.t * 7)) * 0.12;
              s.h.rotation.x = Math.sin(s.t * 7) * 0.05;
              if (rnd() < 0.5) s.gust(-4 + rnd() * 5, 0.8 + rnd() * 2, -1 + rnd(), { a: 0.35 });
            },
            cam: {
              p: [
                [-1.4, 0.8, 5.6],
                [-0.9, 1.0, 5.2],
              ],
              t: [
                [0.1, 1.75, 0],
                [0.2, 1.7, 0],
              ],
              ease: 'lin',
              fov: 38,
              fit: [0.3, 1.8, 0],
              w: 1.3,
            },
          },
          {
            at: 0.55,
            set: x.stage,
            hide: ['falcon', 'pony', 'fans'],
            cast: {
              o: { id: 'salkhi', x: -1.45, z: -0.2, yaw: R - 0.25, do: 'idle', talks: false },
              s: { ...S, x: 1.15, z: 0.1, yaw: L + 0.35, do: 'stand', gaze: [-0.5, 1.75, 0] },
            },
            cam: {
              p: [
                [0.6, 0.4, 5.4],
                [0.4, 0.42, 5.0],
              ],
              t: [0, 1.35, 0],
              ease: 'lin',
              fov: 34,
              fit: [0, 1.5, 0],
              w: 1.75,
              far: 9,
            },
          },
        ]),
      ],
      // Salkhi does not like that stick!
      boy: (x, m) =>
        flip(m, [
          {
            set: x.stage,
            hide: ['falcon', 'pony', 'fans'],
            cast: {
              o: { id: 'salkhi', x: -1.15, z: -0.3, yaw: R - 0.35, do: 'idle', tt: 40, talks: true },
              s: { ...S, x: 1.75, z: 0.45, yaw: L, do: 'idle', tt: 30, gaze: 'o' },
            },
            run(s) {
              // up on her hind legs, away from the iron
              if (s.u > 0.3 && !s.up)
                ((s.up = 1), s.act('o', 'win'), (s.a.o.tt = 26), (s.a.o.rate = 1.2), s.sfx('neigh', 0.9), s.sfx('horse', 0.6));
            },
            cam: {
              p: [
                [0.95, 0.45, 5.4],
                [0.8, 0.5, 5.2],
              ],
              t: [
                [0.0, 1.45, 0],
                [-0.05, 1.65, 0],
              ],
              ease: 'out',
              fov: 38,
              hand: 0.5,
              fit: [-0.2, 1.6, 0],
              w: 1.5,
            },
          },
        ]),
      // Good. Nothing that runs has ever liked it.
      suren: (x, m) =>
        flip(m, [
          {
            // along the iron, up to her eyes. She has not moved
            set: x.stage,
            hide: ['falcon', 'pony', 'fans'],
            cast: { s: { ...S, x: 0.85, z: -0.4, yaw: L + 0.55, do: 'idle', tt: 60, gaze: [-1.4, 1.75, 1.4], talks: true } },
            cam: {
              p: [
                [-0.75, 1.02, 2.3],
                [-0.5, 1.1, 2.0],
              ],
              t: [
                [0.45, 1.35, -0.3],
                [0.55, 1.45, -0.35],
              ],
              ease: 'push',
              fov: [36, 31],
              hand: 0.15,
              fit: [0.55, 1.48, -0.3],
              w: 0.6,
            },
          },
        ]),
    },
    // Everybody else had brought it a question. Süren had brought the pole.
    'suren-mangas': {
      d: (x, m) => [
        ...flip(m, [
          {
            set: x.stage,
            hide: ['falcon', 'tug_black'],
            cast: { o: { id: 'mangas', tint: x.op === 'mangas' ? x.tint : undefined, x: 0, z: -0.6, yaw: 0.45, do: 'idle', talks: false } },
            build: (s) => s.sfx('wind', 0.4),
            cam: {
              p: [
                [0.7, 0.45, 3.9],
                [0.5, 0.5, 3.4],
              ],
              t: [
                [0, 1.55, -0.6],
                [0, 1.62, -0.6],
              ],
              ease: 'lin',
              fov: 38,
              hand: 0.4,
              fit: null,
              w: 0.95,
            },
          },
          {
            // over its shoulder: no question on that face
            at: 0.46,
            set: x.stage,
            look: x.stage === 'waste' ? { hemi: ['#d8826a', '#3a1c30', 1.4], key: ['#ffd0a8', 2.4] } : undefined,
            hide: ['falcon', 'tug_black'],
            cast: {
              o: {
                id: 'mangas',
                tint: x.op === 'mangas' ? x.tint : undefined,
                x: -1.05,
                z: 1.05,
                yaw: AWAY - 0.6,
                do: 'idle',
                talks: false,
              },
              s: {
                ...S,
                x: 1.4,
                z: -4.6,
                yaw: 0,
                do: 'walk',
                gaze: [-1.0, 1.8, 1.1],
                path: {
                  p: [
                    [1.5, -4.6],
                    [0.5, -0.25],
                  ],
                  u: [0, 0.6],
                  ease: ease.out,
                },
              },
            },
            run(s) {
              const f = Math.floor(s.a.s.gone / 0.53);
              if (f !== s.f && s.u < 0.62) s.sfx('step_grass', 0.7);
              s.f = f;
            },
            on: [[0.61, (s) => (s.act('s', 'stand'), s.sfx('plant', 0.55, 0, 0.1))]],
            cam: {
              p: [
                [-0.25, 1.75, 4.6],
                [0.0, 1.7, 4.1],
              ],
              t: [
                [0.35, 1.3, -1],
                [0.35, 1.35, -1],
              ],
              ease: 'lin',
              fov: 36,
              fit: [-0.05, 1.45, -0.3],
              w: 1.45,
            },
          },
        ]),
      ],
      // My mother sang to you. Her mother sang to you. I am done with singing.
      suren: (x, m) =>
        flip(m, [
          {
            set: x.stage,
            hide: ['falcon', 'tug_black', 'fans'],
            cast: {
              s: { ...S, x: 0.25, z: 0.2, yaw: -0.45, do: 'stand', gaze: [-1.8, 1.8, 1.8], talks: true },
              a: {
                id: 'suren',
                as: 'spirit',
                glow: '#cfe6ff',
                without: /^blade$/,
                x: -0.95,
                z: -1.15,
                yaw: -0.35,
                do: 'sit',
                gaze: [-2, 1.4, 1.5],
                talks: false,
              },
              b: {
                id: 'suren',
                as: 'spirit',
                glow: '#a9c8f0',
                without: /^blade$/,
                x: -1.95,
                z: -2.2,
                yaw: -0.35,
                do: 'sit',
                gaze: [-2, 1.4, 1.5],
                talks: false,
              },
            },
            build(s) {
              s.lk = ['a', 'b'].map((k) => s.a[k].look);
              s.sfx('hairwind', 0.4);
            },
            run(s) {
              // one after the other they stop
              s.lk.forEach((k, i) => {
                const o = 0.8 * (1 - span(s.u, 0.56 + i * 0.08, 0.72 + i * 0.08));
                k.materials.forEach((q) => (q.opacity = o));
              });
            },
            cam: {
              p: [
                [-0.55, 1.45, 3.7],
                [-0.25, 1.52, 2.7],
              ],
              t: [
                [-0.3, 1.25, 0],
                [0.15, 1.52, 0],
              ],
              fov: 34,
              fit: [-0.35, 1.3, -0.2],
              w: 1.15,
            },
          },
        ]),
      // That stick. We remember that stick.
      mangas: (x, m) =>
        flip(m, [
          {
            set: x.stage,
            hide: ['falcon', 'tug_black'],
            cast: {
              o: { id: 'mangas', tint: x.op === 'mangas' ? x.tint : undefined, x: -0.35, z: -0.4, yaw: 0.45, do: 'idle', talks: true },
              s: { ...S, x: 2.1, z: 0.35, yaw: L, do: 'idle', gaze: 'o' },
            },
            cam: {
              // the iron first, and then the ones who are looking at it
              p: [
                [1.0, 1.35, 3.2],
                [0.75, 1.5, 3.4],
              ],
              t: [
                [0.75, 1.32, 0.3],
                [-0.1, 1.5, -0.2],
              ],
              fov: [28, 35],
              hand: 0.5,
              fit: [0.3, 1.5, 0.1],
              w: 1.2,
            },
          },
        ]),
    },
    // There is only one ninth banner. Let go of it. (And there stand two bare poles, iron against iron.)
    mirror: {
      suren: (x, m) =>
        flip(m, [
          {
            set: x.stage,
            hide: ['falcon', 'fans'],
            cast: {
              o: { id: 'suren', x: -1.3, z: -0.05, yaw: R, do: 'idle', tt: 20, gaze: 's', talks: false },
              s: { id: 'suren', tint: x.tint, x: 1.3, z: 0.1, yaw: L, do: 'idle', tt: 100, gaze: 'o', talks: true },
            },
            build: (s) => s.sfx('wind', 0.3),
            cam: {
              p: [
                [0.15, 0.55, 4.4],
                [0.05, 0.6, 4.0],
              ],
              t: [0.02, 1.25, 0],
              ease: 'lin',
              fov: 36,
              fit: [0.02, 1.3, 0],
              w: 1.65,
            },
          },
          {
            // one sudden step nearer
            at: 0.55,
            set: x.stage,
            hide: ['falcon', 'fans'],
            cast: {
              s: { id: 'suren', tint: x.tint, x: 0.5, z: -0.2, yaw: L + 0.6, do: 'idle', tt: 100, gaze: [-1.2, 1.65, 1.5], talks: true },
            },
            cam: {
              p: [
                [-0.55, 1.3, 1.95],
                [-0.5, 1.32, 1.8],
              ],
              t: [0.3, 1.52, -0.2],
              ease: 'lin',
              fov: 30,
              fit: [0.3, 1.56, -0.15],
              w: 0.42,
            },
          },
        ]),
    },
  };
  /** she does not look round at them. She knows how many there are */
  function lost(x, close) {
    return {
      set: x.stage,
      hide: ['falcon', 'fans', 'pony'],
      cast: { s: { ...S, x: 0.35, z: 0.3, yaw: -0.3, do: 'stand', gaze: close ? [-1.8, 1.6, 1.6] : [-0.6, 0.6, 1.8], talks: !!close } },
      build(s) {
        s.p = people(
          s,
          [
            [-1.5, -1.1, 0.25, 0],
            [-0.7, -1.7, 0.1, 1],
            [0.2, -1.4, 0, 2],
            [1.1, -1.8, -0.1, 3],
            [1.75, -1.15, -0.25, 4],
            [-2.3, -2.3, 0.2, 3],
          ],
          { spirit: '#a9c8f0', noShadow: 1 },
        );
        s.sfx('wind', 0.3);
      },
      run(s) {
        s.p.forEach((g, i) => g.userData.lk.materials.forEach((q) => (q.opacity = 0.75 * span(s.u, 0.05 + i * 0.09, 0.3 + i * 0.09))));
      },
      cam: {
        p: close
          ? [
              [-0.15, 1.6, 2.5],
              [-0.45, 1.6, 3.6],
            ]
          : [
              [-0.6, 1.35, 4.3],
              [-0.45, 1.35, 3.9],
            ],
        t: close
          ? [
              [0.3, 1.55, 0],
              [0.05, 1.4, 0],
            ]
          : [0.05, 1.3, 0],
        fov: 34,
        fit: [0.2, 1.5, 0],
        w: close ? 0.62 : 0.95,
      },
    };
  }
}
/** the night of the ninth pole: he lies behind them, and neither of the two who stand there wants to begin */
export function ninthNight(x, { R, L }) {
  const m = x.me === 'suren' ? -1 : 1,
    o = m > 0 ? x.me : x.op,
    big = o === 'salkhi' ? 1.3 : 1;
  return flip(m, [
    {
      set: 'waste',
      hide: ['tug_black', 'fires'],
      in: ['#0d0710', 0.25],
      cast: {
        m: { id: 'mangas', do: 'slump', talks: false, ...LIES, x: LIES.x * m, yaw: LIES.yaw * m },
        o: { id: o, x: -1.35 * big, z: 0, yaw: R - 0.25, do: 'stand', gaze: 's', talks: false, ...(o === 'khuder' ? { over: palms } : {}) },
        s: { id: 'suren', x: 1.35, z: 0, yaw: L + 0.25, do: 'stand', gaze: [-0.2, 1.2, -3.4], talks: false },
      },
      build(s) {
        s.wind = 0;
        s.sfx('wind', 0.4);
      },
      on: [[0.55, (s) => s.gaze('s', 'o')]],
      cam: {
        p: [
          [0.0, 1.1, 7.6],
          [0.0, 1.2, 6.6],
        ],
        t: [
          [0, 1.25, -0.5],
          [0, 1.25, -0.5],
        ],
        ease: 'lin',
        fov: 32,
        fit: [0, 1.25, -0.3],
        w: 1.95 * big,
        far: 11,
      },
    },
  ]);
}
