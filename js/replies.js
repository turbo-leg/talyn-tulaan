// Pictures for single lines of the talk before a fight (js/lines.js). A name with a 2 is the second time that somebody speaks.
// Written with the second name on the right; flip() turns them round.
import { ease, span } from './cine.js';
import { flip } from './suren_scenes.js';
import { veiled } from './zairan_scenes.js';
const cam = (p0, p1, t, fov, fit, w, more = {}) => ({ p: [p0, p1], t, ease: 'lin', fov, fit, w, ...more });
export function replies({ held, DIM, HEAD }) {
  const at = (x, o) => ({ set: x.stage, hide: ['falcon', 'fans', 'pony'], ...o }),
    says = (id, x, way, o = {}) => held(id, x, way, { a: { talks: true, mood: null, ...o } }),
    calm = (s) => {
      s.stage.speed = 0.12;
      for (const a of Object.values(s.a)) a.bl = 1e4;
    },
    lid = (x) => (x.story ? undefined : veiled(x)),
    Z = { id: 'zairan', do: 'stand', tt: 30, rate: 0.2 },
    /** one more of him, and one more, wherever there is room */
    many = (x, m, spots, sound, on = []) =>
      at(x, {
        look: lid(x),
        cast: Object.fromEntries([
          ['z', { ...Z, x: 0.1, z: 0, yaw: -0.4, gaze: [-1.7, 1.62, 1.9], talks: true }],
          ...spots.map(([a, b], i) => [
            'n' + i,
            { ...Z, as: 'dark', dark: '#0b0710', x: a, z: b, yaw: -0.4 + 0.1 * a, tt: 34 + i * 9, gaze: [-1.7, 1.62, 1.9], talks: false },
          ]),
        ]),
        build(s) {
          calm(s);
          s.wind = 0;
          spots.forEach((_, i) => (s.a['n' + i].root.visible = false));
        },
        run: (s) =>
          spots.forEach((_, i) => {
            const on = s.u > 0.12 + i * 0.11;
            if (on && !s['k' + i]) s.sfx(sound, 0.5);
            s['k' + i] = on;
            s.a['n' + i].root.visible = on;
          }),
        cam: cam([-0.55, 1.0, 4.9], [-0.45, 1.02, 4.4], [0, 1.35, -0.5], 36, [0, 1.35, -0.6], 1.5),
        on,
      });
  return {
    'khuder-nomin': {
      // Have you lost that much weight? — And we look at him, from side to side
      nomin: (x, m) =>
        flip(m, [
          says('nomin', x, -1),
          at(x, {
            at: 0.52,
            cast: { o: { id: 'khuder', x: 0, z: -0.05, yaw: 0.12, do: 'stand', gaze: [1.5, 1.6, 2], talks: false } },
            build: calm,
            on: [
              [0.25, (s) => (s.gaze('o', null), s.over('o', 'down'))],
              [0.78, (s) => (s.over('o', 'down', 0), s.gaze('o', [1.6, 1.62, 2]))],
            ],
            cam: cam([0.1, 0.8, 2.55], [0.08, 0.85, 2.25], [0, 1.32, 0], 34, [0, 1.35, 0], 0.62),
          }),
        ]),
    },
    'nomin-tselmeg': {
      // Let go of her hand, would you?
      tselmeg: (x, m) =>
        flip(m, [
          says('tselmeg', x, -1),
          at(x, {
            at: 0.48,
            look: DIM,
            cast: {
              o: { id: 'nomin', x: 0.1, z: 0, yaw: 0.35, do: 'stand', gaze: [2, 1.5, 1.6], without: /^(bow|horn|string)$/, talks: false },
              g: {
                id: 'dolgor',
                as: 'dark',
                dark: '#07060d',
                without: /^(tea|scarf)$/,
                x: -0.34,
                z: 0.06,
                yaw: 0.3,
                do: 'stand',
                size: 0.66,
                gaze: 'o',
                talks: false,
              },
            },
            build: (s) => (calm(s), s.sfx('wrong', 0.8)),
            cam: cam([0.3, 0.85, 3.9], [0.22, 0.88, 3.5], [-0.05, 1.2, 0], 34, [-0.05, 1.25, 0], 1.0),
          }),
        ]),
    },
    'tomor-tselmeg': {
      // That’s not my drum. Someone’s knocking from inside your helmet.
      tselmeg: (x, m) => flip(m, [says('tselmeg', x, -1)]),
      tselmeg2: (x, m) =>
        flip(m, [
          says('tselmeg', x, -1),
          {
            ...held('tomor', x, 1, { a: { gaze: [0.5, 1.6, 2] } }),
            at: 0.44,
            on: [
              [0.5, (s) => s.sfx('knock', 0.9)],
              [0.72, (s) => (s.sfx('knock', 1.1), s.gaze('a', [0.7, 2.6, 1.2]))],
            ],
          },
        ]),
    },
    'tselmeg-suren': {
      // My grandmother’s been dead a long time. — There she is
      suren: (x, m) =>
        flip(m, [
          at(x, {
            cast: {
              s: { id: 'suren', x: 0.2, z: 0.1, yaw: -0.5, do: 'stand', gaze: [-1.8, 1.6, 1.8], talks: true },
              g: {
                id: 'suren',
                as: 'spirit',
                without: /^(pole|iron|hair|banner|blade)/,
                x: 0.95,
                z: -0.55,
                yaw: -0.75,
                do: 'stand',
                size: 0.9,
                gaze: 's',
                talks: false,
              },
            },
            look: DIM,
            build: (s) => (calm(s), s.sfx('hush', 0.7)),
            on: [[0.7, (s) => s.gaze('s', [1.4, 1.5, 0.6])]],
            cam: cam([-0.3, 1.2, 3.3], [-0.2, 1.24, 2.9], [0.4, 1.35, 0], 34, [0.45, 1.4, 0], 0.8),
          }),
        ]),
    },
    'nomin-erkhem': {
      // No… I couldn’t think of another way to meet you.
      erkhem: (x, m) =>
        flip(m, [
          at(x, {
            cast: { e: { id: 'erkhem', x: 0, z: 0, yaw: -0.35, do: 'stand', gaze: [-0.5, 0.35, 1.2], talks: true } },
            build: calm,
            on: [
              [0.3, (s) => s.gaze('e', [1.6, 1.3, 1.6])],
              [0.62, (s) => s.gaze('e', [-1.7, 1.6, 1.9])],
              [0.9, (s) => s.gaze('e', [-0.5, 0.35, 1.2])],
            ],
            cam: cam([-0.4, 1.35, 2.4], [-0.34, 1.4, 2.0], [0, 1.55, 0], 32, 'e', 0.45),
          }),
        ]),
    },
    'tselmeg-erkhem': {
      // Who’s hanging on to your wrestling jacket? Both my hands are right here.
      tselmeg: (x, m) =>
        flip(m, [
          says('tselmeg', x, 1),
          at(x, {
            at: 0.46,
            look: DIM,
            cast: {
              g: {
                id: 'erkhem',
                as: 'dark',
                dark: '#07060d',
                x: 0.42,
                z: -0.42,
                yaw: -0.55,
                do: 'stand',
                size: 1.12,
                gaze: 'e',
                talks: false,
              },
              e: { id: 'erkhem', x: 0, z: 0, yaw: -0.4, do: 'stand', gaze: [-1.8, 1.5, 2.2], talks: false },
            },
            build: (s) => (calm(s), s.sfx('wrong', 0.8)),
            on: [[0.55, (s) => s.gaze('e', [1.3, 1.4, 0.2])]],
            cam: cam([-0.5, 1.0, 3.3], [-0.42, 1.05, 2.9], [0.15, 1.42, 0], 34, [0.15, 1.45, 0], 0.72),
          }),
        ]),
    },
    'salkhi-erkhem': {
      // Where?
      erkhem: (x, m) =>
        flip(m, [
          at(x, {
            cast: { e: { id: 'erkhem', x: 0, z: 0, yaw: -0.15, do: 'stand', gaze: [2.2, 1.6, 1.0], talks: true } },
            build: calm,
            on: [
              [0.35, (s) => s.gaze('e', [-2.2, 1.6, 0.8])],
              [0.7, (s) => s.gaze('e', [2.0, 1.7, 0.6])],
            ],
            cam: cam([-0.1, 1.3, 2.5], [-0.08, 1.34, 2.2], [0, 1.5, 0], 34, 'e', 0.5),
          }),
        ]),
    },
    'nomin-zairan': {
      // Close them, child. Now which of us will you shoot?
      zairan: (x, m) => flip(m, [many(x, m, [[-1.15, -0.7], [1.2, -0.75], [-2.1, -1.6], [2.2, -1.7]], 'hush')]), // prettier-ignore
      // The one who just spoke.
      nomin2: (x, m) =>
        flip(m, [
          at(x, {
            look: lid(x),
            cast: { o: { id: 'nomin', x: 0, z: 0, yaw: 0.5, do: 'stand', mood: 'blink', gaze: [2, 1.6, 2], talks: true } },
            build: (s) => (calm(s), s.sfx('bow_draw', 0.8)),
            cam: cam([0.4, 1.4, 1.9], [0.33, 1.44, 1.6], [0, 1.55, 0], 30, 'o', 0.36),
          }),
        ]),
    },
    'tomor-zairan': {
      // All of them?
      zairan: (x, m) =>
        flip(m, [many(x, m, [[-1.0, -0.8], [1.15, -0.8], [-1.95, -1.6], [2.05, -1.6], [-0.45, -2.2], [0.75, -2.3], [-2.9, -2.6], [2.9, -2.6]], 'drum')]), // prettier-ignore
    },
    'erkhem-zairan': {
      // Left foot back, Erkhem.
      zairan: (x, m) =>
        flip(m, [
          { ...says('zairan', x, -1), look: lid(x) },
          at(x, {
            at: 0.5,
            look: { ...lid(x), tufts: 0 },
            cast: {
              o: {
                id: 'erkhem',
                x: 0,
                z: 0.25,
                yaw: 0.75,
                do: 'walk',
                talks: false,
                path: { p: [[0, 0.25], [-0.3, -0.05]], u: [0.25, 0.7], back: 1 }, // prettier-ignore
              },
            },
            build: calm,
            on: [
              [0.45, (s) => s.sfx('step_grass', 1)],
              [0.72, (s) => s.act('o', 'stand')],
            ],
            cam: cam([0.7, 0.4, 2.1], [0.6, 0.4, 1.9], [-0.1, 0.3, 0], 34, [-0.1, 0.4, 0], 0.6),
          }),
        ]),
      // You sound just like my old coach.
      erkhem: (x, m) => flip(m, [{ ...says('erkhem', x, 1), look: lid(x) }]),
      // It’s your coach speaking.
      zairan2: (x, m) =>
        flip(m, [
          at(x, {
            look: lid(x),
            cast: {
              g: {
                id: 'erkhem',
                as: 'dark',
                dark: '#0b0710',
                x: 0.35,
                z: -0.75,
                yaw: -0.4,
                do: 'stand',
                size: 1.32,
                gaze: [-1.7, 1.9, 1.9],
                talks: false,
              },
              z: { ...Z, x: 0, z: 0, yaw: -0.4, gaze: [-1.7, 1.62, 1.9], talks: true },
            },
            build: (s) => (calm(s), (s.wind = 0), (s.a.g.root.visible = false)),
            run: (s) => (s.a.g.root.visible = s.u > 0.3),
            on: [[0.3, (s) => s.sfx('hollow', 0.8)]],
            cam: cam([-0.5, 0.95, 3.4], [-0.42, 0.98, 3.0], [0.1, 1.55, 0], 36, [0.1, 1.6, 0], 0.8),
          }),
        ]),
    },
    'salkhi-mangas': {
      // nobody else in the picture: her head is as big as one of his
      mangas: (x, m) =>
        flip(m, [
          at(x, {
            cast: { o: { id: 'mangas', tint: x.op === 'mangas' ? x.tint : undefined, x: 0, z: 0, yaw: -0.3, do: 'idle', talks: true } },
            build: (s) => (s.a.o.bl = 1e4),
            cam: { ...HEAD('o', 0, -0.5, 2.1), fov: [36, 32], ease: 'push', hand: 0.6, w: 0.5 },
          }),
        ]),
    },
    // (He is on the left here.)
    'zairan-mangas': {
      mangas: (x, m, old) => old.slice(0, 1),
    },
    mirror: {
      line: {
        // Go on, talk to her yourself, then. Look, here she comes.
        erkhem: (x) => [
          says('erkhem', x, 1),
          at(x, {
            at: 0.5,
            cast: {
              o: { id: 'erkhem', x: -0.75, z: 0.9, yaw: Math.PI - 0.5, do: 'stand', gaze: 'n', talks: false },
              e: { id: 'erkhem', tint: x.tint, x: 0.8, z: 0.9, yaw: Math.PI + 0.5, do: 'stand', gaze: 'n', talks: false },
              n: { id: 'nomin', x: 0, z: -5, yaw: 0, do: 'walk', talks: false, path: { p: [[0, -5], [0, -2.6]], u: [0, 1] } }, // prettier-ignore
            },
            on: [
              [0.6, (s) => s.gaze('o', [-3, 2.6, -1])],
              [0.7, (s) => s.gaze('e', [3, 2.6, -1])],
            ],
            cam: cam([0, 1.25, 4.6], [0, 1.28, 4.2], [0, 1.25, -1], 34, [0, 1.3, 0], 1.25),
          }),
        ],
      },
    },
  };
}
/** put them over the pictures that are already there; one that gets a third argument changes the old one */
export function answer(MEETS, D) {
  const lay = (to, from) => {
    for (const [k, v] of Object.entries(from))
      if (typeof v === 'function') {
        const old = to[k];
        to[k] = v.length > 2 ? (x, m) => v(x, m, old(x, m)) : v;
      } else lay((to[k] ??= {}), v);
  };
  lay(MEETS, D);
}
