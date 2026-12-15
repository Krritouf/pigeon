import { LAUNCHERS, launcher, type LauncherId } from '../core/catalog';
import { lerp } from '../core/math';
import { REST, swingTime, type Run } from '../core/run';
import { DEFAULT_TUNING } from '../core/tuning';
import type { Point } from '../engine/input';
import { REST_SCALE } from './camera';
import { H, W, contains, type Rect } from './screen';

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

/** How far the swing has gone, 0 to 1. */
const swing = (run: Pick<Run, 'phase' | 'launcher' | 'swingT'>): number =>
  run.phase === 'aim' ? 0 : run.phase === 'swing' ? Math.min(1, run.swingT / swingTime(run.launcher, DEFAULT_TUNING)) : 1;

/** The blow lands as the swing starts; the catapult's arm is drawn up near the end. */
export function hasHit(run: Pick<Run, 'phase' | 'launcher' | 'swingT'>): boolean {
  return run.launcher === 'catapult' ? swing(run) > 0.7 : run.phase !== 'aim';
}

/** The catapult's bucket and the pivot of its arm, in screen px from the resting pigeon (y up). */
const BUCKET = { x: -329, y: 98 };
const PIVOT = { x: -117, y: 115 };

/**
 * How far from his real position the pigeon is drawn (y up): he waits in the catapult's bucket, whose
 * arm swings him up to the point where his real flight starts. Zero with the other launchers.
 */
export function pigeonOffset(run: Pick<Run, 'phase' | 'launcher' | 'swingT'>): { x: number; y: number } {
  const release = launcher(run.launcher).release;
  if (!release || (run.phase !== 'aim' && run.phase !== 'swing')) return { x: 0, y: 0 };
  const up = { x: (release.x - REST.x) * REST_SCALE, y: (release.y - REST.y) * REST_SCALE };
  const polar = (p: Point): [number, number] => {
    const a = Math.atan2(p.y - PIVOT.y, p.x - PIVOT.x);
    return [Math.hypot(p.x - PIVOT.x, p.y - PIVOT.y), a < 0 ? a + 2 * Math.PI : a];
  };
  const [r0, a0] = polar(BUCKET);
  const [r1, a1] = polar(up);
  const u = swing(run);
  const r = lerp(r0, r1, u);
  const a = lerp(a0, a1, u);
  return { x: PIVOT.x + r * Math.cos(a), y: PIVOT.y + r * Math.sin(a) };
}

// ---- The choice of launchers, along the bottom of the aiming screen --------------------------

const CELL_W = 128;
const CELL_H = 80;
const GAP = 8;

/** The cell of the launcher number `i`. */
export function launcherCell(i: number): Rect {
  const total = LAUNCHERS.length * (CELL_W + GAP) - GAP;
  return { x: (W - total) / 2 + i * (CELL_W + GAP), y: H - CELL_H - 2, w: CELL_W, h: CELL_H };
}

export function launcherAt(p: Point): LauncherId | null {
  return LAUNCHERS.find((_, i) => contains(launcherCell(i), p))?.id ?? null;
}
