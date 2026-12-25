// The end of a match. The winner makes one move, the move has an accent, and on the accent time stops: the picture becomes a poster
// (js/poster.js) that stays until somebody presses a button. Then the results slide in over the same poster (js/outcome.js).
// To give a fighter their own: a clip `vic` in blender/vic.py and one entry in VIC. Without an entry they get BASE and the clip `win`.
import * as THREE from 'three';
import { toonify } from './toon.js';
import { Poster, rng, brush, spatter, hammer, horns, cloud, trident, strands, grain, poly, fit, word } from './poster.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z),
  RAD = Math.PI / 180,
  clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)),
  ease = (t) => ((t = clamp(t)), t * t * (3 - 2 * t)),
  _a = V(),
  _b = V(),
  _c = V(),
  _d = V(),
  _m = new THREE.Matrix4(),
  _q = new THREE.Quaternion();

// ---------- who does what
/* at     the frame of the accent
   turn   where they face: 0 along the line of the fight, 90 straight at us
   foe    where the fallen one lies, seen from the winner: [x, z]
   shots  [first frame, camera, camera at the end of the shot, how]: T what it looks at, A and E angle from the side and from below,
          w h the metres that must fit, fov, roll, sx sy how far the figure stands off the middle (parts of the picture)
   beats  [frame, sound, loudness, effect]
   end    what is heard on the accent
   look   how the figure is printed, back and front: what is drawn behind and before it */
export const VIC = {
  tomor: {
    at: 148,
    turn: 52,
    foe: [-1.9, -1.5],
    shots: [
      [0, { T: [0.05, 0.86, 0], A: -18, E: -3, w: 1.9, h: 2.1, roll: 0 }, { A: -13, h: 1.95 }],
      [48, { T: [0.12, 1.12, 0], A: 24, E: 7, w: 1.05, h: 1.1 }, { T: [0.1, 1.08, 0], A: 15, h: 0.98 }],
      [104, { T: [0.02, 1.22, 0], A: 2, E: -7, w: 1.25, h: 1.62, sx: 0.17, roll: -3 }, { h: 1.5, roll: -4 }],
    ],
    beats: [
      [25, 'swing_blade', 1],
      [27, 'cloth', 0.6],
      [58, 'plates', 0.4],
      [93, 'scabbard', 0.7],
      [98, 'slide', 0.8],
    ],
    cut: [24, 32],
    end: [['click', 1.2]],
    look: { ink: '#15100f', rim: '#fff3d2', light: [-0.75, 0.6], rimW: 0.01 },
    pal: { A: '#dd9a1f', A2: '#c98312', B: '#17110f', C: '#b0201f', P: '#fbf1da' },
    draw: tomorBack,
    fore: tomorFore,
  },
};
const BASE = {
  clip: 'win',
  turn: 0,
  foe: [-2, -1.6],
  beats: [],
  end: [['drum', 1]],
  shots: [[0, { T: [0, 1.0, 0], A: 0, E: -4, w: 1.6, h: 2.1, sx: 0.17 }, { h: 1.7 }]],
  look: { ink: '#15100f', rim: '#fff3d2', light: [-0.75, 0.6] },
};

// ---------- backs. k: x and f are the canvas behind and in front of the figure, W H their size, u a hundredth of the height, r random
const lean = (k) => (k.tall ? -0.2 : -0.13);
/** the diagonal: ink on the left, colour on the right; on a tall screen ink below, colour above */
function halves(k, a, b, top = 0.5, low = 0.3) {
  const { x, W, H, tall } = k;
  poly(x, a, [0, 0], [W, 0], [W, H], [0, H]);
  if (tall)
    k.cut = [
      [0, H * 0.7],
      [W, H * 0.56],
      [W, H],
      [0, H],
    ];
  else
    k.cut = [
      [0, 0],
      [W * top, 0],
      [W * low, H],
      [0, H],
    ];
  poly(x, b, ...k.cut);
}
const inCut = (k, fn, out) => {
  const x = k.x;
  x.save();
  x.beginPath();
  if (out) x.rect(0, 0, k.W, k.H);
  k.cut.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b)));
  x.closePath();
  x.clip('evenodd');
  fn(x);
  x.restore();
};
/** the name: huge, slanted, behind the figure; printed twice, a little out of place, as on cheap paper */
function title(k, o = {}) {
  const { W, H, tall, pal, r } = k,
    N = tall ? { x: 0.04, y: 0.265, w: 0.92, h: 0.2, ...o.tall } : { x: 0.045, y: 0.63, w: 0.86, h: 0.5, ...o.wide },
    c = document.createElement('canvas'),
    x = c.getContext('2d');
  c.width = W;
  c.height = H;
  const q = fit(x, k.name, N.w * W, N.h * H);
  const put = (dx, dy, col) => {
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.translate(N.x * W + dx, N.y * H + dy);
    x.rotate(lean(k));
    word(x, k.name, q.size, col);
  };
  put(q.size * 0.03, q.size * 0.028, pal.C);
  put(0, 0, pal.P);
  // the brush was not quite wet enough
  x.globalCompositeOperation = 'destination-out';
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.translate(N.x * W, N.y * H);
  x.rotate(lean(k));
  for (let i = 0; i < 26; i++) {
    const y = -r() * q.h,
      a = r() * q.w * 0.95;
    x.globalAlpha = 0.5 + r() * 0.5;
    x.fillRect(a, y, (0.04 + r() ** 2 * 0.3) * q.w, Math.max(1, q.size * 0.006 * r()));
  }
  k.x.drawImage(c, 0, 0);
  k.box = { ...N, ...q };
}
function* tomorBack(k) {
  const { x, W, H, u, r, pal, tall } = k;
  halves(k, pal.A, pal.B, 0.56, 0.36);
  inCut(
    k,
    (x) => {
      x.save();
      x.translate(W * (tall ? 0.62 : 0.8), H * (tall ? 0.36 : 0.46));
      x.rotate(-0.13);
      horns(x, u * (tall ? 46 : 78), u * 3.1, pal.A2);
      x.restore();
    },
    true,
  );
  yield;
  // the banner he guards, upside down in the dark
  inCut(k, (x) => {
    x.save();
    x.translate(W * (tall ? 0.2 : 0.13), H * (tall ? 0.98 : 0.66));
    x.rotate(-0.13);
    trident(x, u * (tall ? 30 : 74), '#2a1f1a');
    x.restore();
  });
  yield;
  if (tall)
    brush(
      x,
      [
        [-W * 0.1, H * 0.66],
        [W * 1.1, H * 0.53],
      ],
      u * 5,
      pal.C,
      r,
      0.7,
    );
  else
    brush(
      x,
      [
        [W * 0.6, -H * 0.06],
        [W * 0.3, H * 1.06],
      ],
      u * 9,
      pal.C,
      r,
      0.7,
    );
  yield;
  title(k);
}
function tomorFore(k) {
  const { f: x, W, H, u, r, pal } = k;
  // the line of light that left with the click
  const y = (q) => H * (k.tall ? 0.6 : 0.5) + (q - 0.5) * W * lean(k);
  x.save();
  const g = x.createLinearGradient(0, 0, W, 0);
  g.addColorStop(0, '#fff0');
  g.addColorStop(0.15, '#fff');
  g.addColorStop(0.9, '#fff');
  g.addColorStop(1, '#fff0');
  x.fillStyle = g;
  x.beginPath();
  x.moveTo(-1, y(0));
  x.quadraticCurveTo(W * 0.62, y(0.62) - u * 0.42, W + 1, y(1));
  x.quadraticCurveTo(W * 0.62, y(0.62) + u * 0.42, -1, y(0));
  x.fill();
  x.restore();
  spatter(x, W * 0.1, H * 0.95, -0.6, W * 0.3, 16, pal.C, r);
}
function* baseBack(k) {
  const { x, W, H, u, pal, tall } = k;
  halves(k, pal.A, pal.B, 0.56, 0.36);
  inCut(
    k,
    (x) => {
      x.translate(W * (tall ? 0.62 : 0.78), H * (tall ? 0.36 : 0.46));
      x.rotate(-0.13);
      horns(x, u * (tall ? 46 : 78), u * 3.1, pal.A2);
    },
    true,
  );
  yield;
  title(k);
}

// ---------- the scabbard of Tömör: hangs on his left hip in every fight, and takes the blade back when he has won
const DROP = 0.203; // how much the sabre curves: the same as in blender/chars.py, so that one slides in the other
export class Scabbard {
  constructor(a) {
    this.a = a;
    const sk = a.look.skeleton,
      i = sk.bones.findIndex((b) => b.name === 'hips'),
      on = (x, y, z) => {
        const o = new THREE.Object3D();
        o.position.set(x, z, -y).applyMatrix4(sk.boneInverses[i]);
        sk.bones[i].add(o);
        return o;
      };
    this.m = on(0.185, -0.13, 1.054); // the mouth; blender/vic.py aims for the same place
    this.e = on(0.185 + 0.26, -0.13 + 0.62, 1.054 - 0.5); // the way it points when nothing holds it
    this.g = new THREE.Group();
    const part = (s0, s1, w, col, kind, gloss = 0) => {
      const pts = [];
      for (let k = 0; k <= 14; k++) {
        const s = s0 + ((s1 - s0) * k) / 14;
        pts.push(V(0, -DROP * s * s, s));
      }
      const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 14, w, 10),
        p = g.attributes.position,
        n = p.count;
      for (let j = 0; j < n; j++) p.setX(j, p.getX(j) * 0.55);
      if (s1 > 0.8) for (let j = n - 11; j < n; j++) p.setXYZ(j, 0, -DROP * s1 * s1, s1 + 0.006); // closed at the end
      g.computeVertexNormals();
      g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(n * 3).fill(0.9), 3));
      const m = new THREE.MeshStandardMaterial({ color: col, side: THREE.DoubleSide });
      m.userData = { kind, gloss };
      this.g.add(new THREE.Mesh(g, m));
    };
    part(0.0, 0.86, 0.031, '#5b1a18', 'leather');
    part(-0.004, 0.05, 0.036, '#d9a441', 'metal', 0.9);
    part(0.2, 0.225, 0.036, '#d9a441', 'metal', 0.9);
    part(0.42, 0.445, 0.036, '#d9a441', 'metal', 0.9);
    part(0.74, 0.872, 0.034, '#d9a441', 'metal', 0.9);
    toonify(this.g, 0.0052);
    a.root.add(this.g);
    this.k = 0; // 1: it holds the blade
  }
  step() {
    const { a, g } = this,
      loc = (o, v) => a.root.worldToLocal(o.getWorldPosition(v)),
      M = loc(this.m, _a),
      D = loc(this.e, _b).sub(M).normalize(),
      U = _c.set(0, 1, 0);
    if (this.k > 0) {
      const h = loc(a.pt.handR, V()),
        f = loc(a.pt.blade0, V()).sub(h).divideScalar(0.22),
        up = loc(a.pt.blade1, V()).sub(h).addScaledVector(f, -0.875).divideScalar(-0.11),
        t = clamp((M.distanceTo(h) - 0.075) / 0.8, 0, 1),
        P = h.addScaledVector(f, 0.075 + 0.8 * t).addScaledVector(up, -0.13 * t * t + 0.02 * t),
        T = f
          .multiplyScalar(0.8)
          .addScaledVector(up, 0.02 - 0.26 * t)
          .normalize();
      M.lerp(P, this.k);
      D.lerp(T, this.k).normalize();
      U.lerp(up, this.k);
    }
    U.addScaledVector(D, -U.dot(D)).normalize();
    _m.makeBasis(_d.crossVectors(U, D), U, D);
    g.quaternion.setFromRotationMatrix(_m);
    g.position.copy(M);
  }
}

// ---------- words that are only here
const W = {
  untouched: ['Untouched', 'Цэвэр ялалт'],
  comeback: ['Turned the tide', 'Эргэлт хийв'],
};
export const CSS = `#win{cursor:pointer;overflow:hidden}
.vp{position:absolute;inset:0;display:none;background:var(--vb);overflow:hidden}.vp.on{display:block}
.vp canvas{position:absolute;inset:0;width:100%;height:100%}
.vp.k canvas{animation:vpB 14s cubic-bezier(.1,.6,.3,1) forwards}.vp.k canvas:nth-child(2){animation-name:vpF}.vp.k canvas:nth-child(3){animation-name:vpN}
@keyframes vpB{to{transform:scale(1.012)}}@keyframes vpF{0%{transform:scale(1.045)}1.2%{transform:scale(1.002)}100%{transform:scale(1.03)}}@keyframes vpN{0%{transform:scale(1.09)}1.2%{transform:scale(1.004)}100%{transform:scale(1.055)}}
.vp.i1{background:var(--vp)}.vp.i1 canvas:not(:nth-child(2)),.vp.i2 canvas:not(:nth-child(2)){visibility:hidden}.vp.i1 canvas{filter:brightness(0)}
.vp.i2{background:#0b0709}.vp.i2 canvas{filter:brightness(0) invert(1)}
.vt{position:absolute;display:none;left:4.6vw;bottom:calc(var(--strip) + 3vh);width:min(37vw,600px);color:var(--vp);--strip:108px}.vt.on{display:block}
.vt b{display:block;font:800 clamp(14px,2.3vh,19px)/1.2 var(--txt);letter-spacing:.02em;color:var(--va);margin-bottom:.35em}
.vt p{margin:0;font-weight:800;font-size:clamp(17px,3.5vh,32px);line-height:1.2;text-wrap:balance}.vt small{display:block;font-size:clamp(13px,2vh,17px);font-weight:600;margin-top:.3em;opacity:.85}
.vt .mk{display:flex;gap:8px;margin-bottom:.8em}.vt .mk:empty{display:none}.vt .mk i{font:italic 900 clamp(18px,3vh,26px)/1 var(--big);background:var(--vc);color:var(--vp);padding:.2em .55em .26em;transform:rotate(-3deg)}
@media(max-height:520px){.vt{--strip:84px;width:36vw}}
@media(max-aspect-ratio:1/1){.vt{--strip:236px;left:5vw;width:88vw}}`;
/** the move, the freeze and the poster. o is the Outcome: it has the view, the sounds, the texts and the fight */
export class Victory {
  constructor(o) {
    this.o = o;
    this.view = o.view;
    this.r = null;
    this.poster = new Poster(o.view, o.el);
    this.say = document.createElement('div');
    this.say.className = 'vt';
    this.say.setAttribute('role', 'status');
    this.poster.el.after(this.say);
    let late;
    addEventListener('resize', () => {
      clearTimeout(late);
      late = setTimeout(() => this.r?.still && this.print(), 120);
    });
  }
  /** r: the Outcome's results, with the actors a and b */
  begin(r) {
    const { view } = this,
      e = VIC[r.a.id],
      own = e && r.a.fd[e.clip || 'vic'],
      q = (this.q = { ...BASE, ...(own ? e : { ...e, clip: 'win', shots: BASE.shots, at: undefined }) });
    this.r = r;
    q.clip ||= 'vic';
    q.at ??= r.a.fd[q.clip].h ?? r.a.fd[q.clip].n - 1;
    if (own && !e.clip) q.clip = 'vic';
    Object.assign(r, { f: -1, still: false, acc: 0, t: 0, shot: null });
    const F = this.o.fight(),
      l = F.p[1 - r.w],
      wall = Math.max(0.5, F.wall - 3);
    r.bx = clamp(l.x, -wall - 1.5, wall + 1.5);
    r.x = clamp(r.bx - q.foe[0], -wall, wall);
    if (Math.abs(r.x - r.bx) < 1) r.bx = r.x + q.foe[0]; // against the wall there is no room behind the winner: the fallen one is moved
    r.down = l.dead;
    view.aim = (P, T, asp) => this.aim(P, T, asp);
    this.poster.ready();
    this.jobs = this.paint();
    this.hush(q.at / 60);
    this.step();
  }
  /** everything grows quiet toward the accent */
  hush(s) {
    const { snd } = this.o,
      t = snd.x?.currentTime;
    if (t === undefined) return;
    const m = snd.mus.gain,
      a = snd.amb.gain;
    m.setTargetAtTime(0.1, t, 0.2);
    m.setTargetAtTime(0, t + Math.max(0, s - 0.9), 0.16);
    a.setTargetAtTime(0.02, t + Math.max(0, s - 1.1), 0.25);
  }
  loud() {
    const { snd } = this.o,
      t = snd.x?.currentTime;
    if (t === undefined) return;
    for (const [g, v] of [
      [snd.mus.gain, 0.26],
      [snd.amb.gain, 0.8],
    ]) {
      g.cancelScheduledValues(t);
      g.setTargetAtTime(v, t + 0.9, 0.7);
    }
  }
  /** one sixtieth of a second */
  step() {
    const { r, q, view } = this,
      { a, b } = r,
      f = ++r.f;
    a.play(q.clip, f, 1);
    a.place(r.x, 0, 1, 0);
    a.pivot.rotation.y = Math.PI / 2 - q.turn * RAD;
    if (!f) a.resetDyn = b.resetDyn = 3;
    if (a.scab) a.scab.k = ease((f - 84) / 8);
    this.o.extras(a, q.clip, f);
    a.physics(q.wind ?? 0.7);
    a.look.flash.value = a.look.smear.value = 0;
    if (q.cut && f >= q.cut[0] && f <= q.cut[1]) a.trail.push(a.at('blade0'), a.at('blade1'));
    else a.trail.fade();
    a.trail.update();
    a.express(q.face?.(f) ?? null);
    b.play(r.down ? 'ground' : 'timeup', r.down ? 60 : 60 + f, 1);
    b.place(r.bx, 0, b.face, q.foe[1]);
    b.physics(0.5);
    b.look.flash.value = b.look.smear.value = 0;
    b.express(r.down ? 'pain' : null);
    q.live?.(this, f);
    for (const [n, s, v, fx] of q.beats) if (n === f) this.o.beatFx(a, s, v, fx);
    view.runGuests();
    if (view.stage.fires?.length) view.burnFires();
    view.fx.update();
  }
  aim(P, T, asp) {
    const { r, q } = this;
    if (!r) return null;
    const L = q.shots,
      f = Math.max(0, r.f);
    let i = 0;
    while (i < L.length - 1 && L[i + 1][0] <= f) i++;
    const [f0, c0, c1, how] = L[i],
      end = L[i + 1]?.[0] ?? q.at,
      t = clamp((f - f0) / (end - f0)),
      e = how === 'out' ? 1 - (1 - t) ** 3 : how === 'in' ? t * t : t,
      O = { A: 0, E: 0, w: 1.5, h: 2, fov: 30, roll: 0, sx: 0, sy: 0, ...c0 },
      Z = { ...O, ...c1 },
      m = (k) => O[k] + (Z[k] - O[k]) * e,
      tall = asp < 1,
      fov = m('fov'),
      tan = Math.tan((fov * RAD) / 2),
      A = m('A') * RAD,
      E = m('E') * RAD,
      d = Math.max(m('h') / 2 / tan, m('w') / 2 / (tan * asp));
    T.set(r.x, 0, 0);
    ['x', 'y', 'z'].forEach((k, j) => (T[k] += O.T[j] + (Z.T[j] - O.T[j]) * e));
    const sx = tall ? 0 : m('sx') * 2 * d * tan * asp,
      sy = (tall ? (Z.ty ?? 0) : m('sy')) * 2 * d * tan;
    T.x -= Math.cos(A) * sx;
    T.z += Math.sin(A) * sx;
    T.y -= sy;
    P.set(T.x + Math.sin(A) * Math.cos(E) * d, Math.max(0.12, T.y + Math.sin(E) * d), T.z + Math.cos(A) * Math.cos(E) * d);
    return { k: 1, roll: m('roll') * RAD, fov, dim: q.dim?.(f) || 0 };
  }
  update(dt) {
    const { r, q } = this;
    if (!r) return;
    if (!r.still) {
      r.acc = Math.min(r.acc + dt * 60, 6);
      while (r.acc >= 1 && r.f < q.at) {
        r.acc--;
        this.step();
      }
      // the poster is painted a little at a time while the winner is moving
      const t0 = performance.now();
      while (this.jobs && r.f > 4 && performance.now() - t0 < 4) if (this.jobs.next().done) this.jobs = null;
      if (r.f >= q.at) this.freeze();
      return;
    }
    r.t += dt;
    const el = this.poster.el,
      kind = r.calm ? '' : r.t < 0.034 ? 'i1' : r.t < 0.067 ? 'i2' : 'k';
    if (r.calm) el.style.opacity = ease(r.t / 0.6);
    if (r.kind !== kind) {
      r.kind = kind;
      el.className = 'vp on ' + kind;
    }
    if (!r.read && r.t > (r.calm ? 0.6 : 0.12)) {
      r.read = 1;
      this.say.classList.add('on');
    }
    if (!r.spoke && r.t > 0.75) {
      r.spoke = 1;
      const o = this.o,
        id = r.a.id;
      o.snd.say('win_' + id, o.voice(id), o.tx(o.CHARS[id].win), o.lang() ? 'mn' : 'en');
    }
  }
  /** straight to the accent */
  jump() {
    const { r, q } = this;
    while (r.f < q.at) this.step();
    this.freeze();
  }
  /** time stops */
  freeze() {
    const { r, q, o } = this;
    r.still = true;
    r.t = 0;
    r.calm = this.view.amp < 1;
    r.kind = null;
    r.a.trail.pts.length = 0;
    r.a.trail.update();
    for (const [s, v, late] of q.end) o.snd.play(s, v, 0, late || 0);
    this.loud();
    if (this.jobs) while (!this.jobs.next().done);
    this.jobs = null;
    this.print(true);
    this.poster.el.style.opacity = r.calm ? 0 : '';
    this.poster.el.className = 'vp on' + (r.calm ? '' : ' i1');
    this.words();
  }
  get pal() {
    const id = this.r.a.id,
      c = new THREE.Color(this.o.CHARS[id].color),
      hx = (k) => '#' + c.clone().multiplyScalar(k).getHexString();
    return this.q.pal || { A: hx(0.8), A2: hx(0.6), B: '#17110f', C: hx(0.35), P: '#fbf1da' };
  }
  *paint() {
    const { r, q, o, poster } = this,
      M = poster.measure();
    const k = {
      ...M,
      x: poster.back.getContext('2d'),
      f: poster.front.getContext('2d'),
      u: M.H / 100,
      r: rng(4711 + r.a.id.length * 97),
      pal: this.pal,
      name: o.tx(o.CHARS[r.a.id].name),
      id: r.a.id,
    };
    yield;
    yield* (q.draw || baseBack)(k);
    yield;
    grain(k.x, k.W, k.H, 0.16);
    yield;
    q.fore?.(k);
  }
  /** the figure, and on a new window everything else as well */
  print(first) {
    const { r, q, poster, view } = this,
      p = this.pal;
    if (!first) for (const _ of this.paint());
    view.shake = 0;
    view.camera(1 / 60);
    view.cam.updateMatrixWorld();
    const L = { ink: p.B, rim: p.P, line: p.B, ...q.look, at: _a.set(r.x, 1.1, 0).clone() },
      passes = [];
    if (r.down && q.look?.foe !== 0) passes.push([[r.b.root], { flat: p.B, rim: p.A, lineW: 0, rimW: 0.004, ...q.look?.foe }]);
    passes.push([[r.a.root, ...(q.keep?.(this) || [])], {}]);
    poster.shoot(passes, L);
  }
  words() {
    const { r, o } = this,
      id = r.a.id,
      C = o.CHARS[id],
      who = o.voice(id),
      p = this.pal,
      mk = [];
    if (o.stat[r.w].unt) mk.push(o.tx(W.untouched));
    if (o.come[r.w]) mk.push(o.tx(W.comeback));
    const h = this.o.el.style;
    h.setProperty('--va', p.A);
    h.setProperty('--vb', p.B);
    h.setProperty('--vc', p.C);
    h.setProperty('--vp', p.P);
    this.say.innerHTML = '<div class="mk"></div><b></b><p></p><small></small>';
    const [m, b, t, s] = this.say.children;
    for (const q of mk) m.append(Object.assign(document.createElement('i'), { textContent: q }));
    b.textContent = o.tx(C.title);
    t.textContent = o.tx(C.win);
    if (who !== id) s.textContent = o.tx(o.CHARS[who].name);
    else s.remove();
  }
  stop() {
    if (!this.r) return;
    const { a } = this.r;
    if (a.scab) a.scab.k = 0;
    this.r = null;
    this.jobs = null;
    this.say.className = 'vt';
    this.say.textContent = '';
    this.poster.clear();
    this.loud();
  }
}
