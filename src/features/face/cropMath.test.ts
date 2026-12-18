import { describe, expect, it } from 'vitest';
import { clampOffset, fitWithin, largestFace, squareCrop, viewRect } from './cropMath';

describe('largestFace', () => {
  it('picks the largest box by area (two people: largest wins)', () => {
    const small = { x: 0, y: 0, w: 50, h: 60 };
    const big = { x: 300, y: 40, w: 120, h: 140 };
    expect(largestFace([small, big])).toBe(big);
    expect(largestFace([big, small])).toBe(big);
  });
  it('returns undefined for no faces', () => {
    expect(largestFace([])).toBeUndefined();
  });
});

describe('squareCrop', () => {
  const image = { w: 1000, h: 800 };

  it('expands to 1.9 × max(w, h) and lifts by 0.15 × h', () => {
    const c = squareCrop({ x: 400, y: 300, w: 100, h: 120 }, image);
    expect(c.w).toBe(228);
    expect(c.h).toBe(228);
    expect(c.x + c.w / 2).toBeCloseTo(450, 0);
    expect(c.y + c.h / 2).toBeCloseTo(360 - 18, 0);
  });

  it('shifts inside the image at the edges instead of shrinking', () => {
    const tl = squareCrop({ x: 0, y: 0, w: 100, h: 100 }, image);
    expect(tl).toEqual({ x: 0, y: 0, w: 190, h: 190 });
    const br = squareCrop({ x: 950, y: 760, w: 50, h: 40 }, image);
    expect(br.x + br.w).toBe(1000);
    expect(br.y + br.h).toBeLessThanOrEqual(800);
  });

  it('shrinks only when the image is smaller than the square', () => {
    const c = squareCrop({ x: 50, y: 50, w: 300, h: 300 }, { w: 400, h: 500 });
    expect(c.w).toBe(400);
    expect(c.x).toBe(0);
    expect(c.y).toBeGreaterThanOrEqual(0);
    expect(c.y + c.h).toBeLessThanOrEqual(500);
  });
});

describe('viewRect', () => {
  it('covers the viewport at zoom 1 and centres the content', () => {
    const r = viewRect({ w: 200, h: 100 }, 100, 1, { x: 0, y: 0 });
    expect(r).toEqual({ x: -50, y: 0, w: 200, h: 100 });
  });
  it('applies zoom and offset (fraction of the viewport)', () => {
    const r = viewRect({ w: 512, h: 512 }, 200, 1.5, { x: 0.1, y: -0.1 });
    expect(r.w).toBe(300);
    expect(r.x).toBeCloseTo(-50 + 20);
    expect(r.y).toBeCloseTo(-50 - 20);
  });
});

describe('clampOffset', () => {
  it('full photo: no pan at zoom 1 on a square, half the overflow when zoomed', () => {
    expect(clampOffset({ x: 0.4, y: -0.4 }, { w: 100, h: 100 }, 1, 0)).toEqual({ x: 0, y: 0 });
    expect(clampOffset({ x: 2, y: -2 }, { w: 100, h: 100 }, 2, 0)).toEqual({ x: 0.5, y: -0.5 });
  });
  it('wide photo can pan sideways at zoom 1', () => {
    const o = clampOffset({ x: 9, y: 9 }, { w: 200, h: 100 }, 1, 0);
    expect(o).toEqual({ x: 0.5, y: 0 });
  });
  it('cutout slack lets the face move a bit but keeps it in the circle', () => {
    expect(clampOffset({ x: 1, y: -1 }, { w: 512, h: 512 }, 1, 0.15)).toEqual({ x: 0.15, y: -0.15 });
  });
});

describe('fitWithin', () => {
  it('downscales the long edge to the limit, keeps aspect, never upscales', () => {
    expect(fitWithin({ w: 4032, h: 3024 }, 1280)).toEqual({ w: 1280, h: 960 });
    expect(fitWithin({ w: 3024, h: 4032 }, 1280)).toEqual({ w: 960, h: 1280 });
    expect(fitWithin({ w: 800, h: 600 }, 1280)).toEqual({ w: 800, h: 600 });
  });
});
