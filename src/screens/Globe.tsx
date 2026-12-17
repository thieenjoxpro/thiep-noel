import { useCallback, useState } from 'react';
import { useFlow } from '../app/store';
import { Button } from '../components/Button';
import { ChevronLeftIcon, DownloadIcon, RedoIcon, ShareIcon, SnowflakeIcon } from '../components/icons';
import { IconButton } from '../components/IconButton';
import { Progress } from '../components/Progress';
import { Screen } from '../components/Screen';
import { Toast } from '../components/Toast';
import { Garland } from '../decor/Garland';
import { SnowGround } from '../decor/Hills';
import { RunningReindeer } from '../decor/RunningReindeer';
import { Snowfall } from '../decor/Snowfall';
import { SwingingSanta } from '../decor/SwingingSanta';
import { useReducedMotion } from '../lib/motion';
import { GlobePlaceholder } from './GlobePlaceholder';

const CREST = 'var(--globe-crest)';

export function Globe() {
  const go = useFlow((s) => s.go);
  const reset = useFlow((s) => s.reset);
  const reduced = useReducedMotion();
  const [toast, setToast] = useState<string | null>(null);
  const [wobble, setWobble] = useState(false);
  const hideToast = useCallback(() => setToast(null), []);

  const shake = () => {
    // TODO(M4): kick the particle system + DeviceMotion permission on first tap.
    if (!reduced) setWobble(true);
  };

  return (
    <Screen label="Bước 3: quả cầu tuyết">
      <Snowfall count={30} seed={3} />
      <Garland />
      <SwingingSanta size="md" className="right-[18px]" />
      <SnowGround crest={CREST} />
      <RunningReindeer width={110} restX={30} crest={CREST} duration={15} />
      <RunningReindeer width={76} restX={230} delay={-7.5} opacity={0.85} crest={CREST} duration={15} />

      <div className="relative z-10 flex flex-1 flex-col px-6 pb-[calc(32px+var(--safe-bottom))] pt-[calc(60px+var(--safe-top))] short:pb-[calc(16px+var(--safe-bottom))] short:pt-[calc(40px+var(--safe-top))]">
        <div className="flex w-[250px] max-w-[calc(100%-84px)] items-center gap-3.5">
          <IconButton aria-label="Quay lại" onClick={() => window.history.back()}>
            <ChevronLeftIcon />
          </IconButton>
          <Progress step={3} />
        </div>
        <h1 className="title-script mb-0 mt-3.5 text-[30px] leading-[1.3] short:mt-2 short:text-[26px]">
          Quả cầu của bạn
        </h1>

        <div className="relative mx-auto mt-4 short:mt-2" style={{ width: 'var(--globe)' }}>
          <div
            className={`relative rounded-full ${wobble ? 'anim-wobble' : ''}`}
            style={{ width: 'var(--globe)', height: 'var(--globe)' }}
            onAnimationEnd={() => setWobble(false)}
          >
            <div className="absolute inset-0 overflow-hidden rounded-full">
              <GlobePlaceholder />
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-full border-4 border-[rgba(255,248,236,.6)]"
              style={{ boxShadow: '0 0 50px rgba(108,184,255,.18)' }}
            />
          </div>
          <svg
            aria-hidden="true"
            viewBox="0 0 300 64"
            className="relative left-1/2 -mt-4 block w-[calc(var(--globe)+20px)] -translate-x-1/2"
          >
            <path d="M40 6 H260 L284 60 H16 Z" fill="#8A5632" />
            <path d="M40 6 H260 L264 16 H36 Z" fill="#A66B40" />
            <rect x="92" y="24" width="116" height="24" rx="4" fill="#F2C14E" />
            <text
              x="150"
              y="41"
              textAnchor="middle"
              fontSize="13"
              fontWeight="700"
              fill="#0B1F33"
              fontFamily="'Be Vietnam Pro', system-ui, sans-serif"
            >
              NOEL 2026
            </text>
          </svg>
          <button
            type="button"
            aria-label="Lắc tuyết"
            onClick={shake}
            className="absolute bottom-[56px] right-[-15px] flex h-[60px] w-[60px] flex-col items-center justify-center rounded-full bg-gold-400 text-[11px] font-bold text-night-900 shadow-[0_8px_20px_rgba(0,0,0,.35)] active:brightness-95"
          >
            <SnowflakeIcon size={22} strokeWidth={2.2} />
            <span aria-hidden="true">Lắc</span>
          </button>
        </div>

        <div className="min-h-[72px] flex-1 short:min-h-[56px]" />

        <Toast message={toast} onHide={hideToast} />

        <div className="mt-3 flex flex-col gap-3 short:mt-1.5 short:gap-2.5">
          {/* TODO(M5): real export + Web Share / download. The toasts are wired for layout review. */}
          <Button icon={<DownloadIcon />} onClick={() => setToast('Đã lưu ảnh vào máy')}>
            Lưu ảnh
          </Button>
          <div className="grid grid-cols-2 gap-3 short:gap-2.5">
            <Button variant="dark" icon={<ShareIcon size={20} />} onClick={() => setToast('Đang mở menu chia sẻ')}>
              Chia sẻ
            </Button>
            <Button
              variant="dark"
              icon={<RedoIcon size={20} />}
              onClick={() => {
                reset();
                go('photo');
              }}
            >
              Làm lại
            </Button>
          </div>
        </div>
      </div>
    </Screen>
  );
}
