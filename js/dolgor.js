// Grandmother Dolgor in a fight: what her hands hold, the nine strands on her wrists, her tea, her song, her wind,
// the shadow play on the wall, and what she says while it goes on. js/sim.js decides what hits; nothing here changes a fight.
import * as THREE from 'three';
import { toonify } from './toon.js';
import { MAKE } from './cine.js';
import { white } from './ger.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z),
  R = Math.random,
  clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)),
  io = (t) => ((t = clamp(t)), t * t * (3 - 2 * t)),
  span = (f, a, b) => io((f - a) / (b - a)),
  /** up from a to b, stays, down from c to d */
  hill = (f, a, b, c, d) => span(f, a, b) * (1 - span(f, c, d)),
  _a = V(),
  _b = V(),
  _c = V(),
  _d = V();
const N = 9, // strands, five on the left wrist and four on the right
  K = 13, // points in each
  LEN = 0.92,
  TABLE = 1.85; // where the low table stands (js/ger.js)

// ---------- things for her hands. The grip is at the origin and the thing points along +y
const std = (color, o) => new THREE.MeshStandardMaterial({ color, ...o }),
  lathe = (pts, n = 22) =>
    new THREE.LatheGeometry(
      pts.map((p) => new THREE.Vector2(...p)),
      n,
    );
const solid = (geo, mat) => white(new THREE.Mesh(geo, mat));
const metal = (color, gloss) => {
  const m = std(color, { side: THREE.DoubleSide });
  m.userData = { kind: 'metal', gloss };
  return m;
};
const THINGS = {
  ladle() {
    const g = new THREE.Group(),
      cu = metal('#c98744', 0.45);
    g.add(solid(new THREE.CylinderGeometry(0.0095, 0.012, 0.44, 8).translate(0, 0.14, 0), cu));
    const b = solid(
      lathe([
        [0.001, -0.052],
        [0.03, -0.048],
        [0.054, -0.026],
        [0.064, 0.004],
        [0.058, 0.004],
        [0.048, -0.022],
        [0.026, -0.04],
        [0.001, -0.044],
      ]),
      cu,
    );
    b.rotation.x = -1.15; // the bowl opens back and up
    b.position.set(0, 0.395, 0.03);
    const t = new THREE.Mesh(new THREE.CircleGeometry(0.055, 18).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#d9a878' }));
    t.position.y = -0.006;
    white(t).material.userData.outline = 0;
    b.add(t);
    const hook = solid(new THREE.TorusGeometry(0.018, 0.006, 6, 12, 4.4), cu);
    hook.position.y = -0.095;
    g.add(b, hook);
    return g;
  },
  kettle() {
    const g = new THREE.Group(),
      cu = metal('#8d9096', 0.55),
      dk = metal('#4a4348', 0.3);
    g.add(
      solid(
        lathe([
          [0.001, 0.09],
          [0.085, 0.09],
          [0.118, 0.13],
          [0.122, 0.19],
          [0.085, 0.265],
          [0.06, 0.275],
          [0.058, 0.29],
          [0.03, 0.305],
          [0.001, 0.31],
        ]).translate(0, 0, 0),
        cu,
      ),
    );
    g.children[0].rotation.x = Math.PI; // swung by the handle: the bottom of it goes first
    g.children[0].position.y = 0.42;
    const h = solid(new THREE.TorusGeometry(0.1, 0.01, 6, 18, Math.PI).rotateZ(Math.PI), dk);
    h.position.y = 0.12;
    const s = solid(new THREE.CylinderGeometry(0.014, 0.028, 0.16, 10), cu);
    s.position.set(0, 0.215, -0.14);
    s.rotation.x = 0.85;
    g.add(h, s);
    return g;
  },
  boots() {
    const g = new THREE.Group(),
      b = MAKE.boots(),
      lace = new THREE.MeshBasicMaterial({ color: '#efe3c8' });
    b.rotation.x = Math.PI; // they hang from their own laces, so in a swing the soles go first
    b.position.y = 0.62;
    b.scale.setScalar(0.92);
    g.add(b);
    for (const z of [-0.1, 0.08]) {
      const a = V(0, 0.01, 0),
        c = V(0, 0.3, z),
        l = new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(a, c), 1, 0.006, 5), lace);
      g.add(l);
    }
    g.userData.plain = 1;
    return g;
  },
  shears() {
    const g = MAKE.shears();
    g.scale.setScalar(1.45);
    g.position.y = 0.17;
    const q = new THREE.Group();
    q.add(g);
    q.userData.plain = 1;
    return q;
  },
};
/** what comes out from behind her back: clip, first and last frame */
const LEFT = {
  chp: ['kettle', 2, 27],
  s1: ['kettle', 1, 14],
  hk: ['boots', 4, 28],
  s3: ['shears', 3, 27],
};
/** no ladle in the hand: it lies on the floor, or it is tucked away */
const DROPPED = { sink: 24, knee: 0, lose: 0 },
  TUCKED = { win: 70 };
const CALM = { vic: 0.04, knee: 0.16, sink: 0.3, lose: 0.2, win: 0.35, timeup: 0.4, listen: 0.05 };

const STILL = 42, // the frame of The Wind I Kept at which her hands open (js/data.js)
  DARK = { key: ['#c98f6a', 1.0], hemi: ['#6d5a86', '#1c1230', 0.8], lamp: 0.9 };

/** puts a fighter called dolgor on her feet: view.setActors calls this. Cutscenes use the same model without any of it */
export class Granny {
  constructor(a, foe) {
    this.a = a;
    this.foe = foe;
    this.view = a.view;
    this.t = 0;
    // her bowl stays on the table. The ink outline is a second mesh with the same geometry
    const bowl = new Set();
    a.model.traverse((o) => o.isMesh && /^(bone|tea)$/.test(o.material.name || '') && bowl.add(o.geometry));
    a.model.traverse((o) => bowl.has(o.geometry) && (o.visible = false));
    const play = a.play.bind(a);
    a.play = (c, f, blend) => ((this.f = f), play(c === 'idle' ? a.c.stand : c, f, blend));
    this.hold = { L: this.grip('L'), R: this.grip('R') };
    this.it = {};
    for (const k in THINGS) {
      const g = THINGS[k]();
      if (!g.userData.plain) toonify(g, 0.005);
      g.traverse((o) => o.isMesh && ((o.castShadow = !o.userData.ink), (o.frustumCulled = false)));
      g.visible = false;
      (k === 'ladle' ? this.hold.R : this.hold.L).add(g);
      this.it[k] = g;
    }
    a.pt.tip = new THREE.Object3D(); // the far end of what the left hand swings
    a.pt.tip.position.y = 0.42;
    this.hold.L.add(a.pt.tip);
    this.floor = THINGS.ladle();
    toonify(this.floor, 0.005);
    this.floor.rotation.set(Math.PI / 2, 0.5, 0.9, 'YXZ');
    this.floor.position.set(0.5, 0.05, 0.42);
    this.floor.visible = false;
    a.root.add(this.floor);
    this.strands();
    const phys = a.physics.bind(a),
      dispose = a.dispose.bind(a);
    a.physics = (w) => {
      phys(w);
      this.tick();
    };
    a.dispose = () => {
      dispose();
      this.dispose();
    };
  }
  /** a place in the hand that follows the bone: +y along what is held, -z back along the arm */
  grip(s) {
    const a = this.a,
      sk = a.look.skeleton,
      [bone, x, y, z] = a.fd._pts['hand' + s],
      i = sk.bones.findIndex((b) => b.name === bone),
      inv = sk.boneInverses[i],
      at = (x, y, z) => V(x, z, -y).applyMatrix4(inv), // Blender's axes to the bone's
      o = new THREE.Object3D(),
      p = at(x, y, z),
      up = at(x, y - 1, z)
        .sub(p)
        .normalize(),
      m = s === 'L' ? 1 : -1,
      back = at(x + 0.72 * m, y, z - 0.694)
        .sub(p)
        .normalize(),
      side = V().crossVectors(up, back).normalize();
    back.crossVectors(side, up);
    o.position.copy(p);
    o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(side, up, back));
    sk.bones[i].add(o);
    return o;
  }
  strands() {
    this.S = Array.from({ length: N }, (_, i) => ({
      side: i < 5 ? 'L' : 'R',
      a: (i * 2.4) % 6.283,
      len: LEN * (0.82 + ((i * 7) % 5) * 0.075),
      p: Array.from({ length: K }, () => V()),
      q: Array.from({ length: K }, () => V()),
    }));
    this.fresh = 1;
    const make = (color, w, order) => {
      const g = new THREE.BufferGeometry(),
        ix = [];
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * K * 6), 3).setUsage(THREE.DynamicDrawUsage));
      for (let i = 0; i < N; i++)
        for (let j = 0; j < K - 1; j++) {
          const o = (i * K + j) * 2;
          ix.push(o, o + 1, o + 2, o + 1, o + 3, o + 2);
        }
      g.setIndex(ix);
      const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, fog: false }));
      m.frustumCulled = false;
      m.renderOrder = order;
      m.userData.w = w;
      this.view.scene.add(m);
      return m;
    };
    this.ink = make('#2a1720', 0.0135, 0);
    this.hair = make('#fffaf0', 0.0085, 1);
  }
  dispose() {
    for (const m of [this.ink, this.hair]) {
      m.removeFromParent();
      m.geometry.dispose();
      m.material.dispose();
    }
    this.sayE?.remove();
    this.endPlay();
    this.patch?.removeFromParent();
  }
  /** where strand s should be when she uses it: [how strongly, function(u, out)], u from 0 at the wrist to 1 at the tip */
  aim(s, i, c, f, face) {
    const x0 = this.a.root.position.x,
      o = this.foe?.root.position,
      far = (d) => x0 + face * d,
      spread = (i - 4) * 0.045,
      w = (u, k = 1) => Math.sin(u * 8 - this.t * 0.9 + i) * 0.05 * k * (1 - u * 0.5);
    if (c === 'hp' && s.side === 'L') {
      const go = span(f, 8, 12);
      return [
        hill(f, 7, 10, 17, 25),
        (u, v, r) =>
          v.set(
            r.x + (far(0.35 + 1.4 * go) - r.x) * u,
            r.y + (1.12 + spread * 1.6 - r.y) * u + Math.sin(u * 3.1) * 0.18 * (1 - go) + w(u),
            r.z + 0.1 * u + spread,
          ),
      ];
    }
    if (c === 'chk' && s.side === 'L') {
      const go = span(f, 6, 10),
        a = 0.9 - 1.7 * span(f, 8, 16);
      return [
        hill(f, 5, 9, 17, 26),
        (u, v, r) =>
          v.set(
            r.x + (far(0.3 + 1.28 * go * Math.cos(a * 0.7)) - r.x) * u,
            r.y + (0.08 + (i % 3) * 0.05 - r.y) * Math.min(1, u * 1.6),
            r.z + (a * 0.75 - r.z) * u + w(u),
          ),
      ];
    }
    if (c === 's2') {
      const got = this.foe && this.F?.p[1 - this.i]?.state === 'hit' && f > 13,
        go = span(f, 9, 14),
        d = got ? Math.abs(o.x - x0) : 0.4 + 2.1 * go;
      return [
        hill(f, 8, 12, got ? 34 : 24, got ? 44 : 34),
        (u, v, r) =>
          v.set(
            r.x + (far(d) - r.x) * u,
            r.y + (1.0 + spread * 2.2 - r.y) * u + Math.sin(u * 3.14) * (0.1 - f * 0.003) + w(u, got ? 0.3 : 1),
            r.z + (0.16 * (i % 2 ? 1 : -1) - r.z) * u,
          ),
      ];
    }
    if ((c === 'sup3' && f > 7) || (c === 'cine' && f < 205)) {
      // round and round, but loosely: a scarf, not a rope
      const X = o ? o.x : far(1.3),
        go = c === 'cine' ? 1 : span(f, 7, 12),
        k = c === 'cine' ? 1 - span(f, 186, 204) : hill(f, 7, 11, 30, 44);
      return [
        k,
        (u, v, r) => {
          const e = clamp((u - 0.45) / 0.55),
            b = clamp(u / 0.45),
            a = e * 3.2 + i * 0.35 - 0.6 + this.t * 0.03,
            y = 0.35 + (i % 5) * 0.17 + e * 0.1;
          v.set(r.x + (X - face * 0.3 - r.x) * b * go, r.y + (y - r.y) * b + Math.sin(b * 3.14) * 0.12, r.z + 0.25 * b);
          if (e > 0) v.set(X - face * Math.cos(a) * 0.31, y, Math.sin(a) * 0.27 + 0.02);
        },
      ];
    }
    if (c === 'sup') {
      const k = hill(f, 14, 40, 96, 112),
        a0 = this.t * (0.16 + 0.02 * (i % 3)) + (i / N) * 6.283;
      return [
        k * 0.55,
        (u, v, r) =>
          v.set(
            r.x + Math.cos(a0 + u * 2) * u * (0.9 + (i % 3) * 0.25),
            r.y + 0.25 + u * 0.9 + (i % 4) * 0.09,
            r.z + Math.sin(a0 + u * 2) * u * 0.8,
          ),
      ];
    }
    if (c === 'dashF' || c === 'jump' || c === 'jp' || c === 'jk')
      return [
        0.35,
        (u, v, r) =>
          v.set(r.x + (c === 'dashF' ? face : 0.15) * u * 0.85, r.y + u * (c === 'dashF' ? 0.16 : 0.8), r.z + spread * u * 3 + w(u)),
      ];
    if (c === 'knee' || (c === 'sink' && f > 36)) {
      // all nine in one fist, against her chest, and the ends still trying to leave
      const L = this.a.bones.hand_L.getWorldPosition(_d);
      return [
        0.4 * (c === 'knee' ? 1 : span(f, 36, 60)),
        (u, v, r) => {
          const b = s.side === 'L' ? 1 : clamp(u / 0.35),
            e = s.side === 'L' ? u : clamp((u - 0.35) / 0.65),
            n = this.t * 0.045 + i * 0.9;
          v.set(
            r.x + (L.x - r.x) * b + spread * 1.9 * Math.sqrt(e) + face * (0.05 + 0.09 * Math.sin(n - e * 3)) * e,
            r.y + (L.y - r.y) * b - 0.05 * Math.sin(b * 3.14) - e * s.len * 0.6,
            r.z + (L.z + 0.05 - r.z) * b + 0.09 * e + 0.05 * Math.cos(n * 0.8 - e * 2) * e,
          );
        },
      ];
    }
    if (c === 'lose')
      return [
        0.2,
        (u, v, r) =>
          v.set(
            r.x + face * (0.05 + 0.1 * u) + spread * 1.4,
            r.y - u * 0.62 + 0.02 * Math.sin(this.t * 0.05 + i + u * 3),
            r.z + 0.12 + 0.05 * Math.sin(i * 2),
          ),
      ];
    return null;
  }
  tick() {
    const a = this.a,
      c = a.name,
      f = this.f ?? 0,
      face = a.face,
      st = this.view.stage;
    this.t++;
    if (this.F) this.F.p.forEach((p, i) => p.id === a.id && (this.i = i));
    // the room holds its breath when she kneels or listens
    const calm = CALM[c] ?? 1;
    if (st.live) st.calm = this.F?.phase === 'yield' ? 0.12 : calm;
    // ---- hands
    const L = LEFT[c];
    for (const k in this.it) {
      const g = this.it[k];
      let on = 0;
      if (k === 'ladle') on = f >= (DROPPED[c] ?? 1e9) || f >= (TUCKED[c] ?? 1e9) ? 0 : 1;
      else if (L && L[0] === k) on = hill(f, L[1], L[1] + 3, L[2] - 3, L[2]);
      g.visible = on > 0.02 && a.root.visible;
      if (g.visible) g.scale.setScalar(on);
    }
    this.floor.visible = f >= (DROPPED[c] ?? 1e9) && a.root.visible;
    if (this.it.shears.visible) {
      const snap = c === 's3' && f > 8 ? -0.02 : -0.24;
      this.it.shears.traverse((o) => o.userData.blade && (o.rotation.z = o.userData.blade * snap));
    }
    const fx = this.view.fx;
    if (this.it.ladle.visible && this.t % 11 === 0) this.steam(this.it.ladle, 0.4);
    if (this.it.kettle.visible && this.t % 2 === 0) this.steam(this.it.kettle, 0.3);
    if (c === 'chp' && f >= 6 && f <= 14) {
      this.it.kettle.getWorldPosition(_a);
      for (let i = 0; i < 3; i++)
        fx.mix.emit({
          x: _a.x + face * 0.1,
          y: _a.y + 0.2,
          z: 0.3,
          k: 0,
          vx: face * (0.01 + R() * 0.04),
          vy: 0.05 + R() * 0.05,
          g: 0.005,
          s: 0.05 + R() * 0.04,
          life: 26,
          r: 0.86,
          gc: 0.52,
          b: 0.3,
          a: 0.95,
        });
    }
    // ---- strands
    const blow = (this.hurt = (this.hurt || 0) * 0.88);
    const slack = calm * (0.75 + 0.25 * Math.sin(this.t * 0.021));
    for (let i = 0; i < N; i++) {
      const s = this.S[i],
        h = a.bones['hand_' + s.side].getWorldPosition(_a),
        aim = this.aim(s, i, c, f, face),
        n = this.t;
      h.x += Math.cos(s.a) * 0.03;
      h.z += Math.sin(s.a) * 0.03;
      s.p[0].copy(h);
      const seg = s.len / (K - 1);
      for (let j = 1; j < K; j++) {
        const p = s.p[j],
          q = s.q[j],
          u = j / (K - 1);
        if (this.fresh) {
          p.set(h.x - face * u * 0.5, h.y + u * 0.3, h.z);
          q.copy(p);
        }
        const vx = clamp(p.x - q.x, -0.2, 0.2) * 0.86,
          vy = clamp(p.y - q.y, -0.2, 0.2) * 0.86,
          vz = clamp(p.z - q.z, -0.2, 0.2) * 0.86;
        q.copy(p);
        const g1 = Math.sin(n * 0.047 + i * 1.3 + u * 2.2),
          g2 = Math.sin(n * 0.083 + i * 2.1 - u * 3.1);
        // wind goes round in here, so it comes from everywhere: mostly up and behind her
        p.x += vx + (-face * (0.0052 + 0.004 * g1) - face * blow * 0.012) * slack;
        p.y += vy + (0.0046 + 0.0042 * g2 + blow * 0.004) * slack - 0.0034;
        p.z += vz + 0.0036 * Math.cos(n * 0.06 + i) * slack;
        if (aim) {
          aim[1](u, _b, h);
          const k = aim[0] * (0.35 + 0.65 * aim[0]);
          _c.copy(p);
          p.lerp(_b, k);
          q.add(_c.sub(p).multiplyScalar(-k)); // moved, not thrown
        }
        if (j > 1 && (!aim || aim[0] < 0.5)) {
          // hair keeps its line: it bends, it does not curl
          _c.copy(s.p[j - 1])
            .multiplyScalar(2)
            .sub(s.p[j - 2]);
          p.lerp(_c, 0.2);
        }
        if (!aim || aim[0] < 0.6) {
          _c.copy(p).sub(s.p[j - 1]);
          const d = _c.length() || 1e-5;
          p.copy(s.p[j - 1]).addScaledVector(_c, (d > seg ? seg + (d - seg) * (aim ? aim[0] : 0) : Math.max(d, seg * 0.8)) / d);
        }
        if (p.y < 0.03) p.y = 0.03;
      }
    }
    this.fresh = a.resetDyn > 1 ? 1 : 0;
    this.draw();
    this.hush(c, f);
    if (this.show) this.shadows(f);
    if (c !== 'cine' && this.show) this.endPlay();
  }
  draw() {
    const vis = this.a.root.visible;
    for (const m of [this.ink, this.hair]) {
      m.visible = vis;
      const b = m.geometry.attributes.position;
      let o = 0;
      for (let i = 0; i < N; i++)
        for (let j = 0; j < K; j++) {
          const P = this.S[i].p,
            p = P[j],
            q = P[Math.min(K - 1, j + 1)],
            r = P[Math.max(0, j - 1)];
          let dx = q.x - r.x,
            dy = q.y - r.y;
          const l = Math.hypot(dx, dy) || 1e-5,
            w = (m.userData.w * (1 - 0.72 * (j / (K - 1)) ** 2)) / l;
          dx *= w;
          dy *= w;
          const z = p.z + (m === this.hair ? 0.012 : 0);
          b.setXYZ(o++, p.x - dy, p.y + dx, z);
          b.setXYZ(o++, p.x + dy, p.y - dx, z);
        }
      b.needsUpdate = true;
    }
  }
  steam(o, up) {
    _d.set(0, up, 0);
    o.localToWorld(_d);
    this.view.fx.add.emit({
      x: _d.x,
      y: _d.y + 0.05,
      z: _d.z + 0.1,
      vy: 0.011,
      vx: (R() - 0.5) * 0.006,
      s: 0.05,
      gs: 0.003,
      life: 34,
      r: 0.95,
      gc: 0.9,
      b: 0.82,
      a: 0.16,
    });
  }

  /** before the big one the wind stops: silk hangs, the light goes down, nothing moves. Then all of it at once */
  hush(c, f) {
    const st = this.view.stage,
      on = c === 'sup' && f < STILL,
      was = this.dark || 0;
    if (!st.live || this.show) return;
    if (on) {
      st.gust *= 0.88;
      this.still = 1;
    }
    this.dark = on ? Math.min(1, was + 0.06) : was > 0.03 ? was * 0.6 : 0;
    if (this.dark || was) st.look(null, DARK, this.dark);
    if (this.still && !on) {
      this.still = 0;
      if (c === 'sup') this.burst(this.a.root.position.x, 3.4);
    }
  }
  burst(x, k) {
    const { fx, stage } = this.view;
    if (!stage.live) return;
    stage.gust = k;
    this.view.shake = Math.max(this.view.shake, k * 0.05);
    for (let i = 0; i < k * 14; i++) {
      const a = (i / (k * 14)) * 6.283 + R() * 0.3,
        q = 0.1 + R() * 0.14;
      fx.add.emit({
        x: x + Math.cos(a) * 0.3,
        y: 1.2 + Math.sin(a) * 0.3,
        z: 0.1,
        k: 1,
        vx: Math.cos(a) * q,
        vy: Math.sin(a) * q * 0.6,
        drag: 0.96,
        s: 0.06,
        st: 100,
        life: 26,
        r: 0.86,
        gc: 0.95,
        b: 1,
        a: 0.8,
      });
    }
    for (const s of [0.4, 0.8]) fx.add.emit({ x, y: 1.1, z: 0.12, k: 2, s, gs: 0.12, life: 20, r: 0.85, gc: 0.94, b: 1, a: 0.5 });
    for (let i = 0; i < 6; i++) fx.puff(x + (i - 2.5) * 0.35, 0, 2, 0.09, 0.3);
  }

  // ---------- events of the fight
  event(e) {
    const { view } = this,
      fx = view.fx;
    if (e.type === 'hit' && e.o?.id === this.a.id) {
      this.hurt = e.heavy ? 5 : 3; // the strands take it for her
      for (let i = 0; i < (e.heavy ? 9 : 4); i++)
        fx.add.emit({
          x: e.x,
          y: e.y + (R() - 0.5) * 0.4,
          z: 0.3,
          k: 1,
          vx: e.dir * (0.03 + R() * 0.09),
          vy: (R() - 0.3) * 0.07,
          drag: 0.93,
          s: 0.035,
          st: 120,
          life: 18,
          r: 1,
          gc: 0.98,
          b: 0.9,
          a: 0.85,
        });
    }
    if (e.type === 'knock') {
      // the door is where we are: cold light comes in from there
      this.patch ??= this.light();
      this.patch.userData.t = 0;
      this.patch.position.x = e.x;
    }
    if (e.type === 'cine' && e.p.id === this.a.id) this.beginPlay();
    if (e.type === 'go' && this.F?.opt.gifts) this.burst(e.p?.x ?? this.a.root.position.x, 2.2); // no more tea
    if (e.type === 'gift') this.gift(e);
  }
  light() {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(1.5, 3.4).rotateX(-Math.PI / 2),
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { k: { value: 0 } },
        vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:
          'varying vec2 u;uniform float k;void main(){float w=.5-.18*u.y;float a=smoothstep(w,w-.1,abs(u.x-.5))*(1.-u.y*.9);gl_FragColor=vec4(vec3(.55,.75,1.),a*k*.5);\n#include <colorspace_fragment>\n}',
      }),
    );
    m.position.set(0, 0.03, 0.8);
    m.renderOrder = 4;
    this.view.scene.add(m);
    return m;
  }
  /** every step of the fight */
  step(F) {
    this.F = F;
    if (this.patch) {
      const t = ++this.patch.userData.t;
      this.patch.material.uniforms.k.value = hill(t, 0, 10, 52, 74);
      this.patch.visible = t < 76;
    }
  }
  /** one white hair comes down out of the roof ring to the hero's banner */
  gift(e) {
    const fx = this.view.fx,
      x = e.p.x;
    for (let i = 0; i < 6; i++) {
      const n = 16 + i * 3;
      fx.add.emit({
        x: 0,
        y: 3.1,
        z: -1.6,
        k: 1,
        vx: (x - 0) / n,
        vy: (1.5 - 3.1) / n,
        vz: 1.8 / n,
        drag: 1,
        s: 0.05,
        st: 90,
        life: n,
        r: 1,
        gc: 0.98,
        b: 0.88,
        a: 0.95,
      });
    }
    for (let i = 0; i < 5; i++) fx.aura(x, 0.1, [0.62, 0.9, 1]);
    fx.add.emit({ x, y: 1.1, z: 0.2, k: 2, s: 0.2, gs: 0.045, life: 14, r: 0.7, gc: 0.92, b: 1, a: 0.5 });
    if (e.n === 5) this.view.guest('mount', x - 3.4, -0.8, 0.13, 50, '#c8f0ff'); // and the one who carries them
  }
  // ---------- what flies
  spawn(q) {
    if (!/^(tea|puddle|song|gale)$/.test(q.kind)) return false;
    const g = new THREE.Group();
    if (q.kind === 'tea') {
      const m = new THREE.MeshBasicMaterial({ color: '#d9a06a' });
      for (const [x, y, r] of [
        [0, 0, 0.085],
        [-0.12, 0.03, 0.06],
        [0.1, -0.02, 0.05],
        [-0.2, 0.07, 0.04],
      ]) {
        const s = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), m);
        s.position.set(x, y, 0);
        g.add(s);
      }
    }
    if (q.kind === 'puddle') {
      const p = MAKE.flat(0.42, '#9c6236', 0.92);
      p.scale.z = 0.5;
      const h = MAKE.flat(0.3, '#d9a878', 0.95);
      h.scale.z = 0.45;
      h.position.set(-0.03, 0.006, -0.02);
      g.add(p, h);
      for (let i = 0; i < 12; i++)
        this.view.fx.mix.emit({
          x: q.x,
          y: 0.08,
          z: 0.2,
          k: 0,
          vx: (R() - 0.5) * 0.09,
          vy: 0.03 + R() * 0.05,
          g: 0.005,
          s: 0.04 + R() * 0.03,
          life: 22,
          r: 0.86,
          gc: 0.52,
          b: 0.3,
          a: 0.95,
        });
    }
    g.position.set(q.x, q.kind === 'puddle' ? 0.02 : q.y, 0);
    this.view.scene.add(g);
    this.view.pv.set(q.id, g);
    return true;
  }
  fly(q, g) {
    const fx = this.view.fx,
      d = Math.sign(q.vx) || 1,
      t = q.t;
    if (q.kind === 'tea') {
      g.position.set(q.x, q.y, 0.05);
      g.rotation.z = Math.atan2(q.vy, q.vx);
      fx.mix.emit({
        x: q.x - d * 0.12,
        y: q.y,
        z: 0.05,
        k: 0,
        vx: q.vx * 0.4,
        vy: q.vy * 0.4,
        g: 0.003,
        s: 0.05 + R() * 0.03,
        life: 14,
        r: 0.86,
        gc: 0.52,
        b: 0.3,
        a: 0.9,
      });
      if (t % 2) fx.add.emit({ x: q.x, y: q.y + 0.05, z: 0.1, vy: 0.012, s: 0.1, gs: 0.003, life: 22, r: 0.95, gc: 0.9, b: 0.82, a: 0.2 });
    } else if (q.kind === 'puddle') {
      const k = hill(t, 0, 4, q.life - 14, q.life);
      g.scale.set(Math.max(0.01, k), 1, Math.max(0.01, k));
      if (t % 4 === 0)
        fx.add.emit({
          x: q.x + (R() - 0.5) * 0.6,
          y: 0.08,
          z: 0.1 + (R() - 0.5) * 0.2,
          vy: 0.014,
          s: 0.09,
          gs: 0.004,
          life: 30,
          r: 0.95,
          gc: 0.9,
          b: 0.82,
          a: 0.24,
        });
    } else if (q.kind === 'song') {
      // rings of breath, slow and low
      if (t % 7 === 1)
        for (const [s, a] of [
          [0.5, 0.42],
          [0.34, 0.26],
        ])
          fx.add.emit({ x: q.x, y: q.y + 0.08, z: 0.15, k: 2, vx: q.vx, s, gs: 0.004, life: 24, r: 0.78, gc: 0.88, b: 1, a });
      if (t % 5 === 0)
        fx.add.emit({
          x: q.x + (R() - 0.5) * 0.5,
          y: 0.2 + R() * 0.9,
          z: 0.2,
          k: 0,
          vx: q.vx * 0.8,
          vy: 0.006,
          s: 0.05,
          life: 40,
          r: 1,
          gc: 0.95,
          b: 0.75,
          a: 0.7,
        });
    } else if (q.kind === 'gale') {
      for (let i = 0; i < 4; i++) {
        const y = 0.1 + R() * 1.9;
        fx.add.emit({
          x: q.x - d * R() * 0.8,
          y,
          z: -0.3 + R() * 0.8,
          k: 1,
          vx: d * (0.16 + R() * 0.08),
          vy: Math.sin(t * 0.4 + y * 3) * 0.02,
          drag: 0.985,
          s: 0.055,
          st: 90,
          life: 18,
          r: 0.86,
          gc: 0.95,
          b: 1,
          a: 0.75,
        });
      }
      if (t % 3 === 0) fx.puff(q.x, 0, 1, 0.07, 0.2);
      this.view.shake = Math.max(this.view.shake, 0.03);
    }
  }
  // ---------- the shadow play: two people nobody sees stand between the lamp and the wall
  beginPlay() {
    this.endPlay();
    const { view, a, foe } = this,
      cast = (id) => {
        const b = view.make(id);
        b.root.traverse((o) => {
          if (!o.isMesh) return;
          if (o.userData.ink) o.visible = false;
          else {
            o.material = o.material.clone();
            o.material.colorWrite = o.material.depthWrite = false;
          }
        });
        b.trail.m.visible = b.trail2.m.visible = false;
        return b;
      };
    this.show = { you: cast(foe.id), her: cast(a.id), F: this.F, on: 0 };
    for (const b of [a, foe]) b.model.traverse((o) => o.isMesh && ((o.userData.cast = o.castShadow), (o.castShadow = false)));
  }
  /** the picture is the wall above the table that is laid for two. True while the camera is there */
  lens(f, P, T, asp) {
    if (!this.show || f < 42 || f >= 160) return false;
    const u = (f - 42) / 118,
      far = Math.max(3.9, 3.1 / (asp * 0.536)); // the same width of wall on a narrow screen
    P.set(TABLE - 0.25 + 0.3 * u, 1.3, -4.5 + far - 0.35 * u);
    T.set(TABLE, 1.18, -4.5);
    return true;
  }
  shadows(f) {
    const S = this.show,
      st = this.view.stage,
      k = hill(f, 24, 40, 160, 184);
    if (!st.live) return;
    st.look(
      null,
      { key: ['#ffc27a', 2.6], hemi: ['#6a4660', '#1a1020', 0.6], off: [0.35, 0.75, 7], reach: k > 0.5 ? 2.6 : 5, lamp: 1.2 },
      k,
    );
    if (k > 0.5) st.aim = [TABLE, 1.2, -4.4];
    st.bright?.(k);
    // you fight, you are struck, you fall, you lie there. And she sits down next to you with her tea
    const act =
        f < 68
          ? ['hk', 2 + clamp((f - 44) / 18) * 12]
          : f < 90
            ? ['hitH', clamp((f - 68) / 4) * 5]
            : f < 122
              ? ['launch', clamp((f - 90) * 0.8, 0, 39)]
              : ['ground', clamp(f - 122, 2, 59)],
      up = f > 90 && f < 122 ? Math.sin(((f - 90) / 32) * Math.PI) * 0.42 : 0,
      pose = (b, clip, n, x, y) => {
        b.play(clip, n, 5);
        b.place(x, y, 1, -3.95);
        b.root.scale.multiplyScalar(0.74);
        b.physics(0.4);
      },
      see = f > 38 && f < 164;
    pose(S.you, act[0], act[1], TABLE - 0.35 - 0.2 * span(f, 90, 122), 0.52 + up);
    pose(S.her, 'idle', f, TABLE + 0.95 - 0.35 * span(f, 112, 138), 0.52);
    S.you.root.visible = see;
    S.her.root.visible = see && f > 112;
  }
  endPlay() {
    const S = this.show;
    if (!S) return;
    this.show = null;
    S.you.dispose();
    S.her.dispose();
    for (const b of [this.a, this.foe]) b?.model.traverse((o) => o.isMesh && 'cast' in o.userData && (o.castShadow = o.userData.cast));
    if (this.view.stage.live) {
      this.view.stage.bright?.(0);
      this.view.stage.look(null);
    }
  }
}

// ---------- she tells it while it happens
const CSS = `#bark{position:absolute;left:50%;top:clamp(118px,21vh,170px);transform:translateX(-50%);width:min(560px,86vw);text-align:center;opacity:0;transition:opacity .25s;pointer-events:none;font-weight:600;font-size:clamp(15px,2.5vh,21px);line-height:1.25;text-wrap:balance;text-shadow:0 2px 0 var(--ink),0 0 10px #000,0 0 4px #000}#bark.on{opacity:1}#bark b{font:italic 900 .95em/1 var(--big);color:#ffb9c8;margin-right:.45em}
#gifts{position:absolute;left:0;right:0;top:clamp(100px,21vh,190px);text-align:center;opacity:0;transition:opacity .3s;pointer-events:none}#gifts.on{opacity:1}#gifts b{display:block;font:italic 900 clamp(26px,min(7.5vw,6.4vh),64px)/.95 var(--big);text-shadow:0 .05em 0 var(--khadag),0 .1em 0 var(--ink)}#gifts p{margin:.35em auto 0;width:min(760px,92vw);font-weight:800;font-size:clamp(14px,2.5vh,22px);line-height:1.25;text-wrap:balance;text-shadow:0 2px 0 var(--ink),0 0 10px #000}
@media(max-aspect-ratio:11/10){#bark{top:152px}}@media(max-height:520px){#bark{top:96px;font-size:14px;width:min(420px,48vw)}}`;
const GAP = 360; // never two lines within six seconds
export class Teller {
  /** h: snd, lang(), tx(), CHARS, BARKS, t() */
  constructor(h) {
    this.h = h;
    const s = document.createElement('style');
    s.textContent = CSS;
    document.head.append(s);
    const hud = document.querySelector('#hud');
    this.el = hud.appendChild(Object.assign(document.createElement('div'), { id: 'bark' }));
    this.gifts = hud.appendChild(Object.assign(document.createElement('div'), { id: 'gifts' }));
    this.off();
  }
  off() {
    if (this.hush) this.quiet(false);
    this.F = null;
    this.el.classList.remove('on');
    this.gifts.classList.remove('on');
  }
  /** a new fight against her; o.back is the list of gifts that have come back */
  begin(F, o = {}) {
    this.off();
    this.F = F;
    this.said = {};
    this.last = -GAP + 90;
    this.n = 0;
    this.jumps = 0;
    this.till = 0;
    if (!o.back) return;
    this.gifts.innerHTML = `<b>${o.back[0]}</b><p>${o.back[1]}</p>`;
    this.gifts.classList.add('on');
  }
  line(id, text, force) {
    if (!force && (this.said[id] || this.n - this.last < GAP)) return false;
    this.said[id] = 1;
    this.last = this.n;
    const { h } = this,
      s = h.tx(text);
    this.el.textContent = '';
    this.el.append(Object.assign(document.createElement('b'), { textContent: h.tx(h.CHARS.dolgor.name) }), s);
    this.el.classList.add('on');
    this.v = h.snd.say(id, 'dolgor', s, h.lang() ? 'mn' : 'en');
    this.till = this.n + Math.max(150, s.length * 4.4);
    return true;
  }
  /** the music holds its breath: before the wind, and while she listens at the door */
  quiet(on, her) {
    if (on === !!this.hush) return;
    this.hush = on;
    const { snd } = this.h;
    if (snd.mus) snd.mus.gain.setTargetAtTime(on ? 0.015 : 0.34, snd.x.currentTime, on ? 0.06 : her?.move === 'sup' ? 0.02 : 0.4);
    if (on || her?.move !== 'sup') return;
    snd.play('wind', 1.5);
    snd.play('slam', 0.9);
  }
  bark(k) {
    return this.line('bark_' + k, this.h.BARKS[k]);
  }
  /** once for every step of the fight */
  tick(F) {
    if (F !== this.F) return;
    this.n++;
    const [me, her] = F.p;
    this.quiet((F.phase === 'fight' && her.move === 'sup' && her.f < STILL) || (her.state === 'listen' && her.f < 52), her);
    if (F.phase !== 'intro') this.gifts.classList.remove('on');
    if (this.till && this.n > this.till) {
      this.till = 0;
      this.el.classList.remove('on');
    }
    if (F.phase === 'yield' && !this.said.end) {
      this.said.end = 1;
      this.el.classList.remove('on');
      this.h.snd.hush();
    }
    if (F.phase === 'ko') this.el.classList.remove('on');
    for (const e of F.events) if (e.type === 'cine' && e.p === her) this.line('line_dolgor', this.h.CHARS.dolgor.line);
    if (F.phase !== 'fight' || her.state === 'cine' || me.state === 'cine') return;
    for (const e of F.events) {
      if (e.type === 'jump' && e.p === me && me.vx * me.face > 0.01 && Math.abs(me.x - her.x) < 3.2) this.jumps++;
      if (e.type === 'comboEnd' && e.p === me && e.n >= 6) this.want = ['combo', this.n + 100];
      if ((e.type === 'fall' || e.type === 'slam') && Math.abs(e.x) < 1 && this.n > 500) this.want ??= ['stove', this.n + 40];
    }
    if (this.jumps > 1 && me.y > 0.4) this.bark('jump') && (this.jumps = -99); // twice makes it a habit
    if (me.hp > 0 && me.hp / me.hp0 < 0.35) this.bark('low');
    if (this.want && (this.bark(this.want[0]) || this.n > this.want[1])) this.want = null;
  }
}
