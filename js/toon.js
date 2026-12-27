// Cel shading by material. Blender bakes the surface (folds, plates, strands, ink lines); this decides how each kind of surface takes light.
import * as THREE from 'three';
const ramp = new THREE.DataTexture(new Uint8Array([84, 84, 160, 232, 255, 255].flatMap((v) => [v, v, v, 255])), 6, 1);
ramp.minFilter = ramp.magFilter = THREE.LinearFilter;
ramp.needsUpdate = true;
export const toonUniforms = {
  rimColor: { value: new THREE.Color('#ffc98a') },
  rimDir: { value: new THREE.Vector3(-0.5, 0.55, -0.65).normalize() },
  shadowTint: { value: new THREE.Color('#5a4a9a') },
};
const KIND = {
    cloth: 0,
    skin: 1,
    metal: 2,
    plate: 2,
    hair: 3,
    fur: 4,
    leather: 5,
    horn: 5,
    wood: 5,
    hide: 6,
    rope: 0,
    none: 7,
    coat: 8,
    people: 9,
    combed: 10,
    visage: 1,
  },
  FOLD = {
    cloth: 1.55,
    skin: 1,
    metal: 0.55,
    plate: 0.9,
    hair: 1,
    fur: 1,
    leather: 0.9,
    horn: 1,
    wood: 1,
    hide: 1.15,
    rope: 1,
    coat: 1,
    combed: 1,
    visage: 1,
  };
// Smear: vertices on the trailing side of a fast move are pulled back to where the body was a moment ago, like a drawn smear frame.
const SMEAR_V = `
      #if defined(USE_SMEAR) && defined(USE_SKINNING)
        if (smear > 0.) {
          mat4 pX = pastMat(skinIndex.x), pY = pastMat(skinIndex.y), pZ = pastMat(skinIndex.z), pW = pastMat(skinIndex.w);
          vec4 sv0 = bindMatrix * vec4(position, 1.); vec3 was = (bindMatrixInverse * (pX * sv0 * skinWeight.x + pY * sv0 * skinWeight.y + pZ * sv0 * skinWeight.z + pW * sv0 * skinWeight.w)).xyz;
          vec3 dl = was - transformed; float len = length(dl); dl *= min(1., .30 / (len + 1e-4)); float k = smoothstep(.13, .40, len) * max(0., dot(normalize(dl + 1e-5), normalize(objectNormal)) + .05);
          float st = .55 + .45 * sin(position.x * 61. + position.z * 47. + position.y * 53.); transformed += dl * k * st * smear;
        }
      #endif`;
const SMEAR_P = `
      #if defined(USE_SMEAR) && defined(USE_SKINNING)
        uniform highp sampler2D pastTex; uniform float smear;
        mat4 pastMat(const in float i) { int size = textureSize(pastTex, 0).x, j = int(i) * 4, x = j % size, y = j / size; return mat4(texelFetch(pastTex, ivec2(x, y), 0), texelFetch(pastTex, ivec2(x + 1, y), 0), texelFetch(pastTex, ivec2(x + 2, y), 0), texelFetch(pastTex, ivec2(x + 3, y), 0)); }
      #endif`;
// Tuck: what lies under cloth (blender/kit.py counts the layers over each corner, in the green of its colour) is drawn a little further away than it is,
// and nothing else about it changes. A knee that swells into the skirt, a chest that bends into the jacket: the cloth stays on top.
const TUCK_V = `
      { vec4 back = projectionMatrix * vec4(mvPosition.xy, mvPosition.z - (1. - color.g) * .064, 1.); gl_Position.z = back.z / back.w * gl_Position.w; }`;
// Legs: a skirt hangs over two thighs and two shins, and weights alone cannot keep a knee under it. Every corner of the cloth that has come inside a leg
// is pushed out to its surface, and what has come under the ground is laid on it. The legs are four capsules that hang on the same bones.
const LEGS_P = `
      #ifdef USE_SKINNING
        uniform vec4 legA[4], legB[4]; uniform vec3 legN[4]; 
      #endif`,
  LEGS_V = `
      #ifdef USE_SKINNING
        { vec3 q = (modelMatrix * vec4(transformed, 1.)).xyz, no = normalize(mat3(modelMatrix) * objectNormal);
          for (int i = 0; i < 4; i++) {
            vec3 a = (getBoneMatrix(legN[i].x) * vec4(legA[i].xyz, 1.)).xyz, b = (getBoneMatrix(legN[i].x) * vec4(legB[i].xyz, 1.)).xyz, ab = b - a;
            float t = clamp(dot(q - a, ab) / dot(ab, ab), 0., 1.), r = mix(legA[i].w, legB[i].w, t) + legN[i].y; vec3 d = q - a - ab * t; float back = max(0., -dot(d, no));
            d += no * back * 2.; float l = length(d); if (l < r && back < r) q = a + ab * t + d / max(l, 1e-4) * r;
          }
          q.y = max(q.y, legN[0].y); transformed = (bindMatrixInverse * vec4(q, 1.)).xyz; }
      #endif`;
const legUniforms = (o, L) => {
  const A = [],
    B = [],
    N = [];
  for (const s of ['L', 'R'])
    for (const [x, y, k] of [
      ['thigh_', 'shin_', 0],
      ['shin_', 'foot_', 2],
    ]) {
      const S = o.skeleton,
        i = S.bones.findIndex((b) => b.name === x + s),
        j = S.bones.findIndex((b) => b.name === y + s),
        P = (n) => new THREE.Vector3().setFromMatrixPosition(S.boneInverses[n].clone().invert());
      A.push(new THREE.Vector4(...P(i), L[k]));
      B.push(new THREE.Vector4(...P(j), L[k + 1]));
      N.push(new THREE.Vector3(i, L[4], 0));
    }
  return { legA: { value: A }, legB: { value: B }, legN: { value: N } };
};
const legVertex = (s, u) => {
  Object.assign(s.uniforms, u);
  s.vertexShader = s.vertexShader
    .replace('#include <skinning_pars_vertex>', '#include <skinning_pars_vertex>' + LEGS_P)
    .replace('#include <skinning_vertex>', '#include <skinning_vertex>' + LEGS_V);
};
// Dirt and tears: a mask over the fighter in the pose it was modelled in. wear.x is dirt, wear.y how torn; tear says where this cloth ends
const WEAR_P = `
      #ifdef USE_SMEAR
        varying vec3 vBp;
      #endif`,
  WEAR_F = `
      #ifdef USE_SMEAR
        varying vec3 vBp; uniform vec2 wear; uniform vec3 dirtC; uniform vec4 tear;
        float wh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
        float wn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(wh(i),wh(i+vec2(1,0)),f.x),mix(wh(i+vec2(0,1)),wh(i+vec2(1,1)),f.x),f.y);}
      #endif`,
  TEAR_F = `
      #ifdef USE_SMEAR
        if (wear.y > 0. && tear.x > 0.) {
          float e = tear.x < 1.5 ? (abs(vBp.x) - tear.y) / tear.z : (tear.y - vBp.y) / tear.z, s = tear.x < 1.5 ? vBp.y * 1.3 + vBp.z : atan(vBp.x, vBp.z) * .30;
          float j = wn(vec2(s * 34., 3.)) * .55 + wn(vec2(s * 90., 7.)) * .3 + .15;
          if (e > 1. - wear.y * j * tear.w) discard;
        }
      #endif
`;
const smearVertex = (s) => {
  s.vertexShader = s.vertexShader
    .replace('#include <common>', '#include <common>' + SMEAR_P + WEAR_P)
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvBp = position;')
    .replace('#include <skinning_vertex>', '#include <skinning_vertex>' + SMEAR_V);
};

export function toonMaterial(src, local, smear, legs = null) {
  const gloss = src.userData.gloss ?? 0,
    kd = src.userData.kind,
    kind = KIND[kd] ?? (gloss > 0.5 ? 2 : 0),
    baked = !!(src.normalMap && src.aoMap);
  const m = new THREE.MeshToonMaterial({ color: src.color, map: src.map, gradientMap: ramp, vertexColors: true, side: src.side });
  m.name = src.name;
  m.defines = { ...m.defines, KIND: kind };
  if (kd === 'visage') m.defines.VISAGE = 1;
  if (smear) m.defines.USE_SMEAR = 1;
  if (src.emissiveIntensity && src.emissive.r + src.emissive.g + src.emissive.b > 0) {
    m.emissive = src.emissive.clone();
    m.emissiveIntensity = 1.4;
    m.emissiveMap = src.emissiveMap;
  }
  if (m.map) m.map.anisotropy = 8;
  if (baked) {
    m.normalMap = src.normalMap;
    m.normalScale.setScalar(FOLD[kd] ?? 1);
    m.normalMap.anisotropy = 4;
    m.defines.BAKED = 1;
  }
  m.userData.legs = legs;
  if (smear) m.userData.tear = { value: new THREE.Vector4() };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, toonUniforms, local, { gloss: { value: gloss } });
    if (smear) s.uniforms.tear = m.userData.tear;
    if (baked) s.uniforms.maskMap = { value: src.aoMap };
    if (legs) legVertex(s, legs);
    if (smear) smearVertex(s);
    if (src.userData.tuck) s.vertexShader = s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>' + TUCK_V);
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
      uniform vec3 rimColor, rimDir, shadowTint, flashColor; uniform float gloss, flash, spirit, aura;
      #ifdef BAKED
        uniform sampler2D maskMap;
      #endif` + (smear ? WEAR_F : ''),
      )
      .replace(
        '#include <color_fragment>',
        (smear ? TEAR_F : '') +
          `vec3 mask = vec3(1., 0., 0.); float ao = vColor.r;
        #ifdef BAKED
          mask = texture2D(maskMap, vNormalMapUv).rgb; ao = min(ao * 1.25 + .1, mix(.3, 1., mask.r));
        #endif
        diffuseColor.rgb *= mix(mix(shadowTint * 1.1, vec3(.62, .46, .5), KIND == 1 ? .75 : .35), vec3(1.), smoothstep(.16, .74, ao));
        #ifdef USE_SMEAR
          if (wear.x > 0.) {
            float n = wn(vBp.xy * 9. + vBp.z * 4.) * .6 + wn(vBp.xy * 27. + vBp.z * 11.) * .4;
            float low = smoothstep(1.7, .1, vBp.y) * .20, k = smoothstep(.92 - wear.x * .55 - low, 1.06 - wear.x * .55 - low, n) * (KIND == 1 ? .42 : .66);
            diffuseColor.rgb = mix(diffuseColor.rgb, dirtC * (.7 + .5 * n), k);
          }
        #endif`,
      )
      .replace(
        '#include <opaque_fragment>',
        `
        vec3 V = normalize(vViewPosition), N = normalize(normal), G = normalize(vNormal) * faceDirection; float fr = 1. - saturate(dot(N, V)), nl = 0.;
        #if NUM_DIR_LIGHTS > 0
          nl = dot(N, directionalLights[0].direction);
        #endif
        vec3 H = normalize(V + normalize(vec3(.45, .7, .6))), base = diffuseColor.rgb; float nh = dot(N, H);
        #if KIND == 0 // cloth and silk: soft sheen on the crest of each fold, velvet edge
          outgoingLight += base * (smoothstep(.80, .90, nh) * .16 + smoothstep(.945, .965, nh) * .20) + (base * .7 + .08) * smoothstep(.55, .95, fr) * .22;
        #elif KIND == 1 // skin: warm blood in the edge of the shadow, a small oily highlight
          outgoingLight += base * vec3(.24, -.02, -.07) * smoothstep(-.12, .10, nl) * smoothstep(.42, .16, nl); 
          #ifdef VISAGE // a painted face from close by: no patches of oil on it
            outgoingLight += base * smoothstep(.90, .985, nh) * .10;
          #else
            outgoingLight += smoothstep(.965, .978, nh) * .07 + base * smoothstep(.84, .90, nh) * .05;
          #endif
        #elif KIND == 2 // metal: a drawn sky and ground reflected in it
          vec3 R = reflect(-V, N); float y = R.y + N.x * .18; vec3 sky = mix(vec3(.50, .56, .66), vec3(1.5, 1.52, 1.5), smoothstep(.30, .36, y)); sky = mix(sky, vec3(.98, 1., 1.06), smoothstep(.74, .78, y));
          vec3 env = mix(vec3(.62, .48, .40) * (.8 + .4 * smoothstep(-.7, -.3, y)), vec3(.20, .19, .25), smoothstep(-.30, -.22, y)); env = mix(env, sky, smoothstep(.02, .06, y));
          outgoingLight = mix(outgoingLight, base * env * mix(.55, 1.12, smoothstep(.05, .4, nl)) , .30 + .52 * gloss); outgoingLight += (base * .5 + .5) * (smoothstep(.972, .984, nh) * .9 * gloss + mask.b * .22 * gloss);
        #elif KIND == 3 // hair: one drawn band of light, broken by the strands
          float band = N.y * .8 + N.z * .35; outgoingLight += (base * 2.2 + vec3(.16, .15, .20)) * smoothstep(.62, .70, band) * smoothstep(.90, .80, band) * smoothstep(-.1, .3, nl);
        #elif KIND == 4 // fur: glows at the edge
          outgoingLight += base * smoothstep(.35, .9, 1. - saturate(dot(G, V))) * .38;
        #elif KIND == 5 // leather, horn, wood: worn shine
          outgoingLight += (base * .7 + .25) * (smoothstep(.90, .94, nh) * .22 + smoothstep(.965, .98, nh) * .28) + base * mask.b * .35;
        #elif KIND == 8 // horse coat: a satin sheen that runs along the muscle
          outgoingLight += base * (smoothstep(.74, .86, nh) * .30 + smoothstep(.93, .955, nh) * .42) + base * vec3(.30, .06, -.04) * smoothstep(-.12, .1, nl) * smoothstep(.42, .16, nl);
        #elif KIND == 9 // the people of js/people.js: one material for everything, and the green of a corner says what it is
          if (vColor.g < .125) outgoingLight += base * (smoothstep(.80, .90, nh) * .12 + smoothstep(.945, .965, nh) * .14) + (base * .7 + .08) * smoothstep(.55, .95, fr) * .20;
          else if (vColor.g < .375) outgoingLight += base * vec3(.24, -.02, -.07) * smoothstep(-.12, .10, nl) * smoothstep(.42, .16, nl) + smoothstep(.965, .978, nh) * .05;
          else if (vColor.g < .625) { float band = N.y * .8 + N.z * .35; outgoingLight += (base * 1.2 + vec3(.06, .055, .08)) * smoothstep(.62, .70, band) * smoothstep(.90, .80, band) * smoothstep(-.1, .3, nl); }
          else if (vColor.g < .875) outgoingLight += base * smoothstep(.35, .9, fr) * .40;
          else outgoingLight += (base * .6 + .4) * (smoothstep(.86, .90, nh) * .35 + smoothstep(.95, .97, nh) * .6);
        #elif KIND == 10 // combed hair (blender/finer.py): one band of light, whose edges are as long as the strands that are painted there; along a plait it runs down each strand
          float sL = dot(base, vec3(.33)), st = smoothstep(.004, .030, sL) - .5; vec3 Nh = normalize(mix(G, N, .35)); float key = .35;
          #if NUM_DIR_LIGHTS > 0
            key = .12 + .88 * min(1., dot(directionalLights[0].color, vec3(.33)) * .42);
          #endif
          float bandH = Nh.y * .80 + Nh.z * .42 + st * .085, h1 = smoothstep(.735, .755, bandH) * smoothstep(.862, .845, bandH), h2 = smoothstep(.925, .94, dot(Nh, normalize(vec3(.30, .32, .9))) + st * .05);
          outgoingLight = outgoingLight * 1.1 + (base * 2.4 + vec3(.115, .100, .108)) * mix(h1, h2 * .75, step(.3, gloss)) * key * smoothstep(-.35, .15, nl);
        #elif KIND == 6 // the Mangas: cracked hide, cold wet light on every ridge
          outgoingLight += vec3(.42, .34, .62) * (smoothstep(.86, .92, nh) * .20 + smoothstep(.955, .97, nh) * .30) + vec3(.55, .14, .04) * smoothstep(.05, -.25, nl) * .10;
        #endif
        outgoingLight = mix(outgoingLight, outgoingLight * vec3(.20, .11, .15), mask.g * .86);
        float rim = smoothstep(.52, .66, 1. - saturate(dot(mix(G, N, .35), V))) * smoothstep(-.1, .35, dot(G, rimDir)) * smoothstep(.3, .7, ao);
        #if KIND == 10
          rim *= smoothstep(.62, .82, 1. - saturate(dot(G, V))) * (.45 + .5 * st); // dark hair stays dark against the light, and the light catches single strands
        #endif
        outgoingLight += rimColor * rim * (.5 + .5 * base);
        if (aura > 0.) {
          float e = 1. - saturate(dot(mix(G, N, .3), V));
          float l = dot(outgoingLight, vec3(.3, .5, .2));
          outgoingLight = mix(outgoingLight, l * vec3(.84, .96, 1.14) + vec3(.02, .035, .06), aura * .42) + vec3(.36, .58, .92) * (smoothstep(.5, 1., e) * .42 + smoothstep(.72, .84, e) * .30) * aura;
        }
        outgoingLight = mix(outgoingLight, flashColor * (.55 + fr), flash);
        if (spirit > 0.) { outgoingLight = mix(outgoingLight, flashColor * (.25 + 1.5 * fr * fr), spirit); diffuseColor.a *= mix(1., .25 + .75 * fr, spirit); }
        #include <opaque_fragment>`,
      );
  };
  m.customProgramCacheKey = () => `toon${kind}${kd === 'visage'}${baked}${!!smear}${!!src.userData.tuck}${!!legs}`;
  return m;
}
/** torn: { wear, tear } of the cloth this is the outline of, so that both end at the same ragged edge */
export function inkMaterial(width, color = '#160c12', torn = null, tuck = false, legs = null) {
  const m = new THREE.MeshBasicMaterial({ color, side: THREE.BackSide });
  m.userData.w = { value: width };
  m.onBeforeCompile = (s) => {
    s.uniforms.inkW = m.userData.w;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float inkW;')
      .replace('#include <begin_vertex>', 'vec3 transformed = position + normal * inkW;' + (torn ? 'vBp = position;' : ''));
    if (tuck)
      s.vertexShader =
        'attribute vec3 color;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>' + TUCK_V);
    if (torn) {
      Object.assign(s.uniforms, torn);
      s.vertexShader = 'varying vec3 vBp;\n' + s.vertexShader;
      s.fragmentShader =
        '#define USE_SMEAR\n' + WEAR_F + '\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>' + TEAR_F);
    }
  };
  m.customProgramCacheKey = () => (torn ? 'inkT' : 'ink') + tuck + !!legs;
  return m;
}
/** Give a loaded GLB scene the game look. Returns the per-character uniforms (hit flash, spirit form, smear). */
export function toonify(root, ink = 0.0052) {
  const local = {
    flash: { value: 0 },
    flashColor: { value: new THREE.Color('#fff') },
    spirit: { value: 0 },
    aura: { value: 0 },
  };
  const wear = { wear: { value: new THREE.Vector2() }, dirtC: { value: new THREE.Color('#8a6a48') } };
  let sk = null;
  root.traverse((o) => {
    if (o.isSkinnedMesh && !sk) sk = o.skeleton;
  });
  let smear = null;
  if (sk) {
    if (!sk.boneTexture) sk.computeBoneTexture();
    const t = sk.boneTexture,
      past = new THREE.DataTexture(
        new Float32Array(sk.boneMatrices.length),
        t.image.width,
        t.image.height,
        THREE.RGBAFormat,
        THREE.FloatType,
      );
    past.needsUpdate = true;
    smear = { pastTex: { value: past }, smear: { value: 0 } };
    Object.assign(local, smear, wear);
  }
  let tuck = false;
  root.traverse((o) => (tuck ||= !!(o.isMesh && o.material.userData.tuck)));
  const inkM = inkMaterial(ink, undefined, null, tuck),
    cache = new Map(),
    add = [];
  root.traverse((o) => {
    if (!o.isMesh) return;
    const src = o.material;
    o.frustumCulled = false;
    o.castShadow = true;
    o.receiveShadow = false;
    if (src.userData.outline !== 0) add.push(o);
    if (!cache.has(src)) {
      const L = o.isSkinnedMesh && src.userData.legs;
      cache.set(src, toonMaterial(src, local, o.isSkinnedMesh && smear, L ? legUniforms(o, L) : null));
    }
    o.material = cache.get(src);
  });
  for (const o of add) {
    const L = o.material.userData.legs,
      im = L ? inkMaterial(ink, undefined, null, tuck, L) : inkM; // the outline of a skirt goes where the skirt goes
    if (L) {
      im.userData.w = inkM.userData.w;
      im.color = inkM.color;
      for (const q of ['visible', 'colorWrite', 'depthWrite', 'transparent', 'opacity'])
        Object.defineProperty(im, q, { get: () => inkM[q], set() {} });
    }
    const k = o.isSkinnedMesh ? new THREE.SkinnedMesh(o.geometry, im) : new THREE.Mesh(o.geometry, im);
    if (o.isSkinnedMesh) k.bind(o.skeleton, o.bindMatrix);
    k.frustumCulled = false;
    k.userData.ink = true;
    if (o.isSkinnedMesh) {
      k.position.copy(o.position);
      k.quaternion.copy(o.quaternion);
      k.scale.copy(o.scale);
      o.parent.add(k);
    } else o.add(k);
  }
  return { ...local, tuck, ink: inkM, materials: [...cache.values()], skeleton: sk };
}
