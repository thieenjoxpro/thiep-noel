/** Canvas helpers with fallbacks when OffscreenCanvas is missing (older iOS). */

export type AnyCanvas = OffscreenCanvas | HTMLCanvasElement;
export type AnyContext2D = OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D;

export function makeCanvas(w: number, h: number): AnyCanvas {
  if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(w, h);
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

export function context2d(c: AnyCanvas, opts?: CanvasRenderingContext2DSettings): AnyContext2D {
  const ctx = c.getContext('2d', opts) as AnyContext2D | null;
  if (!ctx) throw new Error('2D canvas unavailable');
  return ctx;
}

export function toBitmap(c: AnyCanvas): Promise<ImageBitmap> {
  if (c instanceof HTMLCanvasElement || typeof OffscreenCanvas === 'undefined') {
    return createImageBitmap(c);
  }
  // transferToImageBitmap avoids a copy.
  return Promise.resolve((c as OffscreenCanvas).transferToImageBitmap());
}

export async function toBlob(c: AnyCanvas, type = 'image/png'): Promise<Blob> {
  if (c instanceof HTMLCanvasElement) {
    return new Promise((resolve, reject) =>
      c.toBlob((b) => (b ? resolve(b) : reject(new Error('toBlob failed'))), type),
    );
  }
  return (c as OffscreenCanvas).convertToBlob({ type });
}
