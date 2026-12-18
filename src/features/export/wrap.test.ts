import { describe, expect, it } from 'vitest';
import { wrapLines } from './wrap';

const mono = (s: string) => s.length * 10;

describe('wrapLines', () => {
  it('keeps short text on one line', () => {
    expect(wrapLines('Lộc lộc lộc', 200, mono)).toEqual(['Lộc lộc lộc']);
  });

  it('breaks between words at the width', () => {
    expect(wrapLines('aaa bbb ccc ddd', 75, mono)).toEqual(['aaa bbb', 'ccc ddd']);
  });

  it('keeps an over-long word whole on its own line', () => {
    expect(wrapLines('a bbbbbbbbbbbb c', 50, mono)).toEqual(['a', 'bbbbbbbbbbbb', 'c']);
  });

  it('ignores extra whitespace and empty text', () => {
    expect(wrapLines('  a   b  ', 100, mono)).toEqual(['a b']);
    expect(wrapLines('', 100, mono)).toEqual([]);
  });
});
