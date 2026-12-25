import fs from 'fs';
import { Fight } from '../js/sim.js';
import { ORDER, ROUTES } from '../js/data.js';
const fr = JSON.parse(fs.readFileSync(new URL('../assets/frames.json', import.meta.url)));
const I = {
  lp: { lp: 1 },
  lk: { lk: 1 },
  hp: { hp: 1 },
  hk: { hk: 1 },
  '2hp': { y: -1, hp: 1 },
  '2hk': { y: -1, hk: 1 },
  s1: { sp: 1 },
  s2: { x: 1, sp: 1 },
  s3: { y: -1, sp: 1 },
  wind: { wi: 1 },
  jump: { x: 1, y: 1 },
  ap: { hp: 1 },
  ak: { hk: 1 },
  alp: { lp: 1 },
};
// a human: buttons pressed once, held 3 frames, when the last hit has landed
export function route(me, op, seq, { mash = 0 } = {}) {
  const F = new Fight(me, op, fr, { seed: 3 });
  F.phase = 'fight';
  F.clock = 1e9;
  const [p, o] = F.p;
  p.x = -0.5;
  o.x = p.x + p.c.w + o.c.w + 0.1;
  p.st = 9;
  o.hp = o.hp0 = 1e6;
  let i = 0,
    hold = 0,
    cur = {},
    n = 0,
    d = 0,
    mx = 0,
    wait = 0;
  for (let t = 0; t < 900; t++) {
    let inp = {};
    if (hold > 0) {
      hold--;
      inp = cur;
    } else if (i < seq.length) {
      const ready =
        i === 0
          ? p.free
          : (p.state === 'attack' && p.contact) ||
            (p.state === 'jump' && p.prejump <= 0 && (!p.airAct || p.contact)) ||
            (p.state === 'wind' && p.f >= 2);
      if (ready && p.stop <= 0 && ++wait > 1) {
        cur = I[seq[i]];
        inp = cur;
        hold = 3;
        i++;
        wait = 0;
      }
    }
    F.step([inp, n ? { x: 1 } : {}]);
    for (const e of F.events) {
      if (e.type === 'hit' && e.p === p) {
        n = e.n;
        d += e.dmg;
        mx = Math.max(mx, n);
      }
      if (e.type === 'comboEnd' && e.p === p) return { i, mx, d, hits: seq.filter((x) => x !== 'jump' && x !== 'wind').length };
    }
  }
  return { i, mx, d, hits: seq.filter((x) => x !== 'jump' && x !== 'wind').length };
}
for (const r of process.argv[1].endsWith('routes.mjs') ? ROUTES : []) {
  console.log(r.k);
  for (const me of ORDER)
    console.log(
      '  ',
      me.padEnd(8),
      ORDER.filter((o) => o !== me)
        .map((o) => {
          const q = route(me, o, r.alt?.[me] ? [...r.s.slice(0, -1), r.alt[me][1]] : r.s);
          return `${o.slice(0, 4)} ${q.mx}/${q.hits} ${q.d}`;
        })
        .join(' | '),
    );
}
