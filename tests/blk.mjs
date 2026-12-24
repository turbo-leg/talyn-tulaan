import fs from 'fs';
import { Fight } from '../js/sim.js';
import { ORDER } from '../js/data.js';
const fr = JSON.parse(fs.readFileSync(new URL('../assets/frames.json', import.meta.url)));
const B = {
  lp: { lp: 1 },
  hp: { hp: 1 },
  lk: { lk: 1 },
  hk: { hk: 1 },
  clk: { y: -1, lk: 1 },
  chk: { y: -1, hk: 1 },
  s1: { sp: 1 },
  s2: { x: 1, sp: 1 },
  s3: { y: -1, sp: 1 },
  sup: { su: 1 },
};
for (const side of [1, -1])
  for (const id of ORDER) {
    const row = [];
    for (const m in B) {
      const res = [];
      for (const [nm, dx, y] of [
        ['standAway', 1, 0],
        ['crouchAway', 1, -1],
        ['toward', -1, 0],
      ]) {
        const F = new Fight(id, 'tomor', fr, {});
        F.phase = 'fight';
        const [p, o] = F.p;
        p.x = -0.5 * side;
        o.x = 0.45 * side;
        p.meter = 100;
        const h = o.hp;
        for (let t = 0; t < 230; t++) {
          const q = B[m],
            i = t === 2 ? { ...q, x: (q.x || 0) * side } : t < 2 ? { y: q.y || 0 } : {};
          F.step([i, { x: t < 2 ? 0 : dx * side, y }]);
        }
        const d = h - o.hp;
        res.push(d);
      }
      row.push(m + ' ' + res.join('/'));
    }
    console.log(side > 0 ? 'R' : 'L', id.padEnd(8), row.join('  '));
  }
