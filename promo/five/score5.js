import { Sound } from '/js/audio.js';
import { cue } from '/js/cues.js';
const RATE = 48000, N = { D2: 73.4, E2: 82.4, G2: 98, A2: 110, C3: 130.8, D3: 146.8, E3: 164.8, G3: 196, A3: 220, C4: 261.6, D4: 293.7, E4: 329.6, G4: 392, A4: 440, C5: 523.3, D5: 587.3, E5: 659.3, G5: 784, A5: 880, C6: 1046.5 };
// nine strings, nine notes. Heard one at a time they are only plucks; at the end they are the tune
export const NINE = ['A4', 'C5', 'A4', 'D5', 'E5', 'D5', 'G5', 'E5', 'A5'];
const mk = (sec) => { const x = new OfflineAudioContext(2, Math.ceil(sec * RATE), RATE), X = window.AudioContext; window.AudioContext = function () { return x; }; const S = new Sound(); S.on = true; S.start(); window.AudioContext = X; S.vol.gain.value = 1; return [S, x]; };
const wav = async (x) => { const b = await x.startRendering(), l = b.getChannelData(0), r = b.getChannelData(1), o = new Float32Array(l.length * 2); for (let i = 0; i < l.length; i++) (o[2 * i] = l[i]), (o[2 * i + 1] = r[i]); const u = new Uint8Array(o.buffer), P = []; for (let i = 0; i < u.length; i += 32768) P.push(String.fromCharCode(...u.subarray(i, i + 32768))); return btoa(P.join('')); };
const kit = (S, x, M) => {
  const K = {};
  // a hall that is bigger than any ger
  const cv = x.createConvolver(), b = x.createBuffer(2, RATE * 3.2, RATE); for (let c = 0; c < 2; c++) { const q = b.getChannelData(c); let lp = 0; for (let i = 0; i < q.length; i++) { const t = i / q.length; lp += (Math.random() * 2 - 1 - lp) * (0.5 - 0.42 * t); q[i] = lp * (1 - t) ** 3.2 * 0.5; } } cv.buffer = b; cv.connect(M); K.hall = x.createGain(); K.hall.connect(cv); K.dry = x.createGain(); K.dry.connect(M); K.both = x.createGain(); K.both.connect(K.dry); const w = x.createGain(); w.gain.value = 0.4; K.both.connect(w).connect(K.hall);
  const o = K.both;
  K.boom = (t, v = 1, f = 44) => { S.tone(t, 0.95, f * 2.4, f, 0.9 * v, 'sine', o); S.tone(t, 0.28, f * 5, f * 1.6, 0.4 * v, 'triangle', o); S.noise(t, 0.06, 1400, 300, 0.7, 0.5 * v, 'bandpass', o); S.noise(t, 0.6, 260, 60, 0.6, 0.35 * v, 'lowpass', o); };
  K.tom = (t, v = 1, f = 92) => { S.tone(t, 0.3, f * 1.9, f, 0.55 * v, 'sine', o); S.tone(t, 0.12, f * 3.4, f * 1.4, 0.2 * v, 'triangle', o); S.noise(t, 0.035, 1900, 700, 0.8, 0.3 * v, 'bandpass', o); };
  K.tick = (t, v = 1) => S.noise(t, 0.03, 6400, 4200, 1.2, 0.15 * v, 'bandpass', K.dry);
  K.crash = (t, v = 1) => { S.noise(t, 1.6, 7000, 2500, 0.4, 0.2 * v, 'highpass', o); [523, 712, 1130].forEach((f, i) => S.tone(t, 1.6 / (1 + i * 0.4), f, f * 0.99, 0.045 * v, 'sine', o)); };
  K.heart = (t, v = 1) => { S.tone(t, 0.3, 72, 43, 0.5 * v, 'sine', o); S.tone(t + 0.18, 0.22, 62, 40, 0.3 * v, 'sine', o); };
  K.pluck = (t, n, v = 1, dark = 0.5) => { // a tuned string of hair, let go
    const f = N[n] || n, p = Math.round(RATE / f), d = 3.4, B = x.createBuffer(1, RATE * d, RATE), q = B.getChannelData(0), r = new Float32Array(p); let lp = 0; for (let i = 0; i < p; i++) { lp += (Math.random() * 2 - 1 - lp) * (0.75 - 0.4 * dark); r[i] = lp; } const k = 0.996 ** (440 / f > 1 ? 1 : 0.8); for (let i = 0, j = 0; i < q.length; i++) { const a = r[j], z = r[(j + 1) % p]; q[i] = a; r[j] = (a * 0.5 + z * 0.5) * k; j = (j + 1) % p; }
    let m = 0; for (let i = 0; i < p * 4; i++) m = Math.max(m, Math.abs(q[i])); const s = x.createBufferSource(), g = x.createGain(), pk = x.createBiquadFilter(); s.buffer = B; s.playbackRate.value = (f * (p - 0.5)) / RATE; pk.type = 'peaking'; pk.frequency.value = 480; pk.gain.value = 7; pk.Q.value = 1.1; g.gain.value = (0.42 * v) / m; s.connect(pk).connect(g).connect(o); const h = x.createGain(); h.gain.value = 0.9; g.connect(h).connect(K.hall); s.start(t); S.noise(t, 0.03, 2600, 900, 0.8, 0.22 * v, 'bandpass', o); };
  K.throat = (t, d, f, v, H, step) => { const a = x.createOscillator(), a2 = x.createOscillator(), g = x.createGain(), w = x.createBiquadFilter(), wg = x.createGain(), am = x.createOscillator(), ag = x.createGain(), mx = x.createGain(); a.type = a2.type = 'sawtooth'; a.frequency.value = f; a2.frequency.value = f * 0.5; am.frequency.value = 27; ag.gain.value = 0.22; mx.gain.value = 0.78; am.connect(ag).connect(mx.gain); a.connect(mx); a2.connect(mx); for (const [q, Q, k] of [[260, 2, 1], [640, 5, 0.75], [1150, 6, 0.25]]) { const b = x.createBiquadFilter(), k1 = x.createGain(); b.type = 'bandpass'; b.frequency.value = q; b.Q.value = Q; k1.gain.value = k; mx.connect(b).connect(k1).connect(g); } if (H) { w.type = 'bandpass'; w.Q.value = 38; wg.gain.value = 2.6; mx.connect(w).connect(wg).connect(g); H.forEach((h, i) => w.frequency.setTargetAtTime(f * h, t + i * step, 0.06)); } g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + Math.min(0.6, d * 0.35)); g.gain.setValueAtTime(v, Math.max(t + Math.min(0.6, d * 0.35), t + d - 0.25)); g.gain.linearRampToValueAtTime(0, t + d); g.connect(o); for (const q of [a, a2, am]) { q.start(t); q.stop(t + d + 0.05); } };
  // many low voices on an open fifth, far away
  K.choir = (t, d, f, v) => { const g = x.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + Math.min(1.2, d * 0.45)); g.gain.setValueAtTime(v, Math.max(t + Math.min(1.2, d * 0.45), t + d - 0.4)); g.gain.linearRampToValueAtTime(0, t + d); for (const [q, Q, k] of [[430, 3, 1], [820, 5, 0.5], [2400, 6, 0.08]]) { const b = x.createBiquadFilter(), k1 = x.createGain(); b.type = 'bandpass'; b.frequency.value = q; b.Q.value = Q; k1.gain.value = k; for (const [m, c] of [[1, -9], [1, 8], [1.5, -6], [1.5, 7], [2, 4], [0.5, 0]]) { const a = x.createOscillator(); a.type = 'sawtooth'; a.frequency.value = f * m; a.detune.value = c; a.connect(b); a.start(t); a.stop(t + d + 0.05); } b.connect(k1).connect(g); } g.connect(o); };
  K.bow = (t, n, d, v) => { const m = S.mus; S.mus = o; S.bow(t, N[n], d, v); S.bow(t + 0.004, N[n] / 2, d, v * 0.55); S.mus = m; };
  K.line = (t, L, u, v) => { for (const q of L.split(',')) { const [n, k] = q.trim().split(' '); if (n !== '-') K.bow(t, n, k * u * 0.98, v); t += k * u; } };
  K.bass = (t, n, v = 1) => { S.tone(t, 0.17, N[n], N[n], 0.3 * v, 'sawtooth', K.dry); S.tone(t, 0.2, N[n] / 2, N[n] / 2, 0.42 * v, 'triangle', K.dry); };
  K.riser = (t, d, v = 1) => { const n = x.createBufferSource(), b = x.createBiquadFilter(), g = x.createGain(); n.buffer = S.nb; n.loop = true; b.type = 'bandpass'; b.Q.value = 1.2; b.frequency.setValueAtTime(240, t); b.frequency.exponentialRampToValueAtTime(5200, t + d); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.32 * v, t + d); g.gain.linearRampToValueAtTime(0, t + d + 0.02); n.connect(b).connect(g).connect(o); n.start(t); n.stop(t + d + 0.05); };
  K.groove = (a, b, k = 1, E = 0.15) => { let i = 0; for (let t = a; t < b - 0.03; t += E, i++) { const q = i % 8; if (q === 0 || q === 3 || q === 6) K.boom(t, (q ? 0.6 : 0.95) * k, 48); if (q === 4) { K.tom(t, 1.05 * k, 130); S.noise(t, 0.16, 2600, 900, 0.6, 0.32 * k, 'bandpass', o); } if (q === 2 || q === 5 || q === 7) K.tom(t, 0.5 * k, q === 5 ? 110 : 84); K.tick(t, q % 2 ? 0.5 : 0.9); } };
  return K;
};

export async function music(T, D, sec) {
  const [S, x] = mk(sec), M = S.mus; M.gain.value = 1; const K = kit(S, x, M), end = (k) => T[k] + D[k];
  const bass = (a, b, seq, v = 1) => { let i = 0; for (let t = a; t < b - 0.05; t += 0.15, i++) if (i % 4 !== 1) K.bass(t, seq[Math.floor(i / 8) % seq.length], v); };
  const gallop = (a, b, v) => { for (let t = a; t < b - 0.05; t += 0.6) [0, 0.15, 0.3].forEach((d, i) => t + d < b - 0.05 && K.tom(t + d, (i ? 0.45 : 0.8) * v, i ? 118 : 84)); };
  // ---- the good days: one fiddle, open air
  K.line(T.a1 + 0.25, 'A3 5,C4 3,D4 3,E4 7,D4 2,C4 3', 0.17, 0.12); K.pluck(T.a1 + 0.2, 'A3', 0.5, 0.6); K.pluck(T.a1 + 1.6, 'D4', 0.5, 0.6); K.pluck(T.a1 + 2.9, 'E4', 0.5, 0.6); K.choir(T.a1 + 1.2, 3.2, 110, 0.05);
  // ---- under the ground
  K.throat(T.a2 - 0.15, D.a2 + 0.1, 55, 0.17, [8, 9, 10, 9, 8, 6], 0.6); K.boom(T.a2, 0.8, 34); K.choir(T.a2 + 0.2, D.a2 - 0.3, 55, 0.06); for (let t = T.a2 + 0.5; t < end('a2') - 0.4; t += 1.3) K.heart(t, 0.55);
  // ---- hands, a knot
  S.tone(T.a3, D.a3, 41.2, 41.2, 0.26, 'sine', K.dry); K.pluck(T.a3 + 0.1, 'E3', 0.6, 0.9); K.bow(T.a3 + 0.6, 'E3', 2.6, 0.05); K.pluck(T.a3 + 3.1, 'C4', 0.8, 0.8); K.pluck(T.a3 + 3.1, 'E4', 0.6, 0.8);
  // ---- and then no wind at all
  S.tone(T.a4 + 0.2, D.a4, 55, 55, 0.07, 'sine', K.dry); K.pluck(T.a4 + 2.9, 'A2', 0.5, 0.9);
  for (let t = T.a5; t < T.a5 + 1.2; t += 0.45) K.heart(t, 0.8); K.riser(T.a5 + 0.1, 1.15, 1); K.boom(T.a5 + 1.3, 1.8, 30); K.crash(T.a5 + 1.3, 1.2); K.throat(T.a5 + 1.3, D.a5 - 1.2, 55, 0.24, null, 1); K.throat(T.a5 + 1.3, D.a5 - 1.2, 58.3, 0.12, null, 1);
  // ---- she
  K.pluck(T.b1 + 0.1, 'A3', 0.55, 0.8); K.pluck(T.b1 + 1.45, 'C4', 0.55, 0.8); K.pluck(T.b2 + 0.1, 'D4', 0.55, 0.8); K.pluck(T.b2 + 2.4, 'E4', 0.6, 0.8); S.tone(T.b1, D.b1 + D.b2, 55, 55, 0.1, 'sine', K.dry); K.choir(T.b2 + 1.2, D.b2 - 1.3, 110, 0.05); K.riser(T.b3 - 1.0, 0.98, 0.9);
  K.boom(T.b3, 1.8, 36); K.crash(T.b3, 1.2); K.throat(T.b3, D.b3, 110, 0.16, [8, 12, 10], 0.4); K.bow(T.b3, 'A3', 1.3, 0.2); K.bow(T.b3, 'E4', 1.3, 0.18);
  // ---- the people come
  gallop(T.c1, end('c1'), 0.65); for (let t = T.c1; t < end('c1') - 0.1; t += 1.2) K.boom(t, 0.7, 44); K.line(T.c1 + 0.05, 'A3 3,C4 1,A3 2,D4 2,E4 3,D4 1,E4 4,G4 3,E4 1', 0.17, 0.1); K.riser(end('c1') - 0.9, 0.88, 0.7);
  K.groove(T.c2, end('c2'), 1.0); bass(T.c2, end('c2'), ['A2', 'C3'], 0.95); K.boom(T.c2, 1.3, 42); K.crash(T.c2, 0.8); K.line(T.c2, 'A4 3,C5 1,A4 2,D5 2,E5 5', 0.15, 0.16);
  // ---- a quarrel is quiet: a pulse, a low string. The blow is not
  const quarrel = (ids, fight, note, tune, seq, k = 1) => {
    const a = T[ids[0]], b = T[fight]; for (let t = b - 0.6; t > a - 0.05; t -= 0.6) { K.boom(t, 0.42, 46); K.tick(t + 0.3, 0.9); K.tick(t + 0.45, 0.5); } K.throat(a, b - a, note, 0.06, [8, 9, 10, 9], 0.9); K.riser(b - 0.7, 0.68, 0.8); for (const i of ids.slice(1)) K.tom(T[i], 0.8, 96);
    K.groove(b, end(fight), 1.12 * k); bass(b, end(fight), seq, 1.05 * k); gallop(b, end(fight), 0.5 * k); K.boom(b, 1.5, 40); K.crash(b, 0.9); K.line(b, tune, 0.15, 0.2); K.throat(b, D[fight], 110, 0.09, [8, 10, 12, 10], 0.3);
  };
  quarrel(['q1a', 'q1b'], 'q1c', 110, 'A4 3,C5 1,A4 2,D5 2,E5 5', ['A2', 'C3']);
  quarrel(['q2a', 'q2b'], 'q2c', 98, 'E5 3,G5 1,E5 2,D5 2,C5 3', ['G2', 'D3']);
  quarrel(['q3a', 'q3b'], 'q3c', 82.4, 'A4 2,G4 2,E4 3,D4 1,E4 4', ['E3', 'D3']);
  quarrel(['q4a', 'q4b'], 'q4c', 110, 'A5 3,G5 1,E5 2,G5 2,A5 4', ['A2', 'E3'], 1.05);
  // ---- a lullaby, and nobody sings it
  const L = T.m1; K.line(L + 0.2, 'E4 4,D4 2,C4 3,A3 5', 0.24, 0.07); S.tone(L, D.m1 + D.m2 - 0.2, 55, 55, 0.14, 'sine', K.dry); K.choir(L + 0.2, D.m1 + 0.4, 82.4, 0.05); for (let t = L + 0.3; t < end('m2') - 0.5; t += 1.0) K.heart(t, 0.7);
  K.boom(T.roar + 0.12, 1.8, 30); K.crash(T.roar + 0.12, 1.2); K.throat(T.roar, D.roar, 55, 0.24, null, 1); K.throat(T.roar, D.roar, 58.3, 0.1, null, 1);
  // ---- all of it
  const C = T.n1, E = T.n4; K.groove(C, E, 1.2); bass(C, E, ['A2', 'C3', 'D3', 'E3'], 1.15); gallop(C, E, 0.65); K.choir(C, E - C, 110, 0.12); K.throat(C, E - C, 110, 0.12, [8, 10, 12, 16, 14, 12], 0.4); K.line(C, 'A4 3,C5 1,A4 2,D5 2,E5 3,D5 1,G5 4,E5 3,A5 7', 0.15, 0.22); for (const k of ['n1', 'n2', 'n3']) { K.boom(T[k], 1.3, 42); K.crash(T[k], 0.8); } K.riser(E - 0.9, 0.88, 1);
  // ---- the picture stands still
  K.boom(E, 2.0, 28); K.crash(E, 1.4); K.choir(E, D.n4 + 0.6, 110, 0.13); K.throat(E + 0.1, D.n4, 110, 0.13, [8, 9, 10, 12, 14, 16, 18], 0.24); K.bow(E, 'A3', D.n4, 0.16); K.bow(E, 'E4', D.n4, 0.14);
  // ---- the wind is back, and the name
  K.pluck(T.end + 0.35, 'A3', 0.5, 0.7); K.pluck(T.end + 0.85, 'E4', 0.5, 0.7); K.riser(T.end + 0.7, 0.78, 0.7);
  const e = T.end + 1.5; K.boom(e, 1.7, 38); K.crash(e, 1.2); K.throat(e, 3.5, 110, 0.14, [8, 9, 10, 12, 10, 9, 8], 0.5); K.choir(e, 3.7, 110, 0.12); K.line(e, 'A4 3,C5 1,A4 2,D5 3,E5 1,D5 2,G5 3,E5 1,A5 8', 0.15, 0.22); [0, 0.45, 0.6, 0.9, 1.35, 1.5, 1.8, 2.25, 2.4].forEach((d, i) => { K.boom(e + d, d === 2.4 ? 1.5 : i % 3 ? 0.5 : 1, 42); K.pluck(e + d, NINE[i], 0.7, 0.2); }); K.crash(e + 2.4, 0.9); K.bass(e, 'A2', 1.2); K.bass(e + 0.9, 'D3'); K.bass(e + 1.8, 'E3'); K.bass(e + 2.4, 'A2', 1.3);
  // ---- one more thing
  K.boom(T.fin + 0.05, 0.9, 36); K.pluck(T.fin + 0.1, 'A3', 0.6, 0.7); S.tone(T.fin + 0.2, 4.6, 55, 55, 0.1, 'sine', K.dry); K.pluck(T.fin + 4.4, 'E4', 0.6, 0.8); K.pluck(T.fin + 4.4, 'A2', 0.6, 0.8);
  return wav(x);
}
export async function effects(logs, T, D, sec) {
  const [S, x] = mk(sec); S.sx = {}; await S.sounds(); S.sb = {}; for (const l of Object.values(S.sx)) for (const f of l) await S.load(f);
  for (const [id, L] of Object.entries(logs)) for (const [t, k, v, pan] of L) if (!/^(ooh|ui_)/.test(k) && t <= D[id]) S.play(k, v * (/^cheer/.test(k) ? 0.35 : /^q\d[ab]/.test(id) ? 0.4 : 1), pan, T[id] + Math.max(0, t));
  const F = S.fxb, wind = (t, d, v, f = 520) => { const n = x.createBufferSource(), b = x.createBiquadFilter(), g = x.createGain(), l = x.createOscillator(), lg = x.createGain(); n.buffer = S.nb; n.loop = true; b.type = 'bandpass'; b.Q.value = 1.6; b.frequency.value = f; l.frequency.value = 0.31; lg.gain.value = f * 0.36; l.connect(lg).connect(b.frequency); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.5); g.gain.setValueAtTime(v, t + d * 0.6); g.gain.linearRampToValueAtTime(0, t + d); n.connect(b).connect(g).connect(F); n.start(t); l.start(t); n.stop(t + d); l.stop(t + d); };
  wind(0, D.a1 + 0.3, 0.4, 620); wind(T.a2, D.a2, 0.12, 200); wind(T.a3, D.a3 + 0.5, 0.3, 480); wind(T.a5, D.a5, 0.22, 260); wind(T.b1, D.b1 + D.b2, 0.1, 380); wind(T.q3a, D.q3a + D.q3b, 0.12, 380); wind(T.m1, D.m1 + D.m2, 0.12, 260); wind(T.end, D.end + 0.4, 0.5, 640);
  S.play('roar', 1, 0, T.a5 + 1.25); S.play('roar', 1, 0.1, T.roar + 0.08); { const g = x.createGain(); g.gain.value = 0.6; g.connect(S.bus.fx); cue(S, 'mirror_mangas_1', T.a2 + 1.2, g); }
  S.play('punch_h', 1, 0.2, T.b3 + 0.02); S.play('swing_pole', 1, 0, T.b3); S.play('punch_h', 1.2, 0, T.n4 + 0.02); S.play('slam', 1, 0, T.n4 + 0.05); S.play('cloth', 0.8, 0, T.a1 + 1.0);
  return wav(x);
}
