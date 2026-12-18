import type { ImageSegmenter } from '@mediapipe/tasks-vision';
import type { AnyCanvas } from '../../lib/image/canvas';

/**
 * Person segmentation behind an interface so the model can be swapped later
 * (e.g. for @imgly/background-removal, which is far heavier).
 */
export interface Segmenter {
  /** Person confidence per pixel in [0, 1], at w × h (the input size). */
  personMask(input: AnyCanvas | ImageBitmap, w: number, h: number): Float32Array;
}

/** Nearest-neighbour resample, only used if the model returns a different size. */
function resample(src: Float32Array, sw: number, sh: number, w: number, h: number): Float32Array {
  if (sw === w && sh === h) return src;
  const out = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    const sy = Math.min(sh - 1, Math.floor((y * sh) / h));
    for (let x = 0; x < w; x++) out[y * w + x] = src[sy * sw + Math.min(sw - 1, Math.floor((x * sw) / w))] ?? 0;
  }
  return out;
}

export class MediaPipeSegmenter implements Segmenter {
  constructor(private readonly seg: ImageSegmenter) {}

  personMask(input: AnyCanvas | ImageBitmap, w: number, h: number): Float32Array {
    const result = this.seg.segment(input as TexImageSource);
    try {
      // The selfie segmenter has a single output channel: person confidence.
      const mask = result.confidenceMasks?.[0];
      if (!mask) throw new Error('No confidence mask');
      return resample(mask.getAsFloat32Array().slice(), mask.width, mask.height, w, h);
    } finally {
      result.close();
    }
  }
}
