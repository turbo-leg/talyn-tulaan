// Two bodies are never in the same place. The fight itself knows only boxes, and a fist that has reached a box is often half way through the man.
// Here, in the picture alone, whoever is hit is moved back until the fist, the elbow, the foot lies on him and not in him, and comes back slowly afterwards;
// with the wall behind him it is the other who gives way. And two who stand toe to toe stand a hand's breadth beside each other, so their feet do not share the ground.
// The fight never hears of it: js/sim.js counts with p.x, only a.root is moved.
import * as THREE from 'three';
const THICK = { khuder: 0.2, mangas: 0.25, salkhi: 0.3, dolgor: 0.18, tomor: 0.17 },
  HELD = /^(grab|thrown|cine|win|lose|wind)$/,
  TIPS = ['handL', 'handR', 'footL', 'footR'],
  FIST = 0.055, // half a fist
  BIG = { mangas: 0.1, khuder: 0.07, tselmeg: 0.09, zairan: 0.08 }, // and what is thicker, or holds a drum
  SINK = 0.05, // a blow goes a little way in: cloth and flesh give
  MOST = 0.42,
  LANE = 0.075;
const q = new THREE.Vector3(),
  a = new THREE.Vector3(),
  b = new THREE.Vector3();
/** the volumes of a body that can be hit: [bone, bone, radius] */
const body = (A) =>
  (A.vols ??= (() => {
    const r = THICK[A.id] ?? 0.145,
      B = A.bones,
      L = [['hips', 'neck', r], ['neck', 'head', r * 0.62], ['head', 'head', 0.13]]; // prettier-ignore
    for (const s of ['L', 'R']) L.push(['thigh_' + s, 'shin_' + s, r * 0.5], ['shin_' + s, 'foot_' + s, r * 0.38]);
    return L.filter(([m, n]) => B[m] && B[n]).map(([m, n, t]) => [B[m], B[n], t]);
  })());
/** how far the point w, travelling along f, is behind the near side of that body */
function under(w, B, f, fist) {
  let deep = 0;
  for (const [m, n, r] of body(B)) {
    m.getWorldPosition(a);
    n.getWorldPosition(b);
    if (m === n) a.y += 0.06, b.y += 0.12; // prettier-ignore
    const h = b.y - a.y,
      t = Math.abs(h) < 0.02 ? (f * (b.x - a.x) < 0 ? 1 : 0) : Math.max(0, Math.min(1, (w.y - a.y) / h));
    a.lerp(b, t);
    const R = r + fist,
      dy = w.y - a.y,
      dz = Math.max(0, Math.abs(w.z - a.z) - fist);
    if (Math.abs(dy) >= R || dz >= R) continue;
    deep = Math.max(deep, (w.x - a.x) * f + Math.sqrt(R * R - dy * dy) * Math.sqrt(1 - (dz * dz) / (R * R)));
  }
  return deep;
}
/** after both have been posed. A[i].sx and .lz are what js/view.js adds when it puts them down in the next picture */
export function apart(F, A) {
  for (const p of F.p) {
    const o = F.p[1 - p.idx],
      X = A[p.idx],
      Y = A[1 - p.idx],
      fd = p.move && p.fd[p.move],
      f = Math.sign(o.x - p.x) || p.face,
      held = HELD.test(p.state) || HELD.test(o.state);
    Y.sx ??= 0;
    X.back ??= 0;
    let need = 0;
    // the first moment of a throw counts too: he takes hold of a jacket, not of what is in it (Erkhem's hands find their own place, js/erkhem.js)
    const strikes = !held && p.state === 'attack' && fd?.s !== undefined && p.f >= fd.s - 1 && p.f <= fd.s + fd.a + 5,
      takes = p.state === 'grab' && p.f < 12 && X.id !== 'erkhem' && Math.abs(o.y - p.y) < 0.2;
    if ((strikes || takes) && f === p.face && Math.abs(o.x - p.x) < 2.6)
      for (const k of [...TIPS, 'forearm_L', 'forearm_R', 'shin_L', 'shin_R']) {
        const end = X.pt[k] || X.bones[k.replace('forearm', 'hand').replace('shin', 'foot')];
        if (!end) continue;
        end.getWorldPosition(q);
        if (!X.pt[k]) q.lerp(X.bones[k].getWorldPosition(a), 0.45); // and the middle of the forearm and the shin
        if ((q.x - X.root.position.x) * f < 0.3) continue; // only what he puts out in front of him
        const d = under(q, Y, f, BIG[X.id] || FIST);
        if (d > SINK && d < 1.1) need = Math.max(need, d - SINK);
      }
    if (need > 0.004) {
      const room = Math.max(0, F.wall + 0.25 - f * Y.root.position.x),
        go = Math.min(need, MOST - Math.abs(Y.sx)),
        away = Math.min(go, room);
      Y.sx += f * Math.max(0, away) * 0.75;
      X.back = Math.max(-MOST, Math.min(MOST, X.back - f * Math.max(0, go - away) * 0.75));
      Y.held = 4;
    } else {
      // as the fight itself drives him back, the picture gives the distance back, so that he never slides toward the fist again
      const s = Math.sign(Y.sx),
        gone = (o.x - (Y.was ?? o.x)) * s;
      if (gone > 0) Y.sx -= s * Math.min(Math.abs(Y.sx), gone);
      if ((Y.held = (Y.held || 0) - 1) < 0 && o.stop <= 0) {
        const k = held ? 0.7 : /^(hit|guard|launch)$/.test(o.state) ? 0.985 : 0.93;
        Y.sx *= k;
        X.back *= held ? 0.7 : 0.93;
        if (Math.abs(Y.sx) < 0.002) Y.sx = 0;
        if (Math.abs(X.back) < 0.002) X.back = 0;
      }
    }
    Y.was = o.x;
    const near = !held && Math.abs(o.x - p.x) < 1.5 && Math.abs(o.y - p.y) < 0.5,
      z = near ? (p.idx ? -LANE : LANE) : 0;
    X.lz = (X.lz || 0) + Math.max(-0.008, Math.min(0.008, z - (X.lz || 0)));
  }
}
