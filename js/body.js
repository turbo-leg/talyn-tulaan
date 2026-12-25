// Where a body can be hit and where a blow hits. The numbers come from the models (tools/boxes.mjs measures them into
// assets/boxes.js, in centimetres, x forward and y up from the feet); nothing here draws, and nothing in it is random.
import BOX from '../assets/boxes.js';

/** tuned timing (fd in data.js) stretches a clip: which frame of the clip is seen on frame f of the move */
export function stretch(tw, cf, f) {
  if (!tw || cf?.s === undefined) return f;
  const [s, a, N] = tw;
  return f <= s
    ? (f * cf.s) / s
    : f <= s + a
      ? cf.s + ((f - s) * cf.a) / a
      : cf.s + cf.a + ((f - s - a) * (cf.n - cf.s - cf.a)) / Math.max(1, N - s - a);
}
/** keys are [from this frame on, box, box, ...]; a key without boxes ends the one before it */
const now = (keys, f) => {
  let k = null;
  for (const q of keys || []) {
    if (q[0] > f) break;
    k = q;
  }
  return k && k.length > 1 ? k : null;
};
/** a box of the body, put where fighter p stands and looks: [left, right, low, high] in metres */
const put = (p, b, kind) =>
  p.face > 0
    ? [p.x + b[0] / 100, p.x + b[1] / 100, p.y + b[2] / 100, p.y + b[3] / 100, kind]
    : [p.x - b[1] / 100, p.x - b[0] / 100, p.y + b[2] / 100, p.y + b[3] / 100, kind];

/** the parts of p that can be hit, as [left, right, low, high, 'body' or 'limb']. One steady set for standing, walking, guarding
 *  and reeling, so that a combo never depends on a breath; the real pose in an attack. A limb that strikes is there, too, from
 *  just before the blow until it is on its way back. */
export function hurtParts(p) {
  const B = BOX[p.id],
    M = p.state === 'launch' ? null : B.move[p.move],
    body = M && now(M.body, p.f),
    limb = M && now(M.limb, p.f),
    low = p.state === 'crouch' || /^(crouch|blockC)$/.test(p.clip) || /^c[lh][pk]$/.test(p.move || ''),
    set =
      p.state === 'launch'
        ? B.launch
        : p.clip === 'hitC'
          ? B.hitC
          : p.state === 'jump' || (M && /^j/.test(p.move))
            ? B.jump
            : low
              ? B.crouch
              : B.stand,
    out = [];
  if (body) for (let i = 1; i < body.length; i++) out.push(put(p, body[i], 'body'));
  else for (const b of set) out.push(put(p, b, 'body'));
  if (limb) for (let i = 1; i < limb.length; i++) out.push(put(p, limb[i], 'limb'));
  return out;
}
/** all keys of a blow: what was measured, or the `box` in data.js (metres) where something other than a limb hits */
const blow = (p, move) => {
  const m = p.mv(move);
  if (m.box) return [[0, m.box.map((v) => v * 100)]];
  return m.grab || m.catch ? null : BOX[p.id]?.move[move]?.hit || null;
};
/** does this move touch by itself? (not a projectile, not a hold) */
export const strikes = (p, move) => !!blow(p, move);
/** the boxes with which p hits on this frame of its move. Whether the move is active is for the caller to know */
export function hitBoxes(p) {
  const k = now(blow(p, p.move), p.f),
    out = [];
  if (k) for (let i = 1; i < k.length; i++) out.push(put(p, k[i], 'hit'));
  return out;
}
/** the largest overlap of two lists of boxes: [part, left, right, low, high], or null. A body goes before a limb */
export function touch(hits, parts) {
  let best = null,
    top = -1;
  for (const a of hits)
    for (const h of parts) {
      const x0 = Math.max(a[0], h[0]),
        x1 = Math.min(a[1], h[1]),
        y0 = Math.max(a[2], h[2]),
        y1 = Math.min(a[3], h[3]);
      if (x1 < x0 || y1 < y0) continue;
      const v = (x1 - x0) * (y1 - y0) + (h[4] === 'limb' ? 0 : 1);
      if (v > top) {
        top = v;
        best = [h, x0, x1, y0, y1];
      }
    }
  return best;
}
/** How far a move of p reaches against o, middle to middle, with both standing: { far, near } in metres, and how far from p the
 *  blow itself goes (`tip`). Closer than `near` it goes past (a long weapon misses whoever stands inside it), `air` is the same against somebody off the ground, `high` means that it goes over somebody who crouches. Null if it is no blow. */
export function reachOf(p, move, o) {
  const keys = blow(p, move);
  if (!keys) return null;
  const span = (set, any) => {
    let far = -Infinity,
      near = Infinity;
    for (const k of keys)
      for (let i = 1; i < k.length; i++)
        for (const h of BOX[o.id][set])
          if (any || (k[i][2] <= h[3] && k[i][3] >= h[2])) {
            far = Math.max(far, k[i][1] + h[1]);
            near = Math.min(near, k[i][0] + h[0]);
          }
    return far === -Infinity && !any ? span(set, set === 'stand') : [far / 100, near / 100];
  };
  const [far, near] = span('stand');
  const tip = Math.max(...keys.flatMap((k) => k.slice(1).map((b) => b[1]))) / 100;
  return {
    far,
    near,
    tip,
    air: span('jump', true)[0],
    high: !keys.some((k) => k.slice(1).some((b) => BOX[o.id].crouch.some((h) => b[2] <= h[3] && b[3] >= h[2]))),
  };
}
/** the highest point of somebody who crouches: what flies above it goes over */
export const duck = (id) => Math.max(...BOX[id].crouch.map((b) => b[3])) / 100;
