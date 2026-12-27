// Шалав, Лагс, Зальт: three brothers in one place on the list. The player is always Шалав; the other two stand behind him and come when he
// calls. This file has the rules and the numbers and draws nothing (that is js/trio.js), so a fight can be played without a picture.
// Two things are counted. Эв, how well they get on: Шалав and a brother who hit together do more damage. Хэрүүл, the quarrel: a brother
// who misses, or Шалав swinging at the air, starts an argument, and after three of them they shout at each other, come sooner, and come as they please.
import { touch, hitBoxes, strikes } from './body.js';

export const HELP = {
  together: 38, // Шалав's blow and a brother's count as one when no more than this many frames lie between them
  bond: 0.06, // what each step of Эв adds to the damage
  most: 3, // steps of Эв, and arguments until they quarrel
  shout: 480, // how long they quarrel
  rest: 140, // from the end of one call to the next
  sore: 90, // longer, for somebody who was chased off
  short: 60, // the rest while they quarrel
  sudden: 0.6, // and how much sooner they arrive
  back: 1.25, // how far behind Шалав they stand
  speed: 0.135, // nobody runs faster than this, so a call reaches about two metres
  lock: 7, // so many frames before the blow he no longer looks where he is going
};
/** What a brother can do. at: frames from his first step to his blow. clip: when that blow comes in his clip, and how long it lasts.
 *  box: [middle, half the width, height of the middle, half the height], measured from where he stands. stop: how far short of them he stops */
export const ACT = {
  bump: {
    who: 'lags',
    clip: 'bump',
    s: 13,
    a: 7,
    at: 17,
    stop: 0.5,
    box: [0.32, 0.3, 0.68, 0.42],
    m: { dmg: 62, launch: [0.03, 0.12], bs: 22, kb: 0.08, stop: 12, heavy: 1, big: 1, fx: 'dust' },
  },
  slide: {
    who: 'zalt',
    clip: 'slide',
    s: 12,
    a: 8,
    at: 18,
    stop: 0.8,
    box: [0.62, 0.42, 0.18, 0.18],
    m: { dmg: 50, launch: [0.012, 0.075], bs: 16, kb: 0.05, stop: 9, low: 1, fx: 'dust' },
  },
  behind: {
    who: 'zalt',
    clip: 'behind',
    s: 23,
    a: 6,
    at: 30,
    stop: -0.72, // on the far side of them
    turn: 1, // the blow comes from behind: it has to be blocked the other way
    hop: [4, 16, 1.1], // up in the air between these frames of the clip, and how high
    box: [-0.5, 0.42, 0.8, 0.32],
    m: { dmg: 56, hs: 30, bs: 18, kb: 0.09, stop: 10, hit: 'H', heavy: 1, fx: 'dust' },
  },
  // the last two belong to the super with one bar
  kick: {
    who: 'zalt',
    clip: 'kick',
    s: 4,
    a: 5,
    at: 26,
    stop: 0.75,
    side: 0.5, // he stands a step to the side: Шалав is already there
    box: [0.6, 0.5, 0.6, 0.5],
    m: { dmg: 48, hs: 46, bs: 24, kb: 0.0, stop: 9, hit: 'L', heavy: 1, sup: 1, fx: 'dust' },
  },
  dive: {
    who: 'lags',
    clip: 'dive',
    s: 12,
    a: 8,
    at: 46,
    stop: 0.35,
    side: 0.1,
    hop: [1, 17, 0.85], // onto everybody
    box: [0.3, 0.5, 0.75, 0.75],
    m: { dmg: 104, launch: [0.035, 0.09], bs: 22, kb: 0.12, stop: 16, heavy: 1, big: 1, sup: 1, fx: 'dust' },
  },
};
const CALLS = ['bump', 'slide', 'behind'];

/** what the three of them know of each other, for one round */
export const kin = () => ({
  ev: 0, // Эв
  row: 0, // arguments so far
  shout: 0, // frames of the quarrel that are left
  rest: 0, // frames until somebody can be called again
  hit: -999, // when Шалав's own blow landed last
  help: -999, // when a brother's blow landed last
  one: 0, // the last call has been counted as a blow struck together
  out: null, // whoever is on his way, a projectile in the list of the fight
});
/** can somebody be called now? */
export const ready = (p) => !p.bro.rest && !p.bro.out;

/** somebody comes running. free: nobody called him */
export function send(F, p, act, free) {
  const b = p.bro,
    A = ACT[act],
    o = F.other(p),
    T = b.shout && !A.m.sup ? Math.max(A.s + 1, Math.round(A.at * HELP.sudden)) : A.at,
    from = p.x - p.face * HELP.back;
  F.shoot(p, 'bro', {
    act,
    who: A.who,
    free,
    dir: p.face, // the way he runs
    hx: from, // where he stands. x is the middle of what hits
    hy: 0,
    goal: o.x,
    off: b.shout && !A.m.sup ? (F.rnd() - 0.5) * 0.6 : 0, // too angry to look
    x: from,
    y: A.box[2],
    w: A.box[1],
    h: A.box[3],
    from: T,
    to: T + A.a - 1,
    life: T + A.a,
    lives: A.who === 'lags' ? 2 : 1, // how many blows it takes to chase him off
    turn: A.turn ? -p.face : 0,
    m: { ...A.m, by: A.who },
    think: run,
    struck,
  });
  const q = F.proj.at(-1);
  if (A.m.sup) return q;
  b.out = q;
  b.one = 0;
  F.ev('call', { p, q, free });
  return q;
}
/** what a call does when Шалав has finished calling. Angry brothers do not listen */
export const call = (act) => (f, p, o, F) => {
  if (f !== 3 || !ready(p)) return;
  send(F, p, p.bro.shout ? CALLS[Math.floor(F.rnd() * CALLS.length) % CALLS.length] : act);
};

/** one step of a brother on his way */
function run(q, F) {
  const A = ACT[q.act],
    p = q.o,
    o = F.other(p),
    left = q.from - q.t,
    far = F.wall + (A.turn ? 0.75 : 0.1);
  if (left >= HELP.lock) q.goal = o.x;
  const to = Math.max(-far, Math.min(far, q.goal + q.off - q.dir * (A.stop + (A.turn ? -o.c.w : o.c.w)))),
    d = to - q.hx,
    v = left >= 0 && d * q.dir > 0 ? Math.min((d * q.dir) / (left + 1), HELP.speed * (p.bro.shout ? 1.35 : 1)) * q.dir : 0;
  q.hx += v;
  const k = A.hop && (q.t - q.from + A.s - A.hop[0]) / (A.hop[1] - A.hop[0]);
  q.hy = k > 0 && k < 1 ? 4 * k * (1 - k) * A.hop[2] : 0;
  q.vx = 0;
  q.x = q.hx + q.dir * A.box[0];
  // a blow that meets him sends him home. It costs Шалав no health, only his brother's help
  const fd = o.move && o.fd[o.move];
  if (A.m.sup || !fd || o.stop > 0 || !/^(attack|jump)$/.test(o.state) || o.f < fd.s || o.f >= fd.s + fd.a || !strikes(o, o.move)) return;
  const key = o.move + (F.t - o.f);
  if (q.met === key || !touch(hitBoxes(o), [[q.hx - 0.2, q.hx + 0.2, q.hy, q.hy + 1.15, 'body']])) return;
  q.met = key;
  F.ev('shoo', { p, o, q, x: q.hx, y: q.hy + 0.9, last: q.lives < 2 });
  if (--q.lives > 0) return;
  q.end = 'chased';
  q.dead = true;
}
/** his blow has touched somebody */
function struck(q, F, blocked) {
  if (blocked && q.turn) F.other(q.o).face = -q.turn; // they turned round in time
  if (q.m.sup) return;
  q.end = blocked ? 'blocked' : 'hit';
  if (blocked) return;
  q.o.bro.help = F.t;
  pair(q.o, F);
}
/** did they strike together? Once for every call */
function pair(p, F) {
  const b = p.bro;
  if (b.one || b.shout || Math.abs(b.hit - b.help) > HELP.together) return;
  b.one = 1;
  if (b.ev < HELP.most) b.ev++;
  F.ev('bond', { p, n: b.ev });
}
function argue(p, F, why) {
  const b = p.bro;
  if (b.shout) return;
  F.ev('argue', { p, n: ++b.row, why });
  if (b.row < HELP.most) return;
  b.row = b.ev = 0;
  b.shout = HELP.shout;
  b.rest = Math.min(b.rest, 30);
  F.ev('quarrel', { p });
}
/** once a step, after all blows of that step */
export function together(p, o, F) {
  const b = p.bro;
  if (F.events.some((e) => e.type === 'hit' && e.p === p && !e.by)) {
    b.hit = F.t;
    pair(p, F);
  }
  // he swings with all his strength and hits nothing: the other two have something to say about it
  const fd = p.state === 'attack' && p.fd[p.move];
  if (fd && !p.contact && p.stop <= 0 && p.f === fd.s + fd.a && p.mv(p.move).heavy && F.phase === 'fight') argue(p, F, 'air');
  if (b.out) {
    if (!b.out.dead) return;
    const { end } = b.out;
    b.out = null;
    b.rest = (b.shout ? HELP.short : HELP.rest) + (end === 'chased' ? HELP.sore : 0);
    // a super of either side sweeps everybody off the field: nobody's fault
    if (end !== 'hit' && F.phase === 'fight' && !F.p.some((q) => q.state === 'cine')) argue(p, F, end || 'missed');
  } else if (b.rest > 0) b.rest--;
  if (!b.shout) return;
  if (F.phase !== 'fight' || !--b.shout) {
    b.shout = 0;
    F.ev('peace', { p });
  } else if (
    ready(p) &&
    b.shout % 15 === 0 &&
    Math.abs(o.x - p.x) < 2.2 &&
    !/^(ground|getup|thrown|cine)$/.test(o.state) &&
    !/^(grab|cine)$/.test(p.state)
  )
    if (F.rnd() < 0.3) send(F, p, CALLS[Math.floor(F.rnd() * CALLS.length) % CALLS.length], 1);
}

export const SHALAV = {
  name: ['Shalav, Lags, Zalt', 'Шалав, Лагс, Зальт'],
  own: ['Shalav', 'Шалав'], // his own name, without the other two
  title: ['There are three of us', 'Бид гурав шүү'],
  style: ['Three brothers', 'Ах дүү гурав'],
  color: '#c98a2e',
  stage: 'naadam',
  hp: 890,
  w: 0.25,
  h: 1.65,
  walk: 0.042,
  jump: 0.058,
  dash: 0.116,
  kin: 1,
  stats: [3, 3, 5],
  story: [
    'Three brothers who do everything together, and agree on nothing.',
    'Юм болгоныг хамт хийдэг ч юун дээр ч санал нийлдэггүй гурван ах дүү.',
  ],
  line: ['Did you come alone? There are three of us.', 'Чи ганцаараа ирчихсэн үү? Бид гурав шүү.'],
  /** what they say before a fight, one after another. The Mongolian is Turbileg's own */
  lines: [
    ['Did you come alone? There are three of us.', 'Чи ганцаараа ирчихсэн үү? Бид гурав шүү.'],
    ['I hit first!', 'Эхлээд би цохино шүү!'],
    ['Be quiet, that one is looking at you!', 'Дуугүй бай, наадах чинь хараад байна!'],
  ],
  win: ['I did that.', 'Би ялсан шүү.'],
  lose: ['That was your fault!', 'Чамаас л боллоо!'],
  end: ['They go home, arguing.', 'Гурвуулаа маргалдсаар харьжээ.'],
  fd: {
    lp: [4, 3, 15],
    clp: [5, 3, 16],
    lk: [6, 3, 19],
    clk: [6, 3, 19],
    hp: [8, 4, 27],
    hk: [10, 4, 32],
    chp: [7, 5, 33],
    chk: [9, 4, 33],
    s1: [7, 1, 24],
    s2: [10, 5, 37],
    s3: [6, 1, 22],
    s4: [7, 1, 24],
    jp: [6, 10, 30],
    jk: [6, 12, 30],
  },
  moves: {
    lp: { dmg: 28 },
    clp: { dmg: 26 },
    lk: { dmg: 34 },
    clk: { dmg: 29 },
    hp: { dmg: 53, adv: [3, 8, 0.045] },
    hk: { dmg: 68, adv: [5, 10, 0.03] },
    chp: { dmg: 62 },
    chk: { dmg: 53 },
    jp: { dmg: 40 },
    jk: { dmg: 53 },
    s1: {
      name: ['Lags!', 'Лагс!'],
      d: [
        'Lags runs in, trips over his own boots and arrives belly first. It throws them up. One blow does not stop him, two do.',
        'Лагс гүйж ирээд гуталдаа бүдэрч, гэдсээрээ мөргөнө. Өрсөлдөгчийг дээш хөөргөнө. Нэг цохилт түүнийг зогсоохгүй, хоёр цохилт зогсооно.',
      ],
      call: 'bump',
      tick: call('bump'),
    },
    s2: {
      name: ['Me First', 'Би түрүүлнэ'],
      d: ['Head first, and the rest of him comes along.', 'Толгойгоороо түрүүлж мөргөнө. Бусад нь араас нь дагана.'],
      dmg: 72,
      adv: [5, 13, 0.095],
      launch: [0.05, 0.075],
      bs: 15,
      kb: 0.1,
      stop: 12,
      heavy: 1,
      big: 1,
    },
    s3: {
      name: ['Zalt, the Leg!', 'Зальт, хөл!'],
      d: [
        'Zalt slides in along the ground and takes the feet away. Block it crouching.',
        'Зальт газар шүргэн гулсаж ирээд хөлийг нь дэгээднэ. Сууж хаана.',
      ],
      call: 'slide',
      tick: call('slide'),
    },
    s4: {
      name: ['From Behind', 'Араас нь'],
      d: [
        'Back and Special. Zalt hops over them and kicks from the other side: it has to be blocked the other way.',
        'Арагш, Тусгай. Зальт дээгүүр нь харайгаад цаанаас нь өшиглөнө. Нөгөө тал руугаа хаана.',
      ],
      call: 'behind',
      tick: call('behind'),
    },
    sup1: {
      name: ['All Three at Once', 'Гурвуулаа'],
      d: [
        'Shalav holds on to a leg. Zalt kicks. Lags falls on everybody.',
        'Шалав хөлнөөс нь зуурна. Зальт өшиглөнө. Лагс бүгдийнх нь дээр унана.',
      ],
      dmg: 54,
      adv: [5, 12, 0.1],
      hs: 46,
      bs: 26,
      kb: 0,
      stop: 10,
      hit: 'L',
      heavy: 1,
      sup: 1,
      fx: 'dust',
      tick: (f, p, o, F) => {
        if (f !== 1) return;
        const b = p.bro;
        if (b.out) {
          b.out.end = 'hit'; // he comes along with the others, and nobody argues about it
          b.out.dead = true;
        }
        b.rest = Math.max(b.rest, HELP.rest);
        send(F, p, 'kick');
        send(F, p, 'dive');
      },
    },
    sup3: {
      name: ['Whose Fault Was That?', 'Хэний буруу вэ?'],
      d: [
        'All three lift somebody up, and then fall out over who is holding them.',
        'Гурвуулаа нэг хүнийг өргөж аваад, хэн нь барьж байгаагаа булаалдана.',
      ],
      cine: 1,
      dmg: 60,
      adv: [5, 12, 0.11],
      bs: 24,
      kb: 0.1,
      stop: 12,
      heavy: 1,
      sup: 1,
      fx: 'dust',
    },
  },
};
/** the other two have no moves of their own: they are asked (ACT) */
export const HELPERS = {
  lags: { name: ['Lags', 'Лагс'], color: '#5b7f94', h: 1.94 },
  zalt: { name: ['Zalt', 'Зальт'], color: '#5f7a3c', h: 1.79 },
};
export const CINE_SHALAV = {
  // up over three heads; an argument about who has which end; nobody has any end; and then three boots
  reach: 2.6,
  big: 1,
  fx: 'dust',
  me: [
    [0, 0, 0],
    [208, 0, 0],
  ],
  vic: [
    [0, 0.95, 0],
    [12, 0.8, 0.1],
    [28, 0.55, 1.2],
    [104, 0.55, 1.2],
    [113, 0.78, 0, 'i'],
    [160, 0.78, 0],
    [172, 1.7, 0.42],
    [184, 2.45, 0, 'i'],
  ],
  clips: [
    [0, 'hitL', 1, 0.5, 6],
    [10, 'launch', 2, 0.6, 14],
    [104, 'launch', 14, 1, 24],
    [113, 'ground', 4, 1, 20],
    [160, 'launch', 6, 1, 34],
  ],
  dmg: [
    [1, 40],
    [113, 130],
    [160, 230],
  ],
};
