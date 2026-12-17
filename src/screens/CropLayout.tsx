import { useFlow, ZOOM_MAX, ZOOM_MIN } from '../app/store';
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
    text: 'Nền đã được tách tự động. Kéo thanh bên dưới để phóng to hoặc thu nhỏ.',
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

/** Step 2/3. Shared by Crop (auto cutout) and ManualCrop (no face found). */
export function CropLayout({ mode }: Props) {
  const zoom = useFlow((s) => s.zoom);
  const setZoom = useFlow((s) => s.setZoom);
  const go = useFlow((s) => s.go);
  const { badge, text, badgeClass, Icon } = COPY[mode];
  const pct = Math.round(zoom * 100);

  return (
    <StepScreen label="Bước 2: căn chỉnh" step={2}>
      <div
        className={`mt-[30px] flex items-center gap-2 self-start rounded-full py-1.5 pl-2 pr-3 text-[13px] font-semibold short:mt-3 short:py-1 ${badgeClass}`}
      >
        <Icon size={16} />
        {badge}
      </div>
      <h1 className="mb-2 mt-3 text-[30px] font-bold leading-[1.25] short:mb-1 short:mt-2 short:text-[26px]">Căn chỉnh cho vừa</h1>
      <p className="balance m-0 text-base leading-[1.55] text-mist-200">{text}</p>

      <Bauble className="mt-3.5 short:mt-1" background="#12304D">
        {/* TODO(M3): face cutout / full photo with pinch + drag. Placeholder until then. */}
        <div
          className="absolute inset-0 flex items-center justify-center rounded-full bg-[#1B4468] text-sm text-mist-200"
          style={{ transform: `scale(${zoom})`, transformOrigin: '50% 45%' }}
        >
          Ảnh khuôn mặt
        </div>
      </Bauble>

      <div className="glass mt-[26px] flex items-center gap-1 rounded-2xl px-2 py-0 short:mt-2.5">
        <label htmlFor="zoom" className="flex-none pl-1.5 pr-1 text-sm font-semibold">
          Phóng to
        </label>
        <button
          type="button"
          aria-label="Thu nhỏ"
          className="flex h-11 w-11 flex-none items-center justify-center rounded-full text-cream-50"
          onClick={() => setZoom(zoom - ZOOM_STEP)}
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
          onChange={(e) => setZoom(Number(e.target.value) / 100)}
          className="h-11 min-w-0 flex-1 accent-gold-400"
        />
        <button
          type="button"
          aria-label="Phóng to thêm"
          className="flex h-11 w-11 flex-none items-center justify-center rounded-full text-cream-50"
          onClick={() => setZoom(zoom + ZOOM_STEP)}
        >
          <PlusIcon size={18} />
        </button>
      </div>

      <div className="min-h-5 flex-1 short:min-h-3" />

      <div className="flex flex-col gap-3">
        <Button onClick={() => go('globe')} iconAfter={<ArrowRightIcon size={20} />}>
          Đặt vào quả cầu
        </Button>
        <Button variant="secondary" onClick={() => go('photo')}>
          Chọn ảnh khác
        </Button>
      </div>
    </StepScreen>
  );
}
