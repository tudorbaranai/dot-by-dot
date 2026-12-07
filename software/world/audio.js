// Procedural, spatialised soundscape (WebAudio, HRTF). No audio files.
import { rng } from './util.js';

const MODE = [0, 2, 3, 6, 7, 9, 10, 12, 14, 15]; // Romanian minor (Dorian #4)

export class AudioEngine {
  constructor() { this.ctx = null; this.sources = []; this.enabled = false; this.vol = 0.8; }

  async start() {
    if (this.ctx) { if (this.ctx.state !== 'running') await this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    const ctx = this.ctx = new AC();
    this.master = ctx.createGain(); this.master.gain.value = new URLSearchParams(location.search).get('mute') === '1' ? 0 : 0.9;
    this.hardMute = this.master.gain.value === 0;
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 4;
    this.master.connect(comp).connect(ctx.destination);
    this.spatial = ctx.createGain(); this.spatial.gain.value = this.vol; this.spatial.connect(this.master);
    this.sfx = ctx.createGain(); this.sfx.gain.value = 0.7; this.sfx.connect(this.master);
    const len = ctx.sampleRate * 2, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    this.noiseBuf = buf;
    this.enabled = true;
    this.timer = setInterval(() => this.schedule(), 60);
    this.motor = this.makeMotor();
    if (ctx.state !== 'running') await ctx.resume();
  }
  setVolume(v) { this.vol = v; if (this.spatial) this.spatial.gain.setTargetAtTime(v, this.ctx.currentTime, 0.1); }
  mute(m) { if (this.master && !this.hardMute) this.master.gain.setTargetAtTime(m ? 0 : 0.9, this.ctx.currentTime, 0.05); }

  // ---------- primitives ----------
  noise(out, type = 'bandpass', freq = 1000, Q = 1, gain = 0.2) {
    const s = this.ctx.createBufferSource(); s.buffer = this.noiseBuf; s.loop = true; s.loopStart = Math.random();
    const f = this.ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = Q;
    const g = this.ctx.createGain(); g.gain.value = gain;
    s.connect(f).connect(g).connect(out); s.start(this.ctx.currentTime, Math.random() * 1.5);
    return { s, f, g };
  }
  lfo(param, rate, depth, type = 'sine') {
    const o = this.ctx.createOscillator(); o.type = type; o.frequency.value = rate;
    const g = this.ctx.createGain(); g.gain.value = depth; o.connect(g).connect(param); o.start(); return o;
  }
  tone(out, t, freq, dur, gain, type = 'sine', attack = 0.004, freqEnd = null) {
    const o = this.ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(freq, t);
    if (freqEnd) o.frequency.exponentialRampToValueAtTime(freqEnd, t + dur);
    const g = this.ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(out); o.start(t); o.stop(t + dur + 0.05); return o;
  }
  burst(out, t, dur, type, freq, Q, gain) {
    const s = this.ctx.createBufferSource(); s.buffer = this.noiseBuf;
    const f = this.ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = Q;
    const g = this.ctx.createGain(); g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f).connect(g).connect(out); s.start(t, Math.random() * 1.5); s.stop(t + dur + 0.02);
  }

  // ---------- POI sources ----------
  addPOI(poi, y = 2) {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const out = ctx.createGain(); out.gain.value = 1;
    const p = ctx.createPanner();
    p.panningModel = 'HRTF'; p.distanceModel = 'exponential'; p.refDistance = 7; p.rolloffFactor = 1.35; p.maxDistance = 400;
    const [x, z] = poi.pos;
    if (p.positionX) { p.positionX.value = x; p.positionY.value = y; p.positionZ.value = z; } else p.setPosition(x, y, z);
    out.connect(p).connect(this.spatial);
    const src = { poi, x, z, out, panner: p, next: 0, r: rng(poi.id.length * 97 + x * 13 + 7), state: {} };
    const gen = GEN[poi.sound] || GEN.wind;
    src.gen = gen; gen.init?.call(this, src);
    this.sources.push(src);
  }
  schedule() {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime, until = now + 0.25;
    for (const s of this.sources) {
      const d = Math.hypot(s.x - (this.lx || 0), s.z - (this.lz || 0));
      if (d > 110 || !s.gen.tick) { s.next = Math.max(s.next, now); continue; }
      if (s.next < now) s.next = now + 0.02;
      let guard = 0;
      while (s.next < until && guard++ < 40) s.next = s.gen.tick.call(this, s, s.next);
    }
  }
  setListener(x, y, z, yaw) {
    if (!this.ctx) return;
    this.lx = x; this.lz = z;
    const L = this.ctx.listener, fx = -Math.sin(yaw), fz = -Math.cos(yaw), t = this.ctx.currentTime;
    if (L.positionX) {
      L.positionX.setTargetAtTime(x, t, 0.03); L.positionY.setTargetAtTime(y, t, 0.03); L.positionZ.setTargetAtTime(z, t, 0.03);
      L.forwardX.setTargetAtTime(fx, t, 0.03); L.forwardY.setTargetAtTime(0, t, 0.03); L.forwardZ.setTargetAtTime(fz, t, 0.03);
      L.upX.value = 0; L.upY.value = 1; L.upZ.value = 0;
    } else { L.setPosition(x, y, z); L.setOrientation(fx, 0, fz, 0, 1, 0); }
  }

  // ---------- car + UI sounds ----------
  makeMotor() {
    const ctx = this.ctx, g = ctx.createGain(); g.gain.value = 0;
    const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 60;
    const o2 = ctx.createOscillator(); o2.type = 'triangle'; o2.frequency.value = 120;
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 500; f.Q.value = 3;
    o.connect(f); o2.connect(f); f.connect(g).connect(this.sfx); o.start(); o2.start();
    return { g, o, o2, f };
  }
  setMotor(speed01, drift) {
    if (!this.motor) return;
    const t = this.ctx.currentTime, s = Math.min(1, Math.abs(speed01));
    this.motor.g.gain.setTargetAtTime(s > 0.02 ? 0.025 + s * 0.05 : 0, t, 0.08);
    this.motor.o.frequency.setTargetAtTime(55 + s * 120, t, 0.08);
    this.motor.o2.frequency.setTargetAtTime(110 + s * 260 + (drift ? 40 : 0), t, 0.08);
    this.motor.f.frequency.setTargetAtTime(400 + s * 900, t, 0.1);
  }
  skid(on) {
    if (!this.ctx) return;
    if (!this.skidN) { this.skidN = this.noise(this.sfx, 'bandpass', 1800, 2, 0); }
    this.skidN.g.gain.setTargetAtTime(on ? 0.06 : 0, this.ctx.currentTime, 0.05);
  }
  honk() {
    if (!this.ctx) return; const t = this.ctx.currentTime, out = this.sfx;
    const f = this.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 2200; f.connect(out);
    for (const [st, du] of [[0, 0.16], [0.22, 0.32]]) for (const fr of [392, 494]) {
      const o = this.ctx.createOscillator(); o.type = 'square'; o.frequency.value = fr;
      const g = this.ctx.createGain(); g.gain.setValueAtTime(0, t + st); g.gain.linearRampToValueAtTime(0.09, t + st + 0.015); g.gain.setValueAtTime(0.09, t + st + du - 0.03); g.gain.linearRampToValueAtTime(0, t + st + du);
      o.connect(g).connect(f); o.start(t + st); o.stop(t + st + du + 0.02);
    }
  }
  earcon(kind = 'near') {
    if (!this.ctx) return; const t = this.ctx.currentTime;
    if (kind === 'near') { this.tone(this.sfx, t, 659, 0.5, 0.12); this.tone(this.sfx, t + 0.14, 880, 0.7, 0.1); }
    else if (kind === 'found') { [0, 3, 7, 12, 15].forEach((st, i) => { this.tone(this.sfx, t + i * 0.09, 440 * 2 ** (MODE[i % MODE.length] / 12) * 1.5, 1.1, 0.1, 'triangle'); this.tone(this.sfx, t + i * 0.09, 440 * 2 ** (MODE[i % MODE.length] / 12) * 3, 0.6, 0.03); }); }
    else if (kind === 'tick') { this.tone(this.sfx, t, 1200, 0.08, 0.05); }
    else if (kind === 'win') {
      for (let i = 0; i < 16; i++) { const deg = MODE[[0, 2, 4, 5, 4, 2, 4, 7, 7, 6, 5, 4, 2, 4, 2, 0][i]]; this.tone(this.sfx, t + i * 0.13, 440 * 2 ** (deg / 12), 0.3, 0.12, 'triangle'); }
      this.tone(this.sfx, t, 110, 2.4, 0.08, 'sawtooth'); this.tone(this.sfx, t + 2.1, 880, 2.5, 0.08);
    }
  }
}

// ---------- generators (this = AudioEngine) ----------
const GEN = {
  bells: {
    tick(s, t) {
      const pitches = [196, 247, 294, 392];
      s.state.i = (s.state.i || 0) + 1;
      const pat = [0, 1, 2, 1, 0, 2, 3, 2];
      const k = s.state.i % 12;
      if (k < 8) {
        const f = pitches[pat[k]];
        const part = [[0.5, 0.35, 4], [1, 0.6, 3], [1.19, 0.3, 2.2], [1.5, 0.22, 1.8], [2, 0.3, 1.5], [2.74, 0.12, 1], [3.0, 0.1, 0.8], [4.1, 0.06, 0.5]];
        for (const [m, a, d] of part) this.tone(s.out, t, f * m, d, a * 0.5, 'sine', 0.002);
        this.burst(s.out, t, 0.04, 'bandpass', 3000, 2, 0.15);
      }
      return t + (k < 8 ? 0.85 : 0.9);
    }
  },
  water: {
    init(s) { const n = this.noise(s.out, 'bandpass', 650, 0.6, 0.35); this.lfo(n.f.frequency, 0.13, 220); const h = this.noise(s.out, 'highpass', 3500, 0.5, 0.05); this.lfo(h.g.gain, 0.4, 0.03); },
    tick(s, t) { const f = 400 + s.r() * 900; this.tone(s.out, t, f, 0.07, 0.08 * s.r(), 'sine', 0.003, f * 2.2); return t + 0.08 + s.r() * 0.35; }
  },
  hora: {
    init(s) {
      const ctx = this.ctx, f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 700; const g = ctx.createGain(); g.gain.value = 0.05;
      for (const fr of [110, 164.8]) { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = fr; o.connect(f); o.start(); }
      f.connect(g).connect(s.out);
      // pre-compose a 32-step tune that loops
      const R = rng(1977), mel = []; let deg = 4;
      for (let i = 0; i < 32; i++) {
        if (i % 8 === 7 && R() < 0.6) { mel.push(-1); continue; }
        deg = Math.max(0, Math.min(9, deg + [-2, -1, -1, 0, 1, 1, 2][Math.floor(R() * 7)]));
        if (i % 16 === 15) deg = 0; mel.push(deg);
      }
      s.state.mel = mel; s.state.i = 0;
    },
    tick(s, t) {
      const step = 0.17, i = s.state.i++ % 32, deg = s.state.mel[i];
      if (deg >= 0) {
        const f = 440 * 2 ** (MODE[deg] / 12);
        const o = this.ctx.createOscillator(); o.type = 'triangle'; o.frequency.setValueAtTime(f * 0.97, t); o.frequency.linearRampToValueAtTime(f, t + 0.03);
        const v = this.ctx.createOscillator(); v.frequency.value = 6; const vg = this.ctx.createGain(); vg.gain.value = 5; v.connect(vg).connect(o.frequency);
        const g = this.ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.13, t + 0.02); g.gain.setValueAtTime(0.11, t + step * 0.8); g.gain.exponentialRampToValueAtTime(0.0001, t + step * 1.05);
        o.connect(g).connect(s.out); o.start(t); v.start(t); o.stop(t + step * 1.1); v.stop(t + step * 1.1);
        this.tone(s.out, t, f * 2, step, 0.025, 'sine');
      }
      if (i % 2 === 0) this.tone(s.out, t, i % 4 === 0 ? 85 : 120, 0.16, i % 4 === 0 ? 0.35 : 0.15, 'sine', 0.002, 45);
      if (i % 4 === 2) this.burst(s.out, t, 0.06, 'highpass', 5000, 0.7, 0.08);
      return t + step;
    }
  },
  loom: {
    tick(s, t) {
      const k = s.state.k = ((s.state.k || 0) + 1) % 4;
      if (k === 0 || k === 1) { this.burst(s.out, t, 0.05, 'bandpass', 2400, 4, 0.6); this.tone(s.out, t, 900, 0.04, 0.08, 'square'); return t + (k === 0 ? 0.22 : 0.45); }
      if (k === 2) { this.tone(s.out, t, 150, 0.16, 0.6, 'sine', 0.002, 70); this.burst(s.out, t, 0.09, 'lowpass', 600, 1, 0.5); return t + 0.42; }
      this.tone(s.out, t, 210, 0.12, 0.06, 'sawtooth', 0.02, 240); return t + 0.52;
    }
  },
  wind: {
    init(s) {
      const n = this.noise(s.out, 'lowpass', 500, 0.8, 0.35); this.lfo(n.f.frequency, 0.07, 300); this.lfo(n.g.gain, 0.11, 0.15);
      const w = this.noise(s.out, 'bandpass', 900, 18, 0.25); this.lfo(w.f.frequency, 0.05, 250); this.lfo(w.g.gain, 0.09, 0.2);
    }
  },
  birds: {
    tick(s, t) {
      const n = 2 + Math.floor(s.r() * 5), base = 2600 + s.r() * 2400, trill = s.r() < 0.35;
      let tt = t;
      for (let i = 0; i < n; i++) {
        const d = trill ? 0.04 : 0.06 + s.r() * 0.07;
        this.tone(s.out, tt, base * (0.9 + s.r() * 0.2), d, 0.07, 'sine', 0.004, base * (trill ? 1.15 : 0.6 + s.r() * 0.9));
        tt += d + (trill ? 0.015 : 0.03 + s.r() * 0.06);
      }
      return tt + 0.5 + s.r() * 2.2;
    }
  },
  fire: {
    init(s) { const n = this.noise(s.out, 'lowpass', 350, 0.7, 0.3); this.lfo(n.g.gain, 0.6, 0.08); this.noise(s.out, 'bandpass', 1200, 0.8, 0.03); },
    tick(s, t) { this.burst(s.out, t, 0.006 + s.r() * 0.02, 'highpass', 1500 + s.r() * 3000, 0.7, 0.2 + s.r() * 0.5); return t + 0.02 + s.r() * s.r() * 0.25; }
  },
  sheep: {
    tick(s, t) {
      if (s.r() < 0.55) { // sheep bell
        const f = 1150 + s.r() * 400; this.tone(s.out, t, f, 0.35, 0.05); this.tone(s.out, t, f * 1.52, 0.22, 0.03); this.tone(s.out, t, f * 2.4, 0.12, 0.02);
        return t + 0.25 + s.r() * 1.0;
      }
      const ctx = this.ctx, f0 = 260 + s.r() * 140, dur = 0.55 + s.r() * 0.35;
      const f1 = ctx.createBiquadFilter(); f1.type = 'bandpass'; f1.frequency.value = 950; f1.Q.value = 1.8;
      const f2 = ctx.createBiquadFilter(); f2.type = 'bandpass'; f2.frequency.value = 2300; f2.Q.value = 3;
      const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.5, t + 0.05); g.gain.setValueAtTime(0.4, t + dur * 0.7); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      const trem = ctx.createOscillator(); trem.frequency.value = 7 + s.r() * 2; const tg = ctx.createGain(); tg.gain.value = 0.22; trem.connect(tg).connect(g.gain);
      f1.connect(g); f2.connect(g); g.connect(s.out);
      for (const m of [1, 1.006]) {
        const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f0 * m, t); o.frequency.linearRampToValueAtTime(f0 * m * 0.9, t + dur);
        const v = ctx.createOscillator(); v.frequency.value = 6.5; const vg = ctx.createGain(); vg.gain.value = 14; v.connect(vg).connect(o.frequency);
        o.connect(f1); o.connect(f2); o.start(t); v.start(t); o.stop(t + dur + 0.05); v.stop(t + dur + 0.05);
      }
      trem.start(t); trem.stop(t + dur + 0.05);
      return t + dur + 1.5 + s.r() * 3.5;
    }
  },
  chant: {
    init(s) {
      const ctx = this.ctx, mix = ctx.createGain(); mix.gain.value = 0.11;
      const fa = ctx.createBiquadFilter(); fa.type = 'bandpass'; fa.frequency.value = 700; fa.Q.value = 5;
      const fb = ctx.createBiquadFilter(); fb.type = 'bandpass'; fb.frequency.value = 1100; fb.Q.value = 6;
      fa.connect(mix); fb.connect(mix); mix.connect(s.out);
      const mk = (f) => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.connect(fa); o.connect(fb); o.start(); return o; };
      mk(110); mk(110.4); s.state.voice = mk(220); s.state.fa = fa; s.state.fb = fb; s.state.k = 0;
    },
    tick(s, t) {
      const notes = [220, 247, 262, 247, 220, 196, 220, 233];
      const vowels = [[700, 1100], [450, 800], [500, 1700], [350, 700]];
      const k = s.state.k++ % notes.length, v = vowels[Math.floor(s.r() * 4)];
      s.state.voice.frequency.setTargetAtTime(notes[k], t, 0.12);
      s.state.fa.frequency.setTargetAtTime(v[0], t, 0.3); s.state.fb.frequency.setTargetAtTime(v[1], t, 0.3);
      return t + 1.6 + s.r() * 1.4;
    }
  },
  mill: {
    init(s) { const n = this.noise(s.out, 'bandpass', 420, 0.6, 0.3); this.lfo(n.g.gain, 0.45, 0.1); },
    tick(s, t) {
      const ctx = this.ctx;
      const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(70, t); o.frequency.linearRampToValueAtTime(105, t + 0.25); o.frequency.linearRampToValueAtTime(80, t + 0.55);
      const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 750; f.Q.value = 7;
      const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.35, t + 0.08); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
      o.connect(f).connect(g).connect(s.out); o.start(t); o.stop(t + 0.65);
      this.tone(s.out, t + 0.75, 110, 0.3, 0.5, 'sine', 0.002, 55);
      for (let i = 0; i < 6; i++) this.burst(s.out, t + i * 0.38, 0.12, 'bandpass', 1300, 1.2, 0.18);
      return t + 2.3;
    }
  }
};

export const SOUND_LABEL = {
  bells: 'Clopotele', water: 'Apa', hora: 'Hora', loom: 'Războiul de țesut', wind: 'Vântul', birds: 'Păsările',
  fire: 'Focul', sheep: 'Oile', chant: 'Cântarea', mill: 'Moara'
};

export const SOUND_PHRASE = {
  bells: 'Clopotele se aud', water: 'Apa se aude', hora: 'Hora se aude', loom: 'Războiul de țesut se aude', wind: 'Vântul se aude',
  birds: 'Păsările se aud', fire: 'Focul se aude', sheep: 'Oile se aud', chant: 'Cântarea se aude', mill: 'Moara se aude'
};
