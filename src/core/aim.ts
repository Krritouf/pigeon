/** Closer than this (in screen pixels), the finger is too near the pigeon to give a direction. */
export const AIM_DEAD_ZONE = 24;

/**
 * The angle (degrees, 0 = forwards, 90 = straight up) of the line from the pigeon to the finger,
 * both in screen coordinates (y grows downwards). Returns `current` when the finger is too close.
 * The run clamps the result to the allowed range.
 */
export function aimAngleTowards(
  fromX: number,
  fromY: number,
  fingerX: number,
  fingerY: number,
  current: number,
): number {
  const dx = fingerX - fromX;
  const dy = fromY - fingerY;
  if (Math.hypot(dx, dy) < AIM_DEAD_ZONE) return current;
  return (Math.atan2(dy, dx) * 180) / Math.PI;
}
