// How often a player who does one thing over and over beats the computer.
// 1. the players of S, against everybody. 2. every single move of every fighter, repeated, standing still and walking in.
// node tests/strategies.mjs [rounds per pair] [one strategy, "moves", or "clk,lp" for some moves only] [one level]
// Below 4 rounds the moves are only sampled: one round against three of the nine. `node tests/strategies.mjs 12 moves Normal` is the
// real measurement (about three minutes), and it also lists the opponents who are beaten too easily.
import fs from 'fs';
import { Fight } from '../js/sim.js';
import { AI } from '../js/ai.js';
import { IDS as ORDER } from '../js/data.js'; // not the order of the choosing screen: which fights are sampled must not depend on it
import { reachOf } from '../js/body.js';
const fr = JSON.parse(fs.readFileSync(new URL('../assets/frames.json', import.meta.url)));
const N = +process.argv[2] || 4,
  only = process.argv[3] && !/^(all|moves)$/.test(process.argv[3]) ? process.argv[3].split(',') : null;
/** the moves, and how each is pressed */
const MOVES = {
  lp: { lp: 1 },
  lk: { lk: 1 },
  hp: { hp: 1 },
  hk: { hk: 1 },
  clp: { y: -1, lp: 1 },
  clk: { y: -1, lk: 1 },
  chp: { y: -1, hp: 1 },
  chk: { y: -1, hk: 1 },
  s1: { sp: 1 },
  s2: { fwd: 1, sp: 1 },
  s3: { y: -1, sp: 1 },
};
// repeated moves: [most allowed for one move on average, most for one fighter with one move, most for these against one opponent]
const REPEAT = { Easy: [85, 101, 101], Normal: [30, 45, 60], Hard: [15, 20, 50] };
// pressing anything: [least, most] on average
const ANYTHING = { Easy: [70, 100], Normal: [25, 45], Hard: [0, 25] };
// [level, name, most allowed on average, least allowed on average, most allowed for one strategy, most allowed for one fighter with one strategy]
const LEVELS = [
  [0.3, 'Easy', 72, 42, 97, 101],
  [0.6, 'Normal', 38, 0, 62, 90],
  [0.86, 'Hard', 17, 0, 32, 60],
].filter((l) => !process.argv[4] || l[1] === process.argv[4]);
const to = (p, o) => (o.x >= p.x ? 1 : -1),
  gap = (p, o) => Math.abs(o.x - p.x) - p.c.w - o.c.w;
export const S = {
  'special, standing still': (F) => (F.t % 15 < 3 ? { sp: 1 } : {}),
  'jab, walking in': (F, p, o) => (F.t % 10 < 3 ? { lp: 1 } : { x: to(p, o) }),
  'heavy punch, walking in': (F, p, o) => (F.t % 15 < 3 ? { hp: 1 } : { x: to(p, o) }),
  'every button': (F, p, o, r) => ({
    x: to(p, o),
    ...(F.t % 6 < 2 ? { [(p.mash = F.t % 6 ? p.mash : ['lp', 'hp', 'lk', 'hk', 'sp', 'su', 'th', 'wi'][(r() * 8) | 0])]: 1 } : {}),
  }),
  'throw, walking in': (F, p, o) => (gap(p, o) < 0.5 && F.t % 10 < 3 ? { th: 1 } : { x: to(p, o) }),
  sweep: (F, p, o) => (gap(p, o) < 0.75 ? { y: -1, ...(F.t % 10 < 3 ? { hk: 1 } : {}) } : { x: to(p, o) }),
  'jump and kick': (F, p, o) =>
    p.state === 'jump' ? (p.vy < 0 && p.y < 1 ? { hk: 1 } : { x: to(p, o) }) : { x: to(p, o), y: gap(p, o) < 2.2 ? 1 : 0 },
  'forward special': (F, p, o) => ({ x: to(p, o), ...(gap(p, o) < 2 && F.t % 15 < 3 ? { sp: 1 } : {}) }),
  'down special': (F, p, o) => (gap(p, o) < 1 ? { y: -1, ...(F.t % 15 < 3 ? { sp: 1 } : {}) } : { x: to(p, o) }),
};
/** the same button in the same rhythm, three frames down of every `beat`; walk: goes up to the other one first */
export const repeat =
  (m, walk, beat = 10) =>
  (F, p, o) => {
    const { y = 0, fwd, ...b } = MOVES[m];
    if (walk && gap(p, o) > (reachOf(p, m, o)?.far ?? 1 + o.c.w) - p.c.w - o.c.w - 0.1) return { x: to(p, o) };
    return { y, x: fwd ? to(p, o) : 0, ...(F.t % beat < 3 ? b : {}) };
  };
/** one match. Returns true if the player wins */
function match(a, b, lv, s, play) {
  const F = new Fight(a, b, fr, { seed: s * 977 }),
    B = new AI(1, F, lv, { seed: s * 733 + 11 });
  let q = s * 7919,
    i = 0;
  const r = () => (q = (q * 16807) % 2147483647) / 2147483647;
  while (F.phase !== 'over' && i++ < 9000) F.step([F.phase === 'fight' ? play(F, F.p[0], F.p[1], r) : {}, B.next()]);
  return F.winner?.idx === 0;
}
if (process.argv[1].endsWith('strategies.mjs')) run();
function run() {
  let bad = 0;
  const fail = (s) => {
    bad++;
    console.log('FAIL', s);
  };
  const moves = process.argv[3] === 'moves' || only?.every((o) => MOVES[o]);
  for (const [lv, name, hi, lo, hiS, hiP] of moves ? [] : LEVELS) {
    console.log(`\n${name} (${lv})`.padEnd(29) + ORDER.map((o) => o.padStart(8)).join('') + '     all');
    let sum = 0,
      n = 0;
    for (const k in S) {
      if (only && !only.some((o) => k.includes(o))) continue;
      let all = 0,
        row = '';
      for (const a of ORDER) {
        let w = 0;
        for (const b of ORDER) for (let s = 1; s <= N; s++) if (match(a, b, lv, s, S[k])) w++;
        const c = Math.round((100 * w) / (N * ORDER.length));
        row += String(c).padStart(8);
        all += c / ORDER.length;
        if (c > hiP && N >= 4) fail(`${name}: ${a} wins ${c}% with "${k}"`);
      }
      console.log(('  ' + k).padEnd(28) + row + all.toFixed(0).padStart(8));
      if (all > hiS) fail(`${name}: "${k}" wins ${all.toFixed(0)}%`);
      if (k === 'every button') {
        const [min, max] = ANYTHING[name],
          miss = N < 4 ? 5 : 0; // few rounds, less certain
        if (all < min - miss || all > max + miss) fail(`${name}: pressing anything wins ${all.toFixed(0)}%, wanted ${min} to ${max}%`);
      }
      sum += all;
      n++;
    }
    const m = sum / n;
    console.log('  average'.padEnd(76) + m.toFixed(0).padStart(8));
    if (!only && (m > hi || m < lo)) fail(`${name}: average ${m.toFixed(0)}%, allowed ${lo} to ${hi}%`);
  }
  if (!only || moves) for (const l of LEVELS) repeated(l, fail);
  process.exit(bad ? 1 : 0);
}
function repeated([lv, name], fail) {
  const full = N >= 4,
    n = full ? N : 1,
    [hiM, hiF, hiO] = REPEAT[name],
    easy = [];
  console.log(`\n${name}: one move, repeated${full ? '' : ' (sample)'}`.padEnd(37) + ORDER.map((o) => o.padStart(8)).join('') + '     all');
  let turn = 0;
  for (const m in MOVES)
    for (const walk of [0, 1]) {
      if (only && !only.includes(m)) continue;
      const row = ORDER.map((a, i) => {
        let w = 0,
          c = 0;
        // the sample goes round, so that every fighter meets everybody with one move or another
        const foes = full ? ORDER : [0, 3, 6].map((d) => ORDER[(i + turn + d) % ORDER.length]);
        turn++;
        for (const b of foes) {
          let k = 0;
          for (let s = 1; s <= n; s++) if (match(a, b, lv, s + (full ? 0 : turn), repeat(m, walk, (s + turn) % 2 ? 10 : 7))) k++;
          w += k;
          c += n;
          if (n >= 12 && (100 * k) / n > hiO) easy.push(`${a} ${m}${walk ? ' walking' : ''} against ${b} ${Math.round((100 * k) / n)}%`);
        }
        const v = Math.round((100 * w) / c);
        if (full && v > hiF) fail(`${name}: ${a} wins ${v}% with ${m} only${walk ? ', walking in' : ''}`);
        return v;
      });
      const all = row.reduce((x, y) => x + y) / row.length;
      console.log(
        `  ${m}, ${walk ? 'walking in' : 'standing still'}`.padEnd(36) +
          row.map((v) => String(v).padStart(8)).join('') +
          all.toFixed(0).padStart(8),
      );
      if (all > hiM + (full ? 0 : 10)) fail(`${name}: ${m} only${walk ? ', walking in' : ''} wins ${all.toFixed(0)}%`);
    }
  for (const e of easy) console.log('  too easy:', e);
}
