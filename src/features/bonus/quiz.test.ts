import { beforeAll, describe, expect, it } from 'vitest';
import { isCorrect, MAX_TRIES, normalize, parseBonus, phrases, pickPartner, sha256, wheelRotation } from './quiz';

const hex = sha256;
/** SHA-256 of "thien", computed independently (e.g. `printf thien | sha256sum`). */
const THIEN = 'c646ba5feefe17ab9fa629e09d8d05380be1c12ecbd7f0322838713747595ab7';

describe('normalize', () => {
  it('drops diacritics, case and punctuation', () => {
    expect(normalize('  Anh THIỆN!! ')).toBe('anh thien');
    expect(normalize('Bình giữ-nhiệt, đẹp')).toBe('binh giu nhiet dep');
    expect(normalize('ĐĂNG')).toBe('dang');
  });
});

describe('phrases', () => {
  it('lists every 1–3 word run', () => {
    expect(phrases('a b c d').sort()).toEqual(['a', 'a b', 'a b c', 'b', 'b c', 'b c d', 'c', 'c d', 'd'].sort());
    expect(phrases('')).toEqual([]);
  });
});

describe('isCorrect', () => {
  let keys: string[] = [];
  beforeAll(async () => {
    keys = [await hex('thien'), await hex('giu nhiet')];
  });

  it('matches a keyword anywhere, with or without accents', async () => {
    expect(await isCorrect('Thiện', keys)).toBe(true);
    expect(await isCorrect('chắc là anh thien', keys)).toBe(true);
    expect(await isCorrect('cái bình giữ nhiệt', keys)).toBe(true);
  });

  it('rejects other guesses and empty answers', async () => {
    expect(await isCorrect('Thiên Long', [await hex('thien long x')])).toBe(false);
    expect(await isCorrect('bình nước', keys)).toBe(false);
    expect(await isCorrect('', keys)).toBe(false);
    expect(await isCorrect('thien', [])).toBe(false);
  });

  it('uses SHA-256 hex', async () => {
    expect(await sha256('thien')).toBe(THIEN);
  });
});

describe('wheel', () => {
  it('picks a valid index', () => {
    expect(pickPartner(19, () => 0)).toBe(0);
    expect(pickPartner(19, () => 0.99999)).toBe(18);
  });

  it('lands the chosen segment under the top pointer', () => {
    for (const [i, n] of [[0, 19], [7, 19], [18, 19], [2, 4]] as const) {
      const r = wheelRotation(i, n);
      const centre = (i + 0.5) * (360 / n);
      expect(((centre + r) % 360 + 360) % 360).toBeCloseTo(0);
      expect(r).toBeGreaterThan(360 * 5);
    }
  });
});

describe('parseBonus', () => {
  it('starts fresh without (valid) saved state', () => {
    expect(parseBonus(null, 2)).toEqual({ phase: 'offer' });
    expect(parseBonus('{oops', 2)).toEqual({ phase: 'offer' });
    expect(parseBonus('{"phase":"cheat"}', 2)).toEqual({ phase: 'offer' });
  });

  it('restores every saved phase', () => {
    expect(parseBonus('{"phase":"skipped"}', 2)).toEqual({ phase: 'skipped' });
    expect(parseBonus('{"phase":"won"}', 2)).toEqual({ phase: 'won' });
    expect(parseBonus('{"phase":"lost"}', 2)).toEqual({ phase: 'lost' });
    expect(parseBonus('{"phase":"lost","partner":4}', 2)).toEqual({ phase: 'lost', partner: 4 });
    expect(parseBonus('{"phase":"quiz","question":1,"tries":3}', 2)).toEqual({ phase: 'quiz', question: 1, tries: 3 });
  });

  it('rejects out-of-range quiz progress', () => {
    expect(parseBonus('{"phase":"quiz","question":2,"tries":0}', 2)).toEqual({ phase: 'offer' });
    expect(parseBonus(`{"phase":"quiz","question":0,"tries":${MAX_TRIES}}`, 2)).toEqual({ phase: 'offer' });
  });
});
