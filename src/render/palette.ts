/** Colours from the game brief: pale sky turning orange, apple-green grass, mustard money, cherry red. */
export const C = {
  ink: '#1b1626',
  skyTop: '#8fcbea',
  skyLow: '#d8eef7',
  duskTop: '#f08a4b',
  duskLow: '#ffd39a',
  sun: '#ffe9a8',
  hillFar: '#b9cfb5',
  hillNear: '#97bb8a',
  grass: '#8cd65a',
  grassDark: '#6cb244',
  dirt: '#c9a571',
  dirtDark: '#a8834f',
  wood: '#b07a45',
  woodDark: '#7d5230',
  mustard: '#f2b632',
  cherry: '#e2283d',
  cherryDark: '#a91b2e',
  white: '#fbf8f1',
  shadow: 'rgba(60, 30, 80, 0.25)',
} as const;

/** Mixes two #rrggbb colours. */
export function mix(a: string, b: string, t: number): string {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (shift: number): number => {
    const x = (pa >> shift) & 255;
    const y = (pb >> shift) & 255;
    return Math.round(x + (y - x) * t);
  };
  return `rgb(${ch(16)}, ${ch(8)}, ${ch(0)})`;
}
