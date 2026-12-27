// The ordinary people of the festival (blender/people.py): ten of them, who stand and sit behind a fight and in the story.
// They have no animations. A person is a body, a head and two arms; the arms are told where the hands are and find the elbows themselves.
// Nine small matrices a person go into one texture, so a whole row of the same person is still one draw call.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { toonify } from './toon.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z),
  clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)),
  /** always the same number between 0 and 1 for the same person: the crowd never touches the dice of anything else */
  hash = (n) => {
    const v = Math.sin(n * 127.1 + 11.7) * 43758.5453;
    return v - Math.floor(v);
  };
export const FOLK = 10; // 0 broad herder, 1 young woman, 2 grandmother, 3 old man, 4 young man, 5 girl, 6 small boy, 7 mother and baby, 8 man with a khadag, 9 tall herder
/** the clothes of the k-th one of the same person: turn of the colour, light, strength of it */
export const dye = (n, k) => ((k %= 5), [TURN[n][k], k ? 0.9 : 1, k ? 0.76 : 1]);
const BONES = 13, // the body, the chest, the head, two arms of three, then two legs: thigh and shin of the left one, of the right one
  W = 41, // three texels a bone; in between, at 27 and 28, the face (blink, mouth) and the dye of the cloth
  /** how each of them stands about, how they sit, and what they do when it gets exciting */
  HABIT = [
    { pose: 'fold', sit: 'knees', joy: ['fists', 'clap', 'fold'] },
    { pose: 'clasp', sit: 'lap', joy: ['clap', 'clap', 'wave'] },
    { pose: 'clasp', sit: 'lap', joy: ['clap', 'heart', 'clap'], stoop: 0.13 },
    { pose: 'back', sit: 'knees', joy: ['wave', 'clap', 'back'], stoop: 0.16 },
    { pose: 'hips', sit: 'knees', joy: ['arms', 'fists', 'arms'] },
    { pose: 'clasp', sit: 'lap', joy: ['arms', 'clap', 'arms'], hop: 1 },
    { pose: 'hang', sit: 'lap', joy: ['arms', 'arms', 'clap'], hop: 1 },
    { pose: 'cradle', sit: 'cradle', joy: ['cradle'] },
    { pose: 'offer', sit: 'offer', joy: ['offer'] },
    { pose: 'bowl', sit: 'bowl', joy: ['toast', 'toast', 'bowl'] },
  ],
  /** the same person from another family: how far the colours of their clothes turn, chosen for each of the ten so that no silk glows */
  TURN = [
    [0, -2.1, 0.45, 2.2, -0.7],
    [0, 1.9, -0.6, 0.8, 2.5],
    [0, -0.9, 2.5, -1.9, 0.5],
    [0, 2.5, -0.45, 1.3, -1.4],
    [0, -0.75, 2.7, -0.35, 2.2],
    [0, 0.75, -1.4, 2.6, -0.6],
    [0, 2.0, 0.7, -0.6, 2.6],
    [0, 1.3, -1.1, -2.3, 0.5],
    [0, 1.7, -0.9, 0.7, -1.9],
    [0, 2.3, 1.1, -1.0, -2.2],
  ],
  STILL = matchMedia('(prefers-reduced-motion:reduce)');

// ---------- the shader: which corner follows which bone
const HEAD = `
    attribute vec2 rig; attribute vec2 limb; uniform highp sampler2D folkB; varying vec2 vFace; varying vec4 vDye; mat4 folkP;
    mat4 folkAt(int b) { b = b * 3 + (b > 8 ? 2 : 0); vec4 x = texelFetch(folkB, ivec2(b, gl_InstanceID), 0), y = texelFetch(folkB, ivec2(b + 1, gl_InstanceID), 0), z = texelFetch(folkB, ivec2(b + 2, gl_InstanceID), 0);
      return transpose(mat4(x, y, z, vec4(0., 0., 0., 1.))); }
    void folk() { int b = int(rig.x * 16. + .5), p = b < 2 ? 0 : b == 2 || b == 3 || b == 6 ? 1 : b - 1; mat4 P = folkAt(p);
      if (limb.x > -.5) { mat4 l = folkAt(9), r = folkAt(11); l += (folkAt(10) - l) * limb.y; r += (folkAt(12) - r) * limb.y; P = r + (l - r) * limb.x; } // below the waist: a skirt hangs between two legs
      folkP = limb.x > -.5 && b == 0 ? P : P + (folkAt(b) - P) * rig.y;
      vFace = texelFetch(folkB, ivec2(27, gl_InstanceID), 0).xy; vDye = texelFetch(folkB, ivec2(28, gl_InstanceID), 0); }
    void main() { folk();`,
  FACE = `
    vec2 fu = vMapUv; vec2 q1 = (vMapUv - eyeR.xy) / eyeR.zw, q2 = (vMapUv - lipR.xy) / lipR.zw;
    if (vFace.x > .5 && all(greaterThan(q1, vec2(0.))) && all(lessThan(q1, vec2(1.)))) fu = eyeS.xy + q1 * eyeS.zw;
    if (vFace.y > .5 && all(greaterThan(q2, vec2(0.))) && all(lessThan(q2, vec2(1.)))) fu = lipS.xy + q2 * lipS.zw;
    diffuseColor *= textureGrad(map, fu, dFdx(vMapUv), dFdy(vMapUv));
    if (vColor.g < .125) { // the same deel in another colour: turned round the grey axis
      vec3 c = diffuseColor.rgb, k = vec3(.57735); float cs = cos(vDye.x), sn = sin(vDye.x);
      diffuseColor.rgb = max(vec3(0.), c * cs + cross(k, c) * sn + k * dot(k, c) * (1. - cs)) * vDye.y;
      diffuseColor.rgb = mix(vec3(dot(diffuseColor.rgb, vec3(.35, .5, .15))), diffuseColor.rgb, vDye.z);
    }`;
/** let a material of the game follow the bones of a person */
const follow = (m, u, face) => {
  const was = m.onBeforeCompile,
    key = m.customProgramCacheKey?.bind(m);
  m.onBeforeCompile = (s, r) => {
    was.call(m, s, r);
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader
      .replace('void main() {', HEAD)
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nobjectNormal = mat3(folkP) * objectNormal;')
      .replace('#include <project_vertex>', 'transformed = (folkP * vec4(transformed, 1.)).xyz;\n#include <project_vertex>');
    // the line round a face and round fingers is thinner than the line round a robe
    if (!face)
      s.vertexShader =
        'attribute vec4 color;\n' + s.vertexShader.replace('normal * inkW', 'normal * inkW * (color.g > .125 && color.g < .375 ? .5 : 1.)');
    if (face)
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec2 vFace; varying vec4 vDye; uniform vec4 eyeR, eyeS, lipR, lipS;')
        .replace('#include <map_fragment>', FACE);
  };
  m.customProgramCacheKey = () => (key ? key() : m.type) + 'folk';
  return m;
};
/** a rectangle of the picture, in the pixels of blender/people.py; n: whose block */
const rect = (n, x, y, w, h) => ({
  value: new THREE.Vector4(((n % 2) * 1024 + x) / 2048, (Math.floor(n / 2) * 600 + y) / 3072, w / 2048, h / 3072),
});

// ---------- the poses. Everything is in the space of the chest as it was modelled: x to their left, z forward.
// at: the wrist, f: where the fingers point, n: where the palm looks, e: where the elbow would like to be
// b: the body, s: 1 for the left hand, -1 for the right one
const POSES = {
  hang: (b, s) => ({ at: [s * (b.sx + 0.09 * b.k), b.sy - b.arm * 0.9, 0.05], f: [s * 0.1, -1, 0.12], n: [-s, 0, 0], e: [s, 0, -0.6] }),
  fold: (b, s) => ({
    at: [-s * 0.13 * b.k, b.sy - (s > 0 ? 0.25 : 0.205) * b.k, b.d + (s > 0 ? 0.07 : 0.125)],
    f: [-s, s > 0 ? 0.05 : 0.18, -0.35],
    n: [0, 0.1, -1],
    e: [s, -0.55, -0.1],
  }),
  clasp: (b, s) => ({
    at: [s * 0.075, b.wy + 0.085, b.d + 0.085 + (s > 0 ? 0 : 0.028)],
    f: [-s, -0.45, 0.25],
    n: [-s * 0.1, -0.3, -1],
    e: [s, -0.2, -0.7],
  }),
  back: (b, s) => ({ at: [s * 0.07, b.wy + 0.02, -b.d - 0.1 - (s > 0 ? 0 : 0.03)], f: [-s, -0.5, -0.1], n: [0, 0, 1], e: [s, 0, -0.9] }),
  hips: (b, s) => ({ at: [s * (b.d + 0.085), b.wy + 0.075, 0.05], f: [-s * 0.35, -0.55, 0.75], n: [-s, 0, 0], e: [s, 0, -0.55] }),
  clap: (b, s) => ({ at: [s * 0.05, b.sy - 0.19 * b.k, b.d + 0.2 * b.k], f: [-s * 0.12, 0.75, 0.6], n: [-s, 0, 0], e: [s, -0.8, 0] }),
  heart: (b, s) => ({ at: [s * 0.085, b.sy - 0.17 * b.k, b.d + 0.075], f: [-s, 0.35, 0], n: [0, 0, -1], e: [s, -0.6, -0.1] }),
  arms: (b, s) => ({
    at: [s * (b.sx + 0.11 * b.k), b.sy + b.arm * 0.84, 0.1],
    f: [s * 0.15, 1, 0.08],
    n: [-s * 0.25, 0, 1],
    e: [s, 0, -0.2],
  }),
  fists: (b, s) =>
    s < 0 ? { at: [-(b.sx + 0.05), b.sy + b.arm * 0.72, 0.2 * b.k], f: [0, 1, 0.1], n: [0.3, 0, 1], e: [-1, 0, 0.1] } : POSES.hips(b, s),
  wave: (b, s) =>
    s < 0
      ? { at: [-(b.sx + 0.13 * b.k), b.sy + b.arm * 0.52, 0.15], f: [-0.2, 1, 0.1], n: [0.1, 0, 1], e: [-1, -0.5, 0] }
      : POSES.hang(b, s),
  shade: (b, s) =>
    s < 0
      ? { at: [-0.125 * b.k, b.eye + 0.028, b.hz + 0.05], f: [1, 0.22, 0.12], n: [0, -1, 0.1], e: [-1, -0.25, 0.15] }
      : POSES.hips(b, s),
  point: (b, s) =>
    s < 0 ? { at: [-b.sx * 0.95, b.sy - 0.07, b.arm * 0.95], f: [0.12, 0.12, 1], n: [0.2, -1, 0], e: [-1, -0.7, 0] } : POSES.hang(b, s),
  beard: (b, s) =>
    s < 0
      ? { at: [-0.05, b.sy - 0.0 * b.k, b.d + 0.1], f: [0.5, 0.85, -0.1], n: [0.2, 0, -1], e: [-1, -0.8, 0] }
      : { at: [-0.08, b.sy - 0.24 * b.k, b.d + 0.06], f: [-1, 0, 0], n: [0, 0.3, -1], e: [1, -0.7, 0] },
  lap: (b, s) => ({
    at: [s * 0.07, b.wy + 0.005, b.d + 0.13 + (s > 0 ? 0 : 0.02)],
    f: [-s, -0.25, 0.45],
    n: [0, -1, -0.1],
    e: [s, 0, -0.5],
  }),
  knees: (b, s) => ({ at: [s * 0.2 * b.k, b.wy + 0.03, b.d + 0.17 * b.k], f: [s * 0.3, -0.35, 0.9], n: [0, -1, -0.2], e: [s, 0.05, -0.3] }),
  cradle: (b, s) =>
    s < 0
      ? { at: [0.03, b.wy + 0.12, b.d + 0.15], f: [1, -0.05, -0.1], n: [0, 0.75, -0.65], e: [-1, -0.5, 0] }
      : { at: [0.12, b.wy + 0.265, b.d + 0.165], f: [-1, -0.1, 0.05], n: [0, -0.45, -0.9], e: [1, -0.5, 0.1] },
  offer: (b, s) => ({ at: [s * b.kh[0], b.kh[1] - 0.035, b.kh[2] - 0.085], f: [0, 0.06, 1], n: [0, 1, 0], e: [s, -0.9, -0.2] }),
  tie: (b, s) => ({
    at: [s * 0.055, b.sy + (s > 0 ? 0.02 : 0.1) * b.k, b.d + 0.26 * b.k],
    f: [-s * 0.55, 0.45, 0.7],
    n: [-s * 0.6, -0.5, 0.1],
    e: [s, -0.9, 0],
  }),
  bowl: (b, s) =>
    s > 0 ? { at: [0.115, b.wy + 0.15, b.d + 0.135], f: [-0.45, 0, 0.9], n: [0, 1, 0], e: [1, -0.6, -0.4] } : POSES.hips(b, s),
  toast: (b, s) =>
    s > 0
      ? { at: [b.sx + 0.03, b.sy + 0.2 * b.k, 0.3 * b.k], f: [0, 0.05, 1], n: [0, 1, 0], e: [1, -0.5, 0] }
      : { at: [-(b.sx + 0.05), b.sy + b.arm * 0.6, 0.12], f: [0, 1, 0.1], n: [0.3, 0, 1], e: [-1, 0, 0] },
  hold: (b, s) => ({ at: [s * 0.125, b.sy - 0.085 * b.k, b.hz + 0.055], f: [-s * 0.2, 1, 0.1], n: [-s * 0.2, 0, -1], e: [s, -0.8, 0] }), // the feet of a child on his shoulders
  /** both arms bent, running */
  pump: (b, s) => ({
    at: [s * (b.sx + 0.03), b.sy - 0.3 * b.k, b.d + 0.1 * b.k],
    f: [-s * 0.3, 0.45, 1],
    n: [-s, 0, 0],
    e: [s * 0.5, -0.5, -1],
  }),
  /** the right hand behind, holding on to somebody who must come along; the left one in front */
  haul: (b, s) =>
    s < 0
      ? { at: [-(b.sx + 0.2 * b.k), b.sy - 0.4 * b.k, -0.3 * b.k], f: [-0.5, -0.5, -0.8], n: [0.6, 0, -0.4], e: [-1, 0.1, 0.1] }
      : POSES.pump(b, s),
  /** and being held by the hand: the right arm is stretched out ahead */
  held: (b, s) =>
    s < 0
      ? { at: [-b.sx * 0.5, b.sy + 0.16 * b.k, b.arm * 0.84], f: [0, 0.35, 1], n: [0, -1, 0.2], e: [-1, -0.5, 0] }
      : { at: [b.sx + 0.24 * b.k, b.sy - 0.1 * b.k, -0.12], f: [0.7, 0.5, 0], n: [0, 0, 1], e: [1, -0.4, -0.4] },
  /** hands up between oneself and something */
  ward: (b, s) => ({
    at: [s * 0.2 * b.k, b.sy + (s > 0 ? 0.04 : 0.17) * b.k, b.d + 0.27 * b.k],
    f: [s * 0.25, 1, 0.1],
    n: [0, 0, 1],
    e: [s, -0.7, -0.2],
  }),
  /** the elbows are on the ground behind */
  prop: (b, s) => ({
    at: [s * (b.sx + 0.13 * b.k), b.sy - 0.42 * b.k, -0.3 * b.k],
    f: [s * 0.6, -0.6, -0.5],
    n: [0, -0.5, -1],
    e: [s * 0.2, 0.1, -1],
  }),
  /** arms round somebody small who is right in front */
  embrace: (b, s) => ({
    at: [-s * 0.02, b.sy - (s > 0 ? 0.16 : 0.3) * b.k, b.d + 0.24 * b.k],
    f: [-s, -0.1, 0.2],
    n: [0, 0, -1],
    e: [s, -0.35, 0.2],
  }),
  /** arms out, in front of somebody small */
  shield: (b, s) => ({
    at: [s * (b.sx + 0.4 * b.k), b.sy - 0.2 * b.k, -0.05],
    f: [s, -0.2, 0.1],
    n: [0, -0.3, -1],
    e: [s * 0.5, -1, -0.4],
  }),
  /** at work: a peg on the washing line, the milk of a mare, the stick in the leather sack; and one hand after something that flies away */
  pin: (b, s) => ({
    at: [s * 0.2 * b.k, b.sy + 0.24 * b.k, b.d + 0.27 * b.k],
    f: [-s * 0.15, 0.85, 0.5],
    n: [-s * 0.5, 0, 1],
    e: [s, -0.7, 0],
  }),
  milk: (b, s) => ({
    at: [s * 0.09, b.wy + (s > 0 ? 0.2 : 0.13), b.d + 0.34 * b.k],
    f: [-s * 0.2, 0.25, 1],
    n: [-s, 0, 0.1],
    e: [s, -0.2, -0.4],
  }),
  churn: (b, s) => ({
    at: [s * 0.03, b.sy - (s > 0 ? 0.02 : 0.2) * b.k, b.d + 0.3 * b.k],
    f: [-s * 0.8, 0.1, 0.6],
    n: [-s * 0.4, 0, -1],
    e: [s, -0.5, 0],
  }),
  reach: (b, s) =>
    s < 0
      ? { at: [-b.sx * 0.75, b.sy + b.arm * 0.88, 0.24 * b.k], f: [0.05, 1, 0.35], n: [0.2, -0.2, 1], e: [-1, 0, -0.2] }
      : { at: [b.sx + 0.26 * b.k, b.sy - b.arm * 0.5, -0.16 * b.k], f: [0.55, -0.7, -0.2], n: [0, -0.3, -1], e: [1, 0, -0.6] },
  reins: (b, s) => ({ at: [s * 0.075, b.wy + 0.14, b.d + 0.17], f: [-s * 0.4, -0.1, 1], n: [0, -1, 0], e: [s, -0.2, -0.4] }), // up there, both hands on his father's hat
};
// What the rest of the body does: o.body. Degrees: hip turns all of it (x forward, y left, z to the side), sp the chest over it, hd the head;
// tL, tR the thighs [forward, out], sL, sR how far the knees are bent. The lowest point of it is on the ground, `up` is how far above.
// f is how far along a stride is, 0 to 1. Nobody floats: whoever runs has a foot on the ground, or has just left it.
const step = (f, a, k, lean) => {
  const s = Math.sin(f * 6.2832),
    c = Math.cos(f * 6.2832);
  return {
    hip: [lean, s * 7 * k, c * 2 * k],
    sp: [lean * 0.4, -s * 13 * k, 0],
    tL: [s * a + 6 * k, 2],
    tR: [-s * a + 6 * k, 2],
    sL: 10 + 74 * k * Math.max(0, c) ** 1.3,
    sR: 10 + 74 * k * Math.max(0, -c) ** 1.3,
    swing: s,
  };
};
const BODY = {
  stand: () => ({ hip: [0, 0, 0], sp: [0, 0, 0], hd: [0, 0, 0], tL: [0, 0], tR: [0, 0], sL: 0, sR: 0 }),
  walk: (f) => step(f, 21, 0.45, 3),
  run: (f) => ({ ...step(f, 42, 1, 13), up: 0.05 * Math.abs(Math.cos(f * 6.2832)) ** 0.7 }),
  /** pulled along by a hand: the feet are always a little late */
  dragged: (f) => ({ ...step(f, 38, 0.9, 20), sp: [14, 0, 8] }),
  /** leaning back with bent knees: has seen it, and cannot move */
  frozen: () => ({ hip: [-9, 0, 0], sp: [-10, 0, 0], hd: [-6, 0, 0], tL: [30, 6], tR: [12, 7], sL: 38, sR: 34 }),
  /** on the seat, elbows behind, heels pushing away */
  crawl: (f) => {
    const s = 0.5 + 0.5 * Math.sin(f * 6.2832);
    return {
      hip: [-56, 0, 0],
      sp: [18, 6, 0],
      hd: [22, 0, 0],
      tL: [46 + 26 * s, 9],
      tR: [74 - 24 * s, 11],
      sL: 62 + 54 * s,
      sR: 118 - 50 * s,
      seat: 1,
    };
  },
  /** down on one knee */
  kneel: () => ({ hip: [2, 0, 0], sp: [6, 0, 0], tL: [84, 6], tR: [4, 4], sL: 88, sR: 92 }),
  /** small, over somebody smaller */
  crouch: () => ({ hip: [24, 0, 0], sp: [26, 0, 0], hd: [-12, 0, 0], tL: [96, 9], tR: [84, 9], sL: 112, sR: 118 }),
  /** one foot in front, leaning into it: a jump that is about to land */
  leap: () => ({ hip: [9, 0, 0], sp: [-7, 0, 0], tL: [34, 3], tR: [-24, 4], sL: 16, sR: 52 }),
};
const KEYS = ['at', 'f', 'n', 'e'],
  AD = V(0.72, -0.694, 0).normalize(), // how the arms hang in the file, as in blender/chars.py
  PALM = V(-0.694, -0.72, 0).normalize(),
  mirror = (v) => V(-v.x, v.y, v.z);
const _I = new THREE.Matrix4();
const _q = new THREE.Quaternion(),
  _q1 = new THREE.Quaternion(),
  _q2 = new THREE.Quaternion(),
  _e = new THREE.Euler(),
  _m = new THREE.Matrix4(),
  _b = new THREE.Matrix4(),
  [_a, _c, _d, _x, _y, _z, _p, _f, _n] = Array.from({ length: 9 }, () => V());
/** the turn that takes the open hand of the file to fingers along f and the palm toward n */
const basis = (f, n, out) => (
  _x.copy(f).normalize(),
  _y.copy(n).addScaledVector(_x, -n.dot(_x)).normalize(),
  _z.crossVectors(_x, _y),
  out.makeBasis(_x, _y, _z)
);
/** m = parent, then a turn q round `from` that also carries `from` to `to` */
const about = (m, parent, q, from, to) => {
  _m.makeRotationFromQuaternion(q);
  _p.copy(from).applyQuaternion(q);
  _m.setPosition(to.x - _p.x, to.y - _p.y, to.z - _p.z);
  return m.multiplyMatrices(parent, _m);
};

/** what is known about the body of one of the ten */
class Build {
  constructor(n, i) {
    const S = V(...i.S),
      E = V(...i.E),
      Wr = V(...i.W);
    this.n = n;
    this.J = [
      { S, E, W: Wr, d: AD, h: null },
      { S: mirror(S), E: mirror(E), W: mirror(Wr), d: mirror(AD), h: null },
    ];
    for (const [j, d, p] of [
      [this.J[0], AD, PALM],
      [this.J[1], mirror(AD), mirror(PALM)],
    ])
      j.h = new THREE.Quaternion().setFromRotationMatrix(basis(d, p, _b)).invert();
    this.L1 = S.distanceTo(E);
    this.L2 = E.distanceTo(Wr);
    this.neck = V(...i.neck);
    this.waist = V(...i.waist);
    this.sx = S.x;
    this.sy = S.y;
    this.arm = this.L1 + this.L2;
    this.k = this.arm / 0.56;
    this.wy = i.waist[1];
    this.d = i.depth;
    this.eye = i.face;
    this.hz = 0.105 * i.hs; // how far the brow is in front of the neck
    this.drop = i.drop;
    this.crown = i.crown;
    this.kh = i.khadag || [0.17, i.waist[1] + 0.22, i.depth + 0.21];
    this.h = HABIT[n];
    this.known = {};
  }
  /** a pose in numbers for this body: 12 for the left hand, 12 for the right one */
  hands(pose) {
    return (this.known[pose] ??= new Float32Array([1, -1].flatMap((s) => ((s = POSES[pose](this, s)), KEYS.flatMap((k) => s[k])))));
  }
}

const between = (a, b, k) =>
  Object.fromEntries(
    [...new Set([...Object.keys(a), ...Object.keys(b)])].map((n) => {
      const p = a[n] ?? 0,
        q = b[n] ?? 0;
      return [
        n,
        Array.isArray(p) || Array.isArray(q) ? [0, 1, 2].map((i) => (p[i] || 0) + ((q[i] || 0) - (p[i] || 0)) * k) : p + (q - p) * k,
      ];
    }),
  );
/** one person's state of mind: where the hands are now, where the eyes go. Writes nine matrices into a row of a texture */
class Soul {
  constructor(b, seed, o = {}) {
    this.b = b;
    this.seed = seed;
    this.o = o;
    this.sit = !!o.sit;
    this.base = o.pose || (o.ride ? 'reins' : this.sit ? b.h.sit : b.h.pose);
    this.now = null;
    this.head = [0, 0, 0];
    this.wake = 0;
    this.M = Array.from({ length: BONES }, () => new THREE.Matrix4());
    this.lean = this.hop = 0;
    this.dye = o.dye || [0, 1, 1];
  }
  /** t, dt in seconds; joy 0..1 how loud the field is; hit 0..1 a blow they feel in their own ribs; look: how far the head turns, and down (radians) */
  step(t, dt, { joy = 0, hit = 0, look = 0, down = 0, calm = 0 }) {
    const { b, seed: s, o } = this,
      late = hash(s + 3) * 0.35, // nobody starts at the same moment
      j = clamp(joy * 1.5 - late) * (o.quiet ? 0 : 1),
      q = b.h,
      beat = Math.floor(t / 5.5 + hash(s) * 9),
      whim = hash(s * 1.7 + beat * 3.1),
      loud = j > 0.12;
    let pose = this.base;
    if (loud) pose = o.ride ? 'arms' : o.hands ? pose : q.joy[Math.floor(hash(s + beat) * q.joy.length)];
    else if (!o.pose && !o.ride && !o.quiet && !/cradle|offer|bowl/.test(pose)) {
      // now and then somebody does something else with their hands
      if (whim < 0.1) pose = 'clap';
      else if (whim < 0.19) pose = b.n > 4 && b.n < 7 ? 'point' : 'shade';
      else if (whim < 0.25 && !this.sit) pose = 'point';
      else if (whim < 0.36 && b.n === 3) pose = 'beard';
      else if (whim < 0.45 && !this.sit) pose = b.n === 0 ? 'hips' : 'clasp';
    }
    if (hit > 0.35 && !loud && !this.o.pose && /clap|point|shade|clasp|lap|hang/.test(pose) && hash(s + 8) < 0.5) pose = 'heart';
    this.pose = pose;
    const want = b.hands(pose),
      n = (this.now ??= want.slice()),
      k = 1 - Math.exp(-dt * (loud || hit ? 9 : 4.5) * (calm ? 0.5 : 1));
    for (let i = 0; i < 24; i++) n[i] += (want[i] - n[i]) * k;
    // the body: it breathes, shifts its weight, leans in when it gets close, and jumps when it is too much
    const live = calm ? 0.35 : 1,
      br = Math.sin(t * (1.5 + hash(s + 1) * 0.5) + s * 3),
      sway = Math.sin(t * (0.45 + hash(s + 2) * 0.3) + s * 7) * live,
      jump = loud && !calm ? Math.abs(Math.sin(t * (6.2 + hash(s + 5) * 2.4) + s * 5)) * j * (this.sit ? 0.025 : q.hop ? 0.17 : 0.045) : 0;
    this.lean += (((q.stoop || 0) + (hash(s + 4) - 0.35) * 0.09 - hit * 0.16 - (loud ? 0.05 : 0) - this.lean) * k) / 1.5;
    const M = this.M,
      yaw = clamp(look, -1.25, 1.25);
    this.head[0] += (yaw * 0.72 - this.head[0]) * k * 0.8;
    this.head[1] += (down + (hash(s + 6) - 0.5) * 0.1 - this.lean * 0.8 - this.head[1]) * k * 0.8;
    this.head[2] += ((hash(s + 7) - 0.5) * 0.14 + sway * 0.03 - this.head[2]) * k * 0.5;
    const B =
        o.body && (BODY[o.body] || BODY.frozen)((this.stride = o.stride ?? (o.pace ? (t * o.pace + hash(s)) % 1 : hash(s) * 0.3)), this),
      rad = Math.PI / 180;
    if (B) return this.whole(B, t, k, { yaw, down, pose, rad, live, br, loud, calm });
    M[0].makeTranslation(0, jump, 0);
    for (let i = 9; i < 13; i++) M[i].copy(M[0]);
    _e.set(this.lean + br * 0.006, yaw * 0.28 + sway * 0.05, sway * 0.022 + (loud && !calm ? Math.sin(t * 5 + s * 4) * 0.035 * j : 0));
    _q.setFromEuler(_e);
    _p.copy(b.waist).applyQuaternion(_q);
    M[1]
      .makeRotationFromQuaternion(_q)
      .setPosition(b.waist.x - _p.x + sway * 0.006, b.waist.y - _p.y + jump + br * 0.0022 - (this.sit ? b.drop : 0), b.waist.z - _p.z);
    _e.set(this.head[1] + (loud && !calm ? Math.sin(t * 6 + s) * 0.05 * j : 0), this.head[0], this.head[2], 'YXZ');
    _q.setFromEuler(_e);
    about(M[2], M[1], _q, b.neck, b.neck);
    this.arms(t, pose, loud, calm, br);
    this.face(t, hit, loud);
  }
  /** a body that does something with its legs too */
  whole(to, t, k, { yaw, down, pose, rad, live, br, loud, calm }) {
    // from one thing to another in a third of a second
    if (this.o.body !== this.doing) ((this.from = this.doing && this.last), (this.doing = this.o.body), (this.since = t));
    const f = this.from ? clamp((t - this.since) / 0.35) : 1,
      B = f < 1 ? between(this.from, to, f * f * (3 - 2 * f)) : to;
    this.last = B;
    const { b, M, o } = this,
      E = (a = [0, 0, 0]) => _q.setFromEuler(_e.set((a[0] || 0) * rad, (a[1] || 0) * rad, (a[2] || 0) * rad, 'YXZ')),
      hipY = b.wy - 0.06 * b.k,
      knee = b.wy * 0.5,
      hx = b.d * 0.62,
      I = _I;
    about(M[0], I, E(B.hip), b.waist, b.waist);
    let low = B.seat ? _p.set(0, b.wy * 0.72, -b.d * 0.95).applyMatrix4(M[0]).y : 9;
    for (const [i, x, t0, bend] of [
      [9, hx, B.tL, B.sL],
      [11, -hx, B.tR, B.sR],
    ]) {
      const H = V(x, hipY, 0),
        K = V(x, knee, 0.01);
      about(M[i], M[0], E([-t0[0], 0, Math.sign(x) * t0[1]]), H, H);
      about(M[i + 1], M[i], E([bend, 0, 0]), K, K);
      for (const [y, z] of [
        [0, -0.05],
        [0.01, 0.17 * b.k],
      ])
        low = Math.min(low, _p.set(x, y, z).applyMatrix4(M[i + 1]).y);
      low = Math.min(low, _p.copy(K).applyMatrix4(M[i]).y - 0.05);
    }
    const lift = (B.up || 0) - low + br * 0.002;
    for (const i of [0, 9, 10, 11, 12]) M[i].elements[13] += lift;
    const S = B.sp || [0, 0, 0];
    about(M[1], M[0], E([S[0] + br * 0.4, S[1] + (yaw / rad) * 0.25, S[2]]), b.waist, b.waist);
    // the eyes stay on what they look at, whatever the back does
    const lean = ((B.hip?.[0] || 0) + S[0]) * rad;
    this.head[0] += (yaw * 0.75 - this.head[0]) * k;
    this.head[1] += (clamp(down - lean * 0.85, -0.7, 0.7) + (B.hd?.[0] || 0) * rad * 0.3 - this.head[1]) * k;
    _q.setFromEuler(_e.set(this.head[1], this.head[0], this.head[2] * live, 'YXZ'));
    about(M[2], M[1], _q, b.neck, b.neck);
    this.swing = B.swing || 0;
    this.arms(t, pose, loud, calm, br);
    this.face(t, 0, loud);
    if (o.cry) this.mouth = 1;
  }
  arms(t, pose, loud, calm, br) {
    const { b, M, now: n, seed: s } = this;
    for (let h = 0; h < 2; h++) {
      const J = b.J[h],
        g = h ? -1 : 1,
        i = h * 12,
        T = _a.set(n[i], n[i + 1], n[i + 2]);
      if (pose === 'clap' && !calm) {
        const w = loud ? 11 + hash(s + 9) * 4 : 6.5 + hash(s + 9) * 2;
        T.x += g * (0.012 + 0.085 * Math.pow(0.5 + 0.5 * Math.sin(t * w + s * 9), 1.4));
      } else if ((pose === 'wave' || pose === 'fists') && h && !calm) T.x += Math.sin(t * 8 + s) * 0.07 * (pose === 'wave' ? 1 : 0.3);
      else if (pose === 'arms' && !calm) ((T.y += Math.sin(t * 9 + s * 4) * 0.035), (T.x += Math.sin(t * 7 + s * 2) * 0.03));
      else if (pose === 'toast' && !calm) T.y += Math.sin(t * 5 + s) * 0.03;
      T.y += br * 0.003;
      if (pose === 'pump' || (pose === 'haul' && !h))
        ((T.z -= g * (this.swing || 0) * 0.17 * b.k), (T.y += Math.abs(this.swing || 0) * 0.05 * b.k));
      // from the shoulder to the wrist, with the elbow on the side it likes
      const D = _c.copy(T).sub(J.S),
        len = clamp(D.length(), Math.abs(b.L1 - b.L2) + 0.03, (b.L1 + b.L2) * 0.995);
      D.normalize();
      const u = (b.L1 * b.L1 - b.L2 * b.L2 + len * len) / (2 * len),
        r = Math.sqrt(Math.max(0, b.L1 * b.L1 - u * u));
      _d.set(n[i + 9], n[i + 10], n[i + 11]);
      _d.addScaledVector(D, -_d.dot(D)).normalize();
      const El = _y.copy(J.S).addScaledVector(D, u).addScaledVector(_d, r);
      const Wr = _z.copy(J.S).addScaledVector(D, len);
      _x.copy(El).sub(J.S).normalize();
      _q1.setFromUnitVectors(J.d, _x);
      about(M[3 + h * 3], M[1], _q1, J.S, J.S);
      _d.copy(Wr).sub(El).normalize();
      _q2.setFromUnitVectors(_x, _d).multiply(_q1);
      about(M[4 + h * 3], M[1], _q2, J.E, El);
      _f.set(n[i + 3], n[i + 4], n[i + 5]);
      _n.set(n[i + 6], n[i + 7], n[i + 8]);
      _c.copy(Wr);
      _q.setFromRotationMatrix(basis(_f, _n, _b)).multiply(J.h);
      about(M[5 + h * 3], M[1], _q, J.W, _c);
    }
  }
  face(t, hit, loud) {
    const { b, o, seed: s } = this;
    // the face: eyes that close for a moment, a mouth that opens with the field
    const bl = t * (0.27 + hash(s + 10) * 0.12) + hash(s + 11) * 9;
    this.blink = o.asleep || bl % 1 < 0.035 || (hit > 0.75 && hash(s + 12) < 0.5) ? 1 : 0;
    this.mouth = loud && Math.sin(t * (3 + hash(s) * 3) + s * 8) > -0.55 && b.n !== 7 ? 1 : 0;
  }
  write(a, row) {
    let o = row * W * 4;
    this.M.forEach(({ elements: e }, i) => {
      if (i === 9) o += 8; // the face and the dye are in between
      for (let r = 0; r < 3; r++) {
        a[o++] = e[r];
        a[o++] = e[r + 4];
        a[o++] = e[r + 8];
        a[o++] = e[r + 12];
      }
    });
    o = row * W * 4 + 27 * 4;
    a[o] = this.blink;
    a[o + 1] = this.mouth;
    a[o + 4] = this.dye[0];
    a[o + 5] = this.dye[1];
    a[o + 6] = this.dye[2];
  }
}

export class People {
  constructor(scene) {
    this.geo = {};
    this.b = [];
    this.parts = {};
    scene.updateMatrixWorld(true);
    scene.traverse((o) => {
      if (!o.isMesh) return;
      const g = new THREE.BufferGeometry(),
        src = o.geometry;
      // whole numbers in the file; the bones want metres
      for (const [k, to, n] of [
        ['position', 'position', 3],
        ['normal', 'normal', 3],
        ['uv', 'uv', 2],
        ['uv1', 'rig', 2],
        ['color', 'color', 4],
      ]) {
        const a = src.attributes[k],
          f = new Float32Array(a.count * n);
        for (let i = 0; i < a.count; i++) for (let c = 0; c < n; c++) f[i * n + c] = a.getComponent(i, c);
        g.setAttribute(to, new THREE.BufferAttribute(f, n));
      }
      g.setIndex(src.index);
      g.applyMatrix4(o.matrixWorld);
      this.parts[o.name] = g;
      // which leg a corner of the skirt or a boot follows (1 left, 0 right), and how much of its shin
      const p = g.attributes.position,
        limb = new Float32Array(p.count * 2).fill(-1);
      if (/_leg/.test(o.name)) {
        g.computeBoundingBox();
        const { max } = g.boundingBox;
        for (let i = 0; i < p.count; i++) {
          const x = clamp((p.getX(i) / max.x) * 0.95 + 0.5);
          limb[i * 2] = x * x * (3 - 2 * x);
          const y = clamp((max.y * 0.56 - p.getY(i)) / (max.y * 0.2));
          limb[i * 2 + 1] = y * y * (3 - 2 * y);
        }
      }
      g.setAttribute('limb', new THREE.BufferAttribute(limb, 2));
      this.mat ??= o.material;
      const [, n, what] = /^fan(\d)_(\w+)$/.exec(o.name);
      if (what === 'up') this.b[n] = new Build(+n, o.userData);
      src.dispose();
    });
    this.mat.userData.kind = 'people';
  }
  /** how: leg (standing), lap (on the ground) or ride (on somebody's shoulders); lo is for the crowd */
  shape(n, how, lo = '') {
    return (this.geo[n + how + lo] ??= mergeGeometries([this.parts[`fan${n}_up${lo}`], this.parts[`fan${n}_${how}${lo}`]]));
  }
  /** `count` of the same person: { root, set(i, soul), send() } and the uniforms of toonify in lk */
  row(n, how, lo, count, ink, solo) {
    const g = this.shape(n, how, lo),
      a = new Float32Array(W * count * 4),
      tex = new THREE.DataTexture(a, W, count, THREE.RGBAFormat, THREE.FloatType),
      u = {
        folkB: { value: tex },
        eyeR: rect(n, 96.7, 196.7, 206.7, 61.7),
        eyeS: rect(n, 1, 503, 205, 60),
        lipR: rect(n, 141.7, 300, 116.7, 87.5),
        lipS: rect(n, 213, 503, 115, 86),
      },
      m = solo ? new THREE.Mesh(g, this.mat) : new THREE.InstancedMesh(g, this.mat, count),
      root = new THREE.Group();
    root.add(m);
    const lk = toonify(root, ink);
    follow(m.material, u, 1);
    follow(lk.ink, u);
    let line = m.children[0];
    if (m.isInstancedMesh) {
      line.removeFromParent();
      line = new THREE.InstancedMesh(g, lk.ink, count);
      line.instanceMatrix = m.instanceMatrix;
      line.frustumCulled = false;
      line.userData.ink = true;
      root.add(line);
    } else m.customDepthMaterial = follow(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }), u);
    m.userData.tex = tex;
    tex.needsUpdate = true;
    return { root, body: m, line, lk, tex, set: (i, s) => s.write(a, i), send: () => (tex.needsUpdate = true) };
  }
  /** one person for a story scene. o: pose, body (one of BODY: legs too), pace (strides a second) or stride (0 to 1), sit, cry, quiet (hands stay where they are), dye, ink, seed, far (fewer corners, for the back rows) */
  one(n, o = {}) {
    n %= FOLK;
    const how = o.ride ? 'ride' : o.sit ? 'lap' : 'leg',
      r = this.row(n, how, o.far ? '_lo' : '', 1, o.ink ?? 0.006, 1),
      s = new Soul(this.b[n], o.seed ?? n * 3.7 + 1, o);
    if (o.ride) this.seat(s);
    const step = (t, dt, w) => (s.step(t, dt, w), r.set(0, s), r.send());
    step(0, 1, {});
    return { ...r, soul: s, b: this.b[n], step };
  }
  /** a child who sits on shoulders is modelled standing: down with the body, so that 0 is the seat */
  seat(s) {
    s.sit = true;
    s.b = Object.assign(Object.create(Object.getPrototypeOf(s.b)), s.b, { drop: s.b.wy - 0.05 });
  }
  /** the crowd behind a fight */
  crowd(place, low) {
    return new Crowd(this, place, low);
  }
}

// ---------- the crowd
class Crowd {
  /** R: the dice of the place (always the same), paint: what the air between us and them does to a colour */
  constructor(folk, { R, paint }, low) {
    this.meshes = [];
    this.rows = [];
    this.hit = 0;
    this.n = 0;
    const who = {}, // who + how -> list
      had = [],
      put = (n, how, q) => ((who[n + how] ??= []).push(q), q);
    // two rows on their feet, shoulder to shoulder but not in step, and people on the grass in front of them
    const STAND = [0, 1, 4, 3, 9, 2, 7, 8],
      SIT = [5, 2, 6, 4, 1],
      place = (n, how, x, z, y = 0) =>
        put(n, how, {
          x,
          z,
          y,
          s: 0.95 + R() * 0.09,
          seed: R() * 90,
          dye: dye(n, (had[n] = (had[n] ?? -1) + 1)),
          face: (R() - 0.5) * 0.25,
        });
    let k = 0;
    for (let row = 0; row < 2; row++) {
      const m = low ? 15 : 19;
      for (let i = 0; i < m; i++) {
        const x = -8.7 + ((i + (row ? 0.5 : 0)) * 17.4) / (m - 0.5) + (R() - 0.5) * 0.3,
          n = STAND[(k++ * 3 + row) % 8],
          q = place(n, 'leg', x, -6.15 - row * 0.85 - R() * 0.25, row * 0.14);
        // two fathers carry somebody who could not see otherwise
        if (row === 0 && (n === 0 || n === 4) && (who['6ride']?.length || 0) < (low ? 2 : 3) && Math.abs(x) > 1 && R() < 0.75) {
          q.child = place(6, 'ride', x, q.z);
          q.child.father = q;
        }
      }
    }
    const m = low ? 9 : 13;
    for (let i = 0; i < m; i++) place(SIT[(i * 2) % 5], 'lap', -7.9 + (i * 15.8) / (m - 1) + (R() - 0.5) * 0.55, -5.35 - R() * 0.3);
    for (const key in who) {
      const n = +key[0],
        how = key.slice(1),
        list = who[key],
        r = folk.row(n, how, '_lo', list.length, 0.011);
      paint(r.lk.materials);
      for (const q of list) {
        q.soul = new Soul(folk.b[n], q.seed, { sit: how === 'lap', ride: how === 'ride', dye: q.dye, pose: q.child ? 'hold' : null });
        q.soul.o.hands = !!q.child;
        if (how === 'ride') folk.seat(q.soul);
        q.sit = how === 'lap';
      }
      r.list = list;
      this.rows.push(r);
      this.meshes.push(r.body, r.line);
    }
    this.rows.sort((a, b) => (a.list[0].father ? 1 : 0) - (b.list[0].father ? 1 : 0)); // fathers move first
    const o = _o;
    for (const r of this.rows)
      r.list.forEach((q, i) => {
        o.position.set(q.x, q.y, q.z);
        o.rotation.set(0, q.father ? q.father.face : Math.atan2(-q.x * 0.45, 9) + q.face, 0);
        if (!q.father) q.face = o.rotation.y;
        o.scale.setScalar(q.father ? 1 : q.s);
        o.updateMatrix();
        r.body.setMatrixAt(i, o.matrix);
        q.at = o.matrix.clone();
      });
    this.step(0, 1, 0, 0);
    this.step(0, 1, 0, 0);
  }
  /** x: where it is happening */
  step(t, dt, joy, x) {
    const calm = STILL.matches || this.calm;
    this.hit = Math.max(0, this.hit - dt * 1.6);
    for (const r of this.rows) {
      r.list.forEach((q, i) => {
        // half of them now, half of them next time: nobody sees it, and it costs half
        if (dt < 0.5 && (i + this.n) % 2 && !q.father) return;
        const s = q.seed,
          aside = hash(s + Math.floor(t / 3.7 + hash(s) * 5) * 1.3), // a word to a neighbour
          to = aside < 0.12 && joy < 0.3 ? (aside < 0.06 ? 1.1 : -1.1) : Math.atan2(x + (hash(s + 2) - 0.5) * 2 - q.x, 0.2 - q.z) - q.face;
        q.soul.step(t + s, q.father || dt > 0.5 ? dt : dt * 2, {
          joy,
          hit: this.hit * (0.5 + hash(s + 1)),
          look: to,
          down: (q.sit ? -0.12 : 0.06) + (this.bow || 0) * 0.5, // js/aura.js: nobody dares to look
          calm,
        });
        r.set(i, q.soul);
        if (q.father) {
          // he sits where his father's shoulders are now
          const f = q.father.soul,
            b = f.b;
          _m.copy(f.M[1]).multiply(_b.makeTranslation(0, b.sy + 0.075, -0.075));
          _m.premultiply(q.father.at);
          r.body.setMatrixAt(i, _m);
          r.body.instanceMatrix.needsUpdate = true;
        }
      });
      r.send();
    }
    this.n++;
  }
  /** a blow that everybody feels */
  jolt(k) {
    this.hit = Math.max(this.hit, Math.min(1, k));
  }
  dispose() {
    for (const r of this.rows) {
      r.body.dispose();
      r.tex.dispose();
    }
  }
}
const _o = new THREE.Object3D();
