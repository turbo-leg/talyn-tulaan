// Which moves can be punished after they were blocked, and by how much. Everything is played with buttons at the distance of a real blow.
// node tests/punish.mjs [full]: a table of all nine fighters, and the rules that must hold. full: also who can do it and with what
import fs from 'fs';
import { Fight } from '../js/sim.js';
import { ORDER, CHARS } from '../js/data.js';
import { AI } from '../js/ai.js';
import { reachOf } from '../js/body.js';
const fr = JSON.parse(fs.readFileSync(new URL('../assets/frames.json', import.meta.url)));
const PRESS = {
    lp: { lp: 1 },
    clp: { y: -1, lp: 1 },
    lk: { lk: 1 },
    clk: { y: -1, lk: 1 },
    hp: { hp: 1 },
    hk: { hk: 1 },
    chp: { y: -1, hp: 1 },
    chk: { y: -1, hk: 1 },
    s1: { sp: 1 },
    s2: { fwd: 1, sp: 1 },
    s3: { y: -1, sp: 1 },
    sup1: { su: 1 },
    sup: { fwd: 1, su: 1 },
    sup3: { y: -1, su: 1 },
    throw: { th: 1 },
  },
  MOVES = ['lp', 'clp', 'lk', 'clk', 'hp', 'hk', 'chp', 'chk', 's1', 's2', 's3', 'sup1', 'sup', 'sup3'],
  LIGHT = ['lp', 'clp', 'lk', 'clk'],
  ANSWER = ['lp', 'lk', 'clk', 'throw', 'hp', 'hk', 'chp', 'chk', 's1', 's2', 's3', 'sup1'];
/** special moves that are swung with everything one has: up into the air, or a long way forward */
const BIG = {
  khuder: ['s2'],
  nomin: ['s2'],
  tomor: ['s2', 's1', 's3'],
  tselmeg: ['s2'],
  salkhi: ['s2', 's3'],
  suren: ['s2', 's3'],
  erkhem: ['s2', 's3'],
  zairan: ['s3'],
  mangas: ['s2', 's3'],
};
/** a does m, b blocks it. answer: the button b presses the moment the guard comes down, `walk` frames later */
function blocked(a, b, m, answer, walk = 0, all = 0, wall = 0) {
  const F = new Fight(a, b, fr, { seed: 3 }),
    [p, o] = F.p,
    v = p.mv(m),
    { fwd, ...btn } = PRESS[m],
    low = v.low ? -1 : 0;
  F.phase = 'fight';
  F.clock = 1e9;
  p.meter = o.meter = 300;
  o.hp = o.hp0 = 1e6;
  const far = Math.max(p.c.w + o.c.w + 0.2, (reachOf(p, m, o)?.near ?? 0) + 0.1); // a hand's breadth between them, or as far as a long weapon needs
  o.x = wall ? F.wall : far / 2;
  p.x = o.x - far;
  let last = -1,
    ready = -1,
    me = -1,
    hits = 0,
    got = null;
  for (let t = 0; t < 420; t++) {
    const away = o.x >= p.x ? 1 : -1,
      free = last >= 0 && hits >= all && o.free && o.state !== 'guard' && t > last + 1;
    if (ready < 0 && free) ready = t;
    let i = { x: away, y: low };
    if (answer && ready >= 0) {
      const n = t - ready;
      i = n < walk ? { x: -away } : n < walk + 3 ? { ...PRESS[answer], x: PRESS[answer].fwd ? -away : 0 } : {};
    }
    F.step([t < 3 ? { ...btn, x: fwd ? 1 : 0 } : {}, i]);
    for (const e of F.events) {
      if (e.type === 'block' && e.o === o) ((last = t), (ready = -1), hits++);
      if (e.type === 'hit' && e.o === o) return { opened: 1 };
      if ((e.type === 'hit' || e.type === 'grab' || e.type === 'cine') && e.p === o) got ??= e.counter || 'hit';
    }
    if (me < 0 && t > 3 && p.free) me = t;
    if (got || (!answer && t > 260)) break;
    if (answer && ready >= 0 && t > ready + walk + 60) break;
    if (answer && me >= 0 && t > me + 40) break;
  }
  return { hits, adv: hits ? ready - me : null, got };
}
const bad = [],
  full = process.argv[2] === 'full';
console.log('Frames ahead (+) or behind (-) after a block, 20 cm apart, against the same nine opponents.');
console.log('A star: at least one button of every opponent punishes it from there. A number in brackets: so many of the nine can.');
console.log('fighter '.padEnd(9) + MOVES.map((m) => m.padStart(9)).join(''));
for (const wall of [0, 1])
  for (const a of ORDER) {
    if (wall && a === ORDER[0]) console.log('The same with the one who blocks in the corner.');
    let row = a.padEnd(9);
    const why = [];
    for (const m of MOVES) {
      const v = CHARS[a].moves[m] || {};
      let least = 99,
        most = -99,
        who = 0,
        n = 0;
      for (const b of ORDER) {
        const r = blocked(a, b, m, null, 0, 0, wall);
        if (r.adv === null || r.opened) continue;
        n++;
        least = Math.min(least, r.adv);
        most = Math.max(most, r.adv);
        let with_ = null;
        if (r.adv < 0)
          for (const k of ANSWER) {
            for (const w of [0, 4, 8, 12, 16])
              if (w < -r.adv - 3 && !with_ && blocked(a, b, m, k, w, r.hits, wall).got === 'punish') with_ = k + (w ? '+' + w : '');
            if (with_) break;
          }
        if (with_) who++;
        why.push(`${m}>${b}: ${r.adv} ${with_ || '-'}`);
      }
      const all = n && who === n;
      row += (!n ? (v.grab || v.catch ? 'hold' : '-') : (most > 0 ? '+' : '') + most + (all ? '*' : who ? `(${who})` : '')).padStart(9);
      const at = wall ? ' in the corner' : '';
      if (LIGHT.includes(m) && who) bad.push(`${a} ${m}: a light blow is punished on block by ${who}${at}`);
      const must = m === 'chp' || m === 'chk' || /^sup/.test(m) || BIG[a].includes(m);
      if (must && n && !all) bad.push(`${a} ${m}: only ${who} of ${n} can punish it on block (${most})${at}`);
      if (must && !n && !v.grab && !v.catch && !v.hold) bad.push(`${a} ${m}: nobody could block it here`);
    }
    console.log(row);
    if (full) console.log(why.map((x) => '     ' + x).join('\n'));
  }
// the computer: of the launchers, sweeps and forward specials that it has blocked, how many does it answer with a punish?
const rate = [0.3, 0.6, 0.86].map((lv) => {
  let met = 0,
    won = 0;
  ORDER.forEach((a, i) => {
    for (let s = 1; s <= 5; s++) {
      const F = new Fight(a, ORDER[(i + s) % 9], fr, { seed: s * 977 }),
        B = new AI(1, F, lv, { seed: s * 77 }),
        [p, o] = F.p;
      F.p.forEach((q) => (q.hp = q.hp0 = 1e5));
      F.clock = 1e9;
      let wait = 0,
        n = 0,
        open = 0;
      for (let t = 0; t < 2400; t++) {
        const gap = Math.abs(p.x - o.x) - p.c.w - o.c.w;
        if (F.phase === 'fight' && gap < 0.8 && p.free && ++wait > 70) {
          wait = 0;
          F.start(p, ['chp', 'chk', 's2'][++n % 3]);
        }
        F.step([F.phase === 'fight' ? { x: gap > 0.7 ? p.face : -p.face } : {}, B.next()]);
        for (const e of F.events) {
          if (e.type === 'block' && e.o === o && /^(chp|chk|s2)$/.test(p.move || '') && !open) ((open = 1), met++);
          if (open && e.p === o && e.counter === 'punish') ((open = 0), won++);
        }
        if (p.free) open = 0;
      }
    }
  });
  return Math.round((100 * won) / met);
});
console.log(`the computer punishes ${rate[0]}% of the unsafe moves it has blocked on Easy, ${rate[1]}% on Normal, ${rate[2]}% on Hard`);
// many of them are blocked at the very end of their reach, where nobody can answer
if (rate[0] > 25 || rate[1] <= rate[0] || rate[2] < 1.7 * rate[0] || rate[2] < 33) bad.push('the computer: seldom on Easy, often on Hard');
for (const b of bad) console.log('FAIL', b);
if (!bad.length) console.log('ok   launchers, sweeps, big specials and supers can be punished after a block; light blows cannot');
process.exit(bad.length ? 1 : 0);
