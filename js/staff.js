// A long pole in two hands. The clips say where the pole is; this makes sure that it is always somebody who holds it there.
//   1. Between two clips nothing is mixed: the new clip begins at once, and what is still missing to it (of every bone, and of the pole as one
//      stiff thing in the space of the body) dies away like a spring that already moves. So the pole has one path, without a jump or a kink.
//   2. Whatever changes that path afterwards (a body in the way, the ground, somebody close by) changes the pole, and the hands go with it.
//   3. Last of all both arms are bent so that the hands lie on the wood. The right hand, the one behind, keeps its place on it; the pole comes to
//      the hand when the arm is too short. The left hand is the guide: the wood may run through it.
// Pure mathematics: no scene, no fight. js/suren.js feeds it, tests/staff.mjs measures it.
import * as THREE from 'three';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z),
  Q = () => new THREE.Quaternion(),
  clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)),
  io = (t) => ((t = clamp(t)), t * t * (3 - 2 * t));
/** a turn as an arrow: its direction is the axis, its length the angle */
const toArrow = (q, out = V()) => {
    const s = q.w < 0 ? -1 : 1,
      v = out.set(q.x * s, q.y * s, q.z * s),
      n = v.length();
    return n < 1e-6 ? v.multiplyScalar(2) : v.multiplyScalar((2 * Math.atan2(n, q.w * s)) / n);
  },
  toTurn = (v, out = Q()) => {
    const a = v.length();
    return a < 1e-7 ? out.set(v.x / 2, v.y / 2, v.z / 2, 1).normalize() : out.setFromAxisAngle(_n.copy(v).divideScalar(a), a);
  },
  _n = V(),
  _x = V(),
  _y = V(),
  _z = V(),
  _q = Q(),
  _r = Q(),
  _m = new THREE.Matrix4(),
  _g = new THREE.Matrix4();
/** the turn that lies along d, with its second axis as near to p as it can be */
const frame = (d, p, out) => {
  _x.copy(d).normalize();
  _y.copy(p).addScaledVector(_x, -p.dot(_x));
  if (_y.lengthSq() < 1e-8) _y.set(_x.y, -_x.x, 0).addScaledVector(_x, 0);
  _y.normalize();
  return out.setFromRotationMatrix(_m.makeBasis(_x, _y, _z.crossVectors(_x, _y)));
};
/** something that is still missing, and how fast it changes: it goes to nothing without ever passing it. w: how quickly, per frame */
const fade = (x, v, w) => {
  const e = Math.exp(-w),
    a = _n.copy(v).addScaledVector(x, w);
  v.addScaledVector(a, -w).multiplyScalar(e);
  x.add(a).multiplyScalar(e);
};
const SIDES = ['R', 'L'];
export const REACH = 0.994; // of an arm that is stretched out

export class Staff {
  /** bones: by name, in the rest pose. butt, tip: both ends of the pole, in the space of its bone */
  constructor(bones, { butt, tip, disc = null }) {
    this.b = bones;
    this.pole = bones.pole;
    this.butt = butt.clone();
    this.axis = tip.clone().sub(butt);
    this.len = this.axis.length();
    this.axis.normalize();
    this.disc = disc; // { s: how far up, r: its radius }: the rim does not go into the ground either
    this.right = this.pole.position.clone(); // before any clip has moved it: the middle of the right fist
    this.grip = this.pole.quaternion.clone();
    // what the clips move, without the hair and the cloth
    this.list = Object.values(bones).filter((b) => !b.name.startsWith('dyn_') && b !== this.pole);
    this.top = bones.hips.parent;
    // the left fist is the right one in a mirror
    const H = this.at(bones.hand_R),
      K = this.at(bones.hand_L);
    this.leftAt = this.right
      .clone()
      .applyQuaternion(H.q)
      .add(H.p)
      .multiply(V(-1, 1, 1))
      .sub(K.p)
      .applyQuaternion(K.q.invert());
    this.pure = new Map(this.list.concat(this.pole).map((b) => [b, { q: b.quaternion.clone(), p: b.position.clone() }]));
    this.off = new Map(this.list.map((b) => [b, { x: V(), v: V(), was: b.quaternion.clone(), last: b.quaternion.clone() }]));
    this.hip = { x: V(), v: V(), was: V(), last: V() };
    this.rod = { x: V(), v: V(), px: V(), pv: V(), s: V(), sv: V() }; // turn, place of the right hand, and (right, left, -) along the wood
    this.now = this.blank(); // as it was in the last frame
    this.old = this.blank(); // and the one before
    this.want = this.blank();
    this.arm = {};
    for (const k of SIDES) {
      const u = bones['upperarm_' + k],
        f = bones['forearm_' + k],
        h = bones['hand_' + k];
      this.arm[k] = { u, f, h, l1: f.position.length(), l2: h.position.length(), at: k === 'R' ? this.right : this.leftAt };
    }
    this.hold = 1;
    this.fresh = true;
    this.w = [0.5, 0.5];
    this.note = {}; // for the tests: what had to be forced
  }
  blank() {
    return { q: Q(), g: V(), r: 1, l: 1.6, on: 1, u: V(0, 1, 0), lo: V() };
  }
  /** before the mixer: it only writes what has changed, so it must find what it wrote */
  before() {
    for (const [b, k] of this.pure) (b.quaternion.copy(k.q), b.position.copy(k.p));
  }
  /** where a bone is in the space of the body */
  at(b, out = { p: V(), q: Q() }) {
    out.p.copy(b.position);
    out.q.copy(b.quaternion);
    for (let o = b.parent; o && o !== this.top; o = o.parent) {
      out.p.applyQuaternion(o.quaternion).add(o.position);
      out.q.premultiply(o.quaternion);
    }
    return out;
  }
  /** the pole as the bones have it now */
  read(o) {
    const P = this.at(this.pole, (this._P ??= { p: V(), q: Q() })),
      H = this.at(this.b.hand_R, (this._H ??= { p: V(), q: Q() })),
      K = this.at(this.b.hand_L, (this._K ??= { p: V(), q: Q() }));
    o.q.copy(P.q);
    o.u.copy(this.axis).applyQuaternion(P.q);
    o.lo.copy(this.butt).applyQuaternion(P.q).add(P.p);
    o.g.copy(this.right).applyQuaternion(H.q).add(H.p);
    o.r = _n.copy(o.g).sub(o.lo).dot(o.u);
    const L = _x.copy(this.leftAt).applyQuaternion(K.q).add(K.p).sub(o.lo);
    o.l = L.dot(o.u);
    o.on = 1 - io((L.addScaledVector(o.u, -o.l).length() - 0.045) / 0.06);
    return o;
  }
  copy(a, b) {
    a.q.copy(b.q);
    a.g.copy(b.g);
    a.u.copy(b.u);
    a.lo.copy(b.lo);
    ((a.r = b.r), (a.l = b.l), (a.on = b.on));
  }
  /** forget what was: the next clip begins where it begins */
  cut() {
    this.fresh = true;
  }
  /**
   * After the mixer has written the pose of a clip.
   * change: a new clip begins (or the same one again). still: the picture stands, nothing goes on. soft: in how many frames, about, the old is gone.
   * bend(o): may move the pole o = { q: turn, g: place of the right hand, r, l: how far up the hands hold, on: is the left hand on it }
   */
  after({ change = false, still = false, soft = 6, bend = null } = {}) {
    for (const [b, k] of this.pure) (k.q.copy(b.quaternion), k.p.copy(b.position));
    const want = this.read(this.want),
      { rod, hip, now, old } = this,
      H = this.b.hips;
    if (this.fresh) {
      for (const o of this.off.values()) (o.x.set(0, 0, 0), o.v.set(0, 0, 0));
      for (const v of [hip.x, hip.v, rod.x, rod.v, rod.px, rod.pv, rod.s, rod.sv]) v.set(0, 0, 0);
      this.hold = want.on;
    } else if (change) {
      this.w = [clamp(3.2 / soft, 0.3, 0.6), clamp(2.9 / soft, 0.28, 0.46)];
      for (const [b, o] of this.off) {
        toArrow(_q.copy(b.quaternion).invert().premultiply(o.last), o.x);
        toArrow(_q.copy(o.was).invert().premultiply(o.last), o.v).clampLength(0, 0.25);
      }
      hip.x.copy(hip.last).sub(H.position);
      hip.v.copy(hip.last).sub(hip.was).clampLength(0, 0.06);
      toArrow(_q.copy(want.q).invert().premultiply(now.q), rod.x);
      const a = rod.x.length();
      if (a > 2.2) {
        // more than half of a half turn: over the top, not through the ground
        toTurn(_y.copy(rod.x).multiplyScalar(0.5), _q);
        if (_z.copy(want.u).applyQuaternion(_q).y < -0.15) rod.x.multiplyScalar((a - 2 * Math.PI) / a);
      }
      toArrow(_q.copy(old.q).invert().premultiply(now.q), rod.v).clampLength(0, 0.3);
      rod.px.copy(now.g).sub(want.g);
      rod.pv.copy(now.g).sub(old.g).clampLength(0, 0.08);
      rod.s.set(now.r - want.r, now.l - want.l, 0);
      rod.sv.set(0, 0, 0);
    }
    if (!still && !this.fresh) {
      const [w, W] = this.w;
      for (const o of this.off.values()) if (o.x.lengthSq() + o.v.lengthSq() > 1e-10) fade(o.x, o.v, w);
      fade(hip.x, hip.v, w);
      fade(rod.x, rod.v, W);
      fade(rod.px, rod.pv, W);
      fade(rod.s, rod.sv, W);
      this.hold += clamp(want.on - this.hold, -0.2, 0.2);
    }
    for (const [b, o] of this.off) if (o.x.lengthSq() > 1e-10) b.quaternion.premultiply(toTurn(o.x, _q));
    H.position.add(hip.x);
    // the pole
    const o = (this.out ??= this.blank());
    this.copy(o, want);
    o.q.premultiply(toTurn(rod.x, _q));
    o.g.add(rod.px);
    o.r += rod.s.x;
    o.l += rod.s.y;
    o.on = this.hold;
    this.lay(o);
    if (!still || this.fresh) {
      // remembered as it is before anything bends it: that is not part of the clip, and goes on by itself
      this.copy(old, this.fresh ? o : now);
      this.copy(now, o);
    }
    bend?.(o, this);
    this.lay(o);
    this.ground(o);
    this.arms(o, want);
    if (!still || this.fresh) {
      for (const [b, k] of this.off) (k.was.copy(this.fresh ? b.quaternion : k.last), k.last.copy(b.quaternion));
      hip.was.copy(this.fresh ? H.position : hip.last);
      hip.last.copy(H.position);
    }
    this.fresh = false;
  }
  /** the direction of the wood and its lower end, from the turn and the right hand */
  lay(o) {
    o.u.copy(this.axis).applyQuaternion(o.q);
    o.lo.copy(o.g).addScaledVector(o.u, -o.r);
  }
  ground(o) {
    let low = Math.min(o.lo.y, o.lo.y + o.u.y * this.len) - 0.02;
    if (this.disc) low = Math.min(low, o.lo.y + o.u.y * this.disc.s - this.disc.r * Math.sqrt(Math.max(0, 1 - o.u.y ** 2)) - 0.005);
    low -= this.floor || 0;
    if (low < 0) ((o.g.y -= low), this.lay(o));
  }
  /** where the wrist has to be, and how the hand is turned, to hold the wood at s; the palm turns with the forearm that comes from e */
  wrist(k, o, s, e, out) {
    const A = this.arm[k],
      c = _x.copy(o.lo).addScaledVector(o.u, s); // the middle of the fist
    out.q.copy(o.q).multiply(A.rel); // as it lay on the wood in the clip
    // turned round the wood until the hand continues the forearm
    const h = _y.copy(A.h.position).normalize(), // along the forearm, in its own space: the hand looks the same way in the rest pose
      a = _z.copy(h).applyQuaternion(out.q),
      b = _n.copy(c).sub(e);
    a.addScaledVector(o.u, -a.dot(o.u));
    b.addScaledVector(o.u, -b.dot(o.u));
    if (a.lengthSq() > 0.02 && b.lengthSq() > 0.0004) {
      const g = Math.atan2(_g_cross(a, b, o.u), a.dot(b)) - A.roll;
      out.q.premultiply(_r.setFromAxisAngle(o.u, Math.atan2(Math.sin(g), Math.cos(g)) * 0.8));
    }
    out.p.copy(A.at).applyQuaternion(out.q).negate().add(c);
    return out;
  }
  arms(o, want) {
    const T = (this._T ??= { p: V(), q: Q() }),
      U = (this._U ??= { p: V(), q: Q() }),
      F = (this._F ??= { p: V(), q: Q() }),
      W = (this._W ??= { p: V(), q: Q() });
    this.note.short = this.note.slide = 0;
    // how each hand lay on the wood in the clip
    for (const k of SIDES) {
      const A = this.arm[k];
      A.free ??= { p: V(), q: Q() };
    }
    this.rel(want);
    for (const k of SIDES) {
      const A = this.arm[k];
      this.at(A.u, U);
      this.at(A.f, F);
      this.at(A.h, A.free);
      const max = (A.l1 + A.l2) * REACH,
        min = Math.abs(A.l1 - A.l2) + 0.05;
      let s = k === 'R' ? o.r : o.l;
      const on = k === 'R' ? 1 : o.on;
      if (on <= 0) continue;
      const side = _side.copy(F.p).sub(U.p); // the elbow stays on its side
      _elbow.copy(F.p);
      for (let i = 0; i < 4; i++) {
        this.wrist(k, o, s, _elbow, T);
        const d = _n.copy(T.p).sub(U.p),
          l = d.length();
        if (l > max) {
          if (k === 'R') {
            // the wood comes to the hand
            o.g.addScaledVector(d, -(l - max) / l);
            this.lay(o);
            this.note.short = Math.max(this.note.short, l - max);
          } else {
            // the wood runs through this hand until the arm can reach
            const along = d.dot(o.u),
              away = Math.sqrt(Math.max(0, l * l - along * along)),
              keep = away < max ? Math.sqrt(max * max - away * away) : 0,
              go = clamp(along, -keep, keep) - along;
            s += go;
            this.note.slide += Math.abs(go);
            this.wrist(k, o, s, _elbow, T);
            if (away > max)
              T.p.sub(
                _n
                  .copy(T.p)
                  .sub(U.p)
                  .multiplyScalar(1 - max / T.p.distanceTo(U.p)),
              );
          }
        }
        this.bend(U.p, T.p, side, A, max, min, _elbow);
      }
      if (k === 'L') o.l = s;
      if (on < 1) {
        // on its way to the wood, or away from it
        T.p.lerp(A.free.p, 1 - on);
        T.q.slerp(A.free.q, 1 - on);
        this.bend(U.p, T.p, side, A, max, min, _elbow);
      }
      this.set(A, U, F, _elbow, T);
      this.at(A.h, W);
      this.note[k] = _n.copy(A.at).applyQuaternion(W.q).add(W.p).sub(_x.copy(o.lo).addScaledVector(o.u, s)).length();
    }
    // the pole hangs from the right hand: written down in its space
    this.at(this.b.hand_R, W);
    W.q.invert();
    this.pole.quaternion.copy(W.q).multiply(o.q);
    this.pole.position.copy(this.butt).applyQuaternion(o.q).negate().add(o.lo).sub(this.at(this.b.hand_R, T).p).applyQuaternion(W.q);
  }
  /** from the clip itself, before anything was moved: the turn of each hand on the wood, and the forearm beside it */
  rel(want) {
    const P = this.pure,
      T = (this._R ??= { p: V(), q: Q() }),
      E = (this._E ??= { p: V(), q: Q() }),
      keep = this.list.map((b) => b.quaternion);
    // the bones as the clip has them
    const back = (this._back ??= this.list.map(() => Q()));
    this.list.forEach((b, i) => (back[i].copy(keep[i]), b.quaternion.copy(P.get(b).q)));
    const hp = _keep.copy(this.b.hips.position);
    this.b.hips.position.copy(P.get(this.b.hips).p);
    for (const k of SIDES) {
      const A = this.arm[k];
      this.at(A.h, T);
      this.at(A.f, E);
      A.rel = (A.rel ??= Q()).copy(want.q).invert().multiply(T.q);
      const a = _z.copy(A.h.position).normalize().applyQuaternion(T.q),
        b = _y.copy(A.at).applyQuaternion(T.q).add(T.p).sub(E.p),
        u = want.u;
      a.addScaledVector(u, -a.dot(u));
      b.addScaledVector(u, -b.dot(u));
      A.roll = a.lengthSq() > 0.02 && b.lengthSq() > 0.0004 ? Math.atan2(_g_cross(a, b, u), a.dot(b)) : 0;
    }
    this.list.forEach((b, i) => b.quaternion.copy(back[i]));
    this.b.hips.position.copy(hp);
  }
  /** the place of the elbow for an arm from a to w that bends towards side */
  bend(a, w, side, A, max, min, out) {
    const d = _x.copy(w).sub(a),
      l = clamp(d.length(), min, max);
    d.normalize();
    const p = _y.copy(side).addScaledVector(d, -side.dot(d));
    if (p.lengthSq() < 1e-6) p.set(0, -1, 0).addScaledVector(d, d.y);
    p.normalize();
    const x = (A.l1 * A.l1 - A.l2 * A.l2 + l * l) / (2 * l);
    return out
      .copy(a)
      .addScaledVector(d, x)
      .addScaledVector(p, Math.sqrt(Math.max(0, A.l1 * A.l1 - x * x)));
  }
  /** turn the upper arm to the elbow and the forearm to the wrist, both round their own hinge */
  set(A, U, F, e, T) {
    const H = A.free,
      a0 = _a.copy(F.p).sub(U.p),
      b0 = _b.copy(H.p).sub(F.p),
      a1 = _c.copy(e).sub(U.p),
      b1 = _d.copy(T.p).sub(e),
      n0 = _h.crossVectors(a0, b0),
      n1 = _i.crossVectors(a1, b1);
    if (n0.lengthSq() < 1e-7) n0.copy(n1);
    if (n1.lengthSq() < 1e-7) n1.copy(n0);
    const up = frame(a1, n1, _q1)
        .multiply(frame(a0, n0, _q2).invert())
        .multiply(U.q),
      fo = frame(b1, n1, _q3)
        .multiply(frame(b0, n0, _q4).invert())
        .multiply(F.q),
      P = this.at(A.u.parent, (this._p ??= { p: V(), q: Q() }));
    A.u.quaternion.copy(P.q.invert()).multiply(up);
    A.f.quaternion.copy(up).invert().multiply(fo);
    A.h.quaternion.copy(fo).invert().multiply(T.q);
  }
}
const _g_cross = (a, b, u) => u.x * (a.y * b.z - a.z * b.y) + u.y * (a.z * b.x - a.x * b.z) + u.z * (a.x * b.y - a.y * b.x),
  _side = V(),
  _elbow = V(),
  _keep = V(),
  _a = V(),
  _b = V(),
  _c = V(),
  _d = V(),
  _h = V(),
  _i = V(),
  _q1 = Q(),
  _q2 = Q(),
  _q3 = Q(),
  _q4 = Q();
