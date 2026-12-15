/** Colours from the game brief: ink outlines, evening orange, mustard money, cherry red. */
export const C = {
  ink: '#1b1626',
  sky: '#8fcbea',
  duskTop: 'rgba(240, 120, 90, 0.7)',
  duskLow: 'rgba(255, 190, 110, 0.1)',
  duskShade: '#f3c3b4',
  mustard: '#f2b632',
  cherry: '#e2283d',
  cherryDark: '#a91b2e',
  white: '#fbf8f1',
  bark: '#4a2413',
  gold: '#ffd84a',
  leaf: '#58b947',
  locked: '#b9b3c4',
  veil: 'rgba(27, 22, 38, 0.72)',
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
