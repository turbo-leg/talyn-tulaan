// Developer mode (Settings, Game): the story without its fights, any night at once, and the id of every line under the subtitle.
import { CHARS, ORDER } from './data.js';
import { SAGA, BOONS, FINAL, num } from './saga.js';
import { prefs } from './settings.js';
const W = {
    skip: ['Skip this fight', 'Энэ тулааныг алгасах'],
    lose: ['Lose it', 'Ялагдах'],
    copy: ['Copy this line', 'Энэ мөрийг хуулах'],
    copied: ['Copied', 'Хуулсан'],
    keys: ['← line before · Enter next · C copy · Esc skip all', '← өмнөх мөр · Enter дараах · C хуулах · Esc бүгдийг алгасах'],
    jump: ['Jump to a night', 'Шөнө сонгох'],
    who: ['Who', 'Хэн'],
    drum: ['the drum road', 'хэнгэргийн зам'],
    smoke: ['the smoke road', 'утааны зам'],
    end: ['Ending', 'Төгсгөл'],
    pre: ['From the very beginning', 'Хамгийн эхнээс'],
  },
  CSS = `#dev{position:absolute;left:50%;transform:translateX(-50%);top:6px;z-index:6;display:none;width:max-content;max-width:min(860px,calc(100vw - 290px));padding:5px 12px 6px;background:#170e1cd9;border:1px solid #f6bf45;border-radius:4px;font:600 14px/1.35 var(--txt);text-align:center;color:var(--felt)}
#dev.on{display:block}#dev code{color:var(--gold);font:700 13px/1.3 ui-monospace,Consolas,monospace;margin-right:8px;user-select:text;-webkit-user-select:text}#dev small{display:block;opacity:.75;font-size:12px}#dev button{margin-left:8px;padding:2px 9px;min-height:26px;background:var(--khadag);border-radius:3px;font:600 13px/1.2 var(--txt)}
#devF{position:absolute;top:142px;left:50%;transform:translateX(-50%);display:none;gap:8px;pointer-events:auto;z-index:6}#devF.on{display:flex}#devF button{padding:6px 12px;min-height:36px;background:#170e1cd9;border:1px solid var(--gold);border-radius:4px;font:600 14px/1.2 var(--txt);white-space:nowrap}
.jump{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 12px}.jump button{padding:6px 11px 7px;min-height:44px;background:var(--khadag);border-radius:3px;font:600 15px/1.2 var(--txt);text-align:left}.jump button[aria-pressed=true]{background:var(--door)}.jump img{width:40px;height:40px;object-fit:cover;display:block}@media(max-width:760px){#dev{top:auto;bottom:4px;max-width:96vw;font-size:12px}}@media(max-height:520px){#devF{top:104px}#dev{font-size:12px}#dev small{display:none}}`;
export const on = () => prefs.dev,
  skips = () => prefs.dev && prefs.skipF,
  waits = () => prefs.dev && prefs.hold;
let E,
  bar,
  hud,
  now = null;
/** e: lang(), skip(won), back(): the line before */
export function init(e) {
  E = e;
  document.head.append(Object.assign(document.createElement('style'), { textContent: CSS }));
  bar = Object.assign(document.createElement('div'), { id: 'dev' });
  hud = Object.assign(document.createElement('div'), { id: 'devF' });
  document.querySelector('#cut').append(bar);
  document.querySelector('#hud').append(hud);
  addEventListener('keydown', (q) => {
    if (!on() || q.repeat || q.ctrlKey || q.metaKey || q.altKey) return;
    if (hud.classList.contains('on') && q.code === 'F2') return (q.preventDefault(), E.skip(true));
    if (!now || !bar.classList.contains('on')) return;
    if (q.code === 'KeyC') copy();
    if (q.code === 'ArrowLeft') E.back();
  });
}
const w = (k) => W[k][E.lang()];
function copy() {
  const q = now;
  navigator.clipboard?.writeText(`${q.id}\n${q.text[0]}\n${q.text[1]}`).then(
    () => q === now && (bar.querySelector('button').textContent = w('copied')),
    () => {},
  );
}
/** under the subtitle: which line this is, and the same line in the other language */
export function line(say) {
  now = on() && say ? say : null;
  bar.classList.toggle('on', !!now);
  if (!now) return;
  const id = Object.assign(document.createElement('code'), { textContent: say.id }),
    b = Object.assign(document.createElement('button'), { textContent: w('copy') });
  b.onclick = copy;
  bar.replaceChildren(id, say.text[1 - E.lang()], b, Object.assign(document.createElement('small'), { textContent: w('keys') }));
}
/** two buttons over a story fight */
export function fight(story) {
  hud.classList.toggle('on', on() && story);
  if (!on() || !story) return;
  hud.replaceChildren(
    ...[
      ['skip', true],
      ['lose', false],
    ].map(([k, won]) => {
      const b = Object.assign(document.createElement('button'), { textContent: w(k) + (won ? ' (F2)' : '') });
      b.onclick = () => (b.blur(), E.skip(won));
      return b;
    }),
  );
}
/** the state of a story that has come as far as chapter ch in the ordinary way */
export function state(me, ch, smoke, end) {
  const keys = Object.keys(BOONS),
    met = [];
  SAGA.slice(0, ch).forEach((c) => {
    const f = c.own && c.foe === me ? c.own.foe : c.foe;
    if (CHARS[f] && f !== me && f !== 'mangas' && !met.includes(f)) met.push(f);
  });
  return {
    me,
    ch,
    got: Array.from({ length: Math.min(ch, 8) }, (_, i) => keys[i % keys.length]),
    met,
    flags: {
      boy: 'yes',
      ...(ch > 5 || smoke ? (smoke ? { road: 'smoke', box: 1 } : { road: 'drum', name: 1 }) : {}),
      ...(end ? { end } : {}),
    },
  };
}
/** the page with all nights. go(state) starts there; state null means a new story */
export function page(faces, go) {
  let me = 'khuder';
  const L = () => E.lang();
  return {
    html: () =>
      `<h2 class="big">${w('jump')}</h2><h3>${w('who')}</h3><div class="jump">${ORDER.filter((c) => c !== 'mangas')
        .map(
          (c) =>
            `<button data-me="${c}" aria-pressed="${c === me}" aria-label="${CHARS[c].name[L()]}"><img src="${faces[c]}" alt=""></button>`,
        )
        .join('')}</div><h3>${CHARS[me].name[L()]}</h3><div class="jump"><button data-ch="-1">${w('pre')}</button>${SAGA.map((c, i) =>
        (c.alt ? ['', 'smoke'] : [''])
          .map(
            (r) =>
              `<button data-ch="${i}" data-road="${r}">${num(i)}. ${(r ? c.t : c.own && c.foe === me && c.own.t ? c.own.t : c.t)[L()]}${c.alt ? ` (${w(r || 'drum')})` : ''}</button>`,
          )
          .join(''),
      ).join(
        '',
      )}${FINAL.c.map((c) => `<button data-ch="${SAGA.length - 1}" data-end="${c.v}">${w('end')}: ${c.t[L()]}</button>`).join('')}</div>`,
    draw(root, redraw) {
      root.querySelectorAll('[data-me]').forEach((b) => (b.onclick = () => ((me = b.dataset.me), redraw())));
      root
        .querySelectorAll('[data-ch]')
        .forEach((b) => (b.onclick = () => go(+b.dataset.ch < 0 ? null : state(me, +b.dataset.ch, b.dataset.road, b.dataset.end), me)));
    },
  };
}
export const word = w;
