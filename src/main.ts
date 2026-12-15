import { LAUNCHERS, UPGRADES, launcher, tunedFor, type LauncherId, type UpgradeId } from './core/catalog';
import { clamp } from './core/math';
import { aimAngleTowards } from './core/aim';
import { applyRun, buy, freshProgress, isOwned, priceOf, takeLauncher, type Progress } from './core/progress';
import { createRng } from './core/rng';
import { createRun, stepRun, type Run, type RunEvent, type RunInput } from './core/run';
import { DEFAULT_TUNING, type Tuning } from './core/tuning';
import type { ObjectKind } from './core/world';
import { fullscreenState, toggleFullscreen } from './engine/fullscreen';
import { Input, type InputFrame, type Point } from './engine/input';
import { FixedStepper, startLoop } from './engine/loop';
import { playWhenReady, setMuted, sounds, unlockAudio } from './engine/audio';
import { loadMuted, loadProgress, saveMuted, saveProgress } from './engine/storage';
import { createCamera, followCamera, worldToScreen, type Camera } from './render/camera';
import { createFx, drawFrame, stepFx, type Fx } from './render/draw';
import { launcherAt } from './render/launchers';
import { FULLSCREEN_BUTTON, MARKET_BUTTON, PLAY_BUTTON, SOUND_BUTTON, upgradeAt } from './render/market';
import { PIGEON_CENTER } from './render/pigeon';
import { contains, createScreen, W } from './render/screen';

const STEP = 1 / 60;
/** Seconds the end card stays before a press can start the next run. */
const END_CARD_LOCK = 0.6;
/** Seconds within which the next coin sounds one note higher. */
const COIN_STREAK_TIME = 0.7;
/** Degrees per second the arrow keys turn the aim. */
const KEY_AIM_SPEED = 60;
const OBJECT_WORDS: Record<ObjectKind, string> = {
  trampoline: 'BOING !',
  spring: 'TCHOÏNG !',
  fan: 'WHOOOSH !',
  mud: 'BEURK !',
  hay: 'PFFFT !',
};
const OUCH = ['AÏE !', 'OUILLE !', 'MON DOS !', 'OUCH !', 'MAMAN !', 'PAS LA TÊTE !', 'MES PLUMES !'];

const params = new URLSearchParams(location.search);
const tuning: Tuning = DEFAULT_TUNING;
const fxRng = createRng(Date.now());
const newSeed = (): number => fxRng.int(0, 2 ** 31 - 1);

interface Game {
  progress: Progress;
  run: Run;
  cam: Camera;
  fx: Fx;
  time: number;
  endT: number;
  /**
   * false until the finger and Space have been released once in this run, so that the touch which
   * started the run does not also start aiming.
   */
  armed: boolean;
  /** The gadget market is open, between two runs. */
  market: boolean;
  /** The title screen is shown, once when the game opens. */
  title: boolean;
  muted: boolean;
  /** Coins picked up in a row, and when the last one was. */
  coinStreak: number;
  coinAt: number;
}

const game: Game = (() => {
  const progress = params.get('fresh') === '1' ? freshProgress() : loadProgress();
  return { progress, run: createRun(progress, tuning, newSeed()), cam: createCamera(), fx: createFx(), time: 0, endT: 0, armed: false, market: false, title: true, muted: loadMuted(), coinStreak: 0, coinAt: -9 };
})();

setMuted(game.muted);

/** The pigeon coos, never quite the same, at the start of each run. */
function warble(): void {
  playWhenReady(() => sounds.warble(fxRng.range(0.88, 1.12)));
}

function newRun(): void {
  warble();
  game.run = createRun(game.progress, tuning, newSeed());
  game.cam = createCamera();
  game.fx = createFx();
  game.endT = 0;
  game.armed = false;
  game.market = false;
}

function toRunInput(f: InputFrame, run: Run): RunInput {
  if (run.phase === 'fly') {
    // In flight: tap on the right half fires confetti, hold on the left half glides.
    const tapRight = f.taps.some((t) => t.x >= W / 2);
    const holdLeft = f.pointerHeld !== null && f.pointerHeld.x < W / 2;
    return {
      hold: false,
      aimAngle: null,
      fire: f.keys.has('Space') || f.keys.has('Enter') || tapRight,
      glide: holdLeft || f.held.has('ArrowUp') || f.held.has('KeyG'),
    };
  }
  // Aiming: the finger points the arrow, holding runs the gauge, lifting it launches.
  // On a computer: hold Space, turn with the up and down arrows, let go of Space.
  const down = f.pointerHeld !== null || f.held.has('Space');
  if (!down) game.armed = true;
  let aimAngle: number | null = null;
  if (f.pointerHeld) {
    const [sx, sy] = worldToScreen(game.cam, run.body.x, run.body.y);
    aimAngle = aimAngleTowards(sx, sy - PIGEON_CENTER, f.pointerHeld.x, f.pointerHeld.y, run.angle);
  } else if (f.held.has('ArrowUp') || f.held.has('ArrowDown')) {
    aimAngle = run.angle + (f.held.has('ArrowUp') ? 1 : -1) * KEY_AIM_SPEED * STEP;
  }
  return { hold: game.armed && down, aimAngle: game.armed ? aimAngle : null, fire: false, glide: false };
}

function onEvent(e: RunEvent): void {
  const fx = game.fx;
  switch (e.type) {
    case 'launch':
      fx.hitT = 0;
      fx.bubble = { text: 'WAAAAH !', t: 1.1 };
      sounds.hit(e.launcher);
      sounds.squawk(1.2);
      if (e.perfect) {
        fx.banner = { text: 'PARFAIT !', t: 1.2 };
        sounds.perfect();
      }
      break;
    case 'bounce':
      fx.squashT = 0;
      fx.squashAmp = clamp(e.speed / 28, 0.25, 1);
      sounds.thud(fx.squashAmp);
      if (e.hard) {
        sounds.squawk(fxRng.range(0.8, 1.2));
        fx.dizzy = 1.4;
        fx.bubble = { text: fxRng.pick(OUCH), t: 1.1 };
      }
      break;
    case 'object':
      sounds.meet(e.kind);
      fx.bubble = { text: OBJECT_WORDS[e.kind], t: 0.9 };
      if (e.kind !== 'fan') {
        fx.squashT = 0;
        fx.squashAmp = 0.5;
      }
      break;
    case 'charge':
      sounds.confetti();
      fx.chargeT = 0;
      fx.bubble = { text: 'YOUHOU !', t: 0.7 };
      break;
    case 'finish':
      sounds.fanfare();
      fx.banner = { text: 'LA FÊTE FORAINE !', t: 2.5 };
      break;
    case 'end':
      if (e.result.isRecord) sounds.record();
      else sounds.coo();
      fx.dizzy = 99;
      game.progress = applyRun(game.progress, e.result);
      saveProgress(game.progress);
      break;
    case 'aim-start':
      fx.peek = null; // aiming goes on with the launcher in hand
      break;
    case 'aim-cancel':
    case 'swing':
      break;
    case 'charge-empty':
      sounds.nope();
      break;
  }
}

function showMissing(price: number): void {
  sounds.nope();
  game.fx.banner = { text: `Il te manque ${price - game.progress.money} $`, t: 1.2 };
}

function buyUpgrade(id: UpgradeId): void {
  const out = buy(game.progress, id, tuning);
  if (out.ok) {
    sounds.cash();
    game.progress = out.progress;
    saveProgress(out.progress);
  } else if (out.reason === 'too-poor') {
    showMissing(priceOf(game.progress, id, tuning));
  }
}

function stepMarket(f: InputFrame): void {
  for (const p of f.taps) {
    const id = upgradeAt(p);
    if (id) buyUpgrade(id);
  }
  for (const [i, u] of UPGRADES.entries()) if (f.keys.has(`Digit${i + 1}`)) buyUpgrade(u.id);
  // A new run, so that the gadgets just bought are loaded.
  if (f.taps.some((p) => contains(PLAY_BUTTON, p)) || f.keys.has('Escape') || f.keys.has('KeyM')) newRun();
}

/**
 * Takes the launcher and starts over with it. One not owned yet is first shown with its trait and
 * price: choosing it again while it is shown buys it.
 */
function chooseLauncher(id: LauncherId): void {
  const price = launcher(id).price(tuning);
  if (!isOwned(game.progress, id) && game.progress.money >= price && game.fx.peek?.id !== id) {
    game.fx.peek = { id, t: 5 };
    game.armed = false; // this touch must not start aiming
    return;
  }
  const next = takeLauncher(game.progress, id, tuning);
  if (next) {
    if (next.money < game.progress.money) sounds.cash();
    game.progress = next;
    saveProgress(next);
    newRun();
  } else {
    showMissing(price);
    game.fx.peek = { id, t: 3 };
    game.armed = false; // this touch must not start aiming
  }
}

const onFullscreenButton = (p: Point): boolean => fullscreenState() !== null && contains(FULLSCREEN_BUTTON, p);

function toggleSound(): void {
  game.muted = !game.muted;
  setMuted(game.muted);
  saveMuted(game.muted);
  sounds.cash(); // heard only when the sound comes back
}

function step(dt: number, frame: InputFrame): void {
  game.time += dt;
  const run = game.run;
  let f = frame;

  // Not while aiming: a second finger there would disturb the shot.
  if (!run.holding) {
    const taps = f.taps.filter((p) => !contains(SOUND_BUTTON, p));
    const tapped = taps.length < f.taps.length;
    if (tapped || f.keys.has('KeyS')) toggleSound();
    if (tapped) {
      f = { ...f, taps };
      game.armed = false; // this touch must not start aiming
    }
  }

  if (game.title) {
    if (f.taps.some((p) => !onFullscreenButton(p)) || f.keys.has('Space') || f.keys.has('Enter')) {
      game.title = false;
      warble();
    }
    return;
  }
  if (game.market) {
    stepMarket(f);
    stepFx(game.fx, dt);
    return;
  }
  const between = run.phase === 'end' || (run.phase === 'aim' && !run.holding);
  if (between && (f.keys.has('KeyM') || f.taps.some((p) => contains(MARKET_BUTTON, p)))) {
    game.market = true;
    return;
  }

  if (run.phase === 'aim' && !run.holding) {
    const tapped = f.taps.map(launcherAt).find((id) => id !== null);
    const id = tapped ?? LAUNCHERS.find((_, i) => f.keys.has(`Digit${i + 1}`))?.id;
    if (id) {
      chooseLauncher(id);
      return;
    }
  }

  if (run.phase === 'end') {
    game.endT += dt;
    if (game.endT >= END_CARD_LOCK && (f.taps.length > 0 || f.keys.has('Space') || f.keys.has('Enter'))) newRun();
    stepFx(game.fx, dt);
    return;
  }

  const coins = run.coins;
  for (const e of stepRun(run, dt, toRunInput(f, run), game.progress, tuning)) onEvent(e);
  if (run.coins > coins) {
    game.coinStreak = game.time - game.coinAt < COIN_STREAK_TIME ? game.coinStreak + 1 : 0;
    game.coinAt = game.time;
    sounds.coin(game.coinStreak);
  }
  if (run.phase !== 'aim' && run.phase !== 'swing') followCamera(game.cam, run.body, dt);
  stepFx(game.fx, dt);
}

const canvas = document.getElementById('game');
if (!(canvas instanceof HTMLCanvasElement)) throw new Error('missing #game canvas');
const screen = createScreen(canvas);
const input = new Input(canvas, screen.toLogical);
// A touch only counts as a press when it is lifted, a click or a key when it goes down.
for (const type of ['pointerdown', 'pointerup', 'keydown']) window.addEventListener(type, unlockAudio);

// Not read from the input frames: a browser only goes full screen from inside the event itself.
canvas.addEventListener('click', (e) => {
  if (game.title && onFullscreenButton(screen.toLogical(e.clientX, e.clientY))) void toggleFullscreen();
});
window.addEventListener('keydown', (e) => {
  if (e.code === 'KeyF' && !e.repeat) void toggleFullscreen();
});

// Each step takes the presses made since the previous step: on a fast screen, a frame with no
// step keeps them for the next one, and none is read twice.
startLoop(
  new FixedStepper(STEP),
  (dt) => step(dt, input.take()),
  () => {
    screen.begin();
    drawFrame(screen.ctx, { ...game, tuning: tunedFor(game.run.launcher, tuning), fullscreen: fullscreenState() });
  },
);

if (import.meta.env.DEV) {
  (window as unknown as { game: Game }).game = game;
}
