/**
 * SVG markup for Santa and the reindeer, split into layers so the same shapes
 * feed both the animated DOM decor (some layers get animation classes) and the
 * exported PNG (all layers stacked in a static pose).
 *
 * Constant, trusted strings only: no user data is ever interpolated here. The
 * user's face is drawn separately into the `*_FACE` circle.
 */

export interface FaceSlot {
  cx: number;
  cy: number;
  r: number;
}

/* ---------- Santa, viewBox 0 0 100 150 ---------- */

export const SANTA_VIEWBOX = { w: 100, h: 150 } as const;

export const SANTA = {
  back: `<line x1="50" y1="0" x2="50" y2="34" stroke="#C9A36B" stroke-width="3"/>
<path d="M34 74 L47 14 M66 74 L53 30" stroke="#D4252F" stroke-width="11" stroke-linecap="round"/>
<circle cx="48" cy="12" r="6" fill="#FFF8EC"/>
<circle cx="52" cy="28" r="6" fill="#FFF8EC"/>`,
  legs: `<rect x="36" y="112" width="11" height="20" fill="#B81D26"/>
<rect x="53" y="112" width="11" height="20" fill="#B81D26"/>
<ellipse cx="40" cy="134" rx="9" ry="6" fill="#1E1E24"/>
<ellipse cx="60" cy="134" rx="9" ry="6" fill="#1E1E24"/>`,
  body: `<ellipse cx="50" cy="96" rx="24" ry="26" fill="#D4252F"/>
<rect x="46" y="72" width="8" height="46" rx="3" fill="#FFF8EC"/>
<rect x="26" y="94" width="48" height="9" fill="#1E1E24"/>
<rect x="43" y="92" width="14" height="13" rx="2" fill="none" stroke="#F2C14E" stroke-width="2.5"/>
<path d="M35 46 Q48 18 70 22 L72 28 Q60 30 65 46 Z" fill="#D4252F"/>
<circle cx="71" cy="22" r="5" fill="#FFF8EC"/>`,
  /** Drawn head when there is no user face. */
  head: `<circle cx="50" cy="56" r="14" fill="#F2C9A5"/>
<rect x="33" y="42" width="34" height="9" rx="4.5" fill="#FFF8EC"/>
<circle cx="45" cy="55" r="1.8" fill="#2B1B12"/>
<circle cx="55" cy="55" r="1.8" fill="#2B1B12"/>
<circle cx="41" cy="60" r="3" fill="#F29A9A" opacity=".7"/>
<circle cx="59" cy="60" r="3" fill="#F29A9A" opacity=".7"/>
<path d="M36 58 Q36 82 50 86 Q64 82 64 58 Q57 66 50 66 Q43 66 36 58 Z" fill="#FFFFFF"/>
<circle cx="50" cy="61" r="2.6" fill="#E7A987"/>
<path d="M42 64 Q46 60 50 64 Q54 60 58 64 Q54 68 50 66 Q46 68 42 64 Z" fill="#FFFFFF" stroke="#E3DED3" stroke-width=".8"/>`,
  /** Hat brim laid over the user's face, on the hairline. */
  faceTop: `<rect x="29" y="38" width="42" height="10" rx="5" fill="#FFF8EC"/>`,
} as const;

/** Where the user's face goes on Santa (replaces `head`). */
export const SANTA_FACE: FaceSlot = { cx: 50, cy: 58, r: 20 };

/* ---------- Reindeer, viewBox 0 0 130 100, facing right ---------- */

export const DEER_VIEWBOX = { w: 130, h: 100 } as const;

export const DEER = {
  antlers: `<path d="M96 24 L90 8 M93 16 L85 12 M90 8 L92 2 M104 24 L108 8 M106 16 L114 12 M108 8 L105 2" fill="none" stroke="#D9B98C" stroke-width="3.2" stroke-linecap="round"/>`,
  legsBack: `<path d="M40 60 L36 90 M48 60 L50 90" stroke="#6E4325" stroke-width="5" stroke-linecap="round"/>`,
  legsFront: `<path d="M80 60 L84 90 M88 60 L86 90" stroke="#6E4325" stroke-width="5" stroke-linecap="round"/>`,
  body: `<ellipse cx="22" cy="46" rx="6" ry="4" fill="#FFF8EC"/>
<ellipse cx="60" cy="52" rx="36" ry="16" fill="#9A6238"/>
<ellipse cx="62" cy="60" rx="26" ry="7" fill="#C99766"/>
<path d="M80 50 L92 26 L106 30 L94 56 Z" fill="#9A6238"/>`,
  /** Drawn head when there is no user face. Dark brown nose on purpose (no trademarked red nose). */
  head: `<ellipse cx="92" cy="24" rx="6" ry="3" fill="#7E4E2B" transform="rotate(-30 92 24)"/>
<ellipse cx="102" cy="30" rx="13" ry="10" fill="#9A6238"/>
<ellipse cx="113" cy="34" rx="8" ry="6" fill="#C99766"/>
<circle cx="120" cy="33" r="3.5" fill="#3A2416"/>
<circle cx="101" cy="27" r="2" fill="#2B1B12"/>
<path d="M85 44 Q93 50 99 44" fill="none" stroke="#D4252F" stroke-width="5"/>
<circle cx="92" cy="51" r="4" fill="#F2C14E"/>`,
  /** Antlers rising from the top of a front-facing (user) face. */
  faceAntlers: `<path d="M97 18 L91 5 M94 11 L86 8 M91 5 L93 0 M111 18 L117 5 M114 11 L122 8 M117 5 L115 0" fill="none" stroke="#D9B98C" stroke-width="3.2" stroke-linecap="round"/>`,
  /** Ears and collar laid over the user's face. */
  faceTop: `<ellipse cx="83" cy="22" rx="6" ry="3" fill="#7E4E2B" transform="rotate(-25 83 22)"/>
<ellipse cx="125" cy="22" rx="6" ry="3" fill="#7E4E2B" transform="rotate(25 125 22)"/>
<path d="M88 50 Q96 56 104 50" fill="none" stroke="#D4252F" stroke-width="5"/>
<circle cx="96" cy="57" r="4" fill="#F2C14E"/>`,
} as const;

/** Where the user's face goes on a reindeer (replaces `head` and `antlers`). */
export const DEER_FACE: FaceSlot = { cx: 104, cy: 32, r: 19 };

/** Skin tone shown under a face cutout so transparent edges do not show the sky. */
export const FACE_FILL = '#F2D2B6';

/** Static Santa, for the export. `withFace` swaps the drawn head for the face slot's overlays. */
export function santaMarkup(withFace: boolean): string {
  return [SANTA.back, SANTA.legs, SANTA.body, withFace ? '' : SANTA.head].join('');
}

export function deerMarkup(withFace: boolean): string {
  return [withFace ? DEER.faceAntlers : DEER.antlers, DEER.legsBack, DEER.legsFront, DEER.body, withFace ? '' : DEER.head].join(
    '',
  );
}

/** Wraps layers into a standalone SVG document (for drawing onto a canvas). */
export function svgDocument(inner: string, w: number, h: number): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${inner}</svg>`;
}
