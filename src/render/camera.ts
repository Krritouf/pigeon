import { clamp } from '../core/math';
import type { Body } from '../core/physics';
import { H, W } from './screen';

/** Pixels per metre at rest. */
export const REST_SCALE = 12;
/** Screen y of the ground line. */
export const GROUND_Y = H - 110;
/** Where the followed point sits across the screen. */
const ANCHOR_X = W * 0.35;
const MIN_SCALE = 2.2;

export interface Camera {
  /** World x (m) at the anchor. */
  x: number;
  /** Pixels per metre. */
  scale: number;
}

/** While aiming, the pigeon stands further right, to leave room for the launcher. */
export const createCamera = (): Camera => ({ x: -9, scale: REST_SCALE });

/** Follows the pigeon and zooms out when he is high or fast. */
export function followCamera(cam: Camera, b: Body, dt: number): void {
  const speed = Math.hypot(b.vx, b.vy);
  const fitHeight = (GROUND_Y - 140) / (b.y + 8);
  const fitSpeed = (REST_SCALE * 34) / Math.max(34, speed);
  const target = clamp(Math.min(fitHeight, fitSpeed), MIN_SCALE, REST_SCALE);
  cam.scale += (target - cam.scale) * Math.min(1, 2.5 * dt);
  cam.x += (b.x + 8 - cam.x) * Math.min(1, 6 * dt);
}

export function worldToScreen(cam: Camera, x: number, y: number): [number, number] {
  return [ANCHOR_X + (x - cam.x) * cam.scale, GROUND_Y - y * cam.scale];
}

/** World x range visible on screen, with a margin in metres. */
export function visibleRange(cam: Camera, margin = 0): [number, number] {
  return [cam.x - ANCHOR_X / cam.scale - margin, cam.x + (W - ANCHOR_X) / cam.scale + margin];
}
