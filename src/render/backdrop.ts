import type { LauncherId } from '../core/catalog';

/** Share of the pigeon's movement that the backdrop follows. */
const PARALLAX = 0.25;

/** Colour of the ground, taken from the bottom edge of each backdrop image. */
export const GROUNDS: Record<LauncherId, string> = {
  bat: '#65af1d',
  golf: '#60a125',
  granny: '#c0aca6',
  tennis: '#ed712c',
  strongman: '#87ab20',
  catapult: '#6ea62a',
  crane: '#e3a361',
};

export interface Tile {
  readonly x: number;
  /** Every other copy is mirrored, so that the edges always match. */
  readonly mirrored: boolean;
}

/** Where to draw the copies of an image `width` px wide to fill a screen `screenW` px wide. */
export function backdropTiles(scroll: number, width: number, screenW: number): Tile[] {
  const tiles: Tile[] = [];
  const off = scroll * PARALLAX;
  for (let i = Math.floor(off / width); i * width - off < screenW; i++) {
    tiles.push({ x: i * width - off, mirrored: i % 2 !== 0 });
  }
  return tiles;
}
