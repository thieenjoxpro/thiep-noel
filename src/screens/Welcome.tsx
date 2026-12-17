import { useEffect } from 'react';
import { useFlow } from '../app/store';
import { InAppBanner } from '../components/InAppBanner';
import { prefetchModelFiles } from '../features/face/vision';
import { Button } from '../components/Button';
import { ArrowRightIcon, CameraIcon, FaceScanIcon, LockIcon, SnowflakeIcon } from '../components/icons';
import { Screen } from '../components/Screen';
import { Garland } from '../decor/Garland';
import { FarHill, SnowGround } from '../decor/Hills';
import { Moon } from '../decor/Moon';
import { RunningReindeer } from '../decor/RunningReindeer';
import { Snowfall } from '../decor/Snowfall';
import { SwingingSanta } from '../decor/SwingingSanta';
import { Village } from '../decor/Village';

const CREST = 'var(--welcome-crest)';

const FEATURES = [
  { id: 'photo', label: 'Chụp hoặc chọn ảnh', bg: 'bg-red-600 text-cream-50', Icon: CameraIcon },
  { id: 'face', label: 'Tự cắt khuôn mặt', bg: 'bg-pine-700 text-cream-50', Icon: FaceScanIcon },
  { id: 'snow', label: 'Lắc tuyết, lưu ảnh', bg: 'bg-gold-400 text-night-900', Icon: SnowflakeIcon },
] as const;

export function Welcome() {
  const go = useFlow((s) => s.go);
  // Download MediaPipe wasm + models in idle time so the photo step feels instant.
  useEffect(() => prefetchModelFiles(), []);
  // TODO: if anonymous page-view counting is ever added, it must never touch image data.

  return (
    <Screen label="Màn chào">
      <Moon />
      <Snowfall count={36} />
      <Garland />
      <SwingingSanta size="lg" className="left-1/2 -translate-x-1/2" />
      <FarHill crest={CREST} />
      <Village crest={CREST} />
      <SnowGround crest={CREST} />
      <RunningReindeer width={120} restX={40} crest={CREST} />
      <RunningReindeer width={84} restX={250} delay={-8} opacity={0.85} crest={CREST} />

      <InAppBanner />
      <div className="relative z-10 flex flex-1 flex-col px-6 pb-[calc(28px+var(--safe-bottom))] pt-[204px] short:pb-[calc(16px+var(--safe-bottom))] short:pt-[146px]">
        <div className="flex flex-col items-center text-center">
          <div className="rounded-full border-[1.5px] border-gold-400 px-3.5 py-[5px] text-[13px] font-semibold tracking-[.1em] text-gold-400">
            NOEL 2026
          </div>
          <h1 className="title-script my-3.5 text-[40px] leading-[1.25] short:my-2.5 short:text-[34px]">
            Giáng sinh an lành
          </h1>
          <p className="balance m-0 max-w-[300px] text-base leading-[1.55] text-mist-200">
            Đưa gương mặt bạn vào quả cầu tuyết và gửi lời chúc Noel cho bạn bè.
          </p>
          <ul className="glass mt-[22px] grid w-full list-none grid-cols-3 gap-2 rounded-[20px] px-2.5 py-3.5 short:mt-4 short:py-3">
            {FEATURES.map(({ id, label, bg, Icon }) => (
              <li key={id} className="flex flex-col items-center gap-2">
                <span className={`flex h-[38px] w-[38px] items-center justify-center rounded-full ${bg}`}>
                  <Icon size={20} />
                </span>
                <span className="text-[13px] leading-[1.35] text-[#E7EDF2]">{label}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="min-h-6 flex-1" />

        <div className="flex flex-col items-center gap-3.5 short:gap-2.5">
          <Button onClick={() => go('photo')} iconAfter={<ArrowRightIcon size={20} />}>
            Tạo thiệp của bạn
          </Button>
          <p className="-mx-2 m-0 flex items-center gap-2 text-[13px] font-medium text-ink-700">
            <LockIcon size={16} />
            <span>Ảnh chỉ xử lý trên máy bạn, không được lưu lại</span>
          </p>
        </div>
      </div>
    </Screen>
  );
}
