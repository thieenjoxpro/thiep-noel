import { describe, expect, it } from 'vitest';
import { resolveStep } from './history';

const bmp = {} as ImageBitmap;

describe('resolveStep', () => {
  it('sends steps whose images are gone back to the photo step', () => {
    expect(resolveStep('crop', {})).toBe('photo');
    expect(resolveStep('manualCrop', {})).toBe('photo');
    expect(resolveStep('globe', { source: bmp })).toBe('photo');
    expect(resolveStep('processing', { source: bmp })).toBe('photo');
  });
  it('keeps steps whose data is still in memory', () => {
    expect(resolveStep('crop', { source: bmp, cutout: bmp })).toBe('crop');
    expect(resolveStep('manualCrop', { source: bmp })).toBe('manualCrop');
    expect(resolveStep('globe', { face: bmp })).toBe('globe');
    expect(resolveStep('welcome', {})).toBe('welcome');
  });
});
