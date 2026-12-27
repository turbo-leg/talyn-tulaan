// "Learn to fight": grandmother Dolgor teaches the game in fourteen short lessons. Also the short tips of the first few real fights.
// A Lesson only knows the simulation, so tests/lessons.mjs can play all of them without a screen.
import { AI } from './ai.js';
import { C, Track, chips, load, panel, place, rich, warn } from './coach.js';
import { dropText, stepChips, trialList } from './trials.js';

export const YOU = 'tomor',
  FOE = 'nomin',
  STAGE = 'naadam';
/** what Dolgor says. The first thirteen belong to the lessons; then: won, lost, and take your time */
export const LINES = [
  [
    'Sit down. No, stand up. Nobody fights sitting down. Show me that you can walk.',
    'Суу. Үгүй ээ, бос. Суугаагаараа тулалддаг хүн хаа байх вэ. Алхаж чаддагаа үзүүл дээ.',
  ],
  [
    'Two hands, two feet. Two blows are quick and two are heavy. This is not mathematics. Hit her.',
    'Гар хоёр, хөл хоёр. Хоёр нь түргэн, хоёр нь хүнд. Зурхай бодож байгаа биш дээ, цохь.',
  ],
  [
    'When a blow comes, lean away. If it comes for your ankles, get down too. Ankles are expensive.',
    'Цохилт ирвэл цааш нал. Шагай руу чинь ирвэл бас суу. Шагай гэдэг үнэтэй эд шүү дээ.',
  ],
  [
    'Some people hide behind their arms all day. Pick them up, and put them somewhere else.',
    'Гарынхаа цаана өдөржин нуугддаг хүн байдаг. Сугадаж аваад өөр газар тавьчих.',
  ],
  [
    'One button, and three ways to show off. My soup has only one way, and people still talk about it.',
    'Ганц товч, гайхуулах гурван мэх. Миний шөл нэг л янзтай, тэгсэн ч хот айлаараа ярьсаар байдаг.',
  ],
  [
    'The small blow opens the door. The big one walks in. The last one moves the furniture.',
    'Бага цохилт үүд нээнэ. Их цохилт орж ирнэ. Сүүлчийнх нь авдар савыг нь нүүлгэнэ.',
  ],
  [
    'Now send her up, and go up after her. It is rude to leave a guest waiting in the air.',
    'Одоо түүнийг дээш хөөргөөд, араас нь гар. Зочин хүнийг агаарт хүлээлгэвэл ёс алдана.',
  ],
  [
    'Khiimori is the wind horse in your chest. Feed it with good blows, and then let it run.',
    'Хийморь гэдэг цээжинд чинь байдаг салхин морь. Сайн цохилтоор тэжээгээд, дараа нь жолоог нь сул тавь.',
  ],
  [
    'Nine white hairs on your banner, and each is a small wind. Spend one, and ride it back into her.',
    'Тугт чинь есөн цагаан хялгас бий, хялгас бүхэн бяцхан салхи. Нэгийг нь тавиад, салхиа унаж буцаад дайр.',
  ],
  [
    'She will not stop knocking? Two hairs, and the wind shuts the door for you.',
    'Тогшоод салахгүй байна уу? Хоёр хялгас тавь. Салхи үүдийг чинь хаагаад өгнө.',
  ],
  [
    'An arrow is only somebody in a hurry. Two hairs, and you walk straight through the hurry.',
    'Сум гэдэг яарсан амьтан л даа. Хоёр хялгас тавиад, яарлынх нь голоор алхаад гар.',
  ],
  [
    'Put her on the grass, and take a hair from her banner. It is not stealing. It is Naadam.',
    'Түүнийг ногоон зүлгэн дээр тавиад, тугнаас нь нэг хялгас ав. Хулгай биш ээ, наадам.',
  ],
  [
    'Now she will hit back. I asked her to be nice to you. She said that she would think about it.',
    'Одоо тэр хариу цохино. Зөөлөн хандаарай гэж захисан. Бодож үзье гэнэ ээ.',
  ],
  ['You won. I saw it, and I shall tell everyone who taught you.', 'Чи яллаа. Би харсан. Хэн заасныг нь хот айлаараа нэг ярина даа.'],
  [
    'You lost, and you got up again. That is the hard part. The rest is practice and tea.',
    'Чи ялагдсан ч босоод ирлээ. Хэцүү нь тэр байдаг юм. Үлдсэн нь давтлага, цай хоёр.',
  ],
  ['Slowly. The tea is still hot, and nobody is leaving.', 'Аажуухан. Цай халуун хэвээр, мордох гэж яарсан хүн алга.'],
];

// ---------- small scripts for the opponent
const gap = (F) => Math.abs(F.p[0].x - F.p[1].x),
  to = (F) => Math.sign(F.p[0].x - F.p[1].x) || -1;
/** stays within reach, so that nobody has to run after her */
const near = (d) => (F, s) => {
  if (gap(F) > d + 0.3) s.come = 1;
  if (gap(F) < d) s.come = 0;
  return s.come && F.p[1].free ? { x: to(F) } : {};
};
/** a blow on a slow, visible beat: wait, come close, warn, strike */
function beat(F, s, o) {
  const [p, q] = F.p,
    d = gap(F),
    r = (s.r ??= { ph: 'gap', n: 0 });
  s.warn = null;
  if (r.ph === 'gap') {
    if (!q.free || !p.free) {
      r.n = 0;
      return {};
    }
    if (d > o.reach) return { x: to(F) };
    if (o.min && d < o.min && Math.abs(q.x) < 5.2) return { x: -to(F) };
    if (++r.n > (o.gap ?? 40)) Object.assign(r, { ph: 'warn', n: 0 });
    return {};
  }
  if (r.ph === 'warn') {
    s.warn = r.n / 54;
    if (!q.free) Object.assign(r, { ph: 'gap', n: 0 });
    else if (d > o.reach + 0.2) return { x: to(F) };
    else if (++r.n >= 54) Object.assign(r, { ph: 'act', n: 0 });
    return o.tell || {};
  }
  s.warn = 1;
  r.n++;
  if (r.n > 8 && (q.free || q.state === 'hit' || q.state === 'launch') && !F.proj.length) {
    Object.assign(r, { ph: 'gap', n: 0 });
    s.missed?.();
    return {};
  }
  return (r.n <= 3 ? o.act(F) : o.more?.(F, r.n)) || {};
}
const HP = { reach: 1.4, act: () => ({ hp: 1 }) },
  LOW = { reach: 1.3, tell: { y: -1 }, act: () => ({ y: -1, hk: 1 }) },
  JUMP = {
    reach: 2.35,
    min: 1.75,
    act: (F) => ({ x: to(F), y: 1 }),
    more: (F) => (F.p[1].state === 'jump' && F.p[1].y > 0.3 && F.p[1].vy < 0.03 && !F.p[1].airAct ? { hk: 1 } : {}),
  },
  THROW = { reach: 0.92, act: () => ({ th: 1 }) },
  TWO = { reach: 1.4, act: () => ({ hp: 1 }), more: (F, n) => (F.p[1].move === 'hp' && F.p[1].contact && n % 4 === 0 ? { hk: 1 } : {}) },
  ARROW = { reach: 9, gap: 24, act: () => ({ sp: 1 }) },
  BIG = { reach: 0.95, act: () => ({ y: -1, hp: 1 }) },
  FALCON = { reach: 1.05, act: () => ({ y: -1, sp: 1 }) };

// ---------- the lessons
const CLOSER = ['You are too far away. Walk in with {fwd} until you can touch her.', 'Хэт хол байна. {fwd} дараад хүрэхээр ойрт.'];
const landed = (e, F, s, l) => {
  if (e.type !== 'hit' || e.p !== F.p[0] || !s.m) return;
  const k = l.q.goals.findIndex((g) => g.m === s.m.replace(/^c/, ''));
  if (k >= 0 && l.c[k] < 1) l.good(k);
};
export const LESSONS = [
  {
    t: ['Walk and jump', 'Алхах, үсрэх'],
    x: [-1.9, 1.7],
    goals: [
      { k: ['fwd'], g: ['Walk towards her', 'Түүн рүү алх'], h: ['Hold {fwd} for a moment.', '{fwd} товчийг жаахан дараад бай.'] },
      { k: ['back'], g: ['Walk back again', 'Буцаж ухар'], h: ['Hold {back} for a moment.', '{back} товчийг жаахан дараад бай.'] },
      {
        k: ['up'],
        n: 2,
        g: ['Jump', 'Үсэр'],
        h: ['Press {up}. With {fwd} you jump forwards.', '{up} дар. {fwd} хамт дарвал урагш үсэрнэ.'],
      },
    ],
    foe: () => ({}),
    on: (e, F, s, l) => e.type === 'jump' && e.p === F.p[0] && l.g === 2 && l.good(),
    each: (F, s, l) => {
      const w = F.p[0].clip,
        k = l.g;
      s.d ??= [0, 0];
      if ((k === 0 && /^(walk|dash)F$/.test(w)) || (k === 1 && /^((walk|dash)B|block)$/.test(w))) if (++s.d[k] >= 28) l.good();
    },
  },
  {
    t: ['Four blows', 'Дөрвөн цохилт'],
    any: 1,
    whiff: 1,
    goals: [
      { k: ['lp'], m: 'lp', w: 'lp' },
      { k: ['hp'], m: 'hp', w: 'hp' },
      { k: ['lk'], m: 'lk', w: 'lk' },
      { k: ['hk'], m: 'hk', w: 'hk' },
    ],
    h: ['Stand close and press the ones that are not lit yet.', 'Ойр зогсоод, гэрэлтээгүй байгааг нь дар.'],
    foe: near(1.1),
    on: landed,
  },
  {
    t: ['Block high and low', 'Дээр, доор хаах'],
    goals: [
      {
        k: ['back'],
        n: 2,
        g: ['Hold away when she strikes', 'Цохих үед нь цааш дар'],
        h: ['Hold {back}, away from her, before the third mark lights up.', 'Гурав дахь тэмдэг асахаас өмнө {back} дараад бай.'],
      },
      {
        k: ['downback'],
        n: 2,
        g: ['She goes low: crouch and hold away', 'Доогуур цохино: суугаад цааш дар'],
        h: ['That one was low. Hold {downback} together.', 'Энэ доогуур байлаа. {downback} хамт дар.'],
      },
      {
        k: ['back'],
        g: ['She jumps: stand up and hold away', 'Үсэрнэ: босоод цааш дар'],
        h: [
          'Blows from the air go over a crouch. Stand, and hold only {back}.',
          'Дээрээс ирэх цохилтыг сууж хаадаггүй. Босоод зөвхөн {back} дар.',
        ],
      },
    ],
    foe: (F, s, l) => beat(F, s, [HP, LOW, JUMP][l.g] || HP),
    on: (e, F, s, l) => {
      if (e.o !== F.p[0]) return;
      if (e.type === 'block' && (l.g !== 1 || F.p[0].clip === 'blockC')) l.good();
      else if (e.type === 'hit') l.oops();
    },
  },
  {
    t: ['Throw, and escape', 'Шидэх, мултрах'],
    goals: [
      {
        k: ['fwd', '+', 'th'],
        g: ['Walk right up and throw her', 'Тулж очоод шид'],
        h: [
          'A throw is short. Keep {fwd} until you bump into her, then {th}.',
          'Шидэлт ойрхон хүрнэ. {fwd} дарж мөргөлдтөл ойртоод {th} дар.',
        ],
      },
      {
        k: ['th'],
        n: 2,
        g: ['Now she throws: press it as she grabs', 'Одоо тэр шиднэ: барих үед нь дар'],
        h: ['Press {th} when the marks turn orange, at the moment she takes hold.', 'Тэмдэг улбар шар болж, чамайг барих агшинд {th} дар.'],
        early: ['A little too early. Wait until her hands are on you, then {th}.', 'Арай эрт байна. Гар нь хүрэхийг хүлээгээд {th} дар.'],
      },
    ],
    foe: (F, s, l) => {
      if (l.g < 1) return near(1)(F, s);
      const i = beat(F, s, THROW);
      if (s.warn !== null) F.p[1].inv = Math.max(F.p[1].inv, 2); // she cannot be thrown while she is teaching this
      return i;
    },
    on: (e, F, s, l) => {
      const [p, q] = F.p;
      if (l.g === 0) {
        if (e.type === 'grab' && p.state === 'grab') {
          s.whiff = 0;
          l.good();
        } else if (e.type === 'swing' && e.p === p && e.m === 'throw') s.whiff = 1;
        return;
      }
      if (e.type === 'tech') {
        s.held = null;
        l.good();
      } else if (e.type === 'grab' && q.state === 'grab') s.held = l.t;
      else if (e.type === 'slam' && e.o === p) l.oops(s.press > l.t - 70 ? l.goal.early : null);
    },
    each: (F, s, l) => {
      const [p, q] = F.p,
        me = l.me;
      if (s.whiff && p.free) {
        s.whiff = 0;
        l.oops();
      }
      const th = me.th || (me.lp && me.lk);
      if (th && !s.th) s.press = l.t;
      s.th = th;
      // the same rule as in a real fight, a little kinder: from just before she takes hold until shortly after
      if (s.held && p.state === 'thrown' && l.t - s.held <= 14 && s.press >= s.held - 9) {
        s.held = null;
        p.set('hit', 'hitL');
        q.set('hit', 'hitL');
        p.stun = q.stun = 16;
        p.move = q.move = null;
        p.y = q.y = 0;
        p.kv = q.face * 0.1;
        q.kv = -q.face * 0.1;
        F.ev('tech', { x: (p.x + q.x) / 2, y: 1.2 });
        l.good();
      }
    },
  },
  {
    t: ['Three specials', 'Гурван мэх'],
    any: 1,
    whiff: 1,
    goals: [
      { k: ['sp'], m: 's1' },
      { k: ['fwd', '+', 'sp'], m: 's2' },
      { k: ['down', '+', 'sp'], m: 's3' },
    ],
    goal: ['Land all three', 'Гурвууланг нь оноо'],
    h: ['Hold the direction first, then press {sp}.', 'Эхлээд зүгээ дараад, дараа нь {sp} дар.'],
    foe: near(1.2),
    on: landed,
  },
  {
    t: ['One blow after another', 'Цувуулж цохих'],
    whiff: 1,
    seq: ['lp', 'hp', 's2'],
    n: 2,
    goal: ['Light, heavy, special', 'Хөнгөн, хүнд, мэх'],
    h: ['Press the next button while the last blow is still landing.', 'Өмнөх цохилт онож байх үед дараагийн товчоо дар.'],
    foe: near(1.1),
  },
  {
    t: ['Up into the air', 'Агаарт гаргах'],
    whiff: 1,
    seq: ['2hp', 'jump', 'ap', 'ak'],
    n: 2,
    goal: ['Launch her, jump after her', 'Хөөргөөд араас нь үсэр'],
    h: [
      'Crouch and heavy punch throws her up. Hold {up} at once, then punch and kick.',
      'Сууж байгаад хүнд цохивол дээш хөөрнө. Шууд {up} дараад, гараар, хөлөөр цохи.',
    ],
    foe: near(1.1),
  },
  {
    t: ['The wind horse', 'Хийморь'],
    hud: 'khii',
    whiff: 1,
    meter: 72,
    goals: [
      {
        k: ['hp'],
        m: 'x',
        g: ['Hit her until one part of the bar is full', 'Хийморийн нэг хэсэг дүүртэл цохь'],
        h: ['Every blow that lands feeds the bar. Heavy ones feed it more.', 'Оносон цохилт бүр хийморь нэмнэ. Хүнд нь илүү нэмнэ.'],
      },
      {
        k: ['su'],
        m: 'sup1',
        g: ['Now let it run', 'Одоо давхиулаарай'],
        h: [
          'Stand close and press {su}. With {fwd} it costs two parts, with {down} all three.',
          'Ойр зогсоод {su} дар. {fwd} хамт бол хоёр, {down} хамт бол гурван хэсэг зарцуулна.',
        ],
      },
    ],
    foe: near(1.1),
    on: (e, F, s, l) => l.g === 1 && /^sup/.test(s.m) && e.type === 'hit' && e.p === F.p[0] && l.good(),
    each: (F, s, l) => {
      const p = F.p[0];
      if (l.g === 0 && p.meter >= 100) l.good();
      else if (l.g === 1 && p.free && p.meter < 100 && F.p[1].free) p.meter = 100;
    },
    count: (F, l) => (l.g === 0 ? Math.min(99, Math.floor(F.p[0].meter)) + '%' : ''),
  },
  {
    t: ['Strands: ride back in', 'Хялгас: буцаж давхих'],
    hud: 'str9',
    whiff: 1,
    st: 4,
    seq: ['hp', 'wind', 'hp'],
    n: 2,
    goal: ['Hit, wind, hit again', 'Цохь, салхи, дахиад цохь'],
    h: [
      'As your blow lands, press {wi}. The first ride costs one strand, the next two, then three.',
      'Цохилт онох үед {wi} дар. Эхнийх нь нэг хялгас, дараагийнх нь хоёр, тэгээд гурав.',
    ],
    foe: near(1.2),
  },
  {
    t: ['Strands: shut the door', 'Хялгас: хаалга хаах'],
    hud: 'str9',
    st: 6,
    goals: [
      {
        k: ['back', '>', 'wi'],
        n: 2,
        g: ['Block, then blow her away', 'Хаагаад, салхиар үлээ'],
        h: ['Hold {back}. When her blow lands on your guard, press {wi}.', '{back} дараад бай. Цохилт нь хаалтанд чинь буухад {wi} дар.'],
        early: ['Too early. Block first, and press {wi} while you are still blocking.', 'Эрт байна. Эхлээд хаа, хааж байх үедээ {wi} дар.'],
      },
    ],
    foe: (F, s) => beat(F, s, TWO),
    on: (e, F, s, l) => {
      const p = F.p[0];
      if (e.type === 'gust' && e.p === p) l.good();
      else if (e.type === 'wind' && e.p === p) l.oops(l.goal.early);
      else if (e.type === 'hit' && e.o === p) l.oops();
      else if (e.type === 'block' && e.o === p && e.p.move === 'hk') l.oops();
    },
  },
  {
    t: ['Strands: through the arrow', 'Хялгас: сум нэвтлэх'],
    hud: 'str9',
    st: 6,
    x: [-1.9, 1.7],
    goals: [
      {
        k: ['wi'],
        n: 2,
        g: ['Ride through the arrow', 'Сумыг нэвтлээд гар'],
        h: ['Stand still, and press {wi} when the arrow leaves the bow.', 'Зогсож байгаад, сум нумнаас гармагц {wi} дар.'],
        early: ['No arrow yet. Watch the marks, and wait until she lets go.', 'Сум гараагүй байна. Тэмдгийг хараад, тавихыг нь хүлээ.'],
        near: [
          'Go through this one, do not block it. Let {back} go, and press {wi}.',
          'Энийг бүү хаа, нэвтлээд гар. {back} тавиад {wi} дар.',
        ],
      },
    ],
    foe: (F, s, l) => {
      const [p, q] = F.p;
      if (gap(F) < 2.8 && p.free && q.free && !F.proj.length) l.place();
      return beat(F, s, ARROW);
    },
    on: (e, F, s, l) => {
      const p = F.p[0];
      if (e.type === 'shoot' && e.q.o === F.p[1]) e.q.vx *= 0.7;
      if (e.type === 'wind' && e.p === p) {
        if (F.proj.some((q) => q.o !== p && (q.x - p.x) * p.face > 0)) s.go = l.t;
        else l.oops(l.goal.early);
      }
      if (e.o === p && (e.type === 'hit' || e.type === 'block')) {
        s.go = 0;
        l.oops(e.type === 'block' ? l.goal.near : null);
      }
    },
    each: (F, s, l) => {
      const p = F.p[0];
      if (s.go && l.t - s.go > 13 && !F.proj.some((q) => (q.x - p.x) * q.vx < 0)) {
        s.go = 0;
        l.good();
      }
    },
  },
  {
    t: ['Strands: take hers', 'Хялгас: түүнийхийг ав'],
    hud: 'str9',
    st: 2,
    goals: [
      {
        k: ['fwd', '+', 'th'],
        n: 2,
        g: ['Throw her: each throw cuts a strand', 'Шид: шидэх бүрд хялгас таслана'],
        h: [
          'Walk in with {fwd} until you touch her, then {th}. Hitting her in the middle of her own blow works too.',
          '{fwd} дарж тултал ойртоод {th} дар. Цохих гэж байхад нь түрүүлж цохивол бас болно.',
        ],
      },
    ],
    foe: near(1),
    on: (e, F, s, l) => {
      const p = F.p[0];
      if (e.type === 'strand' && e.from && e.p === p) {
        s.whiff = 0;
        l.good();
      } else if (e.type === 'grab') s.whiff = 0;
      else if (e.type === 'swing' && e.p === p && e.m === 'throw') s.whiff = 1;
    },
    each: (F, s, l) => {
      if (s.whiff && F.p[0].free) {
        s.whiff = 0;
        l.oops();
      }
      if (F.p[1].st < 3 && F.p[1].free) F.p[1].st = 5;
    },
  },
  {
    t: ['Their mistake is yours', 'Алдааг нь ашигла'],
    // written after the recordings were made, so she says nothing here: the words are only read
    own: [
      'Somebody who has swung and missed is a ger with nobody at home. Walk in. Do not knock.',
      'Далайгаад алдсан хүн эзэнгүй айлтай адил. Тогшоод яах вэ, шууд л ор.',
    ],
    hud: 'str9',
    st: 3,
    goals: [
      {
        k: ['back', '>', 'hp'],
        n: 2,
        g: ['Block the big swing, then strike back', 'Том цохилтыг нь хаагаад, хариуг нь өг'],
        h: [
          'Hold {back}. Her fist goes up and she cannot stop it: let go, and press {hp} before it comes down.',
          '{back} дараад бай. Гар нь дээшээ гарсан хойно зогсож чадахгүй: доошлохоос нь өмнө {hp} дар.',
        ],
        early: ['Too early. First let her blow land on your guard.', 'Эрт байна. Эхлээд цохилтыг нь хаалтандаа буулга.'],
        late: [
          'Too late, she was ready again. Press {hp} as soon as you have blocked.',
          'Оройтлоо, тэр бэлэн болчихжээ. Хаангуутаа {hp} дар.',
        ],
      },
      {
        k: ['lk'],
        g: ['She calls the falcon: strike first', 'Шонхроо дуудлаа: түрүүлж цохь'],
        h: [
          'Stay close. When the third mark lights up she raises her arm: press {lk} at once.',
          'Ойр зогс. Гурав дахь тэмдэг асахад гараа өргөнө: тэр даруй {lk} дар.',
        ],
        early: ['Too early. Wait until she has begun.', 'Эрт байна. Эхлэхийг нь хүлээ.'],
      },
    ],
    foe: (F, s, l) => beat(F, s, l.g === 1 ? FALCON : BIG),
    on: (e, F, s, l) => {
      const [p, q] = F.p;
      if (l.g === 0 && e.type === 'block' && e.o === p && e.p.move === 'chp') {
        q.stop += 12; // kinder than a real fight: she hangs there a little longer
        s.open = 1;
      }
      if (e.type === 'hit' && e.o === p) l.oops();
      if ((e.type === 'hit' && e.p === p && e.n === 1) || (e.type === 'grab' && e.p === p)) {
        if (e.counter === (l.g === 0 ? 'punish' : 'counter')) l.good();
        else if (e.counter !== 'punish') l.oops(s.open ? l.goal.late : l.goal.early);
        s.open = 0;
      }
    },
    each: (F, s, l) => {
      const q = F.p[1];
      if (s.open && q.free) {
        s.open = 0;
        l.oops(l.goal.late);
      }
      if (q.st < 3 && q.free) q.st = 5;
    },
  },
  { t: ['A friendly fight', 'Нөхөрсөг тулаан'], real: 1 },
];
/** which recorded line belongs to lesson n. -1: none */
const said = (n) => (LESSONS[n].own ? -1 : LESSONS[n].real ? 12 : n);
const EASY = ['Take your time. One thing after the other.', 'Яарах хэрэггүй. Нэг нэгээр нь.'];

/** one lesson in progress. Give it the player's input, step the fight, then call after(). */
export class Lesson {
  constructor(F, i) {
    Object.assign(this, { F, i, q: LESSONS[i], c: [], s: {}, t: 0, idle: 0, hint: null, hintT: 0, done: false, won: 0, slow: 0, me: {} });
    this.c = this.q.seq ? [0] : this.q.goals.map(() => 0);
    F.p[0].meter = this.q.meter || 0;
    F.p[1].meter = 0;
    this.keep(1);
    this.place();
  }
  need(k) {
    return this.q.seq ? this.q.n : this.q.goals[k].n || 1;
  }
  /** the goal in hand */
  get g() {
    return this.c.findIndex((c, k) => c < this.need(k));
  }
  get goal() {
    return this.q.goals?.[this.g] || {};
  }
  place() {
    place(this.F, this.q.x || [-0.55, 0.55]);
    this.s.r = null;
    this.s.whiff = 0;
    this.track = this.q.seq ? new Track(this.F, this.q.seq) : null;
  }
  good(k = this.g) {
    if (k < 0 || this.done) return;
    this.c[k]++;
    this.won++;
    this.idle = this.hintT = 0;
    this.hint = null;
    if (this.g < 0) this.done = true;
  }
  oops(h) {
    this.hint = h || this.goal.h || this.q.h || EASY;
    this.hintT = 420;
  }
  /** health, strands and time never run out in a lesson */
  keep(all) {
    const F = this.F,
      st = this.q.st || 4;
    F.clock = 75 * 60;
    F.p.forEach((p, i) => {
      if (all || (p.free && F.other(p).combo === 0)) {
        p.hp = p.ghost = Math.min(p.c.hp, all ? p.c.hp : p.hp + 14);
        if (all) p.st = i ? 5 : st;
        else if (i ? p.st < 3 : p.st < Math.min(3, st) && F.t % 40 === 0) p.st++;
      }
      p.hp = Math.max(p.hp, 420);
    });
  }
  inputs(me) {
    this.me = me;
    return [me, this.done ? {} : this.q.foe(this.F, this.s, this)];
  }
  after() {
    const { F, q, s } = this,
      p = F.p[0];
    this.t++;
    this.keep();
    if (this.hintT > 0 && --this.hintT === 0) this.hint = null;
    if (this.done) return;
    for (const e of [...F.events]) {
      if ((e.type === 'swing' || e.type === 'super') && e.p === p) {
        s.m = e.m;
        s.air = 1;
      }
      if ((e.p === p && (e.type === 'hit' || e.type === 'block')) || e.type === 'grab') s.air = s.far = 0;
      q.on?.(e, F, s, this);
      if (this.done) return;
    }
    q.each?.(F, s, this);
    if (this.done) return;
    if (q.whiff && s.air && p.free) {
      s.air = 0;
      s.far = (s.far || 0) + 1;
      if (s.far > 1) {
        s.far = 0;
        this.oops(CLOSER);
      }
    }
    if (this.track) this.combo();
    if (++this.idle === 720) {
      this.oops();
      this.slow++;
      this.idle = 0;
    }
  }
  combo() {
    const { F, track: tr } = this;
    tr.after(F.events);
    if (tr.drop && !tr.told) {
      tr.told = 1;
      this.hint = [0, 1].map((l) => dropText(tr.drop, tr.steps, l));
      this.hintT = 420;
    }
    if (tr.done && !tr.told) {
      tr.told = 1;
      this.good();
    }
    // the fall is finished: back to the marks for the next try
    if (tr.told && !this.done && F.p[0].free && F.p[1].free && F.p[0].combo === 0) this.place();
  }
}

// ---------- the words of the screens
const T = {
  head: ['Learn to fight', 'Тулаанд сурах'],
  intro: [
    'Fourteen short lessons with grandmother Dolgor, about five minutes. Skip or repeat any of them.',
    'Долгор эмээтэй арван дөрвөн богино хичээл, таван минут орчим. Хүссэнээ алгасаж, давтаж болно.',
  ],
  skip: ['Skip', 'Алгасах'],
  good: [
    ['Good!', 'Сайн!'],
    ['That is it!', 'Яг тийм!'],
    ['Well done!', 'Болж байна!'],
    ['Look at you!', 'Ямар мундаг юм бэ!'],
  ],
  blk: ['Block', 'Хаах'],
  can: ['You can fight', 'Чи тулалдаж чадна'],
  up: ['You got up again', 'Чи буцаад боссон'],
  nine: ['The Nine Strands', 'Есөн хялгас'],
  r: [
    [
      ['Your blow has landed', 'Цохилт чинь оносон бол'],
      ['{wi} ride back in and go on: 1 strand, then 2, then 3', '{wi} буцаж давхиад үргэлжлүүлнэ: 1, дараа нь 2, 3 хялгас'],
    ],
    [
      ['You are blocking', 'Хааж байгаа бол'],
      ['{wi} blow her away: 2 strands', '{wi} салхиар үлээнэ: 2 хялгас'],
    ],
    [
      ['A blow or an arrow is coming', 'Цохилт, сум ирж явбал'],
      ['{wi} ride straight through: 2 strands', '{wi} нэвтлээд гарна: 2 хялгас'],
    ],
    [
      ['Throws, and punishing a mistake', 'Шидэх, алдсаных нь дараа Punish хийх'],
      ['cut a strand from the other banner', 'нөгөө тугаас хялгас таслана'],
    ],
    [
      ['All nine, or none', 'Есүүлээ, эсвэл хоосон'],
      ['nine make every blow stronger; with none, even blocked blows hurt', 'есүүлээ бол цохилт хүчтэй; хоосон бол хаасан ч өвдөнө'],
    ],
  ],
};

// ---------- the screen
let l = null,
  wait = 0,
  i = 0,
  prog = { at: 0, done: [], n: 0 };
const read = () => {
    const v = load('learn', null);
    prog = { at: Math.max(0, Math.min(LESSONS.length - 1, v?.at | 0)), done: Array.isArray(v?.done) ? v.done : [], n: LESSONS.length };
    if (v && !v.n) prog.done = prog.done.map((k) => (k === 12 ? 13 : k)); // saved when there were thirteen: the last one has moved up
    return prog;
  },
  write = () => C.store.set('learn', JSON.stringify(prog)),
  speak = (n) => n >= 0 && C.snd.say('learn_' + (n + 1), 'dolgor', C.tx(LINES[n]), C.lang() ? 'mn' : 'en');
export function startLesson(n) {
  read();
  i = n;
  prog.at = i;
  write();
  wait = 0;
  C.setPaused(false);
  const { G } = C,
    real = !!LESSONS[i].real,
    live = G.coach === learn && G.screen === 'hud' && C.F && C.F.phase === 'fight' && !learn.ai && !real;
  learn.opts = real ? { ...FRIENDLY } : { free: 1, seed: 5 };
  learn.skip = !real;
  if (G.coach !== learn) G.coach?.end();
  G.mode = 'learn';
  G.p = [YOU, FOE];
  G.stage = STAGE;
  G.coach = learn;
  if (!live) C.fight();
  learn.ai = real ? friend(C.F) : null;
  l = real ? null : new Lesson(C.F, i);
  hud();
  draw();
  speak(said(i));
}
/** bars that have not been taught yet stay hidden */
function hud() {
  const h = document.querySelector('#hud').classList,
    q = LESSONS[i];
  h.toggle('khii', q.hud === 'khii' || !!q.real);
  h.toggle('str9', q.hud === 'str9' || !!q.real);
  h.toggle('grow', q.hud === 'str9');
}
/** the friendly fight: she hits softly, and stands still to think every few seconds. tests/lessons.mjs checks that a beginner mostly wins. */
export const FRIENDLY = { need: 1, hp: [1, 0.6], dmg: [1.25, 0.5], seed: 5 };
export function friend(F) {
  const ai = new AI(1, F, 0.04);
  return {
    next() {
      const i = ai.next();
      return F.t % 240 < 130 ? i : {};
    },
  };
}
const goNext = () => startLesson(Math.min(i + 1, LESSONS.length - 1));
function draw() {
  const q = LESSONS[i],
    L = C.lang();
  let row, goal, hint;
  if (q.real) {
    row = chips([
      { k: ['sp'], n: C.t('sp'), state: 'free' },
      { k: ['su'], n: C.t('su'), state: 'free' },
      { k: ['wi'], n: C.t('wi'), state: 'free' },
      { k: ['back'], n: T.blk[L], state: 'free' },
    ]);
  } else {
    hint = l.hint?.[L];
    goal = (q.goal || l.goal.g || q.goals?.at(-1).g)?.[L];
    if (q.seq) row = stepChips(l.track) + `<em class="cnt">${Math.min(l.c[0], q.n)}/${q.n}</em>`;
    else
      row = chips(
        q.goals.map((g, k) => ({
          k: g.k,
          state: l.c[k] >= l.need(k) ? 'ok' : q.any || k === l.g ? 'now' : '',
          w: g.w,
          n: g.w ? C.t(g.w) : (k === l.g && q.count?.(C.F, l)) || (l.need(k) > 1 ? `${l.c[k]}/${l.need(k)}` : ''),
        })),
      );
  }
  panel({
    face: C.faces().dolgor,
    n: `${i + 1}/${LESSONS.length}`,
    title: q.t[L],
    say: l?.calm > 0 ? LINES[15][L] : (q.own || LINES[said(i)])[L],
    hint: l?.calm > 0 ? null : hint,
    goal,
    row,
    btns: i < LESSONS.length - 1 ? [[T.skip[L], goNext]] : [],
  });
}
const learn = {
  opts: {},
  skip: true,
  ai: null,
  inputs: (me) => (learn.ai ? [me, learn.ai.next()] : l.inputs(me)),
  after() {
    const F = C.F;
    if (learn.ai) return void (F.t % 6 === 0 && draw());
    const won = l.won;
    l.after();
    if (l.calm > 0) l.calm--;
    if (l.slow === 2 && !l.calm) {
      l.slow = 3;
      l.calm = 330;
      speak(15);
    }
    if (l.won > won) C.snd.play(l.done ? 'full' : 'ui_ok');
    warn(l.done ? null : l.s.warn);
    if (l.done && ++wait === 1) {
      if (!prog.done.includes(i)) prog.done.push(i);
      write();
      C.announce(C.tx(T.good[i % T.good.length]), 900);
    }
    if (F.t % 3 === 0 || l.won > won) draw();
    if (wait > 95) goNext();
  },
  /** the friendly fight is over: praise either way */
  over(w) {
    if (!prog.done.includes(i)) prog.done.push(i);
    prog.at = 0;
    write();
    const n = w === 0 ? 13 : 14;
    speak(n);
    C.sheet(
      () =>
        `<h2 class="big">${C.tx(w === 0 ? T.can : T.up)}</h2><p>${C.tx(LINES[n])}</p><h3>${C.tx(T.nine)}</h3><div class="mv">${T.r
          .map(([a, b]) => `<div><span>${C.tx(a)}</span><span>${rich(C.tx(b))}</span></div>`)
          .join('')}</div>`,
      [
        ...(w === 0 ? [] : [['again', () => startLesson(LESSONS.length - 1)]]),
        ['story', () => (C.title(), C.pick('story'))],
        ['trials', () => (C.title(), trialList())],
        ['menu', () => C.title()],
      ],
    );
  },
  pause: () => [
    ...(i < LESSONS.length - 1 ? [['skipL', () => (C.setPaused(false), goNext())]] : []),
    ['lessons', () => lessonList(() => C.pause())],
  ],
  end: () => {
    panel(null);
    l = null;
    learn.ai = null;
  },
};
/** the lesson on screen, for the tests */
export const current = () => l;
/** from the menu: the first time straight into the first lesson, later the list */
export function openLearn() {
  read();
  if (!prog.done.length && !prog.at) return startLesson(0);
  lessonList();
}
export function lessonList(back = null) {
  read();
  const all = prog.done.length >= LESSONS.length;
  C.sheet(
    () =>
      `<h2 class="big">${C.tx(T.head)}</h2><p>${C.tx(T.intro)}</p><div class="less two">${LESSONS.map(
        (q, n) => `<button data-n="${n}" class="${prog.done.includes(n) ? 'ok' : ''}"><b>${n + 1}. ${C.tx(q.t)}</b></button>`,
      ).join('')}</div>`,
    [
      [all ? 'again' : 'cont', () => startLesson(all ? 0 : prog.at)],
      ['trials', () => trialList(undefined, C.G.screen === 'hud' ? () => C.pause() : null)],
      ['back', back],
    ],
    () =>
      document.querySelectorAll('#sheet [data-n]').forEach(
        (b) =>
          (b.onclick = () => {
            C.closeSheet();
            startLesson(+b.dataset.n);
          }),
      ),
  );
}

// ---------- first visit
/** true until the player has chosen anything on the title once */
export const isNew = () => !C.store.get('met', '') && !C.store.get('saga', '') && !C.store.get('learn', '');
export const met = () => C.store.set('met', '1');

// ---------- short tips in the first real fights
const TIP = {
  keys: [
    '{back fwd} walk · {lp hp} punch · {lk hk} kick · {sp} special',
    '{back fwd} алхах · {lp hp} гараар · {lk hk} хөлөөр цохих · {sp} мэх',
  ],
  ride: [
    'Your blow landed: {wi} rides you back in, for a white hair under your name',
    'Цохилт онолоо: {wi} дарж буцаж давхи. Нэрийн чинь доорх нэг цагаан хялгас зарцуулна',
  ],
  super: ['Khiimori, the blue bar below, is ready: {su}', 'Доорх цэнхэр зурвас, хийморь дүүрлээ: {su}'],
  guard: ['Hold {back}, away from the opponent, to block', 'Хаахын тулд {back}, өрсөлдөгчөөс цааш дар'],
  low: ['That was low: block it with {downback}', 'Доогуур цохилт байлаа: {downback} дарж хаа'],
  gust: ['While you block, {wi} blows them away', 'Хааж байхдаа {wi} дарвал үлээгээд хаяна'],
  throw: ['They keep blocking: walk in and throw, {th}', 'Хаагаад л байна: тулж очоод {th} дарж шид'],
  special: ['{sp} is your special. Try it with a direction', '{sp} бол мэх. Зүгтэй хамт дарж үз'],
  counter: ['Counter: you hit first, while their blow was only beginning', 'Counter: дөнгөж далайж байхад нь түрүүлж оноолоо'],
  punish: ['Punish: they missed or were blocked, and you hit back in time', 'Punish: цохилт нь алдсан, хаагдсан даруйд хариуг нь өглөө'],
};
const FIGHTS = 6; // after this many fights the tips stay quiet, unless they are switched on in the pause menu
let tip = null;
export const tipsOn = () => {
  const v = C.store.get('tips', '');
  return v ? v === '1' : +C.store.get('fights', 0) <= FIGHTS;
};
export const setTips = (on) => C.store.set('tips', on ? '1' : '0');
/** called when a fight begins; real: against the computer, not a lesson and not training */
export function tipsStart(real) {
  hideTip();
  tip = null;
  if (!real) return;
  C.store.set('fights', +C.store.get('fights', 0) + 1);
  tip = { seen: load('tipseen', []), round: 0, t: 0, hurt: 0, walls: 0, held: 0, sp: 0 };
  if (!Array.isArray(tip.seen)) tip.seen = [];
}
const hideTip = () => document.querySelector('#tip').classList.remove('on');
export function tipsAfter() {
  const F = C.F;
  if (!tip) return;
  if (tip.t > 0 && (--tip.t === 0 || F.phase !== 'fight')) {
    tip.t = 0;
    hideTip();
  }
  if (F.phase !== 'fight') return;
  if (tip.count !== F.round) Object.assign(tip, { count: F.round, told: 0, hurt: 0, walls: 0, held: 0 });
  const [p, o] = F.p;
  let want = tip.seen.length ? null : 'keys'; // before anything else: what to press. It goes away with the first blow that lands
  for (const e of F.events) {
    if (tip.now === 'keys' && tip.t > 90 && e.type === 'hit' && e.p === p) tip.t = 90;
    if (e.type === 'hit' && e.p === p && e.counter) want ??= e.counter;
    if (e.type === 'hit' && e.p === o) {
      tip.hurt++;
      const low = o.move && o.mv(o.move).low;
      if (low && p.ix * o.face > 0) want ??= 'low';
      else if (tip.hurt >= 3) want ??= 'guard';
    }
    if (e.type === 'block' && e.o === p) {
      tip.hurt = 0;
      if (++tip.held >= 2 && p.st >= 2) want ??= 'gust';
    }
    if (e.type === 'block' && e.o === o && ++tip.walls >= 3) want ??= 'throw';
    if (e.type === 'hit' && e.p === p && e.heavy && p.move && p.st >= 1 && p.state === 'attack') want ??= 'ride';
    if (e.type === 'swing' && e.p === p && /^s\d/.test(e.m)) tip.sp = 1;
    if (e.type === 'wind' && e.p === p) see('ride');
    if (e.type === 'gust' && e.p === p) see('gust');
    if (e.type === 'super' && e.p === p) see('super');
  }
  if (p.meter >= 100 && p.free && o.hp > 0) want ??= 'super';
  if (!tip.sp && F.pt > 900 && p.free) want ??= 'special';
  if (!want || tip.told || tip.seen.includes(want) || !tipsOn()) return;
  tip.told = 1;
  tip.now = want;
  tip.t = want === 'keys' ? 1200 : 300;
  see(want);
  const e = document.querySelector('#tip');
  e.classList.toggle('first', want === 'keys');
  e.innerHTML = rich(C.tx(TIP[want]));
  e.classList.add('on');
}
function see(k) {
  if (tip.seen.includes(k)) return;
  tip.seen.push(k);
  C.store.set('tipseen', JSON.stringify(tip.seen));
}
