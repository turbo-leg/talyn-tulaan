// The moment before the opening of a pair: one stroke of the brush across the arena, two poster halves that run into each other, VS.
// Everything is printed beforehand, while the arena is being chosen; the moment itself only moves finished pictures.
import * as THREE from 'three';
import { CHARS } from './data.js';
import { VIC } from './victory.js';
import { rawPads } from './input.js';
import { Poster, rng, brush, spatter, hammer, horns, grain, poly, fit, word } from './poster.js';
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)),
  RAD = Math.PI / 180,
  _v = new THREE.Vector3();
/** when things happen, in seconds: the stroke, the halves meet, the opening is made ready behind the picture, and at the latest nothing is left */
const AT = { slide: 0.06, hit: 0.2, done: 0.95, last: 1.4 };
/** how each of them stands: which way they are turned on the left side and on the right (0 is along the line of the fight, 90 straight at us),
 *  how many metres are seen, the face; the head is put where the picture wants it */
const POSE = {
  khuder: { turn: [44, 108], h: 1.4, face: 'shout' },
  nomin: { turn: [44, 124], h: 1.2 },
  tomor: { turn: [44, 118], h: 1.3 },
  tselmeg: { turn: [44, 132], h: 1.45, y: 0.3 },
  salkhi: { turn: [44, 134], h: 1.8, y: 0.24 },
  suren: { clip: 'walk', f: 0, turn: [70, 125], h: 1.6, y: 0.3 }, // the banner on her shoulder: its head stands clear of the VS
  erkhem: { turn: [44, 110], h: 1.35 },
  zairan: { turn: [44, 118], h: 1.4, y: 0.3 },
  mangas: { turn: [54, 112], h: 2.0, y: 0.34, face: 'shout' },
};
const far = (a, b) => Math.hypot(...[1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16) - parseInt(b.slice(i, i + 2), 16)));
function palettes(ids) {
  const P = ids.map((id) => {
    const c = new THREE.Color(CHARS[id].color),
      hx = (k) => '#' + c.clone().multiplyScalar(k).getHexString();
    return VIC[id]?.pal || { A: hx(0.8), A2: hx(0.6), B: '#17110f', C: hx(0.35), P: '#fbf1da' };
  });
  if (far(P[0].A, P[1].A) < 62) {
    // two of one colour: the second one is printed the other way round
    const { A, C } = P[1];
    P[1] = { ...P[1], A: C, C: A, A2: '#' + new THREE.Color(C).multiplyScalar(0.68).getHexString() };
  }
  return P;
}
export class Clash {
  constructor(E) {
    this.E = E;
    this.on = false;
    const el = (this.el = Object.assign(document.createElement('div'), { id: 'clash' }));
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML =
      '<div class="h"><canvas></canvas><canvas></canvas></div><div class="h"><canvas></canvas><canvas></canvas></div><canvas class="m"></canvas><canvas class="v"></canvas>';
    document.querySelector('#over').after(el);
    this.H = [...el.querySelectorAll('.h')];
    this.H.forEach((h) => (h.style.cssText = 'position:absolute;inset:0;will-change:transform'));
    this.mid = el.querySelector('.m');
    this.vs = el.querySelector('.v');
    this.poster = new Poster(E.view, Object.assign(document.createElement('div')));
    // one press and it is over; the same press does nothing else
    el.addEventListener('click', (e) => (e.stopPropagation(), this.skip()));
    addEventListener(
      'keydown',
      (e) => {
        if (!this.on) return;
        e.stopImmediatePropagation();
        e.preventDefault();
        if (!e.repeat) this.skip();
      },
      true,
    );
    this.clear();
  }
  /** paints and prints for some milliseconds; true when everything is there */
  prepare(all) {
    const key = [...this.E.G.p, innerWidth, innerHeight, this.E.lang()].join();
    if (this.key !== key) {
      this.key = key;
      this.jobs = this.make();
      this.ready = false;
    }
    const t0 = performance.now();
    while (!this.ready && (all || performance.now() - t0 < 5)) if (this.jobs.next().done) this.ready = true;
    return this.ready;
  }
  *make() {
    const { view, G, tx } = this.E,
      ids = G.p.slice(0, 2),
      pal = (this.pal = palettes(ids)),
      w = innerWidth,
      h = innerHeight,
      tall = (this.tall = h > w),
      z = Math.min(Math.max(devicePixelRatio || 1, 1), 1.6, 1600 / Math.max(w, h)),
      [cw, ch] = tall ? [w, h * 0.57] : [w * 0.6, h];
    // the line between them, from edge to edge
    const L = (this.line = tall
      ? [
          [0, h * 0.545],
          [w, h * 0.455],
        ]
      : [
          [w * 0.565, 0],
          [w * 0.435, h],
        ]);
    this.H.forEach((e, i) => {
      const s = tall ? (i ? [w, h, 0, h] : [w, 0, 0, 0]) : i ? [w, h, w, 0] : [0, h, 0, 0],
        p = (a, b) => `${a.toFixed(1)}px ${b.toFixed(1)}px`;
      e.style.clipPath = `polygon(${p(...L[0])},${p(...L[1])},${p(s[0], s[1])},${p(s[2], s[3])})`;
      for (const c of e.children) {
        c.width = Math.round(cw * z);
        c.height = Math.round(ch * z);
        c.style.cssText = `width:${cw}px;height:${ch}px;left:${!tall && i ? w - cw : 0}px;top:${tall && i ? h - ch : 0}px`;
      }
    });
    yield;
    this.poster.ready();
    if (view.quality < 2) this.poster.warm(...view.actors.map((a) => a.root));
    yield;
    for (const i of [0, 1]) yield* this.ground(this.H[i].children[0], pal[i], i, tall);
    for (const i of [0, 1]) {
      const a = view.actors[i];
      if (a) this.figure(a, this.H[i].children[1], pal[i], i, tall);
      yield;
      this.name(this.H[i].children[1], tx(VIC[ids[i]]?.name || CHARS[ids[i]].name).toUpperCase(), pal[i], i, tall);
      yield;
    }
    // the stroke between them
    const len = Math.hypot(L[1][0] - L[0][0], L[1][1] - L[0][1]) * 1.12,
      b = Math.min(w, h) * (tall ? 0.16 : 0.17),
      m = this.mid,
      x = m.getContext('2d'),
      r = rng(81);
    m.width = Math.round(len * z);
    m.height = Math.round(b * z);
    m.style.cssText = `width:${len}px;height:${b}px;left:${(L[0][0] + L[1][0]) / 2 - len / 2}px;top:${(L[0][1] + L[1][1]) / 2 - b / 2}px`;
    this.ang = Math.atan2(L[1][1] - L[0][1], L[1][0] - L[0][0]);
    x.scale(z, z);
    brush(
      x,
      [
        [0, b * 0.5],
        [len * 0.5, b * 0.46],
        [len, b * 0.52],
      ],
      b * 0.78,
      '#0f0a0c',
      r,
      0.5,
    );
    yield;
    brush(
      x,
      [
        [len * 0.02, b * 0.42],
        [len * 0.5, b * 0.5],
        [len * 0.99, b * 0.45],
      ],
      b * 0.26,
      '#fbf1da',
      r,
      0.85,
    );
    yield;
    this.letters(
      Math.min(w * (tall ? 0.62 : 1), h * (tall ? 0.3 : 0.46)),
      z,
      (L[0][0] + L[1][0]) / 2 - (tall ? 0 : w * 0.006),
      h * (tall ? 0.5 : 0.56),
    );
  }
  /** one half without anybody in it: flat colour, horns, and strokes that all run to the middle */
  *ground(c, p, i, tall) {
    const x = c.getContext('2d'),
      W = c.width,
      H = c.height,
      u = Math.min(W, H) / 100,
      r = rng(311 + i * 97),
      cx = tall ? W * 0.5 : i ? W * 0.12 : W * 0.88,
      cy = tall ? (i ? 0 : H) : H * 0.5;
    poly(x, p.A, [0, 0], [W, 0], [W, H], [0, H]);
    x.save();
    x.translate(tall ? W * (i ? 0.26 : 0.74) : W * (i ? 0.6 : 0.4), H * 0.46);
    x.rotate(i ? 0.12 : -0.12);
    horns(x, u * (tall ? 58 : 74), u * 3.4, p.A2);
    x.restore();
    yield;
    for (let k = 0; k < 15; k++) {
      const a = tall ? (i ? 0.12 : -0.12) * Math.PI + (i ? 1 : -1) * (k / 14) * Math.PI * 0.76 : (i ? 0 : Math.PI) + (k / 14 - 0.5) * 2.5,
        s = 0.36 + r() * 0.16,
        l = Math.hypot(W, H) * 0.86,
        at = (t) => [cx + Math.cos(a) * l * t, cy + Math.sin(a) * l * t];
      brush(x, [at(1), at(0.7), at(s)], u * (2 + r() * 5), k % 4 === 1 ? p.C : k % 2 ? p.B : p.A2, r, 0.75, 16);
      if (k % 5 === 4) yield;
    }
    // ink at the foot, for the name
    const y = H * (tall ? (i ? 0.92 : 0.16) : 0.95);
    if (!tall) {
      brush(
        x,
        [
          [i ? W * 1.03 : -W * 0.03, y + u * 2],
          [W * 0.5, y - u * (i ? -3 : 3)],
          [i ? W * 0.1 : W * 0.9, y - u * (i ? -8 : 8) * -1],
        ],
        u * 26,
        p.B,
        r,
        0.5,
      );
      yield;
    }
    x.save();
    x.translate(0, u * 7);
    x.globalAlpha = 0.9;
    if (!tall) hammer(x, Math.ceil(W / (u * 4.6)), u * 4.5, u * 0.95, p.A2);
    x.restore();
    grain(x, W, H, 0.1);
    yield;
  }
  /** the fighter, cut out of the world and printed, looking at the other one; they are lit from where they will clash */
  figure(a, c, p, i, tall) {
    const { view } = this.E,
      q = { clip: 'idle', f: 40, turn: [44, 114], y: 0.42, h: 1.3, ...POSE[a.id] },
      { cam, scene } = view,
      asp = c.width / c.height,
      was = { fov: cam.fov, asp: cam.aspect, see: a.root.visible };
    a.play(q.clip, q.f, 1);
    a.place(0, 0, 1, 0);
    a.pivot.rotation.y = Math.PI / 2 - q.turn[i] * RAD;
    a.resetDyn = 3;
    if (a.boy) view.rider(a, null, null);
    for (let k = 0; k < 12; k++) (a.physics(0.8), a.boy?.physics(0.8));
    const kept = [a, a.boy].filter(Boolean).map((b) => [b, b.look.flash.value]);
    for (const [b] of kept) ((b.look.flash.value = 0), b.express(q.face ?? null));
    a.root.visible = true;
    const tan = Math.tan(15 * RAD),
      h = q.h * (tall ? 1.05 : 1.25),
      d = h / 2 / tan;
    a.root.updateMatrixWorld(true);
    const head = a.bones.head.getWorldPosition(new THREE.Vector3());
    cam.clearViewOffset();
    cam.fov = 30;
    cam.aspect = asp;
    cam.updateProjectionMatrix();
    // where the head is in the picture, from -1 to 1
    const x = head.x - (tall ? (i ? 0.24 : -0.3) : i ? 0.04 : -0.04) * (h / 2) * asp,
      y = head.y - (tall ? (i ? 0.02 : 0.3) : q.y) * (h / 2);
    cam.position.set(x, y - h * 0.12, head.z + d);
    cam.lookAt(_v.set(x, y, head.z));
    cam.rotateZ((i ? -4 : 4) * RAD);
    cam.updateMatrixWorld();
    const L = VIC[a.id]?.look || {},
      s = i ? -1 : 1;
    Object.assign(this.poster, { fig: c, W: c.width, H: c.height });
    this.poster.shoot([[[a.root, ...(a.boy ? [a.boy.root] : []), ...(a.kit?.in ? [a.kit.in] : [])], {}]], {
      ...{ ink: p.B, rim: p.P, line: p.B, hemiI: 0.5, front: 1.8, keyI: 3.6, ...L },
      ...{ light: [0.75 * s, 0.5], rimW: 0.01, lineW: 0.007, at: head.clone() },
    });
    for (const [b, v] of kept) ((b.look.flash.value = v), b.express(null));
    a.resetDyn = 4;
    a.root.visible = was.see;
    cam.fov = was.fov;
    cam.aspect = was.asp;
    cam.updateProjectionMatrix();
    a.play(a.show || 'idle', a.tt || 0, 1);
    a.place(a.px || 0, 0, a.pf || 1, 0);
    a.pivot.rotation.y = Math.PI / 2;
  }
  name(c, text, p, i, tall) {
    const x = c.getContext('2d'),
      W = c.width,
      H = c.height,
      q = fit(x, text, W * (tall ? 0.62 : 0.62), H * (tall ? 0.15 : 0.15)),
      X = i ? W * 0.925 - q.w : W * 0.05,
      Y = tall ? (i ? H * 0.95 : H * 0.215) : H * 0.955 - q.d;
    x.save();
    x.setTransform(1, 0, 0, 1, X, Y);
    x.rotate(-0.06);
    for (const [d, col] of [
      [0.055, tall ? p.B : p.C],
      [0, p.P],
    ]) {
      x.save();
      x.translate(q.size * d, q.size * d);
      word(x, text, q.size, col);
      x.restore();
    }
    x.restore();
  }
  /** VS, five strokes of a big brush on a splash of ink */
  letters(s, z, cx, cy) {
    const c = this.vs,
      x = c.getContext('2d'),
      r = rng(4242);
    c.width = c.height = Math.round(s * z);
    c.style.cssText = `width:${s}px;height:${s}px;left:${cx - s / 2}px;top:${cy - s / 2}px`;
    x.scale(s * z, s * z);
    x.translate(0.5, 0.5);
    for (const [a, l] of [
      [0.3, 0.44],
      [1.9, 0.4],
      [3.5, 0.46],
      [5.1, 0.4],
    ])
      spatter(x, 0, 0, a, l, 16, '#0f0a0c', r);
    const V1 = [
        [-0.37, -0.27],
        [-0.29, 0.02],
        [-0.17, 0.29],
      ],
      V2 = [
        [-0.19, 0.29],
        [-0.06, -0.02],
        [0.03, -0.33],
      ],
      S = [
        [0.4, -0.2],
        [0.34, -0.3],
        [0.22, -0.3],
        [0.13, -0.2],
        [0.15, -0.09],
        [0.25, -0.01],
        [0.33, 0.08],
        [0.32, 0.21],
        [0.22, 0.29],
        [0.1, 0.27],
        [0.04, 0.17],
      ];
    for (const [w, col, dry, dx] of [
      [0.24, '#0f0a0c', 0.12, 0],
      [0.13, this.pal[0].A === '#b0201f' ? '#dd9a1f' : '#d2261f', 0.2, 0.016],
      [0.115, '#fff6e2', 0.34, 0],
    ])
      for (const [i, P] of [V1, V2, S].entries())
        brush(
          x,
          P.map(([a, b]) => [a + dx, b + dx]),
          w * (i ? 1 : 1.12),
          col,
          r,
          dry,
          w > 0.2 ? 30 : 22,
        );
  }

  // ---------- the moment
  play(done) {
    this.prepare(true);
    Object.assign(this, { on: true, pads: null, t: 0, done, hit: false, open: false, gone: 0, calm: this.E.view.calm });
    this.el.classList.add('on');
    this.E.snd.play(this.calm ? 'drum' : 'swing_blade', this.calm ? 0.6 : 0.9);
    this.draw();
  }
  /** the opening is made ready behind the picture */
  go() {
    const d = this.done;
    this.done = null;
    d?.();
  }
  skip() {
    if (!this.on) return;
    const d = this.done;
    this.stop();
    d?.();
  }
  stop() {
    this.on = false;
    this.done = null;
    this.clear();
  }
  update(dt) {
    if (!this.on) return;
    this.t += dt;
    // the menus know only A, B and the cross; here every button will do, if it was up a moment ago
    const down = rawPads()
        .flatMap((p) => (p ? p.buttons.map((b, i) => b.pressed && p.index * 32 + i + 1) : []))
        .filter(Boolean),
      fresh = this.pads && down.some((b) => !this.pads.includes(b));
    this.pads = down;
    if (fresh) return this.skip();
    const { snd } = this.E;
    if (!this.hit && this.t >= AT.hit) {
      this.hit = true;
      if (!this.calm) {
        snd.play('stamp', 1.15);
        snd.play('drum', 0.9);
        snd.play('block_steel', 0.35, 0, 0.02);
      }
    }
    if (this.done && this.t >= AT.done) {
      this.go();
      if (!this.on) return;
      this.since = performance.now();
    }
    if (!this.done && !this.open && (!this.E.busy() || performance.now() - this.since > 900)) this.open = this.t;
    if (this.open && ((this.gone = (this.t - this.open) / (this.calm ? 0.16 : 0.1)) >= 1 || this.t > AT.last + 0.6)) return this.stop();
    this.draw();
  }
  draw() {
    const { t, calm, H, mid, vs, el, tall } = this,
      d = clamp(t - AT.hit, 0, 9),
      w = innerWidth;
    if (calm) {
      el.style.opacity = this.gone ? 1 - this.gone : clamp(t / 0.22);
      H.forEach((h) => (h.style.transform = ''));
      mid.style.transform = `rotate(${this.ang}rad)`;
      vs.style.transform = '';
      return;
    }
    const s = clamp((t - AT.slide) / (AT.hit - AT.slide)) ** 2.2,
      shake = d < 0.26 && this.hit ? Math.sin(d * 95) * 0.012 * (1 - d / 0.26) * this.E.view.amp : 0,
      out = this.gone ** 1.6;
    H.forEach((h, i) => {
      const g = i ? 1 : -1,
        x = g * ((1 - s) * 1.02 + out * 1.02 + Math.abs(shake)) * w;
      h.style.transform = `translate(${x.toFixed(1)}px,${(shake * 0.6 * w).toFixed(1)}px)`;
      h.style.visibility = s > 0 ? 'visible' : 'hidden';
      const [, fig] = h.children,
        k = d * 0.02;
      fig.style.transformOrigin = tall ? '50% 50%' : i ? '20% 70%' : '80% 70%';
      fig.style.transform = `translateX(${(-g * d * 0.012 * w).toFixed(1)}px) scale(${(1.04 + k).toFixed(4)})`;
      h.style.filter = this.hit && d < 0.045 && this.E.view.amp > 0.5 ? 'invert(1)' : '';
    });
    const m = clamp(t / 0.09);
    const long = m * (1 - out), // it comes from one end and leaves by the other
      off = (this.gone ? 50 : -50) * (1 - long);
    mid.style.transform = `rotate(${this.ang}rad) translateX(${off.toFixed(2)}%) scale(${long.toFixed(3)},${(1 + 0.6 * (1 - clamp(d / 0.12)) * +this.hit).toFixed(3)})`;
    const v = clamp(d / 0.07);
    vs.style.visibility = this.hit && !this.gone ? 'visible' : 'hidden';
    vs.style.transform = `rotate(${(-0.05 - (1 - v) * 0.1).toFixed(3)}rad) scale(${(1.9 - 0.9 * v + d * 0.035).toFixed(3)})`;
  }
  clear() {
    this.el.classList.remove('on');
    this.el.style.opacity = '';
    this.key = '';
    this.jobs = null;
    this.ready = false;
    this.gone = 0;
    for (const c of this.el.querySelectorAll('canvas')) c.width = c.height = 1;
  }
}
