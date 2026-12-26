// Gamepads: the stick (jitter, drift, slants, flicks), opposite directions, menus that repeat, unknown pads, pictures, vibration.
import fs from 'fs';
const on = {};
let pads = [];
globalThis.addEventListener = (k, f) => (on[k] ??= []).push(f);
Object.defineProperty(globalThis, 'navigator', { value: { getGamepads: () => pads }, configurable: true });
const { eight, Stick, norm, pressedOn, restOf, okMap, IN, OUT, FLICK } = await import('../js/stick.js'),
  I = await import('../js/input.js'),
  A = await import('../js/padart.js'),
  R = await import('../js/rumble.js'),
  { Fight } = await import('../js/sim.js');
const frames = JSON.parse(fs.readFileSync(new URL('../assets/frames.json', import.meta.url)));
let bad = 0;
const check = async (name, f) => {
  let v;
  try {
    v = await f();
  } catch (e) {
    v = e.stack;
  }
  if (v !== true) bad++;
  console.log(v === true ? 'ok  ' : 'FAIL', name, v === true ? '' : JSON.stringify(v));
};
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b) || [a, b];
const XBOX = 'Xbox 360 Controller (STANDARD GAMEPAD Vendor: 045e Product: 028e)';
const pad = (axes = [0, 0], ...held) => ({
  index: 0,
  connected: true,
  id: XBOX,
  mapping: 'standard',
  axes: [...axes, 0, 0],
  buttons: Array.from({ length: 17 }, (_, n) => ({ pressed: held.includes(n), value: +held.includes(n) })),
});
const polar = (deg, r = 1) => [r * Math.cos((deg * Math.PI) / 180), -r * Math.sin((deg * Math.PI) / 180)];
let q = 11;
const rnd = () => (q = (q * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff,
  noise = (v) => (rnd() * 2 - 1) * v;
const fresh = (two = false) => {
  for (const k in on) on[k].length = 0;
  pads = [];
  I.setMap(null);
  I.look({ art: 'auto', ok: 'auto' });
  const i = new I.Input();
  i.two = two;
  i.active = true;
  return i;
};
const changes = (l) => l.filter((v, i) => i && v !== l[i - 1]).length;
/** how often the direction changes while the stick is held at one place and trembles */
const trembling = (ax, ay, v, n = 2000) => {
  let d = [0, 0];
  const l = [];
  for (let i = 0; i < n; i++) l.push((d = eight(ax + noise(v), ay + noise(v), d)).join());
  return changes(l.slice(1));
};

// ---- the stick
await check(
  'eight directions, and nothing in the middle',
  () =>
  same([0, 45, 90, 135, 180, 225, 270, 315].map((a) => eight(...polar(a)).join('')).concat(eight(0.2, 0.2).join('')), ['10', '11', '01', '-11', '-10', '-1-1', '0-1', '1-1', '00']), // prettier-ignore
);
await check('how far it has to go is the same all around', () => {
  for (let a = 0; a < 360; a += 3)
    if (eight(...polar(a, IN - 0.01)).some(Boolean) || !eight(...polar(a, IN + 0.01)).some(Boolean)) return a;
  return true;
});
await check('walking with an arc in the thumb is no jump; down and back is easy', () =>
  same(
    [eight(...polar(28))[1], eight(...polar(152))[1], eight(...polar(-22)).join(), eight(...polar(-158)).join()],
    [0, 0, '1,-1', '-1,-1'],
  ),
);
await check('a stick that trembles on the edge of the middle does not press again and again', () => {
  const l = [0, 90, 180, 270].map((a) => trembling(...polar(a, (IN + OUT) / 2 + 0.03), 0.05));
  return l.every((n) => n <= 1) || l;
});
await check('trembling at any angle: at most one change of mind', () => {
  const worst = [];
  for (let a = 0; a < 360; a += 1.5) for (const r of [0.6, 0.8, 1]) { const n = trembling(...polar(a, r), 0.04, 400); if (n > 1) worst.push([a, r, n]); } // prettier-ignore
  return worst.length === 0 || worst.slice(0, 5);
});
await check('the old rule did tremble, so the test above means something', () => {
  const old = (x, y) => [(x > 0.45 ? 1 : 0) - (x < -0.45 ? 1 : 0), (y < -0.55 ? 1 : 0) - (y > 0.5 ? 1 : 0)].join(),
    l = [];
  for (let i = 0; i < 2000; i++) l.push(old(0.45 + noise(0.04), 0));
  return changes(l) > 500 || changes(l);
});
await check('a worn stick that rests a quarter of the way out does nothing', () => {
  const i = fresh();
  for (let n = 0; n < 300; n++) {
    pads = [pad([0.18 + noise(0.04), 0.16 + noise(0.04)])];
    const r = i.read(0);
    if (r.x || r.y || r.dash) return [n, r];
  }
  return true;
});
await check('nonsense from a broken pad does nothing', () => {
  const i = fresh();
  pads = [{ ...pad(), axes: [NaN, undefined] }];
  const r = i.read(0);
  pads = [{ ...pad(), axes: [] }];
  return same([r.x, r.y, i.read(0).x], [0, 0, 0]);
});
// ---- the cross, and opposites
await check('left with right and up with down are nothing, on the cross as on the keyboard', () => {
  const i = fresh();
  pads = [pad([0, 0], 14, 15)];
  const a = i.read(0);
  pads = [pad([0, 0], 12, 13, 15)];
  const b = i.read(0);
  pads = [];
  for (const c of ['KeyA', 'KeyD', 'KeyW', 'KeyS']) on.keydown.forEach((f) => f({ code: c, preventDefault() {} }));
  const c = i.read(0);
  return same([a.x, a.y, b.x, b.y, c.x, c.y], [0, 0, 1, 0, 0, 0]);
});
await check('while the cross is held, a drifting stick cannot spoil it', () => {
  const i = fresh();
  pads = [pad([-0.9, -0.6], 13)];
  const r = i.read(0);
  return same([r.x, r.y], [0, -1]);
});
// ---- dashes
const path = (steps) => {
  const i = fresh(),
    out = [];
  for (const [n, ...a] of steps)
    for (let k = 0; k < n; k++) {
      pads = [pad([a[0] + noise(0.02), (a[1] || 0) + noise(0.02)])];
      out.push(i.read(0));
    }
  return out;
};
await check('two pushes of the stick within 0.3 s dash once, forward and back', () => {
  const n = (l) => path(l).filter((r) => r.dash).map((r) => r.x).join(); // prettier-ignore
  return same(
    [n([[5, 1], [5, 0], [20, 1]]), n([[6, -1], [9, 0.1], [20, -1]]), n([[10, 1], [12, 0], [20, 1]]), n([[4, 1], [4, 0], [4, 1], [4, 0], [4, 1]])], // prettier-ignore
    ['1', '-1', '', '1'],
  );
});
await check('walking, turning around and a quarter circle do not dash', () => {
  const n = (l) => path(l).filter((r) => r.dash).length;
  return same([n([[60, 0.7]]), n([[8, 1], [1, 0.2], [8, -1], [1, 0], [3, 0]]), n([[4, 0, 1], [3, 0.7, 0.7], [9, 1, 0]]), n([[9, 1, 0], [3, 0.7, 0.7], [9, 1, 0]])], [0, 0, 0, 0]); // prettier-ignore
});
await check('in the fight itself: a slow flick of the stick dashes, a trembling walk does not jump', async () => {
  const run = (steps) => {
    const i = fresh(),
      F = new Fight('suren', 'khuder', frames, { seed: 1 }),
      seen = [];
    F.phase = 'fight';
    for (const [n, x, y = 0] of steps)
      for (let k = 0; k < n; k++) {
        pads = [pad([x + noise(0.05), y + noise(0.05)])];
        F.step([i.read(0), {}]);
        seen.push(...F.events.filter((e) => /^(dash|jump)$/.test(e.type)).map((e) => e.type));
      }
    return seen.join();
  };
  return same([run([[7, -1], [9, 0], [14, -1]]), run([[90, -0.9, -0.42]])], ['dash', '']); // prettier-ignore
});
// ---- presses
await check('a press that begins and ends between two steps of the fight is still seen, once', () => {
  const i = fresh();
  pads = [pad()];
  i.pads(() => {}, 0);
  i.read(0);
  pads = [pad([0, 0], 2)];
  i.pads(() => {}, 7);
  pads = [pad()];
  i.pads(() => {}, 14);
  return same([!!i.read(0).lp, !!i.read(0).lp, !!i.read(0).lp], [true, false, false]);
});
await check('a held button is one press', () => {
  const i = fresh(),
    l = [];
  pads = [pad()];
  i.pads(() => {}, 0);
  pads = [pad([0, 0], 2)];
  for (let n = 1; n < 9; n++) (i.pads(() => {}, n * 16), l.push(+!!i.read(0).lp));
  return same(l.join(''), '11111111');
});
// ---- menus
const menu = (from, to, make, i = fresh(), got = []) => {
  i.active = false;
  for (let t = from; t <= to; t += 10) {
    pads = [make(t)];
    i.pads((k, _, again) => got.push(k + (again ? '+' : '') + t), t);
  }
  return got;
};
await check('a held direction repeats: at once, after 350 ms, then every 90 ms', () =>
  same(
    menu(0, 600, (t) => (t < 10 ? pad() : pad([0, 0], 13))),
    ['down10', 'down+360', 'down+450', 'down+540'],
  ),
);
await check('the stick in a menu: one direction at a time, no trembling, buttons do not repeat', () => {
  const l = menu(0, 300, () => pad([0.55 + noise(0.05), 0.5 + noise(0.05)], 0));
  return (l.length === 2 && l.filter((k) => /^ok/.test(k)).length === 1) || l;
});
await check('a direction held from the fight does not move in the menu that opens', () => {
  const i = fresh();
  pads = [pad([1, 0])];
  i.pads(() => {}, 0);
  return same(
    menu(10, 900, () => pad([1, 0]), i),
    [],
  );
});
await check('the bottom button confirms, on a Nintendo pad the right one; the setting decides', () => {
  const press = (id, n, ok = 'auto') => {
    const i = fresh();
    I.look({ ok });
    return menu(0, 20, (t) => ({ ...pad([0, 0], ...(t > 5 ? [n] : [])), id }), i)[0]?.replace(/\d+/, '');
  };
  const N = 'Pro Controller (STANDARD GAMEPAD Vendor: 057e Product: 2009)';
  return same([press(XBOX, 0), press(XBOX, 1), press(N, 0), press(N, 1), press(XBOX, 1, 'right'), press(N, 0, 'low')], ['ok', 'back', 'back', 'ok', 'ok', 'ok']); // prettier-ignore
});
await check('the upper shoulder buttons turn the tabs', () =>
  same(
    menu(0, 20, (t) => pad([0, 0], ...(t ? [5] : []))),
    ['tabR10'],
  ),
);
// ---- pads that the browser does not know
const RAW = (held = [], hat = 1.2857, x = 0) => ({ index: 0, connected: true, id: 'USB Gamepad (Vendor: 0810)', mapping: '', axes: [x, 0, 0, 0, 0, 0, 0, 0, 0, hat], buttons: Array.from({ length: 12 }, (_, n) => ({ pressed: held.includes(n) })) }); // prettier-ignore
await check('the cross of an unknown pad works on its one axis, all eight ways, and at rest', () => {
  const s = new Stick();
  return same(
    [-1, -5 / 7, -3 / 7, -1 / 7, 1 / 7, 3 / 7, 5 / 7, 1, 1.2857].map((v) => s.read(norm(RAW([], v))).slice(0, 2).join('')), // prettier-ignore
    ['01', '11', '10', '1-1', '0-1', '-1-1', '-10', '-11', '00'],
  );
});
await check('assigned once, an unknown pad plays like any other', () => {
  const i = fresh(),
    rest = restOf(RAW()),
    map = {};
  [2, 1, 3, 0, 4, 5, 6, 7, 8, 9].forEach((b, n) => (map[n] = pressedOn(RAW([b]), rest)));
  [-1, 1 / 7, 5 / 7, -3 / 7].forEach((v, k) => (map[12 + k] = pressedOn(RAW([], v), rest)));
  I.setMap(JSON.parse(JSON.stringify({ raw: { [RAW().id]: map } })));
  pads = [RAW([3], -5 / 7)];
  const r = i.read(0);
  pads = [RAW([2], 1.2857, -1)];
  const u = i.read(0);
  return same([okMap(map), !!r.lp, !!r.lk, r.x, r.y, !!u.lk, u.x], [true, true, false, 1, 1, true, -1]);
});
await check('triggers that are axes, and a rest that is not 0', () => {
  const p = (v) => ({ ...RAW(), axes: [0, 0, v, 0] }),
    m = { 6: pressedOn(p(-0.2), restOf(p(-1))) };
  return same([-1, -0.7, 0, 1].map((v) => norm(p(v), m).buttons[6].pressed), [false, false, true, true]); // prettier-ignore
});
await check('a damaged assignment is dropped', () => {
  I.setMap({ raw: { a: { 0: { b: 1 } }, b: { 0: 5 }, c: 'x', d: { 99: { b: 1 } } } });
  return same(Object.keys(I.MAP.raw), ['a']);
});
await check('a frame that may not ask for gamepads simply has none', () => {
  fresh();
  Object.defineProperty(globalThis, 'navigator', { value: { getGamepads: () => { throw new Error('SecurityError'); } }, configurable: true }); // prettier-ignore
  const n = I.pads().length;
  Object.defineProperty(globalThis, 'navigator', { value: { getGamepads: () => pads }, configurable: true });
  return n === 0;
});
// ---- layouts and pictures
await check('a saved layout is kept as it was; only new players get the new one', () => {
  fresh();
  const now = I.layoutName('pad');
  I.setMap(JSON.parse(JSON.stringify({ pad: I.PADS.arcade })));
  return same([now, I.layoutName('pad'), I.padLabel('wi'), I.padLabel('dash')], ['quick', 'arcade', 'L3 / R3', 'LT']);
});
await check('every make has its own names', () => {
  const l = [
    XBOX,
    'Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 09cc)',
    'Pro Controller (Vendor: 057e)',
    'Some Pad (Vendor: 1234)',
    'Xbox Wireless Controller',
  ];
  return same(
    l.map((id) => (fresh(), (pads = [{ ...pad(), id }]), [I.brand(), I.padName(0), I.padName(7)].join(' '))),
    ['xbox A RT', 'ps ✕ R2', 'nin B ZR', 'any bottom button R2', 'xbox A RT'],
  );
});
await check('every button of every make has a picture', () => {
  fresh();
  for (const art of ['xbox', 'ps', 'nin', 'any']) {
    I.look({ art });
    for (let n = 0; n < 17; n++) if (!/<i class="pb/.test(A.glyph(n)) || /undefined|NaN/.test(A.glyph(n) + A.drawing())) return [art, n];
  }
  return true;
});
await check('the prompts follow the hands at once, each player their own', () => {
  const i = fresh(true),
    told = [];
  I.onDevice(() => told.push([I.deviceOf(0), I.deviceOf(1)].join()));
  pads = [pad()];
  i.pads(() => {}, 0);
  pads = [pad([0, 0], 2)];
  i.pads(() => {}, performance.now());
  on.keydown.forEach((f) => f({ code: 'KeyR', preventDefault() {} }));
  const a = told.slice();
  on.keydown.forEach((f) => f({ code: 'KeyI', preventDefault() {} }));
  return same([a.at(-1), told.at(-1)], ['key,pad', 'key,key']);
});
// ---- vibration
const motor = () => {
  const l = [];
  return [{ ...pad(), vibrationActuator: { playEffect: (type, o) => (l.push([type, o.duration, o.strongMagnitude, o.weakMagnitude]), Promise.reject(new Error('no'))) } }, l]; // prettier-ignore
};
const force = (l) => l.reduce((s, [, ms, a, b]) => s + ms * (2 * a + b), 0),
  sleep = (ms) => new Promise((f) => setTimeout(f, ms));
await check('what one takes is stronger than what one gives; heavy more than light', async () => {
  const f = {};
  for (const [k, e, me] of [
    ['giveL', {}, 0],
    ['giveH', { heavy: 1 }, 0],
    ['takeL', {}, 1],
    ['takeH', { heavy: 1 }, 1],
  ]) {
    // prettier-ignore
    const [p, l] = motor();
    R.stop();
    R.set('strong');
    R.feel({ type: 'hit', p: { idx: 0 }, o: { idx: 1 }, ...e }, (i) => (i === me ? p : null));
    await sleep(190);
    f[k] = force(l);
  }
  return (f.giveL < f.giveH && f.giveH < f.takeH && f.giveL < f.takeL && f.takeL < f.takeH) || f;
});
await check('off is off, soft is half, and a pad without motors is left alone', () => {
  const [p, l] = motor();
  R.stop();
  R.set('off');
  R.play(p, 'takeH', 0);
  const none = l.length;
  R.set('soft');
  R.play(p, 'takeL', 0);
  const v = l[0][2];
  R.stop();
  R.set('strong');
  R.play(p, 'takeL', 0);
  return same([none, v * 2 === l[1][2], R.play(pad(), 'takeH', 0), R.play(null, 'takeH', 0)], [0, true, false, false]);
});
await check('never a constant buzz: nothing over 0.36 s, quick hits stay apart, a weak one does not cut a strong one', () => {
  for (const k in R.FEEL) if (R.FEEL[k].slice(1).reduce((s, v) => s + v[0], 0) > 360) return k;
  const [p, l] = motor();
  R.stop();
  for (let t = 0; t < 600; t += 16) R.play(p, 'giveL', t);
  const n = l.length;
  R.stop();
  l.length = 0;
  R.play(p, 'koT', 0);
  R.play(p, 'giveL', 100);
  R.stop();
  return (n <= 7 && l.length === 1) || [n, l.length];
});
console.log(bad ? `${bad} failed` : 'gamepad: all right');
process.exit(bad ? 1 : 0);
