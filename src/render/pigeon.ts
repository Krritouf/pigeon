import type { Run } from '../core/run';

/** Which drawing of the pigeon to show. The images come from design/art/detourer.py. */
export type Pose =
  | 'attente'
  | 'frappe'
  | 'vol-monte'
  | 'vol-descend'
  | 'impact'
  | 'rebond'
  | 'glisse'
  | 'ko'
  | 'plane'
  | 'confettis';

/** Screen height (px, at rest zoom) of the pigeon's centre above his body point. */
export const PIGEON_CENTER = 42;
/** Image pixels to screen pixels at rest zoom. */
export const PIGEON_SCALE = 1 / 3;

/** Seconds the "just hit" drawing stays after a launch. */
const HIT_TIME = 0.35;
/** Seconds the flattened drawing stays after a bounce. */
const FLAT_TIME = 0.16;
/** Seconds the confetti cannon stays after a shot. */
const CHARGE_TIME = 0.5;

/** The image y that puts the drawing's lowest point, `bottom`, on the ground line. */
const grounded = (bottom: number): number => bottom - PIGEON_CENTER / PIGEON_SCALE;

/**
 * The point of each image placed on the pigeon's centre, and the angle (rad) he faces in it.
 * A null angle keeps the drawing upright; the others turn with the flight.
 */
export const POSES: Record<Pose, { readonly x: number; readonly y: number; readonly tilt: number | null }> = {
  attente: { x: 207, y: 186, tilt: null },
  frappe: { x: 210, y: 204, tilt: -0.3 },
  'vol-monte': { x: 231, y: 210, tilt: -0.4 },
  'vol-descend': { x: 214, y: 207, tilt: -0.2 },
  confettis: { x: 308, y: 157, tilt: -0.15 },
  rebond: { x: 164, y: 228, tilt: null },
  plane: { x: 198, y: 396, tilt: null },
  impact: { x: 237, y: grounded(275), tilt: null },
  glisse: { x: 209, y: grounded(218), tilt: null },
  ko: { x: 180, y: grounded(256), tilt: null },
};

/** Where the top of the head is, in screen px from the body point: dizzy stars turn there. */
const HEAD = { x: 22, y: 78 };
const HEADS: Partial<Record<Pose, typeof HEAD>> = {
  rebond: { x: 4, y: 116 },
  plane: { x: 4, y: 112 },
  ko: { x: 36, y: 64 },
};
export const headOf = (pose: Pose): typeof HEAD => HEADS[pose] ?? HEAD;

/** Seconds since the launch, the last bounce and the last confetti shot. */
export interface PoseClock {
  readonly hitT: number;
  readonly squashT: number;
  readonly chargeT: number;
}

export function pigeonPose(run: Pick<Run, 'phase' | 'body' | 'bounces' | 'gliding'>, t: PoseClock): Pose {
  if (run.phase === 'aim' || run.phase === 'swing') return 'attente';
  if (run.phase === 'end') return 'ko';
  if (t.squashT < FLAT_TIME) return 'impact';
  // Too slow to bounce: the body stays on the ground.
  if (run.body.y <= 0) return 'glisse';
  if (run.gliding) return 'plane';
  if (t.chargeT < CHARGE_TIME) return 'confettis';
  if (t.hitT < HIT_TIME) return 'frappe';
  if (run.body.vy <= 0) return 'vol-descend';
  return run.bounces > 0 ? 'rebond' : 'vol-monte';
}
