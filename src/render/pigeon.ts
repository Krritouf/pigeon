import type { Run } from '../core/run';

/** Which drawing of the pigeon to show. The images come from design/art/detourer.py. */
export type Pose = 'attente' | 'frappe' | 'vol-monte' | 'vol-descend' | 'impact';

/** Screen height (px, at rest zoom) of the pigeon's centre above his body point. */
export const PIGEON_CENTER = 42;
/** Image pixels to screen pixels at rest zoom. */
export const PIGEON_SCALE = 1 / 3;

/** Seconds the "just hit" drawing stays after a launch. */
const HIT_TIME = 0.35;
/** Seconds the flattened drawing stays after a bounce. */
const FLAT_TIME = 0.16;

/** The point of each image placed on the pigeon's centre, and the angle (rad) he faces in it. */
export const POSES: Record<Pose, { readonly x: number; readonly y: number; readonly tilt: number }> = {
  attente: { x: 207, y: 186, tilt: 0 },
  frappe: { x: 210, y: 204, tilt: -0.3 },
  'vol-monte': { x: 231, y: 210, tilt: -0.4 },
  'vol-descend': { x: 214, y: 207, tilt: -0.2 },
  // His flat belly (y = 275 in the image) rests on the ground line.
  impact: { x: 237, y: 275 - PIGEON_CENTER / PIGEON_SCALE, tilt: 0 },
};

/** `hitT` and `squashT` are the seconds since the launch and since the last bounce. */
export function pigeonPose(run: Pick<Run, 'phase' | 'body'>, hitT: number, squashT: number): Pose {
  if (run.phase === 'aim' || run.phase === 'swing') return 'attente';
  // Stopped, sliding (the body stays on the ground) or just bounced.
  if (run.phase === 'end' || run.body.y <= 0 || squashT < FLAT_TIME) return 'impact';
  if (hitT < HIT_TIME) return 'frappe';
  return run.body.vy > 0 ? 'vol-monte' : 'vol-descend';
}
