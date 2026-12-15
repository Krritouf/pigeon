import { describe, expect, it } from 'vitest';
import type { Phase } from '../src/core/run';
import { pigeonPose } from '../src/render/pigeon';

const at = (phase: Phase, y: number, vy: number) => ({ phase, body: { x: 0, y, vx: 10, vy } });

describe('pigeonPose', () => {
  it('follows a whole run', () => {
    expect(pigeonPose(at('aim', 1, 0), 9, 9)).toBe('attente');
    expect(pigeonPose(at('swing', 1, 0), 9, 9)).toBe('attente');
    expect(pigeonPose(at('fly', 2, 20), 0.1, 9)).toBe('frappe');
    expect(pigeonPose(at('fly', 9, 10), 1, 9)).toBe('vol-monte');
    expect(pigeonPose(at('fly', 9, -10), 2, 9)).toBe('vol-descend');
    expect(pigeonPose(at('fly', 0.5, 8), 3, 0.05)).toBe('impact');
    expect(pigeonPose(at('fly', 0, 0), 4, 2)).toBe('impact');
    expect(pigeonPose(at('end', 0, 0), 5, 3)).toBe('impact');
  });
});
