// The practice room: where the two stand, what the opponent does, recordings, saved moments, bars, and the punish drill.
// Pure logic, no pictures (js/labmenu.js draws the menu and the bar, js/meter.js the frames). Nothing here is used in a real fight.
import { Fight } from './sim.js';
import { reachOf } from './body.js';

/** every setting: what it can be, the first one is where it starts. js/labmenu.js has the words */
export const OPT = {
  spot: ['mid', 'midX', 'L', 'R', 'Lin', 'Rin'], // L, R: the opponent stands in that corner; Lin, Rin: the player does
  dist: ['normal', 'near', 'far'],
  read: ['off', 'counter', 'punish', 'random'],
  stance: ['stand', 'crouch', 'jump', 'jumpin', 'mix', 'cpu'],
  level: [1, 0, 2],
  guard: ['none', 'after', 'all', 'random'],
  tech: ['off', 'on', 'random'],
  delay: [0, 1, 2, 3, 4, 5, 6, 8, 10, 15, 20],
  life: ['auto', 'keep'],
  hpA: [100, 75, 50, 25, 10],
  hpB: [100, 75, 50, 25, 10],
  fill: ['auto', 'keep'],
  khA: [3, 2, 1, 0],
  khB: [3, 2, 1, 0],
  stA: [7, 8, 9, 0, 1, 2, 3, 4, 5, 6],
  stB: [7, 8, 9, 0, 1, 2, 3, 4, 5, 6],
  loop: ['loop', 'once'],
  meter: [true, false],
  data: [true, false],
  keys: [true, false],
  boxes: [false, true],
  speed: [1, 0.5, 0.25],
};
/** what the opponent can do the moment it can move again: [input, frames]. x: 1 is towards the player */
export const ACT = {
  none: [[{}, 1]],
  lp: [[{ lp: 1 }, 2]],
  clk: [[{ y: -1, lk: 1 }, 3]],
  chk: [[{ y: -1, hk: 1 }, 3]],
  chp: [[{ y: -1, hp: 1 }, 3]],
  hk: [[{ hk: 1 }, 2]],
  th: [[{ th: 1 }, 2]],
  s1: [[{ sp: 1 }, 2]],
  s2: [[{ x: 1, sp: 1 }, 3]],
  s3: [[{ y: -1, sp: 1 }, 3]],
  su: [[{ su: 1 }, 2]],
  jump: [[{ x: -1, y: 1 }, 5]],
  back: [[{ x: -1, dash: 1 }, 2]],
  wind: [[{ wi: 1 }, 2]],
  rec: null, // one of the recordings
};
export const WHEN = ['block', 'hit', 'wake'];
export const SLOTS = 5;
const LONG = 600, // frames in one recording
  B = ['lp', 'hp', 'lk', 'hk', 'sp', 'su', 'wi', 'th', 'dash'],
  first = () => Object.fromEntries(Object.entries(OPT).map(([k, v]) => [k, v[0]]));
export const fresh = () => ({ ...first(), block: [], hit: [], wake: [] });
/** ready-made situations: only what is different from a fresh room */
export const PRESET = {
  free: {},
  corner: { spot: 'R', guard: 'after' },
  counter: { read: 'counter', guard: 'after', dist: 'near' },
  punish: { read: 'punish', guard: 'after', dist: 'near' },
  drill: { drill: 1 },
  antiair: { stance: 'jumpin' },
  defend: { stance: 'mix', dist: 'near' },
  wake: { guard: 'all', wake: ['none', 'lp', 'chp', 'th', 's2'], dist: 'near' },
  gaps: { guard: 'all', block: ['lp', 'chp', 'th'], dist: 'near' },
  cpu: { stance: 'cpu' },
};
/** what a saved room may bring back: anything damaged is replaced */
export function clean(v) {
  const o = fresh();
  for (const k in OPT) if (OPT[k].includes(v?.[k])) o[k] = v[k];
  for (const k of WHEN) if (Array.isArray(v?.[k])) o[k] = v[k].filter((a) => a in ACT);
  return o;
}
const pick = (l) => l[Math.floor(Math.random() * l.length)];

// ---------- a moment that can be brought back
const plain = (v) => v === null || typeof v !== 'object',
  copy = (v, memo) => {
    if (plain(v)) return v;
    if (memo.has(v)) return memo.get(v);
    if (Array.isArray(v)) {
      const a = [];
      memo.set(v, a);
      for (const q of v) a.push(copy(q, memo));
      return a;
    }
    const o = {};
    memo.set(v, o);
    for (const k of Object.keys(v)) o[k] = copy(v[k], memo);
    return o;
  },
  KEEP = ['c', 'fd', 'idx', 'id']; // of a fighter: the same for the whole fight
const still = (F) => {
  // things that belong to nobody in particular and never change: moves, characters, options
  const m = new Map([[F.opt, F.opt]]);
  F.p.forEach((p) => KEEP.forEach((k) => plain(p[k]) || m.set(p[k], p[k])));
  F.p.forEach((p) => Object.values(p.c.moves).forEach((v) => plain(v) || (m.set(v, v), v.hold && m.set(v.hold, v.hold))));
  return m;
};
export function snapshot(F) {
  const m = still(F),
    P = F.p.map(() => ({}));
  F.p.forEach((p, i) => m.set(p, P[i]));
  F.p.forEach((p, i) => Object.keys(p).forEach((k) => KEEP.includes(k) || (P[i][k] = copy(p[k], m))));
  const G = {};
  for (const k of Object.keys(F)) if (!/^(p|opt|events)$/.test(k)) G[k] = copy(F[k], m);
  return { P, G };
}
export function restore(F, s) {
  const m = still(F);
  s.P.forEach((q, i) => m.set(q, F.p[i]));
  s.P.forEach((q, i) => Object.keys(q).forEach((k) => (F.p[i][k] = copy(q[k], m))));
  for (const k in s.G) F[k] = copy(s.G[k], m);
  F.events.length = 0;
}

// ---------- the punish drill
const PRESS = {
  hp: { hp: 1 },
  hk: { hk: 1 },
  chp: { y: -1, hp: 1 },
  chk: { y: -1, hk: 1 },
  s1: { sp: 1 },
  s2: { x: 1, sp: 1 },
  s3: { y: -1, sp: 1 },
  sup1: { su: 1 },
  sup: { x: 1, su: 1 },
  sup3: { y: -1, su: 1 },
};
/** The moves of a that leave it open after b has blocked them: [{ m, open: frames, far: how far apart, low, over }], the easiest first */
export function unsafe(a, b, frames) {
  const out = [];
  for (const m in PRESS) {
    const F = new Fight(a, b, frames, { seed: 3 }),
      [p, o] = F.p,
      v = p.mv(m);
    if (v.grab || v.catch) continue;
    F.phase = 'fight';
    F.clock = 1e9;
    p.meter = 300;
    o.hp = o.hp0 = 1e6;
    const far = Math.max(p.c.w + o.c.w + 0.2, (reachOf(p, m, o)?.near ?? 0) + 0.1);
    p.x = -far / 2;
    o.x = far / 2;
    let blocked = -1,
      ready = -1,
      me = -1,
      gap = 0,
      bad = 0;
    for (let t = 0; t < 260 && !(me > 0 && ready > 0 && t > Math.max(me, ready) + 30); t++) {
      const i = PRESS[m];
      F.step([t < 3 ? i : {}, ready < 0 ? { x: 1, y: v.low ? -1 : 0 } : {}]);
      for (const e of F.events) {
        if (e.type === 'block') ((blocked = t), (ready = -1));
        if (e.type === 'hit' || e.type === 'cine' || e.type === 'grab') bad = 1;
      }
      if (blocked >= 0 && ready < 0 && t > blocked + 1 && o.free && o.state !== 'guard') ((ready = t), (gap = Math.abs(o.x - p.x)));
      if (me < 0 && t > 3 && p.free) me = t;
    }
    if (bad || blocked < 0 || me < 0) continue;
    const open = me - ready;
    if (open >= 8 && gap < 2.1) out.push({ m, open, far, low: !!v.low, over: !!v.over });
  }
  return out.sort((x, y) => y.open - x.open);
}

// ---------- the room
export class Lab {
  /** ai(F, level): a computer opponent. moved(): the picture must forget where everybody was. news(kind): something to show */
  constructor(F, set, { ai, recs, moved, news, saveRecs } = {}) {
    Object.assign(this, { F, ai, moved, news, saveRecs });
    this.set = set;
    this.recs = Array.from({ length: SLOTS }, (_, i) => (Array.isArray(recs?.[i]?.d) ? recs[i] : null));
    this.on = this.recs.map(Boolean); // the slots that take part
    this.slot = Math.max(
      0,
      this.recs.findIndex((r) => !r),
    );
    this.quiet = this.wait = 0;
    F.opt.gauges = 1; // the bars belong to this room now
    this.apply();
    this.reset();
  }
  apply() {
    const s = this.set,
      F = this.F;
    F.opt.verdict = s.read === 'counter' || s.read === 'punish' ? s.read : null;
    if (s.stance !== 'cpu') this.cpu = null;
  }
  change(k, v) {
    if (k === 'drill') return this.drill(v);
    if (WHEN.includes(k)) {
      const l = this.set[k];
      this.set[k] = l.includes(v) ? l.filter((q) => q !== v) : [...l, v];
    } else this.set[k] = v;
    if (/^(stance|guard|read)$/.test(k)) this.stopAll();
    if (k === 'level') this.cpu = null;
    this.apply();
    if (k === 'spot' || k === 'dist') this.reset();
    if (/^(hp|kh|st)[AB]$/.test(k)) this.bars(true);
  }
  next(k) {
    const l = OPT[k];
    this.change(k, l[(l.indexOf(this.set[k]) + 1) % l.length]);
  }
  preset(id) {
    const s = this.set,
      show = Object.fromEntries(['meter', 'data', 'keys', 'boxes'].map((k) => [k, s[k]])), // how it looks stays as it is
      { drill, ...v } = PRESET[id];
    Object.assign(s, fresh(), show, v);
    this.stopAll();
    this.apply();
    this.reset();
    if (drill) this.drill(1);
  }

  // ---- where they stand
  /** [the player, the opponent] */
  places(spot = this.set.spot, dist = this.set.dist) {
    const [a, b] = this.F.p,
      W = this.F.wall,
      touch = a.c.w + b.c.w + 0.12,
      mid = /^mid/.test(spot),
      gap = dist === 'near' ? touch : dist === 'far' ? 5 : mid ? 2.7 : touch + 0.5;
    if (mid) return spot === 'mid' ? [-gap / 2, gap / 2] : [gap / 2, -gap / 2];
    const s = spot[0] === 'L' ? -1 : 1,
      wall = s * W,
      off = wall - s * gap;
    return spot.length > 1 ? [wall, off] : [off, wall];
  }
  put([x0, x1]) {
    const F = this.F;
    [x0, x1].forEach((x, i) => {
      const p = F.p[i],
        k = { hp0: p.hp0, prev: p.prev, dmgMul: p.dmgMul };
      p.reset();
      Object.assign(p, k, { x });
    });
    F.proj = [];
    F.freeze = 0;
    F.first = false;
    F.p.forEach((p) => (p.face = F.other(p).x >= p.x ? 1 : -1));
    this.bars(true);
    this.plan = null;
    this.quiet = 0;
    this.moved?.();
  }
  /** back to the start. spot: another corner, and it stays the one to come back to */
  reset(spot) {
    if (spot) this.set.spot = spot;
    this.put(this.places());
    if (this.dr) this.dr.t = -20;
    if (this.play) this.play = { ...this.play, i: -1, wait: 30 };
    this.news?.('reset');
  }
  bars(now) {
    const s = this.set;
    this.F.p.forEach((p, i) => {
      const o = this.F.other(p),
        q = i ? 'B' : 'A',
        calm = now || (p.free && o.combo === 0 && p.combo === 0),
        hp = Math.max(1, Math.round((p.c.hp * s['hp' + q]) / 100));
      if (!calm) return;
      if (now) p.hp = p.ghost = hp;
      else if (s.life === 'auto') p.hp = p.ghost = p.hp < hp ? Math.min(hp, p.hp + 12) : hp;
      else if (p.hp <= 1 && hp > 1) p.hp = p.ghost = hp; // nobody is knocked out in here
      if (now || s.fill === 'auto') {
        p.meter = s['kh' + q] * 100;
        p.st = s['st' + q];
      }
    });
  }

  // ---- a moment
  keep() {
    this.moment = snapshot(this.F);
    this.news?.('kept');
  }
  back() {
    if (!this.moment) return this.news?.('noMoment');
    restore(this.F, this.moment);
    this.plan = null;
    this.moved?.();
    this.news?.('back');
  }

  // ---- recordings: the player moves the opponent, and the opponent remembers
  stopAll() {
    this.rec = this.play = this.dr = this.plan = null;
  }
  record(slot = this.slot) {
    if (this.rec) return this.endRec();
    this.stopAll();
    this.slot = slot;
    this.rec = { d: [], n: 0 };
    this.news?.('rec');
  }
  endRec() {
    const r = this.rec,
      d = r.d;
    this.rec = null;
    while (d.length && !d.at(-1)[0] && !d.at(-1)[1] && !d.at(-1)[2]) r.n -= d.pop()[3]; // nothing at the end is nothing
    if (!d.length) return this.news?.('recEmpty');
    this.recs[this.slot] = { n: r.n, d };
    this.on = this.on.map((v, i) => v || i === this.slot);
    this.saveRecs?.(this.recs);
    this.news?.('recDone');
    const free = this.recs.findIndex((q) => !q);
    this.last = this.slot;
    if (free >= 0) this.slot = free;
  }
  erase(i) {
    this.recs[i] = null;
    this.on[i] = false;
    this.slot = i;
    if (this.play) this.play = null;
    this.saveRecs?.(this.recs);
  }
  ready() {
    return this.recs.map((r, i) => (r && this.on[i] ? i : -1)).filter((i) => i >= 0);
  }
  toggle() {
    if (this.rec) this.endRec();
    if (this.play) return void (this.play = null);
    if (!this.ready().length) return this.news?.('noRec');
    this.stopAll();
    this.play = { k: null, i: -1, wait: 10 };
  }
  /** frame i of a recording as an input, or null after its end */
  at(slot, i, dir) {
    let n = 0;
    for (const [x, y, b, c] of this.recs[slot]?.d || []) {
      if (i < (n += c)) return { x: x * dir, y, ...Object.fromEntries(B.map((k, j) => [k, b & (1 << j) ? 1 : 0])) };
    }
    return null;
  }

  // ---- every step
  inputs(me) {
    const F = this.F,
      [a, p] = F.p,
      dir = a.x < p.x ? -1 : 1; // from the opponent to the player
    if (this.rec) {
      const r = this.rec,
        x = (me.x || 0) * dir,
        y = me.y || 0,
        b = B.reduce((s, k, j) => s | (me[k] ? 1 << j : 0), 0),
        z = r.d.at(-1);
      if (r.d.length || x || y || b) {
        // it begins with the first press
        if (z && z[0] === x && z[1] === y && z[2] === b) z[3]++;
        else r.d.push([x, y, b, 1]);
        if (++r.n >= LONG) this.endRec();
      }
      return [{}, me];
    }
    this.watch(a, p);
    if (this.dr) return [me, this.attacker(a, p, dir)];
    const i = this.react(a, p, dir);
    if (i) return [me, i];
    if (this.play) return [me, this.replay(p, dir)];
    if (this.set.stance === 'cpu') return [me, (this.cpu ??= this.ai(F, this.set.level)).next()];
    if (p.state === 'thrown') return [me, this.slip ? { th: a.f > 2 && a.f < 5 ? 1 : 0 } : {}];
    return [me, this.shield(a, p, dir) || this.stand(a, p, dir)];
  }
  watch(a, p) {
    const s = this.set;
    this.quiet = a.combo > 0 || p.state === 'guard' ? 50 : Math.max(0, this.quiet - 1);
    if (a.move !== this.seen) {
      this.seen = a.move;
      if (a.move && !a.combo) {
        this.coin = Math.random() < 0.5;
        if (s.read === 'random') this.F.opt.verdict = pick([null, 'counter', 'punish']);
      }
    }
    if (p.state === 'thrown' && this.was !== 'thrown') this.slip = s.tech === 'on' || (s.tech === 'random' && Math.random() < 0.5);
    this.was = p.state;
    if (p.state !== 'guard') this.told = 0;
  }
  /** what it was told to do after a block, after being hit, on getting up */
  react(a, p, dir) {
    if (!this.plan) {
      const w = p.state === 'guard' ? 'block' : p.state === 'hit' && !p.crumple ? 'hit' : p.state === 'getup' ? 'wake' : null,
        l = w && this.set[w];
      if (!l?.length || p.stop > 0) return null;
      if (w === 'wake' ? p.f < p.fd.getup.n - 2 : p.stun > 1) {
        if (w !== 'block' || !l.includes('wind') || this.told) return null;
        this.told = 1; // the wind blows them away while it still blocks
        if (l.length > 1 && Math.random() * l.length > 1) return null;
        this.plan = { act: 'wind', t: 0 };
      } else {
        const act = pick(l.filter((k) => k !== 'wind' && (k !== 'rec' || this.ready().length)));
        if (!act) return null;
        this.plan = { act, t: -this.set.delay, k: act === 'rec' ? pick(this.ready()) : 0 };
      }
    }
    const q = this.plan;
    if (q.t < 0) {
      q.t++;
      return this.shield(a, p, dir) || {};
    }
    let i = null;
    if (q.act === 'rec') i = this.at(q.k, q.t, dir);
    else {
      let n = 0;
      for (const [v, c] of ACT[q.act]) if (!i && q.t < (n += c)) i = { ...v, x: (v.x || 0) * dir };
    }
    q.t++;
    if (!i) this.plan = null;
    else if (q.t > 6 && /^(hit|launch|thrown)$/.test(p.state)) this.plan = null; // it was beaten to it
    return i;
  }
  shield(a, p, dir) {
    const g = this.set.guard;
    if (g === 'none' || (g === 'after' && !this.quiet) || (g === 'random' && !this.coin && p.state !== 'guard')) return null;
    const shot = this.F.proj.find((q) => q.o === a && !q.dead),
      m = a.move ? a.mv(a.move) : shot?.m;
    if (!m && !/^(guard|hit)$/.test(p.state)) return null;
    return { x: -dir, y: m?.over ? 0 : m?.low || this.set.stance === 'crouch' ? -1 : 0 };
  }
  stand(a, p, dir) {
    const s = this.set.stance,
      F = this.F,
      d = Math.abs(a.x - p.x);
    if (s === 'crouch') return { y: -1 };
    if (s === 'jump') return { y: F.t % 70 < 4 ? 1 : 0 };
    if (s === 'jumpin' || s === 'mix') {
      const o = (this.go ??= { t: 0, m: null });
      if (p.state === 'jump') return { hk: p.vy < -0.01 && p.y < 1.3 && !p.airAct ? 1 : 0 };
      if (!p.free) return ((o.t = 0), {});
      o.t++;
      if (s === 'jumpin') {
        if (d < 1.9) return { x: -dir * (Math.abs(p.x) > F.wall - 0.2 ? 0 : 1) };
        if (d > 3.1) return { x: dir };
        return o.t > 45 && o.t < 50 ? { x: dir, y: 1 } : {};
      }
      if (o.t === 1) o.m = pick(['clk', 'chk', 'lp', 'hk', 'th', 'over', 's2']);
      if (o.m === 'over') return o.t > 30 ? { x: d > 1.6 ? dir : 0, y: 1 } : {};
      if (d > a.c.w + p.c.w + 0.25) return { x: dir };
      if (o.t < 34) return {};
      const v = ACT[o.m][0][0];
      return { ...v, x: (v.x || 0) * dir };
    }
    return {};
  }
  replay(p, dir) {
    const q = this.play;
    if (q.i < 0) {
      if (!p.free || --q.wait > 0) return {};
      q.k = pick(this.ready());
      q.i = 0;
    }
    const i = this.at(q.k, q.i++, dir);
    if (i) return i;
    if (this.set.loop === 'once') this.play = null;
    else this.play = { k: null, i: -1, wait: 40 };
    return {};
  }

  // ---- the punish drill: block it, then hit back before it has recovered
  drill(v) {
    this.stopAll();
    if (!v) return;
    const [a, p] = this.F.p,
      L = (this.table ??= unsafe(p.id, a.id, { [a.id]: a.fd, [p.id]: p.fd }));
    if (!L.length) return this.news?.('noDrill');
    this.dr = { L, off: this.dr?.off || [], q: null, t: -20, row: 0, best: 0, n: 0, ok: 0, say: 'dWait' };
    this.news?.('drill');
  }
  /** leaves a move out of the drill, or takes it in again. One always stays */
  dropDrill(m) {
    const d = this.dr;
    if (!d) return;
    const off = d.off.includes(m) ? d.off.filter((q) => q !== m) : [...d.off, m];
    if (off.length < d.L.length) d.off = off;
  }
  attacker(a, p, dir) {
    const d = this.dr;
    if (d.t < 0 || !d.q) {
      if (!a.free || !p.free || a.combo) return {};
      if (++d.t < 0) return {};
      const l = d.L.filter((q) => !d.off.includes(q.m));
      d.q = pick(l.length > 1 ? l.filter((q) => q.m !== d.q0) : l);
      d.q0 = d.q.m;
      const s = Math.sign(p.x - a.x) || 1,
        c = Math.max(-3, Math.min(3, (a.x + p.x) / 2)); // no walls in the way
      this.put([c - (s * d.q.far) / 2, c + (s * d.q.far) / 2]);
      p.meter = 300;
      d.go = 40 + Math.floor(Math.random() * 60);
      d.blocked = d.done = d.free = 0;
      d.t = 0;
      d.say = 'dWait';
      return {};
    }
    if (++d.t < d.go || d.t > d.go + 3) return {};
    const v = PRESS[d.q.m];
    return { ...v, x: (v.x || 0) * dir };
  }
  judge() {
    const d = this.dr,
      [a, p] = this.F.p;
    if (!d?.q || d.t <= 0) return;
    const end = (say, good) => {
      if (d.done) return;
      d.done = 1;
      d.say = say;
      d.n++;
      d.ok += good ? 1 : 0;
      d.row = good ? d.row + 1 : 0;
      d.best = Math.max(d.best, d.row);
      d.good = good;
      this.news?.(good ? 'good' : 'miss');
    };
    for (const e of this.F.events) {
      if (e.type === 'block' && e.o === a) d.blocked = 1;
      if (/^(hit|grab|cine)$/.test(e.type)) {
        if (e.p === p) end('dBlock');
        else if (e.p === a) end(e.counter === 'punish' ? 'dGood' : e.counter ? 'dEarly' : 'dLate', e.counter === 'punish');
      }
    }
    if (d.t > d.go + 6 && p.free && !a.combo) {
      if (++d.free > 24) {
        end(d.blocked ? 'dSlow' : 'dMiss');
        d.t = d.good ? -40 : -60;
        d.q = null;
        d.good = 0;
      }
    } else d.free = 0;
  }
  after() {
    if (this.dr) this.judge();
    if (!this.rec) this.bars();
  }
}
