// Presence. What the world does when one of them is there: it holds its breath, sinks, goes out of focus, goes dark. Nobody glows.
// One definition for each of them (AURA), and everything that shows who somebody is asks here:
//   entrance()   their own picture before the first round            js/scenes.js, js/main.js
//   Presence     standing still in a fight, and the last super       js/view.js
//   taste()      the choosing screen                                 js/select.js
//   khaan()      Chinggis Khaan in a scene of the story              js/scenes.js, js/suren_scenes.js, js/suren_story.js
// To give somebody new a presence: say in one sentence what the world does around them, and only them. If the sentence is
// "they glow", it is the wrong sentence.
import * as THREE from 'three';
import { ease, span } from './cine.js';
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
  m.flow = (k, t, h, d = 1, lift = 0) => {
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
          z = z0 + Math.cos(t * 1.6 - u * 3 + ph * 3) * 0.12 * u * L + (hash(i + 3) - 0.5) * 0.5 * u,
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
      uniforms: { a: { value: 0 }, kind: { value: 0 }, arm: { value: 0 }, t: { value: 0 }, c: { value: new THREE.Color(col) } },
      vertexShader: 'varying vec2 u;void main(){u=vec2((uv.x-.5)*1.2,uv.y*1.5);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec2 u;uniform float a,kind,arm,t;uniform vec3 c;${SHAPE}void main(){vec2 p=u;p.x+=.018*sin(p.y*9.+t*3.)*p.y;float d=man(p,kind,arm,t),s=mix(.006,.05,p.y/1.4);gl_FragColor=vec4(c,smoothstep(s,-s,d)*a*mix(1.,.72,p.y/1.4));${END}`,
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
      fragmentShader: `uniform vec3 c;uniform float a;varying float v;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(c,smoothstep(.5,mix(.05,.38,v),d)*a*(.35+.65*v));${END}`,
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

// ================================================================= the name, written from the top to the bottom
const CSS = `.nmB{position:fixed;z-index:1;pointer-events:none;opacity:0;color:var(--c);line-height:0}.nmB svg{display:block;height:var(--h)!important;overflow:visible}
.nmB small{position:absolute;left:50%;top:calc(100% + 1.4vh);transform:translateX(-50%);font:800 clamp(15px,2.5vh,24px)/1 var(--txt);letter-spacing:.16em;text-transform:uppercase;white-space:nowrap;margin-right:-.16em}`;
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
  const s = NAME.style,
    tall = innerHeight > innerWidth,
    svg = NAME.firstChild,
    w = clamp(k) * 104 - 2; // a wet edge that runs down
  s.setProperty('--h', `${tall ? o.h * 0.58 : o.h}vh`);
  s.setProperty('--c', o.c);
  s.left = `${(tall ? 0.5 + Math.sign(o.x - 0.5) * 0.36 : o.x) * 100}vw`;
  s.top = `${tall ? 13 : (o.y ?? 16)}vh`;
  s.transform = 'translateX(-50%)';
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
const NONE = {
    ...flat(['#020308', '#03050b', '#060a14'], ['#04060c', 2, 9]),
    ground: ['#05070c', '#04060a', '#06080e'],
    grass: ['#030408', '#0a0f18'],
    mt: '#05070d',
    wx: 0,
    tufts: 0,
  },
  STORM = {
    ...flat(['#0b0822', '#1f1750', '#4a3a92'], ['#241b56', 7, 40]),
    key: ['#a99cf0', 1.5],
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
    mt: '#ffffff',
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
  DUSTY = (k) => ({
    ...flat(k ? ['#a8643a', '#cf8e54', '#ffd890'] : ['#4a3558', '#d8804a', '#ffdc92'], k ? ['#d9a060', 1.5, 9] : ['#e8a464', 7, 46]),
    sun: [0.02, 0.2, '#fff4cc', 0.17],
    key: ['#ffc27a', 2.3],
    hemi: ['#ffb880', '#5a3028', 1.0],
    ground: ['#a8783e', '#8a6032', '#bb8848'],
    grass: ['#6a4c24', '#dba04a'],
    mt: '#c08a5a',
    rim: '#ffe6a8',
    wx: 0,
  }),
  /** the field that Erkhem walks through: [who, x, z, size] */
  FIELD = [
    [0, -1.7, -1.9, 1],
    [4, -0.9, -2.3, 1],
    [1, 0.75, -1.7, 1],
    [3, 1.45, -1.5, 1],
    [9, 2.2, -1.9, 1],
    [2, 2.9, -1.4, 1],
    [8, -2.6, -1.6, 1],
    [7, 3.4, -2.3, 1],
    [0, 0.1, -3.0, 1],
    [9, 1.2, -2.8, 1],
  ],
  /** the shadows of Zairan: [when, which way (0 is toward us), how long, does it raise an arm, has it horns] */
  SHADES = [
    [-1, 1.75, 1.15, 0, 0],
    [0.3, 0.9, 1.7, 1, 0],
    [0.5, -0.75, 1.5, 0, 1],
    [0.7, 0.15, 2.0, 1, 1],
    [0.85, -1.7, 1.3, 1, 0],
    [1.0, 2.6, 1.0, 0, 1],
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

const BARE = ['falcon', 'fans', 'ger', 'pony', 'tug_white', 'tug_black', 'poles', 'ovoo', 'bones', 'fires'];

/** Süren: she plants the pole, and everything stops except the hair that was cut */
PIC.suren = {
  dur: 2.1,
  short: 1.1,
  name: { x: 0.84, y: 27, h: 46, c: '#f4efe2', at: 0.85, len: 0.55 },
  cuts: [
    [
      0,
      (x, d) => ({
        hide: BARE,
        look: flat(['#141b28', '#4c5f70', '#f6f1e2'], ['#cdd3d2', 9, 60], {
          key: ['#f4f7ff', 0.9],
          hemi: ['#b8c8dc', '#2c3240', 0.75],
          ground: ['#5c666a', '#4a5458', '#767c7a'],
          grass: ['#343d42', '#8f9a98'],
          mt: '#4a5870',
          rim: '#ffffff',
          wx: 0,
        }),
        cast: { a: { x: 0, z: 0, yaw: 0.62 * d, do: 'stand', tt: 60, gaze: [2.4 * d, 1.75, 2.2] } },
        build(s) {
          s.hair = s.add(streamer(90, 4.4, 0.011));
          s.air = s.add(motes(260, [-5, 5, 0, 5, -5, 2.2], { size: 0.03, c: '#f2f4f2' }));
          s.v = 1;
        },
        run(s, T) {
          const a = s.a.a,
            still = span(T, 0.44, 0.52);
          s.at(0.44, () => {
            s.sfx('plant', 1);
            s.shake(0.07);
            s.fx.puff(a.at('butt', _a).x, 0, 7, 0.04, 0.14);
          });
          s.at(0.5, () => s.sfx('hairwind', 1.1));
          s.stage.speed = 2.2 * (1 - still);
          s.air.move(d * 5.5 * s.dt * (1 - still), -0.9 * s.dt * (1 - still));
          a.bl = 99;
          a.wind = d * mix(2.4, 0, still);
          s.hair.flow(0.2 + 0.8 * io(clamp((T - 0.4) / 0.95)), 1 + s.t, a.at('hoop', _a), d, 0.04);
        },
        cam: { p: (k, o, s) => o.set((1.0 - 0.05 * s.T) * d, 0.3, 2.75), t: (k, o) => o.set(0.72 * d, 1.86, 0), fov: 50 },
      }),
    ],
  ],
};

/** Khüder: the ground gives way under one step, what comes loose rises, waits for him, and falls when he has breathed out */
PIC.khuder = {
  dur: 2.1,
  short: 1.15,
  name: { x: 0.8, y: 17, h: 54, c: '#fbeccb', at: 1.0, len: 0.5 },
  cuts: [
    [
      0,
      (x, d) => ({
        hide: BARE,
        look: flat(['#3b2a4a', '#d9824a', '#ffdf9a'], ['#e8a868', 6, 40], {
          key: ['#ffd9a0', 2.7],
          hemi: ['#ffc890', '#6a3a2a', 1.15],
          ground: ['#a8823e', '#8d6a34', '#c0904c'],
          grass: ['#6b5426', '#e0b050'],
          mt: '#b07a52',
          rim: '#fff0c0',
          sun: [0.18 * -d, 0.16, '#fff3c8', 0.1],
          wx: 0,
        }),
        cast: { a: { x: 0, z: 0, yaw: 0.36 * d, do: 'stand', over: [(a, t) => PIC.khuder.step(t)], gaze: [1.6 * d, 1.62, 3], mood: 'rest' } },
        build(s) {
          s.view.brute.clear();
          s.view.brute.ground();
          s.undo.push(() => s.view.brute.clear());
          s.bits = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), new THREE.MeshLambertMaterial({ color: '#8a5c34', flatShading: true }), 90);
          s.bits.frustumCulled = false;
          s.bits.castShadow = true;
          s.add(s.bits);
          s.air = s.add(motes(240, [-1.6, 1.6, 0, 2.4, -1.4, 1.9], { size: 0.012, c: '#ffe2ac', a: 0 }));
        },
        run(s, T) {
          const B = s.view.brute;
          PIC.khuder.T = T;
          s.at(0.34, () => {
            s.sfx('stamp', 1.1);
            s.sfx('crack', 0.9, 0, 0.04);
            s.shake(0.3);
            B.crater(0.12 * d, 1.25, 13);
            B.crater(0.12 * d, 0.7, 0);
            B.gust(0, 1.8);
            for (let i = 0; i < 26; i++) {
              const a = (i / 26) * 6.283;
              s.smoke(Math.cos(a) * 0.4, 0.08, Math.sin(a) * 0.35, { k: 4, vx: Math.cos(a) * 0.05, vz: Math.sin(a) * 0.04, vy: 0.006, s: 0.12, gs: 0.006, life: 34, r: 0.86, g: 0.62, b: 0.36, a: 0.7 }); // prettier-ignore
            }
          });
          B.move({ t: Math.floor(T * 60), wall: 9 });
          const W = s.stage.wave.value;
          if (W.w > 0.01) ((W.z += B.waveV), (B.waveV *= 0.965), (W.w *= 0.94));
          // up, slower and slower, and then all at once down
          const up = T - 0.34,
            fall = Math.max(0, T - 1.82);
          for (let i = 0; i < 90; i++) {
            const h = hash(i),
              q = 0.35 + 1.0 * hash(i + 40),
              r = 0.45 + 1.15 * hash(i + 20),
              a = h * 6.283,
              top = (0.35 + 1.9 * hash(i + 60)) * (1 - Math.exp(-Math.max(0, up - 0.05 * h) * 2.4)),
              y = up < 0 ? -1 : Math.max(0.02, top - 14 * fall * fall),
              z = (0.017 + 0.05 * hash(i + 80) ** 3) * 1.1;
            _m.compose(_a.set(Math.cos(a) * r, y, Math.sin(a) * r * 0.8 + 0.1), _q.setFromEuler(_e.set(up * q * 1.3 + i, up * q + i, 0)), _b.setScalar(z));
            s.bits.setMatrixAt(i, _m);
          }
          s.bits.instanceMatrix.needsUpdate = true;
          s.air.u.a.value = 0.9 * span(T, 0.4, 0.6);
          s.air.move(0, (T < 1.82 ? 0.8 * Math.exp(-Math.max(0, up) * 1.6) : -7 * fall * 8) * s.dt);
          s.at(1.8, () => (s.sfx('sub_h', 0.8, 0, 0.12), s.shake(0.05)));
          s.stage.speed = mix(1, 0.15, span(T, 0.4, 0.8));
          s.a.a.bl = T > 1.52 && T < 1.6 ? -1 : 99;
        },
        cam: {
          p: (k, o, s) => ((k = io(clamp((s.T - 0.42) / 0.85))), o.set(mix(0.95, 0.5, k) * d, mix(0.1, 0.62, k), mix(1.55, 1.75, k))),
          t: (k, o, s) => ((k = io(clamp((s.T - 0.42) / 0.8))), o.set(mix(0.3, 0.34, k) * d, mix(0.32, 1.5, k), 0)),
          fov: 46,
        },
      }),
    ],
  ],
  /** the right foot comes down */
  step() {
    const k = 1 - io(clamp((this.T - 0.16) / 0.17));
    return { full: 1, sp: [2 + 4 * k, 0, 0], aL: [-10, 0, -30], aR: [-10, 0, 30], fL: [0, -28, 0], fR: [0, 28, 0], tL: [-2, 0, 9], tR: [-58 * k - 2, 0, -9], sR: [74 * k, 0, 0], kR: [-16 * k, 0, 0] };
  },
};

/** Nomin: there is one thing in the world that is sharp, and it is her eye. And then whoever she looks at stands in a shadow */
PIC.nomin = {
  dur: 1.95,
  short: 1.2,
  name: { x: 0.8, y: 17, h: 54, c: '#f7f0dc', at: 0.25, len: 0.45 },
  cuts: [
    [
      0,
      (x, d) => ({
        hide: ['falcon', 'fans'],
        cast: { a: { x: 0, z: 0, yaw: 0.52 * d, do: 's1', tt: 24, rate: 0.0001, wind: 0.5 * d } },
        look: { key: ['#ffe2b8', 2.2], hemi: ['#c9b8c8', '#4a4460', 1.1], sun: [0.3 * d, 0.1, '#fff0c0', 0.05] },
        build(s) {
          s.hz = s.add(haze(s.view));
          s.undo.push(() => s.hz.free());
          s.sfx('bow_draw', 0.9);
          s.stage.speed = 0.3;
        },
        run(s, T) {
          const a = s.a.a;
          a.bl = 99;
          const e = a.at('mouth', _c);
          s.eye = V(e.x, e.y + 0.085, e.z);
          s.hz.aim(s.eye);
          s.hz.blur = mix(0.2, 1.4, span(T, 0, 0.35));
          s.hz.material.uniforms.r.value.set(0.36, 0.2);
        },
        cam: {
          p: (k, o, s) => (s.a.a.at('mouth', o), o.set(o.x + 0.34 * d, o.y + 0.02, o.z + 1.0 - 0.06 * s.T)),
          t: (k, o, s) => (s.a.a.at('mouth', o), o.set(o.x + 0.1 * d, o.y + 0.07, o.z)),
          fov: 24,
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
        cam: { p: (k, o) => o.set(0.2 * d, 7.6, 3.6), t: (k, o) => o.set(0.5 * d, 0.3, 0), fov: 30 },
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
        look: { ...NONE, key: ['#a8c4ff', 0.55], hemi: ['#5a78b8', '#05060c', 0.3], rim: '#cfe2ff', sun: [0, 1, '#000000', 0.001] },
        cast: { a: { x: 0, z: 0, yaw: 0.18 * d, do: 'idle', tt: 30, rate: 0.12, gaze: 'cam', mood: 'rest', wind: 0 } },
        build(s) {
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
            g.scale.set(0.13, 0.05, 1);
            g.material.opacity = open * 0.95;
          });
          s.air.move(0.02 * s.dt * d, -0.12 * s.dt * (1 - span(T, 0.8, 1.05)));
          // one breath: it leaves, slows down, and stays
          s.at(0.62, () => s.sfx('step_snow', 0.25));
          if (T > 0.6 && T < 0.86 && !s.calm)
            for (let i = 0; i < 2; i++) {
              const q = s.fx.mix.put(0, m.x + (R() - 0.5) * 0.03, m.y - 0.01, m.z + 0.06, (0.006 + R() * 0.012) * d, -0.002 + R() * 0.004, 0.006, 0.035, 400, 0.78, 0.88, 1, 0.2); // prettier-ignore
              q.drag = 0.93;
              q.gs = 0.0012;
              s.puffs.push(q);
            }
          for (const q of s.puffs) q.gs *= 0.955;
          s.at(1.3, () => s.sfx('sheath', 1.1));
          const cut = clamp((T - 1.3) / 0.13),
            U = s.blade.u;
          s.blade.position.set(0, m.y - 0.17, m.z + 0.3);
          s.blade.rotation.z = 0.1 * d;
          s.blade.scale.set(2.6 * d, 0.07, 1);
          U.from.value = 0;
          U.to.value = cut * 1.1;
          U.a.value = cut * (0.75 + 0.6 * Math.exp(-(T - 1.42) * 9));
          s.lamp(m.x + mix(-0.8, 0.2, cut) * d, m.y - 0.3, m.z + 0.45, 5 * cut * (0.55 + 0.7 * Math.exp(-(T - 1.42) * 7)), '#bcd4ff');
        },
        cam: { p: (k, o, s) => o.set(0.2 * d, 1.6, 1.55 - 0.05 * s.T), t: (k, o) => o.set(0.15 * d, 1.68, 0), fov: 30 },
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
        cast: { a: { x: -0.55 * d, z: 0, yaw: 0.3 * d, do: 'idle', tt: 0, rate: 0.35, gaze: 'cam', mood: 'rest' } },
        build(s) {
          const G = (s.them = s.add(new THREE.Group())),
            put = (n, x, z, k, o = {}) => (s.prop(n, x, z, k, o.ry ?? 0.1 * d, { dark: '#05040c', noShadow: 1, ink: 0.02, quiet: 1, ...o }), s.g.children.at(-1));
          for (const [n, X, z, k, o] of THEM) G.attach(put(n, (X - 0.55) * d, z, k, o));
          G.visible = false;
        },
        run(s, T) {
          const on = s.calm ? hill(T, 1.0, 1.3, 1.6, 1.9) > 0.4 : (T >= 1.05 && T < 1.13) || (T >= 1.18 && T < 1.2);
          s.at(1.0, () => (s.sfx('onebeat', 1.2), s.sfx('jingle', 0.4, 0, 0.1)));
          s.stage.look(on ? BOLT : STORM);
          s.stage.speed = T < 1.0 ? 1 : 0.1;
          s.them.visible = on;
          s.a.a.look.flashColor.value.set('#0a0716');
          s.a.a.look.flash.value = on ? 0.93 : 0;
          s.a.a.bl = 99;
        },
        cam: { p: (k, o, s) => o.set(0.1 * d, 0.5, 5.6 - 0.12 * s.T), t: (k, o) => o.set(0.1 * d, 1.5, 0), fov: 32 },
      }),
    ],
  ],
};

/** Salkhi: a hundred horses that are not there come over the hill. When the dust is down there is one */
PIC.salkhi = {
  dur: 2.1,
  short: 1.15,
  name: { x: 0.84, y: 17, h: 50, c: '#fff3d6', at: 1.15, len: 0.45 },
  cuts: [
    [
      0,
      (x, d) => ({
        hide: BARE,
        look: DUSTY(1),
        cast: { a: { x: 0, z: -0.4, yaw: 0.5 * d, do: 'idle', tt: 60, rate: 0.5, wind: 1.6 * d } },
        build(s) {
          s.view.brute.clear();
          s.view.brute.ground();
          s.undo.push(() => s.view.brute.clear());
          s.sfx('trample', 1.1);
          s.sfx('horse', 0.8, -0.4 * d);
          s.n = 0;
          s.a.a.boyS = 'away';
        },
        run(s, T) {
          const a = s.a.a,
            c = span(T, 0.75, 1.35);
          if (a.boy) a.boy.root.visible = false;
          s.stage.look(DUSTY(1), DUSTY(0), c);
          a.look.flashColor.value.set('#5c2c12');
          a.look.flash.value = 1 - span(T, 0.7, 1.15);
          a.bl = 99;
          if (T < 0.8) s.shake(0.06);
          s.at(0.42, () => s.sfx('trample', 1.2, 0.3 * d));
          while (s.n < Math.min(0.8, T) * 60) {
            s.n++;
            for (let i = 0; i < 3; i++) {
              const x = (R() - 0.5) * 5,
                z = 2.6 - R() * 4.4;
              s.smoke(x, 0.1 + R() * 0.3, z, { k: 4, vx: 0.05 * d + (R() - 0.5) * 0.03, vy: 0.012 + R() * 0.016, vz: 0.03, s: 0.22 + R() * 0.2, gs: 0.013, life: 40 + R() * 36, r: 0.93, g: 0.66, b: 0.38, a: 0.5 }); // prettier-ignore
            }
          }
          s.at(1.4, () => s.sfx('hoof', 1.1));
        },
        cam: { p: (k, o, s) => o.set(1.25 * d, 0.34, 3.3), t: (k, o) => o.set(0.5 * d, 1.5, -0.4), fov: 44 },
      }),
    ],
  ],
};

/** Erkhem: he walks out between them and looks at nobody. The silk settles. Nobody makes a sound */
PIC.erkhem = {
  dur: 2.15,
  short: 1.2,
  name: { x: 0.82, y: 17, h: 50, c: '#fbf1dc', at: 1.35, len: 0.45 },
  cuts: [
    [
      0,
      (x, d) => ({
        hide: BARE,
        look: flat(['#0d2c66', '#2f6db0', '#bfe0ee'], ['#8fb6c8', 5, 34], { key: ['#fff6df', 3.0], hemi: ['#9fc0e4', '#4a4636', 0.95], rim: '#ffffff', wx: 0 }),
        cast: {
          a: {
            x: 0,
            z: 0,
            yaw: 0.95 * d,
            do: 'walk',
            path: { p: [[-0.9 * d, -1.3], [0, 0]], u: [0, 0.52], ease: ease.lin }, // prettier-ignore
            wind: 1.4 * -d,
          },
        },
        build(s) {
          s.folk = [];
          for (const [n, X, z, k] of FIELD) s.folk.push(s.prop('fan' + n, X * d, z, k, 0, { look: 'a', quiet: 1, dim: 0.5, dye: dye(n, Math.round(-z * 3)), seed: X * 9 + z }));
          s.sfx('cheer', 0.7);
          s.stage.cheer = 1;
        },
        run(s, T) {
          const a = s.a.a,
            w = Math.floor(a.gone / 0.78);
          if (w !== s.w && T < 1.1) s.sfx('step_grass', 0.7);
          s.w = w;
          s.at(1.1, () => (s.act('a', 'stand'), (s.stage.cheer = 0), s.sfx('silk', 1), (a.yaw = 0.95 * d)));
          s.stage.speed = 1 - 0.95 * span(T, 1.1, 1.2);
          a.wind = -d * mix(1.6, 0, span(T, 1.1, 1.5));
          a.bl = 99;
        },
        cam: { p: (k, o, s) => o.set(0.9 * d, 0.55, 2.9), t: (k, o) => o.set(0.42 * d, 1.32, 0), fov: 40 },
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
          a.kit.ask = { shade: { to: 0, a: 0 } };
          a.kit.cast(false);
          a.bl = 99;
          const all = io(clamp((T - 1.45) / 0.12));
          s.at(1.45, () => s.sfx('hollow', 1.1));
          s.sh.forEach((m, i) => {
            const [t, at, long, arm, kind] = SHADES[i],
              u = m.u;
            u.a.value = 0.88 * span(T, t, t + 0.16);
            u.t.value = T + i;
            u.arm.value = arm * span(T, t + 0.25, t + 0.7) * (1 - all * 0.0);
            u.kind.value = kind * span(T, t + 0.2, t + 0.5);
            const Y = mix(at, (0.32 + (i - 2.5) * 0.17) * 1, all) * d;
            m.rotation.y = Math.PI + Y;
            m.scale.set(1.15 + 0.2 * all, 1, long * mix(1, 1.25, all));
          });
        },
        cam: { p: (k, o, s) => o.set(0.4 * d, 4.7 - 0.1 * s.T, 4.6), t: (k, o) => o.set(0.75 * d, 0.35, 0.75), fov: 40 },
      }),
    ],
  ],
};

/** the Mangas: the light goes out of the day. What is left is what it has eaten */
PIC.mangas = {
  dur: 2.15,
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
          for (const h of [-1, 0, 1]) for (const q of [-1, 1]) s.e.push([h, q, s.make('glow', 0, 0, 0, 0, 1, '#ff9a3a', 0.12, 0)]);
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
            s.headOf('a', h, g.position);
            g.position.x += q * 0.05;
            g.position.z += 0.1;
            g.material.opacity = span(T, 0.75 + Math.abs(h) * 0.14, 0.8 + Math.abs(h) * 0.14);
          });
          a.at('chest', s.belly.position);
          s.belly.position.y -= 0.42;
          s.belly.position.z += 0.3;
          s.belly.material.opacity = 0.75 * k * fire;
          s.lamp(s.belly.position.x, s.belly.position.y + 0.1, s.belly.position.z + 0.35, 3.2 * k * fire, '#ff5a1a');
          s.at(1.62, () => (s.act('a', 'win'), (a.tt = 60), s.sfx('jaws', 1.2), s.shake(0.12)));
        },
        cam: { p: (k, o, s) => o.set(0.75 * d, 0.6, 3.9 - 0.2 * s.T), t: (k, o) => o.set(0.42 * d, 1.55, 0), fov: 40 },
      }),
    ],
  ],
};
export const AURA = PIC;

/** the picture of somebody who comes to fight. x: { id, tint, d, place: fields of a cut that say where and when, short } */
export function entrance({ id, tint, d = 1, place = {}, short, as }) {
  const A = PIC[id];
  if (!A) return null;
  const from = short ? A.dur - A.short : 0,
    len = A.dur - from,
    L = A.cuts.filter(([t], i) => (A.cuts[i + 1]?.[0] ?? A.dur) > from + 0.05);
  return {
    dur: len,
    aura: id,
    cuts: L.map(([t, make], i) => {
      const c = make({ id, place }, d),
        t0 = Math.max(t, from),
        N = A.name,
        { build, run, cast } = c;
      for (const q of Object.values(cast)) {
        q.id ??= id;
        if (q.id === id && tint) q.tint ??= tint;
        q.talks = false;
      }
      return {
        ...place,
        ...c,
        at: (t0 - from) / len,
        build(s) {
          s.T = t0;
          s.done = {};
          s.undo = [noName];
          s.at = (q, f) => s.T >= q && !s.done[q] && ((s.done[q] = 1), f());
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
