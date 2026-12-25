// Rules that must never break. Each check prints ok or FAIL; the exit code says whether all passed.
import fs from 'fs';
import { Fight } from '../js/sim.js';
import { AI } from '../js/ai.js';
import { ORDER } from '../js/data.js';
import { reachOf } from '../js/body.js';
import { rig } from '../tools/boxes.mjs';
import { READ } from '../js/punish.js';
const fr = JSON.parse(fs.readFileSync(new URL('../assets/frames.json', import.meta.url)));
let bad = 0;
const check = (name, ok, note = '') => {
  if (!ok) bad++;
  console.log(ok ? 'ok  ' : 'FAIL', name, note);
};
// the same seed gives the same fight
const run = (seed) => {
  const F = new Fight('khuder', 'nomin', fr, { seed }),
    A = new AI(0, F, 0.6),
    B = new AI(1, F, 0.6);
  for (let i = 0; i < 1500; i++) F.step([A.next(), B.next()]);
  return F.p.map((p) => [p.x, p.hp, p.meter].join()).join('|');
};
check('deterministic', run(5) === run(5));
// nobody leaves the arena or turns into NaN, and every round ends
let nan = 0,
  stuck = 0;
for (const a of ORDER)
  for (const b of ORDER) {
    const F = new Fight(a, b, fr, { seed: 11 }),
      A = new AI(0, F, 0.7),
      B = new AI(1, F, 0.7);
    let n = 0;
    while (F.phase !== 'over' && n++ < 9000) {
      F.step([A.next(), B.next()]);
      for (const p of F.p) if (!isFinite(p.x + p.y + p.hp) || Math.abs(p.x) > 12) nan++;
    }
    if (n >= 9000) stuck++;
  }
check('no NaN, nobody out of bounds', nan === 0, nan);
check('every round ends', stuck === 0, stuck);
// every fighter can win two ways, lose with dignity, and lose on time, and each of those clips ends in a loop
check(
  'clips for the end of a match',
  ORDER.every((c) => ['win', 'win2', 'lose', 'timeup'].every((k) => fr[c][k]?.h > 0 && fr[c][k].h < fr[c][k].n)),
);

// ---- single situations, played with buttons only
const stage = (a, b, gap, o = {}) => {
    const F = new Fight(a, b, fr, { seed: 5, ...o }),
      [p, q] = F.p;
    F.phase = 'fight';
    F.pt = 0;
    p.x = -gap / 2;
    q.x = gap / 2;
    return F;
  },
  /** steps n frames; ia and ib give the buttons of each side; returns every event with its frame */
  play = (F, n, ia, ib) => {
    const log = [];
    for (let t = 0; t < n; t++) {
      F.step([ia?.(t, F) || {}, ib?.(t, F) || {}]);
      for (const e of F.events) log.push({ ...e, t });
    }
    return log;
  },
  at =
    (f, o, len = 1) =>
    (t) =>
      t >= f && t < f + len ? o : {};

// a projectile that hits the thrower lets the victim go
{
  let frozen = 0;
  for (const id of ['nomin', 'tselmeg'])
    for (let gap = 0.7; gap < 2.6; gap += 0.1)
      for (let tt = 5; tt < 70; tt += 6) {
        const F = stage(id, 'tomor', gap);
        play(
          F,
          500,
          (t) => {
            return t === 2 ? { sp: 1, y: -1 } : {};
          },
          (t) => (t === tt ? { th: 1 } : t < tt ? { x: -1 } : {}),
        );
        if (F.p[0].state === 'thrown') frozen++;
      }
  check('a held fighter is let go when the thrower is hit', frozen === 0, frozen + ' frozen');
  const F = stage('tomor', 'nomin', 0.7);
  play(F, 14, at(3, { th: 1 }));
  const held = F.p[1].state === 'thrown';
  F.shoot(F.p[1], 'arrow', { x: F.p[0].x, m: { dmg: 40, hs: 20, stop: 5, hit: 'H' } });
  play(F, 120);
  check('...and gets up again', held && F.p[1].free && F.p[1].y === 0, F.p[1].state);
}
// neither side of the screen has priority
for (const m of ['lp', 'hp', 'chp']) {
  const F = stage('tomor', 'tomor', 0.8),
    side = at(0, m[0] === 'c' ? { y: -1, [m.slice(1)]: 1 } : { [m]: 1 });
  play(F, 60, side, side);
  const [a, b] = F.p.map((p) => p.hp0 - p.hp);
  check(`${m} against ${m} on the same frame hurts both`, a > 0 && a === b, `${a}/${b}`);
}
{
  const F = stage('khuder', 'khuder', 1.2);
  play(F, 90, at(0, { sp: 1, y: -1 }), at(0, { sp: 1, y: -1 }));
  const [a, b] = F.p.map((p) => p.hp0 - p.hp);
  check('two special holds at once cancel out', a === 0 && b === 0, `${a}/${b}`);
}
// a double knockout is a draw, and a match cannot be drawn for ever
{
  const F = stage('tomor', 'tomor', 0.8);
  let rounds = 0,
    first;
  while (rounds < 6 && !F.p.some((p) => p.wins)) {
    rounds++;
    F.phase = 'fight';
    F.pt = 0;
    F.p[0].x = -0.4;
    F.p[1].x = 0.4;
    F.p[0].hp = F.p[1].hp = 5;
    const log = play(F, 500, at(0, { hp: 1 }), at(0, { hp: 1 }));
    first ??= { ko: log.filter((e) => e.type === 'ko'), w: F.winner, wins: F.p.map((p) => p.wins).join(), dead: F.p.every((p) => p.dead) };
    if (F.phase !== 'over') break;
    if (!F.p.some((p) => p.wins)) F.startRound();
  }
  check('a double knockout is a draw', first.w === null && first.wins === '0,0' && first.dead && first.ko.length === 1 && first.ko[0].draw);
  check('the second draw of a match finds a winner', rounds === 2 && F.p[0].wins + F.p[1].wins === 1 && F.winner?.state === 'win', rounds);
}
// throw escapes
{
  const grab = (inp, press) => {
      const F = stage('tomor', 'nomin', 0.7);
      const log = play(F, 70, at(10, { th: 1 }), press ? (t) => ({ ...inp, ...press(t) }) : () => inp);
      return log.some((e) => e.type === 'tech') ? 'tech' : F.p[1].hp < F.p[1].hp0 ? 'thrown' : '?';
    },
    seized = 15; // Throw takes hold five frames after the press
  for (const [n, b] of [
    ['Throw', { th: 1 }],
    ['light punch + light kick', { lp: 1, lk: 1 }],
  ])
    for (const [s, hold] of [
      ['standing', {}],
      ['blocking', { x: 1 }],
      ['crouching', { y: -1 }],
    ]) {
      const r = [];
      for (let k = 1; k <= 14; k++) r.push(grab(hold, at(seized + k, b, 3)) === 'tech' ? 1 : 0);
      check(`${n} escapes a throw, ${s}`, r.slice(0, 9).every(Boolean) && !r[11] && !r[12] && !r[13], r.join(''));
    }
  {
    // held since long before the grab
    const F = stage('tomor', 'nomin', 2.6);
    const log = play(
      F,
      140,
      (t, F) => (F.p[1].x - F.p[0].x > 0.75 && t < 90 ? { x: 1 } : t % 40 === 39 ? { th: 1 } : {}),
      () => ({ th: 1 }),
    );
    check(
      'holding Throw all the time does not escape',
      !log.some((e) => e.type === 'tech') && log.some((e) => e.type === 'slam' && e.o.idx === 1),
    );
  }
}
// training: an emptied opponent stands up and refills
for (const [n, id, inp] of [
  ['level 3 super', 'tomor', { su: 1, y: -1 }],
  ['throw', 'khuder', { th: 1 }],
  ['command throw', 'khuder', { sp: 1, y: -1 }],
]) {
  let ok = 1;
  for (const foe of ORDER) {
    const F = stage(id, foe, 0.8, { training: true });
    F.p[0].meter = 300;
    F.p[1].hp = 40;
    const log = play(F, 700, (t) => {
      if (F.p[1].state === 'thrown') F.p[1].hp = Math.min(F.p[1].hp, 40);
      return t === 1 ? inp : t === 0 ? { y: inp.y || 0 } : {};
    });
    if (!log.some((e) => e.type === 'slam') || F.p[1].dead || F.p[1].hp < F.p[1].c.hp || F.phase !== 'fight') ok = 0;
  }
  check(`training: up again after a ${n}`, ok);
}
// nothing pressed in one round acts in the next
{
  const F = stage('tomor', 'nomin', 1.5);
  F.p[1].hp = 1;
  play(F, 300, (t) => (t < 60 ? (t % 9 === 0 ? { hp: 1 } : { x: 1 }) : t % 4 < 2 ? { x: 1 } : {}));
  const ended = F.phase !== 'fight';
  F.startRound();
  const log = play(F, 160);
  check('a dash after the knockout does not carry over', ended && !log.some((e) => e.type === 'dash') && F.p[0].x === -1.35);
}
// a blow soaked up by armour does not leave a combo open
{
  const F = stage('nomin', 'khuder', 0.75);
  const log = play(F, 200, (t) => (t === 6 ? { lp: 1 } : {}), at(2, { sp: 1 })),
    hit = log.find((e) => e.type === 'hit' && e.p.idx === 0);
  check('armour ends the combo', hit && F.p[0].combo === 0 && F.p[0].scale === 1, `${F.p[0].combo} ${F.p[0].scale}`);
}
// one light button is not an endless combo
{
  let top = 0;
  for (const id of ORDER) {
    const F = stage(id, 'tomor', 0.8);
    F.p[1].hp = 1e6;
    play(F, 900, (t) => {
      top = Math.max(top, F.p[0].combo);
      return t % 10 < 3 ? { lp: 1 } : { x: 1 };
    });
  }
  check('light punch alone makes a short combo', top > 1 && top <= 5, top);
}
// a guard gets used to the same blow, for everybody alike, and forgets it when another one comes
{
  const wrong = [];
  for (const id of ORDER)
    for (const other of ['clk', 'lk']) {
      const F = stage(id, 'tomor', 0.8),
        [p, o] = F.p,
        stun = [];
      for (const m of ['clk', 'clk', 'clk', 'clk', other, 'clk']) {
        o.set('idle');
        F.hit(p, Object.assign(o, { ix: 1, iy: -1, stop: 0 }), p.mv(m), 0, 1, 1, false, {
          A: { state: 'attack', move: m, f: 6, air: false },
          D: { state: 'idle', free: true },
        });
        stun.push(o.stun);
      }
      const b = p.mv('clk').bs,
        want = [b, b - 2, b - 4, b - 6, other === 'clk' ? b - 6 : p.mv('lk').bs, other === 'clk' ? b - 6 : b];
      if (stun.some((v, i) => v !== Math.max(6, want[i]))) wrong.push(id + ' ' + stun);
    }
  check('the guard gets used to the same blow, up to six frames', !wrong.length, wrong.join(' | '));
}
// Nomin's falcon strikes once and flies on: no second one until it is gone, and none at all if she is hit in time
{
  const F = stage('nomin', 'tomor', 2.4),
    log = play(
      F,
      260,
      (t) => (t % 6 < 3 ? { y: -1, sp: 1 } : { y: -1 }),
      () => ({ x: 1 }),
    ),
    sent = log.filter((e) => e.type === 'shoot').map((e) => e.t),
    met = log.filter((e) => e.type === 'block').length;
  check('one falcon at a time', sent.length >= 3 && sent.every((t, i) => !i || t - sent[i - 1] >= 60) && met <= sent.length, sent.join());
  const G = stage('nomin', 'tomor', 0.75);
  play(G, 27, at(0, { y: -1, sp: 1 }, 2));
  const up = G.proj.length;
  G.p[0].set('hit', 'hitH');
  G.p[0].stun = 20;
  play(G, 2);
  check('the falcon turns away when she is hit', up === 1 && G.proj.length === 0, `${up} ${G.proj.length}`);
}
// the computer learns: whoever only kicks low is blocked low before the round is half over
{
  const low = [0, 0],
    all = [0, 0];
  for (const id of ORDER)
    for (let s = 1; s <= 3; s++) {
      const F = new Fight(id, 'tomor', fr, { seed: s * 977 }),
        B = new AI(1, F, 0.6);
      let n = 0;
      while (F.phase !== 'ko' && n++ < 1500) {
        F.step([F.phase === 'fight' ? { y: -1, ...(F.t % 10 < 3 ? { lk: 1 } : {}) } : {}, B.next()]);
        for (const e of F.events)
          if (e.p === F.p[0] && (e.type === 'block' || (e.type === 'hit' && e.n === 1))) {
            const i = F.pt < 300 ? 0 : 1;
            all[i]++;
            if (e.type === 'block') low[i]++;
          }
      }
    }
  const share = low.map((v, i) => Math.round((100 * v) / Math.max(1, all[i])));
  check('low kicks over and over are blocked low', share[1] >= 60, `${share[0]}% in the first five seconds, ${share[1]}% after`);
}
// open hands (Erkhem): they take a blow from the hand, the foot or a jump, at any moment of the window, and nothing else
{
  const meets = (foe, b, when, gap = 0.95) => {
      const F = stage('erkhem', foe, gap),
        log = play(F, 150, at(20, { sp: 1 }), at(when, b));
      return { log, F, got: log.some((e) => e.type === 'grab' && e.how === 'catch'), lost: [0, 1].map((i) => F.p[i].hp0 - F.p[i].hp) };
    },
    fd = new Fight('erkhem', 'nomin', fr).p[0].fd.s1;
  // a light punch, one frame later each time
  const touch = [];
  for (let n = -8; n <= 34; n++) touch.push(meets('tomor', { lp: 1 }, 20 + n).got ? 1 : 0);
  const runs = touch.join('').match(/1+/g) || [],
    len = runs[0]?.length || 0;
  check(
    'open hands catch for as long as the frame data says, without a gap',
    runs.length === 1 && Math.abs(len - fd.a) <= 3,
    `${len} of ${fd.a}`,
  );
  const bad = [];
  for (const foe of ORDER)
    for (const b of ['hp', 'hk']) {
      const w = new Fight(foe, 'nomin', fr).p[0].fd[b].s,
        r = meets(foe, { [b]: 1 }, 32 - w, 1.0);
      if (!r.got || r.lost[0] || r.lost[1] < 150 || !r.F.p.every((p) => isFinite(p.x) && p.y === 0)) bad.push(foe + ' ' + b);
    }
  check('heavy punches and kicks of every fighter are caught and thrown', !bad.length, bad.join());
  for (const [n, b, t] of [
    ['a low kick', { y: -1, lk: 1 }, 18],
    ['a sweep', { y: -1, hk: 1 }, 16],
    ['a throw', { th: 1 }, 20],
  ]) {
    const r = meets('tomor', b, t, 0.8);
    check(`${n} beats open hands`, !r.got && r.lost[0] > 0 && !r.lost[1], r.lost.join('/'));
  }
  const far = meets('nomin', { sp: 1 }, 6, 2.6),
    late = meets('tomor', { hk: 1 }, 20 + fd.s + fd.a, 1.0);
  check('an arrow beats open hands', !far.got && far.lost[0] > 0, far.lost.join('/'));
  check('so does waiting until they close', !late.got && late.lost[0] > 0 && !late.lost[1], late.lost.join('/'));
  // every hold of his in the corner, on both sides of the screen: both stay inside and both stand up again
  const out = [];
  for (const side of [-1, 1])
    for (const [n, m] of Object.entries({
      s1: { sp: 1 },
      s3: { sp: 1, y: -1 },
      throw: { th: 1 },
      sup: { su: 1, x: -side },
      sup3: { su: 1, y: -1 },
    })) {
      const F = stage('erkhem', 'mangas', 1.1);
      F.p[0].x = side * 5.3;
      F.p[1].x = side * 4.4;
      F.p[0].meter = 300;
      const log = play(F, 460, at(3, m, 2), n === 's1' ? at(3, { lp: 1 }) : null),
        held = log.some((e) => e.type === 'grab' || e.type === 'cine');
      if (!held || !F.p.every((p) => Math.abs(p.x) <= F.wall + 1e-9 && p.y === 0 && p.free)) out.push(n + side + (held ? '' : ' missed'));
    }
  check('his holds end inside the place, with both on their feet', !out.length, out.join());
}
// Zairan takes strands, khiimori and his own health, and none of the three may run out because of it
{
  const meter = (n) => {
      const F = stage('zairan', 'tomor', 1.2);
      F.p[1].meter = n;
      F.p[1].st = 4;
      play(F, 60, at(3, { sp: 1, y: -1 }));
      return F;
    },
    low = [];
  for (let n = 0; n <= 300; n += 20) {
    const F = meter(n),
      full = Math.floor(n / 100) * 100;
    if (F.p[1].meter < full) low.push(n + '>' + F.p[1].meter.toFixed(0));
  }
  check('khiimori: a third of the bar that is full is never taken', !low.length, low.join());
  const F = stage('zairan', 'tomor', 1.2);
  F.p[1].hp = F.p[0].hp = 1e6;
  let least = 9;
  F.p[1].st = 9;
  play(F, 4000, (t) => {
    least = Math.min(least, F.p[1].st);
    return t % 50 < 3 ? { sp: 1, y: -1 } : { x: 1 };
  });
  check('his cuts leave two strands', least >= 2, least);
  const G = stage('zairan', 'tomor', 3.5);
  G.p[0].hp = 60;
  const paid = play(G, 900, (t) => (t % 60 < 3 ? { sp: 1, y: -1 } : {})).filter((e) => e.type === 'cost');
  check(
    'paying with health never knocks him out',
    G.phase === 'fight' && G.p[0].hp === 1 && paid.length === 3,
    `${G.p[0].hp} after ${paid.length}`,
  );
}
{
  // the hole: seen for at least half a second, can be blocked standing and crouching, can be walked out of, and closes when he is hit
  const hole = (foe, act, hitHim) => {
      const F = stage('zairan', foe, 2.6);
      if (hitHim) {
        F.p[0].x = -0.4;
        F.p[1].x = 0.5;
      }
      const log = play(F, 110, at(3, { sp: 1 }), act),
        placed = log.find((e) => e.type === 'shoot')?.t,
        hit = log.find((e) => e.type === 'hit' && e.o.idx === 1),
        block = log.find((e) => e.type === 'block');
      return { placed, hit: hit?.t, block: block?.t, lost: F.p[1].hp0 - F.p[1].hp };
    },
    bad = [];
  for (const foe of ORDER) {
    const still = hole(foe, null);
    if (!still.hit || still.hit - still.placed < 30) bad.push(foe + ' too soon ' + (still.hit - still.placed));
    for (const y of [0, -1]) {
      const r = hole(foe, (t) => (t > 45 ? { x: 1, y } : {}));
      if (r.hit) bad.push(foe + ' cannot block ' + y);
    }
    for (const x of [1, -1]) {
      const r = hole(foe, (t) => (t > 30 && t < 52 ? { x, dash: t === 31 } : {}));
      if (r.hit) bad.push(foe + ' cannot leave ' + x);
    }
  }
  check('the hole: half a second, blocked high or low, or left by a dash', !bad.length, bad.join());
  const r = hole('tomor', at(24, { lk: 1 }), true);
  check('hit him in time and nothing comes out of it', !(r.lost > 0), r.lost);
}
{
  // through the drum: he comes out where the ground opens, inside the place, and can be hit before he goes and after he comes
  const out = [];
  for (const side of [-1, 1])
    for (const x of [0, 2.5, 4.9]) {
      const F = stage('zairan', 'mangas', 2);
      F.p[0].x = side * (x - 1.2);
      F.p[1].x = side * x;
      let gate = null,
        seen = 0;
      const log = play(F, 90, (t) => {
        const q = F.proj.find((k) => k.kind === 'gate');
        if (q) ((gate = q.x), F.p[0].vis === 0 && seen++);
        return t >= 3 && t < 6 ? { sp: 1, x: side } : {};
      });
      const end = F.p[0];
      if (gate === null || seen < 10 || Math.abs(gate) > F.wall || Math.abs(end.x) > F.wall || end.vis < 1)
        out.push([side, x, gate, seen, end.x.toFixed(2)].join(' '));
      if (!log.some((e) => e.type === 'hit')) out.push('missed ' + side + ' ' + x);
    }
  check('through the drum: the place is shown first, and he stays inside', !out.length, out.join());
}
// the computer does not open every match alike, and an equal seed gives an equal opponent
{
  const open = (seed, opt) => {
    const F = new Fight('tomor', 'nomin', fr, { seed }),
      B = new AI(1, F, 0.55, opt);
    return play(F, 500, null, () => B.next())
      .filter((e) => /swing|jump|dash/.test(e.type) && e.p?.idx === 1)
      .map((e) => e.t + e.type + (e.m || ''))
      .join();
  };
  const n = new Set([3, 4, 5, 6, 7, 8].map((s) => open(s))).size,
    m = new Set([3, 4, 5, 6, 7, 8].map((s) => open(9, { seed: s }))).size;
  check('openings differ from match to match', n >= 5 && m >= 5, `${n} ${m} of 6`);
  check('the same seed gives the same opponent', open(3) === open(3) && open(9, { seed: 4 }) === open(9, { seed: 4 }));
}
// counter and punish (js/punish.js): who is hit in the middle of a blow, who after it
{
  /** the second fighter is at frame f of move m, and the first one's blow lands in this very step */
  const meet = (m, f, w = 'lp', { a = 'tomor', b = 'tomor', side = 1, opt = {}, prep } = {}) => {
      const F = stage(a, b, 0.75 * side, opt),
        [p, o] = F.p;
      p.face = side;
      o.face = -side;
      o.st = p.st = 5;
      if (m) F.start(o, m);
      const fd = m && o.fd[m];
      if (m) o.f = typeof f === 'function' ? f(fd) - 1 : f - 1;
      F.start(p, w);
      p.f = p.fd[w].s - 1;
      prep?.(F, p, o);
      F.freeze = 0;
      F.step([{}, {}]);
      const e = F.events.find((e) => (e.type === 'hit' || e.type === 'grab' || e.type === 'cine') && e.p === p);
      return { F, p, o, e, c: e?.counter, cut: F.events.filter((q) => q.type === 'strand' && q.from === o).reduce((s, q) => s + q.n, 0) };
    },
    start = () => 2,
    swing = (fd) => fd.s + fd.a - 1,
    after = (fd) => fd.s + fd.a;
  const wrong = [];
  for (const b of ORDER)
    for (const m of ['hp', 'hk', 'chk', 's2', 's3', 'sup1']) {
      const opt = { b, prep: (F, p, o) => ((o.inv = 0), (o.hitDone = 9), (o.vis = 1), (o.x = p.x + p.c.w + o.c.w + 0.05)) }; // his own blow has touched nothing
      const c = (f) => ['hp', 'lk'].map((w) => meet(m, f, w, opt)).find((r) => r.e)?.c; // one of the two is at the height where they are
      if (b + m !== 'tselmegs2' && c(start) !== 'counter')
        // she is not there to be hit
        wrong.push(`${b} ${m} start`);
      if (c(swing) !== 'counter') wrong.push(`${b} ${m} middle`);
      if (c(after) !== 'punish') wrong.push(`${b} ${m} after`);
    }
  check('hit in the start or the middle of a blow: counter. After it: punish', !wrong.length, wrong.join());
  const none = meet(null),
    c = meet('hp', start),
    p = meet('hp', after),
    dmg = [none, c, p].map((r) => r.e.dmg),
    stun = [none, c, p].map((r) => r.o.stun),
    stop = [none, c, p].map((r) => [r.p.stop, r.o.stop].join());
  check('damage 1, 1.2, 1.25; stun and stop grow', dmg[1] === Math.round(34 * 1.2) && dmg[2] === Math.round(34 * 1.25) && stun[0] < stun[1] && stun[1] < stun[2], [dmg, stun, stop].join(' / ')); // prettier-ignore
  check(
    'nobody is a frame ahead because of the longer stop',
    [none, c, p].every((r) => r.p.stop === r.o.stop),
  );
  check('a punish cuts a strand, a light counter does not', !none.cut && !c.cut && p.cut === 1 && p.o.st === 4 && p.p.st === 6);
  check('a missed throw is punished', meet('throw', after).c === 'punish');
  check(
    'landing from a blow in the air is punished, landing from a jump is not',
    meet(null, 0, 'lp', { prep: (F, p, o) => (o.set('land'), (o.airAct = 1)) }).c === 'punish' &&
      !meet(null, 0, 'lp', { prep: (F, p, o) => (o.set('land'), (o.airAct = 0)) }).c,
  );
  check(
    'walking and dashing are neither',
    ['walkF', 'crouch', 'dash'].every((s) => !meet(null, 0, 'lp', { prep: (F, p, o) => o.set(s, s === 'dash' ? 'dashF' : s) }).c),
  );
  // holds
  const t = meet('hk', after, 'throw'),
    t0 = meet(null, 0, 'throw'),
    lost = (r) => (play(r.F, 80), r.o.hp0 - r.o.hp);
  check('a throw can punish too', t.c === 'punish' && !t0.c && lost(t) === Math.round(130 * READ.hold) && lost(t0) === 130);
  const cine = meet('hk', after, 'sup3', { prep: (F, p) => (p.meter = 0) });
  check('so can a cinematic super', cine.c === 'punish' && cine.p.state === 'cine');
  // behind the guard nothing is punished
  {
    const F = stage('tomor', 'tomor', 0.75),
      log = play(F, 90, at(3, { hk: 1 }), () => ({ x: 1 }));
    check('blocked: neither', log.some((e) => e.type === 'block') && !log.some((e) => e.counter));
  }
  // only the first blow of a combo; both sides of the screen alike; a trade is neither
  {
    const F = stage('tomor', 'tomor', 0.75);
    F.start(F.p[1], 'hk');
    F.p[1].f = F.p[1].fd.hk.s + F.p[1].fd.hk.a;
    const log = play(F, 90, (t) => (t < 3 ? { lp: 1 } : t > 20 && t < 24 ? { hp: 1 } : {})).filter((e) => e.type === 'hit');
    check('only the first blow of a combo', log.length === 2 && log[0].counter === 'punish' && !log[1].counter && log[1].n === 2);
    const sides = [1, -1].map((side) => {
      const r = meet('hk', after, 'hk', { side });
      return [r.c, r.e.dmg, r.o.stun, r.o.crumple, (r.o.kv * side).toFixed(4), r.cut].join();
    });
    check('both sides of the screen alike', sides[0] === sides[1] && /punish/.test(sides[0]), sides.join(' | '));
    const G = stage('tomor', 'tomor', 0.8),
      both = play(G, 40, at(0, { hp: 1 }), at(0, { hp: 1 })).filter((e) => e.type === 'hit');
    check('a trade is neither', both.length === 2 && both.every((e) => e.trade && !e.counter));
  }
  // from afar: a counter at most
  {
    const F = stage('nomin', 'tomor', 3);
    F.start(F.p[1], 'hk');
    F.p[1].f = 20;
    F.shoot(F.p[0], 'arrow', { x: F.p[1].x - 0.2, y: 1.2, vx: 0.1, m: { dmg: 40, hs: 20, stop: 5, hit: 'H' } });
    const e = play(F, 5).find((e) => e.type === 'hit');
    check('an arrow never punishes', e?.counter === 'counter');
  }
  // armour: a light blow is shrugged off while he comes, and hurts as usual once he has missed
  const come = meet('s2', 5, 'lp', { b: 'khuder' }),
    gone = meet('s2', after, 'lp', { b: 'khuder' });
  check('armour holds while he comes, not after he has missed', come.e.armour && !come.c && !gone.e.armour && gone.c === 'punish' && gone.o.state === 'hit'); // prettier-ignore
  // the knees
  {
    const bad = [];
    for (const b of [...ORDER, 'dolgor']) {
      const r = meet('hp', after, 'hk', { b, prep: (F, p, o) => (o.x = p.x + p.c.w + o.c.w + 0.05) }),
        was = r.o.crumple;
      let n = 0,
        open = 0,
        nan = 0;
      while (r.o.state === 'hit' && n++ < 200) {
        r.F.step([{}, { x: 1 }]);
        if (r.o.state === 'hit' && r.o.hurt()?.some((q) => q[3] > r.o.c.h * 0.8)) open++;
        if (!isFinite(r.o.f) || !fr[b][r.o.clip]) nan++;
      }
      const down = r.o.state;
      play(r.F, 200);
      if (!was || down !== 'ground' || open < 55 || open > 90 || nan || !r.o.free || r.p.combo || r.o.crumple) bad.push([b, was, down, open, nan, r.o.state].join(' ')); // prettier-ignore
    }
    check('a heavy punish: to the knees, open for a second, then down and up again', !bad.length, bad.join(' | '));
    const high = (m, f) => {
      const r = meet(m, f, 'chp');
      let top = 0;
      for (let i = 0; i < 90; i++) (r.F.step([{}, {}]), (top = Math.max(top, r.o.y)));
      return top;
    };
    const a = high(null),
      b = high('hk', after);
    check('a launcher that punishes throws higher', b > a * 1.1 && b < a * 1.35, `${a.toFixed(2)} ${b.toFixed(2)}`);
    const again = meet('hp', after, 'hk');
    // hit on the knees by another heavy blow: an ordinary blow, no second crumple
    play(again.F, 34);
    again.p.x = again.o.x - 0.75;
    again.F.start(again.p, 'hk');
    const hits = play(again.F, 24).filter((e) => e.type === 'hit');
    check('nobody goes down on the knees twice', hits.length === 1 && hits[0].n === 2 && !hits[0].counter && !again.o.crumple && again.o.state === 'hit'); // prettier-ignore
  }
  // every fighter gets a real combo out of it, with buttons
  {
    const thin = [];
    for (const a of ORDER) {
      const F = stage(a, 'tomor', 0.8, { training: true, verdict: 'punish' });
      let top = 0;
      play(F, 240, (t, F) => {
        const [p, o] = F.p;
        top = Math.max(top, p.combo);
        if (t < 3) return { hk: 1 };
        if (p.free && o.crumple) return Math.abs(p.x - o.x) > reachOf(p, 'hp', o).far - 0.1 ? { x: 1 } : t % 4 < 2 ? { hp: 1 } : {};
        return p.move === 'hp' && p.contact && t % 4 < 2 ? { hk: 1 } : p.move === 'hk' && p.contact && p.combo > 2 && t % 4 < 2 ? { y: -1, hp: 1 } : {}; // prettier-ignore
      });
      if (top < 4) thin.push(a + ' ' + top);
    }
    check('from the knees: heavy, heavy, launcher, for everybody', !thin.length, thin.join());
  }
}
// ---- bodies and blows (js/body.js, measured by tools/boxes.mjs)
{
  const NORMAL = ['lp', 'clp', 'lk', 'clk', 'hp', 'hk', 'chp', 'chk'],
    /** a does m at that distance, by its own hand; does it touch? inp: what the other one holds. side: who does it, and from where */
    meets = (a, b, m, d, { inp = {}, who = 0, dir = 1 } = {}) => {
      const F = who ? stage(b, a, d) : stage(a, b, d),
        p = F.p[who],
        o = F.p[1 - who];
      p.x = (-dir * d) / 2;
      o.x = (dir * d) / 2;
      const hold = Array.from({ length: 2 }, (_, i) => (i === who ? {} : inp));
      for (let t = 0; t < 8; t++) F.step(hold);
      p.x = (-dir * d) / 2;
      o.x = (dir * d) / 2;
      F.start(p, m);
      F.freeze = 0;
      for (let t = 0; t < p.fd[m].s + p.fd[m].a + 1; t++) {
        F.step(hold);
        if (F.events.some((e) => e.type === 'hit' && e.p === p)) return true;
      }
      return false;
    },
    step = (p, m) => {
      const v = p.mv(m).adv;
      return v ? (Math.min(v[1], p.fd[m].s + p.fd[m].a) - v[0] + 1) * v[2] : 0; // how far the move itself walks
    },
    pair = (a, b) => stage(a, b, 3).p,
    wrong = [],
    uneven = [],
    under = [];
  let highs = 0;
  for (const a of ORDER)
    for (const b of ORDER)
      for (const m of NORMAL) {
        const [p, o] = pair(a, b),
          r = reachOf(p, m, o),
          near = Math.max(r.far - 0.04, p.c.w + o.c.w - 0.02),
          past = r.far + step(p, m) + 0.04;
        if (!meets(a, b, m, near)) wrong.push(`${a} ${m} ${b} at ${near.toFixed(2)}`);
        if (meets(a, b, m, past)) wrong.push(`${a} ${m} ${b} still at ${past.toFixed(2)}`);
        for (const d of [near, past])
          for (const s of [{ dir: -1 }, { who: 1 }, { who: 1, dir: -1 }])
            if (meets(a, b, m, d, s) !== (d === near)) uneven.push(`${a} ${m} ${b}`);
        if (r.high) {
          highs++;
          if (meets(a, b, m, near, { inp: { y: -1 } })) under.push(`${a} ${m} ${b}`);
        }
      }
  check(
    'every normal touches somebody who stands where the picture reaches, and nobody just beyond',
    !wrong.length,
    wrong.slice(0, 5).join(', '),
  );
  check('the same from the left, from the right and for both players', !uneven.length, uneven.slice(0, 5).join(', '));
  check('whoever crouches is under a high blow', highs > 10 && !under.length, `${highs} blows, ${under.slice(0, 5).join(', ')}`);
  const arrows = ORDER.filter((b) => {
    const F = stage('nomin', b, 2.5);
    return play(F, 90, at(3, { sp: 1 }), () => ({ y: -1 })).some((e) => e.type === 'hit');
  });
  check('and under an arrow, except the Mangas', arrows.join() === 'mangas', arrows.join());
  // the body mirrored, on every frame of every attack
  let off = 0;
  for (const id of ORDER) {
    const [p, o] = pair(id, id);
    p.x = -(o.x = 1.3);
    for (const m of [...NORMAL, 'jp', 'jk', 's1', 's2', 's3', 'sup1', 'sup', 'sup3'])
      for (let f = 1; f < p.fd[m].n; f++) {
        for (const q of [p, o]) Object.assign(q, { state: m[0] === 'j' ? 'jump' : 'attack', move: m, clip: m, f, inv: 0 });
        const [A, B] = [p.hurt(), o.hurt()];
        if (A.length !== B.length || A.some((a, i) => a[0] !== -B[i][1] || a[1] !== -B[i][0] || a[2] !== B[i][2] || a[3] !== B[i][3] || !(a[1] > a[0] && a[3] > a[2]))) off++; // prettier-ignore
      }
  }
  check('a body is the same body in the mirror', !off, off);
  // an arm or a leg that has missed can be hit, further out than the body behind it
  const safe = [];
  for (const b of ORDER)
    for (const m of ['hp', 'hk', 'chk']) {
      const [, o] = pair('tomor', b);
      Object.assign(o, { x: 0, face: 1, state: 'attack', move: m, clip: m, f: o.fd[m].s + o.fd[m].a + 1 });
      const parts = o.hurt(),
        far = (k) => Math.max(...parts.filter((q) => !k || q[4] === k).map((q) => q[1])),
        [, still] = pair('tomor', b);
      Object.assign(still, { x: 0, face: 1 });
      const stand = Math.max(...still.hurt().map((q) => q[1]));
      if (b !== 'salkhi' && far('limb') < stand + 0.05 && far('limb') < far('body') + 0.1)
        safe.push(`${b} ${m} ${far('limb').toFixed(2)}/${stand.toFixed(2)}`);
      if (b === 'salkhi' && far() < 0.6) safe.push(`${b} ${m}`);
    }
  check('a blow that has missed leaves the limb open', safe.length <= 2, safe.join(', '));
  {
    // Tömör kicks at nothing. Nomin stands where her own light punch would not reach his body, and strikes the leg
    const F = stage('nomin', 'tomor', 1.62),
      hit = play(F, 60, at(12, { lp: 1 }), at(0, { hk: 1 })).find((e) => e.type === 'hit' && e.p.idx === 0),
      G = stage('nomin', 'tomor', 1.62),
      idle = play(G, 60, at(12, { lp: 1 })).find((e) => e.type === 'hit');
    check('...in a real fight', hit?.counter === 'punish' && !idle, `${hit?.counter} ${!!idle}`);
  }
  // no blow lands across a gap that anybody can see: the real models, at the furthest distance at which it still hits
  const seen = [];
  const R = {};
  for (const id of ['khuder', 'nomin', 'salkhi', 'erkhem']) R[id] = await rig(id);
  for (const a in R)
    for (const b in R)
      for (const m of NORMAL) {
        const [p, o] = pair(a, b),
          s = p.fd[m].s,
          body = Object.values(R[b].pose('idle', 0));
        let gap = 9;
        for (let f = s; f < s + p.fd[m].a; f++)
          for (const l of Object.values(R[a].pose(m, f)))
            for (const q of body) if (l[2] < q[3] + 0.06 && l[3] > q[2] - 0.06) gap = Math.min(gap, reachOf(p, m, o).far - q[1] - l[1]);
        if (gap > 0.14) seen.push(`${a} ${m} ${b} ${gap.toFixed(2)}`);
      }
  check('no blow lands across a gap', !seen.length, seen.join(', '));
}
{
  // Khüder's hold in the air: whoever is off the ground, never somebody who stands; from both sides; and it can be escaped unless it ends a combo
  const air = ({ foe = 'tomor', gap = 0.95, up = 1, esc = 0, side = 0 } = {}) => {
    const F = side ? new Fight(foe, 'khuder', fr, { seed: 3 }) : new Fight('khuder', foe, fr, { seed: 3 }),
      p = F.p[side],
      o = F.p[1 - side],
      seen = [];
    F.phase = 'fight';
    p.x = (side ? 1 : -1) * (gap / 2);
    o.x = -p.x;
    p.st = o.st = 0;
    let down = 0;
    for (let i = 0; i < 160; i++) {
      const me = { y: i < 4 ? 1 : 0, th: i > 14 && i < 17 ? 1 : 0 },
        he = { y: up && i < 4 ? 1 : 0, th: esc && i >= esc && i < esc + 3 ? 1 : 0 };
      F.step(side ? [he, me] : [me, he]);
      for (const e of F.events) if (/^(grab|slam|tech)$/.test(e.type)) seen.push(e.type + (e.dmg || ''));
      if (p.y < 0 || o.y < 0 || (seen.includes('slam125') && !down && ((down = 1), p.y || o.y))) seen.push('under the ground');
    }
    return seen.join() + '|' + [p.y, o.y].join() + '|' + Math.round(Math.abs(p.x) * 100);
  };
  const all = ORDER.map((foe) => air({ foe }).split('|')[0]);
  check(
    'air grab: catches everybody who jumps, once',
    all.every((q) => q === 'grab,slam125'),
    all.join(' '),
  );
  check('air grab: not somebody who stands', air({ up: 0 }).startsWith('|'), air({ up: 0 }));
  check('air grab: not from far away', air({ gap: 2.6 }).startsWith('|'), air({ gap: 2.6 }));
  check('air grab: the same from both sides', air() === air({ side: 1 }), air() + ' ' + air({ side: 1 }));
  check('air grab: Throw lets go of it', air({ esc: 27 }).startsWith('grab,tech|0,0'), air({ esc: 27 }));
}
process.exit(bad ? 1 : 0);
