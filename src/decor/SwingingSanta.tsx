import { useState, type CSSProperties } from 'react';
import { useAnim, useReducedMotion } from '../lib/motion';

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
}

/** Santa hanging from a rope (§6.3). Tap for a big swing (easter egg). */
export function SwingingSanta({ size, className = '' }: Props) {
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
        <line x1="50" y1="0" x2="50" y2="34" stroke="#C9A36B" strokeWidth="3" />
        <path d="M34 74 L47 14 M66 74 L53 30" stroke="#D4252F" strokeWidth="11" strokeLinecap="round" />
        <circle cx="48" cy="12" r="6" fill="#FFF8EC" />
        <circle cx="52" cy="28" r="6" fill="#FFF8EC" />
        <g className={anim('anim-kick')} data-decor="kick">
          <rect x="36" y="112" width="11" height="20" fill="#B81D26" />
          <rect x="53" y="112" width="11" height="20" fill="#B81D26" />
          <ellipse cx="40" cy="134" rx="9" ry="6" fill="#1E1E24" />
          <ellipse cx="60" cy="134" rx="9" ry="6" fill="#1E1E24" />
        </g>
        <ellipse cx="50" cy="96" rx="24" ry="26" fill="#D4252F" />
        <rect x="46" y="72" width="8" height="46" rx="3" fill="#FFF8EC" />
        <rect x="26" y="94" width="48" height="9" fill="#1E1E24" />
        <rect x="43" y="92" width="14" height="13" rx="2" fill="none" stroke="#F2C14E" strokeWidth="2.5" />
        <path d="M35 46 Q48 18 70 22 L72 28 Q60 30 65 46 Z" fill="#D4252F" />
        <circle cx="71" cy="22" r="5" fill="#FFF8EC" />
        <circle cx="50" cy="56" r="14" fill="#F2C9A5" />
        <rect x="33" y="42" width="34" height="9" rx="4.5" fill="#FFF8EC" />
        <circle cx="45" cy="55" r="1.8" fill="#2B1B12" />
        <circle cx="55" cy="55" r="1.8" fill="#2B1B12" />
        <circle cx="41" cy="60" r="3" fill="#F29A9A" opacity=".7" />
        <circle cx="59" cy="60" r="3" fill="#F29A9A" opacity=".7" />
        <path d="M36 58 Q36 82 50 86 Q64 82 64 58 Q57 66 50 66 Q43 66 36 58 Z" fill="#FFFFFF" />
        <circle cx="50" cy="61" r="2.6" fill="#E7A987" />
        <path
          d="M42 64 Q46 60 50 64 Q54 60 58 64 Q54 68 50 66 Q46 68 42 64 Z"
          fill="#FFFFFF"
          stroke="#E3DED3"
          strokeWidth=".8"
        />
      </svg>
    </div>
  );
}
