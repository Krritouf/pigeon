import { describe, expect, it } from 'vitest';
import { flightMods, type Body } from '../src/core/physics';
import { createRng } from '../src/core/rng';
import { DEFAULT_TUNING as T } from '../src/core/tuning';
import { createWorld, extendWorld, meetObjects, pickCoins, scatterSkyCoins, type ObjectKind, type World } from '../src/core/world';

const STEP = 1 / 60;
const empty = (): World => createWorld(createRng(1), T);
const withObject = (kind: ObjectKind): World => ({ ...empty(), objects: [{ kind, x: 100, usedT: null }] });
const falling = (): Body => ({ x: 100, y: 0.3, vx: 40, vy: -10 });

describe('ground objects', () => {
  it('the trampoline and the spring throw him back up, once, and faster', () => {
    for (const kind of ['trampoline', 'spring'] as const) {
      const w = withObject(kind);
      const b = falling();
      expect(meetObjects(w, b, STEP, T)).toEqual([kind]);
      expect(b.vy).toBeGreaterThan(10);
      expect(b.vx).toBeGreaterThan(40);
      const after = { ...b };
      expect(meetObjects(w, b, STEP, T)).toEqual([]);
      expect(b).toEqual(after);
    }
  });

  it('the spring never slows a fast climb', () => {
    const b = { ...falling(), vy: 60 };
    meetObjects(withObject('spring'), b, STEP, T);
    expect(b.vy).toBe(60);
  });

  it('a trampoline does nothing on the way up', () => {
    const b = { ...falling(), vy: 15 };
    expect(meetObjects(withObject('trampoline'), b, STEP, T)).toEqual([]);
    expect(b.vy).toBe(15);
  });

  it('the fan lifts all along but is announced once', () => {
    const w = withObject('fan');
    const b = { ...falling(), y: 10 };
    expect(meetObjects(w, b, STEP, T)).toEqual(['fan']);
    const vy = b.vy;
    expect(meetObjects(w, b, STEP, T)).toEqual([]);
    expect(b.vy).toBeGreaterThan(vy);
  });

  it('mud and hay brake him', () => {
    for (const kind of ['mud', 'hay'] as const) {
      const b = falling();
      meetObjects(withObject(kind), b, STEP, T);
      expect(b.vx).toBeLessThan(25);
      expect(b.vx).toBeGreaterThan(0);
    }
  });

  it('flying above or beside changes nothing', () => {
    for (const kind of ['trampoline', 'spring', 'fan', 'mud', 'hay'] as const) {
      for (const over of [{ y: 50 }, { x: 120 }]) {
        const b = { ...falling(), ...over };
        const before = { ...b };
        expect(meetObjects(withObject(kind), b, STEP, T)).toEqual([]);
        expect(b).toEqual(before);
      }
    }
  });
});

describe('coins', () => {
  it('are picked up once, and from farther with the magnet', () => {
    const b: Body = { x: 100, y: 10, vx: 0, vy: 0 };
    const at = (x: number): World => ({ ...empty(), coins: [{ x, y: 10 + T.pigeonCenter, gotT: null }] });
    const near = at(102);
    expect(pickCoins(near, b, STEP, 0, T)).toBe(1);
    expect(pickCoins(near, b, STEP, 0, T)).toBe(0);
    expect(pickCoins(at(108), b, STEP, 0, T)).toBe(0);
    expect(pickCoins(at(108), b, STEP, 4, T)).toBe(1);
  });
});

describe('sky coins', () => {
  it('follow the flight up to its top, off screen at the launch', () => {
    const w = empty();
    const b: Body = { x: 0, y: 1, vx: 70, vy: 70 };
    const before = { ...b };
    scatterSkyCoins(w, b, flightMods(T, 0, 0, false), T);
    expect(b).toEqual(before);
    expect(w.coins.length).toBeGreaterThan(10);
    expect(Math.max(...w.coins.map((c) => c.y))).toBeGreaterThan(70);
    expect(w.coins.every((c) => c.x >= 62 && c.y > 3)).toBe(true);
  });
});

describe('world generation', () => {
  it('fills the way ahead, repeats for a seed and forgets what is behind', () => {
    const a = empty();
    const b = empty();
    for (let x = 0; x < 6000; x += 50) {
      extendWorld(a, x, T);
      extendWorld(b, x, T);
      expect(a.objects.some((o) => o.x > x + 300)).toBe(true);
      expect(a.objects.every((o) => Math.abs(o.x - T.finishDistance) > 50)).toBe(true);
      expect(a.objects.length).toBeLessThan(25);
    }
    expect(a.objects).toEqual(b.objects);
    expect(a.coins).toEqual(b.coins);
  });
});
