const SEGMENTS = [1, 2, 3, 4] as const;
export type StepNo = (typeof SEGMENTS)[number];

/** "Bước n/4" with four segments, the first `step` in gold. */
export function Progress({ step }: { step: StepNo }) {
  return (
    <div className="flex flex-1 flex-col gap-1.5">
      <div className="text-[13px] font-semibold text-gold-400">Bước {step}/{SEGMENTS.length}</div>
      <div
        className="flex gap-1.5"
        role="progressbar"
        aria-label="Tiến độ"
        aria-valuemin={1}
        aria-valuemax={SEGMENTS.length}
        aria-valuenow={step}
      >
        {SEGMENTS.map((n) => (
          <div
            key={n}
            className={`h-1.5 flex-1 rounded-[3px] ${n <= step ? 'bg-gold-400' : 'bg-[rgba(255,248,236,.18)]'}`}
          />
        ))}
      </div>
    </div>
  );
}
