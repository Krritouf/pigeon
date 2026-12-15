import { parseProgress, serializeProgress, type Progress } from '../core/progress';

// The game's former name: changing these keys would lose the players' progress.
const KEY = 'casse-cou:progress';
const MUTED_KEY = 'casse-cou:muted';

/** localStorage for now; on Android this is the spot to swap for Capacitor Preferences. */
export function loadProgress(): Progress {
  try {
    return parseProgress(localStorage.getItem(KEY));
  } catch {
    return parseProgress(null); // storage blocked (private mode)
  }
}

export function saveProgress(p: Progress): void {
  try {
    localStorage.setItem(KEY, serializeProgress(p));
  } catch {
    // storage full or blocked: the game goes on without saving
  }
}

export function clearProgress(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // nothing to clear
  }
}

export function loadMuted(): boolean {
  try {
    return localStorage.getItem(MUTED_KEY) === '1';
  } catch {
    return false;
  }
}

export function saveMuted(muted: boolean): void {
  try {
    localStorage.setItem(MUTED_KEY, muted ? '1' : '0');
  } catch {
    // storage blocked: the choice lasts until the page closes
  }
}
