import { fitWithin } from '../../features/face/cropMath';
import { context2d, makeCanvas, toBitmap } from './canvas';

export const MAX_EDGE = 1280;

/** Decodes with EXIF rotation applied. Falls back to <img> when createImageBitmap rejects the blob (old Safari, HEIC). */
async function decode(file: Blob): Promise<ImageBitmap> {
  try {
    return await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    const url = URL.createObjectURL(file);
    try {
      const img = new Image();
      img.decoding = 'async';
      img.src = url;
      await img.decode();
      // Browsers apply EXIF orientation to <img> by default (image-orientation: from-image).
      return await createImageBitmap(img);
    } finally {
      URL.revokeObjectURL(url);
    }
  }
}

/** Draws `src` into a canvas no larger than `max` on the long edge. */
async function redraw(src: CanvasImageSource, w: number, h: number, max: number, mirror = false): Promise<ImageBitmap> {
  const size = fitWithin({ w, h }, max);
  const canvas = makeCanvas(size.w, size.h);
  const ctx = context2d(canvas);
  ctx.imageSmoothingQuality = 'high';
  if (mirror) {
    ctx.translate(size.w, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(src, 0, 0, size.w, size.h);
  return toBitmap(canvas);
}

/** File from the library → EXIF-rotated bitmap, long edge ≤ 1280px (§7.1). */
export async function loadPhotoFile(file: Blob, max = MAX_EDGE): Promise<ImageBitmap> {
  const bmp = await decode(file);
  if (Math.max(bmp.width, bmp.height) <= max) return bmp;
  try {
    return await redraw(bmp, bmp.width, bmp.height, max);
  } finally {
    bmp.close();
  }
}

/**
 * Current video frame → bitmap. The raw frame is already un-mirrored (the
 * mirror is only a CSS transform on the preview), so we draw it as is.
 */
export function captureVideoFrame(video: HTMLVideoElement, max = MAX_EDGE): Promise<ImageBitmap> {
  return redraw(video, video.videoWidth, video.videoHeight, max);
}
