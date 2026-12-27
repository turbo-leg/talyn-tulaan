// Лагс and Зальт as they are seen. They stand a little way behind Шалав, follow him about, run in when the rules say so (js/brothers.js),
// run back, and quarrel where everybody can watch. Nothing here decides anything about the fight.
import { ACT } from './brothers.js';
const SIDE = Math.PI / 2, // looking along the line of the fight
  ease = (t) => ((t = Math.max(0, Math.min(1, t))), t * t * (3 - 2 * t)),
  mix = (a, b, t) => a + (b - a) * t,
  /** where they wait, seen from Шалав: behind him, into the picture, how far they turn to us, steps for each run */
  HOME = {
    lags: { x: -1.0, z: -1.35, yaw: 0.5 },
    zalt: { x: -1.75, z: -1.8, yaw: 0.35 },
  },
  /** the great super, from where Шалав stands: [frame, x, z, turned to us, which way (1 as he does)]. Between two of them they walk */
  LIFT = {
    lags: [
      [0, 1.12, 0.12, 0, -1],
      [122, 1.12, 0.12, 0, -1],
      [148, -0.02, 0.55, 0, 1],
    ],
    zalt: [
      [0, 0.56, -0.62, 1.35, 1],
      [122, 0.56, -0.62, 1.35, 1],
      [148, 0.02, -0.6, 0, 1],
    ],
  };
/** whose line it is before the first round: 0 Шалав, 1 Лагс, 2 Зальт, -1 nobody's */
export const saying = (F) => {
  const t = F.round > 1 ? -1 : F.phase === 'intro' ? F.pt : F.phase === 'fight' ? F.pt + (F.opt.intro || 110) : -1;
  return t < 6 || t > 196 ? -1 : t < 80 ? 0 : t < 134 ? 1 : 2;
};
const PIECES = /^(lid|lash|gape|fang|lips)$/;
/** their faces are not painted: eyelids and an open mouth are pieces of the model that are there or not */
export function mask(a) {
  const part = {};
  a.model.traverse((o) => {
    if (!o.isMesh || o.userData.ink || !PIECES.test(o.material.name)) return;
    (part[o.material.name] ??= []).push(o, ...o.parent.children.filter((k) => k.userData.ink && k.geometry === o.geometry));
  });
  const show = (n, on) => part[n]?.forEach((o) => (o.visible = on));
  a.express = (e) => {
    if (e === a.expr) return;
    a.expr = e;
    const shut = /^(blink|pain)$/.test(e || ''),
      open = /^(talk|shout|pain)$/.test(e || '');
    for (const n of ['lid', 'lash']) show(n, shut);
    for (const n of ['gape', 'fang']) show(n, open);
    show('lips', !open);
  };
  a.expr = 0;
  a.express(null);
}

/** goes with every actor called shalav: the Actor in js/view.js makes one */
export class Trio {
  constructor(a) {
    this.a = a;
    mask(a);
    this.men = null; // they only come to a fight
  }
  come(p) {
    this.men = Object.keys(HOME).map((id) => {
      const a = this.a.view.make(id);
      mask(a);
      return {
        id,
        a,
        x: p.x - p.face * 5,
        z: HOME[id].z,
        y: 0,
        face: p.face,
        yaw: 0,
        q: null,
        t: 0,
        hold: 0,
        huff: 0,
        clip: 'idle',
        f: 0,
        go: 1,
      };
    });
  }
  man(id) {
    return this.men?.find((m) => m.id === id);
  }
  dispose() {
    this.men?.forEach((m) => m.a.dispose());
    this.men = null;
  }
  /** nothing of him is stiff */
  stiff() {}
  lead(move) {
    return { s2: 'crown', hk: 'footR' }[move];
  }
  mine(p) {
    return p && this.a.view.actors[p.idx] === this.a;
  }
  spawn(q) {
    if (q.kind !== 'bro' || !this.mine(q.o)) return false;
    if (!this.men) this.come(q.o);
    const m = this.man(q.who);
    Object.assign(m, { q, t: 0, hold: 0, huff: 0, x0: m.x, z0: m.z, end: null });
    return true;
  }
  event(e) {
    if (!this.men || !this.mine(e.p)) return;
    if (e.type === 'shoo') {
      const m = this.man(e.q.who),
        fx = this.a.view.fx;
      m.a.flash = 5;
      m.hold = 5;
      fx.hit?.(e.x, e.y, -e.p.face, 'dust', 0);
    } else if (e.type === 'hit' && e.by) {
      const m = this.man(e.by);
      m.hold = ACT[m.q?.act]?.m.stop || 8;
    } else if (e.type === 'argue') for (const m of this.men) m.huff = 70;
  }
  /** once a step, when Шалав stands where he should */
  late(F) {
    const p = F.p.find((q) => this.mine(q));
    if (!p) return;
    if (!this.men) this.come(p);
    const still = F.freeze > 0 || this.a.view.brute?.hold > 0;
    for (const m of this.men) {
      if (!still) this.move(m, p, F);
      this.show(m, p, F);
    }
  }
  set(m, clip, f) {
    m.clip = clip;
    m.f = f;
  }
  move(m, p, F) {
    m.beat = (m.beat || 0) + 1;
    if (m.huff > 0) m.huff--;
    if (p.state === 'cine') return this.lift(m, p);
    if (m.q) return this.act(m, p);
    const o = F.other(p),
      h = HOME[m.id],
      far = F.wall + 1.1,
      goal = Math.max(-far, Math.min(far, p.x + p.face * h.x)),
      dx = goal - m.x,
      dz = h.z - m.z,
      d = Math.hypot(dx, dz);
    m.y = 0;
    // a step or two of his do not bring them running
    if (d > 0.55) m.go = 1;
    if (m.go && d < 0.05) m.go = 0;
    if (m.go) {
      const v = Math.min(d, d > 1.6 ? 0.085 : 0.055);
      m.x += (dx / d) * v;
      m.z += (dz / d) * v;
      if (Math.abs(dx) > 0.03) m.face = Math.sign(dx);
      m.yaw = mix(m.yaw, 0, 0.2);
      return this.set(m, 'run', m.beat);
    }
    const b = p.bro,
      other = this.men.find((q) => q !== m),
      lost = p.dead || (F.phase === 'ko' && F.winner === o);
    m.face = p.face;
    if (p.state === 'win' || lost) {
      m.yaw = mix(m.yaw, 0, 0.2); // these two clips turn to us by themselves
      const clip = lost ? 'lose' : 'win';
      return this.set(m, clip, m.clip === clip ? m.f + 1 : 0);
    }
    if (b.shout || m.huff) {
      m.face = Math.sign(other.x - m.x) || p.face;
      m.yaw = mix(m.yaw, 0.35, 0.2);
      return this.set(m, 'argue', m.beat + (m.id === 'lags' ? 0 : 40));
    }
    m.yaw = mix(m.yaw, h.yaw, 0.1);
    this.set(m, 'idle', m.beat + (m.id === 'lags' ? 0 : 70));
  }
  /** he has been called */
  act(m, p) {
    const q = m.q,
      A = ACT[q.act];
    if (m.hold > 0) return void m.hold--;
    m.face = q.dir;
    m.yaw = 0;
    m.go = 1;
    if (!q.dead) {
      // the rules know where he is; he only has to come out of the background
      const k = ease(q.t / (q.from * 0.75)),
        f = q.t - q.from + A.s;
      m.x = mix(m.x0, q.hx, k);
      // past Шалав on the far side of him, and only then into the line
      const past = A.hop || A.side ? 1 : ease(((q.hx - p.x) * q.dir) / 0.8);
      m.z = mix(m.z0, mix(-0.6, A.side || -0.06, past), k);
      m.y = q.hy;
      this.set(m, f < 0 ? 'run' : A.clip, f < 0 ? m.beat * 1.5 : f);
      m.t = 0;
      return;
    }
    const n = q.end === 'chased' ? m.a.fd.hurt.n : m.a.fd[A.clip].n;
    if (m.t++ === 0 && q.end === 'chased') this.set(m, 'hurt', 0);
    else m.f++;
    m.y *= 0.75;
    if (q.end === 'chased' && m.t < 14) m.x -= q.dir * 0.05;
    if (p.state === 'cine' || m.f >= n) m.q = null;
  }
  /** three of them, and one who would rather be somewhere else */
  lift(m, p) {
    m.q = null;
    const L = LIFT[m.id],
      f = p.f;
    let i = 0;
    while (i < L.length - 2 && L[i + 1][0] <= f) i++;
    const [f0, x0, z0, y0, a] = L[i],
      [f1, x1, z1, y1, b] = L[i + 1],
      k = ease((f - f0) / (f1 - f0)),
      walks = i > 0 && k < 1,
      c = ease(f / 10);
    m.x = mix(m.x, p.x + p.face * mix(x0, x1, k), c);
    m.z = mix(m.z, mix(z0, z1, k), c);
    m.y = 0;
    m.yaw = mix(m.yaw, mix(y0, y1, k), c);
    m.face = p.face * (walks ? Math.sign(x1 - x0) || 1 : i > 0 ? b : a);
    m.go = 1;
    this.set(m, walks ? 'run' : 'lift', walks ? m.beat * 1.3 : f);
  }
  show(m, p, F) {
    const a = m.a,
      loud = m.clip === 'argue' || (m.clip === 'lift' && m.f > 40 && m.f < 156) || (m.q && !m.q.dead && m.clip !== 'run');
    a.play(m.clip, m.f, m.clip === 'hurt' || /^(kick|bump|slide|behind|dive)$/.test(m.clip) ? 3 : 7);
    const j = m.hold > 0 ? 0.014 * (m.hold % 2 ? 1 : -1) : 0;
    a.place(m.x + j, m.y, m.face, m.z);
    a.pivot.rotation.y = SIDE - m.yaw;
    a.root.visible = this.a.root.visible;
    a.physics(0.4 * this.a.view.stage.air);
    a.flash = Math.max(0, (a.flash || 0) - 1);
    a.look.flash.value = Math.min(0.22, a.flash * 0.06);
    const says = saying(F) === (m.id === 'lags' ? 1 : 2);
    a.express(m.clip === 'hurt' || m.clip === 'lose' ? 'pain' : (loud || says) && (m.beat >> 3) % 3 ? 'shout' : a.blink() ? 'blink' : null);
    a.look.smear.value = 0;
    a.trail.update();
  }
}
