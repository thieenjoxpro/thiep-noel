import { create } from 'zustand';
import { clearBonus } from '../features/bonus/quiz';
import type { Box, Offset } from '../features/face/cropMath';

/** 'landing' is the Merry Xmas page; 'bonus' the optional quiz (after the photo); 'welcome' the gift screen (closed, then opened with the message). */
export type Step = 'landing' | 'permissions' | 'bonus' | 'welcome' | 'photo' | 'processing' | 'crop' | 'manualCrop' | 'fortune';
export type FlowError = 'no-face' | 'camera-denied' | 'model-failed' | 'too-slow';
export type Stage = 'load' | 'detect' | 'segment';
export type { Box };

export const ZOOM_MIN = 1;
export const ZOOM_MAX = 2;
export const ZOOM_DEFAULT = 1.2;

export interface FlowState {
  step: Step;
  /** Normalised photo: EXIF-rotated, long edge ≤ 1280px. Memory only, never persisted. */
  source?: ImageBitmap;
  /** Detected face, in source pixels. */
  faceBox?: Box;
  /** 512×512 face cutout with alpha (auto mode). */
  cutout?: ImageBitmap;
  /** Final 512×512 face for the team and fortune steps, composed from zoom/pan when leaving the crop step. */
  face?: ImageBitmap;
  /** The gift on the first screen has been opened (stays open when the user comes back). */
  giftOpened: boolean;
  /** Index of the drawn fortune (Lắc quẻ), undefined until the first shake. */
  fortune?: number;
  zoom: number;
  /** Pan offset as a fraction of the bauble diameter. */
  offset: Offset;
  error?: FlowError;
  /** Current processing stage (overlay). */
  stage?: Stage;
  /**
   * Bumped whenever images are released. Async work captures it and drops its
   * result if it changed (user went back or tapped "Làm lại" meanwhile).
   */
  runId: number;
  go(step: Step): void;
  setZoom(zoom: number): void;
  setOffset(offset: Offset): void;
  /** Drops every image, closing bitmaps so their memory is freed right away. */
  reset(): void;
  /** Starts over: forgets the saved bonus result, the opened gift and the fortune, frees the images, back to the landing page. */
  restart(): void;
}

const initialImageState = {
  source: undefined,
  faceBox: undefined,
  cutout: undefined,
  face: undefined,
  zoom: ZOOM_DEFAULT,
  offset: { x: 0, y: 0 },
  error: undefined,
  stage: undefined,
} satisfies Partial<FlowState>;

export const clampZoom = (z: number): number => Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, z));

/** Steps that hold no image: arriving there releases everything. */
const IMAGE_FREE: ReadonlySet<Step> = new Set<Step>(['landing', 'photo']);

export function closeBitmaps(...bitmaps: Array<ImageBitmap | undefined>): void {
  for (const b of new Set(bitmaps)) b?.close();
}

export const useFlow = create<FlowState>()((set, get) => ({
  step: 'landing',
  runId: 0,
  giftOpened: false,
  ...initialImageState,
  go: (step) => {
    const s = get();
    // Keep an inline camera error on the photo step; anything else is per-attempt.
    if (IMAGE_FREE.has(step) && (s.source || s.cutout || s.face || s.step !== step)) {
      const keepError = step === 'photo' && s.step === 'photo' ? s.error : undefined;
      get().reset();
      set({ step, error: keepError });
      return;
    }
    set({ step });
  },
  setZoom: (zoom) => set({ zoom: clampZoom(zoom) }),
  setOffset: (offset) => set({ offset }),
  restart: () => {
    clearBonus();
    get().reset();
    set({ step: 'landing', giftOpened: false, fortune: undefined });
  },
  reset: () => {
    const { source, cutout, face, runId } = get();
    closeBitmaps(source, cutout, face);
    set({ ...initialImageState, runId: runId + 1 });
  },
}));
