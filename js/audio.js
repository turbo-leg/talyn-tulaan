// The mixer: effects (sfx.js, or recordings in assets/sfx), voices, places, and a gallop-rhythm score with horse-head fiddle and throat-singing drone.
import { SYNTH, GAIN, MIX, place } from './sfx.js';
import { cue } from './cues.js';
import { isCue } from './lines.js';
const N = {
  A2: 110,
  C3: 130.8,
  D3: 146.8,
  E3: 164.8,
  G3: 196,
  A3: 220,
  C4: 261.6,
  D4: 293.7,
  E4: 329.6,
  G4: 392,
  A4: 440,
  C5: 523.3,
  D5: 587.3,
  E5: 659.3,
  G5: 784,
  A5: 880,
};
const TUNES = {
  fight: {
    step: 0.098,
    key: 1,
    drums: 1,
    lead: [
      'A4 6,C5 3,D5 3,E5 6,G5 3,E5 3,D5 6,C5 3,D5 3,E5 12',
      'A5 6,G5 3,E5 3,G5 6,D5 3,E5 3,C5 6,A4 3,C5 3,A4 12',
      'E5 3,E5 3,D5 3,C5 3,D5 6,A4 6,C5 3,C5 3,A4 3,G4 3,A4 12',
      '- 12,E5 3,G5 3,A5 6,G5 3,E5 3,D5 3,C5 3,D5 3,E5 3,A4 6',
    ],
    bass: ['A2', 'A2', 'G3', 'E3', 'A2', 'C3', 'E3', 'A2'],
  },
  boss: {
    step: 0.088,
    key: 0.749,
    drums: 2,
    lead: ['A4 3,A4 3,C5 6,A4 3,A4 3,D5 6,E5 3,D5 3,C5 3,D5 3,A4 12', 'E5 12,D5 3,E5 3,G5 6,E5 6,D5 6,C5 3,A4 9'],
    bass: ['A2', 'A2', 'C3', 'A2', 'A2', 'G3', 'E3', 'E3'],
  },
  title: {
    step: 0.17,
    key: 0.891,
    drums: 0,
    lead: ['A4 12,C5 6,D5 6,E5 18,- 6', 'G5 9,E5 3,D5 6,C5 6,D5 18,- 6', 'E5 6,D5 6,C5 6,A4 6,G4 6,A4 12,- 6', '- 24,- 24'],
    bass: ['A2', 'A2', 'A2', 'E3', 'G3', 'G3', 'A2', 'A2'],
  },
};
/** shouts were recorded at very different loudness: bring the loud part of each to the same level, without letting the top break */
const even = (d, top) => {
  let e = 0;
  const w = 2205;
  for (let i = 0; i + w <= d.length; i += 735) {
    let q = 0;
    for (let j = i; j < i + w; j += 3) q += d[j] * d[j];
    e = Math.max(e, q / (w / 3));
  }
  return Math.min(0.22 / (Math.sqrt(e) || 0.22), 1.1 / (top || 1), 16);
};
export class Sound {
  constructor() {
    this.on = true;
    this.lv = { music: 1, fx: 1, voice: 1 };
    try {
      this.on = localStorage.getItem('tt.sound') !== '0';
    } catch {}
  }
  start() {
    if (this.x) {
      this.x.resume();
      return;
    }
    const X = window.AudioContext || window.webkitAudioContext;
    if (!X) return;
    const x = (this.x = new X());
    this.out = x.createDynamicsCompressor();
    this.vol = x.createGain();
    this.vol.gain.value = this.on ? 0.8 : 0;
    this.out.connect(this.vol).connect(x.destination);
    this.bus = {}; // one gain each for music, effects and voices: the sliders in Settings
    for (const k in this.lv) {
      this.bus[k] = x.createGain();
      this.bus[k].gain.value = this.lv[k];
      this.bus[k].connect(this.out);
    }
    this.mus = x.createGain();
    this.mus.gain.value = 0.34;
    const d = x.createDelay(0.5),
      fb = x.createGain(),
      dl = x.createGain();
    d.delayTime.value = 0.27;
    fb.gain.value = 0.32;
    dl.gain.value = 0.25;
    this.mus.connect(this.bus.music);
    this.mus.connect(dl).connect(d).connect(fb).connect(d);
    d.connect(this.bus.music);
    this.fxb = x.createGain();
    this.fxb.connect(this.bus.fx);
    this.amb = x.createGain();
    this.amb.gain.value = 0.8;
    this.amb.connect(this.bus.fx);
    const cv = (this.rv = x.createConvolver()),
      sn = x.createGain();
    sn.gain.value = 0.16;
    this.fxb.connect(sn).connect(cv).connect(this.bus.fx);
    this.room('orkhon');
    const b = (this.nb = x.createBuffer(1, x.sampleRate * 2, x.sampleRate)),
      q = b.getChannelData(0);
    for (let i = 0; i < q.length; i++) q[i] = Math.random() * 2 - 1;
    if (this.want) this.music(this.want);
    if (this.wantP) this.place(this.wantP);
  }
  /** loudness of music, fx and voice: 1 is the normal mix */
  levels(o) {
    Object.assign(this.lv, o);
    if (this.x) for (const k in o) this.bus[k].gain.setTargetAtTime(o[k], this.x.currentTime, 0.03);
  }
  toggle() {
    this.on = !this.on;
    if (this.vol) this.vol.gain.setTargetAtTime(this.on ? 0.8 : 0, this.x.currentTime, 0.03);
    try {
      localStorage.setItem('tt.sound', this.on ? '1' : '0');
    } catch {}
    return this.on;
  }
  noise(t, d, f0, f1, q, g, type = 'bandpass', out = this.out) {
    const x = this.x,
      s = x.createBufferSource(),
      f = x.createBiquadFilter(),
      a = x.createGain();
    s.buffer = this.nb;
    s.loop = true;
    f.type = type;
    f.Q.value = q;
    f.frequency.setValueAtTime(f0, t);
    f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + d);
    a.gain.setValueAtTime(g, t);
    a.gain.exponentialRampToValueAtTime(0.0008, t + d);
    s.connect(f).connect(a).connect(out);
    s.start(t, Math.random());
    s.stop(t + d);
  }
  tone(t, d, f0, f1, g, type = 'sine', out = this.out, att = 0.002) {
    const x = this.x,
      o = x.createOscillator(),
      a = x.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + d);
    a.gain.setValueAtTime(0.0001, t);
    a.gain.linearRampToValueAtTime(g, t + att);
    a.gain.exponentialRampToValueAtTime(0.0008, t + d);
    o.connect(a).connect(out);
    o.start(t);
    o.stop(t + d + 0.02);
  }
  /** the echo of a place: open grass answers softly, mountains and the lake answer late */
  room(id) {
    const [d, pre, wet] = { altai: [1.5, 0.16, 0.9], khuvsgul: [1.9, 0.13, 1], waste: [1.2, 0.03, 0.8], home: [0.22, 0.004, 0.7] }[id] || [
        0.6, 0.05, 0.5,
      ],
      x = this.x,
      r = x.sampleRate,
      b = x.createBuffer(2, Math.floor(r * (d + pre)), r);
    for (let c = 0; c < 2; c++) {
      const q = b.getChannelData(c);
      let lp = 0;
      for (let i = Math.floor(pre * r); i < q.length; i++) {
        const t = (i / r - pre) / d;
        lp += (Math.random() * 2 - 1 - lp) * (0.55 - 0.4 * t);
        q[i] = lp * (1 - t) ** 3 * wet;
      }
    }
    this.rv.buffer = b;
  }
  /** play an effect. v loudness, pan -1 to 1, late seconds */
  play(k, v = 1, pan = 0, late = 0) {
    if (!this.x || !this.on || !k || (this.alone && /^(cheer|ooh)$/.test(k))) return;
    const x = this.x,
      t = x.currentTime + 0.002 + late;
    let o = this.fxb;
    if (pan && x.createStereoPanner) {
      o = x.createStereoPanner();
      o.pan.value = Math.max(-0.8, Math.min(0.8, pan));
      o.connect(this.fxb);
    }
    const takes = this.sx?.[k];
    if (takes) {
      let i = Math.floor(Math.random() * takes.length);
      if (takes.length > 1 && i === this['l_' + k]) i = (i + 1) % takes.length;
      this['l_' + k] = i;
      const b = this.sb?.[takes[i]];
      if (b) {
        const s = x.createBufferSource(),
          g = x.createGain();
        s.buffer = b;
        s.playbackRate.value = /^(ui|super|ko|horn|gong|amb)/.test(k) ? 1 : 0.95 + Math.random() * 0.1;
        g.gain.value = v * b.level * MIX.find((q) => q[0].test(k))[1];
        s.connect(g).connect(o);
        s.start(t);
        return;
      }
      this.load(takes[i]);
    }
    SYNTH[k]?.(this, t, v * (GAIN[k] || 1), o);
  }
  async sounds() {
    this.sx = {};
    try {
      const r = await fetch('assets/sfx/manifest.json');
      if (r.ok) this.sx = await r.json();
    } catch {}
  }
  async load(f) {
    this.sb ??= {};
    if (this.sb[f] !== undefined || !this.x) return;
    this.sb[f] = null;
    try {
      const b = await this.x.decodeAudioData(await (await fetch('assets/sfx/' + f)).arrayBuffer());
      let m = 0;
      const d = b.getChannelData(0);
      for (let i = 0; i < d.length; i += 3) m = Math.max(m, Math.abs(d[i]));
      b.level = /^(hey|ow)_/.test(f) ? even(d, m) : Math.min(3, 0.8 / (m || 0.8));
      this.sb[f] = b;
    } catch {
      delete this.sb[f];
    }
  }
  /** the sound of a place, looping quietly under everything */
  place(id) {
    this.wantP = id;
    if (!this.x || this.curP === id) return;
    this.curP = id;
    this.leave?.();
    this.leave = null;
    this.room(id);
    if (!id) return;
    const f = this.sx?.['amb_' + id]?.[0];
    for (const [k, l] of Object.entries(this.sx || {})) if (!k.startsWith('amb_')) l.forEach((q) => this.load(q));
    if (f)
      this.load(f).then(() => {
        const b = this.sb[f];
        if (!b || this.curP !== id) return;
        const s = this.x.createBufferSource(),
          g = this.x.createGain();
        s.buffer = b;
        s.loop = true;
        g.gain.setValueAtTime(0, this.x.currentTime);
        g.gain.linearRampToValueAtTime(0.3 * b.level, this.x.currentTime + 1.5);
        s.connect(g).connect(this.amb);
        s.start();
        this.leave = () => {
          g.gain.setTargetAtTime(0, this.x.currentTime, 0.4);
          s.stop(this.x.currentTime + 2.5);
        };
      });
    else this.leave = place(this, id, this.amb);
  }
  bow(t, f, d, g) {
    const x = this.x,
      a = x.createGain(),
      lp = x.createBiquadFilter(),
      fm = x.createBiquadFilter(),
      vb = x.createOscillator(),
      vg = x.createGain();
    lp.type = 'lowpass';
    lp.frequency.value = 2300;
    fm.type = 'peaking';
    fm.frequency.value = 760;
    fm.gain.value = 9;
    fm.Q.value = 1.3;
    vb.frequency.value = 5.6;
    vg.gain.setValueAtTime(0, t);
    vg.gain.linearRampToValueAtTime(f * 0.009, t + Math.min(0.3, d * 0.6));
    vb.connect(vg);
    vb.start(t);
    vb.stop(t + d + 0.1);
    for (const [m, dt] of [
      [1, -5],
      [1, 5],
      [0.5, 0],
    ]) {
      const o = x.createOscillator();
      o.type = 'sawtooth';
      o.detune.value = dt;
      o.frequency.setValueAtTime(f * m * 0.965, t);
      o.frequency.exponentialRampToValueAtTime(f * m, t + 0.055);
      vg.connect(o.frequency);
      o.connect(lp);
      o.start(t);
      o.stop(t + d + 0.1);
    }
    lp.connect(fm).connect(a).connect(this.mus);
    a.gain.setValueAtTime(0, t);
    a.gain.linearRampToValueAtTime(g, t + 0.045);
    a.gain.setValueAtTime(g * 0.85, t + Math.max(0.05, d - 0.05));
    a.gain.linearRampToValueAtTime(0, t + d + 0.07);
  }
  // ---- voices: a recording when assets/voice has one, otherwise the line is hummed on the fiddle
  async voices() {
    this.vm = {};
    try {
      const r = await fetch('assets/voice/packs.json');
      if (r.ok) ({ packs: this.packs, clips: this.vm } = await r.json());
    } catch {}
  }
  /** a pack holds many clips, one after another (tools/packs.mjs). The last ten are kept */
  pack(n) {
    this.pk ??= new Map();
    const p =
      this.pk.get(n) ||
      fetch('assets/voice/packs/' + this.packs[n]).then((r) => {
        if (!r.ok) throw new Error('voice pack ' + r.status);
        return r.arrayBuffer();
      });
    this.pk.delete(n);
    this.pk.set(n, p);
    p.catch(() => this.pk.delete(n));
    if (this.pk.size > 10) this.pk.delete(this.pk.keys().next().value);
    return p;
  }
  /** have these lines ready, so that nobody waits for a voice. ids in the order in which they will be heard */
  soon(ids, lang) {
    if (!this.x || !this.on || !this.vm) return;
    for (const id of ids) if (this.vm[`${lang}/${id}`]) this.clip(`${lang}/${id}`).catch(() => {});
  }
  /** a recording, decoded. The last forty are kept */
  clip(key) {
    this.vc ??= new Map();
    const had = this.vc.get(key),
      p = had || this.fetchClip(key);
    this.vc.delete(key);
    this.vc.set(key, p);
    if (!had)
      p.then(
        (b) => (p.buf = b),
        () => this.vc.delete(key),
      );
    if (this.vc.size > 40) this.vc.delete(this.vc.keys().next().value);
    return p;
  }
  /** a recording that is decoded and waiting, or null (then it is fetched) */
  ready(key) {
    if (!this.x) return null;
    const p = this.clip(key);
    p.catch(() => {});
    return p.buf || null;
  }
  /** a grunt of this fighter, decoded */
  grunt(id) {
    const l = this.sx?.['ow_' + id];
    return (l && this.sb?.[l[Math.floor(Math.random() * l.length)]]) || null;
  }
  /** a voice in a falling body (js/cries.js). It sinks and moves away, the place answers it, and cut() ends it at once.
   *  buf a recording, or cue and id a sound of the Mangas; sink how far the pitch falls; echo so many times again, each smaller;
   *  parts: only these pieces of the recording, [from, to] in seconds, with gap between them; the last one ends within tail */
  cry({ buf, cue: make, id, v = 1, pan = 0, sink = 0.85, rate = 1, echo = 0, parts, gap = 0, tail = 0.015 }) {
    const x = this.x;
    if (!x || !this.on) return null;
    this.hush();
    const t = x.currentTime + 0.01,
      g = x.createGain(),
      lp = x.createBiquadFilter(),
      wet = x.createGain(),
      src = [],
      h = { src, dead: false, whole: 1, at: t, t0: 1, len: 3 };
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(12000, t);
    lp.frequency.exponentialRampToValueAtTime(3200, t + 1.6);
    wet.gain.value = 0.5;
    g.gain.value = 1;
    g.connect(lp);
    let o = lp;
    if (x.createStereoPanner) {
      o = x.createStereoPanner();
      o.pan.value = pan;
      lp.connect(o);
    }
    o.connect(this.bus.voice);
    o.connect(wet).connect(this.rv);
    if (make) {
      h.end = t + make(this, id, t, g, src);
    } else {
      // one after another, or the whole of it over and over
      const list = parts || Array.from({ length: echo + 1 }, () => [0, buf.duration]);
      h.buf = echo || parts ? null : buf;
      let at = t;
      list.forEach(([a, b], i) => {
        const s = x.createBufferSource(),
          q = x.createGain(),
          r = parts ? 1 - ((1 - sink) * i) / list.length : rate * 0.955 ** i,
          d = (b - a) / r,
          w = parts ? 1 : 0.7 ** i,
          out = i === list.length - 1 ? tail : 0.03;
        s.buffer = buf;
        s.playbackRate.setValueAtTime(r, at);
        s.playbackRate.linearRampToValueAtTime(parts ? 1 - ((1 - sink) * (i + 1)) / list.length : r * sink, at + d);
        q.gain.setValueAtTime(0, at);
        q.gain.linearRampToValueAtTime(v * w, at + 0.012);
        if (parts) {
          q.gain.setValueAtTime(v, Math.max(at + 0.013, at + d - out / 2));
          q.gain.linearRampToValueAtTime(0, at + d + out / 2);
        }
        s.connect(q).connect(g);
        s.start(at, a);
        s.stop(at + d + (parts ? out : 1));
        src.push(s);
        h.end = at + d + (parts ? out / 2 : d * 0.2);
        at += parts ? d + gap : 0.23;
      });
    }
    h.len = h.end - t;
    // the blow and the crowd step back for it, and are there again when the back hits the ground
    const room = this.fxb.gain;
    room.setTargetAtTime(0.2, t, 0.03);
    room.setTargetAtTime(1, h.end, 0.05);
    h.stop = () => {
      if (h.dead) return;
      h.dead = true;
      room.cancelScheduledValues(x.currentTime);
      room.setTargetAtTime(1, x.currentTime, 0.004);
      h.over = x.currentTime;
      g.gain.cancelScheduledValues(x.currentTime);
      g.gain.setTargetAtTime(0, x.currentTime, 0.012);
      for (const s of src)
        try {
          s.stop(x.currentTime + 0.1);
        } catch {}
    };
    h.cut = () => {
      if (h.dead) return;
      h.stop();
      this.noise(x.currentTime + 0.02, 0.17, 1250, 380, 0.8, 0.5, 'bandpass', o); // the breath is knocked out
    };
    this.mus?.gain.setTargetAtTime(0.05, t, 0.1);
    this.said = h;
    return h;
  }
  async fetchClip(key) {
    const [no, from, len] = this.vm[key],
      b = await this.x.decodeAudioData((await this.pack(no)).slice(from, from + len)),
      d = b.getChannelData(0);
    let e = 0,
      n = 0;
    for (let i = 0; i < d.length; i += 4) {
      const v = d[i] * d[i];
      if (v > 1e-4) {
        e += v;
        n++;
      }
    }
    b.level = Math.min(1.9, Math.max(0.8, 0.19 / (Math.sqrt(e / (n || 1)) || 0.19)));
    return b;
  }
  /** how open the speaker's mouth is right now, 0 to 1, read from the recording (or from the hum) */
  mouth() {
    const h = this.said,
      x = this.x;
    if (!h || h.dead || !x) return 0;
    const t = x.currentTime;
    if (h.buf) {
      const d = h.buf.getChannelData(0),
        i = Math.floor((t - h.at) * h.buf.sampleRate),
        n = 900;
      if (i < 0 || i + n > d.length) return 0;
      let e = 0;
      for (let j = 0; j < n; j += 6) e += d[i + j] * d[i + j];
      return Math.min(1, Math.sqrt(e / (n / 6)) * h.buf.level * 2.6);
    }
    return h.end && t < h.end ? 0.1 + 0.5 * Math.abs(Math.sin(t * 13) * Math.sin(t * 4.7)) : 0;
  }
  hush() {
    this.said?.stop();
    this.said = null;
  }
  /** speak a line; returns { len } in seconds, or null when the recording is still loading */
  say(id, who, text, lang) {
    this.hush();
    const h = {
      len: 0,
      dead: false,
      stop() {
        this.dead = true;
        this.src?.forEach((s) => {
          try {
            s.stop();
          } catch {}
        });
      },
      src: [],
    };
    this.said = h;
    const read = Math.max(2.4, text.length / 14 + 1);
    h.len = read;
    if (!this.x || !this.on) return h;
    const key = `${lang}/${id}`,
      duck = (n) => {
        this.mus.gain.setTargetAtTime(0.13, this.x.currentTime, 0.15);
        this.mus.gain.setTargetAtTime(0.34, this.x.currentTime + n, 0.4);
      };
    if (this.vm?.[key]) {
      h.len = 60;
      this.clip(key)
        .then((b) => {
          if (h.dead) return;
          const s = this.x.createBufferSource(),
            g = this.x.createGain();
          g.gain.value = b.level;
          s.buffer = b;
          s.connect(g).connect(this.bus.voice);
          s.start();
          h.src.push(s);
          h.buf = b;
          h.at = this.x.currentTime;
          h.len = b.duration + 0.5;
          h.t0 = 1;
          duck(b.duration);
        })
        .catch(() => {
          h.len = read;
        });
      return h;
    }
    if (isCue(text)) {
      // not a sentence but a noise: it is made on the spot, and lasts as long as it lasts
      const t0 = this.x.currentTime + 0.05,
        d = cue(this, id, t0, this.bus.voice, h.src);
      h.len = Math.max(d + 0.55, 1.8);
      h.end = t0 + d;
      h.whole = 1;
      duck(d);
      return h;
    }
    const P = {
        boy: [392, 0.8],
        dolgor: [196, 1.02],
        khaan: [110, 1.18],
        khuder: [98, 1.2],
        nomin: [294, 0.86],
        tomor: [131, 1],
        tselmeg: [262, 0.95],
        mangas: [62, 1.35],
        suren: [185, 1.08],
        erkhem: [110, 0.98],
        shalav: [175, 1.1],
        zairan: [123, 1.3],
      }[who] || [196, 1],
      t0 = this.x.currentTime + 0.05;
    let t = t0,
      i = 0;
    duck(read - 1);
    const V = 'aeiouyаэиоуөүыяеёю';
    for (const ch of text.toLowerCase()) {
      if (t - t0 > read - 0.9) break;
      if (V.includes(ch)) {
        const n = [0, 3, 5, 7, 5, 3, 0, -2][(ch.charCodeAt(0) + i++) % 8];
        this.hum(t, P[0] * 2 ** (n / 12), 0.115 * P[1], h, who);
        t += 0.125 * P[1];
      } else if (ch === ' ') t += 0.05;
      else if ('.,?!'.includes(ch)) t += 0.24;
    }
    h.end = t;
    return h;
  }
  hum(t, f, d, h, who) {
    const x = this.x,
      o = x.createOscillator(),
      a = x.createGain(),
      b = x.createBiquadFilter(),
      c = x.createBiquadFilter();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(f * 0.96, t);
    o.frequency.exponentialRampToValueAtTime(f, t + 0.03);
    b.type = 'bandpass';
    b.frequency.value = f < 120 ? 420 : 760;
    b.Q.value = 1.4;
    c.type = 'lowpass';
    c.frequency.value = 2100;
    a.gain.setValueAtTime(0, t);
    a.gain.linearRampToValueAtTime(who === 'mangas' ? 0.5 : 0.3, t + 0.02);
    a.gain.linearRampToValueAtTime(0, t + d);
    o.connect(b).connect(c).connect(a).connect(this.bus.voice);
    o.start(t);
    o.stop(t + d + 0.02);
    h.src.push(o);
  }
  music(k) {
    this.want = k;
    if (!this.x || this.cur === k) return;
    this.cur = k;
    clearInterval(this.iv);
    this.drone?.forEach((o) => {
      try {
        o.stop();
      } catch {}
    });
    this.drone = [];
    if (!k) return;
    const T = TUNES[k],
      x = this.x;
    let s = 0,
      nt = x.currentTime + 0.08;
    const notes = {};
    let c = 0;
    T.lead.forEach((l) =>
      l.split(',').forEach((q) => {
        const [n, d] = q.trim().split(' ');
        if (n !== '-') notes[c] = [N[n] * T.key, +d];
        c += +d;
      }),
    );
    const len = c;
    const dg = x.createGain();
    dg.gain.value = 0.14;
    dg.connect(this.mus);
    const o = x.createOscillator();
    o.type = 'sawtooth';
    o.frequency.value = 110 * T.key;
    for (const [f, q, g] of [
      [240, 2, 1],
      [620, 5, 0.7],
    ]) {
      const b = x.createBiquadFilter();
      b.type = 'bandpass';
      b.frequency.value = f;
      b.Q.value = q;
      const gg = x.createGain();
      gg.gain.value = g;
      o.connect(b).connect(gg).connect(dg);
    }
    const w = x.createBiquadFilter();
    w.type = 'bandpass';
    w.Q.value = 34;
    const wg = x.createGain();
    wg.gain.value = 2.4;
    o.connect(w).connect(wg).connect(dg);
    o.start();
    this.drone.push(o);
    const harm = [8, 9, 10, 12, 10, 9, 8, 6];
    this.iv = setInterval(() => {
      if (x.state !== 'running') {
        nt = x.currentTime + 0.1;
        return;
      }
      while (nt < x.currentTime + 0.2) {
        const st = s % len,
          bar = Math.floor(st / 6),
          b = st % 6,
          bs = N[T.bass[bar % T.bass.length]] * T.key;
        if (notes[st]) this.bow(nt, notes[st][0], notes[st][1] * T.step, k === 'title' ? 0.16 : 0.13);
        if (b === 0) w.frequency.setTargetAtTime(110 * T.key * harm[bar % 8], nt, 0.05);
        if (T.drums) {
          if (b === 0 || b === 3) this.tone(nt, 0.22, 118, 44, 0.62, 'sine', this.mus);
          if (b === 2 || b === 5) this.tone(nt, 0.1, 170, 90, 0.26, 'sine', this.mus);
          if (b !== 1 && b !== 4) this.noise(nt, 0.035, 5200, 3800, 1.2, 0.11, 'bandpass', this.mus);
          if (T.drums > 1 && b === 0 && bar % 2 === 0) this.noise(nt, 0.3, 700, 120, 0.5, 0.4, 'bandpass', this.mus);
          if (b % 3 !== 1) {
            this.tone(nt, 0.16, bs * (b === 5 ? 3 : 2), bs * (b === 5 ? 3 : 2), 0.16, 'triangle', this.mus);
            this.tone(nt, 0.14, bs, bs, 0.2, 'sawtooth', this.mus);
          }
        } else if (b === 0) {
          this.tone(nt, 0.9, bs * 2, bs * 2, 0.13, 'triangle', this.mus);
          if (bar % 2 === 0) this.tone(nt, 0.5, 92, 44, 0.34, 'sine', this.mus);
        }
        nt += T.step;
        s++;
      }
    }, 50);
  }
}
