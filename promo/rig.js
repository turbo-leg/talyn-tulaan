// Stills of the promo: puts one cut of js/cine.js on the screen of the real game and steps it to one moment. promo/still.py drives it.
import * as THREE from 'three';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { SHOTS } from './shots.js';
const T = window.TT,
  V = T.view,
  G = T.G;
G.auto = 1;
V.locked = 1;
V.quality = 2;
V.size();
document.head.append(Object.assign(document.createElement('style'), { textContent: 'body>*:not(canvas){visibility:hidden!important}' }));
T.snd.play = () => {};
T.snd.say = () => ({ dead: false, stop() {} });
// what a colourist does: how much colour is left, a tint for the dark and for the light, contrast, dark corners
const grade = new ShaderPass({
  uniforms: {
    tDiffuse: { value: null },
    g: { value: new THREE.Vector4(1, 1, 0.2, 0) },
    lo: { value: new THREE.Color(0, 0, 0) },
    hi: { value: new THREE.Color(1, 1, 1) },
    keep: { value: new THREE.Vector4(0, 0, 0, 0) },
  },
  vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec2 u;uniform sampler2D tDiffuse;uniform vec4 g,keep;uniform vec3 lo,hi;
  void main(){vec3 c=clamp(texture2D(tDiffuse,u).rgb,0.,1.);float l=dot(c,vec3(.3,.56,.14));
    float s=mix(g.x,1.,keep.w*smoothstep(.25,.05,distance(normalize(c+.001),normalize(keep.xyz+.001))));
    c=mix(vec3(l),c,s);c=(c-.5)*g.y+.5;c=mix(lo,hi,clamp(c,0.,1.))+g.w;vec2 d=(u-.5)*vec2(1.25,1.);c*=1.-g.z*smoothstep(.12,.62,dot(d,d)*1.6);
    gl_FragColor=vec4(clamp(c,0.,1.),1.);}`,
});
// a lens that is sharp at one distance: o.at metres, o.k how soft the rest is
const lens = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, z: { value: null }, q: { value: new THREE.Vector4() }, c: { value: new THREE.Vector2() } },
  vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec2 u;uniform sampler2D tDiffuse,z;uniform vec4 q;uniform vec2 c;
  float D(vec2 p){float d=texture2D(z,p).r;return c.x*c.y/(c.y-d*(c.y-c.x));}
  float K(float d){return clamp(abs(d-q.x)/max(d,.05)*q.y-q.w,0.,1.)*q.z;}
  void main(){float d0=D(u),r0=K(d0);vec4 s=texture2D(tDiffuse,u);float w=1.;for(int i=1;i<64;i++){float a=float(i)*2.39996,r=sqrt(float(i)/64.);vec2 o=vec2(cos(a)/1.7778,sin(a))*r;
    vec2 p=u+o*q.z;float d=D(p),k=K(d);float m=d>d0?min(k,r0):k;float g=smoothstep(r*q.z-.0012,r*q.z+.0004,m);s+=texture2D(tDiffuse,p)*g;w+=g;}gl_FragColor=s/w;}`,
});
lens.enabled = false;
V.comp.addPass(lens);
V.comp.addPass(grade);
let deep;
const depth = () => {
  deep ??= new THREE.WebGLRenderTarget(1920, 1080, { depthTexture: new THREE.DepthTexture(1920, 1080, THREE.FloatType) });
  V.scene.traverse((o) => o.material?.transparent && o.isMesh && ((o.userData.was = o.visible), (o.visible = false)));
  V.r.setRenderTarget(deep);
  V.r.clear();
  V.r.render(V.scene, V.cam);
  V.r.setRenderTarget(null);
  V.scene.traverse((o) => o.userData.was !== undefined && ((o.visible = o.userData.was), delete o.userData.was));
  lens.uniforms.z.value = deep.depthTexture;
  lens.uniforms.c.value.set(V.cam.near, V.cam.far);
};
const grading = (q = {}) => {
  const u = grade.uniforms;
  u.g.value.set(q.sat ?? 1.04, q.con ?? 1.04, q.edge ?? 0.22, q.up ?? 0);
  // the pass works on what the screen gets, so the colours go in as they are written
  u.lo.value.setStyle(q.lo || '#000000', THREE.LinearSRGBColorSpace);
  u.hi.value.setStyle(q.hi || '#ffffff', THREE.LinearSRGBColorSpace);
  u.keep.value.set(...(q.keep || [0, 0, 0, 0]));
};
window.RIG = {
  ids: Object.keys(SHOTS),
  begin(id) {
    const s = (this.shot = SHOTS[id]);
    V.burst.material.uniforms.a.value = V.dim.material.opacity = V.shake = 0;
    if (G.screen === 'select') T.title();
    this.dur = s.dur ?? 3;
    this.now = 0;
    const cuts = [{ at: 0, ...s.cut() }];
    T.play(
      [
        { dur: this.dur, cuts },
        { dur: 9, cuts },
      ],
      () => {},
    );
    grading(s.grade);
    V.speaker = null;
    V.bloom.strength = s.bloom ?? 0.14;
  },
  /** to a second of the shot; the last steps are a 60th each, so that hair and cloth hang right */
  to(t) {
    const c = T.cut;
    while (this.now < t - 1e-6) {
      const dt = Math.min(1 / 60, t - this.now);
      this.now += dt;
      c.v = null;
      c.t = Math.min(this.now, this.dur * 0.9999);
      T.cine.tick(dt, Math.min(0.9999, this.now / this.dur));
      V.idleActors(dt);
      V.camera(dt);
      V.stage.update(dt, 0);
      T.cine.s?.main.late?.(T.cine.s, V);
    }
  },
  draw(q = 0.95) {
    const f = this.shot.dof;
    if ((lens.enabled = !!f)) (lens.uniforms.q.value.set(f.at, f.k ?? 1, f.max ?? 0.018, f.free ?? 0.06), depth());
    V.comp.render(1 / 60);
    return V.r.domElement.toDataURL('image/jpeg', q);
  },
};
