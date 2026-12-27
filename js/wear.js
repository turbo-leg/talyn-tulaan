// What a fight does to clothes and armour: dirt, torn edges, and pieces that break away, fly off and lie in the grass until the round is over.
// Only actors in a fight get this. It changes nothing for anybody else who wears the same model, and nothing in the fight itself.
import * as THREE from 'three';
import { inkMaterial } from './toon.js';
import { PIECES as ERKHEM } from './erkhem.js';
import { PIECES as ZAIRAN } from './zairan.js';
const V = () => new THREE.Vector3(),
  R = Math.random;
/** Pieces of a model, found by material and by where they sit in the pose the model was made in (metres, x is its left).
 *  [at which stage of wear, what it is made of, [[material, test of (x, y, z, triangles)], ...]] */
const PIECES = {
  khuder: [
    [1, 'cloth', [['rope', (x, y, z, n) => n === 400]]],
    [2, 'cloth', [['rope', (x, y, z, n) => n === 300]]],
  ],
  nomin: [
    [
      1,
      'cloth',
      [
        ['red', (x, y) => y > 1.7],
        ['gold', (x, y) => y > 1.8],
      ],
    ],
    [1, 'cloth', [['sash', (x, y, z, n) => n === 84 && x < 0.08]]],
    [2, 'plate', [['gold', (x, y) => x > 0.3 && y < 1.3]]],
    [2, 'cloth', [['sash', (x, y, z, n) => n === 84 && x > 0.08]]],
    [2, 'plate', [['leather', (x) => x > 0.3]]],
  ],
  tomor: [
    [1, 'plate', [['paul', (x) => x < 0]]],
    [1, 'plate', [['tass', (x, y, z, n) => n === 240 && x > 0]]],
    [1, 'cloth', [['red', (x, y, z, n) => n === 116 && x > 0]]],
    [2, 'plate', [['paul', (x) => x > 0]]],
    [2, 'plate', [['tass', (x, y, z, n) => n === 240 && x < 0]]],
    [2, 'cloth', [['red', (x, y) => y > 1.8]]],
    [2, 'plate', [['gold', (x, y, z, n) => n === 900]]],
  ],
  tselmeg: [
    [
      1,
      'plate',
      [
        ['bronze', (x, y) => x > 0.05 && y > 1.7],
        ['r3', (x, y) => x > 0.1 && y > 1.55],
      ],
    ],
    [
      1,
      'cloth',
      [
        ['owl', (x) => x < -0.05],
        ['bone', (x, y) => x < -0.05 && x > -0.3 && y > 1.6],
        ['teal', (x, y) => x < -0.045 && y > 1.6],
      ],
    ],
    [1, 'cloth', [['r0', (x, y, z) => y < 1 && z > 0.1 && x > 0 && x < 0.2]]],
    [
      2,
      'plate',
      [
        ['bronze', (x, y) => x < -0.05 && y > 1.7],
        ['r3', (x, y) => x < -0.1 && y > 1.55],
      ],
    ],
    [2, 'plate', [['bronze', (x, y) => y < 1.45 && x > 0.03]]],
    [2, 'cloth', [['r1', (x, y, z) => y < 1 && z > 0.1 && x > 0]]],
    [2, 'cloth', [['r4', (x, y) => y < 1 && x < -0.1 && x > -0.3]]],
  ],
  salkhi: [
    [1, 'cloth', [['khadag', (x, y, z, n) => n === 76]]],
    [1, 'cloth', [['red', (x, y, z) => z < -0.4]]],
    [1, 'cloth', [['red', (x, y, z, n) => n === 48]]],
    [2, 'cloth', [['khadag', (x, y, z, n) => n === 216]]],
    [
      2,
      'plate',
      [
        ['leather', () => true],
        ['pad', () => true],
        ['gold', (x, y, z) => z < 0.5],
      ],
    ],
  ],
  suren: [
    [1, 'cloth', [['band', (x, y, z, n) => n === 68 && x > 0]]], // one end of the headband
    [1, 'cloth', [['band', (x, y, z, n) => n === 350 && x < 0]]], // the white edge of the vest, at the shoulder
    [1, 'cloth', [['band', (x, y, z, n) => n === 84 && y > 1.3 && y < 1.45]]], // a binding of the braid
    [
      1,
      'plate',
      [
        ['pouch', () => true],
        ['silver', (x) => x > 0],
      ],
    ],
    [2, 'cloth', [['band', (x, y, z, n) => n === 68 && x < 0]]],
    [2, 'cloth', [['band', (x, y, z, n) => n === 304 && x > 0]]], // and the edge down the front
    [2, 'cloth', [['band', (x, y, z, n) => n === 84 && y > 1.45 && y < 1.55]]],
    [2, 'cloth', [['band', (x, y, z, n) => (n === 84 && y < 1.3) || n === 60]]], // the last bindings and the tassel
  ],
  erkhem: ERKHEM,
  zairan: ZAIRAN,
  mangas: [
    [
      1,
      'plate',
      [
        ['horn', (x, y) => x > 0.35 && y > 1.8],
        ['gold', (x, y) => x > 0.35 && y > 1.8],
      ],
    ],
    [1, 'plate', [['horn', (x, y, z, n) => n === 450 && x > 0.05 && x < 0.15]]],
    [1, 'plate', [['horn', (x, y, z, n) => n === 450 && x < -0.15]]],
    [
      2,
      'plate',
      [
        ['horn', (x, y, z, n) => n === 360 && x < -0.05 && x > -0.2 && y > 1.95],
        ['gold', (x, y) => x < -0.05 && x > -0.2 && y > 1.9],
      ],
    ],
    [2, 'plate', [['horn', (x, y, z, n) => n === 450 && x > 0.15]]],
    [2, 'plate', [['gold', (x, y) => x > 0.6 && y > 1.1]]],
  ],
};
/** edges that fray: material: [1 along the arms or 2 toward the ground, where it starts, over how far, how deep] */
const TEAR = {
  khuder: { sleeve: [1, 0.3, 0.4, 0.62] },
  nomin: { sleeve: [1, 0.36, 0.22, 0.62], skirt: [2, 0.86, 0.29, 0.7] },
  tomor: { dark: [1, 0.44, 0.21, 0.45], under: [2, 0.84, 0.25, 0.8] },
  tselmeg: { sleeve: [1, 0.38, 0.26, 0.7], skirt: [2, 0.76, 0.34, 0.7] },
  salkhi: { pad: [1, 0.12, 0.17, 0.7] },
  suren: { sleeve: [1, 0.4, 0.22, 0.55], skirt: [2, 0.6, 0.27, 0.6], panel: [2, 0.88, 0.2, 0.5], lapK: [2, 0.74, 0.27, 0.6] },
  erkhem: { bansal: [2, 0.62, 0.17, 0.7] },
  zairan: { sleeve: [1, 0.4, 0.24, 0.75], skirt: [2, 0.7, 0.4, 0.8] },
  mangas: { cloth: [2, 0.8, 0.26, 0.55] },
};
/** what the small scraps look like: colours of cloth, colours of plates */
export const RAGS = {
  shalav: [['#c98a2e', '#2f5f7a', '#5b3b26'], []],
  khuder: [['#c8323a', '#2c56a8', '#ead9a8'], ['#e0a83c']],
  nomin: [
    ['#1f8fb4', '#e8861f', '#f1e8da'],
    ['#e8b64c', '#6b3a20'],
  ],
  tomor: [
    ['#a3222a', '#262c34'],
    ['#8c99a6', '#d9a441', '#5b6570'],
  ],
  tselmeg: [
    ['#d8342c', '#f2c230', '#2b7fd4', '#2ba35a', '#4a2f86'],
    ['#c98f3f', '#efe4c8'],
  ],
  salkhi: [
    ['#2f86d8', '#c4262e'],
    ['#5a2c17', '#e0a83c'],
  ],
  suren: [
    ['#5b4c42', '#352d2e', '#ece4d4'],
    ['#7a4c2e', '#ece4d4'],
  ],
  mangas: [
    ['#6b3420', '#3a2230'],
    ['#bda674', '#b9812e', '#4a3040'],
  ],
  erkhem: [
    ['#c8262f', '#2f6fd0', '#f0b429', '#2c9a58', '#eee6d6'],
    ['#dba63c', '#1d3468'],
  ],
  zairan: [
    ['#1f1a21', '#6e1a24', '#5d5751', '#14131a'],
    ['#6d7079', '#4c4a4c'],
  ],
  dolgor: [[], []],
};
export const AT = [0.6, 0.3]; // the share of health at which something gives

const cache = {};
/** which triangles belong to which piece. Worked out once per model */
function study(id, scene) {
  if (cache[id]) return cache[id];
  const out = [],
    want = {};
  (PIECES[id] || []).forEach(([, , sel], i) => sel.forEach(([m, f]) => (want[m] ??= []).push([i, f])));
  scene.traverse((o) => {
    const w = o.isSkinnedMesh && want[o.material.name];
    if (!w) return;
    const g = o.geometry,
      P = g.attributes.position,
      I = g.index.array,
      up = new Int32Array(P.count).map((_, i) => i),
      seen = new Map(),
      root = (x) => {
        while (up[x] !== x) x = up[x] = up[up[x]];
        return x;
      };
    for (let i = 0; i < P.count; i++) {
      const k = Math.round(P.getX(i) * 2000) * 4e8 + Math.round(P.getY(i) * 2000) * 2e4 + Math.round(P.getZ(i) * 2000);
      if (seen.has(k)) up[root(i)] = root(seen.get(k));
      else seen.set(k, i);
    }
    for (let i = 0; i < I.length; i += 3) {
      up[root(I[i])] = root(I[i + 1]);
      up[root(I[i + 1])] = root(I[i + 2]);
    }
    const parts = new Map();
    for (let i = 0; i < I.length; i += 3) {
      const r = root(I[i]);
      let q = parts.get(r);
      if (!q) parts.set(r, (q = { ix: [], lo: [9, 9, 9], hi: [-9, -9, -9], v: I[i] }));
      for (let j = 0; j < 3; j++) {
        const v = I[i + j];
        q.ix.push(v);
        for (let k = 0; k < 3; k++) {
          const x = P.getComponent(v, k);
          if (x < q.lo[k]) q.lo[k] = x;
          if (x > q.hi[k]) q.hi[k] = x;
        }
      }
    }
    const of = {};
    for (const q of parts.values()) {
      const c = q.lo.map((x, k) => (x + q.hi[k]) / 2),
        hit = w.find(([, f]) => f(...c, q.ix.length / 3));
      if (!hit) continue;
      const p = (of[hit[0]] ??= { ix: [], lo: [9, 9, 9], hi: [-9, -9, -9], bone: g.attributes.skinIndex.getX(q.v) });
      p.ix.push(...q.ix);
      p.lo = p.lo.map((x, k) => Math.min(x, q.lo[k]));
      p.hi = p.hi.map((x, k) => Math.max(x, q.hi[k]));
    }
    if (Object.keys(of).length) out.push({ geo: g, mat: o.material, name: o.material.name, of });
  });
  return (cache[id] = out);
}
/** the same vertices with triangles of its own; freed without touching the ones that share them */
function share(g, index) {
  const n = new THREE.BufferGeometry();
  for (const k in g.attributes) n.setAttribute(k, g.attributes[k]);
  n.setIndex(new THREE.BufferAttribute(index, 1));
  return n;
}
function free(g) {
  for (const k of Object.keys(g.attributes)) g.deleteAttribute(k);
  g.dispose();
}
const _m = new THREE.Matrix4(),
  _t = new THREE.Matrix4(),
  _q = new THREE.Quaternion(),
  _v = V(),
  _s = V();

export class Wear {
  constructor(a) {
    this.a = a;
    this.level = 0;
    this.dirt = 0;
    this.made = PIECES[a.id] || [];
    const S = study(a.id, a.view.assets[a.id].scene),
      Sk = a.look.skeleton;
    this.meshes = [];
    this.fly = this.made.map(([lv, kind]) => ({
      lv,
      kind,
      parts: [],
      on: 0,
      p: V(),
      v: V(),
      q: new THREE.Quaternion(),
      w: V(),
      s: V(),
      c: V(),
      rest: 0,
      low: 0.05,
    }));
    for (const { geo, mat, of } of S) {
      const own = share(geo, geo.index.array.slice()),
        src = geo.index.array;
      const drop = new Map();
      for (const i in of) for (const v of of[i].ix) drop.set(v, +i);
      a.model.traverse((o) => o.isSkinnedMesh && o.geometry === geo && (o.geometry = own));
      this.meshes.push({ own, src, drop });
      for (const i in of) {
        const f = this.fly[i],
          q = of[i],
          m = new THREE.Mesh(
            share(geo, new Uint32Array(q.ix)),
            new THREE.MeshLambertMaterial({
              color: a.look.materials.find((x) => x.name === mat.name)?.color ?? mat.color,
              map: mat.map,
              side: THREE.DoubleSide,
            }),
          );
        m.matrixAutoUpdate = false;
        m.frustumCulled = false;
        m.visible = false;
        a.view.scene.add(m);
        if (!f.parts.length) {
          f.bone = q.bone;
          f.lo = [...q.lo];
          f.hi = [...q.hi];
        }
        f.lo = f.lo.map((x, k) => Math.min(x, q.lo[k]));
        f.hi = f.hi.map((x, k) => Math.max(x, q.hi[k]));
        f.parts.push(m);
      }
    }
    this.sk = Sk;
    this.warm = 40; // drawn once out of sight, so that nothing has to be built when they really fly
    for (const f of this.fly) for (const m of f.parts) (m.matrix.makeTranslation(0, -60, 0), (m.matrixWorldNeedsUpdate = m.visible = true));
    for (const f of this.fly)
      if (f.parts.length) {
        f.c.set((f.lo[0] + f.hi[0]) / 2, (f.lo[1] + f.hi[1]) / 2, (f.lo[2] + f.hi[2]) / 2);
        const d = f.lo.map((x, k) => f.hi[k] - x).sort((x, y) => x - y);
        f.low = Math.max(0.02, d[0] * 0.5);
        f.flat = f.lo.map((x, k) => f.hi[k] - x).indexOf(d[0]); // it comes to rest on its flat side
      }
    // cloth that can fray, and its outline with it
    this.inks = [];
    for (const m of a.look.materials) {
      const t = TEAR[a.id]?.[m.name];
      if (!t) continue;
      m.userData.tear.value.set(...t);
      const ink = inkMaterial(
        a.look.ink.userData.w.value,
        '#160c12',
        { wear: a.look.wear, dirtC: a.look.dirtC, tear: m.userData.tear },
        a.look.tuck,
        m.userData.legs,
      );
      this.inks.push(ink);
      const geos = new Set();
      a.model.traverse((o) => o.isSkinnedMesh && o.material === m && geos.add(o.geometry));
      a.model.traverse((o) => o.userData.ink && geos.has(o.geometry) && (o.material = ink));
    }
  }
  /** everything whole and clean again */
  mend() {
    if (!this.level && !this.dirt) return;
    this.level = this.dirt = 0;
    for (const f of this.fly) {
      f.on = 0;
      for (const m of f.parts) m.visible = false;
    }
    this.cut();
    this.show();
  }
  show() {
    this.a.look.wear.value.set(this.dirt, this.level ? (this.level > 1 ? 1 : 0.5) : 0);
  }
  soil(k, max = 0.8) {
    this.dirt = Math.max(this.dirt, Math.min(max, this.dirt + k));
    this.show();
  }
  /** leaves the triangles out that have broken away */
  cut() {
    for (const { own, src, drop } of this.meshes) {
      const I = own.index.array;
      let n = 0;
      for (let i = 0; i < src.length; i += 3) {
        const p = drop.get(src[i]);
        if (p !== undefined && this.fly[p].on) continue;
        I[n++] = src[i];
        I[n++] = src[i + 1];
        I[n++] = src[i + 2];
      }
      own.setDrawRange(0, n);
      own.index.needsUpdate = true;
    }
  }
  /** goes to a stage of wear: the pieces of it come off where they are now and fly the way the blow went. Returns how many */
  rip(level, dir, hard = 1) {
    if (level <= this.level) return 0;
    let n = 0;
    for (const f of this.fly) {
      if (f.on || f.lv > level || !f.parts.length) continue;
      f.on = 1;
      f.rest = 0;
      n++;
      const b = this.sk.bones[f.bone];
      _m.multiplyMatrices(b.matrixWorld, this.sk.boneInverses[f.bone]);
      f.p.copy(f.c).applyMatrix4(_m);
      _m.decompose(_v, f.q, f.s);
      f.v.set(dir * (0.02 + R() * 0.05) * hard, 0.05 + R() * 0.055 * hard, 0.004 + R() * 0.03);
      f.w.set((R() - 0.5) * 0.5, (R() - 0.5) * 0.4, (R() - 0.5) * 0.6);
      if (f.kind === 'cloth') f.w.multiplyScalar(0.4);
      for (const m of f.parts) m.visible = true;
    }
    this.level = level;
    this.dirt = Math.max(this.dirt, level > 1 ? 0.55 : 0.28);
    this.show();
    if (n) this.cut();
    return n;
  }
  /** seen once, out of sight: now they wait until they are needed */
  cool() {
    this.warm = 0;
    for (const f of this.fly) if (!f.on) for (const m of f.parts) m.visible = false;
  }
  /** once for every step of the fight */
  step(wall, floor) {
    if (this.warm && !--this.warm) this.cool();
    for (const f of this.fly) {
      if (!f.on || f.rest) continue;
      const soft = f.kind === 'cloth';
      f.v.y -= soft && f.v.y < 0 ? 0.0016 : 0.0052;
      if (soft) f.v.multiplyScalar(0.965);
      f.p.add(f.v);
      if (Math.abs(f.p.x) > wall + 0.9) f.v.x *= -0.4;
      const low = floor + f.low;
      if (f.p.y < low) {
        f.p.y = low;
        if (Math.abs(f.v.y) < 0.02 || soft) {
          f.rest = 1;
          this.lay(f);
        } else {
          f.v.y *= -0.38;
          f.v.x *= 0.6;
          f.v.z *= 0.6;
          f.w.multiplyScalar(0.6);
        }
      }
      if (!f.rest) {
        const l = f.w.length();
        if (l > 1e-4) f.q.premultiply(_q.setFromAxisAngle(_v.copy(f.w).divideScalar(l), l));
      }
      _m.compose(f.p, f.q, f.s).multiply(_t.makeTranslation(-f.c.x, -f.c.y, -f.c.z));
      for (const m of f.parts) {
        m.matrix.copy(_m);
        m.matrixWorldNeedsUpdate = true;
      }
    }
  }
  /** flat side down */
  lay(f) {
    _v.set(f.flat === 0 ? 1 : 0, f.flat === 1 ? 1 : 0, f.flat === 2 ? 1 : 0).applyQuaternion(f.q);
    if (_v.y < 0) _v.negate();
    f.q.premultiply(_q.setFromUnitVectors(_v, _s.set(0, 1, 0)));
  }
  dispose() {
    for (const { own } of this.meshes) free(own);
    for (const f of this.fly)
      for (const m of f.parts) {
        m.removeFromParent();
        free(m.geometry);
        m.material.dispose();
      }
    this.inks.forEach((m) => m.dispose());
  }
}
/** reading the models takes a moment, so it happens while the game loads */
export const prepare = (assets) => Object.keys(PIECES).forEach((id) => assets[id] && study(id, assets[id].scene));
