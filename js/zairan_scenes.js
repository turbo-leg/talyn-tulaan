// The pictures for Zairan: the night with the saddle (from both sides), his own story, and how he meets each of the others.
// Told in the cuts of js/cine.js; js/scenes.js hands over its tools. He never moves if he can help it. What moves is his shadow,
// the hole in his drum, or somebody else.
import { BoxGeometry, BufferAttribute, BufferGeometry, Group, Mesh, MeshLambertMaterial, PlaneGeometry, Quaternion, Vector3 } from 'three';
import { ease, span } from './cine.js';
import { flip } from './suren_scenes.js';
import { toonify } from './toon.js';
import { DARK } from './zairan.js';
const rnd = Math.random,
  PI = Math.PI,
  V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z);
/** a camera: from, to, where it looks (one point, or two), lens, what a tall screen turns to and how much room that needs */
const cam = (p0, p1, t, fov, fit, w, more = {}) => ({ p: [p0, p1], t, ease: 'lin', fov, fit, w, ...more });

// ---------- his hands
const _p = V(),
  _h = V(),
  _t = V(),
  _q = new Quaternion(),
  _w = new Quaternion(),
  _u = new Quaternion();
/** how much of a pose is there by now */
const much = (a, fn) => ease.io(a.poses.find((p) => p[0] === fn)?.[1] ?? 1);
/** the arms and the head from one frame of one of his clips, over whatever the rest of him does */
const borrow = (clip, f, bones) => {
  const fn = (a) => {
    const M = (a.lent ??= {}),
      key = clip + f + bones;
    M[key] ??= a.view.assets[a.id].animations
      .find((c) => c.name === clip)
      .tracks.filter((t) => t.name.endsWith('.quaternion') && bones.test(t.name))
      .map((t) => [t.name.split('.')[0], new Quaternion().fromArray(t.createInterpolant(new Float32Array(4)).evaluate(f / 60))]);
    const k = much(a, fn);
    for (const [n, q] of M[key]) a.bones[n]?.quaternion.slerp(q, k);
    return {};
  };
  return fn;
};
/** the drum at his ear, and his head laid over to it */
const EAR = borrow('win', 62, /(shoulder|upperarm|forearm|hand)_L|neck|head/),
  /** the torn skin lifted before his face */
  LIFT = borrow('vic', 112, /(shoulder|upperarm|forearm|hand)_L|neck|head/),
  /** the drum given to us to look into, at the height of his chest */
  SHOW = borrow('vic', 60, /(shoulder|upperarm|forearm|hand)_L|neck|head/);
/** a hand that goes to a point: at(o) puts it into o. side is L or R */
const touch = (side, at) => {
  const fn = (a) => {
    const k = much(a, fn);
    at(_t);
    for (let i = 0; i < 5; i++)
      for (const n of ['forearm_' + side, 'upperarm_' + side]) {
        const b = a.bones[n];
        a.model.updateWorldMatrix(true, true);
        b.getWorldPosition(_p);
        a.at('hand' + side, _h)
          .sub(_p)
          .normalize();
        _q.setFromUnitVectors(_h, _d.copy(_t).sub(_p).normalize());
        _w.identity().slerp(_q, k * 0.8);
        b.getWorldQuaternion(_u).premultiply(_w);
        b.quaternion.copy(b.parent.getWorldQuaternion(_q).invert().multiply(_u));
      }
    return {};
  };
  return fn;
};
const _d = V();
const nod = () => ({ nk: [14, 0, 0], hd: [12, 0, 0] }),
  /** from the hips, as one bows to somebody older */
  bow = () => ({ sp: [22, 0, 0], ch: [12, 0, 0], nk: [12, 0, 0], hd: [10, 0, 0] });

// ---------- things
/** some of the parts of a person, taken off as they were modelled: keep(x, y, z) says which corner belongs to it */
const relic = (view, id, parts, keep, to) => {
  const g = new Group();
  view.assets[id].scene.traverse((o) => {
    if (!o.isMesh || !parts.test(o.material.name)) return;
    const G = o.geometry,
      P = G.attributes.position,
      p = new Float32Array(P.count * 3),
      I = [];
    for (let i = 0; i < P.count; i++) to(_p.fromBufferAttribute(P, i)).toArray(p, i * 3);
    for (let i = 0; i < G.index.count; i += 3) {
      const t = [0, 1, 2].map((k) => G.index.getX(i + k));
      if (t.every((j) => keep(P.getX(j), P.getY(j), P.getZ(j)))) I.push(...t);
    }
    if (!I.length) return;
    const q = new BufferGeometry();
    for (const n of ['uv', 'uv1', 'color']) if (G.attributes[n]) q.setAttribute(n, G.attributes[n]);
    q.setAttribute('position', new BufferAttribute(p, 3));
    q.setIndex(I);
    q.computeVertexNormals();
    g.add(new Mesh(q, o.material));
  });
  return g;
};
const KEEP = {};
/** Salkhi's saddle and its felt, off the horse. It lies with the pommel along +z */
const saddle = (s, x, y, z, ry = 0, k = 1) => {
  const g = (KEEP.saddle ??= relic(
    s.view,
    'salkhi',
    /^(pad|leather)$/,
    () => true,
    (p) => ((p.y -= 1.36), p),
  )).clone(true);
  toonify(g, 0.005);
  return s.add(g, x, y, z, ry, k);
};
/** his drum without him, with the hole and what is in it. It faces +z and stands on its rim at 0. eye(k) */
const drum = (s, x, y, z, ry = 0) => {
  const N = V(0.72, -0.694, 0).normalize(),
    U = V(0, 0, 1),
    X = V().crossVectors(U, N),
    g = (KEEP.drum ??= relic(
      s.view,
      'zairan',
      /^(drum|hole)$/,
      (a) => a > 0.3,
      (p) => (p.sub(_t.set(0.7533, 0.96, 0)), p.set(p.dot(X), p.dot(U), p.dot(N))),
    )).clone(true);
  toonify(g, 0.005);
  const i = DARK.inside(g);
  i.material.transparent = false;
  i.material.depthWrite = true;
  i.visible = true;
  i.position.z = -0.006;
  const o = s.add(new Group(), x, y + 0.235, z, ry);
  o.add(g);
  o.in = i.u;
  s.tick.push((q) => (i.u.t.value = q.life));
  return o;
};
/** Tselmeg without her drum and the stick: what is modelled into her hands is left out of the meshes of this one actor */
const bare = (a) => {
  if (a.emptied) return;
  a.emptied = 1;
  a.model.traverse((o) => {
    if (!o.isMesh || o.userData.ink || /^(skin|sleeve)$/.test(o.material.name)) return;
    const G = o.geometry,
      P = G.attributes.position,
      out = (i) => Math.abs(P.getX(i)) > 0.5;
    let any = false;
    for (let i = 0; i < P.count && !any; i++) any = out(i);
    if (!any) return;
    const key = G.uuid,
      I = [];
    if (!KEEP[key]) {
      for (let i = 0; i < G.index.count; i += 3) {
        const t = [0, 1, 2].map((k) => G.index.getX(i + k));
        if (!t.some(out)) I.push(...t);
      }
      const g = (KEEP[key] = new BufferGeometry());
      for (const n in G.attributes) g.setAttribute(n, G.attributes[n]);
      g.setIndex(I);
    }
    const ink = o.parent.children.find((k) => k.userData.ink && k.geometry === G);
    o.geometry = KEEP[key];
    if (ink) ink.geometry = KEEP[key];
  });
};
/** a coat, spread out: wide sleeves, a dark edge all round. set(k, hump) lets it down from her hands onto the thing under it */
const coat = (s, x, z, ry = 0, high = 0.17) => {
  const n = 46,
    W = 1.5,
    H = 1.1,
    P = [],
    C = [],
    I = [],
    id = {},
    inside = (a, b, e = 0) =>
      (Math.abs(a) < 0.3 + e + 0.12 * Math.max(0, 0.1 - b) && b > -0.5 - e && b < 0.44 + e && !(b > 0.36 && Math.abs(a) < 0.07 - e)) ||
      (Math.abs(a) < 0.7 + e && b > 0.13 - e && b < 0.41 + e);
  const at = (i, j) => (id[i + '_' + j] ??= P.push([(i / n - 0.5) * W, (j / n - 0.5) * H]) - 1);
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      const a = ((i + 0.5) / n - 0.5) * W,
        b = ((j + 0.5) / n - 0.5) * H;
      if (!inside(a, b)) continue;
      const [q, r, t, u] = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)];
      I.push(q, r, t, q, t, u);
    }
  const pos = new Float32Array(P.length * 3),
    g = new BufferGeometry();
  for (const [a, b] of P) {
    const c = inside(a, b, -0.045) ? (Math.abs(a - 0.02) < 0.02 && b > -0.1 ? [0.66, 0.5, 0.2] : [0.1, 0.3, 0.31]) : [0.56, 0.36, 0.13];
    C.push(...c);
  }
  g.setAttribute('position', new BufferAttribute(pos, 3));
  g.setAttribute('color', new BufferAttribute(new Float32Array(C), 3));
  g.setIndex(I);
  const m = new Mesh(g, new MeshLambertMaterial({ vertexColors: true, side: 2, flatShading: true }));
  m.castShadow = true;
  m.frustumCulled = false;
  s.add(m, x, 0, z, ry);
  m.set = (k, hump = 0, up = 0.95) => {
    P.forEach(([a, b], i) => {
      const r = Math.hypot(a, b),
        fold = 0.018 * Math.sin(a * 21 + b * 6) + 0.014 * Math.sin(b * 25 - a * 9),
        lie = high * (1 - span(r, 0.2, 0.42)) + 0.03 + fold * span(r, 0.2, 0.4) + hump * Math.exp(-((r / 0.13) ** 2)),
        // held by the shoulders, the rest of it hangs down toward the ground
        hang = up + (b - 0.4) * 0.85 + 0.05 * Math.sin(a * 13),
        e = ease.io(Math.min(1, Math.max(0, k * 1.5 - (0.5 * (b + 0.5)) / 0.95)));
      pos[i * 3] = a * (1 - 0.12 * (1 - e));
      pos[i * 3 + 1] = hang + (lie - hang) * e;
      pos[i * 3 + 2] = (-0.42 - 0.25 * (0.4 - b)) * (1 - e) - b * e;
    });
    g.attributes.position.needsUpdate = true;
    g.computeVertexNormals();
  };
  m.set(0);
  return m;
};
const _z = V();
/** straight at the hole in his drum, from d0 to d1 metres away */
const into = (d0, d1, k0 = 'z') => {
  const n = V();
  return {
    p: (k, o, s) => (s.a[k0].at('drumN', n), s.a[k0].at('drum', o), n.sub(o).normalize(), o.addScaledVector(n, d0 + (d1 - d0) * k)),
    t: (k, o, s) => (s.a[k0].at('drum', o), (o.y -= 0.02), o),
    ease: 'lin',
    fov: 30,
    w: 0.24,
  };
};
/** what he shows of himself: eye, look, shade, wall (js/zairan.js) */
const ask = (s, o, k = 'z') => Object.assign((s.a[k].kit.ask ??= {}), o);

export function zairanScenes({ who, STANDS, AWAY, R, L, NIGHT, DAWN, box, FACE }) {
  const Z = { id: 'zairan', talks: false },
    T = { id: 'tselmeg', talks: false },
    /** with nothing in her hands: see bare() */
    TB = { ...T, bare: 1 },
    BARE = ['tug_black', 'fires', 'bones'],
    /** the sun stands on the edge of the waste, behind everybody */
    EDGE = {
      sky: ['#12060e', '#5c1518', '#e8662c'],
      sun: [0.0, 0.1, '#ffd08a', 0.13],
      cloud: ['#2a0e14', 0.55],
      key: ['#ff9a5a', 2.6],
      hemi: ['#a84a48', '#2a1222', 1.15],
      off: [-1.0, 3.6, -7],
      reach: 8,
      wx: 0.5,
      speed: 0.08,
      tufts: 0,
    },
    /** the same hour, with the light on their faces */
    FACED = { ...EDGE, off: [-3.4, 3.2, 5.5], key: ['#ffb07a', 2.2], hemi: ['#b85a50', '#2e1426', 1.2] },
    WASTE = (look = EDGE, more = {}) => ({ set: 'waste', hide: BARE, look, ...more }),
    /** nobody blinks, nothing blows */
    still = (s) => {
      s.wind = 0;
      for (const a of Object.values(s.a)) {
        a.bl = 1e4;
        if (a.id === 'tselmeg' && s.main.cast && Object.entries(s.main.cast).some(([k, q]) => s.a[k] === a && q.bare)) bare(a);
      }
    },
    /** he sits, the saddle on his knees, one hand on it, and the drum at his ear */
    lap = (s, k = 'z') => {
      const a = s.a[k],
        c = Math.cos(a.yaw),
        n = Math.sin(a.yaw),
        at = (x, z) => [a.px + x * c + z * n, a.pz - x * n + z * c],
        [x, z] = at(0, 0.3);
      return saddle(s, x, 0.3, z, a.yaw + PI / 2, 0.86);
    };
  const SITS = (o) => ({ ...Z, do: 'sit', tt: 40, rate: 0.25, ...o });
  return {
    // ---- 8. A man had got there before us. He sat with a saddle across his knees. There was a hole in his drum, and he had his ear to it.
    saga_8z_0: (x) => [
      {
        ...WASTE(),
        in: ['#0d0710', 0.3],
        music: null,
        cast: {
          z: SITS({ x: 0.55, z: -2.4, yaw: -0.25, over: EAR }),
          me: who(x, { x: -1.25 * x.k, z: 1.9, yaw: AWAY - 0.25, do: 'stand', as: 'dark', dark: '#1a0a10', talks: false }),
        },
        build(s) {
          still(s);
          lap(s);
          ask(s, { shade: { to: 0.12, n: 0, arms: 0, a: 0.9, k: 1.7 } });
          s.sfx('wind', 0.2);
        },
        cam: cam([0.35, 0.42, 5.4], [0.3, 0.44, 4.7], [0.1, 0.98, -2], 32, [0.3, 0.85, -2.2], 0.95),
      },
      {
        // what lies on his knees
        at: 0.36,
        ...WASTE(FACED),
        cast: { z: SITS({ x: 0, z: 0, yaw: 0.35, over: EAR }) },
        build: (s) => (still(s), lap(s)),
        cam: cam([-0.6, 0.72, 2.7], [-0.4, 0.72, 2.35], [0.02, 0.44, 0.15], 34, [0.02, 0.62, 0.15], 0.62),
      },
      {
        // and what he listens to
        at: 0.66,
        ...WASTE(FACED),
        cast: { z: SITS({ x: 0, z: 0, yaw: -0.5, over: EAR }) },
        build: (s) => (still(s), lap(s), s.sfx('hollow', 0.35)),
        cam: cam([0.95, 1.0, 1.8], [0.74, 1.0, 1.45], [0, 0.94, 0], 32, [0, 0.98, 0.05], 0.4),
      },
    ],
    // You would put such a horse to sleep, {me}? And not one of you has thought of riding it.
    saga_8z_1: (x) => [
      {
        // he does not turn his head. Something else does
        ...WASTE({ ...FACED, off: [3.6, 4.2, 5] }),
        cast: {
          z: SITS({ x: 0.7, z: -0.7, yaw: 1.0, over: EAR, talks: true }),
          me: who(x, { x: -1.55 * x.k, z: 0.75, yaw: 1.9, do: 'stand', gaze: 'z', talks: false }),
        },
        build(s) {
          still(s);
          lap(s);
          s.sfx('hush', 0.5);
        },
        run(s) {
          const k = span(s.u, 0.14, 0.86);
          ask(s, {
            shade: { to: 1.75 - 2.75 * k, n: span(s.u, 0.4, 0.8), arms: 0.75 * span(s.u, 0.5, 0.95), a: 1, k: 0.95 + 0.35 * k, wide: 1.1 },
          });
        },
        cam: cam([0.35, 2.35, 6.0], [0.1, 2.25, 5.5], [-0.2, 0.78, 0], 34, [-0.35, 0.75, 0.1], 1.75 * x.k),
      },
      {
        at: 0.46,
        ...WASTE(FACED),
        cast: { z: SITS({ x: 0, z: 0, yaw: 0.95, over: EAR, talks: true }) },
        build: (s) => (still(s), lap(s), ask(s, { shade: { to: -1.0, n: 1, arms: 0.7, a: 1, k: 1.3 } })),
        cam: cam([-0.75, 0.62, 2.0], [-0.6, 0.62, 1.7], [0.02, 0.92, 0], 34, [0.02, 0.98, 0.05], 0.45),
      },
      {
        // as far as the boots of the one he is talking to
        at: 0.76,
        ...WASTE(FACED),
        cast: {
          z: SITS({ x: 1.35, z: -2.5, yaw: 1.2, over: EAR, talks: true }),
          me: who(x, { x: -0.35 * x.k, z: 0.1, yaw: 0.35, do: 'stand', gaze: [0.6, 0.1, 0.4], talks: false }),
        },
        build(s) {
          still(s);
          lap(s);
          s.sfx('wrong', 0.6);
        },
        run: (s) => ask(s, { shade: { to: -0.58, n: 1, arms: 0.85, a: 1, k: 1.45 + 0.25 * s.u, wide: 1.15 } }),
        on: [[0.55, (s) => s.gaze('me', 'z')]],
        cam: cam([-0.9, 1.45, 5.0 * x.k], [-0.75, 1.4, 4.6 * x.k], [0.1, 0.98, -0.4], 36, [0.1, 1.0, -0.4], 0.95 * x.k),
      },
    ],
    // It was looking at you the whole time. Out of me. Go on. It is expecting you now.
    saga_8z_z: (x) => [
      {
        ...WASTE(FACED),
        in: ['#0d0710', 0.14],
        music: null,
        cast: {
          z: { ...Z, x: 0.35, z: -0.5, yaw: 0.1, do: 'lose', tt: 160, talks: true },
          me: who(x, { x: -0.95 * x.k, z: 0.85, yaw: AWAY - 0.75, do: 'stand', gaze: 'z', talks: false }),
        },
        build(s) {
          still(s);
          saddle(s, 1.35, 0.32, -0.9, 0.5, 0.9).rotation.z = 0.5;
          s.sfx('hush', 0.5);
        },
        cam: cam([0.55, 0.5, 5.0], [0.45, 0.52, 4.6], [0.05, 1.08, -0.2], 34, [0.15, 0.98, -0.2], 1.0),
      },
      {
        // the torn skin; and there is somebody at the window
        at: 0.36,
        ...WASTE(FACED),
        cast: { z: { ...Z, x: 0, z: 0, yaw: 0.45, do: 'lose', tt: 180, talks: true } },
        build: (s) => (still(s), ask(s, { eye: 0, look: [0.9, 0.2] })),
        run: (s) =>
          ask(s, {
            eye: span(s.u, 0.3, 0.42) * (1 - span(s.u, 0.7, 0.73) + span(s.u, 0.76, 0.8)),
            look: s.u < 0.55 ? [0.9, 0.3] : [0, 0.1],
          }),
        on: [[0.3, (s) => s.sfx('opens', 0.8)]],
        cam: into(1.75, 1.0),
      },
      {
        // the one it is looking at
        at: 0.64,
        ...WASTE({ ...FACED, hemi: ['#8a3c3c', '#2a1222', 1.0], key: ['#ff9a4a', 1.7] }),
        cast: { me: who(x, { x: 0, z: 0, yaw: 0.12, do: 'stand', gaze: [0.1, x.y - 0.35, 2.5], mood: 'rest', talks: false }) },
        build: still,
        cam: cam([0.15, x.y - 0.12, 2.0 * x.k], [0.13, x.y - 0.1, 1.75 * x.k], [0, x.y - 0.07, 0], 30, 'me', 0.36 * x.k),
      },
      {
        at: 0.8,
        ...WASTE(FACED),
        cast: { z: { ...Z, x: 0, z: 0, yaw: 0.45, do: 'lose', tt: 180, talks: true } },
        build: (s) => (still(s), (s.a.z.kit.eye = 1)),
        run(s) {
          const k = 1 - span(s.u, 0.66, 0.74);
          ask(s, { eye: k, look: [0, 0.05] });
          if (k < 1 && !s.shut) ((s.shut = 1), s.sfx('hollow', 1));
        },
        cam: into(0.62, 0.5),
        out: ['#050207', 0.24],
      },
    ],
    // You told me that I was a door. You never told me that a door can close. (Tselmeg, when it is she who has beaten him.)
    saga_8z_k0: () => [
      {
        ...WASTE(FACED),
        in: ['#050207', 0.12],
        cast: {
          t: { ...TB, x: -0.62, z: 0.1, yaw: R - 0.35, do: 'kneel', gaze: 'z', talks: true },
          z: { ...Z, x: 0.62, z: -0.1, yaw: -0.55, do: 'lose', tt: 170 },
        },
        build: still,
        cam: cam([-0.1, 0.62, 4.1], [-0.05, 0.64, 3.6], [0, 0.92, 0], 34, [0, 0.95, 0], 1.05),
      },
      {
        at: 0.3,
        ...WASTE(FACED),
        cast: { t: { ...TB, x: 0, z: 0, yaw: 0.55, do: 'kneel', gaze: [0.9, 0.85, 1.1], talks: true } },
        build: still,
        on: [[0.45, (s) => s.gaze('t', [1.3, 1.3, 1.3])]],
        cam: cam([0.35, 1.0, 2.0], [0.3, 1.02, 1.7], [0.02, 1.12, 0.05], 30, 't', 0.38),
      },
      {
        // and then she shows him
        at: 0.6,
        ...WASTE(FACED),
        cast: {
          z: { ...Z, x: 0, z: 0, yaw: 0.35, do: 'lose', tt: 180 },
          t: { ...TB, x: -0.72, z: 0.72, yaw: 2.2, do: 'kneel', gaze: null, talks: true },
        },
        build(s) {
          still(s);
          s.palm = touch('L', (o) => {
            const d = s.a.z.at('drum', V()),
              n = s.a.z.at('drumN', V()).sub(d).normalize();
            o.copy(d).addScaledVector(n, 0.045);
          });
          s.a.z.kit.stir = 1;
        },
        on: [
          [0.12, (s) => s.over('t', s.palm)],
          [0.42, (s) => s.sfx('hush', 0.7)],
        ],
        cam: cam([0.35, 1.0, 2.35], [0.28, 0.98, 1.95], [-0.12, 0.92, 0.25], 32, [-0.12, 0.92, 0.3], 0.5),
        out: ['#0d0710', 0.16],
      },
    ],
    // Tselmeg laid her coat over the hole in the drum. He had been her teacher.
    saga_8z_k1: () => [
      {
        ...WASTE(FACED),
        in: ['#050207', 0.12],
        cast: { t: { ...TB, x: 0, z: -0.62, yaw: 0, do: 'kneel', gaze: null, over: nod } },
        build(s) {
          still(s);
          s.d = drum(s, 0, 0, 0.12);
          s.d.rotation.x = -PI / 2;
          s.d.position.y = 0.1;
          s.c = coat(s, 0, 0.12, 0, 0.16);
          for (const [q, d] of [
            ['L', 1],
            ['R', -1],
          ]) {
            const f = touch(q, (o) => {
              const k = span(s.u, 0.08, 0.5);
              o.set(d * 0.24, 0.95 - 0.66 * k, -0.3 + 0.16 * k);
            });
            s.over('t', f, 1, 1);
          }
          s.sfx('silk', 0.5);
        },
        run(s) {
          s.c.set(span(s.u, 0.06, 0.5), 0.09 * span(s.u, 0.68, 0.72) * (1 - span(s.u, 0.74, 0.84)));
        },
        on: [[0.68, (s) => s.sfx('hollow', 0.5)]],
        cam: cam([0.75, 1.95, 2.9], [0.6, 1.75, 2.5], [0, 0.45, -0.15], 36, [0, 0.7, -0.2], 0.8),
      },
      {
        // he sits with his back to it, and there is nothing in his hands
        at: 0.56,
        ...WASTE(EDGE),
        cast: {
          z: SITS({ x: 0.85, z: -1.3, yaw: AWAY - 0.35, without: /^(drum|hoof|blade)$/, over: nod }),
          t: { ...TB, x: -0.75, z: 0.2, yaw: R - 0.2, do: 'kneel', gaze: 'z' },
        },
        build(s) {
          still(s);
          s.d = drum(s, 0.02, 0, 0.45);
          s.d.rotation.x = -PI / 2;
          s.d.position.y = 0.1;
          s.c = coat(s, 0.02, 0.45, 0.2, 0.16);
          s.c.set(1);
          saddle(s, 1.75, 0.3, -0.7, 0.8, 0.9).rotation.z = 0.35;
          s.sfx('wind', 0.25);
        },
        cam: cam([0.1, 0.75, 4.4], [0.1, 0.85, 5.0], [0.1, 0.62, -0.4], 34, [0.1, 0.8, -0.3], 1.25),
        out: ['#0d0710', 0.15],
      },
    ],
    // ---- the same night, when it is he who has come for it. Zairan sat with the saddle across his knees, and listened.
    // When he raised his head, his pupil was standing in his way.
    saga_8y_0: () => [
      {
        ...WASTE(),
        in: ['#0d0710', 0.3],
        music: null,
        cast: { z: SITS({ x: 0, z: 0, yaw: -0.2, over: EAR }) },
        build(s) {
          still(s);
          lap(s);
          ask(s, { shade: { to: 0.25, n: 0, arms: 0, a: 0.9, k: 1.5 } });
          s.sfx('hollow', 0.35);
        },
        on: [[0.8, (s) => (s.over('z', EAR, 0), s.sfx('strips', 0.4))]],
        cam: cam([0.6, 0.5, 3.9], [0.4, 0.55, 3.1], [0, 0.82, 0], 32, [0, 0.85, 0], 0.75),
      },
      {
        // from where he sits: boots, a hem, and a long way up a face
        at: 0.5,
        ...WASTE({ ...EDGE, hemi: ['#c06a5c', '#3a1a2c', 1.5] }),
        cast: { t: { ...T, x: 0.1, z: 0, yaw: -0.08, do: 'stand', gaze: [0.1, 0.8, 3], talks: false } },
        build(s) {
          still(s);
          s.sfx('hush', 0.6);
        },
        cam: cam(
          [0.15, 0.34, 3.1],
          [0.15, 0.4, 2.8],
          [
            [0.1, 0.55, 0],
            [0.08, 1.35, 0],
          ],
          40,
          [0.1, 1.15, 0],
          0.7,
          { ease: 'io' },
        ),
      },
      {
        at: 0.78,
        ...WASTE(),
        cast: {
          z: SITS({ x: 0.95, z: 0.6, yaw: -1.9, gaze: 't' }),
          t: { ...T, x: -0.75, z: -1.0, yaw: 0.75, do: 'stand', gaze: 'z' },
        },
        build: (s) => (still(s), lap(s), ask(s, { shade: { to: 0.5, n: 0, arms: 0, a: 0.9, k: 1.4 } })),
        cam: cam([0.35, 0.7, 5.0], [0.3, 0.72, 4.7], [0.05, 1.0, -0.2], 34, [0.05, 1.02, -0.2], 1.2),
      },
    ],
    // You told me that I was a door. You never told me that a door can close. (She is not angry. That is worse.)
    saga_8y_1: () => [
      {
        ...WASTE(FACED),
        cast: { t: { ...T, x: 0, z: 0, yaw: 0.35, do: 'stand', gaze: [1.3, 0.95, 1.6], talks: true, mood: null } },
        build: (s) => (still(s), s.sfx('wind', 0.2)),
        cam: cam([0.45, 1.3, 2.4], [0.36, 1.36, 1.8], [0, 1.44, 0], 30, 't', 0.38),
      },
      {
        // the teacher has no answer
        at: 0.44,
        ...WASTE(FACED),
        cast: { z: SITS({ x: 0, z: 0, yaw: -0.25, gaze: [-1.2, 1.5, 2.0] }) },
        build: (s) => (still(s), lap(s)),
        cam: cam([-0.3, 0.78, 2.2], [-0.25, 0.8, 2.0], [0, 0.9, 0], 30, [0, 0.95, 0], 0.45),
      },
      {
        // a door can close: she shows him with one hand
        at: 0.66,
        ...WASTE(FACED),
        cast: { t: { ...T, x: 0, z: 0, yaw: 0.2, do: 'stand', gaze: [0.5, 1.2, 2.2], talks: true } },
        build(s) {
          still(s);
          s.lay = touch('R', (o) => s.a.t.at('drum', o).add(_z.set(-0.03, 0, 0.05)));
          s.cover = () => ({ aL: [-52, 0, -22], fL: [0, -64, 0] });
          s.over('t', s.cover, 1, 1);
        },
        on: [
          [0.35, (s) => (s.over('t', s.lay), s.gaze('t', [0.3, 0.95, 0.8]))],
          [0.55, (s) => s.sfx('drum', 0.35)],
          [0.78, (s) => s.gaze('t', [0.5, 1.2, 2.2])],
        ],
        cam: cam([0.3, 1.15, 2.7], [0.25, 1.18, 2.35], [0.02, 1.28, 0], 32, [0.02, 1.3, 0.1], 0.52),
      },
    ],
    // You always listened better than I did. Stay by the drum. If it is not I who comes back, close it.
    saga_8y_z: () => [
      {
        ...WASTE(FACED),
        in: ['#0d0710', 0.12],
        music: null,
        cast: {
          t: { ...T, x: -0.7, z: 0.0, yaw: R - 0.5, do: 'kneel', gaze: 'z', over: nod },
          z: { ...Z, x: 0.7, z: 0, yaw: L + 0.55, do: 'kneel', tt: 40, rate: 0.3, gaze: 't', talks: true, without: /^(drum|hoof|blade)$/ },
        },
        build: (s) => (still(s), (s.d = drum(s, 0.05, 0, 0.42, -0.35)), (s.d.rotation.x = -0.32)),
        on: [[0.3, (s) => s.over('t', nod, 0)]],
        cam: cam([-0.2, 0.7, 4.2], [-0.1, 0.72, 3.7], [0, 0.82, 0], 34, [0, 0.88, 0], 1.1),
      },
      {
        // he has never been anywhere without it
        at: 0.42,
        ...WASTE(FACED),
        cast: {
          t: { ...TB, x: -0.55, z: -0.35, yaw: 0.6, do: 'kneel', gaze: [0.6, 1.7, 1.4] },
        },
        build(s) {
          still(s);
          s.d = drum(s, 0.2, 0, 0.35, -0.12);
          s.d.rotation.x = -0.25;
          s.sfx('hollow', 0.4);
        },
        on: [[0.45, (s) => s.gaze('t', [0.2, 0.2, 0.4])]],
        cam: cam([0.35, 0.5, 2.7], [0.28, 0.52, 2.35], [-0.12, 0.72, 0], 34, [-0.12, 0.75, 0], 0.7),
      },
      {
        // he goes, with the saddle on his shoulder; and what goes with him has three heads
        at: 0.64,
        ...WASTE(),
        cast: {
          z: {
            ...Z,
            x: 0.3,
            z: 0.4,
            yaw: AWAY,
            do: 'walk',
            talks: true,
            without: /^(drum|hoof|blade)$/,
            path: {
              p: [
                [0.35, 0.3],
                [0.1, -2.3],
              ],
            },
          },
          t: { ...TB, x: -1.15, z: 1.7, yaw: AWAY - 0.45, do: 'kneel', gaze: 'z' },
        },
        build(s) {
          still(s);
          s.sfx('hush', 0.5);
          s.give('z', 'chest', saddle(s, 0, 0, 0, 0, 0.8), [-0.27, 0.3, -0.02], [0, 0, 0.25]);
        },
        run: (s) =>
          ask(s, { shade: { to: 0.1, n: span(s.u, 0.25, 0.7), arms: 0.8 * span(s.u, 0.35, 0.9), a: 1, k: 1.5 + 0.9 * s.u, wide: 1.15 } }),
        cam: cam([-0.1, 0.62, 4.9], [-0.1, 0.8, 5.3], [0.05, 1.0, -0.8], 34, [0.05, 1.05, -0.6], 1.2),
        out: ['#050207', 0.18],
      },
    ],
  };
}
export function zairanMeets() {
  return { mirror: undefined };
}
