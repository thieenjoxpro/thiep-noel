import type { ReactNode } from 'react';
import { useAnim } from '../lib/motion';

interface Props {
  swaying?: boolean;
  /** Ring background; defaults to the glassy radial gradient. */
  background?: string;
  className?: string;
  children?: ReactNode;
}

/** Christmas bauble: string, loop, cap and a 232px ring (§6.5). Size follows `--bauble`. */
export function Bauble({ swaying = false, background, className = '', children }: Props) {
  const anim = useAnim();
  return (
    <div
      className={`flex flex-col items-center [transform-origin:50%_0] ${swaying ? anim('anim-sway') : ''} ${className}`}
      data-decor={swaying ? 'bauble' : undefined}
    >
      <div aria-hidden="true" className="h-4 w-0.5 bg-[#C9A36B]" />
      <div
        aria-hidden="true"
        className="h-[9px] w-3.5 rounded-t-[7px] border-2 border-b-0 border-gold-400"
      />
      <div
        aria-hidden="true"
        className="relative z-[1] -mb-1.5 h-4 w-[46px] rounded bg-gold-400 shadow-[inset_0_-4px_0_#C99A2E]"
      />
      <div
        className="relative flex flex-col items-center justify-center gap-2.5 overflow-hidden rounded-full border-[5px] border-gold-400"
        style={{
          width: 'var(--bauble)',
          height: 'var(--bauble)',
          background: background ?? 'radial-gradient(circle at 35% 30%, #1F4A73, #12304D 70%)',
          boxShadow: '0 0 0 8px rgba(242,193,78,.12), 0 20px 40px rgba(0,0,0,.4)',
        }}
      >
        {children}
      </div>
    </div>
  );
}
