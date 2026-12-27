// Süren's pole, by numbers: is it always two hands that move it? The real model, the real clips and the real fight, without a picture.
//   node tests/staff.mjs            the rules, over scripted combos and fights of the computer against itself
//   node tests/staff.mjs show "lp lk hp hk s2" [gap] [opponent]     one row for every frame
import fs from 'fs';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { Fight } from '../js/sim.js';
import { AI } from '../js/ai.js';
import { CHARS } from '../js/data.js';
import { Keeper } from '../js/suren.js';
import { STEP } from '../js/coach.js';
const at = (p) => new URL('../' + p, import.meta.url),
  FR = JSON.parse(fs.readFileSync(at('assets/frames.json'))),
  LOOP = /^(idle|walk|walkF|walkB|stand|talk|sit|kneel)$/;
const stretch = (to, cf, f) => {
  // the same as in js/view.js: the clip is stretched to the timing of the rules
  if (!to || !cf?.s) return f;
  const [s, a, n] = to;
  if (f <= s) return (f * cf.s) / s;
  if (f <= s + a) return cf.s + ((f - s) * cf.a) / a;
  return cf.s + cf.a + ((f - s - a) * (cf.n - cf.s - cf.a)) / Math.max(1, n - s - a);
};
async function load(id) {
  const raw = Buffer.from(JSON.parse(fs.readFileSync(at(`assets/${id}.json`))).glb, 'base64'),
    len = raw.readUInt32LE(12),
    head = JSON.parse(raw.subarray(20, 20 + len)),
    bin = raw.subarray(20 + len);
  head.materials = head.materials.map((m) => ({ name: m.name }));
  for (const k of ['textures', 'images', 'samplers', 'extensionsUsed', 'extensionsRequired']) delete head[k];
  let js = Buffer.from(JSON.stringify(head));
  js = Buffer.concat([js, Buffer.alloc((4 - (js.length % 4)) % 4, 32)]);
  const top = Buffer.alloc(20);
  [0x46546c67, 2, 20 + js.length + bin.length, js.length, 0x4e4f534a].forEach((v, i) => top.writeUInt32LE(v, i * 4));
  const all = Buffer.concat([top, js, bin]);
  return new GLTFLoader().parseAsync(all.buffer.slice(all.byteOffset, all.byteOffset + all.length), '');
}
const G = await load('suren');
/** what js/view.js does with her, and nothing else */
class Doll {
  constructor(view) {
    Object.assign(this, { id: 'suren', c: CHARS.suren, view, fd: FR.suren, poses: [], resetDyn: 0, face: 1, bones: {}, act: {}, pt: {} });
    this.model = G.scene;
    this.mixer = new THREE.AnimationMixer(this.model);
    let sk;
    this.model.traverse((o) => {
      if (o.isBone) this.bones[o.name] = o;
      if (o.isSkinnedMesh) sk ??= o.skeleton;
    });
    for (const a of G.animations) {
      const k = (this.act[a.name] = this.mixer.clipAction(a));
      k.setLoop(THREE.LoopOnce);
      k.clampWhenFinished = true;
    }
    for (const [k, [b, x, y, z]] of Object.entries(this.fd._pts)) {
      const o = (this.pt[k] = new THREE.Object3D()),
        i = sk.bones.findIndex((q) => q.name === b);
      o.position.set(x, z, -y).applyMatrix4(sk.boneInverses[i]);
      sk.bones[i].add(o);
    }
  }
  play(clip, f) {
    if (!this.act[clip]) clip = 'idle';
    if (clip !== this.name) {
      this.cur?.stop();
      this.name = clip;
      (this.cur = this.act[clip]).reset().play();
    }
    const n = this.fd[clip].n,
      h = this.fd[clip].h;
    f = stretch(this.c.fd?.[clip], this.fd[clip], f);
    if (LOOP.test(clip)) f %= n;
    else if (h && f > h) f = h + ((f - h) % (n - h));
    else if (clip === 'crouch' && f > 6) f = 6 + ((f - 6) % 54);
    this.cur.paused = false;
    this.cur.time = Math.min(f, n - 0.01) / 60;
    this.mixer.update(0);
  }
  physics() {}
}
const view = { mode: 'fight', actors: [] },
  doll = new Doll(view);
view.actors = [doll, { name: 'idle' }];
const kit = new Keeper(doll);
/** one frame of her in a fight, as view.sync does it */
function draw(F) {
  view.F = F;
  const p = F.p[0];
  doll.play(
    p.clip,
    p.f,
    p.state === 'attack' || p.state === 'hit' || p.state === 'guard'
      ? 2
      : /^(launch|ground)$/.test(p.state)
        ? 3
        : /^(grab|thrown|cine)$/.test(p.state)
          ? 4
          : 7,
  );
  const S = kit.staff,
    o = S.out;
  return {
    clip: p.clip,
    f: p.f,
    stop: p.stop,
    x: p.x * p.face,
    y: p.y,
    u: o.u.clone(),
    lo: o.lo.clone(),
    g: o.g.clone(),
    r: o.r,
    l: o.l,
    on: o.on,
    ...S.note,
    G: { ...kit.guide },
  };
}
const deg = (a) => (a * 180) / Math.PI;
function measure(rows) {
  const m = { hand: 0, turn: 0, kink: 0, slide: 0, short: 0, jolt: 0 },
    where = {};
  const put = (k, v, q) => v > m[k] && ((m[k] = v), (where[k] = `${q.clip}@${q.f}`));
  let last = 0;
  for (let i = 0; i < rows.length; i++) {
    const q = rows[i],
      a = rows[i - 1];
    put('hand', Math.max(q.R || 0, q.on >= 1 ? q.L || 0 : 0), q);
    put('short', q.short, q);
    if (!a) continue;
    const w = q.u.angleTo(a.u);
    put('turn', deg(w), q);
    if (!(q.stop > 0 || a.stop > 0 || rows[i - 2]?.stop > 0)) put('kink', deg(Math.abs(w - last)), q);
    last = w;
    put('slide', Math.abs(q.r - a.r), q);
    // the place where she holds it, seen from her: it does not start or stop within one frame
    // a blow that lands stands still for some frames, and then goes on: that is the hit stop of the rules, not her hand
    const b = rows[i - 2],
      halt = q.stop > 0 || a.stop > 0 || b?.stop > 0;
    if (b && !halt) put('jolt', q.g.clone().sub(a.g).sub(a.g).add(b.g).length(), q);
  }
  return { m, where };
}
/** she presses these buttons, one as soon as the one before allows it */
function script(steps, gap = 1.5, op = 'khuder', pause = 0) {
  const F = new Fight('suren', op, FR, { seed: 3, training: true });
  F.phase = 'fight';
  F.clock = 1e9;
  const [p, q] = F.p;
  ((p.x = -gap / 2), (q.x = gap / 2));
  p.meter = 300;
  const rows = [];
  kit.staff.cut();
  let i = 0,
    held = 0,
    wait = 20;
  for (let t = 0; t < 1200 && (i < steps.length || t < held + 90); t++) {
    let inp = {};
    if (wait > 0) wait--;
    else if (i < steps.length) {
      const s = STEP[steps[i]] || {};
      inp = { ...(s.i || s.inp || press(steps[i])) };
      if (t % 4 > 1) inp = {};
      if (p.move && p.move === (alias[steps[i]] || steps[i]) && p.f <= 2) (i++, (held = t), (wait = pause));
    }
    F.step([inp, {}]);
    rows.push(draw(F));
  }
  return { rows, done: i };
}
const alias = { '2lp': 'clp', '2lk': 'clk', '2hp': 'chp', '2hk': 'chk' };
const press = (s) =>
  ({
    lp: { lp: 1 },
    lk: { lk: 1 },
    hp: { hp: 1 },
    hk: { hk: 1 },
    '2lp': { y: -1, lp: 1 },
    '2lk': { y: -1, lk: 1 },
    '2hp': { y: -1, hp: 1 },
    '2hk': { y: -1, hk: 1 },
    s1: { sp: 1 },
    s2: { x: 1, sp: 1 },
    s3: { y: -1, sp: 1 },
    sup1: { su: 1 },
    sup: { x: 1, su: 1 },
    sup3: { y: -1, su: 1 },
  })[s] || {};
const n = (v, d = 2) => v.toFixed(d).padStart(6);
if (process.argv[2] === 'show') {
  const { rows, done } = script(process.argv[3].split(' '), +(process.argv[4] || 1.5), process.argv[5]);
  let a;
  for (const q of rows) {
    const pitch = deg(Math.atan2(q.u.y, q.u.z)),
      yaw = deg(Math.atan2(-q.u.x, Math.abs(q.u.z)));
    console.log(
      `${q.clip}@${q.f}`.padEnd(12),
      `pitch${n(pitch, 0)} yaw${n(yaw, 0)} turn${n(a ? deg(q.u.angleTo(a.u)) : 0, 1)}  hand z${n(q.g.z)} y${n(q.g.y)}  r${n(q.r)} l${n(q.l)} on ${q.on.toFixed(1)}  off R${n(q.R || 0, 3)} L${n(q.L || 0, 3)} short${n(q.short, 3)}  back${n(q.G.back)} yaw${n(q.G.yaw)} lift${n(q.G.lift)}${q.stop ? ' stop' : ''}`,
    );
    a = q;
  }
  console.log(done, measure(rows));
} else {
  let bad = 0;
  const say = (name, r) => {
    const { m, where } = r,
      LIMIT = {
        hand: /fight/.test(name) ? 0.035 : 0.02,
        turn: 40,
        kink: 28,
        slide: 0.12,
        short: 0.42,
        jolt: /fight/.test(name) ? 0.28 : 0.26,
      }; // in a fight a move can be cut off anywhere
    const f = Object.keys(LIMIT).filter((k) => m[k] > LIMIT[k]);
    if (f.length) bad++;
    console.log(
      (f.length ? 'FAIL' : 'ok  ') + ' ' + name.padEnd(28),
      Object.entries(m)
        .map(([k, v]) => `${k} ${v.toFixed(3)}${f.includes(k) ? ' ' + where[k] : ''}`)
        .join('  '),
    );
  };
  for (const s of ['lp', 'lk', 'hp', 'hk', '2lp', '2lk', '2hp', '2hk', 's1', 's2', 's3', 'sup1', 'sup', 'sup3'])
    for (const gap of [0.8, 1.6, 2.6]) say(`${s} from ${gap}`, measure(script([s], gap).rows));
  for (const s of ['lp hp s2', 'lp lk hp hk s1', 'lp lk hp hk 2hk s2', '2lk 2lp hp hk s2', 'hp hk s1 2hp', 'lp lp lp', 'lk lk lk'])
    say(s, measure(script(s.split(' ')).rows));
  for (const [op, seed] of [
    ['khuder', 5],
    ['nomin', 5],
    ['salkhi', 5],
    ['mangas', 5],
    ['nomin', 977], // here somebody got up in the middle of her long thrust
    ['zairan', 4885],
  ]) {
    const F = new Fight('suren', op, FR, { seed }),
      ai = [new AI(0, F, 0.86), new AI(1, F, 0.86)],
      rows = [];
    kit.staff.cut();
    for (let t = 0; t < 4000 && F.phase !== 'over'; t++) {
      F.step([ai[0].next(), ai[1].next()]);
      rows.push(draw(F));
    }
    say(`a fight against ${op}`, measure(rows));
  }
  process.exit(bad ? 1 : 0);
}
