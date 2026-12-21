import { beforeAll, describe, expect, it } from 'vitest';
import { isCorrect, MAX_TRIES, normalize, parseBonus, phrases, pickPartner, sha256, verdict, wheelRotation } from './quiz';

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
  it('defaults to the offer for missing or broken data', () => {
    expect(parseBonus(null)).toEqual({ phase: 'offer' });
    expect(parseBonus('{oops')).toEqual({ phase: 'offer' });
    expect(parseBonus('{"phase":"cheat"}')).toEqual({ phase: 'offer' });
    expect(parseBonus('{"phase":"quiz","question":1,"tries":3}')).toEqual({ phase: 'offer' });
  });

  it('restores each saved phase', () => {
    expect(parseBonus('{"phase":"skipped"}')).toEqual({ phase: 'skipped' });
    expect(parseBonus('{"phase":"owner"}')).toEqual({ phase: 'owner' });
    expect(parseBonus('{"phase":"won"}')).toEqual({ phase: 'won' });
    expect(parseBonus('{"phase":"lost"}')).toEqual({ phase: 'lost' });
    expect(parseBonus('{"phase":"lost","partner":4}')).toEqual({ phase: 'lost', partner: 4 });
    expect(parseBonus('{"phase":"gift","ownerOk":true,"tries":3,"hit":false}')).toEqual({
      phase: 'gift',
      ownerOk: true,
      tries: 3,
      hit: false,
    });
    expect(parseBonus('{"phase":"reveal","ownerOk":true,"hit":true}')).toEqual({ phase: 'reveal', ownerOk: true, hit: true });
  });

  it('a gift phase with every try used goes to the reveal', () => {
    expect(parseBonus(`{"phase":"gift","ownerOk":false,"tries":${MAX_TRIES},"hit":true}`)).toEqual({
      phase: 'reveal',
      ownerOk: false,
      hit: true,
    });
  });
});

describe('verdict', () => {
  it('needs both answers right', () => {
    expect(verdict({ ownerOk: true, hit: true })).toBe('won');
    expect(verdict({ ownerOk: true, hit: false })).toBe('lost');
    expect(verdict({ ownerOk: false, hit: true })).toBe('lost');
  });
});
