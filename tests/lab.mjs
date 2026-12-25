// The practice room without a picture: places, reactions, guard, throws, recordings, saved moments, bars and the punish drill.
import fs from 'fs';
import { Fight } from '../js/sim.js';
import { AI } from '../js/ai.js';
import { ORDER } from '../js/data.js';
import { Lab, OPT, PRESET, ACT, fresh, clean, unsafe } from '../js/lab.js';
const fr = JSON.parse(fs.readFileSync(new URL('../assets/frames.json', import.meta.url)));
let bad = 0;
const ok = (n, v, x = '') => {
  if (!v) bad++;
  console.log(v ? 'ok  ' : 'FAIL', n, v ? '' : JSON.stringify(x));
};
const room = (a = 'khuder', b = 'nomin', set = {}, o = {}) => {
  const F = new Fight(a, b, fr, { training: 1, seed: 5 });
  F.phase = 'fight';
  F.pt = 0;
  return new Lab(F, { ...fresh(), ...set }, { ai: (f, l) => new AI(1, f, [0.28, 0.55, 0.86][l]), ...o });
};
const go = (lab, n, me = () => ({}), see) => {
  for (let i = 0; i < n; i++) {
    lab.F.step(lab.inputs(me(i, lab.F) || {}));
    lab.after();
    see?.(i, lab.F);
  }
};

// ---- places
{
  const wrong = [];
  for (const a of ORDER)
    for (const b of ORDER)
      for (const spot of OPT.spot)
        for (const dist of OPT.dist) {
          const l = room(a, b, { spot, dist }),
            [p, o] = l.F.p,
            x = [p.x, o.x];
          go(l, 20);
          const W = l.F.wall,
            near = { L: o.x === -W, R: o.x === W, Lin: p.x === -W, Rin: p.x === W }[spot] ?? true;
          if (
            !near ||
            Math.abs(p.x - x[0]) + Math.abs(o.x - x[1]) > 0.02 ||
            p.face !== Math.sign(o.x - p.x) ||
            Math.abs(p.x) > W ||
            Math.abs(o.x) > W
          )
            wrong.push([a, b, spot, dist, p.x, o.x]);
        }
  ok('six places, three distances, all pairs: in the corner, face to face, nobody pushed', !wrong.length, wrong.slice(0, 3));
}
// ---- guard after the first hit: a true combo stays, a late blow is blocked
{
  const run = (gap) => {
    const l = room('khuder', 'nomin', { guard: 'after', dist: 'near' }),
      seen = [];
    go(
      l,
      110,
      (i) => (i === 5 ? { lp: 1 } : i === gap ? { hp: 1 } : {}),
      (i, F) => F.events.forEach((e) => /^(hit|block)$/.test(e.type) && seen.push(e.type)),
    );
    return seen.join();
  };
  ok('after the first hit: the chain hits', run(13) === 'hit,hit', run(13));
  ok('after the first hit: a blow that comes too late is blocked', run(45) === 'hit,block', run(45));
}
// ---- low and high
{
  const l = room('nomin', 'khuder', { guard: 'all', dist: 'near' }),
    seen = [];
  go(
    l,
    400,
    (i) => ({ 5: { y: -1, lk: 1 }, 80: { y: -1, hk: 1 }, 160: { x: 1, y: 1 }, 186: { hk: 1 }, 260: { hp: 1 } })[i],
    (i, F) => F.events.forEach((e) => /^(hit|block)$/.test(e.type) && seen.push(e.type)),
  );
  ok('blocks low, high and from above', seen.length >= 3 && seen.every((q) => q === 'block'), seen);
}
// ---- reactions
for (const act of Object.keys(ACT).filter((k) => !/^(none|rec|wind)$/.test(k))) {
  const l = room('khuder', 'tomor', { guard: 'all', dist: 'near', block: [act] });
  let free = -1,
    did = -1,
    what = null;
  go(
    l,
    120,
    (i) => (i === 5 ? { hp: 1 } : {}),
    (i, F) => {
      const p = F.p[1];
      if (free < 0 && i > 20 && p.free && p.state !== 'guard') free = i;
      if (did < 0 && i > 20 && /^(attack|jump|dash)$/.test(p.state)) ((did = i), (what = p.move || p.state));
    },
  );
  ok(`after a block: ${act}`, did >= 0 && did - free <= 2, { free, did, what });
}
{
  const l = room('khuder', 'tomor', { guard: 'all', dist: 'near', block: ['wind'] });
  let w = 0;
  go(
    l,
    60,
    (i) => (i === 5 ? { hp: 1 } : {}),
    (i, F) => (w ||= F.events.some((e) => e.type === 'gust' && e.p === F.p[1])),
  );
  ok('while blocking: the wind', w);
  const k = room('khuder', 'tomor', { wake: ['chp'], dist: 'near' }),
    seen = [];
  go(
    k,
    200,
    (i) => (i === 5 ? { y: -1, hk: 1 } : {}),
    (i, F) => F.p[1].state === 'attack' && !seen.includes(F.p[1].move) && seen.push(F.p[1].move),
  );
  ok('on getting up: an uppercut', seen[0] === 'chp', seen);
  const h = room('khuder', 'tomor', { hit: ['lp'], dist: 'near' }),
    s2 = [];
  go(
    h,
    80,
    (i) => (i === 5 ? { lp: 1 } : {}),
    (i, F) => F.p[1].move && s2.push(F.p[1].move),
  );
  ok('after being hit: a jab', s2[0] === 'lp', s2);
}
// ---- throws
for (const [tech, want] of [
  ['on', true],
  ['off', false],
])
  for (const a of ['khuder', 'suren', 'erkhem']) {
    const l = room(a, 'tomor', { tech, dist: 'near' });
    let got = false,
      held = false;
    go(
      l,
      60,
      (i) => (i === 5 ? { th: 1 } : {}),
      (i, F) => F.events.forEach((e) => ((got ||= e.type === 'tech'), (held ||= e.type === 'grab'))),
    );
    ok(`throw escape ${tech} against ${a}`, held && got === want, { held, got });
  }
// ---- counter and punish on demand
for (const read of ['counter', 'punish', 'off']) {
  const l = room('khuder', 'nomin', { read, dist: 'near' });
  let v = 'none';
  go(
    l,
    30,
    (i) => (i === 5 ? { lp: 1 } : {}),
    (i, F) => F.events.forEach((e) => e.type === 'hit' && (v = e.counter || 'off')),
  );
  ok('counter type: ' + read, v === read, v);
}
// ---- recordings
{
  const l = room('khuder', 'salkhi', { dist: 'near' }),
    did = () => {
      const s = [];
      go(
        l,
        150,
        () => ({}),
        (i, F) => F.p[1].move && s.at(-1) !== F.p[1].move && s.push(F.p[1].move),
      );
      return s;
    };
  l.record();
  go(l, 90, (i) => (i > 20 && i < 24 ? { y: -1, lk: 1 } : i > 50 && i < 53 ? { x: -1, sp: 1 } : {})); // towards the player, who is on the left
  l.record();
  ok('a recording is kept, without the wait before it and after it', l.recs[0] && l.recs[0].n < 40, l.recs[0]);
  l.reset();
  l.toggle();
  const one = did();
  ok('and played', one.slice(0, 2).join() === 'clk,s2', one);
  l.reset('midX');
  const s = did();
  ok('and mirrored on the other side', s.slice(0, 2).join() === 'clk,s2', s);
  l.toggle();
  l.set.block = ['rec'];
  l.set.guard = 'all';
  l.reset('mid');
  const r = [];
  go(
    l,
    140,
    (i) => (i === 5 ? { hp: 1 } : {}),
    (i, F) => F.p[1].move && r.at(-1) !== F.p[1].move && r.push(F.p[1].move),
  );
  ok('as an answer after a block', r[0] === 'clk', r);
}
// ---- a moment comes back exactly
{
  const wrong = [];
  for (const a of ORDER) {
    const b = ORDER[(ORDER.indexOf(a) + 4) % 9],
      l = room(a, b, { dist: 'near' }),
      me = (i) => [{ hp: 1 }, {}, {}, { x: 1, sp: 1 }, {}, { y: -1, su: 1 }, {}, { x: 1 }, { y: -1, sp: 1 }, {}][Math.floor(i / 13) % 10],
      film = (k) => {
        const s = [];
        go(
          l,
          260,
          (i) => me(i + k),
          (i, F) => s.push(F.p.map((p) => [p.x, p.y, p.state, p.move, p.f, p.hp, p.meter, p.st].join()).join() + F.proj.length),
        );
        return s.join('|');
      };
    for (const k of [7, 45, 75, 111]) {
      l.reset();
      go(l, k, me);
      l.keep();
      const one = film(k);
      l.back();
      const two = film(k);
      if (one !== two) wrong.push([a, k]);
    }
  }
  ok('a saved moment plays on exactly as before, all fighters, also in the middle of supers', !wrong.length, wrong);
}
// ---- bars
{
  const l = room('khuder', 'nomin', { hpB: 25, khA: 1, khB: 0, stA: 0, stB: 9, life: 'keep' }),
    [p, o] = l.F.p;
  ok('bars as asked', o.hp === Math.round(o.c.hp / 4) && p.meter === 100 && o.meter === 0 && p.st === 0 && o.st === 9, [
    o.hp,
    p.meter,
    o.meter,
    p.st,
    o.st,
  ]);
  go(l, 400, () => ({}));
  ok('and they stay so', p.meter === 100 && p.st === 0 && o.st === 9 && o.hp === Math.round(o.c.hp / 4), [p.meter, p.st, o.st]);
}
// ---- every preset runs, and nothing damaged comes back from the store
for (const k in PRESET) {
  const l = room('nomin', 'mangas');
  l.preset(k);
  go(l, 700, (i) => (i % 90 === 5 ? { hp: 1 } : {}));
  ok('situation: ' + k, l.F.p.every((p) => Number.isFinite(p.x) && p.hp > 0) && !!l.dr === (k === 'drill'));
}
ok(
  'a damaged room is cleaned',
  JSON.stringify(clean({ spot: 'x', block: ['lp', 'zz'], delay: 5 })) === JSON.stringify({ ...fresh(), delay: 5, block: ['lp'] }),
);
// ---- the drill: somebody who blocks and answers at once is told so, somebody who only stands is not
{
  const few = [],
    lost = [];
  for (const a of ORDER) {
    const b = ORDER[(ORDER.indexOf(a) + 2) % 9],
      n = unsafe(b, a, fr).length;
    if (n < 4) few.push([b, n]);
    const l = room(a, b);
    l.preset('drill');
    let ready = 0;
    go(l, 4000, (i, F) => {
      const [p, o] = F.p,
        d = l.dr,
        away = o.x > p.x ? -1 : 1;
      if (d.blocked && p.free && p.state !== 'guard' && !d.done) return ready++ % 3 === 0 ? { lp: 1 } : {};
      ready = 0;
      return d.done || !d.q || d.blocked
        ? d.blocked && p.state === 'guard'
          ? { x: away, y: d.q.low ? -1 : 0 }
          : {}
        : d.t > d.go - 2
          ? { x: away, y: d.q.low ? -1 : 0 }
          : {};
    });
    if (l.dr.ok / Math.max(1, l.dr.n) < 0.4 || l.dr.n < 8) lost.push([a, b, l.dr.ok, l.dr.n]);
  }
  ok('every opponent has at least four moves to punish', !few.length, few);
  ok('the drill can be won, by everybody, even with nothing but a jab', !lost.length, lost);
  const l = room();
  l.preset('drill');
  go(l, 2000);
  ok('and standing still wins nothing', l.dr.n > 5 && !l.dr.ok && l.dr.say === 'dBlock', [l.dr.n, l.dr.ok, l.dr.say]);
}
console.log(bad ? `${bad} FAILED` : 'the practice room is in order');
process.exit(bad ? 1 : 0);
