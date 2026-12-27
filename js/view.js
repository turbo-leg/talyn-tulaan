// Everything you see: fighters (animation, cloth physics, trails), projectiles, camera, post effects.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { toonify } from './toon.js';
import { Stage } from './stage.js';
import { People } from './people.js';
import { FX, Trail } from './fx.js';
import { extras } from './outcome.js';
import { apart } from './apart.js';
import { Scabbard } from './victory.js';
import { Granny } from './dolgor.js';
import { Keeper } from './suren.js';
import { Hands } from './erkhem.js';
import { Hollow } from './zairan.js';
import { Trio } from './trio.js';
import { Brute } from './brute.js';
import { Wear, prepare } from './wear.js';
import { Presence } from './aura.js';
import { CHARS, ORDER, CINE } from './data.js';
import { stretch, hitBoxes } from './body.js';
const V = () => new THREE.Vector3(),
  Q = () => new THREE.Quaternion(),
  M4 = () => new THREE.Matrix4(),
  UP = new THREE.Vector3(0, 1, 0);
const LOOP = {
    idle: 1,
    walk: 1,
    sit_talk: 1,
    walkF: 1,
    walkB: 1,
    talk: 1,
    sip: 1,
    trot: 1,
    gallop: 1,
    ride: 1,
    sit: 1,
    cheer: 1,
    hang: 1,
    plead: 1,
    stance: 1,
    knee: 1,
    stand: 1,
    kneel: 1,
  },
  SOFT = {
    braid: [0.1, 0.1, 0.5],
    sash: [0.1, 0.12, 0.5],
    cape: [0.06, 0.1, 0.5],
    rb: [0.22, 0.14, 0.4],
    sr: [0.12, 0.12, 0.5],
    plume: [0.3, 0.14, 0.2],
    lock: [0.16, 0.12, 0.5],
    ar: [0.12, 0.1, 0.5],
    hL: [0.62, 0.25, 0],
    hR: [0.62, 0.25, 0],
    tail: [0.1, 0.12, 0.5],
    lo: [0.2, 0.14, 0.4],
  };

const unpack = (s) => {
  const b = atob(s),
    u = new Uint8Array(b.length);
  for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
  return u.buffer;
};
/** the training boxes: colour, how strong the fill is */
export const BOXC = {
  body: ['#38e07a', 0.16],
  limb: ['#ffd23c', 0.22],
  hit: ['#ff3b30', 0.34],
  shot: ['#e05cff', 0.28],
  push: ['#5ab4ff', 0.05],
};
/** One fighter on screen. Shows a clip at a frame; never decides anything. */
export class Actor {
  constructor(view, id, tint) {
    const g = view.assets[id];
    this.view = view;
    this.id = id;
    this.c = CHARS[id];
    this.fd = view.frames[id];
    this.model = clone(g.scene);
    this.look = toonify(this.model, id === 'mangas' ? 0.0065 : 0.0052);
    if (tint)
      for (const m of this.look.materials)
        if (!/face|skin/.test(m.name || '') && m.map !== undefined) m.color.multiply(new THREE.Color(tint));
    this.root = new THREE.Group();
    this.pivot = new THREE.Group();
    this.pivot.rotation.y = Math.PI / 2;
    this.pivot.add(this.model);
    this.root.add(this.pivot);
    view.scene.add(this.root);
    this.mixer = new THREE.AnimationMixer(this.model);
    this.act = {};
    for (const a of g.animations) {
      const k = this.mixer.clipAction(a);
      k.setLoop(THREE.LoopOnce);
      k.clampWhenFinished = true;
      this.act[a.name] = k;
    }
    this.bones = {};
    let sk;
    this.model.traverse((o) => {
      if (o.isBone) this.bones[o.name] = o;
      if (o.isSkinnedMesh && !sk) sk = o.skeleton;
    });
    this.pt = {};
    for (const [k, [b, x, y, z]] of Object.entries(this.fd._pts)) {
      const o = new THREE.Object3D(),
        i = sk.bones.findIndex((q) => q.name === b);
      o.position.set(x, z, -y).applyMatrix4(sk.boneInverses[i]);
      sk.bones[i].add(o);
      this.pt[k] = o;
    }
    if (id === 'khaan') {
      // a spirit: light at the edges, no shadow, and no wind moves him unless a scene says so
      this.look.aura.value = 1;
      this.model.traverse((o) => o.isMesh && (o.castShadow = false));
      this.seated(false);
    }
    this.chains = [];
    for (const b of Object.values(this.bones))
      if (b.name.startsWith('dyn_') && !b.parent.name.startsWith('dyn_')) {
        const L = [];
        let q = b;
        while (q) {
          const kid = q.children.find((c) => c.isBone);
          L.push({
            b: q,
            q0: q.quaternion.clone(),
            len: kid ? kid.position.length() : L.length ? L.at(-1).len : 0.16,
            tail: V(),
            prev: V(),
          });
          q = kid;
        }
        const key = b.name
          .slice(4)
          .replace(/_\d+$/, '')
          .replace(/^(sash|cape|rb|sr|lock|ar).*/, '$1');
        this.chains.push({ L, key, s: SOFT[key] || [0.12, 0.12, 0.5] });
      }
    this.bars(sk);
    this.trail = new Trail(view.scene, id === 'tomor' ? '#cfe6ff' : id === 'mangas' ? '#ff7a30' : '#fff0cf');
    this.trail2 = new Trail(view.scene, '#ffffff', 4);
    this.cur = null;
    this.prev = null;
    this.w = 1;
    this.spd = 0.2;
    this.resetDyn = 4;
    this.face = 1;
    if (id === 'suren') this.seated(false);
    if (id === 'suren') this.kit = new Keeper(this); // her rope, her pole, and what the ground does
    if (id === 'erkhem') this.kit = new Hands(this); // his hands hold whoever he throws
    if (id === 'shalav') this.kit = new Trio(this); // the other two
    if (id === 'tomor') this.scab = new Scabbard(this);
    if (id === 'zairan') {
      this.kit = new Hollow(this); // what is in his drum, what comes out of the ground, and his shadow
      this.seated(false);
    }
  }
  /** what a plait or a ribbon lies on: round bars inside the body (blender/solid.py). A link that was modelled closer to one than that may stay as close as it was */
  bars(sk) {
    const bind = (n) => sk.boneInverses[sk.bones.findIndex((b) => b.name === n)],
      at = (x, y, z) => new THREE.Vector3(x, z, -y);
    this.solid = (this.fd._body || []).map(([n, ax, ay, az, bx, by, bz, r]) => {
      const a = at(ax, ay, az),
        b = at(bx, by, bz);
      return { b: this.bones[n], a0: a.clone().applyMatrix4(bind(n)), b0: b.clone().applyMatrix4(bind(n)), a, d: b.sub(a), r };
    });
    for (const { L, key } of this.chains)
      for (const [i, k] of L.entries()) {
        const m = bind(k.b.name).clone().invert(),
          tip = L[i + 1]
            ? V().setFromMatrixPosition(
                bind(L[i + 1].b.name)
                  .clone()
                  .invert(),
              )
            : new THREE.Vector3(0, k.len, 0).applyMatrix4(m);
        const own = (s) => {
          const d = toBar(tip, s, _v5);
          return d < s.r + 0.08 ? Math.max(0.01, d - 0.003) : s.r + 0.035;
        };
        k.lim = /^h[LR]$/.test(key) ? null : this.solid.map(own);
      }
  }
  /** the cloth of a long deel cannot be bent from standing to sitting: he has a second lap, and shows one or the other.
   *  Süren has two: on is 'kneel' for a single knee on the ground, anything else that is true for crossed legs */
  seated(on, no) {
    if (this.lap === on && !no) return;
    this.lap = on;
    if (this.id === 'zairan') [on, no] = this.kit.lay(on, no);
    const hide = !on
      ? /^lap/
      : this.id === 'khaan'
        ? /^(skirt|lining|wisp|boot|sole|trouser)$/
        : this.id === 'zairan'
          ? /^(skirt|lining|boot|sole|trouser|t[012w]|bell)$/
          : on === 'kneel'
            ? /^(skirt|panel|trouser|lapS)$/
            : /^(skirt|panel|trouser|boot|sole|lapK)$/;
    this.model.traverse((o) => {
      if (!o.isMesh || o.userData.ink) return;
      const n = o.material.name,
        v = !hide.test(n) && !no?.test(n);
      o.visible = v;
      const ink = o.parent.children.find((k) => k.userData.ink && k.geometry === o.geometry);
      if (ink) ink.visible = v;
    });
  }
  dispose() {
    this.wear?.dispose();
    this.boy?.dispose();
    this.kit?.dispose();
    this.root.removeFromParent();
    this.trail.m.removeFromParent();
    this.trail2.m.removeFromParent();
    this.mixer.stopAllAction();
  }
  play(clip, f, blend = 6) {
    if (!this.act[clip]) clip = 'idle';
    if (clip !== this.name) {
      this.name = clip;
      if (this.prev && this.prev !== this.act[clip]) {
        this.prev.stop();
      }
      this.prev = this.cur;
      this.cur = this.act[clip];
      if (this.prev === this.cur) this.prev = null;
      this.w = this.prev ? 0 : 1;
      this.spd = 1 / Math.max(1, blend);
      this.cur.reset().play();
      this.cur.paused = false;
    }
    f = stretch(this.c.fd?.[clip], this.fd[clip], f); // tuned timing: stretch the clip to fit
    if (clip === 'walkF' || clip === 'walkB') {
      const n = this.fd[clip].n,
        beats = clip === 'walkF' ? 4 : 2, // a horse walks in four beats and backs up in two
        k = this.id === 'salkhi' ? Math.floor(((f % n) / n + 0.0125) * beats) % beats : Math.floor(((f % 36) + 9) / 18) % 2;
      if (this.foot !== undefined && k !== this.foot) this.view.onStep?.(this);
      this.foot = k;
    } else this.foot = undefined;
    const n = this.fd[clip]?.n ?? 60,
      h = this.fd[clip]?.h, // the end of a win or a loss breathes: frames h to n repeat
      L = LOOP[clip];
    if (L) f %= n;
    else if (h && f > h) f = h + ((f - h) % (n - h));
    else if (clip === 'crouch' && f > 6) f = 6 + ((f - 6) % 54);
    this.cur.time = Math.min(f, n - 0.01) / 60;
    this.w = Math.min(1, this.w + this.spd);
    this.cur.setEffectiveWeight(this.w);
    if (this.prev) {
      this.prev.setEffectiveWeight(1 - this.w);
      if (this.w >= 1) {
        this.prev.stop();
        this.prev = null;
      }
    }
    this.mixer.update(0);
  }
  place(x, y, face, z = 0) {
    if (face !== this.face) {
      this.face = face;
      this.resetDyn = 2;
      this.past = null;
    }
    if (Math.abs(this.root.position.x - x) > 0.6) this.past = null;
    this.root.position.set(x, y, z);
    this.sq = (this.sq || 0) * 0.74;
    this.root.scale.set(face * (1 + this.sq * 0.8), 1 - this.sq, 1);
  }
  /** faces: blink, talk, shout, pain are painted textures; null is the resting face */
  express(e) {
    if (e === this.expr) return;
    const f = (this.faceM ??= this.look.materials.filter((m) => m.name === 'face')),
      t = e && this.view.faces[this.id + '_' + e];
    if (e && !t) return;
    for (const m of f) {
      m.userData.rest ??= m.map;
      m.map = t || m.userData.rest;
    }
    this.expr = e;
  }
  blink() {
    this.bl = (this.bl ?? 60 + Math.random() * 200) - 1;
    if (this.bl < -6) this.bl = this.id === 'mangas' ? 260 + Math.random() * 300 : 110 + Math.random() * 240;
    return this.bl < 0;
  }
  /** remember where the body was two frames ago; the shader stretches fast parts back toward it */
  smear(k, held) {
    const S = this.look.skeleton,
      T = this.look.pastTex.value;
    if (!this.past) {
      this.past = [];
      this.look.smear.value = 0;
    }
    if (this.kit && this.look.smear.value > 0.01) {
      // the smear outlives the blow by a few frames: what is stiff must not stay behind meanwhile
      S.update();
      this.kit.stiff(T.image.data, S);
      T.needsUpdate = true;
    }
    if (held) {
      this.look.smear.value *= 0.5;
      return;
    }
    S.update();
    const n = this.past.length >= 2 ? this.past.shift() : new Float32Array(S.boneMatrices.length);
    n.set(S.boneMatrices);
    this.past.push(n);
    if (k > 0 && this.past.length >= 2) {
      T.image.data.set(this.past[0]);
      this.kit?.stiff(T.image.data, S);
      T.needsUpdate = true;
      this.look.smear.value = k;
    } else this.look.smear.value *= 0.4;
  }
  physics(wind = 0) {
    const m = this.model;
    m.updateWorldMatrix(true, true);
    const inv = _m1.copy(m.matrixWorld).invert(),
      hard = this.resetDyn > 0;
    if (hard) this.resetDyn--;
    for (const s of this.solid) {
      _m2.multiplyMatrices(inv, s.b.matrixWorld);
      s.a.copy(s.a0).applyMatrix4(_m2);
      s.d.copy(s.b0).applyMatrix4(_m2).sub(s.a);
    }
    for (const { L, s, key } of this.chains) {
      const rel = _m2.multiplyMatrices(inv, L[0].b.parent.matrixWorld);
      let P = _q1.setFromRotationMatrix(rel);
      const base = _v1.copy(L[0].b.position).applyMatrix4(rel),
        turn = this.heads?.[key]; // the side heads of the Mangas can look around
      if (turn) P.multiply(turn);
      for (const k of L) {
        const rest = _v2.copy(UP).applyQuaternion(_q2.copy(P).multiply(k.q0)).normalize(); // direction the bone wants
        if (hard) {
          k.tail.copy(rest).multiplyScalar(k.len).add(base).applyMatrix4(m.matrixWorld);
          k.prev.copy(k.tail);
        }
        const vx = (k.tail.x - k.prev.x) * (1 - s[1]),
          vy = (k.tail.y - k.prev.y) * (1 - s[1]),
          vz = (k.tail.z - k.prev.z) * (1 - s[1]);
        k.prev.copy(k.tail);
        k.tail.x += Math.max(-0.12, Math.min(0.12, vx)) + wind * s[2] * 0.0022;
        k.tail.y += vy - 0.0045 * s[2];
        k.tail.z += vz;
        const t = _v3.copy(k.tail).applyMatrix4(inv).sub(base).normalize().lerp(rest, s[0]).normalize();
        if (t.dot(rest) < 0.15) t.lerp(rest, 0.5).normalize();
        if (/^h[LR]$/.test(key)) while (t.dot(rest) < 0.95) t.lerp(rest, 0.4).normalize(); // the side heads of the Mangas have necks
        if (k.lim)
          for (let n = 0; n < 2; n++)
            for (let i = 0; i < k.lim.length; i++) {
              // the end of the link, and its middle
              for (const w of k.len > 0.09 ? [1, 0.55] : [1]) {
                _v4
                  .copy(t)
                  .multiplyScalar(k.len * w)
                  .add(base);
                const d = toBar(_v4, this.solid[i], _v5),
                  m = w < 1 ? Math.min(k.lim[i], this.solid[i].r + 0.012) : k.lim[i];
                if (d < m)
                  t.copy(_v4.addScaledVector(_v5, (m - d) / Math.max(d, 1e-4)))
                    .sub(base)
                    .normalize();
              }
            }
        const up = (0.014 - this.root.position.y - base.y) / k.len; // the lowest that this link may point: it lies down on the ground, it does not go in
        if (t.y < up) {
          const y = Math.min(0.96, Math.max(-1, up)),
            w = Math.hypot(t.x, t.z) || 1e-6,
            r = Math.sqrt(1 - y * y) / w;
          t.set(t.x * r, y, t.z * r);
        }
        const q = _q3.setFromUnitVectors(rest, t).multiply(_q2);
        k.b.quaternion.copy(_q4.copy(P).invert().multiply(q));
        if (turn) k.b.quaternion.premultiply(turn);
        P = _q1.copy(q);
        base.addScaledVector(t, k.len);
        k.tail.copy(base).applyMatrix4(m.matrixWorld);
      }
    }
    m.updateMatrixWorld(true);
    if (this.scab) {
      // the end of his great super: he kneels, and the sabre goes home (blender/moves.py, cine)
      const f = this.name === 'cine' && this.cur ? this.cur.time * 60 : 0;
      if (f > 90) this.scab.k = Math.min(1, (f - 90) / 6);
      else if (this.sheathing) this.scab.k = 0;
      this.sheathing = f > 90;
      this.scab.step();
    }
  }
  at(k, v = V()) {
    return this.pt[k].getWorldPosition(v);
  }
}
/** from the nearest place on a bar to the point p; how far that is */
const toBar = (p, s, out) => {
  out.copy(p).sub(s.a);
  const l = s.d.lengthSq(),
    t = l > 1e-9 ? Math.max(0, Math.min(1, out.dot(s.d) / l)) : 0;
  return out.addScaledVector(s.d, -t).length();
};
const _m1 = M4(),
  _m2 = M4(),
  _v1 = V(),
  _v2 = V(),
  _v3 = V(),
  _v4 = V(),
  _v5 = V(),
  _q1 = Q(),
  _q2 = Q(),
  _q3 = Q(),
  _q4 = Q();

const SHOTS = {
  shalav: [
    [0, 0.9, 1.0, 4.4, 0.55, 1.0],
    [14, 1.5, 0.6, 4.6, 0.5, 1.25],
    [40, 0.5, 1.35, 4.0, 0.5, 1.4], // who has which end?
    [74, -0.7, 1.15, 4.2, 0.45, 1.35],
    [106, 0.6, 0.9, 5.2, 0.5, 0.95],
    [122, 0.3, 1.0, 4.4, 0.35, 1.0],
    [154, 1.5, 0.6, 5.8, 0.9, 0.85],
    [178, 1.3, 1.0, 6.4, 1.1, 0.9],
  ],
  khuder: [
    [0, 0.9, 1.1, 3.2, 0.45, 1.1],
    [18, 1.9, 0.5, 3.4, 0.05, 1.75],
    [68, -1.6, 0.35, 3.0, 0.2, 2.0],
    [96, 0.4, 2.5, 5.2, 0.5, 1.6],
    [117, 3.0, 0.7, 3.6, 0.8, 0.7],
    [142, 1.7, 0.8, 3.5, 0.7, 1.15],
  ],
  nomin: [
    [0, 0.4, 1.0, 3.2, 0.5, 1.3],
    [16, -1.3, 0.6, 3.0, 0.8, 2.1],
    [40, 2.6, 2.2, 6.2, 1.0, 2.35],
    [76, 1.35, 1.35, 1.9, -0.05, 1.5],
    [92, 0.8, 1.9, 7.4, 1.1, 2.6],
    [132, 1.3, 1.2, 3.0, 0.15, 1.3],
  ],
  tomor: [
    [0, 1.2, 1.0, 4.4, 1.2, 1.1],
    [18, 3.6, 0.8, 2.2, 1.9, 0.85],
    [44, 1.5, 1.2, 3.9, 1.3, 1.05],
    [80, 2.5, 1.15, 1.7, 2.12, 0.95],
    [103, 1.1, 0.9, 5.0, 1.0, 1.0],
    [140, 3.6, 0.8, 3.2, 1.9, 1.0],
  ],
  tselmeg: [
    [0, 1.0, 1.1, 3.6, 0.6, 1.2],
    [18, 1.6, 1.3, 2.4, 0.4, 1.3],
    [38, -1.0, 0.8, 3.0, 0.7, 1.5],
    [56, 0.6, 1.0, 6.4, 0.5, 1.3],
    [100, 1.7, 0.5, 2.8, 0.1, 1.7],
    [124, 0.7, 1.4, 6.8, 0.7, 1.7],
  ],
  salkhi: [
    [0, 1.6, 1.1, 4.0, 0.7, 1.2],
    [26, 2.7, 0.6, 3.6, 1.2, 1.3],
    [40, -0.6, 0.8, 4.2, 1.1, 1.1],
    [52, 1.8, 0.6, 6.8, 1.6, 2.0],
    [88, 1.4, 0.8, 6.6, 1.7, 1.2],
    [126, 4.6, 0.7, 4.2, 2.6, 1.0],
    [158, 3.6, 1.0, 4.4, 2.3, 1.1],
  ],
  suren: [
    [0, 1.2, 1.1, 4.6, 1.15, 1.15],
    [16, 2.7, 0.8, 3.4, 1.0, 1.1],
    [38, 0.6, 0.5, 3.7, 0.8, 0.75],
    [54, 0.9, 0.9, 4.4, 0.9, 0.95],
    [84, -0.7, 0.35, 7.0, 0.7, 2.05], // all of it, and it is as tall as the eight behind her
    [117, 1.0, 0.9, 7.4, 1.0, 1.75],
    [152, 2.4, 0.9, 5.6, 1.2, 1.2],
    [178, 1.0, 1.25, 3.4, 0.25, 1.4],
  ],
  // close to the two of them, for longer than is comfortable; then far back, because that is where the ground is
  erkhem: [
    [0, 1.0, 1.1, 4.0, 0.5, 1.1],
    [14, 1.7, 1.25, 2.5, 0.42, 1.28],
    [38, -0.7, 1.0, 3.0, 0.4, 1.15],
    [62, 1.1, 1.1, 3.6, 0.55, 1.15],
    [80, -0.9, 0.4, 4.4, 0.25, 1.65],
    [104, 1.0, 0.75, 5.6, 0.6, 1.1],
    [116, 2.3, 0.7, 4.2, 0.75, 0.75],
    [134, 0.5, 1.2, 3.3, 0.25, 1.35],
  ],
  // from the side, then back: the wall behind them is the picture
  dolgor: [
    [0, 0.9, 1.1, 3.4, 0.6, 1.0],
    [28, 0.35, 1.2, 2.5, 0.1, 1.15],
    [48, 0.7, 1.15, 6.0, 0.7, 1.45],
    [158, 0.6, 1.1, 2.7, 0.55, 1.0],
    [190, 1.1, 0.95, 2.9, 1.0, 0.95],
  ],
  // his face, then the hole, close; then far away, because something is standing behind him
  zairan: [
    [0, 1.0, 1.2, 3.8, 0.55, 1.2],
    [18, 0.25, 1.62, 1.75, 0.12, 1.55],
    [68, 0.9, 0.95, 5.2, 0.6, 1.35],
    [90, 0.5, 0.75, 7.6, 0.55, 2.0],
    [148, 1.5, 0.5, 5.4, 0.9, 1.5],
    [166, 1.9, 0.9, 4.0, 0.9, 0.75],
    [190, 0.5, 1.35, 3.2, 0.15, 1.4],
  ],
  mangas: [
    [0, 1.4, 1.2, 4.0, 0.6, 1.4],
    [18, 2.8, 0.7, 2.8, 0.9, 1.6],
    [54, 0.5, 1.75, 2.5, 0.75, 1.75],
    [90, -1.2, 1.2, 3.4, 0.9, 1.7],
    [126, 1.2, 1.1, 6.0, 1.2, 1.3],
  ],
};
export class View {
  constructor(canvas) {
    this.low = matchMedia('(pointer:coarse)').matches || innerWidth < 800;
    this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.r.shadowMap.enabled = true;
    this.r.shadowMap.type = THREE.PCFShadowMap;
    this.scene = new THREE.Scene();
    this.cam = new THREE.PerspectiveCamera(30, 1, 0.1, 400);
    this.assets = {};
    this.actors = [];
    this.shake = 0;
    this.pv = new Map();
    this.camP = V().set(0, 1.4, 8);
    this.camT = V().set(0, 1, 0);
    this.mode = 'title';
    this.t = 0;
    this.zoom = 0;
    this.quality = this.low ? 1 : 2;
    this.slow = [];
    this.calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
    this.amp = this.calm ? 0 : 1; // how much of the shake and the flashes the player wants (js/settings.js)
    this.dim = new THREE.Mesh(
      new THREE.PlaneGeometry(60, 40),
      new THREE.MeshBasicMaterial({ color: '#0a0716', transparent: true, opacity: 0, depthWrite: false, fog: false }),
    );
    this.dim.position.z = -1.6;
    this.dim.renderOrder = 5;
    this.scene.add(this.dim);
    this.burst = new THREE.Mesh(
      new THREE.PlaneGeometry(16, 16),
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { a: { value: 0 }, t: { value: 0 }, c: { value: new THREE.Color('#fff') } },
        vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:
          'varying vec2 u;uniform float a,t;uniform vec3 c;float h(float n){return fract(sin(n)*43758.5);}void main(){float r=length(u),g=atan(u.y,u.x)*14.;float i=floor(g+t*3.),k=h(i);float l=smoothstep(.5,.0,abs(fract(g+t*3.)-.5))*step(.45,k)*smoothstep(.12+k*.2,.5,r)*smoothstep(1.,.7,r);gl_FragColor=vec4(c,(l*.55+exp(-r*4.)*.5)*a);\n#include <colorspace_fragment>\n}',
      }),
    );
    this.burst.position.z = -1.4;
    this.burst.renderOrder = 6;
    this.scene.add(this.burst);
    addEventListener('resize', () => this.size());
    this.size();
  }
  /** What the home page shows comes first, and with it the game can be seen. Everybody else is fetched behind it: `full` says that they are all
   *  here, `rest` waits for it, and `far` is how far it has come. No other screen may open before that (`later` in js/main.js). */
  async load(onProgress, me = 'suren') {
    const near = [me, ...(me === 'salkhi' ? ['boy'] : []), 'props', 'people'],
      others = [...ORDER, ...(ORDER.includes('shalav') ? ['lags', 'zalt'] : []), 'dolgor', 'boy', 'khaan'].filter((n) => !near.includes(n)),
      size = { zairan: 8, suren: 6.6, erkhem: 6, mangas: 5, salkhi: 4.6, tselmeg: 4.5, boy: 2.1, props: 1.7, people: 3 }, // megabytes, about
      sum = (l) => l.reduce((a, n) => a + (size[n] || 3.8) * 1e6, 0),
      got = {},
      far = (l) => Math.min(0.97, l.reduce((a, n) => a + (got[n] || 0), 0) / sum(l));
    const L = new GLTFLoader();
    this.frames = await (await fetch('assets/frames.json')).json();
    const tl = new THREE.TextureLoader();
    this.faces = {};
    for (const c of [...ORDER, 'dolgor', 'boy', 'khaan'])
      if (!/^(salkhi|shalav)$/.test(c))
        for (const e of ['blink', 'talk', 'shout', 'pain'])
          tl.load(
            `assets/faces/${c}_${e}.webp`,
            (t) => {
              t.flipY = false;
              t.colorSpace = THREE.SRGBColorSpace;
              t.wrapS = t.wrapT = THREE.RepeatWrapping;
              t.anisotropy = 8;
              this.faces[c + '_' + e] = t;
            },
            undefined,
            () => {},
          );
    const fetched = async (n, tell) => {
        const res = await fetch(`assets/${n}.json`);
        if (!res.ok) throw new Error(n + ' ' + res.status);
        const rd = res.body.getReader(),
          parts = [];
        got[n] = 0;
        for (;;) {
          const { done, value } = await rd.read();
          if (done) break;
          parts.push(value);
          got[n] += value.length;
          tell();
        }
        return new Blob(parts);
      },
      made = async (n, blob) => {
        const { glb } = JSON.parse(await blob.text());
        this.assets[n] = await L.parseAsync(unpack(glb), 'assets/');
      };
    await Promise.all(near.map(async (n) => made(n, await fetched(n, () => onProgress(far(near))))));
    this.props = {};
    for (const o of [...this.assets.props.scene.children]) this.props[o.name] = o;
    this.folk = new People(this.assets.people.scene);
    this.stage = new Stage(this.scene, this.props, this.low);
    this.stage.folk = this.folk;
    this.fx = new FX(this.scene, this.low);
    this.brute = new Brute(this);
    this.aura = new Presence(this);
    onProgress(1);
    // three at a time over the line; one after another through the machine, with a breath in between, so that the home page does not stutter
    const queue = [...others],
      again = (n) => fetched(n, tell).catch(() => new Promise((r) => setTimeout(r, 1500)).then(() => fetched(n, tell))),
      tell = () => {
        this.far = far(others);
        this.onFar?.(this.far);
      };
    let line = Promise.resolve();
    this.far = 0;
    const lane = async () => {
      for (let n; (n = queue.shift());) {
        const who = n,
          b = await again(who);
        line = line.then(async () => {
          await new Promise((r) => setTimeout(r, 60));
          await made(who, b);
          prepare({ [who]: this.assets[who] });
        });
      }
    };
    this.rest = Promise.all([lane(), lane(), lane()])
      .then(() => line)
      .then(() => {
        this.full = true;
        this.onFar?.(1);
      });
    this.rest.catch(() => {}); // whoever waits for it hears of it
    if (window.TT_ALL) await this.rest; // the tests go straight into a fight
  }
  size() {
    const w = innerWidth,
      h = innerHeight,
      pr = Math.min(devicePixelRatio, [1, 1.35, 1.75][this.quality]);
    this.r.setPixelRatio(pr);
    this.r.setSize(w, h, false);
    this.cam.aspect = w / h;
    this.cam.updateProjectionMatrix();
    if (this.quality === 2) {
      if (!this.comp) {
        const rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 4 });
        this.comp = new EffectComposer(this.r, rt);
        this.comp.addPass(new RenderPass(this.scene, this.cam));
        this.bloom = new UnrealBloomPass(new THREE.Vector2(w / 2, h / 2), 0.26, 0.5, 0.95);
        this.comp.addPass(this.bloom);
        this.comp.addPass(new OutputPass());
      }
      this.comp.setPixelRatio(pr);
      this.comp.setSize(w, h);
    }
  }
  make(id, tint) {
    return new Actor(this, id, tint);
  }
  setActors(list) {
    this.actors.forEach((a) => a.dispose());
    this.came = false;
    this.actors = list.map((q) => q && new Actor(this, q.id, q.tint)).filter(Boolean);
    for (const a of this.actors) if (a.c.hp && !a.c.stand) a.wear = new Wear(a); // what a fight does to their clothes
    this.fan?.dispose();
    this.fallen?.dispose();
    this.fan = this.fallen = null;
    const gran = this.actors.findIndex((a) => a.c.stand); // js/dolgor.js dresses her for a fight
    this.kit = gran < 0 ? null : new Granny(this.actors[gran], this.actors[1 - gran]);
    this.clearProj();
    for (const a of this.actors)
      if (a.id === 'salkhi') {
        a.boy = new Actor(this, 'boy');
        a.boyS = 'ride';
      }
  }
  /** Temüülen: rides Salkhi in, falls off when the round begins, then watches from the grass */
  rider(a, F, p) {
    const b = a.boy;
    if (!b) return;
    b.tt = (b.tt || 0) + 1;
    const face = a.face,
      s = this.speaker,
      talk = s?.who === 'boy' && (this.actors.indexOf(a) === (s.side ?? 0) || this.actors.length < 2) ? (this.mouth?.() ?? 0) : 0;
    let expr = talk > 0.62 ? 'shout' : talk > 0.14 ? 'talk' : b.blink() ? 'blink' : null;
    const intro = F && F.phase === 'intro' && F.round === 1 && !this.came,
      sad = a.at('saddle', _v3);
    if (F && !intro && a.boyS === 'ride') a.boyS = 'spot';
    if (a.boyS === 'ride' && !(intro && F.pt >= 45)) {
      b.play('ride', b.tt, 6);
      b.place(sad.x - face * 0.02, sad.y - 0.7, face, sad.z);
      b.pivot.rotation.y = a.pivot.rotation.y;
      if (intro && F.pt > 30) expr = 'shout';
    } else if (intro) {
      if (F.pt === 45 || a.boyS === 'ride') {
        a.boyS = 'fall';
        b.f0 = F.pt;
        b.from = [sad.x, sad.y - 0.7, sad.z];
      }
      const t = Math.min(1, (F.pt - b.f0) / 30),
        e = b.from,
        X = p.x - face * 1.75;
      b.play('fall', 8 + (F.pt - b.f0), 3);
      b.place(e[0] + (X - e[0]) * t, Math.max(0, e[1] * (1 - t) + Math.sin(t * Math.PI) * 1.05), face, e[2] + (-0.95 - e[2]) * t);
      expr = t < 1 ? 'shout' : F.pt < 95 ? 'pain' : null;
      if (t >= 1 && !b.hitG) {
        b.hitG = 1;
        this.fx.puff(X, 0, 9, 0.045);
        this.onBoy?.('land');
      }
      b.spot = [X, -0.95];
    } else if (a.boyS !== 'ride') {
      // sits a moment, then runs to a good place and shouts advice
      b.spot ??= [p ? p.x - face * 1.75 : 0, -1.7];
      b.up = (b.up || 0) + 1;
      const goal = [-(p?.idx ? -1 : 1) * 3.0, -1.75],
        dx = goal[0] - b.spot[0],
        dz = goal[1] - b.spot[1],
        d = Math.hypot(dx, dz),
        joy = p && (p.combo > 1 || p.state === 'win' || p.state === 'cine');
      if (joy) b.joy = 70;
      b.joy = (b.joy || 0) - 1;
      if (b.up < 100 && a.boyS === 'fall') b.play('sit', b.tt, 10);
      else if (d > 0.06) {
        b.spot[0] += (dx / d) * Math.min(d, 0.045);
        b.spot[1] += (dz / d) * Math.min(d, 0.045);
        b.play('walkF', b.tt, 5);
      } else b.play(b.joy > 0 ? 'cheer' : 'idle', b.tt, 8);
      if (b.joy > 0) expr = 'shout';
      if (p && /^(hit|launch|ground)$/.test(p.state)) expr = 'pain';
      b.place(b.spot[0], 0, d > 0.06 ? Math.sign(dx) || 1 : -Math.sign(b.spot[0]) || 1, b.spot[1]);
    }
    b.root.visible = a.root.visible;
    b.physics(0.5);
    b.express(expr);
    b.look.smear.value = 0;
    b.trail.update();
  }
  /** both have shown themselves already (js/aura.js): they stand there, and the boy is in the grass */
  entered() {
    this.came = true;
    this.actors.forEach((a, i) => {
      if (!a.boy) return;
      a.boyS = 'spot';
      a.boy.spot = [i ? 3.0 : -3.0, -1.75];
      a.boy.up = 100;
    });
  }
  /** the boy at every fight, if the player let him come along */
  cheerer(on) {
    if (on && !this.actors.some((a) => a.boy)) {
      this.fan = new Actor(this, 'boy');
      this.fan.tt = 0;
    }
  }
  clearProj(ground) {
    ground ? this.brute.settle() : this.brute?.clear();
    this.aura?.clear();
    (this.guests || []).forEach((w) => w.g.removeFromParent());
    this.guests = [];
    this.falconPass?.g.removeFromParent();
    this.falconPass = null;
    for (const o of this.pv.values()) o.removeFromParent();
    this.pv.clear();
  }
  portraits(size = 256) {
    // head shots for HUD and select screen
    const out = {},
      rt = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    rt.setSize(size, size);
    const s = new THREE.Scene();
    s.add(new THREE.HemisphereLight('#fff4e2', '#6a5a90', 1.6));
    const k = new THREE.DirectionalLight('#fff0d8', 2.6);
    k.position.set(2, 3, 5);
    s.add(k);
    for (const id of [...ORDER, 'dolgor']) {
      if (id === 'salkhi') {
        const m = clone(this.assets.salkhi.scene);
        toonify(m, 0.005);
        m.rotation.y = -0.95;
        s.add(m);
        m.updateMatrixWorld(true);
        const h = m.getObjectByName('head').getWorldPosition(V()),
          j = m.getObjectByName('jaw').getWorldPosition(V()),
          c = new THREE.PerspectiveCamera(20, 1, 0.1, 20),
          x = (h.x + j.x) / 2 + 0.1,
          y = h.y - 0.06;
        c.position.set(x, y + 0.05, h.z + 3.1);
        c.lookAt(x, y, h.z);
        rt.render(s, c);
        out[id] = rt.domElement.toDataURL('image/webp', 0.9);
        s.remove(m);
        continue;
      }
      const m = clone(this.assets[id].scene);
      toonify(m, 0.004);
      m.rotation.y = -0.45;
      s.add(m);
      m.updateMatrixWorld(true);
      const h = m.getObjectByName('head').getWorldPosition(V()),
        z = id === 'mangas' ? 0.66 : id === 'tselmeg' ? 0.5 : id === 'dolgor' ? 0.31 : 0.4;
      const c = new THREE.PerspectiveCamera(20, 1, 0.1, 20),
        up = id === 'tselmeg' ? 0.2 : id === 'tomor' ? 0.16 : id === 'mangas' ? 0.16 : id === 'dolgor' ? 0.08 : 0.12;
      c.position.set(h.x, h.y + up + 0.02, h.z + (z / Math.tan(0.1745)) * 0.72);
      c.lookAt(h.x, h.y + up, h.z);
      rt.render(s, c);
      out[id] = rt.domElement.toDataURL('image/webp', 0.9);
      s.remove(m);
    }
    rt.dispose();
    rt.forceContextLoss();
    return out;
  }

  // ---- fight → picture
  events(F, hud) {
    const fx = this.fx,
      st = this.stage;
    for (const e of F.events) {
      this.kit?.event(e);
      for (const a of this.actors) a.kit?.event(e);
      this.brute.event(e, F);
      this.aura.event(e);
      switch (e.type) {
        case 'block':
          fx.block(e.x, e.y, e.dir);
          break;
        case 'clash':
          fx.hit(e.x, e.y, 1, 'gold', 1, 1);
          break;
        case 'tech':
          fx.block(e.x, e.y, 1);
          break;
        case 'quake':
          fx.quake(e.x, e.big);
          this.shake = Math.max(this.shake, e.big ? 0.2 : 0.1);
          break;
        case 'slam':
          fx.quake(e.x, e.big);
          if (e.p?.id !== 'tomor' && e.o?.hp > 0) fx.hit(e.x, 0.3, 1, 'dust', 1, 0);
          this.shake = e.big ? 0.22 : 0.12;
          st.cheer = 1.5;
          break;
        case 'fall':
          fx.puff(e.x, 0, e.big ? 14 : 8, 0.05);
          this.shake = Math.max(this.shake, 0.03);
          break;
        case 'land':
          fx.puff(e.p.x, 0, 4, 0.025, 0.12);
          this.actors[e.p.idx].sq = 0.07;
          break;
        case 'jump':
          fx.puff(e.p.x, 0, 4, 0.025, 0.12);
          this.actors[e.p.idx].sq = -0.06;
          break;
        case 'dash':
          fx.puff(e.p.x - e.p.face * 0.2, 0, 5, 0.03, 0.14);
          break;
        case 'wind': {
          const p = e.p,
            c = [0.62, 0.9, 1];
          for (let i = 0; i < 12; i++) fx.aura(p.x, p.y, c);
          for (let i = 0; i < 9; i++)
            fx.add.emit({
              x: p.x - p.face * (0.2 + i * 0.12),
              y: p.y + 0.3 + Math.random() * 1.3,
              z: 0.25,
              k: 1,
              vx: p.face * (0.14 + Math.random() * 0.1),
              vy: 0,
              s: 0.05,
              st: 160,
              drag: 0.96,
              life: 16,
              r: 0.75,
              gc: 0.95,
              b: 1,
              a: 0.8,
            });
          fx.add.emit({ x: p.x, y: p.y + 1, z: 0.2, k: 2, s: 0.2, gs: 0.055, life: 12, r: 0.6, gc: 0.9, b: 1, a: 0.7 });
          this.guest('mount', p.x - p.face * 1.9, -0.7, p.face * 0.3, 26, '#c8f0ff');
          break;
        }
        case 'gust':
          for (let i = 0; i < 3; i++)
            fx.add.emit({ x: e.x, y: e.y, z: 0.3, k: 2, s: 0.15 + i * 0.1, gs: 0.08, life: 14, r: 0.7, gc: 0.95, b: 1, a: 0.7 });
          fx.puff(e.x, 0, 12, 0.09, 0.2);
          this.shake = Math.max(this.shake, 0.06);
          break;
        case 'strand': {
          const a = this.actors[e.p.idx];
          if (!a || !e.from) break;
          const o = this.actors[e.from.idx].root.position,
            q = a.root.position;
          for (let i = 0; i < 7; i++) {
            const n = 20 + i * 2;
            fx.add.emit({
              x: o.x,
              y: o.y + 1.5,
              z: 0.3,
              k: 1,
              vx: (q.x - o.x) / n,
              vy: (q.y + 1.6 - o.y - 1.5) / n + 0.012 * (3 - i),
              g: 0,
              drag: 1,
              s: 0.05,
              st: 90,
              life: n,
              r: 1,
              gc: 1,
              b: 0.92,
              a: 0.9,
            });
          }
          break;
        }
        case 'vanish':
          for (let i = 0; i < 16; i++) fx.aura(e.x, 0.1, [0.45, 0.6, 1]);
          fx.add.emit({ x: e.x, y: 1, z: 0.2, k: 2, s: 0.2, gs: 0.04, life: 12, r: 0.5, gc: 0.8, b: 1, a: 0.7 });
          break;
        case 'drum':
          fx.add.emit({ x: e.x, y: e.y, z: 0.3, k: 2, s: 0.12, gs: 0.035, life: 16, r: 0.5, gc: 0.9, b: 1 });
          fx.add.emit({ x: e.x, y: e.y, z: 0.3, k: 2, s: 0.08, gs: 0.022, life: 20, r: 0.7, gc: 0.6, b: 1 });
          break;
        case 'breath':
          for (const k of [0, 1]) {
            const p = this.actors[e.p.idx].at('mouth', _v1);
            fx.fire(p.x + e.p.face * (0.15 + k * 0.3), p.y - 0.12, 3, 0.16, e.p.face * (0.07 + Math.random() * 0.03));
          }
          st.flash.color.set('#ff8a3a');
          st.flash.intensity = 16;
          st.flash.position.set(e.p.x + e.p.face * 1.2, 1.2, 1.4);
          break;
        case 'ring':
          for (let i = -2; i <= 2; i++) if (i) fx.bolt(e.x + i * 0.55, 0.07);
          st.flash.color.set('#bfe8ff');
          st.flash.position.set(e.x, 1.6, 1.4);
          st.flash.intensity = 18;
          this.shake = 0.12;
          break;
        case 'roar':
          for (let i = 0; i < 4; i++)
            fx.add.emit({
              x: e.x + e.p.face * (0.6 + i * 0.35),
              y: 1.5,
              z: 0.2,
              k: 2,
              s: 0.25 + i * 0.1,
              gs: 0.06,
              life: 16,
              r: 1,
              gc: 0.5,
              b: 0.2,
              a: 0.7,
            });
          fx.puff(e.x + e.p.face * 0.8, 0, 16, 0.09, 0.24);
          this.shake = 0.2;
          break;
        case 'cine':
          this.cineShot = -1;
          this.shake = 0.1;
          break;
        case 'cineHit':
          fx.hit(e.x, e.y, e.dir, e.fx, 1, e.end);
          this.shake = Math.max(this.shake, e.end ? 0.24 : 0.07);
          {
            const a = this.actors[e.o.idx];
            a.flash = e.end ? 6 : 3;
            a.look.flashColor.value.set(e.fx === 'fire' ? '#ffb066' : e.fx === 'spirit' ? '#9fe6ff' : '#fff6e0');
          }
          if (e.end) {
            st.cheer = 3;
            if (e.p.id === 'tselmeg') {
              for (const d of [-0.35, 0, 0.3]) fx.bolt(e.x + d, 0.13);
              st.flash.color.set('#bfe8ff');
              st.flash.position.set(e.x, 2.2, 1.2);
              st.flash.intensity = 26;
            }
            if (e.p.id === 'nomin')
              for (let i = 0; i < 26; i++) {
                const t = i / 26,
                  s = this.actors[e.p.idx].at('handL', _v1);
                fx.add.emit({
                  x: s.x + (e.x - s.x) * t * 1.5,
                  y: s.y + (e.y - s.y) * t * 1.5,
                  z: 0.1,
                  k: 0,
                  s: 0.22,
                  gs: -0.008,
                  life: 16 + i * 0.4,
                  r: 1,
                  gc: 0.82,
                  b: 0.35,
                  a: 0.8,
                });
              }
          }
          break;
        case 'super':
          this.superT = this.superN = [0, 26, 46, 58][e.lv];
          this.superP = e.p.idx;
          this.burst.material.uniforms.c.value.set(e.p.c.color);
          break;
        case 'ko':
          st.cheer = 4;
          this.shake = 0.2;
          break;
        case 'shoot':
          this.spawn(e.q);
          break;
        case 'gone': {
          const o = this.pv.get(e.q.id);
          if (e.q.kind === 'wolf') {
            const w = this.brute.wraiths.of(e.q);
            if (w) this.brute.wraiths.linger(w);
          }
          if (o) {
            o.removeFromParent();
            this.pv.delete(e.q.id);
            if (e.q.kind === 'meteor') {
              fx.quake(e.q.x, 0);
              fx.fire(e.q.x, 0.3, 14, 0.6);
              this.shake = Math.max(this.shake, 0.07);
            }
          }
          break;
        }
      }
      hud?.(e);
    }
  }
  spawn(q) {
    if (this.kit?.spawn(q) || this.actors.some((a) => a.kit?.spawn(q))) return;
    const fx = this.fx,
      st = this.stage;
    if (q.kind === 'bolt') {
      fx.bolt(q.x, q.big ? 0.13 : 0.11);
      st.flash.color.set('#bfe8ff');
      st.flash.position.set(q.x, 2.2, 1.2);
      st.flash.intensity = q.big ? 13 : 18;
      this.shake = Math.max(this.shake, 0.1);
      return;
    }
    if (q.kind === 'wolf') {
      const a = this.actors[q.o.idx];
      this.brute.wraiths.add({ q, x: q.x, vx: q.vx, z: 0, y: q.y - 0.55, from: (q.id % 2 ? -1 : 1) * 1.5, home: () => a.root.position.x });
      return;
    }
    const g = new THREE.Group(),
      d = q.vx < 0 || (!q.vx && q.o.face < 0) ? -1 : 1;
    g.scale.x = d;
    let k = null;
    const add = (n, s = 1, spirit, col) => {
      const o = this.props[n].clone(true),
        m = toonify(o, 0.006 / s);
      o.rotation.y = Math.PI / 2;
      o.scale.setScalar(s);
      if (spirit) {
        m.spirit.value = 1;
        m.flashColor.value.set(col);
        m.materials.forEach((x) => {
          x.transparent = true;
        });
        m.ink.visible = false;
      } else
        o.traverse((x) => {
          if (x.isMesh) x.castShadow = !x.userData.ink;
        });
      g.add(o);
      return o;
    };
    if (q.kind === 'arrow') k = add('arrow', q.gold ? 1.15 : 1);
    else if (q.kind === 'rider') {
      k = add('horse', 1, 1, '#ffd98a');
      k.position.y = -0.95;
    } else if (q.kind === 'falcon') {
      for (const n of ['falcon_body', 'falcon_wingL', 'falcon_wingR']) add(n, 1.25);
    } else if (q.kind === 'herd') {
      k = add('mount', 0.95, 1, ['#ffd98a', '#c8f0ff', '#ffe9c4'][q.id % 3]);
      k.position.y = -0.85;
    } else if (q.kind === 'meteor') {
      const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.26, 0), new THREE.MeshBasicMaterial({ color: '#ffb35a' }));
      g.add(m);
    } else if (q.kind === 'mark') {
      const m = new THREE.Mesh(
        new THREE.RingGeometry(0.42, 0.5, 40).rotateX(-Math.PI / 2),
        new THREE.MeshBasicMaterial({ color: '#8fe0ff', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }),
      );
      m.position.y = 0.03;
      g.add(m);
      q.y = 0;
    }
    g.position.set(q.x, q.y, q.z || 0);
    this.scene.add(g);
    this.pv.set(q.id, g);
  }
  /** the fight turns her to the other side in one step; a horse sits back on her hocks and swings the forehand round */
  round(a, p) {
    if (p.face !== a.face && a.name && Math.abs(p.x - a.root.position.x) < 0.5) a.about = 0;
    if (!(a.about < a.fd.turn?.n) || !/^(idle|walkF|walkB|land|crouch)$/.test(p.state) || p.clip === 'blockC') return void (a.about = NaN);
    return ['turn', a.about++, a.about === 1 ? 1 : 7];
  }
  sync(F) {
    this.F = F;
    this.kit?.step(F);
    this.brute.step(F);
    this.aura.step(F);
    for (const p of F.p) {
      const a = this.actors[p.idx],
        bl =
          p.state === 'attack'
            ? a.id === 'salkhi' && /^(hk|s3)$/.test(a.name) // her tail is where her head should be
              ? 5
              : 2
            : p.state === 'hit' || p.state === 'guard'
              ? a.id === 'salkhi' && p.crumple // 300 kilos go down more slowly
                ? 6
                : 2
              : p.state === 'launch'
                ? 3
                : p.state === 'ground'
                  ? 3
                  : p.state === 'grab' || p.state === 'thrown' || p.state === 'cine'
                    ? 4
                    : p.state === 'dash' && a.id === 'salkhi' // she is off the ground in two frames
                      ? 3
                      : 7;
      if (
        /^(salkhi|dolgor|suren|erkhem|zairan|shalav)$/.test(p.id) &&
        F.phase === 'intro' &&
        F.round === 1 &&
        !this.came &&
        F.pt < a.fd.intro.n
      )
        a.play('intro', F.pt, 6);
      else {
        const own = this.brute.clip(p) || (a.id === 'salkhi' && this.round(a, p));
        a.play(own ? own[0] : this.pose ? this.pose(p) : p.clip, own ? own[1] : p.f, own?.[2] || bl);
      }
      this.brute.body(a, p); // bounce and skid
      if (p.spun || a.spin) {
        // thrown up by a punish: once round on the way
        a.spin = p.spun && this.amp ? 1 : 0;
        a.pivot.rotation.y = Math.PI / 2 + a.spin * 6.283 * (1 - (1 - Math.min(1, p.f / 30)) ** 2);
      }
      const sh = p.state === 'guard' ? 0.016 : a.shiver || 0,
        j =
          p.stop > 0 && !/^(idle|walk|cine|grab)/.test(p.state) && (p.state !== 'attack' || p.c.armour)
            ? sh * Math.min(1, p.stop / 9 + 0.25) * (p.stop % 2 ? 1 : -1) * (this.amp || 0.4)
            : 0;
      if (p.stop <= 0) a.shiver = 0;
      a.place(p.x + j + a.ox + (a.sx || 0) + (a.back || 0), p.y + a.oy, p.face, a.lz || 0); // js/apart.js
      a.root.visible = p.vis > 0;
      extras(a, a.name, p.f);
      a.physics(((this.stage.id === 'altai' ? -0.8 : 0.5) * this.stage.air + (a.gale || 0)) * (1 - (a.lee || 0)));
      a.flash = Math.max(0, (a.flash || 0) - 1);
      a.look.flash.value = a.flash > 0 ? Math.min(0.22, a.flash * 0.06) : a.hard || a.dusk || 0;
      {
        const f0 = p.move && p.fd[p.move],
          on = f0?.s !== undefined && p.f >= f0.s - 4 && p.f <= f0.s + f0.a + 2,
          hv = p.move && p.move !== 'lp' && p.move !== 'clp' && p.move !== 'lk',
          hurt = /^(hit|launch|thrown)$/.test(p.state) || (p.state === 'ground' && p.f < 40) || p.hp <= 0;
        if (hurt) a.hurtT = 8;
        else a.hurtT = (a.hurtT || 0) - 1;
        a.express(
          hurt || a.hurtT > 0
            ? this.yells?.(p)
              ? 'shout'
              : 'pain'
            : (p.state === 'cine' && p.stop <= 0 && (p.f < 24 || p.f % 60 < 26)) || (on && hv) || this.mood?.(p)
              ? 'shout'
              : a.blink()
                ? 'blink'
                : null,
        );
        a.smear(
          on
            ? hv
              ? 1.15
              : 0.8
            : p.state === 'launch' && p.f < 12
              ? 0.8
              : /^dash/.test(p.clip) || p.state === 'cine'
                ? 0.7
                : p.state === 'hit' && p.f < 6
                  ? 0.6
                  : 0,
          p.stop > 0,
        );
      }
      if (a.boy) this.rider(a, F, p);
      const fd = p.move && p.fd[p.move],
        live = fd && p.stop <= 0 && p.f >= fd.s - 3 && p.f <= fd.s + fd.a + 2,
        blade =
          (p.id === 'tomor' && /^(hp|chp|jp|s1|s2|s3|sup1|sup3)$/.test(p.move || '')) ||
          (p.id === 'suren' && /^(hp|hk|chp|chk|jp|s2|sup3)$/.test(p.move || '')),
        m = p.move && p.mv(p.move),
        strong = m && (m.heavy || blade);
      if (live && blade) {
        a.trail.push(a.at('blade0', _v1), a.at('blade1', _v2));
        if (!/^s/.test(p.move)) while (a.trail.pts.length > 5) a.trail.fade(); // his plain cuts leave next to nothing in the air
      } else if (p.id === 'dolgor') {
        // the strands draw their own lines
        if (live && /^(hk|chp)$/.test(p.move)) {
          a.at('tip', _v2);
          a.trail.push(a.at('handL', _v1), _v2);
        } else a.trail.fade();
      } else if ((live && strong && !/s1|s3|sup/.test(p.move)) || (live && p.id === 'mangas' && p.move === 's3')) {
        const k =
          a.kit?.lead?.(p.move) ||
          (p.id === 'salkhi' && { hk: 'footL', lk: 'handR', clk: 'handR', chk: 'handR', jk: 'handL' }[p.move]) ||
          (/k$/.test(p.move) || (p.id === 'nomin' && p.move === 's2')
            ? 'footR'
            : p.id !== 'khuder' && /^(nomin|tselmeg)$/.test(p.id) && p.move === 'hp'
              ? 'handL'
              : p.move === 's3' && p.f > 20 && p.id !== 'salkhi'
                ? 'handL'
                : p.id === 'salkhi' && p.move === 'hp'
                  ? 'mouth'
                  : 'handR');
        a.at(k, _v1);
        _v2.copy(_v1);
        _v1.y -= 0.07;
        _v2.y += 0.09;
        _v2.x += p.face * 0.04;
        a.trail.push(_v1, _v2);
      } else a.trail.fade();
      a.trail.update();
      if (/^sup1?$/.test(p.move || '') && p.f < 40 && p.stop <= 0 && F.t % 2 === 0) {
        const c = _c.set(p.c.color);
        this.fx.aura(p.x, p.y, [c.r + 0.3, c.g + 0.3, c.b + 0.3]);
      }
    }
    for (const a of this.actors) a.kit?.late?.(F); // hands that hold, once both of them stand where they should
    if (this.fan) {
      const b = this.fan,
        q = F.p[0],
        joy = q.combo > 2 || q.state === 'win' || q.state === 'cine';
      b.tt++;
      if (joy) b.joy = 60;
      b.joy = (b.joy || 0) - 1;
      b.play(b.joy > 0 ? 'cheer' : 'idle', b.tt, 8);
      b.place(-3.1, 0, 1, -1.8);
      b.physics(0.5);
      b.express(b.joy > 0 ? 'shout' : /^(hit|launch|ground)$/.test(q.state) ? 'pain' : b.blink() ? 'blink' : null);
      b.look.smear.value = 0;
    }
    for (const p of F.p) if (p.state === 'cine' && p.stop <= 0 && F.phase !== 'end') this.cineFX(p, F.other(p));
    this.runGuests();
    for (const q of F.proj) {
      if (q.kind === 'wolf') {
        this.wolfLight(q);
        continue;
      }
      const g = this.pv.get(q.id);
      if (!g) {
        if (q.kind === 'quake') {
          if (q.t % 3 === 0) this.fx.puff(q.x, 0, 4, 0.05, 0.2);
        }
        continue;
      }
      const t = q.t;
      g.position.set(q.x, q.y, q.z || 0);
      const d = g.scale.x;
      this.kit?.fly(q, g);
      if (q.kind === 'arrow') {
        g.rotation.z = 0;
        this.fx.add.emit({
          x: q.x - d * 0.3,
          y: q.y,
          z: 0,
          k: 1,
          vx: d * 0.02,
          s: 0.05,
          st: 60,
          life: 9,
          r: q.gold ? 1 : 0.7,
          gc: q.gold ? 0.8 : 0.9,
          b: q.gold ? 0.3 : 1,
          a: 0.8,
        });
      }
      if (q.kind === 'herd') {
        g.position.y = q.y + Math.abs(Math.sin((t + q.id * 3) * 0.3)) * 0.13;
        g.rotation.z = Math.sin((t + q.id * 3) * 0.3) * 0.09 * d;
        if (t % 3 === 0) this.fx.puff(q.x - d * 0.5, 0, 1, 0.04, 0.16);
        if (t % 2)
          this.fx.add.emit({
            x: q.x - d * 0.9,
            y: q.y + Math.random() * 0.8 - 0.4,
            z: q.z,
            s: 0.2,
            gs: -0.008,
            life: 14,
            r: 0.8,
            gc: 0.9,
            b: 1,
            a: 0.35,
          });
      }
      if (q.kind === 'rider') {
        g.position.y = q.y + Math.abs(Math.sin(t * 0.3)) * 0.14;
        g.rotation.z = Math.sin(t * 0.3) * 0.08 * d;
        if (t % 3 === 0) this.fx.puff(q.x - d * 0.5, 0, 2, 0.04, 0.18);
        this.fx.add.emit({
          x: q.x - d * 0.9,
          y: q.y + Math.random() * 0.9 - 0.4,
          z: q.z,
          s: 0.25,
          gs: -0.008,
          life: 16,
          r: 1,
          gc: 0.75,
          b: 0.3,
          a: 0.4,
        });
      }
      if (q.kind === 'falcon') {
        g.rotation.set(0.85, 0, Math.atan2(q.vy, Math.abs(q.vx)) * d * 0.8);
        const w = q.vy < 0 ? 0.25 : Math.sin(t * 0.6) * 0.6;
        for (const c of g.children) {
          if (c.name.endsWith('wingL')) c.rotation.set(0, Math.PI / 2, w, 'YXZ');
          if (c.name.endsWith('wingR')) c.rotation.set(0, Math.PI / 2, -w, 'YXZ');
        }
      }
      if (q.kind === 'meteor') {
        g.rotation.z += 0.2;
        g.rotation.x += 0.15;
        this.fx.fire(q.x, q.y + 0.1, 4, 0.3);
      }
      if (q.kind === 'mark') g.children[0].scale.setScalar(1.7 - t * 0.06);
    }
    if (this.stage.fires?.length && F.t % 2 === 0) this.burnFires();
    this.fx.update();
    if (F.p.length === 2) apart(F, this.actors);
  }
  /** where the wolf is, for whoever has to block it: eyes and a cold light on the line from the first step, before the body is all there */
  wolfLight(q) {
    const d = Math.sign(q.vx) || 1,
      A = this.fx.add;
    if (q.t % 2) A.put(0, q.x - d * 0.35, q.y + Math.random() * 0.4 - 0.2, 0, -d * 0.01, 0, 0, 0.2, 18, 0.35, 0.75, 1, 0.45).gs = -0.008;
    if (q.t % 3 === 0) A.put(0, q.x + d * 0.3, 0.12, 0.25, q.vx * 0.7, 0, 0, 0.34, 9, 0.3, 0.6, 1, 0.3);
    if (q.t < 9) {
      A.put(0, q.x + d * 0.42, q.y + 0.24, 0.3, q.vx, 0, 0, 0.1, 3, 0.8, 0.95, 1, 1);
      A.put(5, q.x + d * 0.42, q.y + 0.24, 0.3, q.vx, 0, 0, 0.26, 3, 0.5, 0.8, 1, 0.5);
    }
  }
  /** Training: what the rules see (js/body.js), each kind in its own colour (BOXC). A blow is drawn only on the frames on which it hits */
  boxes(F, on) {
    const list = [];
    if (on && F)
      for (const p of F.p) {
        const fd = p.move && p.fd[p.move],
          m = p.move && p.mv(p.move),
          live = fd && p.f >= fd.s && p.f < fd.s + fd.a;
        if (p.state !== 'ground' && p.vis > 0) list.push([p.x - p.c.w, p.x + p.c.w, p.y, p.y + p.c.h * 0.5, 'push']);
        for (const b of p.hurt() || []) list.push(b);
        if (live && (p.move === 'throw' || m.grab)) {
          const d = p.face * (p.move === 'throw' ? 0.62 + p.c.w : m.grab - 0.3); // as far as the near edge of somebody
          list.push([Math.min(p.x, p.x + d), Math.max(p.x, p.x + d), 0.7, 1.4, 'hit']);
        } else if (live) list.push(...hitBoxes(p));
      }
    if (on && F)
      for (const q of F.proj)
        if (!(q.delay > 0) && q.m?.dmg && q.t >= (q.from ?? 0) && q.t <= (q.to ?? 999))
          list.push([q.x - q.w, q.x + q.w, q.y - q.h, q.y + q.h, 'shot']);
    this.bx ??= [];
    while (this.bx.length < list.length) {
      const m = new THREE.Mesh(
          (this.bxG ??= new THREE.PlaneGeometry(1, 1)),
          new THREE.MeshBasicMaterial({ transparent: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false }),
        ),
        l = new THREE.LineSegments(
          (this.bxE ??= new THREE.EdgesGeometry(this.bxG)),
          new THREE.LineBasicMaterial({ transparent: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false }),
        );
      m.renderOrder = 20;
      l.renderOrder = 21;
      m.add(l);
      this.scene.add(m);
      this.bx.push(m);
    }
    this.bx.forEach((m, i) => {
      const b = list[i];
      m.visible = !!b;
      if (!b) return;
      const [col, fill] = BOXC[b[4]],
        l = m.children[0];
      m.position.set((b[0] + b[1]) / 2, (b[2] + b[3]) / 2, 0);
      m.scale.set(Math.max(0.01, b[1] - b[0]), Math.max(0.01, b[3] - b[2]), 1);
      m.material.color.set(col);
      m.material.opacity = fill;
      l.material.color.set(col);
      l.material.opacity = b[4] === 'push' ? 0.55 : 0.95;
    });
  }
  guest(name, x, z, vx, n, color) {
    if (name === 'wolf') return this.summon(x, z, vx, n);
    const g = new THREE.Group(),
      o = this.props[name].clone(true),
      m = toonify(o, 0.006);
    m.spirit.value = 1;
    m.flashColor.value.set(color);
    m.materials.forEach((q) => {
      q.transparent = true;
    });
    m.ink.visible = false;
    o.rotation.y = Math.PI / 2;
    g.add(o);
    g.scale.x = Math.sign(vx);
    o.position.y = -0.5;
    g.position.set(x, 0.5, z);
    this.scene.add(g);
    this.guests.push({ g, vx, n, t: 0 });
  }
  /** one of hers that is only there to be seen. Every other one has its head where it is not going */
  summon(x, z, vx, n, back) {
    const a = this.actors.find((q) => q.id === 'tselmeg');
    this.brute.wraiths.add({ x, z, vx, life: n, face: back ? -Math.sign(vx) : 0, from: 0, home: () => (a ? a.root.position.x : x - vx) });
  }
  runGuests() {
    this.brute.wraiths.step();
    this.guests = (this.guests || []).filter((w) => {
      w.t++;
      w.g.position.x += w.vx;
      w.g.position.y = 0.5 + Math.abs(Math.sin(w.t * 0.32)) * 0.14;
      if (w.t % 2)
        this.fx.add.emit({
          x: w.g.position.x - w.vx * 5,
          y: 0.5 + Math.random() * 0.4,
          z: w.g.position.z,
          s: 0.2,
          gs: -0.008,
          life: 18,
          r: 0.35,
          gc: 0.75,
          b: 1,
          a: 0.4,
        });
      if (w.t > w.n) {
        w.g.removeFromParent();
        return false;
      }
      return true;
    });
  }
  cineFX(p, o) {
    const f = p.f,
      fx = this.fx,
      A = this.actors[p.idx],
      d = p.face,
      st = this.stage,
      R = Math.random;
    if (p.id === 'khuder') {
      if (f > 18 && f < 68) {
        const a = f * 0.29;
        fx.add.emit({
          x: p.x + Math.cos(a) * 0.9,
          y: 1.9,
          z: Math.sin(a) * 0.9,
          k: 1,
          vx: -Math.sin(a) * 0.1,
          vz: Math.cos(a) * 0.1,
          s: 0.05,
          st: 40,
          life: 14,
          r: 1,
          gc: 0.85,
          b: 0.45,
        });
        if (f % 4 === 0) fx.puff(p.x, 0, 2, 0.06, 0.16);
      }
    }
    if (p.id === 'nomin') {
      if (f === 40 || f === 54 || f === 68) this.falconPass = { t: 0, s: f === 54 ? -1 : 1, x: o.x, y: o.y + 1.1, g: this.falconGuest() };
      if (f > 44 && f < 88) {
        const h = A.at('handL', _v1);
        fx.add.emit({
          x: h.x + (R() - 0.5) * 0.5,
          y: h.y + (R() - 0.5) * 0.5,
          z: 0.2,
          s: 0.06 + (f - 44) * 0.004,
          gs: -0.004,
          life: 12,
          r: 1,
          gc: 0.8,
          b: 0.3,
          a: 0.6,
        });
      }
    }
    if (p.id === 'tomor' && f >= 44 && f < 100 && (f - 44) % 6 === 0) {
      const a = R() * 3.14,
        c = Math.cos(a),
        s = Math.sin(a);
      this.slashes ??= [];
      fx.add.emit({
        x: o.x,
        y: o.y + 0.6 + R() * 0.8,
        z: 0.5,
        k: 1,
        vx: c * 0.02,
        vy: s * 0.02,
        s: 0.06,
        st: 700,
        drag: 1,
        life: 104 - f + 6,
        r: 0.85,
        gc: 0.95,
        b: 1,
      });
      this.shake = Math.max(this.shake, 0.03);
    }
    if (p.id === 'tselmeg') {
      if (f === 20 || f === 36 || f === 52) {
        const h = A.at('drum', _v1);
        for (const [s, g] of [
          [0.12, 0.05],
          [0.08, 0.03],
        ])
          fx.add.emit({ x: h.x, y: h.y, z: 0.3, k: 2, s, gs: g, life: 20, r: 0.5, gc: 0.85, b: 1 });
      }
      if (f === 58 || f === 72 || f === 86 || f === 98) {
        // four were called. They come from both sides, and one of them runs backwards
        const i = [58, 72, 86, 98].indexOf(f),
          s = i % 2 ? -1 : 1;
        this.summon(i % 2 ? o.x + d * 3.6 : p.cx - d * 4.2, [-0.7, 0.35, -0.3, -0.9][i], d * s * 0.16, 56, i === 2);
      }
      if (f > 70 && f < 130) fx.aura(o.x, o.y + 0.2, [0.45, 0.8, 1]);
    }
    if (p.id === 'salkhi') {
      if (f > 86 && f < 126 && f % 3 === 0) {
        fx.puff(p.x - d * 0.5, 0, 3, 0.06, 0.2);
        this.shake = Math.max(this.shake, 0.03);
      }
      if (f === 92 || f === 104 || f === 114)
        this.guest('mount', p.x - d * 3.2, [-0.9, 0.9, -1.4][[92, 104, 114].indexOf(f)], d * 0.22, 40, '#ffd98a');
      if (f === 43)
        for (let i = 0; i < 16; i++)
          fx.add.emit({
            x: o.x,
            y: 1.1,
            z: 0.3,
            k: 1,
            vx: d * Math.random() * 0.16,
            vy: 0.06 + Math.random() * 0.16,
            s: 0.06,
            st: 40,
            life: 24,
            r: 1,
            gc: 0.85,
            b: 0.5,
          });
    }
    if (p.id === 'mangas' && f > 52 && f < 122) {
      const m = A.at('mouth', _v1);
      for (let i = 0; i < 2; i++) {
        const x = o.x + (R() - 0.5) * 0.3,
          y = o.y + 0.9 + (R() - 0.5) * 0.7,
          n = 16;
        fx.add.emit({
          x,
          y,
          z: 0.25,
          vx: (m.x - x) / n,
          vy: (m.y - y) / n,
          vz: 0,
          s: 0.13,
          gs: -0.004,
          life: n,
          r: 0.45,
          gc: 0.8,
          b: 1,
          a: 0.8,
        });
      }
      if (f % 12 === 2) fx.add.emit({ x: m.x, y: m.y, z: 0.3, k: 2, s: 0.5, gs: -0.026, life: 16, r: 0.5, gc: 0.8, b: 1, a: 0.7 });
    }
    if (this.falconPass) {
      const q = this.falconPass,
        t = ++q.t / 26;
      q.g.position.set(q.x + q.s * d * (t - 0.5) * 7, q.y + (t - 0.5) ** 2 * 7, 0.25);
      q.g.scale.x = q.s * d;
      if (t >= 1) {
        q.g.removeFromParent();
        this.falconPass = null;
      }
    }
  }
  falconGuest() {
    const g = new THREE.Group();
    for (const n of ['falcon_body', 'falcon_wingL', 'falcon_wingR']) {
      const o = this.props[n].clone(true);
      toonify(o, 0.006);
      o.rotation.set(0, Math.PI / 2, n.endsWith('L') ? 0.25 : n.endsWith('R') ? -0.25 : 0, 'YXZ');
      o.scale.setScalar(1.25);
      g.add(o);
    }
    g.rotation.x = 0.85;
    this.scene.add(g);
    return g;
  }
  burnFires() {
    if (this.stage.cold || this.aura.big) return;
    for (const [x, z] of this.stage.fires) {
      const h = Math.random();
      this.fx.add.emit({
        x: x + (Math.random() - 0.5) * 0.35,
        y: 0.1,
        z,
        vy: 0.02 + Math.random() * 0.025,
        s: 0.3,
        gs: -0.006,
        life: 30,
        r: 1,
        gc: 0.35 + h * 0.4,
        b: 0.1,
        a: 0.5,
      });
      if (h < 0.12) this.fx.add.emit({ x, y: 0.4, z, k: 1, vy: 0.05, vx: 0.01, s: 0.02, st: 20, life: 50, r: 1, gc: 0.7, b: 0.3 });
    }
  }
  // ---- camera
  /** the picture goes dark behind the fighters for a moment (js/callout.js) */
  inkAt(x, y, k) {
    this.inkK = k;
    this.burst.material.uniforms.c.value.set('#ff6a3a');
    this.burst.position.set(x, y, -1.4);
  }
  camera(dt) {
    const asp = this.cam.aspect,
      P = _v1.copy(this.camP),
      T = _v2.copy(this.camT); // with nothing to aim at, stay where we are
    let k = 0.12,
      dim = 0,
      br = 0,
      fov = 30;
    const F = this.F;
    this.t += dt;
    const need = (half) => half / (Math.tan((fov * Math.PI) / 360) * asp);
    if (this.mode === 'fight' && F) {
      const [a, b] = F.p,
        mid = (a.x + b.x) / 2,
        d = Math.abs(a.x - b.x),
        pole = asp > 1.2 && F.p.filter((p) => p.id === 'suren'), // four metres of banner: a little more room on the side of its butt
        z = Math.max(6.1, need(Math.max(d / 2 + (pole.length ? 1.45 : 1.15), asp < 1 ? 1.75 : pole.length ? 3.1 : 2.5))),
        edge = F.wall - 2,
        cx = Math.max(-edge, Math.min(edge, mid - (pole.length === 1 ? pole[0].face * 0.2 : 0))),
        hy = Math.max(a.y, b.y);
      const up = Math.max(0, hy - 0.35) + (b.c.h > 2 || a.c.h > 2 ? 0.14 : 0);
      P.set(cx, 1.32 + up * 0.4 + (z - 6) * 0.05, z + up * 0.7);
      T.set(cx, 1.08 + up * 0.42 + (asp < 1 ? 0.25 : 0), 0);
      const top = this.aloft(z, dt);
      P.y += 0.25 * top;
      P.z += 1.9 * top;
      T.y += 0.52 * top;
      const sky = F.p.find((p) => p.state === 'grab' && p.gm?.me);
      if (sky && sky.y + 0.8 > T.y) {
        // a hold high in the air: go up with them, and come down with them faster
        P.y = T.y = sky.y + 0.8;
        P.z += 0.35;
        k = sky.f > sky.gm.me.at(-2)[0] ? 0.3 : 0.18;
      }
      if (F.phase !== 'intro') this.matched = 0;
      if (F.phase === 'intro' && !this.matched) {
        const t = Math.min(1, F.pt / 90),
          e = 1 - (1 - t) ** 3;
        P.x += (1 - e) * 5;
        P.y += (1 - e) * 2.2;
        P.z += (1 - e) * 4;
        k = F.pt < 3 ? 1 : 0.3;
      }
      if (this.superT > 0) {
        this.superT--;
        const s = F.p[this.superP],
          t = this.superN - this.superT,
          big = s.c.h / 1.75;
        P.set(s.x + s.face * (1.7 - t * 0.012), s.y + 1.25 * big, 3.1 * big * Math.max(1, 0.8 / asp));
        T.set(s.x + s.face * 0.12, s.y + 1.32 * big, 0);
        k = t < 8 ? 0.38 : 0.2;
        dim = this.aura.big ? this.aura.dim : 0.82;
        br = this.aura.big ? 0 : 1;
        this.burst.position.set(s.x, s.y + 1.3 * big, -1.4);
      } else if (F.p.some((p) => /^sup/.test(p.move || '') && p.f < 90)) {
        dim = 0.42;
      }
      const cp = F.p.find((p) => p.state === 'cine');
      if (cp) {
        const S = SHOTS[cp.id];
        let i = 0;
        while (i < S.length - 1 && S[i + 1][0] <= cp.f) i++;
        const q = S[i],
          t = (cp.f - q[0]) * 0.0035,
          w = asp < 1 ? 1 / asp : 1;
        P.set(cp.cx + cp.face * (q[1] - (q[1] - q[4]) * t), q[2], q[3] * w * (1 - t * 0.5));
        T.set(cp.cx + cp.face * q[4], q[5], 0);
        if (this.kit?.lens(cp.f, P, T, asp)) i = 9;
        k = this.cineShot === i ? 0.5 : 1;
        this.cineShot = i;
        const play = cp.id === 'dolgor'; // she shows something on the wall: leave it in sight
        dim = play ? 0 : 0.5;
        br = play ? 0 : 0.55;
        this.burst.position.set(T.x, T.y, -1.4);
      }
    } else if (this.mode === 'title') {
      const t = this.t;
      if (asp > 1.1) {
        P.set(0.1 + Math.sin(t * 0.12) * 0.3, 1.12 + Math.sin(t * 0.17) * 0.06, Math.max(8.9, need(4.3)));
        T.set(0.1, 1.72, 0);
      } else {
        P.set(0.6 + Math.sin(t * 0.12) * 0.15, 1.0, need(2.25));
        T.set(0.6, 3.55, 0);
      }
      k = 0.06;
    } else if (this.mode === 'select') {
      const t = this.t;
      P.set(Math.sin(t * 0.2) * 0.12, 1.15, Math.max(6.8, need(asp < 1 ? 1.55 : 2.9)));
      T.set(0, asp < 1 ? 0.35 : 0.74, 0);
      k = 0.1;
    } else if (this.mode === 'vs') {
      P.set(0, 0.85, Math.max(5.2, need(asp < 1 ? 1.7 : 2.5)));
      T.set(0, asp < 1 ? 0.5 : 0.62, 0);
      k = 0.08;
    } else if (this.mode === 'story') {
      const t = this.t;
      P.set(Math.sin(t * 0.08) * 2.4, 1.7, 8.4);
      T.set(Math.sin(t * 0.08) * 1.2, 2.3, -4);
      k = 0.03;
    }
    if (this.inkK > 0) {
      if (this.mode !== 'fight' || (this.inkK -= dt * 1.5) <= 0) this.inkK = 0;
      dim = Math.max(dim, Math.min(0.72, this.inkK * 1.8));
      br = Math.max(br, this.amp * Math.min(0.24, this.inkK * 0.5));
    }
    const lens = this.mode === 'cut' && this.shot?.at ? this.shot : null; // a directed shot: js/cine.js moves the camera
    if (lens) {
      lens.at(P, T, dt, asp);
      k = 1;
    } else if (this.mode === 'cut' && this.shot) {
      const s = this.shot,
        t = Math.min(1, (s.t += dt) / s.dur),
        w = asp < 1 ? Math.min(1.9, 0.95 / asp) : asp < 1.4 ? 1.15 : 1;
      P.fromArray(s.p0).lerp(_v3.fromArray(s.p1), t);
      T.fromArray(s.t0).lerp(_v3.fromArray(s.t1), t);
      if (s.focus && asp < 1) {
        T.lerp(_v3.fromArray(s.focus), 1);
        P.sub(T);
        P.setLength(Math.max(P.length(), 2.7)).add(T);
      } else
        P.sub(T)
          .multiplyScalar(s.close ? Math.min(w, 1.35) : w)
          .add(T);
      if (s.shift && asp >= 1) {
        P.x += s.shift;
        T.x += s.shift;
      }
      k = 1;
    }
    const aim = this.aim?.(P, T, asp); // the end of a round and the results bring their own camera (js/outcome.js)
    if (aim) {
      k = aim.k;
      dim = aim.dim || 0;
      br = aim.br || 0;
    }
    if (this.cut) {
      k = 1;
      this.cut = false;
    }
    const kk = 1 - Math.pow(1 - k, dt * 60);
    this.camP.lerp(P, kk);
    this.camT.lerp(T, kk);
    if (!isFinite(this.camP.x + this.camP.y + this.camP.z + this.camT.x + this.camT.y + this.camT.z)) {
      this.camP.set(0, 1.4, 7);
      this.camT.set(0, 1.1, 0);
    }
    this.shake *= Math.pow(0.86, dt * 60);
    const s = this.shake * this.amp;
    this.cam.position.copy(this.camP);
    this.cam.position.x += (Math.random() - 0.5) * s;
    this.cam.position.y += (Math.random() - 0.5) * s;
    const mine = this.mode === 'fight' && this.brute;
    if (mine) mine.lens(this.cam, this.camT, dt);
    this.cam.lookAt(this.camT.x, this.camT.y, this.camT.z);
    if (mine?.roll) this.cam.rotateZ(mine.roll);
    if (aim?.roll) this.cam.rotateZ(aim.roll);
    if (lens?.roll) this.cam.rotateZ(lens.roll);
    this.setLens(lens?.fov || aim?.fov || 30, lens?.lift || 0);
    const D = this.dim.material;
    const white = this.mode === 'fight' && this.aura?.white; // Tselmeg's lightning
    D.color.set(white ? '#f1ecff' : (this.mode === 'fight' && this.aura?.tone) || '#0a0716');
    D.opacity = white ? 0.97 : D.opacity + (dim - D.opacity) * 0.25;
    this.dim.visible = D.opacity > 0.01;
    const B = this.burst.material.uniforms;
    B.a.value += (br - B.a.value) * 0.3;
    B.t.value = this.t * 6;
    this.burst.visible = B.a.value > 0.02;
  }
  /** how far the banner in Süren's hands stands out of the top of the picture, 0 to 1. It follows slowly: a quick blow hardly moves the camera */
  aloft(z, dt) {
    let top = 0;
    for (const a of this.actors)
      if (a.id === 'suren' && a.root.visible) {
        const h = a.at('blade1', _v3);
        top = Math.max(top, Math.min(1, (1.3 + ((h.y - a.root.position.y - 1.3) * z) / Math.max(3, z - h.z) - 2.75) / 1.1));
      }
    this.top ??= 0;
    this.top += (top - this.top) * (1 - Math.pow(top > this.top ? 0.93 : 0.955, dt * 60));
    return this.top;
  }
  /** focal length, and how far the picture is raised to clear the subtitles */
  setLens(fov, lift) {
    const c = this.cam;
    if (c.fov === fov && (this.lift || 0) === lift) return;
    c.fov = fov;
    this.lift = lift;
    if (lift) c.setViewOffset(c.aspect * 1000, 1000, 0, lift * 1000, c.aspect * 1000, 1000);
    else if (c.view) c.clearViewOffset();
    c.updateProjectionMatrix();
  }
  idleActors(dt) {
    dt *= this.rate ?? 1;
    for (const a of this.actors) {
      a.tt = (a.tt ?? 0) + dt * 60 * (a.rate ?? 1);
      if (a.to !== undefined) {
        const s = Math.sign(a.to - a.px),
          v = a.c.walk * 60 * dt;
        a.show = Math.abs(a.to - a.px) > v ? 'walkF' : 'idle';
        a.px = Math.abs(a.to - a.px) > v ? a.px + s * v : a.to;
      }
      const nm = a.show || 'idle',
        n = a.fd[nm].n;
      a.play(nm, LOOP[nm] || a.fd[nm].h ? a.tt : Math.min(a.tt, n - 1), 12);
      a.place(a.px, a.py || 0, a.pf, a.pz || 0);
      a.pivot.rotation.y = Math.PI / 2 - (a.turn || 0);
      extras(a, nm, a.tt);
      a.rig?.(a, dt);
      a.physics(a.wind ?? (a.id === 'khaan' ? 0 : (this.breeze ?? 0.9 * this.stage.air)));
      {
        const sp = this.speaker,
          me = sp && sp.who === a.id && (a.talks ?? (this.actors.length < 2 || this.actors.indexOf(a) === (sp.side ?? 0))),
          m = me ? (this.mouth?.() ?? 0) : 0;
        a.express(m > 0.62 ? 'shout' : m > 0.16 ? 'talk' : a.mood || (a.blink() ? 'blink' : null));
        a.look.smear.value = 0;
        if (a.boy) {
          a.boyS = a.boyS || 'ride';
          this.rider(a, null, null);
        }
      }
      a.trail.pts.length = 0;
      a.trail.update();
    }
    if (this.stage.fires?.length) this.burnFires();
    this.fx.update();
  }
  render(dt) {
    if (this.own) return this.own(dt); // a screen that draws its own picture: js/select.js
    const still = this.brute?.still; // a clean cut: for a moment not even the grass moves
    if (!still || this.brute.frozen) this.camera(dt);
    this.stage.update(still ? 0 : dt, this.camT.x);
    if (this.quality === 2 && this.comp) this.comp.render(dt);
    else this.r.render(this.scene, this.cam);
    this.brute?.drawn();
    this.pace(dt);
  }
  /** drop quality if the machine cannot keep up */
  pace(dt) {
    if (!this.locked && dt < 0.2) {
      this.slow.push(dt);
      if (this.slow.length > 100) {
        const m = [...this.slow].sort((a, b) => a - b)[50];
        this.slow.length = 0;
        if (m > 0.024 && this.quality > 0) {
          this.quality--;
          this.size();
        }
      }
    }
  }
}
const _c = new THREE.Color();
