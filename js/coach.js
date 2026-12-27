// What the lessons, the combo trials and the training mode share: button prompts, the panel under the fighters, and clean restarts.
import * as I from './input.js';
import { padArt, glyph } from './padart.js';
const $ = (s) => document.querySelector(s);
/** the main game hands over what the teaching screens need: { t, tx, lang, snd, view, inp, store, touch, G, F, sheet, fight, title, ... } */
export let C = null;

// ---------- which button does what, on the device in the player's hands
const DIR = { u: '↑', d: '↓', l: '←', r: '→' },
  WIDE = { downback: ['↙', '↘'], downfwd: ['↘', '↙'] },
  ORANGE = new Set(['sp', 'su']);
export const device = I.device;

/** the name of the button for an action (lp hp lk hk sp su th wi dash u d l r), read from the mapping in force */
export const keyName = (action, player = 0, dev = device()) =>
  dev === 'pad' ? padArt(action) : dev === 'touch' ? I.touchLabel(action) : I.keyLabel(player, action);
/** a key that is free for the teaching screens: not one the player fights with */
const spare = (code) => !Object.values(I.MAP.solo[0]).flat().includes(code);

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
      return one(n, (ORANGE.has(k) ? 'o' : '') + (dev !== 'pad' && n.length > 2 ? ' long' : ''));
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
  s4: { m: 's4', k: ['back', '+', 'sp'], i: { x: -1, sp: 1 } },
  sup1: { m: 'sup1', k: ['su'], i: { su: 1 } },
  sup: { m: 'sup', k: ['fwd', '+', 'su'], i: { x: 1, su: 1 } },
  sup3: { m: 'sup3', k: ['down', '+', 'su'], i: { y: -1, su: 1 } },
  wind: { ev: 'wind', k: ['wi'], i: { wi: 1 } },
  jump: { ev: 'jump', k: ['up'], i: { x: 1, y: 1 } },
  ap: { m: 'jp', k: ['hp'], i: { hp: 1 } },
  ak: { m: 'jk', k: ['hk'], i: { hk: 1 } },
  ag: { m: 'ag', k: ['th'], i: { th: 1 } },
};
/** What may follow what without a pause (RANK in sim.js). Anything else is a link: wait until the last blow is over, then press */
const ORDER = {
    lp: 1,
    '2lp': 1,
    lk: 1,
    '2lk': 1,
    hp: 2,
    hk: 2.2,
    '2hp': 2.4,
    '2hk': 2.6,
    s1: 3,
    s2: 3,
    s3: 3,
    s4: 3,
    sup1: 4,
    sup: 4,
    sup3: 4,
  },
  UP = /^(ap|ak|ag)$/;
export const linked = (a, b) =>
  UP.test(a) ? !UP.test(b) && b !== 'wind' : !!ORDER[a] && !!ORDER[b] && ORDER[b] <= ORDER[a] && !(ORDER[a] === 1 && ORDER[b] === 1);
/** is this the moment to press the next step? */
export function ready(F, steps, i) {
  const [p, o] = F.p;
  if (p.stop > 0) return false;
  if (i === 0) return p.free;
  if (linked(steps[i - 1], steps[i])) return p.y <= 0 && (p.free || (p.state === 'land' && p.f >= 2)) && !o.free;
  return (
    (p.free && !o.free) ||
    (p.state === 'attack' && !!p.contact) ||
    (p.state === 'jump' && p.prejump <= 0 && (!p.airAct || !!p.contact) && (steps[i - 1] !== 'jump' || p.combo > 0 || p.vy < 0)) ||
    (p.state === 'wind' && p.f >= 2)
  );
}
/** the hands of the computer: plays combo steps with real button presses, each held for three frames */
export class Hands {
  constructor(F, steps, delay = 0) {
    Object.assign(this, { F, steps, delay, i: 0, hold: 0, wait: 0, cur: {} });
  }
  /** `landed` is how many steps have landed so far */
  next(landed) {
    const [p] = this.F.p;
    if (this.hold > 0) {
      this.hold--;
      return this.cur;
    }
    if (this.i >= this.steps.length || landed < this.i) return {};
    if (!ready(this.F, this.steps, this.i) || ++this.wait <= 1 + this.delay) return {};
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
      else if ((e.type === 'hit' || e.type === 'cine' || (e.type === 'grab' && this.pend === 'ag')) && this.pend) land();
      else if (e.type === 'block' && this.i) return this.fail('late');
    }
    if (p.combo) this.struck = true;
    if (this.i && !this.done && p.combo === 0 && (this.struck || p.state === 'land'))
      this.fail(this.pend || !this.struck ? 'miss' : 'late');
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
  bar = '',
  keys = [];
/** draws the panel. m: { face, n, title, more, say, hint, goal, row, on, btns: [[label, fn]], bar: 1 for buttons at the top of the screen } */
export function panel(m) {
  const e = $('#coach');
  if (!m) {
    last = '';
    keys = [];
    e.classList.remove('on');
    e.innerHTML = '';
    if (bar) $('#trn').innerHTML = bar = '';
    $('#hud').classList.remove('coach', 'khii', 'str9', 'grow');
    lift(false);
    warn(null);
    return;
  }
  keys = m.btns || [];
  const dev = device(),
    btns = keys
      .map(
        ([l], i) =>
          `<button data-c="${i}" tabindex="-1">${dev === 'key' ? `<kbd>${i + 1}</kbd>` : dev === 'pad' && !i && viewFree() ? `<kbd>${glyph(8)}</kbd>` : ''}${l}</button>`,
      )
      .join(''),
    html = `<img src="${m.face}" alt=""><div class="b"><div class="h"><span class="n">${m.n}</span><b>${m.title}</b>${m.more || ''}${m.bar ? '' : `<span class="act">${btns}</span>`}</div><p class="${m.hint ? 'hint' : ''}">${rich(m.hint || m.say)}</p><div class="r">${m.goal ? `<span class="g">${rich(m.goal)}</span>` : ''}${m.row}</div></div>`;
  if (m.bar && bar !== btns) $('#trn').innerHTML = bar = btns;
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

/** screens are drawn on top of the fight, so a pressed panel button must not also be a blow */
export function init(ctx) {
  C = ctx;
  addEventListener('keydown', (e) => {
    if (C.G.screen !== 'hud' || C.busy() || e.repeat) return;
    const n = { Digit1: 0, Digit2: 1, Digit3: 2, Digit4: 3, Digit5: 4 }[e.code];
    if (n !== undefined && spare(e.code) && press(n)) e.preventDefault();
  });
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
const viewFree = () => !Object.values(I.MAP.pad).flat().includes(8);
/** once per frame: the View button of a gamepad is the first panel button */
export function poll() {
  const p = I.pads().find((q) => q.buttons.some((b) => b.pressed));
  const v = !!p?.buttons[8]?.pressed;
  if (v && !held && viewFree()) press(0);
  held = v;
}
/** a saved value that may be missing or damaged */
export function load(key, d) {
  try {
    return JSON.parse(C.store.get(key, 'null')) ?? d;
  } catch {
    return d;
  }
}
