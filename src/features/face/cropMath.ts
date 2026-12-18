/** Pure geometry for face crops and the zoom/pan view. All boxes are in pixels unless noted. */

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}
export interface Size {
  w: number;
  h: number;
}
export interface Offset {
  x: number;
  y: number;
}

export const area = (b: Box): number => Math.max(0, b.w) * Math.max(0, b.h);

/** Largest face by box area (§7.2); `undefined` when none. */
export function largestFace(boxes: readonly Box[]): Box | undefined {
  let best: Box | undefined;
  for (const b of boxes) if (!best || area(b) > area(best)) best = b;
  return best;
}

export const clamp = (v: number, min: number, max: number): number => Math.min(max, Math.max(min, v));

/**
 * Square around the face (§7.3): side = 1.9 × max(w, h), centre moved up by
 * 0.15 × h for hair/hat room, then shifted (not shrunk) to stay inside the
 * image. Shrinks only when the image itself is smaller than the square.
 */
export function squareCrop(face: Box, image: Size, factor = 1.9, lift = 0.15): Box {
  const side = Math.min(factor * Math.max(face.w, face.h), image.w, image.h);
  const cx = face.x + face.w / 2;
  const cy = face.y + face.h / 2 - lift * face.h;
  const x = clamp(cx - side / 2, 0, image.w - side);
  const y = clamp(cy - side / 2, 0, image.h - side);
  return { x: Math.round(x), y: Math.round(y), w: Math.round(side), h: Math.round(side) };
}

/**
 * Where to draw `content` inside a square viewport of side `view`.
 * Base scale is "cover" (shorter content side fills the viewport), then × zoom,
 * centred, then moved by `offset` (fractions of the viewport side).
 */
export function viewRect(content: Size, view: number, zoom: number, offset: Offset): Box {
  const scale = (view / Math.min(content.w, content.h)) * zoom;
  const w = content.w * scale;
  const h = content.h * scale;
  return { x: (view - w) / 2 + offset.x * view, y: (view - h) / 2 + offset.y * view, w, h };
}

/**
 * Keeps the pan inside bounds. `slack` (fraction of the viewport) is how far the
 * content centre may move beyond "content still covers the viewport":
 * 0 for a full photo (no empty edges), > 0 for a transparent cutout so the face
 * can be nudged but never leaves the circle.
 */
export function clampOffset(offset: Offset, content: Size, zoom: number, slack: number): Offset {
  const r = viewRect(content, 1, zoom, { x: 0, y: 0 });
  const maxX = Math.max(0, (r.w - 1) / 2) + slack;
  const maxY = Math.max(0, (r.h - 1) / 2) + slack;
  // `+ 0` normalises -0.
  return { x: clamp(offset.x, -maxX, maxX) + 0, y: clamp(offset.y, -maxY, maxY) + 0 };
}

/** Pan slack for a transparent cutout: the face centre stays within ~30% of the radius. */
export const CUTOUT_SLACK = 0.15;

/** Fit (w, h) inside a long edge of `max`, keeping aspect. Never upscales. */
export function fitWithin(size: Size, max: number): Size {
  const long = Math.max(size.w, size.h);
  if (long <= max) return { w: size.w, h: size.h };
  const k = max / long;
  return { w: Math.max(1, Math.round(size.w * k)), h: Math.max(1, Math.round(size.h * k)) };
}
