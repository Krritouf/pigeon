import { describe, expect, it } from 'vitest';
import { coinPitch, sounds, unlockAudio } from '../src/engine/audio';

describe('audio', () => {
  it('coins go up the scale then stay at the top', () => {
    expect(coinPitch(0)).toBe(880);
    for (let i = 1; i < 8; i++) expect(coinPitch(i)).toBeGreaterThan(coinPitch(i - 1));
    expect(coinPitch(50)).toBe(coinPitch(7));
  });

  it('a device without audio stays silent instead of crashing', () => {
    unlockAudio(); // Node has no AudioContext
    expect(() => sounds.thud(1)).not.toThrow();
  });
});
