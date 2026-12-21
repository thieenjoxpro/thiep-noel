/**
 * Placeholder music: the chorus of "Jingle Bells" (James Lord Pierpont, 1857,
 * public domain), synthesised live with Web Audio, so no audio file and no
 * licence is needed. Swap for a real track via MUSIC_URL in player.ts.
 */

/** MIDI note number (0 = rest) and length in beats. */
export type Note = readonly [midi: number, beats: number];

const E = 76;
const F = 77;
const G = 79;
const C = 72;
const D = 74;

const A_PHRASE: Note[] = [
  [E, 1], [E, 1], [E, 2],
  [E, 1], [E, 1], [E, 2],
  [E, 1], [G, 1], [C, 1.5], [D, 0.5],
  [E, 4],
];

export const MELODY: readonly Note[] = [
  ...A_PHRASE,
  [F, 1], [F, 1], [F, 1.5], [F, 0.5],
  [F, 1], [E, 1], [E, 1], [E, 0.5], [E, 0.5],
  [E, 1], [D, 1], [D, 1], [E, 1],
  [D, 2], [G, 2],
  ...A_PHRASE,
  [F, 1], [F, 1], [F, 1], [F, 1],
  [F, 1], [E, 1], [E, 1], [E, 0.5], [E, 0.5],
  [G, 1], [G, 1], [F, 1], [D, 1],
  [C, 4],
];

/** Bass line: one chord root per bar, played root then fifth (two beats each). */
const ROOTS = [48, 48, 48, 48, 53, 48, 50, 43, 48, 48, 48, 48, 53, 48, 43, 48] as const;
export const BASS: readonly Note[] = ROOTS.flatMap((r): Note[] => [
  [r, 2],
  [r + 7, 2],
]);

export const midiToHz = (midi: number): number => 440 * 2 ** ((midi - 69) / 12);

export const totalBeats = (notes: readonly Note[]): number => notes.reduce((sum, [, b]) => sum + b, 0);

export interface ScheduledNote {
  /** Seconds from the start of the loop. */
  time: number;
  /** Seconds. */
  dur: number;
  hz: number;
}

/** Turns a score into timed notes at `bpm`, dropping rests. */
export function schedule(notes: readonly Note[], bpm: number): ScheduledNote[] {
  const beat = 60 / bpm;
  const out: ScheduledNote[] = [];
  let t = 0;
  for (const [midi, beats] of notes) {
    if (midi > 0) out.push({ time: t * beat, dur: beats * beat, hz: midiToHz(midi) });
    t += beats;
  }
  return out;
}
