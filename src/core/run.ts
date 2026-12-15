import { launcher, tunedFor, type LauncherId } from './catalog';
import { settleRun, type RunResult } from './economy';
import { DEG, clamp, lerp, tri } from './math';
import { flightMods, isAtRest, stepBody, type Body } from './physics';
import { isOwned, type Progress } from './progress';
import { createRng } from './rng';
import type { Tuning } from './tuning';
import { createWorld, extendWorld, meetObjects, pickCoins, scatterSkyCoins, type ObjectKind, type World } from './world';

/**
 * One try, from aiming to the pigeon stopping. Pure game logic: no drawing, no sound, no DOM.
 * The run reports what happened through events, and the shell turns them into sound and effects.
 */

export type Phase = 'aim' | 'swing' | 'fly' | 'end';

export interface RunInput {
  /** Aiming: the finger (or key) is down. Putting it down starts the gauge, lifting it launches. */
  readonly hold: boolean;
  /** Aiming: the angle the player points at, in degrees, or null to keep the current one. */
  readonly aimAngle: number | null;
  /** In flight: a tap that fires confetti. */
  readonly fire: boolean;
  /** In flight: held to glide. */
  readonly glide: boolean;
}

export type RunEvent =
  | { readonly type: 'aim-start' }
  | { readonly type: 'aim-cancel' }
  | { readonly type: 'swing'; readonly launcher: LauncherId }
  | { readonly type: 'launch'; readonly launcher: LauncherId; readonly speed: number; readonly perfect: boolean }
  | { readonly type: 'bounce'; readonly speed: number; readonly hard: boolean }
  | { readonly type: 'object'; readonly kind: ObjectKind }
  | { readonly type: 'charge' }
  | { readonly type: 'charge-empty' }
  | { readonly type: 'finish' }
  | { readonly type: 'end'; readonly result: RunResult };

export interface Run {
  phase: Phase;
  readonly launcher: LauncherId;
  /** Aiming: the finger is down and the gauge is running. */
  holding: boolean;
  /** Time since the finger went down. */
  gaugeT: number;
  /** Launch angle in degrees. */
  angle: number;
  /** Gauge value 0..1 when the finger was lifted. */
  power: number;
  perfect: boolean;
  swingT: number;
  readonly body: Body;
  readonly world: World;
  time: number;
  charges: number;
  glideFuel: number;
  gliding: boolean;
  bounces: number;
  hardLandings: number;
  coins: number;
  crossedFinish: boolean;
  result: RunResult | null;
}

/** Where the pigeon waits, in metres. */
export const REST = { x: 0, y: 1 } as const;

/** Seconds between letting go and the pigeon leaving. */
export const swingTime = (id: LauncherId, t: Tuning): number => (launcher(id).release ? t.catapultSwing : t.swingDelay);

/** The seed decides where the objects and the coins are. */
export function createRun(p: Progress, t: Tuning, seed: number): Run {
  const id = isOwned(p, p.launcher) ? p.launcher : 'bat';
  const world = createWorld(createRng(seed), t);
  extendWorld(world, 0, t);
  return {
    phase: 'aim',
    launcher: id,
    holding: false,
    gaugeT: 0,
    angle: t.startAngle,
    power: 0,
    perfect: false,
    swingT: 0,
    body: { ...REST, vx: 0, vy: 0 },
    world,
    time: 0,
    charges: p.levels.gun * t.gunPer,
    glideFuel: p.levels.glider * t.gliderPer,
    gliding: false,
    bounces: 0,
    hardLandings: 0,
    coins: 0,
    crossedFinish: false,
    result: null,
  };
}

/** The power gauge right now, 0..1. Empty until the finger goes down. */
export const gaugeNow = (r: Run, t: Tuning): number => (r.holding ? tri(r.gaugeT / (t.gaugePeriod / 2)) : 0);

export interface LaunchVelocity {
  readonly vx: number;
  readonly vy: number;
  readonly speed: number;
  readonly perfect: boolean;
}

export function launchVelocity(
  id: LauncherId,
  power: number,
  angleDeg: number,
  powerLevel: number,
  t: Tuning,
): LaunchVelocity {
  const perfect = power >= t.sweetSpot;
  let speed = launcher(id).speed(t) * lerp(t.powerFloor, 1, power) * (1 + powerLevel * t.powerPer);
  if (perfect) speed *= t.perfectBonus;
  const a = angleDeg * DEG;
  return { vx: speed * Math.cos(a), vy: speed * Math.sin(a) * t.loft, speed, perfect };
}

export function stepRun(r: Run, dt: number, input: RunInput, p: Progress, base: Tuning): RunEvent[] {
  const t = tunedFor(r.launcher, base);
  const events: RunEvent[] = [];
  r.time += dt;
  switch (r.phase) {
    case 'aim':
      stepAim(r, dt, input, t, events);
      break;
    case 'swing':
      r.swingT += dt;
      if (r.swingT >= swingTime(r.launcher, t)) launch(r, p, t, events);
      break;
    case 'fly':
      stepFly(r, dt, input, p, t, events);
      break;
    case 'end':
      break;
  }
  return events;
}

function stepAim(r: Run, dt: number, input: RunInput, t: Tuning, events: RunEvent[]): void {
  if (input.aimAngle !== null) r.angle = clamp(input.aimAngle, t.angleMin, t.angleMax);
  if (input.hold && !r.holding) {
    r.holding = true;
    r.gaugeT = 0;
    events.push({ type: 'aim-start' });
    return;
  }
  if (!r.holding) return;
  if (input.hold) {
    r.gaugeT += dt;
    return;
  }
  // The finger is lifted: launch with the gauge where it is, unless the touch was too short.
  if (r.gaugeT < t.minHold) {
    r.holding = false;
    r.gaugeT = 0;
    events.push({ type: 'aim-cancel' });
    return;
  }
  r.power = gaugeNow(r, t);
  r.holding = false;
  r.phase = 'swing';
  r.swingT = 0;
  events.push({ type: 'swing', launcher: r.launcher });
}

function launch(r: Run, p: Progress, t: Tuning, events: RunEvent[]): void {
  const v = launchVelocity(r.launcher, r.power, r.angle, p.levels.power, t);
  r.perfect = v.perfect;
  const from = launcher(r.launcher).release ?? REST;
  Object.assign(r.body, { x: from.x, y: from.y, vx: v.vx, vy: v.vy });
  scatterSkyCoins(r.world, r.body, flightMods(t, p.levels.cape, p.levels.helmet, false), t);
  r.phase = 'fly';
  events.push({ type: 'launch', launcher: r.launcher, speed: v.speed, perfect: v.perfect });
}

function stepFly(r: Run, dt: number, input: RunInput, p: Progress, t: Tuning, events: RunEvent[]): void {
  const b = r.body;
  if (input.fire) {
    if (r.charges > 0) {
      r.charges--;
      b.vx += t.chargeKickX;
      b.vy = Math.max(b.vy, 0) + t.chargeKickY;
      events.push({ type: 'charge' });
    } else if (p.levels.gun > 0) {
      events.push({ type: 'charge-empty' });
    }
  }
  r.gliding = input.glide && r.glideFuel > 0 && b.vy < 0 && b.y > t.glideMinHeight;
  if (r.gliding) r.glideFuel = Math.max(0, r.glideFuel - dt);

  const bounceTuning = r.bounces === 0 ? { ...t, restitution: t.restitution + t.firstBounceBonus } : t;
  const impact = stepBody(b, dt, t, flightMods(bounceTuning, p.levels.cape, p.levels.helmet, r.gliding));
  if (impact !== null) {
    r.bounces++;
    const hard = impact > t.hardImpact;
    if (impact > t.bumpImpact) r.hardLandings++;
    events.push({ type: 'bounce', speed: impact, hard });
  }

  for (const kind of meetObjects(r.world, b, dt, t)) {
    if (kind === 'trampoline' || kind === 'spring') r.bounces++;
    events.push({ type: 'object', kind });
  }
  r.coins += pickCoins(r.world, b, dt, p.levels.magnet, t);
  extendWorld(r.world, b.x, t);

  if (!r.crossedFinish && b.x >= t.finishDistance) {
    r.crossedFinish = true;
    events.push({ type: 'finish' });
  }

  if (isAtRest(b, t)) {
    b.vx = 0;
    r.phase = 'end';
    r.result = settleRun(
      p,
      { distance: b.x, coins: r.coins, crossedFinish: r.crossedFinish, hardLandings: r.hardLandings },
      t,
    );
    events.push({ type: 'end', result: r.result });
  }
}
