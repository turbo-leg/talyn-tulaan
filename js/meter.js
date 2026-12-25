// The practice room, seen: a strip that shows every frame of both fighters, and the buttons that were pressed with how long they were held.
// Only looks at the fight. Pauses of a blow (when both stand still) are left out, so that a frame here is a frame that counts.
export const N = 66;
/** what a fighter is doing, and its colour */
export const LOOK = {
  start: '#35b27d',
  hit: '#e8452f',
  rest: '#3f7fd8',
  stun: '#f0b93a',
  guard: '#a583d6',
  fall: '#8f6a4a',
  move: '#7d8a99',
  free: '#2b2330',
};
export function kind(p) {
  const fd = p.move && p.fd[p.move];
  if (p.state === 'hit') return 'stun';
  if (p.state === 'guard') return 'guard';
  if (/^(launch|ground|getup|thrown)$/.test(p.state)) return 'fall';
  if (/^(grab|cine)$/.test(p.state)) return 'hit';
  if (fd && (p.state === 'attack' || p.state === 'jump'))
    return fd.s === undefined || p.f < fd.s ? 'start' : p.f < fd.s + fd.a ? 'hit' : 'rest';
  if (p.state === 'land') return 'rest';
  if (/^(jump|dash|wind)$/.test(p.state)) return 'move';
  return 'free';
}
const CW = 9,
  RH = 15,
  GAP = 4;
export class Meter {
  constructor(root) {
    root.innerHTML = '<div class="mt"></div><canvas></canvas>';
    this.root = root;
    this.head = root.firstChild;
    this.c = root.lastChild;
    this.c.width = N * CW * 2;
    this.c.height = (RH * 2 + GAP) * 2;
    this.x = this.c.getContext('2d');
    this.x.scale(2, 2);
    this.clear();
  }
  clear() {
    this.row = [[], []];
    this.i = this.idle = 0;
    this.adv = undefined;
    this.free = null;
    this.dirty = true;
  }
  step(F) {
    const [a, b] = F.p;
    if (F.freeze > 0 || (a.stop > 0 && b.stop > 0)) return;
    this.gain(F);
    const k = [kind(a), kind(b)],
      quiet = k.every((q) => q === 'free');
    if (quiet) {
      if (++this.idle > 8) return; // the last thing that happened stays to be read
    } else {
      if (this.idle > 24) {
        const v = this.adv,
          f = this.free;
        this.clear();
        this.adv = v;
        this.free = f;
      }
      this.idle = 0;
    }
    const n = this.i % N;
    k.forEach((q, i) => {
      this.row[i][n] = { k: q, inv: F.p[i].inv > 0 && q !== 'fall', n: 0 };
      const was = this.row[i][(n + N - 1) % N];
      if (was && this.i && was.k === q) ((this.row[i][n].n = was.n + 1), (was.last = 0));
      else this.row[i][n].n = 1;
      this.row[i][n].last = 1;
      for (let g = 1; g < 5; g++) this.row[i][(n + g) % N] = null;
    });
    this.i++;
    this.dirty = true;
  }
  /** after a hit or a block: how many frames sooner the player can move again. null: somebody fell, and there is no such number */
  gain(F) {
    if (F.events.some((e) => /^(hit|block)$/.test(e.type) && !e.armour)) {
      this.free = [0, 0];
      this.adv = undefined;
      this.n = 0;
    }
    if (!this.free) return;
    this.n++;
    if (F.p.some((p) => /^(launch|ground|thrown|cine|grab)$/.test(p.state) || p.crumple)) return ((this.adv = null), (this.free = null));
    F.p.forEach((p, i) => p.free && p.state !== 'guard' && (this.free[i] ||= this.n));
    if (this.free[0] && this.free[1]) ((this.adv = this.free[1] - this.free[0]), (this.free = null));
  }
  draw(words) {
    if (!this.dirty) return;
    this.dirty = false;
    const x = this.x;
    x.clearRect(0, 0, N * CW, RH * 2 + GAP);
    x.font = '700 10px sans-serif';
    x.textAlign = 'right';
    this.row.forEach((r, i) => {
      const y = i * (RH + GAP);
      for (let n = 0; n < N; n++) {
        const q = r[n];
        x.fillStyle = q ? LOOK[q.k] : '#2b233066';
        x.fillRect(n * CW, y, CW - 1.5, RH);
        if (q?.inv) {
          x.fillStyle = '#ffffff';
          x.fillRect(n * CW, y, CW - 1.5, 3);
        }
        if (q?.last && q.k !== 'free' && q.n > 1) {
          x.fillStyle = q.k === 'stun' ? '#1a1118' : '#fff';
          x.fillText(q.n, n * CW + CW - 2, y + RH - 3);
        }
      }
    });
    this.head.innerHTML = words;
  }
}

// ---------- the buttons
const ARROW = { 1: '↙', 2: '↓', 3: '↘', 4: '←', 5: '', 6: '→', 7: '↖', 8: '↑', 9: '↗' },
  B = ['lp', 'hp', 'lk', 'hk', 'sp', 'su', 'th', 'wi', 'dash'];
export class Keys {
  constructor(root) {
    this.root = root;
    this.l = [];
  }
  clear() {
    this.l = [];
    this.root.innerHTML = '';
  }
  step(i, name) {
    const d = (i.y > 0 ? 7 : i.y < 0 ? 1 : 4) + 1 + (i.x || 0),
      b = B.filter((k) => i[k]),
      id = d + b.join(),
      top = this.l[0];
    if (top?.id === id) {
      if (top.n < 99) top.n++;
      if (top.n % 5 === 0 || top.n < 5) this.root.firstChild && (this.root.firstChild.firstChild.textContent = top.n);
      return;
    }
    if (!top && d === 5 && !b.length) return;
    if (this.root.firstChild) this.root.firstChild.firstChild.textContent = top.n;
    this.l.unshift({ id, n: 1 });
    this.l.length = Math.min(this.l.length, 11);
    const e = document.createElement('div');
    e.innerHTML = `<i>1</i>${ARROW[d] ? `<kbd class="cap dir">${ARROW[d]}</kbd>` : '<kbd class="cap dir nil">·</kbd>'}${b.map((k) => `<kbd class="cap ${/^(sp|su)$/.test(k) ? 'o' : ''}">${name(k)}</kbd>`).join('')}`;
    this.root.prepend(e);
    while (this.root.children.length > 11) this.root.lastChild.remove();
  }
}
