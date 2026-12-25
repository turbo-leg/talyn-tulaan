// Counter and punish: what it is worth to have read the other one. Pure rules, no graphics (js/callout.js draws and sounds them).
//   counter  the victim was at the start of a blow of their own, or in the middle of it
//   punish   the victim's blow was over: it had missed or been blocked, and they were still recovering from it
// Both belong to the first blow of a combo only. Nobody is countered or punished behind a guard, in a trade, or through armour.
export const READ = {
  /** dmg: the first blow. stun: frames longer. stop: frames that both of them stand still, so it changes nothing about who moves first */
  counter: { dmg: 1.2, stun: 8, stop: 4 },
  punish: { dmg: 1.25, stun: 12, stop: 9, cut: 1 },
  /** a throw, a hold or a cinematic super that takes somebody who is still recovering */
  hold: 1.2,
  /** a heavy blow or a special that punishes: down on the knees, or, if it throws them up, further up and not so far away */
  crumple: 64,
  up: 1.1,
  least: 0.095,
  out: 0.8,
};
// start-up and length of moves that throw something, where frames.json does not say
const LEAVES = { salkhi: { s1: [14, 1], sup: [32, 45] } };

/** D: how o stood when the blow touched (`look` in js/sim.js). far: the blow came from afar, a projectile */
export function read(D, o, far) {
  let v = null;
  if (D.state === 'land')
    v = D.after ? 'punish' : null; // down again from a blow in the air
  else if ((D.state === 'attack' || (D.state === 'jump' && D.after)) && D.move) {
    const fd = o.fd[D.move] || {},
      [s, a] = LEAVES[o.id]?.[D.move] || [fd.s ?? 0, fd.a ?? 1];
    v = D.f < s + a ? 'counter' : 'punish';
  }
  return v && far ? 'counter' : v; // somebody who shoots from the other side has not walked in and taken anything
}

/** down on the knees. The picture is told frame by frame here, because no clip was made for it: doubled up, then the end of a lost
 *  match, played slowly backwards: kneeling, and in the last moment over on the back */
export function fold(p) {
  const t = READ.crumple - p.stun,
    left = p.stun,
    own = p.fd.sink; // Dolgor and Salkhi have a way of their own to go down
  if (t < 9) {
    p.clip = 'hitL';
    p.f = 3 + t * 0.9;
  } else if (left > 12) {
    p.clip = own ? 'sink' : 'lose';
    p.f = own ? Math.min(56, (t - 9) * 1.9) : 55 - (t - 9) * 0.2;
  } else {
    p.clip = 'lose';
    p.f = p.id === 'salkhi' ? 34 - (12 - left) * 1.5 : 44 - (12 - left) * 2.4; // a horse folds her legs under her and rolls onto her side
  }
}
