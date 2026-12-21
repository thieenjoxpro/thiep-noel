/**
 * Pure helpers for the bonus quiz ("Chơi luôn"): answer matching, the wheel,
 * and the saved outcome. No image data is involved anywhere here.
 */

export const MAX_TRIES = 5;

/** Lowercase, no Vietnamese diacritics (đ → d), punctuation → spaces, single spaces. */
export function normalize(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/** Every run of 1..max consecutive words, so a keyword matches anywhere in a sentence. */
export function phrases(normalized: string, max = 3): string[] {
  const words = normalized.split(' ').filter(Boolean);
  const out = new Set<string>();
  for (let i = 0; i < words.length; i++) {
    for (let n = 1; n <= max && i + n <= words.length; n++) out.add(words.slice(i, i + n).join(' '));
  }
  return [...out];
}

export type Hash = (s: string) => Promise<string>;

/** SHA-256 hex, so the answers are not readable in the shipped JavaScript. */
export const sha256: Hash = async (s) => {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');
};

/** True when any 1–3 word phrase of the guess is one of the accepted keywords (as hashes). */
export async function isCorrect(guess: string, keywordHashes: readonly string[], hash: Hash = sha256): Promise<boolean> {
  const wanted = new Set(keywordHashes);
  if (wanted.size === 0) return false;
  const hashes = await Promise.all(phrases(normalize(guess)).map(hash));
  return hashes.some((h) => wanted.has(h));
}

/** Random index in [0, n). `rnd` returns [0, 1). */
export function pickPartner(n: number, rnd: () => number = Math.random): number {
  return Math.min(n - 1, Math.floor(rnd() * n));
}

/**
 * Clockwise rotation (degrees) that brings segment `index` of an `n`-segment
 * wheel under the pointer at 12 o'clock, after `turns` full turns. Segment i
 * spans [i, i + 1) × 360/n clockwise from the top.
 */
export function wheelRotation(index: number, n: number, turns = 6): number {
  const seg = 360 / n;
  return turns * 360 - (index + 0.5) * seg;
}

/* ---------- Saved outcome (localStorage: a few bytes of JSON, never images) ---------- */

export type BonusState =
  | { phase: 'offer' }
  | { phase: 'skipped' }
  | { phase: 'quiz'; question: number; tries: number }
  | { phase: 'won' }
  | { phase: 'lost'; partner?: number };

export const STORAGE_KEY = 'thiep-noel:bonus';

export function parseBonus(raw: string | null, questions: number): BonusState {
  if (!raw) return { phase: 'offer' };
  try {
    const v = JSON.parse(raw) as Partial<{ phase: string; question: number; tries: number; partner: number }>;
    switch (v.phase) {
      case 'skipped':
      case 'won':
        return { phase: v.phase };
      case 'lost':
        return Number.isInteger(v.partner) && (v.partner ?? -1) >= 0 ? { phase: 'lost', partner: v.partner } : { phase: 'lost' };
      case 'quiz': {
        const q = Number.isInteger(v.question) ? (v.question ?? 0) : 0;
        const t = Number.isInteger(v.tries) ? (v.tries ?? 0) : 0;
        if (q < 0 || q >= questions || t < 0 || t >= MAX_TRIES) return { phase: 'offer' };
        return { phase: 'quiz', question: q, tries: t };
      }
      default:
        return { phase: 'offer' };
    }
  } catch {
    return { phase: 'offer' };
  }
}

export function loadBonus(questions: number): BonusState {
  try {
    return parseBonus(localStorage.getItem(STORAGE_KEY), questions);
  } catch {
    return { phase: 'offer' };
  }
}

export function saveBonus(state: BonusState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Private mode / storage full: the game still works, it just is not remembered.
  }
}
