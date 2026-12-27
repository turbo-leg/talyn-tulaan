import * as THREE from 'three';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { SHOTS, EDIT } from './shots5.js';
const COL = [];
const T = window.TT, V = T.view, G = T.G, W = 1920, H = 1080;
G.auto = 1; V.locked = 1; V.quality = 2; V.size();
document.head.append(Object.assign(document.createElement('style'), { textContent: `html:not(.show) body>*:not(canvas){visibility:hidden!important}#lang,#mute,#snd,#sound,#set,#gear,#top,.top,body>button,.corner,#opts,#lastL,#pickH,#pickHint{visibility:hidden!important}
 #select *,.who>*,#grid *{animation:none!important;transition:none!important}#grid [data-id=shagai]{visibility:hidden!important} #pEn{position:fixed;left:62px;bottom:178px;font:600 25px/1.2 var(--txt);color:#e9dcc6;z-index:99;visibility:visible!important;text-shadow:0 2px 0 #120c10}` }));
const en = document.body.appendChild(Object.assign(document.createElement('div'), { id: 'pEn' }));
const log = []; let now = 0, cur = null, mouth = null;
const play0 = T.snd.play.bind(T.snd); T.snd.play = (n, v = 1, pan = 0, late = 0) => { if (n) log.push([+(now + (late || 0)).toFixed(4), n, +(+v).toFixed(3), +(pan || 0).toFixed(3)]); };
T.snd.say = () => ((T.snd.said = { dead: false, stop() {} }), T.snd.said);
V.mouth = T.snd.mouth = () => { if (!mouth) return 0; return mouth.e[Math.floor((now - mouth.t0) * 60)] || 0; };
const c1 = (v) => Math.max(0, Math.min(1, v)), out3 = (v) => 1 - (1 - c1(v)) ** 3, io = (v) => { v = c1(v); return v * v * (3 - 2 * v); };
const BIG = "'Talyn Big','Sofia Sans Extra Condensed'", TXT = "'Talyn Text','Sofia Sans Semi Condensed'", INK = '#07060b';
const put = (x, s, px, y, o = {}) => { x.save(); x.translate(o.x ?? W / 2, y); x.scale(o.k || 1, o.k || 1); x.font = `${o.it ? 'italic ' : ''}${o.w || 700} ${px}px ${o.f || TXT}`; if (o.ls) x.letterSpacing = o.ls + 'px'; x.globalAlpha = o.a ?? 1; x.textAlign = o.al || 'center'; x.lineJoin = 'round'; if (o.sh) { x.fillStyle = x.strokeStyle = o.sh; x.lineWidth = o.lw || px * 0.14; x.strokeText(s, px * 0.075, px * 0.075); x.fillText(s, px * 0.075, px * 0.075); } if (o.out) { x.strokeStyle = o.out; x.lineWidth = o.lw || px * 0.14; x.strokeText(s, 0, 0); } x.fillStyle = o.c || '#fff6e2'; x.fillText(s, 0, 0); x.restore(); };
// a strand of horsehair: three fibres that never lie quite together
const hair = (x, P, col, w, glow) => { const n = 60; if (glow) { x.save(); x.globalCompositeOperation = 'lighter'; x.shadowColor = col; x.shadowBlur = 34; x.strokeStyle = col; x.globalAlpha = 0.75 * glow; x.lineWidth = w * 2.2; x.beginPath(); for (let i = 0; i <= n; i++) { const [a, b] = P(i / n, 0); i ? x.lineTo(a, b) : x.moveTo(a, b); } x.stroke(); x.restore(); } for (const [d, a, k] of [[-1, 0.55, 0.7], [1.1, 0.5, 0.6], [0, 1, 1]]) { x.globalAlpha = a; x.strokeStyle = glow > 0.02 && !d ? mix('#f3efe6', col, 0.35) : '#e9e5dc'; x.lineWidth = Math.max(1, w * k); x.beginPath(); for (let i = 0; i <= n; i++) { const [p, q] = P(i / n, d); i ? x.lineTo(p, q) : x.moveTo(p, q); } x.stroke(); } x.globalAlpha = 1; };
const mix = (a, b, k) => { const h = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)), p = h(a), q = h(b); return `rgb(${p.map((v, i) => Math.round(v + (q[i] - v) * k)).join()})`; };
const Y = (i) => H * (0.14 + 0.09 * i), slant = (i) => (i - 4) * 9;
const strings = (x, s, t) => {
  x.fillStyle = INK; x.fillRect(0, 0, W, H); const vg = x.createRadialGradient(W / 2, H / 2, 100, W / 2, H / 2, W * 0.62); vg.addColorStop(0, '#1a1620'); vg.addColorStop(1, INK); x.fillStyle = vg; x.fillRect(0, 0, W, H);
  const n = s.n ?? -1, z = n >= 0 ? 1 + 0.5 * io(t / s.dur) : 1; x.save(); if (n >= 0) { x.translate(W / 2, H / 2); x.scale(z, z); x.translate(-W / 2, -H / 2 + (H / 2 - Y(n)) * io(t / s.dur)); }
  for (let i = 0; i < 9; i++) {
    let A = 0, g = i < n ? 0.35 : 0, dt = -1;
    if (i === n) { dt = t - 0.04; g = c1(dt / 0.05); } if (s.all) { dt = t - 0.05 - i * 0.1; g = c1(dt / 0.05) * 0.9; }
    if (dt > 0) A = H * (s.all ? 0.03 : 0.055) * Math.exp(-dt * 3.0) * Math.cos(dt * 2 * Math.PI * (13 + i));
    const drop = s.fall ? 1 - out3((t - 0.05 * i) / 0.5) : 0, m = s.all ? io((t - 1.25 - 0.03 * i) / 0.95) : 0;
    const P = (u, d) => {
      const a = -80 + (W + 160) * u, b = Y(i) + slant(i) * (u - 0.5) * 2 + A * Math.sin(Math.PI * u) + d * (1.6 + 2.2 * Math.sin(u * 9 + i * 2 + d)) - drop * H * (0.6 + 0.12 * i) + drop * 90 * Math.sin(u * 5 + i);
      if (!m) return [a, b];
      const tx = W / 2 + (i - 4) * 17 * (1 + 0.55 * u) + 150 * u * u * Math.sin(t * 3.2 + i * 0.35 + u * 2.2) * io((t - 2.1) / 0.6) + d * 2.4, ty = H * 0.23 + H * 0.56 * u * (1 - 0.05 * Math.abs(i - 4)); return [a + (tx - a) * m, b + (ty - b) * m];
    };
    if (dt > 0 && !m) { const E = H * (s.all ? 0.03 : 0.055) * Math.exp(-dt * 3.0); if (E > 3) { x.save(); x.globalCompositeOperation = 'lighter'; x.globalAlpha = 0.16; x.fillStyle = COL[i]; x.beginPath(); for (let k = 0; k <= 60; k++) { const u = k / 60; x.lineTo(-80 + (W + 160) * u, Y(i) + slant(i) * (u - 0.5) * 2 - E * Math.sin(Math.PI * u)); } for (let k = 60; k >= 0; k--) { const u = k / 60; x.lineTo(-80 + (W + 160) * u, Y(i) + slant(i) * (u - 0.5) * 2 + E * Math.sin(Math.PI * u)); } x.fill(); x.restore(); } }
    if (drop < 1) hair(x, P, COL[i], s.all ? 3.4 + 2 * m : 3.2, g);
  }
  if (s.all) { const k = io((t - 2.05) / 0.3); if (k) { x.globalAlpha = k; const y = H * 0.23; x.fillStyle = '#7a4a26'; x.fillRect(W / 2 - 9, y - 6, 18, H); x.fillStyle = '#e2ab3d'; x.strokeStyle = '#0d0a10'; x.lineWidth = 7; x.beginPath(); x.ellipse(W / 2, y, 112, 22, 0, 0, 7); x.stroke(); x.fill(); x.globalAlpha = 1; for (let i = 0; i < 9; i++) hair(x, (u, d) => { const tx = W / 2 + (i - 4) * 17 * (1 + 0.55 * u) + 150 * u * u * Math.sin(t * 3.2 + i * 0.35 + u * 2.2) * io((t - 2.1) / 0.6) + d * 2.4; return [tx, H * 0.24 + H * 0.55 * u * (1 - 0.05 * Math.abs(i - 4))]; }, COL[i], 5.4, 0.9 * k); } }
  x.restore();
};
const words = (x, t) => {
  const s = cur, B = H * 0.105;
  if (s.kind === 'cine' && !s.title) { x.fillStyle = '#050409'; x.fillRect(0, 0, W, B); x.fillRect(0, H - B, W, B); }
  // the string that was plucked opens, and the picture is behind it
  if (s.open) { const k = io(t / 0.42), h = (H / 2) * k; if (k < 1) { x.fillStyle = INK; const e = (u, sg) => H / 2 + sg * h * (0.55 + 0.45 * Math.sin(Math.PI * u)) * 1.35 * (k > 0 ? 1 : 0); for (const sg of [-1, 1]) { x.beginPath(); x.moveTo(0, sg < 0 ? 0 : H); for (let i = 0; i <= 40; i++) x.lineTo((W * i) / 40, e(i / 40, sg)); x.lineTo(W, sg < 0 ? 0 : H); x.closePath(); x.fill(); hair(x, (u, d) => [W * u, e(u, sg) + d * 2], s.open, 5, 1 - k * 0.6); } } }
  for (const [mn, e, a0, a1] of s.sub || []) { const a = c1((t - a0) / 0.14) * c1((a1 - t) / 0.12); if (a) { put(x, mn, 52, H * 0.822, { w: 700, a, out: '#07060bd8', lw: 10 }); put(x, e, 36, H * 0.866, { w: 600, a: a * 0.95, c: '#dfe3ee', out: '#07060bd8', lw: 7 }); } }
  for (const [mn, e, a0, a1] of s.card || []) { const a = c1((t - a0) / 0.1) * c1((a1 - t) / 0.12), k = 1.07 - 0.07 * out3((t - a0) / 0.8); if (a) { put(x, mn, 210, H * 0.55, { f: BIG, w: 900, it: 1, a, k, out: INK, lw: 34 }); put(x, e, 50, H * 0.55 + 92, { w: 600, a: a * 0.95, out: INK, lw: 18 }); } }
  if (s.title) { x.save(); x.translate(142, 0); const t0 = s.title, q = out3((t - t0) / 0.2), a = c1((t - t0) / 0.08); if (a) put(x, 'ТАЛЫН ТУЛААН', 262, H * 0.5, { f: BIG, w: 900, it: 1, a, k: 1.9 - 0.9 * q, sh: '#c2332a', out: '#0f0b14', lw: 26 }); const b = c1((t - t0 - 0.8) / 0.35); put(x, 'Салхийг буцааж авчир.', 66, H * 0.5 + 116, { w: 800, a: b, out: '#0b0a16d0', lw: 12 }); put(x, 'Bring back the wind.', 40, H * 0.5 + 170, { w: 600, a: b * 0.95, out: '#0b0a16d0', lw: 9 }); x.restore(); }
  if (s.play) { const a = c1((t - s.play) / 0.3); put(x, 'ТАЛЫН ТУЛААН', 150, H * 0.46, { f: BIG, w: 900, it: 1, a, sh: '#c2332a', out: '#0f0b14', lw: 16 }); put(x, 'Хөтөч дээрээ шууд тогло', 48, H * 0.46 + 92, { w: 700, a }); put(x, 'Play it free in your browser', 33, H * 0.46 + 140, { w: 500, a: a * 0.9, c: '#dfe3ee' }); }
  const f = Math.max(s.fadeIn ? 1 - t / s.fadeIn : 0, s.fadeOut ? 1 - (s.dur - t) / s.fadeOut : 0); if (f > 0) { x.globalAlpha = c1(f); x.fillStyle = '#050409'; x.fillRect(0, 0, W, H); x.globalAlpha = 1; }
  if (s.kind === 'fight') { const a = c1(1 - t / 0.07); if (a) { x.globalAlpha = a * 0.8; x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.globalAlpha = 1; } }
};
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
  void main(){float d0=D(u),r0=K(d0);vec4 s=texture2D(tDiffuse,u);float w=1.;for(int i=1;i<40;i++){float a=float(i)*2.39996,r=sqrt(float(i)/40.);vec2 o=vec2(cos(a)/1.7778,sin(a))*r;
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
await Promise.all([`italic 900 100px ${BIG}`, `700 50px ${TXT}`, `800 50px ${TXT}`, `600 50px ${TXT}`, `500 50px ${TXT}`].map((f) => document.fonts.load(f, 'ТАЛЫН Талын Play'))).catch(() => {});
window.RIG = {
  log, shots: SHOTS, edit: EDIT, acc: 0,
  begin(id, env) {
    const s = (cur = SHOTS[id]); now = 0; mouth = env ? { t0: s.vt ?? 0.1, e: env } : null; document.documentElement.classList.toggle('show', s.kind === 'sel'); en.textContent = '';
    if (s.kind !== 'str' && s.kind !== 'black') { V.burst.material.uniforms.a.value = 0; V.dim.material.opacity = 0; V.shake = 0; }
    grading(s.grade || { sat: 1.03, con: 1.03, edge: 0.16 }); V.bloom.strength = s.bloom ?? 0.14;
    if (s.kind === 'cine') { if (G.screen === 'select') T.title(); const cuts = s.cuts(); T.play([{ dur: s.dur, cuts }, { dur: 9, cuts }], () => {}); V.speaker = env ? { who: s.who || 'suren', side: s.side ?? 0 } : null; }
    if (s.kind === 'sel') { Object.assign(G, { mode: 'arcade', p: [s.from, null], turn: 0, S: null }); T.sel.end = () => {}; T.select(); const R0 = V.r.render; V.r.render = () => {}; for (let i = 0; i < 40; i++) V.own(1 / 30); V.r.render = R0; V.own(1 / 30); T.setPick(s.id); s.done = 0; en.textContent = ''; }
    if (s.kind === 'fight') this.fight(s);
    log.length = 0; return s.dur;
  },
  I: { near(g) { const [p, o] = T.F.p; p.x = o.x - (p.c.w + o.c.w + g); }, go(m) { const p = T.F.p[0]; p.set('idle'); p.stop = 0; p.meter = 300; T.F.start(p, m); }, foe(m) { const p = T.F.p[1]; p.set('idle'); p.stop = 0; p.meter = 300; T.F.start(p, m); } },
  fight(s) { G.mode = 'two'; G.demo = 0; G.S = null; G.p = [s.me, s.op]; G.stage = s.stage; T.fight(); const F = T.F; F.clock = 62 * 60; F.phase = 'fight'; F.pt = 0; T.inp.read = () => ({}); for (const p of F.p) { p.hp = p.hp0; p.st = 4; } V.stage.at({ stage: s.stage, time: s.time }); V.stage.falcon?.removeFromParent(); const [p, o] = F.p, g = p.c.w + o.c.w + s.gap; p.x = -g / 2; o.x = g / 2; p.face = 1; o.face = -1; this.acc = 0; this.m = undefined; this.done = 0; for (let i = 0; i < 6; i++) this.step(1 / 60, 1); now = 0; this.done = 0; },
  step(dt, pre) { const s = cur; if (!pre) while (this.done < s.ev.length && now >= s.ev[this.done][0]) s.ev[this.done++][1](this.I); this.acc += dt * 60 * T.out.rate(dt) * V.brute.rate(dt); while (this.acc >= 1 && G.screen === 'hud') { this.acc--; T.tick(); } const st = V.brute.still; if (!st || V.brute.frozen) V.camera(dt); V.stage.update(st ? 0 : dt, V.camT.x); const [a, b] = T.F.p, m = (a.x + b.x) / 2; this.m = this.m === undefined ? m : this.m + (m - this.m) * 0.2; const [P, Q, fov, roll] = s.cam(now, this.m), k = V.shake * V.amp * 1.2, y = Math.max(0, Math.max(a.y, b.y) - 0.3) * 0.5; V.setLens(fov, 0); V.cam.position.set(P[0] + (Math.random() - 0.5) * k, P[1] + y * 0.5 + (Math.random() - 0.5) * k, P[2]); V.cam.lookAt(Q[0], Q[1] + y, Q[2]); V.cam.rotateZ((roll * Math.PI) / 180); },
  sub() {
    const dt = 1 / 60; now += dt; const s = cur;
    if (s.kind === 'cine') { const c = T.cut; c.v = null; c.t = Math.min(now, s.dur * 0.9999); T.cine.tick(dt, Math.min(0.9999, now / s.dur)); if (s.wind && T.cine.s) T.cine.s.wind = 0.05 + 0.85 * io((now - 0.1) / 0.9); V.speaker = mouth ? { who: s.who || 'suren', side: s.side ?? 0 } : null; V.idleActors(dt); V.camera(dt); V.stage.update(dt, 0); T.cine.s?.main.late?.(T.cine.s, V); }
    if (s.kind === 'fight') this.step(dt);
    if (s.kind === 'sel' && !s.done && now >= s.lock) { s.done = 1; T.sel.lock(); }
    if (s.kind === 'sel') this.say();
  },
  say() { const s = cur, q = document.querySelector('#select .f-ln, .f-ln'), on = now > s.lock + 0.12; document.querySelectorAll('.f-ln').forEach((e) => { e.style.transform = 'translateY(-40px)'; if (on) e.textContent = s.mn || ''; }); en.textContent = on && s.en ? s.en : ''; if (q && on) { const b = q.getBoundingClientRect(); en.style.top = b.bottom + 6 + 'px'; en.style.left = b.left + 'px'; en.style.bottom = 'auto'; } },
  sel() { V.own(1 / 30); this.say(); },
  draw(q = 0.95) { this.c2 ??= Object.assign(document.createElement('canvas'), { width: W, height: H }); const x = this.c2.getContext('2d', { alpha: false }); if (cur.kind === 'str') strings(x, cur, now); else if (cur.kind === 'black') { x.fillStyle = '#050409'; x.fillRect(0, 0, W, H); } else { const f = cur.dof; if ((lens.enabled = !!f)) (lens.uniforms.q.value.set(f.at, f.k ?? 1, f.max ?? 0.018, f.free ?? 0.06), depth()); V.comp.render(1 / 30); x.drawImage(V.r.domElement, 0, 0, W, H); } words(x, now); return this.c2.toDataURL('image/jpeg', q); },
};
