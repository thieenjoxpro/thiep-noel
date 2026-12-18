/**
 * Lazy MediaPipe loader. The package (~150 KB) and wasm (~15 MB raw, ~4 MB gzip)
 * are fetched only via dynamic import, after first paint. Everything is self-hosted
 * under /mediapipe/.
 *
 * Choice: tasks run on the main thread with CPU delegate. A worker would keep the UI
 * smoother during the ~100–300 ms inference, but MediaPipe's worker setup needs an
 * ES-module worker + OffscreenCanvas plumbing that is flaky on iOS 16. We yield a
 * frame between stages instead so the progress overlay repaints. CPU (not GPU) avoids
 * WebGL context loss and iOS GPU-delegate bugs; at these input sizes it is fast enough.
 */
import type { FaceDetector, ImageSegmenter } from '@mediapipe/tasks-vision';

const BASE = '/mediapipe';
export const WASM_PATH = `${BASE}/wasm`;
export const FACE_MODEL = `${BASE}/models/blaze_face_short_range.tflite`;
export const SEGMENT_MODEL = `${BASE}/models/selfie_segmenter.tflite`;

export interface Models {
  detector: FaceDetector;
  /** Missing when the segmenter failed to load; the pipeline then uses the oval fallback. */
  segmenter?: ImageSegmenter;
}

let pending: Promise<Models> | undefined;

async function load(): Promise<Models> {
  const { FilesetResolver, FaceDetector, ImageSegmenter } = await import('@mediapipe/tasks-vision');
  const fileset = await FilesetResolver.forVisionTasks(WASM_PATH);
  // Sequential on purpose: each task fetches the ~4 MB (gzip) wasm itself. Created
  // in parallel, both downloads hit the network; one after the other, the second
  // is served from the HTTP cache (see Cache-Control for /mediapipe in vercel.json).
  const detector = await FaceDetector.createFromOptions(fileset, {
    baseOptions: { modelAssetPath: FACE_MODEL, delegate: 'CPU' },
    runningMode: 'IMAGE',
    minDetectionConfidence: 0.5,
  });
  let segmenter: ImageSegmenter | undefined;
  try {
    segmenter = await ImageSegmenter.createFromOptions(fileset, {
      baseOptions: { modelAssetPath: SEGMENT_MODEL, delegate: 'CPU' },
      runningMode: 'IMAGE',
      outputConfidenceMasks: true,
      outputCategoryMask: false,
    });
  } catch {
    segmenter = undefined; // pipeline falls back to the oval mask
  }
  return { detector, segmenter };
}

/** Loads once; a failure clears the cache so a later attempt can retry. */
export function loadModels(): Promise<Models> {
  pending ??= load().catch((e: unknown) => {
    pending = undefined;
    throw e;
  });
  return pending;
}

function whenIdle(fn: () => void, timeout: number): void {
  const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
  const go = () => (w.requestIdleCallback ? w.requestIdleCallback(fn, { timeout }) : window.setTimeout(fn, 1200));
  if (document.readyState === 'complete') go();
  else window.addEventListener('load', go, { once: true });
}

let prefetched = false;
/**
 * Welcome screen (§5.1): download the wasm + models into the HTTP cache at low
 * priority, after the page has loaded. Download only, no compile: initialising
 * MediaPipe costs ~0.5–1 s of main-thread work, which would hurt the welcome
 * screen's interactivity (Lighthouse TBT). That part runs on the photo step.
 */
export function prefetchModelFiles(): void {
  if (prefetched) return;
  prefetched = true;
  whenIdle(() => {
    for (const url of [`${WASM_PATH}/vision_wasm_internal.wasm`, FACE_MODEL, SEGMENT_MODEL]) {
      fetch(url, { priority: 'low' } as RequestInit)
        .then((r) => r.arrayBuffer())
        .catch(() => {});
    }
  }, 4000);
}

/** Photo step: initialise MediaPipe in idle time so detection is instant. Errors surface in the pipeline. */
export function preloadModels(): void {
  whenIdle(() => void loadModels().catch(() => {}), 1500);
}
