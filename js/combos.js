// The combo practice of every fighter. One file each in js/combos/, a list from easy to hard:
//   g     the group (GROUP below)            n, tip   [English, Mongolian]: its name, and when to use it, in one or two short sentences
//   s     the steps, see STEP in js/coach.js. A step that cannot follow at once is a link: wait until the last blow is over
//   at    'corner': begins with the opponent against the wall
//   read  'counter' or 'punish': the first hit counts as one
// tools/combos.mjs plays a combo against everybody and finds new ones; tests/trials.mjs asks that every one of them works.
import khuder from './combos/khuder.js';
import nomin from './combos/nomin.js';
import tomor from './combos/tomor.js';
import tselmeg from './combos/tselmeg.js';
import salkhi from './combos/salkhi.js';
import suren from './combos/suren.js';
import erkhem from './combos/erkhem.js';
import shalav from './combos/shalav.js';
import zairan from './combos/zairan.js';
import mangas from './combos/mangas.js';
export const GROUP = {
  first: ['First steps', 'Эхний алхам'],
  air: ['Into the air', 'Агаарт'],
  super: ['With khiimori', 'Хийморьтой'],
  wind: ['With the wind', 'Салхитай'],
  corner: ['In the corner', 'Буланд'],
  counter: ['After a COUNTER', 'COUNTER-ийн дараа'],
  punish: ['After a PUNISH', 'PUNISH-ийн дараа'],
};
export const COMBOS = { khuder, nomin, tomor, tselmeg, salkhi, suren, erkhem, zairan, mangas, shalav };
const rank = Object.keys(GROUP);
for (const l of Object.values(COMBOS)) {
  l.sort((a, b) => rank.indexOf(a.g) - rank.indexOf(b.g));
  for (const q of l) q.s = q.s.split(' ');
}
/** what a combo is saved under, so that new ones never take the place of old ones */
export const keyOf = (c) => [c.s.join(' '), c.at, c.read].filter(Boolean).join('|');
