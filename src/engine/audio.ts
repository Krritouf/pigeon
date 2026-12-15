import type { LauncherId } from '../core/catalog';
import type { ObjectKind } from '../core/world';

/** Every sound is synthesised: no files to load. Browsers only allow sound after a first press. */

let out: AudioNode | null = null;
let ctx: AudioContext | null = null;
let hiss: AudioBuffer | null = null;
let muted = false;

/** Call on every press: starts the audio, or wakes it up after the phone put it to sleep. */
export function unlockAudio(): void {
  try {
    if (!ctx) {
      ctx = new AudioContext();
      const volume = ctx.createGain();
      volume.gain.value = 1.3;
      // Several sounds often land together: this limits the loud peaks, which would crackle.
      const limiter = ctx.createDynamicsCompressor();
      limiter.threshold.value = -8;
      limiter.knee.value = 4;
      out = volume;
      volume.connect(limiter).connect(ctx.destination);
      hiss = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const data = hiss.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {}); // refused: the next press tries again
  } catch {
    // no audio on this device: the game goes on silently
  }
}

export function setMuted(m: boolean): void {
  muted = m;
}

interface Tone {
  readonly type?: OscillatorType;
  readonly vol?: number;
  readonly delay?: number;
  /** Depth (Hz) of a fast vibrato: the pigeon's throaty voice. */
  readonly wobble?: number;
}

/** A note sliding from one pitch (Hz) to another, fading out over `dur` seconds. */
function tone(from: number, to: number, dur: number, { type = 'triangle', vol = 0.3, delay = 0, wobble = 0 }: Tone = {}): void {
  if (!ctx || !out || muted || ctx.state !== 'running') return;
  const t = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(from, t);
  osc.frequency.exponentialRampToValueAtTime(to, t + dur);
  if (wobble > 0) {
    const lfo = ctx.createOscillator();
    const depth = ctx.createGain();
    lfo.frequency.value = 27;
    depth.gain.value = wobble;
    lfo.connect(depth).connect(osc.frequency);
    lfo.start(t);
    lfo.stop(t + dur);
  }
  osc.connect(fade(ctx, out, t, dur, vol));
  osc.start(t);
  osc.stop(t + dur);
}

/** A burst of noise, dull or sharp depending on the cut-off `freq` (Hz). */
function noise(dur: number, freq: number, vol = 0.4, delay = 0): void {
  if (!ctx || !out || muted || ctx.state !== 'running') return;
  const t = ctx.currentTime + delay;
  const src = ctx.createBufferSource();
  const filter = ctx.createBiquadFilter();
  src.buffer = hiss;
  filter.frequency.value = freq;
  src.connect(filter).connect(fade(ctx, out, t, dur, vol));
  src.start(t);
  src.stop(t + dur);
}

function fade(c: AudioContext, to: AudioNode, t: number, dur: number, vol: number): AudioNode {
  const g = c.createGain();
  g.gain.setValueAtTime(0.001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.006); // not from full volume, which would click
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  g.connect(to);
  return g;
}

const melody = (notes: readonly number[], gap: number, dur: number, vol: number): void =>
  notes.forEach((f, i) => tone(f, f, dur, { vol, delay: i * gap }));

const HITS: Record<LauncherId, () => void> = {
  bat: () => {
    noise(0.1, 4000, 0.6);
    tone(420, 180, 0.09, { type: 'square', vol: 0.2 });
  },
  golf: () => {
    noise(0.05, 7000, 0.5);
    tone(1500, 700, 0.07, { vol: 0.35 });
  },
  // a handbag full of keys
  granny: () => {
    noise(0.15, 900, 0.6);
    melody([2300, 2900, 2500], 0.05, 0.12, 0.1);
  },
  tennis: () => {
    tone(520, 260, 0.14, { vol: 0.5 });
    noise(0.05, 3000, 0.4);
  },
  // the mallet, then the bell of the high striker
  strongman: () => {
    noise(0.2, 500, 0.7);
    tone(140, 50, 0.25, { type: 'sine', vol: 0.6 });
    tone(1760, 1760, 0.9, { vol: 0.22, delay: 0.08 });
  },
  catapult: () => {
    tone(90, 260, 0.18, { type: 'sawtooth', vol: 0.2 });
    noise(0.35, 1800, 0.45, 0.08);
  },
  crane: () => {
    noise(0.6, 450, 0.8);
    tone(110, 38, 0.6, { type: 'sine', vol: 0.7 });
  },
};

const MEETINGS: Record<ObjectKind, () => void> = {
  trampoline: () => tone(170, 680, 0.35, { vol: 0.5, wobble: 25 }),
  spring: () => {
    tone(260, 1150, 0.3, { type: 'square', vol: 0.14, wobble: 60 });
    tone(130, 560, 0.3, { vol: 0.4 });
  },
  fan: () => noise(0.7, 2200, 0.35),
  mud: () => {
    noise(0.3, 600, 0.6);
    tone(220, 65, 0.28, { type: 'sine', vol: 0.4 });
  },
  hay: () => noise(0.35, 1300, 0.45),
};

/** The pitch of a coin: up a scale while coins follow one another, then it stays at the top. */
export const coinPitch = (streak: number): number => 880 * 2 ** ((COIN_SCALE[Math.min(streak, COIN_SCALE.length - 1)] as number) / 12);
const COIN_SCALE = [0, 2, 4, 7, 9, 12, 14, 16] as const;

export const sounds = {
  hit: (id: LauncherId): void => HITS[id](),
  meet: (kind: ObjectKind): void => MEETINGS[kind](),
  /** The pigeon's cry; the pitch is around 1. */
  squawk(pitch: number): void {
    tone(760 * pitch, 520 * pitch, 0.13, { type: 'sawtooth', vol: 0.15, wobble: 90 });
    tone(840 * pitch, 330 * pitch, 0.3, { type: 'sawtooth', vol: 0.15, wobble: 70, delay: 0.12 });
  },
  /** A sorry "rrrou-rou" once he lies on the ground. */
  coo(): void {
    tone(360, 430, 0.28, { vol: 0.35, wobble: 35 });
    tone(410, 270, 0.5, { vol: 0.35, wobble: 35, delay: 0.3 });
  },
  perfect: (): void => melody([784, 988, 1175], 0.07, 0.2, 0.2),
  /** A landing, louder with the strength from 0 to 1. */
  thud(strength: number): void {
    noise(0.15, 420, 0.2 + 0.4 * strength);
    tone(150, 55, 0.14, { type: 'sine', vol: 0.2 + 0.4 * strength });
  },
  confetti(): void {
    noise(0.14, 3500, 0.6);
    tone(500, 1300, 0.16, { type: 'square', vol: 0.12 });
  },
  coin(streak: number): void {
    const f = coinPitch(streak);
    tone(f, f, 0.07, { vol: 0.2 });
    tone(f * 1.5, f * 1.5, 0.16, { vol: 0.2, delay: 0.05 });
  },
  cash(): void {
    noise(0.06, 6000, 0.3);
    melody([1046, 1568], 0.09, 0.25, 0.25);
  },
  nope: (): void => tone(230, 150, 0.25, { type: 'square', vol: 0.2 }),
  record: (): void => melody([659, 784, 988, 1319], 0.1, 0.25, 0.25),
  fanfare: (): void => melody([523, 523, 659, 784, 659, 784, 1046], 0.14, 0.35, 0.3),
};
