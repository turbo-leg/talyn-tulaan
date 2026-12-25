// Settings: what the player can change, how it is saved, and the screen for it.
import { T, CHARS } from './data.js';
import {
  MAP,
  DIRS,
  ACTS,
  LAYOUTS,
  PADS,
  setMap,
  layoutName,
  useLayout,
  bind,
  bindPad,
  padFree,
  reserved,
  keyLabel,
  padLabel,
  codeName,
  padName,
} from './input.js';

const DEF = {
    music: 8,
    fx: 8,
    voice: 8,
    shake: null,
    need: 2,
    time: 75,
    big: false,
    side: 'left',
    size: 'm',
    clear: 10,
    dev: false,
    skipF: true,
    hold: false,
  },
  SIZE = { s: 0.86, m: 1, l: 1.2 },
  AMP = { full: 1, low: 0.4, off: 0 },
  step = (v, lo) => Number.isInteger(v) && v >= lo && v <= 10,
  OK = {
    music: (v) => step(v, 0),
    fx: (v) => step(v, 0),
    voice: (v) => step(v, 0),
    shake: (v) => v === null || Object.hasOwn(AMP, v),
    need: (v) => [1, 2, 3].includes(v),
    time: (v) => [0, 45, 75, 99].includes(v), // 0 is endless
    big: (v) => typeof v === 'boolean',
    dev: (v) => typeof v === 'boolean',
    skipF: (v) => typeof v === 'boolean',
    hold: (v) => typeof v === 'boolean',
    side: (v) => v === 'left' || v === 'right',
    size: (v) => Object.hasOwn(SIZE, v),
    clear: (v) => step(v, 3),
  };
/** keeps what is valid in a saved value and fills the rest with defaults */
export function clean(raw) {
  let v = raw;
  if (typeof v === 'string')
    try {
      v = JSON.parse(v);
    } catch {
      v = null;
    }
  if (!v || typeof v !== 'object') v = {};
  if (typeof v.shake === 'boolean') v = { ...v, shake: v.shake ? 'full' : 'off' }; // saved before there was a middle
  const o = {};
  for (const k in DEF) o[k] = OK[k](v[k]) ? v[k] : DEF[k];
  return { ...o, map: v.map };
}
const KEY = 'tt.settings';
let env = null;
export const prefs = { ...DEF };
export function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify({ v: 1, ...prefs, map: MAP }));
  } catch {}
}
/** loads the saved settings and puts them in force; env is { snd, view, inp } */
export function init(e) {
  env = e;
  let raw = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {}
  const { map, ...o } = clean(raw);
  Object.assign(prefs, o);
  setMap(map);
  apply();
}
const still = () => matchMedia('(prefers-reduced-motion:reduce)').matches,
  shakes = () => prefs.shake ?? (still() ? 'off' : 'full');
function apply() {
  const loud = (n) => (n / 8) ** 1.6,
    h = document.documentElement;
  env.snd.levels({ music: loud(prefs.music), fx: loud(prefs.fx), voice: loud(prefs.voice) });
  env.view.amp = AMP[shakes()];
  env.view.calm = !env.view.amp;
  h.classList.toggle('lg', prefs.big);
  h.classList.toggle('flip', prefs.side === 'right');
  h.style.setProperty('--ts', SIZE[prefs.size]);
  h.style.setProperty('--to', prefs.clear / 10);
}
/** rounds and time for a fight between two people, or against the computer. Story and legend road have their own. */
export const versus = () => ({ need: prefs.need, time: prefs.time || 1e6 });

// ---------- the screen
const S = {
  keys: ['Keys', 'Товч'],
  pad: ['Gamepad', 'Гэймпад'],
  touch: ['Touch', 'Дэлгэц'],
  sound: ['Sound', 'Дуу'],
  game: ['Game', 'Тоглоом'],
  dev: ['Developer mode', 'Хөгжүүлэгчийн горим'],
  skipF: ['Skip story fights', 'Түүхийн тулааныг алгасах'],
  hold: ['Lines wait for you', 'Мөр бүр чамайг хүлээнэ'],
  devT: [
    'In the story: every line shows its id and the other language, and a fight has a skip button. Story in the main menu lets you jump to any night.',
    'Түүхэнд мөр бүрийн дугаар, нөгөө хэл дээрх нь харагдана. Тулаанд алгасах товч гарна. Үндсэн цэсний «Түүх» дотроос дурын шөнө рүү орж болно.',
  ],
  who: ['Players', 'Тоглогч'],
  solo: ['Alone', 'Ганцаараа'],
  two: ['Two players', 'Хоёулаа'],
  layout: ['Layout', 'Байрлал'],
  wasd: ['WASD', 'WASD'],
  arrows: ['Arrows', 'Сумтай товч'],
  laptop: ['One laptop', 'Нэг зөөврийн'],
  numpad: ['With number pad', 'Тоон товчтой'],
  arcade: ['Arcade', 'Аркад'],
  face: ['Specials on A and B', 'Мэх A, B дээр'],
  own: ['Your own', 'Өөрийн'],
  reset: ['Reset to default', 'Анхных руу буцаах'],
  u: ['Jump', 'Үсрэх'],
  d: ['Crouch', 'Суух'],
  l: ['Left', 'Зүүн тийш'],
  r: ['Right', 'Баруун тийш'],
  pick: ['Choose an action, then press its new key.', 'Үйлдлээ сонгоод шинэ товчоо дар.'],
  pickP: ['Choose an action, then press its new button.', 'Үйлдлээ сонгоод гэймпадын шинэ товчоо дар.'],
  press: ['{a}: press the new key. Esc cancels.', '{a}: шинэ товчоо дар. Болих бол Esc.'],
  pressP: ['{a}: press the new button. Start or Esc cancels.', '{a}: шинэ товчоо дар. Болих бол Start эсвэл Esc.'],
  got: ['{a} is now {k}.', '{a}: одоо {k}.'],
  swap: ['{a} is now {k}. {b} had that one, so it moved to {o}.', '{a}: одоо {k}. Түүнийг ашиглаж байсан «{b}» {o} дээр шилжлээ.'],
  bad: ['That key belongs to the browser. Press another.', 'Энэ товчийг хөтөч өөрөө ашигладаг. Өөр товч дар.'],
  badP: ['Start pauses and the cross moves. Press another.', 'Start түр зогсоож, чагт хөдөлгөдөг. Өөр товч дар.'],
  share: [
    'Each player has one half of the keyboard. The number pad works for player 2 as well.',
    'Тоглогч бүр гарын нэг талыг эзэлнэ. Тоон товч бас 2-р тоглогчийнх.',
  ],
  ghost: [
    'If a press goes missing while you both hold keys, the keyboard has reached its limit. A gamepad for one of you solves it.',
    'Хоёулаа зэрэг дарахад зарим товч мэдрэхгүй бол энэ нь гарын өөрийнх нь хязгаар. Нэг нь гэймпадаар тоглоорой.',
  ],
  none: ['No gamepad found. Plug one in and press any button on it.', 'Гэймпад алга. Залгаад аль нэг товчийг нь дар.'],
  found: ['Connected', 'Холбогдсон'],
  padT: [
    'The stick or the cross moves. Heavy punch and heavy kick together also call the wind. In Two players, a single gamepad is player 2.',
    'Савх эсвэл чагтаар хөдөлнө. Хүнд цохилт, хүнд өшиглөлтийг зэрэг дарвал бас салхи дуудна. Хоёр тоглогчийн үед ганц гэймпад 2-р тоглогчийнх.',
  ],
  music: ['Music', 'Хөгжим'],
  fx: ['Effects', 'Чимээ'],
  voice: ['Voices', 'Хоолой'],
  all: ['All sound', 'Бүх дуу'],
  on: ['On', 'Нээлттэй'],
  off: ['Off', 'Хаалттай'],
  shake: ['Shake and flashes', 'Дэлгэц чичрэх, гялсхийх'],
  full: ['Full', 'Бүтэн'],
  low: ['Low', 'Бага'],
  big: ['Text size', 'Үсгийн хэмжээ'],
  normal: ['Normal', 'Энгийн'],
  large: ['Large', 'Том'],
  need: ['Rounds to win', 'Ялах даваа'],
  time: ['Round time', 'Давааны хугацаа'],
  endless: ['Endless', 'Хязгааргүй'],
  versusT: [
    'Rounds and time count in Fight the computer and Two players. The story and Legend road keep their own.',
    'Даваа, хугацааны тохиргоо «Компьютертэй тулалдах», «Хоёр тоглогч» хэсэгт үйлчилнэ. Түүх, Домгийн зам өөрийн дүрэмтэй.',
  ],
  side: ['Movement pad', 'Хөдлөх дугуй'],
  left: ['Left', 'Зүүн талд'],
  right: ['Right', 'Баруун талд'],
  size: ['Size', 'Хэмжээ'],
  s: ['Small', 'Жижиг'],
  m: ['Medium', 'Дунд'],
  lBig: ['Large', 'Том'],
  clear: ['Visibility', 'Тод байдал'],
};
const isTouch = () => matchMedia('(any-pointer:coarse)').matches;
const TABS = () => ['keys', 'pad', ...(isTouch() ? ['touch'] : []), 'sound', 'game'];
/** whether the arrow keys move the lone player as well */
export const arrowsToo = () => MAP.solo[0].u[0] !== 'ArrowUp' && MAP.solo[0].u.includes('ArrowUp');
/** the ready-made layout in force, by name */
export const layoutTitle = (kind, L) => S[layoutName(kind) || 'own'][L];

/** the element to go to from `cur` with an arrow, by where things are on the screen; undefined when there is nothing that way */
export function near(list, cur, k) {
  const a = cur.getBoundingClientRect(),
    v = k === 'up' || k === 'down',
    s = k === 'down' || k === 'right' ? 1 : -1;
  let best,
    min = Infinity;
  for (const e of list) {
    if (e === cur) continue;
    const b = e.getBoundingClientRect(),
      dx = (b.left + b.right - a.left - a.right) / 2,
      dy = (b.top + b.bottom - a.top - a.bottom) / 2,
      gapX = Math.max(0, b.left - a.right, a.left - b.right),
      main = (v ? dy : dx) * s;
    if (main < 4 || (v ? Math.abs(dy) < Math.min(a.height, b.height) * 0.6 : Math.abs(dy) > Math.min(a.height, b.height) * 0.6)) continue;
    const d = v ? main + gapX * 2 + Math.abs(dx) * 0.1 : main;
    if (d < min) {
      min = d;
      best = e;
    }
  }
  return best;
}

let tab = null,
  who = 'solo';
/** Builds the settings screen inside `box`. Returns { draw, nav, close }; done() is called when the player goes back. */
export function screen({ box, lang, done, open, two }) {
  const { inp, snd } = env;
  let cur = null,
    cap = null,
    note = '';
  if (open) tab = open;
  if (!TABS().includes(tab)) tab = isTouch() && !matchMedia('(any-pointer:fine)').matches ? 'touch' : 'keys';
  if (two !== undefined) who = two ? 'two' : 'solo';
  const L = () => lang(),
    s = (k, o) => S[k][L()].replace(/\{(\w)\}/g, (_, q) => o[q]),
    nameOf = (a) => (S[a] && DIRS.includes(a) ? S[a] : T[a])[L()],
    seg = (id, now, opts) =>
      `<div class="seg" role="group" aria-label="${s(id)}">${opts.map(([v, txt]) => `<button data-f="${id}:${v}" aria-pressed="${v === now}">${txt}</button>`).join('')}</div>`,
    named = (l) => l.map((k) => [k, s(k)]),
    onOff = (id, v) =>
      row(
        id,
        seg(id, v, [
          [true, s('on')],
          [false, s('off')],
        ]),
      ),
    row = (id, ctl) => `<div class="rowS"><span>${s(id)}</span>${ctl}</div>`,
    slide = (id, lo) =>
      row(
        id,
        `<div class="sl"><input type="range" min="${lo}" max="10" step="1" value="${prefs[id]}" data-f="${id}" aria-label="${s(id)}" style="--v:${((prefs[id] - lo) / (10 - lo)) * 100}%"><output>${prefs[id]}</output></div>`,
      ),
    capB = (id, a, txt) =>
      `<button class="capS${cap === id ? ' wait' : ''}" data-f="${id}"><span>${nameOf(a)}</span><kbd>${cap === id ? '…' : txt}</kbd></button>`,
    noteP = (txt) => `<p class="note" role="status">${note || txt}</p>`,
    layouts = (kind, names) => {
      const now = layoutName(kind);
      return row(
        'layout',
        seg('layout', now, named(names)) +
          (now ? '' : `<em>${s('own')}</em>`) +
          `<button class="btn" data-f="reset">${s('reset')}</button>`,
      );
    };
  const PAGE = {
    keys() {
      const grid = (w) =>
        `<div class="caps">${[...DIRS, ...ACTS].map((a) => capB(`cap:${w}:${a}`, a, keyLabel(w, a, who === 'two'))).join('')}</div>`;
      return (
        `<div class="duo">${row('who', seg('who', who, named(['solo', 'two'])))}${layouts(who, Object.keys(LAYOUTS[who]))}</div>` +
        noteP(s('pick')) +
        (who === 'two'
          ? `<div class="pairS"><div><h3>${T.pl1[L()]}</h3>${grid(0)}</div><div><h3>${T.pl2[L()]}</h3>${grid(1)}</div></div><p>${layoutName('two') === 'laptop' ? s('share') + ' ' : ''}${s('ghost')}</p>`
          : grid(0))
      );
    },
    pad() {
      const p = [...(navigator.getGamepads?.() || [])].find(Boolean);
      return (
        `<p>${p ? `${s('found')}: <b></b>` : s('none')}</p>` +
        layouts('pad', Object.keys(PADS)) +
        noteP(s('pickP')) +
        `<div class="caps">${ACTS.map((a) => capB(`cap:p:${a}`, a, padLabel(a))).join('')}</div><p>${s('padT')}</p>`
      );
    },
    touch: () =>
      `<div class="tch"><div>${row('side', seg('side', prefs.side, named(['left', 'right'])))}${row('size', seg('size', prefs.size, [...named(['s', 'm']), ['l', s('lBig')]]))}${slide('clear', 3)}</div><div class="pv" inert aria-hidden="true"><div>${document.querySelector('#pads').innerHTML}</div></div></div>`,
    sound: () => onOff('all', snd.on) + slide('music', 0) + slide('fx', 0) + slide('voice', 0),
    game: () =>
      row(
        'need',
        seg(
          'need',
          prefs.need,
          [1, 2, 3].map((n) => [n, n]),
        ),
      ) +
      row(
        'time',
        seg(
          'time',
          prefs.time,
          [45, 75, 99, 0].map((n) => [n, n || s('endless')]),
        ),
      ) +
      `<p>${s('versusT')}</p>` +
      row('shake', seg('shake', shakes(), named(['full', 'low', 'off']))) +
      row(
        'big',
        seg('big', prefs.big, [
          [false, s('normal')],
          [true, s('large')],
        ]),
      ) +
      onOff('dev', prefs.dev) +
      (prefs.dev ? onOff('skipF', prefs.skipF) + onOff('hold', prefs.hold) + `<p>${s('devT')}</p>` : ''),
  };
  const all = () => [...box.querySelectorAll('[data-f]')].filter((e) => e.offsetParent),
    find = (id) => all().find((e) => e.dataset.f === id);
  function hot(e, quiet) {
    if (!e) return;
    all().forEach((x) => x.classList.toggle('hot', x === e));
    cur = e.dataset.f;
    if (quiet) return;
    e.focus({ preventScroll: true });
    if (!e.closest('.setH')) e.scrollIntoView({ block: 'nearest' });
  }
  function draw(top) {
    const y = top === true ? 0 : box.scrollTop;
    box.innerHTML = `<div class="set"><div class="setH"><div><h2 class="big">${T.settings[L()]}</h2><button class="btn" data-f="back">${T.back[L()]}</button></div><div class="setT">${TABS()
      .map((k) => `<button data-f="tab:${k}" aria-pressed="${k === tab}">${s(k)}</button>`)
      .join('')}</div></div>${PAGE[tab]()}</div>`;
    const id = tab === 'pad' && box.querySelector('p b');
    if (id) id.textContent = [...navigator.getGamepads()].find(Boolean).id.replace(/\s*\(.*$/, ''); // comes from the device: text, never markup
    const root = box.firstElementChild;
    root.onclick = (e) => {
      const b = e.target.closest('[data-f]');
      if (b && b.tagName === 'BUTTON') press(b.dataset.f);
    };
    root.oninput = (e) => set(e.target.dataset.f, +e.target.value, e.target);
    root.onpointermove = (e) => {
      // only a mouse that really moved: a redraw under a resting one must not steal the place of the keyboard
      const b = e.pointerType === 'mouse' && (e.movementX || e.movementY) && e.target.closest('[data-f]');
      if (b && b.dataset.f !== cur) hot(b, true);
    };
    root.onfocusin = (e) => e.target.dataset.f && hot(e.target, true);
    box.scrollTop = y;
    hot(find(cur) || find('tab:' + tab), !document.activeElement || document.activeElement === document.body ? false : true);
  }
  const sample = {
    fx: () => snd.play('punch_h'),
    voice: () => snd.say('win_nomin', 'nomin', CHARS.nomin.win[L()], L() ? 'mn' : 'en'),
  };
  function set(id, v, el) {
    if (prefs[id] === v) return;
    prefs[id] = v;
    apply();
    save();
    if (!el) return draw();
    el.style.setProperty('--v', ((v - el.min) / (el.max - el.min)) * 100 + '%');
    el.nextElementSibling.textContent = v;
    clearTimeout(sample.t);
    sample.t = setTimeout(() => inp.active || sample[id]?.(), 160);
  }
  function stop() {
    cap = null;
    inp.grab = null;
  }
  /** wait for the new key or button of one action */
  function listen(id) {
    const [, w, a] = id.split(':'),
      pad = w === 'p',
      end = (txt) => {
        stop();
        note = txt;
        draw();
      },
      say = (r, k, label) => {
        save();
        snd.play('ui_ok');
        const n = (o) => nameOf(o.act) + (!pad && who === 'two' && o.who !== +w ? ` (${T[o.who ? 'pl2' : 'pl1'][L()]})` : '');
        end(r ? s('swap', { a: nameOf(a), k, b: n(r), o: label(r) }) : s('got', { a: nameOf(a), k }));
      };
    cap = id;
    note = s(pad ? 'pressP' : 'press', { a: nameOf(a) });
    inp.grab = {
      key(code) {
        if (code === 'Escape') return end('');
        if (pad) return;
        if (reserved(code)) {
          note = s('bad');
          return draw();
        }
        say(bind(who, +w, a, code), codeName(code), (r) => keyLabel(r.who, r.act, who === 'two'));
      },
      pad(n) {
        if (!pad || n === 9) return end('');
        if (!padFree(n)) {
          note = s('badP');
          return draw();
        }
        say(bindPad(a, n), padName(n), (r) => padLabel(r.act));
      },
    };
    draw();
  }
  function press(id) {
    const [k, v] = id.split(':'),
      again = cap === id;
    stop();
    note = '';
    cur = id;
    if (k === 'back') {
      snd.play('ui_ok');
      return done();
    }
    if (k === 'cap') {
      if (again) return draw();
      return listen(id);
    }
    snd.play('ui_move');
    if (k === 'tab') {
      tab = v;
      return draw(true);
    }
    if (k === 'who') who = v;
    if (k === 'layout' || k === 'reset') {
      const kind = tab === 'pad' ? 'pad' : who;
      useLayout(kind, k === 'layout' ? v : { solo: 'wasd', two: 'laptop', pad: 'arcade' }[kind]);
      save();
    }
    if (k === 'all' && String(snd.on) !== v) {
      snd.start();
      snd.toggle();
    }
    if (k in DEF) set(k, v === 'true' ? true : v === 'false' ? false : k === 'need' || k === 'time' ? +v : v);
    draw();
  }
  function nav(k) {
    if (k === 'esc' || k === 'back') return press('back');
    const now = find(cur) || find('tab:' + tab),
      head = now.closest('.setH');
    if (k === 'ok') return now.tagName === 'BUTTON' && press(now.dataset.f);
    if (now.type === 'range' && (k === 'left' || k === 'right')) {
      now.value = +now.value + (k === 'right' ? 1 : -1);
      return set(cur, +now.value, now);
    }
    // the header stays in view while the rest scrolls, so the two are searched one after the other
    const body = all().filter((e) => !e.closest('.setH')),
      top = all().filter((e) => e.closest('.setH')),
      to = near(head ? top : body, now, k) || (head && k === 'down' ? body[0] : !head && k === 'up' ? find('tab:' + tab) : null);
    if (!to) return;
    snd.play('ui_move');
    if (!head && k === 'up' && to.closest('.setH')) box.scrollTop = 0;
    hot(to);
  }
  const plug = () => tab === 'pad' && !cap && draw();
  addEventListener('gamepadconnected', plug);
  addEventListener('gamepaddisconnected', plug);
  return {
    draw: () => {
      stop();
      note = '';
      draw();
    },
    nav,
    close() {
      stop();
      removeEventListener('gamepadconnected', plug);
      removeEventListener('gamepaddisconnected', plug);
    },
  };
}
