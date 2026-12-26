// The very first fights, played by somebody who only walks up and presses one button, or any button.
// node tests/newcomer.mjs [fights per player] [level, 0 to 2]    win share, the longest combo they eat, how much of the health one combo takes
import fs from 'fs';
import { Fight } from '../js/sim.js';
import { AI } from '../js/ai.js';
import { ORDER } from '../js/data.js';
const fr = JSON.parse(fs.readFileSync(new URL('../assets/frames.json', import.meta.url))),
  N = +process.argv[2] || 100,
  LV = [0.28, 0.55, 0.86],
  NAME = ['Easy', 'Normal', 'Hard'];
/** the first night of the story as js/main.js sets it up (rules()), and a quick fight with nothing changed */
export const FIRST = {
  story: (lv) => ({
    me: 'suren',
    op: ['khuder'],
    lv: LV[lv] - 0.06,
    o: { need: 2, hp: [1, 0.9], dmg: [1, [0.72, 0.88, 1.06][lv]], st: [4, 4] },
  }),
  quick: (lv) => ({ me: ORDER[0], op: ORDER.slice(1), lv: LV[lv], o: { need: 2 } }),
};
/** hands: presses about six times a second, not evenly, stops now and then; walks towards the other one, sometimes back, sometimes jumps */
export function hands(buttons, r) {
  let hold = 0,
    b = null,
    next = 0,
    way = 1,
    turn = 0,
    up = 0;
  return (F, p, o) => {
    if (--turn <= 0) {
      const q = r();
      way = q < 0.72 ? 1 : q < 0.86 ? 0 : -1;
      up = r() < 0.08 ? 5 : 0;
      turn = 12 + r() * 40;
    }
    if (--next <= 0) {
      b = buttons[(r() * buttons.length) | 0];
      hold = 4;
      next = r() < 0.08 ? 30 + r() * 40 : 7 + r() * 8;
    }
    return { x: way * (o.x >= p.x ? 1 : -1), y: up-- > 0 ? 1 : 0, ...(hold-- > 0 && b ? { [b]: 1 } : {}) };
  };
}
export const MASH = {
  lp: ['lp'],
  hp: ['hp'],
  lk: ['lk'],
  hk: ['hk'],
  sp: ['sp'],
  four: ['lp', 'hp', 'lk', 'hk'],
  any: ['lp', 'hp', 'lk', 'hk', 'sp', 'su', 'wi', 'th'],
  nobody: [null],
};
export function play(set, k, s) {
  const op = set.op[s % set.op.length],
    F = new Fight(set.me, op, fr, { ...set.o, seed: s * 977 + 3 }),
    B = new AI(1, F, set.lv);
  let q = s * 7919 + 5,
    i = 0,
    run = 0,
    from = 0,
    worst = 0,
    longest = 0;
  const r = () => (q = (q * 16807) % 2147483647) / 2147483647,
    me = hands(MASH[k], r),
    [p, o] = F.p;
  while (F.phase !== 'over' && i++ < 20000) {
    const hp = p.hp;
    F.step([F.phase === 'fight' ? me(F, p, o) : {}, B.next()]);
    for (const e of F.events)
      if (e.type === 'hit' && e.p === o) {
        if (o.combo <= 1) ((run = 0), (from = hp));
        run++;
        longest = Math.max(longest, run);
        worst = Math.max(worst, (from - p.hp) / p.hp0);
      }
    if (F.phase === 'over' && F.winner === null && F.p.every((x) => x.wins < F.need)) ((F.round += 1), F.startRound());
    else if (F.phase === 'over' && F.p.every((x) => x.wins < F.need)) (F.round++, F.startRound());
  }
  return { won: p.wins >= F.need, longest, worst, sec: i / 60, op };
}
if (process.argv[1].endsWith('newcomer.mjs'))
  for (const f in FIRST)
    for (const lv of process.argv[3] ? [+process.argv[3]] : [0, 1]) {
      const set = FIRST[f](lv);
      console.log(
        `\n${f}, ${NAME[lv]} (${set.lv.toFixed(2)})      won   longest combo eaten: middle, worst   health lost to one combo: middle, worst   seconds`,
      );
      for (const k in MASH) {
        const l = Array.from({ length: N }, (_, s) => play(set, k, s + 1)),
          mid = (a) => a.sort((x, y) => x - y)[a.length >> 1],
          C = l.map((x) => x.longest),
          H = l.map((x) => x.worst);
        console.log(
          `  ${k.padEnd(10)}${String(Math.round((100 * l.filter((x) => x.won).length) / N)).padStart(12)}%${String(mid(C)).padStart(22)}${String(Math.max(...C)).padStart(8)}${(100 * mid(H)).toFixed(0).padStart(28)}%${(100 * Math.max(...H)).toFixed(0).padStart(6)}%${(l.reduce((a, x) => a + x.sec, 0) / N).toFixed(0).padStart(14)}`,
        );
      }
    }
