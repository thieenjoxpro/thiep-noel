import type { CSSProperties } from 'react';
import { useAnim } from '../lib/motion';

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
}

/**
 * Reindeer running back and forth on the snow (§6.4).
 * Hooves are at y=90 of the 100-tall viewBox, i.e. 10% of the height above the
 * element's bottom edge. We sink them 10px into the snow so they never float on
 * the slightly curved hill crest near the screen edges.
 */
export function RunningReindeer({ width, delay = 0, restX, crest, opacity = 1, duration = 16 }: Props) {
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
          <path
            d="M96 24 L90 8 M93 16 L85 12 M90 8 L92 2 M104 24 L108 8 M106 16 L114 12 M108 8 L105 2"
            fill="none"
            stroke="#D9B98C"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <g className={anim('anim-leg anim-leg-late')}>
            <path d="M40 60 L36 90 M48 60 L50 90" stroke="#6E4325" strokeWidth="5" strokeLinecap="round" />
          </g>
          <g className={anim('anim-leg')}>
            <path d="M80 60 L84 90 M88 60 L86 90" stroke="#6E4325" strokeWidth="5" strokeLinecap="round" />
          </g>
          <ellipse cx="22" cy="46" rx="6" ry="4" fill="#FFF8EC" />
          <ellipse cx="60" cy="52" rx="36" ry="16" fill="#9A6238" />
          <ellipse cx="62" cy="60" rx="26" ry="7" fill="#C99766" />
          <path d="M80 50 L92 26 L106 30 L94 56 Z" fill="#9A6238" />
          <ellipse cx="92" cy="24" rx="6" ry="3" fill="#7E4E2B" transform="rotate(-30 92 24)" />
          <ellipse cx="102" cy="30" rx="13" ry="10" fill="#9A6238" />
          <ellipse cx="113" cy="34" rx="8" ry="6" fill="#C99766" />
          {/* Dark brown nose on purpose (no trademarked red nose). */}
          <circle cx="120" cy="33" r="3.5" fill="#3A2416" />
          <circle cx="101" cy="27" r="2" fill="#2B1B12" />
          <path d="M85 44 Q93 50 99 44" fill="none" stroke="#D4252F" strokeWidth="5" />
          <circle cx="92" cy="51" r="4" fill="#F2C14E" />
        </svg>
      </div>
    </div>
  );
}
