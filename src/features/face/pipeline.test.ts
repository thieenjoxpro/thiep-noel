import { beforeEach, describe, expect, it, vi } from 'vitest';

const detect = vi.fn();
const loadModels = vi.fn();
vi.mock('./vision', () => ({ loadModels: () => loadModels() }));

const { processPhoto } = await import('./pipeline');
const source = { width: 800, height: 600, close: vi.fn() } as unknown as ImageBitmap;

describe('processPhoto', () => {
  beforeEach(() => {
    detect.mockReset();
    loadModels.mockReset();
  });

  it('no detections → manual crop with no-face', async () => {
    loadModels.mockResolvedValue({ detector: { detect } });
    detect.mockReturnValue({ detections: [] });
    const stages: string[] = [];
    const r = await processPhoto(source, (s) => stages.push(s));
    expect(r).toEqual({ mode: 'manual', error: 'no-face' });
    expect(stages).toEqual(['load', 'detect']);
  });

  it('model load failure → manual crop, never throws', async () => {
    loadModels.mockRejectedValue(new Error('404'));
    expect(await processPhoto(source, () => {})).toEqual({ mode: 'manual', error: 'model-failed' });
  });
});
