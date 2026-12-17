import type { CSSProperties } from 'react';
import { useAnim } from '../lib/motion';
import { DEER, DEER_FACE } from './characters';
import { FaceDisc } from './FaceDisc';

interface Props {
  /** Rendered width in px; height is width × 100/130. */
  width: number;
  /** Animation delay in seconds (negative = start mid-run). */
  delay?: number;
  /** Resting x (px) used when motion is reduced. */
  restX: number;
  /** CSS length: distance of the snow crest from the bottom of the screen. */
  crest: string;
  opacity?: number;
  duration?: number;
  /** Object URL of the user's face; replaces the drawn head when set. */
  faceUrl?: string | null;
}

/**
 * Reindeer running back and forth on the snow (§6.4).
 * Hooves are at y=90 of the 100-tall viewBox, i.e. 10% of the height above the
 * element's bottom edge. We sink them 10px into the snow so they never float on
 * the slightly curved hill crest near the screen edges.
 */
export function RunningReindeer({ width, delay = 0, restX, crest, opacity = 1, duration = 16, faceUrl = null }: Props) {
  const anim = useAnim();
  const height = (width * 100) / 130;
  const hoofLift = height * 0.1;
  const style = {
    // --deer-scale shrinks the deer on short screens; the hoof offset scales with it.
    bottom: `calc(${crest} - 10px - ${hoofLift.toFixed(1)}px * var(--deer-scale))`,
    opacity,
    transform: `translateX(${restX}px)`,
    animationDelay: `${delay}s`,
    '--run-dur': `${duration}s`,
  } as CSSProperties;

  return (
    <div
      aria-hidden="true"
      data-decor="reindeer"
      className={`pointer-events-none absolute left-0 ${anim('anim-run')}`}
      style={style}
    >
      <div className={anim('anim-hop')}>
        <svg
          viewBox="0 0 130 100"
          className="block"
          style={{ width: `calc(${width}px * var(--deer-scale))`, height: `calc(${height.toFixed(1)}px * var(--deer-scale))` }}
        >
          {/* Layers are constant markup from characters.ts, shared with the PNG export. */}
          <g dangerouslySetInnerHTML={{ __html: faceUrl ? DEER.faceAntlers : DEER.antlers }} />
          <g className={anim('anim-leg anim-leg-late')} dangerouslySetInnerHTML={{ __html: DEER.legsBack }} />
          <g className={anim('anim-leg')} dangerouslySetInnerHTML={{ __html: DEER.legsFront }} />
          <g dangerouslySetInnerHTML={{ __html: DEER.body }} />
          {faceUrl ? (
            <>
              <FaceDisc slot={DEER_FACE} href={faceUrl} />
              <g dangerouslySetInnerHTML={{ __html: DEER.faceTop }} />
            </>
          ) : (
            <g dangerouslySetInnerHTML={{ __html: DEER.head }} />
          )}
        </svg>
      </div>
    </div>
  );
}
