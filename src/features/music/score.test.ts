import { describe, expect, it } from 'vitest';
import { BASS, MELODY, midiToHz, schedule, totalBeats } from './score';

describe('music score', () => {
  it('maps MIDI notes to frequencies', () => {
    expect(midiToHz(69)).toBe(440);
    expect(midiToHz(81)).toBeCloseTo(880);
    expect(midiToHz(72)).toBeCloseTo(523.25, 1);
  });

  it('melody and bass both span 16 bars of 4/4', () => {
    expect(totalBeats(MELODY)).toBe(64);
    expect(totalBeats(BASS)).toBe(64);
  });

  it('schedules notes back to back and skips rests', () => {
    const notes = schedule(
      [
        [69, 1],
        [0, 1],
        [81, 2],
      ],
      120,
    );
    expect(notes).toEqual([
      { time: 0, dur: 0.5, hz: 440 },
      { time: 1, dur: 1, hz: midiToHz(81) },
    ]);
  });
});
