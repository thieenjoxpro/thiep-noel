import { context2d, makeCanvas, toBitmap } from '../../lib/image/canvas';
import { type Offset, viewRect } from './cropMath';
import { applyMask, ovalMask } from './maskMath';

export const FACE_SIZE = 512;

/**
 * Bakes the crop-screen view (zoom/pan only changed a transform until now) into
 * the 512×512 face used by the team and fortune screens and their cards. Clipped to the bauble circle;
 * manual mode also gets the 12px-feathered oval mask (§5.5).
 */
export async function composeFace(
  content: ImageBitmap,
  mode: 'auto' | 'manual',
  zoom: number,
  offset: Offset,
  size = FACE_SIZE,
): Promise<ImageBitmap> {
  const canvas = makeCanvas(size, size);
  const ctx = context2d(canvas, { willReadFrequently: mode === 'manual' });
  ctx.imageSmoothingQuality = 'high';
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
  ctx.clip();
  const r = viewRect({ w: content.width, h: content.height }, size, zoom, offset);
  ctx.drawImage(content, r.x, r.y, r.w, r.h);
  if (mode === 'manual') {
    const img = ctx.getImageData(0, 0, size, size);
    applyMask(img.data, ovalMask(size, size, 12));
    ctx.putImageData(img, 0, 0);
  }
  return toBitmap(canvas);
}
