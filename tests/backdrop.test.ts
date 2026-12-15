import { describe, expect, it } from 'vitest';
import { backdropTiles } from '../src/render/backdrop';

describe('backdropTiles', () => {
  it('always covers the screen without a gap, mirroring every other copy', () => {
    for (const scroll of [-400, 0, 1234, 60000]) {
      const tiles = backdropTiles(scroll, 1830, 1280);
      expect(tiles[0]?.x).toBeLessThanOrEqual(0);
      expect((tiles.at(-1)?.x ?? 0) + 1830).toBeGreaterThanOrEqual(1280);
      for (const [i, t] of tiles.entries()) {
        const before = tiles[i - 1];
        if (!before) continue;
        expect(t.x - before.x).toBeCloseTo(1830);
        expect(t.mirrored).toBe(!before.mirrored);
      }
    }
  });
});
