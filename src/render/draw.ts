import { LAUNCHERS, UPGRADES, launcher, type LauncherId } from '../core/catalog';
import { clamp } from '../core/math';
import { isOwned, priceOf, type Progress } from '../core/progress';
import { gaugeNow, type Run } from '../core/run';
import type { Tuning } from '../core/tuning';
import { COIN_FLY_TIME, OBJECT_SIZE } from '../core/world';
import { GROUNDS, backdropTiles } from './backdrop';
import { GROUND_Y, REST_SCALE, visibleRange, worldToScreen, type Camera } from './camera';
import { loaded } from './images';
import { LAUNCHER_SCALE, STANCES, hasHit, launcherCell, pigeonOffset } from './launchers';
import { FULLSCREEN_BUTTON, MARKET_BUTTON, PLAY_BUTTON, SOUND_BUTTON, upgradeCard } from './market';
import { C, mix } from './palette';
import { PIGEON_CENTER, PIGEON_SCALE, POSES, headOf, pigeonPose } from './pigeon';
import { H, W, type Rect } from './screen';

/** Short-lived presentation state driven by run events: squash, speech bubble, banner. */
export interface Fx {
  /** Seconds since the launch. */
  hitT: number;
  /** Seconds since the last confetti shot. */
  chargeT: number;
  squashT: number;
  squashAmp: number;
  dizzy: number;
  bubble: { text: string; t: number } | null;
  banner: { text: string; t: number } | null;
  /** A launcher whose trait is shown for a while, though it is not the one in hand. */
  peek: { id: LauncherId; t: number } | null;
}

export const createFx = (): Fx => ({ hitT: 9, chargeT: 9, squashT: 9, squashAmp: 0, dizzy: 0, bubble: null, banner: null, peek: null });

export function stepFx(fx: Fx, dt: number): void {
  fx.hitT += dt;
  fx.chargeT += dt;
  fx.squashT += dt;
  fx.dizzy = Math.max(0, fx.dizzy - dt);
  if (fx.bubble && (fx.bubble.t -= dt) <= 0) fx.bubble = null;
  if (fx.banner && (fx.banner.t -= dt) <= 0) fx.banner = null;
  if (fx.peek && (fx.peek.t -= dt) <= 0) fx.peek = null;
}

export interface View {
  readonly run: Run;
  readonly progress: Progress;
  readonly tuning: Tuning;
  readonly cam: Camera;
  readonly fx: Fx;
  readonly time: number;
  /** The gadget market is open. */
  readonly market: boolean;
  readonly title: boolean;
  readonly muted: boolean;
  /** null where full screen does not exist. */
  readonly fullscreen: boolean | null;
}

const FONT = '"Trebuchet MS", "Arial Rounded MT Bold", Verdana, sans-serif';

export function drawFrame(ctx: CanvasRenderingContext2D, v: View): void {
  if (v.title) {
    drawTitle(ctx, v);
    if (v.fullscreen !== null) drawFullscreenButton(ctx, v.fullscreen);
    drawSoundButton(ctx, v.muted);
    return;
  }
  drawWorld(ctx, v);
  drawObjects(ctx, v);
  drawLauncher(ctx, v);
  drawCoins(ctx, v);
  drawPigeon(ctx, v);
  if (v.market) {
    drawMarket(ctx, v);
  } else {
    drawHud(ctx, v);
    drawPhase(ctx, v);
  }
  drawSoundButton(ctx, v.muted);
  if (v.fx.banner) text(ctx, v.fx.banner.text, W / 2, v.run.phase === 'aim' && !v.market ? 262 : 200, 64, C.mustard, C.ink);
}

/** The pigeon flies along over the scenery, under the name of the game. */
function drawTitle(ctx: CanvasRenderingContext2D, v: View): void {
  drawWorld(ctx, { ...v, cam: { x: v.time * 14, scale: REST_SCALE } });

  const swing = v.time * 1.8;
  const pose = Math.cos(swing) > 0 ? 'vol-monte' : 'vol-descend';
  const img = loaded(`pigeon-${pose}`);
  if (img) {
    ctx.save();
    ctx.translate(W / 2, 474 - Math.sin(swing) * 18);
    ctx.scale(0.8, 0.8);
    ctx.rotate(-Math.cos(swing) * 0.22 - POSES[pose].tilt! * 0.5);
    ctx.drawImage(img, -POSES[pose].x, -POSES[pose].y);
    ctx.restore();
  }

  const logo = loaded('ui-logo');
  if (logo) {
    const w = 620 * (1 + Math.sin(v.time * 3) * 0.015);
    const h = (w * logo.naturalHeight) / logo.naturalWidth;
    ctx.drawImage(logo, (W - w) / 2, 164 - h / 2, w, h);
  }

  if (v.progress.record > 0) text(ctx, `Record : ${Math.floor(v.progress.record)} m`, 250, 654, 28, C.white, C.ink);
  button(ctx, PLAY_BUTTON, 'Jouer', 34, 'ui-bouton-rouge');
}

function drawSoundButton(ctx: CanvasRenderingContext2D, muted: boolean): void {
  const { x, y, w, h } = SOUND_BUTTON;
  button(ctx, SOUND_BUTTON, '', 1, muted ? 'ui-bouton-gris' : 'ui-bouton');
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.scale(0.8, 0.8);
  ctx.lineWidth = 4;
  ctx.strokeStyle = C.bark;
  // the loudspeaker
  ctx.beginPath();
  for (const [px, py] of [[-18, -6], [-10, -6], [0, -15], [0, 15], [-10, 6], [-18, 6]] as const) ctx.lineTo(px, py);
  ctx.closePath();
  ctx.fillStyle = C.white;
  ctx.fill();
  ctx.stroke();
  ctx.lineCap = 'round';
  if (muted) {
    line(ctx, 7, -7, 19, 7);
    line(ctx, 19, -7, 7, 7);
  } else {
    for (const r of [8, 16]) {
      ctx.beginPath();
      ctx.arc(2, 0, r, -0.8, 0.8);
      ctx.stroke();
    }
  }
  ctx.restore();
}

/** Four corners, pointing outwards to go full screen and inwards to leave it. */
function drawFullscreenButton(ctx: CanvasRenderingContext2D, on: boolean): void {
  const { x, y, w, h } = FULLSCREEN_BUTTON;
  button(ctx, FULLSCREEN_BUTTON, '', 1, 'ui-bouton');
  const tip = on ? 5 : 13; // the corner itself
  const end = on ? 13 : 5; // the ends of its two arms
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const [color, width] of [[C.bark, 9], [C.white, 4]] as const) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    for (const sx of [-1, 1]) {
      for (const sy of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(sx * end, sy * tip);
        ctx.lineTo(sx * tip, sy * tip);
        ctx.lineTo(sx * tip, sy * end);
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}

function drawPhase(ctx: CanvasRenderingContext2D, v: View): void {
  if (v.run.phase === 'aim' || v.run.phase === 'swing') drawAim(ctx, v);
  if (v.run.phase === 'aim') drawLauncherChoice(ctx, v);
  if (v.run.phase === 'end') drawEndCard(ctx, v);
  if (v.run.phase === 'aim' || v.run.phase === 'end') button(ctx, MARKET_BUTTON, 'Gadgets', 25, 'ui-bouton');
}

// ---- World ---------------------------------------------------------------------------------

function drawWorld(ctx: CanvasRenderingContext2D, v: View): void {
  const { cam, run, tuning } = v;
  ctx.fillStyle = C.sky;
  ctx.fillRect(0, 0, W, H);
  const img = loaded(`decor-${run.launcher}`);
  if (img) {
    const w = (img.naturalWidth * GROUND_Y) / img.naturalHeight;
    // Not scaled by the zoom: far from the start, zooming would make the backdrop slide wildly.
    for (const t of backdropTiles(cam.x * REST_SCALE, w, W)) {
      ctx.save();
      ctx.translate(t.mirrored ? t.x + w : t.x, 0);
      if (t.mirrored) ctx.scale(-1, 1);
      ctx.drawImage(img, 0, 0, w + 1, GROUND_Y); // 1 px over the next copy, against hairline gaps
      ctx.restore();
    }
  }

  const ground = ctx.createLinearGradient(0, GROUND_Y, 0, H);
  ground.addColorStop(0, GROUNDS[run.launcher]);
  ground.addColorStop(1, mix(GROUNDS[run.launcher], C.ink, 0.35));
  ctx.fillStyle = ground;
  ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y);

  // evening falls with the distance
  const dusk = clamp(run.body.x / tuning.finishDistance, 0, 1);
  if (dusk > 0) {
    ctx.save();
    ctx.globalAlpha = dusk;
    // An orange veil over the blue sky, which multiplying alone would turn grey.
    const glow = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    glow.addColorStop(0, C.duskTop);
    glow.addColorStop(1, C.duskLow);
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, GROUND_Y);
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = C.duskShade;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  drawFinish(ctx, v);

  // record flag, behind the signs so that they stay readable
  if (v.progress.record > 0) {
    const [fx, fy] = worldToScreen(cam, v.progress.record, 0);
    if (fx > -170 && fx < W + 40) flag(ctx, fx, fy, cam.scale / REST_SCALE, `${Math.floor(v.progress.record)} m`, v.time);
  }

  // distance signs every 100 m
  const [from, to] = visibleRange(cam, 20);
  for (let m = Math.max(100, Math.ceil(from / 100) * 100); m <= to; m += 100) {
    if (m === tuning.finishDistance) continue; // the funfair gate stands there
    const [sx, sy] = worldToScreen(cam, m, 0);
    sign(ctx, sx, sy, cam.scale / REST_SCALE, `${m} m`);
  }
}

function drawObjects(ctx: CanvasRenderingContext2D, v: View): void {
  const [from, to] = visibleRange(v.cam, 10);
  for (const o of v.run.world.objects) {
    if (o.x < from || o.x > to) continue;
    const img = loaded(`objet-${o.kind}`);
    if (!img) continue;
    const [x, y] = worldToScreen(v.cam, o.x, 0);
    const s = (OBJECT_SIZE[o.kind].w * v.cam.scale) / img.naturalWidth;
    const h = img.naturalHeight * s;
    // Squashed by the pigeon, then springs back. The puddle lies flat across the ground line.
    const wobble = o.usedT !== null && o.kind !== 'mud' ? Math.exp(-o.usedT * 6) * Math.cos(o.usedT * 25) * 0.35 : 0;
    const sink = o.kind === 'mud' ? h * 0.5 : 0.5 * v.cam.scale;
    ctx.drawImage(img, x - (img.naturalWidth * s) / 2, y + sink - h * (1 - wobble), img.naturalWidth * s, h * (1 - wobble));
  }
}

function drawCoins(ctx: CanvasRenderingContext2D, v: View): void {
  const img = loaded('objet-piece');
  if (!img) return;
  const { cam, run, tuning } = v;
  const [from, to] = visibleRange(cam, 10);
  const size = Math.max(18, 3.4 * cam.scale);
  for (const c of run.world.coins) {
    if (c.x < from || c.x > to) continue;
    // Once picked up, it flies to the pigeon.
    const k = c.gotT === null ? 0 : Math.min(1, c.gotT / COIN_FLY_TIME);
    const [x, y] = worldToScreen(
      cam,
      c.x + (run.body.x - c.x) * k,
      c.y + (run.body.y + tuning.pigeonCenter - c.y) * k,
    );
    const d = size * (1 - k * 0.6);
    const w = (d * img.naturalWidth) / img.naturalHeight;
    ctx.drawImage(img, x - w / 2, y - d / 2 + Math.sin(v.time * 4 + c.x) * 3, w, d);
  }
}

/** The funfair gate: its arch stands on the finish line. */
function drawFinish(ctx: CanvasRenderingContext2D, v: View): void {
  const img = loaded('arrivee');
  if (!img) return;
  const [x, y] = worldToScreen(v.cam, v.tuning.finishDistance, 0);
  const s = (v.cam.scale / REST_SCALE) * 0.63;
  if (x - img.naturalWidth * s > W || x + img.naturalWidth * s < 0) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  // 1092 is the middle of the arch in the image, 414 px up the middle of its banner.
  ctx.drawImage(img, -1092, -img.naturalHeight);
  text(ctx, 'ARRIVÉE', 0, -414, 64, C.cherry, C.ink);
  ctx.restore();
}

function sign(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number, label: string): void {
  const img = loaded('panneau');
  if (!img) return;
  const w = img.naturalWidth / 2;
  const h = img.naturalHeight / 2;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.drawImage(img, -w / 2, -h, w, h);
  text(ctx, label, 0, -h * 0.61, 24, C.white, C.ink);
  ctx.restore();
}

/** The record flag. All positions are pixels of design/art/brut/drapeau.png. */
function flag(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number, label: string, time: number): void {
  const img = loaded('ui-drapeau');
  if (!img) return;
  const box = { x: 109, y: 15, w: 1043, h: 1211 };
  const clothX = 303; // the cloth is right of this,
  const clothBottom = 640; // and above this
  const px = img.naturalWidth / box.w; // image pixels per original pixel
  const part = (sx: number, sy: number, w: number, h: number, dy = 0): void =>
    ctx.drawImage(img, (sx - box.x) * px, (sy - box.y) * px, w * px, h * px, sx, sy + dy, w, h);
  const wave = (cx: number): number => Math.sin(time * 5 - cx / 130) * 42 * ((cx - clothX) / 850);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(0.18 * scale, 0.18 * scale);
  ctx.translate(-242, -1200); // the foot of the pole
  part(box.x, box.y, clothX - box.x, box.h);
  part(clothX, clothBottom, box.x + box.w - clothX, box.y + box.h - clothBottom);
  // The cloth ripples: thin upright strips, each a little higher or lower, overlapping to hide the joints.
  const strip = 11;
  for (let cx = clothX; cx < box.x + box.w; cx += strip) {
    const w = Math.min(strip + 4, box.x + box.w - cx);
    part(cx, box.y, w, clothBottom - box.y, wave(cx));
  }
  text(ctx, 'RECORD', 600, 318 + wave(600), 100, C.gold, C.bark);
  text(ctx, label, 600, 440 + wave(600), 112, C.white, C.bark);
  ctx.restore();
}

function drawLauncher(ctx: CanvasRenderingContext2D, v: View): void {
  const { run, cam, tuning } = v;
  const [x, y] = worldToScreen(cam, 0, 0);
  if (x < -600) return;
  const hit = hasHit(run);
  const img = loaded(`lanceur-${run.launcher}-${hit ? 'coup' : 'pret'}`);
  if (!img) return;
  const stance = STANCES[run.launcher];
  const s = cam.scale / REST_SCALE;
  ctx.save();
  ctx.translate(x + stance.at * s, y);
  // leans back as the gauge fills; the catapult stays on its wheels
  if (!hit && run.launcher !== 'catapult') ctx.rotate(-0.08 * gaugeNow(run, tuning));
  ctx.scale(s * LAUNCHER_SCALE, s * LAUNCHER_SCALE);
  ctx.drawImage(img, hit ? -stance.hit : -stance.ready, -img.naturalHeight);
  ctx.restore();
}

// ---- Pigeon ----------------------------------------------------------------------------------

function drawPigeon(ctx: CanvasRenderingContext2D, v: View): void {
  const { run, cam, fx } = v;
  const b = run.body;
  const [bx, by] = worldToScreen(cam, b.x, b.y);
  const k = clamp(cam.scale / 12, 0.45, 1);
  const off = pigeonOffset(run);
  const x = bx + off.x * k;
  const y = by - off.y * k;
  const pose = pigeonPose(run, fx);
  const { x: ax, y: ay, tilt } = POSES[pose];

  // squash on landing, stretch along the speed in flight
  const wobble = fx.squashT < 0.5 ? Math.exp(-fx.squashT * 8) * Math.cos(fx.squashT * 30) * fx.squashAmp : 0;
  const stretch = tilt !== null ? clamp(Math.hypot(b.vx, b.vy) / 160, 0, 0.15) : 0;
  const sx = 1 + wobble * 0.3 + stretch;
  const sy = 1 - wobble * 0.3 - stretch * 0.5;
  const angle = tilt !== null ? Math.atan2(-b.vy, b.vx) * 0.7 - tilt : 0;

  ctx.save();
  // shadow on the ground
  const [, gy] = worldToScreen(cam, b.x, 0);
  ctx.fillStyle = C.shadow;
  ctx.beginPath();
  ctx.ellipse(x, gy, 44 * k, 8 * k, 0, 0, Math.PI * 2);
  ctx.fill();

  const img = loaded(`pigeon-${pose}`);
  if (img) {
    // Upright drawings squash from the feet up, the others around the centre.
    const pivot = tilt !== null ? 0 : PIGEON_CENTER;
    ctx.translate(x, y - (PIGEON_CENTER - pivot) * k);
    ctx.rotate(angle);
    ctx.scale(k * sx, k * sy);
    ctx.translate(0, -pivot);
    ctx.scale(PIGEON_SCALE, PIGEON_SCALE);
    ctx.drawImage(img, -ax, -ay);
  }
  ctx.restore();

  // dizzy stars, drawn upright
  const head = headOf(pose);
  if (fx.dizzy > 0) {
    for (let i = 0; i < 3; i++) {
      const a = v.time * 6 + (i * Math.PI * 2) / 3;
      star(ctx, x + Math.cos(a) * 40 * k + head.x * k, y - head.y * k + Math.sin(a) * 8 * k, 7 * k, C.mustard);
    }
  }
  if (fx.bubble) bubble(ctx, x + 60 * k, y - (head.y + 47) * k, fx.bubble.text);
}

// ---- HUD and cards ------------------------------------------------------------------------

function drawHud(ctx: CanvasRenderingContext2D, v: View): void {
  const dist = Math.floor(Math.max(0, v.run.body.x));
  text(ctx, `${dist} m`, W / 2, 50, 48, C.white, C.ink);
  text(ctx, `Record : ${Math.floor(v.progress.record)} m`, W / 2, 92, 20, C.white, C.ink);
  text(ctx, `${v.progress.money} $`, W - 30, 44, 30, C.mustard, C.ink, 'right');
  if (v.run.phase !== 'fly') return;
  const coin = loaded('objet-piece');
  if (coin) ctx.drawImage(coin, W / 2 - 36, 112, 27, 32);
  text(ctx, `${v.run.coins}`, W / 2 + 2, 129, 24, C.mustard, C.ink, 'left');
  if (v.progress.levels.glider > 0) {
    text(ctx, `Planeur : ${v.run.glideFuel.toFixed(1)} s`, 30, 44, 22, C.white, C.ink, 'left');
    text(ctx, 'maintiens à gauche', 30, 72, 16, C.white, C.ink, 'left');
  }
  if (v.progress.levels.gun > 0) {
    text(ctx, `Confettis : ${v.run.charges}`, W - 30, 88, 22, C.white, C.ink, 'right');
    text(ctx, 'touche à droite', W - 30, 116, 16, C.white, C.ink, 'right');
  }
}

function drawAim(ctx: CanvasRenderingContext2D, v: View): void {
  const { run, tuning, cam } = v;
  const q = run.phase === 'aim' ? gaugeNow(run, tuning) : run.power;
  const [sx, sy] = worldToScreen(cam, run.body.x, run.body.y);
  drawArrow(ctx, sx, sy - PIGEON_CENTER, run.angle, q, tuning.sweetSpot, v.time);
  drawStriker(ctx, q, tuning.sweetSpot, v.time);

  // the launcher in hand, or the one that was just touched without owning it
  const shown = launcher(v.fx.peek?.id ?? run.launcher);
  const hint = run.holding
    ? 'Vise avec ton doigt, relâche pour frapper !'
    : toConfirm(v) === shown.id
      ? `Touche encore pour acheter (${shown.price(tuning)} $)`
      : 'Pose ton doigt et vise !';
  text(ctx, hint, W / 2, 160, 28, C.white, C.ink);
  text(ctx, `${shown.name} : ${shown.trait}`, W / 2, 198, 22, C.gold, C.bark);
}

/**
 * The aim arrow fills up with the power; its head lights up for a PARFAIT.
 * Its positions are pixels of design/art/brut/fleche.png.
 */
function drawArrow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  q: number,
  sweetSpot: number,
  time: number,
): void {
  const full = loaded('ui-fleche');
  const empty = loaded('ui-fleche-vide');
  if (!full || !empty) return;
  const box = { x: 82, y: 10, w: 1975, h: 708 };
  const neck = 1440;
  const perfect = q >= sweetSpot;
  const tail = 66;
  const k = 0.115 * (1 + 0.12 * q);
  const tip = tail + box.w * k;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate((-angle * Math.PI) / 180);
  if (perfect) ctx.translate(Math.sin(time * 60) * 2, 0);
  ctx.save();
  ctx.translate(tail, 0);
  ctx.scale(k, k);
  ctx.translate(-box.x, -364); // the axis of the arrow
  ctx.drawImage(empty, box.x, box.y, box.w, box.h);
  ctx.beginPath();
  ctx.rect(box.x, box.y, perfect ? box.w : (neck - box.x) * (q / sweetSpot), box.h);
  ctx.clip();
  ctx.drawImage(full, box.x, box.y, box.w, box.h);
  ctx.restore();
  if (perfect) {
    star(ctx, tip - 50, -60, 11, C.gold);
    star(ctx, tip + 10, -28, 8, C.white);
    star(ctx, tip - 46, 60, 9, C.gold);
  }
  ctx.restore();

  const a = (angle * Math.PI) / 180;
  text(ctx, `${Math.round(angle)}°`, x + Math.cos(a) * (tip + 34), y - Math.sin(a) * (tip + 34), 24, C.white, C.bark);
}

/**
 * The power gauge: a funfair high striker, whose bell rings for a PARFAIT.
 * Its positions are pixels of design/art/brut/force.png.
 */
function drawStriker(ctx: CanvasRenderingContext2D, q: number, sweetSpot: number, time: number): void {
  const img = loaded('ui-force');
  if (!img) return;
  const box = { x: 65, y: 9, w: 594, h: 2143 };
  const slot = { x: 321, y: 420, w: 81, h: 1491 };
  const headBottom = 385;
  const middle = 362;
  const px = img.naturalWidth / box.w;
  const perfect = q >= sweetSpot;
  ctx.save();
  ctx.translate(10, 96);
  ctx.scale(0.21, 0.21);
  ctx.translate(-box.x, -box.y);
  ctx.drawImage(img, 0, (headBottom - 20 - box.y) * px, img.naturalWidth, img.naturalHeight - (headBottom - 20 - box.y) * px,
    box.x, headBottom - 20, box.w, box.h - (headBottom - 20 - box.y));
  ctx.save();
  if (perfect) {
    ctx.translate(middle, headBottom);
    ctx.rotate(Math.sin(time * 45) * 0.07);
    ctx.translate(-middle, -headBottom);
  }
  ctx.drawImage(img, 0, 0, img.naturalWidth, (headBottom - box.y) * px, box.x, box.y, box.w, headBottom - box.y);
  ctx.restore();

  // the slot, filled from the bottom; its golden top is the PARFAIT zone
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(slot.x, slot.y, slot.w, slot.h, [40, 40, 0, 0]);
  ctx.clip();
  ctx.fillStyle = mix(C.bark, C.gold, 0.55);
  ctx.fillRect(slot.x, slot.y, slot.w, slot.h * (1 - sweetSpot));
  const paint = ctx.createLinearGradient(0, slot.y + slot.h, 0, slot.y);
  paint.addColorStop(0, C.leaf);
  paint.addColorStop(0.45, C.gold);
  paint.addColorStop(0.85, C.cherry);
  ctx.fillStyle = perfect ? C.gold : paint;
  ctx.fillRect(slot.x, slot.y + slot.h * (1 - q), slot.w, slot.h * q);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
  ctx.fillRect(slot.x + 14, slot.y + slot.h * (1 - q), 16, slot.h * q);
  ctx.restore();

  text(ctx, 'FORCE', middle, 2010, 86, C.white, C.bark);
  ctx.restore();
}

/** The launcher that one more touch would buy. */
function toConfirm(v: View): LauncherId | null {
  const id = v.fx.peek?.id;
  return id && v.progress.money >= launcher(id).price(v.tuning) ? id : null;
}

function drawLauncherChoice(ctx: CanvasRenderingContext2D, v: View): void {
  for (const [i, l] of LAUNCHERS.entries()) {
    const c = launcherCell(i);
    const owned = isOwned(v.progress, l.id);
    const price = l.price(v.tuning);
    ctx.globalAlpha = owned || v.progress.money >= price ? 1 : 0.6;
    card(ctx, c);
    if (l.id === (toConfirm(v) ?? v.run.launcher)) {
      roundRect(ctx, c.x + 7, c.y + 7, c.w - 14, c.h - 14, 7);
      ctx.fillStyle = C.gold;
      ctx.fill();
    }
    const img = loaded(`lanceur-${l.id}-pret`);
    if (img) {
      const k = Math.min((c.w - 12) / img.naturalWidth, 52 / img.naturalHeight);
      const w = img.naturalWidth * k;
      const h = img.naturalHeight * k;
      ctx.drawImage(img, c.x + (c.w - w) / 2, c.y + 4 + 52 - h, w, h);
    }
    ctx.globalAlpha = 1;
    text(ctx, owned ? l.name : l.id === toConfirm(v) ? 'Acheter ?' : `${price} $`, c.x + c.w / 2, c.y + 68, 17, owned || l.id === toConfirm(v) ? C.white : C.mustard, C.ink);
  }
}

function drawEndCard(ctx: CanvasRenderingContext2D, v: View): void {
  const r = v.run.result;
  if (!r) return;
  const y = 130;
  const img = loaded('ui-panneau');
  if (img) ctx.drawImage(img, W / 2 - 310, y, 620, 400);
  text(ctx, `${r.distance} m`, W / 2, y + 118, 56, C.cherry, C.bark);
  if (r.isRecord) text(ctx, 'NOUVEAU RECORD !', W / 2, y + 168, 26, C.gold, C.bark);
  const lines = [`Distance : +${r.distancePay} $`, `Pièces : +${r.coinPay} $`, `Bonus record : +${r.recordPay} $`];
  lines.forEach((l, i) => text(ctx, l, W / 2, y + 208 + i * 30, 21, C.bark, null));
  text(ctx, `Total : +${r.total} $`, W / 2, y + 318, 32, C.gold, C.bark);
  if (v.time % 1.2 < 0.8) text(ctx, 'Touche ou Espace pour relancer', W / 2, H - 40, 22, C.white, C.ink);
}

function drawMarket(ctx: CanvasRenderingContext2D, v: View): void {
  const { progress, tuning } = v;
  ctx.fillStyle = C.veil;
  ctx.fillRect(0, 0, W, H);
  text(ctx, 'GADGETS', W / 2, 54, 48, C.white, C.ink);
  text(ctx, `${progress.money} $`, W - 30, 54, 34, C.mustard, C.ink, 'right');

  for (const [i, u] of UPGRADES.entries()) {
    const c = upgradeCard(i);
    const level = progress.levels[u.id];
    const maxed = level >= tuning.maxLevel;
    const price = priceOf(progress, u.id, tuning);
    card(ctx, c);
    text(ctx, u.name, c.x + c.w / 2, c.y + 36, 23, C.bark, null);
    const img = loaded(`icone-${u.id}`);
    if (img) ctx.drawImage(img, c.x + 24, c.y + 54, 104, 104);
    text(ctx, u.desc, c.x + 138, c.y + 86, 17, C.bark, null, 'left');
    // one pip per level
    for (let n = 0; n < tuning.maxLevel; n++) {
      roundRect(ctx, c.x + 138 + n * 22, c.y + 108, 17, 24, 4);
      ctx.fillStyle = n < level ? C.mustard : C.locked;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = C.bark;
      ctx.stroke();
    }
    const label = maxed ? 'Niveau max' : `${price} $`;
    const buyable = !maxed && progress.money >= price;
    button(ctx, { x: c.x + 60, y: c.y + 162, w: c.w - 120, h: 52 }, label, 23, buyable ? 'ui-bouton' : 'ui-bouton-gris');
  }
  button(ctx, PLAY_BUTTON, 'Jouer', 34, 'ui-bouton-rouge');
}

// ---- Small helpers -------------------------------------------------------------------------

function text(
  ctx: CanvasRenderingContext2D,
  s: string,
  x: number,
  y: number,
  size: number,
  color: string,
  outline: string | null,
  align: CanvasTextAlign = 'center',
): void {
  ctx.font = `bold ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  if (outline) {
    ctx.lineJoin = 'round';
    ctx.lineWidth = Math.max(3, size / 7);
    ctx.strokeStyle = outline;
    ctx.strokeText(s, x, y);
  }
  ctx.fillStyle = color;
  ctx.fillText(s, x, y);
}

function line(ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number): void {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

type ButtonImage = 'ui-bouton' | 'ui-bouton-rouge' | 'ui-bouton-gris';

function button(ctx: CanvasRenderingContext2D, r: Rect, label: string, size: number, image: ButtonImage): void {
  const img = loaded(image);
  if (img) {
    // The round ends keep their shape, only the middle is stretched.
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    const end = r.h / 2;
    ctx.drawImage(img, ih / 2, 0, iw - ih, ih, r.x + end - 0.5, r.y, r.w - 2 * end + 1, r.h);
    ctx.drawImage(img, 0, 0, ih / 2, ih, r.x, r.y, end, r.h);
    ctx.drawImage(img, iw - ih / 2, 0, ih / 2, ih, r.x + r.w - end, r.y, end, r.h);
  }
  text(ctx, label, r.x + r.w / 2, r.y + r.h / 2, size, C.white, C.bark);
}

function card(ctx: CanvasRenderingContext2D, r: Rect): void {
  const img = loaded('ui-carte');
  if (img) ctx.drawImage(img, r.x, r.y, r.w, r.h);
}

function star(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, color: string): void {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 === 0 ? r : r * 0.45;
    ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = C.ink;
  ctx.stroke();
}

function bubble(ctx: CanvasRenderingContext2D, x: number, y: number, s: string): void {
  ctx.font = `bold 22px ${FONT}`;
  const w = ctx.measureText(s).width + 28;
  roundRect(ctx, x - w / 2, y - 22, w, 44, 14);
  ctx.fillStyle = C.white;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = C.ink;
  ctx.stroke();
  text(ctx, s, x, y, 22, C.ink, null);
}
