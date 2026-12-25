// Rules that must never break. Each check prints ok or FAIL; the exit code says whether all passed.
import fs from 'fs';
import { Fight } from '../js/sim.js';
import { AI } from '../js/ai.js';
import { ORDER } from '../js/data.js';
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
  check('light punch alone makes a short combo', top > 1 && top <= 7, top);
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
process.exit(bad ? 1 : 0);
