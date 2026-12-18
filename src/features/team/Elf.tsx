import type { CSSProperties } from 'react';
import { useAnim } from '../../lib/motion';
import { CROWN_PATH, HAT_PATH } from './shapes';


export function SantaHat({ width, style }: { width: number; style?: CSSProperties }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 120 72" width={width} className="absolute" style={style}>
      <path d={HAT_PATH} fill="#D4252F" />
      <rect x="2" y="56" width="116" height="16" rx="8" fill="#FFF8EC" />
      <circle cx="106" cy="24" r="9" fill="#FFF8EC" />
    </svg>
  );
}

/** A colleague face with a Santa hat (gift pop-out, fortune card). */
export function HattedFace({ src, size, border = '3px solid #FFF8EC', background }: {
  src: string | null;
  size: number;
  border?: string;
  background?: string;
}) {
  return (
    <div className="relative flex-none" style={{ width: size, height: size }}>
      {src ? (
        <img
          src={src}
          alt=""
          className="block h-full w-full rounded-full object-cover"
          style={{ border, background, boxSizing: 'border-box' }}
        />
      ) : (
        <div className="h-full w-full rounded-full" style={{ border, background, boxSizing: 'border-box' }} />
      )}
      <SantaHat width={size * 0.98} style={{ left: size * -0.04, top: size * -0.3 }} />
    </div>
  );
}

/** One running elf of the team: legs, red suit, face, hat. 70×118 at scale 1. */
export function CrewFigure({ src }: { src: string }) {
  const anim = useAnim();
  return (
    <div className="relative h-[118px] w-[70px]">
      <div className={`absolute left-[24px] top-[96px] h-[18px] w-[7px] origin-top rounded-[3px] bg-[#1E1E24] ${anim('anim-legs')}`} />
      <div className={`absolute left-[39px] top-[96px] h-[18px] w-[7px] origin-top rounded-[3px] bg-[#1E1E24] ${anim('anim-legs anim-legs-late')}`} />
      <div className="absolute left-[15px] top-[62px] h-[38px] w-[40px] rounded-[14px_14px_10px_10px] bg-red-600" />
      <div className="absolute left-[32px] top-[64px] h-[34px] w-[6px] bg-cream-50" />
      <div className="absolute left-[15px] top-[84px] h-[6px] w-[40px] bg-[#1E1E24]" />
      <img
        src={src}
        alt=""
        loading="lazy"
        className="absolute left-[7px] top-[12px] h-14 w-14 rounded-full border-[2.5px] border-cream-50 object-cover"
      />
      <SantaHat width={62} style={{ left: 5, top: -8 }} />
    </div>
  );
}

/** The user: bigger, gold crown, "Bạn đây!" tag. 92×150. */
export function YouFigure({ faceUrl }: { faceUrl: string | null }) {
  const anim = useAnim();
  return (
    <div className="relative h-[150px] w-[92px]">
      <div className={`absolute left-[32px] top-[124px] h-[22px] w-[9px] origin-top rounded bg-[#1E1E24] ${anim('anim-legs')}`} />
      <div className={`absolute left-[51px] top-[124px] h-[22px] w-[9px] origin-top rounded bg-[#1E1E24] ${anim('anim-legs anim-legs-late')}`} />
      <div className="absolute left-[20px] top-[82px] h-[48px] w-[52px] rounded-[18px_18px_12px_12px] bg-red-600" />
      <div className="absolute left-[43px] top-[84px] h-[44px] w-[7px] bg-cream-50" />
      <div className="absolute left-[20px] top-[110px] h-[7px] w-[52px] bg-[#1E1E24]" />
      <div className="absolute left-[8px] top-[14px] h-[76px] w-[76px] overflow-hidden rounded-full border-[3px] border-gold-400 bg-[#F2D2B6] shadow-[0_0_0_5px_rgba(242,193,78,.3)]">
        {faceUrl && <img src={faceUrl} alt="Khuôn mặt của bạn" className="h-full w-full object-cover" />}
      </div>
      <svg aria-hidden="true" width="56" height="30" viewBox="0 0 56 30" className="absolute left-[18px] top-[-12px]">
        <path d={CROWN_PATH} fill="#F2C14E" stroke="#C99A2E" strokeWidth="2" strokeLinejoin="round" />
        <circle cx="28" cy="16" r="3.5" fill="#D4252F" />
      </svg>
      <div className="absolute left-1/2 top-[-38px] -translate-x-1/2 whitespace-nowrap rounded-full bg-gold-400 px-2.5 py-[3px] text-xs font-bold text-night-900">
        Bạn đây!
      </div>
    </div>
  );
}
