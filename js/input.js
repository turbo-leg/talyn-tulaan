// Keyboard, gamepad and touch, merged into one input object per player.
const K1 = {
  KeyW: 'u',
  KeyS: 'd',
  KeyA: 'l',
  KeyD: 'r',
  KeyU: 'lp',
  KeyI: 'hp',
  KeyJ: 'lk',
  KeyK: 'hk',
  KeyL: 'sp',
  KeyO: 'su',
  KeyP: 'th',
  KeyH: 'wi',
  KeyY: 'wi',
  Space: 'dash',
};
const AR = { ArrowUp: 'u', ArrowDown: 'd', ArrowLeft: 'l', ArrowRight: 'r' };
const K2 = {
  ...AR,
  Numpad4: 'lp',
  Numpad5: 'hp',
  Numpad1: 'lk',
  Numpad2: 'hk',
  Numpad3: 'sp',
  Numpad6: 'su',
  Numpad0: 'th',
  NumpadDecimal: 'dash',
  Numpad7: 'wi',
  NumpadAdd: 'wi',
};
const PAD = {
  2: 'lp',
  3: 'hp',
  0: 'lk',
  1: 'hk',
  5: 'sp',
  7: 'su',
  4: 'th',
  6: 'dash',
  10: 'wi',
  11: 'wi',
  12: 'u',
  13: 'd',
  14: 'l',
  15: 'r',
};
export class Input {
  constructor() {
    this.k = new Set();
    this.tp = {};
    this.two = false;
    this.nav = [];
    this.pp = {};
    this.active = false;
    addEventListener('keydown', (e) => {
      if (e.repeat && this.active) {
        e.preventDefault();
        return;
      }
      if (this.active && (K1[e.code] || K2[e.code])) e.preventDefault();
      this.k.add(e.code);
    });
    addEventListener('keyup', (e) => this.k.delete(e.code));
    addEventListener('blur', () => this.k.clear());
  }
  read(i) {
    const s = {},
      set = (map) => {
        for (const c in map) if (this.k.has(c)) s[map[c]] = 1;
      };
    if (i === 0) {
      set(K1);
      if (!this.two) set(AR);
      Object.assign(s, this.tp);
    } else set(K2);
    const pads = [...(navigator.getGamepads?.() || [])].filter(Boolean),
      p = pads[this.two && pads.length === 1 ? 1 - i : i];
    if (p) {
      p.buttons.forEach((b, n) => {
        if (b.pressed && PAD[n]) s[PAD[n]] = 1;
      });
      if (p.axes[0] < -0.45) s.l = 1;
      if (p.axes[0] > 0.45) s.r = 1;
      if (p.axes[1] < -0.55) s.u = 1;
      if (p.axes[1] > 0.5) s.d = 1;
    }
    return {
      x: (s.r ? 1 : 0) - (s.l ? 1 : 0),
      y: (s.u ? 1 : 0) - (s.d ? 1 : 0),
      lp: s.lp,
      hp: s.hp,
      lk: s.lk,
      hk: s.hk,
      sp: s.sp,
      su: s.su,
      th: s.th,
      wi: s.wi,
      dash: s.dash,
    };
  }
  pads(cb) {
    // menu navigation from a gamepad
    for (const p of navigator.getGamepads?.() || []) {
      if (!p) continue;
      const now = {
          up: p.buttons[12]?.pressed || p.axes[1] < -0.6,
          down: p.buttons[13]?.pressed || p.axes[1] > 0.6,
          left: p.buttons[14]?.pressed || p.axes[0] < -0.6,
          right: p.buttons[15]?.pressed || p.axes[0] > 0.6,
          ok: p.buttons[0]?.pressed,
          back: p.buttons[1]?.pressed,
          start: p.buttons[9]?.pressed,
        },
        was = this.pp[p.index] || {};
      for (const k in now) if (now[k] && !was[k]) cb(k, p.index);
      this.pp[p.index] = now;
    }
  }
  touch(root) {
    const pad = root.querySelector('.stick'),
      nub = pad.firstElementChild,
      T = this.tp;
    let id = null;
    const mv = (e) => {
        const r = pad.getBoundingClientRect(),
          x = ((e.clientX - r.left) / r.width) * 2 - 1,
          y = ((e.clientY - r.top) / r.height) * 2 - 1,
          d = Math.hypot(x, y);
        T.l = x < -0.3 ? 1 : 0;
        T.r = x > 0.3 ? 1 : 0;
        T.u = y < -0.45 ? 1 : 0;
        T.d = y > 0.42 ? 1 : 0;
        const k = d > 0.7 ? 0.7 / d : 1;
        nub.style.transform = `translate(${x * k * 50}%,${y * k * 50}%)`;
      },
      end = () => {
        id = null;
        T.l = T.r = T.u = T.d = 0;
        nub.style.transform = '';
      };
    pad.addEventListener('pointerdown', (e) => {
      id = e.pointerId;
      pad.setPointerCapture(id);
      mv(e);
    });
    pad.addEventListener('pointermove', (e) => {
      if (e.pointerId === id) mv(e);
    });
    pad.addEventListener('pointerup', end);
    pad.addEventListener('pointercancel', end);
    root.querySelectorAll('[data-b]').forEach((b) => {
      const n = b.dataset.b,
        off = () => {
          T[n] = 0;
          b.classList.remove('on');
        };
      b.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        b.setPointerCapture(e.pointerId);
        T[n] = 1;
        b.classList.add('on');
      });
      b.addEventListener('pointerup', off);
      b.addEventListener('pointercancel', off);
    });
  }
}
