import { stepBody, type Body, type FlightMods } from './physics';
import type { Rng } from './rng';
import type { Tuning } from './tuning';

/** What the pigeon meets on his way: objects on the ground and coins in the air. */

export type ObjectKind = 'trampoline' | 'spring' | 'fan' | 'mud' | 'hay';

/** Width and height in metres, from the drawings. The trampoline's height is its canvas. */
export const OBJECT_SIZE: Record<ObjectKind, { readonly w: number; readonly h: number }> = {
  trampoline: { w: 10, h: 4 },
  spring: { w: 5, h: 6 },
  fan: { w: 8, h: 6 },
  mud: { w: 12, h: 0.4 },
  hay: { w: 8, h: 6.5 },
};

export interface GroundObject {
  readonly kind: ObjectKind;
  readonly x: number;
  /** Seconds since the pigeon met it, or null: each object works once, the fan blows all along. */
  usedT: number | null;
}

export interface Coin {
  readonly x: number;
  readonly y: number;
  /** Seconds since it was picked up, or null. */
  gotT: number | null;
}

export interface World {
  readonly rng: Rng;
  objects: GroundObject[];
  coins: Coin[];
  /** Where the last object and the last coin cluster were placed. */
  objectX: number;
  coinX: number;
}

/** Metres prepared ahead and kept behind: more than the widest view. */
const AHEAD = 450;
const BEHIND = 250;
/** Metres kept clear on both sides of the funfair gate. */
const GATE_CLEAR = 60;
/** Seconds a picked-up coin takes to reach the pigeon. */
export const COIN_FLY_TIME = 0.2;
const COIN_SPACING = 4.5;
/** Wider in the sky, where the view is zoomed out. */
const SKY_COIN_SPACING = 9;
/** Metres: the right edge of the screen while aiming. */
const SKY_COIN_START = 62;

export const createWorld = (rng: Rng, t: Tuning): World => ({
  rng,
  objects: [],
  coins: [],
  objectX: t.objectStart,
  coinX: t.coinStart,
});

/** Places objects and coins ahead of x, and forgets those far behind. */
export function extendWorld(w: World, x: number, t: Tuning): void {
  const { rng } = w;
  while (w.objectX < x + AHEAD) {
    w.objectX += rng.range(t.objectGapMin, t.objectGapMax);
    const helps = rng.next() < t.bonusChance;
    const r = rng.next();
    const kind = helps ? (r < 0.45 ? 'trampoline' : r < 0.75 ? 'spring' : 'fan') : r < 0.55 ? 'mud' : 'hay';
    if (Math.abs(w.objectX - t.finishDistance) > GATE_CLEAR) w.objects.push({ kind, x: w.objectX, usedT: null });
  }
  while (w.coinX < x + AHEAD) {
    w.coinX += rng.range(t.coinGapMin, t.coinGapMax);
    const n = rng.int(3, 6);
    const low = rng.next() < t.highCoinChance ? rng.range(27, 70) : rng.range(3, 27);
    const arc = rng.range(0, 6);
    for (let i = 0; i < n; i++) {
      w.coins.push({ x: w.coinX + i * COIN_SPACING, y: low + Math.sin((i / (n - 1)) * Math.PI) * arc, gotT: null });
    }
  }
  w.objects = w.objects.filter((o) => o.x > x - BEHIND);
  w.coins = w.coins.filter((c) => c.x > x - BEHIND && (c.gotT === null || c.gotT < COIN_FLY_TIME));
}

/**
 * Lines the coming flight with coins, until the first landing: half the clusters are on the path,
 * the others above or below it, for the gadgets to reach. They start beyond the edge of the screen.
 */
export function scatterSkyCoins(w: World, from: Body, mods: FlightMods, t: Tuning): void {
  const { rng } = w;
  const b = { ...from };
  let left = 0; // coins still to place in the cluster
  let offset = 0;
  let travelled = 0;
  let next = 0;
  for (let i = 0; i < 60 * 60; i++) {
    if (stepBody(b, 1 / 60, t, mods) !== null || b.y <= 0) return; // landed
    travelled += Math.hypot(b.vx, b.vy) / 60;
    if (b.x < SKY_COIN_START || travelled < next) continue;
    if (left === 0) {
      left = rng.int(4, 7);
      offset = rng.next() < 0.5 ? rng.range(-3, 3) : rng.range(8, 20) * (rng.next() < 0.5 ? -1 : 1);
    }
    const y = b.y + t.pigeonCenter + offset;
    if (y > 3) w.coins.push({ x: b.x, y, gotT: null });
    left--;
    next = travelled + (left > 0 ? SKY_COIN_SPACING : rng.range(t.skyCoinGapMin, t.skyCoinGapMax));
  }
}

/** Applies the objects the body touches (mutates it). Returns the kinds met for the first time. */
export function meetObjects(w: World, b: Body, dt: number, t: Tuning): ObjectKind[] {
  const met: ObjectKind[] = [];
  for (const o of w.objects) {
    if (o.usedT !== null) o.usedT += dt;
    const size = OBJECT_SIZE[o.kind];
    const top = o.kind === 'fan' ? t.fanHeight : size.h;
    if (Math.abs(b.x - o.x) > size.w / 2 || b.y > top) continue;
    // These two act for as long as he is in them.
    if (o.kind === 'fan') {
      b.vy += t.fanLift * dt;
      b.vx += t.fanPush * dt;
    } else if (o.kind === 'mud' && b.y <= 0) {
      b.vx = Math.max(0, b.vx - t.mudFriction * dt);
    }
    // A trampoline only works from above: going up, he passes in front of it.
    if (o.usedT !== null || (o.kind === 'trampoline' && b.vy > 0)) continue;
    o.usedT = 0;
    met.push(o.kind);
    switch (o.kind) {
      case 'trampoline':
        b.y = size.h;
        b.vy = Math.max(-b.vy * t.trampKeep, t.trampUp);
        b.vx *= t.trampForward;
        break;
      case 'spring':
        b.y = size.h;
        b.vy = Math.max(b.vy, t.springUp);
        b.vx += t.springForward;
        break;
      case 'mud':
        b.y = 0;
        b.vy = 0;
        b.vx *= t.mudKeep;
        break;
      case 'hay':
        b.vx *= t.hayKeep;
        b.vy = Math.max(t.hayUp, b.vy * 0.2);
        break;
      case 'fan':
        break;
    }
  }
  return met;
}

/** Picks up the coins within reach of the pigeon. Returns how many. */
export function pickCoins(w: World, b: Body, dt: number, magnetLevel: number, t: Tuning): number {
  const reach = t.coinReach + magnetLevel * t.magnetPer;
  let got = 0;
  for (const c of w.coins) {
    if (c.gotT !== null) {
      c.gotT += dt;
    } else if (Math.hypot(c.x - b.x, c.y - b.y - t.pigeonCenter) < reach) {
      c.gotT = 0;
      got++;
    }
  }
  return got;
}
