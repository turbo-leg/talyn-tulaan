// Fight simulation: pure logic at 60 ticks per second, no rendering. Distances in metres, frames in 1/60 s.
// The view and the sound read `fight.events` after each step.
import { CHARS, CINE } from './data.js';
import { hurtParts, hitBoxes, strikes, touch, reachOf } from './body.js';
import { READ, fold, read } from './punish.js';
import { HELP, kin, ready, together } from './brothers.js';
export const WALL = 5.4,
  G = 0.00625,
  ROUND_TIME = 75;
const BTN = ['lp', 'hp', 'lk', 'hk', 'sp', 'su', 'th', 'wi'];
// The Nine Strands. Each fighter's banner holds up to nine white hairs. Spend them on wind, cut them from the other banner.
export const STRANDS = { max: 9, start: 4, floor: 3, regen: 300, guard: 2, step: 2 };
export const SUP = {
  sup1: { lv: 1, cost: 100, freeze: 26 },
  sup: { lv: 2, cost: 200, freeze: 46 },
  sup3: { lv: 3, cost: 300, freeze: 58 },
};
// Throw escapes: a press up to `after` frames after being seized, or `before` frames ahead of it.
export const ESCAPE = { before: 5, after: 10 };
// Dolgor, after somebody has said her brother's name: how often she stops to listen, and when for the first time
const DOOR = { every: 420, first: 240 };
const MAXM = 300,
  GAIN = 1.55,
  RANK = { lp: 1, clp: 1, lk: 1, clk: 1, hp: 2, hk: 2.2, chp: 2.4, chk: 2.6, jp: 1, jk: 2, s1: 3, s2: 3, s3: 3, sup1: 4, sup: 4, sup3: 4 };
RANK.s4 = 3; // back and Special, for whoever has one
const FREE = new Set(['idle', 'walkF', 'walkB', 'crouch']);

// shared normals. Where a blow hits is measured from the model (js/body.js); `box` = [x near, x far, y low, y high] in front of the
// fighter is written by hand only where something other than a limb or a weapon hits
export const NORMALS = {
  lp: { dmg: 34, hs: 17, bs: 11, kb: 0.036, stop: 6, hit: 'H' },
  clp: { dmg: 31, hs: 17, bs: 11, kb: 0.036, stop: 6, hit: 'L' },
  lk: { dmg: 40, hs: 19, bs: 12, kb: 0.042, stop: 7, hit: 'L' },
  clk: { dmg: 34, hs: 17, bs: 11, kb: 0.038, stop: 6, hit: 'L', low: 1 },
  hp: { dmg: 72, hs: 24, bs: 16, kb: 0.06, stop: 10, hit: 'H', heavy: 1 },
  hk: { dmg: 80, hs: 27, bs: 17, kb: 0.075, stop: 11, hit: 'H', heavy: 1 },
  chp: { dmg: 70, launch: [0.02, 0.134], bs: 14, kb: 0.05, stop: 12, heavy: 1 },
  chk: { dmg: 66, launch: [0.022, 0.06], bs: 13, kb: 0.06, stop: 9, low: 1, heavy: 1 },
  jp: { dmg: 48, hs: 20, bs: 13, kb: 0.04, stop: 7, hit: 'H', over: 1 },
  jk: { dmg: 68, hs: 24, bs: 16, kb: 0.06, stop: 9, hit: 'H', over: 1, heavy: 1 },
};

/** where a path in data.js (CINE, hold) is at frame f: how far in front, how high */
const along = (L, f) => {
  let i = 0;
  while (i < L.length - 2 && L[i + 1][0] <= f) i++;
  const a = L[i],
    b = L[i + 1],
    t = Math.max(0, Math.min(1, (f - a[0]) / (b[0] - a[0]))),
    e = b[3] === 'l' ? t : b[3] === 'i' ? t * t : t * t * (3 - 2 * t);
  return [a[1] + (b[1] - a[1]) * e, a[2] + (b[2] - a[2]) * e];
};
/** a fighter's stance at one moment */
const look = (p) => ({ state: p.state, move: p.move, f: p.f, air: p.air, free: p.free, after: p.airAct });

class Fighter {
  constructor(id, idx, frames) {
    this.id = id;
    this.idx = idx;
    this.c = CHARS[id];
    this.fd = { ...frames[id] };
    for (const [k, [st, ac, n]] of Object.entries(this.c.fd || {})) this.fd[k] = { n, s: st, a: ac }; // tuned timing; the view stretches the clip to match
    this.wins = 0;
    this.meter = 0;
    this.reset();
  }
  reset() {
    Object.assign(this, {
      x: this.idx ? 1.35 : -1.35,
      y: 0,
      vx: 0,
      vy: 0,
      kv: 0,
      face: this.idx ? -1 : 1,
      hp: this.c.hp,
      ghost: this.c.hp,
      state: 'idle',
      clip: 'idle',
      f: 0,
      stop: 0,
      stun: 0,
      combo: 0,
      scale: 1,
      comboDmg: 0,
      buf: {},
      prev: {},
      hist: [],
      move: null,
      hitDone: 0,
      contact: 0,
      inv: 0,
      dead: false,
      juggle: 0,
      tap: { d: 0, t: 0 },
      vis: 1,
      chain: 0,
      blockT: 0,
      thrownBy: null,
      prejump: 0,
      airAct: 0,
      tp: 0,
      st: STRANDS.start,
      stT: 0,
      winds: 0,
      used: {},
      airN: 0,
      hp0: 0,
      dashReq: null,
      prevDash: false,
      press: {},
      raw: false,
      chase: 0,
      lunge: 0,
      lights: 0,
      knows: [null, 0, 0], // the blow blocked last, how many times in a row, and when
      same: [null, 0], // the light blow that has landed last in this combo, and how many times in a row
      hold: 0,
      counted: 0,
      crumple: 0, // folding to the knees (js/punish.js)
      spun: 0, // thrown up by a punish: the picture turns them round
      bro: this.c.kin ? kin() : null, // whoever has brothers (js/brothers.js)
    });
  }
  get air() {
    return this.y > 0.001 || this.state === 'jump' || this.state === 'launch';
  }
  get free() {
    return FREE.has(this.state) || this.state === 'block';
  }
  set(state, clip = state) {
    this.state = state;
    this.clip = clip;
    this.f = 0;
    this.crumple = this.spun = 0;
  }
  mv(name) {
    return { ...NORMALS[name], ...(this.c.moves[name] || {}) };
  }
  /** the parts of the body that can be hit now (js/body.js), or null */
  hurt() {
    if (
      this.inv > 0 ||
      (this.state === 'wind' && this.raw && this.f < 11) ||
      this.state === 'ground' ||
      this.state === 'getup' ||
      this.state === 'thrown' ||
      this.state === 'win' ||
      this.state === 'cine'
    )
      return null;
    return hurtParts(this);
  }
}

export class Fight {
  constructor(a, b, frames, opt = {}) {
    this.p = [new Fighter(a, 0, frames), new Fighter(b, 1, frames)];
    this.opt = opt;
    this.need = opt.need || 2;
    this.wall = opt.wall || WALL; // half the width of the place; the inside of a ger is smaller than the steppe
    this.round = 1;
    this.draws = 0; // drawn rounds so far in this match
    this.seed = opt.seed || 7;
    this.startRound();
  }
  rnd() {
    this.seed = (this.seed * 1103515245 + 12345) & 0x7fffffff;
    return this.seed / 0x7fffffff;
  }
  startRound() {
    this.p.forEach((p, i) => {
      p.reset();
      const h = this.opt.hp?.[i];
      if (h) {
        p.hp = p.ghost = Math.round(p.c.hp * h);
      }
      p.hp0 = p.hp;
      if (this.opt.st) p.st = this.opt.st[i];
      p.dmgMul = this.opt.dmg?.[i] ?? 1;
      if (i === 0 && this.opt.meter) p.meter = Math.max(p.meter, this.opt.meter);
      if (i === 1 && this.opt.foeMeter) p.meter = Math.max(p.meter, this.opt.foeMeter);
      if (this.opt.noWind) p.st = 0;
      if (i === 0 && this.opt.gifts) p.st = 0; // they come back one by one before the round starts
    });
    this.proj = [];
    this.events = [];
    this.t = 0;
    this.phase = 'intro';
    this.pt = 0;
    this.freeze = 0;
    this.clock = (this.opt.time || ROUND_TIME) * 60;
    this.winner = null;
    this.door = DOOR.every - DOOR.first;
    this.first = true;
    this.firstBy = null; // who landed the first blow
    this.down = []; // knocked out in this step
  }
  ev(type, o = {}) {
    this.events.push({ type, ...o });
  }
  other(p) {
    return this.p[1 - p.idx];
  }

  step(inputs) {
    this.events.length = 0;
    this.t++;
    this.pt++;
    this.p.forEach((p, i) => this.readInput(p, inputs[i] || {}));
    if (this.phase === 'intro') {
      this.p.forEach((p) => {
        p.f++;
        p.buf = {};
        p.dashReq = null;
      });
      if (this.opt.gifts && this.pt > 34 && this.pt % 9 === 0 && this.p[0].st < this.opt.st[0]) {
        this.p[0].st++;
        this.ev('gift', { p: this.p[0], n: this.p[0].st });
      }
      if (this.pt >= (this.opt.intro || 110)) {
        this.phase = 'fight';
        this.pt = 0;
        this.ev('go');
      }
      return;
    }
    if (this.freeze > 0) {
      this.freeze--;
      return;
    }
    if (this.phase === 'fight')
      for (const p of this.p) {
        if (this.opt.noWind) p.st = 0;
        else if (
          p.st < ((p.idx === 0 && this.opt.floor) || STRANDS.floor) &&
          ++p.stT >= ((p.idx === 0 && this.opt.regen) || STRANDS.regen)
        ) {
          p.stT = 0;
          p.st++;
          this.ev('strand', { p, n: 1 });
        }
      }
    if (this.phase === 'fight' && !this.opt.training && !this.p.some((p) => p.state === 'cine') && --this.clock <= 0) this.timeUp();
    // somebody might be at the door: she stops and listens, open to attack
    if (this.opt.half && this.phase === 'fight' && ++this.door >= DOOR.every && this.p[1].free) {
      this.door = 0;
      this.p[1].set('listen');
      this.ev('knock', { p: this.p[1], x: this.p[1].x });
    }
    for (const p of this.p) this.tick(p, this.other(p));
    this.pushApart();
    this.projectiles();
    this.strikes();
    for (const p of this.p) if (p.bro) together(p, this.other(p), this);
    for (const p of this.p) if (p.state === 'thrown' && !/^(grab|cine)$/.test(this.other(p).state)) this.letGo(p);
    this.settle();
    for (const p of this.p) if (p.ghost > p.hp && p.stun <= 0 && p.state !== 'launch') p.ghost = Math.max(p.hp, p.ghost - 8);
    if (this.opt.training && !this.opt.gauges)
      for (const p of this.p) {
        if (p.free && this.other(p).combo === 0) {
          p.hp = Math.min(p.c.hp, p.hp + 12);
          p.ghost = p.hp;
        }
        p.meter = MAXM;
        if (p.free && p.combo === 0) p.st = Math.max(p.st, 7);
      }
    if (this.phase === 'yield') this.kneels();
    if (this.phase === 'ko') {
      const w = this.winner;
      if (w && this.pt > 70 && w.free && w.state !== 'win') {
        w.set('win');
        w.wins++;
        this.ev('win', { p: w });
        this.pt = 71;
        w.counted = 1;
      }
      if (this.pt > 260 || (!w && this.pt > 150)) {
        if (w && !w.counted) {
          w.wins++;
          w.counted = 1;
        }
        this.phase = 'over';
      }
    }
  }
  timeUp() {
    const [a, b] = this.p,
      ra = a.hp / a.hp0,
      rb = b.hp / b.hp0;
    this.phase = 'ko';
    this.pt = 0;
    this.winner = this.opt.survive ? a : ra === rb ? this.drawn() : ra > rb ? a : b;
    if (this.opt.kneel && this.winner === a) return this.yields();
    this.ev('time', { draw: !this.winner });
  }
  /** A drawn round. The first one in a match is fought again. After that somebody must win: whoever struck first,
   *  then whoever holds more strands, then more khiimori, then the toss of an ankle bone. */
  drawn() {
    if (++this.draws < 2) return null;
    const [a, b] = this.p;
    if (this.firstBy) return this.firstBy;
    if (a.st !== b.st) return a.st > b.st ? a : b;
    if (a.meter !== b.meter) return a.meter > b.meter ? a : b;
    return this.p[this.rnd() < 0.5 ? 0 : 1];
  }
  ko(loser) {
    if (this.phase !== 'fight') return;
    if (this.opt.training) {
      loser.hp = Math.max(1, loser.hp);
      return;
    }
    if (!(this.opt.kneel && loser.idx === 1)) loser.dead = true;
    if (!this.down.includes(loser)) this.down.push(loser);
  }
  /** knockouts count at the end of the step, so two fighters can fall together */
  settle() {
    if (!this.down.length || this.phase !== 'fight') return;
    const [l] = this.down,
      double = this.down.length > 1;
    const all = this.down;
    this.down = [];
    if (this.opt.kneel && !double && l.idx === 1) return this.yields();
    for (const q of all) q.dead = true;
    this.phase = 'ko';
    this.pt = 0;
    const w = (this.winner = double ? this.drawn() : this.other(l));
    if (double && w) {
      w.dead = false; // gets back up, barely
      w.hp = 1;
    }
    this.ev('ko', { p: w ? this.other(w) : l, perfect: !double && w.hp >= w.hp0, double, draw: !w });
  }

  /** opt.kneel: the second fighter is not knocked out. She goes down on one knee and stays there that many frames;
   *  what follows is up to the story (js/main.js) */
  yields() {
    this.phase = 'yield';
    this.yielded = true;
    this.pt = 0;
    this.winner = this.p[0];
    this.winner.wins++;
    for (const q of this.proj) q.dead = true;
    this.p[1].hp = 0;
    this.p[1].dead = false;
    this.ev('yield', { p: this.p[1] });
  }
  kneels() {
    const p = this.p[1];
    if (p.state === 'ground' && p.f >= 26) p.set('getup');
    else if (p.free || p.state === 'land') p.set('sink');
    else if (p.state === 'sink' && p.f >= p.fd.sink.n) p.set('knee');
    if (p.state === 'knee' && p.f > this.opt.kneel) this.phase = 'over';
  }

  // ---- input: directions are relative to facing (numpad notation), buttons are buffered for a few frames
  readInput(p, i) {
    const fx = (i.x || 0) * p.face,
      dir = 5 + (fx > 0 ? 1 : fx < 0 ? -1 : 0) + ((i.y || 0) > 0 ? 3 : (i.y || 0) < 0 ? -3 : 0);
    p.dir = dir;
    p.ix = i.x || 0;
    p.iy = i.y || 0;
    if (p.hist.length === 0 || p.hist[0].d !== dir) {
      if ((dir === 6 || dir === 4) && p.tap.d === dir && this.t - p.tap.t < 14) p.dashReq = { d: dir, t: this.t };
      if (dir === 6 || dir === 4) p.tap = { d: dir, t: this.t };
      p.hist.unshift({ d: dir, t: this.t });
      if (p.hist.length > 14) p.hist.pop();
    }
    for (const b of BTN) {
      if (i[b] && !p.prev[b]) p.buf[b] = p.press[b] = this.t;
      p.prev[b] = !!i[b];
    }
    if (i.dash && !p.prevDash) p.dashReq = { d: fx < 0 ? 4 : 6, t: this.t };
    p.prevDash = i.dash;
  }
  has(p, b, n = 7) {
    return p.buf[b] !== undefined && this.t - p.buf[b] <= n;
  }
  use(p, ...b) {
    b.forEach((k) => delete p.buf[k]);
  }
  motion(p, seq, win = 26) {
    let k = seq.length - 1;
    for (const h of p.hist) {
      if (this.t - h.t > win) break;
      if (h.d === seq[k] && --k < 0) return true;
    }
    return false;
  }

  // ---- the Nine Strands
  strand(p, n, from) {
    // give p n strands, cut from another banner when `from` is set
    if (this.opt.noWind) return;
    if (from) {
      n = Math.min(n, from.st);
      from.st -= n;
    }
    const got = Math.min(n, STRANDS.max - p.st);
    p.st += got;
    if (n > 0) this.ev('strand', { p, n, from });
  }
  wantWind(p) {
    return this.has(p, 'wi', 9) || (this.has(p, 'hp', 3) && this.has(p, 'hk', 3));
  }
  wind(p, o, raw) {
    this.use(p, 'wi', 'hp', 'hk');
    p.face = o.x >= p.x ? 1 : -1;
    const air = p.y > 0.05,
      hit = !raw && (o.state === 'hit' || o.state === 'launch');
    p.raw = raw;
    p.move = null;
    p.set('wind', 'dashF');
    p.contact = 0;
    p.hitDone = 0;
    p.stop = 0;
    p.used = {};
    p.chain = 0;
    p.airN = 0;
    p.airAct = 0;
    p.vx = p.vy = p.kv = 0;
    if (air) p.y = Math.max(p.y, 0.02);
    p.windAir = air;
    if (hit) {
      o.stop = 0;
      o.kv *= 0.2;
      if (o.state === 'launch') {
        o.vy = Math.max(o.vy, 0.072);
        o.vx *= 0.25;
        o.juggle = Math.max(0, o.juggle - 2.5);
      } else o.stun = Math.max(o.stun, 26);
    } else if (o.state === 'guard') o.stun = Math.max(o.stun, 13);
    this.freeze = raw ? 0 : 5;
    this.ev('wind', { p, o, raw, x: p.x, y: p.y });
  }
  command(p) {
    const down = p.dir <= 3,
      punch = this.has(p, 'lp') || this.has(p, 'hp'),
      kick = this.has(p, 'lk') || this.has(p, 'hk');
    if (p.meter >= 100) {
      if (this.has(p, 'su')) {
        const m = down ? 'sup3' : p.c.moves.sup && (p.dir === 6 || p.dir === 9) ? 'sup' : 'sup1';
        if (p.meter >= SUP[m].cost) return m;
      }
      if ((punch || kick) && this.motion(p, [2, 3, 6, 2, 3, 6], 50)) {
        const m = kick ? 'sup3' : p.c.moves.sup && this.has(p, 'hp') ? 'sup' : 'sup1';
        if (p.meter >= SUP[m].cost) return m;
      }
    }
    if (this.has(p, 'sp'))
      return down ? 's3' : p.dir === 6 || p.dir === 9 ? 's2' : p.c.moves.s4 && (p.dir === 4 || p.dir === 7) ? 's4' : 's1';
    if (punch || kick) {
      if (this.motion(p, [6, 2, 3], 20)) return 's2';
      if (this.motion(p, [2, 3, 6])) return 's1';
      if (this.motion(p, [2, 1, 4])) return 's3';
    }
    if (this.has(p, 'th') || (this.has(p, 'lp', 3) && this.has(p, 'lk', 3))) return 'throw';
    for (const b of ['hk', 'hp', 'lk', 'lp']) if (this.has(p, b)) return (down ? 'c' : '') + b;
    return null;
  }
  tryAct(p, cancel) {
    const m = this.command(p);
    if (!m) return false;
    if (cancel) {
      if (m === 'throw') return false;
      const a = RANK[p.move],
        b = RANK[m];
      const light = a === 1 && b === 1 && p.chain < 3 && (p.used[m] || 0) < 2;
      if (!(b > a || light)) return false;
      if (light) p.chain++;
    } else {
      p.chain = 0;
      p.used = {};
    }
    if (p.bro && p.c.moves[m]?.call && !ready(p)) {
      this.use(p, 'sp');
      this.ev('busy', { p });
      return false;
    }
    if ((m === 's1' || m === 's2' || m === 's3') && this.proj.some((q) => q.o === p && q.solo === m)) {
      this.use(p, 'sp');
      return false;
    }
    this.start(p, m);
    if (cancel && RANK[m] < 3 && this.other(p).state === 'hit') {
      const o = this.other(p),
        n = p.fd[m].s,
        gap = Math.abs(o.x - p.x) - p.c.w - o.c.w + (o.kv ? Math.abs(o.kv) * 3 : 0),
        away = (Math.abs(o.kv) * (1 - 0.86 ** n)) / 0.14, // how far the last blow still pushes the other one until this one lands
        far = reachOf(p, m, o)?.far ?? 9, // a short blow, like an uppercut, has to step in further
        d = Math.max(0, Math.min(0.62, Math.max(gap - 0.22, Math.abs(o.x - p.x) + away - far + 0.08)));
      p.lunge = d / n;
      p.lungeN = n;
    }
    return true; // a chained blow steps in, so pushback never eats the combo
  }
  start(p, m) {
    this.use(p, ...BTN);
    p.used[m] = (p.used[m] || 0) + 1;
    const o = this.other(p);
    if (!p.air) p.face = o.x >= p.x ? 1 : -1;
    p.move = m;
    p.set('attack', m);
    p.hitDone = 0;
    p.contact = 0;
    p.vx = 0;
    p.data = {};
    p.lunge = 0;
    if (SUP[m]) {
      p.meter -= SUP[m].cost;
      this.freeze = SUP[m].freeze;
      p.inv = m === 'sup1' ? 8 : 14;
      this.ev('super', { p, m, lv: SUP[m].lv });
    } else this.ev('swing', { p, m, heavy: p.mv(m).heavy || RANK[m] === 3 });
  }

  tick(p, o) {
    if (p.stop > 0) {
      p.stop--;
      for (const k in p.buf) p.buf[k]++;
      return;
    } // presses made during the hit pause still count
    p.f++;
    if (p.inv > 0) p.inv--;
    if (p.kv) {
      const nx = p.x + p.kv;
      // nowhere to be pushed to: whoever struck slides back instead, by most of the same distance
      if (Math.abs(nx) > this.wall && o.state === 'attack' && !o.air && p.state !== 'guard')
        o.x -= (nx - Math.sign(nx) * Math.max(this.wall, Math.abs(p.x))) * 0.7;
      p.x = nx;
      p.kv *= 0.86;
      if (Math.abs(p.kv) < 0.002) p.kv = 0;
    }
    switch (p.state) {
      case 'idle':
      case 'walkF':
      case 'walkB':
      case 'crouch':
      case 'block':
        this.ground(p, o);
        break;
      case 'attack':
        this.attack(p, o);
        break;
      case 'jump':
        this.jump(p, o);
        break;
      case 'dash': {
        const n = p.fd[p.clip].n,
          k = p.f / n;
        p.x += p.face * (p.clip === 'dashF' ? 1 : -1) * p.c.dash * (1 - k) * 1.9;
        if (p.clip === 'dashB' && p.f < 7) p.inv = 1;
        if (p.f > 9 && p.clip === 'dashF' && this.tryAct(p)) break;
        if (p.f >= n) p.set('idle');
        break;
      }
      case 'wind': {
        const d = Math.abs(o.x - p.x),
          near = p.c.w + o.c.w + 0.12;
        if (p.raw || d > near) p.x += p.face * (p.raw ? 0.19 : Math.min(0.24, Math.max(0.05, d - near + 0.02)));
        if (p.windAir) p.y = Math.max(0, p.y - (p.f > 6 ? 0.06 : 0));
        if (!p.raw && p.f >= 2 && p.y <= 0.02 && this.tryAct(p)) {
          p.y = 0;
          break;
        }
        if (p.raw && p.f >= 11) p.face = o.x >= p.x ? 1 : -1;
        if (p.f >= (p.raw ? 15 : 13)) {
          p.y = 0;
          p.set('idle');
        }
        break;
      }
      case 'hit':
        if (p.crumple) fold(p);
        if (--p.stun <= 0) {
          if (p.crumple) {
            p.set('ground');
            this.ev('fall', { p, x: p.x, big: false });
            break;
          }
          this.endCombo(o);
          p.set(p.clip === 'hitC' ? 'crouch' : 'idle', p.clip === 'hitC' ? 'crouch' : 'idle');
        }
        break;
      case 'guard':
        if (p.st >= STRANDS.guard && this.wantWind(p)) {
          this.use(p, 'wi', 'hp', 'hk');
          p.st -= STRANDS.guard;
          p.set('idle');
          p.inv = 14;
          if (Math.abs(o.x - p.x) < 2.4 && !o.air && !o.dead && o.state !== 'cine') {
            o.move = null;
            o.set('hit', 'hitH');
            o.stun = 20;
            o.stop = 0;
            o.kv = Math.sign(o.x - p.x || 1) * 0.19;
          }
          this.ev('gust', { p, x: p.x, y: 1.1 });
          break;
        }
        if (--p.stun <= 0) p.set('idle');
        break;
      case 'launch':
        p.vy -= G * 0.92;
        p.x += p.vx;
        p.y += p.vy;
        if (p.y <= 0 && p.vy < 0) {
          p.y = 0;
          p.set('ground');
          this.ev('fall', { p, x: p.x, big: p.vy < -0.1 });
          p.vx = 0;
        }
        break;
      case 'ground':
        p.x += p.f < 12 ? -p.face * 0.012 : 0;
        if (p.f === 3) this.endCombo(o);
        if (!p.dead && p.f >= 30) {
          p.set('getup');
        }
        break;
      case 'getup':
        p.inv = 2;
        if (p.f >= p.fd.getup.n) {
          p.set('idle');
          p.inv = 5;
        }
        break;
      case 'land':
        if (p.f >= 4 && this.tryAct(p)) break;
        if (p.f >= p.fd.land.n * 0.6) p.set('idle');
        break;
      case 'grab':
        this.grab(p, o);
        break;
      case 'cine':
        this.cine(p, o);
        break;
      case 'listen':
        if (p.f >= p.fd.listen.n) p.set('idle');
        break;
      case 'thrown':
      case 'win':
        break;
    }
    p.x = Math.max(-this.wall, Math.min(this.wall, p.x));
  }
  gain(p, n) {
    p.meter = Math.min(MAXM, p.meter + n * GAIN);
  }
  /** khiimori is taken out of the other one's bar, and half of it arrives. A third that is already full cannot be touched */
  drain(p, o, n) {
    n = Math.min(n, o.meter % 100);
    if (n <= 0) return;
    o.meter -= n;
    p.meter = Math.min(MAXM, p.meter + n / 2);
    this.ev('drain', { p, o, n });
  }
  /** a move that has to be paid for with health. It never takes the last of it */
  costs(p, n) {
    n = Math.min(n, p.hp - 1);
    if (n <= 0 || this.phase !== 'fight') return;
    p.hp -= n;
    this.ev('cost', { p, n, x: p.x });
  }
  endCombo(o) {
    if (o.combo > 1) this.ev('comboEnd', { p: o, n: o.combo, dmg: o.comboDmg });
    o.combo = 0;
    o.comboDmg = 0;
    o.scale = 1;
    o.winds = 0;
    o.lights = 0;
    o.same = [null, 0];
    this.other(o).juggle = 0;
  }

  ground(p, o) {
    p.face = o.x >= p.x ? 1 : -1;
    if (this.phase !== 'fight') {
      if (p.state !== 'idle') p.set('idle');
      return;
    }
    if (p.st >= STRANDS.step && this.wantWind(p)) {
      p.st -= STRANDS.step;
      this.wind(p, o, true);
      return;
    }
    if (this.tryAct(p)) return;
    if (p.dashReq && this.t - p.dashReq.t < 5) {
      const d = p.dashReq.d;
      p.dashReq = null;
      p.set('dash', d === 6 ? 'dashF' : 'dashB');
      this.ev('dash', { p });
      return;
    }
    if (p.iy > 0) {
      p.set('jump');
      p.prejump = 4;
      p.jx = p.ix;
      p.vy = 0;
      p.move = null;
      p.airAct = 0;
      return;
    }
    const threat =
      (o.state === 'attack' && o.f < o.fd[o.move].s + (o.fd[o.move].a || 0) + 2 && Math.abs(o.x - p.x) < 2.6) ||
      this.proj.some((q) => q.o === o && Math.abs(q.x - p.x) < 1.8);
    const back = p.ix * p.face < 0;
    if (p.iy < 0) {
      const c = back && threat ? 'blockC' : 'crouch';
      if (p.clip !== c) p.set('crouch', c);
      return;
    }
    if (back && threat) {
      if (p.clip !== 'block') p.set('block', 'block');
      return;
    }
    const want = p.ix === 0 ? 'idle' : back ? 'walkB' : 'walkF';
    if (p.state !== want) p.set(want);
    if (want !== 'idle') p.x += p.ix * p.c.walk * (back ? 0.78 : 1);
  }
  jump(p, o) {
    if (p.prejump > 0) {
      if (--p.prejump === 0) {
        p.vy = p.chase ? 0.134 : 0.125;
        p.vx = p.chase ? Math.max(-0.08, Math.min(0.08, (o.x - p.x - p.face * 0.5) / 16)) : p.jx * p.c.jump;
        p.chase = 0;
        this.ev('jump', { p });
      } else return;
    }
    this.fly(p, o);
    if (p.state === 'jump' && p.stop <= 0) this.airChain(p, o);
    if (p.state === 'jump' && !p.airAct && p.y > 0.25 && this.phase === 'fight') {
      if (this.snatch(p, o)) return;
      const k = this.has(p, 'hk') || this.has(p, 'lk'),
        h = this.has(p, 'hp') || this.has(p, 'lp');
      if (k || h) {
        this.use(p, 'hp', 'lp', 'hk', 'lk');
        p.airAct = 1;
        p.airN = 1;
        p.move = k ? 'jk' : 'jp';
        p.clip = p.move;
        p.f = 0;
        p.hitDone = 0;
        p.contact = 0;
        this.ev('swing', { p, m: p.move, heavy: k });
      }
    }
  }
  /** a hold in the air, for whoever has one (`ag` in data.js). It ends whatever was going on up there */
  snatch(p, o) {
    if (!p.c.moves.ag || !(this.has(p, 'th') || (this.has(p, 'lp', 3) && this.has(p, 'lk', 3)))) return false;
    this.use(p, ...BTN);
    p.airAct = 1;
    p.airN = 9;
    p.move = p.clip = 'ag';
    p.f = p.hitDone = p.contact = 0;
    if (o.state === 'launch' && p.combo) {
      // in the middle of a combo he goes after them, as he does with a punch
      p.vy = Math.max(p.vy, Math.min(0.07, Math.max(0.045, o.vy + (o.y - p.y) / 12)));
      p.vx = Math.max(-0.1, Math.min(0.1, (o.x - p.x - p.face * 0.5) / 9));
    }
    this.ev('swing', { p, m: 'ag', heavy: 1 });
    return true;
  }
  // in the air: punch, punch, kick, and a kick ends it
  airChain(p, o) {
    if (!p.airAct || !p.contact || p.f - p.contact > 15) return;
    if (this.wantWind(p) && this.pay(p, o)) return;
    if (p.move === 'jp' && this.snatch(p, o)) return;
    const k = this.has(p, 'hk') || this.has(p, 'lk'),
      h = this.has(p, 'hp') || this.has(p, 'lp');
    if (!(k || h) || p.airN >= 4 || p.move === 'jk') return;
    this.use(p, 'hp', 'lp', 'hk', 'lk');
    p.airN++;
    p.move = k ? 'jk' : 'jp';
    p.clip = p.move;
    p.f = 0;
    p.hitDone = 0;
    p.contact = 0;
    if (o.state === 'launch') {
      p.vy = Math.max(p.vy, 0.052);
      p.vx = Math.max(-0.09, Math.min(0.09, (o.x - p.x - p.face * 0.55) / 14));
    }
    this.ev('swing', { p, m: p.move, heavy: k });
  }
  pay(p, o) {
    const on = o.state === 'hit' || o.state === 'launch',
      cost = on ? 1 + p.winds - (p.idx === 0 && this.opt.freeWind ? 1 : 0) : 2;
    if (p.st < cost) return false;
    p.st -= cost;
    if (on) p.winds++;
    this.wind(p, o, false);
    return true;
  }
  fly(p, o) {
    p.vy -= G;
    p.x += p.vx;
    p.y += p.vy;
    if (p.y <= 0 && p.vy < 0) {
      p.y = 0;
      p.vy = 0;
      p.vx = 0;
      const missed = p.move === 'ag';
      p.move = null;
      p.set('land');
      if (missed) p.f = -9; // he reached for somebody who was not there
      p.face = o.x >= p.x ? 1 : -1;
      this.ev('land', { p });
    }
  }

  attack(p, o) {
    const fd = p.fd[p.move],
      m = p.mv(p.move);
    if (m.adv && p.f >= m.adv[0] && p.f <= m.adv[1] && !(p.contact && m.halt)) p.x += p.face * m.adv[2];
    if (p.lunge && p.f <= p.lungeN) p.x += p.face * p.lunge;
    if (m.tick) m.tick(p.f, p, o, this);
    if (p.vy || p.y > 0) {
      p.vy -= G;
      p.y += p.vy;
      p.x += p.vx;
      if (p.y <= 0) {
        p.y = 0;
        p.vy = 0;
        p.vx = 0;
        this.ev('land', { p });
      }
    }
    if (p.contact && p.f - p.contact < 18 && RANK[p.move] < 4) {
      if (this.wantWind(p) && this.pay(p, o)) return;
      if (p.move === 'chp' && p.iy > 0 && o.state === 'launch') {
        p.move = null;
        p.set('jump');
        p.prejump = 2;
        p.jx = p.face;
        p.vy = 0;
        p.airAct = 0;
        p.airN = 0;
        p.contact = 0;
        p.chase = 1;
        return;
      } // follow a launcher up
      if (this.tryAct(p, true)) return;
    }
    if (p.f >= fd.n && p.y <= 0) {
      const c = p.move[0] === 'c';
      p.move = null;
      p.vis = 1;
      p.set(c && p.iy < 0 ? 'crouch' : 'idle');
      if (p.clip === 'crouch') p.f = 6;
    }
  }
  // ---- blows. Both fighters are looked at first and only then do blows land, so neither side of the screen has priority.
  strikes() {
    const [a, b] = this.p.map((p) => this.reach(p, this.other(p)));
    if (!a && !b) return;
    if (a && b) {
      // two holds at once: equal ones cancel out, a special hold beats a plain throw
      const ha = a.hold || (a.m.cine ? 3 : 0),
        hb = b.hold || (b.m.cine ? 3 : 0);
      if (ha && ha === hb) return this.tech(a.p, a.o);
      if (ha === 3 || (ha && hb && ha > hb)) return this.land(a);
      if (hb === 3 || (ha && hb)) return this.land(b);
      // a blow stops a throw
      if (ha) return this.land(b);
      if (hb) return this.land(a);
      a.trade = b.trade = true;
    }
    if (a) this.land(a);
    if (b) this.land(b);
  }
  /** what p's move touches right now, or null */
  reach(p, o) {
    if (this.phase === 'yield' || !p.move || p.stop > 0 || (p.state !== 'attack' && p.state !== 'jump')) return null;
    const fd = p.fd[p.move],
      m = p.mv(p.move),
      c = { p, o, m, A: look(p), D: look(o) };
    if (!m.grab && p.move !== 'throw' && !strikes(p, p.move)) return null;
    if (p.f < fd.s || p.f >= fd.s + fd.a) return null;
    if (m.air) {
      // out of the air: only somebody who is off the ground as well, falling or jumping
      const ok = /^(launch|jump)$/.test(o.state) && o.y > 0.12 && o.inv <= 0 && !o.dead;
      if (p.hitDone || !ok || Math.abs(o.x - p.x) >= m.grab || (o.x - p.x) * p.face < -0.25 || Math.abs(o.y - p.y) >= m.air) return null;
      c.hold = 2;
      return c;
    }
    if (p.move === 'throw' || m.grab) {
      const r = m.grab ? m.grab : 0.62 + p.c.w + o.c.w,
        ok = o.free || o.state === 'attack' || o.state === 'dash' || o.state === 'listen';
      if (p.hitDone || !ok || o.air || o.inv > 0 || Math.abs(o.x - p.x) >= r) return null;
      c.hold = m.grab ? 2 : 1;
      return c;
    }
    const win = m.multi ? 1 + Math.floor((p.f - fd.s) / m.multi) : 1;
    if (p.hitDone >= win) return null;
    const h = o.hurt();
    if (!h) return null;
    const T = touch(hitBoxes(p), h);
    if (!T) return null;
    c.win = win;
    c.limb = T[0][4] === 'limb'; // an outstretched arm or leg was caught, not the body
    c.y = (T[3] + T[4]) / 2;
    c.x = p.face > 0 ? Math.min((T[1] + T[2]) / 2, T[0][0] + 0.18) : Math.max((T[1] + T[2]) / 2, T[0][1] - 0.18);
    c.dir = p.face;
    return c;
  }
  land(c) {
    const { p, o, m } = c;
    if (!c.hold && this.waiting(o, c)) return this.seize(o, p, o.mv(o.move).hold, 1, 'catch', 'counter'); // reading somebody, exactly this
    if (!c.hold) {
      p.hitDone = c.win;
      return this.hit(p, o, m, c.x, c.y, c.dir, false, c);
    }
    // two plain throws within a moment of each other cancel out
    if (!m.grab && this.escapes(o, ESCAPE.before)) return this.tech(p, o);
    p.hitDone = 1;
    const v = this.verdict(p, o, c.D) === 'punish' ? 'punish' : null,
      more = v ? READ.hold : 1;
    if (m.air) return this.seize(p, o, m.hold, more * (p.combo ? Math.max(m.least, p.scale) : 1), 'air', v);
    if (!m.grab && p.c.moves.throw?.hold) return this.seize(p, o, p.c.moves.throw.hold, more, undefined, v);
    p.set('grab', m.grab ? 'grab' : 'throwHit');
    p.gm = m.grab ? m : { dmg: 130 };
    p.gk = more;
    p.move = null;
    o.move = null;
    o.set('thrown', m.grab ? 'hitL' : 'thrown');
    o.vis = 1;
    o.y = 0;
    o.vy = 0;
    o.face = -p.face;
    this.ev('grab', { x: o.x, y: 1.2, p, o, big: !!m.grab, counter: v });
    if (Math.abs(p.x + p.face * 0.75) > this.wall) p.x = (this.wall - 0.75) * Math.sign(p.x);
  }
  // ---- holds with a path of their own (`hold` in data.js): somebody is caught, carried and put down, once or twice
  /** o stands with open hands, and the blow c is one that hands can take: not a low one, not fire, not something thrown from afar */
  waiting(o, c) {
    const m = o.state === 'attack' && o.mv(o.move),
      fd = m && o.fd[o.move];
    return (
      !!m?.catch && o.f >= fd.s && o.f < fd.s + fd.a && !c.m.low && !/^(fire|spirit)$/.test(c.m.fx || '') && (c.p.x - o.x) * o.face > 0
    );
  }
  seize(p, o, H, mul = 1, how, counter = null) {
    const last = { move: o.move, clip: o.clip, f: o.f };
    if (this.first) {
      this.first = false;
      this.firstBy = p;
      this.ev('first', { p });
    }
    p.hitDone = 1;
    p.set('grab', H.clip);
    p.gm = H;
    p.gk = mul;
    p.move = null;
    p.kv = p.vx = p.vy = p.lunge = 0;
    p.cf = p.face; // which way he faced: the path is told from there
    p.cx = Math.max(-this.wall + (H.back || 0), Math.min(this.wall - (H.back || 0), p.x));
    p.cd = Math.abs(o.x - p.x);
    p.ch = o.y;
    p.ph = p.y;
    o.move = null;
    o.kv = o.vx = o.vy = o.lunge = 0;
    o.vis = 1;
    o.set('thrown', H.vic.clips[0][1] || last.clip);
    if (!H.vic.clips[0][1]) o.f = last.f;
    o.face = -p.face;
    o.cc = 0;
    p.stop = o.stop = H.stop || 0;
    this.ev('grab', { x: o.x, y: 1.2, p, o, big: how === 'catch' || H.big, how, limb: last.move, counter });
  }
  carry(p, o) {
    const H = p.gm,
      f = p.f,
      V = H.vic;
    p.x += (p.cx - p.x) * 0.2;
    if ((p.clip === 'throwHit' || (H.me && !p.combo)) && f <= ESCAPE.after && this.escapes(o, f - 1 + (H.me ? H.stop : 0)))
      return this.tech(p, o);
    if (H.me) {
      // both are in the air: his own way up and down, from wherever he was
      const [f0, , h0] = H.me.at(-2),
        n = (f - f0) / (H.me.at(-1)[0] - f0);
      p.y = f <= f0 ? p.ph + along(H.me, f)[1] : n < 1 ? (p.ph + h0) * (1 - n * n) : 0;
    }
    if (H.turn?.includes(f)) p.face = -p.face;
    const last = V.path.at(-1)[0];
    if (f <= last) {
      const L = V.path[0][1] === null ? [[0, p.cd, H.me ? p.ch - p.ph : p.ch], ...V.path.slice(1)] : V.path,
        [x, y] = along(L, f);
      o.x = Math.max(-this.wall, Math.min(this.wall, p.x + p.cf * x));
      o.y = H.me ? Math.max(0, p.y + y) : y;
      while (o.cc < V.clips.length - 1 && V.clips[o.cc + 1][0] <= f) {
        o.cc++;
        o.clip = V.clips[o.cc][1];
        o.f = V.clips[o.cc][2] || 0;
        if (V.clips[o.cc][5]) o.face = -o.face;
      }
      const k = V.clips[o.cc];
      o.f = Math.min(o.f + (k[3] ?? 1), k[4] ?? 38);
      const hit = V.dmg.find((d) => d[0] === f);
      if (hit) {
        const d = Math.max(1, Math.round(hit[1] * p.gk * (p.dmgMul ?? 1))),
          end = f === last;
        o.hp = Math.max(end && !this.opt.training ? 0 : 1, o.hp - d);
        p.comboDmg += d;
        if (p.combo) p.combo++;
        this.ev('slam', { x: o.x, y: 0.1, dmg: d, big: H.big && end, p, o, half: !end });
        p.stop = o.stop = end ? 9 : 5;
        if (end) {
          o.y = 0;
          this.gain(p, 12);
          this.strand(p, 1, o);
          o.set('ground');
          o.face = V.flip ? p.cf : -p.cf;
          if (o.hp <= 0) this.ko(o);
        }
      }
    } else if (f >= p.fd[p.clip].n) p.set('idle');
  }
  /** a fresh press of Throw, or of light punch and light kick together, no more than n frames ago. Holding does not count. */
  escapes(p, n) {
    const { th = -99, lp = -99, lk = -99 } = p.press;
    return this.t - th <= n || (Math.abs(lp - lk) <= 2 && this.t - Math.max(lp, lk) <= n);
  }
  tech(p, o) {
    if (p.y > 0.2 && o.y > 0.2) {
      // let go in the air: both drift apart and can still do something on the way down
      for (const [a, b] of [
        [p, o],
        [o, p],
      ]) {
        a.set('jump');
        a.f = 20;
        a.move = null;
        a.prejump = a.airAct = a.airN = a.stop = 0;
        a.vy = 0.045;
        a.vx = (Math.sign(a.x - b.x) || -a.face) * 0.06;
        a.kv = 0;
        a.buf = {};
        a.press = {};
      }
      return this.ev('tech', { x: (p.x + o.x) / 2, y: (p.y + o.y) / 2 + 1, p, o });
    }
    for (const [a, b] of [
      [p, o],
      [o, p],
    ]) {
      a.set('hit', 'hitL');
      a.stun = 16;
      a.move = null;
      a.vis = 1;
      a.y = a.vy = a.vx = 0;
      a.kv = (Math.sign(a.x - b.x) || -a.face) * 0.1;
      a.buf = {};
      a.press = {};
    }
    this.ev('tech', { x: (p.x + o.x) / 2, y: 1.2, p, o });
  }
  /** the thrower was knocked away: whoever was being held drops to the ground */
  letGo(p) {
    p.set('launch');
    p.vx = 0;
    p.vy = 0.02;
    p.y = Math.max(p.y, 0.02);
    p.stop = 0;
    p.inv = Math.max(p.inv, 30);
  }
  /** 'counter', 'punish' or null for a blow that starts a combo (js/punish.js). In training it can be asked for */
  verdict(p, o, D, far) {
    if (p.combo) return null;
    return (this.opt.training && o.idx === 1 && this.opt.verdict) || read(D, o, far);
  }
  /** A and D say how attacker and defender stood when the blow touched; in a trade the first blow has already changed them */
  hit(p, o, m, x, y, dir, projectile, { A = look(p), D = look(o), trade } = {}) {
    if (o.dead && o.state !== 'launch') return;
    const special = projectile || RANK[A.move] >= 3,
      back = o.ix * dir > 0,
      canBlock = (D.free || D.state === 'guard') && !D.air && back && !m.ub && !(m.low && o.iy >= 0) && !(m.over && o.iy < 0);
    const stop = m.stop ?? 8;
    if (!projectile) {
      p.stop = Math.max(p.stop, stop);
      if (p.state === A.state) p.contact = p.contact || p.f;
    }
    if (canBlock) {
      o.set('guard', o.iy < 0 ? 'blockC' : 'block');
      o.f = 4;
      // the same blow again and again: the guard gets used to it and is free a little sooner each time
      const id = projectile ? null : A.move,
        n = id && o.knows[0] === id && this.t - o.knows[2] < 80 ? o.knows[1] + (m.multi ? 0 : 1) : 0;
      o.knows = [id, n, this.t];
      o.stun = Math.max(6, (m.bs ?? 14) - 2 * Math.min(3, n));
      o.stop = stop;
      o.kv = dir * (m.kb ?? 0.06) * 0.9;
      if (Math.abs(o.x) > this.wall - 0.1 && !projectile) p.kv = -dir * 0.06; // as far as anywhere else, so that a guard in the corner can answer too
      {
        const chip = special ? 0.12 : o.st === 0 ? 0.06 : 0;
        if (chip) o.hp = Math.max(1, o.hp - Math.round(m.dmg * chip * (o.st === 0 ? 2 : 1) * (p.dmgMul ?? 1)));
      }
      this.gain(p, 3);
      this.gain(o, 3);
      this.ev('block', { x, y, dir, heavy: m.heavy, p, o });
      return;
    }
    if (m.cine && !projectile) return this.startCine(p, o, this.verdict(p, o, D));
    if (this.first) {
      this.first = false;
      if (!trade) this.firstBy = p;
      this.ev('first', { p });
    }
    let counter = trade ? null : this.verdict(p, o, D, projectile);
    const shield = o.c.armour && D.state === 'attack' && counter !== 'punish' && RANK[D.move] >= 3 && !m.heavy && !special;
    if (shield) counter = null; // nothing was read: he walks through it
    const more = READ[counter],
      react = counter === 'punish' && RANK[A.move] >= 2 && RANK[A.move] < 4 && !A.air && !projectile; // with both feet on the ground
    p.combo++;
    const sc = Math.max(SUP[A.move] || m.sup ? 0.4 : 0.16, p.scale);
    p.scale *= A.air ? 0.92 : RANK[A.move] === 1 ? 0.93 : special ? 0.88 : 0.9;
    const full = p.st >= STRANDS.max;
    const dmg = Math.max(
      1,
      Math.round(m.dmg * sc * (more?.dmg ?? 1) * (full ? 1.12 : 1) * (1 + HELP.bond * (p.bro?.ev ?? 0)) * (p.dmgMul ?? 1)),
    );
    if (more?.cut) this.strand(p, more.cut, o);
    else if (counter && (m.heavy || special)) this.strand(p, 1, o);
    if (p.combo === 10 || p.combo === 20) this.strand(p, 1, o);
    // nobody is knocked out in training, nor once the round is decided
    o.hp = Math.max(this.opt.training || (this.phase !== 'fight' && !o.dead) ? 1 : 0, o.hp - dmg);
    p.comboDmg += dmg;
    o.vis = 1;
    if (!SUP[A.move] && !m.sup) this.gain(p, dmg * 0.085);
    this.gain(o, dmg * 0.06);
    const armour = shield && o.hp > 0;
    this.ev('hit', {
      x,
      y,
      dir,
      dmg,
      heavy: m.heavy || special,
      counter,
      react,
      fx: m.fx,
      p,
      o,
      big: m.sup || m.big,
      n: p.combo,
      m: A.move,
      trade,
      armour,
      by: m.by, // a brother, not the fighter himself
    });
    if (more && !projectile) p.stop += more.stop;
    o.stop = Math.max(trade ? o.stop : 0, stop + (more?.stop ?? 0));
    if (armour) return this.endCombo(p); // no hit stun, so the combo ends here
    o.move = null;
    o.face = -dir;
    const airborne = D.air || o.y > 0;
    if (m.cut) this.strand(p, m.leave === undefined ? m.cut : Math.max(0, Math.min(m.cut, o.st - m.leave)), o);
    if (m.drain) this.drain(p, o, m.drain);
    if (o.hp <= 0 && this.opt.kneel && o.idx === 1 && o.y <= 0) {
      o.set('hit', 'hitL');
      o.stun = 26;
      o.kv = dir * 0.05;
      this.ko(o);
      return;
    }
    if (o.hp <= 0) {
      const l = m.launch || [0.05, 0.085];
      o.vx = dir * Math.max(l[0], 0.045);
      o.vy = Math.max(l[1], 0.08);
      o.set('launch');
      this.ko(o);
      return;
    }
    if (m.launch || airborne) {
      const l = m.launch || (A.air ? [0.03, m.heavy ? 0.06 : 0.078] : [0.024, 0.07]);
      o.juggle += RANK[A.move] === 1 ? 0.6 : A.air ? 0.8 : 1;
      const j = Math.max(0.34, 1 - o.juggle * 0.06);
      o.vx = dir * l[0];
      o.vy = Math.max(l[1] * j, l[1] > 0.06 ? 0.034 : 0);
      o.set('launch');
      if (react) {
        o.vx *= READ.out;
        o.vy = Math.max(o.vy * READ.up, READ.least);
        o.spun = 1;
      }
      o.y = Math.max(o.y, 0.02);
      if (A.air && p.state === 'jump') {
        p.vy = Math.max(p.vy, 0.04);
      }
      if (o.juggle > 11) o.inv = 60;
      return;
    }
    if (m.hold && !projectile && this.phase === 'fight') return this.seize(p, o, m.hold, sc, 'hook'); // it has the leg, and now all of him
    o.set('hit', o.iy < 0 && o.clip.match(/crouch|C$/) ? 'hitC' : m.hit === 'L' ? 'hitL' : 'hitH');
    if (RANK[A.move] === 1) p.lights++;
    p.same = p.same[0] === A.move ? [A.move, p.same[1] + 1] : [A.move, 1];
    // long combos hold for less and less time, and a string of light blows soon stops holding at all;
    // sooner still when it is the same one over and over
    const tired = 3 * Math.max(0, p.lights - 4) + (RANK[A.move] === 1 ? 4 * Math.max(0, p.same[1] - 2) : 0);
    o.stun = Math.max(8, (m.hs ?? 18) + (more?.stun ?? 0) - Math.floor(Math.max(0, p.combo - 9) / 2) - tired);
    o.kv = dir * (m.kb ?? 0.06);
    if (react) {
      o.set('hit', 'hitL');
      o.crumple = 1;
      o.stun = READ.crumple;
      o.kv *= 0.4;
    }
    if (m.pull) o.kv = -dir * 0.14 * Math.max(0, Math.abs(o.x - p.x) - p.c.w - o.c.w - 0.35); // hauled in, to arm's length
  }
  // scripted throws: carry the victim along a path in the thrower's space
  grab(p, o) {
    if (p.gm.vic) return this.carry(p, o);
    if (p.clip !== 'grab' && p.f <= ESCAPE.after && this.escapes(o, p.f - 1)) return this.tech(p, o);
    const big = p.clip === 'grab',
      path = big
        ? [
            [0, 0.75, 0],
            [12, 0.6, 0],
            [26, 0.05, 1.28],
            [40, 0.05, 1.34],
            [46, 0.95, 0],
          ]
        : [
            [0, 0.75, 0],
            [12, 0.5, 0],
            [20, 0.15, 0.35],
            [28, -0.85, 0],
          ],
      end = path.at(-1)[0];
    if (p.f <= end) {
      let i = 0;
      while (i < path.length - 2 && path[i + 1][0] <= p.f) i++;
      const a = path[i],
        b = path[i + 1],
        t = (p.f - a[0]) / (b[0] - a[0]),
        e = big && i === 3 ? t * t : t * t * (3 - 2 * t);
      o.x = Math.max(-this.wall, Math.min(this.wall, p.x + p.face * (a[1] + (b[1] - a[1]) * e)));
      o.y = a[2] + (b[2] - a[2]) * e;
      if (big && p.f === 13) {
        o.clip = 'launch';
        o.f = 8;
      }
      o.f = big ? Math.min(o.f + 1, 38) : p.f;
      if (p.f === end) {
        o.y = 0;
        const d = Math.round(p.gm.dmg * p.gk * (p.dmgMul ?? 1));
        o.hp = Math.max(0, o.hp - d);
        this.gain(p, 12);
        this.strand(p, 1, o);
        o.set('ground');
        if (!big) o.face = p.face;
        o.stop = p.stop = 9;
        this.ev('slam', { x: o.x, y: 0.1, dmg: d, big, p, o });
        if (o.hp <= 0) this.ko(o);
      }
    } else if (p.f >= p.fd[p.clip].n) p.set('idle');
  }
  // level 3 supers: once the first hit lands, both fighters follow the path in data.js CINE
  startCine(p, o, counter = null) {
    const C = CINE[p.id];
    for (const q of this.proj) q.dead = true;
    if (this.first) {
      this.first = false;
      this.firstBy = p;
    }
    p.combo++;
    this.strand(p, 2, o);
    p.cs = Math.max(0.5, p.scale);
    p.scale *= 0.8;
    p.ck = counter === 'punish' ? READ.hold : 1;
    p.set('cine', 'cine');
    p.move = null;
    p.kv = o.kv = 0;
    p.vy = p.vx = o.vx = o.vy = 0;
    p.stop = o.stop = 0;
    const far = C.reach;
    p.cx = p.face > 0 ? Math.min(p.x, this.wall - far) : Math.max(p.x, -this.wall + far);
    o.move = null;
    o.vis = 1;
    o.set('thrown', C.clips[0][1]);
    o.face = -p.face;
    o.cc = 0;
    this.ev('cine', { p, o, counter });
  }
  cine(p, o) {
    const C = CINE[p.id];
    const [mx, my] = along(C.me, p.f),
      last = C.vic.at(-1)[0];
    p.x = p.cx + p.face * mx;
    p.y = my;
    if (p.f <= last) {
      const [vx, vy] = along(C.vic, p.f);
      o.x = Math.max(-this.wall, Math.min(this.wall, p.cx + p.face * vx));
      o.y = vy;
      while (o.cc < C.clips.length - 1 && C.clips[o.cc + 1][0] <= p.f) {
        o.cc++;
        o.clip = C.clips[o.cc][1];
        o.f = C.clips[o.cc][2] || 0;
      }
      const k = C.clips[o.cc],
        r = k[3] ?? 1;
      o.f = Math.min(o.f + r, k[4] ?? 38);
    }
    for (const [f, d] of C.dmg)
      if (p.f === f) {
        const n = Math.round(d * p.cs * (f === C.dmg[0][0] ? p.ck : 1) * (p.dmgMul ?? 1)),
          end = f === C.dmg.at(-1)[0];
        o.hp = Math.max(end ? 0 : 1, o.hp - n);
        p.comboDmg += n;
        p.combo++;
        this.ev('cineHit', { p, o, x: o.x, y: o.y + (end ? 0.9 : 1.1), dir: p.face, n: p.combo, end, fx: C.fx });
      }
    if (p.f === last) {
      o.y = 0;
      o.set('ground');
      this.ev('slam', { x: o.x, y: 0.1, dmg: 0, big: C.big, p, o });
      if (o.hp <= 0) {
        if (this.opt.training) o.hp = 1;
        else {
          o.dead = true;
          p.hold = 1;
        }
      }
    }
    if (p.f >= p.fd.cine.n) {
      p.y = 0;
      p.set('idle');
      if (o.dead && p.hold) {
        p.hold = 0;
        this.ko(o);
      }
    }
  }
  pushApart() {
    const [a, b] = this.p;
    if (
      [a, b].some(
        (p) =>
          p.state === 'grab' ||
          p.state === 'thrown' ||
          p.state === 'cine' ||
          (p.state === 'wind' && p.raw) ||
          p.vis < 1 ||
          p.state === 'ground',
      )
    )
      return;
    if (Math.abs(a.y - b.y) > 1.25) return;
    const need = a.c.w + b.c.w - 0.06,
      d = b.x - a.x,
      ov = need - Math.abs(d);
    if (ov > 0) {
      const s = d === 0 ? (a.face > 0 ? 1 : -1) : Math.sign(d),
        k = Math.min(ov, 0.09) / 2;
      a.x -= s * k;
      b.x += s * k;
      for (const [p, q] of [
        [a, b],
        [b, a],
      ])
        if (Math.abs(p.x) > this.wall) {
          const e = Math.abs(p.x) - this.wall;
          p.x -= Math.sign(p.x) * e;
          q.x -= Math.sign(p.x) * e;
        }
    }
  }
  shoot(o, kind, q) {
    this.proj.push({ o, kind, t: 0, x: o.x, y: 1, vx: 0, vy: 0, life: 90, hits: 1, w: 0.3, h: 0.3, gap: 0, id: ++uid, ...q });
    this.ev('shoot', { kind, q: this.proj.at(-1) });
  }
  projectiles() {
    for (const q of this.proj) {
      if (q.delay > 0) {
        q.delay--;
        if (q.delay === 0) this.ev('arrive', { q });
        continue;
      }
      q.t++;
      if (q.gap > 0) q.gap--;
      if (q.think) q.think(q, this);
      q.x += q.vx;
      q.y += q.vy;
      const o = this.other(q.o),
        h = o.hurt(),
        T = h && touch([[q.x - q.w, q.x + q.w, q.y - q.h, q.y + q.h]], h);
      if (!q.dead && q.gap <= 0 && T && q.t >= (q.from ?? 0) && q.t <= (q.to ?? 999)) {
        const dir = q.turn || (q.vx ? Math.sign(q.vx) : o.x >= q.o.x ? 1 : -1);
        this.hit(q.o, o, q.m, o.x - dir * 0.15, Math.max(0.2, Math.min(T[0][3], q.y)), dir, true);
        q.struck?.(q, this, o.state === 'guard');
        if (q.link && q.o.state === 'attack' && q.o.move === q.solo && /^(hit|launch)$/.test(o.state)) q.o.contact = q.o.f; // as if a hand had struck
        q.gap = q.every ?? 10;
        if (--q.hits <= 0) q.dead = true;
      }
      if (q.t > q.life || Math.abs(q.x) > 9.5) q.dead = true;
    }
    for (const a of this.proj)
      for (const b of this.proj)
        if (a.o !== b.o && !a.dead && !b.dead && a.clash && b.clash && Math.abs(a.x - b.x) < 0.5 && Math.abs(a.y - b.y) < 0.6) {
          a.dead = b.dead = true;
          this.ev('clash', { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
        }
    for (const q of this.proj) if (q.dead) this.ev('gone', { q });
    this.proj = this.proj.filter((q) => !q.dead);
  }
}
let uid = 0;
