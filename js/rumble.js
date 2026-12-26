// Vibration. Short and shaped, on the pad of the player it happens to, and only on top of what can already be seen and heard.
// Chrome, Edge and Safari on a computer can do it; where the browser or the pad cannot, nothing happens and nobody is told.
export const LEVELS = { off: 0, soft: 0.5, strong: 1 };
/** What each thing feels like: its rank, then pulses of [ms, heavy motor, light motor]. The heavy one is a thud, the light one a tick.
    What one takes is always stronger than what one gives. Nothing is longer than 0.36 s. */
export const FEEL = {
  tick: [0, [22, 0, 0.18]], // a choice confirmed in a menu
  guarded: [1, [35, 0, 0.16]], // mine was blocked
  blockL: [2, [45, 0.08, 0.3]],
  blockH: [3, [80, 0.3, 0.35]],
  giveL: [2, [40, 0.1, 0.22]],
  giveH: [3, [70, 0.35, 0.3]],
  takeL: [4, [80, 0.38, 0.4]],
  takeH: [5, [70, 0.85, 0.6], [70, 0.35, 0.2]],
  grab: [3, [55, 0.3, 0.3]],
  tech: [4, [40, 0.5, 0.5], [40, 0, 0], [40, 0.3, 0.3]],
  throwG: [4, [90, 0.45, 0.3]],
  throwT: [6, [110, 1, 0.6], [90, 0.4, 0.1]],
  wind: [4, [60, 0, 0.2], [70, 0.12, 0.45], [70, 0.3, 0.7], [60, 0, 0.25]], // it comes up, it passes
  counter: [7, [45, 0.8, 1], [35, 0, 0], [90, 0.45, 0.3]], // two knocks: that one was read
  super: [8, [90, 0.25, 0.1], [90, 0.5, 0.25], [80, 0.85, 0.5]],
  koG: [9, [90, 0.7, 0.6], [160, 0.3, 0.1]],
  koT: [9, [130, 1, 1], [130, 0.6, 0.3], [90, 0.25, 0]],
};
let level = LEVELS.strong;
const busy = {}; // for each pad: what it is doing, until when, and the pulses still to come
export const set = (name) => {
  level = LEVELS[name] ?? 1;
  if (!level) stop();
};
export const can = (p) => typeof (p?.raw || p)?.vibrationActuator?.playEffect === 'function';
/** Plays one of FEEL on a pad. A weaker one never cuts a stronger one short, and quick hits in a row stay separate knocks */
export function play(p, name, now = performance.now()) {
  if (!level || !can(p)) return false;
  const [rank, ...pulses] = FEEL[name],
    q = (busy[p.index] ??= { rank: 0, end: 0, at: -1e3, timers: [] });
  if ((now < q.end && rank < q.rank) || (rank <= q.rank && now - q.at < 90)) return false;
  q.timers.forEach(clearTimeout);
  Object.assign(q, { rank, at: now, end: now + pulses.reduce((s, v) => s + v[0], 0), timers: [] });
  const act = (p.raw || p).vibrationActuator;
  let t = 0;
  for (const [ms, strong, weak] of pulses) {
    if (strong || weak) {
      const go = () => {
        try {
          act
            .playEffect('dual-rumble', { startDelay: 0, duration: ms, strongMagnitude: strong * level, weakMagnitude: weak * level })
            ?.catch?.(() => {});
        } catch {}
      };
      if (t) q.timers.push(setTimeout(go, t));
      else go();
    }
    t += ms;
  }
  return true;
}
/** the fight stops, and so does this */
export function stop() {
  for (const k in busy) {
    busy[k].timers.forEach(clearTimeout);
    delete busy[k];
  }
}
/** something the fight reports. hand(i) is the pad of player i, or null when there is none or the computer plays */
export function feel(e, hand) {
  const give = (name) => e.p && play(hand(e.p.idx), name),
    take = (name) => e.o && play(hand(e.o.idx), name);
  if (e.counter && /^(hit|cine|grab)$/.test(e.type)) give('counter');
  switch (e.type) {
    case 'hit': {
      const h = e.heavy || e.big ? 'H' : 'L';
      give('give' + h);
      take('take' + (e.armour ? 'L' : h));
      break;
    }
    case 'cineHit':
      give(e.end ? 'giveH' : 'giveL');
      take(e.end ? 'takeH' : 'takeL');
      break;
    case 'block':
      give('guarded');
      take(e.heavy ? 'blockH' : 'blockL');
      break;
    case 'grab':
      give('grab');
      take('grab');
      break;
    case 'slam':
      give('throwG');
      take('throwT');
      break;
    case 'tech':
      give('tech');
      take('tech');
      break;
    case 'wind':
      give('wind');
      break;
    case 'super':
      give('super');
      break;
    case 'ko':
      if (!e.p) break;
      play(hand(e.p.idx), 'koT');
      play(hand(1 - e.p.idx), e.double ? 'koT' : 'koG');
  }
}
