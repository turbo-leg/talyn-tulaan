// Measures the fighters: where each body can be hit and where each blow hits, from the models themselves.
//   node tools/boxes.mjs                 all of them        ->  assets/boxes.js
//   node tools/boxes.mjs salkhi          one of them; the others stay as they are
//   node tools/boxes.mjs --check [ids]   writes nothing; fails when the boxes no longer fit the models, the clips or the timing
// Every clip is posed frame by frame exactly as js/view.js shows it (js/body.js `stretch`), and the vertices of the skin are sorted
// by the bone that carries them. Look at the result with `python3 tests/boxes.py <id>`.
import fs from 'fs';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { CHARS, ORDER, NEXT } from '../js/data.js';
import { NORMALS } from '../js/sim.js';
import { stretch } from '../js/body.js';
import OLD from '../assets/boxes.js';

const at = (f) => new URL('../' + f, import.meta.url),
  FRAMES = JSON.parse(fs.readFileSync(at('assets/frames.json')));
export const IDS = [...ORDER, 'dolgor', ...NEXT];

// ---- what is what
/** things in the hand: they hit, but nobody is hurt by a blow against them */
const HELD = {
    nomin: /^(bow|string|horn)$/,
    tomor: /^blade$/,
    tselmeg: /^(drum|r0|bone)$/,
    suren: /^(iron|wood|twist)$/,
    zairan: /^(drum|hole|blade|hoof|tw)$/,
    mangas: /^dark$/, // the claws
    dolgor: /^(bone|tea)$/,
  },
  /** loose or hidden things that are neither body nor weapon */
  LOOSE = {
    suren: /^(lap|twist|pouch|band|plait|wisp)/,
    zairan: /^(lap|grey|mantle|crow|bell)/,
    mangas: /^(horn|hair)$/,
    tomor: /^(tass|paul|aven)$/,
  };
/** Which limb strikes. Without an entry it is the arm (…p) or the leg (…k) that reaches furthest, with what it holds.
 *  head, body: all of it. Names: aL aR (arms), lL lR (legs), head, neck, torso, pole,
 *  butt (the pole behind her hands) */
const WITH = {
  khuder: { s2: ['head', 'torso', 'uL', 'uR'], sup1: ['aL', 'aR'], sup3: ['aL', 'aR'] },
  nomin: { s2: ['lL', 'lR'], sup3: ['lR'] },
  tselmeg: { sup3: ['aL'] },
  tomor: { s1: ['aR'], s2: ['aR'], s3: ['aR'], sup1: ['aR'], sup3: ['aR'] },
  salkhi: {
    lp: ['head', 'neck'],
    clp: ['head', 'neck'],
    hp: ['head', 'neck'],
    jp: ['head', 'neck'],
    lk: ['aR'],
    clk: ['aR'],
    chk: ['aR'],
    hk: ['lL'], // she has turned round
    chp: ['aR', 'aL'],
    jk: ['aR', 'aL', 'neck', 'head'],
    s2: ['head', 'neck', 'torso', 'aR', 'aL'],
    s3: ['lL', 'lR'],
    sup1: ['head', 'neck', 'torso', 'aR', 'aL'],
    sup3: ['head', 'neck', 'torso'],
  },
  suren: { lk: ['butt'], clk: ['butt'], jk: ['butt'], sup1: ['lL', 'lR'], sup3: ['pole'], s2: ['pole'] }, // she kicks with the other end of the pole
  erkhem: { jp: ['aR', 'torso'], s2: ['aL', 'torso'], s3: ['lR'], sup1: ['aL', 'torso', 'head'], sup: ['aL', 'aR'], sup3: ['aL', 'aR'] },
  zairan: { s3: ['aL'], sup3: ['aL'] },
  mangas: { s3: ['aR', 'aL'], sup3: ['aR', 'aL'] },
  dolgor: { jk: ['lL', 'lR'] },
  shalav: { hk: ['lR'], s2: ['head', 'torso'], sup1: ['aL', 'aR'], sup3: ['aL', 'aR'] },
};
const POLE = /^(lp|clp|hp|hk|chp|chk|jp)$/; // Süren's blows with the pole
/** blows that come up from below */
const RISES = (id, mv) => mv === 'chp' || (mv === 's2' && /^(tomor|nomin)$/.test(id));
const NORMAL = ['lp', 'clp', 'lk', 'clk', 'hp', 'hk', 'chp', 'chk', 'jp', 'jk'];

/** the segment a vertex belongs to, by the bone that carries most of it */
function segment(id, bone, mat) {
  if (id === 'mangas' && /^dyn_h[LR]/.test(bone)) return 'torso'; // the heads on its shoulders
  if (bone.startsWith('dyn')) return null;
  if (bone === 'pole') return 'pole';
  const side = bone.at(-1),
    hand = /^(forearm|hand|fhoof)/.test(bone);
  if (hand && HELD[id]?.test(mat)) return 'w' + side;
  if (LOOSE[id]?.test(mat)) return null;
  if (hand) return (id === 'salkhi' ? 'f' : 'a') + side;
  if (/^upperarm/.test(bone)) return 'u' + side;
  if (/^thigh/.test(bone)) return 't' + side;
  if (/^(shin|foot|past|hoof)/.test(bone)) return 's' + side;
  if (/^(head|jaw)/.test(bone)) return id === 'salkhi' || mat === (id === 'shalav' ? 'skin' : 'face') ? 'head' : null;
  if (/^neck/.test(bone)) return id === 'salkhi' ? (bone === 'neck' ? 'neck0' : 'neck1') : null; // her neck bends in the middle
  if (/^(ear|dock)/.test(bone)) return null;
  return 'torso';
}
/** long slanted things are cut into pieces along their length, so that they do not become one big box */
const CUT = { suren: { pole: 5 }, tomor: { wR: 4 }, nomin: { wL: 4 } };

/** one fighter, ready to be posed */
export async function rig(id, every = 3) {
  const raw = Buffer.from(JSON.parse(fs.readFileSync(at(`assets/${id}.json`))).glb, 'base64'),
    len = raw.readUInt32LE(12),
    head = JSON.parse(raw.subarray(20, 20 + len)),
    bin = raw.subarray(20 + len);
  // the shape without its pictures: Node cannot decode them, and nobody looks at them here
  head.materials = head.materials.map((m) => ({ name: m.name }));
  for (const k of ['textures', 'images', 'samplers', 'extensionsUsed', 'extensionsRequired']) delete head[k];
  let js = Buffer.from(JSON.stringify(head));
  js = Buffer.concat([js, Buffer.alloc((4 - (js.length % 4)) % 4, 32)]);
  const top = Buffer.alloc(20);
  [0x46546c67, 2, 20 + js.length + bin.length, js.length, 0x4e4f534a].forEach((v, i) => top.writeUInt32LE(v, i * 4));
  const all = Buffer.concat([top, js, bin]),
    g = await new GLTFLoader().parseAsync(all.buffer.slice(all.byteOffset, all.byteOffset + all.length), ''),
    m = g.scene,
    mix = new THREE.AnimationMixer(m),
    act = {},
    seg = {},
    vs = [];
  m.rotation.y = Math.PI / 2; // as in the view: the front of the model looks along x
  for (const a of g.animations) {
    act[a.name] = mix.clipAction(a);
    act[a.name].setLoop(THREE.LoopOnce);
    act[a.name].clampWhenFinished = true;
  }
  let sk;
  m.traverse((o) => {
    if (!o.isSkinnedMesh) return;
    sk = o.skeleton;
    const G = o.geometry.attributes;
    for (let i = 0; i < G.position.count; i += every) {
      const w = [];
      for (let k = 0; k < 4; k++)
        if (G.skinWeight.getComponent(i, k) > 0) w.push([G.skinIndex.getComponent(i, k), G.skinWeight.getComponent(i, k)]);
      w.sort((a, b) => b[1] - a[1]);
      let s = segment(id, sk.bones[w[0][0]].name, o.material.name);
      if (!s) continue;
      const p = [G.position.getX(i), G.position.getY(i), G.position.getZ(i)];
      if (/^(pole|w[LR])$/.test(s)) (seg['~' + s] ??= []).push([vs.length, p]);
      (seg[s] ??= []).push(vs.length);
      vs.push([p, w]);
    }
  });
  for (const s of ['pole', 'wL', 'wR']) {
    const v = seg['~' + s];
    if (!v) continue;
    delete seg['~' + s];
    const box = new THREE.Box3().setFromPoints(v.map(([, p]) => new THREE.Vector3(...p))),
      size = box.getSize(new THREE.Vector3()),
      ax = ['x', 'y', 'z'].sort((a, b) => size[b] - size[a])[0],
      n = 'xyz'.indexOf(ax);
    for (const [i, p] of v) {
      const c = CUT[id]?.[s] || 1,
        k = Math.min(c - 1, Math.floor(((p[n] - box.min[ax]) / (size[ax] || 1)) * c));
      (seg[s + k] ??= []).push(i);
    }
  }
  let cur;
  const memo = new Map();
  /** the bounds of every segment at frame f of a clip, in metres: { segment: [x0, x1, y0, y1] }, a little inside the last vertex */
  function pose(clip, f) {
    const key = clip + '@' + f;
    if (memo.has(key)) return memo.get(key);
    const cf = FRAMES[id][clip],
      a = act[clip],
      t = stretch(CHARS[id].fd?.[clip], cf, f),
      out = {};
    if (cur !== a) {
      cur?.stop();
      (cur = a).reset().play();
    }
    a.paused = false;
    a.time = Math.max(0, Math.min(t, cf.n - 0.01)) / 60;
    mix.update(0);
    m.updateMatrixWorld(true);
    sk.update();
    const B = sk.boneMatrices;
    for (const s in seg) {
      const X = new Float32Array(seg[s].length),
        Y = new Float32Array(seg[s].length);
      let j = 0;
      for (const i of seg[s]) {
        const [p, w] = vs[i];
        let x = 0,
          y = 0;
        for (const [b, W] of w) {
          const o = b * 16;
          x += W * (B[o] * p[0] + B[o + 4] * p[1] + B[o + 8] * p[2] + B[o + 12]);
          y += W * (B[o + 1] * p[0] + B[o + 5] * p[1] + B[o + 9] * p[2] + B[o + 13]);
        }
        X[j] = x;
        Y[j++] = y;
      }
      X.sort();
      Y.sort();
      const e = Math.floor(X.length * 0.01);
      out[s] = [X[e], X.at(-1 - e), Y[e], Y.at(-1 - e)];
    }
    memo.set(key, out);
    return out;
  }
  return { id, seg, pose, frames: FRAMES[id] };
}

// ---- boxes
const join = (...b) => {
    b = b.filter(Boolean);
    return b.length ? [0, 1, 2, 3].map((i) => (i % 2 ? Math.max : Math.min)(...b.map((q) => q[i]))) : null;
  },
  grow = (b, d) => {
    // a thin limb keeps at least half of its width
    const x = Math.max(d, (b[0] - b[1]) / 4),
      y = Math.max(d, (b[2] - b[3]) / 4);
    return [b[0] - x, b[1] + x, b[2] - y, b[3] + y];
  },
  cm = (b) => b.map((v) => Math.round(v * 100)),
  worst = (A, B) => Math.max(...A.map((a, i) => Math.max(...a.map((v, j) => Math.abs(v - B[i][j])))));

const INSET = 0.03; // what can be hit lies this far inside the drawn body
/** Süren's coat hides how slim she is: she can be hit up to the cloth, or she would slip out of combos that hold everybody else */
const inset = (id) => (id === 'suren' ? 0.015 : INSET);
const FEET = 0.25; // off the ground nothing below this counts, or every low kick would trip whoever lands
const TOE = 0.05; // the tip of a boot is not worth a blow
const DUCK = 0.15; // whoever crouches also ducks the head: the clip bends the knees more than the neck
const REACH = [0.06, 0.04, 0.04], // a blow is this much larger than the limb: forward, up and down
  AIR = [0.1, 0.06, 0.06], // both are flying
  // The scales. A few centimetres more or less keep the nine fighters level (tests/bal.mjs), and nobody sees them
  LONGER = {
    khuder: -0.1,
    nomin: 0.02,
    tomor: -0.06,
    mangas: -0.09,
    tselmeg: 0.04,
    erkhem: 0.03,
    zairan: 0.03,
    suren: -0.05,
    salkhi: 0.06,
  },
  MUZZLE = 0.2, // a horse carries its head far out in front: the muzzle can strike, but a blow against it does not count
  TIP = -0.15, // Süren's pole is almost four metres long and hits as if it were a little shorter
  BACK = -0.05, // and its butt, swinging behind her, hurts nobody there
  SUPER = [0.14, 0.45, 0.2]; // and a super is more than a limb: light, wind and dust go with it

/** her head without the end that is furthest from her: in some kicks she has turned round */
const muzzle = ([a, b, lo, hi], t) =>
  a + b > t[0] + t[1] ? [a, Math.max(a + 0.15, b - MUZZLE), lo, hi] : [Math.min(b - 0.15, a + MUZZLE), b, lo, hi];
/** the body as parts that can be hit; `skip`: limbs that are listed on their own */
function body(P, id, skip = []) {
  // the upper arms make a body wider, but only half of what they stick out is counted
  const arms = join(P.torso, ...['L', 'R'].filter((s) => !skip.includes('a' + s)).map((s) => P['u' + s])),
    wide = P.torso.map((v, i) => (i < 2 ? (v + arms[i]) / 2 : v)),
    leg = (k) => ['L', 'R'].filter((s) => !skip.includes('l' + s)).map((s) => P[k + s]),
    parts =
      id === 'salkhi'
        ? [
            muzzle(P.head, P.torso),
            P.neck0,
            P.neck1,
            P.torso,
            join(...['L', 'R'].filter((s) => !skip.includes('a' + s)).flatMap((s) => [P['u' + s], P['f' + s]])),
            join(...leg('t'), ...leg('s')),
          ]
        : [P.head, wide, join(...leg('t')), join(...leg('s'))].map((b, i) => b && (i === 3 ? [b[0], b[1] - TOE, b[2], b[3]] : b));
  return parts.filter(Boolean).map((b) => grow(b, -inset(id)));
}
/** pieces of one long thing, without holes between them */
function chain(list) {
  const out = list.map((b) => [...b]);
  for (let i = 1; i < out.length; i++)
    for (const k of [0, 2]) {
      const [p, q] = out[i - 1][k] < out[i][k] ? [out[i - 1], out[i]] : [out[i], out[i - 1]];
      if (p[k + 1] < q[k]) p[k + 1] = q[k] = (p[k + 1] + q[k]) / 2;
    }
  return out;
}
/** the pieces of a striking limb: [boxes that hit, boxes that can be hit] */
function limb(P, name, id) {
  if (name === 'butt')
    return [
      [P.pole0, P.pole1],
      [P.aL, P.aR],
    ]; // from the iron shoe to her right hand
  const s = name.at(-1),
    held = Object.keys(P).filter((k) => (name === 'pole' ? /^pole\d/ : name[0] === 'a' ? new RegExp(`^w${s}\\d`) : /^$/).test(k)),
    flesh =
      name === 'pole'
        ? [P.aL, P.aR]
        : name[0] === 'a'
          ? [P['u' + s], id === 'salkhi' ? P['f' + s] : P['a' + s]]
          : name[0] === 'l'
            ? [P['t' + s], P['s' + s]]
            : name === 'neck'
              ? [P.neck0, P.neck1]
              : [P[name]];
  return [
    [...(name === 'pole' ? [] : flesh), ...held.map((k) => P[k])],
    name === 'pole' ? flesh : name[0] === 'a' && id !== 'salkhi' ? [flesh[1]] : flesh,
  ];
}
/** cuts frames into as few keys as possible: within a key no edge moves by more than `tol`, and there are no more than `max` keys */
function keys(list, tol, max, how) {
  for (;;) {
    const out = [];
    let run = null;
    for (const [f, boxes] of list) {
      const lo = run && run.lo.map((b, i) => b.map((v, j) => Math.min(v, boxes[i][j]))),
        hi = run && run.hi.map((b, i) => b.map((v, j) => Math.max(v, boxes[i][j])));
      if (run && worst(lo, hi) <= tol) Object.assign(run, { lo, hi });
      else out.push((run = { f, lo: boxes, hi: boxes }));
    }
    if (out.length <= max || tol > 3)
      return out.map(({ f, lo, hi }) => [
        f,
        // a blow takes the whole of what it sweeps, a body the middle of where it was
        ...lo.map((b, i) => (how === 'all' ? [b[0], hi[i][1], b[2], hi[i][3]] : b.map((v, j) => (v + hi[i][j]) / 2))),
      ]);
    tol *= 1.2;
  }
}

export async function measure(id) {
  const c = CHARS[id],
    R = await rig(id),
    P = R.pose,
    stand = body(P(c.stand || 'idle', 0), id),
    crouch = body(P('crouch', 30), id),
    hitC = crouch.map((b) => [...b]),
    // off the ground: from the leap to the landing, with the feet drawn up a little so that nobody is tripped in the air
    jump = body(P('jump', 16), id).map((b) => [b[0], b[1], Math.max(b[2], FEET), b[3]]),
    launch = body(P('launch', 16), id).map((b) => grow(b, id === 'salkhi' ? 0.14 : 0.08)), // somebody in the air is a generous target
    out = { stand, crouch, hitC, jump, launch };
  if (id !== 'salkhi') for (const i of [2, 3]) crouch[0][i] -= DUCK;
  else for (const b of crouch) b[3] = Math.min(b[3], 1.27); // low enough for an arrow to pass
  // thrown through the air: the legs hang towards the one who struck, and count only down to the shins
  if (id !== 'salkhi') for (const b of launch) b[1] = Math.min(b[1], 0.7);
  for (const k in out) out[k] = out[k].map(cm);
  out.move = {};
  for (const mv of [...NORMAL, 's1', 's2', 's3', 's4', 'sup1', 'sup', 'sup3']) {
    const m = { ...NORMALS[mv], ...c.moves[mv] },
      F = R.frames[mv];
    if (!F || (!NORMAL.includes(mv) && !c.moves[mv])) continue;
    const [s, a, n] = c.fd?.[mv] || [F.s ?? 0, F.a ?? 0, F.n],
      hits = !m.box && !m.grab && !m.catch && (NORMAL.includes(mv) || !m.tick || WITH[id]?.[mv]),
      mid = P(mv, s + (a >> 1)),
      M = (out.move[mv] = {});
    let who = [];
    if (hits) {
      who = WITH[id]?.[mv];
      if (!who && id === 'suren' && POLE.test(mv)) who = ['pole'];
      if (!who) {
        if (!NORMAL.includes(mv)) throw new Error(`${id} ${mv}: say in WITH what it strikes with, or give it a box in data.js`);
        const q = mv.endsWith('p') ? 'a' : 'l',
          tip = (l) => Math.max(...limb(mid, l, id)[0].map((b) => b[mv === 'chp' ? 3 : 1]));
        who = [tip(q + 'L') > tip(q + 'R') ? q + 'L' : q + 'R'];
      }
      let first = null;
      const list = [],
        wide = m.sup && !m.multi ? SUPER : mv[0] === 'j' ? AIR : REACH;
      for (let f = s; f < s + a; f++) {
        // where it is now, and half a frame ago; an uppercut comes up from below, through whoever stands there
        const pole = /^(pole|butt)$/.test(who[0]),
          tip = who[0] === 'butt' ? 0 : TIP,
          put = (q, _, all) => [
            pole ? Math.max(q[0], BACK) : q[0],
            // only the point of a pole is shortened, or there would be holes in it
            pole
              ? Math.max(BACK, q[1] + (all.every((o) => o[1] <= q[1]) ? tip : 0))
              : q[1] + wide[0] + (RISES(id, mv) ? 0 : LONGER[id] || 0),
            q[2] - wide[2],
            q[3] + wide[1],
          ],
          at = (t) => who.flatMap((w) => limb(P(mv, t), w, id)[0]);
        // an uppercut comes up from below, through whoever stands there: its first key is the whole way of the hand
        if (f === s && RISES(id, mv)) first = [f, ...(id === 'salkhi' ? [0, 1, 2] : [0, 1, 2, 3]).flatMap((k) => at(f - k).map(put))];
        else {
          const was = at(f === s ? f : f - 0.5); // half a frame ago, so that nothing quick jumps over anybody
          list.push([
            f,
            at(f)
              .map((q, i) => join(q, was[i]))
              .map(put),
          ]);
        }
      }
      M.hit = [...(first ? [first] : []), ...keys(list, m.multi ? 0.6 : 0.15, first ? 3 : 4, 'all')].map(([f, ...b]) => [
        f,
        ...tidy(b.map(cm).filter((q) => q[1] > q[0])),
      ]);
    }
    // the body, over the whole move
    const legs = who.filter((w) => (id === 'salkhi' ? /^[al][LR]$/.test(w) : !/^(pole|butt)$/.test(w))), // her head, neck and barrel are always part of the body
      full = [];
    for (let f = 1; f < n; f++) {
      const b = body(P(mv, f), id, f >= s - 2 && f < s + a + 8 ? legs : []);
      full.push([f, mv[0] === 'j' ? b.map((q) => [q[0], q[1], Math.min(Math.max(q[2], FEET), q[3] - 0.05), q[3]]) : b]);
    }
    M.body = sections(full, id, mv, s, a);
    if (who.length && (id !== 'salkhi' || legs.length)) {
      const list = [];
      for (let f = Math.max(1, s - 2); f < Math.min(n, s + a + 8); f++) {
        // an uppercut goes through what it meets: its arm can be hit once it has struck
        if (mv === 'chp' && f < s + a) continue;
        const b = (id === 'salkhi' ? legs : who).flatMap((w) => limb(P(mv, f), w, id)[1]);
        // whoever comes from above keeps the foot and the fist: a jump must stay worth something
        list.push([
          f,
          b.map((q) =>
            grow(
              [
                q[0],
                mv[0] === 'j' ? q[0] + (q[1] - q[0]) * 0.7 : q[1],
                mv[0] === 'j' ? Math.min(Math.max(q[2], FEET), q[3] - 0.1) : q[2],
                q[3],
              ],
              -INSET - 0.01,
            ),
          ),
        ]);
      }
      M.limb = [...keys(list, 0.2, a > 6 ? 7 : 4).map(([f, ...b]) => [f, ...b.map(cm)]), [list.at(-1)[0] + 1]];
    }
  }
  return out;
}
/** drops boxes that lie inside another one */
function tidy(b) {
  const inside = (p, q) => p[0] >= q[0] && p[1] <= q[1] && p[2] >= q[2] && p[3] <= q[3];
  return b.filter((p, i) => !b.some((q, j) => i !== j && inside(p, q) && (!inside(q, p) || j < i)));
}
/** the body of a move as keys. The number of parts changes when a leg becomes a limb, so each stretch is cut on its own */
function sections(full, id, mv, s, a) {
  const runs = [];
  for (const q of full) {
    const on = mv === 'chp' && q[0] >= s - 1 && q[0] < s + a ? 1 : 0,
      k = q[1].length + ':' + on;
    if (on) {
      // an uppercut keeps the head out of the way while it strikes
      q[1] = q[1].map((b) => [...b]);
      if (id === 'salkhi') q[1].splice(0, 3);
      else q[1].shift();
      q[1][0][3] -= 0.12;
    }
    if (runs.at(-1)?.k !== k) runs.push({ k, l: [] });
    runs.at(-1).l.push(q);
  }
  const n = full.length;
  return runs.flatMap(({ l }) =>
    keys(l, 0.24, Math.max(1, Math.round((l.length / n) * (n > 60 ? 7 : id === 'salkhi' ? 6 : 4)))).map(([f, ...b]) => [f, ...b.map(cm)]),
  );
}

// ---- the file
const HEAD = `// Written by tools/boxes.mjs, not by hand. Centimetres, [back, front, low, high] from the feet of somebody who looks to the right.
// stand crouch hitC jump launch: the parts that can be hit. move: hit = where the blow is, body and limb = what can be hit meanwhile,
// each as keys [from this frame on, box, box, ...].
`;
const text = (all) =>
  HEAD +
  'export default {\n' +
  IDS.filter((id) => all[id])
    .map((id) => {
      const { move, ...set } = all[id];
      return `${id}:{\n${Object.entries(set).map(([k, v]) => `${k}:${JSON.stringify(v)}`).join(',\n')},\nmove:{\n${Object.entries(move).map(([k, v]) => `${k}:${JSON.stringify(v).replace(/"/g, '')}`).join(',\n')}}}`; // prettier-ignore
    })
    .join(',\n') +
  '};\n';

if (process.argv[1] === new URL(import.meta.url).pathname) {
  const check = process.argv.includes('--check'),
    ids = process.argv.slice(2).filter((a) => a[0] !== '-');
  let bad = 0;
  const all = { ...OLD };
  for (const id of ids.length ? ids : IDS) {
    if (!IDS.includes(id)) throw new Error('nobody is called ' + id);
    const now = await measure(id);
    if (check) {
      const why = differ(OLD[id], now);
      if (why) bad++;
      console.log(
        why ? 'FAIL' : 'ok  ',
        id.padEnd(8),
        why ? `boxes and model have drifted apart at ${why}: node tools/boxes.mjs ${id}` : 'boxes fit the model',
      );
    } else {
      all[id] = now;
      console.log(id.padEnd(8), JSON.stringify(now).length, 'bytes');
    }
  }
  if (!check) fs.writeFileSync(at('assets/boxes.js'), text(all));
  process.exit(bad ? 1 : 0);
}
/** the first place where two measurements differ by more than 2 cm, or null */
function differ(a, b, path = '') {
  if (typeof a === 'number' && typeof b === 'number') return Math.abs(a - b) > 2 ? `${path} (${a}, now ${b})` : null;
  if (!a || !b || typeof a !== typeof b) return path || 'everything';
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const d = differ(a[k], b[k], path + (path && '.') + k);
    if (d) return d;
  }
  return null;
}
