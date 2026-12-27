// Nobody is knocked out in silence. While the body is in the air there is a voice in it, and the ground ends it:
//   a round is lost:   a shout that falls away with the body
//   the match is lost: the last line, begun in the air and never finished. The words stop where the back hits the ground
// Recordings: fall_<id>_1 and _2 have no words and serve both languages; cut_<id> is the broken line in Mongolian. Until they exist the
// shout is made of the grunts in assets/sfx, and the ordinary recording of the last line is cut off in the middle.
import { cue } from './cues.js';
/** what the broken line looks like, and how it is to be spoken: [English, Mongolian, direction for the recording] */
export const CUT = {
  khuder: ['Nice thr—', 'Сайхан мэ—', '[strained, falling, out of breath]'],
  nomin: ['I mi—', 'Алдчих—', '[shocked, falling, out of breath]'],
  tomor: ['Not y—', 'Дуусаагү—', '[through clenched teeth, falling]'],
  tselmeg: ['Behind y—', 'Ард чи—', '[urgent, falling, out of breath]'],
  salkhi: ['Salk—', 'Салхи ми—', '[shouts, worried, voice breaking]'],
  suren: ['The banner… st—', 'Туг… уна—', '[strained, holding back pain, falling]'],
  erkhem: ['One mo—', 'Дахиад ү—', '[defiant shout, falling]'],
  shalav: ['Your fau—', 'Чамаас бо—', '[indignant shout, falling]'],
  zairan: ['My power… wh—', 'Хүч минь… хаа—', '[weak, frightened, losing his breath]'],
};
/** which parts of the ordinary recordings are heard, in seconds: up to the broken syllable, without the long pauses. New recordings need new numbers */
const PARTS = {
  mn: {
    khuder: [[0.1, 0.68]],
    nomin: [[0.12, 0.6]],
    tomor: [[0.08, 0.61]],
    tselmeg: [[0.14, 0.68]],
    salkhi: [[0.12, 0.74]],
    suren: [
      [0.08, 0.4],
      [0.96, 1.17],
    ],
    erkhem: [[0.12, 0.6]],
    zairan: [
      [0.2, 0.72],
      [1.52, 1.8],
    ],
  },
  en: {
    khuder: [[0.08, 0.68]],
    nomin: [[0.08, 0.46]],
    tomor: [[0.08, 0.48]],
    tselmeg: [[0.12, 0.74]],
    salkhi: [[0.08, 0.5]],
    erkhem: [[0.18, 0.54]],
  },
};
/** the shouts: two takes each, no words in any language */
export const FALL = {
  khuder: ['[deep startled yell, falling] Аааааах!!', '[huge man yells as he is thrown] Хөөөөөө!!'],
  nomin: ['[screams, falling backwards] Аааааа!!', '[sharp shocked scream] Ээээээ!!'],
  tomor: ['[hoarse yell of pain, falling] Ааааарх!!', '[groans loudly through clenched teeth, falling] Ыыыыы!!'],
  tselmeg: ['[startled scream, falling] Аааааа!!', '[cries out, voice breaking] Өөөөөө!!'],
  salkhi: ['[startled shout] Ааааааа!!', '[cries out, voice breaking] Үүүүүүү!!'],
  suren: ['[one short hard cry, falling] Ааааах!!', '[cries out in pain, holding it back] Ыыыыых!!'],
  erkhem: ['[angry roar, falling] Аааааарх!!', '[furious yell, falling] Өөөөөөх!!'],
  zairan: ['[long frightened gasp, breath leaving him] Хаааааа…', '[old man cries out weakly, falling] Ааааааа…'],
};
const speaker = (id) => (id === 'salkhi' ? 'boy' : id);
/** what tools/voice.mjs records besides the lines of the story. `say` is what the voice is given; only in Mongolian */
export const cryLines = () =>
  Object.keys(FALL).flatMap((id) => [
    ...FALL[id].map((say, i) => ({ id: `fall_${id}_${i + 1}`, who: speaker(id), en: '', mn: say })),
    { id: `cut_${id}`, who: speaker(id), en: '', mn: `${CUT[id][2]} ${CUT[id][1].replace('…', '')}` },
  ]);
const PULL = 0.00625 * 0.92; // how fast somebody who was hit comes down (js/sim.js, 'launch')
/** steps of the fight until the back is on the ground; null when nobody can say */
export function toGround(p) {
  if (p.state === 'ground') return 0;
  let n = p.stop || 0;
  if (p.state === 'launch') {
    for (let y = p.y, v = p.vy, i = 0; i < 400; i++) {
      v -= PULL;
      y += v;
      n++;
      if (y <= 0 && v < 0) return n;
    }
    return null;
  }
  return p.state === 'hit' && p.crumple ? n + p.stun : null;
}
/** where the voice in a recording begins and ends, in seconds */
function spoken(b) {
  if (b.voice) return b.voice;
  const d = b.getChannelData(0),
    w = Math.floor(b.sampleRate / 100),
    e = [];
  for (let i = 0; i + w <= d.length; i += w) {
    let q = 0;
    for (let j = i; j < i + w; j += 4) q = Math.max(q, Math.abs(d[j]));
    e.push(q);
  }
  const lim = Math.max(...e) * 0.08,
    on = e.findIndex((q) => q > lim),
    off = e.findLastIndex((q) => q > lim) + 1;
  return (b.voice = [Math.max(0, on) / 100, Math.max(1, off) / 100]);
}
const END = 0.6, // how much of a recording is heard that is not in PARTS
  GAP = 0.1; // between two parts
export class Cries {
  constructor({ snd, out, view, line }) {
    Object.assign(this, { snd, out, view, line, c: null, took: {} });
    view.yells = (p) => !!this.c?.on && !this.c.down && this.c.l === p;
  }
  /** what may be needed in the next fight */
  soon(ids, lang) {
    const { snd } = this;
    snd.soon(
      ids.flatMap((id) => [`fall_${id}_1`, `fall_${id}_2`]),
      'mn',
    );
    snd.soon(
      ids.flatMap((id) => (lang === 'mn' ? ['cut_' + id, 'lose_' + id] : ['lose_' + id])),
      lang,
    );
  }
  /** l has been knocked out. last: it was the last round, so there are words */
  ko(l, last, lang) {
    this.stop();
    if (!CUT[l.id] && l.id !== 'mangas') return;
    if (this.view.brute.fin?.id === 'hush' && !last) return; // that one takes every sound away
    this.c = { l, last, lang, at: null, on: 0, down: 0 };
  }
  stop() {
    this.c?.h?.stop();
    this.c = null;
  }
  /** once for every step of the fight */
  tick() {
    const c = this.c,
      { out } = this;
    if (!c || !out.k) return;
    const now = out.now(),
      ground = c.l.state === 'ground';
    if (now < out.stops()) return; // the picture still stands
    if (!c.on) this.plan(c, now, ground);
    if (!c.on && (now >= c.at || ground)) this.begin(c, ground);
    if (c.on && ground && !c.down) {
      c.down = 1;
      if (!c.lying) c.h?.cut();
      if (c.last && c.l.id === 'mangas') c.whimper = now + 0.35;
    }
    if (c.whimper && now >= c.whimper) {
      this.line(c.l, null, 1); // and then, very small, from the ground
      this.c = null;
    }
  }
  /** the words have to break off just as the ground comes, so they wait until there is only time enough for them */
  plan(c, now, ground) {
    c.at = now;
    if (!c.last || ground || c.l.id === 'mangas') return;
    const n = toGround(c.l);
    if (n === null || !this.words(c)) return;
    c.at = now + Math.max(0, seconds(this.out, n) - c.parts.reduce((q, [a, b]) => q + b - a, (c.parts.length - 1) * GAP));
  }
  /** the recording of the last line, if it is here already */
  words(c) {
    const { snd } = this,
      id = c.l.id,
      get = (k) => (snd.vm?.[k] ? snd.ready(k) : null),
      own = c.lang === 'mn' && get('mn/cut_' + id),
      b = own || get(`${c.lang}/lose_${id}`);
    if (b) {
      const [on, off] = spoken(b),
        P = PARTS[c.lang][id];
      c.parts = own ? [[on, off]] : P && P.at(-1)[1] < b.duration ? P : [[on, on + (off - on) * END]];
    }
    return (c.buf = b);
  }
  begin(c, ground) {
    const { snd } = this,
      id = c.l.id,
      pan = Math.max(-0.6, Math.min(0.6, (c.l.x - this.view.camP.x) / 3.2));
    c.on = 1;
    c.lying = ground;
    if (id === 'mangas') return void (ground || (c.h = snd.cry({ cue: cue, id: 'fall_mangas', pan })));
    if (c.last) {
      const b = c.buf || this.words(c);
      this.line(c.l, CUT[id], !b);
      if (!b) return void (c.h = snd.said && { stop: () => snd.hush(), cut: () => snd.hush() }); // hummed, or not loaded yet
      // somebody who lies there already has no ground to end it: the voice gives out by itself
      c.h = snd.cry({ buf: b, v: b.level * 2.1, pan, sink: ground ? 0.86 : 0.96, parts: c.parts, gap: GAP, tail: ground ? 0.2 : 0.015 });
      return;
    }
    const k = [1, 2].filter((i) => snd.vm?.[`mn/fall_${id}_${i}`]);
    if (k.length && !ground) {
      const i = k[(this.took[id] = ((this.took[id] ?? -1) + 1) % k.length)],
        b = snd.ready(`mn/fall_${id}_${i}`);
      if (id === 'salkhi') snd.play('neigh', 0.8, pan);
      if (b) return void (c.h = snd.cry({ buf: b, v: b.level * 1.7, pan, sink: 0.82 }));
    }
    if (id === 'salkhi') snd.play('neigh', 0.9, pan);
    const g = snd.grunt(id);
    if (g) c.h = snd.cry({ buf: g, v: g.level * 1.7, pan, sink: 0.8, echo: ground ? 0 : 5, rate: ground ? 0.78 : 0.92 });
  }
}
/** how many seconds of the player's time n steps of the fight will take from now: the end of a fight runs in slow motion (Outcome.rate) */
function seconds(out, n) {
  let t = 0,
    a = 0;
  while (a < n && t < 6) {
    t += 1 / 60;
    a += out.pace(out.k.t + t);
  }
  return t;
}
