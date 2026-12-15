import { describe, expect, it } from 'vitest';
import type { Phase } from '../src/core/run';
import { pigeonPose, type PoseClock } from '../src/render/pigeon';

const at = (phase: Phase, y: number, vy: number, bounces = 0, gliding = false) => ({
  phase,
  body: { x: 0, y, vx: 10, vy },
  bounces,
  gliding,
});
const clock = (t: Partial<PoseClock> = {}): PoseClock => ({ hitT: 9, squashT: 9, chargeT: 9, ...t });

describe('pigeonPose', () => {
  it('follows a whole run', () => {
    expect(pigeonPose(at('aim', 1, 0), clock())).toBe('attente');
    expect(pigeonPose(at('swing', 1, 0), clock())).toBe('attente');
    expect(pigeonPose(at('fly', 2, 20), clock({ hitT: 0.1 }))).toBe('frappe');
    expect(pigeonPose(at('fly', 9, 10), clock())).toBe('vol-monte');
    expect(pigeonPose(at('fly', 9, -10), clock())).toBe('vol-descend');
    expect(pigeonPose(at('fly', 0, 8, 1), clock({ squashT: 0.05 }))).toBe('impact');
    expect(pigeonPose(at('fly', 2, 8, 1), clock())).toBe('rebond');
    expect(pigeonPose(at('fly', 0, 0, 2), clock())).toBe('glisse');
    expect(pigeonPose(at('end', 0, 0, 2), clock())).toBe('ko');
  });

  it('shows the gadgets in use', () => {
    expect(pigeonPose(at('fly', 9, 10), clock({ chargeT: 0.1 }))).toBe('confettis');
    expect(pigeonPose(at('fly', 9, -3, 0, true), clock())).toBe('plane');
  });
});
