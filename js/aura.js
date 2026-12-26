// Presence. What the world does when one of them is there: it holds its breath, sinks, goes out of focus, goes dark. Nobody glows.
// One definition for each of them (AURA), and everything that shows who somebody is asks here:
//   entrance()   their own picture before the first round            js/scenes.js, js/main.js
//   Presence     standing still in a fight, and the last super       js/view.js
//   taste()      the choosing screen                                 js/select.js
//   khaan()      Chinggis Khaan in a scene of the story              js/scenes.js, js/suren_scenes.js, js/suren_story.js
// To give somebody new a presence: say in one sentence what the world does around them, and only them. If the sentence is
// "they glow", it is the wrong sentence.
import * as THREE from 'three';
import { MAKE, ease, span } from './cine.js';
import { CHARS } from './data.js';
import { bichig } from './bichig.js';
import { dye } from './people.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z),
  R = Math.random,
  RIGHT = Math.PI / 2,
  clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)),
  mix = (a, b, t) => a + (b - a) * t,
  io = ease.io,
  /** up between a and b, down between c and d */
  hill = (t, a, b, c, d) => span(t, a, b) * (1 - span(t, c, d)),
  hash = (n) => {
    const v = Math.sin(n * 91.7 + 3.1) * 43758.5453;
    return v - Math.floor(v);
  },
  _a = V(),
  _b = V(),
  _c = V(),
  _d = V(),
  _f = V(),
  _q = new THREE.Quaternion(),
  END = '\n#include <colorspace_fragment>\n}';

// ================================================================= things the pictures are made of
/** the hair that was cut: long white strands that stream from the ring of her banner, in a wind that nobody else has.
 *  flow(k, t, from, dir): how much of it is there, seconds, the ring, which way */
function streamer(n = 64, len = 3.4, w = 0.012) {
  const P = 18,
    g = new THREE.BufferGeometry(),
    ix = [],
    us = [];
  for (let i = 0; i < n; i++)
    for (let j = 0; j < P; j++) {
      us.push(j / (P - 1), j / (P - 1));
      if (j < P - 1) {
        const o = (i * P + j) * 2;
        ix.push(o, o + 1, o + 2, o + 1, o + 3, o + 2);
      }
    }
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * P * 6), 3).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute('u', new THREE.Float32BufferAttribute(us, 1));
  g.setIndex(ix);
  const m = new THREE.Mesh(
    g,
    new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      transparent: true,
      depthWrite: false,
      uniforms: { k: { value: 0 }, c: { value: new THREE.Color('#ffffff') } },
      vertexShader: 'attribute float u;varying float v;void main(){v=u;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying float v;uniform float k;uniform vec3 c;void main(){gl_FragColor=vec4(c,k*(1.-v*v*v)*.95);${END}`,
    }),
  );
  m.frustumCulled = false;
  m.renderOrder = 9;
  m.flow = (k, t, h, d = 1, lift = 0, back = 0) => {
    const b = g.attributes.position;
    m.material.uniforms.k.value = clamp(k * 1.6);
    m.visible = k > 0.01;
    let o = 0;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.283,
        L = len * (0.55 + 0.45 * hash(i)) * (0.25 + 0.75 * k),
        x0 = h.x + Math.cos(a) * 0.2,
        z0 = h.z + Math.sin(a) * 0.2,
        ph = hash(i + 7) * 1.4;
      for (let j = 0; j < P; j++) {
        const u = j / (P - 1),
          // one long slow wave runs through all of them; each is a little late
          s = Math.sin(t * 2.1 - u * 4.6 + ph) * 0.17 * u + Math.sin(t * 3.7 - u * 9 + i) * 0.035 * u,
          x = x0 + d * L * u ** 1.12 * (0.95 - 0.12 * s),
          y = h.y - 0.36 * L * u * (1 - u * 0.72) * (1.2 - 0.5 * k) + s * L * 0.42 + lift * u * u * L,
          z = z0 + Math.cos(t * 1.6 - u * 3 + ph * 3) * 0.12 * u * L + (hash(i + 3) - 0.5) * 0.5 * u - back * Math.min(1, u * 3),
          r = w * (0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, u * 0.9 + 0.12)));
        b.setXYZ(o++, x, y - r, z);
        b.setXYZ(o++, x + r * 0.3, y + r, z);
      }
    }
    b.needsUpdate = true;
  };
  return m;
}
/** everything out of focus except one round place. The picture is drawn small, softened, and laid over the sharp one with a hole in it.
 *  It costs one small picture more for as long as it is there, and it is only ever there for a second */
function haze(view) {
  const W = 320,
    mk = () => new THREE.WebGLRenderTarget(W, 180, { type: THREE.HalfFloatType }),
    A = mk(),
    B = mk(),
    C = mk(),
    eye = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1),
    soft = new THREE.ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      uniforms: { m: { value: null }, d: { value: new THREE.Vector2() } },
      vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:
        'varying vec2 u;uniform sampler2D m;uniform vec2 d;void main(){vec4 c=vec4(0.);float w=0.;for(int i=-7;i<=7;i++){float k=exp(-float(i*i)*.045);c+=texture2D(m,u+d*float(i))*k;w+=k;}gl_FragColor=c/w;}',
    }),
    quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), soft),
    sc = new THREE.Scene(),
    m = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.ShaderMaterial({
        transparent: true,
        depthTest: false,
        depthWrite: false,
        uniforms: { m: { value: C.texture }, at: { value: new THREE.Vector3() }, r: { value: new THREE.Vector2(0.2, 0.1) }, k: { value: 1 }, asp: { value: 1 }, tone: { value: 1 } }, // prettier-ignore
        vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
        fragmentShader: `varying vec2 u;uniform sampler2D m;uniform vec3 at;uniform vec2 r;uniform float k,asp,tone;void main(){vec2 q=(u-at.xy)*vec2(asp,1.);float a=smoothstep(.75,1.7,length(q/r));gl_FragColor=vec4(texture2D(m,u).rgb*tone,a*k);${END}`,
      }),
    );
  sc.add(quad);
  m.frustumCulled = false;
  m.renderOrder = 40;
  let busy = false;
  m.blur = 1;
  m.onBeforeRender = (r, scene, cam) => {
    if (busy) return;
    busy = true;
    m.visible = false;
    const was = r.getRenderTarget(),
      auto = r.shadowMap.autoUpdate;
    r.shadowMap.autoUpdate = false;
    r.setRenderTarget(A);
    r.clear();
    r.render(scene, cam);
    for (let i = 0; i < 2; i++) {
      soft.uniforms.m.value = i ? C.texture : A.texture;
      soft.uniforms.d.value.set((m.blur * (1 + i)) / W, 0);
      r.setRenderTarget(B);
      r.render(sc, eye);
      soft.uniforms.m.value = B.texture;
      soft.uniforms.d.value.set(0, (m.blur * (1 + i)) / 180);
      r.setRenderTarget(C);
      r.render(sc, eye);
    }
    r.setRenderTarget(was);
    r.shadowMap.autoUpdate = auto;
    m.visible = true;
    busy = false;
  };
  m.free = () => {
    for (const t of [A, B, C]) t.dispose();
    soft.dispose();
    quad.geometry.dispose();
  };
  m.aim = (p) => {
    _a.copy(p).project(view.cam);
    m.material.uniforms.at.value.set(_a.x * 0.5 + 0.5, _a.y * 0.5 + 0.5, 0);
    m.material.uniforms.asp.value = view.cam.aspect;
  };
  return m;
}
/** the shadow of a falcon on the ground: the shape of a bird, wings out, soft at the edge */
function birdShade() {
  return new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1).rotateX(-RIGHT),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -3,
      uniforms: { a: { value: 0.6 }, f: { value: 0 } },
      vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec2 u;uniform float a,f;void main(){vec2 p=vec2(abs(u.x),u.y);float s=1.-.34*abs(f);p.x/=s;
float body=length(p*vec2(5.4,1.75)-vec2(0.,.12))-.72;float top=.30-.30*p.x*p.x+.22*sin(p.x*3.1),low=.02+.10*p.x-.30*pow(p.x,2.)*.4-.12*step(.1,p.x)*(.5+.5*cos(p.x*46.))*smoothstep(.45,.95,p.x);
float wing=max(max(p.y-top,low-p.y),p.x-.97)*2.2;vec2 t=vec2(p.x,-p.y);float tail=max(max(t.x-(.05+.20*smoothstep(.35,.95,t.y)),t.y-.86),.2-t.y)*3.;
float d=min(min(body,wing),tail);gl_FragColor=vec4(.03,.03,.07,smoothstep(.16,-.10,d)*a);${END}`,
    }),
  );
}
/** the shape of a person lying on the ground: a shadow that is not made by the light. `kind` 0 to 1 gives it horns, arm 0 to 1 raises one arm */
const SHAPE = `float seg(vec2 p,vec2 a,vec2 b,float r,float s){vec2 q=p-a,d=b-a;float t=clamp(dot(q,d)/dot(d,d),0.,1.);return length(q-d*t)-mix(r,s,t);}
float man(vec2 p,float kind,float arm,float t){float sk=max(abs(p.x)-mix(.27,.10,smoothstep(.0,.62,p.y)),p.y-.62);sk=max(sk,-p.y);float d=min(sk,seg(p,vec2(0.,.55),vec2(0.,.76),.12,.13));d=min(d,seg(p,vec2(-.13,.77),vec2(.13,.77),.055,.055));d=min(d,length((p-vec2(0.,.99))*vec2(1.12,1.))-.082);d=min(d,seg(p,vec2(0.,.8),vec2(0.,.95),.045,.045));
for(int i=0;i<2;i++){float g=i==0?1.:-1.,u=i==0?arm:arm*.0;vec2 s=vec2(g*.15,.76),e=mix(vec2(g*.23,.55),vec2(g*.34,.92),u),h=mix(vec2(g*.22,.34),vec2(g*.40+.02*sin(t*5.),1.24),u);d=min(d,min(seg(p,s,e,.043,.032),seg(p,e,h,.032,.022)));
d=min(d,seg(p,vec2(g*.05,1.05),vec2(g*.13,1.17),.018*kind,.014*kind)+(1.-kind)*.3);d=min(d,seg(p,vec2(g*.13,1.17),vec2(g*.10,1.34),.014*kind,.002)+(1.-kind)*.3);d=min(d,seg(p,vec2(g*.13,1.17),vec2(g*.22,1.27),.011*kind,.002)+(1.-kind)*.3);}return d;}`;
function manShade(col = '#07060c') {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(1.2, 1.5).translate(0, 0.75, 0).rotateX(-RIGHT),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -3,
      uniforms: {
        a: { value: 0 },
        kind: { value: 0 },
        arm: { value: 0 },
        soft: { value: 1 },
        t: { value: 0 },
        c: { value: new THREE.Color(col) },
      },
      vertexShader:
        'varying vec2 u;void main(){u=vec2((uv.x-.5)*1.2,uv.y*1.5);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec2 u;uniform float a,kind,arm,t,soft;uniform vec3 c;${SHAPE}void main(){vec2 p=u;p.x+=.018*sin(p.y*9.+t*3.)*p.y;float d=man(p,kind,arm,t),s=mix(.006,.05,p.y/1.4*soft);gl_FragColor=vec4(c,smoothstep(s,-s,d)*a*mix(1.,.72,p.y/1.4*soft));${END}`,
    }),
  );
  m.renderOrder = 2;
  m.frustumCulled = false;
  m.u = m.material.uniforms;
  return m;
}
/** one straight line of light, as thin as an edge */
function edge() {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: THREE.AdditiveBlending,
      uniforms: { a: { value: 0 }, from: { value: 0 }, to: { value: 0 } },
      vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec2 u;uniform float a,from,to;void main(){float y=abs(u.y*2.-1.),k=smoothstep(from-.12,from+.02,u.x)*smoothstep(to+.01,to-.05,u.x);float l=smoothstep(.05,.0,y)+.30*exp(-y*9.);gl_FragColor=vec4(mix(vec3(.55,.75,1.),vec3(1.),smoothstep(.10,.0,y)),l*k*a);${END}`,
    }),
  );
  m.renderOrder = 30;
  m.frustumCulled = false;
  m.u = m.material.uniforms;
  return m;
}

/** things in the air that hang exactly where they are until somebody moves them: move(x, y, z) is how far the air has gone since the last picture */
function motes(n, [x0, x1, y0, y1, z0, z1], o = {}) {
  const p = new Float32Array(n * 3),
    q = new Float32Array(n),
    g = new THREE.BufferGeometry();
  for (let i = 0; i < n; i++) {
    p.set([hash(i) * (x1 - x0), hash(i + 99) * (y1 - y0), hash(i + 311) * (z1 - z0)], i * 3);
    q[i] = hash(i + 57);
  }
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  g.setAttribute('s', new THREE.BufferAttribute(q, 1));
  const m = new THREE.Points(
    g,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: o.add ? THREE.AdditiveBlending : THREE.NormalBlending,
      uniforms: { c: { value: new THREE.Color(o.c || '#ffffff') }, k: { value: (o.size || 0.02) * innerHeight * Math.min(devicePixelRatio, 1.75) }, a: { value: o.a ?? 1 }, f: { value: V() }, lo: { value: V(x0, y0, z0) }, sz: { value: V(x1 - x0, y1 - y0, z1 - z0) } }, // prettier-ignore
      vertexShader:
        'attribute float s;uniform float k;uniform vec3 f,lo,sz;varying float v;void main(){vec3 p=lo+mod(position+f*(.55+.9*s),sz);vec4 m=modelViewMatrix*vec4(p,1.);v=s;gl_PointSize=clamp(k*(.35+1.1*s*s)/max(-m.z,.12),1.,260.);v=min(1.,14./gl_PointSize*1.8);gl_Position=projectionMatrix*m;}',
      fragmentShader: `uniform vec3 c;uniform float a;varying float v;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(c,smoothstep(.5,mix(.0,.3,v),d)*a*(.35+.65*v));${END}`,
    }),
  );
  m.frustumCulled = false;
  m.renderOrder = 8;
  m.u = m.material.uniforms;
  m.move = (x, y, z = 0) => {
    const f = m.u.f.value;
    f.set(f.x + x, f.y + y, f.z + z);
  };
  return m;
}

/** from very near the drawn outlines are thinner, as a pen would do it */
const fine = (s, a, k) => {
  const w = a.look.ink.userData.w,
    was = w.value;
  w.value = was * k;
  s.undo.push(() => (w.value = was));
};

// ================================================================= the name, written from the top to the bottom
const CSS = `.nmB{position:fixed;z-index:1;pointer-events:none;opacity:0;color:var(--c);line-height:0}.nmB svg{display:block;height:var(--h)!important;overflow:visible}
.nmB small{position:absolute;left:50%;top:calc(100% + 1.4vh);transform:translateX(-50%);font:800 clamp(15px,2.5vh,24px)/1 var(--txt);letter-spacing:.16em;text-transform:uppercase;white-space:nowrap;margin-right:-.16em}.nmB.edge small{left:auto;right:0;transform:none}.nmB.edge.l small{right:auto;left:0}`;
let NAME;
function name(id, o, k) {
  if (!NAME) {
    document.head.append(Object.assign(document.createElement('style'), { textContent: CSS }));
    NAME = document.createElement('div');
    NAME.className = 'nmB';
    document.querySelector('#cut').append(NAME);
  }
  const L = document.documentElement.lang === 'mn' ? 1 : 0;
  if (NAME.is !== id + L) {
    NAME.is = id + L;
    NAME.innerHTML = `${bichig(id)}<small></small>`;
    NAME.lastChild.textContent = CHARS[id].name[L];
  }
  const tall = innerHeight > innerWidth;
  if (tall) o = { ...o, y: 13, ...o.tall };
  const s = NAME.style,
    svg = NAME.firstChild,
    w = clamp(k) * 104 - 2; // a wet edge that runs down
  s.setProperty('--h', `${tall ? o.h * 0.58 : o.h}vh`);
  s.setProperty('--c', o.c);
  s.left = `${(tall ? 0.5 + Math.sign(o.x - 0.5) * 0.33 : o.x) * 100}vw`;
  s.top = `${o.y ?? 16}vh`;
  s.transform = 'translateX(-50%)';
  NAME.classList.toggle('edge', tall);
  NAME.classList.toggle('l', o.x < 0.5);
  s.opacity = k > 0 ? 1 : 0;
  svg.style.maskImage = svg.style.webkitMaskImage = k >= 1 ? 'none' : `linear-gradient(to bottom,#000 ${w - 3}%,transparent ${w + 2}%)`;
  NAME.lastChild.style.opacity = span(k, 0.92, 1.3);
}
const noName = () => NAME && ((NAME.style.opacity = 0), (NAME.is = null));

// ================================================================= the pictures before a fight
/* T is seconds from the beginning of the picture, d is 1 for the one who stands on the left and looks to the right, -1 for the other one.
   dur, short  how long it is the first time, and after that: then only its end is seen
   name        x (for the left one; mirrored for the right one), y and h in parts of the picture, colour, when, how long the pen needs
   cuts        [first second, (x, d) => a cut of js/cine.js]; run(s, T) every frame. s.at(second, f) does something once */
const flat = (c, fog, o = {}) => ({ sky: c, fog, sun: [0, -1, c[2], 0.01], cloud: [c[1], 0], stars: 0, aurora: 0, ...o });
const PIC = {},
  _m = new THREE.Matrix4(),
  _e = new THREE.Euler();
/** the drum hangs in her hand */
const LOWERED = { full: 1, sp: [2, 0, 0], aL: [-8, 0, -34], aR: [-8, 0, 34], fL: [0, -24, 0], fR: [0, 24, 0] };
const NONE = {
    ...flat(['#020308', '#03050b', '#060a14'], ['#04060c', 2, 9]),
    ground: ['#05070c', '#04060a', '#06080e'],
    grass: ['#030408', '#0a0f18'],
    mt: '#05070d',
    wx: 0,
    tufts: 0,
  },
  STORM = {
    ...flat(['#07051a', '#3a2a94', '#a690f4'], ['#241b56', 6, 30]),
    key: ['#a99cf0', 1.2],
    hemi: ['#5a4cae', '#120c2c', 0.95],
    ground: ['#241f4c', '#1b173c', '#2c2656'],
    grass: ['#120e2c', '#4a3f8c'],
    mt: '#2a2260',
    rim: '#c9b8ff',
  },
  BOLT = {
    ...flat(['#cfc6ff', '#efeaff', '#ffffff'], ['#ffffff', 5, 26]),
    key: ['#ffffff', 3.2],
    hemi: ['#ffffff', '#d8d0ff', 2.2],
    ground: ['#efeaff', '#e4defa', '#f6f3ff'],
    grass: ['#b8b0dc', '#ffffff'],
    mt: new THREE.Color(9, 9, 9), // whatever colour the hills are, now they have none
    rim: '#ffffff',
    speed: 0,
  },
  /** who comes with Tselmeg: [what, x, z, size, more], seen from her */
  THEM = [
    ['fan3', -1.1, -0.9, 1.25, { pose: 'clasp' }],
    ['fan2', 1.0, -0.8, 1.2, { pose: 'hang' }],
    ['fan9', -2.1, -1.4, 1.45, { pose: 'hang' }],
    ['fan0', 2.05, -1.3, 1.4, { pose: 'hang' }],
    ['fan7', 3.0, -1.9, 1.35, { pose: 'cradle' }],
    ['fan8', -3.2, -2.0, 1.5, { pose: 'hang' }],
    ['fan5', 0.35, -1.1, 1.3, { pose: 'hang' }],
    ['fan4', 4.0, -2.4, 1.6, { pose: 'hang' }],
    ['fan3', -0.4, -1.9, 1.85, { pose: 'hang' }],
    ['fan9', 1.3, -2.1, 1.9, { pose: 'hang' }],
    ['wolf', 1.55, -0.35, 1.05, { ry: -0.5 }],
    ['wolf', -1.75, -0.5, 0.95, { ry: 0.6 }],
  ],
  DUSTY = (k, D) => ({
    ...flat(k ? ['#a8643a', '#cf8e54', '#ffd890'] : ['#4a3558', '#d8804a', '#ffdc92'], k ? ['#d9a060', 1.5, 9] : ['#e8a464', 7, 46]),
    sun: [-0.06 * D, 0.25, '#fff4cc', 0.19],
    key: ['#ffc27a', 2.3],
    hemi: ['#ffb880', '#5a3028', 1.0],
    ground: ['#a8783e', '#8a6032', '#bb8848'],
    grass: ['#6a4c24', '#dba04a'],
    mt: '#c08a5a',
    rim: '#ffe6a8',
    wx: 0,
  }),
  /** the people on both sides of Erkhem's way: [who, x, z, size] */
  LANE = [
    [0, 1.02, 0.75, 1.02],
    [4, 1.3, -0.25, 1],
    [1, 1.12, -1.1, 1],
    [3, 1.95, -0.7, 1.05],
    [5, 1.35, -2.0, 1],
    [2, 1.75, -1.7, 1],
    [4, 2.3, -1.6, 1.06],
    [0, 1.55, -2.9, 1],
    [1, 2.4, -2.7, 1.05],
    [3, 3.1, -2.3, 1.05],
  ],
  /** the shadows of Zairan: [when, which way (0 is toward us), how long, does it raise an arm, has it horns] */
  SHADES = [
    [1.0, -1.75, 1.3, 1, 0],
    [0.55, -0.8, 1.6, 0, 1],
    [0.8, 0.05, 2.0, 1, 0],
    [0.3, 0.75, 1.8, 0, 0],
    [-1, 1.4, 1.35, 0, 0],
    [1.15, 2.3, 1.2, 0, 1],
  ],
  RED = (k) => ({
    ...flat(k ? ['#020103', '#050204', '#0c0405'] : ['#3a0e14', '#a83420', '#ff8a4a'], k ? ['#040203', 2.5, 9] : ['#b04a30', 8, 40]),
    sun: [-0.1, 0.2, k ? '#1a0504' : '#ffe0a0', 0.08],
    key: ['#ffb08a', k ? 0.05 : 2.3],
    hemi: ['#d8624a', '#2a1018', k ? 0.07 : 1.3],
    ground: k ? ['#050203', '#040203', '#070304'] : ['#7a3526', '#4f1f1e', '#92492f'],
    grass: k ? ['#020101', '#0c0404'] : ['#2c1216', '#7a3020'],
    mt: k ? '#050203' : '#8a4030',
    rim: k ? '#3a0c06' : '#ff9a4a',
    wx: 0,
  });

/** no hills: only the steppe, and whoever stands on it */
const plain = (s) => {
  const L = s.stage.u.mt;
  L.forEach((m) => (m.visible = false));
  s.undo.push(() => L.forEach((m) => (m.visible = true)));
};
/** close pictures: on a tall screen the face is in the middle, and the name stands above it */
const side = (v) => (innerWidth < innerHeight ? v * 0.12 : v);
const BARE = ['falcon', 'fans', 'ger', 'pony', 'tug_white', 'tug_black', 'poles', 'ovoo', 'bones', 'fires'];

/** Süren: she plants the pole, and everything stops except the hair that was cut */
PIC.suren = {
  dur: 2.1,
  short: 1.1,
  name: { x: 0.86, y: 37, h: 41, c: '#f4efe2', tall: { y: 33 }, at: 0.9, len: 0.5 },
  cuts: [
    [
      0,
      (x, d) => ({
        hide: BARE,
        look: flat(['#26303c', '#4d5c69', '#a9b4b8'], ['#8d999f', 5, 40], {
          sun: [-0.32 * d, 0.6, '#f3f3ea', 0.27],
          key: ['#dfe8f6', 0.55],
          hemi: ['#aebccb', '#20242e', 0.62],
          ground: ['#6c7579', '#5a6468', '#858b8b'],
          grass: ['#30383d', '#87918f'],
          mt: '#42505f',
          rim: '#ffffff',
          wx: 0,
        }),
        cast: { a: { x: 0, z: 0, yaw: 0.75 * d, do: 'stand', tt: 60, gaze: [2.4 * d, 1.75, 1.5] } },
        build(s) {
          plain(s);
          s.hair = s.add(streamer(150, 4.6, 0.0085));
          s.air = s.add(motes(420, [-4, 4, 0, 4.6, -5, 2.3], { size: 0.05, c: '#ffffff' }));
        },
        run(s, T) {
          const a = s.a.a,
            still = span(T, 0.44, 0.5);
          s.at(0.44, () => {
            s.sfx('plant', 1);
            s.shake(0.08);
          });
          s.at(0.5, () => s.sfx('hairwind', 1.1));
          s.stage.speed = 2.6 * (1 - still);
          s.air.move(d * 7 * s.dt * (1 - still), -1.6 * s.dt * (1 - still));
          a.bl = 99;
          a.wind = d * mix(3, 0, still);
          s.hair.flow(0.12 + 0.88 * io(clamp((T - 0.42) / 0.8)), 1 + s.t, a.at('hoop', _a), d, 0.05);
        },
        cam: {
          fit: [0.2 * d, 1.95, 0],
          w: 0.95,
          p: (k, o, s) => o.set((0.86 - 0.04 * s.T) * d, 0.34, 2.32),
          t: (k, o) => o.set(0.66 * d, 1.93, 0),
          fov: 52,
        },
      }),
    ],
  ],
};

/** Khüder: the ground gives way under one step, what comes loose rises, waits for him, and falls when he has breathed out */
PIC.khuder = {
  dur: 2.1,
  short: 1.25,
  name: { x: 0.82, y: 17, h: 54, c: '#fbeccb', at: 0.95, len: 0.45 },
  cuts: [
    [0, (x, d) => ({ ...WEIGHT(d), build: loose, run: rise, cam: { fit: [0.1 * d, 0.35, 0], w: 0.75, p: (k, o, s) => o.set(1.0 * d, 0.12, 1.5), t: (k, o) => o.set(0.42 * d, 0.27, 0), fov: 38 } })], // prettier-ignore
    [
      0.78,
      (x, d) => ({
        ...WEIGHT(d),
        build: loose,
        run: rise,
        cam: { p: (k, o, s) => o.set(side(0.52) * d, 1.12 + 0.04 * s.T, 1.42), t: (k, o) => o.set(side(0.31) * d, 1.68, 0), fov: 34 },
      }),
    ],
  ],
  /** the right foot comes down */
  step() {
    const k = 1 - io(clamp((this.T - 0.2) / 0.14));
    return { full: 1, sp: [2 + 4 * k, 0, 0], aL: [-10, 0, -30], aR: [-10, 0, 30], fL: [0, -28, 0], fR: [0, 28, 0], tL: [-2, 0, 9], tR: [-58 * k - 2, 0, -9], sR: [74 * k, 0, 0], kR: [-16 * k, 0, 0] }; // prettier-ignore
  },
};
const FALLS = 1.68;
const WEIGHT = (d) => ({
  hide: BARE,
  look: flat(['#4a3350', '#d07a48', '#ffd890'], ['#e2a064', 6, 40], {
    key: ['#ffd9a0', 1.9],
    hemi: ['#ffc890', '#6a3a2a', 0.95],
    ground: ['#a8823e', '#8d6a34', '#c0904c'],
    grass: ['#6b5426', '#e0b050'],
    mt: '#a86e4c',
    rim: '#fff0c0',
    sun: [-0.3 * d, 0.36, '#ffeeb8', 0.001],
    wx: 0,
  }),
  cast: { a: { x: 0, z: 0, yaw: 0.42 * d, do: 'stand', over: [() => PIC.khuder.step()], gaze: [1.1 * d, 1.5, 3], mood: 'rest' } },
});
function loose(s) {
  plain(s);
  const B = s.view.brute;
  B.clear();
  B.ground();
  s.undo.push(() => B.clear());
  s.bits = rubble(170);
  s.bits.castShadow = true;
  s.add(s.bits);
  s.air = s.add(motes(420, [-1.7, 1.9, 0, 2.6, -1.6, 1.5], { size: 0.03, c: '#ffe0a4', a: 0 }));
}
/** what comes loose goes up, slower and slower, hangs, and comes down all at once */
function rise(s, T) {
  const B = s.view.brute,
    up = T - 0.34,
    fall = Math.max(0, T - FALLS);
  PIC.khuder.T = T;
  s.at(0.34, () => {
    if (T < 0.6) {
      s.sfx('stamp', 1.1);
      s.sfx('crack', 0.9, 0, 0.04);
      s.shake(0.3);
      B.gust(0, 1.8);
      for (let i = 0; i < 26; i++) {
        const a = (i / 26) * 6.283;
        s.smoke(Math.cos(a) * 0.45, 0.06, Math.sin(a) * 0.35, { k: 4, vx: Math.cos(a) * 0.045, vz: Math.sin(a) * 0.03, vy: 0.004, s: 0.08, gs: 0.004, life: 24, r: 0.86, g: 0.62, b: 0.36, a: 0.6 }); // prettier-ignore
      }
    }
    B.crater(0, 1.3, 14);
    B.crater(0.1, 0.7, 0);
  });
  B.move({ t: Math.floor(T * 60), wall: 9 });
  const W = s.stage.wave.value;
  if (W.w > 0.01) ((W.z += B.waveV), (B.waveV *= 0.965), (W.w *= 0.94));
  s.bits.at(0, up, fall);
  s.air.u.a.value = 0.95 * span(T, 0.4, 0.6);
  s.air.move(0, (T < FALLS ? 1.1 * Math.exp(-Math.max(0, up) * 1.5) : -40 * fall) * s.dt);
  s.at(FALLS, () => (s.sfx('stomp', 0.5, 0, 0.16), s.shake(0.03)));
  s.stage.speed = mix(1, 0.12, span(T, 0.4, 0.8));
  s.a.a.bl = T > 1.45 && T < 1.55 ? -1 : 99;
}

/** Nomin: there is one thing in the world that is sharp, and it is her eye. And then whoever she looks at stands in a shadow */
PIC.nomin = {
  dur: 1.95,
  short: 1.2,
  name: { x: 0.8, y: 17, h: 54, c: '#f7f0dc', tall: { c: '#2a1418' }, at: 0.25, len: 0.45 },
  cuts: [
    [
      0,
      (x, d) => ({
        hide: ['falcon', 'fans'],
        cast: { a: { x: 0, z: 0, yaw: 0.52, pf: d, do: 's1', tt: 24, rate: 0.0001, wind: 0.5 * d } },
        look: { key: ['#ffe2b8', 2.2], hemi: ['#c9b8c8', '#4a4460', 1.1], sun: [0.3 * d, 0.1, '#fff0c0', 0.05] },
        build(s) {
          fine(s, s.a.a, 0.3);
          s.hz = s.add(haze(s.view));
          s.undo.push(() => s.hz.free());
          s.sfx('bow_draw', 0.9);
          s.stage.speed = 0.3;
        },
        run(s, T) {
          const a = s.a.a;
          a.bl = 99;
          const e = a.at('mouth', _c);
          a.bones.head.updateWorldMatrix(true, false);
          s.eye = a.bones.head.localToWorld(V(0.036, 0.085, 0.1));
          s.hz.aim(s.eye);
          s.hz.blur = mix(0.2, 1.4, span(T, 0, 0.35));
          s.hz.material.uniforms.r.value.set(0.24, 0.17);
        },
        cam: {
          p: (k, o, s) => (s.a.a.at('mouth', o), o.set(o.x + side(0.16) * d, o.y + 0.06, o.z + 0.4 - 0.02 * s.T)),
          t: (k, o, s) => (s.a.a.at('mouth', o), o.set(o.x + side(0.085) * d, o.y + 0.072, o.z)),
          fov: 22,
        },
      }),
    ],
    [
      1.3,
      (x, d) => ({
        hide: ['falcon', 'fans', 'ger', 'pony'],
        cast: { b: { id: x.foe?.id || 'khuder', tint: x.foe?.tint, x: 0, z: 0, yaw: -0.9 * d, do: 'idle', tt: 30 } },
        build(s) {
          s.bird = s.add(birdShade(), 0, 0.03, 0);
          s.sfx('falcon', 0.9, 0.3 * d);
          s.b0 = 1;
        },
        run(s, T) {
          const k = clamp((T - 1.3) / 0.6),
            x = mix(-3.4, 2.4, k) * d;
          s.bird.position.set(x, 0.03, mix(-0.9, 0.5, k));
          s.bird.scale.set(3.4, 1, 3.4);
          s.bird.rotation.y = -(Math.PI / 2 - 0.22) * d;
          s.bird.material.uniforms.a.value = 0.72;
          s.bird.material.uniforms.f.value = 0.3 * Math.sin(T * 9);
          const b = s.a.b,
            on = Math.exp(-((x * 0.9) ** 2));
          b.look.flashColor.value.set('#0b0a18');
          b.look.flash.value = 0.62 * on;
          s.stage.speed = 0.3;
        },
        cam: { fit: [0, 0.4, 0], w: 1.3, p: (k, o) => o.set(0.2 * d, 7.6, 3.6), t: (k, o) => o.set(0.5 * d, 0.3, 0), fov: 30 },
      }),
    ],
  ],
};

/** Tömör: it is dark, he is awake. His breath stops in the air, and the blade comes out as one line of light */
PIC.tomor = {
  dur: 2.1,
  short: 1.2,
  name: { x: 0.82, y: 17, h: 54, c: '#dfeaf8', at: 1.42, len: 0.4 },
  cuts: [
    [
      0,
      (x, d) => ({
        hide: BARE,
        look: { ...NONE, key: ['#a8c4ff', 0.5], hemi: ['#5a78b8', '#05060c', 0.28], rim: '#cfe2ff' },
        cast: { a: { x: 0, z: 0, yaw: 0.18 * d, do: 'idle', tt: 30, rate: 0.12, gaze: 'cam', mood: 'rest', wind: 0 } },
        build(s) {
          fine(s, s.a.a, 0.6);
          s.e = [-1, 1].map(() => s.make('glow', 0, 0, 0, 0, 1, '#e6f1ff', 0.1, 0));
          s.air = s.add(motes(130, [-1, 1, 1, 2.4, -0.4, 0.75], { size: 0.006, c: '#cfe0ff', a: 0.8 }));
          s.blade = s.add(edge());
          s.puffs = [];
        },
        run(s, T) {
          const a = s.a.a,
            m = a.at('mouth', _c).clone();
          a.bl = 99;
          s.at(0.35, () => s.sfx('plates', 0.3));
          const open = span(T, 0.38, 0.46);
          s.e.forEach((g, i) => {
            const q = i ? 1 : -1;
            a.bones.head.localToWorld(g.position.set(q * 0.034, 0.1, 0.105));
            g.scale.set(0.05, 0.017, 1);
            g.material.opacity = open * (1 - 0.75 * span(T, 1.32, 1.44));
          });
          s.air.move(0.02 * s.dt * d, -0.12 * s.dt * (1 - span(T, 0.8, 1.05)));
          // one breath: it leaves, slows down, and stays
          s.at(0.62, () => s.sfx('step_snow', 0.25));
          if (T > 0.6 && T < 0.86 && !s.calm)
            for (let i = 0; i < 3; i++) {
              const q = s.fx.mix.put(0, m.x + (R() - 0.5) * 0.05, m.y - 0.01, m.z + 0.06, (0.006 + R() * 0.012) * d, -0.002 + R() * 0.004, 0.006, 0.02 + R() * 0.02, 400, 0.78, 0.88, 1, 0.045); // prettier-ignore
              q.drag = 0.93;
              q.gs = 0.0012;
              s.puffs.push(q);
            }
          for (const q of s.puffs) q.gs *= 0.955;
          s.at(1.3, () => s.sfx('sheath', 1.1));
          const cut = clamp((T - 1.3) / 0.13),
            U = s.blade.u;
          s.blade.position.set(0.1 * d, m.y - 0.045, m.z + 0.3);
          s.blade.rotation.z = 0.045 * d;
          s.blade.scale.set(1.5 * d, 0.05, 1);
          // until then he has no face, only eyes
          a.look.flashColor.value.set('#04060c');
          a.look.flash.value = 0.86 - 0.5 * cut;
          U.from.value = 0;
          U.to.value = cut * 1.1;
          U.a.value = cut * (0.75 + 0.6 * Math.exp(-(T - 1.42) * 9));
          s.lamp(m.x + mix(-0.8, 0.2, cut) * d, m.y - 0.3, m.z + 0.45, 3.2 * cut * (0.5 + 0.9 * Math.exp(-(T - 1.42) * 7)), '#bcd4ff');
        },
        cam: { p: (k, o, s) => (s.a.a.at('mouth', o), o.set(o.x + side(0.16) * d, o.y - 0.03, 1.4 - 0.04 * s.T)), t: (k, o, s) => (s.a.a.at('mouth', o), o.set(o.x + side(0.14) * d, o.y + 0.05, 0)), fov: 24 }, // prettier-ignore
      }),
    ],
  ],
};

/** Tselmeg: nobody is there but her. One beat, and for one moment one can see who has come along */
PIC.tselmeg = {
  dur: 1.95,
  short: 1.15,
  name: { x: 0.82, y: 17, h: 54, c: '#e9defb', at: 1.3, len: 0.4 },
  cuts: [
    [
      0,
      (x, d) => ({
        hide: BARE,
        look: STORM,
        cast: { a: { x: 0, z: 0, yaw: 0.2 * d, do: 'stand', over: [() => LOWERED], gaze: 'cam', mood: 'rest' } },
        build(s) {
          plain(s);
          const G = (s.them = s.add(new THREE.Group())),
            put = (n, x, z, k, o = {}) => (
              s.prop(n, x, z, k, o.ry ?? 0.1 * d, { dark: '#05040c', noShadow: 1, ink: 0.02, quiet: 1, ...o }),
              s.g.children.at(-1)
            );
          for (const [n, X, z, k, o] of THEM) G.attach(put(n, X * d, z, k, o));
          G.visible = false;
        },
        run(s, T) {
          const on = s.calm ? hill(T, 1.0, 1.3, 1.6, 1.9) > 0.4 : (T >= 1.05 && T < 1.13) || (T >= 1.18 && T < 1.2);
          s.at(1.0, () => (s.sfx('onebeat', 1.2), s.sfx('jingle', 0.4, 0, 0.1)));
          s.stage.look(on ? BOLT : STORM);
          s.stage.speed = T < 1.0 ? 1 : 0.1;
          s.them.visible = on;
          s.a.a.look.flashColor.value.set('#0a0716');
          s.a.a.look.flash.value = on ? 0 : 0.3;
          s.a.a.bl = 99;
        },
        cam: {
          fit: [0, 1.45, 0],
          w: 0.8,
          p: (k, o, s) => o.set(0.7 * d, 0.42, 3.9 - 0.08 * s.T),
          t: (k, o) => o.set(0.6 * d, 1.44, 0),
          fov: 32,
        },
      }),
    ],
  ],
};

/** Salkhi: a hundred horses that are not there come over the hill. When the dust is down there is one */
PIC.salkhi = {
  dur: 2.1,
  short: 1.15,
  name: { x: 0.84, y: 17, h: 50, c: '#fff3d6', tall: { c: '#3a140c' }, at: 1.15, len: 0.45 },
  cuts: [
    [
      0,
      (x, d) => ({
        hide: BARE,
        look: DUSTY(1, d),
        cast: { a: { x: 0, z: 0, yaw: RIGHT * d, bare: 1, do: 'win2', tt: 40, rate: 0.0001, wind: 2.6 * -d } },
        build(s) {
          s.view.brute.clear();
          s.view.brute.ground();
          s.undo.push(() => s.view.brute.clear());
          plain(s);
          s.sfx('trample', 1.1);
          s.sfx('horse', 0.8, -0.4 * d);
          s.n = 0;
          // the others: no more than darker places in the dust
          s.herd = [-0.6, 0.9, -1.6, 0.1, -2.6, 1.7, -0.9].map((z, i) => {
            const g = s.prop('mount', 0, z, 1.12 + 0.1 * hash(i), RIGHT * d, {
              dark: i % 2 ? '#c08a52' : '#a87040',
              noShadow: 1,
              ink: 0.0001,
            });
            g.userData.at = 2.6 + i * 0.85 + hash(i + 2) * 0.5;
            return g;
          });
        },
        run(s, T) {
          const a = s.a.a,
            c = span(T, 0.75, 1.35);
          a.root.visible = T > 0.62; // before the dust there is nobody
          s.stage.look(DUSTY(1, d), DUSTY(0, d), c);
          a.look.flashColor.value.set('#2a0f0c');
          a.look.flash.value = 1 - 0.3 * span(T, 1.2, 1.7);
          a.bl = 99;
          s.herd.forEach((g, i) => {
            const x = T * 8.4 - g.userData.at;
            g.visible = T < 1;
            g.position.set((x + 0.6) * d, 0.1 + 0.12 * Math.abs(Math.sin(T * 13 + i * 1.7)), g.position.z);
            g.rotation.z = 0.1 * Math.sin(T * 13 + i * 1.7 + 0.8) * d;
          });
          if (T < 0.8) s.shake(0.06);
          s.at(0.42, () => s.sfx('trample', 1.2, 0.3 * d));
          while (s.n < Math.min(0.72, T) * 60) {
            s.n++;
            for (let i = 0; i < 4; i++) {
              const z = 4.4 - R() * 6,
                x = -0.35 * d + (R() - 0.5) * (6.6 - z) * 0.66;
              s.smoke(x, 0.1 + R() * 0.3, z, { k: 4, vx: 0.05 * d + (R() - 0.5) * 0.03, vy: 0.012 + R() * 0.016, vz: 0.03, s: 0.16 + R() * 0.16, gs: 0.012, life: 34 + R() * 34, r: 0.93, g: 0.66, b: 0.38, a: 0.5 }); // prettier-ignore
            }
          }
          a.tt = mix(34, 58, io(clamp((T - 1.0) / 0.5)));
          s.at(1.25, () => s.sfx('hey_salkhi', 0.6));
        },
        cam: {
          fit: [0.3 * d, 1.4, 0],
          w: 1.15,
          p: (k, o, s) => o.set(0.85 * d, 0.5, 5.6 - 0.12 * s.T),
          t: (k, o) => o.set(0.85 * d, 1.46, 0),
          fov: 25,
        },
      }),
    ],
  ],
};

/** Erkhem: he walks out between them and looks at nobody. The silk settles. Nobody makes a sound */
PIC.erkhem = {
  dur: 2.1,
  short: 1.2,
  name: { x: 0.86, y: 17, h: 50, c: '#fbf1dc', at: 1.35, len: 0.45 },
  cuts: [
    [
      0,
      (x, d) => ({
        hide: BARE,
        look: flat(['#1d62a8', '#8cc4e2', '#fffbe8'], ['#e8f0ea', 4, 26], {
          sun: [0, 0.3, '#fffbe6', 0.12],
          key: ['#fff2d4', 2.4],
          hemi: ['#cfe2f4', '#5a5848', 1.15],
          rim: '#ffffff',
          mt: '#a9c8d6',
          wx: 0,
        }),
        cast: {
          a: { x: 0, z: -1.5, yaw: 0, do: 'walk', rate: 0.0001, wind: 1.4 * -d },
        },
        build(s) {
          s.folk = [];
          LANE.forEach(([n, X, z, k], i) => {
            for (const q of [-1, 1]) {
              const o = { look: 'a', joy: 1, dye: dye(n, i), seed: i * 5.3 + q, noShadow: 1 },
                m = (n + (q > 0 ? 3 : 0)) % 7,
                g = s.prop('fan' + (m === 6 ? 9 : m), X * q, z, k, (-q * Math.PI) / 2.6, o);
              g.userData.lk.flashColor.value.set('#0a1734');
              g.userData.lk.flash.value = 0.95;
              o.one = g.userData.folk;
              s.folk.push(o);
            }
          });
          s.sfx('cheer', 0.9);
        },
        run(s, T) {
          const a = s.a.a,
            g = 1.5 * clamp(T / 1.075),
            w = Math.floor(g / 0.78);
          a.pz = g - 1.5;
          if (T < 1.075) a.tt = g * 62;
          else a.rate = 1;
          if (w !== s.w && T < 1) s.sfx('step_grass', 0.8);
          s.w = w;
          s.at(0.6, () => s.folk.forEach((o) => (o.joy = 0)));
          s.at(1.075, () => (s.act('a', 'stand'), s.sfx('silk', 1)));
          // when he stands, they look at the ground
          s.at(0.95, () => s.folk.forEach((o) => ((o.look = [0, -2.5, 0.4]), (o.one.soul.o.pose = o.one.soul.base = 'hang'))));
          s.stage.speed = 1 - 0.95 * span(T, 1.1, 1.2);
          a.wind = -d * mix(1.8, 0, span(T, 1.1, 1.5));
          a.look2 = [6 * d, 1.9, 1.4]; // past all of them
          a.gazeK = 0.9;
          a.bl = 99;
        },
        cam: { fit: [0, 1.3, 0], w: 0.75, p: (k, o, s) => o.set(0, 0.74, 3.15 - 0.1 * s.T), t: (k, o) => o.set(0, 1.33, 0), fov: 36 },
      }),
    ],
  ],
};

/** Zairan: one man, and too many shadows. Then all of them look at you */
PIC.zairan = {
  dur: 2.1,
  short: 1.15,
  name: { x: 0.86, y: 15, h: 58, c: '#140d14', at: 0.9, len: 0.6 },
  cuts: [
    [
      0,
      (x, d) => ({
        hide: BARE,
        look: flat(['#8d8494', '#b8aeb4', '#d8d0cc'], ['#cfc4c0', 9, 30], {
          key: ['#fff4ec', 1.7],
          hemi: ['#e8dcdc', '#5a4a58', 1.35],
          ground: ['#c9bdb4', '#c2b5ac', '#d2c6bc'],
          grass: ['#8a7c78', '#cfc2b8'],
          tufts: 0,
          rim: '#ffffff',
          wx: 0,
          speed: 0.1,
        }),
        cast: { a: { x: 0, z: 0, yaw: 0.25 * d, do: 'stand', tt: 40, rate: 0.3, wind: 0 } },
        build(s) {
          s.sfx('hush', 0.8);
          s.sh = SHADES.map(() => s.add(manShade('#1a1018'), 0, 0.02, 0));
        },
        run(s, T) {
          const a = s.a.a;
          a.kit.ask = { shade: { to: 0, a: 0.011 } }; // his own one is taken away from him
          a.bl = 99;
          const all = io(clamp((T - 1.45) / 0.12));
          s.at(1.45, () => s.sfx('hollow', 1.1));
          s.sh.forEach((m, i) => {
            const [t, at, long, arm, kind] = SHADES[i],
              u = m.u;
            u.a.value = 0.88 * span(T, t, t + 0.16);
            u.t.value = T + i;
            u.arm.value = Math.max(arm * span(T, t + 0.25, t + 0.7), all);
            u.kind.value = kind * span(T, t + 0.2, t + 0.5);
            const Y = mix(at, 0.25 + (i - 2.5) * 0.4, all) * d;
            m.rotation.y = Math.PI + Y;
            m.scale.set(1.15 + 0.1 * all, 1, mix(long, 1.9, all));
          });
        },
        cam: {
          fit: [0.1 * d, 0.5, 0.8],
          w: 1.35,
          p: (k, o, s) => o.set(0.5 * d, 4.9 - 0.1 * s.T, 4.9),
          t: (k, o) => o.set(0.72 * d, 0.62, 0.62),
          fov: 42,
        },
      }),
    ],
  ],
};

/** the Mangas: the light goes out of the day. What is left is what it has eaten */
PIC.mangas = {
  dur: 2.1,
  short: 1.2,
  name: { x: 0.84, y: 17, h: 52, c: '#ff8a3a', at: 1.2, len: 0.5 },
  cuts: [
    [
      0,
      (x, d) => ({
        hide: BARE,
        look: RED(0),
        cast: { a: { x: 0, z: 0, yaw: 0.3 * d, do: 'idle', tt: 20, rate: 0.5, wind: 0 } },
        build(s) {
          s.e = [];
          for (const h of [-1, 0, 1]) for (const q of [-1, 1]) s.e.push([h, q, s.make('glow', 0, 0, 0, 0, 1, '#ffa040', 0.07, 0)]);
          s.belly = s.make('glow', 0, 0, 0, 0, 1, '#ff5a1a', 1.0, 0);
          s.sfx('sag', 1.2);
        },
        run(s, T) {
          const a = s.a.a,
            k = span(T, 0.25, 0.95),
            fire = 0.7 + 0.3 * Math.sin(T * 13) * Math.sin(T * 7.1);
          s.stage.look(RED(0), RED(1), k);
          s.stage.speed = 1 - k;
          s.e.forEach(([h, q, g], i) => {
            headAt(a, h, q, g.position);
            g.material.opacity = span(T, 0.75 + Math.abs(h) * 0.14, 0.8 + Math.abs(h) * 0.14);
          });
          a.at('chest', s.belly.position);
          s.belly.position.y -= 0.5;
          s.belly.position.z += 0.3;
          s.belly.material.opacity = 0.13 * k * fire;
          s.lamp(s.belly.position.x, s.belly.position.y + 0.1, s.belly.position.z + 0.35, 1.6 * k * fire, '#ff5a1a');
          a.look.flashColor.value.set('#030102');
          a.look.flash.value = 0.8 * k;
          s.at(1.62, () => (s.sfx('jaws', 1.1), s.shake(0.1)));
          // and at the end all six of them have found you
          const see = T < 1.62 ? 0 : Math.exp(-(T - 1.62) * 5);
          s.e.forEach(([, , g]) => g.scale.set(0.042 * (1 + 0.9 * see), 0.02 * (1 + 0.9 * see), 1));
          s.belly.material.opacity += 0.22 * see;
        },
        cam: {
          fit: [0.3 * d, 1.5, 0],
          w: 0.95,
          p: (k, o, s) => o.set(0.85 * d, 0.7, 3.3 - 0.5 * io(clamp((s.T - 0.3) / 1.6))),
          t: (k, o) => o.set(0.5 * d, 1.62, 0),
          fov: 42,
        },
      }),
    ],
  ],
};
export const AURA = PIC;

// ================================================================= on the choosing screen
/* one flat sheet for each side, printed like the rest of that poster. A taste of it, when somebody has stood there for half a second, and again
   from time to time: t is seconds since. [number in the shader, in front of the figure or behind, comes back after so many seconds] */
export const TASTE = {
  suren: [1, 0, 0],
  khuder: [2, 0, 0],
  nomin: [3, 1, 6],
  tomor: [4, 1, 5.5],
  tselmeg: [5, 0, 5],
  salkhi: [6, 0, 6],
  zairan: [8, 0, 0],
  mangas: [9, 0, 0],
};
/** P is the place on the screen in heights of it, y goes down; f is the middle and the crown of the figure, z its size, d the way it looks */
export const TASTE_F = `uniform float kind,t,d,z,cutS;uniform vec2 f;uniform vec3 ink,pap,cut;
${SHAPE}
void main(){if(sg*(dot(sp.xy,P)-sp.z)<0.||passed(P)<0.||cutS*(dot(cut.xy,P)-cut.z)>-.03)discard;vec2 q=(P-f)*vec2(d,1.)/z;float a=0.;vec3 c=ink;
if(kind<1.5){float k=smoothstep(0.,1.4,t),x=q.x+.95;c=pap;for(int i=0;i<22;i++){float g=float(i),s=h(vec2(g,3.)),l=(1.15+.8*s)*k,u=x/l;if(u<0.||u>1.)continue;float y=.10+.018*g*(.35+u)+.055*sin(t*1.25-u*4.2+s*1.7)*u-.10*u*u;float w=.0052*(1.-u)+.0014;a=max(a,smoothstep(w,w*.4,abs(q.y-y))*(1.-u*u*.7));}}
else if(kind<2.5){float up=1.-exp(-t*1.1);for(int i=0;i<26;i++){float g=float(i),s=h(vec2(g,1.)),r=h(vec2(g,7.));vec2 m=vec2((s-.5)*1.7,.92-up*(.12+.95*r)+.010*sin(t*.9+g));float w=.007+.019*h(vec2(g,9.))*h(vec2(g,4.));vec2 e=q-m;float an=g+t*.25;e=vec2(e.x*cos(an)-e.y*sin(an),e.x*sin(an)+e.y*cos(an));a=max(a,step(max(abs(e.x)*.8+abs(e.y)*.62,abs(e.y)),w)*step(m.y,.9));}}
else if(kind<3.5){float k=t/.95;if(k<1.){vec2 o=vec2(mix(-1.6,1.7,k),mix(.05,.62,k));vec2 e=(q-o);float cs=cos(.30),sn=sin(.30);e=vec2(e.x*sn-e.y*cs,e.x*cs+e.y*sn)*vec2(1.,1.)/.62;vec2 p=vec2(abs(e.x),e.y);p.x/=1.-.10*sin(t*15.);float body=length(p*vec2(5.4,1.75)-vec2(0.,.12))-.72,top=.30-.30*p.x*p.x+.22*sin(p.x*3.1),low=.02+.10*p.x-.12*p.x*p.x-.12*step(.1,p.x)*(.5+.5*cos(p.x*46.))*smoothstep(.45,.95,p.x);
float wing=max(max(p.y-top,low-p.y),p.x-.97)*2.2;vec2 g=vec2(p.x,-p.y);float tail=max(max(g.x-(.05+.20*smoothstep(.35,.95,g.y)),g.y-.86),.2-g.y)*3.;a=smoothstep(.02,-.02,min(min(body,wing),tail))*.55;}}
else if(kind<4.5){float y=q.y-.205+q.x*.05,k=smoothstep(0.,.14,t),x=q.x+1.3;c=vec3(1.);a=smoothstep(.0045,.0012,abs(y))*step(x,k*3.2)*smoothstep(1.5,.35,t)+.35*exp(-abs(y)*60.)*step(x,k*3.2)*smoothstep(.6,.1,t);}
else if(kind<5.5){if(t<.09||(t>.14&&t<.17)){c=pap;a=1.;for(int i=0;i<8;i++){float g=float(i),s=1.05+.55*h(vec2(g,2.));vec2 e=vec2(q.x-(g-3.5)*.27-.05*h(vec2(g,5.)),1.05-q.y)/s*1.25;if(man(e,mod(g,3.)<1.?1.:0.,0.,0.)<.004)c=ink;}}}
else if(kind<6.5){float k=smoothstep(0.,.2,t)*smoothstep(1.7,.8,t);c=mix(pap,vec3(.93,.66,.36),.35);for(int i=0;i<22;i++){float g=float(i),s=h(vec2(g,4.)),x=mix(-1.2,1.2,fract(h(vec2(g,2.))+t*(.5+.5*s)));vec2 e=q-vec2(x,.76-.12*s*k);a=max(a,step(length(e*vec2(1.,1.25)),(.05+.11*s)*k));}a*=.9;}
else if(kind<8.5){for(int i=0;i<6;i++){float g=float(i),k=smoothstep(.15+g*.28,.5+g*.28,t),an=(g-2.5)*.42+.10*sin(t*.5+g*2.);vec2 e=q-vec2(0.,.93);e=vec2(e.x*cos(an)+e.y*sin(an),-e.x*sin(an)+e.y*cos(an));if(man(vec2(e.x,-e.y)/vec2(1.,k*1.05+.01)*1.12,mod(g,2.),clamp(sin(t*.7+g*2.2)*2.,0.,1.),t)<.004&&k>.02)a=max(a,.74*k);}}
else{float k=smoothstep(0.,1.6,t),r=length(q*vec2(.8,1.)-vec2(0.,.3))+.16*n(q*5.+t*.1);c=ink*.35;a=.93*smoothstep(1.35-1.05*k,1.42-.72*k,r);}
if(a<.01)discard;gl_FragColor=vec4(c,a);}`;

// ================================================================= in a fight
/** a pale round thing that stands behind somebody, like the sun behind a hill */
function orb(c) {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { a: { value: 0 }, c: { value: new THREE.Color(c) } },
      vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec2 u;uniform float a;uniform vec3 c;void main(){float r=length(u);gl_FragColor=vec4(c,smoothstep(.985,.97,r)*a);${END}`,
    }),
  );
  m.frustumCulled = false;
  m.renderOrder = 7;
  m.u = m.material.uniforms;
  return m;
}
/** stones that hang in the air; at(x, up, fall): seconds since they came loose, and since they fall again */
function rubble(n) {
  const m = new THREE.InstancedMesh(
    new THREE.IcosahedronGeometry(1, 0).scale(1, 0.62, 0.8),
    new THREE.MeshLambertMaterial({ color: '#7d5230', flatShading: true }),
    n,
  );
  m.frustumCulled = false;
  m.at = (x, up, fall, high = 2.3, big = 1, wide = 1) => {
    m.visible = up > 0 && fall < 0.45;
    if (!m.visible) return;
    for (let i = 0; i < n; i++) {
      const h = hash(i),
        q = 0.35 + hash(i + 40),
        r = 0.42 + 1.35 * hash(i + 20) * wide,
        a = h * 6.283,
        top = (0.25 + high * hash(i + 60)) * (1 - Math.exp(-Math.max(0, up - 0.06 * h) * 2.7)) + up * 0.05,
        Z = Math.sin(a) * r * 0.9;
      _m.compose(
        _a.set(x + Math.cos(a) * r, Math.max(0.015, top - 21 * fall * fall), Z),
        _q.setFromEuler(_e.set(up * q * 0.9 + i, up * q * 0.7 + i, i)),
        _b.setScalar((0.007 + 0.034 * hash(i + 80) ** 2.6) * (Z > 0.3 ? 0.5 : 1) * big), // what is close to us is small
      );
      m.setMatrixAt(i, _m);
    }
    m.instanceMatrix.needsUpdate = true;
  };
  return m;
}
/** glows on the six eyes of the Mangas */
const EYES6 = [-1, 0, 1].flatMap((h) => [-1, 1].map((q) => [h, q]));
const headAt = (a, h, q, o) => {
  const b = a.bones[h < 0 ? 'dyn_hR_0' : h > 0 ? 'dyn_hL_0' : 'head'];
  b.updateWorldMatrix(true, false);
  b.localToWorld(h ? o.set(0.03 * h, 0.2, 0.02) : o.set(0, 0.11, 0.07));
  // a little apart and a little in front of the bone, whichever way it stands
  const c = a.pivot.localToWorld(_d.set(0, 0, 0)),
    n = a.root.scale.y || 1;
  o.add(a.pivot.localToWorld(_f.set((q * (h ? 0.033 : 0.048)) / n, h ? 0 : -0.034 / n, (h ? 0.1 : 0.17) / n)).sub(c));
  return o;
};
/* what a fighter has in a fight.
   make(P)               things that are needed, made once for each fight. P.own(x) keeps them
   still(P, o, a, p, k)  every step: nobody has touched them for a moment, and they have everything there is to have (nine strands or all of
                         the khii). k comes and goes, 0 to 1. Only on the ground, behind them or on themselves: it hides nothing
   burst(P, o, a, p, t)  the last super begins: t steps since. The fight itself is standing still then
   dim                   how dark the place gets meanwhile */
const FIGHT = {
  suren: {
    dim: 0.7,
    make: (P) => ({ hair: P.own(streamer(80, 3.6, 0.009)), orb: P.own(orb('#8fa0ae')) }),
    still(P, o, a, p, k) {
      // the grass near her stands still, and the hair that is not there moves
      P.lull(p.x, k);
      a.kit.back = k > 0.02;
      if (k > 0.02) {
        a.kit.wind = Math.max(a.kit.wind, 0.75 * k);
        a.kit.age = Math.min(Math.max(a.kit.age, 10), 14);
      }
    },
    burst(P, o, a, p, t) {
      const k = hill(t, 4, 26, 50, 78);
      P.stage.still = hill(t, 0, 4, 66, 90);
      P.stand(o.orb, p, 1.15, 1.75, t);
      o.hair.flow(k, 1 + t / 60, a.at('hoop', _a), -p.face, 0.05, 0.75); // behind her
    },
  },
  khuder: {
    dim: 0.84,
    tone: '#dc9a58', // the dust in the evening sun
    make: (P) => ({ bits: P.own(rubble(P.low ? 80 : 150)) }),
    still(P, o, a, p, k, F) {
      // small stones that have forgotten which way is down. When he moves, they remember
      const up = k > (o.k || 0) || k === 1;
      o.k = k;
      if (up) {
        if (!o.u || o.f > 0) ((o.u = 0), (o.f = 0), (o.x = p.x));
        o.u = Math.min(1.6, o.u + 0.011);
      } else o.f = (o.f || 0) + 1 / 60;
      o.bits.at(o.x, o.u + 0.03 * Math.sin(F.t * 0.05), o.f, 0.75, 1.15, 0.55);
      if (up && F.t % 12 === 0) P.dust(o.x + (R() - 0.5) * 1.4, -0.5, 0, 0.1, 0.35);
    },
    burst(P, o, a, p, t) {
      if (t === 2) (P.view.brute.crater(p.x, 1.0, 6), P.view.brute.gust(p.x, 1.4), P.say('crack', 0.8, p.x));
      o.bits.at(p.x, t / 60, Math.max(0, (t - 52) / 60), 1.9, 1.5);
      if (t % 3 === 0 && t < 40) P.dust(p.x + (R() - 0.5) * 2.4, -0.9, 0.004, 0.2, 0.4);
    },
  },
  nomin: {
    dim: 0.6,
    make: (P) => ({ bird: P.own(birdShade()), hz: P.own(haze(P.view)) }),
    still(P, o, a, p, k, F) {
      // the falcon is high up, over the other one
      const q = F.other(p),
        A = F.t * 0.021;
      o.bird.visible = k > 0.02;
      o.bird.position.set(q.x + Math.cos(A) * 0.75, 0.024, Math.sin(A) * 0.5 - 0.1);
      o.bird.rotation.y = -A - Math.PI;
      o.bird.scale.set(1.8, 1, 1.8);
      o.bird.material.uniforms.a.value = 0.62 * k;
      o.bird.material.uniforms.f.value = 0.35 * Math.max(0, Math.sin(F.t * 0.05)) * Math.sin(F.t * 0.4);
    },
    burst(P, o, a, p, t) {
      const k = hill(t, 6, 16, 44, 56);
      o.hz.visible = k > 0.01;
      a.bones.head.updateWorldMatrix(true, false);
      o.hz.aim(a.bones.head.localToWorld(_c.set(0.036, 0.085, 0.1)));
      o.hz.material.uniforms.r.value.set(0.17, 0.1);
      o.hz.material.uniforms.k.value = k;
      o.hz.blur = 0.9;
    },
  },
  tomor: {
    dim: 0.93,
    make: (P) => ({ line: P.own(edge()), t: 0 }),
    still(P, o, a, p, k) {
      // he breathes, and it hangs there. His eyes are open
      if (k < 0.3) return void (o.t = 60);
      if (++o.t % 130 < 12) {
        const m = a.at('mouth', _c),
          q = P.fx.mix.put(
            0,
            m.x + p.face * 0.08,
            m.y - 0.01,
            m.z + 0.03,
            p.face * (0.008 + R() * 0.008),
            0.001,
            0,
            0.03 + R() * 0.02,
            95,
            0.86,
            0.93,
            1,
            0.2,
          );
        q.drag = 0.93;
        q.gs = 0.0008;
      }
      if (o.t % 130 === 40) P.eyes(a, p, 0.07);
    },
    burst(P, o, a, p, t) {
      const c = clamp((t - 10) / 7),
        m = a.at('mouth', _c),
        U = o.line.u;
      if (t === 3) P.eyes(a, p, 0.1);
      o.line.visible = t > 9 && t < 58;
      o.line.position.set(m.x + 0.3 * p.face, m.y - 0.06, 0.55);
      o.line.scale.set(5.2 * p.face, 0.075, 1);
      U.from.value = clamp((t - 40) / 14) * 1.2;
      U.to.value = c * 1.1;
      U.a.value = 0.9 + 0.8 * Math.exp(-(t - 17) * 0.15);
    },
  },
  tselmeg: {
    dim: 0.9,
    make: (P) => ({ them: P.crowd(9, '#060410'), low: P.crowd(3, '#0a0716', 1) }),
    still(P, o, a, p, k) {
      // she has more shadows than she needs
      o.low.forEach((m, i) => {
        P.lie(m, p.x, [1.75, -1.7, 2.05][i], 0.62 * span(k, i * 0.3, 0.4 + i * 0.3), [1.25, 1.35, 1.6][i]);
        m.u.kind.value = i === 1 ? 1 : 0;
      });
    },
    burst(P, o, a, p, t) {
      // who has come along: for as long as a flash of lightning
      const quick = P.view.amp >= 1,
        on = quick ? (t >= 9 && t < 14) || (t >= 17 && t < 19) : t >= 9 && t < 34;
      if (on && quick) P.white = 1;
      o.them.forEach((m, i) => {
        m.visible = on;
        const s = 1.25 + 0.55 * hash(i + 3);
        m.position.set(p.x + (i - 4) * 0.62 + 0.2 * hash(i), -0.05, -0.7 - 0.6 * hash(i + 9));
        m.scale.set(s * 1.2, 1, s);
        m.rotation.set(RIGHT, 0, 0);
        m.u.a.value = quick ? 1 : 0.75;
        m.u.kind.value = i % 3 === 1 ? 1 : 0;
      });
    },
  },
  salkhi: {
    dim: 0.72,
    make: (P) => ({ orb: P.own(orb('#ffe9b4')) }),
    still(P, o, a, p, k, F) {
      // somewhere behind her there are more of them
      if (k < 0.3) return;
      if (F.t % 96 === 0) P.say('trample', 0.22, p.x - p.face * 2);
      if (F.t % 4 === 0) P.dust(p.x - p.face * (0.3 + R() * 1.8), -0.9 - R() * 0.5, p.face * 0.014, 0.1, 0.32);
    },
    burst(P, o, a, p, t) {
      if (t === 1) (P.say('trample', 1, p.x - p.face * 2), P.say('horse', 0.7, p.x));
      if (t < 40) for (let i = 0; i < 3; i++) P.dust(p.x - p.face * 2.6 + R() * 5, -1.2 + R() * 0.7, p.face * 0.07, 0.24, 0.5);
      if (t < 34 && t % 4 === 0) P.view.shake = Math.max(P.view.shake, 0.05);
      P.stand(o.orb, p, 1.3, 1.75, t);
    },
  },
  erkhem: {
    dim: 0.72,
    tone: '#bcd9e6', // it does not get dark for him, it gets quiet
    make: () => ({}),
    still(P, o, a, p, k) {
      // no wind, no voice: the grass lies down round his feet, and nobody in the field claps
      P.lull(p.x, k);
      a.lee = k;
      const W = P.stage.wave.value;
      if (k > 0.05 && W.w < 0.3) W.set(p.x, 0, 0.55, 0.3 * k);
      if (k > 0.5) P.stage.cheer = 0;
      if (P.stage.crowd) P.stage.crowd.bow = k;
    },
    burst(P, o, a, p, t) {
      if (t === 1) (P.view.duck?.(0.02), (P.hushed = 1));
      P.stage.cheer = 0;
      if (P.stage.crowd) P.stage.crowd.bow = 1;
      P.stage.still = hill(t, 12, 20, 60, 80);
      a.lee = 1;
    },
  },
  zairan: {
    dim: 0.88,
    tone: '#c4b4ae', // it is a bright day, and that makes it worse
    make: (P) => ({ low: P.crowd(3, '#0c060c', 1), them: P.crowd(6, '#0a0408') }),
    still(P, o, a, p, k, F) {
      // and none of them does what he does
      o.low.forEach((m, i) => {
        P.lie(m, p.x, [1.62, 1.95, -2.0][i] * p.face, 0.7 * span(k, i * 0.3, 0.4 + i * 0.3), [1.5, 1.2, 1.45][i]);
        m.u.kind.value = i % 2;
        m.u.arm.value = clamp(Math.sin(F.t * 0.013 + i * 2.2) * 2);
      });
    },
    burst(P, o, a, p, t) {
      // they get up
      o.them.forEach((m, i) => {
        const up = io(clamp((t - 4 - i * 4) / 9)),
          s = 1.3 + 0.35 * hash(i + 5);
        m.visible = up > 0.02 && t < 62;
        m.position.set(p.x + (i - 2.5) * 0.8, 0.02, -0.75 - 0.4 * hash(i));
        m.rotation.set(up * RIGHT, 0, 0);
        m.scale.set(s, 1, s * (0.6 + 0.4 * up));
        m.u.a.value = 0.95 * hill(t, 4, 10, 48, 62);
        m.u.arm.value = io(clamp((t - 30) / 6));
        m.u.kind.value = i % 2;
      });
    },
  },
  mangas: {
    dim: 0.97,
    make: (P) => ({ e: EYES6.map(() => P.own(MAKE.glow('#ffa040', 0.06, 0))) }),
    still(P, o, a, p, k, F) {
      // the day gets a little darker, and it is looking at you
      P.stage.sag = Math.max(P.stage.sag, 0.62 * k);
      o.e.forEach((g, i) => {
        g.visible = k > 0.02;
        headAt(a, ...EYES6[i], g.position);
        g.material.opacity = 0.7 * k;
      });
    },
    burst(P, o, a, p, t) {
      const k = hill(t, 0, 8, 52, 66);
      if (t === 1) P.say('sag', 1, p.x);
      P.stage.sag = Math.max(P.stage.sag, k);
      if (!(a.flash > 0)) (a.look.flashColor.value.set('#030102'), (a.dusk = 0.8 * k));
      o.e.forEach((g, i) => {
        g.visible = true;
        headAt(a, ...EYES6[i], g.position);
        g.material.opacity = k * span(t, 8 + Math.abs(EYES6[i][0]) * 8, 11 + Math.abs(EYES6[i][0]) * 8);
      });
    },
  },
};
const LONG = 104; // steps that a burst may take
/** who is there, in a fight. js/view.js makes one, and tells it what happens. Nothing in here touches the fight */
export class Presence {
  constructor(view) {
    this.view = view;
    this.mine = [];
    this.reset();
  }
  get stage() {
    return this.view.stage;
  }
  get fx() {
    return this.view.fx;
  }
  get low() {
    return this.view.low;
  }
  reset() {
    this.of = [null, null];
    this.big = null;
    this.dim = 0.82;
    this.tone = null; // the colour of that dark, while a burst goes on
    this.white = 0;
    this.warm = 0;
  }
  own(m) {
    m.visible = false;
    this.view.scene.add(m);
    this.mine.push(m);
    return m;
  }
  crowd(n, c, low) {
    return Array.from({ length: n }, () => {
      const m = this.own(manShade(c));
      m.renderOrder = low ? 2 : 7;
      m.u.soft.value = low ? 1 : 0.1;
      return m;
    });
  }
  say(k, v, x) {
    this.view.say?.(k, v, x);
  }
  /** no wind in the grass round x */
  lull(x, k) {
    const L = this.stage.lull.value;
    if (k > L.y) L.set(x, k);
  }
  /** a shadow on the ground from x, `to` as a turn, 0 toward us */
  lie(m, x, to, a, long) {
    m.visible = a > 0.01;
    m.position.set(x, 0.021, 0);
    m.rotation.set(0, Math.PI + to, 0);
    m.scale.set(1.1, 1, long);
    // in the night a shadow is the paler thing
    const night = this.stage.id === 'khuvsgul' || /night|late/.test(this.stage.hour);
    m.u.c.value.set(night ? '#8d9be8' : '#0a0610');
    m.u.a.value = night ? a * 0.6 : a;
    m.u.t.value += 1 / 60;
  }
  /** the round light behind somebody's head; it is as far away as it can be without the dark covering it */
  stand(m, p, r, y, t) {
    const k = hill(t, 2, 10, 44, 54);
    m.visible = k > 0.01;
    m.position.set(p.x - p.face * 0.66, p.y + 0.12 + y * (0.95 + 0.05 * k), -1.35); // seen from where the camera of a super is
    m.scale.setScalar(r * (0.94 + 0.06 * k));
    m.u.a.value = 0.95 * k;
  }
  eyes(a, p, s) {
    for (const q of [-1, 1]) {
      a.bones.head.updateWorldMatrix(true, false);
      const e = a.bones.head.localToWorld(_a.set(q * 0.034, 0.1, 0.11)),
        g = this.fx.add.put(5, e.x + p.face * 0.02, e.y, e.z + 0.04, 0, 0, 0, s, 26, 0.85, 0.93, 1, 0.85);
      g.gs = -s / 40;
    }
  }
  dust(x, z, vx, s, a) {
    const [r, g, b] = this.fx.earth || this.fx.dust,
      q = this.fx.mix.put(
        4,
        x,
        0.06 + R() * 0.1,
        z,
        vx * (0.6 + R()),
        0.003 + R() * 0.009,
        0,
        s * (0.6 + R() * 0.8),
        34 + R() * 20,
        r,
        g,
        b,
        a,
      );
    q.drag = 0.97;
    q.gs = s * 0.03;
    q.rot = R() * 6;
    q.vr = (R() - 0.5) * 0.03;
  }
  begin(F) {
    this.F = F;
    this.of = F.p.map((p) => {
      const D = FIGHT[p.id];
      return D ? { D, o: D.make(this), k: 0, idle: 0 } : null;
    });
    this.warm = 4;
  }
  event(e) {
    if (e.type === 'super' && e.lv === 3 && FIGHT[e.p.id]) {
      this.end();
      this.big = { i: e.p.idx, t: 0 };
      this.dim = FIGHT[e.p.id].dim;
      this.tone = FIGHT[e.p.id].tone;
    }
  }
  /** a burst is over, or something else is more important */
  end() {
    if (!this.big) return;
    const a = this.view.actors[this.big.i];
    this.big = null;
    this.stage.still = 0;
    if (this.stage.crowd) this.stage.crowd.bow = 0;
    this.white = 0;
    this.tone = null;
    if (this.hushed) this.view.duck?.(0.34);
    this.hushed = 0;
    if (a) a.dusk = a.lee = 0;
    for (const m of this.mine) m.visible = false;
  }
  step(F) {
    if (F !== this.F) (this.clear(), this.begin(F));
    const { stage, view } = this;
    stage.lull.value.y = 0;
    if (this.warm > 0) {
      // everything is drawn once, far below the ground: no shader is built in the middle of a fight
      this.warm--;
      for (const m of this.mine) {
        m.visible = this.warm > 0;
        if (m.onBeforeRender && m.blur) m.material.uniforms.k.value = 0;
        else m.position.set(0, this.warm > 0 ? -60 : 0, 0);
      }
      return;
    }
    const live = F.phase === 'fight' && !view.kit; // not in the last fight of the story: that has a presence of its own
    for (const p of F.p) {
      const q = this.of[p.idx],
        a = view.actors[p.idx];
      if (!q || !a) continue;
      const calm = live && p.state === 'idle' && p.y <= 0.01 && a.root.visible && (p.st >= 9 || p.meter >= 300) && this.big?.i !== p.idx;
      q.idle = calm ? q.idle + 1 : 0;
      const was = q.k;
      q.k = calm ? Math.min(1, q.k + (q.idle > 20 ? 0.02 : 0)) : Math.max(0, q.k - 0.09);
      if (q.k > 0 || was > 0) q.D.still(this, q.o, a, p, q.k, F);
    }
    const B = this.big;
    if (B) {
      const q = this.of[B.i],
        a = view.actors[B.i];
      this.white = 0;
      if (!a || B.t > LONG || F.phase !== 'fight') this.end();
      else q.D.burst(this, q.o, a, F.p[B.i], ++B.t, F);
    }
  }
  /** the fight is over: nothing stays */
  clear() {
    this.end();
    for (const m of this.mine) {
      m.free?.();
      m.removeFromParent();
      if (!m.isSprite) m.geometry?.dispose(); // all sprites share one
      m.material?.dispose();
      m.dispose?.();
    }
    this.mine.length = 0;
    if (this.stage) {
      this.stage.lull.value.y = this.stage.still = 0;
      if (this.stage.crowd) this.stage.crowd.bow = 0;
    }
    for (const a of this.view.actors) a.lee = a.gale = a.dusk = 0;
    this.F = null;
    this.reset();
  }
}

// ================================================================= before a fight
/** Dolgor. Only met at the end of the story, and only there (js/main.js). The steam goes back into her kettle, and when it is all in, she looks up */
PIC.dolgor = {
  dur: 2.1,
  short: 1.3,
  name: { x: 0.85, y: 15, h: 54, c: '#ffdca8', at: 1.35, len: 0.45 },
  cuts: [
    [
      0,
      () => ({
        set: 'home',
        look: { key: ['#8a7ab8', 0.3], hemi: ['#4a3a5c', '#0a0612', 0.3], lamp: 0 },
        cast: {
          a: { x: 0.62, z: -0.35, yaw: -0.3, do: 'stance', tt: 40, rate: 0.12, gaze: [-0.5, 0.75, 0.9], without: /^(bone|tea)$/, wind: 0 },
        },
        build(s) {
          s.k = s.make('kettle', -0.42, 0.62, 1.1, 0.3, 1.15);
          s.add(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.62, 20).translate(0, 0.31, 0), new THREE.MeshLambertMaterial({ color: '#1c1416' })), -0.42, 0, 1.1); // prettier-ignore
          s.hz = s.add(haze(s.view));
          s.undo.push(() => s.hz.free());
          s.sfx('fire', 0.2);
          s.up = [];
        },
        run(s, T) {
          const a = s.a.a,
            on = span(T, 1.1, 1.35);
          a.bl = 99;
          // it comes from everywhere and goes in at the spout
          const x = -0.17,
            y = 0.785,
            z = 1.02;
          if (T < 0.85)
            for (let i = s.up.length ? 3 : 80; i--;) {
              const old = s.up.length < 80 ? R() * 0.9 : 0, // there has been steam all the time
                X = x + (R() - 0.4) * 0.55,
                Y = y + 0.3 + R() * 0.42,
                n = 34 + R() * 12,
                q = s.fx.mix.put(
                  0,
                  X,
                  Y,
                  z + (R() - 0.5) * 0.3,
                  ((x - X) / n) * 0.55,
                  ((y - Y) / n) * 0.45,
                  0,
                  0.15,
                  n,
                  0.96,
                  0.92,
                  0.9,
                  0.12,
                );
              Object.assign(q, { life: n * (1 - old), s: 0.15 * (1 - old * 0.8), gs: -0.12 / n, X, Y, n });
              s.up.push(q);
            }
          for (const q of s.up)
            if (q.life > 0) {
              // slowly at first, then it is pulled in
              const k = 1 - q.life / q.n,
                e = k * k;
              q.x = mix(q.X, x, e) + 0.03 * Math.sin(k * 7 + q.n) * (1 - k);
              q.y = mix(q.Y, y, e);
              q.vx = q.vy = 0;
            }
          s.at(1.1, () => (s.sfx('hush', 0.9), s.gaze('a', 'cam')));
          s.lamp(mix(-0.75, 0.15, on), mix(0.55, 0.9, on), mix(1.5, 0.75, on), mix(1.5, 0.75, on), '#ff8a3a');
          s.hz.aim(on < 0.5 ? _c.set(-0.26, 0.92, 1.05) : a.at('mouth', _c));
          s.hz.blur = 0.9;
          s.hz.material.uniforms.r.value.set(0.36, 0.44);
          a.look.flashColor.value.set('#0a0610');
          a.look.flash.value = 0.95 - 0.6 * on;
        },
        cam: {
          fit: [0.3, 1.1, 0.2],
          w: 0.75,
          p: (k, o, s) => o.set(-0.02, 0.98, 2.5 - 0.06 * s.T),
          t: (k, o) => o.set(0.04, 1.06, 1),
          fov: 40,
        },
      }),
    ],
  ],
};
const seen = new Set(); // the second time in one sitting it is only the end of it
/** the picture of somebody who comes to fight, as a shot for js/main.js. o: { id, tint, d, set, foe: { id, tint }, short }.
 *  What it looks like does not depend on the place: this is where they are at home. Reduced motion always gets the short one */
export function entrance({ id, tint, d = 1, set = 'orkhon', foe, short = seen.has(id), calm }) {
  const A = PIC[id];
  if (!A) return null;
  const from = short || calm ? A.dur - A.short : 0,
    len = A.dur - from,
    N = A.name;
  seen.add(id);
  return {
    dur: len,
    aura: id,
    cuts: A.cuts
      .filter((c, i) => (A.cuts[i + 1]?.[0] ?? A.dur) > from + 0.05)
      .map(([t, make]) => {
        const c = make({ foe }, d),
          t0 = Math.max(t, from),
          { build, run } = c;
        for (const q of Object.values(c.cast)) {
          q.id ??= id;
          if (q.id === id && tint) q.tint ??= tint;
          q.talks = false;
        }
        return {
          set,
          time: '',
          music: undefined,
          ...c,
          at: (t0 - from) / len,
          build(s) {
            s.T = t0;
            const did = {};
            s.undo = [noName];
            s.at = (q, f) => s.T >= q && !did[q] && ((did[q] = 1), f());
            build?.(s);
          },
          run(s) {
            s.T = t0 + s.t;
            run?.(s, s.T);
            if (N) name(id, { ...N, x: d > 0 ? N.x : 1 - N.x }, (s.T - N.at) / N.len);
          },
        };
      }),
  };
}

// ================================================================= Chinggis Khaan
/** He does not come in. One notices that he is there: the wind has stopped, the hair of every banner hangs toward him, the horses have put
 *  their heads down, and nobody looks him in the face. He says nothing, he does not blink, and he only looks.
 *  Takes a cut with him in it and gives it back changed; js/scenes.js sends every cut of the story through here. A cut without him, or the
 *  living man of the year 1206 (alive), stays as it is. In the cast: free: 1 leaves the wind to the scene. */
export function khaan(cut) {
  const key = Object.keys(cut.cast || {}).find((k) => cut.cast[k].id === 'khaan');
  if (!key || cut.cast[key].alive) return cut;
  const K = cut.cast[key],
    free = K.free,
    face = [K.x || 0, /^sit/.test(K.do) ? 1.0 : 1.7, K.z || 0],
    feet = [face[0], 0.15, face[2] + 0.25],
    /** a look into his face becomes a look at the ground in front of him */
    low = (g) => (g === key || (Array.isArray(g) && Math.hypot(g[0] - face[0], g[1] - face[1], g[2] - face[2]) < 0.75) ? feet : g),
    cast = {};
  for (const [k, q] of Object.entries(cut.cast)) {
    if (k === key) cast[k] = { ...q, talks: false, mood: null, do: { talk: 'idle', sit_talk: 'sit' }[q.do] || q.do };
    else
      cast[k] = {
        ...q,
        ...(q.gaze ? { gaze: low(q.gaze) } : {}),
        ...(q.id === 'salkhi' && /^(idle|stand)$/.test(q.do || 'idle') ? { do: 'crouch' } : {}),
      };
  }
  const { build, run, start } = cut,
    /** the same for what happens later in the cut */
    tame = (s) => {
      if (s.tamed) return;
      s.tamed = 1;
      const { gaze, act } = s;
      s.gaze = (k, at) => gaze.call(s, k, k === key ? at : low(at));
      s.act = (k, what) => act.call(s, k, k === key ? { talk: 'idle', sit_talk: 'sit' }[what] || what : what);
    };
  return {
    ...cut,
    cast,
    build(s) {
      tame(s);
      s.lean = { x: face[0], z: face[2], k: 0 };
      build?.(s);
      s.w0 = s.wind ?? 1;
      if (!free) s.sfx('hush', 0.35);
    },
    start(s) {
      tame(s);
      start?.(s);
    },
    run(s, more) {
      run?.(s, more);
      const a = s.a[key];
      a.bl = 99; // he does not blink
      a.mood = null;
      if (free) return;
      // the air needs a moment to notice
      const k = s.calm ? 1 : io(clamp(s.life / 0.9));
      s.wind = Math.min(s.wind ?? 1, s.w0 * (1 - k));
      s.stage.speed = Math.min(s.stage.speed, mix(1, 0.015, k));
      s.lean.k = 0.42 * io(clamp((s.life - 0.35) / 1.5));
    },
  };
}
