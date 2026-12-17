import { describe, expect, it } from 'vitest';
import { applyMask, boxBlur, ovalMask, refineMask, smoothstep } from './maskMath';

describe('mask math', () => {
  it('smoothstep clamps and is monotonic', () => {
    expect(smoothstep(0.35, 0.65, 0.1)).toBe(0);
    expect(smoothstep(0.35, 0.65, 0.5)).toBeCloseTo(0.5);
    expect(smoothstep(0.35, 0.65, 0.9)).toBe(1);
  });

  it('box blur preserves a constant field', () => {
    const m = new Float32Array(25).fill(0.7);
    for (const v of boxBlur(m, 5, 5, 2)) expect(v).toBeCloseTo(0.7);
  });

  it('refineMask turns confident pixels to 1 and background to 0', () => {
    const w = 20;
    const conf = new Float32Array(w * w);
    for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) conf[y * w + x] = x < 10 ? 0.95 : 0.05;
    const m = refineMask(conf, w, w);
    expect(m[5 * w + 1]).toBeCloseTo(1);
    expect(m[5 * w + 18]).toBeCloseTo(0);
  });

  it('oval mask: opaque centre, transparent corners, feathered edge', () => {
    const size = 100;
    const m = ovalMask(size, size, 12);
    expect(m[50 * size + 50]).toBe(1);
    expect(m[0]).toBe(0);
    const edge = m[50 * size + 10] ?? 0; // just inside the left edge of the oval
    expect(edge).toBeGreaterThan(0);
    expect(edge).toBeLessThan(1);
  });

  it('applyMask multiplies alpha only', () => {
    const rgba = new Uint8ClampedArray([10, 20, 30, 200, 1, 2, 3, 255]);
    applyMask(rgba, new Float32Array([0.5, 0]));
    expect([...rgba]).toEqual([10, 20, 30, 100, 1, 2, 3, 0]);
  });
});
