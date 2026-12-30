import { BinauralMode, VoiceId } from './voices';

function makeNoiseBuffer(ctx: AudioContext, type: 'pink' | 'brown' | 'white', seconds = 4): AudioBuffer {
  const size = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(1, size, ctx.sampleRate);
  const out = buffer.getChannelData(0);

  if (type === 'white') {
    for (let i = 0; i < size; i++) out[i] = (Math.random() * 2 - 1) * 0.25;
  } else if (type === 'pink') {
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < size; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + w * 0.0555179;
      b1 = 0.99332 * b1 + w * 0.0750759;
      b2 = 0.969 * b2 + w * 0.153852;
      b3 = 0.8665 * b3 + w * 0.3104856;
      b4 = 0.55 * b4 + w * 0.5329522;
      b5 = -0.7616 * b5 - w * 0.016898;
      out[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.08;
      b6 = w * 0.115926;
    }
  } else {
    let last = 0;
    for (let i = 0; i < size; i++) {
      const w = Math.random() * 2 - 1;
      last = (last + 0.02 * w) / 1.02;
      out[i] = last * 1.9;
    }
  }
  return buffer;
}

const BINAURAL_DIFF: Record<BinauralMode, number> = { gamma40: 40, alpha10: 10, theta4: 4 };

export class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private gains: Partial<Record<VoiceId, GainNode>> = {};
  private panners: Partial<Record<VoiceId, StereoPannerNode>> = {};
  private binRightOsc: OscillatorNode | null = null;
  private intervals: number[] = [];
  private volumes: Record<VoiceId, number>;
  private pans: Record<VoiceId, number>;

  constructor(initialVolumes: Record<VoiceId, number>, initialPans: Record<VoiceId, number>) {
    this.volumes = { ...initialVolumes };
    this.pans = { ...initialPans };
  }

  isRunning(): boolean { return this.ctx !== null; }

  start(binauralMode: BinauralMode): void {
    if (this.ctx) return;
    const ctx = new AudioContext();
    this.ctx = ctx;

    const pink = makeNoiseBuffer(ctx, 'pink', 4);
    const brown = makeNoiseBuffer(ctx, 'brown', 4);
    const white = makeNoiseBuffer(ctx, 'white', 4);

    const makeChannel = (id: VoiceId) => {
      const gain = ctx.createGain();
      gain.gain.value = (this.volumes[id] ?? 0) * 0.6;
      const panner = ctx.createStereoPanner();
      panner.pan.value = this.pans[id] ?? 0;
      gain.connect(panner);
      panner.connect(ctx.destination);
      this.gains[id] = gain;
      this.panners[id] = panner;
      return gain;
    };

    const addLoop = (id: VoiceId, buf: AudioBuffer, type: BiquadFilterType, freq: number, q = 0.7) => {
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = type;
      filter.frequency.value = freq;
      filter.Q.value = q;
      const gain = makeChannel(id);
      src.connect(filter);
      filter.connect(gain);
      src.start();
      return filter;
    };

    addLoop('rain', pink, 'bandpass', 1400, 0.55);
    const windFilter = addLoop('wind', pink, 'lowpass', 360, 1.15);
    const waveFilter = addLoop('waves', brown, 'lowpass', 320, 0.8);
    addLoop('fire', brown, 'lowpass', 230, 0.9);
    addLoop('stream', pink, 'bandpass', 2200, 0.9);
    addLoop('pink', pink, 'lowpass', 1200, 0.5);
    addLoop('brown', brown, 'lowpass', 480, 0.6);
    addLoop('white', white, 'lowpass', 4200, 0.5);

    const windLfo = ctx.createOscillator();
    const windLfoG = ctx.createGain();
    windLfo.frequency.value = 0.1;
    windLfoG.gain.value = 175;
    windLfo.connect(windLfoG);
    windLfoG.connect(windFilter.frequency);
    windLfo.start();

    const waveLfo = ctx.createOscillator();
    const waveLfoG = ctx.createGain();
    waveLfo.frequency.value = 0.14;
    waveLfoG.gain.value = 220;
    waveLfo.connect(waveLfoG);
    waveLfoG.connect(waveFilter.frequency);
    waveLfo.start();

    const binGain = makeChannel('binaural');
    const merger = ctx.createChannelMerger(2);
    const leftOsc = ctx.createOscillator();
    const rightOsc = ctx.createOscillator();
    leftOsc.type = 'sine';
    rightOsc.type = 'sine';
    leftOsc.frequency.value = 180;
    rightOsc.frequency.value = 180 + BINAURAL_DIFF[binauralMode];
    const oscNorm = ctx.createGain();
    oscNorm.gain.value = 0.22;
    leftOsc.connect(merger, 0, 0);
    rightOsc.connect(merger, 0, 1);
    merger.connect(oscNorm);
    oscNorm.connect(binGain);
    leftOsc.start();
    rightOsc.start();
    this.binRightOsc = rightOsc;

    const thunderBus = makeChannel('thunder');
    const chimeBus = makeChannel('chime');
    const cricketBus = makeChannel('crickets');

    const pentatonic = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
    const chimeId = window.setInterval(() => {
      if (!this.ctx || (this.volumes.chime ?? 0) <= 0.02 || Math.random() > 0.48) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = pentatonic[Math.floor(Math.random() * pentatonic.length)];
      env.gain.setValueAtTime(0.0001, now);
      env.gain.exponentialRampToValueAtTime(0.18, now + 0.02);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 2.8);
      osc.connect(env);
      env.connect(chimeBus);
      osc.start(now);
      osc.stop(now + 2.9);
    }, 2600);

    const thunderId = window.setInterval(() => {
      if (!this.ctx || (this.volumes.thunder ?? 0) <= 0.02 || Math.random() > 0.32) return;
      const now = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = brown;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 110;
      const env = this.ctx.createGain();
      env.gain.setValueAtTime(0.001, now);
      env.gain.exponentialRampToValueAtTime(0.7, now + 1.0);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 4.2);
      src.connect(filter);
      filter.connect(env);
      env.connect(thunderBus);
      src.start(now);
      src.stop(now + 4.3);
    }, 6400);

    const cricketId = window.setInterval(() => {
      if (!this.ctx || (this.volumes.crickets ?? 0) <= 0.02 || Math.random() > 0.55) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = 4150 + Math.random() * 250;
      env.gain.setValueAtTime(0.0001, now);
      for (let i = 0; i < 3; i++) {
        const s = now + i * 0.09;
        env.gain.linearRampToValueAtTime(0.045, s + 0.02);
        env.gain.linearRampToValueAtTime(0.0001, s + 0.07);
      }
      osc.connect(env);
      env.connect(cricketBus);
      osc.start(now);
      osc.stop(now + 0.32);
    }, 1800);

    this.intervals = [chimeId, thunderId, cricketId];
  }

  setVolume(id: VoiceId, value: number): void {
    this.volumes[id] = value;
    const g = this.gains[id];
    if (this.ctx && g) g.gain.setTargetAtTime(value * 0.6, this.ctx.currentTime, 0.09);
  }

  setPan(id: VoiceId, value: number): void {
    this.pans[id] = value;
    const p = this.panners[id];
    if (this.ctx && p) p.pan.setTargetAtTime(value, this.ctx.currentTime, 0.08);
  }

  setBinauralMode(mode: BinauralMode): void {
    if (this.ctx && this.binRightOsc) {
      this.binRightOsc.frequency.setTargetAtTime(180 + BINAURAL_DIFF[mode], this.ctx.currentTime, 0.25);
    }
  }

  playBell(): void {
    const ctx = this.ctx ?? new AudioContext();
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(523.25, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(261.63, ctx.currentTime + 1.8);
    g.gain.setValueAtTime(0.001, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.22, ctx.currentTime + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 2.2);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 2.3);
  }

  stop(): void {
    this.intervals.forEach((id) => window.clearInterval(id));
    this.intervals = [];
    this.binRightOsc = null;
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
    this.gains = {};
    this.panners = {};
  }
}
