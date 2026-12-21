/**
 * THE TEAM: who runs on the snow, who is on the wheel, who pops out of the gift.
 *
 * Every colleague is a numbered square face (256×256 webp) in `public/team/NN.webp`.
 * To change the team you only touch the number lists below. Positions, size and
 * motion are generated from the order, there is nothing else to tune.
 *
 *  - Add:     save the face as the next free number, e.g. `public/team/21.webp`, and add 21 to TEAM_PHOTOS.
 *  - Remove:  delete the number from TEAM_PHOTOS (and the file). Numbers do not have to stay consecutive.
 *  - Replace: overwrite the file with the same number.
 *  - The wheel shows exactly the photos in TEAM_PHOTOS, in this order.
 *  - GIFT_PHOTOS are the 3 faces that pop out of the opened gift: pick any numbers from TEAM_PHOTOS.
 */
export const TEAM_PHOTOS: readonly number[] = [
  0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20,
];

export const GIFT_PHOTOS: readonly [number, number, number] = [3, 2, 12];

export type Roam = 'roamA' | 'roamB' | 'roamC' | 'trip' | 'spin';

export interface Member {
  /** The photo number (the NN of `public/team/NN.webp`). */
  no: number;
  id: string;
  src: string;
  roam: Roam;
  /** Position in the design space: x 0–320 (left to right), y 0–300 (back to front). */
  x: number;
  y: number;
  /** Scale: people in front are bigger. */
  k: number;
  z: number;
  /** Seconds. */
  dur: number;
  delay: number;
  hopDelay: number;
}

export const photoSrc = (no: number): string => `/team/${String(no).padStart(2, '0')}.webp`;

const ROAMS: readonly Roam[] = ['roamA', 'roamB', 'roamC', 'trip', 'spin', 'roamB', 'roamA', 'roamC'];
const frac = (v: number): number => v - Math.floor(v);
/** Low-discrepancy (R2) constants: successive members land far apart, so any count spreads evenly. */
const A1 = 0.7548776662466927;
const A2 = 0.5698402909980532;

/** Layout for the member at `slot` (0-based position in TEAM_PHOTOS). Pure and deterministic. */
export function member(no: number, slot: number): Member {
  const x = frac(0.5 + A1 * slot) * 320;
  const y = frac(0.5 + A2 * slot) * 300;
  const roam = ROAMS[slot % ROAMS.length] ?? 'roamA';
  const depth = y / 300;
  return {
    no,
    id: `p${no}`,
    src: photoSrc(no),
    roam,
    x: Math.round(x),
    y: Math.round(y),
    k: Math.round((0.62 + 0.38 * depth) * 100) / 100,
    z: 12 + Math.round(7 * depth),
    dur: roam === 'spin' ? 3.2 + frac(slot * 0.37) : Math.round((4.2 + frac(slot * 0.37) * 5) * 10) / 10,
    delay: -Math.round(frac(slot * 0.61) * 40) / 10,
    hopDelay: -(slot % 4) / 10,
  };
}

export const CREW: readonly Member[] = TEAM_PHOTOS.map(member);

/** The user's own runner, centre stage (design x 150, y 520 → 230 in the crowd area). */
export const YOU = { x: 150, y: 230, z: 30 } as const;

/** The three faces that pop out of the opened gift. */
export const GIFT_FACES: readonly string[] = GIFT_PHOTOS.map(photoSrc);
