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
process.exit(bad ? 1 : 0);
