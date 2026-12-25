// Erkhem in motion: hands that really hold whoever he throws, the light on his palms while they wait, and the quiet after his last blow.
// js/sim.js decides who is caught and where everybody goes; nothing here changes a fight.
import * as THREE from 'three';
import { CHARS } from './data.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z),
  Q = () => new THREE.Quaternion(),
  R = Math.random,
  clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)),
  io = (t) => ((t = clamp(t)), t * t * (3 - 2 * t));
/** which hand holds what, from one frame of a clip to another: the bone, and how thick the body is there.
 *  arm: the arm or leg that he was given, near its end; arm2: the same one, further up */
const GRIP = {
  throwHit: [
    [1, 25, 'L', 'upperarm_L', 0.07],
    [1, 25, 'R', 'hips', 0.13],
    [26, 38, 'L', 'chest', 0.12],
    [26, 38, 'R', 'hips', 0.12],
  ],
  catch: [
    [0, 27, 'L', 'arm', 0.045],
    [0, 27, 'R', 'arm2', 0.05],
    [28, 40, 'L', 'chest', 0.12],
    [28, 40, 'R', 'upperarm_R', 0.06],
  ],
  hook: [
    [2, 28, 'L', 'chest', 0.12],
    [2, 28, 'R', 'upperarm_L', 0.06],
  ],
  both: [
    [0, 21, 'L', 'chest', 0.12],
    [0, 21, 'R', 'hips', 0.13],
    [21, 56, 'L', 'chest', 0.12],
    [21, 56, 'R', 'thigh_R', 0.09],
    [56, 68, 'L', 'chest', 0.12],
    [56, 68, 'R', 'hips', 0.12],
  ],
  cine: [
    [4, 63, 'L', 'upperarm_R', 0.07],
    [4, 63, 'R', 'chest', 0.13],
    [63, 74, 'L', 'upperarm_R', 0.07],
    [76, 111, 'L', 'chest', 0.12],
    [76, 111, 'R', 'hips', 0.13],
    [111, 128, 'L', 'chest', 0.12],
    [111, 128, 'R', 'upperarm_L', 0.06],
  ],
};
const TURN = Object.fromEntries(
  Object.values(CHARS.erkhem.moves)
    .filter((m) => m.hold?.turn)
    .map((m) => [m.hold.clip, m.hold.turn]),
);
const _a = V(),
  _b = V(),
  _c = V(),
  _d = V(),
  _e = V(),
  _q = Q(),
  _r = Q(),
  _m = new THREE.Matrix4(),
  _n = new THREE.Matrix4();

/** goes with every actor called erkhem: the Actor in view.js makes one */
export class Hands {
  constructor(a) {
    this.a = a;
    this.view = a.view;
    this.k = { L: 0, R: 0 };
    this.at = { L: V(), R: V() };
    this.limb = null;
    const play = a.play.bind(a);
    a.play = (c, f, blend) => {
      // the game turns him round in one step, between two poses that look alike from both sides; nothing in between is worth showing
      for (const t of TURN[c] || []) if (f > t - 2 && f < t) f = t - 2;
      this.f = f;
      return play(c, f, blend);
    };
  }
  dispose() {}
  /** which part of him leads a blow, for the line it draws in the air */
  lead(m) {
    return { hp: 'elbowR', chp: 'elbowR', jp: 'elbowR', s2: 'elbowL', hk: 'kneeR', jk: 'kneeR' }[m];
  }
  stiff() {}
  spawn() {
    return false;
  }
  get p() {
    const v = this.view,
      i = v.actors.indexOf(this.a);
    return v.mode === 'fight' && i >= 0 ? v.F?.p[i] : null;
  }
  mine(e) {
    return e.p && this.view.F?.p[e.p.idx] === e.p && this.view.actors[e.p.idx] === this.a;
  }
  event(e) {
    if (!this.mine(e)) return;
    const { fx } = this.view,
      foe = this.view.actors[1 - e.p.idx];
    if (e.type === 'grab') {
      this.limb = e.how === 'catch' ? this.given(foe, e.limb) : null;
      if (e.how === 'catch') {
        // a palm closes on a wrist. That is all there is to see, and for a moment nothing else moves
        const h = this.point(foe, 'arm', _a);
        fx.add.put(2, h.x, h.y, 0.35, 0, 0, 0, 0.1, 13, 1, 0.9, 0.62, 0.95).gs = 0.042;
        for (let i = 0; i < 9; i++) {
          const t = R() * 6.28,
            q = fx.add.put(1, h.x, h.y, 0.3, Math.cos(t) * 0.05, Math.sin(t) * 0.05, 0, 0.03, 12, 1, 0.86, 0.55, 0.9);
          q.st = 40;
          q.drag = 0.86;
        }
        fx.puff(e.p.x, 0, 7, 0.05, 0.16);
        this.view.brute.hold = this.view.amp ? 0.2 : 0.1;
        this.view.duck?.(0.08);
      }
    }
    if (e.type === 'slam') {
      this.ground(e.x, e.big ? 0.5 : 0.35);
      if (this.view.F?.phase === 'fight') this.view.duck?.(0.34); // and the music comes back
    }
    if (e.type === 'cineHit' && e.end) this.ground(e.x, 0.8);
  }
  /** weight: the dust goes out along the ground, low, on both sides, and nothing flies */
  ground(x, k) {
    const { fx } = this.view,
      [r, g, b] = fx.earth || fx.dust;
    for (let i = 0; i < 16 * k; i++) {
      const s = i % 2 ? 1 : -1,
        l = 0.8 + 0.3 * R(),
        q = fx.mix.put(
          4,
          x + s * R() * 0.3,
          0.04 + R() * 0.1,
          -0.3 + R() * 0.8,
          s * (0.05 + R() * 0.09) * k,
          0.004 + R() * 0.006,
          0,
          0.12 + R() * 0.12,
          30 + R() * 20,
          r * l,
          g * l,
          b * l,
          0.75,
        );
      q.gs = 0.007;
      q.drag = 0.92;
      q.rot = R() * 6;
    }
  }

  /** the arm or the leg that came at him: whichever of the four is nearest to him, out of the pair that struck */
  given(foe, move) {
    const c = this.a.at('chest', _b),
      kick = /k$/.test(move || '') && foe.id !== 'salkhi';
    let best = null,
      top = 9;
    for (const [pt, low, up] of [
      ['handR', 'hand_R', 'forearm_R'],
      ['handL', 'hand_L', 'forearm_L'],
      ['footR', 'foot_R', 'shin_R'],
      ['footL', 'foot_L', 'shin_L'],
    ]) {
      if (!foe.bones[low] || !foe.bones[up]) continue;
      const d = Math.abs(foe.at(pt, _a).x - c.x) + (/^foot/.test(pt) === kick ? 0 : 0.6);
      if (d < top) {
        top = d;
        best = [low, up];
      }
    }
    return best;
  }
  /** the place on the other one's body, in the world */
  point(foe, name, out) {
    if (name === 'arm' || name === 'arm2') {
      const [low, up] = this.limb || ['hand_R', 'forearm_R'];
      foe.bones[low].getWorldPosition(out);
      return out.lerp(foe.bones[up].getWorldPosition(_e), name === 'arm' ? 0.1 : 0.85);
    }
    return (foe.bones[name] || foe.bones.chest).getWorldPosition(out);
  }
  /** after both have been posed: the hands go to where they hold */
  late(F) {
    const p = this.p;
    if (!p) return;
    const a = this.a,
      foe = this.view.actors[1 - p.idx],
      on = p.state === 'grab' || (p.state === 'cine' && F.phase !== 'end');
    this.palms(p);
    const L = (on && GRIP[p.clip]) || [];
    for (const s of ['L', 'R']) {
      const g = L.find((q) => q[2] === s && this.f >= q[0] && this.f <= q[1]);
      if (g) {
        const S = a.bones['upperarm_' + s].getWorldPosition(_c),
          T = this.point(foe, g[3], _d);
        T.addScaledVector(_e.copy(S).sub(T).normalize(), g[4]); // the outside of the body, on his side of it
        T.y = Math.max(0.06, T.y);
        this.at[s].copy(T);
      }
      const want = g ? 1 : 0;
      this.k[s] += (want - this.k[s]) * (g ? 0.5 : 0.35);
      if (this.k[s] > 0.02) this.reach(s, this.at[s], io(this.k[s]));
      else this.k[s] = 0;
    }
  }
  /** turns the arm so that the palm is at T (world), as far as the arm is long */
  reach(s, T, k) {
    const a = this.a,
      M = a.model,
      inv = _m.copy(M.matrixWorld).invert(),
      U = a.bones['upperarm_' + s],
      E = a.bones['forearm_' + s],
      pt = a.pt['hand' + s],
      at = (o, v) => v.setFromMatrixPosition(_n.multiplyMatrices(inv, o.matrixWorld));
    const S0 = at(U, V()),
      E0 = at(E, V()),
      P0 = at(pt, V()),
      G = P0.clone().lerp(_a.copy(T).applyMatrix4(inv), k),
      l1 = E0.distanceTo(S0),
      l2 = P0.distanceTo(E0),
      dir = G.sub(S0),
      d = clamp(dir.length(), Math.abs(l1 - l2) + 0.03, l1 + l2 - 0.004);
    dir.normalize();
    const pole = _b.copy(E0).sub(S0);
    pole.addScaledVector(dir, -pole.dot(dir));
    if (pole.lengthSq() < 1e-5) pole.set(0, -1, 0).addScaledVector(dir, dir.y);
    pole.normalize();
    const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d),
      h = Math.sqrt(Math.max(0, l1 * l1 - x * x)),
      E1 = S0.clone().addScaledVector(dir, x).addScaledVector(pole, h),
      P1 = S0.clone().addScaledVector(dir, d),
      dU = Q().setFromUnitVectors(_c.copy(E0).sub(S0).normalize(), _d.copy(E1).sub(S0).normalize());
    this.spin(U, dU);
    U.updateMatrixWorld(true);
    at(E, E0);
    at(pt, P0);
    this.spin(E, _r.setFromUnitVectors(_c.copy(P0).sub(E0).normalize(), _d.copy(P1).sub(E1).normalize()));
    E.updateMatrixWorld(true);
  }
  /** a turn given in the frame of the model, laid over what the bone already does */
  spin(b, q) {
    const par = Q();
    for (let o = b.parent; o && o !== this.a.model; o = o.parent) par.premultiply(o.quaternion);
    b.quaternion.premultiply(par.clone().invert().multiply(q).multiply(par));
  }
  /** while the hands wait, and only then, there is light on the palms: what you see is what the rules say */
  palms(p) {
    if (p.move !== 's1' || p.stop > 0) return;
    const fd = p.fd.s1,
      A = this.view.fx.add;
    if (p.f < fd.s || p.f >= fd.s + fd.a) return;
    const open = p.f === fd.s;
    for (const s of ['handL', 'handR']) {
      const h = this.a.at(s, _a);
      A.put(0, h.x, h.y, 0.32, 0, 0, 0, 0.17, 4, 1, 0.82, 0.42, 0.55);
      if (open) A.put(2, h.x, h.y, 0.34, 0, 0, 0, 0.16, 11, 1, 0.86, 0.5, 0.8).gs = 0.018;
    }
    if (p.f % 5 === 0) {
      // the space between them, where an arm would be welcome
      const l = this.a.at('handL', _a),
        r = this.a.at('handR', _b),
        q = A.put(2, (l.x + r.x) / 2 + p.face * 0.12, (l.y + r.y) / 2, 0.3, 0, 0, 0, 0.44, 12, 1, 0.78, 0.4, 0.34);
      q.gs = -0.03;
    }
  }
}

// ---------- the last blow (js/brute.js asks for these)
/** nothing is added. One man falls, and everything else stops */
export function quiet(B, L) {
  B.view.duck?.(0);
  B.view.stage.cheer = 0;
  B.say('caught', 0.8, L.o.x);
}
/** and when he is down, the dust goes out in a ring as wide as the field, and nobody claps */
export function settles(B, L) {
  const x = L.o.x,
    { fx } = B,
    [r, g, b] = fx.earth || fx.dust;
  B.crater(x, 1.25, 7);
  B.rock(0.14);
  B.kick(0, -1, 3.4, 0.05, x, 0.4);
  B.gust(x, 1.7);
  B.say('sub_h', 1.2, x);
  B.view.stage.cheer = 0;
  for (let i = 0; i < 34 * B.many; i++) {
    const t = (i / 34) * 6.283,
      q = fx.mix.put(
        4,
        x + Math.cos(t) * 0.5,
        0.06,
        Math.sin(t) * 0.35,
        Math.cos(t) * 0.11,
        0.003,
        Math.sin(t) * 0.03,
        0.18,
        54,
        r,
        g,
        b,
        0.7,
      );
    q.gs = 0.009;
    q.drag = 0.955;
    q.rot = R() * 6;
  }
}
/** what comes away from his dress (js/wear.js): silk, and rows of studs with the leather they sat in. He stays dressed */
const strip = (n, x0, front) => [n, (x, y, z, t) => t === 76 && Math.abs(x - x0) < 0.02 && z > 0 === front]; // one strip of silk, by where it hangs
export const PIECES = [
  [1, 'cloth', [strip('s1', -0.03, true)]],
  [1, 'cloth', [strip('s2', 0.08, true)]],
  [1, 'cloth', [strip('s0', -0.03, false)]],
  [1, 'plate', [['stud', (x, y, z) => x < 0 && z > 0.12 && y > 1.3]]],
  [1, 'plate', [['brass', (x, y, z, t) => t === 90 && x > 0.07 && z > 0]]],
  [2, 'cloth', [strip('s4', -0.08, true)]],
  [2, 'cloth', [strip('s1', 0.13, true)]],
  [2, 'cloth', [strip('s3', 0.12, false)]],
  [2, 'cloth', [strip('s0', 0.21, false)]],
  [2, 'plate', [['stud', (x, y, z) => x > 0 && z > 0.1 && y < 1.3]]],
  [2, 'plate', [['stud', (x, y, z) => x < -0.13 && z < -0.08 && y > 1.2]]],
  [2, 'plate', [['brass', (x, y, z, t) => t === 90 && x < -0.07 && z > 0]]],
];
