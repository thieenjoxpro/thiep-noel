import { create } from 'zustand';

export type Step = 'welcome' | 'photo' | 'processing' | 'crop' | 'manualCrop' | 'globe';
export type FlowError = 'no-face' | 'camera-denied' | 'model-failed' | 'too-slow';

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export const ZOOM_MIN = 1;
export const ZOOM_MAX = 2;
export const ZOOM_DEFAULT = 1.2;

export interface FlowState {
  step: Step;
  /** Normalised photo: EXIF-rotated, long edge ≤ 1280px. Memory only, never persisted. */
  source?: ImageBitmap;
  /** Detected face, in source pixels. */
  faceBox?: Box;
  /** 512×512 face cutout with alpha. */
  cutout?: ImageBitmap;
  zoom: number;
  /** Pan offset as a fraction of the bauble diameter. */
  offset: { x: number; y: number };
  error?: FlowError;
  go(step: Step): void;
  setZoom(zoom: number): void;
  setOffset(offset: { x: number; y: number }): void;
  /** Drops every image, closing bitmaps so their memory is freed right away. */
  reset(): void;
}

const initialImageState = {
  source: undefined,
  faceBox: undefined,
  cutout: undefined,
  zoom: ZOOM_DEFAULT,
  offset: { x: 0, y: 0 },
  error: undefined,
} satisfies Partial<FlowState>;

export const clampZoom = (z: number): number => Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, z));

export const useFlow = create<FlowState>()((set, get) => ({
  step: 'welcome',
  ...initialImageState,
  go: (step) => set({ step }),
  setZoom: (zoom) => set({ zoom: clampZoom(zoom) }),
  setOffset: (offset) => set({ offset }),
  reset: () => {
    const { source, cutout } = get();
    source?.close();
    if (cutout && cutout !== source) cutout.close();
    set({ ...initialImageState });
  },
}));
