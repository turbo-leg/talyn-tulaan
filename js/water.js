// The water of an arena: the bend of the Orkhon behind the camp, and the ice of Khuvsgul under everybody's feet.
// Both are one flat sheet a finger above the ground, lit by the sky of the hour. The story does not have them.
import * as THREE from 'three';
const NOISE = `vec2 h22(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return fract(sin(p)*43758.5453);}
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}`;
/** where the river runs, [x, z, half its width]: out of the hills on the left, round behind the camp, and back in front of it: horses and gers stand in its bend */
const RUN = [
  [-44, -20.5, 2.6],
  [-26, -18.4, 2.1],
  [-14, -15.6, 1.6],
  [-4, -14.8, 1.35],
  [5, -16.4, 1.3],
  [11.2, -16.2, 1.5],
  [14.8, -13.8, 1.5],
  [15.8, -11, 1.45],
  [13.8, -8.3, 1.3],
  [9.6, -6.9, 1.1],
  [3.4, -6.7, 1.0],
  [-3, -6.2, 0.95],
  [-9, -5.5, 1.0],
  [-16, -4.6, 1.5],
  [-27, -1, 2.4],
];
const COMMON = 'varying vec3 w;uniform vec3 a,b,c,sc,sun,fog;uniform vec2 far;uniform vec4 k;uniform float t;';
const make = (extra, body) =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      a: { value: new THREE.Color() },
      b: { value: new THREE.Color() },
      c: { value: new THREE.Color() },
      sc: { value: new THREE.Color() },
      fog: { value: new THREE.Color() },
      sun: { value: new THREE.Vector3() },
      far: { value: new THREE.Vector2() },
      k: { value: new THREE.Vector4() },
      t: { value: 0 },
    },
    vertexShader: `varying vec3 w;varying vec2 u;void main(){u=uv;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`,
    fragmentShader: `${COMMON}varying vec2 u;${extra}${NOISE}
void main(){vec3 v=normalize(w-cameraPosition);float d=distance(w,cameraPosition),up=-v.y;${body}
gl_FragColor=vec4(mix(q,fog,smoothstep(far.x,far.y,d)),o);
#include <colorspace_fragment>
}`,
  });
let river, ice, strip; // made once, kept: a second visit costs nothing
function bend() {
  const p = new THREE.CatmullRomCurve3(RUN.map(([x, z, r]) => new THREE.Vector3(x, r, z))).getPoints(90),
    pos = [],
    uv = [],
    ix = [];
  p.forEach((q, i) => {
    const g = p[Math.min(i + 1, 90)].clone().sub(p[Math.max(i - 1, 0)]),
      l = Math.hypot(g.x, g.z);
    for (const s of [-1, 1]) {
      pos.push(q.x - (g.z / l) * q.y * s, 0, q.z + (g.x / l) * q.y * s);
      uv.push(i * 0.7, s);
    }
    if (i < 90) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(ix);
  return { geo, p };
}
/** the river: a drawn bank, two bands of sky in it, light where the sun is, and ripples that go with the stream */
const RIVER = `float e=abs(u.y),n=vn(vec2(u.x*1.3-t*.4,u.y*2.6)),m=vn(vec2(u.x*1.9-t*.7,u.y*6.+3.));e+=(n-.5)*.12;
vec3 q=mix(mix(b,c,.25),mix(b,a,.62),smoothstep(.02,.26,up+(n-.5)*.12));q=mix(q,mix(q,c,.5),step(.66,m)*.6);q=mix(q,q*.72,smoothstep(.72,.78,e)*(1.-smoothstep(.86,.9,e)));
vec2 s=normalize(sun.xz),y=normalize(v.xz);q=mix(q,sc,smoothstep(.93,1.,dot(s,y))*step(.44,m)*.85);q=mix(q,vec3(1.)*max(c.r,.45)*vec3(.95,.98,1.),step(.9,e)*.55);float o=1.-smoothstep(.97,1.,e);`,
  /** the ice: plates with white edges, thin cracks in them, snow blown over it, and the sky upside down.
   *  It is thinner where they fight: their shadows lie on the ground under it */
  ICE = `vec2 p=w.xz*vec2(.34,.5)+vec2(vn(w.xz*.7),vn(w.zx*.6+7.))*.42;vec2 i=floor(p),f=fract(p);float A=9.,B=9.;vec2 id;
for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y)),r=g+h22(i+g)-f;float l=dot(r,r);if(l<A){B=A;A=l;id=i+g;}else if(l<B)B=l;}
float z=sqrt(B)-sqrt(A),wide=.012+d*.0016,line=1.-smoothstep(wide*.5,wide,z),deep=1.-smoothstep(.0,.16,z);
float s1=abs(vn(w.xz*vec2(1.1,1.7)+h22(id)*9.)-.5);float hair=(1.-smoothstep(.0,.012+d*.0012,s1))*step(.45,h21(id+3.));
float fr=pow(1.-clamp(up,0.,1.),4.);vec3 sky=mix(c,mix(b,a,.4),smoothstep(.0,.42,up));
float x=atan(v.x,-v.z)*3.2;float ray=pow(1.-abs(fract(vn(vec2(x*1.1+t*.03,3.))*3.+up*.5)-.5)*2.,3.);sky+=k.w*ray*mix(vec3(.1,.85,.62),vec3(.45,.3,.95),smoothstep(.15,.5,up))*.55;
vec2 s=normalize(sun.xz),y2=normalize(v.xz);float gl=exp((min(dot(s,y2)+(vn(w.xz*vec2(2.,.8))-.5)*.03,1.)-1.)*62.);sky=mix(sky,sc,gl*.7);
float snow=smoothstep(.56,.62,vn(w.xz*vec2(.28,.6)+4.)+.22*vn(w.xz*vec2(1.4,3.)));
vec3 pale=mix(c,vec3(1.),.4)*(.35+.65*max(b.g,.28)/.8),q=sky*(.8+.34*h21(id));q=mix(q,pale,max(line*.85,hair*.4)*(1.-smoothstep(16.,42.,d)));q=mix(q,pale*.92,snow*.62);
float o=max(max(.34+.5*fr,line*.8),max(snow*.7,max(hair*.45,gl*.6)));o=max(o,deep*.4)*smoothstep(9.,5.,w.z)*mix(.5,1.,smoothstep(1.3,3.2,abs(w.z+.4)));`;
/** lay the water of an arena, or take it away again */
export function water(S, kind) {
  S.pond?.(null);
  S.pond = null;
  S.wet = kind;
  if (!kind || !S.u.gr) return;
  let mat, geo;
  const T = S.u.gsM.geometry.attributes.ip,
    was = [];
  if (kind === 'river') {
    strip ??= bend();
    geo = strip.geo;
    mat = river ??= make('', RIVER);
    for (let i = 0; i < T.count; i++) {
      // no grass in the water: it is put far behind everybody. A blade without height would leave sparks in the light of the camera
      const x = T.getX(i),
        z = T.getY(i);
      if (strip.p.some((q) => (q.x - x) ** 2 + (q.z - z) ** 2 < (q.y + 0.15) ** 2)) (was.push([i, z]), T.setY(i, 500));
    }
    T.needsUpdate = true;
  } else {
    geo = new THREE.PlaneGeometry(200, 60).rotateX(-Math.PI / 2).translate(0, 0, -21);
    mat = ice ??= make('', ICE);
  }
  const m = new THREE.Mesh(geo, mat);
  m.userData.own = kind === 'ice'; // js/stage.js gives its shape back when it leaves the place
  m.position.y = 0.012;
  m.frustumCulled = false;
  m.renderOrder = -5; // over the ground and under everything that stands on it
  mat.uniforms.t = S.time;
  S.g.add(m);
  /** the colours of the hour; c mixes them as the rest of the place does (Stage.look). Without c it is taken away */
  S.pond = (c, A, B) => {
    if (!c) {
      m.removeFromParent();
      if (geo !== strip?.geo) geo.dispose();
      for (const [i, z] of was) T.setY(i, z);
      T.needsUpdate = true;
      return;
    }
    const U = mat.uniforms,
      y = S.u.sky;
    U.a.value.copy(y.a.value);
    U.b.value.copy(y.b.value);
    U.c.value.copy(y.c.value);
    U.sc.value.copy(y.sc.value);
    U.sun.value.copy(y.sun.value);
    U.k.value.copy(y.k.value);
    U.fog.value.copy(S.scene.fog.color);
    U.far.value.set(S.scene.fog.near, S.scene.fog.far);
    m.visible = kind === 'river' || !A.tufts; // `late` is an hour on the shore: there is grass
  };
}
