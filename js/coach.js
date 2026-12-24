// What the lessons, the combo trials and the training mode share: button prompts, the panel under the fighters, and clean restarts.
import * as I from './input.js';
const $ = (s) => document.querySelector(s);
/** the main game hands over what the teaching screens need: { t, tx, lang, snd, view, inp, store, touch, G, F, sheet, fight, title, ... } */
export let C = null;

// ---------- which button does what, on the device in the player's hands
const DIR = { u: '↑', d: '↓', l: '←', r: '→' },
  WIDE = { downback: ['↙', '↘'], downfwd: ['↘', '↙'] },
  PADN = { lp: 'X', hp: 'Y', lk: 'A', hk: 'B', sp: 'RB', su: 'RT', wi: 'L3', th: 'LB', dash: 'LT' },
  ORANGE = new Set(['sp', 'su']);
let used = null; // the device touched last, for builds of input.js that do not track it
export const device = () => I.device?.() ?? used ?? (C?.touch ? 'touch' : 'key');
const pads = () => [...(globalThis.navigator?.getGamepads?.() || [])].filter(Boolean);

/** the actions a key code is bound to right now, asked of input.js itself */
let asked = {};
function bound(code, player = 0) {
  if (I.MAP) {
    const m = (C.inp.two || player ? I.MAP.two : I.MAP.solo)[player];
    return Object.keys(m).filter((a) => m[a].includes(code));
  }
  return (asked[code + player] ??= (() => {
    const inp = C.inp,
      k = inp.k,
      tp = inp.tp;
    inp.k = new Set([code]);
    inp.tp = {};
    const s = inp.read(player);
    inp.k = k;
    inp.tp = tp;
    return [...Object.keys(s).filter((a) => a.length > 1 && s[a]), s.x > 0 && 'r', s.x < 0 && 'l', s.y > 0 && 'u', s.y < 0 && 'd'].filter(
      Boolean,
    );
  })());
}
const CODES = [
  ...'WASDUIJKLOPHYQERTFGZXCVBNM'.split('').map((c) => 'Key' + c),
  'Space',
  ...['Up', 'Down', 'Left', 'Right'].map((d) => 'Arrow' + d),
  ...Array.from({ length: 10 }, (_, i) => 'Numpad' + i),
  'NumpadDecimal',
];
/** the name of the button for an action (lp hp lk hk sp su th wi dash u d l r), read from the mapping in force */
export function keyName(action, player = 0, dev = device()) {
  if (dev === 'pad') return I.padLabel?.(action) || DIR[action] || PADN[action];
  if (dev === 'touch') {
    if (DIR[action]) return DIR[action];
    const b = $(`#pads [data-b="${action}"]`);
    return b?.textContent || (action === 'th' ? `${keyName('lp', player, dev)} + ${keyName('lk', player, dev)}` : action.toUpperCase());
  }
  if (I.keyLabel) return I.keyLabel(player, action);
  const c = CODES.find((q) => bound(q, player).includes(action)) || '';
  return c === 'Space'
    ? C.tx(['Space', 'Зай'])
    : DIR[{ ArrowUp: 'u', ArrowDown: 'd', ArrowLeft: 'l', ArrowRight: 'r' }[c]] || c.replace('Key', '').replace('Numpad', 'Num ');
}
/** a key that is free for the teaching screens: not one the player fights with */
const spare = (code) => !bound(code).length;

/** key caps for a list of tokens: actions, 'fwd', 'back', 'down', 'up', 'downback', '+', '>' */
export function caps(tokens, face = C.F?.p[0].face ?? 1) {
  const dev = device(),
    one = (txt, cls = '') => `<kbd class="cap ${dev} ${cls}">${txt}</kbd>`,
    dir = (d) => (dev === 'key' && keyName(d) !== DIR[d] ? one(`${keyName(d)}<i>${DIR[d]}</i>`, 'dir') : one(DIR[d], 'dir'));
  return tokens
    .map((k) => {
      if (k === '+' || k === '>') return `<i class="op">${k === '>' ? '›' : k}</i>`;
      if (k === 'fwd' || k === 'back') return dir((k === 'fwd') === face > 0 ? 'r' : 'l');
      if (k === 'up' || k === 'down') return dir(k[0]);
      if (WIDE[k])
        return dev === 'key'
          ? dir('d') + '<i class="op">+</i>' + dir((k === 'downfwd') === face > 0 ? 'r' : 'l')
          : one(WIDE[k][face > 0 ? 0 : 1], 'dir');
      const n = keyName(k);
      if (dev === 'touch' && n.includes(' + '))
        return n
          .split(' + ')
          .map((q) => one(q))
          .join('<i class="op">+</i>');
      return one(n, (ORANGE.has(k) ? 'o' : '') + (n.length > 2 ? ' long' : ''));
    })
    .join('');
}
/** text with {tokens} turned into key caps */
export const rich = (s) => s.replace(/\{([^}]+)\}/g, (_, q) => `<span class="ks">${caps(q.split(' '))}</span>`);

// ---------- combo steps: what they are called and how they are pressed
export const STEP = {
  lp: { m: 'lp', k: ['lp'], i: { lp: 1 } },
  lk: { m: 'lk', k: ['lk'], i: { lk: 1 } },
  hp: { m: 'hp', k: ['hp'], i: { hp: 1 } },
  hk: { m: 'hk', k: ['hk'], i: { hk: 1 } },
  '2lp': { m: 'clp', k: ['down', '+', 'lp'], i: { y: -1, lp: 1 } },
  '2lk': { m: 'clk', k: ['down', '+', 'lk'], i: { y: -1, lk: 1 } },
  '2hp': { m: 'chp', k: ['down', '+', 'hp'], i: { y: -1, hp: 1 } },
  '2hk': { m: 'chk', k: ['down', '+', 'hk'], i: { y: -1, hk: 1 } },
  s1: { m: 's1', k: ['sp'], i: { sp: 1 } },
  s2: { m: 's2', k: ['fwd', '+', 'sp'], i: { x: 1, sp: 1 } },
  s3: { m: 's3', k: ['down', '+', 'sp'], i: { y: -1, sp: 1 } },
  sup1: { m: 'sup1', k: ['su'], i: { su: 1 } },
  sup: { m: 'sup', k: ['fwd', '+', 'su'], i: { x: 1, su: 1 } },
  sup3: { m: 'sup3', k: ['down', '+', 'su'], i: { y: -1, su: 1 } },
  wind: { ev: 'wind', k: ['wi'], i: { wi: 1 } },
  jump: { ev: 'jump', k: ['up'], i: { x: 1, y: 1 } },
  ap: { m: 'jp', k: ['hp'], i: { hp: 1 } },
  ak: { m: 'jk', k: ['hk'], i: { hk: 1 } },
};
/** the hands of the computer: plays combo steps with real button presses, each held for three frames */
export class Hands {
  constructor(F, steps, delay = 0) {
    Object.assign(this, { F, steps, delay, i: 0, hold: 0, wait: 0, cur: {} });
  }
  /** `landed` is how many steps have landed so far */
  next(landed) {
    const [p, o] = this.F.p;
    if (this.hold > 0) {
      this.hold--;
      return this.cur;
    }
    if (this.i >= this.steps.length || landed < this.i) return {};
    const ready =
      this.i === 0
        ? p.free
        : (p.free && !o.free) ||
          (p.state === 'attack' && p.contact) ||
          (p.state === 'jump' && p.prejump <= 0 && (!p.airAct || p.contact)) ||
          (p.state === 'wind' && p.f >= 2);
    if (!ready || p.stop > 0 || ++this.wait <= 1 + this.delay) return {};
    const q = STEP[this.steps[this.i++]].i;
    this.cur = { ...q, x: (q.x || 0) * p.face };
    this.hold = 3;
    this.wait = 0;
    return this.cur;
  }
}
/** follows a combo: which step has landed, and why it stopped */
export class Track {
  constructor(F, steps) {
    Object.assign(this, { F, steps, i: 0, pend: null, done: false, drop: null });
  }
  after(events) {
    if (this.done || this.drop) return;
    const p = this.F.p[0],
      want = () => STEP[this.steps[this.i]],
      land = () => {
        this.i++;
        this.pend = null;
        if (this.i >= this.steps.length) this.done = true;
      };
    for (const e of events) {
      if (this.done) return;
      if (e.p !== p) continue;
      if (e.type === 'swing' || e.type === 'super') {
        if (e.m === want().m) this.pend = e.m;
        else if (this.i) return this.fail('wrong', e.m);
        else this.pend = null;
      } else if (e.type === want().ev && !e.raw) land();
      else if (this.i && e.type === 'wind') return this.fail('wrong', 'wind');
      else if ((e.type === 'hit' || e.type === 'cine') && this.pend) land();
      else if (e.type === 'block' && this.i) return this.fail('late');
    }
    if (this.i && !this.done && p.combo === 0) this.fail(this.pend ? 'miss' : 'late');
  }
  fail(why, m) {
    this.drop = { why, m, at: this.i };
  }
}

/** puts both fighters back on their marks without starting a new round */
export function place(F, x = [-1.35, 1.35]) {
  F.p.forEach((p, i) => {
    const k = { hp: p.hp, ghost: p.hp, hp0: p.hp0, st: p.st, prev: p.prev, dmgMul: p.dmgMul };
    p.reset();
    Object.assign(p, k, { x: x[i], thr: 0 });
  });
  F.proj = [];
  F.freeze = 0;
  F.first = false;
  F.p.forEach((p) => (p.face = F.other(p).x >= p.x ? 1 : -1));
  const v = C?.view;
  if (!v?.actors) return;
  v.clearProj();
  v.superT = 0;
  v.actors.forEach((q) => {
    q.resetDyn = 3;
    q.trail.pts.length = 0;
  });
}

// ---------- the panel under the fighters
let last = '',
  keys = [];
/** draws the panel. m: { face, n, title, say, hint, goal, row, on, btns: [[label, fn]] } */
export function panel(m) {
  const e = $('#coach');
  if (!m) {
    last = '';
    keys = [];
    e.classList.remove('on');
    e.innerHTML = '';
    $('#hud').classList.remove('coach', 'khii', 'str9', 'grow');
    lift(false);
    warn(null);
    return;
  }
  keys = m.btns || [];
  const dev = device(),
    html = `<img src="${m.face}" alt=""><div class="b"><div class="h"><span class="n">${m.n}</span><b>${m.title}</b><span class="act">${keys
      .map(([l], i) => `<button data-c="${i}" tabindex="-1">${dev === 'key' ? `<kbd>${i + 1}</kbd>` : ''}${l}</button>`)
      .join(
        '',
      )}</span></div><p class="${m.hint ? 'hint' : ''}">${rich(m.hint || m.say)}</p><div class="r">${m.goal ? `<span class="g">${rich(m.goal)}</span>` : ''}${m.row}</div></div>`;
  if (html === last) return;
  last = html;
  e.innerHTML = html;
  e.classList.add('on');
  $('#hud').classList.add('coach');
  lift(true);
}
/** chips for the goals or steps of a lesson: [{ k: tokens, state: '' | 'now' | 'ok' | 'bad' | 'free', n: '1/2', w: n is a name }] */
export const chips = (l) =>
  l.map((c) => `<span class="chip ${c.state ?? ''}">${caps(c.k)}${c.n ? `<em class="${c.w ? 'w' : ''}">${c.n}</em>` : ''}</span>`).join('');
function press(i) {
  if (!keys[i]) return false;
  document.activeElement?.blur?.();
  C.snd.play('ui_ok');
  keys[i][1]();
  return true;
}
/** the picture moves up, by as much as the panel needs, so that the panel never covers a foot */
let lifted = '';
function lift(on) {
  const v = C.view,
    w = innerWidth,
    h = innerHeight,
    top = on ? Math.round($('#coach').getBoundingClientRect().top) : 0,
    s = on ? `${w}x${h}x${top}` : '';
  if (s === lifted || !v.cam) return;
  lifted = s;
  const zoom = !on || w < h * 0.92 ? 1 : h < 520 ? 0.84 : h < 660 ? 0.88 : 1,
    dy = (0.5 + 0.352 * zoom) * h - top;
  v.cam.zoom = zoom;
  if (on && w > h * 0.92 && dy > 0) v.cam.setViewOffset(w, h, 0, dy, w, h);
  else v.cam.clearViewOffset();
  v.cam.updateProjectionMatrix();
}
/** three marks over the opponent's head that fill up before a blow. k from 0 to 1, null hides them */
let wk = null;
export function warn(k) {
  const e = $('#warn');
  if (k === null || k === undefined) {
    if (wk !== null) e.classList.remove('on');
    wk = null;
    return;
  }
  const n = k >= 1 ? 4 : Math.floor(k * 3) + 1;
  if (wk !== n) {
    e.className = 'on' + (n > 3 ? ' go' : '');
    [...e.children].forEach((q, i) => q.classList.toggle('f', i < n));
    if (wk === null || n > wk) C.snd.play(n > 3 ? 'ui_ok' : 'ui_move', 0.5);
    wk = n;
  }
  const o = C.F.p[1],
    q = C.view.cam.position.clone().set(o.x, o.y + o.c.h * (o.state === 'crouch' ? 0.8 : 1.12) + 0.2, 0);
  q.project(C.view.cam);
  e.style.transform = `translate(${((q.x + 1) / 2) * innerWidth}px,${Math.max(innerWidth < innerHeight ? 350 : 0, ((1 - q.y) / 2) * innerHeight)}px) translate(-50%,-100%)`;
}

// ---------- the last buttons pressed, for training
let log = [],
  was = {};
export function inputLog(i, on) {
  const e = $('#inlog');
  if (!on) {
    if (log.length) e.innerHTML = '';
    log = [];
    was = {};
    return;
  }
  const b = ['lp', 'hp', 'lk', 'hk', 'sp', 'su', 'th', 'wi', 'dash'].filter((k) => i[k] && !was[k]),
    d = (i.y > 0 ? 7 : i.y < 0 ? 1 : 4) + 1 + (i.x || 0),
    g = { 1: '↙', 2: '↓', 3: '↘', 4: '←', 5: '', 6: '→', 7: '↖', 8: '↑', 9: '↗' }[d];
  if (b.length || (g && d !== was.d)) {
    log.push(
      (g ? `<kbd class="cap dir">${g}</kbd>` : '') +
        b.map((k) => `<kbd class="cap ${ORANGE.has(k) ? 'o' : ''} ${keyName(k).length > 2 ? 'long' : ''}">${keyName(k)}</kbd>`).join(''),
    );
    log = log.slice(-9);
    e.innerHTML = log.map((x) => `<span>${x}</span>`).join('');
  }
  was = { ...i, d };
}

/** screens are drawn on top of the fight, so a pressed panel button must not also be a blow */
export function init(ctx) {
  C = ctx;
  addEventListener('keydown', (e) => {
    used = 'key';
    if (C.G.screen !== 'hud' || C.busy() || e.repeat) return;
    const n = { Digit1: 0, Digit2: 1 }[e.code];
    if (n !== undefined && spare(e.code) && press(n)) e.preventDefault();
  });
  $('#pads').addEventListener('pointerdown', () => (used = 'touch'), true);
  const click = (e) => {
    const b = e.target.closest('[data-c]');
    if (!b) return;
    if (+b.dataset.c < 0) C.pause();
    else press(+b.dataset.c);
  };
  $('#coach').addEventListener('click', click);
  $('#trn').addEventListener('click', click);
}
let held = false;
/** once per frame: the View button of a gamepad is the first panel button */
export function poll() {
  const p = pads().find((q) => q.buttons.some((b) => b.pressed));
  if (p) used = 'pad';
  const v = !!p?.buttons[8]?.pressed;
  if (v && !held && !I.MAP?.pad?.dash?.includes(8)) press(0);
  held = v;
}
/** the line at the edge of the training screen: how to open the options, and the quick reset */
export function trainBar(btns, text) {
  const e = $('#trn');
  if (!btns) {
    e.innerHTML = '';
    e.dataset.h = '';
    keys = [];
    return;
  }
  keys = btns;
  const dev = device(),
    h =
      `<button data-c="-1" tabindex="-1"><kbd>${dev === 'key' ? 'Esc' : dev === 'pad' ? 'Start' : '❚❚'}</kbd>${text}</button>` +
      btns
        .map(
          ([l], i) =>
            `<button data-c="${i}" tabindex="-1">${dev === 'touch' ? '' : `<kbd>${dev === 'pad' ? 'View' : i + 1}</kbd>`}${l}</button>`,
        )
        .join('');
  if (e.dataset.h === h) return;
  e.dataset.h = h;
  e.innerHTML = h;
}
/** a saved value that may be missing or damaged */
export function load(key, d) {
  try {
    return JSON.parse(C.store.get(key, 'null')) ?? d;
  } catch {
    return d;
  }
}
