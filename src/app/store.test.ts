import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useFlow, ZOOM_DEFAULT } from './store';

const fakeBitmap = () => ({ close: vi.fn(), width: 10, height: 10 }) as unknown as ImageBitmap;

describe('flow store', () => {
  beforeEach(() => useFlow.getState().reset());

  it('clamps zoom to 1.0–2.0', () => {
    useFlow.getState().setZoom(5);
    expect(useFlow.getState().zoom).toBe(2);
    useFlow.getState().setZoom(0.2);
    expect(useFlow.getState().zoom).toBe(1);
  });

  it('reset closes bitmaps and clears image state', () => {
    const source = fakeBitmap();
    const cutout = fakeBitmap();
    useFlow.setState({ source, cutout, zoom: 1.8, faceBox: { x: 1, y: 2, w: 3, h: 4 }, error: 'no-face' });
    useFlow.getState().reset();
    const s = useFlow.getState();
    expect(source.close).toHaveBeenCalledOnce();
    expect(cutout.close).toHaveBeenCalledOnce();
    expect(s.source).toBeUndefined();
    expect(s.cutout).toBeUndefined();
    expect(s.faceBox).toBeUndefined();
    expect(s.error).toBeUndefined();
    expect(s.zoom).toBe(ZOOM_DEFAULT);
  });
});
