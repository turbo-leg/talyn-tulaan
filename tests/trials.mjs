// Every combo of the combo practice must be possible: played with real button presses, on time and a few frames late, against every opponent.
import fs from 'fs';
import { Fight } from '../js/sim.js';
import { ORDER } from '../js/data.js';
import { Drill, partner } from '../js/trials.js';
import { COMBOS, GROUP, keyOf } from '../js/combos.js';
import { play } from '../tools/combos.mjs';
const fr = JSON.parse(fs.readFileSync(new URL('../assets/frames.json', import.meta.url)));
let bad = 0;
const fail = (...a) => (bad++, console.log('FAIL', ...a));
for (const me of ORDER) {
  const l = COMBOS[me];
  if (l.length < 5) fail(me, 'has only', l.length, 'combos');
  if (new Set(l.map(keyOf)).size !== l.length) fail(me, 'has the same combo twice');
  if (!l.some((q) => /^sup/.test(q.s.at(-1)))) fail(me, 'needs a combo that ends in a super');
  l.forEach((q, i) => {
    if (!GROUP[q.g]) fail(me, q.n[0], 'belongs to no group');
    if (!q.n[1] || (q.tip && !q.tip[1])) fail(me, q.n[0], 'has no Mongolian words');
    let dmg = 0,
      hits = 0;
    for (const op of ORDER)
      for (const delay of [0, 2, 4]) {
        if (delay === 4 && (op !== partner(me) || !q.tip)) continue; // the widest margin is asked for against the partner that the game uses
        const r = play(me, op, q, delay);
        if (!r.ok) fail(me, i + 1, q.n[0], 'against', op, delay, 'late: step', r.at + 1, r.why);
        dmg = Math.max(dmg, r.dmg);
        hits = Math.max(hits, r.hits);
      }
    const other = play(me, partner(me), q, 1, 1);
    if (!other.ok) fail(me, i + 1, q.n[0], 'from the other side: step', other.at + 1, other.why);
    console.log(
      'ok  ',
      me.padEnd(8),
      String(i + 1).padStart(2),
      q.g.padEnd(8),
      q.n[0].padEnd(28),
      String(q.s.length).padStart(2),
      'steps',
      String(hits).padStart(2),
      'hits',
      String(dmg).padStart(4),
      'damage',
    );
  });
}
// it must also notice when a step is dropped, or when the wrong button is pressed
{
  const late = play('khuder', 'nomin', COMBOS.khuder[0], 40);
  if (late.ok || !late.why) fail('a late button is not noticed');
  const F = new Fight('khuder', 'nomin', fr, { seed: 3, training: true });
  F.phase = 'fight';
  const d = new Drill(F, { s: ['lp', 'hp'] });
  for (let i = 0; i < 60; i++) {
    F.step(d.inputs({ [i < 20 ? 'lp' : 'lk']: i % 20 < 3 && i < 40 ? 1 : 0 }));
    d.after();
  }
  if (d.track.drop?.why !== 'wrong' && d.track.drop?.why !== 'late') fail('a wrong button is not noticed', d.track.drop);
}
console.log(bad ? `${bad} failed` : 'all combos possible');
process.exit(bad ? 1 : 0);
