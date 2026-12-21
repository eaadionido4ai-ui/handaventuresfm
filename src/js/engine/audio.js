const clamp = (e, t, n) => Math.min(n, Math.max(t, e));
const VOICES = {
  ate: [345, 1.18, 0.9],
  kuyaYou: [300, 1.12, 0.9],
  migo: [408, 1.26, 0.85],
  tonton: [286, 1.1, 0.95],
  mama: [232, 1.05, 1],
  papa: [130, 0.87, 1.1],
  lola: [224, 1.02, 1, 'old'],
  kuya: [164, 0.94, 1],
  teacher: [246, 1.06, 1],
  tanod: [120, 0.85, 1.15],
  firefighter: [126, 0.86, 1.1],
  police: [136, 0.88, 1.1],
  neighbor: [262, 1.08, 1],
  radio: [176, 0.96, 1.5, 'box'],
  pa: [150, 0.9, 1.6, 'box'],
  door: [282, 1.08, 1.2, 'wall'],
};
export class Sound {
  constructor() {
    this.on = true;
    this.ctx = null;
    this.mood = 'play';
    this.amb = {};
    this.bar = 0;
  }
  start() {
    if (this.ctx) {
      this.ctx.resume?.();
      return;
    }
    const t = window.AudioContext || window.webkitAudioContext;
    if (t) {
      try {
        const n = (this.ctx = new t());
        this.out = n.createGain();
        this.out.gain.value = this.on ? 1.5 : 0;
        const i = n.createDynamicsCompressor();
        i.threshold.value = -16;
        i.ratio.value = 4;
        this.out.connect(i);
        i.connect(n.destination);
        const o = (f) => {
          const d = n.createGain();
          d.gain.value = f;
          d.connect(this.out);
          return d;
        };
        this.music = o(0.3);
        this.sfxB = o(0.75);
        this.voiceB = o(0.36);
        this.ambB = o(0.5);
        {
          const f = (d, m, g) => {
            const y = this.ctx.createBiquadFilter();
            const x = this.ctx.createBiquadFilter();
            const b = this.ctx.createGain();
            y.type = 'highpass';
            y.frequency.value = d;
            x.type = 'lowpass';
            x.frequency.value = m;
            b.gain.value = g;
            y.connect(x);
            x.connect(b);
            b.connect(this.voiceB);
            return y;
          };
          this.boxB = f(620, 2300, 1.5);
          this.wallB = f(60, 720, 1.3);
        }
        const s = n.createBuffer(1, n.sampleRate * 2, n.sampleRate);
        const a = s.getChannelData(0);
        let r = 0;
        for (let f = 0; f < a.length; f++) {
          const d = Math.random() * 2 - 1;
          a[f] = d;
        }
        this.noise = s;
        const l = n.createBuffer(1, n.sampleRate * 2, n.sampleRate);
        const c = l.getChannelData(0);
        for (let f = 0; f < c.length; f++) {
          r = (r + 0.02 * (Math.random() * 2 - 1)) / 1.02;
          c[f] = r * 3.5;
        }
        this.brown = l;
        const h = n.createDelay(0.6);
        const u = n.createGain();
        const p = n.createBiquadFilter();
        h.delayTime.value = 0.29;
        u.gain.value = 0.28;
        p.type = 'lowpass';
        p.frequency.value = 2400;
        h.connect(p);
        p.connect(u);
        u.connect(h);
        p.connect(this.music);
        this.echo = h;
        this.strings = {};
        this.next = n.currentTime + 0.1;
        this.timer = setInterval(() => this.sched(), 90);
        this.layer('rain', this.noise, 'bandpass', 2600, 0.5);
        this.layer('roof', this.noise, 'bandpass', 900, 0.7);
        this.layer('rainLow', this.brown, 'lowpass', 500, 0.8);
        this.layer('wind', this.brown, 'bandpass', 420, 1.3);
        this.layer('howl', this.noise, 'bandpass', 520, 14);
        this.layer('street', this.brown, 'lowpass', 300, 0.1);
        this.layer('fire', this.brown, 'bandpass', 260, 0.35);
        this.layer('flow', this.noise, 'bandpass', 620, 0.8);
        this.setAmb(this.ambName ?? 'gold');
        this.bed(this.bedO);
      } catch {
        this.ctx = null;
      }
    }
  }
  set(t) {
    this.on = t;
    if (this.ctx) {
      this.out.gain.setTargetAtTime(t ? 1.5 : 0, this.ctx.currentTime, 0.08);
    }
  }
  pause(t) {
    if (this.ctx) {
      if (t) {
        this.ctx.suspend?.();
      } else {
        this.ctx.resume?.();
      }
    }
  }
  layer(t, n, i, o, s) {
    const a = this.ctx;
    const r = a.createBufferSource();
    const l = a.createBiquadFilter();
    const c = a.createGain();
    r.buffer = n;
    r.loop = true;
    l.type = i;
    l.frequency.value = o;
    l.Q.value = s;
    c.gain.value = 0;
    r.connect(l);
    l.connect(c);
    c.connect(this.ambB);
    r.start();
    this.amb[t] = c;
    (this.filt ?? (this.filt = {}))[t] = l;
  }
  setAmb(t, n = false) {
    this.ambName = t;
    this.inside = n;
    if (!this.ctx) {
      return;
    }
    const i = this.ctx.currentTime;
    const o = {
      sunny: [0, 0, 0, 0, 0, 0.1],
      cloudy: [0, 0, 0, 0.16, 0.01, 0.06],
      gusty: [0, 0, 0, 0.42, 0.05, 0.04],
      rainy: [0.12, 0, 0.36, 0.16, 0.01, 0.03],
      dusk: [0.15, 0, 0.45, 0.34, 0.04, 0],
      night: [0.16, 0, 0.5, 0.55, 0.09, 0],
      clear: [0, 0, 0, 0.04, 0, 0.03],
      eye: [0, 0, 0, 0, 0, 0.015],
      morning: [0, 0, 0, 0.04, 0, 0.08],
    };
    const s = (o[t] ?? o.sunny).slice();
    if (n) {
      s[1] = s[0] * 2.1;
      s[0] *= 0.25;
      s[2] *= 0.6;
      s[3] *= 0.62;
      s[5] *= 0.3;
    }
    ['rain', 'roof', 'rainLow', 'wind', 'howl', 'street'].forEach((a, r) =>
      this.amb[a].gain.setTargetAtTime(s[r] * (this.duck ?? 1), i, 0.7),
    );
    this.gale = s[3];
  }
  bed(t = {}) {
    this.bedO = t;
    if (!this.ctx) {
      return;
    }
    const n = this.ctx.currentTime;
    this.amb.fire.gain.setTargetAtTime((t.fire ?? 0) * 0.9, n, 0.6);
    this.amb.flow.gain.setTargetAtTime((t.water ?? 0) * 0.16, n, 0.8);
  }
  pops() {
    const t = this.bedO?.fire;
    if (!this.ctx || !t) {
      return;
    }
    const n = this.ctx;
    const i = n.currentTime;
    for (let o = 0; o < 11; o++) {
      const s = i + Math.random() * 2.4;
      const a = n.createBufferSource();
      const r = n.createBiquadFilter();
      const l = n.createGain();
      a.buffer = this.noise;
      r.type = 'bandpass';
      r.frequency.value = 900 + Math.random() * 3200;
      r.Q.value = 2.5;
      l.gain.setValueAtTime(0, s);
      l.gain.linearRampToValueAtTime((0.1 + Math.random() * 0.22) * t, s + 0.002);
      l.gain.exponentialRampToValueAtTime(1e-4, s + 0.03 + Math.random() * 0.05);
      a.connect(r);
      r.connect(l);
      l.connect(this.ambB);
      a.start(s, Math.random());
      a.stop(s + 0.12);
    }
  }
  gusts() {
    if (!this.ctx || !(this.gale > 0.1)) {
      return;
    }
    const t = this.ctx.currentTime;
    const n = 0.6 + Math.random() * 0.9;
    this.howlF = this.howlF ?? 520;
    const i = 380 + Math.random() * 420;
    this.filt.howl.frequency.setTargetAtTime(i, t, 0.9);
    this.filt.wind.frequency.setTargetAtTime(300 + Math.random() * 320, t, 0.8);
    this.amb.wind.gain.setTargetAtTime(this.gale * n * (this.duck ?? 1), t, 0.8);
  }
  setMood(t) {
    this.mood = t;
  }
  pluck(t) {
    const n = Math.round(t * 10);
    if (this.strings[n]) {
      return this.strings[n];
    }
    const i = this.ctx.sampleRate;
    const o = Math.floor(i * 1.7);
    const s = this.ctx.createBuffer(1, o, i);
    const a = s.getChannelData(0);
    const r = Math.floor(i / t);
    const l = new Float32Array(r);
    let c = 0;
    for (let p = 0; p < r; p++) {
      c += 0.5 * (Math.random() * 2 - 1 - c);
      l[p] = c;
    }
    let h = 0;
    let u = 0;
    for (let p = 0; p < o; p++) {
      const f = l[h];
      a[p] = f * Math.min(1, p / 60) * Math.min(1, (o - p) / 3e3);
      const d = 0.5 * (f + l[(h + 1) % r]);
      l[h] = d * 0.9962;
      u = f;
      h = (h + 1) % r;
    }
    return (this.strings[n] = s);
  }
  note(t, n, i = 0.5, o = 0) {
    const s = this.ctx;
    const a = s.createBufferSource();
    const r = s.createGain();
    a.buffer = this.pluck(t);
    r.gain.value = i;
    a.connect(r);
    if (s.createStereoPanner) {
      const l = s.createStereoPanner();
      l.pan.value = o;
      r.connect(l);
      l.connect(this.music);
      l.connect(this.echo);
    } else {
      r.connect(this.music);
      r.connect(this.echo);
    }
    a.start(n);
  }
  bell(t, n, i = 0.2, o = 1.6, s = this.sfxB) {
    const a = this.ctx;
    for (const [r, l, c] of [
      [1, 1, o],
      [2.76, 0.35, o * 0.5],
      [5.4, 0.16, o * 0.25],
    ]) {
      const h = a.createOscillator();
      const u = a.createGain();
      h.frequency.value = t * r;
      u.gain.setValueAtTime(0, n);
      u.gain.linearRampToValueAtTime(i * l, n + 0.004);
      u.gain.exponentialRampToValueAtTime(1e-4, n + c);
      h.connect(u);
      u.connect(s);
      h.start(n);
      h.stop(n + c + 0.05);
    }
  }
  sched() {
    if (!this.ctx || this.ctx.state !== 'running') {
      return;
    }
    const t = this.ctx;
    for (this.next < t.currentTime - 1 && (this.next = t.currentTime + 0.1); this.next < t.currentTime + 0.5;) {
      const n = this.mood;
      const i = (c) => 440 * 2 ** ((c - 69) / 12);
      const o = this.bar++;
      const s = [
        [43, 55, 59, 62, 67],
        [40, 55, 59, 64, 67],
        [36, 55, 60, 64, 67],
        [38, 54, 57, 62, 66],
      ][o % 4];
      const a = this.next;
      let r = 0.36;
      const l = {
        play: [
          [67, 0, 71, 72, 74, 0],
          [76, 0, 74, 71, 67, 0],
          [72, 0, 76, 74, 72, 0],
          [69, 0, 71, 74, 0, 0],
          [79, 0, 76, 74, 71, 0],
          [74, 76, 74, 71, 67, 0],
          [72, 0, 71, 69, 67, 0],
          [69, 71, 69, 66, 0, 0],
        ],
        warm: [
          [79, 0, 78, 74, 71, 0],
          [76, 0, 74, 71, 67, 0],
          [72, 76, 79, 0, 76, 72],
          [78, 0, 74, 69, 74, 0],
          [83, 0, 79, 78, 79, 0],
          [81, 0, 79, 76, 74, 0],
          [76, 79, 84, 0, 83, 79],
          [81, 0, 78, 74, 0, 0],
        ],
      }[n];
      if (n === 'tense') {
        r = 0.3;
        const c = [40, 40, 38, 43][o % 4];
        [0, 3, 0, 3, 0, 5].forEach((h, u) =>
          this.note(i(c + 12 + [0, 0, 7, 10, 12, 15][u]), a + u * r, u ? 0.13 : 0.26, (u - 2.5) * 0.14),
        );
        if (o % 2) {
          this.note(i([71, 70, 67, 66][(o >> 1) % 4]), a + 2 * r, 0.17, 0.3);
        }
      } else if (n === 'storm') {
        r = 0.46;
        const c = [40, 36, 38, 35][o % 4];
        this.note(i(c), a, 0.34, 0);
        this.note(i(c + 12), a + r * 1.5, 0.16, -0.2);
        this.note(i(c + 7), a + r * 3, 0.16, 0.2);
        if (o % 2 === 0) {
          this.note(i([64, 63, 59, 60][(o >> 1) % 4]), a + r * 4, 0.12, 0.35);
        }
      } else {
        if (n === 'soft') {
          r = 0.56;
          [0, 2, 3, 4].forEach((c, h) => this.note(i(s[c]), a + h * r, 0.17, (h - 2) * 0.12));
          if (o % 2 === 0) {
            this.note(i([74, 71, 72, 69][(o >> 1) % 4]), a + 4 * r, 0.17, 0.2);
          }
        } else if (n !== 'hush') {
          if (n === 'warm') {
            r = 0.34;
          }
          [0, 2, 3, 4, 3, 2].forEach((c, h) => this.note(i(s[c]), a + h * r, h ? 0.22 : 0.4, (h - 2.5) * 0.12));
          (l?.[o % 8] ?? []).forEach((c, h) => {
            if (c) {
              this.note(i(c), a + h * r + 0.012, n === 'warm' ? 0.4 : 0.3, 0.15);
              if (n === 'warm' && h % 2 === 0) {
                this.bell(i(c + 12), a + h * r, 0.03, 1.2, this.music);
              }
            }
          });
        }
      }
      this.gusts();
      this.pops();
      if ((this.ambName === 'sunny' || this.ambName === 'morning') && !this.inside && o % 2 === 0) {
        this.chirp(a + Math.random() * 2);
      }
      if (this.ambName === 'clear' || this.ambName === 'eye') {
        this.cricket(a + Math.random());
      }
      this.next += r * 6;
    }
  }
  chirp(t) {
    const n = this.ctx;
    for (let i = 0; i < 2 + Math.random() * 3; i++) {
      const o = n.createOscillator();
      const s = n.createGain();
      const a = t + i * 0.13;
      const r = 2900 + Math.random() * 900;
      o.frequency.setValueAtTime(r, a);
      o.frequency.exponentialRampToValueAtTime(r * 1.35, a + 0.05);
      o.frequency.exponentialRampToValueAtTime(r * 0.9, a + 0.09);
      s.gain.setValueAtTime(0, a);
      s.gain.linearRampToValueAtTime(0.022, a + 0.02);
      s.gain.linearRampToValueAtTime(0, a + 0.1);
      o.connect(s);
      s.connect(this.ambB);
      o.start(a);
      o.stop(a + 0.12);
    }
  }
  cricket(t) {
    const n = this.ctx;
    for (let i = 0; i < 4; i++) {
      const o = n.createOscillator();
      const s = n.createGain();
      const a = t + i * 0.055;
      o.frequency.value = 4300;
      s.gain.setValueAtTime(0, a);
      s.gain.linearRampToValueAtTime(0.012, a + 0.012);
      s.gain.linearRampToValueAtTime(0, a + 0.035);
      o.connect(s);
      s.connect(this.ambB);
      o.start(a);
      o.stop(a + 0.05);
    }
  }
  burst(t, n, i, o, s, a, r = {}) {
    const l = this.ctx;
    const c = l.currentTime + (r.at ?? 0);
    const h = l.createBufferSource();
    const u = l.createBiquadFilter();
    const p = l.createGain();
    h.buffer = t;
    h.loop = true;
    u.type = n;
    u.Q.value = r.q ?? 0.8;
    u.frequency.setValueAtTime(i, c);
    u.frequency.exponentialRampToValueAtTime(o, c + s);
    p.gain.setValueAtTime(0, c);
    p.gain.linearRampToValueAtTime(a, c + (r.a ?? 0.005));
    p.gain.exponentialRampToValueAtTime(8e-4, c + s);
    h.connect(u);
    u.connect(p);
    p.connect(this.sfxB);
    h.start(c, Math.random());
    h.stop(c + s + 0.05);
  }
  tone(t, n, i, o, s, a = {}) {
    const r = this.ctx;
    const l = r.currentTime + (a.at ?? 0);
    const c = r.createOscillator();
    const h = r.createGain();
    c.type = t;
    c.frequency.setValueAtTime(n, l);
    c.frequency.exponentialRampToValueAtTime(i, l + o);
    h.gain.setValueAtTime(0, l);
    h.gain.linearRampToValueAtTime(s, l + (a.a ?? 0.006));
    h.gain.exponentialRampToValueAtTime(8e-4, l + o);
    c.connect(h);
    h.connect(this.sfxB);
    c.start(l);
    c.stop(l + o + 0.03);
  }
  sfx(t, n = 1) {
    if (!this.ctx || !this.on) {
      return;
    }
    const i = this.noise;
    const o = this.brown;
    const s = this.ctx.currentTime;
    (
      ({
        whoosh2: () => {
          this.burst(i, 'bandpass', 260, 1500, 0.9, 0.42, { a: 0.28, q: 0.8 });
          this.burst(o, 'lowpass', 200, 700, 1, 0.8, { a: 0.3 });
        },
        crack: () => {
          this.burst(i, 'highpass', 3200, 700, 0.1, 0.9);
          this.burst(i, 'bandpass', 1800, 300, 0.3, 0.5, { at: 0.05 });
          this.tone('triangle', 300, 70, 0.22, 0.4);
        },
        bang: () => {
          this.burst(i, 'bandpass', 900, 260, 0.5, 1, { q: 1.2 });
          this.tone('sine', 120, 38, 0.55, 0.9);
          for (const [a, r] of [
            [410, 0.22],
            [633, 0.16],
            [977, 0.1],
          ]) {
            this.tone('square', a, a * 0.96, 0.75, r * 0.35);
          }
        },
        buzz: () => {
          this.tone('square', 120, 118, 0.16, 0.16);
          this.tone('square', 120, 118, 0.2, 0.16, { at: 0.24 });
          this.burst(i, 'highpass', 4e3, 3e3, 0.1, 0.2);
        },
        zap: () => {
          for (let a = 0; a < 6; a++) {
            this.burst(i, 'highpass', 5200, 3e3, 0.035, 0.28, { at: a * 0.055 + Math.random() * 0.02 });
          }
          this.tone('sawtooth', 98, 96, 0.34, 0.1);
        },
        ouch: () => {
          this.tone('triangle', 620, 240, 0.28, 0.35);
        },
        splash2: () => {
          this.burst(i, 'bandpass', 700, 2400, 0.5, 0.5, { a: 0.03, q: 0.6 });
          this.burst(o, 'lowpass', 500, 160, 0.4, 0.6);
        },
        wade: () => this.burst(i, 'bandpass', 700, 420, 0.3, 0.1 * n, { a: 0.06 }),
        siren: () => {
          for (let a = 0; a < 3; a++) {
            this.tone('triangle', 640, 1150, 0.42, 0.16, { at: a * 0.86, a: 0.05 });
            this.tone('triangle', 1150, 640, 0.42, 0.16, { at: a * 0.86 + 0.43, a: 0.02 });
          }
        },
        honk: () => {
          for (const a of [0, 0.34]) {
            this.tone('sawtooth', 311, 309, 0.24, 0.12, { at: a });
            this.tone('sawtooth', 392, 390, 0.24, 0.12, { at: a });
          }
        },
        rumble: () => {
          this.burst(o, 'lowpass', 120, 60, 3.2, 1.6 * n, { a: 0.4 });
          for (let a = 0; a < 12; a++) {
            this.burst(i, 'bandpass', 600 + Math.random() * 900, 300, 0.06, 0.12, {
              at: 0.2 + a * 0.2 + Math.random() * 0.1,
            });
          }
        },
        crash: () => {
          this.burst(i, 'bandpass', 2400, 500, 0.45, 0.8);
          for (let a = 0; a < 7; a++) {
            this.tone('triangle', 900 + Math.random() * 1600, 500, 0.12, 0.12, { at: 0.04 + a * 0.05 });
          }
          this.tone('sine', 130, 50, 0.3, 0.6);
        },
        alarm: () => {
          for (let a = 0; a < 3; a++) {
            this.tone('square', 2950, 2945, 0.16, 0.1 * n, { at: a * 0.27 });
          }
        },
        cough: () => {
          for (const a of [0, 0.3, 0.78, 1.05]) {
            this.burst(i, 'bandpass', 900, 420, 0.13, 0.34, { at: a, q: 1.5 });
            this.tone('sawtooth', 240, 130, 0.1, 0.1, { at: a });
          }
        },
        spray: () => {
          this.burst(i, 'bandpass', 2300, 2900, 2.1, 0.15 * n, { a: 0.25, q: 0.7 });
          this.burst(o, 'lowpass', 520, 360, 2, 0.3 * n, { a: 0.3 });
        },
        cloth: () => {
          this.burst(i, 'bandpass', 1300, 2300, 0.16, 0.12, { a: 0.04 });
          this.burst(i, 'bandpass', 1700, 900, 0.18, 0.1, { at: 0.14, a: 0.04 });
        },
        gasp: () => this.burst(i, 'bandpass', 900, 2100, 0.28, 0.12, { a: 0.14, q: 1.6 }),
        lock: () => {
          this.burst(i, 'highpass', 2600, 1800, 0.035, 0.3);
          this.tone('square', 520, 360, 0.05, 0.07, { at: 0.07 });
          this.burst(o, 'lowpass', 900, 240, 0.07, 0.7, { at: 0.09 });
        },
        vibe: () => {
          for (const a of [0, 0.34]) {
            for (let r = 0; r < 5; r++) {
              this.tone('square', 172, 168, 0.03, 0.12, { at: a + r * 0.042 });
            }
          }
        },
        knock: () => {
          for (const a of [0, 0.2, 0.62, 0.82]) {
            this.tone('sine', 210, 110, 0.1, 0.55, { at: a });
            this.burst(i, 'bandpass', 700, 300, 0.05, 0.3, { at: a });
          }
        },
        zip: () => {
          for (let a = 0; a < 14; a++) {
            this.burst(i, 'bandpass', 1500 + a * 190, 1800 + a * 190, 0.03, 0.17, { at: a * 0.026, q: 3 });
          }
        },
        static: () => this.burst(i, 'bandpass', 2200, 1300, 0.55, 0.14, { q: 0.6 }),
        jingle: () => [523, 659, 784, 1047].forEach((a, r) => this.bell(a, s + r * 0.11, 0.1, 1)),
        match: () => {
          this.burst(i, 'highpass', 2600, 5200, 0.35, 0.26, { a: 0.03 });
        },
        blow: () => this.burst(i, 'bandpass', 900, 400, 0.4, 0.18, { a: 0.06 }),
        door: () => {
          this.burst(o, 'lowpass', 420, 120, 0.22, 0.7);
          this.tone('sawtooth', 220, 330, 0.3, 0.025, { a: 0.08 });
        },
        slam: () => {
          this.burst(o, 'lowpass', 600, 90, 0.3, 1.1);
          this.tone('sine', 110, 46, 0.25, 0.6);
        },
        clank: () => {
          this.tone('square', 720, 690, 0.2, 0.07);
          this.burst(i, 'bandpass', 2600, 1800, 0.06, 0.22);
        },
        can: () => {
          for (const a of [0, 0.1, 0.23]) {
            this.tone('square', 1250, 1180, 0.09, 0.07, { at: a });
            this.burst(i, 'bandpass', 3400, 2500, 0.05, 0.16, { at: a });
          }
        },
        flap: () => {
          for (let a = 0; a < 5; a++) {
            this.burst(i, 'bandpass', 700, 420, 0.07, 0.16, { at: a * 0.1 });
          }
        },
        stamp: () => {
          this.tone('sine', 170, 60, 0.16, 0.7);
          this.burst(o, 'lowpass', 800, 200, 0.1, 0.6);
          [784, 1047].forEach((a, r) => this.bell(a, s + 0.08 + r * 0.07, 0.07, 0.9));
        },
        stampBad: () => {
          this.tone('sine', 150, 55, 0.18, 0.7);
          this.burst(o, 'lowpass', 700, 160, 0.12, 0.6);
          this.tone('triangle', 330, 262, 0.32, 0.12, { at: 0.1 });
        },
        rooster: () => {
          for (const [a, r, l, c] of [
            [520, 700, 0, 0.14],
            [700, 760, 0.17, 0.12],
            [760, 980, 0.32, 0.22],
            [980, 560, 0.55, 0.55],
          ]) {
            this.tone('sawtooth', a, r, c, 0.045, { at: l, a: 0.03 });
          }
        },
        snap: () => {
          this.burst(i, 'highpass', 2500, 900, 0.07, 0.5);
          this.tone('triangle', 520, 120, 0.12, 0.3);
        },
        thud: () => {
          this.tone('sine', 150, 55, 0.18, 0.5);
          this.burst(o, 'lowpass', 500, 120, 0.14, 0.5);
        },
        tap: () => this.tone('sine', 420, 240, 0.05, 0.1 * n),
        step: () => this.burst(i, 'bandpass', 900, 380, 0.05, 0.035 * n),
        splash: () => this.burst(i, 'bandpass', 1400, 600, 0.16, 0.1 * n),
        rip: () => {
          for (let a = 0; a < 6; a++) {
            this.burst(i, 'bandpass', 2600 - a * 180, 1800, 0.06, 0.22, { at: a * 0.035, q: 1.6 });
          }
        },
        pop: () => {
          this.tone('sine', 220, 720, 0.09, 0.3);
          this.burst(i, 'highpass', 1400, 3e3, 0.12, 0.16);
        },
        whoosh: () => this.burst(i, 'bandpass', 420, 1900, 0.42, 0.16, { a: 0.18, q: 0.9 }),
        catch: () => {
          this.tone('sine', 360, 560, 0.1, 0.25);
          [784, 988, 1175].forEach((a, r) => this.bell(a, s + 0.05 + r * 0.06, 0.07, 0.7));
        },
        thunder: () => {
          this.burst(o, 'lowpass', 240, 50, 2.6, 1, { a: 0.12 });
          this.burst(o, 'lowpass', 160, 45, 2, 0.7, { at: 0.5, a: 0.2 });
        },
        jeep: () => {
          this.burst(o, 'lowpass', 220, 130, 3.2, 0.9, { a: 1.4 });
          this.tone('sawtooth', 74, 62, 3, 0.07, { a: 1.3 });
          this.tone('square', 392, 390, 0.16, 0.05, { at: 0.9 });
          this.tone('square', 494, 492, 0.22, 0.05, { at: 1.1 });
        },
        bark: () => {
          for (const a of [0, 0.22]) {
            this.tone('sawtooth', 520, 230, 0.1, 0.16, { at: a });
            this.burst(i, 'bandpass', 1100, 600, 0.09, 0.14, { at: a, q: 1.4 });
          }
        },
        whine: () => {
          this.tone('sine', 820, 560, 0.42, 0.09, { a: 0.1 });
          this.tone('sine', 760, 520, 0.38, 0.08, { at: 0.55, a: 0.08 });
        },
        creak: () => {
          this.tone('sawtooth', 640, 520, 0.16, 0.03, { a: 0.04 });
          this.tone('sawtooth', 560, 700, 0.14, 0.026, { at: 0.55, a: 0.04 });
        },
        page: () => {
          this.burst(i, 'bandpass', 1600, 4200, 0.2, 0.13, { a: 0.05 });
        },
        tear: () => {
          for (let a = 0; a < 8; a++) {
            this.burst(i, 'bandpass', 3200, 2400, 0.04, 0.13, { at: a * 0.028, q: 2 });
          }
        },
        pick: () => {
          this.bell(659, s, 0.09, 0.5);
          this.bell(988, s + 0.07, 0.08, 0.6);
        },
        note: () => {
          this.bell(1318, s, 0.05, 0.6);
          this.bell(1760, s + 0.08, 0.04, 0.7);
        },
        click: () => this.burst(i, 'highpass', 3e3, 2e3, 0.03, 0.35),
        ring: () => {
          for (const a of [0, 0.5]) {
            for (let r = 0; r < 6; r++) {
              this.tone('sine', r % 2 ? 1320 : 1100, r % 2 ? 1318 : 1098, 0.05, 0.05, { at: a + r * 0.05 });
            }
          }
        },
        star: () => [523, 659, 784, 1047, 1319, 1568, 2093].forEach((a, r) => this.bell(a, s + r * 0.085, 0.13, 2.4)),
        twinkle: () => this.bell([1047, 1175, 1319, 1568, 1760][Math.floor(Math.random() * 5)], s, 0.055, 1.3),
        warm: () => [392, 494, 587, 784].forEach((a, r) => this.bell(a, s + r * 0.09, 0.08, 1.6)),
        iris: () => this.burst(i, 'bandpass', 600, 1800, 0.35, 0.05, { a: 0.12 }),
      })[t] ?? (() => {})
    )();
  }
  voice(t, n, i, o = false) {
    if (!this.ctx || !this.on) {
      return;
    }
    const s = this.ctx;
    const a = VOICES[t];
    if (!a) {
      return;
    }
    const r = n.toLowerCase().replace(/[^a-z .,!?']/g, '');
    const l = Math.max(1, r.length);
    const c = s.currentTime + 0.03;
    const h = { a: [800, 1250], e: [520, 1850], i: [320, 2300], o: [500, 900], u: [350, 800], y: [320, 2200] };
    const u = /\?\s*$/.test(n);
    const p = /!\s*$/.test(n);
    let f = -9;
    let d = this.voiceB;
    if (a[3] === 'box') {
      d = this.boxB;
    } else if (a[3] === 'wall') {
      d = this.wallB;
    }
    const m = o ? 0.38 : 1;
    for (let g = 0; g < r.length; g++) {
      const y = h[r[g]];
      if (!y || g - f < 2) {
        continue;
      }
      f = g;
      const x = g / l;
      const b = c + x * i;
      let w = a[0] * (1 + 0.1 * Math.sin(g * 1.7 + l) + 0.06 * Math.sin(g * 0.53)) * (1 - 0.1 * x);
      if (u && x > 0.72) {
        w *= 1 + (x - 0.72) * 1.3;
      }
      if (p) {
        w *= 1.08;
      }
      const T = clamp((i / l) * 2.1, 0.07, 0.15);
      const S = s.createOscillator();
      const E = s.createGain();
      S.type = a[3] === 'old' ? 'triangle' : 'sawtooth';
      S.frequency.setValueAtTime(w, b);
      S.frequency.linearRampToValueAtTime(w * (0.94 + 0.1 * Math.sin(g)), b + T);
      if (a[3] === 'old') {
        const R = s.createOscillator();
        const v = s.createGain();
        R.frequency.value = 6.2;
        v.gain.value = w * 0.022;
        R.connect(v);
        v.connect(S.frequency);
        R.start(b);
        R.stop(b + T + 0.03);
      }
      E.gain.setValueAtTime(0, b);
      E.gain.linearRampToValueAtTime(0.9 * a[2] * m, b + 0.012);
      E.gain.setValueAtTime(0.75 * a[2] * m, b + T * 0.55);
      E.gain.linearRampToValueAtTime(0, b + T);
      for (let R = 0; R < 2; R++) {
        const v = s.createBiquadFilter();
        v.type = 'bandpass';
        v.frequency.value = y[R] * a[1];
        v.Q.value = R ? 7 : 5;
        const _ = s.createGain();
        _.gain.value = R ? 0.55 : 1;
        S.connect(v);
        v.connect(_);
        _.connect(E);
      }
      E.connect(d);
      S.start(b);
      S.stop(b + T + 0.02);
    }
  }
}
