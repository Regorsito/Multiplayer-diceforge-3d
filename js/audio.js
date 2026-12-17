// Procedural Web Audio API synthesizer for material-authentic tabletop dice acoustics
// and orchestral Natural 20 / Natural 1 fanfares

const THEME_ACOUSTIC_MAP = {
  obsidian: { family: 'resin', pitch: 1.0 },
  sapphire: { family: 'resin', pitch: 1.06 },
  burnished_gold: { family: 'metal', pitch: 0.92 },
  forged_iron: { family: 'metal', pitch: 1.12 },
  ruby: { family: 'gemstone', pitch: 1.04 },
  emerald: { family: 'gemstone', pitch: 0.96 },
  amethyst: { family: 'gemstone', pitch: 1.1 },
  ivory: { family: 'marble', pitch: 1.0 },
};

function resolveAcoustics(themeId) {
  return THEME_ACOUSTIC_MAP[themeId] || THEME_ACOUSTIC_MAP.obsidian;
}

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.reverbSend = null;
    this.noiseBuffer = null;
    this.muted = false;
    this.lastImpactTime = 0;

    // Proactively unlock Web Audio on the very first user interaction
    const onFirstGesture = () => {
      this.unlock();
      if (this.ctx && this.ctx.state === 'running') {
        window.removeEventListener('pointerdown', onFirstGesture, true);
        window.removeEventListener('keydown', onFirstGesture, true);
        window.removeEventListener('touchstart', onFirstGesture, true);
      }
    };
    window.addEventListener('pointerdown', onFirstGesture, true);
    window.addEventListener('keydown', onFirstGesture, true);
    window.addEventListener('touchstart', onFirstGesture, true);
  }

  _buildReverbImpulse(ctx, duration = 1.65, decay = 2.6) {
    const rate = ctx.sampleRate;
    const len = Math.floor(rate * duration);
    const impulse = ctx.createBuffer(2, len, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < len; i++) {
        const env = Math.pow(1 - i / len, decay);
        // Gentle low-pass smoothing for a warm tavern/concert hall tail
        const white = Math.random() * 2 - 1;
        lp = lp * 0.55 + white * 0.45;
        data[i] = lp * env;
      }
    }
    return impulse;
  }

  _ensureContext() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      // Master bus with gentle compressor so multi-dice clatter & orchestral hits stay punchy and clean
      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.value = -11;
      compressor.knee.value = 18;
      compressor.ratio.value = 5.5;
      compressor.attack.value = 0.002;
      compressor.release.value = 0.14;

      this.master = this.ctx.createGain();
      this.master.gain.value = 0.92;
      this.master.connect(compressor).connect(this.ctx.destination);

      // Warm concert-hall reverb bus (shared by epic Nat 20 / Nat 1 fanfares & subtle material tails)
      try {
        const convolver = this.ctx.createConvolver();
        convolver.buffer = this._buildReverbImpulse(this.ctx, 2.25, 2.35);
        const wetGain = this.ctx.createGain();
        wetGain.gain.value = 0.36;
        convolver.connect(wetGain).connect(this.master);
        this.reverbSend = convolver;
      } catch {
        this.reverbSend = null;
      }

      // Reusable 0.6s white noise buffer for percussive transients & cymbal swells
      const len = Math.floor(this.ctx.sampleRate * 0.6);
      this.noiseBuffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  unlock() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.92, this.ctx.currentTime, 0.015);
    }
    if (!this.muted) {
      this.playTick(1.1);
    }
  }

  _runWhenReady(fn) {
    const ctx = this._ensureContext();
    if (!ctx) return;
    if (ctx.state === 'running') {
      fn(ctx);
    } else {
      ctx
        .resume()
        .then(() => {
          if (!this.muted && ctx.state === 'running') fn(ctx);
        })
        .catch(() => {});
    }
  }

  _connectOut(node, reverbAmount = 0) {
    node.connect(this.master);
    if (reverbAmount > 0 && this.reverbSend && this.ctx) {
      const send = this.ctx.createGain();
      send.gain.value = reverbAmount;
      node.connect(send).connect(this.reverbSend);
    }
  }

  /** Subtle warm tactile UI tap (adapts timbre softly to active dice material, never shrill) */
  playTick(pitch = 1.0, themeId = 'obsidian') {
    this._runWhenReady((ctx) => {
      const now = ctx.currentTime;
      const ac = resolveAcoustics(themeId);
      const p = pitch * ac.pitch;

      if (ac.family === 'metal') {
        [1180, 1820].forEach((base, idx) => {
          const osc = ctx.createOscillator();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(base * p, now);
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.001, now);
          g.gain.linearRampToValueAtTime(idx === 0 ? 0.11 : 0.05, now + 0.002);
          g.gain.exponentialRampToValueAtTime(0.001, now + (idx === 0 ? 0.055 : 0.038));
          osc.connect(g).connect(this.master);
          osc.start(now);
          osc.stop(now + 0.06);
        });
      } else if (ac.family === 'gemstone') {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1680 * p, now);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.11, now + 0.002);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.052);
        osc.connect(g).connect(this.master);
        osc.start(now);
        osc.stop(now + 0.056);
      } else if (ac.family === 'marble') {
        const osc = ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(1020 * p, now);
        osc.frequency.exponentialRampToValueAtTime(420 * p, now + 0.022);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.17, now + 0.002);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.026);
        osc.connect(g).connect(this.master);
        osc.start(now);
        osc.stop(now + 0.03);
      } else {
        const osc = ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(780 * p, now);
        osc.frequency.exponentialRampToValueAtTime(310 * p, now + 0.03);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.18, now + 0.003);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.036);
        osc.connect(gain).connect(this.master);
        osc.start(now);
        osc.stop(now + 0.04);
      }
    });
  }

  /** Quick signature material preview clink when selecting a Dice Set in the Style menu */
  playMaterialPreview(themeId = 'obsidian') {
    this.lastImpactTime = 0;
    this.playImpact('die', 0.56, themeId);
    setTimeout(() => {
      this.lastImpactTime = 0;
      this.playImpact('floor', 0.46, themeId);
    }, 85);
  }

  /** Warm material-tailored hand-rattle & toss whoosh when a throw begins */
  playThrowWhoosh(themeId = 'obsidian') {
    this._runWhenReady((ctx) => {
      const now = ctx.currentTime;
      const ac = resolveAcoustics(themeId);

      // Soft warm air toss sweep
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      const startF = ac.family === 'metal' ? 360 : ac.family === 'gemstone' ? 580 : 460;
      const endF = ac.family === 'metal' ? 1050 : ac.family === 'gemstone' ? 1550 : 1350;
      filter.frequency.setValueAtTime(startF, now);
      filter.frequency.exponentialRampToValueAtTime(endF, now + 0.14);
      filter.Q.value = 1.3;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.19, now + 0.035);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

      src.connect(filter).connect(gain).connect(this.master);
      src.start(now);
      src.stop(now + 0.17);

      // Subtle, ear-friendly two-tap rattle as dice leave the hand
      [0.014, 0.06].forEach((offset, i) => {
        const t = now + offset;
        if (ac.family === 'metal') {
          [1240, 1920].forEach((f, m) => {
            const osc = ctx.createOscillator();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(f * ac.pitch * (1 + i * 0.06 + Math.random() * 0.05), t);
            const g = ctx.createGain();
            g.gain.setValueAtTime(0.001, t);
            g.gain.linearRampToValueAtTime(m === 0 ? 0.11 : 0.055, t + 0.002);
            g.gain.exponentialRampToValueAtTime(0.001, t + 0.055);
            osc.connect(g);
            this._connectOut(g, 0.12);
            osc.start(t);
            osc.stop(t + 0.06);
          });
        } else if (ac.family === 'gemstone') {
          [1760, 2520].forEach((f, m) => {
            const osc = ctx.createOscillator();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(f * ac.pitch * (1 + i * 0.07 + Math.random() * 0.05), t);
            const g = ctx.createGain();
            g.gain.setValueAtTime(0.001, t);
            g.gain.linearRampToValueAtTime(m === 0 ? 0.095 : 0.045, t + 0.002);
            g.gain.exponentialRampToValueAtTime(0.001, t + 0.058);
            osc.connect(g);
            this._connectOut(g, 0.15);
            osc.start(t);
            osc.stop(t + 0.064);
          });
        } else if (ac.family === 'marble') {
          const osc = ctx.createOscillator();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime((1380 + i * 240) * ac.pitch + Math.random() * 150, t);
          osc.frequency.exponentialRampToValueAtTime(640, t + 0.022);
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.001, t);
          g.gain.linearRampToValueAtTime(0.16, t + 0.0015);
          g.gain.exponentialRampToValueAtTime(0.001, t + 0.025);
          osc.connect(g).connect(this.master);
          osc.start(t);
          osc.stop(t + 0.03);
        } else {
          const osc = ctx.createOscillator();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime((1080 + i * 240) * ac.pitch + Math.random() * 140, t);
          osc.frequency.exponentialRampToValueAtTime(480, t + 0.024);
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.001, t);
          g.gain.linearRampToValueAtTime(0.15, t + 0.002);
          g.gain.exponentialRampToValueAtTime(0.001, t + 0.028);
          osc.connect(g).connect(this.master);
          osc.start(t);
          osc.stop(t + 0.032);
        }
      });
    });
  }

  /**
   * Warm, fatigue-free material-specific percussive impacts synced to exact physics frames.
   * Distinct tactile signatures for Resin, Forged Metal, Gemstone, and Swirled Marble
   * tuned comfortably in the warm mid-range so constant rolling always feels pleasant.
   */
  playImpact(kind = 'floor', intensity = 0.5, themeId = 'obsidian') {
    this._runWhenReady((ctx) => {
      const now = ctx.currentTime;
      if (now - this.lastImpactTime < 0.022) return;
      this.lastImpactTime = now;

      const amp = Math.max(0.14, Math.min(0.84, 0.16 + intensity * 0.68));
      const ac = resolveAcoustics(themeId);
      const jitter = 0.93 + Math.random() * 0.14;
      const p = ac.pitch * jitter;

      if (ac.family === 'metal') {
        this._playMetalImpact(ctx, now, kind, amp, p);
      } else if (ac.family === 'gemstone') {
        this._playGemstoneImpact(ctx, now, kind, amp, p);
      } else if (ac.family === 'marble') {
        this._playMarbleImpact(ctx, now, kind, amp, p);
      } else {
        this._playResinImpact(ctx, now, kind, amp, p);
      }
    });
  }

  _playResinImpact(ctx, now, kind, amp, p) {
    if (kind === 'die') {
      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1650 * p, now);
      bp.Q.value = 2.2;
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.001, now);
      nGain.gain.linearRampToValueAtTime(amp * 0.58, now + 0.0015);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.024);
      noise.connect(bp).connect(nGain).connect(this.master);
      noise.start(now);
      noise.stop(now + 0.028);

      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      const f0 = 1320 * p;
      osc.frequency.setValueAtTime(f0, now);
      osc.frequency.exponentialRampToValueAtTime(f0 * 0.44, now + 0.028);
      const oGain = ctx.createGain();
      oGain.gain.setValueAtTime(amp * 0.42, now);
      oGain.gain.exponentialRampToValueAtTime(0.001, now + 0.032);
      osc.connect(oGain).connect(this.master);
      osc.start(now);
      osc.stop(now + 0.036);
    } else if (kind === 'wall') {
      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(760 * p, now);
      bp.Q.value = 2.4;
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.001, now);
      nGain.gain.linearRampToValueAtTime(amp * 0.64, now + 0.002);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.036);
      noise.connect(bp).connect(nGain).connect(this.master);
      noise.start(now);
      noise.stop(now + 0.042);

      const body = ctx.createOscillator();
      body.type = 'sine';
      body.frequency.setValueAtTime(320 * p, now);
      body.frequency.exponentialRampToValueAtTime(140, now + 0.048);
      const wGain = ctx.createGain();
      wGain.gain.setValueAtTime(amp * 0.54, now);
      wGain.gain.exponentialRampToValueAtTime(0.001, now + 0.054);
      body.connect(wGain).connect(this.master);
      body.start(now);
      body.stop(now + 0.06);
    } else {
      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1020 * p, now);
      bp.Q.value = 1.7;
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.001, now);
      nGain.gain.linearRampToValueAtTime(amp * 0.56, now + 0.002);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
      noise.connect(bp).connect(nGain).connect(this.master);
      noise.start(now);
      noise.stop(now + 0.036);

      const bodyOsc = ctx.createOscillator();
      bodyOsc.type = 'triangle';
      bodyOsc.frequency.setValueAtTime(245 * p, now);
      bodyOsc.frequency.exponentialRampToValueAtTime(98, now + 0.052);
      const bGain = ctx.createGain();
      bGain.gain.setValueAtTime(amp * 0.54, now);
      bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.058);
      bodyOsc.connect(bGain).connect(this.master);
      bodyOsc.start(now);
      bodyOsc.stop(now + 0.064);
    }
  }

  _playMetalImpact(ctx, now, kind, amp, p) {
    if (kind === 'die') {
      // Warm, heavy bronze/iron coin clink — rich weight, zero ear-piercing high ring
      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(2150 * p, now);
      bp.Q.value = 2.6;
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.001, now);
      nGain.gain.linearRampToValueAtTime(amp * 0.42, now + 0.0015);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.02);
      noise.connect(bp).connect(nGain).connect(this.master);
      noise.start(now);
      noise.stop(now + 0.024);

      const base = 1280 * p;
      const modes = [
        { ratio: 1.0, gain: 0.22, dur: 0.095 },
        { ratio: 1.54, gain: 0.13, dur: 0.072 },
        { ratio: 2.12, gain: 0.055, dur: 0.052 },
      ];
      modes.forEach((m) => {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(base * m.ratio, now);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(amp * m.gain, now + 0.0015);
        g.gain.exponentialRampToValueAtTime(0.001, now + m.dur);
        osc.connect(g);
        this._connectOut(g, 0.14);
        osc.start(now);
        osc.stop(now + m.dur + 0.01);
      });
    } else {
      // Heavy, authoritative forged-metal weight thud on the padded mat
      const thud = ctx.createOscillator();
      thud.type = 'sine';
      thud.frequency.setValueAtTime((kind === 'wall' ? 185 : 152) * p, now);
      thud.frequency.exponentialRampToValueAtTime(54, now + 0.075);
      const tGain = ctx.createGain();
      tGain.gain.setValueAtTime(0.001, now);
      tGain.gain.linearRampToValueAtTime(amp * 0.8, now + 0.003);
      tGain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
      thud.connect(tGain).connect(this.master);
      thud.start(now);
      thud.stop(now + 0.09);

      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1250 * p, now);
      bp.Q.value = 2.0;
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.001, now);
      nGain.gain.linearRampToValueAtTime(amp * 0.36, now + 0.002);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.025);
      noise.connect(bp).connect(nGain).connect(this.master);
      noise.start(now);
      noise.stop(now + 0.03);

      // Subtle warm low-metallic body ping
      const ring = ctx.createOscillator();
      ring.type = 'sine';
      ring.frequency.setValueAtTime(1620 * p, now);
      const rGain = ctx.createGain();
      rGain.gain.setValueAtTime(0.001, now);
      rGain.gain.linearRampToValueAtTime(amp * 0.09, now + 0.002);
      rGain.gain.exponentialRampToValueAtTime(0.001, now + 0.052);
      ring.connect(rGain);
      this._connectOut(rGain, 0.1);
      ring.start(now);
      ring.stop(now + 0.058);
    }
  }

  _playGemstoneImpact(ctx, now, kind, amp, p) {
    if (kind === 'die') {
      // Smooth, mellow thick-crystal / polished quartz clink (pleasant warm sparkle, never shrill)
      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(2400 * p, now);
      bp.Q.value = 3.0;
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.001, now);
      nGain.gain.linearRampToValueAtTime(amp * 0.38, now + 0.0015);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.018);
      noise.connect(bp).connect(nGain).connect(this.master);
      noise.start(now);
      noise.stop(now + 0.022);

      const base = 1780 * p;
      [
        { ratio: 1.0, gain: 0.19, dur: 0.105 },
        { ratio: 1.44, gain: 0.1, dur: 0.08 },
      ].forEach((m) => {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(base * m.ratio, now);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(amp * m.gain, now + 0.0015);
        g.gain.exponentialRampToValueAtTime(0.001, now + m.dur);
        osc.connect(g);
        this._connectOut(g, 0.18);
        osc.start(now);
        osc.stop(now + m.dur + 0.01);
      });
    } else {
      // Soft polished glass-on-velvet tap + gentle warm crystal chime
      const thud = ctx.createOscillator();
      thud.type = 'triangle';
      thud.frequency.setValueAtTime((kind === 'wall' ? 235 : 200) * p, now);
      thud.frequency.exponentialRampToValueAtTime(80, now + 0.056);
      const tGain = ctx.createGain();
      tGain.gain.setValueAtTime(0.001, now);
      tGain.gain.linearRampToValueAtTime(amp * 0.56, now + 0.002);
      tGain.gain.exponentialRampToValueAtTime(0.001, now + 0.062);
      thud.connect(tGain).connect(this.master);
      thud.start(now);
      thud.stop(now + 0.068);

      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1680 * p, now);
      bp.Q.value = 2.4;
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.001, now);
      nGain.gain.linearRampToValueAtTime(amp * 0.4, now + 0.0015);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.024);
      noise.connect(bp).connect(nGain).connect(this.master);
      noise.start(now);
      noise.stop(now + 0.028);

      const glint = ctx.createOscillator();
      glint.type = 'sine';
      glint.frequency.setValueAtTime(2150 * p, now);
      const gGain = ctx.createGain();
      gGain.gain.setValueAtTime(0.001, now);
      gGain.gain.linearRampToValueAtTime(amp * 0.085, now + 0.002);
      gGain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
      glint.connect(gGain);
      this._connectOut(gGain, 0.16);
      glint.start(now);
      glint.stop(now + 0.065);
    }
  }

  _playMarbleImpact(ctx, now, kind, amp, p) {
    if (kind === 'die') {
      // Rich, warm, dry polished stone / mahjong tile clack
      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1850 * p, now);
      bp.Q.value = 3.2;
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.001, now);
      nGain.gain.linearRampToValueAtTime(amp * 0.68, now + 0.001);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.022);
      noise.connect(bp).connect(nGain).connect(this.master);
      noise.start(now);
      noise.stop(now + 0.026);

      [1580, 2240].forEach((f, idx) => {
        const osc = ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f * p, now);
        osc.frequency.exponentialRampToValueAtTime(f * p * 0.66, now + 0.022);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(amp * (idx === 0 ? 0.34 : 0.14), now + 0.001);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.028);
        osc.connect(g).connect(this.master);
        osc.start(now);
        osc.stop(now + 0.032);
      });
    } else {
      // Solid dense marble-stone thud + warm mineral knock
      const thud = ctx.createOscillator();
      thud.type = 'sine';
      thud.frequency.setValueAtTime((kind === 'wall' ? 215 : 182) * p, now);
      thud.frequency.exponentialRampToValueAtTime(68, now + 0.064);
      const tGain = ctx.createGain();
      tGain.gain.setValueAtTime(0.001, now);
      tGain.gain.linearRampToValueAtTime(amp * 0.74, now + 0.002);
      tGain.gain.exponentialRampToValueAtTime(0.001, now + 0.072);
      thud.connect(tGain).connect(this.master);
      thud.start(now);
      thud.stop(now + 0.078);

      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1280 * p, now);
      bp.Q.value = 2.8;
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.001, now);
      nGain.gain.linearRampToValueAtTime(amp * 0.52, now + 0.0015);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.025);
      noise.connect(bp).connect(nGain).connect(this.master);
      noise.start(now);
      noise.stop(now + 0.03);
    }
  }

  /**
   * GLORIOUS ROYAL ORCHESTRAL TRIUMPH for Natural 20 (~3.2s):
   * Comfortable, balanced volume — warm velvety French horns with authentic dotted heroic rhythm
   * (C4 -> F4 -> G4 -> A4 -> soaring C5!), backed by a lush bowed string ensemble swell,
   * noble timpani punctuation, and a sweeping golden concert-harp & celesta bloom!
   */
  playCritChime() {
    this._runWhenReady((ctx) => {
      const now = ctx.currentTime;

      // 1. Warm velvety French Horn section (clean lowpass + subtle vibrato on long notes)
      const playFrenchHorn = (freq, startOffset, dur, peak, maxCutoff = 1450, vibrato = false) => {
        const t0 = now + startOffset;
        const lpf = ctx.createBiquadFilter();
        lpf.type = 'lowpass';
        lpf.frequency.setValueAtTime(320, t0);
        lpf.frequency.exponentialRampToValueAtTime(maxCutoff, t0 + Math.min(0.12, dur * 0.32));
        lpf.frequency.exponentialRampToValueAtTime(520, t0 + dur);
        lpf.Q.value = 1.05;

        const g = ctx.createGain();
        g.gain.setValueAtTime(0.001, t0);
        g.gain.linearRampToValueAtTime(peak, t0 + 0.032);
        g.gain.linearRampToValueAtTime(peak * 0.88, t0 + dur * 0.68);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);

        lpf.connect(g);
        this._connectOut(g, 0.52);

        [
          { type: 'triangle', detune: 0, gain: 0.62 },
          { type: 'sawtooth', detune: -5.5, gain: 0.24 },
          { type: 'sawtooth', detune: 5.5, gain: 0.24 },
        ].forEach((v) => {
          const osc = ctx.createOscillator();
          osc.type = v.type;
          osc.frequency.setValueAtTime(freq, t0);
          osc.detune.setValueAtTime(v.detune, t0);

          if (vibrato && dur > 0.6) {
            const vib = ctx.createOscillator();
            vib.frequency.value = 5.1;
            const vibG = ctx.createGain();
            vibG.gain.setValueAtTime(0.001, t0 + 0.25);
            vibG.gain.linearRampToValueAtTime(freq * 0.0045, t0 + 0.75);
            vib.connect(vibG).connect(osc.frequency);
            vib.start(t0 + 0.25);
            vib.stop(t0 + dur + 0.05);
          }

          const vg = ctx.createGain();
          vg.gain.value = v.gain;
          osc.connect(vg).connect(lpf);
          osc.start(t0);
          osc.stop(t0 + dur + 0.06);
        });
      };

      // 2. Lush orchestral string ensemble pad (silky emotional warmth underneath)
      const playStringVoice = (freq, startOffset, dur, peak) => {
        const t0 = now + startOffset;
        const lpf = ctx.createBiquadFilter();
        lpf.type = 'lowpass';
        lpf.frequency.setValueAtTime(620, t0);
        lpf.frequency.exponentialRampToValueAtTime(1650, t0 + 0.52);
        lpf.frequency.exponentialRampToValueAtTime(680, t0 + dur);

        const g = ctx.createGain();
        g.gain.setValueAtTime(0.001, t0);
        g.gain.linearRampToValueAtTime(peak, t0 + 0.28);
        g.gain.linearRampToValueAtTime(peak * 0.8, t0 + dur * 0.68);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);

        lpf.connect(g);
        this._connectOut(g, 0.68);

        [-8, 8].forEach((cents, idx) => {
          const osc = ctx.createOscillator();
          osc.type = idx === 0 ? 'sine' : 'triangle';
          osc.frequency.setValueAtTime(freq, t0);
          osc.detune.setValueAtTime(cents, t0);
          osc.connect(lpf);
          osc.start(t0);
          osc.stop(t0 + dur + 0.06);
        });
      };

      // 3. Soft noble orchestral timpani & gentle cymbal shimmer
      const playSoftTimpani = (offset, fStart, fEnd, peak, dur) => {
        const t0 = now + offset;
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(fStart, t0);
        osc.frequency.exponentialRampToValueAtTime(fEnd, t0 + 0.18);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.001, t0);
        g.gain.linearRampToValueAtTime(peak, t0 + 0.014);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
        osc.connect(g);
        this._connectOut(g, 0.38);
        osc.start(t0);
        osc.stop(t0 + dur + 0.04);
      };

      playSoftTimpani(0.0, 118, 65.4, 0.22, 0.28);   // C2 light pickup
      playSoftTimpani(0.13, 134, 87.3, 0.26, 0.34);  // F2 heroic beat
      playSoftTimpani(0.45, 140, 87.3, 0.25, 0.3);   // F2 lift
      playSoftTimpani(0.74, 152, 87.3, 0.36, 1.15);  // F2 grand triumphant arrival!

      // Delicate airy golden cymbal kiss right on the 0.74s peak (soft, never harsh)
      const cym = ctx.createBufferSource();
      cym.buffer = this.noiseBuffer;
      cym.loop = true;
      const cymBp = ctx.createBiquadFilter();
      cymBp.type = 'bandpass';
      cymBp.frequency.setValueAtTime(4800, now + 0.45);
      cymBp.Q.value = 1.1;
      const cymG = ctx.createGain();
      cymG.gain.setValueAtTime(0.001, now + 0.45);
      cymG.gain.linearRampToValueAtTime(0.065, now + 0.75);
      cymG.gain.exponentialRampToValueAtTime(0.001, now + 2.35);
      cym.connect(cymBp).connect(cymG);
      this._connectOut(cymG, 0.65);
      cym.start(now + 0.45);
      cym.stop(now + 2.45);

      // 4. Authentic Dotted Royal Fanfare Phrase in warm F Major:
      //    C4 (quick pickup) -> F4 (dotted heroic) -> G4 (quick step) -> A4 (soaring) -> C5!! (GLORIOUS FINALE)
      playFrenchHorn(261.63, 0.0, 0.12, 0.13, 1050);          // C4 pickup
      playFrenchHorn(349.23, 0.13, 0.22, 0.17, 1300);         // F4 strong
      playFrenchHorn(174.61, 0.13, 0.24, 0.11, 780);          // F3 bass support
      playFrenchHorn(392.0, 0.35, 0.1, 0.15, 1350);           // G4 quick lift
      playFrenchHorn(440.0, 0.46, 0.27, 0.19, 1500);          // A4 heroic crest
      playFrenchHorn(261.63, 0.46, 0.27, 0.11, 950);          // C4 harmony

      // 5. Glorious Sustained F-Major-9 Victory Chord at 0.74s (rings warmly to ~3.0s)
      playFrenchHorn(87.31, 0.74, 2.25, 0.16, 480);           // F2 noble deep horn
      playFrenchHorn(174.61, 0.74, 2.2, 0.14, 840);           // F3
      playFrenchHorn(261.63, 0.74, 2.15, 0.13, 1120);         // C4
      playFrenchHorn(349.23, 0.74, 2.15, 0.13, 1350);         // F4
      playFrenchHorn(440.0, 0.74, 2.15, 0.14, 1550, true);    // A4 major third
      playFrenchHorn(523.25, 0.74, 2.25, 0.19, 1800, true);   // C5 soaring lead!
      // Subtle celebratory high F5 horn echo blooming gently 0.32s into the chord
      playFrenchHorn(698.46, 1.06, 1.9, 0.1, 1900, true);     // F5 crowning halo!

      // Lush orchestral strings blooming under the triumphant chord
      [174.61, 220.0, 261.63, 349.23, 392.0, 523.25, 698.46].forEach((freq) => {
        playStringVoice(freq, 0.68, 2.45, 0.048);
      });

      // 6. Sweeping Golden Harp & Celesta Blessing Cascade right on the 0.74s triumph!
      const cascade = [349.23, 440.0, 523.25, 659.25, 698.46, 880.0, 1046.5, 1396.91];
      cascade.forEach((freq, i) => {
        const t0 = now + 0.74 + i * 0.052;
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t0);
        const bg = ctx.createGain();
        bg.gain.setValueAtTime(0.001, t0);
        bg.gain.linearRampToValueAtTime(0.068 + (i / cascade.length) * 0.025, t0 + 0.008);
        bg.gain.exponentialRampToValueAtTime(0.001, t0 + 1.55);
        osc.connect(bg);
        this._connectOut(bg, 0.75);
        osc.start(t0);
        osc.stop(t0 + 1.6);
      });
    });
  }

  /**
   * Upgraded Theatrical Natural 1 (Critical Fail):
   * Preserves the iconic descending chromatic muted-brass "wah-wah-waaaah" & doom thud,
   * now elevated with orchestral tuba harmony, deep timpani & dark gong wash to match Nat 20's energy!
   */
  playFumbleSound() {
    this._runWhenReady((ctx) => {
      const now = ctx.currentTime;

      // 1. Heavy orchestral doom timpani + sub drop on impact
      const thud = ctx.createOscillator();
      thud.type = 'sine';
      thud.frequency.setValueAtTime(145, now);
      thud.frequency.exponentialRampToValueAtTime(38, now + 0.32);
      const tGain = ctx.createGain();
      tGain.gain.setValueAtTime(0.001, now);
      tGain.gain.linearRampToValueAtTime(0.52, now + 0.012);
      tGain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
      thud.connect(tGain);
      this._connectOut(tGain, 0.42);
      thud.start(now);
      thud.stop(now + 0.54);

      // Subtle dark low-gong metallic wash in the background
      const gong = ctx.createBufferSource();
      gong.buffer = this.noiseBuffer;
      const gBp = ctx.createBiquadFilter();
      gBp.type = 'bandpass';
      gBp.frequency.setValueAtTime(520, now);
      gBp.frequency.exponentialRampToValueAtTime(180, now + 0.9);
      gBp.Q.value = 3.5;
      const gGain = ctx.createGain();
      gGain.gain.setValueAtTime(0.001, now);
      gGain.gain.linearRampToValueAtTime(0.18, now + 0.025);
      gGain.gain.exponentialRampToValueAtTime(0.001, now + 0.95);
      gong.connect(gBp).connect(gGain);
      this._connectOut(gGain, 0.55);
      gong.start(now);
      gong.stop(now + 1.0);

      // 2. Full theatrical multi-voice muted trombone + tuba bass descending "wah-wah-waaaah"
      const steps = [
        { freq: 311.13, start: 0.04, dur: 0.21 }, // Eb4
        { freq: 293.66, start: 0.26, dur: 0.21 }, // D4
        { freq: 277.18, start: 0.48, dur: 0.23 }, // Db4
        { freq: 261.63, start: 0.72, dur: 0.85 }, // C4 (long tragic droop!)
      ];

      steps.forEach((n, idx) => {
        const isLast = idx === steps.length - 1;
        const t0 = now + n.start;

        // Expressive muted-brass wah filter sweep
        const lpf = ctx.createBiquadFilter();
        lpf.type = 'lowpass';
        lpf.frequency.setValueAtTime(isLast ? 1150 : 1020, t0);
        lpf.frequency.exponentialRampToValueAtTime(isLast ? 260 : 370, t0 + n.dur);
        lpf.Q.value = 3.0;

        const g = ctx.createGain();
        g.gain.setValueAtTime(0.001, t0);
        g.gain.linearRampToValueAtTime(isLast ? 0.24 : 0.21, t0 + 0.028);
        g.gain.linearRampToValueAtTime(isLast ? 0.21 : 0.18, t0 + n.dur * 0.62);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + n.dur);

        lpf.connect(g);
        this._connectOut(g, 0.42);

        // Dual detuned muted trombones + tuba an octave below for big theatrical weight
        const voices = [
          { mult: 1.0, detune: -7, type: 'sawtooth' },
          { mult: 1.0, detune: 7, type: 'sawtooth' },
          { mult: 0.5, detune: 0, type: 'triangle' }, // Tuba octave below
        ];

        voices.forEach((v) => {
          const osc = ctx.createOscillator();
          osc.type = v.type;
          const baseF = n.freq * v.mult;
          osc.frequency.setValueAtTime(baseF, t0);
          osc.detune.setValueAtTime(v.detune, t0);

          if (isLast) {
            // Iconic tragic pitch droop + slight brass wobble on the final held note
            osc.frequency.setValueAtTime(baseF, t0 + 0.12);
            osc.frequency.exponentialRampToValueAtTime(baseF * 0.905, t0 + n.dur);

            const vib = ctx.createOscillator();
            vib.frequency.value = 5.4;
            const vibG = ctx.createGain();
            vibG.gain.value = baseF * 0.014;
            vib.connect(vibG).connect(osc.frequency);
            vib.start(t0 + 0.16);
            vib.stop(t0 + n.dur + 0.04);
          }

          osc.connect(lpf);
          osc.start(t0);
          osc.stop(t0 + n.dur + 0.05);
        });
      });

      // 3. Final comedic-dramatic muffled bass drum thump right as the last "waaaah" lands
      const endThud = ctx.createOscillator();
      endThud.type = 'sine';
      endThud.frequency.setValueAtTime(98, now + 0.72);
      endThud.frequency.exponentialRampToValueAtTime(36, now + 1.08);
      const etGain = ctx.createGain();
      etGain.gain.setValueAtTime(0.001, now + 0.72);
      etGain.gain.linearRampToValueAtTime(0.36, now + 0.735);
      etGain.gain.exponentialRampToValueAtTime(0.001, now + 1.15);
      endThud.connect(etGain);
      this._connectOut(etGain, 0.35);
      endThud.start(now + 0.72);
      endThud.stop(now + 1.2);
    });
  }
}
