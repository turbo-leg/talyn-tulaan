// Computer opponent. It plays by the player's rules: it presses the same buttons, it sees the other fighter late (13 to 25 frames),
// it guesses, and it makes mistakes. Level 0..1 sets how late, how often it guesses right and how quickly it learns a habit.

import { reachOf, duck } from './body.js';
import { ACT, ready } from './brothers.js';

/** what a level means: Easy .3, Normal .6, Hard .86; the last chapters of the story go a little beyond */
function skill(lv) {
  const lo = Math.max(0, (lv - 0.3) / 0.3),
    hi = (lv - 0.6) / 0.26,
    pick = (easy, normal, hard) => (lv < 0.6 ? easy + (normal - easy) * lo : Math.max(0, normal + (hard - normal) * hi));
  return {
    delay: Math.round(pick(23, 18, 14)), // frames before it sees what the other fighter does
    guard: pick(0.33, 0.6, 0.8), // blocks an attack it has seen
    low: pick(0.5, 0.75, 0.9), // blocks at the right height
    punish: pick(0.15, 0.48, 0.76), // hits back when the other is left open
    slop: pick(5, 2, 0), // frames it wastes when it does
    combo: pick(0.55, 0.72, 0.88), // goes on after each blow that lands
    air: pick(0.15, 0.42, 0.72), // answers a jump
    tech: pick(0.12, 0.35, 0.6), // escapes a throw
    learn: pick(0.5, 0.75, 1), // how strongly habits change its choices
    trick: pick(0.3, 1, 1), // how well it works out somebody who does one thing over and over; on Easy, hardly
    idle: pick(36, 11, 5), // longest pause between two ideas
    wind: pick(0.25, 0.6, 1), // use of the strands
    aim: pick(0.35, 0.13, 0), // misjudged distance, metres
  };
}
/** Dolgor: slower to begin anything than others at the same level, quicker to see a habit and to answer it */
const KNOWS = (k) => ({
  idle: k.idle * 1.6 + 9,
  trick: k.trick * 0.6,
  learn: k.learn * 1.3,
  combo: k.combo * 0.9,
  punish: Math.min(0.9, k.punish * 0.9),
});
// Characters. want: the gap they like to keep; the rest are weights.
const STYLE = {
  khuder: { want: 0.5, press: 1.5, zone: 0.5, jump: 0.7, hold: 2.4, back: 0.3, dash: 1.1 },
  nomin: { want: 2.4, press: 0.75, zone: 2.4, jump: 0.8, hold: 0.7, back: 1.7, dash: 0.6 },
  tomor: { want: 1.2, press: 1, zone: 0, jump: 0.8, hold: 0.9, back: 0.8, dash: 1 },
  tselmeg: { want: 2.2, press: 0.8, zone: 2.2, jump: 0.7, hold: 0.7, back: 1.5, dash: 0.6 },
  salkhi: { want: 1.6, press: 1.2, zone: 0.7, jump: 1.3, hold: 0.6, back: 1.6, dash: 1.8 },
  // she keeps people at the end of the pole and does not like it when they come inside
  suren: { want: 2.4, press: 0.75, zone: 1.2, jump: 0.25, hold: 0.6, back: 1.5, dash: 0.45 },
  // he lets them come, and does not chase anybody
  erkhem: { want: 0.75, press: 1.15, zone: 0, jump: 0.35, hold: 2.1, back: 0.6, dash: 1.8 },
  // she has told this story before: she waits, and she knows what comes next
  dolgor: { want: 1.5, press: 0.8, zone: 1.3, jump: 0.12, hold: 0.9, back: 0.7, dash: 0.4 },
  // he does not come to you. He makes the place where you stand a bad place, and waits
  zairan: { want: 1.4, press: 1, zone: 0.8, jump: 0.2, hold: 0.9, back: 1.2, dash: 0.6 },
  mangas: { want: 0.7, press: 1.5, zone: 0.3, jump: 0.6, hold: 1.4, back: 0.2, dash: 1 },
  // always in somebody's face, and always calling the other two
  shalav: { want: 0.8, press: 1.6, zone: 0.4, jump: 0.9, hold: 0.6, back: 0.6, dash: 1.5 },
};
const BTN = {
  lp: { lp: 1 },
  lk: { lk: 1 },
  hp: { hp: 1 },
  hk: { hk: 1 },
  clp: { y: -1, lp: 1 },
  clk: { y: -1, lk: 1 },
  chp: { y: -1, hp: 1 },
  chk: { y: -1, hk: 1 },
  s1: { sp: 1 },
  s2: { dir: 1, sp: 1 },
  s3: { y: -1, sp: 1 },
  s4: { dir: -1, sp: 1 },
  sup1: { su: 1 },
  sup: { dir: 1, su: 1 },
  sup3: { y: -1, su: 1 },
  throw: { th: 1 },
};
const COST = { sup1: 100, sup: 200, sup3: 300 };
// frame at which a projectile leaves the hand, where frames.json does not say
const LEAVES = { salkhis1: 14, salkhisup: 18, surens1: 20, surensup: 46, zairans1: 14, zairansup: 20 };
const KITS = {};
/** frame data of a fighter against somebody, read once: start-up, reach, danger on block. Distances run from the middle of p to the
 *  other's edge, like `gap` in next() */
function kitOf(p, o) {
  return (KITS[p.id + ' ' + o.id] ??= Object.fromEntries(
    [...Object.keys(BTN).filter((k) => k !== 's4' || p.c.moves.s4), 'jp', 'jk', ...(p.c.moves.ag ? ['ag'] : [])].map((k) => {
      const m = p.mv(k),
        { s = LEAVES[p.id + k] ?? 0, a = 0, n = 30 } = p.fd[k] || {},
        adv = m.adv && (Math.min(m.adv[1], s + a) - m.adv[0]) * m.adv[2],
        r = k === 'throw' ? null : reachOf(p, k, o),
        help = m.call && ACT[m.call],
        shot = !r && !m.grab && !m.catch && k !== 'throw';
      return [
        k,
        {
          k,
          s,
          a,
          n,
          far: k === 'throw' ? 0.6 + p.c.w : m.catch || m.air ? -9 : m.grab ? m.grab - 0.3 : help ? 1.9 : shot ? 9 : r.far - o.c.w,
          air: r ? r.air - o.c.w : 0, // the same against somebody off the ground
          high: r?.high, // it goes over somebody who crouches
          catch: m.catch, // open hands: only a throw, a low blow or patience is any good
          adv: { tselmegs2: 9, mangass2: 2.2 }[p.id + k] || adv || 0, // how far it carries
          speed: { tselmegs2: 9, mangass2: 0.5 }[p.id + k] || m.adv?.[2] || 0,
          shot,
          hot: /^(fire|spirit)$/.test(m.fx || ''), // open hands cannot take it
          ghost: p.id + k === 'tselmegs2', // nothing touches her at the start of it, and she ends up behind you
          drop: p.id + k === 'nomins3', // it comes down from above, where the other one stood
          near: r ? r.near - o.c.w : -9, // a long weapon misses whoever stands inside it
          hold: !!m.grab || k === 'throw',
          low: m.low || help?.m.low,
          over: m.over || p.id + k === 'nomins3',
          dmg: k === 'throw' ? 130 : (m.dmg || 60) * (m.multi ? 2 : 1) + (m.hold && r ? 110 : 0),
          safe: (m.bs ?? 14) - (n - s), // frames ahead after a block
        },
      ];
    }),
  ));
}
const LIGHT = /^c?l[pk]$/;

export class AI {
  constructor(me, fight, level = 0.5, opt = {}) {
    this.i = me;
    this.F = fight;
    this.lv = level;
    this.k = skill(level);
    if (fight.p[me].id === 'dolgor') Object.assign(this.k, KNOWS(this.k));
    // the fight's own seed changes from match to match, so the opponent does too
    const s = opt.seed ?? (fight.opt?.seed ?? 7) * 31 + me * 7 + 99;
    this.seed = (Math.abs(Math.imul(s | 0, 48271) ^ 0x2f6e2b1) % 2147483645) + 1;
    this.kit = kitOf(fight.p[me], fight.p[1 - me]);
    this.foe = kitOf(fight.p[1 - me], fight.p[me]);
    this.style = STYLE[fight.p[me].id] || STYLE.tomor;
    // what the eyes have taken in, oldest first
    this.eye = Array.from({ length: 32 }, () => ({ key: 0, state: 'idle', jump: 0 }));
    this.n = 0;
    this.key = 0; // counts the other fighter's moves
    this.jumps = 0;
    this.seen = {}; // how often lately each move was seen; fades with time
    this.sum = 0;
    this.hab = { jump: 0, block: 0, open: 0, still: 0 };
    this.clear();
  }
  clear() {
    this.q = [];
    this.wait = 14 + Math.round(this.r() * 20);
    this.idle = null;
    this.did = {}; // one decision for each thing seen
    this.cover = 0; // frames left behind the guard
    this.crouch = 0;
    this.strung = 0; // blows blocked in a row
    this.esc = 0;
    this.route = 0;
    this.goal = null; // Dolgor saves up for one super at a time
    this.at = null;
    this.lastKey = 0;
    this.took = 0; // blows taken
    this.shy = 0; // blows blocked from afar without an answer
  }
  r() {
    this.seed = (this.seed * 16807) % 2147483647;
    return this.seed / 2147483647;
  }
  plan(...steps) {
    this.q = steps.map((s) => ({ ...s }));
  }
  /** picks a key by weight */
  pick(w) {
    let t = 0;
    for (const k in w) t += w[k] > 0 ? w[k] : 0;
    t *= this.r();
    for (const k in w) if (w[k] > 0 && (t -= w[k]) <= 0) return k;
    return Object.keys(w)[0];
  }
  /** decides once for each event, so that asking again does not improve the odds */
  once(what, key, p) {
    const d = this.did[what];
    if (d && d[0] === key) return d[1];
    const v = this.r() < p;
    this.did[what] = [key, v];
    return v;
  }
  /** share of move m in what the other fighter did lately, once there is enough to go by */
  share(m) {
    return this.sum < 2.2 ? 0 : ((this.seen[m] || 0) / this.sum) * this.k.learn;
  }

  /** the largest share that a single move has: 0 for somebody who mixes, near 1 for somebody with one trick */
  top() {
    let t = 0;
    for (const m in this.seen) if (this.share(m) > t) ((t = this.share(m)), (this.best = this.foe[m]));
    return t;
  }
  /** somebody who presses buttons without a pause and never guards: 0 to 1. The cure is patience */
  wild() {
    const { block, open } = this.hab;
    return (
      this.k.learn *
      this.k.trick *
      (this.style === STYLE.dolgor ? 0.35 : 1) *
      Math.max(0, Math.min(1, (this.sum - 6) / 3.5)) *
      Math.max(0, 1 - (4 * block) / (block + open + 0.5))
    );
  }
  /** how much of what the other one does has to be blocked low, and how much standing */
  heights() {
    let low = 0,
      over = 0;
    for (const m in this.seen)
      if (this.foe[m]?.low) low += this.share(m);
      else if (this.foe[m]?.over) over += this.share(m);
    return [low, over];
  }

  holds() {
    return this.share('throw') + (this.foe.s3.hold ? this.share('s3') : 0);
  }

  // ---- eyes: the present goes in, the past comes out
  watch(o) {
    const act = o.state === 'attack' || (o.state === 'jump' && o.airAct);
    if (act && (o.move !== this.lm || o.f < this.lf)) this.key++;
    this.lm = act ? o.move : null;
    this.lf = o.f;
    const up = o.state === 'jump' && !this.up;
    this.up = o.state === 'jump';
    if (up) this.jumps++;
    const e = this.eye[this.n++ % 32];
    e.key = act ? this.key : 0;
    e.move = this.lm;
    e.state = o.state;
    e.jump = this.up ? this.jumps : 0;
    const z = this.eye[(this.n - 1 - this.k.delay + 64) % 32];
    if (z.key && z.key !== this.lastKey) {
      this.lastKey = z.key;
      this.seen[z.move] = (this.seen[z.move] || 0) + 1;
      this.hab.still = 0;
    }
    if (z.jump && z.jump !== this.lastJump) {
      this.lastJump = z.jump;
      this.hab.jump++;
    }
    let t = 0;
    for (const k in this.seen) t += this.seen[k] *= 0.9985;
    this.sum = t;
    for (const k in this.hab) this.hab[k] *= 0.9985;
    return z;
  }

  next() {
    const F = this.F,
      p = F.p[this.i],
      o = F.p[1 - this.i];
    if (F.phase !== 'fight') {
      if (F.phase === 'intro' && this.q.length + this.cover) this.clear();
      return {};
    }
    const z = this.watch(o),
      K = this.k,
      f = o.x >= p.x ? 1 : -1,
      gap = Math.abs(o.x - p.x) - o.c.w, // from my middle to the other's edge
      X = (dir, b) => ({ ...b, x: dir * f }),
      go = (m) => {
        const { dir = 0, ...b } = BTN[m];
        return X(dir, b);
      };
    for (const e of F.events) {
      if (e.type === 'block' && e.o === p) {
        this.strung++;
        if (gap > 1.2) this.shy++;
      } else if (e.type === 'block' && e.p === p) this.hab.block++;
      else if (e.type === 'hit' && e.p === p) {
        this.hab.open++;
        this.strung = 0;
        this.shy = 0;
      } else if (e.type === 'hit' && e.o === p) this.took++;
      else if (e.type === 'grab' && e.o === p) {
        const m = e.how === 'catch' ? 's1' : e.big || e.how ? 's3' : 'throw'; // being thrown is not soon forgotten
        this.seen[m] = (this.seen[m] || 0) + 1;
      }
    }
    if (p.id === 'dolgor') this.save(p);
    if (F.freeze > 0) return this.last || {};
    const out = this.think(F, p, o, z, K, gap, X, go) || {};
    return (this.last = out);
  }

  /** she is patient: decides which super she wants and leaves the khiimori alone until it is there */
  save(p) {
    if (/^sup/.test(p.move || '')) this.goal = null;
    this.goal ??= this.pick({ sup1: 1, sup: 1.1, sup3: 0.8 });
    if (p.hp < p.hp0 * 0.4 && this.goal === 'sup1' && p.meter > 170) this.goal = 'sup';
  }
  /** may this super be used now? */
  may(m) {
    return !this.goal || this.goal === m;
  }

  think(F, p, o, z, K, gap, X, go) {
    // ---- held: a chance to break free, once, a little late
    if (p.state === 'thrown') {
      if (o.state !== 'grab' || !(o.clip === 'throwHit' || (o.gm?.me && !o.combo))) return {};
      if (!this.esc) this.esc = this.r() < K.tech + 0.25 * this.share('throw') ? 3 + ((this.r() * 9) | 0) : -1;
      return this.esc > 0 && --this.esc === 1 ? { th: 1 } : {};
    }
    this.esc = 0;
    // ---- behind the guard
    if (p.state === 'guard') {
      this.q.length = 0;
      this.cover = Math.max(this.cover, 4);
      const corner = Math.abs(p.x) > this.F.wall - 1.1 ? 0.25 : 0;
      if (
        p.st >= 2 &&
        p.stop <= 0 &&
        !o.air &&
        Math.abs(o.x - p.x) < 2 &&
        this.once(
          'gust',
          F.t - p.f,
          K.wind * (this.strung > 2 ? 0.4 + corner : this.strung > 1 ? 0.16 + corner : 0.02) * (p.st > 3 ? 1.3 : 0.8),
        )
      )
        return { wi: 1 };
      return this.block(X, o, z);
    }
    // ---- a blow has landed: go on, or stop
    if (p.contact && (p.state === 'attack' || p.state === 'jump')) {
      const c = this.follow(F, p, o, K, X, go);
      if (c) return c;
      if (p.state === 'attack') return {};
    }
    if (p.state === 'jump') return this.fly(p, o, gap, X);
    if (p.state === 'wind' && p.raw) return X(1);
    // ---- something is coming
    const danger = this.danger(F, p, o, z, gap);
    if (p.free && danger) {
      const a = this.answer(F, p, o, z, K, gap, danger, X, go);
      if (a) return a;
    }
    // ---- the other is left open
    if (p.free && !danger) {
      const a = this.open(F, p, o, z, K, gap, X, go);
      if (a) return a;
    }
    // ---- a punish has put the other one on the knees: walk in and take the rest
    if (
      p.free &&
      o.crumple &&
      o.stun > 12 &&
      this.once('fold', this.key + ':' + p.combo, (0.2 + 0.75 * K.combo) * Math.min(1, 1.6 * this.lv) * (p.id === 'dolgor' ? 0.5 : 1))
    ) {
      this.q.length = this.cover = this.wait = 0;
      this.strung = 0;
      return gap < this.kit.hp.far - 0.05 ? go(this.lv > 0.5 || this.r() < 0.5 ? 'hp' : 'lk') : X(1);
    }
    // ---- a brother has them in the air: go and take the rest
    if (p.bro && p.free && !danger && /^(hit|launch)$/.test(o.state) && p.combo && this.once('join', p.bro.help, 0.25 + 0.75 * K.combo)) {
      this.q.length = this.cover = this.wait = 0;
      return gap > this.kit.hp.far - 0.05 ? X(1) : o.y > 1.5 ? X(0) : go(o.state === 'launch' && o.vy < 0 && o.y > 0.7 ? 'chp' : 'hp');
    }
    if (this.q.length) {
      const s = this.q[0],
        { n, dir = 0, if: test, ...b } = s;
      if (test && (p.free || p.state === 'dash') && !test(gap)) {
        // walk until the condition holds, then carry on
        if (--s.n <= 0) this.q.length = 0;
        return X(dir);
      }
      if (test) {
        this.q.shift();
        return this.think(F, p, o, z, K, gap, X, go);
      }
      if (--s.n <= 0) this.q.shift();
      return X(dir, b);
    }
    if (p.state === 'hit') {
      // reeling: hold back so that the next blow meets a guard, or forget to
      this.wait = 0;
      this.strung = 0;
      if (
        p.stop > 0 ||
        p.stun > 8 ||
        !this.once('reel', this.took, Math.min(0.95, K.guard + K.trick * (0.35 * this.top() + 0.2 * Math.max(0, o.combo - 2))))
      )
        return {};
      this.cover = 7;
      return this.block(X, o, z);
    }
    if (p.state === 'ground' || p.state === 'getup' || p.state === 'launch') {
      this.wake = 1;
      this.wait = 0;
      this.strung = 0;
      return {};
    }
    if (!p.free) return {};
    if (this.wake) {
      // back on the feet with the other close by: guard, or strike first
      this.wake = 0;
      if (gap < 1.6) {
        if (this.r() < 0.8 * this.holds()) {
          this.plan({ n: 4, dir: -1, y: 1 });
          return X(-1, { y: 1 });
        }
        if (this.r() < K.guard) this.cover = 10 + this.r() * 12;
        else if (this.r() < 0.5) return go(this.r() < 0.5 ? 'lp' : 'clk');
      }
    }
    if (this.strung > 1 && this.once('out', this.strung, 0.75 * K.learn)) {
      const a = this.breakout(p, gap, X, go);
      if (a) return a;
    }
    if (this.cover > 0) {
      this.cover--;
      if (this.cover <= 0) this.strung = 0;
      return this.block(X, o, z);
    }
    if (this.wait > 0) {
      this.wait--;
      return this.idle || {};
    }
    return this.idea(F, p, o, K, gap, X, go);
  }

  /** back, and down for a low one. It cannot know what comes next, so it goes by what it last saw. */
  block(X, o, z) {
    const m = z.key ? z.move : null,
      shot = this.F.proj.find((q) => q.o === o && (q.m.over || q.m.low)),
      over = z.jump || (m && this.foe[m]?.over) || shot?.m.over,
      low = (m && this.foe[m]?.low) || shot?.m.low;
    // a new guess after every blow, whether it was blocked or not: one wrong guess must not last for the rest of the round
    const key = this.strung + ':' + this.took + ':' + (over ? 1 : 0) + (low ? 1 : 0);
    if (!this.did.h || this.did.h[0] !== key) {
      const [lows, overs] = this.heights(),
        T = this.k.trick,
        habit = over ? overs : lows,
        right = this.r() < Math.min(0.97, this.k.low + 0.35 * T * habit);
      this.did.h = [key, over ? !right : low ? right : this.r() < Math.min(0.97, 0.3 + 0.5 * this.lv + T * (0.7 * lows - 0.5 * overs))];
    }
    return X(-1, { y: this.did.h[1] ? -1 : 0 });
  }

  /** what is about to hit, as far as it has been seen */
  danger(F, p, o, z, gap) {
    if (this.lm && o.state === 'attack' && this.foe[o.move]) {
      const m = this.foe[o.move],
        seen = z.key === this.key || o.f > Math.max(5, this.k.delay * (1 - 1.8 * this.share(o.move))); // what it expects, it sees sooner
      if (seen && !m.shot && o.f < m.s + m.a && gap < m.far + m.adv + p.c.w + 0.35) return { t: 'hit', key: this.key, m, k: o.move };
      if (seen && m.shot && o.f < m.s + 1) return { t: 'shot', key: this.key, m, k: o.move, eta: 99 };
    }
    for (const q of F.proj) {
      if (q.o !== o || q.dead || q.gap > 99) continue; // the falcon, once it has struck, only flies on
      if (q.kind === 'mark') {
        if (Math.abs(q.x - p.x) < 0.75) return { t: 'shot', key: 'q' + q.id, eta: 6, drop: 1 };
        continue;
      }
      if (q.kind === 'gate') continue; // nothing comes from there but himself
      if (q.kind === 'bro') {
        // somebody comes running: it is his blow that counts, not where he is
        const eta = q.from - q.t;
        if (q.t < this.k.delay * 0.5 || eta < -4 || eta > 14 || Math.abs(p.x - q.o.x) > 2.7) continue;
        return { t: 'shot', key: 'q' + q.id, eta: Math.min(eta, 8), q, drop: 1, turn: q.turn };
      }
      const dx = p.x - q.x,
        v = q.vx;
      if (q.fuse) {
        // a hole in the ground that answers later: there is time to walk out of it
        if (q.t > this.k.delay * 0.6 && Math.abs(dx) < q.w + p.c.w + 0.15) return { t: 'shot', key: 'q' + q.id, eta: q.from - q.t, q };
        continue;
      }
      if (q.t < this.k.delay * 0.4 && z.key !== this.key && this.share(this.lm) < 0.4) continue;
      if (v && Math.sign(dx) !== Math.sign(v) && Math.abs(dx) > q.w + p.c.w) continue; // already past
      this.shotLow = !q.vy && q.y + q.h < 1.1;
      const eta = v ? Math.max(0, Math.abs(dx) - q.w - p.c.w) / Math.abs(v) : Math.abs(dx) < q.w + p.c.w + 0.2 ? 0 : 99;
      if (eta < 60) return { t: 'shot', key: 'q' + q.id, eta, q, drop: q.vy < 0 };
    }
    if (z.jump && o.state === 'jump' && !o.dead) {
      const dx = (p.x - o.x) * Math.sign(o.vx || p.x - o.x);
      if (dx > -0.4 && Math.abs(p.x - o.x) < 2.1) return { t: 'jump', key: 'j' + this.jumps };
    }
    return null;
  }

  answer(F, p, o, z, K, gap, d, X, go) {
    const st = this.style;
    if (d.t === 'jump') {
      const t = o.vy < 0 ? (o.vy + Math.sqrt(o.vy * o.vy + 0.0125 * Math.max(0.01, o.y - 0.4))) / 0.00625 : 40, // frames until it can reach me
        c = p.id === 'nomin' || p.id === 'tomor' ? (this.did.dp?.[0] === d.key ? this.did.dp[1] : this.once('dp', d.key, 0.5)) : false,
        m = this.kit[c ? 's2' : 'chp'];
      if (this.once('aa', d.key, Math.min(0.95, K.air + 0.2 * K.learn * Math.min(1, this.hab.jump / 4)))) {
        if (gap < m.air + 0.35 && t <= m.s + 5 && o.y > 0.3) {
          this.q.length = 0;
          this.route = 0;
          return go(m.k);
        }
        return t < 14 ? X(0) : null;
      }
      if (t < 12 && gap < 1.7 && this.once('gj', d.key, K.guard)) {
        this.cover = 6;
        return X(-1);
      }
      return null;
    }
    if (d.t === 'hit') {
      const often = this.share(d.k);
      // a habit it has worked out: strike through it with something that cannot be stopped
      if (often > 0.45 && this.once('thru', d.key, 0.3 * K.learn) && o.f < d.m.s) {
        if ((p.id === 'nomin' || p.id === 'tomor') && gap < 1) return go('s2');
      }
      // open hands, if there is time to open them and the blow is one that hands can take
      if (this.kit.s1.catch && !d.m.low && !d.m.hold && !d.m.ghost && !d.m.hot) {
        const left = d.m.s - o.f;
        if (left > 4 && left < 21 && this.once('hands', d.key, K.punish * (0.35 + 0.8 * often))) {
          this.q.length = 0;
          return go('s1');
        }
      }
      if (!this.once('guard', d.key, Math.min(0.97, K.guard + Math.max(0.12 * often, 0.3 * this.wild()) + (COST[d.k] ? 0.2 : 0))))
        return null;
      this.q.length = 0;
      this.cover = Math.max(this.cover, 5);
      return this.block(X, o, z);
    }
    // ---- a projectile
    const read = this.share(d.k || this.lm);
    if (d.q || d.drop) {
      if (d.eta > 9 && !d.drop) {
        // time to spare: over it, through it, or on under cover
        const q = d.q,
          flat = q && q.y - q.h > 1.2 && duck(p.id) < q.y - q.h,
          low = q && q.y + q.h < 1.1;
        if (!this.did.s || this.did.s[0] !== d.key) {
          this.did.s = [
            d.key,
            this.pick({
              walk: 1.2 + 0.8 * st.press,
              jump: low && gap > 1.2 ? 0.9 * st.jump * (0.4 + K.learn * (1 + this.shy)) : 0,
              wind: p.st >= (read > 0.4 ? 2 : 3) + (gap > 3.3 ? 2 : 0) && gap > 0.9 ? (1.6 + 4 * read) * K.wind : 0,
              duck: flat ? 0.6 * K.learn : 0,
              stay: 0.5 * st.back + 0.6 * (1 - K.learn),
              eat: 1.3 * (1 - K.guard),
            }),
          ];
        }
        const a = this.did.s[1];
        if (a === 'jump' && d.eta < (gap > 3.2 ? 15 : 24)) {
          this.plan({ n: 4, dir: 1, y: 1 });
          return X(1, { y: 1 });
        }
        if (a === 'wind' && d.eta < 14) {
          this.plan({ n: 1 });
          return { wi: 1 };
        }
        if (a === 'eat') return null;
        if (a === 'stay') return this.q.length ? null : X(0);
        this.q.length = 0;
        return X(1);
      }
      const a = this.did.s?.[0] === d.key ? this.did.s[1] : null;
      if (a === 'duck') return X(0, { y: -1 });
      if (!this.once('guard', d.key, a && a !== 'eat' ? K.guard + (1 - K.guard) * 0.5 : Math.min(0.95, K.guard + 0.35 * K.trick * read)))
        return null;
      this.q.length = 0;
      if (d.turn) return X(this.once('turn', d.key, K.low) ? 1 : -1); // from behind: the other way
      this.cover = 3;
      return this.block(X, o, z);
    }
    // the shot has not left the hand yet: stop it with something quick, or be ready for it
    const time = d.m.s - o.f;
    if (d.m.drop && read > 0.4 && gap > 1.2) {
      // it always falls where the other one stands: be there first, or ride through it, or wait for it with the guard up
      const hit = this.open(F, p, o, z, K, gap, X, go); // whoever strikes her in time never meets the falcon
      if (hit) return hit;
      if (time > (gap < 2.3 ? 4 : 9) && this.once('first', d.key, K.learn * K.trick)) {
        this.plan({ n: 10, dir: 1 }, { n: 8, dir: 1, if: (g) => g < this.kit.lk.far }, { n: 2, ...BTN.lk });
        return X(1, { dash: 1 });
      }
      if (time > 1) return X(-1); // not let go and pulled back again: that would be a dash away from her
      if (p.st >= 2 && gap < 2.8 && this.once('under', d.key, K.wind * K.trick)) return { wi: 1 };
    }
    // knows it by heart: jump in as it leaves the hand
    if (
      read > 0.4 &&
      this.shotLow &&
      time < 10 &&
      gap > 1.3 &&
      gap < 3 &&
      this.once('leap', d.key, K.learn * (0.4 * st.jump + 0.22 * this.shy))
    ) {
      this.plan({ n: 4, dir: 1, y: 1 });
      return X(1, { y: 1 });
    }
    if (gap < this.kit.lk.far && this.kit.lk.s < time - K.slop && this.once('stop', d.key, K.punish)) return go('lk');
    if ((gap < 1.7 || read > 0.4) && this.once('guard', d.key, K.guard)) {
      if (gap > 1.2 && time > 6) return X(1);
      this.q.length = 0;
      this.cover = 6;
      return this.block(X, o, z);
    }
    return null;
  }

  /** the other cannot act for a while: is there something that arrives in time? */
  open(F, p, o, z, K, gap, X, go) {
    if (!(o.state === 'attack' || o.state === 'land') || o.y > 1) return null;
    const own = this.strung > 0 || this.key === this.lastKey || z.key === this.key || (o.f > 6 && this.share(o.move) > 0.4);
    if (o.state === 'attack' && !own) return null;
    const m = this.foe[o.move];
    if (m?.catch && o.f < m.s + m.a) {
      // somebody stands there with open hands: take hold of him, go for the legs, or let him stand
      if (!this.once('hands', this.key, K.punish)) return null;
      this.q.length = 0;
      if (o.f > m.s + m.a - 6) return X(0);
      if (gap < this.kit.throw.far - 0.05) return go('throw');
      return gap < this.kit.clk.far ? go('clk') : X(0);
    }
    const left = o.state === 'land' ? 7 - o.f : o.fd[o.move].n - o.f + o.stop,
      before = m && m.shot ? m.s - o.f : m && o.f < m.s + m.a ? 0 : 99;
    if (before === 0) return null; // still swinging
    // someone who repeats one move will be open during the next one too
    const early = m && m.shot && before > 0,
      t =
        (early
          ? before + (m.drop ? 16 : 0)
          : Math.min(left, 99) + (m && this.share(o.move) > 0.4 ? m.s * (m.shot ? 0.9 : m.ghost ? 0.15 : 0.15 + 0.85 * K.trick) : 0)) -
        K.slop;
    if (t < 4) return null;
    const slide = Math.abs(p.kv) * 5; // the push of the block is not over yet
    let best = null,
      walk = 0,
      top = 0;
    for (const k in this.kit) {
      const c = this.kit[k];
      if (c.high && /^(clp|clk|chk|crouch)$/.test(o.move || o.state)) continue; // over the head of somebody who crouches
      if (o.y > 0.25 && (c.hold || /^(clk|chk|lk)$/.test(k))) continue; // they are off the ground
      if (c.shot || !BTN[k] || k === 'clp' || (COST[k] && (p.meter < COST[k] || k === 'sup' || !this.may(k)))) continue;
      const extra = gap + slide + K.aim - c.far, // a beginner is not sure that it reaches
        steps = extra > c.adv - 0.1 && this.lv > 0.45 && !COST[k] && !c.speed ? Math.ceil((extra + 0.08) / p.c.walk) : 0, // a step or two closer first
        need = c.s + 2 + (steps ? steps + 1 : extra > 0 ? (c.speed ? extra / c.speed : 99) : 0);
      if ((extra > c.adv - 0.1 && !steps) || need > t || c.near > gap) continue;
      let v = LIGHT.test(k)
        ? 95
        : k === 'hp'
          ? 175 + 60 * this.lv
          : k === 'hk'
            ? 165 + 60 * this.lv
            : k === 'chp'
              ? 200
              : k === 'chk'
                ? 100
                : c.dmg * 1.1;
      if (k === 'sup3') v = 330;
      else if (COST[k]) v = p.meter >= 250 ? 150 : 210;
      v *= 0.75 + this.r() * 0.5;
      if (v > top) {
        top = v;
        best = k;
        walk = steps;
      }
    }
    if (!best) {
      // too far for a blow: close in while there is time
      if (F.proj.some((q) => q.o === o && !q.dead)) return null; // no running into a shot
      const again = m && !m.shot && K.trick * this.share(o.move) > 0.42, // and the next one will be the same: that takes time too
        time = again ? left + m.s - K.slop : t;
      if (time > 16 && gap > 1 && gap < (m?.shot ? 3 : 2.3) && this.once('rush', this.key, again ? 0.9 * K.learn : K.punish * 0.8)) {
        this.cover = 0;
        const b = this.r() < 0.5 ? 'lk' : 'hp';
        this.plan({ n: 9, dir: 1 }, { n: 12, dir: 1, if: (g) => g < this.kit[b].far }, { n: 2, ...BTN[b] });
        return X(1, { dash: 1 });
      }
      if (t > 24 && gap > 1.6 && gap < 3.6 && p.st >= 4 && this.once('ride', this.key, K.punish * K.wind * 0.6)) return { wi: 1 };
      return null;
    }
    if (
      !this.once(
        'pun',
        this.key + o.state,
        Math.min(0.98, K.punish + Math.max((0.15 + 0.25 * K.trick) * this.share(o.move), 0.3 * this.wild())),
      )
    )
      return null;
    this.q.length = 0;
    this.cover = 0;
    this.strung = 0;
    this.wait = 0;
    if (walk) {
      const { dir, ...b } = BTN[best];
      this.plan({ n: walk + 2, dir: 1, if: (g) => g < this.kit[best].far - 0.06 }, { n: 2, dir, ...b });
      return X(1);
    }
    return go(best);
  }

  /** p's own blow touched. Decides once for each contact, then presses when the pause is over. */
  follow(F, p, o, K, X, go) {
    const key = p.move + p.combo + ':' + p.contact + ':' + p.airN;
    if (this.at !== key) {
      this.at = key;
      this.late = Math.round(this.r() * (1 - this.lv) * 7);
      this.nextM = this.chain(F, p, o, K);
    }
    if (p.stop > 0) return p.state === 'jump' ? X(0) : {};
    if (!this.nextM || this.late-- > 0) return null;
    const m = this.nextM;
    this.nextM = null;
    if (m === 'up') {
      this.chase = 1;
      return X(1, { y: 1 });
    }
    if (m === 'wind') return { wi: 1 };
    if (m === 'ap') return X(0, { hp: 1 });
    if (m === 'ak') return X(0, { hk: 1 });
    if (m === 'ag') return X(0, { th: 1 });
    if (p.state === 'jump') return null;
    return go(m);
  }
  /** which brother to shout for; if nobody can come, his own head */
  ask(p, w) {
    return ready(p) ? this.pick(w) : 's2';
  }
  chain(F, p, o, K) {
    const on = o.state === 'hit' || o.state === 'launch',
      m = p.move,
      r = this.r(),
      cost = 1 + p.winds,
      end = p.bro
        ? this.ask(p, { s1: 1, s3: 0.7 })
        : p.id === 'mangas' || p.id === 'dolgor' || p.id === 'zairan' || (p.id === 'erkhem' && this.r() < 0.5)
          ? 's3'
          : 's2';
    if (p.state === 'jump') {
      if (!on) return null;
      if (o.state !== 'launch') return null; // a jump-in: carry on from the ground
      return r < K.combo ? (p.airN >= 3 ? 'ak' : p.airN >= 2 && p.c.moves.ag && this.r() < 0.45 ? 'ag' : 'ap') : null;
    }
    if (!on) {
      // blocked. More pressure, or stop and wait; a careful fighter does not end on something slow
      if (this.lv < 0.5 && this.r() < 1.8 * (0.5 - this.lv)) return this.r() < 0.6 ? 'chp' : end; // a beginner swings on, wide open
      if (LIGHT.test(m)) return r < 0.42 ? (p.chain < 2 ? (this.r() < 0.5 ? 'clk' : 'lp') : null) : r < 0.55 ? 'hp' : null;
      if (m === 'hp' || m === 'hk') return r < 0.12 ? 'chk' : r < 0.12 + 0.3 * (1 - this.lv) ? 's1' : null;
      return null;
    }
    if (r > K.combo) return null;
    if (this.lv < 0.35 && p.combo > 2) return null; // on Easy nobody has to watch a long one
    const rest = o.hp * 1.05;
    if (
      this.goal &&
      p.meter >= COST[this.goal] &&
      /^(hp|hk|s[13])$/.test(m) &&
      (this.goal !== 'sup3' || o.state === 'hit') &&
      this.r() < 0.6
    )
      return this.goal;
    const one = p.meter >= 100 && this.may('sup1');
    if (p.meter >= 300 && this.may('sup3') && o.state !== 'launch' && (this.r() < 0.55 || rest < 260) && !LIGHT.test(m) && m !== 'sup1')
      return 'sup3';
    if (one && rest < 150 * p.scale) return 'sup1';
    if (LIGHT.test(m)) return p.chain < 2 && this.r() < 0.45 ? (this.r() < 0.5 ? 'lk' : 'clk') : 'hp';
    if (m === 'hp') return this.r() < 0.4 + 0.25 * this.lv ? 'hk' : 'chp';
    if (/^(hk|s1|s3)$/.test(m) && p.st >= cost + 1 && this.r() < K.wind * (p.st > 4 ? 0.75 : 0.35)) return 'wind';
    if (m === 'hk') return this.r() < 0.45 ? 'chp' : end;
    if (m === 'chp') return this.r() < 0.3 + 0.65 * K.combo ? 'up' : one && p.meter < 260 ? 'sup1' : end;
    if (m === 'chk') return one && p.meter < 200 && this.r() < 0.4 ? 'sup1' : this.r() < 0.5 && !this.kit.s1.catch ? 's1' : null;
    if (/^s[123]$/.test(m) && one && p.meter < 280 && this.r() < 0.4) return p.meter >= 200 && this.r() < 0.5 ? 'sup' : 'sup1';
    return null;
  }
  /** in the air without having touched anything */
  fly(p, o, gap, X) {
    if (p.prejump > 0) return X(1, { y: 1 });
    if (this.chase || o.state === 'launch') {
      const near = Math.abs(o.x - p.x) < 1.25 && Math.abs(o.y - p.y) < 0.9;
      if (!p.airAct && near && p.y > 0.27) {
        this.chase = 0;
        return X(0, p.c.moves.ag && this.r() < 0.2 ? { th: 1 } : { hp: 1 });
      }
      if (this.chase) return X(1);
    }
    if (!p.airAct && p.vy < 0 && p.y < 1.05 && gap < this.kit.jk.air + 0.2 + this.k.aim)
      return X(1, this.r() < 0.7 ? { hk: 1 } : { hp: 1 });
    this.landed = p.airAct;
    return X(1);
  }

  /** out from under a stream of quick blows: through it with something that cannot be stopped, or away from it */
  breakout(p, gap, X, go) {
    const jabs = ['lp', 'lk', 'clp', 'clk'].reduce((t, m) => t + this.share(m), 0);
    if (jabs < 0.4 || gap > 1.6) return null;
    this.cover = 0;
    this.strung = 0;
    if (this.kit.s1.catch && this.r() < 0.55 && this.share('clk') < 0.3) return go('s1');
    const m = { khuder: 's2', mangas: 's3', nomin: 's2', tomor: 's2', tselmeg: 's2', dolgor: 's3' }[p.id];
    if (m && this.r() < (p.id === 'dolgor' && jabs > 0.65 ? 0.1 : 0.6) && gap < this.kit[m].far + this.kit[m].adv) return go(m);
    if (Math.abs(p.x) > this.F.wall - 1.2 && this.r() < 0.6) return null;
    this.plan({ n: 20, dir: -1 }, { n: 2, ...BTN[this.far(p, gap + 1)] });
    return X(-1, { dash: 1 });
  }
  /** something that reaches further than the quick blows of the other */
  far(p, gap) {
    const kit = this.kit,
      lim = Math.max(this.foe.lp.far, this.foe.lk.far, this.foe.s3.hold ? 1.2 : 0) + 0.08,
      c = ['hp', 'hk', 'chk', 's1', 's2', 's3'].filter(
        (k) => !kit[k].over && !kit[k].hold && kit[k].s < 24 && kit[k].far + (kit[k].adv < 5 ? kit[k].adv : 0) > lim,
      );
    return c.length ? c[(this.r() * c.length) | 0] : 's1';
  }

  /** Somebody with a single trick that leaves him open: let him do it, into the guard, and then take what is offered.
   *  Dolgor has heard this one before: she is quicker to see it */
  waits(down, gap) {
    const she = this.style === STYLE.dolgor;
    let top = 0;
    for (const k of she ? ['s1', 's2', 's3'] : ['s1', 's2', 's3', 'hp', 'hk', 'chp', 'chk']) {
      const m = this.foe[k];
      if (!m.shot && !m.hold && m.safe < -4 && gap < Math.max(she ? 2.2 : 0, m.far + m.adv + 0.5)) top = Math.max(top, this.share(k));
    }
    if (top < (she ? 0.36 : 0.42) || this.r() > (she ? 0.35 : 0.2) + top || this.r() > this.k.trick) return false;
    this.wait = 0;
    this.cover = down ? 26 : 16;
    return true;
  }
  /** a normal that reaches from here and further than theirs, the quickest one first */
  long(tm, gap) {
    return ['lp', 'lk', 'clk', 'hp', 'hk'].find((k) => this.kit[k].far > Math.max(gap, tm.far) + 0.08);
  }
  /** nothing forces its hand: choose something to do */
  idea(F, p, o, K, gap, X, go) {
    const S = this.style,
      kit = this.kit,
      r = this.r(),
      learn = K.learn,
      wall = Math.abs(p.x) > this.F.wall - 0.9 && Math.sign(p.x) !== p.face,
      share = (...k) => k.reduce((t, m) => t + this.share(m), 0),
      jabs = share('lp', 'lk', 'clp', 'clk'),
      holds = this.holds(),
      shots = Object.keys(this.seen).reduce((t, m) => t + (this.foe[m].shot ? this.share(m) : 0), 0),
      turtle = this.hab.block > 2 ? learn * (this.hab.block / (this.hab.block + this.hab.open)) : 0,
      hands = this.foe.s1.catch ? this.share('s1') : 0, // one of those who wait with open hands
      wait = kit.s1.catch
        ? Math.max(0, 0.2 + 0.65 * jabs + 0.35 * share('hp', 'hk', 's2') - 1.4 * share('clk', 'chk')) *
          (1 - 0.8 * holds) *
          (1 - 0.7 * turtle)
        : 0,
      down = o.state === 'ground' || o.state === 'getup' || o.state === 'launch',
      behind = p.hp / p.hp0 < o.hp / o.hp0 && F.clock < 900 ? 1 : 0;
    // a pause between two ideas: longer for a beginner
    this.wait = Math.round(K.idle * this.r());
    this.idle = gap > S.want + 0.6 ? (r < 0.55 ? X(1) : null) : r < 0.18 * S.back ? X(-1) : r > 0.8 ? { y: -1 } : null;
    gap += (this.r() - 0.5) * 2 * K.aim;
    if (this.waits(down, gap)) return {};
    const one = K.trick * this.top(),
      tm = this.best;
    if (one > 0.42 && !down && !tm.shot && !tm.hold && gap < tm.far + tm.adv + 0.3 && this.r() < one + 0.1) {
      // the same blow again and again: nothing slower than it, in its reach. Guard, hold, or step out and strike when it misses
      this.wait = 0;
      const a = this.pick({
        guard: 1,
        hands: kit.s1.catch && !tm.low && !tm.hot && !tm.ghost ? 2 : 0, // open hands were made for this
        hold: gap < kit.throw.far ? 0.5 * S.hold * (1 - turtle) : 0,
        out: wall ? 0.1 : 0.45,
        in: tm.over || tm.s < 10 ? 0 : gap > 0.9 ? 0.5 * S.press : 0,
        // whoever has the longer arm strikes first, while the other one still has to come closer
        far: gap > tm.far - 0.05 && this.long(tm, gap) ? 1.6 : 0,
      });
      if (a === 'far') return go(this.long(tm, gap));
      if (a === 'hold') return go('throw');
      if (a === 'hands') return go('s1');
      if (a === 'out') {
        this.plan({ n: 1, dash: 1, dir: -1 }, { n: 26, dir: -1 });
        return {};
      }
      if (a === 'in') {
        const b = this.r() < 0.5 ? 'lk' : 'clk';
        this.plan({ n: 1, dash: 1, dir: 1 }, { n: 9, dir: 1 }, { n: 6, dir: 1, if: (g) => g < kit[b].far }, { n: 2, ...BTN[b] });
        return {};
      }
      this.cover = 12 + this.r() * 10;
      return {};
    }
    const wild = this.wild();
    if (wild > 0 && gap < 2.3 && this.r() < 0.8 * wild) this.idle = X(-1); // no standing about with the hands down
    if (wild > 0 && !down && gap < 1.9 && this.r() < 0.45 * wild) {
      this.wait = 0;
      this.cover = 12 + this.r() * 12;
      return {};
    }
    // somebody is getting up, or is far away: a hole for them to stand in
    if (
      p.id === 'zairan' &&
      (down ? gap > 0.8 : gap > 2.5) &&
      !F.proj.some((q) => q.o === p) &&
      this.once('hole', down ? F.t - o.f : this.n >> 5, down ? 0.95 * learn - 0.05 : 0.27 * learn)
    )
      return go('s1');
    // the longest normal that reaches from here
    const poke = () => {
      const c = ['hp', 'hk', 'chk', 'lk', 'clk'].filter((k) => kit[k].far > gap - 0.02);
      return c.length ? c[(this.r() * c.length) | 0] : 'hk';
    };
    if (down) {
      // stand over them, just outside or right on top
      this.wait = 0;
      const left = o.state === 'getup' ? 33 - o.f : 60; // frames until they can be touched again
      if (gap > 0.95 && left > 12) this.plan({ n: gap > 2 ? 20 : 8, dir: 1 });
      else if (left > 15) {
        if (S.back > 1.2 && this.once('leave', F.t - o.f, 0.35)) this.plan({ n: 1, dash: 1, dir: -1 }, { n: 12 });
        else this.plan({ n: left > 20 ? 4 : 1 });
      } else if (this.r() < 0.35 + 0.4 * this.lv) {
        const m = this.pick({ clk: 1, lk: 0.7, throw: 0.7 * S.hold * (1 + turtle), chk: 0.4, hp: 0.4 });
        this.plan({ n: Math.max(1, Math.round(left - kit[m].s - 2 + (this.r() - 0.4) * 14 * (1 - this.lv))) }, { n: 2, ...BTN[m] });
      } else this.cover = left + 8;
      return {};
    }
    if (shots > 0.35 && gap > 1.2) {
      // one projectile after another: work the way in between two of them
      const m = this.foe[o.move],
        busy = o.state === 'attack' && m?.shot,
        next = busy ? (o.f < m.s ? m.s - o.f : m.n - o.f + m.s) : 14; // frames until the next one leaves
      this.wait = 0;
      if (next > 18 && gap < 3 && this.r() < 0.7) {
        this.plan({ n: 9, dir: 1 }, { n: 8, dir: 1, if: (g) => g < kit.lk.far }, { n: 2, ...BTN.lk });
        return X(1, { dash: 1 });
      }
      if (gap >= 3 && next + (gap - 1.2) / 0.12 > 24 && this.r() < 0.6 * S.press) {
        this.plan({ n: 18, dir: 1 });
        return X(1, { dash: 1 });
      }
      if (this.shotLow && next < 13 && next > 1 && gap < 3.4 && this.once('over', this.key, 0.4 * S.jump + 0.22 * this.shy * learn)) {
        this.plan({ n: 4, dir: 1, y: 1 });
        return X(1, { y: 1 });
      }
      if (next > 6) {
        this.plan({ n: Math.min(8, next - 5), dir: 1 });
        return X(1);
      }
      this.cover = next + 2;
      return {};
    }
    if (gap > 2.1) {
      const w = {
        walk: 1.3 * S.press + behind,
        dash: 0.8 * S.dash + 0.5 * shots + behind,
        jump: 0.35 * S.jump * (1 + shots),
        shot: S.zone * (1 - 0.6 * Math.min(1, (this.hab.jump / 5) * learn)),
        leap: p.id === 'mangas' ? 0.5 : p.id === 'salkhi' ? 0.8 : p.id === 'tselmeg' ? 0.25 : p.id === 'zairan' ? learn - 0.35 : 0,
        wind: p.st >= 5 ? 0.45 * K.wind * (S.press + shots) : 0,
        sup:
          p.meter >= 200 && this.may('sup') && gap < 3.4 && /^(nomin|tselmeg|tomor|salkhi|dolgor|suren|erkhem|zairan)$/.test(p.id)
            ? 0.25 * learn
            : 0,
        song: p.id === 'dolgor' && this.may('sup1') && p.meter >= 100 && gap < 3.6 ? 0.35 * learn : 0,
        reel: p.id === 'dolgor' && gap < 2.75 ? 0.9 : 0, // the strands bring them to her
        reach: p.id === 'suren' && gap < kit.s2.far - 0.1 ? 0.4 : 0, // nobody else can touch anybody from here
        rest: 0.5 * S.back + (1 - learn) * 1.4,
      };
      switch (this.pick(w)) {
        case 'walk':
          this.plan({ n: (14 + this.r() * 18) | 0, dir: 1 });
          break;
        case 'dash':
          this.plan({ n: 1, dash: 1, dir: 1 }, { n: 16, dir: 1 });
          break;
        case 'jump':
          this.plan({ n: 5, dir: 1, y: 1 });
          return X(1, { y: 1 });
        case 'shot':
          this.plan(
            {
              n: 2,
              ...BTN[/^(nomin|tselmeg)$/.test(p.id) && this.r() < 0.32 ? 's3' : p.id === 'mangas' || p.id === 'tomor' ? 's2' : 's1'],
            },
            { n: 12, dir: S.back > 1.2 && this.r() < 0.6 ? -1 : 0 },
          );
          break;
        case 'leap':
          this.plan({ n: 2, ...BTN.s2 });
          break;
        case 'wind':
          return { wi: 1 };
        case 'sup':
          this.plan({ n: 2, ...BTN.sup });
          break;
        case 'song':
          this.plan({ n: 2, ...BTN.sup1 }, { n: 20 });
          break;
        case 'reel':
          this.plan({ n: 2, ...BTN.s2 });
          break;
        case 'reach':
          this.plan({
            n: 2,
            ...BTN[
              this.pick({
                s3: gap < kit.s3.far - 0.1 ? 0.9 : 0,
                hp: gap < kit.hp.far - 0.1 ? 1 : 0,
                chk: gap < kit.chk.far - 0.1 ? 0.6 : 0,
                hk: gap < kit.hk.far - 0.1 ? 0.4 : 0,
                s2: 0.9,
              })
            ],
          });
          break;
        default:
          this.plan({ n: 16 + this.r() * 14, dir: this.r() < 0.35 * S.back ? -1 : 0 });
      }
      return {};
    }
    if (gap > 1.0) {
      const w = {
        poke: 1.1 + 0.9 * jabs + 0.9 * holds,
        step: (0.9 * S.press + 0.5 * turtle) * (holds > 0.45 ? 0.4 : 1),
        dash: (0.55 * S.dash + 0.4 * turtle) * (holds > 0.45 ? 0.3 : 1), // not into somebody's arms
        special: p.id === 'nomin' || p.id === 'tselmeg' ? 0.9 : p.bro && ready(p) ? 1.8 : 0.55,
        jump: 0.4 * S.jump * (1 - 0.8 * wild) + 1.4 * holds,
        away: 0.35 * S.back * (wall ? 0.2 : 1) + (gap < 1.5 ? 2 : 0) * holds * (wall ? 0.2 : 1),
        guard: (0.5 * K.guard + 0.4 * learn * jabs) * (1 - 0.8 * holds),
        grab: p.id === 'khuder' && gap < 1.1 ? 0.9 + turtle : 0,
        rest: 1.6 * (1 - learn),
        hands: gap < 1.6 ? 0.8 * wait : 0,
      };
      switch (this.pick(w)) {
        case 'poke': {
          const m = jabs + holds > 0.35 ? this.far(p, gap) : poke(),
            reach = Math.min(2.6, kit[m].far + kit[m].adv * 0.7) - 0.05 + K.aim * this.r();
          this.plan({ n: 16, dir: 1, if: (g) => g < reach }, { n: 2, ...BTN[m] });
          break;
        }
        case 'step': {
          const m = this.pick({ lk: 1, clk: 1.2, lp: 0.7, throw: 0.55 * S.hold * (1 + 2 * turtle), chk: 0.5 }),
            reach = kit[m].far - 0.08 + K.aim * this.r();
          this.plan({ n: 26, dir: 1, if: (g) => g < reach }, { n: 2, ...BTN[m] });
          break;
        }
        case 'dash':
          this.plan(
            { n: 1, dash: 1, dir: 1 },
            { n: 10, dir: 1 },
            { n: 2, ...BTN[this.pick({ lp: 1, clk: 1, throw: 0.8 * S.hold * (1 + 2 * turtle), hp: 0.6 })] },
          );
          break;
        case 'special':
          if (p.bro) {
            this.plan({ n: 2, ...BTN[this.ask(p, { s1: 1, s3: 1, s4: 0.9, s2: 0.2 })] });
            break;
          }
          this.plan({
            n: 2,
            ...BTN[
              jabs + holds > 0.35
                ? this.far(p, gap)
                : p.id === 'dolgor'
                  ? gap < 1.35
                    ? 's3'
                    : this.r() < 0.6
                      ? 's2'
                      : 's1'
                  : p.id === 'khuder'
                    ? this.r() < 0.5
                      ? 's2'
                      : 's1'
                    : p.id === 'salkhi'
                      ? gap < 1.5
                        ? 's3'
                        : this.r() < 0.5
                          ? 's2'
                          : 's1'
                      : p.id === 'erkhem' || p.id === 'zairan'
                        ? this.pick(p.id === 'zairan' ? { s1: 0.8, s2: 0.35, s3: 1 } : { s1: 0.5, s2: 1, s3: 0.8 })
                        : p.id === 'suren'
                          ? gap > 1.45
                            ? this.pick({ s1: 1, s2: 0.9, s3: 0.9 })
                            : 's3'
                          : p.id === 'mangas'
                            ? gap < 1.4
                              ? 's3'
                              : 's1'
                            : p.id === 'tomor'
                              ? this.r() < 0.6
                                ? 's1'
                                : 's3'
                              : this.r() < 0.7
                                ? 's1'
                                : p.id === 'tselmeg'
                                  ? 's2'
                                  : 's3'
            ],
          });
          break;
        case 'jump':
          this.plan({ n: 5, dir: 1, y: 1 });
          return X(1, { y: 1 });
        case 'away':
          if (this.r() < 0.5) this.plan({ n: 1, dash: 1, dir: -1 }, { n: 14 });
          else this.plan({ n: 16, dir: -1 });
          break;
        case 'guard':
          this.cover = 10 + this.r() * 14;
          break;
        case 'grab':
          this.plan({ n: 2, ...BTN.s3 });
          break;
        case 'hands':
          return go('s1');
        default:
          this.plan({ n: 12 + this.r() * 16 });
      }
      return {};
    }
    const w = {
      jab: 1.3 * (1 - 0.6 * jabs) * (1 - hands),
      low: 1.0 + 0.4 * turtle + 1.5 * hands,
      throw: (0.55 + 1.6 * turtle + 2 * hands) * S.hold,
      heavy: (0.45 + 0.4 * (1 - learn)) * (1 - hands),
      hands: wait,
      sweep: 0.35,
      special: 0.25 + (p.id === 'tomor' || p.id === 'nomin' ? 0.35 * jabs * (1 - turtle) : 0),
      guard: (0.9 * K.guard * (1 + jabs) + 0.25 * learn) * (1 - 0.8 * holds),
      away: (0.45 * S.back + 2 * holds) * (wall ? 0.25 : 1),
      jump: (0.15 * S.jump + (wall ? 0.3 : 0)) * (1 - 0.8 * wild) + 1.5 * holds,
      rest: 1.8 * (1 - learn),
    };
    switch (this.pick(w)) {
      case 'jab':
        return go(this.r() < 0.6 ? 'lp' : 'lk');
      case 'low':
        return go('clk');
      case 'throw':
        return go(p.id === 'khuder' && this.r() < 0.55 ? 's3' : 'throw');
      case 'heavy':
        return go(this.r() < 0.6 ? 'hp' : 'chp');
      case 'hands':
        return go('s1');
      case 'sweep':
        return go('chk');
      case 'special':
        return go(/^(khuder|salkhi|mangas|dolgor|tselmeg|zairan)$/.test(p.id) || (p.id === 'erkhem' && this.r() < 0.5) ? 's3' : 's2');
      case 'guard':
        this.cover = 9 + this.r() * 15;
        return {};
      case 'away':
        if (this.r() < 0.6) this.plan({ n: 1, dash: 1, dir: -1 }, { n: 14 });
        else this.plan({ n: 16, dir: -1 });
        return {};
      case 'jump':
        this.plan({ n: 5, dir: wall ? 1 : -1, y: 1 });
        return X(wall ? 1 : -1, { y: 1 });
      default:
        this.plan({ n: 8 + this.r() * 16 });
        return {};
    }
  }
}
