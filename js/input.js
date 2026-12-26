// Keyboard, gamepad and touch, merged into one input object per player.
// The current mapping lives here too: keyLabel(), padLabel() and promptLabel() say what to print on a button.
import { Stick, Repeat, norm, okMap } from './stick.js';
export const DIRS = ['u', 'l', 'd', 'r'],
  ACTS = ['lp', 'hp', 'lk', 'hk', 'sp', 'su', 'wi', 'th', 'dash'];
const ALL = [...DIRS, ...ACTS],
  mapOf = (s) => Object.fromEntries(s.split(' ').map((q, i) => [ALL[i], q.split('/')])),
  ARROWS = 'ArrowUp ArrowLeft ArrowDown ArrowRight',
  WASD = 'KeyW KeyA KeyS KeyD',
  RIGHT = 'KeyU KeyI KeyJ KeyK KeyL KeyO KeyH/KeyY KeyP Space';
/** Ready-made layouts. An action has one or more keys, and the first one is the one printed on screen. */
export const LAYOUTS = {
  solo: {
    wasd: [mapOf(`KeyW/ArrowUp KeyA/ArrowLeft KeyS/ArrowDown KeyD/ArrowRight ${RIGHT}`)],
    arrows: [mapOf(`${ARROWS} KeyQ KeyW KeyA KeyS KeyD KeyE KeyF KeyR Space`)],
  },
  // Both halves of a keyboard without a number pad. Most keyboards wire R T F G V B to one line and I K , to another, so one attack
  // from each player never lands on the wiring of the keys the other is holding (tests/input.mjs checks it). The number pad works too.
  two: {
    laptop: [
      mapOf(`${WASD} KeyR KeyT KeyF KeyG KeyH KeyY KeyB KeyV Space`),
      mapOf(
        `${ARROWS} KeyI/Numpad4 KeyO/Numpad5 KeyK/Numpad1 KeyL/Numpad2 Semicolon/Numpad3 KeyP/Numpad6 Period/Numpad7 Comma/Numpad0 Slash/NumpadDecimal`,
      ),
    ],
    numpad: [
      mapOf(`${WASD} ${RIGHT}`),
      mapOf(`${ARROWS} Numpad4 Numpad5 Numpad1 Numpad2 Numpad3 Numpad6 Numpad7/NumpadAdd Numpad0 NumpadDecimal`),
    ],
  },
};
const padOf = (s) => Object.fromEntries(s.split(' ').map((q, i) => [ACTS[i], q.split('/').map(Number)]));
/** gamepad buttons by standard number: 0 A, 1 B, 2 X, 3 Y, 4 LB, 5 RB, 6 LT, 7 RT, 10 and 11 the sticks. quick is what a new player gets:
    the wind has a shoulder of its own, and a click of the stick dashes the way it is pushed */
export const PADS = { quick: padOf('2 3 0 1 5 7 6 4 10/11'), arcade: padOf('2 3 0 1 5 7 10/11 4 6'), face: padOf('2 3 4 5 0 1 7 6 10/11') };
const PADDIR = { 12: 'u', 13: 'd', 14: 'l', 15: 'r' },
  copy = (v) => JSON.parse(JSON.stringify(v));

/** what is in force now. Change it with bind() and bindPad(), so that nothing is ever left without a key. */
export const MAP = { solo: copy(LAYOUTS.solo.wasd), two: copy(LAYOUTS.two.laptop), pad: copy(PADS.quick), raw: {} }; // raw: what the player told us about gamepads that the browser does not know, by their name
const now = {
  two: false,
  device: globalThis.matchMedia?.('(pointer:coarse)').matches ? 'touch' : 'key',
  layout: null,
  pad: -1, // the gamepad used last
  seat: [null, null],
  key: [0, 0], // when each of two players last used the keyboard, and each gamepad its buttons
  hand: {},
  look: { art: 'auto', ok: 'auto' },
};
globalThis.navigator?.keyboard
  ?.getLayoutMap?.()
  .then((m) => (now.layout = m))
  .catch(() => {});

/** keys that must stay with the browser or with the menus */
export const reserved = (code) => !code || /^(Escape|F\d+|Meta|OS|Control|Alt|ContextMenu|Tab|CapsLock|NumLock|Unidentified)/.test(code);
const okMaps = (ms, n) =>
  Array.isArray(ms) &&
  ms.length === n &&
  ms.every((m) => m && ALL.every((a) => Array.isArray(m[a]) && m[a].length && m[a].every((c) => typeof c === 'string' && !reserved(c)))) &&
  distinct(ms.flatMap((m) => ALL.flatMap((a) => m[a])));
const distinct = (l) => new Set(l).size === l.length;
/** takes a saved mapping, and keeps the default for any part of it that is damaged */
export function setMap(v) {
  MAP.solo = copy(okMaps(v?.solo, 1) ? v.solo : LAYOUTS.solo.wasd);
  MAP.two = copy(okMaps(v?.two, 2) ? v.two : LAYOUTS.two.laptop);
  const p = v?.pad,
    ok =
      p &&
      ACTS.every((a) => Array.isArray(p[a]) && p[a].length && p[a].every((n) => Number.isInteger(n) && padFree(n))) &&
      distinct(ACTS.flatMap((a) => p[a]));
  MAP.pad = copy(ok ? p : PADS.quick);
  MAP.raw = Object.fromEntries(Object.entries(v?.raw && typeof v.raw === 'object' ? v.raw : {}).filter(([, m]) => okMap(m)));
}
/** Start pauses and the cross moves, so neither can be given away */
export const padFree = (n) => n >= 0 && n < 17 && n !== 9 && !PADDIR[n];
/** the name of the ready-made layout in force, or undefined when the player changed it */
export const layoutName = (kind) => {
  const all = kind === 'pad' ? PADS : LAYOUTS[kind];
  return Object.keys(all).find((k) => JSON.stringify(all[k]) === JSON.stringify(MAP[kind]));
};
export const useLayout = (kind, name) => (MAP[kind] = copy((kind === 'pad' ? PADS : LAYOUTS[kind])[name]));
/** gives `key` to an action. If another action had it, that one gets the old key: returns { who, act } of the other one, or null */
function give(maps, who, act, key) {
  const mine = maps[who],
    old = mine[act][0];
  let lost = null;
  maps.forEach((m, w) => {
    for (const a in m) {
      if ((w === who && a === act) || !m[a].includes(key)) continue;
      m[a] = m[a].filter((c) => c !== key);
      if (!m[a].length) m[a] = [old];
      lost = { who: w, act: a };
    }
  });
  mine[act] = [key];
  return lost;
}
export const bind = (kind, who, act, code) => (reserved(code) ? undefined : give(MAP[kind], who, act, code));
export const bindPad = (act, n) => (padFree(n) ? give([MAP.pad], 0, act, n) : undefined);

// ---------- names
const mn = () => globalThis.document?.documentElement.lang === 'mn',
  NAMES = {
    ArrowUp: '↑',
    ArrowDown: '↓',
    ArrowLeft: '←',
    ArrowRight: '→',
    Semicolon: ';',
    Quote: "'",
    Comma: ',',
    Period: '.',
    Slash: '/',
    Backslash: '\\',
    BracketLeft: '[',
    BracketRight: ']',
    Minus: '-',
    Equal: '=',
    Backquote: '`',
    ShiftLeft: 'L Shift',
    ShiftRight: 'R Shift',
    PageUp: 'PgUp',
    PageDown: 'PgDn',
    NumpadDecimal: 'Num .',
    NumpadAdd: 'Num +',
    NumpadSubtract: 'Num -',
    NumpadMultiply: 'Num *',
    NumpadDivide: 'Num /',
  };
export function codeName(code) {
  if (code === 'Space') return mn() ? 'Зай' : 'Space';
  const own = now.layout?.get(code); // the letter on this keyboard, when it is a Latin one
  if (own && /^[a-zà-ÿ0-9;'.,/[\]\-=`\\]$/i.test(own)) return own.toUpperCase();
  return NAMES[code] || code.replace(/^Key|^Digit/, '').replace(/^Numpad/, 'Num ');
}
/** The key for an action: lp hp lk hk sp su wi th dash, u d l r, or move for all four directions.
    player is 0 or 1; two says whether two people share the keyboard (left out: as in the present fight). */
export function keyLabel(player, action, two = now.two) {
  const m = (two || player ? MAP.two : MAP.solo)[player];
  return action === 'move' ? DIRS.map((d) => codeName(m[d][0])).join(' ') : codeName(m[action]?.[0] || '');
}
const NAMED = {
  xbox: ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'View', 'Menu', 'L3', 'R3'],
  ps: ['✕', '○', '□', '△', 'L1', 'R1', 'L2', 'R2', 'Share', 'Options', 'L3', 'R3'],
  nin: ['B', 'A', 'Y', 'X', 'L', 'R', 'ZL', 'ZR', '−', '+', 'L3', 'R3'],
  any: [['bottom button', 'доод товч'], ['right button', 'баруун товч'], ['left button', 'зүүн товч'], ['top button', 'дээд товч'], 'L1', 'R1', 'L2', 'R2', 'Select', 'Start', 'L3', 'R3'], // prettier-ignore
};
/** every gamepad as the browser gives it. A page inside a frame may be forbidden to ask, and then there is none */
export function rawPads() {
  try {
    return [...(globalThis.navigator?.getGamepads?.() || [])].filter((p) => p && p.connected !== false);
  } catch {
    return [];
  }
}
/** every gamepad in the standard order of buttons, also one that only the player could explain (Settings, Gamepad) */
export const pads = () => rawPads().map((p) => norm(p, Object.hasOwn(MAP.raw, p.id) ? MAP.raw[p.id] : null));
const plugged = pads;
export const makeOf = (id = '') =>
  /054c|sony|dualsense|dualshock|playstation|^wireless controller/i.test(id)
    ? 'ps'
    : /057e|nintendo|joy-?con|switch|pro controller/i.test(id)
      ? 'nin'
      : /045e|28de|xbox|xinput/i.test(id) || !id
        ? 'xbox'
        : 'any';
/** the gamepad of a player: the one used last, or the one in the seat when two play */
export const padOfPlayer = (i = 0, all = plugged()) =>
  all.find((p) => p.index === (now.two ? now.seat[i] : now.pad)) || (now.two ? null : all[0] || null);
/** whose pictures to print: xbox, ps, nin or any */
export const brand = (i = 0) => (now.look.art === 'auto' ? makeOf((padOfPlayer(i) || rawPads()[0])?.id) : now.look.art);
/** what the player set: art 'auto' or a brand; ok, the button that confirms: 'auto', 'low' (the bottom one) or 'right' */
export const look = (v) => Object.assign(now.look, v);
/** the button that confirms in menus. On a Nintendo pad that is the right one */
export const okOf = (p) => (now.look.ok === 'auto' ? (makeOf(p?.id) === 'nin' ? 1 : 0) : now.look.ok === 'right' ? 1 : 0);
export const padName = (n, i) => {
  const v = NAMED[brand(i)][n] || (n === 16 ? 'Home' : 'B' + n);
  return Array.isArray(v) ? v[mn() ? 1 : 0] : v;
};
/** the gamepad button for an action */
export const padLabel = (action, i) => {
  if (action === 'move') return mn() ? 'Зүүн савх' : 'Left stick';
  if (DIRS.includes(action)) return { u: '↑', d: '↓', l: '←', r: '→' }[action];
  return (MAP.pad[action] || []).map((n) => padName(n, i)).join(' / ');
};
const TOUCH = {
  wi: ['WIND', 'САЛХИ'],
  th: ['THROW', 'ШИДЭХ'],
  move: ['Pad', 'Дугуй'],
  dash: ['→ →', '→ →'],
  u: '↑',
  d: '↓',
  l: '←',
  r: '→',
};
export const touchLabel = (action) => [].concat(TOUCH[action] || action.toUpperCase()).at(mn() ? -1 : 0);
/** what to press on the device used last: 'key', 'pad' or 'touch' */
export const promptLabel = (player, action, two) => {
  const d = deviceOf(player, two);
  return d === 'touch' ? touchLabel(action) : d === 'pad' ? padLabel(action, player) : keyLabel(player, action, two);
};
export const device = () => now.device;
/** when two play, each has a device of their own */
export const deviceOf = (i, two = now.two) =>
  !two || !now.two || now.device === 'touch'
    ? now.device
    : now.seat[i] !== null && (now.hand[now.seat[i]] || 0) > now.key[i]
      ? 'pad'
      : 'key';
/** f runs whenever the prompts on the screen have become wrong: another device, or a gamepad of another make */
export const onDevice = (f) => told.push(f);
const told = [],
  state = () => [0, 1].map((i) => (deviceOf(i) === 'pad' ? brand(i) : deviceOf(i))).join() + now.device;
let last = '';
function changed() {
  const s = state();
  if (s === last) return;
  last = s;
  for (const f of told) f();
}

/** One button as the fight sees it. A press shorter than a frame is still reported once, and a new press always comes after a release. */
class Latch {
  last = 0;
  press = 0;
  rel = 0;
  read(down) {
    if (this.last && this.rel) {
      this.rel = 0;
      return (this.last = 0);
    }
    const v = down || this.press ? 1 : 0;
    if (!v) this.rel = 0;
    this.press = 0;
    return (this.last = v);
  }
}
export class Input {
  constructor() {
    this.k = new Set();
    this.la = {};
    this.wait = new Set(); // held since before the fight had control: silent until let go
    this.tp = {};
    this.nav = [];
    this.pp = {};
    this.pr = {};
    this.st = {}; // one Stick and one Repeat for each gamepad
    this.seat = [null, null];
    last = state();
    this.on = false;
    this.grab = null;
    addEventListener('keydown', (e) => {
      now.device = 'key';
      const at = performance.now();
      if (now.two) MAP.two.forEach((m, i) => ALL.some((a) => m[a].includes(e.code)) && (now.key[i] = at));
      changed();
      if (this.grab) {
        e.preventDefault();
        e.stopImmediatePropagation();
        if (!e.repeat) this.grab.key(e.code);
        return;
      }
      const bound = (now.two ? MAP.two : MAP.solo).some((m) => ALL.some((a) => m[a].includes(e.code)));
      if (this.active && (bound || e.repeat)) e.preventDefault();
      if (e.repeat && this.active) return;
      this.k.add(e.code);
      if (this.active) this.latch(e.code).press = 1;
    });
    addEventListener('keyup', (e) => {
      this.k.delete(e.code);
      this.wait.delete(e.code);
      if (this.la[e.code]) this.la[e.code].rel = 1;
    });
    addEventListener('blur', () => this.clear());
  }
  latch(id) {
    return (this.la[id] ??= new Latch());
  }
  clear() {
    this.k.clear();
    this.la = {};
    this.wait.clear();
  }
  get two() {
    return now.two;
  }
  set two(v) {
    now.two = !!v;
    this.seat = now.seat = [null, null];
    if (v) this.mine(0);
  }
  /** true while the fight reads the buttons. Buttons that are down at that moment belonged to the menu, so they must be let go first. */
  get active() {
    return this.on;
  }
  set active(v) {
    if (v && !this.on) this.hold();
    this.on = !!v;
  }
  hold() {
    this.la = {};
    for (const c of this.k) this.wait.add(c);
    for (const p of plugged()) p.buttons.forEach((b, n) => b.pressed && this.wait.add(`p${p.index}.${n}`));
  }
  /** which gamepads belong to a player. In a two-player fight a seat stays with its gamepad, so unplugging one never swaps the players. */
  mine(i) {
    const all = plugged();
    if (!now.two) return i ? [] : all;
    this.seat = this.seat.map((n) => (all.some((p) => p.index === n) ? n : null));
    const left = all.filter((p) => !this.seat.includes(p.index)),
      empty = this.seat.every((n) => n === null);
    if (empty && left.length > 1) this.seat[0] = left.shift().index;
    for (const p of left) {
      const s = this.seat[1] === null ? 1 : this.seat[0] === null ? 0 : -1;
      if (s >= 0) this.seat[s] = p.index;
    }
    now.seat = this.seat;
    return all.filter((p) => p.index === this.seat[i]);
  }
  stick(p) {
    return (this.st[p.index] ??= { stick: new Stick(), rep: new Repeat() });
  }
  free(id, down) {
    if (!down) this.wait.delete(id);
    return down && !this.wait.has(id);
  }
  read(i) {
    const s = {},
      m = (now.two || i ? MAP.two : MAP.solo)[i];
    for (const a of ALL)
      for (const c of m[a]) {
        const held = this.k.has(c),
          dir = DIRS.includes(a);
        if (this.latch(c).read(held && (dir || !this.wait.has(c)))) s[a] = 1;
      }
    if (i === 0) for (const a of ALL) if (this.latch('t.' + a).read(this.tp[a])) s[a] = 1;
    for (const p of this.mine(i)) {
      const down = (n) => p.buttons[n]?.pressed;
      for (const a of ACTS)
        for (const n of MAP.pad[a]) {
          const id = `p${p.index}.${n}`;
          if (this.latch(id).read(this.free(id, down(n)))) s[a] = 1;
        }
      const { x, y, dash } = this.stick(p).stick.step(p);
      if (x) s[x < 0 ? 'l' : 'r'] = 1;
      if (y) s[y < 0 ? 'd' : 'u'] = 1;
      if (dash) s.dash = 1;
    }
    return {
      x: (s.r ? 1 : 0) - (s.l ? 1 : 0),
      y: (s.u ? 1 : 0) - (s.d ? 1 : 0),
      ...Object.fromEntries(ACTS.map((a) => [a, s[a]])),
    };
  }
  /** Once per picture. cb(what, index of the gamepad, whether it repeats): up down left right (held: again and again), ok, back, start,
      and tabL, tabR for the upper shoulder buttons */
  pads(cb, at = performance.now()) {
    for (const p of plugged()) {
      const b = p.buttons.map((q) => !!q.pressed),
        old = this.pr[p.index] || [],
        fresh = b.findIndex((q, n) => q && !old[n]),
        { stick, rep } = this.stick(p);
      this.pr[p.index] = b;
      b.forEach((q, n) => {
        const id = `p${p.index}.${n}`;
        if (!q) this.wait.delete(id);
        // on a quick screen there are pictures without a step of the fight in between: a press must not fall through there
        if (this.on && q !== !!old[n] && !this.wait.has(id)) this.latch(id)[q ? 'press' : 'rel'] = 1;
      });
      const [dir, again] = rep.step(stick.aim(p), at),
        yes = okOf(p),
        cur = { ok: b[yes], back: b[1 - yes], start: b[9], tabL: b[4], tabR: b[5] },
        was = this.pp[p.index] || {};
      if (this.on) rep.hush(); // held since the fight: that was not meant for the menu that opens now
      if (fresh >= 0 || (dir && !again)) this.took(p.index, at);
      this.pp[p.index] = cur;
      if (this.grab) {
        if (fresh >= 0) this.grab.pad(fresh, p.index);
        continue;
      }
      if (dir) cb(dir, p.index, again);
      for (const k in cur) if (cur[k] && !was[k]) cb(k, p.index, false);
    }
  }
  /** somebody has this gamepad in their hands */
  took(index, at) {
    now.device = 'pad';
    now.pad = index;
    now.hand[index] = at;
    if (now.two) this.mine(0); // so that it is known whose it is
    changed();
  }
  /** the gamepad that a player holds now, or null: where a vibration goes. With two players the one in the seat, else the one used last */
  hand(i) {
    if (now.two) return (this.mine(i), deviceOf(i) === 'pad') ? padOfPlayer(i) : null;
    return !i && now.device === 'pad' ? padOfPlayer(0) : null;
  }
  /** whether a gamepad was in use: one that falls asleep in a drawer must not stop the fight */
  used(index) {
    return now.two ? this.seat.includes(index) || now.seat.includes(index) : now.device === 'pad' && now.pad === index;
  }
  touch(root) {
    const pad = root.querySelector('.stick'),
      nub = pad.firstElementChild,
      T = this.tp,
      put = (n, v) => {
        if (!!T[n] === !!v) return;
        T[n] = v ? 1 : 0;
        this.latch('t.' + n)[v ? 'press' : 'rel'] = 1;
      };
    let id = null;
    const mv = (e) => {
        const r = pad.getBoundingClientRect(),
          x = ((e.clientX - r.left) / r.width) * 2 - 1,
          y = ((e.clientY - r.top) / r.height) * 2 - 1,
          d = Math.hypot(x, y);
        put('l', x < -0.3);
        put('r', x > 0.3);
        put('u', y < -0.45);
        put('d', y > 0.42);
        const k = d > 0.7 ? 0.7 / d : 1;
        nub.style.transform = `translate(${x * k * 50}%,${y * k * 50}%)`;
      },
      end = () => {
        id = null;
        DIRS.forEach((n) => put(n, 0));
        nub.style.transform = '';
      };
    root.addEventListener('pointerdown', () => ((now.device = 'touch'), changed()), true);
    pad.addEventListener('pointerdown', (e) => {
      id = e.pointerId;
      pad.setPointerCapture(id);
      mv(e);
    });
    pad.addEventListener('pointermove', (e) => {
      if (e.pointerId === id) mv(e);
    });
    pad.addEventListener('pointerup', end);
    pad.addEventListener('pointercancel', end);
    root.querySelectorAll('[data-b]').forEach((b) => {
      const n = b.dataset.b,
        off = () => {
          put(n, 0);
          b.classList.remove('on');
        };
      b.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        b.setPointerCapture(e.pointerId);
        put(n, 1);
        b.classList.add('on');
      });
      b.addEventListener('pointerup', off);
      b.addEventListener('pointercancel', off);
    });
  }
}
