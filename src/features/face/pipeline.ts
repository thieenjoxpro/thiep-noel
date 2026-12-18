import type { FlowError } from '../../app/store';
import { context2d, makeCanvas, toBitmap } from '../../lib/image/canvas';
import { type Box, largestFace, squareCrop } from './cropMath';
import { detectFaces } from './detector';
import { applyMask, ovalMask, refineMask } from './maskMath';
import { MediaPipeSegmenter, type Segmenter } from './segmenter';
import { loadModels } from './vision';

export const CUTOUT_SIZE = 512;
export const DETECT_LIMIT_MS = 8000;
export const SEGMENT_LIMIT_MS = 10000;
/** Generous: covers downloading ~4 MB of wasm on a slow 4G connection. */
export const LOAD_LIMIT_MS = 45000;

export type Stage = 'load' | 'detect' | 'segment';

export interface PipelineResult {
  mode: 'auto' | 'manual';
  faceBox?: Box;
  /** 512×512 RGBA cutout (auto mode only). */
  cutout?: ImageBitmap;
  error?: FlowError;
}

class TimeoutError extends Error {}

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const t = window.setTimeout(() => reject(new TimeoutError()), ms);
    p.then(
      (v) => {
        window.clearTimeout(t);
        resolve(v);
      },
      (e: unknown) => {
        window.clearTimeout(t);
        reject(e instanceof Error ? e : new Error(String(e)));
      },
    );
  });
}

/** Let the browser paint the progress UI before a blocking inference call. */
const nextFrame = () =>
  new Promise<void>((resolve) => {
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(() => setTimeout(resolve, 0));
    else setTimeout(resolve, 0);
  });

/**
 * Crops `box` from `source` into a size × size canvas and multiplies alpha by a mask:
 * the person mask when a segmenter is given, else a 12px-feathered oval (§7.4 fallback).
 */
export async function makeCutout(
  source: ImageBitmap,
  box: Box,
  segmenter?: Segmenter,
  size = CUTOUT_SIZE,
): Promise<ImageBitmap> {
  const canvas = makeCanvas(size, size);
  const ctx = context2d(canvas, { willReadFrequently: true });
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(source, box.x, box.y, box.w, box.h, 0, 0, size, size);
  const mask = segmenter ? refineMask(segmenter.personMask(canvas, size, size), size, size) : ovalMask(size, size, 12);
  const img = ctx.getImageData(0, 0, size, size);
  applyMask(img.data, mask);
  ctx.putImageData(img, 0, 0);
  return toBitmap(canvas);
}

/**
 * Detect → crop → segment. Never throws and never blocks the user: every failure
 * falls back (manual crop or oval mask). Detection and segmentation are
 * synchronous in MediaPipe, so their limits are checked after the call; a slow
 * detection skips segmentation and uses the oval instead.
 */
export async function processPhoto(source: ImageBitmap, onStage: (s: Stage) => void): Promise<PipelineResult> {
  onStage('load');
  let models;
  try {
    models = await withTimeout(loadModels(), LOAD_LIMIT_MS);
  } catch (e) {
    return { mode: 'manual', error: e instanceof TimeoutError ? 'too-slow' : 'model-failed' };
  }

  onStage('detect');
  await nextFrame();
  let boxes: Box[];
  const t0 = performance.now();
  try {
    boxes = detectFaces(models.detector, source);
  } catch {
    return { mode: 'manual', error: 'model-failed' };
  }
  const slowDetect = performance.now() - t0 > DETECT_LIMIT_MS;

  const face = largestFace(boxes);
  if (!face) return { mode: 'manual', error: 'no-face' };
  const box = squareCrop(face, { w: source.width, h: source.height });

  onStage('segment');
  await nextFrame();
  let error: FlowError | undefined = slowDetect ? 'too-slow' : undefined;
  let cutout: ImageBitmap;
  if (models.segmenter && !slowDetect) {
    const t1 = performance.now();
    try {
      cutout = await makeCutout(source, box, new MediaPipeSegmenter(models.segmenter));
      if (performance.now() - t1 > SEGMENT_LIMIT_MS) error = 'too-slow';
    } catch {
      error = 'model-failed';
      cutout = await makeCutout(source, box);
    }
  } else {
    error ??= 'model-failed';
    cutout = await makeCutout(source, box);
  }
  return { mode: 'auto', faceBox: face, cutout, error };
}
