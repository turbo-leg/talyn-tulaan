// The nine pictures of the promo (and a small tenth). Each is a cut of js/cine.js, so that it can be filmed or go into the game as it is.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { MAKE } from '../js/cine.js';
import { dye } from '../js/people.js';
import { toonify } from '../js/toon.js';
import {
  CAMP,
  birds,
  cart,
  churn,
  dog,
  cord,
  fuel,
  hair,
  hand,
  handOf,
  horse,
  khadag,
  pail,
  plume,
  smoke,
  steppe,
  washing,
} from '../js/steppe.js';
const V = (...a) => new THREE.Vector3(...a);
/** a shape with the light of the game */
const stuffed = (g, color, kind = 'cloth', ink = 0.0016) => {
  g.deleteAttribute('uv');
  g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(1), 3));
  const m = new THREE.MeshStandardMaterial({ color, side: THREE.DoubleSide });
  m.userData = { kind, gloss: 0, outline: 1 };
  const o = new THREE.Group();
  o.add(new THREE.Mesh(g, m));
  toonify(o, ink);
  return o;
};
// ================= 1, 4 and 9: one camp, one camera
const MORNING = {
  sky: ['#4f8fc8', '#a9cbd8', '#ffe6b6'],
  sun: [-1.3, 0.3, '#fff0c4', 0.04],
  cloud: ['#fff2dc', 0.62],
  key: ['#ffdca8', 2.3],
  hemi: ['#d6d9ea', '#8a7850', 1.2],
  fog: ['#f4dcb0', 40, 260],
  rim: '#ffe2a6',
  wx: 1,
};
const DEAD = {
  sky: ['#8a959d', '#aab1b4', '#cfd1ce'],
  sun: [-1.3, 0.3, '#c9ccca', 0],
  cloud: ['#a2abb0', 0.95],
  key: ['#dfe3e6', 1.1],
  hemi: ['#c8d0d6', '#77787a', 1.75],
  fog: ['#b4babb', 26, 230],
  rim: '#c8d0d4',
  wx: 0,
  speed: 0.02,
};
const EYE = { p: [0.2, 1.75, 7.4], t: [0.6, 1.62, -4], fov: 40 };
const HERD = [
  ['bay', -0.6, -12.6],
  ['black', 1.0, -13.8],
  ['grey', 2.2, -12.4],
  ['chestnut', 3.4, -14.8],
  ['gold', 0.2, -16.2],
  ['brown', 2.4, -17],
  ['white', 4.4, -17.4],
  ['dun', 5.8, -15.6],
  ['bay', 6.8, -19.4],
  ['black', 4.0, -20.4],
  ['chestnut', 8.8, -21],
  ['grey', 7.0, -23.4],
  ['brown', 10.6, -24],
  ['bay', 1.6, -20.6],
];
/** day: 'alive' with the wind in everything, 'dead' without, 'back' when it has returned */
const camp = (s, day) => {
  const dead = day === 'dead',
    W = (s.wind = dead ? 0 : 1);
  const S = steppe(s, {
      land: CAMP,
      sun: [-0.72, 0.42, -0.36],
      reach: 15,
      aim: [0, 0, -4],
      pal: dead
        ? { cloud: 0.05, water: '#b9c0c2', blade: ['#5c6350', '#a3a184'], plume: '#d8d4c8', grass: '#8e8f6c', patch: '#7b8062' }
        : {},
    }),
    h = S.h;
  const far = [-21, 12, -84]; // where the banners are: in picture 4 everybody looks there, or up
  S.grass({ from: [0.2, 7.2], to: [0.6, -4], wide: 0.62 });
  // ---- near: the washing
  S.put(
    washing(
      [-5.2, h(-5.2, 1.2) + 2.15, 1.2],
      [-3.1, h(-3.1, -4.4) + 2.0, -4.4],
      [
        { at: 0.15, wide: 1.25, len: 1.25, color: '#efe4cf', second: '#b8432e', light: 0.62 },
        { at: 0.36, wide: 0.75, len: 0.8, color: '#c8622e', second: '#e6cd98', kind: 'edge', light: 0.7 },
        { at: 0.58, wide: 1.25, len: 1.3, color: '#efe6d6', second: '#2f62a0', kind: 'edge', light: 0.58 },
        { at: 0.82, wide: 0.85, len: 0.75, color: '#7f9a5a', second: '#e6d9b0', light: 0.7 },
      ],
      { foot: h, w: W },
    ),
  );
  if (day !== 'back')
    S.prop('fan1', -3.55, -0.7, 1, dead ? 2.5 : 2.75, { pose: dead ? 'heart' : 'pin', quiet: 1, look: dead ? far : null });
  // ---- the children and what they run after
  const run = (id, x, z, ry, up, lean, q) => {
    const g = S.prop(id, x, z, 1, ry, { quiet: 1, ...q, y: up });
    g.rotation.order = 'YXZ';
    g.rotation.x = lean;
    return g;
  };
  if (dead) {
    const k = run('fan5', -0.75, 1.5, 0.75, 0, 0, { pose: 'hang', look: [2.2, 6.2, 5.5] });
    run('fan6', -1.95, -0.6, 1.7, 0, 0, { pose: 'clasp', look: [3, 7, 0] });
    S.put(dog(), 1.15, -0.2, 2.5);
    S.put(khadag((t, w, p) => (handOf(k, 0, p), (p.y -= 0.05), p), { len: 0.66, wide: 0.2, seed: 2, across: [0.9, 0, -0.3] }));
  } else if (day === 'back') {
    // she has caught it
    const k = run('fan5', 0.45, 0.4, 1.25, 0.2, 0.2, { pose: 'reach', joy: 0, look: [4, 2.2, 0] });
    run('fan6', -0.65, -0.7, 1.15, 0.08, 0.24, { pose: 'arms', look: [2, 2.4, 0.6] });
    S.put(dog({ do: 'run' }), -1.75, -1.6, 1.3, 1, 0.12);
    S.put(khadag((t, w, p) => handOf(k, 1, p), { len: 1.9, wide: 0.22, light: 1.22 }));
  } else {
    run('fan5', -0.75, 1.1, 1.2, 0.27, 0.2, { pose: 'reach', look: [0.6, 2.8, 1.2] });
    run('fan6', -1.95, -0.9, 1.15, 0.1, 0.24, { pose: 'arms', look: [0.6, 2.8, 1.2] });
    S.put(dog({ do: 'run' }), 1.0, -0.3, 1.3, 1, 0.08);
    S.put(khadag([-0.3, h(0, 1) + 2.62, 1.2], { len: 1.75, wide: 0.24 }));
  }
  // ---- the middle: work
  S.horse('dun', 4.6, -4.8, -1.45, { do: 'idle', f: 40, look: dead ? -0.9 : 0 });
  S.prop('fan9', 5.3, -3.9, 1, -2.0, { sit: 1, pose: dead ? 'lap' : 'milk', quiet: 1, look: dead ? far : null });
  S.put(pail(), 4.85, -4.15);
  S.horse('dun', 3.1, -4.3, 1.5, { size: 0.62, f: 100, look: dead ? 0.8 : 0 });
  S.prop('fan4', 9.0, -6.2, 1, dead ? -2.2 : -0.9, { pose: dead ? 'shade' : 'hips', quiet: 1, look: dead ? far : null });
  S.prop('ger', 7.4, -10.5, 1.05, -0.35, { dim: 0.8 });
  S.prop('ger', -5.6, -16.5, 1.05, 0.5, { dim: 0.8 });
  for (const [x, z, sd] of [
    [7.4, -10.5, 1],
    [-5.6, -16.5, 2],
  ]) {
    const p = S.put(
      smoke(x + 0.33, h(x, z) + 3.75, z - 0.3, {
        seed: sd,
        ...(dead ? { dead: 1, high: 2.6, lie: 2.4, color: ['#d4d6d4', '#a4a9ab'], alpha: 0.6 } : {}),
      }),
    );
    if (dead) p.u.cut.value = 0.28; // the fire is out: what was the last of it hangs over the roof
  }
  S.prop('fan3', 6.1, -6.9, 1, -0.3, { sit: 1, pose: 'bowl', quiet: 1, look: dead ? far : null });
  S.prop('fan1', 6.8, -7.0, 1, -0.2, { quiet: 1, dye: dye(1, 2), look: dead ? far : null });
  S.put(cart(), 9.6, -7.2, 0.5);
  S.put(churn(), 5.0, -7.4, 0.2);
  S.put(fuel(), 8.8, -5.9);
  // ---- further: the herd in the wind
  HERD.forEach(([c, x, z], i) =>
    dead
      ? S.horse(c, x, z, -1.2 + [0.1, -0.5, 0.5, 0.9, -0.3, 0.2, -0.9, 2.6, 0.3, -0.4, 1.9, 0, -0.6, 0.6][i], {
          f: i * 31,
          size: 0.95 + ((i * 5) % 4) * 0.03,
          head: [0, 0.1, 0, 0.5, 0, 0, 0.2, 0, 0.6, 0, 0, 0.3, 0, 0][i],
          look: [-0.4, 0.25, -0.2, 0.6, 0, 0.5, -0.4, 0, 0, 0.3, 0, 0, 0, 0][i],
        })
      : S.horse(c, x, z, -1.2 - (i % 3) * 0.09, {
          do: 'gallop',
          f: [0, 30, 6, 40, 12, 3, 34, 9, 44, 27, 5, 37, 1, 32][i],
          go: 1,
          size: 0.95 + ((i * 5) % 4) * 0.03,
        }),
  );
  const dust = { alpha: 0.75, color: ['#f8e2b8', '#d2ab7a'] };
  if (!dead)
    for (const [x, z, k, sd] of [
      [1, -15.5, 15, 3],
      [4, -21, 18, 5],
    ])
      S.put(
        plume({
          ...dust,
          seed: sd,
          long: 9,
          path: (a, t, w, p) => p.set(x + a * k, h(x + a * k, z - a * 6) + 0.6 + a * 1.9, z - a * 6),
          wide: (a) => 0.7 + 1.9 * a,
        }),
      );
  // ---- far: riders beyond the river, the ovoo, the hill of the nine banners
  [
    [2.0, -58, 'black', 4],
    [4.6, -59.5, 'chestnut', 0],
    [7.6, -58.6, 'bay', 9],
  ].forEach(([x, z, c, n], i) => {
    S.horse(c, x, z, dead ? -1.4 + i : -1.45, { do: dead ? 'idle' : 'gallop', f: i * 15, go: 1, tack: 1 });
    S.prop('fan' + n, x, z, 1, dead ? -1.4 + i : -1.45, { y: 0.62, pose: 'reins', quiet: 1 });
  });
  [
    ['grey', -3, -52],
    ['bay', -1.4, -53.4],
    ['black', -5.4, -53],
    ['white', -7.2, -51.6],
    ['dun', 0.4, -52.4],
    ['brown', -9.4, -53],
    ['chestnut', -4.2, -55],
  ].forEach(([c, x, z], i) => S.horse(c, x, z, dead ? -1.4 + i : -1.45, { do: dead ? 'idle' : 'gallop', f: i * 11, go: 1 }));
  if (!dead)
    S.put(
      plume({
        ...dust,
        seed: 8,
        long: 6,
        path: (a, t, w, p) => p.set(-4 + a * 16, h(-4 + a * 16, -57) + 0.5 + a * 1.8, -57),
        wide: (a) => 0.6 + 1.5 * a,
      }),
    );
  S.prop('ovoo', 13, -66, 1.5, 0.4);
  for (let i = 0; i < (day === 'back' ? 8 : 9); i++) {
    const a = i * 0.698 + 0.3,
      x = -21 + Math.cos(a) * 6.5,
      z = -84 + Math.sin(a) * 5;
    s.tug(x, z, { y: h(x, z) - 0.1, k: 2.1, ry: i * 1.3 });
  }
  if (!dead)
    S.put(
      birds(
        [
          [2, 13, -40, 0.7, 0],
          [3.2, 13.5, -41, 0.7, 0.2],
          [4.4, 14.1, -42, 0.7, 0.5],
          [3.4, 12.4, -40, 0.7, 0.4],
          [4.8, 12.1, -40, 0.7, 0.8],
          [6.1, 11.7, -40, 0.7, 0.1],
          [5.7, 14.8, -43, 0.7, 0.6],
        ],
        '#5a4a4a',
      ),
    );
  return S;
};
// ================= 5
const RED = {
  sky: ['#22090f', '#a82a1a', '#ff8436'],
  sun: [0.16, 0.3, '#ffb45c', 0.0],
  cloud: ['#2c0e14', 0.62],
  key: ['#ff9a5a', 2.6],
  hemi: ['#8a3a3c', '#1c0c18', 0.85],
  fog: ['#8c2616', 30, 340],
  rim: '#ff8a4a',
  wx: 0,
};
/** no wet light on it: against the sky it is a dark shape with fire inside */
const matt = (a) =>
  a.look.materials.forEach((m) => {
    if (m.name === 'face' || !/hide|skin|body/i.test(m.name + m.defines.KIND)) if (m.defines.KIND !== 6) return;
    m.defines.KIND = 7;
    m.customProgramCacheKey = () => 'matt' + m.name;
    m.needsUpdate = true;
  });
const night = (s) => {
  s.wind = 0;
  const S = steppe(s, {
      land: CAMP,
      sun: [0.25, 0.36, -0.72],
      reach: 15,
      aim: [0, 0, -4],
      pal: {
        grass: '#4a2620',
        patch: '#38201c',
        earth: '#5a3024',
        shade: '#1c0c12',
        water: '#ff8a4a',
        forest: '#160a0e',
        blade: ['#1c0e10', '#6e3424'],
        plume: '#9a5040',
        cloud: 0.1,
      },
    }),
    h = S.h,
    it = [22, 30, -100];
  S.grass({ from: [-0.6, 7.6], to: [1.4, -4], wide: 0.68, plumes: 420 });
  const run = (id, x, z, ry, up, lean, q) => {
    const g = S.prop(id, x, z, 1, ry, { quiet: 1, dim: 0.5, ...q, y: up });
    g.rotation.order = 'YXZ';
    g.rotation.x = lean;
    return g;
  };
  S.prop('ger', 7.6, -11.5, 1.05, -0.35, { dim: 0.34 });
  S.prop('ger', -6.4, -16.5, 1.05, 0.5, { dim: 0.34 });
  run('fan1', -2.75, 2.7, 2.5, 0, -0.06, { pose: 'heart', look: it, dye: dye(1, 2) });
  run('fan5', -2.1, 3.05, 2.6, 0, -0.05, { pose: 'heart', look: it });
  run('fan4', -0.75, 1.3, 2.7, 0, -0.1, { pose: 'shield', look: it });
  // whoever can run, runs this way
  [
    ['black', 3.1, 0.6, 1.0, 6],
    ['bay', 3.0, -6.4, 0.25, 34],
    ['grey', 0.6, -8.5, 0.55, 3],
    ['chestnut', 4.2, -11.5, 0.3, 40],
    ['dun', 1.6, -14, 0.5, 9],
    ['brown', -0.9, -13, 0.7, 30],
  ].forEach(([c, x, z, ry, f]) => S.horse(c, x, z, ry, { do: 'gallop', f, go: 1 }));
  for (const [x, w, z, sd] of [[-6, 60, -62, 6]])
    S.put(
      plume({
        seed: sd,
        alpha: 0.95,
        speed: 0.3,
        color: ['#7c2418', '#2c0c10'],
        long: 8,
        path: (a, t, v, p) => p.set(x + a * w, h(x, z) + 0.5 + 1.2 * Math.sin(a * 3.1), z),
        wide: (a) => 1.6 + 2.6 * Math.sin(a * 3.1),
      }),
    );
  S.put(
    plume({
      seed: 4,
      alpha: 0.7,
      color: ['#c4502c', '#6a2018'],
      long: 7,
      path: (a, t, w, p) => p.set(1.5 + a * 6, h(1.5 + a * 6, -9 - a * 12) + 0.5 + a * 2.2, -9 - a * 12),
      wide: (a) => 0.7 + 2.2 * a,
    }),
  );
  return S;
};
/** asleep on its knees, folded over its own arms: the back is the highest thing about it */
const CURL = () => ({
  full: 1,
  y: 0.5,
  hp: [70, 0, 0],
  sp: [16, 0, 0],
  ch: [12, 0, 0],
  nk: [-30, -34, 0],
  hd: [-28, -38, 0],
  tL: [-138, 0, 12],
  tR: [-134, 0, -12],
  sL: [156, 0, 0],
  sR: [158, 0, 0],
  kL: [30, 0, 0],
  kR: [30, 0, 0],
  aL: [-172, 0, -20],
  aR: [-160, 0, 34],
  fL: [0, -60, 0],
  fR: [0, 62, 0],
});
// ================= 2: a cut through the hill
const DEEP = {
  sky: ['#060a1c', '#0e1a3e', '#28477a'],
  sun: [-0.24, 0.24, '#8fb0ea', 0.03],
  stars: 0,
  cloud: ['#1c2c54', 0.4],
  key: ['#8fa8f0', 1.3],
  hemi: ['#3a4c86', '#1c0c14', 0.75],
  fog: ['#1c2f58', 30, 160],
  rim: '#9fc0ff',
  wx: 0,
  tufts: 0,
};
const crest = (x) => 2.35 + 0.75 * Math.exp(-(((x + 1.6) / 4.6) ** 2)) + 0.06 * Math.sin(x * 2.1) + 0.03 * Math.sin(x * 5.3 + 1);
const HOLE = [0.35, -1.45, 4.7, 2.2];
const stars = (s, n, far = 90) => {
  const p = [];
  for (let i = 0; i < n; i++) {
    const a = Math.sin(i * 127.1) * 43758.5,
      b = Math.sin(i * 311.7) * 23421.6,
      f = (v) => v - Math.floor(v);
    p.push((f(a) - 0.5) * far * 1.3, f(b) * far * 0.5 + 1, -far);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  s.g.add(new THREE.Points(g, new THREE.PointsMaterial({ color: '#cfdcff', size: 2.6, sizeAttenuation: false, fog: false })));
};
const under = (s) => {
  s.wind = 1;
  s.stage.g.children.forEach((m) => {
    if (m.renderOrder !== -10) m.visible = false;
  });
  (s.undo ??= []).push(() => s.stage.g.children.forEach((m) => (m.visible = true)));
  const out = new THREE.Shape(),
    hole = new THREE.Path(),
    [cx, cy, rx, ry] = HOLE,
    u = { t: { value: 0 } };
  out.moveTo(-14, -8);
  for (let i = 0; i <= 120; i++) {
    const x = -14 + (28 * i) / 120;
    out.lineTo(x, crest(x));
  }
  out.lineTo(14, -8);
  for (let i = 0; i <= 90; i++) {
    const a = (i / 90) * 6.2832,
      k = 1 + 0.05 * Math.sin(a * 5 + 1) + 0.035 * Math.sin(a * 9) + 0.02 * Math.sin(a * 17);
    const x = cx + Math.cos(a) * rx * k,
      y = Math.max(cy - ry * 0.95 + 0.05 * Math.sin(x * 3), cy + Math.sin(a) * ry * k);
    i ? hole.lineTo(x, y) : hole.moveTo(x, y);
  }
  out.holes.push(hole);
  const N = `float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+7.1;a*=.5;}return s;}`;
  const flat = (body) =>
    new THREE.ShaderMaterial({
      uniforms: u,
      side: THREE.DoubleSide,
      vertexShader: 'varying vec3 p;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
      fragmentShader: `varying vec3 p;uniform float t;${N}void main(){vec3 c;${body}gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}`,
    });
  const face = new THREE.Mesh(
    new THREE.ShapeGeometry(out, 4),
    flat(`
    float x=p.x,top=2.35+.75*exp(-pow((x+1.6)/4.6,2.))+.06*sin(x*2.1)+.03*sin(x*5.3+1.),d=top-p.y,w=(fbm(vec2(x*.35,p.y*.6))-.5);
    float b=d*1.35+w*1.5+.18*sin(x*.7);float k=floor(b);float f=fract(b);
    c=mix(vec3(.030,.048,.110),vec3(.010,.013,.034),clamp(d/6.,0.,1.));c*=.78+.5*h21(vec2(k,3.));c*=1.-.35*smoothstep(.10,.03,f);c*=.9+.2*step(.52,fbm(vec2(x*2.,p.y*7.)));
    vec2 z=p.xy*vec2(1.15,2.)+vec2(floor(p.y*2.)*.37,0.),g=floor(z),q=fract(z)-.5-(vec2(h21(g),h21(g+7.))-.5)*.5;float s=h21(g+3.);float st=length(q*vec2(1.,1.25)+.10*vec2(vn(p.xy*9.),vn(p.xy*9.+4.)));float rr=.10+.16*s;
    if(s>.80&&d>.7){c=mix(c,vec3(.052,.075,.150)*(.7+.6*step(0.,q.y-q.x*.5)),smoothstep(rr+.015,rr,st));c*=1.-.6*smoothstep(.03,.0,abs(st-rr-.01));}
    float e=length((p.xy-vec2(${cx},${cy}))/vec2(${rx},${ry}));c=mix(c,vec3(.55,.13,.04),.55*smoothstep(1.28,1.,e+(fbm(p.xy*3.)-.5)*.2)*smoothstep(-.6,-3.2,p.y-1.2*(p.x-1.)*.2));
    float sn=.24+.10*sin(x*3.1)+.08*sin(x*7.);c=mix(c,vec3(.030,.030,.060),smoothstep(sn+.16,sn+.12,d));c=mix(c,mix(vec3(.36,.50,.86),vec3(.75,.85,1.),step(d,sn*.45)),smoothstep(sn+.02,sn,d));`),
  );
  face.position.z = 0;
  s.g.add(face);
  const cave = new THREE.Mesh(
    new THREE.SphereGeometry(1, 48, 32).scale(rx * 1.3, ry * 1.35, 3.2),
    flat(`
    vec2 m=vec2(2.6,-2.6);float e=length((p.xy-m)*vec2(.55,.8)),n=fbm(p.xy*vec2(.9,1.6)+p.z*.4);c=mix(vec3(.30,.060,.022),vec3(.012,.008,.020),smoothstep(.1,2.3,e+(n-.5)*1.3));c*=.8+.35*step(.5,fbm(p.xy*vec2(2.,4.)));`),
  );
  cave.material.side = THREE.BackSide;
  cave.position.set(cx, cy, -1.5);
  s.g.add(cave);
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(12, 5).rotateX(-Math.PI / 2),
    flat(
      `float e=length((p.xz-vec2(2.7,-1.2))*vec2(.5,.8));c=mix(vec3(.42,.10,.03),vec3(.020,.012,.026),smoothstep(.1,2.4,e+(fbm(p.xz*2.)-.5)*.8));`,
    ),
  );
  floor.position.set(cx, -3.5, -2.55);
  s.g.add(floor);
  // the nine: hers, and eight more. What holds them in the ground goes on, down to the back of the one who sleeps
  const X = [-6.0, -5.3, -2.6, -1.7, -1.15, 0.3, 1.9, 2.5],
    back = (x) => -0.86 - 0.22 * (x - 0.4) ** 2;
  X.forEach((x, i) => s.tug(x, -0.5 - (i % 3) * 0.5, { y: crest(x) - 0.12, k: 0.46 + 0.03 * (i % 3), ry: i * 1.3, ink: 0.006 }));
  [...X, -3.9].forEach((x, i) => {
    const e = -1.75 + ((x + 6) / 8.5) * 2.9,
      zz = i === 8 ? -0.45 : -0.5 - (i % 3) * 0.5,
      k0 = 17 / (17 - zz),
      x0 = x * k0,
      y0 = crest(x0) - 0.03,
      y1 = back(e),
      P = [];
    for (let k = 0; k <= 14; k++) {
      const v = k / 14,
        X = x0 + (e - x0) * v ** 1.25 + 0.13 * Math.sin(v * 9 + i * 2) * v * (1 - v) * 2,
        Y = y0 + (y1 - y0) * v,
        q = (X - cx) / rx;
      const roof = Math.abs(q) < 1 ? cy + ry * 0.88 * Math.sqrt(1 - q * q) : -9; // before the earth, then into the hollow
      P.push([X, Y, Y > roof ? 0.05 : -0.05 - Math.min(1.35, (roof - Y) * 1.6)]);
    }
    const c = cord(P, 0.026, '#5f7fc0', { ink: 0.008 });
    s.g.add(c.root);
  });
  s.lamp(2.9, -2.7, 0.2, 9, '#ff7a34');
  stars(s, 90);
  s.over('m', CURL, 1, 1);
  s.tick.push((q) => (u.t.value = q.life));
};
// ================= 3: somebody's hands
const KNOT = {
  sky: ['#050816', '#0b1533', '#1c3560'],
  sun: [-0.16, 0.13, '#a9c2f0', 0.115],
  stars: 0,
  cloud: ['#16244a', 0.3],
  key: ['#a9c0ff', 1.6],
  hemi: ['#22305c', '#0a0c18', 0.5],
  fog: ['#142448', 12, 70],
  rim: '#cfe0ff',
  wx: 0,
  tufts: 0,
  off: [-3, 4, -4],
  aim: [0, 1.6, 0],
  reach: 1.2,
};
const untie = (s) => {
  s.wind = 0;
  s.g.add(solidPole(0.09, 0));
  stars(s, 160);
  const C = 1.63,
    T = [];
  // the hair of the banner: it comes down along the pole, is bound at the cord, and hangs open under it
  for (let i = 0; i < 84; i++) {
    const a = i * 2.39996,
      q = 0.6 + 0.4 * Math.sqrt((i % 21) / 21),
      P = [];
    for (let k = 0; k <= 16; k++) {
      const y = C + 0.36 - k * 0.055,
        d = y - C,
        R = 0.0385 + 0.014 * THREE.MathUtils.smoothstep(d, 0.06, 0.3) + 0.026 * THREE.MathUtils.smoothstep(-d, 0.05, 0.4),
        b = a + 0.12 * Math.sin(k * 0.9 + i);
      P.push(V(0.09 + Math.cos(b) * R * q, y, Math.sin(b) * R * q));
    }
    const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 34, 0.0031, 5);
    g.deleteAttribute('uv');
    T.push(g);
  }
  ['#dfe4f2', '#c3cbe2', '#f3f5fb'].forEach((c, n) =>
    s.g.add(stuffed(mergeGeometries(T.filter((_, i) => i % 3 === n)), c, 'none', 0.0006)),
  );
  // the cord: three turns still lie round it, two are open
  const turn = (y, r, a0, a1, dy = 0, off = 0) =>
    Array.from({ length: 12 }, (_, i) => {
      const a = a0 + ((a1 - a0) * i) / 11;
      return [0.09 + Math.cos(a) * (r + off * Math.max(0, -Math.cos(a))), y + (dy * i) / 11, Math.sin(a) * (r + off * 0.4)];
    });
  const col = '#2f6fc4';
  for (const c of [
    cord(turn(C + 0.045, 0.049, 0, 6.6, 0.006), 0.0062, col),
    cord(turn(C + 0.028, 0.05, 1, 7.6, 0.004), 0.0062, col),
    cord(
      [
        ...turn(C + 0.008, 0.054, 0.4, 5.2, -0.016, 0.03),
        [0.13, C - 0.03, -0.03],
        [0.165, C - 0.03, 0.05],
        [0.16, C - 0.055, 0.085],
        [0.155, C - 0.075, 0.09],
        [0.17, C - 0.16, 0.07],
        [0.15, C - 0.25, 0.075],
        [0.17, C - 0.36, 0.06],
      ],
      0.0062,
      col,
    ),
    cord(
      [
        [0.05, C + 0.02, 0.05],
        [0.0, C - 0.005, 0.075],
        [-0.02, C - 0.06, 0.08],
        [0.02, C - 0.1, 0.085],
        [0.07, C - 0.07, 0.08],
        [0.06, C - 0.02, 0.07],
        [0.02, C - 0.03, 0.09],
        [0.0, C - 0.13, 0.085],
        [0.02, C - 0.24, 0.08],
        [-0.005, C - 0.34, 0.075],
      ],
      0.0062,
      col,
    ),
  ])
    s.g.add(c.root);
  const pinch = [-0.165, C + 0.035, 0.06];
  const a = hand({ kind: 'none', color: '#5c5260', sleeve: '#12141e' }).hold(pinch, [0.75, 0.25, 0.1], [-0.35, 0.85, 0.35]);
  const b = hand({ kind: 'none', color: '#5c5260', sleeve: '#12141e', left: 1 }).hold(
    [0.158, C - 0.068, 0.088],
    [-0.8, 0.35, -0.1],
    [0.4, 0.75, 0.5],
  );
  s.g.add(a.root, b.root);
  s.g.add(
    MAKE.line(
      [
        [0.05, C + 0.02, 0.045],
        [-0.02, C + 0.03, 0.055],
        [-0.1, C + 0.042, 0.06],
        pinch,
        [-0.185, C - 0.01, 0.062],
        [-0.2, C - 0.09, 0.06],
        [-0.185, C - 0.19, 0.055],
        [-0.21, C - 0.3, 0.05],
      ],
      '#f4f6ff',
      0.0013,
    ),
  );
};
const solidPole = (x, z) => {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 4, 20), new THREE.MeshLambertMaterial({ color: '#5a3422' }));
  m.position.set(x, 2, z);
  return m;
};
// ================= 6 and 7: the hill in the snow
const COLD = {
  sky: ['#8fa9c0', '#c2d0da', '#eef1f0'],
  sun: [-1.3, 0.3, '#ffffff', 0],
  cloud: ['#dbe3e8', 0.8],
  key: ['#fdf6ea', 2.0],
  hemi: ['#d3e0ee', '#8794ac', 1.5],
  fog: ['#dfe7ec', 14, 150],
  rim: '#ffffff',
  wx: 0.5,
  tufts: 0,
};
const SNOW = {
  grass: '#e6edf3',
  patch: '#d2dee9',
  earth: '#c0cedb',
  shade: '#8ea6c4',
  forest: '#4a5c6c',
  cloud: 0.1,
  blade: ['#9a947c', '#d9cfae'],
  plume: '#efe9da',
};
const HILL = {
  ...CAMP,
  level: -99,
  tracks: [
    [
      [0, 30],
      [0, 31],
    ],
  ],
  yards: [],
  worn: () => 0,
};
const snowy = (s, o = {}) => steppe(s, { land: HILL, sun: [-0.62, 0.55, 0.42], reach: 7, aim: [0, 0, 0], pal: SNOW, ...o });
/** loose snow thrown up along a path */
const spray = (S, path, wide, o = {}) =>
  S.put(plume({ alpha: 0.95, long: 6, color: ['#ffffff', '#b7cbe0'], rough: 1.25, n: 60, ...o, path, wide }));
/** nobody blinks in a still */
const awake = (s) => Object.values(s.a).forEach((a) => (a.bl = 1e4));
/** a finer line round somebody who is very near */
const thin = (s, k, w) => {
  const u = s.a[k].look.ink.userData.w,
    was = u.value;
  u.value = w;
  (s.undo ??= []).push(() => (u.value = was));
};
const lathing = (pts, color, kind = 'cloth') => {
  const g = new THREE.LatheGeometry(
    pts.map((p) => new THREE.Vector2(...p)),
    26,
  ).rotateX(Math.PI / 2);
  return stuffed(g, color, kind);
};
const tieing = (s) => {
  const a = s.a.me,
    b = a.at('butt', V()),
    ax = a.at('blade1', V()).sub(b).normalize(),
    mid = b.addScaledVector(ax, 3.05),
    u = a.at('eye0', V()).sub(mid),
    v = a.at('eye1', V()).sub(mid);
  const ring = Array.from({ length: 9 }, (_, i) =>
    mid
      .clone()
      .addScaledVector(u, Math.cos((i / 9) * 6.283))
      .addScaledVector(v, Math.sin((i / 9) * 6.283)),
  ).sort((p, q) => q.z - p.z);
  // four that are back already
  const L = [];
  [2, 4, 5, 8].forEach((n, j) => {
    for (let i = 0; i < 26; i++) {
      const k = i * 2.4,
        r = 0.013 * Math.sqrt(i / 26);
      L.push({
        at: (o) => o.set(ring[n].x + Math.cos(k) * r, ring[n].y - 0.01, ring[n].z + Math.sin(k) * r),
        len: 0.66 + 0.012 * ((i * 7) % 9),
        wide: 0.0042,
        seed: i * 1.7 + j,
        out: 0.02 * Math.cos(k),
      });
    }
  });
  const H = hair(L, '#f1ece2', (D) => (D.set(1, 0, 0), 0), 0.0007);
  s.g.add(H.m);
  s.tick.push((q) => H.step(q.life, 0, q.view));
  H.step(0, 0, s.view);
  // and the fifth: through the ring, and both ends in her fingers
  const o = ring[0],
    p = [o.x - 0.085, o.y - 0.13, o.z + 0.035],
    q = [o.x + 0.1, o.y - 0.17, o.z + 0.04],
    SK = { color: '#b9805a', sleeve: '#5a4b41' };
  const A = hand(SK).hold(p, [0.8, 0.35, -0.25], [-0.3, 0.8, 0.5]),
    B = hand({ ...SK, left: 1 }).hold(q, [-0.8, 0.3, -0.2], [0.35, 0.8, 0.45]);
  A.root.add(
    lathing(
      [
        [0.036, 0.0],
        [0.043, -0.005],
        [0.045, -0.05],
        [0.036, -0.05],
      ].map(([r, z]) => [r, z]),
      '#e9e0d2',
    ),
    lathing(
      [
        [0.05, -0.045],
        [0.066, -0.05],
        [0.074, -0.2],
        [0.06, -0.2],
      ],
      '#6b3b24',
      'leather',
    ),
    ...[-0.075, -0.12, -0.165].map((z) =>
      lathing(
        [
          [0.06, z],
          [0.071 - z * 0.03, z],
          [0.071 - z * 0.03, z - 0.012],
          [0.06, z - 0.012],
        ],
        '#e9e0d2',
      ),
    ),
  );
  B.root.add(
    lathing(
      [
        [0.036, 0.0],
        [0.043, -0.005],
        [0.045, -0.05],
        [0.036, -0.05],
      ],
      '#e9e0d2',
    ),
    ...Array.from({ length: 10 }, (_, i) => {
      const t = new THREE.TorusGeometry(0.066 + i * 0.0012, 0.0085, 8, 30).translate(0, 0, -0.052 - i * 0.0155);
      return stuffed(t, i % 2 ? '#e4ddd0' : '#cfc6b6', 'rope');
    }),
  );
  s.g.add(A.root, B.root);
  s.g.add(
    MAKE.line(
      [
        [p[0] - 0.02, p[1] - 0.34, p[2] + 0.01],
        [p[0] + 0.02, p[1] - 0.2, p[2] + 0.015],
        [p[0] - 0.012, p[1] - 0.08, p[2] + 0.012],
        p,
        [o.x - 0.03, o.y - 0.045, o.z + 0.02],
        [o.x - 0.004, o.y - 0.012, o.z + 0.016],
        [o.x + 0.006, o.y - 0.012, o.z - 0.012],
        [o.x + 0.03, o.y - 0.055, o.z + 0.02],
        q,
        [q[0] + 0.005, q[1] - 0.09, q[2] + 0.012],
        [q[0] - 0.03, q[1] - 0.22, q[2] + 0.01],
        [q[0] + 0.0, q[1] - 0.34, q[2] + 0.01],
      ],
      '#ffffff',
      0.0017,
    ),
  );
};
// ================= 8: from the left the wind is back, on the right it is still night
const TURN = {
  sky: ['#6a7694', '#efc9b8', '#fffaf2'],
  sun: [-1.5, 0.5, '#ffffff', 0.0],
  cloud: ['#b0635a', 0.4],
  key: ['#fff2e0', 2.9],
  hemi: ['#f0b8a4', '#4a1c22', 1.1],
  fog: ['#f3cdb9', 12, 110],
  rim: '#fff4e4',
  wx: 0,
  tufts: 0,
};
const blow = (s) => {
  s.wind = 1;
  const S = steppe(s, {
      land: HILL,
      sun: [-0.8, 0.5, 0.35],
      reach: 11,
      aim: [1, 2, -1],
      pal: {
        grass: '#b98468',
        patch: '#9a614c',
        earth: '#c8977a',
        shade: '#6a3638',
        forest: '#4a2428',
        cloud: 0.2,
        blade: ['#6a3a2e', '#e0b088'],
        plume: '#fff6ec',
      },
    }),
    h = S.h;
  S.grass({ from: [-1.6, 9.4], to: [0.3, 0], wide: 0.7, plumes: 700, n: 16000 });
  const air = (a, b, z, w, o) =>
    S.put(
      plume({
        alpha: 0.95,
        long: 9,
        speed: 3,
        color: ['#ffffff', '#ead6d0'],
        n: 60,
        ...o,
        path: (k, t, _, p) =>
          p.set(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k + 0.5 * Math.sin(k * 6 + (o?.seed || 0)) * k, z - k * 2),
        wide: (k) => w * (0.25 + 0.75 * Math.sin(Math.min(1, k * 1.15) * 2.9)),
      }),
    );
  air([-9, 1.2], [10, 8.4], -0.4, 0.8, { seed: 1, long: 3.2 });
  air([-9, 5.2], [11, 9.4], -5, 0.9, { seed: 4, long: 3.6 });
  air([-8, 0.2], [10, 2.4], 1.8, 0.4, { seed: 7, long: 4 });
  bits(s, 120, '#ffffff', (a, b, c, p) => p.set(1.7 + a * 6, 2.5 + (b - 0.45) * 5.5 * a + a * 1.6, 1.2 - c * 1.6), 0.05);
  for (const [x, y, z, k, sd] of [
    [4.5, 6.0, -3.5, 10, 9],
    [4.8, 2.4, -4, 12, 13],
    [5, 4, -1, 9, 17],
  ])
    S.put(
      plume({
        alpha: 0.95,
        long: 5,
        speed: 2,
        color: ['#8d6a72', '#4a3444'],
        seed: sd,
        path: (a, t, w, p) => p.set(x + a * k, y + a * 2.4, z - a * 2),
        wide: (a) => 0.6 + 2 * a,
      }),
    );
};
/** what flies off: at(a, b, c, p) puts one of n crumbs somewhere, a, b and c are 0 to 1 */
const bits = (s, n, color, at, size) => {
  const R = (i) => {
      const v = Math.sin(i * 91.7) * 4373.1;
      return v - Math.floor(v);
    },
    m = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color }), n),
    q = new THREE.Object3D();
  for (let i = 0; i < n; i++) {
    at(R(i) ** 0.8, R(i + 400), R(i + 900), q.position);
    q.rotation.set(i, i * 2, 0);
    const k = size * (0.25 + R(i + 77) ** 3);
    q.scale.set(k * 1.7, k, k);
    q.updateMatrix();
    m.setMatrixAt(i, q.matrix);
  }
  m.frustumCulled = false;
  s.g.add(m);
};
const COUNTRY = { set: 'orkhon', time: 'clear', hide: 'all', cast: {} };
export const SHOTS = {
  p1: {
    grade: { sat: 1.06, con: 1.03, edge: 0.12, up: 0.012 },
    cut: () => ({ ...COUNTRY, look: MORNING, build: (s) => camp(s, 'alive'), cam: EYE }),
  },
  p4: {
    grade: { sat: 0.3, con: 1.02, lo: '#0c1014', hi: '#eef2f2', edge: 0.16 },
    bloom: 0,
    cut: () => ({ ...COUNTRY, look: DEAD, build: (s) => camp(s, 'dead'), cam: EYE }),
  },
  p9: {
    grade: { sat: 1.06, con: 1.03, edge: 0.12, up: 0.012 },
    cut: () => ({
      ...COUNTRY,
      look: MORNING,
      cast: {
        me: {
          id: 'suren',
          talks: false,
          x: -2.05,
          z: 1.55,
          y: CAMP.h(-2.05, 1.55),
          yaw: 0.35,
          do: 'stand',
          tie: 9,
          wind: 1.7,
          gaze: [-1.0, 1.2, 3.4],
        },
      },
      build(s) {
        camp(s, 'back');
        awake(s);
        s.over('me', () => ({ aL: [-52, 0, -26], fL: [0, -62, 0], hL: [0, 0, 0], nk: [8, 6, 0], hd: [6, 6, 0] }), 1, 1);
        // what is left of the knot: a blue cord in her hand
        const c = cord(
            [
              [0, 0.05, 0.05],
              [0.02, 0.02, 0.09],
              [0.05, -0.08, 0.08],
              [0.02, -0.2, 0.05],
              [0.07, -0.33, 0.06],
              [0.05, -0.46, 0.04],
            ],
            0.011,
            '#2f74c4',
            { ink: 0.003 },
          ),
          d = cord(
            [
              [0, 0.05, 0.05],
              [-0.03, 0.0, 0.09],
              [-0.05, -0.1, 0.07],
              [-0.02, -0.22, 0.06],
              [-0.06, -0.31, 0.05],
            ],
            0.011,
            '#2f74c4',
            { ink: 0.003 },
          );
        s.give('me', 'handL', c.root);
        s.give('me', 'handL', d.root);
      },
      cam: EYE,
    }),
  },
  // ================= 2: under the ground
  p2: {
    grade: { sat: 1.02, con: 1.05, edge: 0.3 },
    bloom: 0.12,
    cut: () => ({
      set: 'altai',
      time: 'night',
      hide: 'all',
      look: { ...DEEP, off: [-7, 9, 4], aim: [0, 0, 0], reach: 12 },
      cast: {
        m: { id: 'mangas', x: -1.3, z: -1.9, y: -4.05, yaw: Math.PI / 2 - 0.3, size: 4.3, do: 'idle', rate: 0, mood: 'blink', wind: 0 },
        me: { id: 'suren', talks: false, x: -3.9, z: -0.45, y: crest(-3.9) - 0.05, yaw: 0.5, size: 0.46, do: 'stand', tie: 9, wind: 1.6 },
      },
      build(s) {
        under(s);
      },
      cam: { p: [0, 0.35, 17], t: [0, 0.15, 0], fov: 32 },
    }),
  },
  // ================= 3: the knot
  p3: {
    grade: { sat: 1, con: 1.08, edge: 0.35 },
    bloom: 0.1,
    dof: { at: 0.86, k: 0.5, max: 0.02 },
    cut: () => ({
      set: 'altai',
      time: 'night',
      hide: 'all',
      look: { ...KNOT },
      cast: {},
      build(s) {
        untie(s);
      },
      cam: { p: [-0.05, 1.5, 0.86], t: [-0.02, 1.62, 0], fov: 32 },
    }),
  },
  // ================= 6: she
  p6: {
    grade: { sat: 0.86, con: 1.06, edge: 0.18, lo: '#060a12' },
    bloom: 0.08,
    dof: { at: 1.12, k: 0.6, max: 0.015, free: 0.14 },
    cut: () => ({
      set: 'altai',
      time: 'morning',
      hide: 'all',
      look: COLD,
      cast: { me: { id: 'suren', talks: false, x: 0, z: 0, yaw: -0.28, do: 'stand', tie: 0, wind: 0, gaze: [0.3, 1.68, 3] } },
      build(s) {
        s.wind = 0;
        const S = snowy(s);
        s.a.me.py = S.h(0, 0);
        thin(s, 'me', 0.0028);
        awake(s);
        for (const [x, z, k] of [
          [1.5, -2.2, 1],
          [3.1, -4.6, 1],
          [2.4, -7.5, 1.05],
          [-2.2, -5.2, 1],
          [-3.9, -3.4, 1],
          [-1.3, -9, 1],
          [5.6, -8.8, 1],
          [-5.8, -9.5, 1],
        ])
          s.tug(x, z, { y: S.h(x, z), k, ry: x * 2 });
        s.over('me', () => ({ nk: [2, 0, 0], hd: [3, 0, 0] }), 1, 1);
      },
      late(s) {
        if (s.kn) return;
        const a = s.a.me,
          b = a.at('butt', V()),
          t = a.at('blade1', V()),
          y = a.at('mouth', V()).y - 0.17,
          k = (y - b.y) / (t.y - b.y),
          x = b.x + (t.x - b.x) * k,
          z = b.z + (t.z - b.z) * k,
          col = '#2f6fc4';
        s.kn = 1;
        const turn = (Y, r, a0, a1, dy, off = 0) =>
          Array.from({ length: 12 }, (_, i) => {
            const q = a0 + ((a1 - a0) * i) / 11;
            return [x + Math.cos(q) * (r + off * Math.max(0, Math.cos(q))), Y + (dy * i) / 11, z + Math.sin(q) * (r + off * 0.3)];
          });
        for (const c of [
          cord(turn(y, 0.036, 0, 7, 0.01), 0.0065, col),
          cord(turn(y - 0.02, 0.037, 1, 8, 0.005), 0.0065, col),
          cord(
            [
              ...turn(y - 0.045, 0.042, 2, 7.4, -0.02, 0.05),
              [x + 0.05, y - 0.13, z + 0.05],
              [x + 0.07, y - 0.25, z + 0.05],
              [x + 0.045, y - 0.38, z + 0.05],
            ],
            0.0065,
            col,
          ),
          cord(
            [
              [x - 0.03, y - 0.03, z + 0.03],
              [x - 0.07, y - 0.08, z + 0.06],
              [x - 0.045, y - 0.18, z + 0.06],
              [x - 0.08, y - 0.3, z + 0.05],
            ],
            0.0065,
            col,
          ),
        ])
          s.g.add(c.root);
      },
      cam: {
        p: (k, o, s) => (s.a.me.at('mouth', o), o.set(o.x + 0.02, o.y - 0.05, o.z + 1.12)),
        t: (k, o, s) => (s.a.me.at('mouth', o), o.set(o.x - 0.17, o.y - 0.02, o.z)),
        fov: 34,
      },
    }),
  },
  // ================= 7: a fight for every hair
  p7: {
    grade: { sat: 1.02, con: 1.07, edge: 0.16 },
    bloom: 0.08,
    cut: () => ({
      set: 'altai',
      time: 'morning',
      hide: 'all',
      look: { ...COLD, sky: ['#7f9fbe', '#b9cbd9', '#eef1f0'] },
      cast: {
        me: { id: 'suren', talks: false, x: -1.1, z: 0, yaw: Math.PI / 2 - 0.15, do: 'sup1', tt: 14, rate: 0, tie: 4, wind: -0.6 },
        o: {
          id: 'tomor',
          talks: false,
          x: 0.36,
          z: 0.12,
          y: 0.22,
          yaw: -Math.PI / 2 + 0.35,
          do: 'launch',
          tt: 7,
          rate: 0,
          wind: 2.5,
          mood: 'pain',
        },
      },
      build(s) {
        s.wind = 0;
        const S = snowy(s, { sun: [-0.7, 0.5, 0.3] }),
          h = S.h;
        s.a.me.py = h(-1.1, 0);
        s.a.o.py = h(-1.1, 0) + 0.1;
        awake(s);
        spray(
          S,
          (a, t, w, p) => p.set(-0.9 + a * 4.2, h(0, 0) + 0.1 + 1.35 * a ** 0.7 + 0.2 * Math.sin(a * 9), -0.8 - a * 0.8),
          (a) => 0.14 + 0.8 * a,
          { seed: 2 },
        );
        bits(
          s,
          130,
          '#ffffff',
          (a, b, c, p) => p.set(-0.6 + a * 3.6, h(0, 0) + 0.05 + b * 1.7 * Math.sin(Math.min(1, a * 1.25) * 2.7), 0.7 - 2.2 * c),
          0.03,
        );
        spray(
          S,
          (a, t, w, p) => p.set(-0.65 + a * 3.2, h(0, 0) + 0.02 + 0.3 * a, 0.9 + a * 0.5),
          (a) => 0.05 + 0.16 * a,
          { seed: 8 },
        );
        spray(
          S,
          (a, t, w, p) => p.set(-1.2 - a * 2.4, h(0, 0) + 0.05 + 1.0 * a, 0.35 + a * 0.6),
          (a) => 0.1 + 0.5 * a,
          { seed: 5 },
        );
      },
      cam: { p: [0.35, 0.62, 4.8], t: [0.12, 1.5, 0], fov: 46, roll: -0.13 },
    }),
  },
  p7b: {
    grade: { sat: 0.95, con: 1.05, edge: 0.2 },
    bloom: 0.08,
    dof: { at: 0.8, k: 0.45, max: 0.018, free: 0.1 },
    cut: () => ({
      set: 'altai',
      time: 'morning',
      hide: 'all',
      look: COLD,
      cast: { me: { id: 'suren', talks: false, x: 0.66, z: 0, yaw: 0, do: 'stand', tie: 0, wind: 0 } },
      build(s) {
        s.wind = 0;
        const S = snowy(s);
        s.a.me.py = S.h(0.66, 0);
        thin(s, 'me', 0.0022);
      },
      late(s) {
        if (!s.kn) {
          s.kn = 1;
          tieing(s);
        }
      },
      cam: {
        p: (k, o, s) => (s.a.me.at('blade0', o), o.set(o.x - 0.1, o.y + 0.02, o.z + 1.0)),
        t: (k, o, s) => (s.a.me.at('blade0', o), (o.y -= 0.16), o),
        fov: 34,
      },
    }),
  },
  // ================= 8: the blow
  p8: {
    grade: { sat: 1.02, con: 1.08, edge: 0.18, lo: '#0a0408' },
    bloom: 0.16,
    cut: () => ({
      ...COUNTRY,
      look: TURN,
      cast: {
        me: {
          id: 'suren',
          talks: false,
          x: -1.5,
          z: 1.2,
          y: 2.35,
          yaw: Math.PI / 2 - 0.1,
          do: 'jp',
          tt: 8,
          rate: 0,
          tie: 9,
          wind: 2.4,
          size: 1.2,
        },
        m: {
          id: 'mangas',
          tint: '#fffffd',
          x: 3.9,
          z: -1.6,
          y: -4.4,
          yaw: -0.75,
          size: 5.4,
          do: 's2',
          tt: 30,
          rate: 0,
          wind: 3,
          mood: 'pain',
        },
      },
      build(s) {
        blow(s);
        awake(s);
        s.a.m.root.rotation.z = -0.2;
        s.a.me.root.rotation.z = -0.4;
        s.undo.push((q) => (q.a.m.root.rotation.z = q.a.me.root.rotation.z = 0));
      },
      cam: { p: [-1.6, 1.0, 9.4], t: [0.3, 3.1, 0], fov: 46, roll: 0.09 },
    }),
  },
  // ================= 5: it wakes
  p5: {
    grade: { sat: 0.88, con: 1.06, edge: 0.18, lo: '#0c0306', hi: '#ffe6d2' },
    bloom: 0.2,
    cut: () => ({
      ...COUNTRY,
      look: RED,
      cast: { m: { id: 'mangas', tint: '#fffffe', x: 21, z: -104, y: -26, yaw: -0.2, size: 37, do: 's1', tt: 24, rate: 0, wind: 0 } },
      build(s) {
        night(s);
        matt(s.a.m);
        s.over('m', () => ({ aR: [-24, 0, -96], fR: [-34, 30, 0], hR: [-20, 0, 0] }), 1, 1);
      },
      cam: { p: [-0.6, 1.0, 7.6], t: [1.4, 3.0, -4], fov: 46 },
    }),
  },
};
