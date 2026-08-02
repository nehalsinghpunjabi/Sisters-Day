'use client';

/**
 * A tiny generative score, synthesised in the browser.
 *
 * There is no backend and no audio file to ship, so the piano ambience is
 * built from oscillators: a felt-piano voice (fundamental + two quiet
 * partials under a falling lowpass), a slow four-chord progression, and a
 * generated impulse response for room reverb.
 *
 * Everything is silent until the listener asks for it.
 */

const midiToFreq = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12);

type Chord = { bass: number; tones: number[]; air: number[] };

/** Am – F – C – G, low and slow. Melancholy without being maudlin. */
const PROGRESSION: Chord[] = [
  { bass: 45, tones: [57, 60, 64, 69], air: [72, 76] },
  { bass: 41, tones: [53, 57, 60, 65], air: [72, 77] },
  { bass: 48, tones: [55, 60, 64, 67], air: [76, 79] },
  { bass: 43, tones: [55, 59, 62, 67], air: [74, 79] },
];

const BAR_SECONDS = 7.4;
/** Where inside a bar each arpeggio note lands. */
const ARP_OFFSETS = [0, 1.18, 2.2, 3.35, 4.7, 5.85];

const LOOKAHEAD_MS = 220;
const SCHEDULE_WINDOW = 1.6;

export class AmbientScore {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private wet: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private timer: number | null = null;
  private nextBarAt = 0;
  private bar = 0;

  private _enabled = false;
  private _ready = false;

  get enabled() {
    return this._enabled;
  }

  /** Builds the graph. Must be called from a user gesture. */
  private init() {
    if (this._ready) return;
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!Ctor) return;

    const ctx = new Ctor();
    const master = ctx.createGain();
    master.gain.value = 0;

    // Take the glassy top off everything.
    const shelf = ctx.createBiquadFilter();
    shelf.type = 'lowpass';
    shelf.frequency.value = 5200;
    shelf.Q.value = 0.4;

    const convolver = ctx.createConvolver();
    convolver.buffer = this.buildImpulse(ctx, 3.6, 2.4);

    const wet = ctx.createGain();
    wet.gain.value = 0.42;

    master.connect(shelf);
    shelf.connect(ctx.destination);
    shelf.connect(wet);
    wet.connect(convolver);
    convolver.connect(ctx.destination);

    this.ctx = ctx;
    this.master = master;
    this.wet = wet;
    this.noiseBuffer = this.buildNoise(ctx, 2);
    this._ready = true;
  }

  /** Exponentially decaying stereo noise — a plausible small warm room. */
  private buildImpulse(ctx: AudioContext, seconds: number, decay: number) {
    const rate = ctx.sampleRate;
    const length = Math.floor(rate * seconds);
    const buffer = ctx.createBuffer(2, length, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        const t = i / length;
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, decay);
      }
    }
    return buffer;
  }

  private buildNoise(ctx: AudioContext, seconds: number) {
    const length = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
    return buffer;
  }

  /**
   * One struck note. Three detuned partials sharing an exponential decay,
   * with the lowpass closing as the note dies — roughly how a felt hammer
   * behaves, and far softer than a raw sine.
   */
  private note(
    midi: number,
    at: number,
    velocity: number,
    release: number
  ) {
    const ctx = this.ctx;
    const master = this.master;
    if (!ctx || !master) return;

    const freq = midiToFreq(midi);
    const voice = ctx.createGain();
    voice.gain.value = 0;

    const tone = ctx.createBiquadFilter();
    tone.type = 'lowpass';
    tone.frequency.setValueAtTime(Math.min(4200, freq * 7), at);
    tone.frequency.exponentialRampToValueAtTime(
      Math.max(320, freq * 1.6),
      at + release * 0.8
    );
    tone.Q.value = 0.5;

    const partials: Array<[OscillatorType, number, number]> = [
      ['sine', 1, 1],
      ['triangle', 2.002, 0.16],
      ['sine', 3.01, 0.07],
    ];

    const oscs = partials.map(([type, ratio, gain]) => {
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.value = freq * ratio;
      // A few cents of drift keeps it from sounding like a test tone.
      osc.detune.value = (Math.random() - 0.5) * 6;
      const g = ctx.createGain();
      g.gain.value = gain;
      osc.connect(g);
      g.connect(tone);
      return osc;
    });

    tone.connect(voice);
    voice.connect(master);

    const peak = 0.11 * velocity;
    voice.gain.setValueAtTime(0.0001, at);
    voice.gain.linearRampToValueAtTime(peak, at + 0.018);
    voice.gain.exponentialRampToValueAtTime(peak * 0.28, at + release * 0.34);
    voice.gain.exponentialRampToValueAtTime(0.0001, at + release);

    oscs.forEach((osc) => {
      osc.start(at);
      osc.stop(at + release + 0.1);
    });
    oscs[oscs.length - 1].onended = () => {
      voice.disconnect();
      tone.disconnect();
    };
  }

  /** A sustained low pad under the bar — felt more than heard. */
  private pad(midi: number, at: number, length: number) {
    const ctx = this.ctx;
    const master = this.master;
    if (!ctx || !master) return;

    const freq = midiToFreq(midi);
    const g = ctx.createGain();
    g.gain.value = 0;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 480;

    const a = ctx.createOscillator();
    a.type = 'sine';
    a.frequency.value = freq;
    const b = ctx.createOscillator();
    b.type = 'sine';
    b.frequency.value = freq * 1.005;

    a.connect(filter);
    b.connect(filter);
    filter.connect(g);
    g.connect(master);

    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(0.05, at + length * 0.35);
    g.gain.linearRampToValueAtTime(0.0001, at + length);

    [a, b].forEach((osc) => {
      osc.start(at);
      osc.stop(at + length + 0.1);
    });
    b.onended = () => {
      g.disconnect();
      filter.disconnect();
    };
  }

  private scheduleBar(index: number, at: number) {
    const chord = PROGRESSION[index % PROGRESSION.length];

    this.pad(chord.bass, at, BAR_SECONDS * 1.1);
    this.note(chord.bass + 12, at + 0.05, 0.5, 6.5);

    ARP_OFFSETS.forEach((offset, i) => {
      // Skip a note now and then so the pattern never locks into a loop.
      if (Math.random() < 0.16) return;
      const tone = chord.tones[i % chord.tones.length];
      const humanise = (Math.random() - 0.5) * 0.09;
      const velocity = 0.55 + Math.random() * 0.3;
      this.note(tone, at + offset + humanise, velocity, 4.2);
    });

    // A high answering note on most bars.
    if (Math.random() < 0.72) {
      const air = chord.air[Math.floor(Math.random() * chord.air.length)];
      this.note(air, at + 2.5 + Math.random() * 1.6, 0.42, 5.4);
    }
  }

  private tick = () => {
    const ctx = this.ctx;
    if (!ctx) return;
    while (this.nextBarAt < ctx.currentTime + SCHEDULE_WINDOW) {
      this.scheduleBar(this.bar, this.nextBarAt);
      this.bar += 1;
      this.nextBarAt += BAR_SECONDS;
    }
  };

  async enable() {
    this.init();
    const ctx = this.ctx;
    const master = this.master;
    if (!ctx || !master) return;

    if (ctx.state === 'suspended') await ctx.resume();

    this._enabled = true;
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
    master.gain.linearRampToValueAtTime(0.85, ctx.currentTime + 3);

    if (this.timer === null) {
      this.nextBarAt = ctx.currentTime + 0.35;
      this.tick();
      this.timer = window.setInterval(this.tick, LOOKAHEAD_MS);
    }
  }

  disable() {
    const ctx = this.ctx;
    const master = this.master;
    this._enabled = false;
    if (!ctx || !master) return;

    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
    master.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 1.4);
  }

  /**
   * Paper catching. Filtered noise grains whose density rises and falls,
   * over a very low rumble. Deliberately quiet — texture, not a bonfire.
   */
  crackle(seconds: number) {
    const ctx = this.ctx;
    const master = this.master;
    if (!ctx || !master || !this._enabled || !this.noiseBuffer) return;

    const start = ctx.currentTime + 0.05;
    const bed = ctx.createGain();
    bed.gain.value = 0;
    bed.connect(master);

    const rumble = ctx.createBufferSource();
    rumble.buffer = this.noiseBuffer;
    rumble.loop = true;
    const rumbleFilter = ctx.createBiquadFilter();
    rumbleFilter.type = 'lowpass';
    rumbleFilter.frequency.value = 190;
    const rumbleGain = ctx.createGain();
    rumbleGain.gain.setValueAtTime(0.0001, start);
    rumbleGain.gain.linearRampToValueAtTime(0.05, start + seconds * 0.4);
    rumbleGain.gain.linearRampToValueAtTime(0.0001, start + seconds);
    rumble.connect(rumbleFilter);
    rumbleFilter.connect(rumbleGain);
    rumbleGain.connect(master);
    rumble.start(start);
    rumble.stop(start + seconds + 0.2);

    let t = start + 0.2;
    while (t < start + seconds) {
      const progress = (t - start) / seconds;
      // Density peaks in the middle of the burn.
      const intensity = Math.sin(Math.PI * progress) ** 1.4;

      const grain = ctx.createBufferSource();
      grain.buffer = this.noiseBuffer;
      grain.playbackRate.value = 0.6 + Math.random() * 1.2;

      const band = ctx.createBiquadFilter();
      band.type = 'bandpass';
      band.frequency.value = 900 + Math.random() * 3200;
      band.Q.value = 4 + Math.random() * 8;

      const g = ctx.createGain();
      const amp = 0.02 + Math.random() * 0.05 * intensity;
      const life = 0.03 + Math.random() * 0.07;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(amp * intensity, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t + life);

      grain.connect(band);
      band.connect(g);
      g.connect(bed);
      bed.gain.value = 1;

      grain.start(t);
      grain.stop(t + life + 0.02);

      t += 0.02 + (1 - intensity) * 0.16 + Math.random() * 0.05;
    }
  }

  destroy() {
    if (this.timer !== null) window.clearInterval(this.timer);
    this.timer = null;
    this.ctx?.close().catch(() => {});
    this.ctx = null;
    this._ready = false;
  }
}
