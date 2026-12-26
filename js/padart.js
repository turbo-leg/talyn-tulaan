// Pictures of gamepad buttons, drawn here in plain shapes: letters, circle, cross, square, triangle. No brand marks.
// A pad nobody knows gets the four round buttons with the right one filled, which is true for every pad.
import { MAP, brand, device, deviceOf, keyLabel, touchLabel, padName } from './input.js';
const CSS = `
.pb{display:inline-flex;align-items:center;justify-content:center;vertical-align:middle;box-sizing:border-box;height:1.55em;min-width:1.55em;font:900 1em/1 var(--big);font-style:normal;color:#f8f1e2;background:#170e1c;border-radius:50%;letter-spacing:.01em}
.pb svg{width:100%;height:100%;display:block;overflow:visible}.pb.f{width:1.55em}.pb.sh{border-radius:.62em .62em .22em .22em;padding:0 .42em;height:1.4em}.pb.tr{border-radius:.3em .3em .8em .8em;padding:.02em .5em .1em;height:1.55em}.pb.pl{border-radius:1em;padding:0 .55em;font-size:.86em}.pb.st{box-shadow:inset 0 0 0 .13em #170e1c,inset 0 0 0 .22em #f8f1e2;font-size:.94em;width:1.9em;height:1.9em}
.pbx{display:inline-flex;align-items:center;gap:.22em;vertical-align:middle}.pbx>s{text-decoration:none;opacity:.7}
kbd:has(.pb){padding:2px 4px;display:inline-flex;align-items:center;gap:.25em;vertical-align:middle}.capS kbd:has(.pb){min-width:44px;justify-content:center;padding:3px 6px;font-size:17px}
#sheet .cap.pad:has(.pb),.cap.pad:has(.pb){background:none;box-shadow:none;padding:0;height:auto;min-width:0;font-size:17px}.cap.pad:has(.pb) .pb{box-shadow:0 0 0 2px #f8f1e2}.cap.pad:has(.pb) .st{box-shadow:0 0 0 2px #f8f1e2,inset 0 0 0 .13em #170e1c,inset 0 0 0 .22em #f8f1e2}.cap.pad.o:has(.pb) .pb{box-shadow:0 0 0 3px var(--door)}
p .cap.pad:has(.pb){font-size:14px;margin:0 4px}#mtr .cap .pb,#keyH .cap .pb{font-size:.9em}#trn kbd:has(.pb),#coach .act kbd:has(.pb){padding:1px 3px;font-size:12px}
.tabs .lr{align-self:center;font-size:17px}.tabs .lr .pb{box-shadow:0 0 0 1.5px #f8f1e2;margin:0 3px}.seg .pb{min-width:0;width:1.35em}.setT .lr{align-self:center;font-size:15px;opacity:.9}.setT .lr .pb{box-shadow:0 0 0 1.5px #f8f1e2}
.padP{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px 26px;align-items:start}.padP .pd{width:336px;max-width:100%}
.pd svg{width:100%;display:block}.pd .bd{fill:#1b62b8;stroke:#f8f1e2;stroke-width:3}.pd [data-n]>.k{fill:#170e1c;stroke:#f8f1e2;stroke-width:1.6}.pd [data-n] text,.pd .sc text{font:900 11px/1 var(--big);fill:#f8f1e2;text-anchor:middle}
.pd [data-n].seen>.k{stroke:#7df0a4;stroke-width:2.6}.pd [data-n].on>.k{fill:#f6bf45;stroke:#fff}.pd [data-n].on>.g{--g:#170e1c}.pd [data-n].on text{fill:#170e1c}.pd [data-n].ask>.k{fill:#e8702a;stroke:#fff;stroke-width:3;animation:p .45s infinite alternate}
.pd .hole{fill:#102a5e;stroke:#f8f1e2;stroke-width:1.6}.pd .sc .w{fill:#1b62b866;stroke:#f8f1e255;stroke-width:.7}.pd .sc .w.on{fill:#f6bf45}.pd .sc .z{fill:#170e1c;stroke:#f8f1e288;stroke-width:1}.pd .sc .dot{fill:#e8702a;stroke:#fff;stroke-width:1.5}
#sheet .pd p{margin:4px 0 0;min-height:3em;font-weight:700;line-height:1.35}.pd .btn{margin:6px 6px 0 0}.pd p.warn{color:#ffd98a}
@media(max-width:760px){.padP{grid-template-columns:1fr}.padP .pd{order:-1;justify-self:center}}@media(max-height:520px) and (min-width:761px){.padP .pd{width:250px}}
`;
if (globalThis.document?.head) document.head.insertAdjacentHTML('beforeend', `<style>${CSS}</style>`);

// ---------- one button
const line = (d, c, w = 2.5) =>
    `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`,
  // letters inside a box of 24
  ABC = {
    A: 'M7.4 17.6 12 6.4 16.6 17.6M9 14H15',
    B: 'M8.6 6.6V17.4H12.6A3 3 0 0 0 12.6 11.6H8.6M12.2 11.6A2.5 2.5 0 0 0 12.2 6.6H8.6',
    X: 'M7.9 6.8 16.1 17.2M16.1 6.8 7.9 17.2',
    Y: 'M7.6 6.6 12 12.2 16.4 6.6M12 12.2V17.6',
  },
  own = (c) => `var(--g,${c})`,
  FACE = {
    xbox: ['A', 'B', 'X', 'Y'].map((k, i) => line(ABC[k], own(['#7ddb62', '#ff6a5c', '#5fb0ff', '#ffd23f'][i]))),
    nin: ['B', 'A', 'Y', 'X'].map((k) => line(ABC[k], own('#f8f1e2'))),
    ps: [
      line('M7.4 7.4 16.6 16.6M16.6 7.4 7.4 16.6', own('#8fb8ff')),
      `<circle cx="12" cy="12" r="5.4" fill="none" stroke="${own('#ff7b72')}" stroke-width="2.5"/>`,
      line('M7.4 7.4H16.6V16.6H7.4Z', own('#f5a3dc')),
      line('M12 6.2 17.6 16H6.4Z', own('#5fdcae')),
    ],
    any: [0, 1, 2, 3].map(
      (n) =>
      [[12, 17.6], [17.6, 12], [6.4, 12], [12, 6.4]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i === n ? 3.6 : 2}" ${i === n ? `fill="${own('#f6bf45')}"` : `fill="none" stroke="${own('#f8f1e2')}" stroke-width="1.2"`}/>`).join(''), // prettier-ignore
    ),
  },
  WINDOWS = `<path d="M6.5 6.5H14V14H6.5Z" fill="none" stroke="${own('#f8f1e2')}" stroke-width="1.8"/><path d="M10.5 10.5H18V18H10.5Z" fill="#170e1c" stroke="${own('#f8f1e2')}" stroke-width="1.8"/>`,
  LINES = line('M7 8H17M7 12H17M7 16H17', own('#f8f1e2'), 2),
  PLUS = ['M7 12H17', 'M7 12H17M12 7V17'].map((d) => line(d, own('#f8f1e2'), 2.6)),
  /** the drawing on a button, or nothing when its name is written on it */
  art = (n, b) =>
    n < 4
      ? FACE[b][n]
      : b === 'xbox' && n === 8
        ? WINDOWS
        : b === 'xbox' && n === 9
          ? LINES
          : b === 'nin' && (n === 8 || n === 9)
            ? PLUS[n - 8]
            : '';
/** one button by its standard number, for player i */
export function glyph(n, i = 0) {
  const b = brand(i),
    name = padName(n, i),
    pic = art(n, b);
  if (pic) return `<i class="pb f" role="img" aria-label="${name}"><svg viewBox="0 0 24 24">${pic}</svg></i>`;
  return `<i class="pb ${n === 4 || n === 5 ? 'sh' : n === 6 || n === 7 ? 'tr' : n === 10 || n === 11 ? 'st' : name.length < 2 ? '' : 'pl'}">${name}</i>`;
}
/** the shoulder button beside a row of tabs, while a gamepad is in use */
export const side = (n) => (device() === 'pad' ? `<span class="lr">${glyph(n)}</span>` : '');
const DIR = { u: '↑', d: '↓', l: '←', r: '→' },
  MOVE = `<i class="pb f"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4" fill="#f8f1e2"/>${line('M12 3.6V5M12 19V20.4M3.6 12H5M19 12H20.4', '#f8f1e2', 2)}</svg></i>`,
  CROSS = `<i class="pb f"><svg viewBox="0 0 24 24">${line('M9.4 5H14.6V9.4H19V14.6H14.6V19H9.4V14.6H5V9.4H9.4Z', '#f8f1e2', 1.9)}</svg></i>`;
/** what makes an action on the gamepad of player i: the picture instead of the name that padLabel() gives */
export function padArt(action, i = 0) {
  if (action === 'move') return `<span class="pbx">${MOVE}${CROSS}</span>`;
  if (DIR[action]) return DIR[action];
  const l = (MAP.pad[action] || []).map((n) => glyph(n, i));
  return l.length > 1 ? `<span class="pbx">${l.join('<s>/</s>')}</span>` : l[0] || '';
}
/** what to press, as HTML, on the device in this player's hands */
export const promptArt = (player, action, two) => {
  const d = deviceOf(player, two);
  return d === 'touch' ? touchLabel(action) : d === 'pad' ? padArt(action, player) : keyLabel(player, action, two);
};

// ---------- the whole pad, for the button test
/** the wedges of the eight directions as js/stick.js cuts them; edges in degrees, anticlockwise from the right */
const EDGE = [[-20, 30, '1,0'], [30, 67.5, '1,1'], [67.5, 112.5, '0,1'], [112.5, 150, '-1,1'], [150, 200, '-1,0'], [200, 245, '-1,-1'], [245, 295, '0,-1'], [295, 340, '1,-1']]; // prettier-ignore
export function drawing(i = 0) {
  const b = brand(i),
    ps = b === 'ps',
    btn = (n, x, y, r = 11) =>
      `<g data-n="${n}" transform="translate(${x} ${y})"><circle class="k" r="${r}"/>${n < 4 || art(n, b) ? `<g class="g" transform="scale(${(r / 11) * 0.92}) translate(-12 -12)">${art(n, b)}</g>` : `<text y="4" ${r < 9 ? 'style="font-size:8px"' : ''}>${n === 8 || n === 9 ? '' : padName(n, i)}</text>`}</g>`,
    [lx, ly, cx, cy] = ps ? [122, 138, 78, 96] : [78, 92, 118, 140],
    arm = (n, x, y, t) =>
      `<g data-n="${n}" transform="translate(${cx + x} ${cy + y})"><path class="k" d="M-6 -7H6V7H-6Z" transform="rotate(${t})"/></g>`,
    stick = (n, x, y) =>
      `<circle class="hole" cx="${x}" cy="${y}" r="21"/><g data-n="${n}" data-s="${n - 10}" data-x="${x}" data-y="${y}" transform="translate(${x} ${y})"><circle class="k" r="14"/><text y="4">${padName(n, i)}</text></g>`,
    top = (n, x, y, w, h) =>
      `<g data-n="${n}"><rect class="k" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/><text x="${x + w / 2}" y="${y + h / 2 + 4}">${padName(n, i)}</text></g>`,
    at = (r, a) => `${(r * Math.cos((a * Math.PI) / 180)).toFixed(1)} ${(-r * Math.sin((a * Math.PI) / 180)).toFixed(1)}`;
  return `<svg viewBox="0 0 336 250" role="img" aria-hidden="true">
${top(6, 54, 4, 50, 20)}${top(7, 232, 4, 50, 20)}${top(4, 46, 28, 66, 17)}${top(5, 224, 28, 66, 17)}
<path class="bd" d="M74 48H262C292 48 305 66 312 96 322 140 330 176 326 206 323 228 300 232 284 214L254 178H82L52 214C36 232 13 228 10 206 6 176 14 140 24 96 31 66 44 48 74 48Z"/>
${stick(10, lx, ly)}${stick(11, 214, ps ? 138 : 140)}
${arm(12, 0, -13, 0)}${arm(13, 0, 13, 0)}${arm(14, -13, 0, 90)}${arm(15, 13, 0, 90)}
${btn(0, 262, 116)}${btn(1, 284, 94)}${btn(2, 240, 94)}${btn(3, 262, 72)}${btn(8, 146, 82, 8)}${btn(9, 190, 82, 8)}
<g class="sc" transform="translate(168 208)"><circle class="hole" r="38"/>${EDGE.map(([a, z, d]) => `<path class="w" data-d="${d}" d="M0 0L${at(35, a)}A35 35 0 0 0 ${at(35, z)}Z"/>`).join('')}<circle class="z" r="${(35 * 0.45).toFixed(1)}"/><circle class="dot" r="4.5"/></g></svg>`;
}
/** lights up what is pressed on pad p (in the standard order); d is the direction that the game understands */
export function light(root, p, d) {
  for (const g of root.querySelectorAll('[data-n]')) {
    const on = !!p?.buttons[g.dataset.n]?.pressed;
    g.classList.toggle('on', on);
    if (on) g.classList.add('seen');
    if (g.dataset.s) {
      const k = +g.dataset.s * 2,
        [x, y] = [p?.axes[k] || 0, p?.axes[k + 1] || 0];
      g.setAttribute('transform', `translate(${+g.dataset.x + x * 7} ${+g.dataset.y + y * 7})`);
    }
  }
  const [x, y] = [p?.axes[0] || 0, p?.axes[1] || 0],
    far = Math.max(1, Math.hypot(x, y));
  root.querySelector('.dot').setAttribute('transform', `translate(${(x / far) * 35} ${(y / far) * 35})`);
  root.querySelectorAll('.w').forEach((w) => w.classList.toggle('on', w.dataset.d === `${d.x},${d.y}` && !!(d.x || d.y)));
}
