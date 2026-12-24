import fs from 'fs';
import { Fight } from '../js/sim.js';
import { ORDER } from '../js/data.js';
const fr = JSON.parse(fs.readFileSync(new URL('../assets/frames.json', import.meta.url)));
for (const id of ORDER) {
  const out = [];
  for (const [nm, seq] of [
    ['L1', [{ su: 1 }]],
    ['L2', [{ su: 1, x: 1 }]],
    ['L3', [{ su: 1, y: -1 }]],
    ['hp>L1', [{ hp: 1 }, { su: 1 }]],
    ['hp>L3', [{ hp: 1 }, { su: 1, y: -1 }]],
    ['chp>L1', [{ hp: 1, y: -1 }, { su: 1 }]],
    ['L3 blocked', [{ su: 1, y: -1 }], 1],
    ['L1 blocked', [{ su: 1 }], 1],
    ['L3 corner', [{ su: 1, y: -1 }], 0, 4.6],
  ].map((a) => [a[0], a.slice(1)])) {
    const [q, bl, x0] = seq;
    const F = new Fight(id, 'tomor', fr, {});
    F.phase = 'fight';
    const [p, o] = F.p;
    p.x = x0 ?? -0.5;
    o.x = p.x + 0.8;
    p.meter = 300;
    const h = o.hp;
    let i = 0,
      n = 0,
      blk = 0;
    for (let t = 0; t < 420; t++) {
      let z = {};
      if (i < q.length && t > 1 && t % 2 === 0 && (p.free || (p.contact && p.stop <= 0))) z = q[i];
      else if (i < q.length) z = { x: q[i].x || 0, y: q[i].y || 0 };
      F.step([z, { x: bl || n ? 1 : 0 }]);
      for (const e of F.events) {
        if ((e.type === 'swing' || e.type === 'super') && e.p === p) i++;
        if (e.type === 'hit' || e.type === 'cineHit') n = Math.max(n, e.n);
        if (e.type === 'block') blk = 1;
      }
      if (!isFinite(o.x) || Math.abs(o.x) > 5.41 || Math.abs(p.x) > 5.41) throw id + nm + ' pos ' + p.x + ' ' + o.x;
    }
    out.push(
      nm +
        '=' +
        (h - o.hp) +
        (blk ? 'b' : '') +
        '/' +
        n +
        (p.free && o.free ? '' : ' STUCK ' + p.state + o.state) +
        (p.meter < 300 && nm[0] == 'L' ? ' m' + Math.round(p.meter) : ''),
    );
  }
  console.log(id.padEnd(8), out.join('  '));
}
