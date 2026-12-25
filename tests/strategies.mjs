// How often a player who does one thing over and over beats the computer.
// node tests/strategies.mjs [rounds per pair] [one strategy] [one level]
import fs from 'fs';
import { Fight } from '../js/sim.js';
import { AI } from '../js/ai.js';
import { ORDER } from '../js/data.js';
const fr = JSON.parse(fs.readFileSync(new URL('../assets/frames.json', import.meta.url)));
const N = +process.argv[2] || 4,
  only = process.argv[3] && process.argv[3] !== 'all' ? process.argv[3].split(',') : null;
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
if (process.argv[1].endsWith('strategies.mjs')) run();
function run() {
  let bad = 0;
  const fail = (s) => {
    bad++;
    console.log('FAIL', s);
  };
  for (const [lv, name, hi, lo, hiS, hiP] of LEVELS) {
    console.log(`\n${name} (${lv})`.padEnd(29) + ORDER.map((o) => o.padStart(8)).join('') + '     all');
    let sum = 0,
      n = 0;
    for (const k in S) {
      if (only && !only.some((o) => k.includes(o))) continue;
      let all = 0,
        row = '';
      for (const a of ORDER) {
        let w = 0;
        for (const b of ORDER)
          for (let s = 1; s <= N; s++) {
            const F = new Fight(a, b, fr, { seed: s * 977 }),
              B = new AI(1, F, lv, { seed: s * 733 + 11 });
            let q = s * 7919;
            const r = () => (q = (q * 16807) % 2147483647) / 2147483647;
            let i = 0;
            while (F.phase !== 'over' && i++ < 9000) F.step([F.phase === 'fight' ? S[k](F, F.p[0], F.p[1], r) : {}, B.next()]);
            if (F.winner?.idx === 0) w++;
          }
        const c = Math.round((100 * w) / (N * ORDER.length));
        row += String(c).padStart(8);
        all += c / ORDER.length;
        if (c > hiP && N >= 4) fail(`${name}: ${a} wins ${c}% with "${k}"`);
      }
      console.log(('  ' + k).padEnd(28) + row + all.toFixed(0).padStart(8));
      if (all > hiS) fail(`${name}: "${k}" wins ${all.toFixed(0)}%`);
      sum += all;
      n++;
    }
    const m = sum / n;
    console.log('  average'.padEnd(76) + m.toFixed(0).padStart(8));
    if (!only && (m > hi || m < lo)) fail(`${name}: average ${m.toFixed(0)}%, allowed ${lo} to ${hi}%`);
  }
  process.exit(bad ? 1 : 0);
}
