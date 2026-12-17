import { useId } from 'react';
import { FACE_FILL, type FaceSlot } from './characters';

/**
 * The user's face, clipped to a circle inside a decor SVG. `href` is an object URL
 * of the in-memory face bitmap (see useBitmapUrl); it never leaves the page.
 */
export function FaceDisc({ slot, href }: { slot: FaceSlot; href: string }) {
  // useId contains colons, which are awkward inside url(#…).
  const id = `face-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const { cx, cy, r } = slot;
  return (
    <g data-decor="face">
      <clipPath id={id}>
        <circle cx={cx} cy={cy} r={r} />
      </clipPath>
      <circle cx={cx} cy={cy} r={r} fill={FACE_FILL} />
      <image
        href={href}
        x={cx - r}
        y={cy - r}
        width={r * 2}
        height={r * 2}
        clipPath={`url(#${id})`}
        preserveAspectRatio="xMidYMid slice"
      />
    </g>
  );
}
