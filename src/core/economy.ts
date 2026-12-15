import type { Progress } from './progress';
import type { Tuning } from './tuning';

export interface RunTally {
  readonly distance: number;
  readonly coins: number;
  readonly crossedFinish: boolean;
  readonly hardLandings: number;
}

export interface RunResult {
  readonly distance: number;
  readonly distancePay: number;
  readonly coinPay: number;
  readonly recordPay: number;
  readonly total: number;
  readonly isRecord: boolean;
  readonly crossedFinish: boolean;
  readonly firstFinish: boolean;
  readonly hardLandings: number;
}

/** Every run pays: distance, coins, and a bonus for the metres beyond the old record. */
export function settleRun(before: Progress, tally: RunTally, t: Tuning): RunResult {
  const distance = Math.max(0, Math.floor(tally.distance));
  const old = before.record;
  // The very first run sets the record but earns no record bonus.
  const isRecord = distance > old && before.runs > 0;
  const distancePay = Math.floor(distance * t.moneyPerMeter);
  const coinPay = tally.coins * t.coinValue;
  const recordPay = isRecord ? Math.floor((distance - old) * t.recordBonus) : 0;
  return {
    distance,
    distancePay,
    coinPay,
    recordPay,
    total: distancePay + coinPay + recordPay,
    isRecord,
    crossedFinish: tally.crossedFinish,
    firstFinish: tally.crossedFinish && !before.finished,
    hardLandings: tally.hardLandings,
  };
}
