// Procedural Web Audio API synthesizer for crisp, realistic tabletop dice acoustics

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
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

  _ensureContext() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      // Master bus with gentle compressor so multi-dice clatter is loud, punchy, and never clips
      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.value = -12;
      compressor.knee.value = 18;
      compressor.ratio.value = 6;
      compressor.attack.value = 0.002;
      compressor.release.value = 0.12;

      this.master = this.ctx.createGain();
      this.master.gain.value = 0.92;
      this.master.connect(compressor).connect(this.ctx.destination);

      // Reusable 0.5s white noise buffer for percussive transients
      const len = Math.floor(this.ctx.sampleRate * 0.5);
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

  /** Subtle crisp wooden tap when adding/selecting dice or unmuting */
  playTick(pitch = 1.0) {
    this._runWhenReady((ctx) => {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(920 * pitch, now);
      osc.frequency.exponentialRampToValueAtTime(340 * pitch, now + 0.032);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.22, now + 0.003);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.038);

      osc.connect(gain).connect(this.master);
      osc.start(now);
      osc.stop(now + 0.042);
    });
  }

  /** Energetic dice-in-hand shake + toss whoosh when a throw begins */
  playThrowWhoosh() {
    this._runWhenReady((ctx) => {
      const now = ctx.currentTime;

      // Soft air toss sweep
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(600, now);
      filter.frequency.exponentialRampToValueAtTime(1900, now + 0.14);
      filter.Q.value = 1.4;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.24, now + 0.035);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

      src.connect(filter).connect(gain).connect(this.master);
      src.start(now);
      src.stop(now + 0.17);

      // Quick subtle two-tap rattle as dice leave the hand
      [0.01, 0.055].forEach((offset, i) => {
        const osc = ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(1500 + i * 380 + Math.random() * 220, now + offset);
        osc.frequency.exponentialRampToValueAtTime(620, now + offset + 0.025);

        const g = ctx.createGain();
        g.gain.setValueAtTime(0.001, now + offset);
        g.gain.linearRampToValueAtTime(0.18, now + offset + 0.002);
        g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.028);

        osc.connect(g).connect(this.master);
        osc.start(now + offset);
        osc.stop(now + offset + 0.032);
      });
    });
  }

  /** Realistic percussive impact synced to exact physics collision frames */
  playImpact(kind = 'floor', intensity = 0.5) {
    this._runWhenReady((ctx) => {
      const now = ctx.currentTime;
      if (now - this.lastImpactTime < 0.018) return;
      this.lastImpactTime = now;

      const amp = Math.max(0.16, Math.min(0.9, 0.18 + intensity * 0.72));

      if (kind === 'die') {
        // Sharp acrylic/resin die-on-die clack (clearly audible high-mid click + transient)
        const noise = ctx.createBufferSource();
        noise.buffer = this.noiseBuffer;

        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(2400 + Math.random() * 1100, now);
        bp.Q.value = 2.6;

        const nGain = ctx.createGain();
        nGain.gain.setValueAtTime(0.001, now);
        nGain.gain.linearRampToValueAtTime(amp * 0.75, now + 0.0015);
        nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.024);

        noise.connect(bp).connect(nGain).connect(this.master);
        noise.start(now);
        noise.stop(now + 0.028);

        // Resonant acrylic clack ping
        const osc = ctx.createOscillator();
        osc.type = 'triangle';
        const f0 = 1900 + Math.random() * 950;
        osc.frequency.setValueAtTime(f0, now);
        osc.frequency.exponentialRampToValueAtTime(f0 * 0.42, now + 0.03);

        const oGain = ctx.createGain();
        oGain.gain.setValueAtTime(amp * 0.55, now);
        oGain.gain.exponentialRampToValueAtTime(0.001, now + 0.034);

        osc.connect(oGain).connect(this.master);
        osc.start(now);
        osc.stop(now + 0.038);
      } else if (kind === 'wall') {
        // Hollow walnut wood tray rail knock
        const noise = ctx.createBufferSource();
        noise.buffer = this.noiseBuffer;

        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(850 + Math.random() * 450, now);
        bp.Q.value = 3.2;

        const nGain = ctx.createGain();
        nGain.gain.setValueAtTime(0.001, now);
        nGain.gain.linearRampToValueAtTime(amp * 0.85, now + 0.002);
        nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.042);

        noise.connect(bp).connect(nGain).connect(this.master);
        noise.start(now);
        noise.stop(now + 0.048);

        const wood = ctx.createOscillator();
        wood.type = 'sine';
        wood.frequency.setValueAtTime(390 + Math.random() * 140, now);
        wood.frequency.exponentialRampToValueAtTime(165, now + 0.055);

        const wGain = ctx.createGain();
        wGain.gain.setValueAtTime(amp * 0.65, now);
        wGain.gain.exponentialRampToValueAtTime(0.001, now + 0.062);

        wood.connect(wGain).connect(this.master);
        wood.start(now);
        wood.stop(now + 0.068);
      } else {
        // Felt-over-wood tabletop bounce: crisp acrylic tap + warm resonant thud
        const noise = ctx.createBufferSource();
        noise.buffer = this.noiseBuffer;

        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(1250 + Math.random() * 650, now);
        bp.Q.value = 1.9;

        const nGain = ctx.createGain();
        nGain.gain.setValueAtTime(0.001, now);
        nGain.gain.linearRampToValueAtTime(amp * 0.72, now + 0.002);
        nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.032);

        noise.connect(bp).connect(nGain).connect(this.master);
        noise.start(now);
        noise.stop(now + 0.038);

        const bodyOsc = ctx.createOscillator();
        bodyOsc.type = 'triangle';
        bodyOsc.frequency.setValueAtTime(280 + Math.random() * 90, now);
        bodyOsc.frequency.exponentialRampToValueAtTime(110, now + 0.052);

        const bGain = ctx.createGain();
        bGain.gain.setValueAtTime(amp * 0.58, now);
        bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.058);

        bodyOsc.connect(bGain).connect(this.master);
        bodyOsc.start(now);
        bodyOsc.stop(now + 0.064);
      }
    });
  }

  /** Heroic golden fanfare chord + crystalline shimmer on Natural 20 */
  playCritChime() {
    this._runWhenReady((ctx) => {
      const now = ctx.currentTime;
      // Rising triumphant arpeggio (C5 - E5 - G5 - B5 - C6)
      const notes = [523.25, 659.25, 783.99, 987.77, 1046.5];
      notes.forEach((freq, i) => {
        const start = now + i * 0.055;
        const osc = ctx.createOscillator();
        osc.type = i === notes.length - 1 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, start);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(0.28, start + 0.018);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.65);

        osc.connect(gain).connect(this.master);
        osc.start(start);
        osc.stop(start + 0.7);
      });

      // Warm golden chord bloom underneath (C4 + G4)
      [261.63, 392.0].forEach((freq) => {
        const pad = ctx.createOscillator();
        pad.type = 'triangle';
        pad.frequency.setValueAtTime(freq, now + 0.08);

        const lpf = ctx.createBiquadFilter();
        lpf.type = 'lowpass';
        lpf.frequency.setValueAtTime(1400, now + 0.08);

        const g = ctx.createGain();
        g.gain.setValueAtTime(0.001, now + 0.08);
        g.gain.linearRampToValueAtTime(0.2, now + 0.16);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.9);

        pad.connect(lpf).connect(g).connect(this.master);
        pad.start(now + 0.08);
        pad.stop(now + 0.95);
      });

      // Sparkle bell overtone on peak
      const bell = ctx.createOscillator();
      bell.type = 'sine';
      bell.frequency.setValueAtTime(2093.0, now + 0.24);
      const bGain = ctx.createGain();
      bGain.gain.setValueAtTime(0.001, now + 0.24);
      bGain.gain.linearRampToValueAtTime(0.16, now + 0.255);
      bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.85);
      bell.connect(bGain).connect(this.master);
      bell.start(now + 0.24);
      bell.stop(now + 0.9);
    });
  }

  /** Dramatic tabletop descending horn + doom thud on Natural 1 (Critical Fail) */
  playFumbleSound() {
    this._runWhenReady((ctx) => {
      const now = ctx.currentTime;

      // Heavy dramatic low thud on impact
      const thud = ctx.createOscillator();
      thud.type = 'sine';
      thud.frequency.setValueAtTime(140, now);
      thud.frequency.exponentialRampToValueAtTime(42, now + 0.24);
      const tGain = ctx.createGain();
      tGain.gain.setValueAtTime(0.001, now);
      tGain.gain.linearRampToValueAtTime(0.45, now + 0.012);
      tGain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      thud.connect(tGain).connect(this.master);
      thud.start(now);
      thud.stop(now + 0.3);

      // Classic descending chromatic "wah-wah-waaaah" muted brass
      const steps = [
        { freq: 311.13, start: 0.02, dur: 0.18 }, // Eb4
        { freq: 293.66, start: 0.21, dur: 0.18 }, // D4
        { freq: 277.18, start: 0.4, dur: 0.2 },   // Db4
        { freq: 261.63, start: 0.61, dur: 0.56 }, // C4 (sad droop)
      ];

      steps.forEach((n, idx) => {
        const t0 = now + n.start;
        const osc = ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(n.freq, t0);
        if (idx === steps.length - 1) {
          // Slight descending pitch bend at the end
          osc.frequency.linearRampToValueAtTime(n.freq * 0.93, t0 + n.dur);
        }

        const lpf = ctx.createBiquadFilter();
        lpf.type = 'lowpass';
        lpf.frequency.setValueAtTime(880, t0);
        lpf.frequency.exponentialRampToValueAtTime(380, t0 + n.dur);
        lpf.Q.value = 2.5;

        const g = ctx.createGain();
        g.gain.setValueAtTime(0.001, t0);
        g.gain.linearRampToValueAtTime(0.24, t0 + 0.025);
        g.gain.setValueAtTime(0.21, t0 + n.dur * 0.65);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + n.dur);

        osc.connect(lpf).connect(g).connect(this.master);
        osc.start(t0);
        osc.stop(t0 + n.dur + 0.04);
      });
    });
  }
}
