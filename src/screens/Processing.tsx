import { useFlow, type Stage } from '../app/store';
import { useAnim } from '../lib/motion';

const PROGRESS: Record<Stage, number> = { load: 30, detect: 60, segment: 90 };

/** Overlay on the photo step while the pipeline runs (§5.3). */
export function Processing() {
  const stage = useFlow((s) => s.stage) ?? 'load';
  const anim = useAnim();
  const text = stage === 'segment' ? 'Đang tách nền…' : 'Đang tìm khuôn mặt…';
  const pct = PROGRESS[stage];

  return (
    <div
      className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-6 bg-[rgba(6,20,42,.82)] px-10 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Đang xử lý ảnh"
    >
      <div
        className="relative h-[180px] w-[180px] overflow-hidden rounded-full border-[5px] border-gold-400"
        style={{
          background: 'radial-gradient(circle at 35% 30%, #1F4A73, #12304D 70%)',
          boxShadow: '0 0 0 8px rgba(242,193,78,.12), 0 20px 40px rgba(0,0,0,.4)',
        }}
      >
        <div aria-hidden="true" className={`absolute inset-0 ${anim('anim-shimmer')}`} />
      </div>
      <p role="status" aria-live="polite" className="m-0 text-lg font-semibold">
        {text}
      </p>
      <div
        className="h-2 w-full max-w-[260px] overflow-hidden rounded bg-[rgba(255,248,236,.18)]"
        role="progressbar"
        aria-label={text}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
      >
        <div className="h-full rounded bg-gold-400 transition-[width] duration-700 ease-out" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
