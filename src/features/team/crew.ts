/**
 * The team running on the snow (design "4. Cả phòng chạy Noel"). Photos are
 * square face crops in public/team/. Positions are in the 390-wide design space,
 * `y` measured from the top of the crowd area (design y − 290); `k` is the scale.
 */
export type Roam = 'roamA' | 'roamB' | 'roamC' | 'trip' | 'spin';

export interface Member {
  id: string;
  src: string;
  roam: Roam;
  x: number;
  y: number;
  k: number;
  z: number;
  /** Seconds. */
  dur: number;
  delay: number;
  hopDelay: number;
}

const photo = (n: number) => `/team/${String(n).padStart(2, '0')}.webp`;

export const CREW: readonly Member[] = [
  { id: 'p0', src: photo(0), roam: 'roamA', x: 40, y: 10, k: 0.62, z: 12, dur: 6, delay: 0, hopDelay: 0 },
  { id: 'p1', src: photo(1), roam: 'roamC', x: 160, y: 16, k: 0.64, z: 12, dur: 9, delay: -2, hopDelay: -0.1 },
  { id: 'p2', src: photo(2), roam: 'roamB', x: 270, y: 10, k: 0.62, z: 12, dur: 5.5, delay: -1, hopDelay: -0.2 },
  { id: 'p3', src: photo(3), roam: 'trip', x: 90, y: 78, k: 0.74, z: 14, dur: 7, delay: -1, hopDelay: -0.3 },
  { id: 'p4', src: photo(4), roam: 'roamA', x: 220, y: 72, k: 0.72, z: 14, dur: 4.8, delay: -2.4, hopDelay: 0 },
  { id: 'p5', src: photo(5), roam: 'spin', x: 300, y: 90, k: 0.76, z: 15, dur: 3.2, delay: -0.6, hopDelay: -0.1 },
  { id: 'p6', src: photo(6), roam: 'roamB', x: 20, y: 114, k: 0.8, z: 16, dur: 6.4, delay: -3, hopDelay: -0.2 },
  { id: 'p7', src: photo(7), roam: 'roamC', x: 160, y: 138, k: 0.82, z: 16, dur: 8, delay: -1.4, hopDelay: -0.3 },
  { id: 'p8', src: photo(8), roam: 'roamA', x: 280, y: 156, k: 0.84, z: 16, dur: 5.2, delay: -0.3, hopDelay: 0 },
  { id: 'p9', src: photo(9), roam: 'trip', x: 60, y: 190, k: 0.88, z: 17, dur: 6.6, delay: -3.5, hopDelay: -0.1 },
  { id: 'p10', src: photo(10), roam: 'roamB', x: 230, y: 210, k: 0.9, z: 18, dur: 5.8, delay: -2, hopDelay: -0.2 },
  { id: 'p11', src: photo(11), roam: 'roamA', x: 20, y: 270, k: 0.96, z: 19, dur: 4.4, delay: -1.8, hopDelay: -0.3 },
  { id: 'p12', src: photo(12), roam: 'roamC', x: 170, y: 300, k: 0.98, z: 19, dur: 7.2, delay: -4, hopDelay: 0 },
  { id: 'p13', src: photo(13), roam: 'spin', x: 290, y: 282, k: 0.98, z: 19, dur: 3.8, delay: -1.2, hopDelay: -0.1 },
  { id: 'p14', src: photo(14), roam: 'roamB', x: 320, y: 44, k: 0.68, z: 13, dur: 6.2, delay: -1.6, hopDelay: -0.2 },
  { id: 'p15', src: photo(15), roam: 'roamC', x: 100, y: 40, k: 0.68, z: 13, dur: 8.4, delay: -3.2, hopDelay: -0.3 },
  { id: 'p16', src: photo(16), roam: 'spin', x: 310, y: 214, k: 0.92, z: 18, dur: 3.6, delay: -2, hopDelay: 0 },
  { id: 'p17', src: photo(17), roam: 'trip', x: 120, y: 248, k: 0.94, z: 19, dur: 6.8, delay: -2.6, hopDelay: -0.1 },
  { id: 'p18', src: photo(18), roam: 'roamB', x: 90, y: 160, k: 0.84, z: 16, dur: 5.6, delay: -2.2, hopDelay: -0.2 },
];

/** The user's own runner, centre stage (design x 150, y 520 → 230 in the crowd area). */
export const YOU = { x: 150, y: 230, z: 30 } as const;

/** Design height of the crowd area; it scales down on shorter screens. */
export const CROWD_H = 400;

/** The three faces that pop out of the opened gift. */
export const GIFT_FACES: readonly string[] = [photo(3), photo(2), photo(12)];

/** Team size including the user (the design says "15 chú lùn Noel"; the team grew since). */
export const TEAM_SIZE = CREW.length + 1;
