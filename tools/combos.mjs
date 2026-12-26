// Combos for the combo practice (js/combos.js): plays them with real button presses, on time and late, against everybody.
//   echo "lp hp s2 | corner | punish" | node tools/combos.mjs khuder        damage, hits, and against whom it fails (opponent, frames late, step)
//   node tools/combos.mjs khuder find [mid|corner] [off|counter|punish] [steps] [tries]     looks for new ones, the most damage first
// Steps are those of STEP in js/coach.js. A step that cannot follow at once is a link: it is pressed when the last blow is over.
import fs from 'fs';
import { Fight } from '../js/sim.js';
import { ORDER, CHARS } from '../js/data.js';
import { Drill } from '../js/trials.js';
import { STEP, linked } from '../js/coach.js';
const fr = JSON.parse(fs.readFileSync(new URL('../assets/frames.json', import.meta.url)));
/** one try. c: { s: steps, at, read }. Returns { ok, at: the step it broke on, why, dmg, hits } */
export function play(me, op, c, delay = 0, side = 0) {
  const F = new Fight(me, op, fr, { seed: 3, training: true });
  F.phase = 'fight';
  F.clock = 1e9;
  const d = new Drill(F, Array.isArray(c) ? { s: c } : c, side);
  d.demo(delay);
  let dmg = 0,
    hits = 0;
  for (let i = 0, end = 0; i < 1500 && !d.track.drop && (end < 70 || F.p[0].combo); i++) {
    F.step(d.inputs({}));
    d.after();
    dmg = Math.max(dmg, F.p[0].comboDmg);
    hits = Math.max(hits, F.p[0].combo);
    if (d.track.done) end++;
  }
  return { ok: d.track.done, at: d.track.i, why: d.track.drop?.why, dmg, hits };
}
/** against everybody, 0, 2 and 4 frames late: { dmg, hits, n: how many of the 27 worked, bad } */
export function all(me, c, late = [0, 2, 4]) {
  const bad = [];
  let dmg = 0,
    hits = 0;
  for (const op of ORDER)
    for (const delay of late) {
      const r = play(me, op, c, delay);
      if (r.ok) ((dmg = Math.max(dmg, r.dmg)), (hits = Math.max(hits, r.hits)));
      else bad.push(`${op}+${delay}@${r.at + 1}`);
    }
  return { dmg, hits, n: ORDER.length * late.length - bad.length, bad };
}
if (process.argv[1]?.endsWith('combos.mjs') && !process.argv[1].includes('tests')) {
  const [, , me, how, at = 'mid', read = 'off', steps = 9, tries = 60000] = process.argv;
  if (how !== 'find') {
    for (const l of fs
      .readFileSync(0, 'utf8')
      .split('\n')
      .filter((q) => q.trim())) {
      const [s, a, r] = l.split('|').map((q) => q.trim()),
        v = all(me, { s: s.split(' '), at: a === 'corner' ? a : undefined, read: /^(counter|punish)$/.test(r) ? r : undefined });
      console.log(
        s.padEnd(62),
        (a || 'mid').padEnd(7),
        (r || '').padEnd(8),
        String(v.dmg).padStart(4),
        String(v.hits).padStart(3),
        v.n === 27 ? 'all' : `${v.n}/27 ${v.bad.slice(0, 6).join(' ')}`,
      );
    }
  } else {
    let seed = 11;
    const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff,
      pick = (l) => l[Math.floor(rnd() * l.length)],
      ground = ['lp', 'lk', '2lp', '2lk', 'hp', 'hk', '2hp', '2hk', 's1', 's2', 's3', 'sup1', 'sup', 'sup3', 'wind', 'jump'],
      air = ['ap', 'ap', 'ak', ...(CHARS[me].moves.ag ? ['ag'] : []), 'wind'],
      op = me === 'nomin' ? 'tomor' : 'nomin',
      seen = new Map(),
      good = [];
    let pool = [[]];
    for (let i = 0; i < +tries; i++) {
      const base = pick(pool),
        up = base.length && /^(jump|ap)$/.test(base.at(-1)),
        s = [...base, pick(up ? air : base.length ? ground : ground.filter((q) => !/^(wind|jump|sup)/.test(q)))];
      if (
        s.length > +steps ||
        (s.at(-1) === 'jump' && base.at(-1) !== '2hp') ||
        s.filter((q) => q === 'wind').length > 2 ||
        s.filter((q) => /^sup/.test(q)).length > 1
      )
        continue;
      const k = s.join(' ');
      if (seen.has(k)) continue;
      const c = { s, at: at === 'corner' ? at : undefined, read: read === 'off' ? undefined : read },
        r = play(me, op, c, 2);
      seen.set(k, r.ok ? r.dmg : 0);
      if (!r.ok) continue;
      pool.push(s);
      if (pool.length > 900) pool = pool.sort((x, y) => (seen.get(y.join(' ')) || 0) - (seen.get(x.join(' ')) || 0)).slice(0, 450);
      good.push([r.dmg, k, c]);
    }
    good.sort((x, y) => y[0] - x[0]);
    let n = 0;
    for (const [, k, c] of good.slice(0, 260)) {
      const v = all(me, c);
      if (v.n < 25) continue;
      console.log(String(v.dmg).padStart(4), String(v.hits).padStart(3), `${v.n}/27`, k, s(k));
      if (++n >= 30) break;
    }
  }
}
function s(k) {
  const l = k.split(' ');
  return l.some((q, i) => i && linked(l[i - 1], q)) ? '  (link)' : '';
}
