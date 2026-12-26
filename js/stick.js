// What a gamepad's stick and cross mean. No browser in here, so tests/pad.mjs can feed it jitter, drift and flicks.
const { PI, hypot, atan2, abs } = Math,
  DEG = PI / 180;
/** The stick counts from IN of the way out and stops counting at OUT: between the two it keeps what it said, so trembling presses nothing.
    A worn stick that rests at up to OUT from the middle is still at rest. */
export const IN = 0.45,
  OUT = 0.3,
  // where one direction ends and the next begins, in degrees above and below the level line. Eight equal ones would be 22.5 and 67.5.
  RISE = 30, // more has to be meant for a jump: a thumb that walks draws a slight arc
  SINK = 20, // and less for down and back, which is how one blocks low
  STEEP = 67.5,
  DEEP = 65,
  /** a stick needs longer than a key from one push to the next: 0.3 s. The fight itself counts two pushes within 14 frames */
  FLICK = 18;

/** the direction of a stick as [x, y], y up; `was` is the direction it had */
export function eight(ax, ay, was) {
  const r = hypot(ax, ay),
    old = was && (was[0] || was[1]);
  if (!(r >= (old ? OUT : IN))) return [0, 0]; // also when the pad reports nonsense
  const a = atan2(-ay, abs(ax)) / DEG, // -90 down, 0 level, 90 up
    // closer to the middle the same tremble turns the angle further
    slack = Math.min(12, 5 / r),
    keep = (edge, inside) => edge + (inside ? -slack : slack) * (old ? 1 : 0),
    up = a > 0,
    v = abs(a),
    y = v > keep(up ? RISE : SINK, was && was[1] === (up ? 1 : -1)) ? (up ? 1 : -1) : 0,
    x = v < keep(up ? STEEP : DEEP, !(was && was[0])) ? (ax < 0 ? -1 : 1) : 0;
  return [x, y];
}
/** One pad, over time. The cross is exact, so while it is held the stick says nothing: a drifting stick cannot spoil it.
    Left with right and up with down are nothing, as on our keyboard: no free block while walking, no jump that nobody asked for. */
export class Stick {
  d = [0, 0];
  n = 0; // steps of the fight
  tap = { x: 0, t: -99 };
  was = 0;
  menu = '';
  read(p) {
    const b = (n) => (p.buttons[n]?.pressed ? 1 : 0);
    this.d = eight(p.axes[0] || 0, p.axes[1] || 0, this.d);
    const c = [12, 13, 14, 15].some(b);
    return c ? [b(15) - b(14), b(12) - b(13), 'cross'] : [...this.d, 'stick'];
  }
  /** once per step of the fight: { x, y, dash }. dash is true for the step in which the stick was pushed level a second time */
  step(p) {
    const [x, y, from] = this.read(p),
      level = y ? 0 : x,
      push = from === 'stick' && level && level !== this.was;
    this.n++;
    let dash = false;
    if (push) {
      dash = this.tap.x === level && this.n - this.tap.t <= FLICK;
      this.tap = { x: dash ? 0 : level, t: this.n };
    } else if (y) this.tap.x = 0; // a jump or a crouch in between is not a flick
    // only the middle ends a push: from the slant back to level is the same push
    this.was = x || y ? level || this.was : 0;
    return { x, y, dash };
  }
  /** in a menu there is one direction at a time: '', 'up', 'down', 'left' or 'right' */
  aim(p) {
    const cross = { up: 12, down: 13, left: 14, right: 15 },
      held = Object.keys(cross).filter((k) => p.buttons[cross[k]]?.pressed);
    if (held.length) return (this.menu = held.includes(this.menu) ? this.menu : held[0]);
    const [x, y] = [p.axes[0] || 0, p.axes[1] || 0],
      r = hypot(x, y);
    if (!(r >= (this.menu ? 0.35 : 0.55))) return (this.menu = '');
    const flat = this.menu === 'left' || this.menu === 'right',
      k = this.menu ? 1.35 : 1, // it has to turn well past the slant to change its mind
      level = flat ? abs(x) * k > abs(y) : abs(x) > abs(y) * k;
    return (this.menu = level ? (x < 0 ? 'left' : 'right') : y < 0 ? 'up' : 'down');
  }
}
/** Turns "held or not" into presses that repeat: at once, after 350 ms, then every 90 ms */
export const FIRST = 350,
  NEXT = 90;
export class Repeat {
  k = '';
  at = 0;
  mute = false;
  /** the direction to act on now, or ''; [direction, whether it is a repeat] */
  step(k, now) {
    if (k !== this.k) {
      this.k = k;
      this.mute = false;
      this.at = now + FIRST;
      return k ? [k, false] : ['', false];
    }
    if (!k || this.mute || now < this.at) return ['', false];
    this.at = Math.max(this.at + NEXT, now + NEXT / 2); // after a slow picture it does not catch up in a burst
    return [k, true];
  }
  /** what is held now was meant for something else, until it is let go */
  hush() {
    this.mute = true;
  }
}

// ---------- pads the browser does not know
/** the buttons one is asked for, by their standard number: the round ones, the shoulders, View, Start, the cross */
export const ASK = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 12, 13, 14, 15];
const NONE = { pressed: false, value: 0 },
  // eight directions on one axis, clockwise from up at -1 in steps of 2/7; at rest it is outside
  TURN = 16 / 7,
  onHat = (v, at) => abs(v) <= 1.02 && Math.min(abs(v - at), TURN - abs(v - at)) < 0.32,
  heldBy = (p, s) =>
    s.b !== undefined
      ? !!p.buttons[s.b]?.pressed
      : s.h
        ? onHat(p.axes[s.a], s.v)
        : s.v > s.r
          ? p.axes[s.a] > (s.r + s.v) / 2
          : p.axes[s.a] < (s.r + s.v) / 2;
/** a pad as the rest of the game expects it. map: { standard number: source }, from the player; without one, the usual guess */
export function norm(p, map) {
  if (!map && p.mapping !== '') return p;
  const at = (n) => ({ pressed: !!n, value: n ? 1 : 0 }),
    q = {
      index: p.index,
      id: p.id,
      connected: p.connected,
      mapping: p.mapping,
      raw: p,
      axes: [p.axes[0] || 0, p.axes[1] || 0, p.axes[2] || 0, p.axes[3] || 0],
    };
  if (map) q.buttons = Array.from({ length: 17 }, (_, n) => (map[n] ? at(heldBy(p, map[n])) : NONE));
  else {
    q.buttons = Array.from({ length: 17 }, (_, n) => p.buttons[n] || NONE);
    // a cross on axis 9 is what Windows makes of a pad it does not know
    if (p.axes.length > 9) [-1, 1 / 7, 5 / 7, -3 / 7].forEach((v, i) => (q.buttons[12 + i] = at(onHat(p.axes[9], v))));
  }
  return q;
}
/** what the player has just pressed on a raw pad, against how it was at rest: a source for the map, or null */
export function pressedOn(p, rest) {
  const b = p.buttons.findIndex((q, n) => q.pressed && !rest.buttons[n]);
  if (b >= 0) return { b };
  const a = p.axes.findIndex((v, n) => abs(v) <= 1.02 && (abs(rest.axes[n]) > 1.02 || abs(v - rest.axes[n]) > 0.6));
  if (a < 0) return null;
  const r = +rest.axes[a].toFixed(3),
    v = +p.axes[a].toFixed(3);
  return abs(r) > 1.02 || a === 9 ? { a, v, h: 1 } : { a, v, r }; // axis 9 may say 0 until it is moved for the first time
}
export const restOf = (p) => ({ buttons: p.buttons.map((b) => b.pressed), axes: [...p.axes] });
/** nothing that was saved is trusted */
export const okMap = (m) =>
  !!m &&
  typeof m === 'object' &&
  Object.entries(m).every(
    ([n, s]) =>
      +n >= 0 &&
      +n < 17 &&
      s &&
      (Number.isInteger(s.b) || (Number.isInteger(s.a) && Number.isFinite(s.v) && (s.h || Number.isFinite(s.r)))),
  );
