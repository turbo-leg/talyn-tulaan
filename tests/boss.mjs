// The last fight: Dolgor with the rules of the story. node tests/boss.mjs [fights per number]
// 1. a computer in the player's seat at three levels, 2. the one-trick players of strategies.mjs, 3. the practice combos, 4. nothing gets stuck
import fs from 'fs';
import { Fight } from '../js/sim.js';
import { AI } from '../js/ai.js';
import { CHARS, ROUTES } from '../js/data.js';
import { SAGA, FINAL_RULE } from '../js/saga.js';
import { S } from './strategies.mjs';
import { route } from './routes.mjs';
const fr = JSON.parse(fs.readFileSync(new URL('../assets/frames.json', import.meta.url)));
const N = +process.argv[2] || 24,
  ME = ['khuder', 'nomin', 'tomor', 'tselmeg', 'salkhi'],
  R = SAGA.at(-1).o;
/** the rules of main.js for somebody who picked an ordinary mix of gifts on the way */
export function rules(level, half) {
  const f = { ...R, ...(half ? FINAL_RULE[half] : {}) };
  return {
    need: 1,
    kneel: 1,
    wall: 4.2,
    hp: [half ? 1.24 : 1, f.foeHp],
    dmg: [half ? 1.16 : 1, (f.foeDmg ?? 1) * [0.72, 0.88, 1.06][level]],
    st: [half ? 9 : 4, f.foeSt],
    floor: half ? 4 : 3,
    regen: half ? 150 : 300,
    meter: half ? 100 : 0,
    half: f.half,
    foeMeter: f.foeMeter,
    gifts: half ? 1 : 0,
  };
}
let bad = 0;
const fail = (s) => (bad++, console.log('FAIL', s)),
  st = { t: [], combo: [0, 0], dmg: [0, 0], stuck: 0, use: {}, listens: 0, open: 0 };
export function bout(me, op, player, lv, opt, seed) {
  const F = new Fight(me, op, fr, { ...opt, seed: seed * 977 }),
    B = new AI(1, F, lv, { seed: seed * 733 + 11 });
  let n = 0;
  const in0 = player(F, seed);
  while (F.phase !== 'over' && n++ < 9000) {
    F.step([F.phase === 'fight' ? in0() : {}, B.next()]);
    for (const e of F.events) {
      if (e.type === 'comboEnd') {
        st.combo[e.p.idx] = Math.max(st.combo[e.p.idx], e.n);
        st.dmg[e.p.idx] = Math.max(st.dmg[e.p.idx], e.dmg);
      }
      if (e.type === 'knock') st.listens++;
      if (e.p?.idx === 1 && /^(hit|slam|super)$/.test(e.type)) {
        const k = e.type === 'super' ? 'SUPER ' + e.m : e.type === 'slam' ? 'throw' : e.m || e.p.move || 'shot';
        st.use[k] = (st.use[k] || 0) + 1;
      }
    }
    for (const p of F.p) if (!isFinite(p.x + p.y + p.hp) || Math.abs(p.x) > (opt.wall || 5.4) + 0.01) fail(`${me}: out of the world`);
  }
  if (n >= 9000) (st.stuck++, fail(`${me} ${seed}: stuck in ${F.phase} ${F.p.map((p) => p.state)}`));
  st.t.push(n / 60);
  if (F.winner?.idx === 0 && F.p[1].state !== 'knee') fail(`${me}: she lost and is in ${F.p[1].state}`);
  return F.winner?.idx === 0;
}
const cpu = (lv) => (F, s) => {
    const A = new AI(0, F, lv, { seed: s * 131 + 7 });
    return () => A.next();
  },
  trick = (k) => (F, s) => {
    let q = s * 7919;
    const r = () => (q = (q * 16807) % 2147483647) / 2147483647;
    return () => S[k](F, F.p[0], F.p[1], r);
  };
const NAMES = ['Easy', 'Normal', 'Hard'],
  HER = [0.28, 0.55, 0.86].map((l) => Math.min(0.96, l - 0.06 + 9 * 0.035)); // what main.js gives her on each difficulty
if (process.argv[1].endsWith('boss.mjs')) {
  for (const half of [0, 'strike', 'name']) {
    console.log(`\n${half ? `second half, "${half}"` : 'first half'}: rounds won of 100`);
    console.log('she is on'.padEnd(12) + 'the player is a computer at'.padEnd(30) + ME.map((m) => m.padStart(8)).join('') + '     all');
    for (const l of [0, 1, 2])
      for (const lv of [0.3, 0.6, 0.85]) {
        const w = ME.map((m) => {
          let k = 0;
          for (let s = 1; s <= N; s++) k += bout(m, 'dolgor', cpu(lv), HER[l], rules(l, half), s);
          return Math.round((100 * k) / N);
        });
        console.log(
          NAMES[l].padEnd(12) +
            String(lv).padEnd(30) +
            w.map((x) => String(x).padStart(8)).join('') +
            String(Math.round(w.reduce((a, b) => a + b) / w.length)).padStart(8),
        );
      }
  }
  console.log('\none trick over and over, first half, Normal');
  for (const k in S) {
    const w = ME.map((m) => {
      let c = 0;
      for (let s = 1; s <= Math.ceil(N / 2); s++) c += bout(m, 'dolgor', trick(k), HER[1], rules(1, 0), s);
      return Math.round((100 * c) / Math.ceil(N / 2));
    });
    const all = Math.round(w.reduce((a, b) => a + b) / w.length);
    console.log('  ' + k.padEnd(40) + w.map((x) => String(x).padStart(8)).join('') + String(all).padStart(8));
  }
  console.log('\npractice combos against her: hits landed / hits in the combo');
  let ok = 0,
    all = 0;
  for (const q of ROUTES)
    console.log(
      '  ' +
        q.n[0].padEnd(18) +
        [...ME, 'mangas']
          .map((m) => {
            const x = route(m, 'dolgor', q.alt?.[m] ? [...q.s.slice(0, -1), q.alt[m][1]] : q.s);
            all++;
            if (x.mx >= x.hits) ok++;
            return `${m} ${x.mx}/${x.hits}`.padStart(14);
          })
          .join(''),
    );
  if (ok < all * 0.7) fail(`only ${ok} of ${all} practice combos connect`);
  st.t.sort((a, b) => a - b);
  console.log('\nseconds: median', st.t[st.t.length >> 1].toFixed(0), 'p90', st.t[(st.t.length * 0.9) | 0].toFixed(0), 'stuck', st.stuck);
  console.log('longest combo: player', st.combo[0], st.dmg[0], ' she', st.combo[1], st.dmg[1]);
  console.log('what she hits with', JSON.stringify(st.use), 'listened', st.listens);
  if (st.combo[1] > 24 || st.combo[0] > 40) fail('a combo that does not end');
  process.exit(bad ? 1 : 0);
}
