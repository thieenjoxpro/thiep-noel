import { useEffect, useState } from 'react';
import { useFlow } from '../app/store';
import { Button } from '../components/Button';
import { ArrowRightIcon, LockIcon } from '../components/icons';
import { InAppBanner } from '../components/InAppBanner';
import { MusicButton } from '../components/MusicButton';
import { Screen } from '../components/Screen';
import { Garland } from '../decor/Garland';
import { SnowGround } from '../decor/Hills';
import { Moon } from '../decor/Moon';
import { RunningReindeer } from '../decor/RunningReindeer';
import { Snowfall } from '../decor/Snowfall';
import { SwingingSanta } from '../decor/SwingingSanta';
import { prefetchModelFiles } from '../features/face/vision';
import { useMusic } from '../features/music/musicStore';
import { GIFT_FACES } from '../features/team/crew';
import { HattedFace } from '../features/team/Elf';
import { useAnim } from '../lib/motion';

const CREST = 'var(--welcome-crest)';
const TAPS_TO_OPEN = 3;
const HINTS = ['Chạm vào hộp quà 3 lần để mở', 'Hộp đang rung... chạm tiếp!', 'Sắp bung rồi, chạm thêm lần nữa!'] as const;
const CONFETTI_COLORS = ['#FF5A5F', '#F2C14E', '#4CC38A', '#6CB8FF', '#FFF8EC'] as const;
const CONFETTI = Array.from({ length: 18 }, (_, i) => ({
  id: `c${i}`,
  left: `${(i * 23) % 96}%`,
  top: (i * 47) % 300,
  color: CONFETTI_COLORS[i % 5],
  rot: i * 37,
  delay: -(i % 7) * 0.6,
}));
/** Pop-out faces: x, y inside the 390-wide stage, animation offset. */
const POPS = [
  { x: 92, y: 78, delay: 0 },
  { x: 160, y: 58, delay: -0.25 },
  { x: 228, y: 78, delay: -0.5 },
] as const;

function BoxBody() {
  return (
    <>
      <rect x="30" y="96" width="160" height="104" rx="6" fill="#D4252F" />
      <rect x="150" y="96" width="40" height="104" rx="6" fill="#B81D26" />
      <rect x="98" y="96" width="24" height="104" fill="#F2C14E" />
    </>
  );
}

function Lid({ bow }: { bow: boolean }) {
  return (
    <g>
      <rect x="20" y="70" width="180" height="32" rx="6" fill="#E33A43" />
      <rect x="98" y="70" width="24" height="32" fill="#F7D27A" />
      {bow && (
        <>
          <ellipse cx="86" cy="56" rx="26" ry="15" fill="none" stroke="#F2C14E" strokeWidth="10" transform="rotate(-22 86 56)" />
          <ellipse cx="134" cy="56" rx="26" ry="15" fill="none" stroke="#F2C14E" strokeWidth="10" transform="rotate(22 134 56)" />
        </>
      )}
      <circle cx="110" cy="66" r="11" fill="#E0A82E" />
    </g>
  );
}

function ClosedGift({ taps, onTap }: { taps: number; onTap(): void }) {
  const anim = useAnim();
  const level = Math.min(taps, TAPS_TO_OPEN - 1);
  return (
    <div className="flex flex-col items-center text-center">
      <h1 className="title-script mb-2 mt-0 text-[36px] leading-[1.3] short:text-[30px]">Có quà cho bạn nè!</h1>
      <p className="balance m-0 text-base leading-[1.55] text-mist-200">
        Món quà thật đã ở trong tay bạn. Còn món quà này phải tự mở mới thấy.
      </p>
      <button
        type="button"
        aria-label="Chạm để mở hộp quà"
        onClick={onTap}
        className="mt-[22px] rounded-2xl [-webkit-tap-highlight-color:transparent] short:mt-3"
      >
        <div className={anim(`anim-jig${level}`)}>
          <svg aria-hidden="true" viewBox="0 0 220 210" className="block h-auto w-[220px] short:w-[180px]">
            <ellipse cx="110" cy="202" rx="92" ry="8" fill="#000" opacity=".25" />
            <BoxBody />
            <Lid bow />
            <g transform="rotate(-8 178 128)">
              <rect x="160" y="118" width="46" height="28" rx="4" fill="#FFF8EC" />
              <text
                x="183"
                y="137"
                textAnchor="middle"
                fontSize="11"
                fontWeight="700"
                fill="#B81D26"
                fontFamily="'Be Vietnam Pro', system-ui, sans-serif"
              >
                Cho bạn
              </text>
            </g>
          </svg>
        </div>
      </button>
      <div className="mt-3.5 flex gap-2" aria-hidden="true">
        {[0, 1, 2].map((n) => (
          <div key={n} className={`h-2.5 w-2.5 rounded-full ${n < taps ? 'bg-gold-400' : 'bg-[rgba(255,248,236,.25)]'}`} />
        ))}
      </div>
      <p aria-live="polite" className="mb-0 mt-2 text-sm font-semibold text-gold-400">
        {HINTS[level]}
      </p>
    </div>
  );
}

function OpenedGift() {
  const anim = useAnim();
  const go = useFlow((s) => s.go);
  return (
    <>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {CONFETTI.map((c) => (
          <div
            key={c.id}
            className={`absolute h-3 w-2 rounded-[2px] ${anim('anim-confetti')}`}
            style={{ left: c.left, top: c.top, background: c.color, rotate: `${c.rot}deg`, animationDelay: `${c.delay}s` }}
          />
        ))}
      </div>
      <h1 className="title-script m-0 text-center text-[34px] leading-[1.3] short:text-[30px]">Ho ho ho!</h1>

      {/* 390×250 stage from the design, scaled down on short screens. */}
      <div aria-hidden="true" className="relative left-1/2 h-[250px] w-[390px] max-w-none flex-none -translate-x-1/2 short:-my-6 short:scale-[.8]">
        {POPS.map((p, i) => (
          <div
            key={GIFT_FACES[i]}
            className={`absolute w-[66px] ${anim('anim-pop')}`}
            style={{ left: p.x, top: p.y, animationDelay: `${p.delay}s` }}
          >
            <svg viewBox="0 0 16 44" width="16" height="44" className="absolute left-[25px] top-[58px]">
              <path d="M8 0 L1 6 L15 12 L1 18 L15 24 L1 30 L15 36 L8 44" fill="none" stroke="#C9CED6" strokeWidth="3" />
            </svg>
            <HattedFace src={GIFT_FACES[i] ?? null} size={62} />
          </div>
        ))}
        <svg viewBox="0 96 220 110" width="220" height="110" className="absolute left-[85px] top-[150px]">
          <BoxBody />
        </svg>
        <svg
          viewBox="20 40 180 62"
          width="150"
          height="60"
          className="absolute left-[-44px] top-[150px] rotate-[-38deg] short:left-[-20px]"
        >
          <Lid bow={false} />
        </svg>
      </div>

      <div className="relative mt-3 rounded-[20px] bg-cream-50 px-5 pb-[18px] pt-5 text-[#1F2A37] shadow-[0_16px_40px_rgba(0,0,0,.35)] short:px-4 short:pt-4">
        <div className="text-[13px] font-semibold text-red-700">Gửi người may mắn bốc trúng quà của mình,</div>
        <p className="mb-0 mt-2 text-[15px] leading-[1.6] short:text-[14px] short:leading-[1.5]">
          Chúc bạn một mùa Giáng sinh thật ấm, năm mới khoẻ mạnh, nhiều niềm vui và bớt deadline. Cả phòng đang đội nón
          Noel chạy loạn xạ ở trong này để chờ bạn đó!
        </p>
        <div className="mt-2.5 text-right font-script text-xl text-red-700 short:mt-1">Thiện</div>
      </div>

      <div className="min-h-5 flex-1 short:min-h-2" />

      <div className="relative flex flex-col items-center gap-3 short:gap-1.5">
        <Button onClick={() => go('photo')} iconAfter={<ArrowRightIcon size={20} />}>
          Vào gặp cả phòng
        </Button>
        <p className="m-0 flex items-center gap-2 text-[13px] font-medium text-ink-700">
          <LockIcon size={16} />
          <span>Ảnh của bạn chỉ xử lý trên máy, không lưu lại</span>
        </p>
      </div>
    </>
  );
}

/** First screen: a gift to tap open three times, then the message from the team. */
export function Gift() {
  const opened = useFlow((s) => s.giftOpened);
  const [taps, setTaps] = useState(0);
  // Download MediaPipe wasm + models in idle time so the photo step feels instant.
  useEffect(() => prefetchModelFiles(), []);
  // TODO: if anonymous page-view counting is ever added, it must never touch image data.

  const tap = () => {
    const n = taps + 1;
    setTaps(n);
    if (n >= TAPS_TO_OPEN) {
      useFlow.setState({ giftOpened: true });
      // This tap is the user gesture browsers require before playing audio.
      void useMusic.getState().start();
    }
  };

  return (
    <Screen label={opened ? 'Quà đã mở' : 'Mở quà'}>
      <Moon />
      <Snowfall count={30} />
      <Garland />
      <SwingingSanta size="md" className="left-[26px]" />
      <SnowGround crest={CREST} />
      <RunningReindeer width={104} restX={40} crest={CREST} />
      <RunningReindeer width={76} restX={240} delay={-8} opacity={0.85} crest={CREST} />
      {opened && <MusicButton className="absolute right-6 top-[calc(118px+var(--safe-top))] short:top-[calc(60px+var(--safe-top))]" />}

      <InAppBanner />
      <div
        className={`relative z-10 flex flex-1 flex-col px-6 pb-[calc(28px+var(--safe-bottom))] short:pb-[calc(16px+var(--safe-bottom))] ${
          opened
            ? 'pt-[calc(118px+var(--safe-top))] short:pt-[calc(60px+var(--safe-top))]'
            : 'pt-[calc(180px+var(--safe-top))] short:pt-[calc(118px+var(--safe-top))]'
        }`}
      >
        {opened ? <OpenedGift /> : <ClosedGift taps={taps} onTap={tap} />}
      </div>
    </Screen>
  );
}
