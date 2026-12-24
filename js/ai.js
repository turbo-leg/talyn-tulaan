// Computer opponent: picks short plans from distance and situation; level 0..1 controls reaction and mistakes.
export class AI {
  constructor(me, fight, level = 0.5) {
    this.i = me;
    this.F = fight;
    this.lv = level;
    this.q = [];
    this.wait = 10;
    this.react = 0;
    this.seed = 99 + me * 7;
    this.guard = 0;
  }
  r() {
    this.seed = (this.seed * 16807) % 2147483647;
    return this.seed / 2147483647;
  }
  plan(...steps) {
    this.q = steps.map((s) => ({ ...s }));
  }
  next() {
    const F = this.F,
      p = F.p[this.i],
      o = F.p[1 - this.i],
      f = p.face,
      d = Math.abs(o.x - p.x),
      lv = this.lv,
      out = {};
    if (F.phase !== 'fight') return out;
    const X = (dir, o = {}) => ({ x: dir * f, ...o });
    // -- reactions
    const inc = F.proj.find((q) => q.o === o && !q.dead && q.kind !== 'mark' && Math.abs(q.x - p.x) < 1.9),
      swing =
        o.move &&
        (o.state === 'attack' || o.state === 'jump') &&
        d < (o.mv(o.move).box?.[1] ?? 1) + 0.75 &&
        o.f < (o.fd[o.move]?.s ?? 0) + (o.fd[o.move]?.a ?? 0);
    if ((swing || inc) && p.free) {
      const key = swing ? o.move + o.idx + (F.t - o.f) : 'p' + inc.id;
      if (key !== this.key) {
        this.key = key;
        this.guard = this.r() < 0.22 + lv * 0.62 ? 1 : 0;
      }
      if (this.guard) {
        this.q = [];
        const m = swing ? o.mv(o.move) : inc.m;
        return X(-1, { y: m.over ? 0 : m.low || this.r() < 0.5 ? -1 : 0 });
      }
    }
    if (p.state === 'thrown') return this.r() < 0.3 * lv ? { th: 1 } : {};
    // -- the Nine Strands: blow an attacker away when cornered by blocks
    if (p.state === 'guard' && p.st >= 2 && this.r() < 0.004 + lv * lv * 0.05) return { wi: 1 };
    // -- in the air on the way up a combo
    if (p.state === 'jump' && (p.contact || p.chaseAI) && o.state === 'launch' && this.r() < 0.1 + lv * 0.5) {
      p.chaseAI = 0;
      return X(0, p.airN >= 2 ? { hk: 1 } : { hp: 1 });
    }
    // -- hit confirm: climb the chain, launch, follow up, spend wind
    if (p.contact && p.state === 'attack' && this.r() < 0.07 + lv * 0.36) {
      const on = o.state === 'hit' || o.state === 'launch',
        m = p.move,
        r = this.r(),
        cost = 1 + p.winds;
      if (on) {
        if (p.meter >= 300 && r < 0.6 && o.state !== 'launch') return X(0, { su: 1, y: -1 });
        if (m === 'chp' && r < 0.3 + lv * 0.6) {
          p.chaseAI = 1;
          return X(1, { y: 1 });
        }
        if (/^(hk|hp|chk|s1|s2)$/.test(m) && p.st >= cost && r < lv * 0.55) {
          this.plan({ n: 5 }, { n: 2, ...(r < lv * 0.2 ? { lk: 1 } : { hp: 1 }) }, { n: 9 }, { n: 2, y: -1, hp: 1 });
          return { wi: 1 };
        }
        if (p.meter >= 100 && p.meter < 250 && r < 0.25) return X(p.meter >= 200 ? 1 : 0, { su: 1 });
        if (/^c?l[pk]$/.test(m)) return p.chain < 2 && r < 0.5 ? { [r < 0.25 ? 'lp' : 'lk']: 1 } : r < 0.8 ? { hp: 1 } : { y: -1, hp: 1 };
        if (m === 'hp') return r < 0.55 ? { hk: 1 } : r < 0.8 ? { y: -1, hp: 1 } : X(1, { sp: 1 });
        if (m === 'hk') return r < 0.5 ? { y: -1, hp: 1 } : X(this.r() < 0.6 ? 1 : 0, { sp: 1 });
      } else if (r < 0.35)
        return /^c?l[pk]$/.test(m) ? { [r < 0.2 ? 'lk' : 'hp']: 1, y: this.r() < 0.3 ? -1 : 0 } : r < 0.1 ? { sp: 1 } : {};
    }
    if (this.q.length) {
      const s = this.q[0];
      if (--s.n <= 0) this.q.shift();
      const { n, dir = 0, ...b } = s;
      return X(dir, b);
    }
    if (this.wait > 0) {
      this.wait--;
      return this.idle || {};
    }
    if (!p.free) return out;
    // -- decisions
    if (p.st >= 6 && d > 1.6 && d < 3.4 && (inc || this.r() < 0.05 * lv)) {
      this.plan({ n: 2, wi: 1 }, { n: 12 }, { n: 2, lp: 1 });
      return {};
    }
    const r = this.r(),
      far = d > 2.5,
      mid = d > 1.25;
    this.wait = Math.round((1 - lv) * 22 * this.r());
    this.idle = r < 0.25 ? X(-1) : r < 0.6 ? X(1) : {};
    if (o.y > 0.5 && d < 1.5 && this.r() < 0.25 + lv * 0.5) {
      this.plan(this.r() < 0.55 ? { n: 2, dir: 1, sp: 1 } : { n: 2, y: -1, hp: 1 });
      return X(0, { y: -1 });
    }
    if (o.state === 'ground' || o.state === 'getup') {
      this.plan(d > 1.3 ? { n: 10, dir: 1 } : { n: 12, dir: -1 });
      return {};
    }
    if (p.meter >= 200 && this.r() < 0.2 && d < (p.id === 'khuder' ? 2 : 3.4)) {
      this.plan({ n: 2, su: 1, dir: 1 });
      return {};
    }
    const zoner = /^(nomin|tselmeg)$/.test(p.id);
    if (far) {
      if (r < (zoner ? 0.5 : 0.16)) this.plan({ n: 2, y: this.r() < 0.35 ? -1 : 0, sp: 1 }, { n: 14, dir: zoner ? -1 : 1 });
      else if (r < 0.72) this.plan({ n: 1, dash: 1, dir: 1 }, { n: 18, dir: 1 });
      else if (r < 0.84) this.plan({ n: 5, dir: 1, y: 1 }, { n: 16, dir: 1 }, { n: 2, hk: 1 });
      else this.plan({ n: 26, dir: 1 });
    } else if (mid) {
      if (r < 0.2) this.plan({ n: 2, dir: this.r() < 0.5 ? 1 : 0, sp: 1 });
      else if (r < 0.36) this.plan({ n: 5, dir: 1, y: 1 }, { n: 15, dir: 1 }, { n: 2, hk: 1 }, { n: 10 }, { n: 2, lp: 1 });
      else if (r < 0.5) this.plan({ n: 2, hk: 1 });
      else if (r < 0.62 && zoner) this.plan({ n: 1, dash: 1, dir: -1 }, { n: 16 });
      else if (r < 0.85) this.plan({ n: (8 + this.r() * 8) | 0, dir: 1 }, { n: 2, y: -1, [this.r() < 0.5 ? 'lk' : 'hk']: 1 });
      else this.plan({ n: 14, dir: -1 });
    } else {
      if (r < 0.3) this.plan({ n: 2, lp: 1 }, { n: 6 }, { n: 2, lp: 1 }, { n: 6 }, { n: 2, hp: 1 });
      else if (r < 0.48) this.plan({ n: 2, y: -1, lk: 1 }, { n: 7, y: -1 }, { n: 2, y: -1, hp: 1 });
      else if (r < 0.6) this.plan({ n: 2, th: 1 });
      else if (r < 0.7) this.plan({ n: 2, y: -1, hk: 1 });
      else if (r < 0.82) this.plan({ n: 2, y: p.id === 'khuder' && this.r() < 0.7 ? -1 : 0, dir: 0, sp: 1 });
      else if (r < 0.92) this.plan({ n: 12, dir: -1 });
      else this.plan({ n: 2, hp: 1 });
    }
    return out;
  }
}
