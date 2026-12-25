// Every lesson of "Learn to fight" can be finished with real button presses, and every likely mistake gets a hint.
import fs from 'fs';
import { Fight } from '../js/sim.js';
import { LESSONS, LINES, Lesson, YOU, FOE, FRIENDLY, friend } from '../js/tutorial.js';
import { pupil } from './pupil.mjs';
import { allLines } from '../js/story.js';
const fr = JSON.parse(fs.readFileSync(new URL('../assets/frames.json', import.meta.url)));
let bad = 0;
const check = (name, ok, note = '') => {
  if (!ok) bad++;
  console.log(ok ? 'ok  ' : 'FAIL', name, note);
};
const run = (i, make, max = 60 * 60) => {
  const F = new Fight(YOU, FOE, fr, { seed: 5, free: 1 });
  F.phase = 'fight';
  const l = new Lesson(F, i),
    who = make(LESSONS[i]),
    hints = new Set();
  let t = 0;
  while (!l.done && t++ < max) {
    F.step(l.inputs(who(l) || {}));
    l.after();
    if (l.hint) hints.add(l.hint[0]);
  }
  return { ok: l.done, t, hints: [...hints], c: l.c, l };
};
let total = 0;
LESSONS.forEach((q, i) => {
  if (q.real) return;
  const r = run(i, pupil);
  total += r.t;
  check(`lesson ${i + 1} ${q.t[0]}`, r.ok, `${(r.t / 60).toFixed(1)} s ${r.ok ? '' : r.c + ' ' + r.hints}`);
  const idle = run(i, () => () => ({}), 60 * 20);
  check(`  doing nothing gets a hint`, !idle.ok && idle.hints.length > 0, idle.hints[0]);
  const mash = run(
    i,
    () => {
      let n = 0;
      return () => (n++ % 14 < 3 ? { [['lp', 'hp', 'lk', 'hk', 'th', 'wi', 'sp'][((n / 14) | 0) % 7]]: 1 } : {});
    },
    60 * 40,
  );
  console.log(
    `      pressing everything: ${mash.ok ? 'done after ' + (mash.t / 60).toFixed(0) + ' s' : 'not done, hints ' + mash.hints.length}`,
  );
});
console.log(`      a pupil who makes no mistakes needs ${(total / 60).toFixed(0)} s of fighting`);
// typical mistakes
const say = (i, who, word) => {
  const r = run(i, who, 60 * 25);
  check(
    `lesson ${i + 1}, a mistake is explained: ${word}`,
    r.hints.some((h) => h.includes(word)),
    r.hints.join(' | '),
  );
};
say(2, () => (l) => (l.g === 0 ? { x: -l.F.p[0].face } : { x: -l.F.p[0].face }), 'That one was low');
say(2, () => (l) => ({ x: -l.F.p[0].face, y: l.g ? -1 : 0 }), 'Blows from the air');
say(3, () => { let n = 0; return (l) => (l.g ? {} : n++ % 40 < 3 ? { th: 1 } : { x: 1 }); }, 'turn orange'); // prettier-ignore
say(5, () => { let n = 0; return () => (n++ % 90 < 3 ? { lp: 1 } : {}); }, 'Too late'); // prettier-ignore
say(9, () => { let n = 0; return () => (n++ % 200 === 60 ? { wi: 1 } : {}); }, 'Too early'); // prettier-ignore
say(12, () => (l) => ({ x: -l.F.p[0].face }), 'Too late');
say(12, () => { let n = 0; return (l) => (Math.abs(l.F.p[0].x - l.F.p[1].x) > 1.1 ? { x: 1 } : n++ % 30 < 3 ? { lk: 1 } : {}); }, 'Too early'); // prettier-ignore
say(10, () => (l) => ({ x: -l.F.p[0].face }), 'do not block');
// the friendly fight is friendly: somebody who walks up and presses single, slow buttons wins most of the time
for (const [name, b] of [
  ['one slow button', () => ({ lp: 1 })],
  ['slow, mixed buttons', (n) => ({ [['lp', 'hp', 'lk', 'hk', 'sp', 'th'][(n * 7) % 6]]: 1 })],
]) {
  let won = 0;
  const N = 40;
  for (let k = 0; k < N; k++) {
    const F = new Fight(YOU, FOE, fr, { ...FRIENDLY, seed: 5 + k * 13 }),
      she = friend(F),
      [p, o] = F.p;
    for (let t = 0; F.phase !== 'over' && t < 9000; t++) {
      const i = F.phase !== 'fight' ? {} : Math.abs(p.x - o.x) > 1.15 ? { x: p.face } : t % 40 < 3 ? b((t / 40) | 0) : {};
      F.step([i, she.next()]);
    }
    won += p.wins;
  }
  check(`friendly fight, ${name}: wins at least 7 of 10`, won >= N * 0.7, `${won}/${N}`);
}
// the lines can be recorded
const all = allLines(),
  ids = new Set(all.map((x) => x.id));
check(
  'spoken lines are in the recording list',
  LINES.every((_, i) => ids.has('learn_' + (i + 1))),
);
check('no line is too long', LINES.length <= 16 && LINES.every((x) => x[0].length < 120));
check('every id is used once', ids.size === all.length, all.length - ids.size);
process.exit(bad ? 1 : 0);
