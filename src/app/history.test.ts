import { describe, expect, it } from 'vitest';
import { resolveStep } from './history';

const bmp = {} as ImageBitmap;

describe('resolveStep', () => {
  it('sends steps whose images are gone back to the photo step', () => {
    expect(resolveStep('crop', {})).toBe('photo');
    expect(resolveStep('manualCrop', {})).toBe('photo');
    expect(resolveStep('team', { source: bmp })).toBe('photo');
    expect(resolveStep('fortune', {})).toBe('photo');
    expect(resolveStep('bonus', {})).toBe('photo');
    expect(resolveStep('welcome', {})).toBe('photo');
    expect(resolveStep('processing', { source: bmp })).toBe('photo');
  });
  it('keeps steps whose data is still in memory', () => {
    expect(resolveStep('crop', { source: bmp, cutout: bmp })).toBe('crop');
    expect(resolveStep('manualCrop', { source: bmp })).toBe('manualCrop');
    expect(resolveStep('team', { face: bmp })).toBe('team');
    expect(resolveStep('fortune', { face: bmp })).toBe('fortune');
    expect(resolveStep('landing', {})).toBe('landing');
    expect(resolveStep('bonus', { face: bmp })).toBe('bonus');
    expect(resolveStep('welcome', { face: bmp })).toBe('welcome');
  });
});
