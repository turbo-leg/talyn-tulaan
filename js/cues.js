// The Mangas has no words. These are the sounds it makes where the others speak: one small score for every text in [brackets].
// Three throats: the left head is thin and hoarse, the middle one is the deepest, the right one speaks through its nose.
import { SYNTH } from './sfx.js';
const HEADS = {
  l: { f: 96, k: 1.24, rough: 31, pan: -0.45, noise: 0.5, nose: 0 },
  m: { f: 52, k: 0.82, rough: 23, pan: 0, noise: 0.3, nose: 0 },
  r: { f: 72, k: 1.02, rough: 27, pan: 0.45, noise: 0.35, nose: 1 },
};
const VOWEL = {
  a: [730, 1150, 2500],
  o: [470, 820, 2400],
  u: [310, 720, 2250],
  e: [520, 1750, 2500],
  i: [300, 2150, 2900],
  m: [260, 1000, 2100],
};
const bend = new Float32Array(1025).map((_, i) => Math.tanh((i / 512 - 1) * 2.6));
/** one breath of one throat. p: the pitch, as factors of the head's own voice, spread evenly over d seconds */
function throat(C, t, head, d, p, o = {}) {
  const { x, out, src } = C,
    H = HEADS[head],
    { v = 1, say = 'a', to = say, rough = 1, breath = 1, att = 0.05, rel = 0.35 } = o,
    end = t + d,
    a = x.createGain(),
    mix = x.createGain(),
    sh = x.createWaveShaper();
  sh.curve = bend;
  a.gain.value = 0;
  a.gain.setValueAtTime(0, t);
  a.gain.linearRampToValueAtTime(v, t + Math.min(att, d * 0.4));
  a.gain.setValueAtTime(v, Math.max(t + Math.min(att, d * 0.4), end - rel * d));
  a.gain.linearRampToValueAtTime(0, end);
  const start = (n) => (n.start(t), n.stop(end + 0.05), src.push(n), n);
  for (const [type, m, g] of [
    ['sawtooth', 1, 0.5],
    ['sawtooth', 1.012, 0.35],
    ['square', 0.5, H.far ? 0 : 0.28],
  ]) {
    const w = x.createOscillator(),
      wg = x.createGain();
    w.type = type;
    p.forEach((q, i) => {
      const f = H.f * q * m,
        at = t + (d * i) / Math.max(1, p.length - 1);
      if (i) w.frequency.exponentialRampToValueAtTime(f, at);
      else w.frequency.setValueAtTime(f, at);
    });
    wg.gain.value = g;
    w.connect(wg).connect(mix);
    start(w);
  }
  if (C.nb) {
    const n = x.createBufferSource(),
      ng = x.createGain();
    n.buffer = C.nb;
    n.loop = true;
    ng.gain.value = H.noise * breath * 0.7;
    n.connect(ng).connect(mix);
    start(n);
  }
  let last = mix;
  if (H.rough && rough) {
    // the rattle: the throat closes and opens many times a second
    const am = x.createGain(),
      lfo = x.createOscillator(),
      lg = x.createGain();
    am.gain.value = 1 - 0.42 * Math.min(1, rough);
    lfo.type = 'triangle';
    lfo.frequency.setValueAtTime(H.rough * 0.85, t);
    lfo.frequency.linearRampToValueAtTime(H.rough * 1.15, t + d * 0.5);
    lfo.frequency.linearRampToValueAtTime(H.rough * 0.7, end);
    lg.gain.value = 0.42 * Math.min(1, rough);
    lfo.connect(lg).connect(am.gain);
    start(lfo);
    mix.connect(am);
    last = am;
  }
  last.connect(sh);
  const pan = x.createStereoPanner ? x.createStereoPanner() : x.createGain();
  if (pan.pan) pan.pan.value = H.pan;
  VOWEL[say].forEach((f, i) => {
    const b = x.createBiquadFilter(),
      g = x.createGain();
    b.type = 'bandpass';
    b.Q.value = [3.2, 5, 6][i];
    b.frequency.setValueAtTime(f * H.k, t);
    b.frequency.linearRampToValueAtTime(VOWEL[to][i] * H.k, end);
    g.gain.value = [1.5, H.nose ? 1.3 : 0.85, H.nose ? 0.6 : 0.32][i];
    sh.connect(b).connect(g).connect(a);
  });
  if (!H.far) {
    const low = x.createBiquadFilter(),
      lg = x.createGain();
    low.type = 'lowpass';
    low.frequency.value = 170;
    lg.gain.value = head === 'm' ? 0.75 : 0.35;
    sh.connect(low).connect(lg).connect(a);
  }
  if (H.far) {
    const w = x.createBiquadFilter();
    w.type = 'lowpass';
    w.frequency.value = 900;
    w.Q.value = 3;
    a.connect(w).connect(pan);
  } else a.connect(pan);
  pan.connect(out);
  C.end = Math.max(C.end, end);
}
/** air alone: a snore, a sneeze, a snort */
function air(C, t, head, d, f0, f1, v, { flutter = 0, q = 1.1, att = 0.03 } = {}) {
  if (!C.nb) return;
  const { x, out, src } = C,
    n = x.createBufferSource(),
    b = x.createBiquadFilter(),
    a = x.createGain(),
    am = x.createGain(),
    pan = x.createStereoPanner ? x.createStereoPanner() : x.createGain();
  if (pan.pan) pan.pan.value = HEADS[head].pan;
  n.buffer = C.nb;
  n.loop = true;
  b.type = 'bandpass';
  b.Q.value = q;
  b.frequency.setValueAtTime(f0, t);
  b.frequency.exponentialRampToValueAtTime(f1, t + d);
  a.gain.value = 0;
  a.gain.setValueAtTime(0, t);
  a.gain.linearRampToValueAtTime(v, t + Math.min(att, d / 2));
  a.gain.exponentialRampToValueAtTime(0.001, t + d);
  if (flutter) {
    const l = x.createOscillator(),
      g = x.createGain();
    am.gain.value = 0.5;
    g.gain.value = 0.5;
    l.type = 'square';
    l.frequency.value = flutter;
    l.connect(g).connect(am.gain);
    l.start(t);
    l.stop(t + d + 0.02);
    src.push(l);
  }
  n.connect(b).connect(am).connect(a).connect(pan).connect(out);
  n.start(t, (t * 0.37) % 1);
  n.stop(t + d + 0.02);
  src.push(n);
  C.end = Math.max(C.end, t + d);
}
const growl = (C, t, h, d = 0.9, v = 0.9) => throat(C, t, h, d, [0.85, 1.12, 0.95, 0.7], { v, say: 'o', to: 'u', rough: 1 }),
  bark = (C, t, h, d = 0.42, v = 1) => throat(C, t, h, d, [0.9, 1.5, 0.8], { v, say: 'o', to: 'a', rough: 1, att: 0.02, rel: 0.5 }),
  roar = (C, t, h, d = 1.9, v = 0.9) =>
    throat(C, t, h, d, [0.9, 1.7, 1.8, 1.5, 0.8], { v, say: 'o', to: 'a', rough: 1, breath: 1.7, att: 0.12 }),
  /** short hard breaths, each a little lower than the one before */
  laugh = (C, t, h, n = 5, v = 0.7, gap = 0.17) => {
    for (let i = 0; i < n; i++)
      throat(C, t + i * gap, h, gap * 0.72, [1.75 - i * 0.09, 1.35 - i * 0.08], {
        v: v * (1 - i * 0.09),
        say: h === 'l' ? 'e' : 'a',
        rough: 0.45,
        breath: 1.4,
        att: 0.012,
        rel: 0.6,
      });
  },
  sneeze = (C, t, h, v = 1) => {
    throat(C, t, h, 0.34, [1.2, 2.1], { v: 0.4 * v, say: 'a', rough: 0.2, breath: 2, rel: 0.1 });
    air(C, t + 0.38, h, 0.34, 3600 * HEADS[h].k, 700, 0.95 * v, { q: 0.7, att: 0.006 });
    throat(C, t + 0.38, h, 0.26, [2.4, 0.9], { v: 0.8 * v, say: 'i', to: 'u', rough: 0.6, breath: 2, att: 0.008, rel: 0.7 });
  },
  snore = (C, t, h) => {
    air(C, t, h, 1.0, 260, 520, 1.5, { flutter: 24, q: 1.6, att: 0.4 });
    throat(C, t + 0.1, h, 0.9, [0.8, 1.05, 0.9], { v: 0.4, say: 'u', rough: 1, breath: 2, att: 0.3 });
    air(C, t + 1.15, h, 0.75, 1500, 700, 0.35, { q: 5, att: 0.1 });
  },
  hum = (C, t, h, notes, v = 0.45) => {
    // a cradle song of five tones, with a closed mouth
    let at = t;
    for (const [n, d] of notes) {
      if (n !== null)
        throat(C, at, h, d * 0.96, [2 ** (n / 12) * 0.985, 2 ** (n / 12), 2 ** (n / 12)], {
          v,
          say: 'm',
          rough: 0.12,
          breath: 0.5,
          att: 0.09,
          rel: 0.4,
        });
      at += d;
    }
  },
  teeth = (C, t, v = 1) => SYNTH.jaws?.(C.S, t, v * 0.4, C.out);
const BUUVEI = [
  [12, 0.5],
  [9, 0.3],
  [7, 0.62],
  [9, 0.3],
  [4, 0.32],
  [2, 0.34],
  [0, 0.95],
];
/** what each text sounds like; t is when it begins */
export const CUES = {
  // two fall silent, the middle one snickers
  'khuder-mangas': (C, t) => {
    growl(C, t, 'l', 0.6, 0.7);
    growl(C, t + 0.05, 'r', 0.75, 0.7);
    growl(C, t, 'm', 0.5, 0.6);
    laugh(C, t + 1.25, 'm', 4, 0.75, 0.2);
    laugh(C, t + 2.25, 'm', 3, 0.55, 0.22);
  },
  // a falcon out of one mouth, and the other two find it funny
  'nomin-mangas': (C, t) => {
    SYNTH.falcon(C.S, t, 3, C.out);
    C.end = t + 0.9;
    laugh(C, t + 1.05, 'l', 5, 0.6, 0.15);
    laugh(C, t + 1.2, 'm', 4, 0.75, 0.21);
  },
  'tomor-mangas': (C, t) => {
    snore(C, t, 'r');
    snore(C, t + 1.95, 'r');
    laugh(C, t + 2.95, 'l', 6, 0.7, 0.14);
    laugh(C, t + 3.1, 'm', 5, 0.8, 0.2);
    bark(C, t + 4.1, 'l', 0.2, 0.6); // it chokes on it
    bark(C, t + 4.36, 'l', 0.18, 0.5);
  },
  // two go on growling. The third one stops, and draws a breath, as a man does
  'tselmeg-mangas': (C, t) => {
    growl(C, t, 'l', 1.9, 0.7);
    growl(C, t + 0.1, 'm', 2.0, 0.85);
    growl(C, t + 0.05, 'r', 0.75, 0.8);
    air(C, t + 2.25, 'r', 0.75, 700, 1100, 0.7, { q: 1.0, att: 0.3 });
  },
  'salkhi-mangas': (C, t) => {
    sneeze(C, t, 'l', 0.8);
    sneeze(C, t + 0.62, 'r', 0.9);
    sneeze(C, t + 1.35, 'm', 1.15);
  },
  // the lullaby
  'suren-mangas': (C, t) => {
    hum(C, t, 'l', BUUVEI, 0.42);
    hum(
      C,
      t + 1.42,
      'm',
      [
        [12, 0.62],
        [9, 0.34],
        [7, 0.96],
      ],
      0.55,
    );
    hum(
      C,
      t + 1.42,
      'r',
      [
        [7, 0.62],
        [4, 0.34],
        [0, 0.96],
      ],
      0.4,
    );
  },
  'erkhem-mangas': (C, t) => {
    bark(C, t, 'l', 0.4);
    teeth(C, t + 0.36);
    bark(C, t + 0.55, 'r', 0.45);
    teeth(C, t + 0.98);
    growl(C, t + 0.95, 'm', 0.7, 1);
    bark(C, t + 1.3, 'l', 0.35);
    teeth(C, t + 1.62, 1.2);
    bark(C, t + 1.65, 'm', 0.6, 1.1);
  },
  // a horse blows through its lips, and then it is not a horse
  'zairan-mangas': (C, t) => {
    air(C, t, 'm', 0.62, 900, 380, 1.9, { flutter: 21, q: 0.9, att: 0.03 });
    air(C, t + 0.72, 'm', 0.4, 700, 300, 1.3, { flutter: 18, q: 0.9 });
    ['l', 'm', 'r'].forEach((h, i) => roar(C, t + 1.15 + i * 0.05, h, 1.9, 0.62));
  },
  // one short growl each
  mirror_mangas_1: (C, t) => ['l', 'm', 'r'].forEach((h, i) => growl(C, t + i * 0.62, h, 0.5, 1)),
  // the same three beats come back, and then all of them howl
  mirror_mangas_2: (C, t) => {
    ['l', 'm', 'r'].forEach((h, i) => growl(C, t + i * 0.5, h, 0.4, 0.9));
    throat(C, t + 1.7, 'l', 2.1, [1.6, 2.9, 3.1, 3.0, 2.2], { v: 0.55, say: 'u', to: 'o', rough: 0.15, breath: 0.8, att: 0.25 });
    throat(C, t + 1.85, 'm', 2.1, [1.8, 3.3, 3.5, 3.4, 2.4], { v: 0.7, say: 'u', to: 'o', rough: 0.15, breath: 0.8, att: 0.25 });
    throat(C, t + 1.78, 'r', 2.1, [1.7, 3.0, 3.25, 3.1, 2.2], { v: 0.5, say: 'u', to: 'o', rough: 0.15, breath: 0.8, att: 0.25 });
  },
  win_mangas: (C, t) => {
    ['l', 'm', 'r'].forEach((h, i) => roar(C, t + i * 0.06, h, 1.7, 0.66));
    throat(C, t + 2.25, 'm', 0.95, [1.15, 1.5, 1.2, 0.8], { v: 0.95, say: 'o', to: 'a', rough: 1.4, breath: 0.4, att: 0.02, rel: 0.25 });
  },
  // it goes over backwards: three roars that sink, one after another. The ground cuts them off (js/cries.js)
  fall_mangas: (C, t) => {
    const down = [1.9, 2.1, 1.7, 1.25, 0.8, 0.5];
    throat(C, t, 'm', 2.2, down, { v: 0.95, say: 'a', to: 'o', rough: 1.2, breath: 1.5, att: 0.03, rel: 0.5 });
    throat(C, t + 0.09, 'l', 2.0, down, { v: 0.6, say: 'e', to: 'u', rough: 0.7, breath: 1.6, att: 0.04, rel: 0.5 });
    throat(C, t + 0.2, 'r', 2.1, down, { v: 0.55, say: 'a', to: 'u', rough: 0.8, breath: 1.4, att: 0.05, rel: 0.5 });
  },
  lose_mangas: (C, t) => {
    throat(C, t, 'l', 0.6, [3.2, 3.6, 2.6], { v: 0.4, say: 'u', rough: 0.1, breath: 0.6 });
    throat(C, t + 0.7, 'm', 0.95, [3.4, 3.7, 2.2], { v: 0.42, say: 'u', to: 'm', rough: 0.15, breath: 0.7 });
  },
};
CUES.line_mangas = CUES.mirror_mangas_1;
/** play the sound of a line; src collects what has to be stopped. Returns how long it lasts, in seconds */
export function cue(S, id, t, out, src = []) {
  const f = CUES[id] || CUES[id.replace(/_\d$/, '')];
  if (!f) return 0;
  const C = { S, x: S.x, nb: S.nb, out, src, end: t };
  f(C, t);
  return C.end - t;
}
