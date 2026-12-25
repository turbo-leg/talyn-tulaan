// The picture that is left when time stops: the winner cut out of the world, printed in two or three flat colours over ink and ornament.
// Everything is drawn once, at the moment of the freeze: one render target for the figure, three plain canvases on top of each other.
// After that the 3D picture is not drawn at all (js/main.js asks Outcome.still), and only the browser moves the three layers a little.
import * as THREE from 'three';
import { toonUniforms } from './toon.js';
const TAU = Math.PI * 2,
  FONT = "'Talyn Big','Sofia Sans Extra Condensed','Arial Narrow',sans-serif";
// a canvas does not wait for a font, so the two Mongolian letters are asked for early
typeof document === 'undefined' || document.fonts?.load("italic 900 40px 'Talyn Big'", 'ӨҮөү').catch(() => {});
/** the same scraps in the same places when the window changes its shape */
export const rng = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;

// ---------- ink. x is a 2D context, lengths are in pixels
/** one stroke of a dry brush along the points: every bristle runs out of ink on its own */
export function brush(x, pts, w, col, r, dry = 0.5, n = 0) {
  const L = [0];
  for (let i = 1; i < pts.length; i++) L[i] = L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  const len = L.at(-1),
    at = (t) => {
      const d = Math.max(0, Math.min(1, t)) * len;
      let i = 1;
      while (i < pts.length - 1 && L[i] < d) i++;
      const [a, b] = [pts[i - 1], pts[i]],
        k = (d - L[i - 1]) / (L[i] - L[i - 1] || 1),
        g = Math.atan2(b[1] - a[1], b[0] - a[0]);
      return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, g];
    };
  n ||= Math.max(14, Math.min(120, Math.round(w / 2.2)));
  const lw = (w / n) * 1.9,
    st = Math.max(8, Math.min(40, Math.round(len / 26)));
  x.save();
  x.strokeStyle = col;
  x.lineCap = 'round';
  for (let j = 0; j < n; j++) {
    const o = (j + 0.5) / n - 0.5,
      edge = 1 - Math.abs(o) * 2,
      s = (r() * 0.05 + (1 - edge) * 0.03) * (0.4 + dry),
      e = 1 - r() ** 1.6 * dry * (0.25 + 0.5 * (1 - edge)),
      ph = r() * 9,
      thin = 0.55 + r() * 0.8;
    let on = false;
    x.lineWidth = lw * thin;
    x.globalAlpha = 0.82 + 0.18 * r();
    x.beginPath();
    for (let i = 0; i <= st; i++) {
      const t = s + ((e - s) * i) / st,
        [px, py, g] = at(t),
        f = 0.8 + 0.2 * Math.min(1, t * 9) - 0.12 * t,
        q = o * w * f + Math.sin(t * 5 + ph) * lw * 0.4;
      const lift = dry && r() < dry * (0.05 + 0.5 * Math.max(0, t - 0.45) + (edge < 0.25 ? 0.12 : 0));
      if (lift) {
        on = false;
        continue;
      }
      const X = px - Math.sin(g) * q,
        Y = py + Math.cos(g) * q;
      on ? x.lineTo(X, Y) : x.moveTo(X, Y);
      on = true;
    }
    x.stroke();
  }
  x.restore();
}
/** ink thrown off the brush: from a point, in a direction */
export function spatter(x, px, py, dir, size, n, col, r) {
  x.fillStyle = col;
  for (let i = 0; i < n; i++) {
    const a = dir + (r() - 0.5) * 1.1,
      d = r() ** 1.5 * size,
      q = size * 0.02 * (0.15 + r() ** 4 * 1.6),
      X = px + Math.cos(a) * d,
      Y = py + Math.sin(a) * d;
    x.beginPath();
    x.ellipse(X, Y, q * (1 + r() * 1.8), q, a, 0, TAU);
    x.fill();
  }
}
/** алхан хээ, the hammer border, from (0, 0) to the right; h is its height */
export function hammer(x, n, h, lw, col) {
  x.save();
  x.strokeStyle = col;
  x.lineWidth = lw;
  x.lineJoin = 'miter';
  const u = h * 1.02;
  x.beginPath();
  x.moveTo(0, 0);
  for (let i = 0; i < n; i++) {
    const o = i * u,
      p = (a, b) => x.lineTo(o + a * u, -b * h);
    p(0, 1);
    p(0.74, 1);
    p(0.74, 0.3);
    p(0.36, 0.3);
    p(0.36, 0.64);
    x.moveTo(o, 0);
    p(1, 0);
  }
  x.stroke();
  x.restore();
}
/** a horn that rolls up: from the root outward. dir 1 turns to the right */
function horn(x, dir, s, turns = 1.35) {
  x.beginPath();
  for (let i = 0; i <= 60; i++) {
    const t = i / 60,
      a = t * turns * TAU,
      q = s * (1 - 0.8 * t);
    const X = dir * (s - q * Math.cos(a)) * 1.02,
      Y = -q * Math.sin(a) * 1.08 - s * 0.05;
    i ? x.lineTo(X, Y) : x.moveTo(X, Y);
  }
  x.stroke();
}
/** эвэр угалз: a pair of horns on one stem, a smaller pair under it, and the point between them. Middle at (0, 0) */
export function horns(x, s, lw, col) {
  x.save();
  x.strokeStyle = x.fillStyle = col;
  x.lineCap = 'butt';
  x.lineJoin = 'round';
  x.lineWidth = lw;
  for (const d of [1, -1]) {
    x.save();
    x.translate(d * lw * 0.1, 0);
    horn(x, d, s * 0.5);
    x.translate(0, s * 0.62);
    x.lineWidth = lw * 0.8;
    horn(x, d, s * 0.29, 1.25);
    x.restore();
    x.lineWidth = lw;
  }
  x.beginPath();
  x.moveTo(0, -s * 0.02);
  x.lineTo(0, s * 1.02);
  x.stroke();
  x.beginPath();
  x.moveTo(0, -s * 0.86);
  x.lineTo(lw * 1.5, -s * 0.5);
  x.lineTo(0, -s * 0.2);
  x.lineTo(-lw * 1.5, -s * 0.5);
  x.fill();
  x.restore();
}
/** a cloud as it is sewn on a deel: three curls and a long tail */
export function cloud(x, s, lw, col) {
  x.save();
  x.strokeStyle = col;
  x.lineWidth = lw;
  x.lineCap = 'round';
  for (const [dx, dy, q, d] of [
    [0, 0, 0.42, 1],
    [-0.55, 0.12, 0.32, 1],
    [0.62, 0.14, 0.3, -1],
  ]) {
    x.save();
    x.translate(dx * s, dy * s);
    x.beginPath();
    for (let i = 0; i <= 50; i++) {
      const t = i / 50,
        a = Math.PI + t * 1.45 * TAU,
        w = q * s * (1 - 0.72 * t),
        X = d * Math.cos(a) * w,
        Y = Math.sin(a) * w;
      i ? x.lineTo(X, Y) : x.moveTo(X, Y);
    }
    x.stroke();
    x.restore();
  }
  x.beginPath();
  x.moveTo(-0.87 * s, 0.14 * s);
  x.bezierCurveTo(-0.8 * s, 0.62 * s, 0.2 * s, 0.3 * s, 0.92 * s, 0.42 * s);
  x.bezierCurveTo(1.3 * s, 0.48 * s, 1.5 * s, 0.4 * s, 1.75 * s, 0.24 * s);
  x.stroke();
  x.restore();
}
/** the head of a war banner: three points and the ring under them. Its foot is at (0, 0) */
export function trident(x, s, col) {
  x.save();
  x.fillStyle = col;
  const blade = (dx, h, w, lean) => {
    x.beginPath();
    x.moveTo(dx - w, -0.3 * s);
    x.bezierCurveTo(dx - w * 1.3 + lean * 0.5, -0.55 * s, dx - w * 0.2 + lean * 1.1, -h * 0.75, dx + lean, -h);
    x.bezierCurveTo(dx + w * 0.9 + lean * 0.6, -h * 0.72, dx + w * 1.3 + lean * 0.2, -0.55 * s, dx + w, -0.3 * s);
    x.fill();
  };
  blade(0, s, 0.085 * s, 0);
  for (const d of [1, -1]) {
    x.beginPath();
    x.moveTo(d * 0.02 * s, -0.24 * s);
    x.bezierCurveTo(d * 0.3 * s, -0.24 * s, d * 0.4 * s, -0.42 * s, d * 0.3 * s, -0.86 * s);
    x.bezierCurveTo(d * 0.62 * s, -0.5 * s, d * 0.5 * s, -0.08 * s, d * 0.02 * s, -0.12 * s);
    x.fill();
  }
  x.fillRect(-0.05 * s, -0.36 * s, 0.1 * s, 0.4 * s);
  x.beginPath();
  x.ellipse(0, 0.02 * s, 0.17 * s, 0.045 * s, 0, 0, TAU);
  x.fill();
  x.restore();
}
/** nine strands of horsehair hanging from a line, blown to one side */
export function strands(x, w, h, lean, col, r, n = 9) {
  for (let i = 0; i < n; i++) {
    const o = (i / (n - 1) - 0.5) * w,
      l = h * (0.72 + 0.28 * r()),
      P = [];
    for (let k = 0; k <= 12; k++) {
      const t = k / 12;
      P.push([o + lean * t * t * h + Math.sin(t * 4 + i) * w * 0.012, t * l]);
    }
    brush(x, P, (w / n) * 0.62, col, r, 0.75, 9);
  }
}
/** what answers her drum when it answers in earnest: h tall, standing on (0, 0). Antlers, a long neck, more legs than it should have.
    look 0: it stands and does not care; 1: it has turned its head, and has eyes */
export function beast(x, h, seed, col, eye, look, d) {
  const r = rng(seed * 7919 + 13),
    n = 5 + Math.floor(r() * 4),
    line = (w0, w1, ...p) => {
      // a limb: a thin wedge through the points
      const L = [],
        Q = [];
      p.forEach(([a, b], i) => {
        const [c, e] = p[Math.min(i + 1, p.length - 1)],
          [f, g] = p[Math.max(i - 1, 0)],
          t = Math.atan2(e - g, c - f),
          w = (w0 + ((w1 - w0) * i) / (p.length - 1)) / 2;
        L.push([a - Math.sin(t) * w, b + Math.cos(t) * w]);
        Q.unshift([a + Math.sin(t) * w, b - Math.cos(t) * w]);
      });
      poly(x, col, ...L, ...Q);
    };
  x.save();
  // body: a hunched back on stilts
  const by = -h * 0.5,
    bw = h * (0.15 + r() * 0.05);
  x.fillStyle = col;
  x.beginPath();
  x.moveTo(-d * bw * 1.25, by + h * 0.03);
  x.bezierCurveTo(-d * bw * 1.2, by - h * 0.16, d * bw * 0.2, by - h * 0.17, d * bw, by - h * 0.05);
  x.bezierCurveTo(d * bw * 0.9, by + h * 0.05, -d * bw * 0.4, by + h * 0.1, -d * bw * 1.25, by + h * 0.03);
  x.fill();
  for (let i = 0; i < n; i++) {
    const o = (i / (n - 1) - 0.5) * 2,
      a = o * bw * 0.95,
      kn = a + o * h * 0.06 + (r() - 0.5) * h * 0.09,
      f = a + o * h * 0.1 + (r() - 0.5) * h * 0.05;
    line(h * 0.034, h * 0.009, [a * 0.9, by - h * 0.06], [kn, by * (0.5 + r() * 0.14)], [kn + (f - kn) * 0.6, by * 0.24], [f, 0]);
  }
  // neck and head
  const nx = d * bw * (1.15 + r() * 0.35),
    ny = -h * (0.72 + r() * 0.05);
  line(h * 0.085, h * 0.04, [d * bw * 0.62, by - h * 0.05], [d * bw * 1.15, by - h * 0.13], [nx, ny]);
  x.translate(nx, ny);
  x.rotate(look ? (r() - 0.5) * 0.5 : d * 0.35);
  x.beginPath();
  if (look) {
    x.moveTo(-h * 0.034, -h * 0.03);
    x.quadraticCurveTo(0, -h * 0.05, h * 0.034, -h * 0.03);
    x.quadraticCurveTo(h * 0.022, h * 0.035, 0, h * 0.066);
    x.quadraticCurveTo(-h * 0.022, h * 0.035, -h * 0.034, -h * 0.03);
  } else {
    x.moveTo(-d * h * 0.03, -h * 0.03);
    x.quadraticCurveTo(d * h * 0.04, -h * 0.045, d * h * 0.095, h * 0.012);
    x.quadraticCurveTo(d * h * 0.02, h * 0.035, -d * h * 0.02, h * 0.02);
  }
  x.fill();
  const fork = (a, b, g, len, w, k) => {
    const c = a + Math.cos(g) * len,
      e = b + Math.sin(g) * len,
      m = g + (r() - 0.5) * 0.35;
    line(w, w * 0.55, [a, b], [(a + c) / 2 + Math.cos(m) * len * 0.04, (b + e) / 2 - len * 0.05], [c, e]);
    if (k) {
      fork(c, e, g - 0.42 - r() * 0.3, len * 0.72, w * 0.62, k - 1);
      fork(c, e, g + 0.34 + r() * 0.3, len * 0.66, w * 0.6, k - 1);
    }
  };
  for (const s of [1, -1]) fork(s * h * 0.018, -h * 0.03, -Math.PI / 2 + s * (0.62 + r() * 0.2), h * 0.088, h * 0.017, 2);
  if (look) {
    x.fillStyle = eye;
    for (const s of [1, -1]) {
      x.beginPath();
      x.ellipse(s * h * 0.0155, -h * 0.006, h * 0.0085, h * 0.0055, s * 0.35, 0, TAU);
      x.fill();
    }
  }
  x.restore();
}
let GRAIN;
/** paper: a tile of specks, laid over flat colour */
export function grain(x, W, H, a) {
  if (!GRAIN) {
    GRAIN = document.createElement('canvas');
    GRAIN.width = GRAIN.height = 192;
    const g = GRAIN.getContext('2d'),
      d = g.createImageData(192, 192),
      r = rng(71);
    for (let i = 0; i < d.data.length; i += 4) {
      const v = r();
      d.data[i] = d.data[i + 1] = d.data[i + 2] = v > 0.5 ? 255 : 0;
      d.data[i + 3] = Math.abs(v - 0.5) ** 3 * 8 * 255;
    }
    g.putImageData(d, 0, 0);
  }
  x.save();
  x.globalAlpha = a;
  x.fillStyle = x.createPattern(GRAIN, 'repeat');
  x.fillRect(0, 0, W, H);
  x.restore();
}
export const poly = (x, col, ...p) => {
  x.fillStyle = col;
  x.beginPath();
  p.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b)));
  x.fill();
};
/** the largest size at which a word is not wider than w and not taller than h */
export function fit(x, text, w, h) {
  x.font = `italic 900 100px ${FONT}`;
  const m = x.measureText(text),
    q = m.actualBoundingBoxRight + m.actualBoundingBoxLeft,
    cap = m.actualBoundingBoxAscent || 66;
  const size = Math.min((w / q) * 100, (h / cap) * 100);
  return { size, w: (q * size) / 100, h: (cap * size) / 100, d: (Math.max(0, m.actualBoundingBoxDescent - 3) * size) / 100 }; // d: the feet of Д and Ц
}
export function word(x, text, size, col) {
  x.font = `italic 900 ${size}px ${FONT}`;
  x.fillStyle = col;
  x.fillText(text, 0, 0);
}

// ---------- the figure
const PRINT = `varying vec2 u;uniform sampler2D m;uniform vec2 px,dir;uniform vec3 ink,rimC,line,flatC;uniform float rimW,lineW,flatK,tone;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
vec3 srgb(vec3 c){return mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));}
void main(){vec4 s=texture2D(m,u);float a=s.a;vec3 c=clamp(srgb(s.rgb/max(a,.004)),0.,1.);
float L=dot(c,vec3(.32,.56,.12)),wob=n(u/px*.045)*.7+n(u/px*.16)*.3;
float lo=smoothstep(.23,.32,L+(wob-.5)*.05),mi=smoothstep(.44,.54,L+(wob-.5)*.06),hi=smoothstep(.80,.88,L);
vec3 sat=clamp(mix(vec3(L),c,1.24),0.,1.);
vec3 p=mix(mix(ink,sat,.42+.3*L),sat*.88,lo);p=mix(p,min(sat*1.16+.02,vec3(1.)),mi);p=mix(p,mix(p,vec3(1.,.98,.93),.55),hi);
p=mix(c,p,tone);
float hatch=step(.62,fract((gl_FragCoord.x+gl_FragCoord.y)*.5*px.y*110.))*(1.-lo)*tone;p=mix(p,ink,hatch*.35);
float w=rimW*(.45+1.1*wob),r1=1.-texture2D(m,u+dir*px*w).a,r2=1.-texture2D(m,u+dir*px*w*.5).a;
p=mix(p,rimC,smoothstep(.35,.65,max(r1,r2)));
p=mix(p,flatC,flatK*(1.-smoothstep(.35,.65,max(r1,r2))*step(flatK,.99)));
float o=0.;for(int i=0;i<20;i++){float g=float(i)*.31416;vec2 d=vec2(cos(g),sin(g));o=max(o,texture2D(m,u+d*px*lineW*(.55+.75*wob)).a);o=max(o,texture2D(m,u+d*px*lineW*.5).a);}
o=smoothstep(.4,.6,o);
gl_FragColor=vec4(p*a+line*o*(1.-a),max(a,o));}`;
export class Poster {
  constructor(view, host) {
    this.view = view;
    this.el = document.createElement('div');
    this.el.className = 'vp';
    this.el.setAttribute('aria-hidden', 'true');
    this.el.innerHTML = '<canvas></canvas><canvas></canvas><canvas></canvas>';
    host.prepend(this.el);
    [this.back, this.fig, this.front] = this.el.children;
    this.clear();
  }
  /** how many pixels the poster has: sharp on a phone, never more than it can use */
  measure() {
    const w = innerWidth,
      h = innerHeight,
      k = Math.min(Math.max(devicePixelRatio || 1, 1), 2, 1920 / Math.max(w, h));
    this.W = Math.round(w * k);
    this.H = Math.round(h * k);
    for (const c of [this.back, this.fig, this.front]) {
      c.width = this.W;
      c.height = this.H;
    }
    return { W: this.W, H: this.H, tall: h > w };
  }
  /** the shader and the target, made while the winner is still moving */
  ready() {
    if (this.quad) return;
    this.mat = new THREE.ShaderMaterial({
      uniforms: {
        m: { value: null },
        px: { value: new THREE.Vector2() },
        dir: { value: new THREE.Vector2(1, 1) },
        ink: { value: new THREE.Color() },
        rimC: { value: new THREE.Color() },
        line: { value: new THREE.Color() },
        flatC: { value: new THREE.Color() },
        rimW: { value: 6 },
        lineW: { value: 5 },
        flatK: { value: 0 },
        tone: { value: 1 },
      },
      vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: PRINT,
      depthTest: false,
      depthWrite: false,
      blending: THREE.NoBlending,
    });
    this.quad = new THREE.Scene();
    const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.mat);
    q.frustumCulled = false;
    this.quad.add(q);
    this.eye = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.view.r.compile(this.quad, this.eye);
  }
  /** a target asks for other shaders than the screen does: have them built while the winner is still moving, not at the freeze */
  warm(...things) {
    const { r, scene, cam } = this.view,
      rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType });
    r.setRenderTarget(rt);
    for (const o of things) r.compileAsync(o, cam, scene).catch(() => {});
    r.setRenderTarget(null);
    rt.dispose();
  }
  /** cuts the given things out of the world, one cut for every entry of passes: [things, look], and lays them on a canvas in that order */
  shoot(passes, o) {
    const { view, W, H } = this,
      { r, scene, cam, stage: st } = view,
      rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 }),
      was = {
        bg: scene.background,
        fog: scene.fog && [scene.fog.near, scene.fog.far],
        rim: toonUniforms.rimColor.value.clone(),
        dir: toonUniforms.rimDir.value.clone(),
        key: [st.key.color.clone(), st.key.intensity, st.key.position.clone(), st.key.target.position.clone()],
        hemi: [st.hemi.color.clone(), st.hemi.groundColor.clone(), st.hemi.intensity],
        spots: [st.flash.intensity, st.hearth.intensity],
        alpha: r.getClearAlpha(),
        col: r.getClearColor(new THREE.Color()),
        pr: r.getPixelRatio(),
        see: scene.children.map((q) => [q, q.visible]),
      },
      U = this.mat.uniforms,
      [lx, ly] = o.light,
      at = o.at;
    scene.background = null;
    if (scene.fog) [scene.fog.near, scene.fog.far] = [1e5, 1e6];
    st.flash.intensity = st.hearth.intensity = 0;
    st.key.color.set(o.key || '#fff6e6');
    st.key.intensity = o.keyI ?? 3.4;
    st.key.position
      .set(lx * 5, ly * 5 + 1.5, o.front ?? 3.2)
      .applyQuaternion(cam.quaternion)
      .add(at);
    st.key.target.position.copy(at);
    st.key.target.updateMatrixWorld();
    st.hemi.color.set(o.sky || '#ffffff');
    st.hemi.groundColor.set(o.ground || '#404050');
    st.hemi.intensity = o.hemiI ?? 0.75;
    toonUniforms.rimColor.value.set(o.rim).multiplyScalar(o.rimI ?? 1.8);
    toonUniforms.rimDir.value.set(lx, ly, -0.55).normalize();
    const x = this.fig.getContext('2d');
    r.setPixelRatio(1);
    r.setSize(W, H, false);
    r.setClearColor(0x000000, 0);
    U.px.value.set(1 / W, 1 / H);
    U.dir.value.set(lx, ly).normalize();
    for (const [list, look] of passes) {
      for (const [q] of was.see) q.visible = q.isLight || list.includes(q);
      r.setRenderTarget(rt);
      r.clear();
      r.render(scene, cam);
      r.setRenderTarget(null);
      const l = { ...o, ...look },
        raw = (c, v) => c.value.set(v).convertLinearToSRGB(); // the print works in the colours of the screen
      raw(U.ink, l.ink);
      raw(U.rimC, l.rim);
      raw(U.line, l.line || l.ink);
      raw(U.flatC, l.flat || l.ink);
      U.flatK.value = l.flat ? 1 : 0;
      U.rimW.value = (l.rimW ?? 0.009) * H;
      U.lineW.value = (l.lineW ?? 0.006) * H;
      U.tone.value = l.tone ?? 1;
      U.m.value = rt.texture;
      r.clear();
      r.render(this.quad, this.eye);
      x.globalAlpha = l.a ?? 1;
      x.drawImage(r.domElement, 0, 0);
      x.globalAlpha = 1;
    }
    U.m.value = null;
    rt.dispose();
    for (const [q, v] of was.see) q.visible = v;
    scene.background = was.bg;
    if (was.fog) [scene.fog.near, scene.fog.far] = was.fog;
    toonUniforms.rimColor.value.copy(was.rim);
    toonUniforms.rimDir.value.copy(was.dir);
    st.key.color.copy(was.key[0]);
    st.key.intensity = was.key[1];
    st.key.position.copy(was.key[2]);
    st.key.target.position.copy(was.key[3]);
    st.hemi.color.copy(was.hemi[0]);
    st.hemi.groundColor.copy(was.hemi[1]);
    st.hemi.intensity = was.hemi[2];
    [st.flash.intensity, st.hearth.intensity] = was.spots;
    r.setClearColor(was.col, was.alpha);
    r.setPixelRatio(was.pr);
    r.setSize(innerWidth, innerHeight, false);
  }
  clear() {
    this.el.className = 'vp';
    this.el.style.opacity = '';
    for (const c of [this.back, this.fig, this.front]) c.width = c.height = 1; // gives the memory back
  }
}
