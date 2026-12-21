import { describe, expect, it } from 'vitest';
import { createShakeDetector, shakeMagnitude } from './shake';

describe('shake detection', () => {
  it('uses acceleration without gravity when available', () => {
    expect(shakeMagnitude({ x: 12, y: 9, z: 0 }, null)).toBeCloseTo(15);
  });
  it('falls back to |a + g| − g', () => {
    expect(shakeMagnitude({ x: null, y: null, z: null }, { x: 0, y: 0, z: 9.81 })).toBeCloseTo(0);
  });
  it('fires above 15 m/s² and debounces for 1s', () => {
    const detect = createShakeDetector();
    expect(detect(10, 0)).toBe(false);
    expect(detect(20, 100)).toBe(true);
    expect(detect(25, 600)).toBe(false);
    expect(detect(25, 1200)).toBe(true);
  });
});
