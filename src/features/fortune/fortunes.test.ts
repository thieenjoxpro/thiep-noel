import { describe, expect, it } from 'vitest';
import { drawFortune, FORTUNES } from './fortunes';

describe('drawFortune', () => {
  it('picks any fortune the first time', () => {
    expect(drawFortune(undefined, () => 0)).toBe(0);
    expect(drawFortune(undefined, () => 0.999)).toBe(FORTUNES.length - 1);
  });

  it('never repeats the previous fortune', () => {
    for (let prev = 0; prev < 5; prev++) {
      for (const r of [0, 0.2, 0.4, 0.6, 0.8, 0.9999]) {
        const next = drawFortune(prev, () => r, 5);
        expect(next).not.toBe(prev);
        expect(next).toBeGreaterThanOrEqual(0);
        expect(next).toBeLessThan(5);
      }
    }
  });

  it('covers every other fortune', () => {
    const seen = new Set([0, 0.25, 0.5, 0.75].map((r) => drawFortune(2, () => r, 5)));
    expect([...seen].sort()).toEqual([0, 1, 3, 4]);
  });

  it('has the five fortunes of the design', () => {
    expect(FORTUNES.map((f) => f.no)).toEqual(['08', '03', '12', '21', '27']);
  });
});
