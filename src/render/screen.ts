import type { Point } from '../engine/input';

/** The game is drawn on a fixed 1280×720 logical canvas, scaled to fit the window (letterboxed). */
export const W = 1280;
export const H = 720;

export interface Rect {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

export const contains = (r: Rect, p: Point): boolean =>
  p.x >= r.x && p.x < r.x + r.w && p.y >= r.y && p.y < r.y + r.h;

export interface Screen {
  readonly canvas: HTMLCanvasElement;
  readonly ctx: CanvasRenderingContext2D;
  /** Window coordinates to logical coordinates. */
  toLogical(clientX: number, clientY: number): Point;
  /** Sets the transform so that drawing uses logical coordinates. Call at the start of each frame. */
  begin(): void;
}

export function createScreen(canvas: HTMLCanvasElement): Screen {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D is not available');
  let scale = 1;
  let dpr = 1;

  const fit = (): void => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    scale = Math.min(window.innerWidth / W, window.innerHeight / H);
    const cssW = Math.floor(W * scale);
    const cssH = Math.floor(H * scale);
    canvas.style.width = `${cssW}px`;
    canvas.style.height = `${cssH}px`;
    canvas.width = Math.floor(cssW * dpr);
    canvas.height = Math.floor(cssH * dpr);
  };
  fit();
  window.addEventListener('resize', fit);

  return {
    canvas,
    ctx,
    toLogical(clientX, clientY) {
      const r = canvas.getBoundingClientRect();
      return { x: ((clientX - r.left) / r.width) * W, y: ((clientY - r.top) / r.height) * H };
    },
    begin() {
      ctx.setTransform(scale * dpr, 0, 0, scale * dpr, 0, 0);
    },
  };
}
