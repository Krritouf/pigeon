import { LAUNCHER_IDS, UPGRADE_IDS, launcher, upgrade, type LauncherId, type UpgradeId } from './catalog';
import type { RunResult } from './economy';
import type { Tuning } from './tuning';

/** What the player keeps between runs and sessions. */
export interface Progress {
  readonly money: number;
  readonly record: number;
  readonly runs: number;
  /** Hard landings so far: the pigeon's bump grows with them. */
  readonly bumps: number;
  readonly launcher: LauncherId;
  readonly finished: boolean;
  readonly levels: Readonly<Record<UpgradeId, number>>;
}

export const SAVE_VERSION = 1;

export function freshProgress(): Progress {
  return {
    money: 0,
    record: 0,
    runs: 0,
    bumps: 0,
    launcher: 'bat',
    finished: false,
    levels: { power: 0, gun: 0, helmet: 0, cape: 0, magnet: 0, glider: 0 },
  };
}

export function isUnlocked(p: Progress, id: LauncherId, t: Tuning): boolean {
  return p.record >= launcher(id).unlockAt(t);
}

export function priceOf(p: Progress, id: UpgradeId, t: Tuning): number {
  return Math.round(upgrade(id).basePrice(t) * Math.pow(t.priceGrowth, p.levels[id]));
}

export type BuyOutcome =
  | { readonly ok: true; readonly progress: Progress }
  | { readonly ok: false; readonly reason: 'max-level' | 'too-poor' };

export function buy(p: Progress, id: UpgradeId, t: Tuning): BuyOutcome {
  if (p.levels[id] >= t.maxLevel) return { ok: false, reason: 'max-level' };
  const price = priceOf(p, id, t);
  if (p.money < price) return { ok: false, reason: 'too-poor' };
  return {
    ok: true,
    progress: { ...p, money: p.money - price, levels: { ...p.levels, [id]: p.levels[id] + 1 } },
  };
}

export function selectLauncher(p: Progress, id: LauncherId, t: Tuning): Progress {
  return isUnlocked(p, id, t) ? { ...p, launcher: id } : p;
}

export function applyRun(p: Progress, r: RunResult): Progress {
  return {
    ...p,
    money: p.money + r.total,
    record: Math.max(p.record, r.distance),
    runs: p.runs + 1,
    bumps: p.bumps + r.hardLandings,
    finished: p.finished || r.crossedFinish,
  };
}

// ---- Saving -------------------------------------------------------------------------------

export function serializeProgress(p: Progress): string {
  return JSON.stringify({ version: SAVE_VERSION, ...p });
}

const isCount = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0;

/** Reads a save, keeping every valid field and falling back to defaults for the rest. Never throws. */
export function parseProgress(raw: string | null): Progress {
  const base = freshProgress();
  if (!raw) return base;
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return base;
  }
  if (typeof data !== 'object' || data === null) return base;
  const d = data as Record<string, unknown>;
  const levelsIn =
    typeof d['levels'] === 'object' && d['levels'] !== null ? (d['levels'] as Record<string, unknown>) : {};
  const levels = { ...base.levels };
  for (const id of UPGRADE_IDS) {
    const v = levelsIn[id];
    if (isCount(v)) levels[id] = Math.floor(v);
  }
  const l = d['launcher'];
  return {
    money: isCount(d['money']) ? d['money'] : base.money,
    record: isCount(d['record']) ? d['record'] : base.record,
    runs: isCount(d['runs']) ? Math.floor(d['runs']) : base.runs,
    bumps: isCount(d['bumps']) ? Math.floor(d['bumps']) : base.bumps,
    launcher: (LAUNCHER_IDS as readonly unknown[]).includes(l) ? (l as LauncherId) : base.launcher,
    finished: d['finished'] === true,
    levels,
  };
}
