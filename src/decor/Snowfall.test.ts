import { describe, expect, it } from 'vitest';
import { makeFlakes } from './Snowfall';

describe('makeFlakes', () => {
  it('is deterministic and within §6.2 ranges', () => {
    const a = makeFlakes(36);
    expect(makeFlakes(36)).toEqual(a);
    for (const f of a) {
      expect(f.size).toBeGreaterThanOrEqual(2);
      expect(f.size).toBeLessThanOrEqual(5);
      expect(f.opacity).toBeGreaterThanOrEqual(0.35);
      expect(f.opacity).toBeLessThanOrEqual(0.85);
      expect(f.duration).toBeGreaterThanOrEqual(8);
      expect(f.duration).toBeLessThanOrEqual(15.5);
      expect(f.delay).toBeLessThanOrEqual(0);
    }
    expect(new Set(a.map((f) => f.id)).size).toBe(36);
  });
});
