import { useEffect, useState } from 'react';
import { useFlow } from '../app/store';
import { Button } from '../components/Button';
import { ArrowRightIcon, LockIcon } from '../components/icons';
import { InAppBanner } from '../components/InAppBanner';
import { Screen } from '../components/Screen';
import { Garland } from '../decor/Garland';
import { SnowGround } from '../decor/Hills';
import { Moon } from '../decor/Moon';
import { RunningReindeer } from '../decor/RunningReindeer';
import { Snowfall } from '../decor/Snowfall';
import { SwingingSanta } from '../decor/SwingingSanta';
import { loadBonus } from '../features/bonus/quiz';
import { prefetchModelFiles } from '../features/face/vision';
import { CrewBackdrop } from '../features/team/CrewBackdrop';
import { useAnim } from '../lib/motion';

const CREST = 'var(--welcome-crest)';
/** Floating decorations: emoji, left %, top px, animation delay. */
const FLOATERS = [
  { id: 'tree', glyph: '🎄', left: '6%', top: 392, delay: 0 },
  { id: 'star', glyph: '⭐', left: '71%', top: 122, delay: -0.4 },
  { id: 'gift', glyph: '🎁', left: '22%', top: 440, delay: -0.8 },
  { id: 'bell', glyph: '🔔', left: '84%', top: 400, delay: -0.2 },
] as const;

/** First screen: a loud, playful Merry Xmas landing page. Everything starts from here. */
export function Landing() {
  const anim = useAnim();
  const go = useFlow((s) => s.go);
  const restart = useFlow((s) => s.restart);
  // A bonus game result saved on this device from an earlier visit.
  const [hasSaved, setHasSaved] = useState(() => loadBonus().phase !== 'offer');
  // Download MediaPipe wasm + models in idle time so the photo step feels instant.
  useEffect(() => prefetchModelFiles(), []);
  // TODO: if anonymous page-view counting is ever added, it must never touch image data.

  const start = () => {
    go('permissions');
  };

  return (
    <Screen label="Merry Xmas">
      <Moon />
      <Snowfall count={34} />
      <Garland />
      <SwingingSanta size="md" className="left-[26px]" />
      <SnowGround crest={CREST} />
      <CrewBackdrop top="56%" />
      <RunningReindeer width={104} restX={40} crest={CREST} />
      <RunningReindeer width={76} restX={240} delay={-8} opacity={0.85} crest={CREST} />

      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1]">
        {FLOATERS.map((f) => (
          <div
            key={f.id}
            className={`absolute text-[34px] ${anim('anim-pop')}`}
            style={{ left: f.left, top: f.top, animationDelay: `${f.delay}s` }}
          >
            {f.glyph}
          </div>
        ))}
      </div>

      <InAppBanner />
      <div className="relative z-10 flex flex-1 flex-col items-center px-6 pb-[calc(28px+var(--safe-bottom))] pt-[calc(150px+var(--safe-top))] text-center short:pb-[calc(16px+var(--safe-bottom))] short:pt-[calc(110px+var(--safe-top))]">
        <div className="rounded-full bg-[rgba(242,193,78,.16)] px-3 py-1 text-[13px] font-semibold text-gold-400">Thiệp Noel 2026</div>
        <h1 className="title-script m-0 mt-2 text-[46px] leading-[1.15] short:text-[38px]">
          <span className={`inline-block ${anim('anim-pop')}`}>Merry</span>{' '}
          <span className={`inline-block text-gold-400 ${anim('anim-pop')}`} style={{ animationDelay: '-.35s' }}>
            Xmas!
          </span>
        </h1>
        <p className="balance mb-0 mt-2 max-w-[300px] text-base leading-[1.55] text-mist-200">
          Mở thiệp chúc mừng Giáng sinh, đoán quà trúng thưởng và lắc quẻ đầu năm 2027 với mặt bạn trong quả cầu tuyết.
        </p>
        <div className="min-h-6 flex-1" />
        <Button onClick={start} iconAfter={<ArrowRightIcon size={20} />}>
          Bắt đầu nào
        </Button>
        <p className="m-0 mt-3 flex items-center gap-2 rounded-full bg-snow-100 px-3 py-1 text-[13px] font-medium text-ink-700">
          <LockIcon size={16} />
          <span>Ảnh của bạn chỉ xử lý trên máy, không lưu lại</span>
        </p>
        {hasSaved && (
          <button
            type="button"
            onClick={() => {
              restart();
              setHasSaved(false);
            }}
            className="mt-2 rounded-full bg-night-900/85 px-3 py-1.5 text-[13px] font-semibold text-gold-400 underline underline-offset-2"
          >
            Xoá kết quả cũ, chơi lại từ đầu
          </button>
        )}
      </div>
    </Screen>
  );
}
