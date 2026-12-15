import { clamp } from './math';
import type { Tuning } from './tuning';

/** The pigeon as a point: metres, metres per second. x forwards, y up, the ground at y = 0. */
export interface Body {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

/** What the upgrades change about the flight. */
export interface FlightMods {
  /** Air drag factor k in a = -k·v·|v|. */
  readonly drag: number;
  /** Share of vertical speed kept on a bounce. */
  readonly restitution: number;
  readonly gliding: boolean;
}

export function flightMods(t: Tuning, capeLevel: number, helmetLevel: number, gliding: boolean): FlightMods {
  return {
    drag: t.airDrag * Math.pow(1 - t.capePer, capeLevel),
    restitution: clamp(t.restitution + helmetLevel * t.helmetPer, 0, t.maxRestitution),
    gliding,
  };
}

/**
 * Moves the body one fixed step (mutates it). Returns the impact speed when it bounced off the
 * ground during this step, otherwise null.
 */
export function stepBody(b: Body, dt: number, t: Tuning, m: FlightMods): number | null {
  const speed = Math.hypot(b.vx, b.vy);
  b.vx -= m.drag * b.vx * speed * dt;
  b.vy -= (t.gravity + m.drag * b.vy * speed) * dt;
  if (m.gliding) {
    b.vy += (-t.glideSink - b.vy) * Math.min(1, 5 * dt);
    b.vx += t.glideBoost * dt;
  }
  b.x += b.vx * dt;
  b.y += b.vy * dt;

  if (b.y > 0) return null;
  b.y = 0;
  if (b.vy < -t.minBounce) {
    const impact = -b.vy;
    b.vy = impact * m.restitution;
    b.vx *= t.groundKeep;
    return impact;
  }
  // Too slow to bounce: slide on the grass.
  b.vy = 0;
  b.vx = Math.max(0, b.vx - t.slideFriction * dt);
  return null;
}

export function isAtRest(b: Body, t: Tuning): boolean {
  return b.y <= 0 && b.vy === 0 && b.vx < t.stopSpeed;
}
