// Tselmeg's animals. Something answers her drum, but it is not quite what she called: it comes out of the wrong side of the dark,
// looks back at her instead of ahead, has a head or a leg too many or one too few, and does not leave when it is told to.
// The one that can hurt is always bright and always where the fight says it is. Whatever has done its work goes dark and stands further back.
import * as THREE from 'three';
const N = 6,
  VS = `uniform float t,yaw,run,miss,grow,nod;uniform vec4 only;varying vec3 n,e,o;varying float y0,cut;
vec3 turn(vec3 p,float a,float b){float c=cos(a),s=sin(a);p.xz=mat2(c,-s,s,c)*p.xz;c=cos(b);s=sin(b);p.yz=mat2(c,s,-s,c)*p.yz;return p;}
void main(){vec3 p=position,N=normal;y0=p.y;o=p;float h=smoothstep(.46,.64,p.z)*smoothstep(.60,.72,p.y),l=smoothstep(.50,.26,p.y)*(1.-smoothstep(-.80,-.95,p.z)*step(.5,p.y)),f=step(0.,p.z),s=sign(p.x);
cut=only.x>.5?max(h*step(.5,only.x)*step(only.x,1.5),l*step(1.5,only.x)):1.;
vec3 j=vec3(0.,.80,.50),k=vec3(p.x,.46,f>.5?.48:-.42);
float g=sin(t+f*2.6+s*.7+only.y)*run;float gone=step(.5,miss)*step(abs(miss-1.-(f*2.+step(0.,s))),.1)*smoothstep(.44,.34,p.y);
p=mix(p,k+vec3(0.,-.06,0.),gone);
vec3 q=p-k;float a=g*l*.75;q.yz=mat2(cos(a),sin(a),-sin(a),cos(a))*q.yz;p=mix(p,k+q,l);
q=turn(p-j,yaw*h+only.z*h,nod*h);q.y+=h*.17*smoothstep(.6,2.2,abs(yaw+only.z));p=mix(p,j+q,h);N=normalize(mix(N,turn(N,yaw,nod),h));
p.y*=grow;p.x+=only.w*l;
vec4 m=modelViewMatrix*vec4(p,1.);n=normalize(normalMatrix*N);e=normalize(-m.xyz);gl_Position=projectionMatrix*m;}`,
  FS = `uniform vec3 c;uniform float dark,a,t;varying vec3 n,e,o;varying float y0,cut;
void main(){if(cut<.5)discard;float fr=1.-abs(dot(normalize(n),normalize(e)));
vec3 g=c*(.34+1.7*fr*fr);vec3 d=mix(vec3(.006,.006,.02),c*.6,smoothstep(.70,1.,fr));
float eye=smoothstep(.034,.014,length(vec2(o.y-.93,(o.z-.82)*.7)))*step(.015,abs(o.x));
gl_FragColor=vec4(mix(g,d,dark)+eye*vec3(1.,1.15,1.3)*1.1,a*mix(.5+.5*fr,.86,dark)*smoothstep(-.02,.16+.1*dark,y0));
#include <colorspace_fragment>
}`;
/** the parts of the animal that a second copy may show */
function part(g, test) {
  const P = g.attributes.position,
    I = g.index.array,
    ix = [];
  for (let i = 0; i < I.length; i += 3) if (test(P.getY(I[i]), P.getZ(I[i]))) ix.push(I[i], I[i + 1], I[i + 2]);
  const n = new THREE.BufferGeometry();
  n.setAttribute('position', P);
  n.setAttribute('normal', g.attributes.normal);
  n.setIndex(ix);
  return n;
}
export class Wraiths {
  constructor(view) {
    this.view = view;
    let geo;
    view.props.wolf.traverse((o) => o.isMesh && (geo ??= o.geometry));
    const heads = part(geo, (y, z) => y > 0.55 && z > 0.42),
      legs = part(geo, (y, z) => y < 0.52 && z > -0.8);
    this.L = Array.from({ length: N }, () => {
      const g = new THREE.Group(),
        make = (geometry) => {
          const u = {
              t: { value: 0 },
              yaw: { value: 0 },
              nod: { value: 0 },
              run: { value: 1 },
              miss: { value: 0 },
              grow: { value: 1 },
              only: { value: new THREE.Vector4() },
              c: { value: new THREE.Color() },
              dark: { value: 0 },
              a: { value: 1 },
            },
            m = new THREE.Mesh(geometry, null);
          m.material = new THREE.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: FS, transparent: true, depthWrite: true });
          m.rotation.y = Math.PI / 2;
          m.frustumCulled = false;
          g.add(m);
          return m;
        };
      const w = { g, body: make(geo), more: make(heads), heads, legs, on: 0, q: null };
      g.visible = false;
      view.scene.add(g);
      return w;
    });
    this.n = 0;
  }
  /** kind of wrong: 0 a second head, 1 a leg missing, 2 more legs than it should have */
  add(o) {
    const w = this.L.find((q) => !q.on) || this.L.find((q) => q.stay) || this.L[0],
      kind = (this.n = (this.n + 1) % 3);
    w.on = 1;
    w.t = 0;
    w.q = o.q || null;
    w.x = o.x;
    w.y = o.y ?? 0;
    w.z = o.z || 0;
    w.vx = o.vx || 0;
    w.life = o.life || 60;
    w.stay = o.stay || 0; // standing: it is only being looked at
    w.home = o.home; // where she is: a function that gives her x
    w.kind = kind;
    w.a = o.a ?? 1;
    w.seed = Math.random() * 100;
    w.yaw = 0;
    w.face = o.face || Math.sign(w.vx) || 1;
    w.from = o.from ?? 0; // how far off the line it comes out of the dark
    w.s = o.s || 0.95;
    w.dark = o.dark || 0;
    w.look = o.look; // where it looks: 1 at her, 2 at us
    for (const m of [w.body, w.more]) m.material.uniforms.c.value.set(o.color || '#8fdcff');
    w.more.geometry = kind === 2 ? w.legs : w.heads;
    w.g.visible = true;
    this.pose(w);
    return w;
  }
  /** the fight is finished with this one. It does not go: it stops, goes dark, steps back and looks at her */
  linger(w) {
    w.q = null;
    w.stay = 1;
    w.t = 0;
    w.life = 74;
    w.vx = 0;
    w.look = 1;
    w.z0 = w.z;
  }
  of(q) {
    return this.L.find((w) => w.on && w.q === q);
  }
  step() {
    for (const w of this.L) {
      if (!w.on) continue;
      w.t++;
      w.x += w.vx;
      if (!w.q && w.t >= w.life) {
        w.on = 0;
        w.g.visible = false;
        continue;
      }
      this.pose(w);
    }
  }
  pose(w) {
    const t = w.t,
      calm = this.view.calm,
      late = w.q ? Math.min(1, t / 7) : 1,
      e = 1 - (1 - late) * (1 - late);
    // it looks back at her: first in a jerk, then for good
    const back = w.home ? (Math.sign(w.home() - w.x) === w.face ? 0 : 2.75) : 0;
    let want = w.look === 1 ? back : w.look === 2 ? -1.45 : t > 13 && ((t + w.kind * 5) % 26 < 15 || calm) ? back * 0.9 : 0.12;
    w.yaw += (want - w.yaw) * (w.look ? 0.16 : 0.42);
    const u = w.body.material.uniforms,
      v = w.more.material.uniforms,
      flick = calm ? 0 : (t * 7 + ((w.seed * 13) | 0)) % 31 < 3 ? 1 : 0,
      out = w.q ? 1 : Math.min(1, (w.life - t) / (w.stay ? 5 : 12)); // gone between two blinks, not faded
    w.dark += ((w.stay ? 1 : 0) - w.dark) * 0.25;
    const run = w.stay ? Math.max(0, 1 - t * 0.12) : 1,
      dark = Math.max(w.dark, flick * 0.9),
      gait = t * 0.62 + w.seed;
    if (w.stay && w.z0 !== undefined) w.z = w.z0 + (-0.75 - w.z0) * Math.min(1, t / 18);
    for (const q of [u, v]) {
      q.t.value = gait;
      q.yaw.value = w.yaw;
      q.nod.value = w.stay ? 0.25 : 0.1 * Math.sin(gait);
      q.run.value = run;
      q.dark.value = dark;
      q.a.value = w.a * e * out;
      q.grow.value = 1 + (w.stay ? 0.16 * Math.min(1, t / 30) : flick * 0.22);
    }
    u.miss.value = w.kind === 1 ? 1 + ((w.seed | 0) % 4) : 0;
    w.more.visible = w.kind !== 1;
    if (w.kind === 0) v.only.value.set(1, 0, -1.15 - 0.35 * Math.sin(gait * 0.45), 0); // the other head never agrees with the first
    if (w.kind === 2) v.only.value.set(2, 1.9, 0, 0.1);
    // the light of it is on the line from the first moment (js/view.js); the body arrives from beside it
    w.g.position.set(w.x - w.face * (1 - e) * 0.5, w.y + (w.stay ? 0 : Math.abs(Math.sin(gait * 0.5)) * 0.1), w.z + (1 - e) * w.from);
    w.g.rotation.z = w.stay ? 0 : Math.sin(gait * 0.5) * 0.1 * w.face;
    w.g.scale.set(w.face * w.s, w.s, w.s);
  }
  clear() {
    for (const w of this.L) {
      w.on = 0;
      w.q = null;
      w.g.visible = false;
    }
  }
}
