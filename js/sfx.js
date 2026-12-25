// Synthesised effects. Each is built in layers, like a sound designer would: a click, a body, a texture, a tail.
const R = Math.random,
  rnd = (a, b) => a + R() * (b - a);
/** S is the Sound; t start time; v loudness; o where it goes */
const click = (S, t, v, o, f = 5200) => S.noise(t, 0.012, f, f * 0.6, 0.4, v, 'highpass', o);
const thud = (S, t, d, f, v, o) => {
  S.tone(t, d, f * 1.9, f * 0.62, v, 'sine', o);
  S.tone(t, d * 0.5, f * 3.1, f, v * 0.4, 'triangle', o);
};
const ring = (S, t, d, base, v, o, parts = [1, 2.76, 5.4, 8.93]) =>
  parts.forEach((m, i) => S.tone(t, d / (1 + i * 0.55), base * m * rnd(0.99, 1.01), base * m * 0.995, v / (1 + i * 0.8), 'sine', o));
const skin = (S, t, d, f, v, o) =>
  [1, 1.59, 2.14, 2.65].forEach((m, i) => S.tone(t, d / (1 + i * 0.9), f * m * 1.25, f * m, v / (1 + i * 1.3), 'sine', o));
const grit = (S, t, n, span, v, o) => {
  for (let i = 0; i < n; i++) S.noise(t + R() * R() * span, 0.03 + R() * 0.04, rnd(700, 3400), 500, 3, v * rnd(0.3, 1), 'bandpass', o);
};
const throat = (S, t, d, f, v, o, forms = [520, 980, 2300]) => {
  // a rough voice: buzzing cords through a mouth
  const x = S.x,
    a = x.createGain(),
    c = x.createOscillator(),
    c2 = x.createOscillator(),
    am = x.createOscillator(),
    ag = x.createGain(),
    mx = x.createGain();
  c.type = c2.type = 'sawtooth';
  c.frequency.setValueAtTime(f * 0.8, t);
  c.frequency.linearRampToValueAtTime(f * 1.25, t + d * 0.3);
  c.frequency.linearRampToValueAtTime(f * 0.7, t + d);
  c2.frequency.setValueAtTime(f * 0.53, t);
  c2.frequency.linearRampToValueAtTime(f * 0.44, t + d);
  am.frequency.value = rnd(24, 34);
  ag.gain.value = 0.45;
  mx.gain.value = 0.6;
  am.connect(ag).connect(mx.gain);
  c.connect(mx);
  c2.connect(mx);
  forms.forEach((q, i) => {
    const b = x.createBiquadFilter(),
      g = x.createGain();
    b.type = 'bandpass';
    b.Q.value = 4 + i;
    b.frequency.setValueAtTime(q * 0.7, t);
    b.frequency.linearRampToValueAtTime(q * 1.15, t + d * 0.35);
    b.frequency.linearRampToValueAtTime(q * 0.75, t + d);
    g.gain.value = 1.5 / (1 + i);
    mx.connect(b).connect(g).connect(a);
  });
  a.connect(o);
  a.gain.setValueAtTime(0.0001, t);
  a.gain.linearRampToValueAtTime(v, t + d * 0.12);
  a.gain.setValueAtTime(v, t + d * 0.55);
  a.gain.exponentialRampToValueAtTime(0.001, t + d);
  [c, c2, am].forEach((q) => {
    q.start(t);
    q.stop(t + d + 0.02);
  });
};
const crowd = (S, t, d, v, o, up = 1) => {
  for (let i = 0; i < 11; i++) {
    const f = i % 3 ? rnd(150, 230) : rnd(260, 400),
      s = t + R() * 0.22;
    throatless(S, s, d * rnd(0.6, 1), f, v * rnd(0.4, 1) * 0.16, o, up);
  }
  S.noise(t, d, 1100, 900, 0.5, v * 0.16, 'bandpass', o);
  if (up)
    for (let i = 0; i < 26; i++) S.noise(t + 0.15 + R() * d * 0.8, 0.02, rnd(1200, 2600), 900, 1.4, v * rnd(0.1, 0.28), 'bandpass', o);
};
const throatless = (S, t, d, f, v, o, up) => {
  const x = S.x,
    c = x.createOscillator(),
    b = x.createBiquadFilter(),
    b2 = x.createBiquadFilter(),
    g = x.createGain();
  c.type = 'sawtooth';
  c.frequency.setValueAtTime(f * 0.92, t);
  c.frequency.linearRampToValueAtTime(f * (up ? 1.16 : 1.03), t + d * 0.3);
  c.frequency.linearRampToValueAtTime(f * (up ? 1.02 : 0.82), t + d);
  b.type = b2.type = 'bandpass';
  b.frequency.value = up ? rnd(620, 820) : 430;
  b.Q.value = 3;
  b2.frequency.value = up ? rnd(1100, 1500) : 820;
  b2.Q.value = 4;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(v, t + 0.12);
  g.gain.exponentialRampToValueAtTime(0.0008, t + d);
  c.connect(b).connect(g);
  c.connect(b2).connect(g);
  g.connect(o);
  c.start(t);
  c.stop(t + d + 0.02);
};

export const SYNTH = {
  punch_l(S, t, v, o) {
    click(S, t, 0.4 * v, o);
    S.noise(t, 0.055, 2600 * rnd(0.9, 1.15), 700, 0.8, 0.6 * v, 'bandpass', o);
    thud(S, t, 0.1, 92, 0.55 * v, o);
  },
  punch_h(S, t, v, o) {
    click(S, t, 0.7 * v, o, 3800);
    S.noise(t, 0.11, 1700, 260, 0.6, 0.95 * v, 'bandpass', o);
    S.noise(t + 0.012, 0.05, 4600, 2200, 0.8, 0.4 * v, 'bandpass', o);
    thud(S, t, 0.26, 62, 1.05 * v, o);
    grit(S, t + 0.03, 3, 0.1, 0.12 * v, o);
  },
  kick_h(S, t, v, o) {
    click(S, t, 0.5 * v, o, 2600);
    S.noise(t, 0.09, 1100, 180, 0.7, 1.1 * v, 'bandpass', o);
    S.noise(t + 0.01, 0.035, 3100, 1800, 1.6, 0.5 * v, 'bandpass', o);
    thud(S, t, 0.3, 52, 1.1 * v, o);
  },
  armor(S, t, v, o) {
    for (let i = 0; i < 6; i++) ring(S, t + i * rnd(0.006, 0.022), rnd(0.08, 0.22), rnd(1150, 2500), 0.085 * v, o, [1, 1.47, 2.09, 2.56]);
    S.noise(t, 0.05, 6200, 3400, 1.2, 0.32 * v, 'bandpass', o);
    thud(S, t, 0.12, 110, 0.3 * v, o);
  },
  hide(S, t, v, o) {
    thud(S, t, 0.3, 46, 1.0 * v, o);
    S.noise(t, 0.16, 620, 130, 0.8, 0.9 * v, 'bandpass', o);
    grit(S, t, 7, 0.16, 0.3 * v, o);
  },
  slash(S, t, v, o) {
    S.noise(t, 0.13, 8200, 2100, 1.4, 0.6 * v, 'bandpass', o);
    S.noise(t + 0.02, 0.1, 1300, 500, 1.2, 0.45 * v, 'bandpass', o);
    ring(S, t, 0.34, rnd(1900, 2250), 0.1 * v, o, [1, 1.5, 2.32, 3.1]);
    thud(S, t, 0.13, 74, 0.5 * v, o);
  },
  block(S, t, v, o) {
    S.noise(t, 0.06, 1500, 420, 0.9, 0.55 * v, 'bandpass', o);
    thud(S, t, 0.11, 118, 0.42 * v, o);
    S.noise(t + 0.02, 0.05, 3000, 1500, 1, 0.12 * v, 'bandpass', o);
  },
  block_steel(S, t, v, o) {
    click(S, t, 0.5 * v, o, 7000);
    ring(S, t, 0.55, rnd(1500, 1900), 0.15 * v, o, [1, 1.34, 2.41, 3.37, 4.86]);
    S.noise(t, 0.05, 7000, 4200, 1, 0.35 * v, 'bandpass', o);
  },
  swing_l(S, t, v, o) {
    S.noise(t, 0.12, 650 * rnd(0.9, 1.2), 2100, 1.5, 0.16 * v, 'bandpass', o);
    S.noise(t + 0.03, 0.07, 3000, 1400, 0.8, 0.05 * v, 'bandpass', o);
  },
  swing_h(S, t, v, o) {
    S.noise(t, 0.2, 300 * rnd(0.9, 1.15), 1300, 1.3, 0.3 * v, 'bandpass', o);
    S.noise(t + 0.05, 0.13, 2200, 700, 1, 0.1 * v, 'bandpass', o);
  },
  swing_blade(S, t, v, o) {
    S.noise(t, 0.16, 2400, 6800, 3.2, 0.2 * v, 'bandpass', o);
    S.noise(t + 0.02, 0.14, 900, 2600, 2, 0.15 * v, 'bandpass', o);
    S.tone(t + 0.03, 0.22, 3150, 2900, 0.018 * v, 'sine', o);
  },
  step_grass(S, t, v, o) {
    S.noise(t, 0.07, rnd(1500, 2300), 700, 0.8, 0.1 * v, 'bandpass', o);
    S.noise(t + 0.03, 0.06, rnd(3200, 4600), 2200, 1, 0.06 * v, 'bandpass', o);
    S.tone(t, 0.06, 105, 60, 0.13 * v, 'sine', o);
  },
  step_snow(S, t, v, o) {
    for (let i = 0; i < 6; i++)
      S.noise(t + i * 0.012 * rnd(0.6, 1.4), 0.022, rnd(1900, 4200), 1500, 2.4, 0.13 * v * rnd(0.5, 1), 'bandpass', o);
    S.tone(t, 0.06, 95, 55, 0.1 * v, 'sine', o);
  },
  step_ash(S, t, v, o) {
    grit(S, t, 5, 0.08, 0.17 * v, o);
    S.noise(t, 0.06, 800, 300, 0.9, 0.13 * v, 'bandpass', o);
    S.tone(t, 0.07, 92, 48, 0.15 * v, 'sine', o);
  },
  step_heavy(S, t, v, o) {
    thud(S, t, 0.26, 34, 0.55 * v, o);
    S.noise(t, 0.14, 420, 110, 0.8, 0.35 * v, 'bandpass', o);
    grit(S, t + 0.03, 5, 0.2, 0.12 * v, o);
  },
  cloth(S, t, v, o) {
    for (let i = 0; i < 3; i++) S.noise(t + i * 0.035, 0.06, rnd(700, 1300), rnd(1600, 2400), 1.1, 0.12 * v, 'bandpass', o);
  },
  jingle(S, t, v, o) {
    for (let i = 0; i < 7; i++) ring(S, t + R() * 0.16, rnd(0.12, 0.3), rnd(3100, 5600), 0.022 * v, o, [1, 1.51, 2.27]);
  },
  plates(S, t, v, o) {
    for (let i = 0; i < 5; i++) ring(S, t + R() * 0.12, rnd(0.03, 0.08), rnd(1700, 3400), 0.034 * v, o, [1, 1.47, 2.1]);
    S.noise(t, 0.09, 4200, 2600, 1.4, 0.05 * v, 'bandpass', o);
  },
  land(S, t, v, o) {
    thud(S, t, 0.13, 66, 0.5 * v, o);
    S.noise(t, 0.09, 800, 240, 0.8, 0.3 * v, 'bandpass', o);
    S.noise(t + 0.02, 0.12, 2600, 1100, 0.7, 0.06 * v, 'bandpass', o);
  },
  bodyfall(S, t, v, o) {
    thud(S, t, 0.24, 50, 0.95 * v, o);
    S.noise(t, 0.14, 560, 130, 0.7, 0.7 * v, 'bandpass', o);
    thud(S, t + 0.09, 0.14, 66, 0.45 * v, o);
    S.noise(t + 0.05, 0.3, 1800, 500, 0.6, 0.1 * v, 'bandpass', o);
    grit(S, t + 0.06, 5, 0.25, 0.12 * v, o);
  },
  slam(S, t, v, o) {
    click(S, t, 0.8 * v, o, 1800);
    thud(S, t, 0.75, 31, 1.3 * v, o);
    S.noise(t, 0.4, 520, 60, 0.5, 1.1 * v, 'bandpass', o);
    grit(S, t + 0.05, 18, 0.8, 0.3 * v, o);
    S.noise(t + 0.08, 0.7, 1500, 260, 0.5, 0.18 * v, 'bandpass', o);
  },
  stomp(S, t, v, o) {
    thud(S, t, 0.6, 33, 1.25 * v, o);
    S.noise(t, 0.28, 420, 70, 0.5, 0.95 * v, 'bandpass', o);
    grit(S, t + 0.04, 14, 0.6, 0.28 * v, o);
  },
  // ---- somebody was read (js/callout.js)
  /** counter: a blade that meets a blade, short and sharp */
  counter(S, t, v, o) {
    click(S, t, 0.8 * v, o, 7600);
    S.noise(t, 0.035, 5200, 2400, 0.9, 0.9 * v, 'bandpass', o);
    ring(S, t, 0.42, rnd(2050, 2250), 0.17 * v, o, [1, 1.41, 2.27, 3.62]);
    S.noise(t + 0.045, 0.05, 3300, 1500, 1.6, 0.5 * v, 'bandpass', o);
    thud(S, t, 0.12, 120, 0.4 * v, o);
  },
  /** punish: the great drum of a camp, struck once, and wood that breaks on top of it */
  punish(S, t, v, o) {
    click(S, t, 0.7 * v, o, 3000);
    for (let i = 0; i < 4; i++) S.noise(t + i * i * 0.009, 0.05, rnd(900, 2600), 380, 1.8, (0.95 - i * 0.16) * v, 'bandpass', o);
    skin(S, t + 0.012, 1.15, 47, 1.15 * v, o);
    S.tone(t, 0.8, 74, 27, 1.1 * v, 'sine', o, 0.004);
    S.noise(t + 0.01, 0.42, 420, 60, 0.6, 0.85 * v, 'lowpass', o);
    skin(S, t + 0.16, 0.7, 52, 0.4 * v, o);
    ring(S, t, 0.7, 640, 0.09 * v, o, [1, 1.52, 2.44]);
  },
  // ---- weight: what is felt under a blow, and what the ground, the armour and the air do about it
  sub_l(S, t, v, o) {
    S.tone(t, 0.2, 92, 40, 0.75 * v, 'sine', o);
    S.noise(t, 0.09, 260, 70, 0.7, 0.5 * v, 'lowpass', o);
  },
  sub_h(S, t, v, o) {
    S.tone(t, 0.62, 78, 25, 1.15 * v, 'sine', o, 0.004);
    S.tone(t, 0.2, 140, 45, 0.5 * v, 'triangle', o);
    S.noise(t, 0.34, 190, 45, 0.6, 0.9 * v, 'lowpass', o);
  },
  crack(S, t, v, o) {
    for (let i = 0; i < 6; i++) S.noise(t + i * i * 0.011, 0.045, rnd(500, 1900), 260, 2.2, 0.75 * v * (1 - i * 0.1), 'bandpass', o);
    S.noise(t + 0.02, 0.5, 300, 60, 0.7, 0.7 * v, 'lowpass', o);
    grit(S, t + 0.08, 9, 0.7, 0.26 * v, o);
  },
  bounce(S, t, v, o) {
    thud(S, t, 0.14, 58, 0.6 * v, o);
    S.noise(t, 0.09, 520, 170, 0.8, 0.4 * v, 'bandpass', o);
  },
  skid(S, t, v, o) {
    S.noise(t, 0.36, 900, 340, 0.8, 0.34 * v, 'bandpass', o);
    grit(S, t, 7, 0.34, 0.14 * v, o);
  },
  edge(S, t, v, o) {
    thud(S, t, 0.5, 36, 1.1 * v, o);
    S.noise(t, 0.34, 700, 90, 0.5, 1.0 * v, 'bandpass', o);
    for (let i = 0; i < 4; i++) S.noise(t + 0.03 + i * 0.05, 0.06, rnd(400, 1100), 240, 2.5, 0.5 * v, 'bandpass', o);
    grit(S, t + 0.12, 12, 0.9, 0.24 * v, o);
  },
  shrug(S, t, v, o) {
    // it lands on him the way it would land on a post
    thud(S, t, 0.34, 41, 1.0 * v, o);
    S.noise(t, 0.12, 300, 90, 0.8, 0.8 * v, 'lowpass', o);
    S.noise(t + 0.03, 0.16, 3600, 6200, 2.6, 0.1 * v, 'bandpass', o);
  },
  shatter(S, t, v, o) {
    for (let i = 0; i < 9; i++) ring(S, t + R() * R() * 0.5, rnd(0.06, 0.2), rnd(1300, 3600), 0.075 * v, o, [1, 1.47, 2.09]);
    S.noise(t, 0.08, 4200, 1800, 1, 0.5 * v, 'bandpass', o);
    for (let i = 0; i < 4; i++) S.noise(t + i * 0.02, 0.03, rnd(900, 1700), 600, 3, 0.4 * v, 'bandpass', o);
  },
  rip(S, t, v, o) {
    for (let i = 0; i < 11; i++) S.noise(t + i * 0.018, 0.024, 1500 + i * 210, 1300 + i * 200, 2.2, 0.3 * v * rnd(0.6, 1), 'bandpass', o);
    S.noise(t + 0.02, 0.22, 2600, 5200, 1.4, 0.16 * v, 'bandpass', o);
  },
  cutline(S, t, v, o) {
    // thin, clean, and then nothing
    click(S, t, 0.5 * v, o, 8200);
    S.noise(t, 0.07, 9200, 5200, 2.4, 0.4 * v, 'bandpass', o);
    ring(S, t, 0.5, 3320, 0.07 * v, o, [1, 1.503]);
  },
  whistle(S, t, v, o) {
    S.tone(t, 0.16, 2900, 1750, 0.05 * v, 'sine', o, 0.03);
    S.noise(t, 0.17, 4200, 2100, 11, 0.3 * v, 'bandpass', o);
  },
  pin(S, t, v, o) {
    click(S, t, 0.5 * v, o, 2600);
    thud(S, t, 0.08, 150, 0.45 * v, o);
    for (let i = 0; i < 4; i++) S.tone(t + 0.02 + i * 0.03, 0.03, 230 - i * 12, 205 - i * 12, 0.13 * v * (1 - i * 0.2), 'triangle', o);
  },
  trample(S, t, v, o) {
    [0, 0.07, 0.17, 0.26, 0.33].forEach((d) => {
      thud(S, t + d, 0.16, rnd(44, 58), 0.8 * v, o);
      S.noise(t + d, 0.07, 760, 200, 1, 0.5 * v, 'bandpass', o);
    });
    grit(S, t + 0.05, 7, 0.5, 0.2 * v, o);
  },
  wrong(S, t, v, o) {
    // a breath going the wrong way, and a drum that answers before it is struck
    S.noise(t, 0.6, 500, 2600, 4, 0.22 * v, 'bandpass', o);
    S.tone(t, 0.7, 311, 293, 0.05 * v, 'sine', o, 0.4);
    S.tone(t, 0.7, 329, 330, 0.05 * v, 'sine', o, 0.4);
    skin(S, t + 0.42, 0.4, 58, 0.5 * v, o);
  },
  sag(S, t, v, o) {
    S.tone(t, 1.1, 66, 24, 1.0 * v, 'sine', o, 0.25);
    S.noise(t, 1.0, 420, 60, 0.8, 0.5 * v, 'lowpass', o);
  },
  shelf(S, t, v, o) {
    for (let i = 0; i < 5; i++) ring(S, t + R() * 0.3, 0.1, rnd(1500, 2600), 0.06 * v, o, [1, 1.71, 2.9]);
    for (let i = 0; i < 4; i++) S.noise(t + R() * 0.3, 0.03, rnd(500, 1000), 400, 3, 0.4 * v, 'bandpass', o);
  },
  bow(S, t, v, o) {
    S.tone(t, 0.16, 210, 172, 0.42 * v, 'triangle', o);
    S.tone(t, 0.1, 630, 510, 0.13 * v, 'triangle', o);
    click(S, t, 0.35 * v, o, 2400);
    S.noise(t + 0.015, 0.22, 5200, 2300, 3.4, 0.22 * v, 'bandpass', o);
  },
  bow_draw(S, t, v, o) {
    for (let i = 0; i < 9; i++) S.noise(t + i * 0.035 + R() * 0.015, 0.025, rnd(500, 900) + i * 45, 480, 9, 0.34 * v, 'bandpass', o);
  },
  sheath(S, t, v, o) {
    S.noise(t, 0.26, 2600, 6800, 5, 0.3 * v, 'bandpass', o);
    ring(S, t + 0.16, 0.9, 2350, 0.075 * v, o, [1, 1.5, 2.32, 3.1]);
  },
  // ---- the last sound of a match: each stands alone in the quiet, so each has an edge, a body and a tail
  scabbard(S, t, v, o) {
    // the point finds the mouth
    S.noise(t, 0.02, 3400, 2200, 3, 0.4 * v, 'bandpass', o);
    S.tone(t, 0.07, 610, 480, 0.16 * v, 'triangle', o);
    ring(S, t + 0.004, 0.5, 2740, 0.03 * v, o, [1, 1.49, 2.3]);
  },
  slide(S, t, v, o) {
    // steel going home along lacquered wood: slow, then slower
    const x = S.x,
      s = x.createBufferSource(),
      f = x.createBiquadFilter(),
      a = x.createGain();
    s.buffer = S.nb;
    s.loop = true;
    f.type = 'bandpass';
    f.Q.value = 3.5;
    f.frequency.setValueAtTime(5200, t);
    f.frequency.exponentialRampToValueAtTime(1900, t + 0.6);
    a.gain.setValueAtTime(0.0001, t);
    a.gain.linearRampToValueAtTime(0.2 * v, t + 0.12);
    a.gain.linearRampToValueAtTime(0.13 * v, t + 0.45);
    a.gain.exponentialRampToValueAtTime(0.0008, t + 0.62);
    s.connect(f).connect(a).connect(o);
    s.start(t, R());
    s.stop(t + 0.65);
    ring(S, t + 0.05, 0.6, 3180, 0.014 * v, o, [1, 1.5]);
  },
  sheathed(S, t, v, o) {
    // the click
    click(S, t, 0.9 * v, o, 6400);
    S.noise(t + 0.003, 0.03, 2600, 1500, 1.6, 0.8 * v, 'bandpass', o);
    S.tone(t, 0.06, 1180, 820, 0.3 * v, 'square', o);
    thud(S, t + 0.004, 0.16, 104, 0.7 * v, o);
    ring(S, t + 0.006, 2.4, 1870, 0.085 * v, o, [1, 1.502, 2.32, 3.9]);
    S.tone(t + 0.01, 1.3, 58, 38, 0.5 * v, 'sine', o, 0.01);
  },
  stamp(S, t, v, o) {
    thud(S, t, 0.95, 29, 1.5 * v, o);
    S.noise(t, 0.06, 1500, 300, 0.7, 1.0 * v, 'bandpass', o);
    S.noise(t + 0.01, 0.5, 260, 45, 0.6, 1.0 * v, 'lowpass', o);
    for (let i = 0; i < 5; i++) S.noise(t + 0.05 + i * i * 0.016, 0.04, rnd(600, 2000), 280, 2.2, 0.55 * v, 'bandpass', o);
    grit(S, t + 0.25, 12, 1.1, 0.24 * v, o);
  },
  arrowfall(S, t, v, o) {
    click(S, t, 0.7 * v, o, 3200);
    thud(S, t, 0.34, 62, 1.1 * v, o);
    S.noise(t, 0.06, 1100, 260, 0.8, 0.8 * v, 'bandpass', o);
    for (let i = 0; i < 11; i++)
      S.tone(t + 0.015 + i * 0.034, 0.034, 214 - i * 3, 200 - i * 3, 0.2 * v * (1 - i / 11), i % 2 ? 'triangle' : 'sine', o); // the shaft shivers
  },
  onebeat(S, t, v, o) {
    skin(S, t, 1.9, 47, 1.35 * v, o);
    click(S, t, 0.35 * v, o, 1200);
    S.noise(t, 0.07, 900, 240, 0.7, 0.7 * v, 'bandpass', o);
    S.tone(t + 0.05, 2.2, 98, 92, 0.11 * v, 'sine', o, 0.7); // and something hums the note back
    S.tone(t + 0.05, 2.2, 103.5, 97, 0.09 * v, 'sine', o, 0.9);
  },
  wings(S, t, v, o) {
    [0, 0.13, 0.25, 0.36, 0.47].forEach((d, i) => {
      S.noise(t + d, 0.1, 480, 1300, 1.1, (0.4 - i * 0.05) * v, 'bandpass', o);
      S.noise(t + d + 0.05, 0.05, 1900, 900, 1.4, 0.13 * v, 'bandpass', o);
    });
  },
  oneclap(S, t, v, o) {
    // two big dry palms, once, and the field gives it back
    click(S, t, 1.0 * v, o, 3600);
    S.noise(t, 0.05, 1500, 700, 0.9, 1.3 * v, 'bandpass', o);
    S.noise(t + 0.004, 0.022, 3800, 2600, 1.2, 0.8 * v, 'bandpass', o);
    thud(S, t, 0.2, 96, 0.8 * v, o);
    S.noise(t + 0.24, 0.12, 1100, 600, 1.2, 0.14 * v, 'bandpass', o);
    S.noise(t + 0.43, 0.12, 900, 500, 1.2, 0.07 * v, 'bandpass', o);
    S.tone(t + 0.01, 1.2, 52, 38, 0.5 * v, 'sine', o, 0.01);
  },
  jaws(S, t, v, o) {
    click(S, t, 1.0 * v, o, 2300);
    S.noise(t, 0.035, 1300, 620, 2.4, 1.1 * v, 'bandpass', o);
    S.noise(t + 0.018, 0.03, 2100, 900, 2.2, 0.7 * v, 'bandpass', o); // the other row of teeth
    thud(S, t, 0.5, 40, 1.2 * v, o);
    throat(S, t + 0.12, 1.5, 44, 0.24 * v, o, [240, 610, 1400]);
  },
  pour(S, t, v, o) {
    // a thin thread of tea on hard ground, that thins out and ends in drops
    S.noise(t, 0.62, 2300, 1300, 1.8, 0.4 * v, 'bandpass', o);
    for (let i = 0; i < 16; i++)
      S.tone(t + (i / 16) ** 0.8 * 0.75, 0.035, rnd(420, 900), rnd(900, 1700), 0.07 * v * (1 - i / 26), 'sine', o);
  },
  lastdrop(S, t, v, o) {
    // one drop into a full bowl, in a quiet room
    S.tone(t, 0.05, 620, 1500, 0.34 * v, 'sine', o);
    S.tone(t + 0.045, 0.22, 1320, 1240, 0.13 * v, 'sine', o);
    ring(S, t, 1.9, 940, 0.05 * v, o, [1, 2.71, 5.1]);
    S.tone(t, 1.5, 54, 40, 0.42 * v, 'sine', o, 0.03);
  },
  falcon(S, t, v, o) {
    for (const [d, f] of [
      [0, 3100],
      [0.17, 2950],
      [0.33, 2700],
    ]) {
      S.tone(t + d, 0.19, f, f * 0.74, 0.1 * v, 'sawtooth', o);
      S.noise(t + d, 0.16, f, f * 0.8, 9, 0.16 * v, 'bandpass', o);
    }
  },
  horse(S, t, v, o) {
    for (let b = 0; b < 3; b++)
      [0, 0.085, 0.17].forEach((d) => {
        const q = t + b * 0.36 + d;
        thud(S, q, 0.08, 78, 0.42 * v, o);
        S.noise(q, 0.05, 1100, 300, 1.1, 0.4 * v, 'bandpass', o);
      });
    for (let i = 0; i < 6; i++) ring(S, t + i * 0.17, 0.08, 3800, 0.012 * v, o, [1, 1.5]);
  },
  wolf(S, t, v, o) {
    const x = S.x;
    for (const [m, g] of [
      [1, 0.24],
      [1.007, 0.16],
      [2, 0.05],
    ]) {
      const c = x.createOscillator(),
        b = x.createBiquadFilter(),
        a = x.createGain();
      c.type = 'sawtooth';
      b.type = 'bandpass';
      b.Q.value = 5;
      b.frequency.setValueAtTime(420 * m, t);
      b.frequency.linearRampToValueAtTime(760 * m, t + 0.3);
      c.frequency.setValueAtTime(255 * m, t);
      c.frequency.exponentialRampToValueAtTime(495 * m, t + 0.26);
      c.frequency.linearRampToValueAtTime(470 * m, t + 0.8);
      c.frequency.exponentialRampToValueAtTime(330 * m, t + 1.2);
      a.gain.setValueAtTime(0.0001, t);
      a.gain.linearRampToValueAtTime(g * v, t + 0.12);
      a.gain.setValueAtTime(g * v, t + 0.7);
      a.gain.exponentialRampToValueAtTime(0.0008, t + 1.25);
      c.connect(b).connect(a).connect(o);
      c.start(t);
      c.stop(t + 1.3);
    }
    S.noise(t, 1.1, 1400, 2600, 2, 0.1 * v, 'bandpass', o);
  },
  drum(S, t, v, o) {
    skin(S, t, 0.75, 68, 0.95 * v, o);
    click(S, t, 0.3 * v, o, 1500);
    S.noise(t, 0.05, 1300, 400, 0.8, 0.45 * v, 'bandpass', o);
    SYNTH.jingle(S, t + 0.015, 0.8 * v, o);
  },
  bolt(S, t, v, o) {
    S.noise(t, 0.05, 8000, 5000, 0.3, 1.1 * v, 'highpass', o);
    for (let i = 0; i < 7; i++) S.noise(t + i * 0.022 * rnd(0.5, 1.5), 0.04, rnd(1500, 6500), 900, 0.7, 0.55 * v, 'bandpass', o);
    thud(S, t, 0.5, 40, 0.9 * v, o);
    S.noise(t + 0.05, 1.7, 650, 45, 0.4, 0.95 * v, 'lowpass', o);
    S.noise(t + 0.35, 1.2, 240, 50, 0.5, 0.6 * v, 'lowpass', o);
  },
  fire(S, t, v, o) {
    S.noise(t, 0.32, 380, 1300, 0.5, 0.42 * v, 'bandpass', o);
    S.noise(t, 0.3, 150, 90, 0.6, 0.5 * v, 'lowpass', o);
    grit(S, t, 5, 0.3, 0.14 * v, o);
  },
  roar(S, t, v, o) {
    throat(S, t, 1.5, 78, 0.85 * v, o);
    throat(S, t + 0.06, 1.35, 104, 0.5 * v, o, [640, 1250, 2700]);
    throat(S, t + 0.12, 1.4, 59, 0.6 * v, o, [380, 760, 1900]);
    S.noise(t, 1.3, 500, 260, 0.5, 0.35 * v, 'bandpass', o);
  },
  vanish(S, t, v, o) {
    S.noise(t, 0.42, 420, 6200, 2.4, 0.3 * v, 'bandpass', o);
    S.noise(t + 0.1, 0.4, 3000, 5200, 6, 0.1 * v, 'bandpass', o);
    S.tone(t, 0.4, 880, 1760, 0.03 * v, 'sine', o);
  },
  super1(S, t, v, o) {
    S.noise(t, 0.4, 260, 3600, 0.9, 0.45 * v, 'bandpass', o);
    skin(S, t, 0.5, 74, 0.8 * v, o);
    S.tone(t, 0.5, 110, 220, 0.14 * v, 'sawtooth', o);
  },
  super2(S, t, v, o) {
    S.noise(t, 0.7, 220, 4600, 0.8, 0.5 * v, 'bandpass', o);
    skin(S, t, 0.7, 62, 0.95 * v, o);
    skin(S, t + 0.2, 0.8, 62, 0.95 * v, o);
    throat(S, t + 0.05, 1.0, 82, 0.35 * v, o, [330, 990, 1650]);
    S.tone(t, 0.8, 82, 246, 0.16 * v, 'sawtooth', o);
  },
  super3(S, t, v, o) {
    S.noise(t, 1.0, 5200, 180, 0.7, 0.5 * v, 'bandpass', o);
    [0, 0.24, 0.42].forEach((d, i) => skin(S, t + d, 1.1, 50, (1 + i * 0.1) * v, o));
    [82, 123, 164].forEach((f, i) => throat(S, t + 0.1 + i * 0.04, 1.6, f, 0.28 * v, o, [330, 990, 1640]));
    ring(S, t + 0.42, 1.8, 246, 0.1 * v, o);
  },
  ko(S, t, v, o) {
    SYNTH.slam(S, t, 1.0 * v, o);
    ring(S, t, 2.4, 131, 0.22 * v, o, [1, 2.0, 2.76, 4.1, 5.4]);
    S.tone(t, 1.8, 62, 40, 0.7 * v, 'sine', o);
  },
  horn(S, t, v, o) {
    const x = S.x,
      a = x.createGain(),
      l = x.createBiquadFilter();
    l.type = 'lowpass';
    l.frequency.setValueAtTime(260, t);
    l.frequency.linearRampToValueAtTime(1500, t + 0.5);
    l.frequency.linearRampToValueAtTime(500, t + 1.7);
    for (const [m, g] of [
      [1, 0.4],
      [1.5, 0.16],
      [2, 0.2],
      [3, 0.08],
    ]) {
      const c = x.createOscillator(),
        q = x.createGain();
      c.type = 'sawtooth';
      c.frequency.setValueAtTime(110 * m, t);
      c.frequency.linearRampToValueAtTime(147 * m, t + 0.32);
      c.detune.value = rnd(-7, 7);
      q.gain.value = g;
      c.connect(q).connect(l);
      c.start(t);
      c.stop(t + 1.9);
    }
    l.connect(a).connect(o);
    a.gain.setValueAtTime(0.0001, t);
    a.gain.linearRampToValueAtTime(0.42 * v, t + 0.25);
    a.gain.setValueAtTime(0.42 * v, t + 1.2);
    a.gain.exponentialRampToValueAtTime(0.001, t + 1.85);
  },
  gong(S, t, v, o) {
    ring(S, t, 2.6, 98, 0.3 * v, o, [1, 1.52, 2.06, 2.74, 3.4, 4.3]);
    S.noise(t, 0.4, 900, 300, 0.6, 0.3 * v, 'bandpass', o);
  },
  full(S, t, v, o) {
    [523, 784, 1047, 1568].forEach((f, i) => ring(S, t + i * 0.055, 0.6, f, 0.05 * v, o, [1, 2.01]));
    S.noise(t, 0.3, 2600, 6400, 3, 0.06 * v, 'bandpass', o);
  },
  cheer(S, t, v, o) {
    crowd(S, t, 2.1, v, o, 1);
  },
  ooh(S, t, v, o) {
    crowd(S, t, 0.95, v, o, 0);
  },
  wind(S, t, v, o) {
    S.noise(t, 0.55, 260, 2600, 1.1, 0.5 * v, 'bandpass', o);
    S.noise(t + 0.05, 0.5, 900, 5200, 2.4, 0.22 * v, 'bandpass', o);
    S.noise(t, 0.4, 140, 90, 0.6, 0.4 * v, 'lowpass', o);
  },
  strand(S, t, v, o) {
    S.tone(t, 0.22, 1318, 1245, 0.22 * v, 'triangle', o);
    S.tone(t, 0.14, 2637, 2400, 0.1 * v, 'sine', o);
    click(S, t, 0.4 * v, o, 6000);
  },
  hoof(S, t, v, o) {
    thud(S, t, 0.09, 84, 0.7 * v, o);
    S.noise(t, 0.045, 1250, 380, 1.4, 0.7 * v, 'bandpass', o);
    S.tone(t, 0.04, 640, 420, 0.16 * v, 'triangle', o);
  },
  neigh(S, t, v, o) {
    const x = S.x,
      c = x.createOscillator(),
      c2 = x.createOscillator(),
      a = x.createGain(),
      b = x.createBiquadFilter(),
      l = x.createOscillator(),
      lg = x.createGain();
    c.type = 'sawtooth';
    c2.type = 'square';
    b.type = 'bandpass';
    b.frequency.value = 1500;
    b.Q.value = 1.1;
    for (const [q, m] of [
      [c, 1],
      [c2, 1.006],
    ]) {
      q.frequency.setValueAtTime(620 * m, t);
      q.frequency.linearRampToValueAtTime(1180 * m, t + 0.16);
      q.frequency.linearRampToValueAtTime(880 * m, t + 0.55);
      q.frequency.exponentialRampToValueAtTime(330 * m, t + 1.15);
    }
    l.frequency.setValueAtTime(13, t);
    l.frequency.linearRampToValueAtTime(8, t + 1.1);
    lg.gain.value = 130;
    l.connect(lg);
    lg.connect(c.frequency);
    lg.connect(c2.frequency);
    c.connect(b);
    c2.connect(b);
    b.connect(a).connect(o);
    a.gain.setValueAtTime(0.0001, t);
    a.gain.linearRampToValueAtTime(0.34 * v, t + 0.07);
    a.gain.setValueAtTime(0.34 * v, t + 0.6);
    a.gain.exponentialRampToValueAtTime(0.001, t + 1.2);
    [c, c2, l].forEach((q) => {
      q.start(t);
      q.stop(t + 1.25);
    });
    S.noise(t + 0.9, 0.35, 900, 400, 1, 0.25 * v, 'bandpass', o);
  },
  step_rug(S, t, v, o) {
    S.noise(t, 0.06, 420, 180, 0.8, 0.5 * v, 'lowpass', o);
    thud(S, t, 0.05, 70, 0.3 * v, o);
  },
  splash(S, t, v, o) {
    S.noise(t, 0.22, 900, 3200, 1.2, 0.5 * v, 'bandpass', o);
    for (let i = 0; i < 6; i++) S.tone(t + 0.05 + R() * 0.2, 0.04, rnd(700, 1500), rnd(1500, 2600), 0.05 * v, 'sine', o);
  },
  hiss(S, t, v, o) {
    S.noise(t, 0.1, 1400, 500, 0.8, 0.6 * v, 'bandpass', o);
    S.noise(t + 0.04, 0.6, 6800, 4200, 0.7, 0.25 * v, 'highpass', o);
  },
  sip(S, t, v, o) {
    S.noise(t, 0.32, 1500, 3600, 5, 0.5 * v, 'bandpass', o);
    S.tone(t + 0.36, 0.05, 420, 260, 0.12 * v, 'sine', o);
  },
  knock(S, t, v, o) {
    [0, 0.34, 0.68].forEach((d) => {
      thud(S, t + d, 0.09, 150, 0.7 * v, o);
      S.noise(t + d, 0.03, 900, 400, 1.6, 0.5 * v, 'bandpass', o);
    });
  },
  khuus(S, t, v, o) {
    // one low hummed note with a breath in front of it
    S.noise(t, 0.12, 900, 500, 0.7, 0.18 * v, 'bandpass', o);
    [196, 392, 588].forEach((f, i) => S.tone(t + 0.06, 0.62, f * 1.03, f * 0.97, (0.2 * v) / (1 + i * 1.6), i ? 'sine' : 'triangle', o));
  },
  hey_dolgor(S, t, v, o) {
    throat(S, t, 0.16, 262, 0.34 * v, o, [640, 1250, 2700]);
    S.noise(t, 0.1, 1900, 1200, 0.9, 0.22 * v, 'bandpass', o);
  },
  ow_dolgor(S, t, v, o) {
    throat(S, t, 0.24, 230, 0.3 * v, o, [430, 820, 2300]);
    S.noise(t + 0.12, 0.14, 1100, 600, 0.8, 0.12 * v, 'bandpass', o);
  },
  pole(S, t, v, o) {
    // seasoned wood on a body: a knock with a short hollow note, and the weight behind it
    click(S, t, 0.5 * v, o, 2400);
    S.noise(t, 0.05, 1500, 420, 1.2, 0.8 * v, 'bandpass', o);
    [1, 2.7, 5.1].forEach((m, i) =>
      S.tone(t, 0.11 / (1 + i * 0.7), 168 * m * rnd(0.97, 1.03), 160 * m, (0.4 * v) / (1 + i * 1.4), 'triangle', o),
    );
    thud(S, t, 0.24, 54, 0.95 * v, o);
  },
  swing_pole(S, t, v, o) {
    S.noise(t, 0.24, 190 * rnd(0.9, 1.1), 860, 2.2, 0.36 * v, 'bandpass', o);
    S.noise(t + 0.06, 0.16, 1500, 520, 1.4, 0.09 * v, 'bandpass', o);
  },
  plant(S, t, v, o) {
    // two metres of wood put down hard: the knock, the ground under it, and iron that goes on ringing a little
    click(S, t, 0.6 * v, o, 1500);
    [1, 2.4].forEach((m, i) => S.tone(t, 0.16, 118 * m, 108 * m, (0.5 * v) / (1 + i), 'triangle', o));
    thud(S, t, 0.7, 30, 1.2 * v, o);
    S.noise(t, 0.22, 380, 70, 0.6, 0.8 * v, 'bandpass', o);
    ring(S, t + 0.01, 0.6, 910, 0.035 * v, o, [1, 1.52, 2.41]);
    grit(S, t + 0.05, 9, 0.5, 0.2 * v, o);
  },
  hairwind(S, t, v, o) {
    // wind in long hair: many thin whispers that come and go together, and then are not there
    S.noise(t + 0.06, 0.9, 700, 2600, 1.6, 0.26 * v, 'bandpass', o);
    for (let i = 0; i < 7; i++)
      S.noise(t + 0.1 + i * 0.085, 0.42, rnd(2600, 3600), rnd(4200, 6200), 7, 0.16 * v * rnd(0.5, 1), 'bandpass', o);
    S.noise(t + 0.2, 0.7, 240, 150, 0.7, 0.2 * v, 'lowpass', o);
  },
  rope(S, t, v, o) {
    S.noise(t, 0.16, 900, 3400, 2.6, 0.5 * v, 'bandpass', o);
    for (let i = 0; i < 5; i++) S.noise(t + 0.13 + i * 0.022, 0.03, rnd(700, 1200), 600, 6, 0.42 * v, 'bandpass', o); // it bites
  },
  hey_suren(S, t, v, o) {
    // she lets a breath go; she does not shout
    S.noise(t, 0.15, 1500, 900, 0.8, 0.34 * v, 'bandpass', o);
    throat(S, t + 0.02, 0.15, 196, 0.34 * v, o, [560, 1080, 2500]);
  },
  ow_suren(S, t, v, o) {
    throat(S, t, 0.2, 176, 0.32 * v, o, [420, 900, 2300]);
    S.noise(t + 0.08, 0.16, 1000, 520, 0.8, 0.16 * v, 'bandpass', o);
  },
  caught(S, t, v, o) {
    // a palm shuts on an arm: one flat slap, leather under it, and no echo at all
    click(S, t, 0.7 * v, o, 1900);
    S.noise(t, 0.035, 2100, 700, 0.9, 1.0 * v, 'bandpass', o);
    S.noise(t + 0.004, 0.09, 420, 190, 1.1, 0.75 * v, 'bandpass', o);
    thud(S, t, 0.12, 86, 0.6 * v, o);
    S.noise(t + 0.05, 0.13, 900, 620, 9, 0.12 * v, 'bandpass', o); // the wrist wraps creak
  },
  silk(S, t, v, o) {
    // seventeen strips and more, each a little later than the last
    for (let i = 0; i < 6; i++)
      S.noise(t + i * 0.028 * rnd(0.7, 1.3), 0.09, rnd(2400, 3800), rnd(1500, 2300), 2.4, 0.2 * v * rnd(0.5, 1), 'bandpass', o);
    S.noise(t, 0.2, 1300, 700, 0.8, 0.12 * v, 'bandpass', o);
  },
  hollow(S, t, v, o) {
    // a beat on a drum without a skin: the hoop knocks, the bottom drops out of it, and then it breathes in
    click(S, t, 0.3 * v, o, 1100);
    [1, 2.3].forEach((m, i) => S.tone(t, 0.09, 96 * m, 82 * m, (0.5 * v) / (1 + i), 'triangle', o));
    S.tone(t, 0.5, 74, 34, 0.9 * v, 'sine', o);
    S.noise(t, 0.1, 340, 120, 0.8, 0.6 * v, 'bandpass', o);
    for (let i = 0; i < 6; i++) S.noise(t + 0.12 + i * 0.07, 0.1, 260 + i * 70, 330 + i * 90, 3, 0.07 * v * (i + 1), 'bandpass', o);
  },
  hush(S, t, v, o) {
    // everything is drawn away, faster and faster, and then there is nothing
    for (let i = 0; i < 9; i++) S.noise(t + i * 0.06, 0.09, 180 * 1.32 ** i, 230 * 1.32 ** i, 2.4, 0.045 * v * (i + 1), 'bandpass', o);
    S.tone(t, 0.56, 41, 88, 0.34 * v, 'sine', o);
    S.tone(t + 0.62, 0.7, 31, 28, 0.6 * v, 'sine', o);
  },
  opens(S, t, v, o) {
    thud(S, t, 0.9, 27, 1.15 * v, o);
    S.noise(t, 0.34, 300, 60, 0.6, 0.9 * v, 'lowpass', o);
    throat(S, t + 0.03, 0.55, 44, 0.3 * v, o, [240, 520, 1100]);
    grit(S, t + 0.05, 9, 0.5, 0.2 * v, o);
  },
  strips(S, t, v, o) {
    for (let i = 0; i < 5; i++)
      S.noise(t + i * 0.034 * rnd(0.7, 1.3), 0.11, rnd(900, 1700), rnd(500, 900), 1.5, 0.22 * v * rnd(0.5, 1), 'bandpass', o);
  },
  hey_zairan(S, t, v, o) {
    // no voice in it: a breath that was not his to let go
    S.noise(t, 0.3, 720, 430, 1.6, 0.42 * v, 'bandpass', o);
    S.noise(t + 0.03, 0.26, 1900, 1200, 2.2, 0.16 * v, 'bandpass', o);
  },
  ow_zairan(S, t, v, o) {
    S.noise(t, 0.12, 1300, 2600, 2, 0.34 * v, 'bandpass', o);
    S.noise(t + 0.1, 0.16, 620, 380, 1.4, 0.24 * v, 'bandpass', o);
  },
  hey_erkhem(S, t, v, o) {
    // half a word, through the nose that was broken twice
    throat(S, t, 0.17, 122, 0.44 * v, o, [600, 1010, 2250]);
    S.noise(t, 0.12, 900, 480, 1, 0.26 * v, 'bandpass', o);
  },
  ow_erkhem(S, t, v, o) {
    throat(S, t, 0.21, 112, 0.42 * v, o, [420, 860, 2150]);
    S.noise(t + 0.06, 0.12, 700, 380, 0.9, 0.18 * v, 'bandpass', o);
  },
  ui_move(S, t, v, o) {
    S.noise(t, 0.018, 2300, 1500, 5, 0.5 * v, 'bandpass', o);
    S.tone(t, 0.035, 720, 640, 0.1 * v, 'triangle', o);
  },
  ui_ok(S, t, v, o) {
    S.tone(t, 0.4, 294, 292, 0.16 * v, 'triangle', o);
    S.tone(t, 0.22, 588, 584, 0.07 * v, 'sawtooth', o);
    S.tone(t + 0.075, 0.45, 440, 438, 0.15 * v, 'triangle', o);
  },
};
/** the mix: how loud each synthesised effect is made, and how loud a recording (already evened out) is played */
export const GAIN = {
  swing_l: 5,
  swing_h: 5,
  swing_blade: 4.5,
  swing_pole: 4.6,
  hairwind: 2.6,
  rope: 1.8,
  silk: 3.2,
  strips: 2.6,
  hollow: 1.1,
  hush: 1.3,
  opens: 0.95,
  plant: 0.85,
  cloth: 3.4,
  bow_draw: 9,
  falcon: 3,
  wolf: 4.5,
  fire: 3.4,
  vanish: 4,
  cheer: 3,
  ooh: 1.9,
  jingle: 1.9,
  plates: 1.8,
  sheath: 2.2,
  armor: 1.35,
  whistle: 5,
  wrong: 1.1,
  rip: 5,
  skid: 3.4,
  sub_l: 0.9,
  edge: 0.75,
  crack: 4.5,
  shatter: 2.2,
  shelf: 3.6,
  step_grass: 1.1,
  step_snow: 1.5,
  slam: 0.72,
  super2: 0.8,
  wind: 1.6,
  strand: 1.2,
  super3: 0.58,
  ko: 0.6,
  bolt: 0.75,
  horn: 1.3,
  ui_move: 1.4,
  roar: 1.15,
  scabbard: 3,
  slide: 3.6,
  wings: 4.5,
  pour: 2,
  stamp: 0.75,
  onebeat: 0.7,
  arrowfall: 0.85,
};
export const MIX = [
  [/^step_heavy/, 0.55],
  [/^step/, 0.2],
  [/^(cloth|jingle|plates)/, 0.22],
  [/^swing/, 0.38],
  [/^(ui_|full)/, 0.3],
  [/^(cheer|ooh)/, 0.5],
  [/^(hoof|strand)/, 0.4],
  [/^(wind|neigh)/, 0.6],
  [/^hairwind/, 0.42],
  [/^rope/, 0.5],
  [/^silk/, 0.35],
  [/^(land|bow_draw|vanish)/, 0.45],
  [/^(land|bow_draw|vanish|skid|bounce|whistle|shelf)/, 0.45],
  [/^(wrong|pin|rip)/, 0.6],
  [/^(hey|ow)_/, 0.7],
  [/^(falcon|wolf|horse)/, 0.6],
  [/./, 0.95],
];
/** looped places: returns a function that fades the place out */
export function place(S, id, out) {
  const x = S.x,
    g = x.createGain(),
    on = [],
    at = [];
  g.gain.setValueAtTime(0, x.currentTime);
  g.gain.linearRampToValueAtTime(1, x.currentTime + 1.6);
  g.connect(out);
  const wind = (f, q, v, sp, dep) => {
    const s = x.createBufferSource(),
      b = x.createBiquadFilter(),
      a = x.createGain(),
      l = x.createOscillator(),
      lg = x.createGain(),
      l2 = x.createOscillator(),
      g2 = x.createGain();
    s.buffer = S.nb;
    s.loop = true;
    s.playbackRate.value = 0.7 + R() * 0.3;
    b.type = 'bandpass';
    b.frequency.value = f;
    b.Q.value = q;
    a.gain.value = v;
    l.frequency.value = sp;
    lg.gain.value = f * dep;
    l.connect(lg).connect(b.frequency);
    l2.frequency.value = sp * 1.7;
    g2.gain.value = v * 0.5;
    l2.connect(g2).connect(a.gain);
    s.connect(b).connect(a).connect(g);
    [s, l, l2].forEach((q) => q.start());
    on.push(s, l, l2);
  };
  const now = (every, fn) =>
    at.push(
      setInterval(() => {
        if (x.state === 'running' && R() < 0.6) fn(x.currentTime + 0.05);
      }, every),
    );
  if (id === 'naadam') {
    wind(420, 0.6, 0.05, 0.09, 0.3);
    wind(900, 1.1, 0.035, 0.31, 0.25);
    wind(620, 2.2, 0.03, 0.53, 0.2);
    now(5200, (t) => crowd(S, t, 1.6, 0.16, g, R() < 0.5 ? 1 : 0));
  }
  if (id === 'orkhon') {
    wind(520, 0.8, 0.05, 0.07, 0.5);
    now(420, (t) => {
      for (let i = 0; i < 3; i++) S.tone(t + i * 0.045, 0.03, 4300, 4250, 0.01, 'sine', g);
    });
    now(9000, (t) => S.noise(t, 0.3, 420, 260, 2, 0.06, 'bandpass', g));
  }
  if (id === 'altai') {
    wind(360, 0.9, 0.08, 0.11, 0.5);
    wind(1450, 9, 0.03, 0.16, 0.35);
    wind(2400, 14, 0.012, 0.23, 0.3);
  }
  if (id === 'khuvsgul') {
    wind(240, 0.8, 0.08, 0.06, 0.4);
    wind(1100, 7, 0.016, 0.13, 0.4);
    now(700, (t) => S.noise(t, 0.05, 1300, 2100, 1.2, 0.022, 'bandpass', g));
    now(12000, (t) => {
      S.tone(t, 0.35, 390, 365, 0.025, 'sine', g);
      S.tone(t + 0.5, 0.6, 372, 340, 0.025, 'sine', g);
    });
  }
  if (id === 'waste') {
    wind(90, 0.8, 0.16, 0.05, 0.4);
    wind(520, 1.6, 0.04, 0.12, 0.5);
    now(330, (t) => S.noise(t, 0.015, rnd(1500, 4500), 1200, 3, 0.05, 'bandpass', g));
    now(11000, (t) => S.tone(t, 2.4, 44, 30, 0.12, 'sine', g));
  }
  if (id === 'home') {
    wind(260, 0.9, 0.035, 0.08, 0.4);
    wind(5200, 1.4, 0.006, 0.7, 0.1);
    now(170, (t) => S.noise(t, 0.012, rnd(1300, 4800), 1100, 2.5, 0.06 * R(), 'bandpass', g));
    now(1500, (t) => S.noise(t, 0.1, 500, 240, 1.2, 0.06, 'bandpass', g));
  }
  return () => {
    at.forEach(clearInterval);
    g.gain.cancelScheduledValues(x.currentTime);
    g.gain.setTargetAtTime(0, x.currentTime, 0.4);
    setTimeout(() => {
      on.forEach((q) => {
        try {
          q.stop();
        } catch {}
      });
      g.disconnect();
    }, 2200);
  };
}
