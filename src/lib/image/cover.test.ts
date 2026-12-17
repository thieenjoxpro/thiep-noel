import { describe, expect, it } from 'vitest';
import { coverRect } from './cover';

describe('coverRect', () => {
  it('crops the sides of a wide source for a tall target', () => {
    expect(coverRect(2000, 1000, 400, 800)).toEqual({ sx: 750, sy: 0, sw: 500, sh: 1000 });
  });

  it('crops top and bottom of a tall source for a wide target', () => {
    expect(coverRect(1000, 2000, 800, 400)).toEqual({ sx: 0, sy: 750, sw: 1000, sh: 500 });
  });

  it('keeps the whole source when aspect ratios match', () => {
    expect(coverRect(1080, 1350, 540, 675)).toEqual({ sx: 0, sy: 0, sw: 1080, sh: 1350 });
  });

  it('returns an empty rect for degenerate sizes', () => {
    expect(coverRect(0, 100, 100, 100)).toEqual({ sx: 0, sy: 0, sw: 0, sh: 0 });
  });
});
