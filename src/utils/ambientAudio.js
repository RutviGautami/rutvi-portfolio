/**
 * Calm atmospheric Web Audio API soundscape.
 * Combines a slow-breathing warm Cmaj9 pad, soft ocean-breeze surf,
 * stereo delay echo, and sparse gentle pentatonic chimes — zero external files.
 */
class AmbientAudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.surfGain = null;
    this.padFilter = null;
    this.nodes = [];
    this.chimeTimer = null;
    this.isPlaying = false;
    this.userMuted = false;
    this.scrollProgress = 0;
  }

  toggle() {
    if (this.isPlaying) {
      this.userMuted = true;
      this.stop();
      return false;
    } else {
      this.userMuted = false;
      this.start();
      return true;
    }
  }

  setScrollProgress(p) {
    this.scrollProgress = p;
    if (!this.isPlaying || !this.ctx || !this.surfGain) return;
    // Gently swell the soft ocean surf during Scene 3 (0.28..0.54)
    const oceanLift = Math.max(0, 1 - Math.abs(p - 0.41) / 0.16);
    const targetSurf = 0.018 + oceanLift * 0.022;
    this.surfGain.gain.setTargetAtTime(targetSurf, this.ctx.currentTime, 0.4);
  }

  start() {
    if (this.isPlaying) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    const now = this.ctx.currentTime;
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(0.0001, now);
    this.masterGain.gain.exponentialRampToValueAtTime(0.11, now + 2.4);
    this.masterGain.connect(this.ctx.destination);

    // Warm lowpass filter with slow 11-second ocean-breath LFO
    this.padFilter = this.ctx.createBiquadFilter();
    this.padFilter.type = 'lowpass';
    this.padFilter.frequency.setValueAtTime(420, now);
    this.padFilter.Q.setValueAtTime(0.7, now);
    this.padFilter.connect(this.masterGain);

    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(0.09, now); // ~11s calm breath cycle
    lfoGain.gain.setValueAtTime(160, now);
    lfo.connect(lfoGain);
    lfoGain.connect(this.padFilter.frequency);
    lfo.start(now);

    // Subtle stereo feedback delay for spacious ambient tail
    const delay = this.ctx.createDelay(1.0);
    delay.delayTime.setValueAtTime(0.42, now);
    const feedback = this.ctx.createGain();
    feedback.gain.setValueAtTime(0.36, now);
    const delayFilter = this.ctx.createBiquadFilter();
    delayFilter.type = 'lowpass';
    delayFilter.frequency.setValueAtTime(900, now);
    delay.connect(delayFilter);
    delayFilter.connect(feedback);
    feedback.connect(delay);
    delayFilter.connect(this.masterGain);

    // Warm Cmaj9 / Lydian sine pad voices (C2, C3, G3, D4, E4, B4)
    const freqs = [65.41, 130.81, 196.0, 293.66, 329.63, 493.88];
    const oscs = freqs.map((f, idx) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now);
      osc.detune.setValueAtTime((idx - 2.5) * 3.2, now);

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.20 / Math.pow(idx + 1, 0.72), now);
      osc.connect(g);
      g.connect(this.padFilter);
      osc.start(now);
      return osc;
    });

    // Soft filtered brown-noise ocean breeze layer
    const bufferSize = this.ctx.sampleRate * 3;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = data[i];
      data[i] *= 2.4;
    }
    const noiseSrc = this.ctx.createBufferSource();
    noiseSrc.buffer = noiseBuffer;
    noiseSrc.loop = true;

    const surfFilter = this.ctx.createBiquadFilter();
    surfFilter.type = 'lowpass';
    surfFilter.frequency.setValueAtTime(280, now);

    this.surfGain = this.ctx.createGain();
    this.surfGain.gain.setValueAtTime(0.018, now);
    noiseSrc.connect(surfFilter);
    surfFilter.connect(this.surfGain);
    this.surfGain.connect(this.masterGain);
    noiseSrc.start(now);

    this.nodes = [...oscs, lfo, noiseSrc];
    this.isPlaying = true;

    // Sparse, delicate celestial chimes every 4.2 - 7.0 seconds
    const chimeScale = [392.0, 493.88, 587.33, 659.25, 783.99, 987.77]; // G4, B4, D5, E5, G5, B5
    const scheduleChime = () => {
      if (!this.isPlaying || !this.ctx || !this.masterGain) return;
      const t0 = this.ctx.currentTime;
      const freq = chimeScale[Math.floor(Math.random() * chimeScale.length)];
      const bell = this.ctx.createOscillator();
      const bellGain = this.ctx.createGain();
      bell.type = 'sine';
      bell.frequency.setValueAtTime(freq, t0);

      bellGain.gain.setValueAtTime(0.0001, t0);
      bellGain.gain.exponentialRampToValueAtTime(0.055, t0 + 0.08);
      bellGain.gain.exponentialRampToValueAtTime(0.0001, t0 + 4.4);

      bell.connect(bellGain);
      bellGain.connect(this.masterGain);
      bellGain.connect(delay);
      bell.start(t0);
      bell.stop(t0 + 4.6);

      this.chimeTimer = setTimeout(scheduleChime, 4200 + Math.random() * 2800);
    };
    this.chimeTimer = setTimeout(scheduleChime, 1400);
  }

  stop() {
    if (!this.isPlaying || !this.ctx || !this.masterGain) return;
    if (this.chimeTimer) {
      clearTimeout(this.chimeTimer);
      this.chimeTimer = null;
    }

    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
    this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);

    const oldNodes = [...this.nodes];
    setTimeout(() => {
      oldNodes.forEach((n) => {
        try {
          n.stop();
          n.disconnect();
        } catch {
          // ignore already stopped
        }
      });
    }, 700);

    this.nodes = [];
    this.surfGain = null;
    this.padFilter = null;
    this.isPlaying = false;
  }
}

export const ambientAudio = new AmbientAudioEngine();
