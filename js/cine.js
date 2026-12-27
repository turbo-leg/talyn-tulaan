// The directing toolkit for cutscenes. A shot in main.js is one spoken line; here it is cut into pictures.
// A cut says where it happens, who is there, what the camera does and what happens when. Lines differ in length
// (two languages, some recorded, some hummed), so every time in a cut is a fraction of the line, never seconds.
//
//   { at: 0.4,                         fraction of the line at which we cut to this picture
//     set: 'orkhon', look: {...},      place, and changes to its light, sky, fog and wind (undone by the next cut)
//     time: 'night',                   the hour (js/places.js). Leave it out where the chapter plays: it is the hour of the chapter
//     cast: { me: { id, x, z, yaw, do } },   yaw 0 looks at the camera, positive turns to the right of the picture
//     build(s) {}, run(s) {},          props once, then every frame; s.u is 0 to 1 over this cut, s.t is seconds
//     on: [[0.5, (s) => ...]],         beats
//     cam: { p: [[x,y,z], ...], t: [...], fov: [a, b], ease, hand, roll, fit },
//     keep: 1 }                        same place and people, only the camera (and new beats)
import * as THREE from 'three';
import { toonify, inkMaterial } from './toon.js';
import { forget } from './steppe.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z),
  Q = () => new THREE.Quaternion(),
  E = new THREE.Euler(),
  clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)),
  mix = (a, b, t) => a + (b - a) * t;
export const ease = {
  lin: (t) => t,
  io: (t) => t * t * (3 - 2 * t),
  in: (t) => t * t,
  out: (t) => 1 - (1 - t) * (1 - t),
  /** hold, then lean in: for the word that matters */
  push: (t) => 0.12 * t + 0.88 * ease.io(clamp((t - 0.45) / 0.45)),
};
/** 0 to 1 while t goes from a to b */
export const span = (t, a, b) => ease.io(clamp((t - a) / (b - a)));

// ---------- poses: rotations of the bones away from the rest pose, for what the clips do not have
// Written for a body that looks along +z, left hand on +x. Degrees around x, y, z, in the frame of the parent bone.
const SHORT = {
    hp: 'hips',
    sp: 'spine',
    ch: 'chest',
    nk: 'neck',
    hd: 'head',
    aL: 'upperarm_L',
    fL: 'forearm_L',
    hL: 'hand_L',
    aR: 'upperarm_R',
    fR: 'forearm_R',
    hR: 'hand_R',
    tL: 'thigh_L',
    sL: 'shin_L',
    kL: 'foot_L',
    tR: 'thigh_R',
    sR: 'shin_R',
    kR: 'foot_R',
  },
  ORDER = [
    'hips',
    'spine',
    'chest',
    'neck',
    'head',
    'shoulder_L',
    'upperarm_L',
    'forearm_L',
    'hand_L',
    'shoulder_R',
    'upperarm_R',
    'forearm_R',
    'hand_R',
    'thigh_L',
    'shin_L',
    'foot_L',
    'thigh_R',
    'shin_R',
    'foot_R',
  ];
const ARMS = { aL: [-6, 0, -40], aR: [-6, 0, 40], fL: [0, -14, 0], fR: [0, 14, 0] };
export const POSE = {
  stand: (a, t) => ({ ...ARMS, full: 1, sp: [1 + Math.sin(t * 1.7) * 0.8, 0, 0], ch: [1, 0, 0] }),
  /** arms wrapped round something held against the chest */
  hug: (a, t) => ({
    full: 1,
    sp: [6 + Math.sin(t * 1.6) * 0.8, 0, 0],
    nk: [4, 0, 0],
    aL: [-34, 0, -38],
    aR: [-34, 0, 38],
    fL: [0, -104, 0],
    fR: [0, 104, 0],
  }),
  walk: (a) => stride(a, ARMS),
  hugwalk: (a, t) => stride(a, POSE.hug(a, t), 0.75),
  /** cross-legged on the ground */
  sit: (a, t) => ({
    full: 1,
    y: a.c.h * 0.075,
    sp: [10 + Math.sin(t * 1.4) * 0.9, 0, 0],
    ch: [8, 0, 0],
    nk: [8, 0, 0],
    aL: [-30, 0, -34],
    aR: [-30, 0, 34],
    fL: [0, -42, 0],
    fR: [0, 42, 0],
    tL: [-78, 0, 46],
    tR: [-78, 0, -46],
    sL: [122, 0, -20],
    sR: [122, 0, 20],
  }),
  /** the same, slumped forward: a big thing that has stopped */
  slump: (a, t) => ({ ...POSE.sit(a, t), sp: [22 + Math.sin(t * 1.1) * 1.4, 0, 0], ch: [16, 0, 0], nk: [20, 0, 0], hd: [12, 0, 0] }),
  kneel: () => ({
    full: 1,
    sp: [14, 0, 0],
    ch: [10, 0, 0],
    nk: [12, 0, 0],
    aL: [-48, 0, -40],
    aR: [-48, 0, 40],
    fL: [0, -34, 0],
    fR: [0, 34, 0],
    tL: [-88, 0, 8],
    sL: [92, 0, 0],
    tR: [4, 0, -4],
    sR: [96, 0, 0],
    kR: [30, 0, 0],
  }),
  // parts, laid over a clip or another pose
  reach: () => ({ aR: [-82, 0, 40], fR: [0, 12, 0], sp: [6, 0, 0] }),
  offer: () => ({ aR: [-66, 0, 44], fR: [0, 22, 0], hR: [-20, 0, 0], aL: [-10, 0, -40], fL: [0, -20, 0], sp: [4, 0, 0] }),
  /** lifts a thing up to look at it */
  behold: () => ({ aR: [-34, 0, 44], fR: [-96, 26, 0], hR: [0, 0, 0], nk: [12, -10, 0], hd: [10, -10, 0], sp: [4, 0, 0] }),
  point: () => ({ aL: [-88, 0, -40], fL: [0, -4, 0], aR: [-4, 0, 42], sp: [0, -10, 0] }),
  up: () => ({ aL: [0, 0, 62], fL: [0, 0, 18], hL: [0, 0, 0] }),
  upR: () => ({ aR: [0, 0, -62], fR: [0, 0, -18], hR: [0, 0, 0] }),
  tie: () => ({ aL: [-138, 0, -34], fL: [0, -14, 0], aR: [-84, 0, 40], fR: [0, 48, 0], nk: [-12, 0, 0] }),
  down: () => ({ nk: [16, 0, 0], hd: [14, 0, 0], ch: [6, 0, 0] }),
  /** holds an ear to the thing in the left hand */
  listen: () => ({ nk: [8, 0, -18], hd: [6, 18, -20], aL: [-62, 0, -8], fL: [0, -108, 0], aR: [-30, 0, 38], fR: [0, 60, 0] }),
  /** both hands up at a knot */
  untie: () => ({ aL: [-104, 0, -34], fL: [0, -34, 0], aR: [-96, 0, 34], fR: [0, 40, 0], nk: [-10, 0, 0], sp: [2, 0, 0] }),
};
function stride(a, arms, k = 1) {
  const f = a.gone * (4.1 / (a.c.h * (0.62 + 0.38 * k))),
    s = Math.sin(f),
    c = Math.cos(f),
    A = 25 * k,
    swing = arms === ARMS ? 1 : 0;
  return {
    full: 1,
    ...arms,
    hp: [2, s * 5 * k, 0],
    sp: [arms.sp?.[0] ?? 3, -s * 8 * k, 0],
    ch: arms.ch || [0, 0, 0],
    ...(swing ? { aL: [-6 + s * 19, 0, -40], aR: [-6 - s * 19, 0, 40], fL: [0, -20 + s * 8, 0], fR: [0, 20 + s * 8, 0] } : {}),
    tL: [-s * A, 0, 0],
    tR: [s * A, 0, 0],
    sL: [6 + 44 * k * Math.max(0, c) ** 1.4, 0, 0],
    sR: [6 + 44 * k * Math.max(0, -c) ** 1.4, 0, 0],
    kL: [Math.max(0, -s) * 14, 0, 0],
    kR: [Math.max(0, s) * 14, 0, 0],
  };
}
const IDLE_HANDS = () => ({ aL: [-34, 0, -30], fL: [0, -52, 0], hL: [0, 0, 0], aR: [-34, 0, 30], fR: [0, 52, 0], hR: [0, 0, 0] });
const PART = Object.fromEntries(Object.entries(SHORT).map(([k, n]) => [n, k]));
const _a = Q(),
  _b = Q(),
  _c = Q(),
  _v = V(),
  _w = V(),
  _m = new THREE.Matrix4();
/** remember the rest pose of a body: every bone's turn in the frame of the model */
function rest(a) {
  if (a.rest) return a.rest;
  const g = a.view.assets[a.id].scene,
    R = {};
  g.updateMatrixWorld(true);
  g.traverse((o) => {
    if (o.isBone && ORDER.includes(o.name)) R[o.name] = { q: o.getWorldQuaternion(Q()), l: o.quaternion.clone(), p: o.position.clone() };
  });
  return (a.rest = R);
}
/** turn the bones toward a pose; k is how much of it */
function applyPose(a, P, k) {
  const R = rest(a),
    turn = {},
    M = a.model;
  if (!R.hips) return;
  for (const n of ORDER) {
    const b = a.bones[n];
    if (!b || !R[n]) continue;
    const d = P[PART[n]];
    const par = ORDER.includes(b.parent.name) ? b.parent.name : null;
    if (P.full) {
      const r = (turn[n] = par ? turn[par].clone() : Q());
      if (d) r.multiply(_a.setFromEuler(E.set((d[0] * Math.PI) / 180, (d[1] * Math.PI) / 180, (d[2] * Math.PI) / 180, 'XYZ')));
      const w = _b.copy(r).multiply(R[n].q),
        pw = par ? _c.copy(turn[par]).multiply(R[par].q) : _c.copy(R[n].q).multiply(_a.copy(R[n].l).invert());
      b.quaternion.slerp(_a.copy(pw).invert().multiply(w), k);
    } else if (d) {
      // a part: relative to wherever the parent is now, from the rest pose of this bone
      const w = _a.setFromEuler(E.set((d[0] * Math.PI) / 180, (d[1] * Math.PI) / 180, (d[2] * Math.PI) / 180, 'XYZ')).multiply(R[n].q),
        pr = par ? _c.copy(R[par].q) : _c.identity();
      b.quaternion.slerp(pr.invert().multiply(w), k);
    }
  }
  if (P.full) {
    // stand on the lowest foot, or sit at a height
    const h = a.bones.hips;
    h.position.lerp(R.hips.p, k);
    if (P.y !== undefined) {
      const s = h.parent.getWorldScale(_v).y / (a.root.scale.y || 1);
      h.getWorldPosition(_v);
      a.root.worldToLocal(_v);
      _w.set(0, (P.y - _v.y) * k, 0);
      liftHips(a, h, _w.y, s);
    } else {
      M.updateMatrixWorld(true);
      const y = Math.min(a.bones.foot_L.getWorldPosition(_v).y, a.bones.foot_R.getWorldPosition(_w).y) - a.root.position.y;
      liftHips(a, h, ((0.09 * a.root.scale.y - y) * k) / a.root.scale.y);
    }
  }
}
function liftHips(a, h, dy) {
  // move up in the world, whatever axes the parent has
  h.parent.updateWorldMatrix(true, false);
  _m.copy(h.parent.matrixWorld).invert();
  h.getWorldPosition(_v);
  _v.y += dy * a.root.scale.y;
  h.position.copy(_v.applyMatrix4(_m));
}
/** turn neck and head to look at a point of the world */
function gaze(a, p, k) {
  const h = a.bones.head,
    n = a.bones.neck;
  if (!h || !n) return;
  a.model.updateWorldMatrix(true, true);
  const inv = _m.copy(a.model.matrixWorld).invert(),
    d = _w.copy(p).applyMatrix4(inv).sub(h.getWorldPosition(_v).applyMatrix4(inv));
  // where the chest points now
  const R = rest(a),
    f = _b
      .setFromRotationMatrix(new THREE.Matrix4().multiplyMatrices(inv, a.bones.chest.matrixWorld))
      .multiply(_a.copy(R.chest.q).invert());
  d.applyQuaternion(_a.copy(f).invert());
  const yaw = clamp(Math.atan2(d.x, d.z), -1.15, 1.15),
    pit = clamp(Math.atan2(-d.y, Math.hypot(d.x, d.z)), -0.55, 0.6);
  a.gz ??= [yaw, pit];
  a.gz[0] += (yaw - a.gz[0]) * 0.09;
  a.gz[1] += (pit - a.gz[1]) * 0.09;
  const r = (y, x) => _a.setFromEuler(E.set(x, y, 0, 'YXZ')),
    set = (b, par, part) => {
      const w = r(a.gz[0] * part, a.gz[1] * part).multiply(R[b.name].q),
        pr = _c.copy(R[par].q).invert();
      b.quaternion.slerp(pr.multiply(w), k);
    };
  set(n, 'chest', 0.4);
  set(h, 'neck', 0.6);
}

// ---------- small things the prop file does not have
const mat = (c) => {
  const m = new THREE.MeshLambertMaterial({ color: c, flatShading: true });
  return m;
};
let INK;
function inked(geo, color, ink = 0.006) {
  const g = new THREE.Group(),
    m = new THREE.Mesh(geo, typeof color === 'string' ? mat(color) : color);
  m.castShadow = true;
  g.add(m);
  if (ink) {
    INK ??= inkMaterial(0.006);
    const smooth = geo.clone();
    smooth.computeVertexNormals();
    g.add(new THREE.Mesh(smooth, INK));
  }
  return g;
}
const lathe = (pts, n = 18) =>
  new THREE.LatheGeometry(
    pts.map((p) => new THREE.Vector2(...p)),
    n,
  );
let DOT;
const dot = () => {
  if (DOT) return DOT;
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d'),
    g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.35, 'rgba(255,255,255,.42)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 64, 64);
  return (DOT = new THREE.CanvasTexture(c));
};
export const MAKE = {
  /** a pair of felt-soled boots with turned-up toes, one a little ahead of the other */
  boots() {
    const s = new THREE.Shape();
    s.moveTo(-0.075, 0);
    s.lineTo(0.13, 0);
    s.quadraticCurveTo(0.2, 0.02, 0.205, 0.085);
    s.quadraticCurveTo(0.15, 0.075, 0.09, 0.1);
    s.quadraticCurveTo(0.055, 0.13, 0.058, 0.2);
    s.lineTo(0.07, 0.36);
    s.lineTo(-0.075, 0.36);
    s.quadraticCurveTo(-0.06, 0.18, -0.075, 0);
    const geo = new THREE.ExtrudeGeometry(s, {
        depth: 0.055,
        bevelEnabled: true,
        bevelSize: 0.016,
        bevelThickness: 0.02,
        bevelSegments: 2,
      }),
      g = new THREE.Group();
    for (const [z, x] of [
      [-0.135, 0],
      [0.045, 0.03],
    ]) {
      const b = inked(geo, '#6b3d22');
      b.position.set(x, 0.02, z);
      const band = inked(new THREE.BoxGeometry(0.165, 0.045, 0.1), '#c8862c', 0),
        sole = inked(new THREE.BoxGeometry(0.235, 0.022, 0.092), '#e4d8bd', 0);
      band.position.set(-0.002, 0.345, 0.0275);
      sole.position.set(0.028, -0.012, 0.0275);
      b.add(band, sole);
      g.add(b);
    }
    return g;
  },
  bowl(tea = 1) {
    const g = inked(
      lathe([
        [0.001, 0.012],
        [0.04, 0.012],
        [0.042, 0],
        [0.05, 0.004],
        [0.052, 0.022],
        [0.085, 0.05],
        [0.1, 0.085],
        [0.094, 0.085],
        [0.078, 0.054],
        [0.001, 0.03],
      ]),
      '#c9c3b4',
      0.004,
    );
    if (tea) {
      const t = new THREE.Mesh(
        new THREE.CircleGeometry(0.088, 20).rotateX(-Math.PI / 2),
        new THREE.MeshBasicMaterial({ color: '#c99a6a' }),
      );
      t.position.y = 0.07;
      t.name = 'tea';
      g.add(t);
    }
    return g;
  },
  /** a man's deel on its hook: the cloth has kept the shape of his shoulders */
  deel() {
    const g = new THREE.Group(),
      cloth = '#5d6b7c',
      edge = '#9a7a44',
      prof = [
        [0.05, 0],
        [0.1, -0.035],
        [0.235, -0.09],
        [0.25, -0.2],
        [0.225, -0.42],
        [0.2, -0.58],
        [0.23, -0.72],
        [0.285, -1.0],
        [0.33, -1.24],
        [0.3, -1.24],
      ],
      body = lathe(prof.reverse(), 40),
      p = body.attributes.position;
    for (let i = 0; i < p.count; i++) {
      // folds that grow toward the hem, and hardly any depth
      const x = p.getX(i),
        z = p.getZ(i),
        y = p.getY(i),
        a = Math.atan2(z, x),
        k = 1 + 0.1 * Math.min(1, Math.max(0, -y - 0.45) * 1.6) * Math.sin(a * 11 + 0.6);
      p.setXYZ(i, x * k, y, z * k * 0.4);
    }
    body.computeVertexNormals();
    g.add(inked(body, cloth, 0.005));
    const tube = (q, r, c, sq = 1) =>
      inked(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(q.map((v) => V(...v))), 16, r, 10).scale(1, 1, sq), c, 0.005);
    for (const s of [-1, 1]) {
      g.add(
        tube(
          [
            [s * 0.19, -0.1, 0],
            [s * 0.3, -0.24, 0.01],
            [s * 0.345, -0.5, 0.03],
            [s * 0.35, -0.8, 0.04],
          ],
          0.066,
          cloth,
          0.8,
        ),
        tube(
          [
            [s * 0.35, -0.76, 0.036],
            [s * 0.35, -0.86, 0.04],
          ],
          0.076,
          edge,
          0.8,
        ),
      );
    }
    // the flap crosses to his right side, and there is a sash still tied round nobody
    g.add(
      tube(
        [
          [0.035, -0.02, 0.05],
          [0.02, -0.16, 0.1],
          [-0.1, -0.24, 0.1],
          [-0.2, -0.32, 0.06],
        ],
        0.017,
        edge,
        0.7,
      ),
    );
    g.add(
      tube(
        [
          [-0.05, -0.01, 0.03],
          [-0.015, -0.1, 0.09],
          [0.02, -0.16, 0.1],
        ],
        0.015,
        edge,
        0.7,
      ),
    );
    const sash = lathe(
      [
        [0.2, -0.53],
        [0.215, -0.55],
        [0.215, -0.62],
        [0.2, -0.64],
      ].reverse(),
      30,
    );
    g.add(inked(sash.scale(1.02, 1, 0.46), '#8a4a2c', 0.004));
    const hook = new THREE.Mesh(
        new THREE.CylinderGeometry(0.012, 0.012, 0.16, 8).rotateX(Math.PI / 2).translate(0, 0.03, -0.02),
        mat('#3a2a24'),
      ),
      loop = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.006, 6, 14).translate(0, 0.015, 0.02), mat(edge));
    g.add(hook, loop);
    return g;
  },
  /** a long needle of bone, with one white horsehair through its eye */
  needle() {
    const g = new THREE.Group(),
      n = inked(new THREE.CylinderGeometry(0.011, 0.003, 0.34, 8).translate(0, 0.02, 0), '#efe3c8', 0.004),
      eye = inked(new THREE.TorusGeometry(0.013, 0.005, 6, 12).translate(0, 0.2, 0), '#efe3c8', 0.003),
      w = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.2, 0),
        new THREE.Vector3(0.05, 0.1, 0.03),
        new THREE.Vector3(0.09, -0.08, 0.05),
        new THREE.Vector3(0.07, -0.3, 0.03),
        new THREE.Vector3(0.11, -0.5, 0.06),
      ]);
    n.rotation.x = Math.PI;
    g.add(n, eye, new THREE.Mesh(new THREE.TubeGeometry(w, 20, 0.004, 5), new THREE.MeshBasicMaterial({ color: '#f6f4ee' })));
    return g;
  },
  /** her kettle, spout to the right */
  kettle() {
    const g = inked(
        lathe([
          [0.001, 0],
          [0.1, 0],
          [0.125, 0.02],
          [0.135, 0.07],
          [0.11, 0.13],
          [0.06, 0.165],
          [0.055, 0.18],
          [0.02, 0.19],
          [0.018, 0.21],
          [0.001, 0.215],
        ]),
        '#a8623a',
      ),
      tube = (p, r, c) => inked(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map((q) => V(...q))), 14, r, 8), c, 0.004);
    g.add(
      tube(
        [
          [0.115, 0.05, 0],
          [0.17, 0.07, 0],
          [0.2, 0.12, 0],
          [0.235, 0.14, 0],
        ],
        0.017,
        '#a8623a',
      ),
      tube(
        [
          [-0.09, 0.14, 0],
          [-0.07, 0.24, 0],
          [0, 0.285, 0],
          [0.07, 0.24, 0],
          [0.09, 0.14, 0],
        ],
        0.01,
        '#3a2a24',
      ),
    );
    return g;
  },
  /** a small horn bow, held in the middle, with its string */
  bow() {
    const g = new THREE.Group(),
      p = [
        [0.03, 0.42, 0],
        [-0.04, 0.34, 0],
        [0.02, 0.16, 0],
        [0.05, 0, 0],
        [0.02, -0.16, 0],
        [-0.04, -0.34, 0],
        [0.03, -0.42, 0],
      ].map((q) => V(...q));
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 26, 0.012, 7), mat('#2a1a1c')));
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(V(-0.03, 0.36, 0), V(-0.03, -0.36, 0)), 1, 0.003, 4), mat('#2a1a1c')));
    return g;
  },
  fish(c = '#8aa0b0') {
    const b = new THREE.SphereGeometry(1, 14, 10).scale(0.15, 0.055, 0.03),
      g = new THREE.Group(),
      m = mat(c),
      t = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.1, 4).rotateZ(-Math.PI / 2).scale(1, 1, 0.25), m);
    t.position.x = -0.17;
    g.add(new THREE.Mesh(b, m), t);
    return g;
  },
  candle() {
    const g = inked(new THREE.CylinderGeometry(0.035, 0.04, 0.2, 14).translate(0, 0.1, 0), '#efe3c4', 0.005),
      wick = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.03, 5).translate(0, 0.21, 0), mat('#2a1a14')),
      fl = new THREE.Mesh(
        lathe([
          [0.001, 0],
          [0.012, 0.012],
          [0.016, 0.03],
          [0.01, 0.062],
          [0.001, 0.1],
        ]),
        new THREE.MeshBasicMaterial({ color: '#ffe9a6', fog: false }),
      ),
      halo = MAKE.glow('#ffb24a', 0.75, 0.55);
    fl.position.y = 0.215;
    fl.name = 'flame';
    halo.position.y = 0.26;
    g.add(wick, fl, halo);
    return g;
  },
  glow(color, size = 0.5, a = 0.8) {
    const s = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: dot(),
        color,
        transparent: true,
        opacity: a,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false,
      }),
    );
    s.scale.setScalar(size);
    return s;
  },
  /** a hair, a line in the sky: a thin bright tube through points, drawn up to .draw(0..1) */
  line(pts, color = '#fffaf0', w = 0.006, add = 0) {
    const c = new THREE.CatmullRomCurve3(pts.map((p) => V(...p))),
      n = 48,
      m = new THREE.Mesh(
        new THREE.TubeGeometry(c, n, w, 5),
        new THREE.MeshBasicMaterial({
          color,
          fog: !add,
          transparent: !!add,
          opacity: add || 1,
          blending: add ? THREE.AdditiveBlending : THREE.NormalBlending,
          depthWrite: !add,
        }),
      );
    m.frustumCulled = false;
    m.userData.draw = (k) => m.geometry.setDrawRange(0, Math.round(clamp(k) * n) * 30);
    return m;
  },
  /** marks pressed into snow or dust: [x, z, turn, size] */
  marks(list, color = '#6f879c', a = 0.75) {
    const m = new THREE.InstancedMesh(
        new THREE.CircleGeometry(1, 12).rotateX(-Math.PI / 2),
        new THREE.MeshBasicMaterial({ color, transparent: true, opacity: a, depthWrite: false }),
        list.length,
      ),
      o = new THREE.Object3D();
    list.forEach(([x, z, r = 0, s = 1], i) => {
      o.position.set(x, 0.014, z);
      o.rotation.y = r;
      o.scale.set(0.055 * s, 1, 0.13 * s);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    });
    m.frustumCulled = false;
    m.renderOrder = 1;
    return m;
  },
  flat(r, color, a = 1, r0 = 0) {
    const m = new THREE.Mesh(
      (r0 ? new THREE.RingGeometry(r0, r, 72) : new THREE.CircleGeometry(r, 64)).rotateX(-Math.PI / 2),
      new THREE.MeshLambertMaterial({ color, transparent: a < 1, opacity: a, depthWrite: a === 1 }),
    );
    m.receiveShadow = true;
    m.position.y = 0.012;
    m.renderOrder = 1;
    return m;
  },
};

/** where the Mangas lies in the last picture before that fight, and in the fight */
export const LIES = { x: -0.15, z: -4.9, yaw: 0.05, size: 1.4 };
/** which lap a long skirt needs for what somebody does: none, crossed legs, one knee (Actor.seated in js/view.js) */
const LAP = (what) => (/^sit/.test(what) ? 'sit' : /^(kneel|knee)$/.test(what) ? 'kneel' : false);

// ---------- the director
const STILL = matchMedia('(prefers-reduced-motion:reduce)');
export class Cine {
  constructor(view, snd) {
    this.view = view;
    this.snd = snd;
    this.pool = new Map();
    this.s = null;
    const st = document.createElement('style');
    st.textContent = `#cut::before,#cut::after{display:none}
.bar{position:fixed;left:0;right:0;height:9.5vh;background:#0d0710;pointer-events:none;transition:transform .5s cubic-bezier(.3,.7,.2,1)}
.bar.t{top:0;transform:translateY(-101%)}.bar.b{bottom:0;transform:translateY(101%)}.bars .bar{transform:none}
#veil{position:fixed;inset:0;opacity:0;pointer-events:none}`;
    document.head.append(st);
    const c = view.r.domElement;
    for (const k of ['bar b', 'bar t', 'veil']) {
      const d = document.createElement('div');
      if (k === 'veil') d.id = k;
      else d.className = k;
      c.after(d);
      if (k === 'veil') this.veilE = d;
    }
  }
  /** the black bars ease in when a scene begins and out when it is over */
  bars(on) {
    document.documentElement.classList.toggle('bars', on);
  }
  veil(a, c) {
    if (c) this.veilE.style.background = c;
    this.veilE.style.opacity = a > 0.004 ? a.toFixed(3) : 0;
  }
  /** called when a list of shots begins: people are made now, so that a cut in the middle of a line does not stutter */
  begin(shots) {
    this.clear();
    this.soon = []; // what takes long to build: a little of it between two frames
    for (const sh of shots)
      for (const c of sh.cuts || []) {
        const seen = {};
        for (const q of Object.values(c.cast || {})) this.actor(q, seen);
        if (c.warm && !this.soon.some((q) => q.warm === c.warm)) this.soon.push({ warm: c.warm });
      }
  }
  actor(q, seen) {
    const k0 = [q.id, q.tint || '', q.as || '', q.bare || ''].join('|'),
      k = k0 + '|' + (seen[k0] = (seen[k0] || 0) + 1);
    if (this.pool.has(k)) return this.pool.get(k);
    const a = this.view.make(q.id, q.tint);
    a.pooled = 1;
    if (q.id === 'salkhi' && !q.bare) {
      a.boy = this.view.make('boy');
      a.boyS = 'ride';
    }
    for (const b of a.boy ? [a, a.boy] : [a]) {
      if (q.as === 'shade')
        // nothing to see but the shadow it throws
        for (const m of [...b.look.materials, b.look.ink]) m.colorWrite = m.depthWrite = false;
      if (q.as === 'dark') {
        // a cut-out against the light
        b.look.flashColor.value.set(q.dark || '#120a14');
        b.dark = 1;
      }
      if (q.as === 'spirit') {
        b.look.spirit.value = 1;
        b.look.flashColor.value.set(q.glow || '#8fdcff');
        b.look.materials.forEach((m) => (m.transparent = true));
        b.look.ink.visible = false;
      }
    }
    a.root.visible = false;
    if (a.boy) a.boy.root.visible = false;
    for (const m of a.look.materials) if (m.map) this.view.r.initTexture(m.map);
    this.pool.set(k, a);
    return a;
  }
  /** a new line begins */
  shot(sh) {
    this.sh = sh;
    this.ci = -1;
    this.next(0);
  }
  next(U) {
    const L = this.sh.cuts;
    let i = this.ci;
    while (i + 1 < L.length && (L[i + 1].at || 0) <= U + 1e-6) {
      i++;
      this.enter(L[i], i);
    }
    this.ci = i;
  }
  enter(c, i) {
    const v = this.view,
      st = v.stage;
    if (!c.keep || !this.s) {
      this.strike();
      const s = (this.s = { a: {}, g: new THREE.Group(), view: v, stage: st, fx: v.fx, held: [], tick: [], cine: this, calm: v.calm });
      Object.assign(s, HELP);
      if (c.set) st.set(c.set, c.time, c); // time, air, absent: put there by lit() in js/places.js
      st.look(c.look);
      st.dress(c.hide);
      for (const q of v.fx.add.L) q.life = 0;
      for (const q of v.fx.mix.L) q.life = 0;
      v.shake = 0;
      v.fx.dust = c.set === 'waste' ? [0.42, 0.2, 0.12] : [0.8, 0.68, 0.48];
      v.actors.forEach((a) => !a.pooled && a.dispose());
      v.fan?.dispose();
      v.fallen?.dispose();
      v.fan = v.fallen = null;
      v.clearProj();
      v.actors = [];
      const seen = {};
      for (const [k, q] of Object.entries(c.cast || {})) {
        const a = this.actor(q, seen);
        s.a[k] = a;
        this.reset(a, q);
        v.actors.push(a);
      }
      v.scene.add(s.g);
      s.life = 0;
      s.main = c;
      c.build?.(s);
    }
    const s = this.s;
    s.now = c;
    s.t = s.u = 0;
    s.dt = 0;
    s.fired = 0;
    s.from = c.at || 0;
    s.to = this.sh.cuts[i + 1]?.at ?? 1;
    c.start?.(s);
    if (c.music !== undefined) this.snd.music(c.music);
    this.path(c.cam || {});
    v.shot = this.lens = {
      at: (P, T, dt, asp) => this.camera(P, T, dt, asp),
      fov: 30,
      lift: 0,
      roll: 0,
    };
    this.step(0, 0);
    v.idleActors(0);
    s.follow();
  }
  /** somebody who lies behind a fight and does not move: posed once, then only drawn */
  lay(id, x = LIES.x, z = LIES.z, yaw = LIES.yaw, size = LIES.size) {
    const a = this.view.make(id);
    this.view.fallen?.dispose();
    this.view.fallen = a;
    a.play('idle', 0, 1);
    a.place(x, 0, 1, z);
    a.pivot.rotation.y = yaw;
    a.root.scale.multiplyScalar(size);
    a.root.updateMatrixWorld(true);
    applyPose(a, POSE.slump(a, 0), 1);
    for (let i = 0; i < 40; i++) a.physics(0);
    a.model.traverse((o) => o.isMesh && (o.castShadow = false));
    a.look.materials.forEach((m) => m.color.multiplyScalar(0.8)); // he is not what one should be looking at
    return a;
  }
  reset(a, q) {
    Object.assign(a, {
      px: 0,
      py: 0,
      pz: 0,
      pf: 1,
      yaw: 0,
      turn: 0,
      to: undefined,
      show: 'idle',
      rate: 1,
      gone: 0,
      size: 1,
      gz: null,
      look2: null,
      gazeK: 1,
      poses: [],
      mood: null,
      talks: undefined,
      way: null,
      name: null,
      sq: 0,
      wind: undefined,
      k: undefined,
    });
    if (a.id === 'khaan') {
      // alive is for the one picture of 1206: no light round him, and a shadow on the grass
      a.look.aura.value = q.alive || a.dark ? 0 : 1;
      a.model.traverse((o) => o.isMesh && !o.userData.ink && (o.castShadow = !!q.alive));
    }
    a.mixer.stopAllAction();
    a.prev = a.cur = null;
    a.tt = q.tt ?? 40;
    a.px = q.x ?? 0;
    a.py = q.y ?? 0;
    a.pz = q.z ?? 0;
    a.resetDyn = 4;
    a.trail.pts.length = 0;
    a.root.visible = true;
    a.look.flash.value = a.dark ? (q.k ?? 1) : 0;
    if (a.boy) {
      a.boy.root.visible = true;
      a.boy.look.flash.value = a.boy.dark ? 1 : 0;
      a.boyS = 'ride';
      a.boy.resetDyn = 4;
    }
    for (const k of ['pf', 'yaw', 'rate', 'size', 'mood', 'talks', 'wind', 'to', 'gazeK', 'way', 'path'])
      if (q[k] !== undefined) a[k] = q[k];
    a.turn = q.turn ?? Math.PI / 2 - a.yaw;
    a.path = q.path || null;
    a.look2 = q.gaze ?? null;
    a.expr = undefined;
    a.express(null);
    if (a.id === 'suren') a.kit.tie(q.tie); // how many tufts of the hair are back; without a number, what the story says (js/main.js)
    a.bare = a.id === 'suren' && !!q.without?.test('blade'); // where the others leave a weapon outside, she leaves the pole
    if (/^(khaan|suren|zairan)$/.test(a.id)) {
      a.lap = undefined;
      a.seated(LAP(q.do), a.bare ? new RegExp(`${q.without.source}|^(wood|iron|gilt|steel)$`) : q.without);
    } else
      a.model.traverse((o) => {
        if (o.isMesh && !o.userData.ink) {
          const hid = !!q.without?.test(o.material.name);
          o.visible = !hid;
          const ink = o.parent.children.find((k) => k.userData.ink && k.geometry === o.geometry);
          if (ink) ink.visible = !hid;
        }
      });
    this.act(a, q.do || 'idle', 1);
    if (q.over && q.id !== 'salkhi') a.poses.push(...[].concat(q.over).map((p) => [p, 1]));
    a.rig = (b, dt) => this.rig(b, dt);
  }
  /** start doing something: a clip of the model, or one of the poses above */
  act(a, what, now) {
    a.doing = what;
    if (/^(khaan|suren|zairan)$/.test(a.id) && !now) a.seated(LAP(what));
    const own = (a.id === 'khaan' || (a.id === 'suren' && (!a.bare || LAP(what))) || a.id === 'erkhem' || a.id === 'zairan') && a.fd[what]; // these four have clips for it, the others only poses
    if (a.id === 'salkhi') what = { walk: 'walkF', kneel: 'crouch' }[what] || (POSE[what] ? 'idle' : what);
    if (POSE[what] && !own) {
      a.show = a.fd.idle ? 'idle' : 'win';
      const p = [what, now ? 1 : 0, 1];
      a.poses = now ? [p] : [...a.poses.filter((q) => q[1] > 0.05).slice(-1), p];
      a.base = p;
    } else {
      if (a.base) a.base[2] = 0;
      a.base = null;
      a.show = what;
      if (!now) a.tt = 0;
      else a.poses = a.bare && LAP(what) ? [[IDLE_HANDS, 1]] : []; // her clips hold a pole that is not there
    }
  }
  rig(a, dt) {
    const s = this.s;
    a.root.scale.multiplyScalar(a.size);
    if (a.poses.length) {
      for (const p of a.poses) {
        if (p[2] !== undefined) p[1] = clamp(p[1] + Math.sign(p[2] - p[1]) * Math.min(Math.abs(p[2] - p[1]), dt * 3.4));
        if (p[1] > 0) applyPose(a, typeof p[0] === 'string' ? POSE[p[0]](a, (s?.life || 0) + a.px) : p[0](a, s?.life || 0), ease.io(p[1]));
      }
      a.poses = a.poses.filter((p) => p[1] > 0 || p[2] !== 0);
    }
    if (a.look2 && a.id !== 'salkhi') {
      let p = a.look2;
      if (p === 'cam') p = this.view.camP;
      else if (typeof p === 'string') p = s?.a[p]?.at('mouth', _g);
      else if (Array.isArray(p)) p = _g.fromArray(p);
      if (p) gaze(a, p, a.gazeK);
    }
    if (a.dark) a.look.flash.value = a.k ?? a.look.flash.value;
  }
  /** a few milliseconds of building for pictures that come later */
  ahead() {
    const q = this.soon?.[0];
    if (!q) return;
    q.work ??= q.warm(this.view);
    const t = performance.now();
    while (performance.now() - t < 4) if (q.work.next().done) return this.soon.shift();
  }
  /** main.js calls this every frame: seconds since the last one, and how far the line has come, 0 to 1 */
  tick(dt, U) {
    this.ahead();
    if (!this.s || !this.sh) return;
    this.next(U);
    this.step(dt, U);
  }
  step(dt, U) {
    const s = this.s,
      c = s.now;
    dt *= s.slow ?? 1;
    s.dt = dt;
    s.t += dt;
    s.life += dt;
    s.U = U;
    s.u = Math.max(s.u, clamp((U - s.from) / Math.max(0.001, s.to - s.from)));
    this.view.rate = s.slow ?? 1;
    this.view.breeze = s.wind === undefined ? 0.9 * this.view.stage.breath.value : s.wind * 1.8;
    for (const a of this.view.actors) {
      if (!a.path) continue;
      const w = a.path,
        [u0, u1] = w.u || [0, 1],
        k = w.v ? null : (w.ease || ease.lin)(clamp((s.u - u0) / (u1 - u0))),
        P = w.p,
        x0 = a.px,
        z0 = a.pz;
      if (w.v) {
        a.px += w.v[0] * dt;
        a.pz += w.v[1] * dt;
      } else {
        const q = k * (P.length - 1),
          i = Math.min(P.length - 2, Math.floor(q));
        a.px = mix(P[i][0], P[i + 1][0], q - i);
        a.pz = mix(P[i][1], P[i + 1][1], q - i);
      }
      const dx = a.px - x0,
        dz = a.pz - z0,
        d = Math.hypot(dx, dz);
      a.gone += d;
      if (d > 1e-5 && !w.back) {
        const y = Math.atan2(dx, dz);
        let e = y - a.yaw;
        e = Math.atan2(Math.sin(e), Math.cos(e));
        a.yaw += s.t < 0.05 ? e : e * Math.min(1, dt * 7);
      }
      a.turn = Math.PI / 2 - a.yaw;
      if (a.show === 'walk' && a.id === 'khaan') a.tt = a.gone * 68; // frames of his walk to a metre
      if (a.show === 'walk' && a.id === 'suren') a.tt = a.gone * 61.5;
      if (a.show === 'walk' && a.id === 'erkhem') a.tt = a.gone * 62;
      if (a.show === 'walk' && a.id === 'zairan') a.tt = a.gone * 81;
      if (a.id === 'salkhi' && w.v && d > 0 && /^(gallop|trot)$/.test(a.show)) {
        // her hooves do not slide: 2.52 m to a stride of the gallop, 2 m to one of the trot, and nobody gallops slower than 3.6 m/s
        if (d / dt < 3.6) a.show = 'trot';
        a.tt = a.gone * (a.show === 'trot' ? 21 : 9.524);
      }
      if (w.clip) {
        a.tt = a.gone * w.clip;
        a.show = w.show || a.show;
      }
    }
    for (const f of s.tick) f(s);
    if (s.main !== c) s.main.run?.(s, 1);
    c.run?.(s);
    while (c.on && s.fired < c.on.length && s.u >= c.on[s.fired][0]) c.on[s.fired++][1](s);
    const a = Math.max(c.in ? 1 - clamp(s.u / c.in[1]) : 0, c.out ? clamp((s.u - 1 + c.out[1]) / c.out[1]) : 0);
    this.veil(s.dust ?? a, a === 0 && s.dust ? '#d9b48a' : s.u < 0.5 && c.in ? c.in[0] : c.out?.[0]);
    s.follow();
  }
  path(c) {
    const crv = (p) => {
      if (typeof p === 'function') return p;
      if (typeof p[0] === 'number') p = [p];
      if (p.length === 1) return (t, o) => o.fromArray(p[0]);
      if (p.length === 2) return (t, o) => o.fromArray(p[0]).lerp(_v.fromArray(p[1]), t);
      const k = new THREE.CatmullRomCurve3(p.map((q) => V(...q)));
      return (t, o) => k.getPoint(clamp(t), o);
    };
    this.cp = crv(c.p || [0, 1.4, 6]);
    this.ct = crv(c.t || [0, 1, 0]);
    this.cc = c;
  }
  /** where the camera is now. On a tall screen the lens is wider and turns to `fit`: a person, a point, or several */
  camera(P, T, dt, asp) {
    const s = this.s,
      c = this.cc,
      calm = this.view.calm || STILL.matches;
    if (!s) return;
    let k = (ease[c.ease] || ease.io)(s.u);
    if (calm) k = 0.5 + (k - 0.5) * 0.3;
    this.cp(k, P, s);
    this.ct(k, T, s);
    let fov = c.fov ? (Array.isArray(c.fov) ? mix(c.fov[0], c.fov[1], k) : c.fov) : 30;
    const lens = this.lens,
      text = this.sh?.say ? 1 : 0;
    if (c.raw) {
      // the picture the fight starts with: the same lens on every screen
      c.raw(k, P, T, asp);
      lens.fov = 30;
      lens.lift = lens.roll = 0;
      return;
    }
    lens.lift = c.lift ?? (text ? 0.07 : 0);
    if (asp < 1.25) {
      const d = P.distanceTo(T),
        f = typeof c.fit === 'function' ? c.fit(s) : c.fit;
      const tall = clamp((1.25 - asp) / 0.6);
      fov = mix(fov, Math.min(58, Math.max(30, fov * 1.55)), tall);
      let half = c.w ?? 0.5;
      if (f) {
        const L = (Array.isArray(f) && typeof f[0] !== 'number' ? f : [f]).map((q) =>
          Array.isArray(q) ? V(...q) : (s.a[q] || s.a.me).at('mouth', V()),
        );
        const mid = V();
        L.forEach((q) => mid.addScaledVector(q, 1 / L.length));
        L.forEach((q) => (half = Math.max(half, Math.hypot(q.x - mid.x, q.z - mid.z) * (c.across ?? 1) + 0.45)));
        _w.copy(mid).sub(T).multiplyScalar(tall);
        T.add(_w);
        P.add(_w);
      }
      const need = half / (Math.tan((fov * Math.PI) / 360) * asp),
        far = Math.max(d * (f ? 1 : 1 + 0.25 * tall), f || c.w ? Math.min(need, c.far ?? 14) : 0);
      P.sub(T).setLength(far).add(T);
      P.y = Math.max(0.12, P.y);
      if (s.stage.id === 'home' && Math.hypot(P.x, P.z) > 2.7) {
        // the ger has a wall: come back inside, and open the lens instead
        const from = P.distanceTo(T);
        for (let i = 0; i < 40 && Math.hypot(P.x, P.z) > 2.7; i++) P.lerp(T, 0.04);
        fov = Math.min(78, (Math.atan((Math.tan((fov * Math.PI) / 360) * from) / P.distanceTo(T)) * 360) / Math.PI);
      }
      lens.lift = c.liftP ?? (text ? 0.05 + 0.11 * tall : 0.05);
    }
    if (c.hand && !calm) {
      const t = s.life,
        h = c.hand * 0.012 * P.distanceTo(T);
      T.x += (Math.sin(t * 1.3) + 0.6 * Math.sin(t * 2.9 + 1)) * h;
      T.y += (Math.sin(t * 1.7 + 2) + 0.5 * Math.sin(t * 3.7)) * h * 0.7;
      P.x += Math.sin(t * 0.9 + 4) * h * 0.7;
      P.y += Math.sin(t * 1.1 + 1) * h * 0.5;
    }
    lens.fov = fov;
    lens.roll = c.roll ? (Array.isArray(c.roll) ? mix(c.roll[0], c.roll[1], k) : c.roll) : 0;
  }
  /** take the set down, keep the people for the next cut */
  strike() {
    const s = this.s;
    if (!s) return;
    s.undo?.forEach((f) => f(s)); // what js/aura.js has put beside the picture
    s.g.removeFromParent();
    s.g.traverse((o) => {
      o.userData.tex?.dispose();
      if (o.isMesh && o.material !== INK && !o.userData.shared) o.material.dispose?.();
    });
    for (const a of this.pool.values()) {
      a.root.visible = false;
      a.trail.m.visible = false;
      a.kit?.hide?.();
      if (a.boy) a.boy.root.visible = false;
    }
    this.view.rate = 1;
    this.view.breeze = undefined;
    this.view.fx.dust = [0.8, 0.68, 0.48];
    this.s = null;
  }
  /** the scene is over but nothing has replaced it yet (a question may be shown on top): leave the picture standing */
  hold() {
    this.sh = null;
    this.veil(0);
    if (this.s) {
      this.s.now = {};
      this.s.slow = 1;
      this.view.rate = 1;
      for (const a of this.view.actors) {
        if (a.path && !a.path.v) a.path = null;
        if (a.doing === 'walk') this.act(a, a.id === 'khaan' ? 'idle' : 'stand');
        if (a.doing === 'hugwalk') this.act(a, 'hug');
      }
    }
  }
  /** every trace of the scene goes: people, props, light, weather, lens */
  clear() {
    const v = this.view,
      st = v.stage;
    this.sh = null;
    this.veil(0);
    if (!st?.id) return;
    this.strike();
    this.soon = null;
    forget();
    if (this.pool.size) {
      const dead = new Set(this.pool.values());
      v.actors = v.actors.filter((a) => !dead.has(a));
      dead.forEach((a) => a.dispose());
      this.pool.clear();
    }
    st.look(null);
    st.dress(null);
    if (this.lens && v.shot === this.lens) v.shot = null;
    this.lens = null;
  }
}
const _g = V();

/** what a person in a scene does this frame. o.look: a point [x, y, z] or a cast member they watch, or nothing: straight ahead. o.joy: how glad, 0 to 1 */
const folk = (s, g, one, o) => {
  let look = o.look ? 0 : Math.sin(s.life * 0.21 + one.soul.seed * 5) * 0.12,
    down = 0;
  const to = typeof o.look === 'string' ? s.a[o.look] && s.headOf(o.look, 0, _g) : o.look && _g.set(...o.look);
  if (to) {
    const x = to.x - g.position.x,
      z = to.z - g.position.z;
    look = Math.atan2(x, z) - g.rotation.y;
    look = Math.atan2(Math.sin(look), Math.cos(look));
    down = Math.max(
      -0.5,
      Math.min(0.6, Math.atan2(g.position.y + one.b.eye * g.scale.y - (o.sit ? one.b.drop : 0) - to.y, Math.hypot(x, z))),
    );
  }
  one.step(s.life + one.soul.seed, s.dt || 0.016, { joy: Math.max(o.joy || 0, Math.min(1, s.stage.cheer)), look, down, calm: s.calm });
};

// ---------- what a scene can do: these become methods of s
const HELP = {
  act(k, what) {
    this.cine.act(this.a[k], what);
  },
  /** lay a part of a pose over what they are doing, or take it away */
  over(k, pose, on = 1, now) {
    const a = this.a[k];
    if (a.id === 'salkhi') return;
    const old = a.poses.find((p) => p[0] === pose);
    if (old) old[2] = on;
    else if (on) a.poses.push([pose, now ? 1 : 0, 1]);
  },
  gaze(k, at) {
    this.a[k].look2 = at;
  },
  yaw(k, to, by = 0.06) {
    const a = this.a[k];
    let e = to - a.yaw;
    e = Math.atan2(Math.sin(e), Math.cos(e));
    a.yaw += e * Math.min(1, by * this.dt * 60);
    a.turn = Math.PI / 2 - a.yaw;
  },
  sfx(k, v = 1, pan = 0, late = 0) {
    this.cine.snd.play(k, v, pan, late);
  },
  shake(v) {
    this.view.shake = Math.max(this.view.shake, v);
  },
  look(o) {
    this.stage.look(o);
  },
  add(o, x = 0, y = 0, z = 0, ry = 0, k = 1) {
    o.position.set(x, y, z);
    o.rotation.y = ry;
    if (k !== 1) o.scale.setScalar(k);
    this.g.add(o);
    return o;
  },
  /** a prop from the file, with the game's look; spirit is a colour */
  prop(name, x = 0, z = 0, k = 1, ry = 0, o = {}) {
    const n = /^fan(\d)$/.exec(name)?.[1],
      one = n && this.view.folk.one(+n, { ...o, ink: (o.ink ?? 0.006) / k }), // one of the people: js/people.js
      g = one ? one.root : this.view.props[name].clone(true),
      lk = one ? one.lk : toonify(g, (o.ink ?? 0.01) / k);
    if (o.dim) lk.materials.forEach((m) => m.color.multiplyScalar(o.dim));
    if (o.tint) lk.materials.forEach((m) => m.color.multiply(new THREE.Color(o.tint)));
    if (o.spirit) {
      lk.spirit.value = 1;
      lk.flashColor.value.set(o.spirit);
      lk.materials.forEach((m) => (m.transparent = true));
      lk.ink.visible = false;
    }
    if (o.dark) {
      lk.flash.value = 1;
      lk.flashColor.value.set(o.dark);
    }
    g.traverse((m) => {
      if (m.isMesh) m.castShadow = !m.userData.ink && !o.noShadow;
    });
    g.userData.lk = lk;
    if (one) {
      g.userData.folk = one;
      this.tick.push((s) => folk(s, g, one, o));
    }
    return this.add(g, x, o.y || 0, z, ry, k);
  },
  /** a banner whose hair answers to s.wind (0 hangs dead, 1 streams) */
  tug(x, z, o = {}) {
    const g = this.prop(o.black ? 'tug_black' : 'tug_white', x, z, o.k || 1, o.ry ?? 0, o),
      hair = [];
    g.traverse((m) => {
      if (m.isMesh && m.geometry.boundingBox === null) m.geometry.computeBoundingBox();
      if (m.isMesh && !m.userData.ink && m.geometry.boundingBox.min.y > 1.9 && m.geometry.boundingBox.min.y < 2.1) hair.push(m);
    });
    for (const m of hair) m.matrixAutoUpdate = false;
    const ph = x * 1.7 + z;
    this.tick.push((s) => {
      const w = o.wind?.(s) ?? s.wind ?? 0,
        t = s.life,
        k = w * (0.75 + 0.22 * Math.sin(t * 5 + ph) + 0.1 * Math.sin(t * 11 + ph * 2));
      const C = Math.cos(g.rotation.y),
        S = Math.sin(g.rotation.y),
        L = s.lean; // js/aura.js: hair that turns to somebody without any wind
      let c = k * C,
        n = k * S,
        up = Math.min(0.35, k * 0.3);
      if (L?.k) {
        const dx = L.x - g.position.x,
          dz = L.z - g.position.z,
          q = L.k / Math.max(0.4, Math.hypot(dx, dz));
        c += q * (dx * C - dz * S);
        n += q * (dx * S + dz * C);
        up = Math.max(up, 0.22 * L.k);
      }
      for (const m of hair) m.matrix.set(1, -c, 0, 3.16 * c, 0, 1 - up, 0, 3.16 * up, 0, -n, 1, 3.16 * n, 0, 0, 0, 1);
    });
    return g;
  },
  /** ash, crumbs, fallen things: many small flat marks and a few lumps */
  ash(x, z, r, n = 150, c = ['#2b2428', '#4b4045', '#6d6064']) {
    c.forEach((q, j) =>
      this.add(
        MAKE.marks(
          Array.from({ length: n }, () => {
            const a = Math.random() * 6.3,
              d = r * Math.sqrt(Math.random()) * (1 - j * 0.22);
            return [Math.cos(a) * d, Math.sin(a) * d * 0.8, Math.random() * 3, (0.3 + Math.random() * 0.9) * r * 0.95];
          }),
          q,
          0.8,
        ),
        x,
        j * 0.003,
        z,
      ),
    );
  },
  hair(pts, w = 0.006, glow = 0.35) {
    const m = MAKE.line(pts, '#fffaf0', w);
    this.g.add(m);
    if (glow) {
      const mid = pts[Math.floor(pts.length / 2)],
        h = MAKE.glow('#dff1ff', glow * 1.6, 0.4);
      h.position.set(...mid);
      this.g.add(h);
      m.userData.halo = h;
    }
    return m;
  },
  make(k, x, y, z, ry = 0, size = 1, ...args) {
    return this.add(MAKE[k](...args), x, y, z, ry, size);
  },
  /** where one of the three heads is: -1, 0 or 1 */
  headOf(k, n, o = _g) {
    const b = this.a[k].bones[n < 0 ? 'dyn_hR_0' : n > 0 ? 'dyn_hL_0' : 'head'];
    b.updateWorldMatrix(true, false);
    return b.localToWorld(n ? o.set(0.03 * n, 0.2, 0.02) : o.set(0, 0.11, 0.07));
  },
  /** the fire in the stove, or any fire: moves the one warm lamp there is */
  lamp(x, y, z, i = 3, c = '#ff8a3a') {
    const h = this.stage.hearth;
    h.position.set(x, y, z);
    h.color.set(c);
    this.stage.lampI = i;
  },
  fire(x, y, z, k = 1) {
    if (Math.random() > 0.75 * k + 0.2) return;
    const h = Math.random();
    this.fx.add.emit({
      x: x + (h - 0.5) * 0.24 * k,
      y,
      z: z + (Math.random() - 0.5) * 0.2 * k,
      vy: (0.012 + Math.random() * 0.018) * k,
      s: 0.2 * k,
      gs: -0.004 * k,
      life: 28,
      r: 1,
      gc: 0.35 + h * 0.4,
      b: 0.1,
      a: 0.5,
    });
  },
  smoke(x, y, z, o = {}) {
    this.fx.mix.emit({
      x: x + (Math.random() - 0.5) * (o.w || 0.1),
      y,
      z: z + (Math.random() - 0.5) * (o.w || 0.1),
      k: o.k ?? 0,
      vx: o.vx || 0,
      vy: o.vy ?? 0.012,
      vz: o.vz || 0,
      s: o.s || 0.16,
      gs: o.gs ?? 0.004,
      life: o.life || 90,
      r: o.r ?? 0.8,
      gc: o.g ?? 0.78,
      b: o.b ?? 0.8,
      a: o.a ?? 0.3,
      rot: Math.random() * 6,
    });
  },
  spark(x, y, z, o = {}) {
    this.fx.add.emit({ x, y, z, s: 0.05, life: 40, r: 1, gc: 0.85, b: 0.5, a: 0.8, vy: 0.004, ...o });
  },
  /** a ring of sound */
  ring(x, y, z, o = {}) {
    this.fx.add.emit({ x, y, z, k: 2, s: 0.1, gs: 0.03, life: 26, r: 0.55, gc: 0.85, b: 1, a: 0.8, ...o });
  },
  /** the wind itself: long pale lines */
  gust(x, y, z, o = {}) {
    this.fx.add.emit({ x, y, z, k: 1, vx: 0.16, s: 0.03, st: 90, drag: 0.995, life: 34, r: 0.85, gc: 0.95, b: 1, a: 0.5, ...o });
  },
  /** hold a thing in a hand (or at the chest) */
  give(k, at, obj, off = [0, 0, 0], rot = [0, 0, 0]) {
    this.g.add(obj);
    this.held.push([k, at, obj, off, rot]);
    return obj;
  },
  follow() {
    for (const [k, at, obj, off, rot] of this.held) {
      const a = this.a[k];
      if (!a) continue;
      obj.position.copy(a.at(at, _g));
      const y = a.yaw;
      obj.position.x += off[0] * Math.cos(y) + off[2] * Math.sin(y);
      obj.position.z += -off[0] * Math.sin(y) + off[2] * Math.cos(y);
      obj.position.y += off[1];
      obj.rotation.set(rot[0], y + rot[1], rot[2], 'YXZ');
    }
  },
  /** a falcon that flaps */
  falcon(k = 1.25, tint) {
    const g = new THREE.Group();
    for (const n of ['falcon_body', 'falcon_wingL', 'falcon_wingR']) g.add(this.view.props[n].clone(true));
    const lk = toonify(g, 0.007);
    if (tint) lk.materials.forEach((m) => m.color.multiply(new THREE.Color(tint)));
    g.scale.setScalar(k);
    g.flap = 1;
    this.g.add(g);
    g.fold = 0; // 1 is wings laid along the back
    this.tick.push((s) => {
      const w = Math.sin(s.life * 11) * 0.62 * g.flap + (1 - g.flap) * 0.12 * (1 - g.fold);
      for (const c of g.children) {
        const d = c.name.endsWith('wingL') ? 1 : c.name.endsWith('wingR') ? -1 : 0;
        if (d) c.rotation.set(0, d * 1.32 * g.fold, d * w);
      }
    });
    return g;
  },
};
