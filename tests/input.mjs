// Input checks: presses, releases, mapping, layouts, saved settings. Run against another copy of the game with `node tests/input.mjs <root>`.
import path from 'path';
import { pathToFileURL } from 'url';
const root = process.argv[2] ? path.resolve(process.argv[2]) : path.join(import.meta.dirname, '..'),
  on = {};
let pads = [];
globalThis.addEventListener = (k, f) => (on[k] ??= []).push(f);
Object.defineProperty(globalThis, 'navigator', { value: { getGamepads: () => pads }, configurable: true });
const I = await import(pathToFileURL(root + '/js/input.js')),
  key = (type, code, repeat = false) =>
    on[type].forEach((f) => f({ code, repeat, preventDefault() {}, stopImmediatePropagation() {}, type })),
  down = (c) => key('keydown', c),
  up = (c) => key('keyup', c),
  pad = (index, ...pressed) => ({
    index,
    connected: true,
    id: 'Xbox 360 Controller (STANDARD GAMEPAD Vendor: 045e)',
    axes: [0, 0, 0, 0],
    buttons: Array.from({ length: 17 }, (_, n) => ({ pressed: pressed.includes(n) })),
  });
let bad = 0;
const check = (name, f) => {
  let ok = false,
    note = '';
  try {
    const v = f();
    ok = v === true;
    if (!ok) note = JSON.stringify(v);
  } catch (e) {
    note = e.message;
  }
  if (!ok) bad++;
  console.log(ok ? 'ok  ' : 'FAIL', name, note);
};
const fresh = (two = false) => {
  for (const k in on) on[k].length = 0;
  pads = [];
  I.setMap?.(null);
  const i = new I.Input();
  i.two = two;
  i.active = true;
  return i;
};
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b) || [a, b];

// ---- presses
check('a key pressed and released between two frames is seen once', () => {
  const i = fresh();
  down('KeyU');
  up('KeyU');
  return same([!!i.read(0).lp, !!i.read(0).lp, !!i.read(0).lp], [true, false, false]);
});
check('a second press inside one frame is not swallowed by the first', () => {
  const i = fresh();
  down('KeyU');
  i.read(0);
  up('KeyU');
  down('KeyU');
  return same([!!i.read(0).lp, !!i.read(0).lp, !!i.read(0).lp], [false, true, true]);
});
check('two quick taps of a direction arrive as two taps, so they dash', () => {
  const i = fresh();
  down('KeyD');
  up('KeyD');
  const a = [i.read(0).x, i.read(0).x];
  down('KeyD');
  up('KeyD');
  return same([...a, i.read(0).x, i.read(0).x], [1, 0, 1, 0]);
});
check('a held key stays down', () => {
  const i = fresh();
  down('KeyA');
  key('keydown', 'KeyA', true);
  const a = [i.read(0).x, i.read(0).x, i.read(0).x];
  up('KeyA');
  return same([...a, i.read(0).x], [-1, -1, -1, 0]);
});
check('losing the window lets go of everything', () => {
  const i = fresh();
  down('KeyA');
  on.blur.forEach((f) => f());
  return i.read(0).x === 0;
});
// ---- after a menu
check('a gamepad button held from the menu does not attack until it is pressed again', () => {
  const i = fresh();
  i.active = false;
  pads = [pad(0, 0)];
  i.pads(() => {});
  i.active = true;
  const a = [!!i.read(0).lk, !!i.read(0).lk];
  pads = [pad(0)];
  const b = !!i.read(0).lk;
  pads = [pad(0, 0)];
  return same([...a, b, !!i.read(0).lk], [false, false, false, true]);
});
check('a key held from the menu does not attack, but a held direction works', () => {
  const i = fresh();
  i.active = false;
  down('KeyU');
  down('KeyA');
  i.active = true;
  const r = i.read(0);
  up('KeyU');
  const s = !!i.read(0).lp;
  down('KeyU');
  return same([!!r.lp, r.x, s, !!i.read(0).lp], [false, -1, false, true]);
});
check('a key tapped in a menu is not kept for the fight', () => {
  const i = fresh();
  i.active = false;
  down('KeyU');
  up('KeyU');
  i.active = true;
  return !i.read(0).lp;
});
// ---- gamepads and players
check('unplugging the second gamepad does not hand the first one to player 2', () => {
  const i = fresh(true);
  pads = [pad(0), pad(1)];
  i.read(0);
  i.read(1);
  pads = [pad(0, 2)];
  return same([!!i.read(0).lp, !!i.read(1).lp], [true, false]);
});
check('one gamepad and two players: the gamepad is player 2', () => {
  const i = fresh(true);
  pads = [pad(0, 2)];
  return same([!!i.read(0).lp, !!i.read(1).lp], [false, true]);
});
check('alone, any gamepad works', () => {
  const i = fresh();
  pads = [pad(0), pad(1, 2)];
  return !!i.read(0).lp;
});
// ---- the present public behaviour
check('classic keys, Space dashes, and arrows also move a lone player', () => {
  const i = fresh(),
    got = {};
  for (const [c, a] of Object.entries({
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
  })) {
    down(c);
    if (!i.read(0)[a]) got[c] = a;
    up(c);
    i.read(0);
  }
  down('ArrowUp');
  down('ArrowLeft');
  const r = i.read(0);
  return same([got, r.x, r.y], [{}, -1, 1]);
});
check('player 2 can play with the arrows and the number pad', () => {
  const i = fresh(true);
  down('Numpad4');
  down('ArrowLeft');
  return same([!!i.read(1).lp, i.read(1).x, i.read(0).x], [true, -1, 0]);
});
// ---- mapping and labels
check('player 2 can play without a number pad', () => {
  const i = fresh(true),
    miss = ['lp', 'hp', 'lk', 'hk', 'sp', 'su', 'wi', 'th', 'dash'].filter((a) => {
      const c = I.MAP.two[1][a][0];
      down(c);
      const r = i.read(1)[a];
      up(c);
      i.read(1);
      return !r || /Numpad/.test(c);
    });
  return same(miss, []);
});
check('labels follow the mapping', () => {
  fresh();
  const a = [I.keyLabel(0, 'lp'), I.keyLabel(0, 'move'), I.keyLabel(1, 'lp'), I.keyLabel(0, 'dash')];
  I.bind('solo', 0, 'lp', 'KeyZ');
  return same([...a, I.keyLabel(0, 'lp'), I.padLabel('dash')], ['U', 'W A S D', 'I', 'Space', 'Z', 'L3 / R3']);
});
check('a taken key is swapped, and the fight follows', () => {
  const i = fresh(),
    lost = I.bind('solo', 0, 'lp', 'KeyI');
  down('KeyU');
  const r = i.read(0);
  return same([lost, !!r.hp, !!r.lp, I.keyLabel(0, 'hp'), I.keyLabel(0, 'lp')], [{ who: 0, act: 'hp' }, true, false, 'U', 'I']);
});
check('player 1 can take a key from player 2', () => {
  fresh(true);
  const lost = I.bind('two', 0, 'lp', 'KeyK');
  return same([lost, I.keyLabel(1, 'lk'), I.keyLabel(0, 'lp')], [{ who: 1, act: 'lk' }, 'Num 1', 'K']);
});
check('Esc, F5, Ctrl and Start cannot be given away', () => {
  fresh();
  return (
    ['Escape', 'F5', 'ControlLeft', 'MetaLeft', 'Tab'].every((c) => I.bind('solo', 0, 'lp', c) === undefined) &&
    I.bindPad('lp', 9) === undefined
  );
});
check('gamepad buttons can be moved', () => {
  const i = fresh(),
    lost = I.bindPad('lp', 0);
  pads = [pad(0, 0)];
  return same([lost.act, !!i.read(0).lp, !!i.read(0).lk, I.padLabel('lk')], ['lk', true, false, 'X']);
});
check('any number of random changes leaves every action with its own key', () => {
  fresh();
  const keys = ['KeyA', 'KeyB', 'KeyI', 'KeyK', 'KeyR', 'KeyT', 'Space', 'Numpad4', 'ArrowUp', 'KeyZ', 'Digit1'],
    acts = [...I.DIRS, ...I.ACTS];
  let q = 7;
  const rnd = (n) => (q = (q * 1103515245 + 12345) & 0x7fffffff) % n;
  for (let n = 0; n < 4000; n++) {
    I.bind('two', rnd(2), acts[rnd(acts.length)], keys[rnd(keys.length)]);
    const all = I.MAP.two.flatMap((m) => acts.flatMap((a) => m[a]));
    if (new Set(all).size !== all.length || I.MAP.two.some((m) => acts.some((a) => !m[a].length))) return n;
  }
  return true;
});
check('every layout is complete and has no key twice', () => {
  const all = [...Object.values(I.LAYOUTS.solo).map((m) => ['solo', m]), ...Object.values(I.LAYOUTS.two).map((m) => ['two', m])];
  return all.every(([k, m]) => {
    I.setMap({ [k]: m });
    return same(I.MAP[k], m) === true;
  });
});
// Ghosting: when three keys are corners of a rectangle in the wiring, a simple keyboard cannot tell the fourth and drops one.
// This is a model, the wiring most cheap PC keyboards share, not a measurement; real keyboards differ. The arrows have lines of their own.
const LINES = ['1QAZ', '2WSX', '3EDC', '45RTFGVB', '67YUHJNM', '8IK,', '9OL.', '0P;/'],
  ROWS = ['QWERUIOP', 'TY', 'ASDFJKL;', 'GH', 'ZXCVM,.', 'BN/', '56', '12347890'],
  NAME = { Semicolon: ';', Comma: ',', Period: '.', Slash: '/' },
  spot = (c) => {
    const n = NAME[c] || c.replace(/^Key|^Digit/, '');
    return n.length > 1 ? null : [ROWS.findIndex((r) => r.includes(n)), LINES.findIndex((l) => l.includes(n))];
  },
  ghost = (codes) => {
    const p = codes.map(spot).filter(Boolean);
    for (const a of p)
      for (const b of p)
        for (const c of p) if (a !== b && a !== c && a[0] === b[0] && a[1] !== b[1] && a[1] === c[1] && a[0] !== c[0]) return true;
    return false;
  };
check('one laptop: both players can move and attack at once on a simple keyboard', () => {
  const [a, b] = I.LAYOUTS.two.laptop,
    moves = ['', 'u', 'l', 'd', 'r', 'ul', 'ur', 'dl', 'dr'],
    hits = I.ACTS.filter((x) => x !== 'dash'),
    out = [];
  for (const m of moves)
    for (const x of hits)
      for (const y of hits) {
        const k = [...[...m].map((d) => a[d][0]), a[x][0], b[y][0]];
        if (ghost(k)) out.push(k.join('+'));
      }
  return same(out, []);
});
// ---- saved settings
if (process.argv[2]) process.exit(bad ? 1 : 0);
const { clean } = await import('../js/settings.js');
check('damaged or old settings fall back without losing the good parts', () => {
  const d = clean(null),
    v = clean('{"music":3,"fx":99,"need":"2","time":0,"big":1,"side":"up","size":"l","clear":null}');
  return same(
    [d.music, clean('{oops').music, clean('7').need, clean('null').time, v.music, v.fx, v.need, v.time, v.big, v.side, v.size, v.clear],
    [8, 8, 2, 75, 3, 8, 2, 0, false, 'left', 'l', 10],
  );
});
check('a damaged key map falls back, a good one is kept', () => {
  const good = JSON.parse(JSON.stringify(I.LAYOUTS.solo.arrows)),
    twice = JSON.parse(JSON.stringify(good));
  twice[0].lp = ['KeyW'];
  const got = [good, twice, [{}], 'x', [{ ...good[0], lp: ['Escape'] }], [{ ...good[0], hp: [] }]].map((solo) => {
    I.setMap({ solo, pad: { lp: [1] } });
    return I.keyLabel(0, 'lp') + I.padLabel('lp');
  });
  return same(got, ['QX', 'UX', 'UX', 'UX', 'UX', 'UX']);
});
process.exit(bad ? 1 : 0);
