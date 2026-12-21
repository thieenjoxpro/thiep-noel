import { useEffect } from 'react';
import { Button } from '../components/Button';
import { ArrowRightIcon } from '../components/icons';
import { Screen } from '../components/Screen';
import { Garland } from '../decor/Garland';
import { Snowfall } from '../decor/Snowfall';
import { useMusic } from '../features/music/musicStore';
import { CrewBackdrop } from '../features/team/CrewBackdrop';
import { YouFigure } from '../features/team/Elf';
import { useFlow } from '../app/store';
import { useBitmapUrl } from '../lib/image/useBitmapUrl';
import { useAnim } from '../lib/motion';

const CONFETTI_COLORS = ['#FF5A5F', '#F2C14E', '#4CC38A', '#6CB8FF', '#FFF8EC'] as const;
const CONFETTI = Array.from({ length: 28 }, (_, i) => ({
  id: `c${i}`,
  left: `${(i * 23) % 96}%`,
  top: (i * 47) % 300,
  color: CONFETTI_COLORS[i % 5],
  rot: i * 37,
  delay: -(i % 7) * 0.6,
}));
const BEAMS = [-28, 0, 28] as const;

/** Hall of fame for the player who guessed the owner and the gift: their own face on stage, theme music on. */
export function Honor({ onNext }: { onNext(): void }) {
  const anim = useAnim();
  const face = useFlow((s) => s.face) ?? null;
  const faceUrl = useBitmapUrl(face);

  // The tap on "Tiếp tục" just before is the user gesture that lets the theme play.
  useEffect(() => {
    void useMusic.getState().playTheme();
    return () => useMusic.getState().stopTheme();
  }, []);

  return (
    <Screen label="Vinh danh người chiến thắng">
      <Snowfall count={20} seed={11} />
      <Garland />
      {/* Stage lights sweeping over the winner. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[70%]">
        {BEAMS.map((deg) => (
          <div
            key={deg}
            className={`absolute left-1/2 top-[-10px] h-full w-[180px] origin-top -translate-x-1/2 ${anim('anim-beam')}`}
            style={{
              rotate: `${deg}deg`,
              background: 'linear-gradient(to bottom, rgba(255,248,236,.34), rgba(255,248,236,0))',
              clipPath: 'polygon(46% 0, 54% 0, 100% 100%, 0 100%)',
              animationDelay: `${deg / 30}s`,
            }}
          />
        ))}
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[2]">
        {CONFETTI.map((c) => (
          <div
            key={c.id}
            className={`absolute h-3 w-2 rounded-[2px] ${anim('anim-confetti')}`}
            style={{ left: c.left, top: c.top, background: c.color, rotate: `${c.rot}deg`, animationDelay: `${c.delay}s` }}
          />
        ))}
      </div>
      <CrewBackdrop top="62%" />

      <div className="relative z-10 flex flex-1 flex-col items-center px-6 pb-[calc(28px+var(--safe-bottom))] pt-[calc(64px+var(--safe-top))] text-center short:pb-[calc(16px+var(--safe-bottom))] short:pt-[calc(40px+var(--safe-top))]">
        <div className={`rounded-full bg-gold-400 px-4 py-1 text-sm font-bold tracking-wide text-night-900 ${anim('anim-pop')}`}>
          TẬP HỢP!
        </div>
        <h1 className="title-script mb-1 mt-3 text-[34px] leading-[1.25] short:text-[28px]">Vinh danh người chiến thắng</h1>
        <p className="balance m-0 text-[15px] leading-normal text-mist-200">
          Đoán trúng cả chủ nhân lẫn món quà. Bạn nhận thêm 1 phần quà nữa!
        </p>

        <div className={`mt-16 ${anim('anim-cheer')} short:mt-14`}>
          <YouFigure faceUrl={faceUrl} />
        </div>
        <div aria-hidden="true" className="-mt-2 h-4 w-[170px] rounded-[50%] bg-[rgba(0,0,0,.35)]" />
        <div className="mt-3 w-[210px] rounded-t-2xl bg-gold-400 py-3 text-lg font-bold text-night-900">Hạng nhất</div>

        <p className="balance mb-0 mt-3 rounded-2xl bg-night-900/85 px-3 py-1.5 text-sm font-semibold text-gold-400">Chụp màn hình này gửi Thiện để nhận quà nhé!</p>
        <div className="min-h-4 flex-1" />
        <Button onClick={onNext} iconAfter={<ArrowRightIcon size={20} />}>
          Tiếp tục
        </Button>
      </div>
    </Screen>
  );
}
