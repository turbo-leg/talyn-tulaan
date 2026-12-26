// The combo practice: the list of a fighter's combos, and the room where one of them is repeated until it sits (js/combos.js has the combos).
import { CHARS, ORDER } from './data.js';
import { Fight } from './sim.js';
import { COMBOS, GROUP, keyOf } from './combos.js';
import { C, STEP, Hands, Track, ready, place, panel, chips, load, caps } from './coach.js';
/** the opponent in the trials: stands still, and blocks as soon as a combo has a hole in it */
export const partner = (id) => (id === 'nomin' ? 'tomor' : 'nomin');
/** The fight behind a combo, without any picture. The test and the game use the same one.
 *  c: { s: steps, at: 'corner', read: 'counter' | 'punish', far: 1 for one that begins with a jump }. side 1: from the other side */
export class Drill {
  constructor(F, c, side = 0) {
    Object.assign(this, { F, c, steps: c.s, side });
    this.again();
  }
  again() {
    const F = this.F,
      p = F.p,
      gap = this.steps[0] === 'jump' ? 1.75 : p[0].c.w + p[1].c.w + 0.1,
      k = this.side ? -1 : 1,
      x = this.c.at === 'corner' ? [F.wall - gap, F.wall] : [-gap / 2, gap / 2];
    place(F, [x[0] * k, x[1] * k]);
    p.forEach((q) => ((q.st = 7), (q.hp = q.ghost = q.c.hp))); // not nine: a full banner hits harder, and the numbers would lie
    p[0].meter = 300;
    F.opt.verdict = this.c.read || null;
    this.track = new Track(F, this.steps);
    this.hands = null;
    this.hit = 0;
  }
  demo(delay = 0) {
    this.again();
    this.hands = new Hands(this.F, this.steps, delay);
  }
  inputs(me) {
    const p = this.F.p[0];
    if (p.combo) this.hit = 1;
    return [this.hands ? this.hands.next(this.track.i) : me, this.hit ? { x: this.F.p[1].x >= p.x ? 1 : -1 } : {}];
  }
  /** now is the moment for the next button */
  now() {
    return !this.track.done && !this.track.drop && this.track.i > 0 && !this.track.pend && ready(this.F, this.steps, this.track.i);
  }
  after() {
    this.track.after(this.F.events);
  }
}

// ---------- the words
const T = {
  title: ['Combo practice', 'Холбоо цохилтын дасгал'],
  intro: [
    'Pick a combo. Watch it, then do it yourself: the next button turns gold when it is time to press. Three times in a row, and it is yours.',
    'Нэг холбоог сонго. Эхлээд үз, дараа нь өөрөө хий: дарах цаг нь болоход дараагийн товч шар болно. Гурав дараалан хийвэл эзэмшлээ гэсэн үг.',
  ],
  show: ['Show me', 'Үзүүлээч'],
  next: ['Next', 'Дараах'],
  prev: ['Back one', 'Өмнөх'],
  side: ['Other side', 'Нөгөө тал'],
  slow: ['Slow', 'Удаан'],
  fast: ['Full speed', 'Жинхэнэ хурд'],
  go: [
    'Press the next button when it turns gold. Do not rush, and do not wait.',
    'Дараагийн товч шар болоход дар. Яарах ч хэрэггүй, хүлээх ч хэрэггүй.',
  ],
  watch: ['Watch the buttons light up.', 'Товчнууд хэрхэн гэрэлтэхийг хар.'],
  turn: ['Now you.', 'Одоо чи.'],
  ok: ['Clean. Again: {n} of 3.', 'Цэвэрхэн. Дахиад: 3-аас {n}.'],
  mine: ['Three in a row. This one is yours.', 'Гурав дараалан. Энэ одоо чинийх.'],
  good: ['Clean!', 'Цэвэрхэн!'],
  star: ['Mastered!', 'Эзэмшлээ!'],
  late: ['Too late for {k}. Press it while the blow before it is still landing.', '{k} оройтлоо. Өмнөх цохилт онож байх үед нь дар.'],
  miss: ['{k} came out, but it did not reach. Press it a little sooner.', '{k} гарсан ч хүрсэнгүй. Арай эрт дар.'],
  wrong: ['That was {w}. The next one is {k}.', 'Энэ чинь {w}. Дараагийнх нь {k}.'],
  dmg: ['damage', 'хохирол'],
  goOn: ['Next one to learn', 'Дараагийн сурах холбоо'],
  room: ['Free practice', 'Чөлөөт бэлтгэл'],
  corner: ['CORNER', 'БУЛАН'],
};
const KEYOF = Object.fromEntries(Object.values(STEP).map((s) => [s.m || s.ev, s.k]));
KEYOF.throw = ['th'];
/** why a combo stopped, in one sentence. { why, m, at } comes from Track */
export const dropText = (d, steps, L) =>
  T[d.why][L].replace('{k}', `{${STEP[steps[d.at]].k.join(' ')}}`).replace('{w}', `{${(KEYOF[d.m] || ['lp']).join(' ')}}`);
/** chips for a list of steps. now: the next one should be pressed at this moment */
export const stepChips = (tr, now) =>
  chips(
    tr.steps.map((s, i) => ({
      k: STEP[s].k,
      state: tr.drop?.at === i ? 'bad' : i < tr.i ? 'ok' : i === tr.i ? (now ? 'now go' : 'now') : '',
    })),
  );
const CSS = `
.chip.go{background:var(--gold);transform:scale(1.12)}.chip{transition:transform .06s}
#coach .bd{font:800 13px/1 var(--txt);padding:4px 7px;border-radius:2px;background:var(--ink);color:var(--gold);white-space:nowrap}#coach .r3{display:inline-flex;gap:4px;margin-left:2px}#coach .r3 i{width:12px;height:12px;transform:rotate(45deg);background:var(--ink);border:2px solid var(--felt)}#coach .r3 i.f{background:var(--gold)}
.cbH{display:flex;align-items:center;gap:10px 18px;flex-wrap:wrap;margin:14px 0 0}.cbH h3{margin:0!important}.cbH .btn{font-size:20px;padding:6px 16px}.cbL{display:grid;gap:7px;grid-template-columns:repeat(auto-fill,minmax(min(410px,100%),1fr))}.cbL button{display:grid;grid-template-columns:1fr auto;gap:5px 12px;align-content:start;text-align:left;padding:8px 13px 10px;background:var(--khadag);border-radius:3px}.cbL button.hot,.cbL button:hover,.cbL button:focus-visible{background:var(--door)}.cbL b{font:italic 900 23px/1 var(--big)}.cbL .d{font:italic 900 21px/1 var(--big);color:var(--gold);white-space:nowrap}.cbL .d small{font:700 12px/1 var(--txt);color:var(--felt);opacity:.85;margin-left:4px}.cbL p{grid-column:1/-1;margin:0!important;font-size:14.5px;line-height:1.25;max-width:none!important;opacity:.92}.cbL .c{grid-column:1/-1;line-height:1.9}.cbL .cap{font-size:12.5px;min-width:1.65em;height:1.65em;margin:0 1px;box-shadow:none}.cbL .ok{box-shadow:inset 5px 0 0 #7df0a4}.cbL .top{box-shadow:inset 5px 0 0 var(--gold)}.cbL .top b::after{content:" ★";color:var(--gold);font-style:normal}.cbL .ok b::after{content:" ✓";color:#7df0a4;font-style:normal}
#hud.coach #trn{pointer-events:none;top:86px}#hud.coach #trn button{border:0;background:var(--khadag)}#hud.coach #trn button:hover{background:var(--door)}#sheet:has(.cbL) .row{position:sticky;bottom:-24px;margin:12px 0 0;padding:10px 0 14px;background:var(--deep)}
@media(max-aspect-ratio:11/10){#hud.coach #trn{top:122px;flex-wrap:nowrap;gap:4px}#hud.coach #trn button{font-size:12.5px;padding:2px 7px}#hud.coach:has(#trn button) #coach{top:161px}}@media(max-height:520px){#hud.coach #trn{top:62px}#sheet:has(.cbL) .row{bottom:-12px;padding:6px 0}}`;

// ---------- the room
let D = null,
  id = '',
  foe = null,
  n = 0,
  t = 0,
  note = null,
  demo = false,
  side = 0,
  slow = false,
  row = 0, // clean ones in a row
  saved = {};
const LEVEL = 3; // so many in a row, and it is mastered
/** how well a combo is known: 0, or the most clean ones in a row, up to three */
const known = (who, c) => Math.min(LEVEL, saved[who]?.[keyOf(c)] || 0);
const book = () => {
  if (!document.querySelector('#cbCss'))
    document.head.append(Object.assign(document.createElement('style'), { id: 'cbCss', textContent: CSS }));
  const v = load('combos', {});
  saved = v && typeof v === 'object' ? v : {};
};
const DMG = {};
/** what a combo does to somebody of ordinary health, played once behind the scenes */
function worth(who, c) {
  return (DMG[who + keyOf(c)] ??= (() => {
    const F = new Fight(who, partner(who), C.view.frames, { seed: 3, training: true });
    F.phase = 'fight';
    F.clock = 1e9;
    const d = new Drill(F, c);
    d.demo();
    let m = 0;
    // on until the combo is over: the last blow of a great super comes long after its button
    for (let i = 0, end = 0; i < 1500 && (end < 70 || F.p[0].combo) && !d.track.drop; i++) {
      F.step(d.inputs({}));
      d.after();
      m = Math.max(m, F.p[0].comboDmg);
      if (d.track.done) end++;
    }
    return m;
  })());
}
export function startTrial(who, i, op) {
  if (op !== undefined || who !== id) foe = op && op !== 'dolgor' ? op : null;
  id = who;
  n = i;
  book();
  const { G } = C;
  G.coach?.end();
  G.mode = 'trial';
  G.p = [id, foe || partner(id)];
  G.stage = CHARS[id].stage;
  G.coach = trial;
  C.fight();
  pick(i);
}
/** another combo in the same room */
function pick(i) {
  const l = COMBOS[id];
  n = (i + l.length) % l.length;
  D = new Drill(C.F, l[n], side);
  t = row = 0;
  note = null;
  demo = false;
  draw();
}
const show = () => ((demo = true), (note = (l) => T.watch[l]), (t = 0), (row = 0), D.demo());
function draw() {
  const q = COMBOS[id][n],
    L = C.lang(),
    bd = [q.at === 'corner' && T.corner[L], q.read && q.read.toUpperCase()].filter(Boolean);
  panel({
    face: C.faces()[id],
    n: `${n + 1}/${COMBOS[id].length}`,
    title: q.n[L],
    more: `${bd.map((b) => `<span class="bd">${b}</span>`).join('')}<span class="r3">${[1, 2, 3].map((k) => `<i class="${k <= row ? 'f' : ''}"></i>`).join('')}</span>`,
    say: q.tip ? q.tip[L] : T.go[L],
    hint: note?.(L),
    row: stepChips(D.track, !demo && t === 0 && D.now()),
    bar: 1,
    btns: [
      [T.show[L], show],
      [T.next[L], () => pick(n + 1)],
      [T.prev[L], () => pick(n - 1)],
      [T.side[L], () => ((side = 1 - side), (D.side = side), (t = 0), (demo = false), (note = null), D.again())],
      [T[slow ? 'fast' : 'slow'][L], () => (slow = !slow)],
    ],
  });
}
const trial = {
  opts: { training: true, seed: 3 },
  skip: true,
  rate: () => (slow ? 0.5 : 1),
  inputs: (me) => D.inputs(me),
  after() {
    if (t === 0) {
      const was = D.track.i;
      D.after();
      const tr = D.track;
      if (tr.i > was && !demo) note = null;
      if (tr.done) {
        t = 1;
        if (!demo) {
          row = Math.min(LEVEL, row + 1);
          const k = keyOf(D.c),
            best = Math.max(known(id, D.c), row),
            top = row === LEVEL;
          saved[id] = { ...saved[id], [k]: best };
          C.store.set('combos', JSON.stringify(saved));
          C.announce(T[top ? 'star' : 'good'][C.lang()], 900);
          C.snd.play(top ? 'full' : 'ui_ok');
          note = top
            ? (l) => T.mine[l]
            : (
                (r) => (l) =>
                  T.ok[l].replace('{n}', r)
              )(row);
          if (top) row = 0;
        }
      } else if (tr.drop) {
        t = 1;
        if (!demo) {
          const d = tr.drop;
          row = 0;
          note = (l) => dropText(d, tr.steps, l);
          C.snd.play('block', 0.6);
        }
      }
    } else if (++t > (D.track.done ? 110 : 50)) {
      // let the fall finish, then back to the marks
      if (demo) note = (l) => T.turn[l];
      demo = false;
      t = 0;
      D.again();
    }
    draw();
  },
  pause: () => [
    ['show', () => (C.setPaused(false), show())],
    ['list', () => trialList(id)],
    [
      'train',
      () => {
        const p = [...C.G.p];
        C.G.coach?.end();
        C.G.coach = null;
        C.G.mode = 'train';
        C.G.p = p;
        C.fight();
      },
    ],
  ],
  end: () => panel(null),
};
/** the drill on screen, for the tests */
export const current = () => D;
/** the list of combos, one tab for each fighter. op: whom to practise on */
export function trialList(who = 'khuder', back, op) {
  book();
  const L = C.lang;
  const start = (i) => {
      C.closeSheet();
      startTrial(who, i, op);
    },
    first = () =>
      Math.max(
        0,
        COMBOS[who].findIndex((c) => known(who, c) < LEVEL),
      );
  C.sheet(
    () => {
      const l = COMBOS[who],
        one = (c, i) => {
          const k = known(who, c),
            bd = c.read && c.g !== c.read ? `<span class="bd">${c.read.toUpperCase()}</span> ` : '';
          return `<button data-n="${i}" class="${k >= LEVEL ? 'top' : k ? 'ok' : ''}"><b>${c.n[L()]}</b><span class="d">${worth(who, c)}<small>${C.tx(T.dmg)}</small></span><span class="c">${bd}${c.s.map((s) => caps(STEP[s].k, 1)).join(' ')}</span>${c.tip ? `<p>${c.tip[L()]}</p>` : ''}</button>`;
        };
      return `<h2 class="big">${C.tx(T.title)}</h2><p>${C.tx(T.intro)}</p><div class="tabs">${ORDER.map((c) => `<button data-f="${c}" class="${c === who ? 'hot' : ''}" aria-label="${CHARS[c].name[0]}"><img src="${C.faces()[c]}" alt=""><i>${COMBOS[c].filter((q) => known(c, q) >= LEVEL).length}/${COMBOS[c].length}</i></button>`).join('')}</div><div class="cbH"><h3>${C.tx(CHARS[who].name)}</h3><button class="btn" data-go="1">▶ ${C.tx(T.goOn)}: ${l[first()].n[L()]}</button></div>${Object.keys(
        GROUP,
      )
        .filter((g) => l.some((c) => c.g === g))
        .map((g) => `<h3>${C.tx(GROUP[g])}</h3><div class="cbL">${l.map((c, i) => (c.g === g ? one(c, i) : '')).join('')}</div>`)
        .join('')}`;
    },
    [['back', back || (() => C.title(2))]],
    () => {
      const all = (q, f) => document.querySelectorAll('#sheet ' + q).forEach((b) => (b.onclick = () => f(b)));
      all('[data-f]', (b) => ((who = b.dataset.f), C.G.sheet()));
      all('[data-n]', (b) => start(+b.dataset.n));
      all('[data-go]', () => start(first()));
    },
  );
}
