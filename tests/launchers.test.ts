import { describe, expect, it } from 'vitest';
import { LAUNCHERS, launcher } from '../src/core/catalog';
import { REST } from '../src/core/run';
import { DEFAULT_TUNING as T } from '../src/core/tuning';
import { REST_SCALE } from '../src/render/camera';
import { hasHit, launcherAt, launcherCell, pigeonOffset } from '../src/render/launchers';
import { H, W } from '../src/render/screen';

describe('launcher choice', () => {
  it('every cell is on screen and answers to a tap in its middle', () => {
    for (const [i, l] of LAUNCHERS.entries()) {
      const c = launcherCell(i);
      expect(c.x).toBeGreaterThanOrEqual(0);
      expect(c.x + c.w).toBeLessThanOrEqual(W);
      expect(c.y + c.h).toBeLessThanOrEqual(H);
      expect(launcherAt({ x: c.x + c.w / 2, y: c.y + c.h / 2 })).toBe(l.id);
    }
    expect(launcherAt({ x: W / 2, y: H / 2 })).toBeNull();
  });
});

describe('hasHit', () => {
  it('shows the blow during the swing, but only near its end for the catapult', () => {
    expect(hasHit({ phase: 'aim', launcher: 'bat', swingT: 0 })).toBe(false);
    expect(hasHit({ phase: 'swing', launcher: 'bat', swingT: 0 })).toBe(true);
    expect(hasHit({ phase: 'swing', launcher: 'catapult', swingT: 0 })).toBe(false);
    expect(hasHit({ phase: 'swing', launcher: 'catapult', swingT: T.catapultSwing })).toBe(true);
    expect(hasHit({ phase: 'fly', launcher: 'catapult', swingT: T.catapultSwing })).toBe(true);
  });
});

describe('pigeonOffset', () => {
  it('swings from the bucket to where the flight starts, without a jump', () => {
    const at = (swingT: number) => pigeonOffset({ phase: 'swing', launcher: 'catapult', swingT });
    expect(at(0).x).toBeCloseTo(-329);
    expect(at(0).y).toBeCloseTo(98);
    const release = launcher('catapult').release!;
    expect(at(T.catapultSwing).x).toBeCloseTo((release.x - REST.x) * REST_SCALE);
    expect(at(T.catapultSwing).y).toBeCloseTo((release.y - REST.y) * REST_SCALE);
    // in flight he is drawn exactly where he is, from the first moment
    expect(pigeonOffset({ phase: 'fly', launcher: 'catapult', swingT: T.catapultSwing })).toEqual({ x: 0, y: 0 });
    expect(pigeonOffset({ phase: 'aim', launcher: 'bat', swingT: 0 })).toEqual({ x: 0, y: 0 });
  });
});
