import { useAnim } from '../lib/motion';

/** Bulb centres in the 390-wide design space (§6.1). */
const BULBS: ReadonlyArray<readonly [number, number]> = [
  [39, 20], [78, 28], [117, 29], [156, 23], [195, 10], [234, 23], [273, 29], [312, 28], [351, 20],
];
const COLORS = ['#FF5A5F', '#F2C14E', '#4CC38A', '#6CB8FF'] as const;

export function Garland() {
  const anim = useAnim();
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[50px]">
      <svg
        className="absolute left-0 top-0 h-10 w-full"
        viewBox="0 0 390 40"
        preserveAspectRatio="none"
      >
        <path
          d="M0 6 Q97 50 195 10 Q293 50 390 6"
          fill="none"
          stroke="#2E4A3A"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {BULBS.map(([x, y], i) => {
        const color = COLORS[i % COLORS.length];
        return (
          <span
            key={`bulb-${x}`}
            data-decor="bulb"
            className={`absolute h-[14px] w-[10px] rounded-[50%] ${anim('anim-twinkle')}`}
            style={{
              left: `calc(${((x / 390) * 100).toFixed(2)}% - 5px)`,
              top: y - 5,
              background: color,
              boxShadow: `0 0 12px 2px ${color}`,
              animationDelay: `-${(i * 0.4).toFixed(1)}s`,
            }}
          >
            <span className="absolute left-[2px] top-[-4px] h-[5px] w-[6px] rounded-[1px] bg-[#3B4B3F]" />
          </span>
        );
      })}
    </div>
  );
}
