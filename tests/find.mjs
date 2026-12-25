// random search for the longest and most damaging combo of each fighter, against a dummy that blocks the moment it can
// node tests/find.mjs [tries] [fighter|all] [punish]: punish starts every combo in the recovery of a blow that has missed
import fs from 'fs';
import { Fight } from '../js/sim.js';
import { ORDER } from '../js/data.js';
const fr = JSON.parse(fs.readFileSync(new URL('../assets/frames.json', import.meta.url)));
const N = +process.argv[2] || 1500,
  only = process.argv[3] !== 'all' && process.argv[3],
  missed = process.argv[4] === 'punish';
const A = [
  ['lp', { lp: 1 }],
  ['lk', { lk: 1 }],
  ['2lp', { y: -1, lp: 1 }],
  ['2lk', { y: -1, lk: 1 }],
  ['hp', { hp: 1 }],
  ['hk', { hk: 1 }],
  ['2hp', { y: -1, hp: 1 }],
  ['2hk', { y: -1, hk: 1 }],
  ['s1', { sp: 1 }],
  ['s2', { x: 1, sp: 1 }],
  ['s3', { y: -1, sp: 1 }],
  ['wind', { wi: 1 }],
  ['jump', { x: 1, y: 1 }],
  ['walk', { x: 1 }],
  ['sup1', { su: 1 }],
];
export function sim(me, op, choose, { meter = 0, st = 4, corner = 0, max = 900, punish = 0 } = {}) {
  const F = new Fight(me, op, fr, { seed: 3, flee: 0 });
  F.phase = 'fight';
  F.clock = 1e9;
  const [p, o] = F.p;
  p.x = corner ? 3.9 : -0.5;
  o.x = p.x + p.c.w + o.c.w + 0.1;
  p.meter = meter;
  p.st = st;
  o.hp = o.hp0 = 1e6;
  let best = { n: 0, d: 0, log: [] },
    log = [],
    n = 0,
    d = 0,
    cur = null,
    hold = 0,
    started = 0;
  for (let t = 0; t < max; t++) {
    let inp = {};
    const act =
      (p.state === 'attack' && p.contact && p.stop <= 0) ||
      (p.state === 'jump' && p.prejump <= 0 && p.stop <= 0) ||
      p.free ||
      p.state === 'land' ||
      (p.state === 'wind' && p.f >= 2);
    if (hold > 0) {
      hold--;
      inp = cur;
    } else if (act && t % 2 === 0) {
      const c = choose(p, o, F, n);
      if (c) {
        cur = c[1];
        inp = cur;
        hold = c[2] ?? 0;
        log.push(c[0]);
      }
    }
    if (punish && !started) {
      if (o.state !== 'attack') F.start(o, 'hk');
      o.f = o.fd.hk.s + o.fd.hk.a + 1;
    }
    F.step([inp, n ? { x: 1, y: 0 } : {}]);
    for (const e of F.events) {
      if (e.type === 'hit' && e.p === p) {
        n = e.n;
        d += e.dmg;
        started = 1;
        if (n > best.n || (n === best.n && d > best.d)) best = { n, d, log: log.slice() };
      }
      if ((e.type === 'comboEnd' && e.p === p) || (started && e.type === 'block')) return best;
    }
    if (started && p.combo === 0) return best;
    if (!started && t > 60) return best;
  }
  best.inf = 1;
  return best;
}
if (process.argv[1].endsWith('find.mjs'))
  for (const me of ORDER) {
    if (only && me !== only) continue;
    for (const [lab, opt] of [
      ['no wind ', { st: 0 }],
      ['4 strands', { st: 4 }],
      ['9 strands', { st: 9 }],
    ]) {
      let B = { n: 0, d: 0 },
        D = { n: 0, d: 0 };
      let seed = 7;
      const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      let pool = [];
      for (let k = 0; k < N; k++) {
        const base = pool.length && R() < 0.75 ? pool[Math.floor(R() * pool.length)] : null,
          cut = base ? Math.floor(R() * base.log.length) : 0;
        let i = 0;
        const r = sim(
          me,
          'tomor',
          (p, o) => {
            let c;
            if (base && i < cut) {
              c = A.find((a) => a[0] === base.log[i]);
            } else c = A[Math.floor(R() * A.length)];
            i++;
            if (c[0] === 'sup1') return null;
            return c[0] === 'walk' ? [...c, 2 + Math.floor(R() * 4)] : c;
          },
          { ...opt, corner: k % 2, punish: missed },
        );
        pool.push(r);
        pool.sort((a, b) => b.n * 18 + b.d - (a.n * 18 + a.d));
        pool.length = Math.min(pool.length, 24);
        if (r.n > B.n) B = r;
        if (r.d > D.d) D = r;
      }
      console.log(
        me.padEnd(8),
        lab,
        'longest',
        String(B.n).padStart(2),
        'dmg',
        B.d,
        B.inf ? 'INFINITE?' : '',
        ' | most dmg',
        D.d,
        '(' + D.n + ')',
        D.log.filter((x) => x !== 'walk').join(' '),
      );
    }
  }
