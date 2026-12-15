import { describe, expect, it } from 'vitest';
import { LAUNCHERS, LAUNCHER_IDS, tunedFor, type LauncherId } from '../src/core/catalog';
import { settleRun } from '../src/core/economy';
import { tri } from '../src/core/math';
import { flightMods, isAtRest, stepBody, type Body } from '../src/core/physics';
import {
  applyRun,
  buy,
  freshProgress,
  isOwned,
  parseProgress,
  priceOf,
  takeLauncher,
  serializeProgress,
  type Progress,
} from '../src/core/progress';
import { createRng } from '../src/core/rng';
import { aimAngleTowards } from '../src/core/aim';
import { createRun, launchVelocity, stepRun, type Run, type RunEvent, type RunInput } from '../src/core/run';
import { DEFAULT_TUNING as T } from '../src/core/tuning';

const STEP = 1 / 60;
const idle: RunInput = { hold: false, aimAngle: null, fire: false, glide: false };
const holding = (aimAngle: number | null = null): RunInput => ({ ...idle, hold: true, aimAngle });
const fire: RunInput = { ...idle, fire: true };

function withProgress(over: Partial<Progress>): Progress {
  return { ...freshProgress(), ...over };
}

/**
 * Plays a run until it ends: the finger is down for `holdFor` seconds (aiming at `angle`), then
 * lifted; in flight, confetti is fired at the given times (s after launch).
 */
function playRun(
  p: Progress,
  holdFor: number,
  angle = 35,
  fireAt: number[] = [],
  maxSeconds = 300,
): { run: Run; events: RunEvent[] } {
  const run = createRun(p, T, 1);
  const events: RunEvent[] = [];
  const shots = [...fireAt];
  let flyT = 0;
  for (let i = 0; i < maxSeconds / STEP && run.phase !== 'end'; i++) {
    let input = idle;
    if (run.phase === 'aim') input = i * STEP < holdFor + STEP / 2 ? holding(angle) : idle;
    if (run.phase === 'fly') {
      flyT += STEP;
      if (shots.length > 0 && flyT >= (shots[0] as number)) {
        shots.shift();
        input = fire;
      }
    }
    events.push(...stepRun(run, STEP, input, p, T));
  }
  return { run, events };
}

describe('math and rng', () => {
  it('tri goes 0 → 1 → 0', () => {
    expect(tri(0)).toBe(0);
    expect(tri(0.5)).toBeCloseTo(0.5);
    expect(tri(1)).toBe(1);
    expect(tri(2)).toBe(0);
    expect(tri(3.5)).toBeCloseTo(0.5);
  });

  it('the rng repeats for the same seed and stays in range', () => {
    const a = createRng(42);
    const b = createRng(42);
    for (let i = 0; i < 100; i++) {
      const x = a.next();
      expect(x).toBe(b.next());
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThan(1);
    }
    const r = createRng(7);
    for (let i = 0; i < 100; i++) {
      const n = r.int(3, 6);
      expect(n).toBeGreaterThanOrEqual(3);
      expect(n).toBeLessThanOrEqual(6);
    }
  });
});

describe('physics', () => {
  const mods = flightMods(T, 0, 0, false);

  it('bounces off the ground, losing speed', () => {
    const b: Body = { x: 0, y: 0.1, vx: 10, vy: -20 };
    const impact = stepBody(b, STEP, T, mods);
    expect(impact).not.toBeNull();
    expect(b.y).toBe(0);
    expect(b.vy).toBeGreaterThan(0);
    expect(b.vy).toBeLessThan(20);
    expect(b.vx).toBeLessThan(10);
  });

  it('slides then stops when too slow to bounce', () => {
    const b: Body = { x: 0, y: 0, vx: 5, vy: -1 };
    for (let i = 0; i < 600 && !isAtRest(b, T); i++) stepBody(b, STEP, T, mods);
    expect(isAtRest(b, T)).toBe(true);
    expect(b.x).toBeGreaterThan(0);
  });

  it('the cape lowers drag and the helmet raises the bounce', () => {
    const better = flightMods(T, 4, 4, false);
    expect(better.drag).toBeLessThan(mods.drag);
    expect(better.restitution).toBeGreaterThan(mods.restitution);
    expect(flightMods(T, 0, 99, false).restitution).toBe(T.maxRestitution);
  });

  it('gliding falls slowly', () => {
    const free: Body = { x: 0, y: 50, vx: 10, vy: -10 };
    const glide: Body = { ...free };
    for (let i = 0; i < 60; i++) {
      stepBody(free, STEP, T, mods);
      stepBody(glide, STEP, T, flightMods(T, 0, 0, true));
    }
    expect(glide.y).toBeGreaterThan(free.y);
  });
});

describe('launch', () => {
  it('a fuller gauge throws faster, PARFAIT adds a bonus', () => {
    const weak = launchVelocity('bat', 0.2, 34, 0, T);
    const strong = launchVelocity('bat', 0.85, 34, 0, T);
    const perfect = launchVelocity('bat', 0.95, 34, 0, T);
    expect(strong.speed).toBeGreaterThan(weak.speed);
    expect(perfect.perfect).toBe(true);
    expect(strong.perfect).toBe(false);
    expect(perfect.speed).toBeCloseTo(T.batSpeed * (T.powerFloor + (1 - T.powerFloor) * 0.95) * T.perfectBonus);
  });

  it('Gros bras adds launch speed', () => {
    expect(launchVelocity('bat', 0.5, 34, 3, T).speed).toBeGreaterThan(launchVelocity('bat', 0.5, 34, 0, T).speed);
  });
});

describe('aiming with the finger', () => {
  it('the gauge runs only while the finger is down', () => {
    const p = freshProgress();
    const run = createRun(p, T, 1);
    stepRun(run, STEP, idle, p, T);
    expect(run.holding).toBe(false);
    stepRun(run, STEP, holding(), p, T);
    expect(run.holding).toBe(true);
    for (let i = 0; i < 20; i++) stepRun(run, STEP, holding(), p, T);
    expect(run.gaugeT).toBeCloseTo(20 * STEP);
    expect(run.phase).toBe('aim');
  });

  it('the finger sets the angle, kept within range', () => {
    const p = freshProgress();
    const run = createRun(p, T, 1);
    stepRun(run, STEP, holding(50), p, T);
    expect(run.angle).toBe(50);
    stepRun(run, STEP, holding(120), p, T);
    expect(run.angle).toBe(T.angleMax);
    stepRun(run, STEP, holding(-30), p, T);
    expect(run.angle).toBe(T.angleMin);
  });

  it('lifting the finger launches with the gauge at that moment', () => {
    const p = freshProgress();
    const run = createRun(p, T, 1);
    const events: RunEvent[] = [];
    const steps = Math.round(T.gaugePeriod / 2 / STEP); // the top of the gauge
    stepRun(run, STEP, holding(40), p, T);
    for (let i = 0; i < steps; i++) stepRun(run, STEP, holding(40), p, T);
    events.push(...stepRun(run, STEP, idle, p, T));
    expect(run.phase).toBe('swing');
    expect(run.power).toBeGreaterThan(T.sweetSpot);
    for (let i = 0; i < 20 && run.phase === 'swing'; i++) events.push(...stepRun(run, STEP, idle, p, T));
    const launch = events.find((e) => e.type === 'launch');
    expect(launch?.type === 'launch' && launch.perfect).toBe(true);
    expect(run.body.vy / run.body.vx).toBeCloseTo(Math.tan((40 * Math.PI) / 180));
  });

  it('a very short touch is a slip and launches nothing', () => {
    const p = freshProgress();
    const run = createRun(p, T, 1);
    stepRun(run, STEP, holding(), p, T);
    stepRun(run, STEP, holding(), p, T);
    const events = stepRun(run, STEP, idle, p, T);
    expect(events).toEqual([{ type: 'aim-cancel' }]);
    expect(run.phase).toBe('aim');
    expect(run.holding).toBe(false);
  });

  it('turns a finger position into an angle', () => {
    expect(aimAngleTowards(100, 500, 200, 500, 35)).toBeCloseTo(0);
    expect(aimAngleTowards(100, 500, 200, 400, 35)).toBeCloseTo(45);
    expect(aimAngleTowards(100, 500, 100, 300, 35)).toBeCloseTo(90);
    expect(aimAngleTowards(100, 500, 105, 495, 35)).toBe(35); // too close: unchanged
  });
});

describe('a whole run', () => {
  it('aims, flies, bounces, stops and pays', () => {
    const p = freshProgress();
    const { run, events } = playRun(p, T.gaugePeriod / 2); // let go at the top of the gauge
    expect(run.phase).toBe('end');
    expect(events.some((e) => e.type === 'launch' && e.perfect)).toBe(true);
    expect(events.some((e) => e.type === 'bounce')).toBe(true);
    const end = events.find((e) => e.type === 'end');
    expect(end?.type === 'end' && end.result.distance).toBeGreaterThan(30);
    expect(end?.type === 'end' && end.result.total).toBeGreaterThan(0);
  });

  it('the golf club throws farther than the bat', () => {
    const golf = withProgress({ owned: ['bat', 'golf'], launcher: 'golf', runs: 1 });
    const bat = withProgress({ launcher: 'bat', runs: 1 });
    expect(playRun(golf, 0.4).run.body.x).toBeGreaterThan(playRun(bat, 0.4).run.body.x);
  });

  it('a launcher not owned falls back to the bat', () => {
    expect(createRun(withProgress({ launcher: 'golf' }), T, 1).launcher).toBe('bat');
  });

  it('the same inputs give the same distance (deterministic)', () => {
    const p = freshProgress();
    expect(playRun(p, 0.4).run.body.x).toBe(playRun(p, 0.4).run.body.x);
  });

  it('confetti shots are spent in flight and push forwards', () => {
    const p = withProgress({ levels: { ...freshProgress().levels, gun: 2 } });
    const plain = playRun(freshProgress(), 0.55).run.body.x;
    const { run, events } = playRun(p, 0.55, 35, [0.6, 1.2, 1.8]);
    expect(events.filter((e) => e.type === 'charge')).toHaveLength(2);
    expect(run.charges).toBe(0);
    expect(run.body.x).toBeGreaterThan(plain);
  });
});

describe('launcher traits', () => {
  /** The launcher in flight, just about to touch the ground. */
  const landing = (id: LauncherId, bounces: number): Run => {
    const p = withProgress({ owned: LAUNCHER_IDS, launcher: id });
    const run = createRun(p, T, 1);
    run.phase = 'fly';
    run.bounces = bounces;
    Object.assign(run.body, { x: 0, y: 0.01, vx: 40, vy: -20 });
    stepRun(run, STEP, idle, p, T);
    return run;
  };

  it('golf shoots higher and the crane flatter than the arrow', () => {
    const slope = (id: LauncherId): number => {
      const v = launchVelocity(id, 1, 45, 0, tunedFor(id, T));
      return v.vy / v.vx;
    };
    expect(slope('golf')).toBeGreaterThan(slope('bat'));
    expect(slope('crane')).toBeLessThan(slope('bat'));
  });

  it('granny has a wider PARFAIT zone', () => {
    expect(launchVelocity('granny', 0.85, 45, 0, tunedFor('granny', T)).perfect).toBe(true);
    expect(launchVelocity('bat', 0.85, 45, 0, tunedFor('bat', T)).perfect).toBe(false);
  });

  it('tennis bounces higher, but only the first time', () => {
    expect(landing('tennis', 0).body.vy).toBeGreaterThan(landing('bat', 0).body.vy * 1.5);
    expect(landing('tennis', 1).body.vy).toBeCloseTo(landing('bat', 1).body.vy);
  });

  it('the strongman has a faster gauge, during a real run too', () => {
    const gauge = (id: LauncherId): number => {
      const p = withProgress({ owned: LAUNCHER_IDS, launcher: id });
      return playRun(p, 0.2).run.power;
    };
    expect(gauge('strongman')).toBeGreaterThan(gauge('bat') * 1.3);
  });

  it('the crane keeps more speed on a bounce', () => {
    expect(landing('crane', 0).body.vx).toBeGreaterThan(landing('bat', 0).body.vx);
  });
});

describe('economy', () => {
  it('every run pays for distance and coins', () => {
    const r = settleRun(freshProgress(), { distance: 90.7, coins: 3, crossedFinish: false, hardLandings: 0 }, T);
    expect(r.distance).toBe(90);
    expect(r.distancePay).toBe(45);
    expect(r.coinPay).toBe(15);
    expect(r.recordPay).toBe(0); // no record bonus on the very first run
    expect(r.total).toBe(60);
  });

  it('beating the record pays a bonus for the extra metres', () => {
    const before = withProgress({ record: 250, runs: 3 });
    const r = settleRun(before, { distance: 350, coins: 0, crossedFinish: false, hardLandings: 0 }, T);
    expect(r.isRecord).toBe(true);
    expect(r.recordPay).toBe(Math.floor(100 * T.recordBonus));
  });

  it('an old save with the cannon falls back to the bat', () => {
    expect(parseProgress('{"launcher": "cannon"}').launcher).toBe('bat');
  });

  it('a worse run still pays, without a bonus', () => {
    const r = settleRun(withProgress({ record: 500, runs: 5 }), { distance: 100, coins: 0, crossedFinish: false, hardLandings: 0 }, T);
    expect(r.isRecord).toBe(false);
    expect(r.total).toBe(50);
  });
});

describe('progress and market', () => {
  it('buying spends money, raises the level and the next price', () => {
    const p = withProgress({ money: 1000 });
    const price = priceOf(p, 'power', T);
    const out = buy(p, 'power', T);
    expect(out.ok).toBe(true);
    if (!out.ok) return;
    expect(out.progress.money).toBe(1000 - price);
    expect(out.progress.levels.power).toBe(1);
    expect(priceOf(out.progress, 'power', T)).toBeGreaterThan(price);
    expect(p.levels.power).toBe(0); // the old progress is left untouched
  });

  it('refuses when too poor or at max level', () => {
    expect(buy(withProgress({ money: 0 }), 'gun', T)).toEqual({ ok: false, reason: 'too-poor' });
    const maxed = withProgress({ money: 1e9, levels: { ...freshProgress().levels, gun: T.maxLevel } });
    expect(buy(maxed, 'gun', T)).toEqual({ ok: false, reason: 'max-level' });
  });

  it('taking a launcher buys it once, then only selects it', () => {
    const p = withProgress({ money: T.golfPrice + 10 });
    const bought = takeLauncher(p, 'golf', T);
    expect(bought).toMatchObject({ money: 10, owned: ['bat', 'golf'], launcher: 'golf' });
    if (!bought) return;
    expect(isOwned(bought, 'golf')).toBe(true);
    const back = takeLauncher(bought, 'bat', T);
    expect(back).toMatchObject({ money: 10, launcher: 'bat' });
    expect(back && takeLauncher(back, 'golf', T)).toMatchObject({ money: 10, launcher: 'golf' });
  });

  it('a launcher too expensive is refused', () => {
    expect(takeLauncher(withProgress({ money: T.golfPrice - 1 }), 'golf', T)).toBeNull();
  });

  it('each launcher is stronger and more expensive than the one before', () => {
    for (const [i, l] of LAUNCHERS.entries()) {
      const before = LAUNCHERS[i - 1];
      if (!before) continue;
      expect(l.speed(T)).toBeGreaterThan(before.speed(T));
      expect(l.price(T)).toBeGreaterThan(before.price(T));
    }
  });

  it('applying a run adds money, record, runs and bumps', () => {
    const r = settleRun(freshProgress(), { distance: 120, coins: 2, crossedFinish: false, hardLandings: 1 }, T);
    const p = applyRun(freshProgress(), r);
    expect(p).toMatchObject({ money: r.total, record: 120, runs: 1, bumps: 1 });
  });

  it('a save round-trips, and a broken save falls back to defaults', () => {
    const p = withProgress({ money: 123, record: 456, runs: 7, launcher: 'golf', owned: ['bat', 'golf'], levels: { ...freshProgress().levels, cape: 2 } });
    expect(parseProgress(serializeProgress(p))).toEqual(p);
    expect(parseProgress(null)).toEqual(freshProgress());
    expect(parseProgress('not json')).toEqual(freshProgress());
    expect(parseProgress('{"money": -5, "launcher": "rocket", "owned": ["rocket", 3], "levels": {"cape": "x", "gun": 3}}')).toEqual(
      withProgress({ levels: { ...freshProgress().levels, gun: 3 } }),
    );
  });
});
