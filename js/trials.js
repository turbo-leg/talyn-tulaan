// Combo trials for every fighter, and the extra habits of the training opponent.
import { CHARS, ORDER } from './data.js';
import { C, STEP, Hands, Track, place, panel, chips, load, caps } from './coach.js';
const AIR = 'jump ap ap ak';
// From easy to hard. s: the steps, see STEP in coach.js. tests/trials.mjs plays every one of them with real button presses.
export const TRIALS = {
  khuder: [
    { n: ['Through the door', 'Хаалгаар орох'], s: 'lp hp s2' },
    { n: ['The ground jumps', 'Газар үсрэв'], s: 'lk hp hk s1' },
    { n: ['Up on the shoulder', 'Мөрөн дээр'], s: 'lp lk hp 2hp ' + AIR },
    { n: ['Ram, then lion', 'Хуц, дараа нь арслан'], s: 'hp hk s2 sup1' },
    { n: ['Ride the wind', 'Салхи унах'], s: 'lk hp hk wind lp hp 2hp ' + AIR },
    { n: ['Mother sees everything', 'Ээж бүгдийг харна'], s: 'lk hp s2 wind hp hk s2 sup3' },
  ],
  nomin: [
    { n: ['Too close for a bow', 'Нуманд ойрдсон зай'], s: 'lp hp s1' },
    { n: ['Kick at the clouds', 'Үүл өшиглөх'], s: '2lk 2hp s2' },
    { n: ['Up among the falcons', 'Шонхруудын дунд'], s: 'lk hp 2hp ' + AIR },
    { n: ['The falcon begins', 'Шонхор эхэлнэ'], s: 's3 2hp ' + AIR },
    { n: ['Ride the wind', 'Салхи унах'], s: 'lk hp hk wind lp hp 2hp ' + AIR },
    { n: ['One more arrow. Nine', 'Дахиад нэг сум. Ес'], s: 'lk hp hk wind lk hp 2hp sup' },
  ],
  tomor: [
    { n: ['Morning watch', 'Өглөөний манаа'], s: 'lp hp s1' },
    { n: ['Lightning in the grass', 'Өвсөн дэх аянга'], s: '2lk 2hp s2' },
    { n: ['Over the wall', 'Ханан дээгүүр'], s: 'lp lk hp 2hp ' + AIR },
    { n: ['Two cuts, one breath', 'Нэг амьсгаа, хоёр цавчилт'], s: 'lk hp hk s1 sup1' },
    { n: ['Wind on the blade', 'Ирэн дээрх салхи'], s: 'hk s1 wind hp s3 sup1' },
    { n: ['The whole night', 'Бүтэн шөнө'], s: 'lk hp hk s1 wind lp hp 2hp ' + AIR },
  ],
  tselmeg: [
    { n: ['Call the wolf', 'Чоно дуудах'], s: 'lk hp s1' },
    { n: ['Knock on the sky', 'Тэнгэрийн хаалга тогших'], s: '2lk 2hp s3' },
    { n: ['Dance of the drum', 'Хэнгэргийн бүжиг'], s: 'lk hp 2hp ' + AIR },
    { n: ['Behind you', 'Чиний ард'], s: 'lp hp s2 sup1' },
    { n: ['Ride the wind', 'Салхи унах'], s: 'hk s2 wind lp hp 2hp ' + AIR },
    { n: ['The sky answers', 'Тэнгэр хариулав'], s: 'lk hp hk wind lk hp 2hp sup' },
  ],
  salkhi: [
    { n: ['Mind the hooves', 'Туурайнаас болгоомжил'], s: 'lp hp s3' },
    { n: ['Out of the gate', 'Гарааны зурхай'], s: 'lk hp s2 sup1' },
    { n: ['Over the fence', 'Хашаан дээгүүр'], s: 'lk hp 2hp ' + AIR },
    { n: ['Kick, wind, sky', 'Туурай, салхи, тэнгэр'], s: 'lk hp s3 wind 2hp ' + AIR },
    { n: ['Second lap', 'Хоёр дахь тойрог'], s: 'hk s2 wind lp hp 2hp ' + AIR },
    { n: ['He fell off again', 'Дахиад л унав'], s: 'lk hp hk wind hp s3 sup3' },
  ],
  suren: [
    { n: ['Mind the iron', 'Төмрөөс болгоомжил'], s: 'lp hp s2' },
    { n: ['A knock on the ground', 'Газрыг тогших'], s: 'lk hp hk s1' },
    { n: ['Up from the grass', 'Өвсөн дундаас'], s: 'lk hp 2hp ' + AIR },
    { n: ['Come here', 'Нааш ир'], s: 'hp s3 sup1' },
    { n: ['Ride the wind', 'Салхи унах'], s: 'lk hp hk wind lp hp 2hp ' + AIR },
    { n: ['For the ninth', 'Ес дэхийн төлөө'], s: 'lk hp s3 wind hp hk sup3' },
  ],
  erkhem: [
    { n: ['Elbows on the table', 'Ширээн дээр тохойлдоггүй'], s: 'lp hp s2' },
    { n: ['Mind your heel', 'Өсгийгөө болгоомжил'], s: 'lk hp hk s3' },
    { n: ['Look at the sky', 'Тэнгэр өөд хар'], s: 'lk hp 2hp ' + AIR },
    { n: ['Nothing held back', 'Бүх хүчээрээ'], s: 'lp hp hk sup1' },
    { n: ['Ride the wind', 'Салхи унах'], s: 'lk hp hk wind lp hp 2hp ' + AIR },
    { n: ['The field goes quiet', 'Талбай нам гүм'], s: 'lk hp hk wind lk hp hk sup3' },
  ],
  zairan: [
    { n: ['Say how much', 'Хэдийг өгөхөө хэл'], s: 'lp hp s3' },
    { n: ['The hoof first', 'Эхлээд туурай'], s: 'lk hp hk s3' },
    { n: ['Nothing under your feet', 'Хөл дор чинь юу ч алга'], s: 'lk hp 2hp ' + AIR },
    { n: ['Do you hear it?', 'Сонсож байна уу?'], s: 'lp hp hk sup1' },
    { n: ['Ride the wind', 'Салхи унах'], s: 'lk hp hk wind lp hp 2hp ' + AIR },
    { n: ['Look through it', 'Нүхээр нь хар'], s: 'lk hp hk wind lk hp hk sup3' },
  ],
  mangas: [
    { n: ['A small bite', 'Жаахан хазах'], s: 'hp s3' },
    { n: ['Dinner is hot', 'Хоол халуун байна'], s: 'lk hp hk s1' },
    { n: ['Play with the food', 'Хоолоороо тоглох'], s: 'lk hp 2hp ' + AIR },
    { n: ['Three mouths', 'Гурван ам'], s: 'hk s3 sup1' },
    { n: ['Second helping', 'Дахиад нэг таваг'], s: 'hp s3 wind hp hk sup3' },
    { n: ['Ride the wind', 'Салхи унах'], s: 'lk hp hk wind lp hp 2hp ' + AIR },
  ],
};
for (const l of Object.values(TRIALS)) for (const q of l) q.s = q.s.split(' ');
/** the opponent in the trials: stands still, and blocks as soon as a combo has a hole in it */
export const partner = (id) => (id === 'nomin' ? 'tomor' : 'nomin');
/** the fight behind a trial, without any picture. The test and the game use the same one. */
export class Drill {
  constructor(F, steps) {
    Object.assign(this, { F, steps });
    this.again();
  }
  again() {
    const p = this.F.p,
      gap = p[0].c.w + p[1].c.w + 0.1;
    place(this.F, [-gap / 2, gap / 2]);
    p.forEach((q) => ((q.st = 9), (q.hp = q.ghost = q.c.hp)));
    p[0].meter = 300;
    this.track = new Track(this.F, this.steps);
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
    return [this.hands ? this.hands.next(this.track.i) : me, this.hit ? { x: p.face } : {}];
  }
  after() {
    this.track.after(this.F.events);
  }
}

// ---------- the words
const T = {
  title: ['Combo trials', 'Холбоо цохилтын сорил'],
  intro: [
    'Press the buttons in order. Each one lights up when it lands. Tick them all, and you know this fighter.',
    'Товчнуудыг дарааллаар нь дар. Онох бүрд гэрэлтэнэ. Бүгдийг хийвэл энэ дүрийг эзэмшлээ гэсэн үг.',
  ],
  show: ['Show me', 'Үзүүлээч'],
  next: ['Next', 'Дараах'],
  go: [
    'Press the next button while the last blow is still landing. Do not rush, and do not wait.',
    'Өмнөх цохилт онож байх үед дараагийн товчоо дар. Яарах ч хэрэггүй, хүлээх ч хэрэггүй.',
  ],
  watch: ['Watch the buttons light up.', 'Товчнууд хэрхэн гэрэлтэхийг хар.'],
  turn: ['Now you.', 'Одоо чи.'],
  ok: ['That is the whole combo.', 'Холбоо цохилт бүтэн боллоо.'],
  good: ['Clean!', 'Цэвэрхэн!'],
  all: ['All trials done', 'Бүх сорилыг давлаа'],
  allD: [
    'Every combo of this fighter is yours now. Take them into a real fight.',
    'Энэ дүрийн бүх холбоо цохилт одоо чинийх. Жинхэнэ тулаанд хэрэглээрэй.',
  ],
  late: ['Too late for {k}. Press it while the blow before it is still landing.', '{k} оройтлоо. Өмнөх цохилт онож байх үед нь дар.'],
  miss: ['{k} came out, but it did not reach. Press it a little sooner.', '{k} гарсан ч хүрсэнгүй. Арай эрт дар.'],
  wrong: ['That was {w}. The next one is {k}.', 'Энэ чинь {w}. Дараагийнх нь {k}.'],
};
const KEYOF = Object.fromEntries(Object.values(STEP).map((s) => [s.m || s.ev, s.k]));
KEYOF.throw = ['th'];
/** why a combo stopped, in one sentence. { why, m, at } comes from Track */
export const dropText = (d, steps, L) =>
  T[d.why][L].replace('{k}', `{${STEP[steps[d.at]].k.join(' ')}}`).replace('{w}', `{${(KEYOF[d.m] || ['lp']).join(' ')}}`);
/** chips for a list of steps */
export const stepChips = (tr) =>
  chips(tr.steps.map((s, i) => ({ k: STEP[s].k, state: tr.drop?.at === i ? 'bad' : i < tr.i ? 'ok' : i === tr.i ? 'now' : '' })));

// ---------- the screen
let D = null,
  id = '',
  n = 0,
  t = 0,
  note = null,
  demo = false,
  saved = {};
const doneList = (c) => (Array.isArray(saved[c]) ? saved[c] : []);
export function startTrial(who, i) {
  id = who;
  n = i;
  const { G } = C;
  G.coach?.end();
  G.mode = 'trial';
  G.p = [id, partner(id)];
  G.stage = CHARS[id].stage;
  G.coach = trial;
  C.fight();
  D = new Drill(C.F, TRIALS[id][n].s);
  t = 0;
  note = null;
  demo = false;
  draw();
}
function next() {
  if (n + 1 < TRIALS[id].length) return startTrial(id, n + 1);
  C.setPaused(true);
  C.sheet(
    () => `<h2 class="big">${C.tx(T.all)}</h2><p>${C.tx(T.allD)}</p>`,
    [
      ['list', () => trialList(id)],
      ['train', () => C.pick('train')],
      ['menu', () => C.title()],
    ],
  );
}
function draw() {
  const q = TRIALS[id][n],
    L = C.lang();
  panel({
    face: C.faces()[id],
    n: `${n + 1}/${TRIALS[id].length}`,
    title: q.n[L],
    say: T.go[L],
    hint: note?.(L),
    row: stepChips(D.track),
    btns: [
      [T.show[L], () => ((demo = true), (note = (l) => T.watch[l]), (t = 0), D.demo())],
      [T.next[L], next],
    ],
  });
}
const trial = {
  opts: { training: true, seed: 3 },
  skip: true,
  inputs: (me) => D.inputs(me),
  after() {
    const was = D.track.i;
    if (t === 0) {
      D.after();
      const tr = D.track;
      if (tr.i > was && !demo) note = null;
      if (tr.done) {
        t = 1;
        if (!demo) {
          if (!doneList(id).includes(n)) saved[id] = [...doneList(id), n];
          C.store.set('trials', JSON.stringify(saved));
          C.announce(T.good[C.lang()], 900);
          C.snd.play('full');
          note = (l) => T.ok[l];
        }
      } else if (tr.drop) {
        t = 1;
        if (!demo) {
          const d = tr.drop;
          note = (l) => dropText(d, tr.steps, l);
          C.snd.play('block', 0.6);
        }
      }
    } else if (++t > (D.track.done ? 120 : 55)) {
      // let the fall finish, then back to the marks
      const won = D.track.done && !demo;
      if (won) return next();
      if (demo) note = (l) => T.turn[l];
      demo = false;
      t = 0;
      D.again();
    }
    draw();
  },
  pause: () => [
    ['show', () => (C.setPaused(false), (demo = true), (note = (l) => T.watch[l]), (t = 0), D.demo())],
    ['list', () => trialList(id)],
  ],
  end: () => panel(null),
};
/** the drill on screen, for the tests */
export const current = () => D;
/** the list of trials, one tab for each fighter */
export function trialList(who = 'khuder', back) {
  saved = load('trials', {});
  const L = C.lang;
  C.sheet(
    () =>
      `<h2 class="big">${C.tx(T.title)}</h2><p>${C.tx(T.intro)}</p><div class="tabs">${ORDER.map((c) => `<button data-f="${c}" class="${c === who ? 'hot' : ''}" aria-label="${CHARS[c].name[0]}"><img src="${C.faces()[c]}" alt=""><i>${doneList(c).length}/${TRIALS[c].length}</i></button>`).join('')}</div><h3>${C.tx(CHARS[who].name)}</h3><div class="less">${TRIALS[
        who
      ]
        .map(
          (q, i) =>
            `<button data-n="${i}" class="${doneList(who).includes(i) ? 'ok' : ''}"><b>${i + 1}. ${q.n[L()]}</b><span>${q.s.map((s) => caps(STEP[s].k, 1)).join(' ')}</span></button>`,
        )
        .join('')}</div>`,
    [['back', back || (() => C.title(2))]],
    () => {
      document.querySelectorAll('#sheet [data-f]').forEach(
        (b) =>
          (b.onclick = () => {
            who = b.dataset.f;
            C.G.sheet();
          }),
      );
      document.querySelectorAll('#sheet [data-n]').forEach(
        (b) =>
          (b.onclick = () => {
            C.closeSheet();
            startTrial(who, +b.dataset.n);
          }),
      );
    },
  );
}

// ---------- more habits for the training opponent
let quiet = 0,
  wake = 0;
/** 'after': stands, but blocks once a blow has landed. 'wake': gets up swinging, three different ways in turn */
export function habit(kind, F) {
  const [a, p] = F.p,
    away = a.x < p.x ? 1 : -1;
  if (kind === 'after') {
    quiet = a.combo > 0 || p.state === 'guard' ? 50 : Math.max(0, quiet - 1);
    return quiet ? { x: away } : {};
  }
  if (p.state === 'getup' && p.f === p.fd.getup.n - 2) return [{ lp: 1 }, { y: -1, hk: 1 }, { x: -away, sp: 1 }][wake++ % 3];
  return {};
}
