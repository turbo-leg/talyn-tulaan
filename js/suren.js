// Süren in motion: the horsehair rope that leaves her arm, the ground that answers the pole, and the hair that is not there.
// Also the pole itself in cutscenes, where poses move her hands. js/sim.js decides what hits; nothing here changes a fight.
import * as THREE from 'three';
import { toonify, toonMaterial, inkMaterial } from './toon.js';
import { Staff } from './staff.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z),
  R = Math.random,
  clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)),
  mix = (a, b, t) => a + (b - a) * t,
  io = (t) => ((t = clamp(t)), t * t * (3 - 2 * t)),
  span = (f, a, b) => io((f - a) / (b - a)),
  hill = (f, a, b, c, d) => span(f, a, b) * (1 - span(f, c, d)),
  UP = V(0, 1, 0),
  _a = V(),
  _b = V(),
  _c = V(),
  _q = new THREE.Quaternion(),
  _m = new THREE.Matrix4(),
  _s = V(),
  _e = V(),
  _w = V();
/** the frame at which the butt of the pole meets the ground, and how much of the wind comes with it */
const PLANT = { s1: [20, 0.8], sup: [46, 1.4], cine: [120, 1.4], win: [24, 1], win2: [25, 1.1] };
/** poses of js/cine.js that need her right hand: the pole stands on its own meanwhile */
const BUSY = { reach: 1, offer: 1, behold: 1, upR: 1, tie: 1, listen: 1, untie: 1, hug: 1, hugwalk: 1, slump: 1, point: 1 };
/** nearer than this, from middle to middle, is chest to chest */
const CLOSE = 1.2,
  LUNGE = 3.28; // how far in front of her the point is at the end of the long thrust
/** blows that end on the point, and blows that come down on somebody */
const THRUST = /^(c?lp|s2|sup3)$/,
  CHOP = /^(hp|jp)$/,
  READY = /^(idle|walk[FB]|crouch|land|block|blockC)$/;
const HAIRS = 45,
  HP = 9,
  RP = 26, // points along the rope
  RS = 6; // corners of its section
/** the eyes under the disc sit on a circle of this radius; hair that comes back is tied to them in this order */
const EYES = 0.212,
  ORDER = [0, 5, 2, 7, 4, 8, 1, 6, 3];
/** one tuft: a thick strand and two thin ones, each a tube of so many corners along SEG pieces */
const SEG = 5,
  STRANDS = [
    [5, 1, 0, 0],
    [3, 0.42, 0.8, 0.86],
    [3, 0.38, -2.2, 1.12],
  ], // corners, how thick, where it leaves the middle, how long
  CORNERS = STRANDS.reduce((n, q) => n + (q[0] + 1) * (SEG + 1), 0);
let TWIST;
const twist = () => {
  if (TWIST) return TWIST;
  const c = document.createElement('canvas');
  c.width = c.height = 32;
  const x = c.getContext('2d');
  x.fillStyle = '#efe9dc';
  x.fillRect(0, 0, 32, 32);
  x.fillStyle = '#17120f';
  for (const o of [-32, 0, 32]) {
    x.beginPath();
    x.moveTo(o, 0);
    x.lineTo(o + 16, 0);
    x.lineTo(o + 48, 32);
    x.lineTo(o + 32, 32);
    x.fill();
  }
  TWIST = new THREE.CanvasTexture(c);
  TWIST.wrapS = TWIST.wrapT = THREE.RepeatWrapping;
  TWIST.colorSpace = THREE.SRGBColorSpace;
  return TWIST;
};

/** turn the pole round the place between her hands */
const turn = (o, axis, angle) => {
  const mid = _c.copy(o.lo).addScaledVector(o.u, (o.r + o.l) / 2);
  _q.setFromAxisAngle(axis, angle);
  o.q.premultiply(_q);
  o.g.sub(mid).applyQuaternion(_q).add(mid);
};

/** goes with every actor called suren: the Actor in view.js makes one */
export class Keeper {
  constructor(a) {
    this.a = a;
    this.view = a.view;
    this.t = 0;
    this.f = this.was = 0;
    this.wind = this.age = 0;
    this.waits = []; // ground that has been told, and has not answered yet
    const play = a.play.bind(a),
      phys = a.physics.bind(a);
    a.play = (c, f, blend) => this.play(play, c, f, blend);
    a.physics = (w) => {
      phys(w);
      this.tick();
    };
    this.pole = a.bones.pole;
    const { butt, blade1 } = a.pt;
    this.staff = new Staff(a.bones, { butt: butt.position, tip: blade1.position, disc: { s: 3.145, r: 0.26 } });
    this.guide = { back: 0, yaw: 0, lift: 0, grip: 0 };
    this.pace = { back: 0, yaw: 0, lift: 0, grip: 0 };
    this.tufts = [];
  }
  dispose() {
    for (const m of [this.rope, this.ropeInk, this.hair, this.mane]) {
      m?.removeFromParent();
      m?.geometry.dispose();
      m?.material.dispose();
    }
    this.nine?.removeFromParent();
  }
  get p() {
    const v = this.view,
      i = v.actors.indexOf(this.a);
    return v.mode === 'fight' && i >= 0 ? v.F?.p[i] : null;
  }
  tick() {
    const a = this.a,
      c = a.name,
      f = this.f;
    this.t++;
    if (a.poses?.length) this.rest();
    const P = PLANT[c];
    if (P && this.clip === c && this.was < P[0] && f >= P[0] && f < P[0] + 8) this.blow(P[1]);
    this.clip = c;
    this.was = f;
    // on one knee at the end of a lost fight: the cloth that was made for it
    const low = c === 'lose' && f >= 58;
    if (low && a.lap !== 'kneel') a.seated('kneel');
    if (!low && this.low) a.seated(false);
    this.low = low;
    this.throwRope(c, f);
    this.hang();
    this.ghost();
    this.banners(c === 'cine' ? hill(f, 84, 98, 117, 124) : 0);
    for (const w of this.waits) if (!w.done && w.q.t >= (w.q.from || 0)) this.burst(w);
    this.waits = this.waits.filter((w) => !w.done && !w.q.dead);
  }

  /** cloth and arms may smear in a fast move; four metres of wood and iron may not */
  stiff(past, S) {
    this.hard ??= [this.pole, this.a.bones.hand_L, this.a.bones.hand_R].map((b) => S.bones.indexOf(b)); // nor the hands that hold them
    for (const b of this.hard) for (let i = b * 16; i < b * 16 + 16; i++) past[i] = S.boneMatrices[i];
  }

  // ---------- the pole when her hand has something else to do
  rest() {
    const a = this.a;
    if (a.bare) return;
    let k = 0;
    for (const p of a.poses) if (BUSY[p[0]]) k = Math.max(k, io(p[1]));
    if (k <= 0) return;
    const sit = a.show === 'sit',
      walk = a.poses.some((p) => p[0] === 'hugwalk' && p[1] > 0.3),
      M = a.model;
    M.updateWorldMatrix(true, false);
    const inv = _m.copy(M.matrixWorld).invert().multiply(this.pole.parent.matrixWorld); // from the hand to the body
    // where the butt goes and which way the iron points, for a body that looks along +z with its left hand on +x
    if (sit) (_a.set(-0.66, 0.03, -1.75), _b.set(0.03, 0.073, 1));
    else if (walk) (_a.set(-0.42, 0.2, -0.3), _b.set(0.3, 0.95, 0.04));
    else (_a.set(-0.46, 0, 0.1), _b.set(0.008, 1, -0.012));
    const e0 = a.pt.butt.position,
      e1 = a.pt.blade1.position,
      along = _c.copy(e1).sub(e0).normalize();
    inv.decompose(_s, _q, V()); // the hand in the frame of the body: _s where, _q how it is turned
    const back = _q.clone().invert(),
      turn = back.clone().multiply(new THREE.Quaternion().setFromUnitVectors(along, _b.normalize())),
      at = _a.clone().sub(_s).applyQuaternion(back).sub(e0.clone().applyQuaternion(turn)),
      b = this.pole;
    b.quaternion.slerp(turn, k);
    b.position.lerp(at, k);
    b.updateMatrixWorld(true);
  }

  // ---------- the pole and the hands that hold it: js/staff.js
  play(play, c, f, blend = 6) {
    const a = this.a,
      S = this.staff,
      was = a.name,
      p = this.p;
    // four metres are no use against somebody who stands chest to chest: then the same blow is struck with the middle of the wood (a clip with an N)
    if (p?.state === 'attack' && c === p.move && a.act[c + 'N']) {
      if (this.blowOf !== c || f < this.f) this.close = Math.abs(this.view.F.p[1 - p.idx].x - p.x) < CLOSE;
      this.blowOf = c;
      if (this.close) c += 'N';
    } else this.blowOf = null;
    S.before();
    play(c, f, 1); // nothing is mixed: what is left of the clip before is carried on by the staff
    const change = a.name !== was || f < this.f,
      still = !!p && !change && (p.stop > 0 || f === this.f);
    this.f = f;
    if (a.bare) return S.cut();
    if (a.resetDyn > 1 && !p) S.cut(); // a new scene
    S.floor = p ? -p.y : 0;
    S.after({ change, still, soft: blend, bend: p && ((o) => this.steer(o, p, still)) });
  }
  /** Whoever stands in the way of the wood is in the way of her hands too. A thrust goes no further than the body it meets, a blow from above
   *  comes to rest on a shoulder, and when somebody is closer than the pole is long she draws it in, and then holds it past them, on our side */
  steer(o, p, still) {
    const S = this.staff,
      G = this.guide,
      c = this.a.name,
      q = this.view.F.p[1 - p.idx],
      far = (q.x - p.x) * p.face,
      front = far - q.c.w * 0.62, // where the body begins
      here = q.y < 1.1 && far > 0 && !/^(thrown|ground|getup|cine)$/.test(q.state) && p.state !== 'cine' && p.state !== 'hit',
      tip = _a.copy(o.lo).addScaledVector(o.u, S.len);
    let back = 0,
      yaw = 0,
      lift = 0,
      k = 0.22,
      kl = 0.16,
      grip = /^c?hk$/.test(c) ? G.grip : 0, // how much further up the wood she holds it: she does that while she stands or draws back, never in a swing
      kg = p.state === 'attack' ? 0.42 : 0.2;
    if (p.state === 'attack' && p.f <= 1) this.need = here ? clamp(LUNGE - front - 0.6, 0, c === 's2' ? 0.8 : 0.45) : 0;
    if (here && /^(idle|walk[FB]|crouch|c?lp)$/.test(c)) grip = clamp((1.75 - front) * 0.4, 0, 0.24);
    if (here && o.u.z > 0.2 && READY.test(c)) {
      // she lifts the iron out of his face: only until the point is short of him, or, when he is closer than that, until it passes over his head
      const ahead = S.len - o.r,
        room = front - 0.05 - o.g.z,
        now = Math.atan2(o.u.y, o.u.z),
        short = Math.acos(clamp(room / ahead, 0.35, 1)),
        head = (/^crouch|C$/.test(this.view.actors[q.idx]?.name || '') ? 1.5 : 1.95) + q.y - p.y,
        over = Math.atan2(head + 0.52 - o.g.y, Math.max(0.3, room + 0.1));
      lift = clamp(Math.min(short, over, 0.98) - now, 0, 0.8);
    } else if (here && o.u.z > 0.5 && THRUST.test(c)) {
      const over = tip.z - front - 0.16;
      if (/^s/.test(c)) {
        // the long thrust: how far it will go is known when it begins, and so is how much of the wood she needs for it
        const s = p.fd[p.move]?.s ?? 19;
        grip = this.need * span(p.f, 2, s - 3) * (1 - span(p.f, s + 12, s + 34));
        kg = 0.8;
      }
      k = 0.6;
      kl = 0.5;
      if (over > 0 && tip.y > 0.1 && tip.y < q.y + 1.95) {
        back = Math.min(over, 0.5);
        yaw = Math.atan2(0.4, Math.max(0.35, front) + 0.25) * io((over - back) / 0.4);
      }
    } else if (here && CHOP.test(c) && o.u.z > 0.2) {
      // how high the wood is where he stands, and how much it would have to turn to lie on his shoulder
      const s = (front + 0.1 - o.lo.z) / o.u.z,
        y = o.lo.y + o.u.y * s,
        top = q.y + (/^crouch|C$/.test(this.view.actors[q.idx]?.name || '') ? 0.95 : 1.42) - p.y;
      kl = 0.35;
      if (s > o.r + 0.2 && s < S.len && y < top && p.f >= (p.fd[p.move]?.s ?? 0) - 1) {
        lift = Math.min(0.9, Math.atan2(top - o.g.y, front + 0.1 - o.g.z) - Math.atan2(y - o.g.y, front + 0.1 - o.g.z));
        kl = 0.9;
      }
    } else if (here && c === 'hk' && p.contact && o.u.z > 0.4) {
      // a blow from the side stops at the body: whoever keeps standing is not cut in two by it
      const s = (far - o.lo.z) / o.u.z,
        side = -(o.lo.x + o.u.x * s);
      if (s < S.len + 0.1 && side < 0.3) yaw = clamp(Math.atan2(0.3 - side, far - o.g.z), 0, 0.9);
      k = 0.7;
    } else if (p.state === 'attack') kl = 0.35;
    if (!still)
      for (const [n, to, w] of [
        ['back', back, k],
        ['yaw', yaw, k],
        ['lift', lift, kl],
        ['grip', grip, kg],
      ]) {
        // a spring that does not swing: what leads the wood never tugs at it
        const e = Math.exp(-w),
          x = G[n] - to,
          a = this.pace[n] + w * x;
        const was = G[n];
        G[n] = to + (x + a) * e;
        this.pace[n] = (this.pace[n] - w * a) * e;
        // somebody gets up in front of her, or is suddenly gone: her hand still needs its time along the wood
        if (n === 'grip' && Math.abs(G[n] - was) > 0.075) ((G[n] = was + Math.sign(G[n] - was) * 0.075), (this.pace[n] = 0));
      }
    if (G.grip > 0.002) ((o.r += G.grip), (o.l = Math.max(o.l, o.r + 0.32)));
    if (G.back > 0.002) ((o.g.z -= G.back), (o.l += G.back * o.u.z)); // the hand behind goes with the wood, the one in front lets it run
    if (G.yaw > 0.002) turn(o, UP, -G.yaw);
    if (G.lift > 0.002) turn(o, _b.set(1, 0, 0), -G.lift);
  }

  // ---------- hair that has come back
  /** n of the nine tufts hang from the disc, whatever the story says; without a number it is what the story says (`view.tied`, js/main.js) */
  tie(n) {
    this.own = n;
  }
  hang() {
    const n = this.a.bare ? 0 : Math.min(9, this.own ?? this.view.tied?.(this.a) ?? 0);
    if (!n) {
      if (this.mane) this.mane.visible = false;
      return;
    }
    if (!this.mane) this.grow();
    const a = this.a,
      T = this.t,
      axis = _b.copy(a.at('blade1', _b)).sub(a.at('butt', _c)).normalize(),
      mid = a.at('butt', V()).addScaledVector(axis, 3.05 * (a.root.scale.y || 1)),
      u = a.at('eye0', V()).sub(mid),
      v = a.at('eye1', V()).sub(mid),
      wind = (a.wind ?? (this.view.mode === 'fight' ? 0 : this.view.breeze) ?? 0) * a.face,
      inv = _m.copy(a.root.matrixWorld).invert(),
      G = this.mane.geometry.attributes,
      k = 1 / SEG;
    let o = 0;
    for (let i = 0; i < n; i++) {
      const t = (ORDER[i] / 9) * 6.283,
        q = (this.tufts[i] ??= { p: Array.from({ length: SEG + 1 }, () => V()), w: Array.from({ length: SEG + 1 }, () => V()), new: 1 }),
        L = (0.72 + 0.1 * Math.sin(i * 2.3)) * k * (a.root.scale.y || 1),
        root = _a.copy(mid).addScaledVector(u, Math.cos(t)).addScaledVector(v, Math.sin(t));
      if (q.new || q.p[0].distanceToSquared(root) > 0.5) {
        q.p.forEach((p, j) => q.w[j].copy(p.copy(root).setY(root.y - j * L)));
        q.new = 0;
      }
      // a chain of small weights: each one falls, drags behind, and is pulled back to its neighbour
      for (let j = 1; j <= SEG; j++) {
        const p = q.p[j],
          w = q.w[j],
          x = clamp(p.x - w.x, -0.09, 0.09) * 0.93,
          y = clamp(p.y - w.y, -0.09, 0.09) * 0.93,
          z = clamp(p.z - w.z, -0.09, 0.09) * 0.93;
        w.copy(p);
        p.x += x + wind * 0.0016 + Math.sin(T * 0.045 + i * 1.7 + j * 0.5) * 0.00012 * j;
        p.y += y - 0.0042;
        p.z += z + Math.sin(T * 0.037 + i * 2.9) * 0.0001 * j;
      }
      q.p[0].copy(root);
      for (let r = 0; r < 3; r++)
        for (let j = 1; j <= SEG; j++) {
          const p = q.p[j],
            d = _c.copy(p).sub(q.p[j - 1]),
            l = d.length() || 1;
          p.addScaledVector(d, (L / l - 1) * (j > 1 ? 0.7 : 1));
          if (j > 1) q.p[j - 1].addScaledVector(d, -(L / l - 1) * 0.3);
          if (p.y < 0.03) p.y = 0.03;
        }
      q.p[0].copy(root);
      // the strands around that chain, in the frame of her body, so that whatever happens to her happens to them
      for (const [N, thick, off, long] of STRANDS)
        for (let j = 0; j <= SEG; j++) {
          const f = j * k,
            P = _a.copy(q.p[j]);
          if (long > 1 && j === SEG) P.addScaledVector(_c.copy(q.p[j]).sub(q.p[j - 1]), long - 1);
          else if (long && long < 1) P.lerp(q.p[Math.max(0, j - 1)], (1 - long) * f);
          if (off) ((P.x += Math.cos(off + i) * 0.055 * f), (P.z += Math.sin(off + i) * 0.055 * f));
          const d = _c
              .copy(q.p[Math.min(SEG, j + 1)])
              .sub(q.p[Math.max(0, j - 1)])
              .normalize(),
            s = _s.set(1, 0, 0).addScaledVector(d, -d.x),
            r = thick * (f < 0.34 ? 0.016 + 0.1 * f : 0.05 - 0.062 * (f - 0.34)) * (1 + 0.14 * Math.sin(j * 2.1 + i));
          (s.lengthSq() < 0.05 ? s.set(0, 0, 1).addScaledVector(d, -d.z) : s).normalize();
          const e = _e.crossVectors(d, s);
          for (let h = 0; h <= N; h++) {
            const g = (h / N) * 6.283,
              x = Math.cos(g),
              z = Math.sin(g),
              nx = s.x * x + e.x * z,
              ny = s.y * x + e.y * z,
              nz = s.z * x + e.z * z,
              W = _w.set(P.x + nx * r, P.y + ny * r, P.z + nz * r).applyMatrix4(inv);
            G.position.setXYZ(o, W.x, W.y, W.z);
            G.normal.setXYZ(o++, nx * a.face, ny, nz);
          }
        }
    }
    G.position.needsUpdate = G.normal.needsUpdate = true;
    this.mane.geometry.setIndex(this.sides[a.root.scale.x < 0 ? 1 : 0]);
    this.mane.geometry.setDrawRange(0, n * this.each);
    this.mane.visible = true;
  }
  /** one mesh for all nine, white as on the other banners */
  grow() {
    const g = new THREE.BufferGeometry(),
      ix = [],
      n = CORNERS * 9,
      own = (a) => new THREE.BufferAttribute(new Float32Array(n * a), a);
    g.setAttribute('position', own(3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('normal', own(3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).fill(1), 3));
    let o = 0;
    for (let i = 0; i < 9; i++) {
      for (const [N] of STRANDS) {
        for (let j = 0; j < SEG; j++)
          for (let h = 0; h < N; h++) {
            const p = o + j * (N + 1) + h,
              q = p + N + 1;
            ix.push(p, p + 1, q, p + 1, q + 1, q);
          }
        o += (N + 1) * (SEG + 1);
      }
      this.each ??= ix.length;
    }
    // whoever stands on the right is mirrored, and then every triangle has to be named the other way round
    this.sides = [ix, ix.map((_, i) => ix[i - (i % 3) + 2 - (i % 3)])].map((l) => new THREE.BufferAttribute(new Uint16Array(l), 1));
    let src;
    this.view.props.tug_white.traverse((m) => (src ??= m.isMesh && m.material.name === 'white' ? m.material : undefined));
    this.mane = new THREE.Mesh(g, toonMaterial(src || new THREE.MeshStandardMaterial({ color: '#f3ede0' }), this.a.look));
    const ink = new THREE.Mesh(g, inkMaterial(0.0052));
    ink.userData.ink = true;
    this.mane.add(ink);
    for (const m of [this.mane, ink]) m.frustumCulled = false;
    this.mane.castShadow = true;
    this.a.root.add(this.mane);
  }

  // ---------- hair that is not there
  blow(k) {
    this.wind = k;
    this.age = 0;
    if (this.view.mode === 'story') return;
    const h = this.a.at('hoop', _a),
      d = this.a.face;
    for (let i = 0; i < 9; i++)
      this.view.fx.add.emit({
        x: h.x - d * (0.5 + R()),
        y: h.y + (R() - 0.6) * 1.1,
        z: 0.1 + R() * 0.3,
        k: 1,
        vx: d * (0.07 + R() * 0.09),
        vy: 0.004,
        drag: 0.985,
        s: 0.03,
        st: 130,
        life: 30,
        r: 0.86,
        gc: 0.94,
        b: 1,
        a: 0.55 * k,
      });
  }
  ghost() {
    this.age++;
    const k = this.wind * hill(this.age, 0, 5, 16, 52);
    if (k <= 0.01) {
      if (this.hair) this.hair.visible = false;
      return;
    }
    if (!this.hair) {
      const g = new THREE.BufferGeometry(),
        ix = [],
        n = HAIRS * HP * 2;
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage));
      g.setAttribute(
        'u',
        new THREE.Float32BufferAttribute(
          Array.from({ length: n }, (_, i) => (Math.floor(i / 2) % HP) / (HP - 1)),
          1,
        ),
      );
      for (let i = 0; i < HAIRS; i++)
        for (let j = 0; j < HP - 1; j++) {
          const o = (i * HP + j) * 2;
          ix.push(o, o + 1, o + 2, o + 1, o + 3, o + 2);
        }
      g.setIndex(ix);
      this.hair = new THREE.Mesh(
        g,
        new THREE.ShaderMaterial({
          side: THREE.DoubleSide,
          transparent: true,
          depthWrite: false,
          uniforms: { k: { value: 0 } },
          vertexShader:
            'attribute float u;varying float v;void main(){v=u;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
          fragmentShader:
            'varying float v;uniform float k;void main(){gl_FragColor=vec4(vec3(.93,.97,1.),k*(1.-v*v)*.9);\n#include <colorspace_fragment>\n}',
        }),
      );
      this.hair.frustumCulled = false;
      this.hair.renderOrder = 9;
      this.view.scene.add(this.hair);
    }
    const m = this.hair,
      b = m.geometry.attributes.position,
      h = this.a.at('hoop', _a),
      d = this.a.face * (/^win/.test(this.a.name) || this.back ? -1 : 1), // never across her face
      w = clamp(this.age / 14) * 0.75,
      T = this.t;
    m.visible = this.a.root.visible;
    m.material.uniforms.k.value = Math.min(1, k);
    let o = 0;
    for (let i = 0; i < HAIRS; i++) {
      const t = (i / HAIRS) * 6.283,
        L = 0.78 + 0.24 * Math.sin(i * 2.3),
        hx = h.x + Math.cos(t) * EYES,
        hz = h.z + Math.sin(t) * EYES;
      for (let j = 0; j < HP; j++) {
        const u = j / (HP - 1),
          s = Math.sin(T * 0.21 + i * 1.7 - u * 3.4) * u;
        const x = hx + d * w * L * u ** 1.3 * 1.15 + s * 0.05,
          y = h.y - L * u * (1 - 0.62 * w) + s * 0.07,
          z = hz + Math.cos(T * 0.17 + i - u * 3) * 0.05 * u;
        const r = 0.011 * (1 - 0.7 * u);
        b.setXYZ(o++, x - r * w, y - r, z);
        b.setXYZ(o++, x + r * w, y + r, z);
      }
    }
    b.needsUpdate = true;
  }

  // ---------- the rope
  makeRope() {
    const make = (mat) => {
      const g = new THREE.BufferGeometry(),
        ix = [],
        uv = [];
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(RP * (RS + 1) * 3), 3).setUsage(THREE.DynamicDrawUsage));
      for (let i = 0; i < RP; i++)
        for (let j = 0; j <= RS; j++) {
          uv.push(j / RS, i * 0.75);
          if (i < RP - 1 && j < RS) {
            const o = i * (RS + 1) + j,
              n = o + RS + 1;
            ix.push(o, n, o + 1, o + 1, n, n + 1);
          }
        }
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      g.setIndex(ix);
      const m = new THREE.Mesh(g, mat);
      m.frustumCulled = false;
      m.visible = false;
      this.view.scene.add(m);
      return m;
    };
    this.rope = make(new THREE.MeshBasicMaterial({ map: twist(), side: THREE.DoubleSide }));
    this.ropeInk = make(new THREE.MeshBasicMaterial({ color: '#160c12', side: THREE.DoubleSide }));
    this.line = Array.from({ length: RP }, () => V());
  }
  /** how far out the rope is, 0 to 1, and whether it holds somebody */
  out(c, f) {
    const p = this.p;
    if (!p) return null;
    const foe = this.view.actors[1 - p.idx],
      o = this.view.F.p[1 - p.idx];
    if (c === 's3') {
      const got = p.contact && o.state === 'hit';
      if (f < 9 || f > 36) return null;
      return got ? { k: 1 - span(f, 32, 36), foe, got } : { k: hill(f, 10, 15, 20, 32), reach: 2.2, foe };
    }
    if (c === 'cine' && f > 7 && f < 40) return { k: f < 14 ? span(f, 7, 14) : 1 - span(f, 35, 40), foe, got: 1 };
    return null;
  }
  throwRope(c, f) {
    const q = this.out(c, f);
    if (!q || q.k < 0.02) {
      if (this.rope) this.rope.visible = this.ropeInk.visible = false;
      return;
    }
    if (!this.rope) this.makeRope();
    const a = this.a,
      d = a.face,
      h = a.at('handL', _a),
      L = this.line;
    if (q.got) {
      const w = q.foe.bones.hand_R || q.foe.bones.hand_L;
      if (w) w.getWorldPosition(_b);
      else q.foe.at('chest', _b);
      _b.lerp(h, 1 - q.k);
    } else _b.set(a.root.position.x + d * (0.6 + q.reach * q.k), 1.12 + 0.1 * Math.sin(f), 0.1);
    const loops = q.got && q.k > 0.9 ? 8 : 5,
      n = RP - loops,
      sag = q.got ? 0.02 : 0.1 * (1 - q.k) + 0.05;
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1);
      L[i].copy(h).lerp(_b, u);
      L[i].y += -Math.sin(u * 3.14) * sag + Math.sin(u * 9 - f * 0.9) * 0.05 * (q.got ? 0.25 : 1) * Math.sin(u * 3.14);
      L[i].z += Math.cos(u * 7 - f * 0.7) * 0.04 * Math.sin(u * 3.14) + 0.03;
    }
    // the end of it: twice round a wrist, or an open loop looking for one
    const r = q.got ? 0.05 : 0.1;
    for (let i = 0; i < loops; i++) {
      const t = ((i + 1) / loops) * 6.283 * (q.got ? 2 : 0.95);
      L[n + i].set(_b.x + d * r * (1 - Math.cos(t)) * (q.got ? 0.6 : 1), _b.y + Math.sin(t) * r, _b.z + 0.03 + Math.cos(t) * r * 0.8);
    }
    for (const [m, w] of [
      [this.rope, 0.0125],
      [this.ropeInk, 0.0185],
    ]) {
      const b = m.geometry.attributes.position,
        back = m === this.ropeInk ? -0.03 : 0;
      let o = 0;
      for (let i = 0; i < RP; i++) {
        const t = _c
            .copy(L[Math.min(RP - 1, i + 1)])
            .sub(L[Math.max(0, i - 1)])
            .normalize(),
          s = V().crossVectors(t, UP);
        if (s.lengthSq() < 0.01) s.set(0, 0, 1);
        s.normalize();
        const e = V().crossVectors(s, t);
        for (let j = 0; j <= RS; j++) {
          const g = (j / RS) * 6.283,
            x = Math.cos(g) * w,
            y = Math.sin(g) * w;
          b.setXYZ(o++, L[i].x + s.x * x + e.x * y, L[i].y + s.y * x + e.y * y, L[i].z + s.z * x + e.z * y + back);
        }
      }
      b.needsUpdate = true;
      m.visible = a.root.visible;
    }
  }

  // ---------- the ground answers
  spawn(q) {
    if (q.kind !== 'answer') return false;
    if (this.view.actors[q.o.idx] !== this.a) return false;
    this.waits.push({ q, x: q.x });
    // the crack runs from the pole to the place
    const x0 = this.a.at('butt', _a).x,
      fx = this.view.fx;
    for (let i = 1; i < 6; i++) fx.puff(x0 + ((q.x - x0) * i) / 6, 0, 1, 0.02, 0.1);
    return true;
  }
  burst(w) {
    w.done = 1;
    const { fx } = this.view,
      { x, big } = w.q,
      [r, g, b] = fx.dust;
    fx.quake(x, big);
    this.view.shake = Math.max(this.view.shake, big ? 0.2 : 0.12);
    for (let i = 0; i < (big ? 20 : 13); i++) {
      const v = 0.06 + R() * 0.1,
        l = 0.55 + 0.4 * R();
      fx.mix.emit({
        x: x + (R() - 0.5) * 0.4,
        y: 0.05 + R() * 0.3,
        z: 0.1 + R() * 0.3,
        k: 4,
        vx: (R() - 0.5) * 0.03,
        vy: v,
        drag: 0.93,
        s: 0.14 + R() * 0.16,
        gs: 0.008,
        life: 20 + R() * 16,
        r: r * l,
        gc: g * l,
        b: b * l,
        a: 0.92,
        rot: R() * 6,
        vr: (R() - 0.5) * 0.06,
      });
    }
    for (let i = 0; i < 7; i++) {
      const s = R() < 0.5 ? -1 : 1;
      fx.mix.emit({
        x: x + s * R() * 0.2,
        y: 0.1,
        z: 0.35,
        k: 3,
        vx: s * (0.01 + R() * 0.05),
        vy: 0.08 + R() * 0.09,
        g: 0.0055,
        s: 0.035 + R() * 0.05,
        life: 40,
        r: r * 0.4,
        gc: g * 0.36,
        b: b * 0.36,
        rot: R() * 6,
        vr: 0.2,
        floor: 1,
      });
    }
  }
  event(e) {
    if (e.type === 'cineHit' && e.end && this.view.F?.p[e.p.idx] === e.p && this.view.actors[e.p.idx] === this.a) {
      this.view.fx.quake(e.x, 1);
      this.view.fx.puff(e.x, 0, 14, 0.12, 0.3);
    }
  }

  // ---------- her great blow: eight banners with the wind in them, and the ninth in her hands
  banners(k) {
    if (k <= 0.01) {
      if (this.nine) this.nine.visible = false;
      return;
    }
    const v = this.view;
    if (!this.nine) {
      this.nine = new THREE.Group();
      this.lk = [];
      for (let i = 0; i < 8; i++) {
        const g = v.props.tug_white.clone(true),
          lk = toonify(g, 0.006),
          s = i < 4 ? i - 4.2 : i - 2.8;
        lk.spirit.value = 1;
        lk.ink.visible = false;
        lk.materials.forEach((m) => {
          m.transparent = true;
          m.depthWrite = false;
        });
        g.traverse((o) => o.isMesh && ((o.castShadow = false), (o.renderOrder = 7)));
        g.position.set(s * 0.95, 0, -1.7 - 0.2 * (i % 2)); // as tall as hers: the ninth of the nine
        g.rotation.y = i * 1.3;
        this.lk.push(lk);
        this.nine.add(g);
      }
      v.scene.add(this.nine);
    }
    this.nine.visible = true;
    this.nine.position.x = this.a.root.position.x + this.a.face * 0.7;
    this.lk.forEach((lk, i) => {
      const s = clamp(k * 2.2 - Math.abs(i - 3.5) * 0.3);
      lk.flashColor.value.setRGB(0.62, 0.78, 0.95);
      lk.materials.forEach((m) => (m.opacity = 0.75 * s));
    });
  }
}
