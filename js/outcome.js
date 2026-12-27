// What happens when a round or a match is over: the decisive blow, a moment of attitude after a round, the results.
// The winner of a match gets a move and a poster of their own: js/victory.js.
import { shown } from './lines.js';
import { rawPads } from './input.js';
import * as THREE from 'three';
import { toonify } from './toon.js';
import { Victory, CSS as POSTER } from './victory.js';
const V = () => new THREE.Vector3(),
  ease = (t) => ((t = Math.max(0, Math.min(1, t))), t * t * (3 - 2 * t)),
  _a = V(),
  _b = V(),
  _q = new THREE.Quaternion(),
  _e = new THREE.Euler(),
  RAD = Math.PI / 180;

// ---------- things that belong to a clip but not to a skeleton
/** the two side heads of the Mangas: [frame, nod, turn, tilt] in degrees. Positive turn looks to its left, which is our right */
const HEADS = {
  win: {
    L: [
      [0, 0, 0, 0],
      [16, 22, 0, 0],
      [34, 0, -58, 8],
      [58, 6, -58, 8],
      [68, -30, 0, -6],
      [84, -24, 0, -6],
      [96, 24, 0, 0],
      [108, -28, 6, 0],
      [142, -24, 6, 0],
      [162, 4, -52, 6],
    ],
    R: [
      [0, 0, 0, 0],
      [16, 22, 0, 0],
      [32, -30, 0, 6],
      [54, -26, 0, 6],
      [70, 6, 58, -8],
      [86, 8, 58, -8],
      [96, 24, 0, 0],
      [108, -28, -6, 0],
      [142, -24, -6, 0],
      [162, 4, 52, -6],
    ],
  },
  vic: {
    L: [
      [0, 40, 40, 20],
      [12, 40, 40, 20],
      [34, -44, -26, 6],
      [70, -40, -22, 6],
      [92, -8, -22, 6],
      [110, -34, -14, -4],
      [116, -8, -14, 6],
    ],
    R: [
      [0, 44, -40, -20],
      [36, 44, -40, -20],
      [56, -42, 28, -8],
      [70, -38, 24, -8],
      [92, -6, 24, -8],
      [110, -30, 16, 4],
      [116, -6, 16, -8],
    ],
  },
  win2: {
    L: [
      [0, 0, 0, 0],
      [22, 20, 0, 0],
      [40, 6, -30, 0],
      [60, -22, -10, -8],
    ],
    R: [
      [0, 0, 0, 0],
      [22, 20, 0, 0],
      [40, 6, 30, 0],
      [60, -22, 10, 8],
    ],
  },
  lose: {
    L: [
      [0, 0, 0, 0],
      [44, 26, 0, 6],
      [92, 30, 0, 8],
      [122, 4, -50, 0],
    ],
    R: [
      [0, 0, 0, 0],
      [44, 26, 0, -6],
      [78, 20, 0, -6],
      [96, -36, 26, 10],
    ],
  },
  timeup: {
    L: [
      [0, 0, 0, 0],
      [30, 18, 0, 0],
      [52, 10, -46, 4],
    ],
    R: [
      [0, 0, 0, 0],
      [30, 18, 0, 0],
      [52, 10, 46, -4],
    ],
  },
};
/** heads that laugh or argue keep nodding: [clip, side, from frame, size, speed] */
const NODS = [
  ['win', 'R', 30, 4, 0.9, 56],
  ['win', 'L', 64, 5, 0.95, 88],
  ['win', 'L', 106, 5, 1.1, 142],
  ['win', 'R', 106, 5, 1.25, 142],
  ['win', 'L', 170, 6, 0.32],
  ['win', 'R', 175, 5, 0.24],
  ['win2', 'L', 58, 7, 0.63],
  ['win2', 'R', 62, 7, 0.55],
  ['lose', 'R', 96, 9, 0.62],
];
function heads(a, clip, f) {
  const H = HEADS[clip];
  if (!H) return (a.heads = null);
  a.heads ??= { hL: new THREE.Quaternion(), hR: new THREE.Quaternion() };
  for (const s of ['L', 'R']) {
    const K = H[s];
    let i = 0;
    while (i < K.length - 1 && K[i + 1][0] <= f) i++;
    const p = K[i],
      n = K[Math.min(i + 1, K.length - 1)],
      t = p === n ? 0 : ease((f - p[0]) / (n[0] - p[0])),
      m = (j) => p[j] + (n[j] - p[j]) * t;
    let nod = m(1);
    for (const [c, side, f0, size, sp, f1] of NODS)
      if (c === clip && side === s && f > f0)
        nod += size * Math.sin((f - f0) * sp) * ease((f - f0) / 8) * (f1 ? 1 - ease((f - f1 + 8) / 8) : 1);
    a.heads['h' + s].setFromEuler(_e.set(nod * RAD, m(2) * RAD, m(3) * RAD, 'YXZ'));
  }
}
/** a prop held in front of the camera's favourite: added to the fighter's own group, so it mirrors and disappears with the fighter */
function thing(a, names, size) {
  const g = new THREE.Group();
  for (const n of names) {
    const o = a.view.props[n].clone(true);
    o.scale.setScalar(size);
    toonify(o, 0.006 / size);
    o.traverse((x) => {
      if (x.isMesh) x.castShadow = !x.userData.ink;
    });
    g.add(o);
  }
  a.root.add(g);
  return g;
}
const local = (a, k, v) => a.root.worldToLocal(a.at(k, v));
/** Nomin's falcon: comes down to her glove at frame 66 and stays there */
function falcon(a, f, up = 0, from = 1) {
  const x = (a.ex ??= { g: thing(a, ['falcon_body', 'falcon_wingL', 'falcon_wingR'], 1.05) }),
    g = x.g,
    h = local(a, 'handR', _a),
    t = ease((f - 26) / 40),
    fold = ease((f - 74) / 16) * (1 - 0.8 * up);
  g.visible = f > 26;
  h.y += 0.17;
  g.position.set(h.x + (1 - t) * 3.4 * from, h.y + (1 - t) ** 1.6 * 2.3 + Math.sin(t * Math.PI) * 0.12, h.z - (1 - t) * 1.6);
  const away = f > 170 ? Math.sin((f - 170) * 0.039) * 0.35 : 0;
  g.rotation.set(-0.15 - 0.62 * ease((f - 52) / 14) + 0.06 * Math.sin(f * 0.08), -1.2 + 2.25 * ease((f - 58) / 30) + away, 0, 'YXZ');
  const flap = Math.sin(f * 0.62) * 0.75 * (1 - fold);
  for (const c of g.children) {
    const s = c.name.endsWith('wingL') ? 1 : c.name.endsWith('wingR') ? -1 : 0;
    if (!s) continue;
    c.rotation.set(1.25 * fold, s * 1.42 * fold, s * flap, 'YXZ'); // open in the air, laid along the back on the glove
    c.scale.set(1.05 * (1 - 0.42 * fold), 1.05, 1.05 * (1 - 0.35 * fold));
    c.position.set(s * 0.045 * fold, 0.02 * fold, 0.1 * fold);
  }
}
/** the arrow that Nomin picks up again after she has lost */
function arrow(a, f) {
  const x = (a.ex ??= { g: thing(a, ['arrow'], 1) }),
    g = x.g;
  if (f < 94) {
    g.position.set(0.6, 0.035, 0.46);
    g.rotation.set(0.02, 1.2, 0);
    return;
  }
  const h = local(a, 'blade0', _a),
    e = local(a, 'blade1', _b);
  _q.setFromUnitVectors(_c.set(0, 0, 1), e.sub(h).normalize());
  g.quaternion.slerp(_q, f > 100 ? 1 : 0.35);
  h.addScaledVector(e, -0.12);
  g.position.lerp(h, f > 100 ? 1 : 0.5);
}
const _c = V();
/** called for every fighter on screen, in the fight, on the title and in cutscenes */
export function extras(a, clip, f) {
  if (a.exC !== clip) {
    a.ex?.g.removeFromParent();
    a.ex = null;
    a.exC = clip;
  }
  if (a.id === 'mangas') heads(a, clip, f);
  if (a.id === 'nomin' && clip === 'win') falcon(a, f);
  if (a.id === 'nomin' && clip === 'vic') falcon(a, f - 38, ease((f - 134) / 5), -1);
  if (a.id === 'nomin' && clip === 'lose') arrow(a, f);
}

// ---------- sounds and dust that belong to a frame: [frame, sound, loudness, effect]
const BEATS = {
  khuder: {
    win: [
      [22, 'cloth', 0.9],
      [62, 'cloth', 0.9],
      [119, 'punch_l', 1, 'dust'],
      [124, 'hey_khuder', 0.8],
    ],
    win2: [
      [21, 'stomp', 0.9, 'quake'],
      [46, 'hey_khuder', 1],
    ],
    lose: [
      [42, 'cloth', 0.5],
      [122, 'step_grass', 0.8],
      [138, 'step_grass', 0.8],
      [154, 'step_grass', 0.8],
    ],
  },
  nomin: {
    win: [
      [26, 'falcon', 0.9],
      [60, 'cloth', 0.8],
      [68, 'cloth', 0.9],
    ],
    win2: [
      [20, 'swing_l', 0.8],
      [26, 'hey_nomin', 0.9],
    ],
    lose: [
      [42, 'cloth', 0.5],
      [96, 'cloth', 0.5],
    ],
  },
  tomor: {
    win: [
      [16, 'swing_blade', 1],
      [50, 'plates', 0.6],
      [89, 'swing_blade', 0.9],
      [94, 'plates', 0.6],
    ],
    win2: [
      [18, 'swing_blade', 0.9],
      [23, 'hey_tomor', 0.9],
    ],
    lose: [
      [40, 'plates', 0.6],
      [57, 'sheath', 0.35, 'dust'],
      [104, 'plates', 0.7],
      [138, 'plates', 0.6],
    ],
  },
  tselmeg: {
    win: [
      [14, 'jingle', 0.8],
      [29, 'drum', 0.8, 'ring'],
      [47, 'drum', 0.9, 'ring'],
      [62, 'jingle', 0.8],
      [99, 'drum', 1.1, 'ring'],
    ],
    win2: [
      [16, 'jingle', 0.6],
      [71, 'drum', 0.7, 'ring'],
    ],
    lose: [
      [42, 'jingle', 0.5],
      [79, 'drum', 0.55, 'ring'],
      [140, 'jingle', 0.4],
    ],
  },
  salkhi: {
    win: [
      [27, 'neigh', 1],
      [73, 'stomp', 0.8, 'quake'],
      [88, 'hey_salkhi', 0.7],
    ],
    win2: [...[24, 38, 52, 66].map((f) => [f, 'hoof', 0.7, 'puff']), [94, 'neigh', 0.9]],
    lose: [
      [74, 'hoof', 0.6],
      [86, 'hey_salkhi', 0.7, 'dust'],
      [97, 'cloth', 0.6, 'dust'],
      ...[132, 142, 152, 162, 172].map((f) => [f, 'hoof', 0.5]),
    ],
  },
  mangas: {
    win: [
      [29, 'hey_mangas', 1],
      [60, 'hey_mangas', 1],
      [106, 'roar', 1, 'roar'],
    ],
    win2: [
      [21, 'stomp', 1, 'quake'],
      [54, 'hey_mangas', 0.8],
      [84, 'hey_mangas', 0.6],
    ],
    lose: [
      [44, 'step_heavy', 0.8, 'dust'],
      [98, 'hey_mangas', 0.45],
    ],
  },
  suren: {
    win: [
      [24, 'plant', 0.9, 'dust'],
      [26, 'hairwind', 1],
      [80, 'cloth', 0.5],
      [106, 'hairwind', 0.5],
    ],
    win2: [
      [12, 'swing_pole', 0.7],
      [25, 'plant', 1.1, 'quake'],
      [27, 'hairwind', 1.1],
    ],
    lose: [
      [30, 'cloth', 0.5],
      [46, 'plant', 0.35, 'dust'],
      [94, 'hairwind', 0.4],
    ],
  },
  erkhem: {
    win: [
      [22, 'caught', 0.5, 'puff'],
      [36, 'caught', 0.45, 'puff'],
      [58, 'silk', 0.6],
      [96, 'silk', 0.9],
    ],
    win2: [
      [18, 'caught', 1.1, 'dust'],
      [20, 'hey_erkhem', 0.9],
      [46, 'silk', 1],
    ],
    lose: [
      [30, 'cloth', 0.5],
      [83, 'caught', 0.9, 'dust'],
      [84, 'sub_l', 0.5],
    ],
  },
  shalav: {
    win: [
      [18, 'hey_shalav', 0.9],
      [26, 'step_grass', 0.7, 'puff'],
      [46, 'step_grass', 0.7, 'puff'],
      [66, 'step_grass', 0.7, 'puff'],
    ],
    win2: [
      [32, 'caught', 0.6],
      [46, 'caught', 0.6],
      [48, 'hey_shalav', 0.8],
    ],
    lose: [
      [30, 'cloth', 0.5],
      [58, 'caught', 0.7, 'dust'],
    ],
  },
  // his bells have no clappers: what is heard is cloth, and once something breathing in
  zairan: {
    win: [
      [26, 'strips', 0.5],
      [64, 'hollow', 0.35],
      [104, 'strips', 0.6],
    ],
    win2: [
      [38, 'hush', 1],
      [80, 'hollow', 0.8, 'dust'],
    ],
    lose: [
      [42, 'strips', 0.6],
      [90, 'strips', 0.5],
      [118, 'hollow', 0.3],
    ],
  },
  dolgor: {
    win: [
      [22, 'cloth', 0.6],
      [84, 'cloth', 0.6],
    ],
    win2: [
      [50, 'sip', 0.9],
      [80, 'hey_dolgor', 0.5],
    ],
  },
};
/** when the mouth is open: [from, to] */
const SHOUT = {
  khuder: { win: [[118, 134]], win2: [[42, 78]] },
  nomin: { win2: [[22, 46]] },
  tomor: { win: [[14, 24]], win2: [[18, 34]] },
  tselmeg: { win: [[96, 114]] },
  mangas: {
    win: [
      [26, 56],
      [58, 88],
      [102, 146],
    ],
    win2: [[50, 170]],
    lose: [
      [96, 118],
      [128, 150],
    ],
  },
};
const WIDE = {
    khuder: 2.05,
    nomin: 1.7,
    tomor: 1.9,
    tselmeg: 1.7,
    salkhi: 2.5,
    mangas: 2.4,
    dolgor: 1.7,
    suren: 1.75,
    erkhem: 1.95,
    shalav: 2.6, // the other two are there as well
    zairan: 1.75,
  }, // room their performance needs
  TALL = {
    khuder: 2.15,
    nomin: 2.15,
    tomor: 2.35,
    tselmeg: 2.3,
    salkhi: 2.5,
    mangas: 2.75,
    dolgor: 1.75,
    suren: 2.45,
    erkhem: 2.25,
    shalav: 2.25,
    zairan: 2.35,
  };
/** the last blow, seen the way each of them fights: height of the camera, how close, how far to the side, how tilted, how dark, rays of light */
const LAST = {
  khuder: [0.34, 1.3, 0.8, 0.1, 0.55, 0.5],
  nomin: [1.25, 1.08, 1.3, 0.04, 0.7, 0.35],
  tomor: [1.02, 1.32, 0, 0, 0.86, 0],
  tselmeg: [2.5, 1.12, 0.4, -0.13, 0.9, 0],
  salkhi: [0.4, 1.12, -0.9, -0.05, 0.4, 0.6],
  suren: [0.5, 1.34, -0.35, 0, 0.8, 0],
  hush: [1.05, 1.42, 0, 0, 0.45, 0], // the night of the ninth pole: nobody wanted this
  mangas: [0.24, 1.4, -0.6, 0.12, 0.88, 0],
  erkhem: [0.5, 1.22, 0.5, 0, 0.72, 0],
  zairan: [1.9, 1.3, -0.4, 0.08, 0.93, 0],
};
const TAN = Math.tan((15 * Math.PI) / 180);
const W = {
  streak: ['wins in a row', 'дараалсан ялалт'],
  combo: ['Longest combo', 'Хамгийн урт холбоо'],
  dmg: ['Damage', 'Хохирол'],
  cut: ['Strands cut', 'Таслан авсан хялгас'],
  time: ['Time', 'Хугацаа'],
  tip: ['Next time', 'Дараагийн удаа'],
  skip: ['Any button', 'Дурын товч'],
  skipT: ['Tap', 'Дэлгэцэд хүр'],
};
/** one piece of advice, taken from what just happened. n is how often */
const TIPS = [
  [
    'thrown',
    2,
    (n, k) => [
      `You were thrown ${n} times. Press ${k('th')} the moment you are grabbed to escape.`,
      `Чамайг ${n} удаа шидлээ. Барьсан агшинд нь ${k('th')} дарж мултар.`,
    ],
  ],
  [
    'grabbed',
    2,
    (n) => [
      `You were lifted and thrown ${n} times. That hold cannot be blocked: jump over it.`,
      `Чамайг ${n} удаа өргөж шидлээ. Тэр барьцыг хааж болдоггүй: дээгүүр нь үсэр.`,
    ],
  ],
  [
    'low',
    4,
    (n) => [
      `${n} low hits found your legs. Hold down and back to block them.`,
      `Доогуур цохилт ${n} удаа оносон. Доош, арагш зэрэг дарж хаа.`,
    ],
  ],
  [
    'over',
    3,
    (n) => [
      `${n} jumping hits came over your guard. Stand up to block them.`,
      `Үсэрсэн цохилт ${n} удаа хаалтын дээгүүр оносон. Зогсоогоороо хаа.`,
    ],
  ],
  [
    'punished',
    2,
    (n) => [
      `${n} times you were hit after your own blow had missed or been blocked. Swing the slow ones only when they will land.`,
      `Цохилт чинь алдсан, хаагдсаны дараа чамайг ${n} удаа Punish хийсэн. Удаан цохилтыг гарцаагүй онох үедээ л гарга.`,
    ],
  ],
  [
    'counter',
    3,
    (n) => [
      `You were hit out of your own attack ${n} times. Block first, then answer.`,
      `Цохих гэж байхдаа ${n} удаа цохиулсан. Эхлээд хаа, дараа нь хариул.`,
    ],
  ],
  [
    'shot',
    4,
    (n) => [
      `${n} shots hit you from far away. Block, or jump over them and get close.`,
      `Холоос ${n} удаа онууллаа. Хаагаад эсвэл дээгүүр нь үсрээд ойрт.`,
    ],
  ],
  [
    'full',
    1,
    (n, k) => [
      `Your khiimori was full and you never used it. Press ${k('su')}.`,
      `Хийморь чинь дүүрэн байсан ч ашигласангүй. ${k('su')} дар.`,
    ],
  ],
  [
    'saved',
    5,
    (n, k) => [
      `You still had ${n} strands. While blocking, press ${k('wi')} to blow them away.`,
      `Чамд ${n} хялгас үлдсэн байна. Хаалт хийж байхдаа ${k('wi')} дарж үлээ.`,
    ],
  ],
  [
    'late',
    1,
    () => [
      'Time ran out and they had more health. When you are behind, go forward.',
      'Хугацаа дуусахад тэдний амь их байв. Хоцорч байгаа бол урагшаа дайр.',
    ],
  ],
  [
    'none',
    0,
    () => [
      'When they miss, answer with light, light, heavy. One good chain is a third of their health.',
      'Тэд алдмагц хөнгөн, хөнгөн, хүнд гэж хариул. Нэг сайн холбоо амиас нь их хасна.',
    ],
  ],
];
const CSS =
  POSTER +
  `#winH{position:absolute;right:18px;bottom:14px;font-size:15px;font-weight:600;opacity:.85;text-shadow:0 1px 3px #000;display:none}#win.wait #winH{display:block}
#ann.low{top:auto;bottom:15vh;font-size:clamp(44px,min(10vw,15vh),130px)}
#over.res.on{background:none;place-items:end stretch}#over.res #sheet{width:100%;max-width:none;max-height:70vh;margin:0;border-width:3px 0 0;border-radius:0;box-shadow:0 -3px 0 var(--ink);background:#130c12f2;padding:12px 4.6vw max(14px,env(safe-area-inset-bottom));display:flex;align-items:center;gap:10px clamp(18px,3.4vw,54px);animation:resin .26s cubic-bezier(.2,.9,.3,1) both}@keyframes resin{from{transform:translateY(100%)}}
#over.res .row{margin:0 0 0 auto;flex:none;gap:8px}#over.res .btn{white-space:nowrap}
.res .bdg{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:4px}.res .bdg b{background:var(--gold);color:var(--ink);font:italic 900 20px/1 var(--big);padding:4px 11px 5px;transform:skewX(-12deg);white-space:nowrap}
.res .sts{flex:none;display:grid;grid-template-columns:repeat(4,auto);gap:0 clamp(12px,1.8vw,26px);text-align:center;align-items:end}.res .sts span{font-size:14px;font-weight:600;opacity:.85;line-height:1.2}.res .sts b{font:italic 900 27px/1.05 var(--big);white-space:nowrap}.res .sts b i{color:var(--gold)}.res .sts b em{opacity:.45;font-size:.8em;margin:0 .18em}
.res .why{flex:1 1 200px;max-width:460px;font-size:15px;line-height:1.3}.res .why q{display:block;font-weight:800;font-size:17px;quotes:none}.res .why span{opacity:.9}.res .why span b{color:var(--gold)}
@media(max-height:520px){#over.res #sheet{flex-wrap:wrap;padding-block:7px max(8px,env(safe-area-inset-bottom));gap:5px 14px}.res .sts{column-gap:12px}.res .sts b{font-size:20px}.res .sts span{font-size:12px}.res .why{order:-1;flex:1 0 100%;max-width:none;display:flex;align-items:center;gap:10px}.res .why span{display:none}.res .why q{font-size:14.5px;line-height:1.15}.res .bdg{margin:0}#over.res .btn{padding:5px 12px;min-height:40px}.res .bdg b{font-size:15px;padding:2px 9px 3px}}
@media(max-width:1000px) and (min-aspect-ratio:1/1){.res .why span{display:none}}
@media(max-width:760px) and (min-aspect-ratio:1/1){#over.res #sheet{column-gap:8px}.res .sts{column-gap:9px}.res .sts span{font-size:11px}#over.res .btn{padding:4px 8px;font-size:14px}#over.res .row{gap:5px}}
@media(max-aspect-ratio:1/1){#over.res #sheet{flex-direction:column;align-items:stretch;gap:10px;padding:12px 5vw max(14px,env(safe-area-inset-bottom))}.res .sts{justify-content:space-between}.res .why{flex:none;max-width:none}#over.res .row{margin:0}#over.res .btn{flex:1 1 40%;padding:8px 10px;white-space:normal}}`;

export class Outcome {
  /** h: view, snd, G, fight(), lang(), t(), tx(), voice(), show(), sheet(), over(), store, touch, key(), humans() */
  constructor(h) {
    Object.assign(this, h);
    this.k = this.res = null;
    this.stat = [{}, {}];
    const st = document.createElement('style');
    st.textContent = CSS;
    document.head.append(st);
    const s = (this.el = document.createElement('section'));
    s.id = 'win';
    s.className = 'scr';
    s.innerHTML = '<div id="winH"></div>';
    document.querySelector('#over').before(s);
    this.extras = extras;
    this.vic = new Victory(this);
    this.view.pose = (p) => this.pose(p);
    this.view.mood = (p) => this.mood(p);
    const press = (e) => {
      if (e.repeat || e.code === 'Escape') {
        if (!this.res || e.repeat) return;
      }
      if (this.press()) {
        e.stopImmediatePropagation();
        if (e.type === 'keydown') e.preventDefault();
      }
    };
    addEventListener('keydown', press, true);
    addEventListener('pointerdown', (e) => !e.target.closest?.('#over,#pauseB') && press(e), true);
  }
  /** any button. True when it was used up here */
  press() {
    const r = this.res;
    if (r) {
      if (r.step === 'C') return performance.now() < r.guard;
      if (r.step === 'move') this.go('poster');
      else r.next = true; // taken at once, or as soon as the poster has been there long enough to be seen
      return true;
    }
    if (
      this.k &&
      this.G.screen === 'hud' &&
      this.k.t > (this.k.fin ? 0.9 : 0.6) &&
      !document.querySelector('#over').classList.contains('on')
    ) {
      this.leap();
      return true;
    }
    return false;
  }
  /** a gamepad in the menus: during the move and the poster its buttons are read in update(), and a stick that is still held says nothing */
  nav() {
    return !!this.res && (this.res.step !== 'C' || performance.now() < this.res.guard);
  }

  // ---- what happened, for the numbers and the advice
  begin() {
    this.stop();
    this.stat = [0, 1].map(() => ({
      combo: 0,
      dmg: 0,
      cut: 0,
      thrown: 0,
      grabbed: 0,
      low: 0,
      over: 0,
      counter: 0,
      punished: 0,
      shot: 0,
      winds: 0,
      sups: 0,
      unt: 0,
    }));
    this.time = 0;
    this.come = [0, 0];
    this.first = null;
    this.was = null;
  }
  event(e) {
    const s = e.p && this.stat[e.p.idx],
      v = e.o && this.stat[e.o.idx];
    if (!s) {
      if (e.type === 'time') this.k = { t: 0, n: 0, time: 1, fin: this.last() };
      return;
    }
    if ((e.type === 'hit' || e.type === 'cineHit') && e.n) {
      s.combo = Math.max(s.combo, e.n);
      if (e.type === 'hit' && e.n === 1) {
        const m = e.p.move && e.p.mv(e.p.move);
        if (m?.low) v.low++;
        else if (m?.over) v.over++;
        else if (Math.abs(e.p.x - e.o.x) > 2.2) v.shot++;
        if (e.counter) e.counter === 'punish' ? v.punished++ : v.counter++;
      }
    }
    if (e.type === 'slam' && e.dmg && v) e.big ? v.grabbed++ : v.thrown++;
    if (e.type === 'strand' && e.from) s.cut++;
    if (e.type === 'wind') s.winds++;
    if (e.type === 'super') s.sups++;
    if (e.type === 'ko') {
      if (e.perfect) this.stat[1 - e.p.idx].unt = 1;
      this.k = { t: 0, n: 0, fin: this.last(), perfect: e.perfect, x: e.p.x, y: e.p.y, side: e.p.face };
      this.k.fin2 = this.view.brute.fin?.id; // a last blow of the winner's own (js/brute.js)
      this.blow();
    }
    if (e.type === 'win' && this.k) this.k.w = this.now();
    if (e.type === 'yield') {
      this.y = { t: 0 };
      this.duck(0.04);
      this.snd.play('strand', 1.2);
      this.snd.play('cloth', 0.8, 0, 0.1);
    }
  }
  /** is this the round that decides the match? */
  last() {
    const F = this.fight();
    return !!F.winner && F.winner.wins + 1 >= F.need;
  }
  now() {
    return this.k ? Math.max(this.k.t, this.k.n / 60) : 0;
  }
  get calm() {
    return this.view.calm;
  }

  // ---- the decisive blow
  blow() {
    const { snd, view } = this,
      c = document.querySelector('#c');
    const own = this.k.fin2,
      still = /^(tomor|suren|hush|erkhem|zairan)$/.test(own),
      late = still ? this.stops() : 0; // theirs are silent until it is over
    if (own !== 'hush') snd.play('ko', 1.15, 0, late);
    if (!/^(suren|hush)$/.test(own)) snd.play('slam', 0.8, 0, late);
    if (!/^(hush|erkhem|zairan)$/.test(own)) snd.play('ooh', 0.9, 0, 0.1 + late); // after his, nobody makes a sound
    this.duck(still ? 0 : 0.05);
    view.burst.material.uniforms.c.value.set('#ffe9c4');
    if (this.view.amp < 1 || still) return;
    // two impact frames, like the ones an animator draws by hand
    c.style.filter = 'grayscale(1) contrast(5) invert(1)';
    setTimeout(() => (c.style.filter = 'grayscale(1) contrast(4)'), 70);
    setTimeout(() => (c.style.filter = ''), 140);
  }
  /** how long the picture stands still at the last blow */
  stops() {
    return (this.k.fin ? 0.26 : 0.15) + this.view.brute.stop;
  }
  duck(v) {
    const m = this.snd.mus?.gain;
    m?.setTargetAtTime(v, this.snd.x.currentTime, 0.12);
  }
  /** how fast the fight runs on screen: stops dead, crawls, then lets go. Called once a frame */
  rate(dt) {
    const k = this.k;
    if (this.y && this.G.screen === 'hud') return this.calm ? 1 : Math.min(1, 0.3 + (this.y.t += dt) * 0.55);
    if (!k || this.G.screen !== 'hud') return 1;
    k.t += dt;
    if (k.time) return 1;
    this.view.brute.frozen = k.t < this.stops() && !this.calm;
    return this.pace(k.t);
  }
  /** the speed t seconds after the knockout */
  pace(t) {
    const k = this.k,
      a = this.stops(),
      own = k.fin2 && !this.calm, // the ground is the point of it, so the body gets there sooner
      b = a + (own ? 0.45 : k.fin ? 0.95 : 0.4),
      s = this.calm ? 0.5 : own ? 0.22 : k.fin ? 0.17 : 0.24;
    return t < a ? (this.calm ? s : 0) : t < b ? s : Math.min(1, s + (t - b) * 2.6);
  }
  /** once for every step of the fight, after its events */
  tick(F) {
    if (F.phase === 'fight' || F.phase === 'ko') {
      if (F.phase === 'fight') this.time++;
      const hp = F.p.map((p) => p.hp);
      if (this.was) hp.forEach((h, i) => h < this.was[i] && (this.stat[1 - i].dmg += Math.round(this.was[i] - h)));
      this.was = hp;
      const r = F.p.map((p) => p.hp / p.hp0);
      for (const i of [0, 1]) if (r[i] < 0.26 && r[1 - i] > r[i] + 0.3) (this.low ??= [])[i] = F.round;
    } else this.was = null;
    const k = this.k;
    if (F.phase === 'yield') this.view.aim = (P, T, asp) => this.aimKnee(F, P, T, asp);
    if (F.phase !== 'ko' || !k) {
      if (k && F.phase !== 'over') this.calmDown();
      return;
    }
    k.n++;
    const w = F.winner,
      l = w && F.other(w),
      t = this.now();
    this.view.aim = (P, T, asp) => this.aimKo(F, P, T, asp);
    if (!w) {
      if (t > 1.7) F.phase = 'over';
      return;
    }
    if (w.state !== 'win') {
      const ready = k.time ? t > 0.9 : t > (k.fin ? 2 : 1.05) && l.state === 'ground' && l.f > (k.fin2 ? 34 : 6);
      F.pt = ready || t > (k.fin2 ? 3.6 : 2.8) ? Math.max(F.pt, 71) : Math.min(F.pt, 60);
      return;
    }
    F.pt = Math.min(F.pt, 100);
    if (!k.clip) {
      if (F.round === 1) this.first = w.idx;
      const back = this.low?.[w.idx] === F.round || (k.fin && F.need > 1 && this.first === l.idx); // nearly down, or one round behind
      if (back) this.come[w.idx] = 1;
      k.clip = k.perfect || back ? 'win2' : 'win';
      if (k.fin) return void (F.phase = 'over'); // js/victory.js has the rest
      this.duck(0.34);
      this.snd.play('cheer', 0.8);
      this.view.stage.cheer = 4;
    }
    const a = this.view.actors[w.idx];
    this.beat(a, k.clip, w.f);
    if (t - k.w > 1) F.phase = 'over'; // a round is not a match: a second of attitude, then on
  }
  /** she is on one knee: no blow, no cheering. The camera goes down to where she is and waits */
  aimKnee(F, P, T, asp) {
    const [me, her] = F.p,
      d = Math.max(0, Math.sign(her.x - me.x) || 1),
      s = d ? 1 : -1,
      near = her.state === 'knee' ? 1 : her.state === 'sink' ? ease(her.f / 60) : 0,
      x = her.x - s * (0.55 - 0.35 * near);
    P.set(x - s * 0.5 * near, 1.1 - 0.2 * near, this.far(2.9 - 0.9 * near, 2.3 - 0.6 * near, asp));
    T.set(x, 0.95 - 0.15 * near, 0);
    return { k: 0.035 };
  }
  calmDown() {
    this.y = null;
    this.k = null;
    this.low = null;
    this.view.aim = null;
    this.duck(0.34);
  }
  /** straight to what comes after: the next round, or the results */
  leap() {
    const F = this.fight(),
      fin = this.k.fin;
    let n = 0;
    while (F.phase === 'ko' && F.winner && F.winner.state !== 'win' && n++ < 500) {
      F.pt = Math.max(F.pt, 71);
      F.step([{}, {}]);
    }
    const w = F.winner?.idx;
    if (w !== undefined && F.round === 1) this.first = w;
    if (this.low?.[w] === F.round || (fin && F.need > 1 && this.first === 1 - w)) this.come[w] = 1;
    F.phase = 'over';
    this.over();
    if (fin && this.res) this.go('poster');
  }
  pose(p) {
    const k = this.k;
    return k?.clip && p.state === 'win' ? k.clip : p.clip;
  }
  mood(p) {
    const F = this.fight();
    if (F?.phase !== 'ko' || p !== F.winner || p.state !== 'win') return undefined;
    return this.shouts(p.id, this.pose(p), p.f) ? 'shout' : undefined;
  }
  shouts(id, clip, f) {
    return SHOUT[id]?.[clip]?.some(([a, b]) => f >= a && f <= b);
  }
  beat(a, clip, f) {
    for (const [n, s, v, fx] of BEATS[a.id]?.[clip] || []) if (n === f) this.beatFx(a, s, v, fx);
  }
  beatFx(a, s, v, fx) {
    const x = a.root.position.x,
      z = a.root.position.z,
      X = this.view.fx;
    this.snd.play(s, v, (x - this.view.camP.x) / 3.2);
    if (fx === 'quake') {
      X.quake(x, 0);
      this.view.shake = Math.max(this.view.shake, 0.08);
    }
    if (fx === 'dust') X.puff(x, 0, 9, 0.04);
    if (fx === 'puff') X.puff(x + 0.3, 0, 3, 0.03, 0.12);
    if (fx === 'roar') {
      this.view.shake = Math.max(this.view.shake, 0.14);
      for (let i = 0; i < 3; i++)
        X.add.emit({ x, y: 1.9, z: z + 0.3, k: 2, s: 0.3 + i * 0.15, gs: 0.05, life: 18, r: 1, gc: 0.5, b: 0.2, a: 0.6 });
    }
    if (fx === 'ring') {
      const h = a.at('drum', _a);
      for (const [q, g] of [
        [0.12, 0.045],
        [0.08, 0.026],
      ])
        X.add.emit({ x: h.x, y: h.y, z: h.z + 0.1, k: 2, s: q, gs: g, life: 20, r: 0.5, gc: 0.85, b: 1, a: 0.8 });
    }
  }
  // ---- cameras. Distances are worked out from what must fit, so every shape of screen gets the same picture
  far(w, h, asp) {
    return Math.max(h / 2 / TAN, w / 2 / (TAN * asp));
  }
  aimKo(F, P, T, asp) {
    const k = this.k;
    if (!k) return null;
    const w = F.winner,
      l = w && F.other(w),
      t = this.now(),
      m = this.calm ? 0 : 1;
    if (!w) {
      const [a, b] = F.p;
      P.set((a.x + b.x) / 2, 1.2, this.far(Math.abs(a.x - b.x) + 2.2, 2.4, asp));
      T.set((a.x + b.x) / 2, 1, 0);
      return { k: 0.06 };
    }
    if (w.state !== 'win') {
      const mid = (w.x + l.x) / 2,
        gap = Math.abs(w.x - l.x);
      if (k.time) {
        P.set(mid, 1.2, this.far(gap + 2.2, 2.5, asp));
        T.set(mid, 1.02, 0);
        return { k: 0.06 };
      }
      // the blow itself from close by, then let it out to follow the fall
      const out = ease((t - (k.fin2 ? this.stops() + 0.3 : k.fin ? 1.1 : 0.5)) / (k.fin2 ? 0.5 : 0.7)),
        big = Math.max(TALL[w.id], TALL[l.id]) / 2.2,
        d0 = this.far(Math.min(gap, 1.6) + 1.1, 1.75 * big, asp),
        d1 = this.far(gap + 2, 2.5 * big, asp),
        [up, near, side, roll, dark, rays] = (m && LAST[k.fin2]) || [0.62, 1, 0.8, 0.07, 0.7, 0.8],
        d = d0 * near * (1 - 0.1 * Math.min(1, t)) * (1 - out) + d1 * out,
        y = 1.12 * big + l.y * 0.45;
      P.set(mid + w.face * side * (1 - out) * m, up * (1 - out) + 1.12 * out + l.y * 0.2, d);
      T.set(mid + l.y * 0, y * (1 - out * 0.12), 0);
      this.view.burst.position.set(l.x, l.y + 1.05, -1.4);
      return {
        k: t < 0.05 ? 1 : 0.22,
        dim: t < 0.9 ? dark * (1 - out) : 0,
        br: t < 0.75 ? rays * m : 0,
        roll: -w.face * roll * (1 - out) * m,
      };
    }
    return this.hero(w.id, w.x, w.face, w.f, P, T, asp, k);
  }
  /** a second of the winner, from below */
  hero(id, x, face, f, P, T, asp, mem) {
    const t = f / 60,
      ox = id === 'salkhi' ? face * 0.25 : 0,
      tall = id === 'suren' ? 3.95 : TALL[id] || 2.3; // she looks up at the end of the banner, and so do we
    P.set(x + ox + face * (1.5 - t * 0.35), 0.42, this.far(WIDE[id] || 2, tall, asp) * 0.97 - t * 0.12);
    T.set(x + ox, tall * 0.47, 0);
    const cut = !mem.shot;
    mem.shot = 1;
    return { k: cut ? 1 : 0.2 };
  }

  // ---- the results
  /** w: who won (0 or 1). acts: the buttons, as sheet() takes them */
  finish(w, acts) {
    const { view, G } = this,
      [a, b] = [view.actors[w], view.actors[1 - w]],
      hum = this.humans();
    if (hum === 1) {
      this.streak = w === 0 ? +this.store.get('streak', 0) + 1 : 0;
      this.store.set('streak', this.streak);
    } else {
      this.pair = this.pair?.w === w && this.pair.key === G.p.join() ? { ...this.pair, n: this.pair.n + 1 } : { w, key: G.p.join(), n: 1 };
      this.streak = this.pair.n;
    }
    this.k = null;
    this.low = null;
    view.mode = 'out';
    view.clearProj(true); // the broken ground stays under the one who lies there
    this.show('win');
    this.el.classList.remove('wait');
    this.el.querySelector('#winH').textContent = this.tx(this.touch ? W.skipT : W.skip);
    this.res = { w, acts, a, b, step: 'move', t: 0, lost: hum === 1 && w === 1 };
    for (const q of [a, b]) {
      q.trail.pts.length = q.trail2.pts.length = 0;
      q.root.visible = true;
      q.hurtT = 0;
    }
    this.snd.hush();
    this.vic.begin(this.res);
  }
  /** move, poster, C: the results */
  go(step) {
    const r = this.res;
    if (step === 'poster' && !r.still) this.vic.jump();
    r.step = step;
    r.shown = 0;
    this.el.classList.remove('wait');
    if (step !== 'C') return;
    r.guard = performance.now() + 260;
    if (this.G.demo) return r.acts[0][1]();
    this.sheet(() => this.panel(), r.acts);
    document.querySelector('#over').classList.add('res');
    this.vic.lift();
  }
  /** nothing moves any more, and nothing needs to be drawn */
  get still() {
    return !!this.res?.still;
  }
  stop() {
    if (this.k || this.res || this.y) this.calmDown();
    if (!this.res) return;
    this.res = null;
    this.vic.stop();
    this.view.brute.clear();
    this.snd.hush();
    document.querySelector('#over').classList.remove('res');
  }
  update(dt) {
    const r = this.res;
    if (!r) return;
    this.vic.update(dt);
    if (r.still && r.step === 'move') this.go('poster');
    if (r.step !== 'C') {
      // only a button that was up a moment ago: not one still held down from the fight
      const down = rawPads()
        .flatMap((p) => (p ? p.buttons.map((b, i) => b.pressed && p.index * 32 + i + 1) : []))
        .filter(Boolean);
      if (r.pads && down.some((b) => !r.pads.includes(b))) this.press();
      r.pads = down;
    }
    if (r.step !== 'poster') return;
    r.shown += dt;
    if (r.shown > 1.2) this.el.classList.add('wait');
    if ((r.next && r.shown > 0.45) || (this.G.demo && r.shown > 6)) this.go('C');
  }
  tip() {
    const F = this.fight(),
      p = F.p[0],
      s = {
        ...this.stat[0],
        full: !this.stat[0].sups && p.meter >= 200 ? 1 : 0,
        saved: !this.stat[0].winds ? p.st : 0,
        late: p.dead ? 0 : 1,
        none: 0,
      };
    // the one that happened most, measured against how much of it is normal
    let best = null,
      top = -1;
    for (const q of TIPS) {
      const v = q[1] ? s[q[0]] / q[1] : 0.5;
      if ((v >= 1 || !q[1]) && v > top) [top, best] = [v, q];
    }
    return this.tx(best[2](s[best[0]], (b) => this.key(b)));
  }
  panel() {
    const r = this.res,
      { tx, stat } = this,
      p = this.fight().p,
      sec = Math.round(this.time / 60),
      n = (x, y) => (x > y ? `<i>${x}</i>` : x),
      col = (k, x, y) => `<b>${n(x, y)}<em>:</em>${n(y, x)}</b>`,
      B = [];

    if (this.streak > 1) B.push(`${this.streak} ${tx(W.streak)}`);
    const K = ['combo', 'dmg', 'cut'],
      why = r.lost ? `<q>${shown(tx(p[0].c.lose))}</q><span><b>${tx(W.tip)}.</b> ${this.tip()}</span>` : '',
      bdg = B.length ? `<div class="bdg">${B.map((b) => `<b>${b}</b>`).join('')}</div>` : '';
    return `<div class="sts">${K.map((k) => col(k, stat[0][k], stat[1][k])).join('')}<b>${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}</b>${[...K, 'time'].map((k) => `<span>${tx(W[k])}</span>`).join('')}</div>${why || bdg ? `<div class="why">${bdg}${why}</div>` : ''}`;
  }
}
