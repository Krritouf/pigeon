import { LAUNCHERS, type LauncherId } from '../core/catalog';
import type { Run } from '../core/run';
import { H, W } from './screen';

/** Image pixels to screen pixels at rest zoom. */
export const LAUNCHER_SCALE = 1 / 2;

export interface Stance {
  /** Where the front foot (or wheel) stands, in screen px from the pigeon at rest zoom. */
  readonly at: number;
  /** The x of that foot in each of the two images, so that it stays put when the pose changes. */
  readonly ready: number;
  readonly hit: number;
}

export const STANCES: Record<LauncherId, Stance> = {
  bat: { at: -130, ready: 292, hit: 239 },
  golf: { at: -100, ready: 220, hit: 205 },
  granny: { at: -150, ready: 213, hit: 183 },
  tennis: { at: -110, ready: 306, hit: 195 },
  strongman: { at: -177, ready: 278, hit: 167 },
  catapult: { at: -110, ready: 511, hit: 423 },
  crane: { at: -195, ready: 528, hit: 333 },
};

/** The blow lands during the swing, except for the catapult, whose arm carries the pigeon. */
export function hasHit(run: Pick<Run, 'phase' | 'launcher'>): boolean {
  return run.phase === 'swing' ? run.launcher !== 'catapult' : run.phase !== 'aim';
}

/** Where the catapult's bucket is, in screen px from the pigeon's real position at rest zoom. */
const BUCKET = { x: -329, y: 98 };
/** Seconds the catapult's throw takes to bring the drawing back onto the real flight. */
const THROW_TIME = 0.35;

/**
 * How far from his real position the pigeon is drawn (y up): he waits in the catapult's bucket,
 * then its arm throws him over in an arc. Zero with the other launchers.
 */
export function pigeonOffset(run: Pick<Run, 'phase' | 'launcher'>, hitT: number): { x: number; y: number } {
  if (run.launcher !== 'catapult') return { x: 0, y: 0 };
  const u = run.phase === 'aim' || run.phase === 'swing' ? 0 : Math.min(1, hitT / THROW_TIME);
  return { x: BUCKET.x * (1 - u), y: BUCKET.y * (1 - u) + 170 * Math.sin(Math.PI * u) };
}

// ---- The choice of launchers, along the bottom of the aiming screen --------------------------

const CELL_W = 128;
const CELL_H = 80;
const GAP = 8;

/** Top left corner and size of the cell of the launcher number `i`. */
export function launcherCell(i: number): { x: number; y: number; w: number; h: number } {
  const total = LAUNCHERS.length * (CELL_W + GAP) - GAP;
  return { x: (W - total) / 2 + i * (CELL_W + GAP), y: H - CELL_H - 2, w: CELL_W, h: CELL_H };
}

export function launcherAt(x: number, y: number): LauncherId | null {
  const i = LAUNCHERS.findIndex((_, n) => {
    const c = launcherCell(n);
    return x >= c.x && x < c.x + c.w && y >= c.y && y < c.y + c.h;
  });
  return LAUNCHERS[i]?.id ?? null;
}
