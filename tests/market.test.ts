import { describe, expect, it } from 'vitest';
import { UPGRADES } from '../src/core/catalog';
import { PLAY_BUTTON, upgradeAt, upgradeCard } from '../src/render/market';
import { H, W, contains } from '../src/render/screen';

describe('market layout', () => {
  it('every card is on screen, answers to a tap and leaves the play button free', () => {
    for (const [i, u] of UPGRADES.entries()) {
      const c = upgradeCard(i);
      expect(c.x).toBeGreaterThanOrEqual(0);
      expect(c.x + c.w).toBeLessThanOrEqual(W);
      expect(c.y + c.h).toBeLessThanOrEqual(PLAY_BUTTON.y);
      expect(upgradeAt({ x: c.x + c.w / 2, y: c.y + c.h / 2 })).toBe(u.id);
    }
    const middle = { x: PLAY_BUTTON.x + PLAY_BUTTON.w / 2, y: PLAY_BUTTON.y + PLAY_BUTTON.h / 2 };
    expect(contains(PLAY_BUTTON, middle)).toBe(true);
    expect(upgradeAt(middle)).toBeNull();
    expect(PLAY_BUTTON.y + PLAY_BUTTON.h).toBeLessThanOrEqual(H);
  });
});
