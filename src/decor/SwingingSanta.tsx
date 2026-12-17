import { useState, type CSSProperties } from 'react';
import { useAnim, useReducedMotion } from '../lib/motion';
import { SANTA, SANTA_FACE } from './characters';
import { FaceDisc } from './FaceDisc';

type Size = 'sm' | 'md' | 'lg';

const SIZES: Record<Size, { box: string; rope: string; swing: string; kick: string }> = {
  sm: { box: 'w-16', rope: 'h-[26px] w-[2px]', swing: '2.4s', kick: '1.2s' },
  md: { box: 'w-20', rope: 'h-6 w-[3px]', swing: '2.6s', kick: '1.3s' },
  // lg shrinks to md on short screens so the welcome content still fits on 360×640.
  lg: { box: 'w-[100px] short:w-20', rope: 'h-10 w-[3px] short:h-6', swing: '2.8s', kick: '1.4s' },
};

interface Props {
  size: Size;
  className?: string;
  /** Object URL of the user's face; replaces Santa's drawn face when set. */
  faceUrl?: string | null;
}

/** Santa hanging from a rope (§6.3). Tap for a big swing (easter egg). */
export function SwingingSanta({ size, className = '', faceUrl = null }: Props) {
  const anim = useAnim();
  const reduced = useReducedMotion();
  const [bigSwing, setBigSwing] = useState(false);
  const s = SIZES[size];
  const style = { '--swing-dur': s.swing, '--kick-dur': s.kick, transformOrigin: '50% 0' } as CSSProperties;

  return (
    <div
      aria-hidden="true"
      data-decor="santa"
      className={`pointer-events-none absolute top-0 ${s.box} ${anim(bigSwing ? 'anim-swing-big' : 'anim-swing')} ${className}`}
      style={style}
      onAnimationEnd={(e) => {
        if (e.animationName === 'swing-big') setBigSwing(false);
      }}
    >
      <div className={`mx-auto bg-[#C9A36B] ${s.rope}`} />
      <svg
        viewBox="0 0 100 150"
        className="pointer-events-auto block h-auto w-full min-h-[44px] cursor-pointer select-none [-webkit-tap-highlight-color:transparent]"
        onPointerDown={() => {
          if (!reduced) setBigSwing(true);
        }}
      >
        {/* Layers are constant markup from characters.ts, shared with the PNG export. */}
        <g dangerouslySetInnerHTML={{ __html: SANTA.back }} />
        <g className={anim('anim-kick')} data-decor="kick" dangerouslySetInnerHTML={{ __html: SANTA.legs }} />
        <g dangerouslySetInnerHTML={{ __html: SANTA.body }} />
        {faceUrl ? (
          <>
            <FaceDisc slot={SANTA_FACE} href={faceUrl} />
            <g dangerouslySetInnerHTML={{ __html: SANTA.faceTop }} />
          </>
        ) : (
          <g dangerouslySetInnerHTML={{ __html: SANTA.head }} />
        )}
      </svg>
    </div>
  );
}
