// Is the fight fit for online play? 1. the same presses make the same fight; 2. saved, played on with a wrong guess about the other player, taken
// back and played again with what was really pressed, it is still the same; 3. what that costs. Every pair once: node tests/online.mjs
import fs from 'fs';
import { performance } from 'perf_hooks';
import { Fight } from '../js/sim.js';
import { AI } from '../js/ai.js';
import { ORDER } from '../js/data.js';
const fr = JSON.parse(fs.readFileSync(new URL('../assets/frames.json', import.meta.url)));
// a copy of the whole state: plain data is copied, functions and shared tables (c, fd, m, opt) are kept, links between the parts stay links
const KEEP = new Set(['c', 'fd', 'opt', 'm', 'frames', 'think', 'gm']);
function snap(o, seen = new Map()) {
  if (o === null || typeof o !== 'object') return o;
  if (seen.has(o)) return seen.get(o);
  if (o instanceof Map || o instanceof Set) throw Error('map/set');
  const t = Array.isArray(o) ? [] : Object.create(Object.getPrototypeOf(o));
  seen.set(o, t);
  for (const k of Object.keys(o)) t[k] = KEEP.has(k) || typeof o[k] === 'function' ? o[k] : snap(o[k], seen);
  return t;
}
const sum = (F) => {
  const seen = new Set();
  let s = '';
  const w = (o, k) => {
    if (typeof o === 'number') s += k + Math.fround(0) * 0 + o + ';';
    else if (typeof o === 'string' || typeof o === 'boolean') s += k + o + ';';
    else if (o && typeof o === 'object' && !seen.has(o) && !KEEP.has(k) && k !== 'events' && k !== 'id') {
      seen.add(o);
      for (const q of Object.keys(o)) if (q !== 'id') w(o[q], q);
    }
  };
  for (const p of F.p) w(p, 'p');
  w(F.proj, 'proj');
  s += F.phase + F.clock + F.t + '|' + F.seed + F.freeze;
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
  return h;
};
let bad = 0,
  n = 0,
  cost = [],
  scost = [],
  size = 0;
const DELAY = 8;
for (const a of ORDER)
  for (const b of ORDER) {
    const F = new Fight(a, b, fr, { seed: n * 31 + 5 }),
      A = new AI(0, F, 0.8),
      B = new AI(1, F, 0.8);
    const I = [],
      H = [];
    let i = 0;
    while (F.phase !== 'over' && i++ < 5000) {
      const x = [A.next(), B.next()].map((q) => ({ ...q }));
      I.push(x);
      F.step(x);
      H.push(sum(F));
    }
    // 1 again
    const G = new Fight(a, b, fr, { seed: n * 31 + 5 });
    let e1 = -1;
    for (let k = 0; k < I.length; k++) {
      G.step(I[k].map((q) => ({ ...q })));
      if (sum(G) !== H[k]) {
        e1 = k;
        break;
      }
    }
    // 2 rollback: the other one's inputs arrive DELAY frames late, guess = last known
    let S = new Fight(a, b, fr, { seed: n * 31 + 5 }),
      e2 = -1;
    const states = [];
    let cur = S;
    for (let k = 0; k < I.length; k++) {
      // confirmed state at k-DELAY kept in `base`
      if (k === 0) {
        states.push(cur);
      }
      const base = states[0],
        from = Math.max(0, k - DELAY);
      // base is the true state before frame `from`
      if (k % 7 === 0) {
        const t0 = performance.now();
        let P = snap(base);
        const t1 = performance.now();
        for (let j = from; j <= k; j++) {
          const known = I[from - 1]?.[1] || {};
          P.step([{ ...I[j][0] }, { ...known }]);
        }
        cost.push(performance.now() - t1);
        scost.push(t1 - t0);
      }
      if (k >= DELAY) {
        const T = snap(base);
        T.step(I[from].map((q) => ({ ...q })));
        states[0] = T;
        if (sum(T) !== H[from]) {
          e2 = from;
          break;
        }
      }
    }
    if (e1 >= 0 || e2 >= 0) {
      bad++;
      console.log(a, b, 'replay differs at', e1, 'rollback differs at', e2);
    }
    n++;
  }
const q = (l, p) => l.sort((x, y) => x - y)[Math.floor(l.length * p)].toFixed(3);
console.log(
  'fights',
  n,
  'bad',
  bad,
  '| 9 steps again: median',
  q(cost, 0.5),
  'ms, 99%',
  q(cost, 0.99),
  'ms | copy of the state: median',
  q(scost, 0.5),
  '99%',
  q(scost, 0.99),
);

process.exit(bad ? 1 : 0);
