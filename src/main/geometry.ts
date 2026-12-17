import type { Bounds, Point, Size } from '../shared/types.js';

const GRIP_HEIGHT = 16; // height of #grip in overlay.css
const EDGE = 6;

/** Moves, and if needed shrinks, `bounds` so it lies fully inside `area`. */
export function fitInside(bounds: Bounds, area: Bounds): Bounds {
  const width = Math.min(bounds.width, area.width);
  const height = Math.min(bounds.height, area.height);
  return {
    width,
    height,
    x: Math.max(area.x, Math.min(bounds.x, area.x + area.width - width)),
    y: Math.max(area.y, Math.min(bounds.y, area.y + area.height - height)),
  };
}

/** Changes the size but keeps the right edge and the vertical centre in place. */
export function resizeFromRight(from: Bounds, to: Size): Bounds {
  return {
    ...to,
    x: from.x + from.width - to.width,
    y: from.y + Math.round((from.height - to.height) / 2),
  };
}

/** True where the overlay takes the mouse: the top bar (move) and the edges (resize). */
export function isGrabArea(point: Point, overlay: Bounds): boolean {
  const left = point.x - overlay.x;
  const top = point.y - overlay.y;
  const right = overlay.width - left;
  const bottom = overlay.height - top;
  if (left < 0 || top < 0 || right <= 0 || bottom <= 0) return false;
  return top < GRIP_HEIGHT || left < EDGE || right <= EDGE || bottom <= EDGE;
}
