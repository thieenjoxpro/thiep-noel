import { vi } from 'vitest';

export const fakeBitmap = (w = 512, h = 512) =>
  ({ width: w, height: h, close: vi.fn() }) as unknown as ImageBitmap & { close: ReturnType<typeof vi.fn> };
