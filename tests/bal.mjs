import fs from 'fs';
import { Fight } from '../js/sim.js';
import { AI } from '../js/ai.js';
import { ORDER, CHARS } from '../js/data.js';
const fr = JSON.parse(fs.readFileSync(new URL('../assets/frames.json', import.meta.url)));
// node tests/bal.mjs [rounds per pair] [1: list what hits] [level]
const N = +process.argv[2] || 24,
  LV = +process.argv[4] || 0.6;
const W = {},
  len = [];
let maxc = 0,
  maxd = 0,
  to = 0,
  stuck = 0,
  use = {};
for (const a of ORDER)
  for (const b of ORDER) {
    let w = 0;
    for (let s = 1; s <= N; s++) {
      const F = new Fight(a, b, fr, { seed: s * 977 });
      const A = new AI(0, F, LV),
        B = new AI(1, F, LV);
      A.seed = s * 131 + 7;
      B.seed = s * 733 + 11;
      let n = 0;
      while (F.phase !== 'over' && n < 9000) {
        F.step([A.next(), B.next()]);
        n++;
        for (const e of F.events) {
          if (e.type === 'comboEnd') {
            maxc = Math.max(maxc, e.n);
            if (e.dmg > maxd) {
              maxd = e.dmg;
            }
          }
          if (e.type === 'time') to++;
          if (e.type === 'hit') {
            const k = e.p.id + ':' + (e.p.move || 'proj');
            use[k] = (use[k] || 0) + 1;
          }
          if (e.type === 'slam') {
            const k = e.p.id + (e.big ? ':s3' : ':throw');
            use[k] = (use[k] || 0) + 1;
          }
        }
        for (const p of F.p) if (!isFinite(p.x) || !isFinite(p.hp)) throw 'nan ' + a + b;
      }
      if (n >= 9000) stuck++;
      len.push(n / 60);
      if (F.winner?.idx === 0) w++;
    }
    W[a] ??= {};
    W[a][b] = Math.round((100 * w) / N);
  }
console.table(W);
for (const c of ORDER) {
  let t = 0,
    k = 0;
  for (const d of ORDER)
    if (d !== c) {
      t += W[c][d] + 100 - W[d][c];
      k += 2;
    }
  console.log(c, 'win%', (t / k).toFixed(0));
}
len.sort((a, b) => a - b);
console.log(
  'round s median',
  len[len.length >> 1].toFixed(0),
  'p10',
  len[(len.length * 0.1) | 0].toFixed(0),
  'p90',
  len[(len.length * 0.9) | 0].toFixed(0),
  'timeouts',
  to,
  'stuck',
  stuck,
  'max combo',
  maxc,
  'max combo dmg',
  maxd,
);
if (+process.argv[3])
  console.log(
    Object.entries(use)
      .sort()
      .map(([k, v]) => k + '=' + v)
      .join('  '),
  );
