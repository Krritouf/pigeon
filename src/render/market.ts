import { UPGRADES, type UpgradeId } from '../core/catalog';
import type { Point } from '../engine/input';
import { W, contains, type Rect } from './screen';

/** Opens the gadget market, from the aiming screen and from the end card. */
export const MARKET_BUTTON: Rect = { x: 20, y: 20, w: 170, h: 60 };
/** Turns the sound on and off, on every screen. */
export const SOUND_BUTTON: Rect = { x: W - 80, y: 640, w: 60, h: 60 };
/** Goes in and out of full screen, on the title screen. */
export const FULLSCREEN_BUTTON: Rect = { x: W - 150, y: 640, w: 60, h: 60 };
/** Leaves the market and starts a run. */
export const PLAY_BUTTON: Rect = { x: W / 2 - 150, y: 618, w: 300, h: 72 };

const COLS = 3;
const CARD_W = 340;
const CARD_H = 234;
const GAP = 20;

/** The card of the upgrade number `i`. */
export function upgradeCard(i: number): Rect {
  const left = (W - COLS * (CARD_W + GAP) + GAP) / 2;
  return {
    x: left + (i % COLS) * (CARD_W + GAP),
    y: 104 + Math.floor(i / COLS) * (CARD_H + GAP),
    w: CARD_W,
    h: CARD_H,
  };
}

export function upgradeAt(p: Point): UpgradeId | null {
  return UPGRADES.find((_, i) => contains(upgradeCard(i), p))?.id ?? null;
}
