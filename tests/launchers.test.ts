import { describe, expect, it } from 'vitest';
import { LAUNCHERS } from '../src/core/catalog';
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
  it('shows the blow during the swing, but only after it for the catapult', () => {
    expect(hasHit({ phase: 'aim', launcher: 'bat' })).toBe(false);
    expect(hasHit({ phase: 'swing', launcher: 'bat' })).toBe(true);
    expect(hasHit({ phase: 'swing', launcher: 'catapult' })).toBe(false);
    expect(hasHit({ phase: 'fly', launcher: 'catapult' })).toBe(true);
  });
});

describe('pigeonOffset', () => {
  it('starts in the bucket and ends exactly on the real flight', () => {
    expect(pigeonOffset({ phase: 'aim', launcher: 'catapult' }, 9).x).toBeLessThan(0);
    const end = pigeonOffset({ phase: 'fly', launcher: 'catapult' }, 2);
    expect(end.x).toBeCloseTo(0);
    expect(end.y).toBeCloseTo(0);
    expect(pigeonOffset({ phase: 'aim', launcher: 'bat' }, 9)).toEqual({ x: 0, y: 0 });
  });
});
