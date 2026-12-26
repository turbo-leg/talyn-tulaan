// The home page: the name of the game in the upright Mongol script, as tall as the screen, and one fighter who stands
// in front of it with the first light behind them. The words, the menu and the sizes are in index.html: the page lays out
// two empty boxes (#hB for the script, #hH for the fighter), and what is drawn here fills them at every size of screen.
import * as THREE from 'three';
import { BICHIG } from './bichig.js';
import { toonUniforms } from './toon.js';
const C = (h) => new THREE.Color(h),
  clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)),
  io = (t) => ((t = clamp(t)), t * t * (3 - 2 * t)),
  span = (t, a, b) => io((t - a) / (b - a));
const FOV = 26,
  TAN = Math.tan((FOV * Math.PI) / 360),
  EYE = 0.5, // the camera is at the height of their knees
  BACK = 2.6, // how far behind the fighter the script hangs
  STEMS = 150, // from one stem to the other, in the units of js/bichig.js; the box in index.html has the shape that comes of it
  LEFT = BICHIG.title1.s,
  TALL = BICHIG.title2.h,
  WRITE = 1.6, // seconds: the brush
  INK = '#05070f',
  FELT = '#f8f1e2';
/** the hour before the sun: everything is ink and blue, and the only light is behind the fighter */
const DAWN = {
    sky: ['#02040a', '#06163a', '#2a6ab8'],
    stars: 0,
    sun: [0.3, 0.1, '#3f78c4', 0],
    cloud: ['#0a1c42', 0.1],
    key: ['#e6f0ff', 3.2],
    hemi: ['#86a6da', '#0c1430', 0.95],
    fog: ['#0d2146', 8, 50],
    ground: ['#070d1c', '#050913', '#0a1222'],
    grass: ['#02040a', '#24406c'],
    mt: '#3a5580',
    rim: '#ffffff',
    off: [2.6, 3.4, -5.2],
    aim: [0, 0.8, 0],
    reach: 5,
    wx: 1,
  },
  NIGHT = {
    ...DAWN,
    sky: [INK, '#050918', '#0a1530'],
    sun: [0.3, 0.1, '#060c1a', 0],
    cloud: ['#060b18', 0.1],
    key: ['#e6f0ff', 0],
    hemi: ['#6f93cc', '#0c1430', 0.1],
    fog: ['#070d1c', 10, 70],
    grass: ['#03060e', '#091226'],
    mt: '#1c2438',
    rim: '#000000',
  };

/** a pose of js/cine.js, in degrees */
const BROAD = (a, t) => ({
  full: 1,
  sp: [2 + Math.sin(t * 1.7) * 0.9, 0, 0],
  ch: [-3, 0, 0],
  aL: [6, 0, -24],
  aR: [6, 0, 24],
  fL: [0, -34, 0],
  fR: [0, 34, 0],
  tL: [-3, 0, 13],
  tR: [-3, 0, -13],
  kL: [0, 0, -13],
  kR: [0, 0, 13],
});
/** how somebody stands when nobody has to be impressed: what they do, turned how far, how tall the picture has to be */
const STANCE = {
    khuder: ['stand', -0.3, 1.76, BROAD], // his feet apart and nothing in his hands: a wrestler before the first hold
    tselmeg: ['hug', -0.42, 1.9], // her drum against her chest
    nomin: ['win', 0.2, 1.85], // the falcon comes back to her hand
    tomor: ['win', 0.15, 1.85], // the sabre is out and points at the ground
    salkhi: ['stand', -0.45, 2.5],
    mangas: ['stand', -0.3, 2.2, BROAD],
  },
  AWAY = [-5, 2.4, 6];

/** the outline of a word (only M, L, C and Z, all absolute) as a flat mesh, y up from the top of the word */
function word(key) {
  const p = new THREE.ShapePath();
  for (const [, c, a] of BICHIG[key].d.matchAll(/([MLCZ])([^MLCZ]*)/g)) {
    const n = (a.match(/-?[\d.]+/g) || []).map((v, i) => (i % 2 ? -v : +v));
    if (c === 'M') p.moveTo(n[0], n[1]);
    for (let i = 0; c === 'L' && i < n.length; i += 2) p.lineTo(n[i], n[i + 1]);
    for (let i = 0; c === 'C' && i < n.length; i += 6) p.bezierCurveTo(n[i], n[i + 1], n[i + 2], n[i + 3], n[i + 4], n[i + 5]);
  }
  return new THREE.ShapeGeometry(p.toShapes(true), 10);
}

/** the same two words for the page itself, for as long as the game is still loading */
export const ghost = () =>
  `<svg viewBox="0 0 ${LEFT + STEMS + BICHIG.title2.w - BICHIG.title2.s} ${TALL}" aria-hidden="true"><path d="${BICHIG.title1.d}"/><path transform="translate(${LEFT + STEMS - BICHIG.title2.s})" d="${BICHIG.title2.d}"/></svg>`;

export class Home {
  constructor({ view, cine, box, hero }) {
    Object.assign(this, { view, cine, box, hero, p: 0, gust: 0, t: 0, calm: view.calm });
    addEventListener('pointerdown', () => this.skip(), { passive: true });
    addEventListener('keydown', () => this.skip());
  }
  /** the whole name is there at once */
  skip() {
    if (this.on) this.p = 1;
  }
  make() {
    this.u = {
      t: { value: 0 },
      p: { value: 0 },
      g: { value: 0 },
      sway: { value: 0 },
      felt: { value: C(FELT) },
      far: { value: C('#7fa6d8') },
    };
    this.script = new THREE.Group();
    // depthTest off and an order of its own: it hangs over the land, and the fighter stands in front of it. Neither this nor the
    // light is called transparent, because three.js draws what is transparent after everybody else
    [
      ['title1', LEFT, 0, 0.62],
      ['title2', LEFT + STEMS, 0.36, 1],
    ].forEach(([k, stem, a, b]) => {
      const m = new THREE.Mesh(
        word(k),
        new THREE.ShaderMaterial({
          depthTest: false,
          depthWrite: false,
          uniforms: { ...this.u, w: { value: new THREE.Vector4(BICHIG[k].s, BICHIG[k].h, a, b) } },
          vertexShader: `uniform float t,sway;uniform vec4 w;varying vec2 q;varying float f;
          void main(){vec3 s=position;q=vec2(s.x-w.x,-s.y);float h=q.y/${TALL.toFixed(1)};
          float a=t*.55+h*2.6+w.z*2.;s.x+=sway*h*h*(sin(a)*3.4+sin(a*2.3+1.)*1.2);f=cos(a)*h*sway;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(s,1.);}`,
          fragmentShader: `uniform float t,p,g;uniform vec3 felt,far;uniform vec4 w;varying vec2 q;varying float f;
          float h1(float n){return fract(sin(n*91.7)*43758.5);}
          float n1(float x){float i=floor(x),k=fract(x);return mix(h1(i),h1(i+1.),k*k*(3.-2.*k));}
          void main(){float y=q.y/w.y,k=(p-w.z)/(w.w-w.z)*1.22;
          float o=y+abs(q.x)*.0011+(n1(q.x*1.7)*.6+n1(q.x*.45)*.4)*.075;if(o>k){gl_FragColor=vec4(.0037,.0091,.0331,1.);
          #include <colorspace_fragment>
          return;}
          float wet=smoothstep(.16,.0,k-o)*step(k,1.21);
          vec3 c=mix(felt,far,smoothstep(.6,1.05,y)*.16);c*=1.+f*.05;
          c+=vec3(.10,.13,.18)*exp(-pow((y+.25-g*1.5)*6.,2.))*step(.001,g);
          gl_FragColor=vec4(c*(1.-wet*.3),1.);
          #include <colorspace_fragment>
          }`,
        }),
      );
      m.position.x = stem - BICHIG[k].s;
      m.renderOrder = 1;
      m.frustumCulled = false;
      m.userData.shared = 1; // js/cine.js takes the set down, but this is kept for the next time
      this.script.add(m);
    });
    // the first light: it stands behind the hills, right behind the fighter, and climbs like the flame of a lamp
    this.halo = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.ShaderMaterial({
        depthWrite: false,
        // like two slides laid over each other: it can only become white, never another colour
        blending: THREE.CustomBlending,
        blendSrc: THREE.OneFactor,
        blendDst: THREE.OneMinusSrcColorFactor,
        uniforms: { t: this.u.t, k: { value: 0 }, c: { value: C('#5fa2ee') }, d: { value: C('#f2f4f6') } },
        vertexShader: 'varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: `varying vec2 q;uniform float t,k;uniform vec3 c,d;
        float h(float n){return fract(sin(n*91.7)*43758.5);}
        float n(float x){float i=floor(x),f=fract(x);return mix(h(i),h(i+1.),f*f*(3.-2.*f));}
        void main(){float ray=n(q.x*7.+t*.11)*.6+n(q.x*19.-t*.17)*.4;
        float r=length(q*vec2(1.,.72)),e=exp(-r*r*6.)*(.62+.6*ray*smoothstep(-.1,.7,q.y)),i=exp(-dot(q*vec2(1.,1.5),q*vec2(1.,1.5))*38.);
        float w=smoothstep(1.,.6,abs(q.x))*smoothstep(1.,.5,abs(q.y));
        gl_FragColor=vec4(min((c*e*.85+d*i*1.2)*w*k,1.),1.);
        #include <colorspace_fragment>
        }`,
      }),
    );
    this.halo.renderOrder = -5; // after the sky, before the land
    this.halo.frustumCulled = false;
    this.halo.userData.shared = 1;
  }
  /** first: the page has just opened; still: nothing is written, everything is there */
  open({ still } = {}) {
    const v = this.view;
    if (!this.script) this.make();
    this.on = true;
    this.p = still || v.calm ? 1 : 0;
    this.speed = this.seen ? 2 : 1; // the second time it takes half as long
    this.seen = true;
    this.gust = 0;
    this.lit = -1;
    const id = this.hero(),
      [act, yaw = -0.42, tall, over] = STANCE[id] || ['stand'],
      me = { id, yaw, do: act, tt: act === 'win' ? v.frames[id].win.n - 1 : 40, gaze: AWAY, over },
      shot = {
        cuts: [
          {
            set: 'orkhon',
            time: 'night',
            hide: 'all',
            look: NIGHT,
            cast: { me },
            build: (s) => {
              s.g.add(this.script, this.halo);
              this.hills = s.stage.g.children.filter((o) => s.stage.u.mt.includes(o.material));
              this.hills.forEach((o) => (o.scale.y = 0.42)); // low hills: the sky belongs to the script
              s.a.me.root.traverse((o) => o.isMesh && (o.renderOrder = 2));
            },
          },
        ],
      };
    v.mode = 'cut';
    this.cine.begin([shot]);
    this.cine.shot(shot);
    this.me = v.actors[0];
    this.tall = tall || Math.max(1.75, this.me.c.h);
    this.cine.lens = v.shot = { at: (P, T, dt, asp) => this.camera(P, T, asp), fov: FOV, lift: 0, roll: 0 };
    this.tick(0);
  }
  close() {
    this.on = false;
    this.hills?.forEach((o) => (o.scale.y = 1));
    this.hills = null;
  }
  /** another line of the menu is lit: a gust, a glint down the script, and they look at you if it is you they are going to fight */
  react(k) {
    if (!this.on || k === this.key) return;
    this.key = k;
    if (this.me) this.me.look2 = /^(cpu|two|arcade|train|learn)$/.test(k) ? 'cam' : AWAY;
    if (!this.view.calm) this.gust = 1;
  }
  tick(dt) {
    if (!this.on) return;
    const v = this.view,
      st = v.stage,
      s = this.cine.s;
    if (!s) return;
    this.t += dt;
    this.p = Math.min(1, this.p + (dt / WRITE) * this.speed);
    this.gust = Math.max(0, this.gust - dt / 0.9);
    const g = this.gust,
      blow = Math.sin(Math.PI * Math.pow(g, 0.6)),
      lit = span(this.p, 0.45, 1);
    this.u.t.value = this.t + blow * 0.4;
    this.u.p.value = this.p >= 1 ? 9 : this.p;
    this.u.g.value = g ? 1 - g : 0;
    this.u.sway.value = v.calm ? 0 : 1 + blow * 0.8;
    s.wind = v.calm ? 0.3 : 1.5 + 0.5 * Math.sin(this.t * 0.7) + 0.25 * Math.sin(this.t * 1.9) + blow * 1.2;
    if (lit !== this.lit) {
      st.look(NIGHT, DAWN, lit);
      this.lit = lit;
    }
    st.breath.value = v.calm ? 0.3 : 0.8 + blow * 1.2;
    toonUniforms.rimDir.value.set(0.15, 0.4, 0.5).normalize();
    toonUniforms.rimColor.value.set('#e4f0ff').multiplyScalar(lit * (1.7 + blow * 0.6));
    this.halo.material.uniforms.k.value = lit * (1 + blow * 0.3 + (v.calm ? 0 : 0.05 * Math.sin(this.t * 1.1)));
    this.cine.tick(dt, 0);
  }
  /** the lens looks straight ahead and is shifted, as for a building: everything that is upright stays upright */
  camera(P, T, asp) {
    const W = innerWidth,
      H = innerHeight,
      b = this.box('#hB'),
      h = this.box('#hH'),
      tall = this.tall,
      d = (tall * H) / (h.height * 2 * TAN),
      nx = ((h.left + h.width / 2) / W) * 2 - 1,
      foot = 1 - (2 * h.bottom) / H,
      lift = (foot + EYE / (d * TAN)) / 2,
      cx = -nx * d * TAN * asp,
      drift = this.view.calm ? 0 : 1;
    this.view.shot.lift = lift;
    P.set(cx + Math.sin(this.t * 0.21) * 0.05 * drift, EYE + Math.sin(this.t * 0.17) * 0.02 * drift, d);
    T.set(P.x, P.y, 0);
    // the script fills its box
    const D = d + BACK,
      m = (2 * D * TAN) / H, // metres to a pixel, there
      k = (b.height * m) / TALL;
    this.script.scale.set(k, k, 1);
    this.script.position.set(cx + (b.left - W / 2) * m, EYE + (H / 2 - b.top) * m - 2 * lift * D * TAN, -BACK);
    const far = 110 + d,
      f = (2 * far * TAN) / H,
      S = Math.min(H, W * 0.8);
    this.halo.position.set(P.x + (h.left + h.width / 2 - W / 2) * f, P.y + -0.05 * H * f - 2 * lift * far * TAN, -110);
    this.halo.scale.set(S * 1.5 * f, S * 1.7 * f, 1);
    const sun = this.view.stage.u.sky?.sun.value;
    sun?.set(nx * asp * TAN, 0.09, -1).normalize();
  }
}
