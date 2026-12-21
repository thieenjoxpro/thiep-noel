import type { CSSProperties } from 'react';
import { useAnim } from '../../lib/motion';
import { CREW, YOU } from './crew';
import { CrewFigure, YouFigure } from './Elf';

const MAX_X = 320;
const MAX_Y = 300;

/** Positions are design-space numbers turned into fractions of the free area, so the crowd fills any screen. */
const spot = (x: number, y: number, h: number): CSSProperties => ({
  left: `calc((100% - 70px) * ${x / MAX_X})`,
  top: `calc((100% - ${h}px) * ${y / MAX_Y})`,
});

interface Props {
  /** The cut-out face; shows the user among the crew when set. */
  faceUrl?: string | null;
  showYou?: boolean;
  /** Fades the crowd so content on top stays readable. */
  dim?: boolean;
  /** Where the free area starts, e.g. "30%" to keep the header clear. */
  top?: string;
}

/** The whole crew running around loose on the lower part of the screen (behind the content). */
export function CrewBackdrop({ faceUrl = null, showYou = false, dim = false, top = '0px' }: Props) {
  const anim = useAnim();
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-x-0 bottom-0 z-[1] ${dim ? 'opacity-35' : ''}`}
      style={{ top }}
    >
      {CREW.map((m) => (
        <div
          key={m.id}
          className={`absolute ${anim(`anim-${m.roam}`)}`}
          style={{ ...spot(m.x, m.y, 118 * m.k), zIndex: m.z, animationDuration: `${m.dur}s`, animationDelay: `${m.delay}s` }}
        >
          <div style={{ transform: `scale(${m.k})`, transformOrigin: '50% 100%' }}>
            <div className={anim('anim-hop')} style={{ animationDelay: `${m.hopDelay}s` } as CSSProperties}>
              <CrewFigure src={m.src} />
            </div>
          </div>
        </div>
      ))}
      {showYou && (
        <div
          className={`absolute ${anim('anim-roamA')}`}
          style={{ ...spot(YOU.x * 0.9, YOU.y, 150), zIndex: YOU.z, animationDuration: '5s' }}
        >
          <div className={anim('anim-cheer')}>
            <YouFigure faceUrl={faceUrl} />
          </div>
        </div>
      )}
    </div>
  );
}
