// Every combo trial must be possible: played with real button presses, on time and a few frames late, against every opponent.
import fs from 'fs';
import { Fight } from '../js/sim.js';
import { ORDER } from '../js/data.js';
import { TRIALS, Drill, partner } from '../js/trials.js';
const fr = JSON.parse(fs.readFileSync(new URL('../assets/frames.json', import.meta.url)));
let bad = 0;
const fail = (...a) => (bad++, console.log('FAIL', ...a));
export function play(me, op, steps, delay) {
  const F = new Fight(me, op, fr, { seed: 3, training: true });
  F.phase = 'fight';
  const d = new Drill(F, steps);
  d.demo(delay);
  let dmg = 0;
  for (let i = 0; i < 900 && !d.track.done && !d.track.drop; i++) {
    F.step(d.inputs({}));
    d.after();
    dmg = F.p[0].comboDmg;
  }
  return { ok: d.track.done, at: d.track.i, why: d.track.drop?.why, dmg };
}
for (const me of ORDER) {
  const l = TRIALS[me];
  if (l.length < 5 || l.length > 6) fail(me, 'has', l.length, 'trials');
  if (l.filter((q) => q.s.some((s) => /^s\d/.test(s))).length < 2) fail(me, 'needs two trials with specials');
  if (!l.some((q) => /^sup/.test(q.s.at(-1)))) fail(me, 'needs a trial that ends in a super');
  l.forEach((q, i) => {
    let dmg = 0;
    for (const op of ORDER)
      for (const delay of [0, 2, 4]) {
        // the widest margin is asked for against the partner that the game uses, and the last trial may be sharper
        if (delay === 4 && (op !== partner(me) || i === l.length - 1)) continue;
        const r = play(me, op, q.s, delay);
        if (!r.ok) fail(me, i + 1, q.n[0], 'against', op, delay, 'late: step', r.at + 1, r.why);
        dmg = Math.max(dmg, r.dmg);
      }
    console.log('ok  ', me.padEnd(8), i + 1, q.n[0].padEnd(24), String(q.s.length).padStart(2), 'steps', String(dmg).padStart(4), 'damage');
  });
}
// a trial must also notice when a step is dropped, or when the wrong button is pressed
{
  const late = play('khuder', 'nomin', TRIALS.khuder[0].s, 40);
  if (late.ok || !late.why) fail('a late button is not noticed');
  const F = new Fight('khuder', 'nomin', fr, { seed: 3, training: true });
  F.phase = 'fight';
  const d = new Drill(F, ['lp', 'hp']);
  for (let i = 0; i < 60; i++) {
    F.step(d.inputs({ [i < 20 ? 'lp' : 'lk']: i % 20 < 3 && i < 40 ? 1 : 0 }));
    d.after();
  }
  if (d.track.drop?.why !== 'wrong' && d.track.drop?.why !== 'late') fail('a wrong button is not noticed', d.track.drop);
}
console.log(bad ? `${bad} failed` : 'all trials possible');
process.exit(bad ? 1 : 0);
