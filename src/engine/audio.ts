import type { LauncherId } from '../core/catalog';
import type { ObjectKind } from '../core/world';

/** Every sound is synthesised: no files to load. Browsers only allow sound after a first press. */

let out: AudioNode | null = null;
let ctx: AudioContext | null = null;
let hiss: AudioBuffer | null = null;
let muted = false;
/** A sound waiting for the audio to be running. */
let pending: (() => void) | null = null;

/** Call on every press: starts the audio, or wakes it up after the phone put it to sleep. */
export function unlockAudio(): void {
  try {
    if (!ctx) {
      ctx = new AudioContext();
      ctx.onstatechange = () => {
        if (ctx?.state !== 'running') return;
        pending?.();
        pending = null;
      };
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

/** Plays now or, at the very first press, as soon as the audio has started (a touch must be lifted). */
export function playWhenReady(play: () => void): void {
  if (ctx && ctx.state !== 'running') pending = play;
  else play();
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

/** One "rou": when it starts (s), how long it lasts, and its pitch (Hz) at the start, middle and end. */
interface Rou {
  readonly at: number;
  readonly dur: number;
  readonly pitch: readonly [number, number, number];
  /** How deeply the R rolls, 0 to 1. */
  readonly roll: number;
  readonly vol: number;
}

/** Against the other sounds: it comes back at every run, so it stays in the background. */
const COO_VOLUME = 0.45;

/** The pigeon's cooing: a round, breathy note whose loudness rolls, muffled by the throat. */
function coo(rous: readonly Rou[], tune = 1): void {
  if (!ctx || !out || muted || ctx.state !== 'running') return;
  const throat = ctx.createBiquadFilter();
  throat.frequency.value = 1100;
  throat.Q.value = 0.8;
  throat.connect(out);
  const timbre = ctx.createPeriodicWave(new Float32Array([0, 0, 0, 0, 0]), new Float32Array([0, 1, 0.42, 0.16, 0.06]));
  for (const { at, dur, pitch, roll, vol: loudness } of rous) {
    const vol = loudness * COO_VOLUME;
    const t = ctx.currentTime + at;
    const [low, peak, end] = pitch.map((f) => f * tune) as [number, number, number];
    const voice = ctx.createOscillator();
    voice.setPeriodicWave(timbre);
    voice.frequency.setValueAtTime(low, t);
    voice.frequency.linearRampToValueAtTime(peak, t + dur * 0.45);
    voice.frequency.linearRampToValueAtTime(end, t + dur);

    // the breath follows the note, an octave above
    const breath = ctx.createBufferSource();
    const band = ctx.createBiquadFilter();
    const breathVol = ctx.createGain();
    breath.buffer = hiss;
    breath.loop = true;
    band.type = 'bandpass';
    band.frequency.value = peak * 2;
    band.Q.value = 1.2;
    breathVol.gain.value = 0.22;
    breath.connect(band).connect(breathVol);

    // the rolled R: the loudness flutters, a little slower towards the end
    const rolled = ctx.createGain();
    const flutter = ctx.createOscillator();
    const depth = ctx.createGain();
    rolled.gain.value = 1 - roll / 2;
    depth.gain.value = roll / 2;
    flutter.frequency.setValueAtTime(26, t);
    flutter.frequency.linearRampToValueAtTime(19, t + dur);
    flutter.connect(depth).connect(rolled.gain);

    // swells, then dies away softly
    const swell = ctx.createGain();
    swell.gain.setValueAtTime(0, t);
    swell.gain.linearRampToValueAtTime(vol, t + dur * 0.35);
    swell.gain.linearRampToValueAtTime(vol * 0.8, t + dur * 0.65);
    swell.gain.linearRampToValueAtTime(0, t + dur);
    voice.connect(rolled);
    breathVol.connect(rolled);
    rolled.connect(swell).connect(throat);
    for (const node of [voice, breath, flutter]) {
      node.start(t);
      node.stop(t + dur);
    }
  }
}

/** The show-off: two long rolls that puff up. */
const WARBLE: readonly Rou[] = [
  { at: 0, dur: 0.75, pitch: [260, 400, 300], roll: 1, vol: 0.38 },
  { at: 0.8, dur: 0.95, pitch: [280, 480, 290], roll: 1, vol: 0.42 },
];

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
  /** Smug, as a run starts; the pitch is around 1. */
  warble: (pitch: number): void => coo(WARBLE, pitch),
  /** A sorry "rrrou-rou" once he lies on the ground. */
  coo: (): void =>
    coo([
      { at: 0, dur: 0.35, pitch: [340, 370, 340], roll: 0.8, vol: 0.34 },
      { at: 0.4, dur: 0.75, pitch: [350, 330, 210], roll: 0.9, vol: 0.36 },
    ]),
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
