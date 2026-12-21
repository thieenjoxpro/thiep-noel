import { useState } from 'react';
import { useFlow, ZOOM_MAX, ZOOM_MIN } from '../app/store';
import { BONUS_READY } from '../features/bonus/answers';
import { clampOffset, CUTOUT_SLACK } from '../features/face/cropMath';
import { FaceView } from '../features/face/FaceView';
import { Bauble } from '../components/Bauble';
import { Button } from '../components/Button';
import { AlertIcon, ArrowRightIcon, CheckIcon, MinusIcon, PlusIcon } from '../components/icons';
import { StepScreen } from './StepScreen';

interface Props {
  mode: 'auto' | 'manual';
}

const COPY = {
  auto: {
    badge: 'Đã tìm thấy khuôn mặt',
    text: 'Mình đã cắt khuôn mặt ra khỏi nền để bạn nhập đoàn. Kéo thanh bên dưới để phóng to hoặc thu nhỏ.',
    badgeClass: 'bg-[rgba(76,195,138,.16)] text-success-300',
    Icon: CheckIcon,
  },
  manual: {
    badge: 'Chưa thấy khuôn mặt rõ',
    text: 'Kéo và phóng to để đặt khuôn mặt vào giữa vòng tròn.',
    badgeClass: 'bg-[rgba(247,196,108,.16)] text-amber-300',
    Icon: AlertIcon,
  },
} as const;

const ZOOM_STEP = 0.1;

/** Step 2/4. Shared by Crop (auto cutout) and ManualCrop (no face found). */
export function CropLayout({ mode }: Props) {
  const zoom = useFlow((s) => s.zoom);
  const offset = useFlow((s) => s.offset);
  const content = useFlow((s) => (mode === 'auto' ? s.cutout : s.source));
  const go = useFlow((s) => s.go);
  const [busy, setBusy] = useState(false);
  const { badge, text, badgeClass, Icon } = COPY[mode];
  const pct = Math.round(zoom * 100);
  const slack = mode === 'auto' ? CUTOUT_SLACK : 0;

  const update = (z: number, o = offset) => {
    useFlow.getState().setZoom(z);
    const nz = useFlow.getState().zoom;
    if (content) useFlow.getState().setOffset(clampOffset(o, { w: content.width, h: content.height }, nz, slack));
  };

  const place = async () => {
    if (!content || busy) return;
    setBusy(true);
    const runId = useFlow.getState().runId;
    try {
      const { composeFace } = await import('../features/face/composeFace');
      const face = await composeFace(content, mode, zoom, offset);
      if (useFlow.getState().runId !== runId) return face.close();
      useFlow.getState().face?.close();
      useFlow.setState({ face });
      go(BONUS_READY ? 'bonus' : 'welcome');
    } finally {
      setBusy(false);
    }
  };

  return (
    <StepScreen label="Bước 2: căn chỉnh" step={2} crowd>
      <div
        className={`mt-[30px] flex items-center gap-2 self-start rounded-full py-1.5 pl-2 pr-3 text-[13px] font-semibold short:mt-3 short:py-1 ${badgeClass}`}
      >
        <Icon size={16} />
        {badge}
      </div>
      <h1 className="mb-2 mt-3 text-[30px] font-bold leading-[1.25] short:mb-1 short:mt-2 short:text-[26px]">Căn chỉnh cho vừa</h1>
      <p className="balance m-0 text-base leading-[1.55] text-mist-200">{text}</p>

      <Bauble className="mt-3.5 short:mt-1" background="#12304D">
        {content && <FaceView content={content} zoom={zoom} offset={offset} slack={slack} onChange={update} />}
        {mode === 'manual' && (
          // Guide: where the oval mask will cut (§5.5).
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-[9%] top-[2%] h-[96%] w-[82%] rounded-[50%] border-2 border-dashed border-[rgba(255,248,236,.55)]"
          />
        )}
      </Bauble>

      <div className="glass mt-[26px] flex items-center gap-1 rounded-2xl px-2 py-0 short:mt-2.5">
        <label htmlFor="zoom" className="flex-none pl-1.5 pr-1 text-sm font-semibold">
          Phóng to
        </label>
        <button
          type="button"
          aria-label="Thu nhỏ"
          className="flex h-11 w-11 flex-none items-center justify-center rounded-full text-cream-50"
          onClick={() => update(zoom - ZOOM_STEP)}
        >
          <MinusIcon size={18} />
        </button>
        <input
          id="zoom"
          type="range"
          min={ZOOM_MIN * 100}
          max={ZOOM_MAX * 100}
          value={pct}
          aria-valuetext={`${pct}%`}
          onChange={(e) => update(Number(e.target.value) / 100)}
          className="h-11 min-w-0 flex-1 accent-gold-400"
        />
        <button
          type="button"
          aria-label="Phóng to thêm"
          className="flex h-11 w-11 flex-none items-center justify-center rounded-full text-cream-50"
          onClick={() => update(zoom + ZOOM_STEP)}
        >
          <PlusIcon size={18} />
        </button>
      </div>

      <div className="min-h-5 flex-1 short:min-h-3" />

      <div className="flex flex-col gap-3">
        <Button onClick={() => void place()} disabled={!content || busy} iconAfter={<ArrowRightIcon size={20} />}>
          Nhập đoàn
        </Button>
        <Button variant="secondary" onClick={() => go('photo')}>
          Chọn ảnh khác
        </Button>
      </div>
    </StepScreen>
  );
}
