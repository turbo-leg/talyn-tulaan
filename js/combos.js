// The combo practice of every fighter. One file each in js/combos/, a list from easy to hard:
//   g     the group (GROUP below)            n, tip   [English, Mongolian]: its name, and when to use it, in one or two short sentences
//   s     the steps, see STEP in js/coach.js. A step that cannot follow at once is a link: wait until the last blow is over
//   at    'corner': begins with the opponent against the wall
//   read  'counter' or 'punish': the first hit counts as one
// tools/combos.mjs plays a combo against everybody and finds new ones; tests/trials.mjs asks that every one of them works.
import khuder from './combos/khuder.js';
import suren from './combos/suren.js';
import erkhem from './combos/erkhem.js';
import zairan from './combos/zairan.js';
import mangas from './combos/mangas.js';
import { TRIALS } from './trials_old.js';
export const GROUP = {
  first: ['First steps', 'Эхний алхам'],
  air: ['Into the air', 'Агаарт'],
  super: ['With khiimori', 'Хийморьтой'],
  wind: ['With the wind', 'Салхитай'],
  corner: ['In the corner', 'Буланд'],
  counter: ['After a COUNTER', 'COUNTER-ийн дараа'],
  punish: ['After a PUNISH', 'PUNISH-ийн дараа'],
};
/** the six short trials of whoever has no list of their own yet, put into the same groups */
const old = (l) => l.map((q) => ({ g: /wind/.test(q.s) ? 'wind' : /sup/.test(q.s) ? 'super' : /jump/.test(q.s) ? 'air' : 'first', ...q }));
/** the lists of their own; they take the place of the six short ones */
const OWN = {
  khuder,
  suren,
  erkhem,
  zairan,
  mangas,
};
export const COMBOS = Object.fromEntries(Object.entries({ ...TRIALS, ...OWN }).map(([id, l]) => [id, OWN[id] ? l : old(l)]));
const rank = Object.keys(GROUP);
for (const l of Object.values(COMBOS)) {
  l.sort((a, b) => rank.indexOf(a.g) - rank.indexOf(b.g));
  for (const q of l) q.s = q.s.split(' ');
}
/** what a combo is saved under, so that new ones never take the place of old ones */
export const keyOf = (c) => [c.s.join(' '), c.at, c.read].filter(Boolean).join('|');
