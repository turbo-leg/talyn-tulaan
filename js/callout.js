// COUNTER and PUNISH as they are seen and heard: one word painted with a brush at the side of whoever was the cleverer, ink thrown over
// the picture, and a sound of its own. js/punish.js decides when. Nothing in here changes a fight.
import { rng, brush, spatter, poly, fit, word } from './poster.js';
/** 'Цээрлүүлэв': made them pay for it, taught them a lesson. See the pull request for the other words that were thought of */
export const WORD = { counter: ['Counter!', 'Сөрөг цохилт!'], punish: ['Punish!', 'Цээрлүүлэв!'] };
const W = 900,
  H = { counter: 250, punish: 330 },
  C = { ink: '#170e1c', felt: '#f8f1e2', gold: '#f6bf45', red: '#d8342c', deep: '#7c1420', blue: '#1b62b8', sky: '#8fd0ff' },
  R = Math.random;
const CSS = `#fd .adv{grid-column:1/-1;opacity:1}#fd .adv .up,#fd .adv .dn{font:italic 900 24px/1.05 var(--big)!important;margin-left:.3em}.call{display:none;margin:0 0 6px;pointer-events:none;width:clamp(170px,min(30vw,54vh),400px);height:auto;transform-origin:20% 60%;transition:opacity .3s}
.cmb.b .call{margin-left:auto;transform-origin:80% 60%}.call.on{display:block}.call.counter{width:clamp(150px,min(26vw,45vh),350px)}.call.bye{opacity:0}
.call.on.punish{animation:cP .34s cubic-bezier(.2,.9,.3,1) both}.call.on.counter{animation:cC .2s cubic-bezier(.1,.9,.3,1) both}.call.calm{animation:none!important}
@keyframes cP{0%{opacity:0;transform:scale(2.3) rotate(-7deg)}38%{opacity:1;transform:scale(.92) rotate(1.5deg)}56%{transform:scale(1.07)}74%{transform:scale(.98)}100%{transform:none}}
@keyframes cC{from{opacity:0;transform:translateX(-26%) scaleX(1.5)}to{opacity:1;transform:none}}.cmb.b .call.on.counter{animation-name:cD}@keyframes cD{from{opacity:0;transform:translateX(26%) scaleX(1.5)}to{opacity:1;transform:none}}
@media(max-aspect-ratio:11/10){.call{width:62vw}.call.counter{width:56vw}#hud:has(#fd.on) .cmb{top:64vh}}.cmb:has(.call.on) em{font-size:clamp(18px,3.5vh,30px)}`;

/** the picture of the word, W by H */
function paint(kind, text) {
  const c = document.createElement('canvas'),
    x = c.getContext('2d'),
    h = H[kind],
    r = rng(kind === 'punish' ? 4242 : 77);
  c.width = W;
  c.height = h;
  x.textBaseline = 'alphabetic';
  if (kind === 'punish') {
    // two strokes of a wide brush, ink under red, and what flew off them
    brush(x, [[24, h * 0.64], [W * 0.4, h * 0.56], [W - 26, h * 0.42]], h * 0.72, C.ink, r, 0.45); // prettier-ignore
    spatter(x, W * 0.8, h * 0.42, -0.25, W * 0.2, 46, C.ink, r);
    spatter(x, W * 0.16, h * 0.66, 2.9, W * 0.15, 26, C.ink, r);
    brush(x, [[46, h * 0.61], [W * 0.45, h * 0.53], [W - 74, h * 0.42]], h * 0.54, C.red, r, 0.34); // prettier-ignore
    poly(x, C.gold, [70, h * 0.93], [W * 0.62, h * 0.835], [W * 0.62, h * 0.86], [70, h * 0.97]);
  } else {
    // one quick stroke, cut through with a line of light
    brush(x, [[16, h * 0.7], [W * 0.5, h * 0.55], [W - 20, h * 0.36]], h * 0.6, C.ink, r, 0.6); // prettier-ignore
    brush(x, [[40, h * 0.66], [W * 0.5, h * 0.52], [W - 60, h * 0.36]], h * 0.42, C.blue, r, 0.45); // prettier-ignore
    poly(x, C.sky, [30, h * 0.94], [W * 0.8, h * 0.72], [W * 0.8, h * 0.74], [30, h * 0.985]);
  }
  const s = text.toUpperCase(),
    q = fit(x, s, W * (kind === 'punish' ? 0.86 : 0.84), h * (kind === 'punish' ? 0.5 : 0.46)),
    px = (W - q.w) / 2,
    py = h * (kind === 'punish' ? 0.53 : 0.54) + q.h / 2;
  x.save();
  x.translate(px, py);
  x.transform(1, -0.055, 0, 1, 0, W * 0.024);
  x.lineJoin = 'round';
  x.font = `italic 900 ${q.size}px 'Talyn Big','Sofia Sans Extra Condensed','Arial Narrow',sans-serif`;
  x.strokeStyle = C.ink;
  x.lineWidth = q.size * 0.13;
  x.strokeText(s, 0, q.size * 0.03);
  if (kind === 'punish') {
    x.translate(0, q.size * 0.055);
    word(x, s, q.size, C.deep);
    x.translate(0, -q.size * 0.055);
  }
  word(x, s, q.size, C.felt);
  if (kind === 'punish') {
    // the lower half of the letters is still wet
    x.save();
    x.beginPath();
    x.rect(-20, -q.h * 0.42, W, q.h);
    x.clip();
    word(x, s, q.size, C.gold);
    x.restore();
  }
  x.restore();
  return c;
}

export class Callout {
  constructor({ view, snd, lang, side }) {
    Object.assign(this, { view, snd, lang, side });
    document.head.append(Object.assign(document.createElement('style'), { textContent: CSS }));
    this.el = side.map((s) => {
      const c = document.createElement('canvas');
      c.width = W;
      c.height = H.punish;
      c.setAttribute('role', 'img');
      s.prepend(c);
      c.className = 'call';
      return c;
    });
    this.t = [];
  }
  /** before a fight: the words are painted once for each language */
  ready() {
    const L = this.lang();
    this.clear();
    if (this.is === L) return;
    this.is = L;
    this.pic = { counter: paint('counter', WORD.counter[L]), punish: paint('punish', WORD.punish[L]) };
  }
  clear() {
    this.t.forEach(clearTimeout);
    for (const e of this.el) e.className = 'call';
  }
  /** a blow, a hold or a cinematic super that found somebody open */
  event(e) {
    const k = e.counter;
    if (!k || !e.p) return false;
    this.show(e.p.idx, k);
    this.ink(e, k);
    return true;
  }
  show(i, k) {
    if (this.is !== this.lang()) this.ready();
    const c = this.el[i],
      s = this.side[i];
    clearTimeout(this.t[i]);
    c.className = 'call';
    c.height = H[k]; // this wipes it
    c.getContext('2d').drawImage(this.pic[k], 0, 0);
    c.setAttribute('aria-label', WORD[k][this.is]);
    void c.offsetWidth;
    c.className = `call on ${k}${this.view.calm ? ' calm' : ''}`;
    // it fades before the combo is over, and keeps its place until then, so that the number under it does not jump
    this.t[i] = setTimeout(
      () => {
        c.classList.add('bye');
        const gone = () => (s.classList.contains('on') ? (this.t[i] = setTimeout(gone, 250)) : (c.className = 'call'));
        this.t[i] = setTimeout(gone, 350);
      },
      k === 'punish' ? 1250 : 850,
    );
  }
  /** what it does to the picture and to the air */
  ink(e, k) {
    const { view, snd } = this,
      { fx, brute } = view,
      big = k === 'punish',
      d = e.dir || e.p.face,
      x = e.x ?? e.o.x,
      y = e.y ?? 1.2,
      many = view.amp ? 1 : 0.5,
      pan = (x - view.camP.x) / 3.2;
    snd.play(k, 1, pan);
    // light: a thin flare and a ring that runs outward. Small enough to leave the blow itself in sight
    const [r, g, b] = big ? [1, 0.34, 0.14] : [0.4, 0.78, 1];
    fx.add.emit({ x, y, z: 0.42, k: 5, s: big ? 1.1 : 0.9, life: 6, r, gc: g, b, rot: big ? 0.5 * d : -0.6 * d, a: view.amp ? 0.3 : 0.15 });
    fx.add.emit({ x, y, z: 0.42, k: 2, s: 0.25, gs: big ? 0.1 : 0.08, life: big ? 14 : 11, r, gc: g, b, a: big ? 0.55 : 0.5 });
    // ink: strokes that burst from the blow, and drops that fall
    const n = Math.ceil((big ? 20 : 8) * many);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.283 + (R() - 0.5) * 0.35,
        v = (big ? 0.15 : 0.1) * (0.55 + R() * 0.8),
        from = big ? 0.42 : 0.3,
        q = fx.mix.put(6, x + Math.cos(a) * from, y + Math.sin(a) * from, 0.45, Math.cos(a) * v, Math.sin(a) * v, 0, (big ? 0.19 : 0.1) * (0.6 + R() * 0.7), big ? 20 : 13, ...(big && i % 5 === 0 ? [0.72, 0.1, 0.06] : big ? [0.06, 0.03, 0.08] : i % 3 ? [0.05, 0.06, 0.16] : [0.1, 0.38, 0.75]), 1); // prettier-ignore
      q.st = 18;
      q.drag = 0.86;
    }
    if (!big) return;
    for (let i = 0; i < 16 * many; i++) {
      const q = fx.mix.put(
        4,
        x,
        y,
        0.42,
        d * R() * 0.12 + (R() - 0.5) * 0.1,
        0.02 + R() * 0.09,
        0,
        0.012 + R() * R() * 0.045,
        40,
        0.06,
        0.03,
        0.08,
        1,
      );
      q.g = 0.005;
      q.drag = 0.97;
      q.rot = R() * 6;
    }
    brute.kick(d, 0.25, 2.6, 0.14, x, y);
    brute.rock(0.1);
    view.inkAt(x, y, view.calm ? 0.25 : 0.62);
    snd.play('ooh', 0.55, 0, 0.12); // the field has seen it too
  }
}
