/** Where the floating assistant may rest and where its chat opens. Pure geometry, so a resize just recomputes. */

export type Viewport = { width: number; height: number };
export type Point = { x: number; y: number };
/** A spot as fractions of the free area (0 left/top, 1 right/bottom), so it survives a resize. */
export type Anchor = { fx: number; fy: number };

const EDGE = 12;
const GAP = 12;

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), Math.max(min, max));

/** Keeps the ball on screen, below the header and above `lift` (a bar fixed to the bottom). */
export function clampPoint({ x, y }: Point, size: number, view: Viewport, lift: number): Point {
  return {
    x: clamp(x, EDGE, view.width - size - EDGE),
    y: clamp(y, 72, view.height - lift - size - EDGE),
  };
}

export function pointToAnchor({ x, y }: Point, view: Viewport): Anchor {
  return { fx: x / view.width, fy: y / view.height };
}

export function anchorToPoint({ fx, fy }: Anchor, size: number, view: Viewport, lift: number): Point {
  return clampPoint({ x: fx * view.width, y: fy * view.height }, size, view, lift);
}

export function parseAnchor(raw: string | null): Anchor | null {
  try {
    const value = JSON.parse(raw ?? "null") as Anchor | null;
    return value && [value.fx, value.fy].every((part) => Number.isFinite(part) && part >= 0 && part <= 1) ? value : null;
  } catch {
    return null;
  }
}

/** The chat opens beside the ball, on the side with more room, and stays fully on screen. */
export function placePanel(ball: Point, size: number, view: Viewport) {
  const width = Math.min(400, view.width - size - GAP - 2 * EDGE);
  const height = Math.min(640, view.height - 2 * EDGE);
  const center = { x: ball.x + size / 2, y: ball.y + size / 2 };
  const onRight = center.x >= view.width / 2;
  const left = onRight ? ball.x - GAP - width : ball.x + size + GAP;
  const top = clamp(ball.y + size - height, EDGE, view.height - EDGE - height);
  return { left, top, width, height, origin: `${center.x - left}px ${center.y - top}px` };
}
