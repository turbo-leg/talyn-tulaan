// The pictures for Zairan: the night with the saddle (from both sides), his own story, and how he meets each of the others.
// Told in the cuts of js/cine.js; js/scenes.js hands over its tools. He never moves if he can help it. What moves is his shadow,
// the hole in his drum, or somebody else.
import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Group,
  Mesh,
  MeshLambertMaterial,
  PlaneGeometry,
  Quaternion,
  Shape,
  ShapeGeometry,
  Vector2,
  Vector3,
} from 'three';
import { MAKE, ease, span } from './cine.js';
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
const into = (d0, d1, m = 1, k0 = 'z') => {
  const n = V();
  return {
    p: (k, o, s) => (
      s.a[k0].at('drumN', n),
      s.a[k0].at('drum', o),
      n.sub(o).normalize(),
      o.addScaledVector(n, d0 + (d1 - d0) * k),
      (o.x *= m),
      o
    ),
    t: (k, o, s) => (s.a[k0].at('drum', o), (o.y -= 0.02), (o.x *= m), o),
    ease: 'lin',
    fov: 30,
    w: 0.24,
  };
};
/** the saddle on his shoulder */
const pack = (s, k) => s.give(k, 'chest', saddle(s, 0, 0, 0, 0, 0.92), [-0.26, 0.2, 0], [0, PI / 2, 0]);
/** wood for a small fire */
const logs = (s, x, z) => {
  for (let i = 0; i < 5; i++) {
    const m = new Mesh(new BoxGeometry(0.4, 0.05, 0.05), new MeshLambertMaterial({ color: i % 2 ? '#2a1a16' : '#3c241a' }));
    s.add(m, x, 0.04 + 0.012 * i, z, i * 1.26);
    m.rotation.z = 0.12;
  }
};
/** what something with three claws and a great weight leaves in the grass, n of them, one after the other */
const prints = (s, n, k = 1) => {
  const shape = (e) => {
    const p = [],
      toes = [-0.62, 0, 0.62];
    // round the heel, then out along each claw and back
    for (let i = 0; i <= 14; i++) {
      const a = 0.25 + (i / 14) * (PI - 0.5);
      p.push([Math.cos(a) * (0.24 + e), -Math.sin(a) * (0.27 + e) - 0.05]);
    }
    for (const t of toes) {
      const c = Math.cos(t),
        n = Math.sin(t),
        L = 0.62 + e * 1.4,
        w = 0.085 + e;
      for (const [u, v] of [
        [-w, 0.12],
        [-w * 1.05, 0.3],
        [-w * 0.45, L * 0.78],
        [0.02, L],
        [w * 0.6, L * 0.74],
        [w * 1.1, 0.3],
        [w, 0.12],
      ])
        p.push([u * c + v * n, v * c - u * n]);
    }
    return new ShapeGeometry(new Shape(p.map(([a, b]) => new Vector2(a, b)))).rotateX(-PI / 2);
  };
  const L = [
    ['#a08a5c', 0.05, 0.014],
    ['#4a3d29', 0.012, 0.018],
    ['#2a211a', -0.03, 0.022],
  ].map(([c, e, y]) => [new MeshLambertMaterial({ color: c, side: 2 }), shape(e), y]);
  for (let i = 0; i < n; i++)
    for (const [m, g, y] of L)
      s.add(
        new Mesh(g, m),
        (n > 1 ? (i % 2 ? 0.55 : -0.45) + i * 0.16 : 0) * k,
        y,
        n > 1 ? 2.3 - i * 2.1 : 0.1,
        (i % 2 ? -0.12 : 0.1) - 0.05,
        k,
      );
};
/** one of his feathers */
const plume = (s, x, y, z, ry) => {
  const q = new PlaneGeometry(0.13, 0.5, 4, 10).rotateX(-PI / 2),
    p = q.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = p.getZ(i) / 0.5 + 0.5;
    p.setX(i, p.getX(i) * Math.sin(PI * Math.min(1, 0.12 + u * 0.88)) ** 0.6 + 0.03 * Math.sin(u * 2.6));
    p.setY(i, 0.05 * u * u - Math.abs(p.getX(i)) * 0.35);
  }
  q.computeVertexNormals();
  const m = new Mesh(q, new MeshLambertMaterial({ color: '#17121c', side: 2 }));
  m.castShadow = true;
  return s.add(m, x, y, z, ry);
};
/** an arrow on the string of k: returns what keeps it there */
const nock = (s, k) => {
  const r = s.prop('arrow', 0, 0, 1),
    a = V(),
    b = V(),
    z = V(0, 0, 1);
  return () => {
    s.a[k].at('handR', a);
    s.a[k].at('handL', b).sub(a).normalize();
    r.quaternion.setFromUnitVectors(z, b);
    r.position.copy(a).addScaledVector(b, 0.42);
  };
};
/** both hands open, waiting for something to take */
const hands = () => ({
    aL: [-62, 0, -26],
    fL: [0, -14, 0],
    hL: [-18, 0, 0],
    aR: [-62, 0, 26],
    fR: [0, 14, 0],
    hR: [-18, 0, 0],
    sp: [5, 0, 0],
  }),
  /** his right wrist, held out to whoever wants it */
  gives = () => ({ aR: [-74, 0, 36], fR: [0, 12, 0], hR: [0, 0, 0] });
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
        cam: cam([-0.75, 0.62, 2.0], [-0.6, 0.62, 1.7], [0.02, 0.92, 0], 34, [0.16, 0.98, 0.05], 0.6),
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
        cam: cam([0.55, 0.5, 5.0], [0.45, 0.52, 4.6], [0.05, 1.08, -0.2], 34, [-0.15, 1.0, -0.2], 1.4),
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
        cam: cam([0.35, 1.0, 2.3], [0.3, 1.02, 1.95], [0.02, 1.19, 0.05], 30, 't', 0.38),
      },
      {
        // and then she shows him
        at: 0.6,
        ...WASTE(FACED),
        cast: {
          z: { ...Z, x: 0, z: 0, yaw: 1.15, do: 'lose', tt: 180 },
          t: { ...TB, x: -0.14, z: 0.86, yaw: 2.05, do: 'kneel', gaze: [0.35, 0.93, 0.5], talks: true },
        },
        build(s) {
          still(s);
          s.palm = touch('R', (o) => {
            const d = s.a.z.at('drum', V()),
              n = s.a.z.at('drumN', V()).sub(d).normalize();
            o.copy(d).addScaledVector(n, 0.06);
          });
          s.a.z.kit.stir = 1;
        },
        on: [
          [0.08, (s) => s.over('t', s.palm)],
          [0.4, (s) => s.sfx('hush', 0.7)],
        ],
        cam: cam([0.75, 1.12, 2.8], [0.68, 1.08, 2.4], [0.16, 0.92, 0.4], 32, [0.12, 0.95, 0.45], 0.5),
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
          s.d.rotation.x = -1.2;
          s.d.position.y = 0.16;
          s.c = coat(s, 0, 0.12, 0, 0.27);
          for (const [q, d] of [
            ['L', 1],
            ['R', -1],
          ]) {
            const f = touch(q, (o) => {
              const k = span(s.u, 0.16, 0.66);
              o.set(d * 0.24, 0.95 - 0.66 * k, -0.3 + 0.16 * k);
            });
            s.over('t', f, 1, 1);
          }
          s.sfx('silk', 0.5);
        },
        run(s) {
          s.c.set(span(s.u, 0.16, 0.7), 0.09 * span(s.u, 0.8, 0.83) * (1 - span(s.u, 0.85, 0.95)));
        },
        on: [[0.8, (s) => s.sfx('hollow', 0.5)]],
        cam: cam([0.75, 1.7, 3.3], [0.6, 1.6, 2.95], [0, 0.72, -0.2], 36, [0, 0.7, -0.2], 0.8),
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
        cam: cam([0.35, 0.7, 5.0], [0.3, 0.72, 4.7], [0.05, 1.0, -0.2], 34, [0.15, 1.02, -0.2], 1.6),
      },
    ],
    // You told me that I was a door. You never told me that a door can close. (She is not angry. That is worse.)
    saga_8y_1: () => [
      {
        ...WASTE(FACED),
        cast: { t: { ...T, x: 0, z: 0, yaw: 0.35, do: 'stand', gaze: [1.3, 0.95, 1.6], talks: true, mood: null } },
        build: (s) => (still(s), s.sfx('wind', 0.2)),
        cam: cam([0.45, 1.3, 2.7], [0.36, 1.36, 2.1], [0, 1.5, 0], 30, 't', 0.38),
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
          s.cover = () => ({ aL: [-38, 0, -22], fL: [0, -64, 0] });
          s.over('t', s.cover, 1, 1);
        },
        on: [
          [0.35, (s) => (s.over('t', s.lay), s.gaze('t', [0.3, 0.95, 0.8]))],
          [0.55, (s) => s.sfx('drum', 0.35)],
          [0.78, (s) => s.gaze('t', [0.5, 1.2, 2.2])],
        ],
        cam: cam([0.3, 1.15, 2.7], [0.25, 1.18, 2.35], [0.02, 1.34, 0], 34, [0.02, 1.34, 0.1], 0.55),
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
        cam: cam([-0.2, 0.7, 4.2], [-0.1, 0.72, 3.7], [0, 0.82, 0], 34, [0, 0.88, 0], 1.3),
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
          pack(s, 'z');
        },
        run: (s) =>
          ask(s, { shade: { to: 0.1, n: span(s.u, 0.25, 0.7), arms: 0.8 * span(s.u, 0.35, 0.9), a: 1, k: 1.5 + 0.9 * s.u, wide: 1.15 } }),
        cam: cam([-0.1, 0.62, 4.9], [-0.1, 0.8, 5.3], [0.05, 1.0, -0.8], 34, [-0.4, 1.05, -0.4], 1.6),
        out: ['#050207', 0.18],
      },
    ],

    // ---- He was Tselmeg’s teacher. He told her that she was a door. Then he opened his own, all the way, and never closed it.
    // He does not want to kill the Mangas, or to sing it to sleep. He wants to ride it.
    story_zairan: () => [
      {
        set: 'khuvsgul',
        hide: 'all',
        in: ['#0d0710', 0.2],
        look: {
          ...NIGHT,
          key: ['#8fa6e8', 1.1],
          hemi: ['#3d4f8c', '#1a1430', 0.95],
          lamp: 3.4,
          lampAt: [0, 0.4, 0.15],
          reach: 6,
          speed: 0.4,
        },
        cast: {
          me: SITS({ x: 0.92, z: -0.15, yaw: -1.0, do: 'sit_talk', rate: 0.6, gaze: 't' }),
          t: { ...T, x: -0.92, z: -0.05, yaw: 1.0, do: 'sit', gaze: 'me', without: /^(bone)$/ },
        },
        build(s) {
          s.wind = 0;
          logs(s, 0, 0.1);
          s.sfx('fire', 0.25);
        },
        run: (s) => (
          s.fire(0, 0.12, 0.1, 0.8),
          rnd() < 0.15 && s.spark(0, 0.4, 0.1, { vy: 0.012, vx: (rnd() - 0.5) * 0.01, s: 0.025, gc: 0.6, b: 0.2 })
        ),
        cam: cam([-0.15, 0.75, 4.6], [0.05, 0.75, 4.1], [0, 0.72, 0], 34, [0, 0.75, 0], 1.35),
      },
      {
        // all the way
        at: 0.29,
        set: 'khuvsgul',
        hide: 'all',
        look: { ...NIGHT, aurora: 0, key: ['#a8b4ff', 1.5], hemi: ['#3a3f78', '#140e24', 0.85], off: [2.6, 4, 4.5], speed: 0.1 },
        cast: { me: { ...Z, x: 0, z: 0, yaw: 0.12, do: 'win2', tt: 14, rate: 0.55 } },
        build: (s) => ((s.wind = 0), s.sfx('hush', 0.8)),
        run(s) {
          if (s.a.me.tt > 62) s.a.me.rate = 0.0001;
          if (s.a.me.tt > 38 && !s.hit) ((s.hit = 1), s.sfx('opens', 1), s.shake(0.05));
          ask(
            s,
            {
              eye: s.a.me.tt > 38 ? 1 : 0,
              wall: { y: 1.95, z: -1.8, k: 0.84, n: 1, arms: span(s.u, 0.5, 0.95), a: 0.95 * span(s.u, 0.36, 0.7) },
              shade: 0,
            },
            'me',
          );
        },
        cam: cam(
          [0.35, 0.38, 3.9],
          [0.3, 0.4, 5.7],
          [
            [0, 1.45, 0],
            [0, 1.75, 0],
          ],
          38,
          [0, 1.6, 0],
          0.95,
        ),
      },
      {
        // neither a sword nor a song
        at: 0.54,
        ...WASTE(FACED),
        cast: { me: SITS({ x: 0, z: 0, yaw: 0.25, gaze: [0.3, 0.45, 0.8] }) },
        build(s) {
          still(s);
          lap(s, 'me');
          s.sfx('strips', 0.4);
        },
        on: [[0.72, (s) => s.gaze('me', [0.6, 1.7, 2.4])]],
        cam: cam([-0.5, 0.95, 2.6], [-0.35, 0.92, 2.2], [0.02, 0.6, 0.1], 32, [0.02, 0.66, 0.1], 0.6),
      },
      {
        at: 0.79,
        ...WASTE({ ...EDGE, sun: [0.06, 0.16, '#ffd08a', 0.17], reach: 10 }),
        cast: {
          m: { id: 'mangas', as: 'dark', dark: '#170810', x: 0.95, z: -5.2, yaw: -0.05, do: 'stand', size: 1.95, talks: false },
          me: { ...Z, x: -0.75, z: -0.6, yaw: AWAY - 0.35, do: 'stand', tt: 30 },
        },
        build(s) {
          still(s);
          pack(s, 'me');
          s.sfx('wrong', 0.8);
        },
        cam: cam(
          [-0.35, 0.35, 5.6],
          [-0.3, 0.3, 5.0],
          [
            [0.1, 1.5, -2],
            [0.1, 1.75, -2],
          ],
          38,
          [0.05, 1.6, -1.5],
          1.35,
        ),
        out: ['#050207', 0.16],
      },
    ],
    // Zairan rides out over the steppe by night. In the morning the herders find the tracks of something enormous, and no tracks of a man.
    end_zairan: () => [
      {
        set: 'orkhon',
        hide: 'all',
        in: ['#0d0710', 0.15],
        look: { ...NIGHT, aurora: 0, sun: [-0.02, 0.17, '#dfeaff', 0.15], tufts: 1, speed: 0.5, off: [1, 4, -6], reach: 9 },
        cast: {
          m: {
            id: 'mangas',
            as: 'dark',
            dark: '#080a18',
            yaw: R,
            do: 'walk',
            size: 1.55,
            talks: false,
            path: {
              p: [
                [-2.3, -2.4],
                [1.5, -2.4],
              ],
              clip: 26,
              show: 'walkF',
            },
          },
          me: { ...Z, as: 'dark', dark: '#080a18', do: 'sit', tt: 40, rate: 0.3 },
        },
        build(s) {
          s.wind = 0.3;
          s.sad = saddle(s, 0, 0, 0, R, 1.35);
          s.sad.traverse((o) => o.material?.color?.set('#080a18'));
          s.sfx('wind', 0.5);
        },
        run(s) {
          const m = s.a.m,
            c = m.at('chest', _z),
            f = Math.floor(m.gone / 0.95);
          Object.assign(s.a.me, { px: c.x - 0.36, py: c.y + 0.62, pz: c.z, yaw: R, turn: 0 });
          s.sad.position.set(c.x - 0.34, c.y + 0.6, c.z);
          if (f !== s.f) (s.sfx('step_heavy', 0.7), s.shake(0.04));
          s.f = f;
        },
        cam: cam(
          [-0.6, 0.45, 6.6],
          [0.0, 0.45, 6.2],
          [
            [-0.9, 2.1, -2.4],
            [0.2, 2.1, -2.4],
          ],
          40,
          [-0.2, 2.1, -2.4],
          1.9,
          { far: 11 },
        ),
      },
      {
        // in the morning
        at: 0.42,
        set: 'orkhon',
        hide: ['falcon', 'ger', 'tug_white'],
        look: { ...DAWN, reach: 9, speed: 0.4 },
        build(s) {
          s.wind = 0.2;
          prints(s, 7, 1.35);
          s.prop('fan1', 1.55, -0.9, 1, -0.9);
          s.prop('fan3', 2.25, -1.5, 1, -1.1);
          s.prop('pony', 3.5, -2.6, 1, -1.2);
          s.sfx('wind', 0.35);
        },
        cam: cam(
          [0.0, 0.7, 4.6],
          [0.1, 2.9, 5.6],
          [
            [0.1, 0.5, -1],
            [0.3, 0.35, -3],
          ],
          38,
          [0.5, 0.7, -1.5],
          1.5,
          { ease: 'io' },
        ),
      },
      {
        // there is only one thing in them that came from somebody
        at: 0.78,
        set: 'orkhon',
        hide: 'all',
        look: { ...DAWN, speed: 0.2, tufts: 0 },
        build(s) {
          s.wind = 0;
          prints(s, 1, 1.15);
          s.q = plume(s, 0.52, 0.05, 0.35, 0.9);
        },
        run: (s) => (s.q.rotation.x = 0.18 + 0.05 * Math.sin(s.t * 3)),
        cam: cam([0.5, 1.15, 2.3], [0.35, 0.95, 1.85], [0.1, -0.08, 0.05], 36, [0.1, 0.05, 0.1], 0.75),
        out: ['#0d0710', 0.2],
      },
    ],
  };
}

// ================================================================= how he meets each of them, and what they say
/** Written with him on the right and the other one on the left (against the Mangas he is on the left); flip() turns it round.
 *  The light goes out of the day a little, the grass stands still, and in every one of these it is not he who moves */
export function zairanMeets({ AWAY, R, L, HEAD, door, held, DIM }) {
  const Z = { id: 'zairan', talks: false },
    /** by day a lid of cloud lies over the place; by night there is only a little less light. The key comes low from the front:
     *  nobody would see anything under that fringe otherwise */
    NIGHTFALL = { ...DIM, key: ['#b9a8d4', 1.25], off: [-2.2, 3.4, 7] },
    LID = {
      ...NIGHTFALL,
      sky: ['#39434f', '#6d7780', '#a9a596'],
      sun: [-0.45, 0.42, '#a9a596', 0.001],
      cloud: ['#4c555f', 0.95],
      key: ['#cfc4c0', 1.5],
      hemi: ['#7f8692', '#33303c', 1.05],
      fog: ['#9b988e', 14, 80],
      mt: '#97999c',
      wx: 0,
    },
    lit = (x) => (/naadam|orkhon|altai/.test(x.stage) ? LID : NIGHTFALL),
    at = (x, o) => ({ set: x.stage, hide: ['falcon', 'fans', 'pony'], look: lit(x), ...o }),
    still = (s) => {
      s.stage.speed = 0.06;
      s.wind = 0;
      for (const a of Object.values(s.a)) a.bl = 1e4;
    },
    /** him, from below, straight on. way is where the other one is */
    low = (x, o = {}, more = {}) =>
      at(x, {
        cast: { z: { ...Z, x: 0, z: 0, yaw: -0.4, do: 'stand', tt: 30, rate: 0.35, gaze: [-1.7, 1.62, 1.9], talks: true, ...o } },
        build: still,
        cam: cam([-0.48, 0.95, 2.8], [-0.4, 0.98, 2.45], [0, 1.5, 0], 34, [0, 1.5, 0], 0.5),
        ...more,
      }),
    /** Nomin draws with her chest to the right of the picture. When she stands on the other side, she aims nearly at us instead of showing her back */
    aims = (m, yaw, y) => (m > 0 ? { yaw, gaze: [2.6, y, 2.6] } : { yaw: 0.25, gaze: [1.0, y, 3] }),
    face = (id, x, way, o = {}) => ({ ...held(id, x, way, { a: { talks: true, mood: null, ...o } }), look: lit(x) });
  return {
    // There was somebody standing behind Khüder. Zairan bowed to him first.
    'khuder-zairan': {
      d: (x, m) => {
        const K = (behind) =>
          at(x, {
            cast: {
              o: { id: 'khuder', x: 0, z: 0, yaw: 0.4, do: 'stand', gaze: [2, 1.6, 2.2], talks: false },
              ...(behind
                ? {
                    b: {
                      id: 'khuder',
                      as: 'dark',
                      dark: '#06050b',
                      x: -0.5,
                      z: -0.62,
                      yaw: 0.4,
                      do: 'stand',
                      over: nod,
                      size: 1.13,
                      talks: false,
                    },
                  }
                : {}),
            },
            build: (s) => (still(s), behind && s.sfx('wrong', 0.8)),
            cam: cam([0.72, 0.42, 3.5], [0.66, 0.44, 3.3], [-0.05, 1.28, 0], 36, [-0.08, 1.4, 0], 0.85),
          });
        return flip(m, [
          K(0),
          {
            // not to him. Past him
            ...low(x, { yaw: -0.3, gaze: [-0.9, 1.75, 3], talks: false }),
            at: 0.36,
            on: [[0.3, (s) => (s.gaze('z', null), s.over('z', bow), s.sfx('strips', 0.6))]],
            cam: cam([-0.5, 0.55, 3.5], [-0.45, 0.57, 3.3], [0, 1.27, 0], 36, [0, 1.27, 0], 0.7),
          },
          { ...K(1), at: 0.74 },
        ]);
      },
      // Look at me, old man. Not past me.
      khuder: (x, m) =>
        flip(m, [
          at(x, {
            cast: {
              o: { id: 'khuder', x: -0.55, z: -0.35, yaw: 0.6, do: 'stand', gaze: 'z', talks: true },
              z: { ...Z, x: 0.8, z: 0.85, yaw: AWAY + 0.75, do: 'stand', tt: 30, rate: 0.3, gaze: [-1.9, 1.75, -1.6] },
            },
            build: still,
            cam: cam([0.9, 1.0, 4.5], [0.72, 1.02, 4.1], [-0.15, 1.38, 0], 34, [-0.3, 1.45, -0.2], 0.75),
          }),
          { ...low(x, { yaw: -0.25, gaze: [-1.0, 1.95, 1.4], talks: false }), at: 0.62 },
        ]),
      // He says that you were gentle. He says that it did not help.
      zairan: (x, m) =>
        flip(m, [
          low(x, { yaw: -0.55, gaze: null, over: EAR }),
          at(x, {
            at: 0.52,
            cast: {
              o: { id: 'khuder', x: 0, z: 0, yaw: 0.25, do: 'stand', gaze: [0.9, 1.35, 1.6], mood: 'rest', talks: false },
              b: {
                id: 'khuder',
                as: 'dark',
                dark: '#06050b',
                x: -0.36,
                z: -0.55,
                yaw: 0.3,
                do: 'stand',
                over: nod,
                size: 1.14,
                talks: false,
              },
            },
            build: (s) => (still(s), s.sfx('hush', 0.7)),
            cam: cam([0.25, 1.5, 2.1], [0.2, 1.52, 1.85], [-0.06, 1.64, 0], 30, 'o', 0.42),
          }),
        ]),
    },
    // She looked for his eyes. There was nothing to aim at.
    'nomin-zairan': {
      d: (x, m) =>
        flip(m, [
          at(x, {
            cast: { o: { id: 'nomin', x: 0, z: 0, ...aims(m, 1.05, 1.6), do: 's1', tt: 14, rate: 0.0001, talks: false } },
            build: (s) => (still(s), s.sfx('bow_draw', 0.7), (s.nock = nock(s, 'o'))),
            run: (s) => s.nock(),
            cam: cam([0.95, 1.2, 2.3], [0.82, 1.3, 1.9], [0.1, 1.46, 0], 32, 'o', 0.48),
          }),
          at(x, {
            at: 0.52,
            cast: { z: { ...Z, x: 0, z: 0, yaw: -0.1, do: 'stand', tt: 30, rate: 0.2, gaze: 'cam' } },
            build: (s) => (still(s), s.sfx('hush', 0.8)),
            cam: cam([-0.12, 1.5, 1.45], [-0.08, 1.54, 1.05], [0, 1.7, 0.05], 30, [0, 1.69, 0.05], 0.24),
          }),
        ]),
      // I do not need your eyes. I need your throat.
      nomin: (x, m) =>
        flip(m, [
          at(x, {
            cast: { o: { id: 'nomin', x: 0, z: 0, ...aims(m, 0.9, 1.75), do: 's1', tt: 14, rate: 0.0001, talks: true } },
            build: (s) => (still(s), (s.nock = nock(s, 'o'))),
            run: (s) => s.nock(),
            on: [[0.55, (s) => s.gaze('o', [2.6 * m, 1.25, 2.6])]],
            cam: cam([0.9, 1.2, 2.3], [0.8, 1.24, 1.95], [0.12, 1.46, 0.05], 32, 'o', 0.45),
          }),
          at(x, {
            // he makes it easier for her
            at: 0.6,
            cast: { z: { ...Z, x: 0, z: 0, yaw: -0.35, do: 'stand', tt: 30, rate: 0.2 } },
            build: still,
            on: [[0.2, (s) => s.over('z', (s.chin = () => ({ hd: [-20, 0, 6], nk: [-12, 0, 0] })))]],
            cam: cam([-0.45, 1.2, 1.7], [-0.38, 1.22, 1.45], [0, 1.56, 0], 32, [0, 1.56, 0.05], 0.34),
          }),
        ]),
      // Shoot, my girl. It will come out behind you.
      zairan: (x, m) =>
        flip(m, [
          low(x),
          at(x, {
            at: 0.48,
            cast: { o: { id: 'nomin', x: 0, z: 0, ...aims(m, 0.75, 1.6), do: 's1', tt: 14, rate: 0.0001, talks: false } },
            build(s) {
              still(s);
              s.nock = nock(s, 'o');
              s.hole = DARK.hole(s.g);
              s.hole.visible = true;
              s.hole.position.set(-0.74 * m, 1.8, -0.55);
              s.hole.rotation.y = 0.5 * m;
              s.r = s.prop('arrow', 0, 0, 1);
              s.sfx('hollow', 0.8);
            },
            run(s) {
              s.nock();
              const k = span(s.u, 0.0, 0.3),
                u = s.hole.material.uniforms;
              u.k.value = k;
              u.w.value = 0.6;
              u.t.value = s.life;
              s.hole.scale.setScalar(1.05);
              // its head, and then a hand's breadth of the shaft. It stops there
              const a = _p.set(-0.74 * m, 1.8, -0.55),
                b = _h
                  .set(-0.02 * m, 1.6, -0.02)
                  .sub(a)
                  .normalize();
              s.r.quaternion.setFromUnitVectors(_t.set(0, 0, 1), b);
              s.r.position.copy(a).addScaledVector(b, -0.42 + 0.44 * span(s.u, 0.34, 0.6));
              s.r.visible = s.u > 0.34;
            },
            cam: cam([0.35, 1.35, 2.7], [0.28, 1.4, 2.35], [-0.2, 1.6, 0], 34, [-0.2, 1.58, -0.1], 0.66),
          }),
        ]),
    },
    // A guard, and an open door. One of them had to go.
    'tomor-zairan': {
      d: (x, m) =>
        flip(m, [
          at(x, {
            cast: {
              o: { id: 'tomor', x: -0.85, z: 1.5, yaw: AWAY - 0.5, do: 'idle', tt: 30, rate: 0.3, gaze: 'z', talks: false },
              z: { ...Z, x: 0.55, z: -2.2, yaw: -0.35, do: 'stand', tt: 30, rate: 0.3, gaze: 'o' },
            },
            build: still,
            cam: cam([0.3, 0.6, 5.7], [0.22, 0.62, 5.3], [0, 1.25, -0.5], 34, [0, 1.2, -0.8], 1.5),
          }),
          at(x, {
            at: 0.56,
            cast: { z: { ...Z, x: 0, z: 0, yaw: 0, do: 'stand', tt: 30, rate: 0.0001 } },
            build: (s) => (still(s), s.sfx('hollow', 0.6)),
            run: (s) => ask(s, { eye: 0 }),
            cam: into(1.5, 0.85, m),
          }),
        ]),
      // This is as far as you come.
      tomor: (x, m) =>
        flip(m, [
          at(x, {
            cast: { o: { id: 'tomor', x: 0, z: 0, yaw: 0.65, do: 'idle', tt: 30, rate: 0.3, gaze: [2.2, 1.66, 1.8], talks: true } },
            build: (s) => (still(s), s.sfx('sheath', 0.6)),
            cam: cam([0.8, 0.5, 3.1], [0.7, 0.52, 2.8], [0.05, 1.3, 0], 36, [0.05, 1.38, 0], 0.72),
          }),
        ]),
      // You are guarding a door with no wall round it.
      zairan: (x, m) =>
        flip(m, [
          low(x),
          at(x, {
            at: 0.42,
            cast: {
              o: { id: 'tomor', x: -1.15, z: 0.35, yaw: 0.7, do: 'idle', tt: 30, rate: 0.3, gaze: [2.2, 1.6, 1.9], talks: false },
              // round the side, where nobody stopped him
              z: { ...Z, x: 1.25, z: -1.15, yaw: -0.5, do: 'stand', tt: 30, rate: 0.3, gaze: 'o', talks: true },
            },
            build(s) {
              still(s);
              door(s, { z: -0.7, sky: '#050308', ground: '#0a0509' });
            },
            cam: cam([1.2, 0.75, 5.0], [0.1, 0.72, 5.0], [0.05, 1.02, -0.4], 36, [0.05, 1.1, -0.4], 1.95, { far: 13 }),
          }),
        ]),
    },
    // He had taught her to listen. He had not taught her to stop.
    'tselmeg-zairan': {
      d: (x, m) =>
        flip(m, [
          at(x, {
            cast: {
              o: { id: 'tselmeg', x: -0.78, z: 0, yaw: -0.35, do: 'stand', over: 'listen', mood: 'blink', talks: false },
              z: { ...Z, x: 0.78, z: 0, yaw: 0.35, do: 'stand', tt: 30, rate: 0.2, over: EAR },
            },
            build: (s) => (still(s), s.sfx('drum', 0.4)),
            on: [[0.5, (s) => s.sfx('hollow', 0.5)]],
            cam: cam([0, 0.75, 4.2], [0, 0.78, 3.8], [0, 1.25, 0], 34, [0, 1.3, 0], 1.4),
          }),
          // she has stopped
          { ...face('tselmeg', x, 1, { talks: false, mood: 'rest' }), at: 0.6 },
        ]),
      // Close it, teacher. While you still can.
      tselmeg: (x, m) =>
        flip(m, [
          at(x, {
            cast: {
              o: { id: 'tselmeg', x: -0.5, z: -0.4, yaw: 0.6, do: 'stand', gaze: 'z', talks: true },
              z: { ...Z, x: 0.85, z: 0.85, yaw: AWAY + 0.75, do: 'stand', tt: 30, rate: 0.3 },
            },
            build: still,
            cam: cam([0.85, 1.0, 4.4], [0.65, 1.02, 3.9], [-0.1, 1.38, 0], 34, [-0.25, 1.4, -0.2], 0.75),
          }),
        ]),
      // Nobody is standing at it any more. Come in and see.
      zairan: (x, m) =>
        flip(m, [
          low(x),
          at(x, {
            at: 0.5,
            cast: { z: { ...Z, x: 0, z: 0, yaw: 0, do: 'stand', tt: 30, rate: 0.0001, talks: true } },
            build: (s) => (still(s), s.sfx('hush', 0.8), (s.a.z.kit.stir = 2)),
            run: (s) => ask(s, { eye: 0 }),
            cam: { ...into(1.3, 0.24, m), ease: 'push', w: 0.12 },
            out: ['#050207', 0.2],
          }),
        ]),
    },
    // That mare is not afraid of the dark. She was afraid of him.
    'salkhi-zairan': {
      d: (x, m) =>
        flip(m, [
          at(x, {
            cast: { o: { id: 'salkhi', x: 0, z: 0, yaw: R - 0.5, do: 'idle', talks: false } },
            build: still,
            on: [[0.62, (s) => (s.act('o', 'walkB'), s.sfx('hoof', 0.8))]],
            cam: cam([1.3, 0.7, 4.0], [1.15, 0.75, 3.7], [0.35, 1.3, 0], 36, [0.4, 1.45, 0], 1.0),
          }),
          at(x, {
            at: 0.54,
            cast: { z: { ...Z, x: 0, z: -1.2, yaw: -0.2, do: 'stand', tt: 30, rate: 0.2, gaze: [-0.6, 1.6, 4] } },
            build: (s) => (still(s), s.sfx('hush', 0.7), ask(s, { shade: { to: -0.35 * m, n: 1, arms: 0.8, a: 1, k: 1.7, wide: 1.15 } })),
            cam: cam([-0.3, 1.25, 4.6], [-0.26, 1.2, 4.4], [-0.1, 0.68, -0.6], 34, [-0.1, 1.05, -0.8], 0.85),
          }),
        ]),
      // Do not look at him, Salkhi! Just run!
      boy: (x, m) =>
        flip(m, [
          at(x, {
            cast: { o: { id: 'salkhi', x: -0.6, z: -0.2, yaw: R - 0.4, do: 'win', tt: 4, rate: 1.0, talks: true } },
            build: (s) => ((s.stage.speed = 0.4), s.sfx('neigh', 1), s.shake(0.04)),
            cam: cam([1.0, 0.45, 4.2], [0.85, 0.5, 3.9], [-0.1, 1.6, 0], 38, [-0.1, 1.75, 0], 1.05, { hand: 0.8 }),
          }),
        ]),
      // She can see it. So will you, when you are tired enough.
      zairan: (x, m) =>
        flip(m, [
          low(x),
          at(x, {
            // and it can see her
            at: 0.4,
            cast: {
              z: { ...Z, x: 1.3, z: -0.75, yaw: L + 0.35, do: 'stand', tt: 30, rate: 0.2, gaze: 'o', talks: true },
              o: {
                id: 'salkhi',
                x: -1.75,
                z: 0.2,
                yaw: R - 0.15,
                do: 'walkB',
                rate: 0.5,
                talks: false,
                path: {
                  p: [
                    [-1.45, 0.15],
                    [-2.0, 0.25],
                  ],
                  back: 1,
                },
              },
            },
            build: (s) => (still(s), s.sfx('hoof', 0.7), s.sfx('wrong', 0.6)),
            run: (s) => ask(s, { shade: { to: (-PI / 2 + 0.42) * m, n: 1, arms: 0.7 + 0.3 * s.u, a: 1, k: 1.15 + 0.35 * s.u, wide: 1.2 } }),
            cam: cam([0.1, 1.95, 5.9], [0.0, 1.9, 5.5], [-0.15, 0.85, 0], 36, [-0.35, 0.95, 0], 2.75, { far: 14 }),
          }),
        ]),
    },
    // Her family had kept a thing in the ground. He had given it a house. (m is about her side, as in all of Süren’s pictures.)
    'suren-zairan': {
      d: (x, m) =>
        flip(-m, [
          at(x, {
            cast: { o: { id: 'suren', x: -0.1, z: 0, yaw: 0.45, do: 'stand', gaze: [0.4, 0.2, 1.2], talks: false } },
            build: (s) => (still(s), s.sfx('plant', 0.6)),
            cam: cam(
              [0.65, 0.35, 3.5],
              [0.6, 0.4, 3.2],
              [
                [-0.1, 0.75, 0],
                [-0.05, 1.3, 0],
              ],
              38,
              [-0.05, 1.2, 0],
              0.72,
            ),
          }),
          at(x, {
            // it is at home
            at: 0.55,
            cast: { z: { ...Z, x: 0, z: 0, yaw: 0, do: 'stand', tt: 30, rate: 0.0001 } },
            build: (s) => (still(s), s.sfx('opens', 0.6)),
            run: (s) => ask(s, { eye: 0.55 * span(s.u, 0.35, 0.5), look: s.u < 0.7 ? [0.8, -0.3] : [0, 0] }),
            cam: into(1.55, 1.1, -m),
          }),
        ]),
      // What is standing in you goes back into the ground.
      suren: (x, m) =>
        flip(-m, [
          at(x, {
            cast: { o: { id: 'suren', x: 0, z: 0, yaw: 0.6, do: 'idle', tt: 50, rate: 0.3, gaze: [2.0, 1.66, 1.8], talks: true } },
            build: still,
            cam: cam([0.7, 0.75, 2.8], [0.6, 0.8, 2.45], [0.03, 1.38, 0], 35, [0.03, 1.44, 0], 0.62),
          }),
          at(x, {
            at: 0.6,
            cast: { z: { ...Z, x: 0, z: 0, yaw: -0.3, do: 'stand', tt: 30, rate: 0.2, gaze: [-1.8, 1.6, 2.6] } },
            build: (s) => (still(s), s.sfx('hush', 0.7)),
            run: (s) => ask(s, { shade: 0, wall: { x: 0, y: 1.95, z: -1.5, k: 0.85, n: 1, arms: 0.75, a: 0.92 * span(s.u, 0.1, 0.45) } }),
            cam: cam([-0.35, 0.4, 4.4], [-0.3, 0.42, 4.1], [0, 1.5, 0], 38, [0, 1.6, 0], 0.95),
          }),
        ]),
      // Then dig, keeper. It goes down a long way.
      zairan: (x, m) =>
        flip(-m, [
          low(x),
          at(x, {
            at: 0.4,
            cast: {
              o: { id: 'suren', x: -1.35, z: -0.15, yaw: R - 0.3, do: 'stand', gaze: [0, 0, 0.1], talks: false },
              z: { ...Z, x: 1.35, z: -0.15, yaw: L + 0.3, do: 'stand', tt: 30, rate: 0.2, gaze: 'o', talks: true },
            },
            build(s) {
              still(s);
              s.hole = DARK.hole(s.g);
              s.hole.visible = true;
              s.hole.rotation.x = -PI / 2;
              s.hole.position.set(0, 0.03, 0.15);
              s.hole.scale.set(3.4, 2.6, 1);
              s.sfx('crack', 0.8);
            },
            run(s) {
              const u = s.hole.material.uniforms;
              u.k.value = 0.25 + 0.75 * span(s.u, 0, 0.4);
              u.w.value = 0.35;
              u.t.value = s.life;
              if (rnd() < 0.3)
                s.smoke((rnd() - 0.5) * 1.2, 0.05, 0.15, {
                  k: 4,
                  r: 0.05,
                  g: 0.02,
                  b: 0.04,
                  a: 0.3,
                  vy: 0.008,
                  s: 0.07,
                  gs: 0.002,
                  life: 50,
                });
            },
            cam: cam([0.15, 2.6, 5.6], [0.1, 2.9, 5.1], [0, 0.85, 0], 38, [0, 0.85, 0], 2.05, { far: 11 }),
          }),
        ]),
    },
    // He waited with open hands. Nothing came that a hand can hold.
    'erkhem-zairan': {
      d: (x, m) =>
        flip(m, [
          at(x, {
            cast: { o: { id: 'erkhem', x: 0, z: 0, yaw: 0.45, do: 'stand', over: hands, gaze: [1.6, 1.5, 2], talks: false } },
            build: (s) => (still(s), s.sfx('wind', 0.2)),
            run(s) {
              // it goes through his fingers
              for (const h of ['handL', 'handR']) {
                const p = s.a.o.at(h, _p);
                if (rnd() < 0.4)
                  s.smoke(p.x, p.y, p.z + 0.05, {
                    k: 4,
                    r: 0.05,
                    g: 0.03,
                    b: 0.06,
                    a: 0.4,
                    vx: -0.002 * m,
                    vy: -0.006,
                    s: 0.035,
                    gs: 0.0012,
                    life: 40,
                  });
              }
            },
            cam: cam([0.6, 0.75, 3.1], [0.5, 0.78, 2.8], [0.02, 1.3, 0], 36, [0.02, 1.36, 0], 0.72),
          }),
          at(x, {
            at: 0.56,
            cast: { z: { ...Z, x: 0, z: -0.6, yaw: -0.2, do: 'stand', tt: 30, rate: 0.2, gaze: [-0.6, 1.6, 4] } },
            build: (s) => (still(s), s.sfx('hush', 0.6)),
            cam: cam([-0.25, 0.4, 3.6], [-0.22, 0.42, 3.4], [0, 1.15, -0.4], 36, [0, 1.25, -0.4], 0.75),
          }),
        ]),
      // You have a wrist, like anybody.
      erkhem: (x, m) =>
        flip(m, [
          at(x, {
            cast: { o: { id: 'erkhem', x: 0, z: 0, yaw: 0.5, do: 'stand', gaze: [1.6, 0.95, 1.4], talks: true } },
            build: still,
            cam: cam([0.55, 1.2, 2.3], [0.46, 1.24, 2.0], [0, 1.5, 0], 32, 'o', 0.46),
          }),
          at(x, {
            at: 0.56,
            cast: { z: { ...Z, x: 0, z: 0, yaw: -0.5, do: 'stand', tt: 30, rate: 0.0001 } },
            build: still,
            cam: {
              p: (k, o, s) => (
                s.a.z.at('handR', o),
                o.set((o.x - 0.35) * 1, o.y + 0.02, o.z + 1.25 - 0.15 * k),
                (o.x = m > 0 ? o.x : -o.x - 0.7),
                o
              ),
              t: (k, o, s) => (s.a.z.at('handR', o), (o.y += 0.02), (o.x *= m), o),
              ease: 'lin',
              fov: 32,
              w: 0.32,
            },
          }),
        ]),
      // Take it. Then ask who is holding whom.
      zairan: (x, m) =>
        flip(m, [
          low(x, { over: gives }),
          at(x, {
            // he has taken it. And something that stands behind him has opened its arms
            at: 0.42,
            cast: {
              o: { id: 'erkhem', x: -0.52, z: 0, yaw: R - 0.45, do: 'stand', gaze: 'z', mood: 'rest', talks: false },
              z: { ...Z, x: 0.55, z: 0, yaw: L + 0.45, do: 'stand', tt: 30, rate: 0.2, gaze: 'o', over: gives, talks: true },
            },
            build(s) {
              still(s);
              s.over(
                'o',
                touch(m > 0 ? 'R' : 'L', (o) => s.a.z.at('handR', o).add(_z.set(-0.07 * m, 0.03, 0.03))),
                1,
                1,
              );
              s.sfx('caught', 0.8);
            },
            on: [
              [0.3, (s) => s.sfx('hush', 0.8)],
              [0.62, (s) => s.gaze('o', [-0.9 * m, 1.8, 0.6])],
            ],
            run: (s) =>
              ask(s, {
                shade: 0,
                wall: { x: -1.15 * m, y: 1.68, z: -1.2, k: 0.74, n: 1, arms: span(s.u, 0.25, 0.7), a: 0.94 * span(s.u, 0.16, 0.5) },
              }),
            cam: cam([0.1, 0.6, 5.2], [0.0, 0.62, 4.9], [-0.1, 1.5, 0], 36, [-0.05, 1.45, 0], 1.25),
          }),
        ]),
    },
    // Everybody else had come to end it. He had brought a saddle. (He is on the left here.)
    'zairan-mangas': {
      d: (x, m) => {
        const M = { id: 'mangas', tint: x.op === 'mangas' ? x.tint : undefined, talks: false };
        return flip(m, [
          at(x, {
            hide: ['falcon', 'fans', 'pony', 'tug_black'],
            cast: {
              o: { ...M, x: 0.35, z: -1.9, yaw: -0.2, do: 'idle', rate: 0.6, size: 1.6 },
              z: { ...Z, x: -0.75, z: 1.35, yaw: AWAY - 0.4, do: 'stand', tt: 30, rate: 0.2, gaze: 'o' },
            },
            build: (s) => (still(s), pack(s, 'z'), s.sfx('wrong', 0.6)),
            cam: cam([-0.35, 0.55, 5.0], [-0.25, 0.55, 4.6], [0, 1.45, -0.5], 36, [-0.1, 1.5, -0.4], 1.15),
          }),
          at(x, {
            at: 0.52,
            hide: ['falcon', 'fans', 'pony', 'tug_black'],
            cast: { z: { ...Z, x: 0, z: 0, yaw: 0.35, do: 'stand', tt: 30, rate: 0.2, gaze: [1.4, 1.9, 2.4] } },
            build: (s) => (still(s), pack(s, 'z')),
            cam: cam([0.55, 0.5, 3.2], [0.5, 0.52, 2.95], [-0.05, 1.3, 0], 36, [-0.05, 1.38, 0], 0.68),
          }),
        ]);
      },
      // Bow your heads. All three.
      zairan: (x, m) =>
        flip(m, [
          at(x, {
            hide: ['falcon', 'fans', 'pony', 'tug_black'],
            cast: { z: { ...Z, x: 0, z: 0, yaw: 0.4, do: 'stand', tt: 30, rate: 0.2, gaze: [1.5, 2.0, 2.2], talks: true } },
            build: (s) => (still(s), pack(s, 'z')),
            cam: cam([0.5, 1.1, 2.3], [0.42, 1.14, 2.0], [0, 1.52, 0], 33, [0, 1.55, 0], 0.46),
          }),
          at(x, {
            // it has not been spoken to like that before
            at: 0.56,
            hide: ['falcon', 'fans', 'pony', 'tug_black'],
            cast: {
              o: {
                id: 'mangas',
                tint: x.op === 'mangas' ? x.tint : undefined,
                x: 0,
                z: 0,
                yaw: -0.1,
                do: 'idle',
                rate: 0.15,
                talks: false,
              },
            },
            build: still,
            cam: cam([-0.3, 1.1, 3.0], [-0.27, 1.1, 2.8], [0, 1.72, 0], 36, [0, 1.75, 0], 0.72),
          }),
        ]),
      // You are empty. We shall fit.
      mangas: (x, m) =>
        flip(m, [
          at(x, {
            hide: ['falcon', 'fans', 'pony', 'tug_black'],
            cast: { o: { id: 'mangas', tint: x.op === 'mangas' ? x.tint : undefined, x: 0, z: 0, yaw: -0.3, do: 'idle', talks: true } },
            build: still,
            cam: { ...HEAD('o', 0, -0.5, 1.9), fov: [34, 28], ease: 'push', hand: 0.5, w: 0.45 },
          }),
          at(x, {
            // it has already moved in
            at: 0.5,
            cast: { z: { ...Z, x: 0, z: 0, yaw: 0, do: 'stand', tt: 30, rate: 0.0001 } },
            build: (s) => (still(s), s.sfx('opens', 0.9)),
            run: (s) => ask(s, { eye: s.u > 0.3 ? 1 : 0, look: [0, 0] }),
            cam: into(1.3, 0.75, m),
          }),
        ]),
    },
    // So you are what was left of me.
    mirror: (x) => [
      at(x, {
        cast: {
          o: { ...Z, x: -0.72, z: 0, yaw: R - 0.25, do: 'stand', tt: 30, rate: 0.2, gaze: 'e' },
          e: { ...Z, tint: x.tint, x: 0.72, z: 0, yaw: L + 0.25, do: 'stand', tt: 30, rate: 0.2, gaze: 'o', talks: true },
        },
        build: (s) => (still(s), s.sfx('hush', 0.8), ask(s, { shade: 0 }, 'e')),
        cam: cam([0, 0.42, 3.9], [0, 0.44, 3.6], [0, 1.22, 0], 36, [0, 1.3, 0], 1.25),
      }),
      at(x, {
        // two men, and one shadow for both of them
        at: 0.5,
        cast: {
          o: { ...Z, x: -0.72, z: -0.6, yaw: R - 0.25, do: 'stand', tt: 30, rate: 0.2, gaze: 'e' },
          e: { ...Z, tint: x.tint, x: 0.72, z: -0.6, yaw: L + 0.25, do: 'stand', tt: 30, rate: 0.2, gaze: 'o', talks: true },
        },
        build: (s) => (still(s), s.sfx('wrong', 0.6)),
        run(s) {
          const k = span(s.u, 0.05, 0.7);
          ask(s, { shade: { to: 0.55 - 0.2 * k, n: k, arms: 0.7 * k, a: 1, k: 1.35, wide: 1.1 } }, 'o');
          ask(s, { shade: { to: -0.55 + 0.2 * k, n: k, arms: 0.7 * k, a: 1, k: 1.35, wide: 1.1 } }, 'e');
        },
        cam: cam([0, 2.3, 6.0], [0, 2.2, 5.6], [0, 0.78, -0.2], 34, [0, 1.0, -0.2], 1.25),
      }),
    ],
  };
}
