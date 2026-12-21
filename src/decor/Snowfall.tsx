import { useMemo } from 'react';
import { isLowEnd } from '../lib/device';
import { useAnim } from '../lib/motion';
import { mulberry32 } from '../lib/random';

interface Flake {
  id: string;
  left: number;
  size: number;
  opacity: number;
  duration: number;
  delay: number;
  rest: number;
}

/** Deterministic flakes: same index → same flake on every render (§6.2). */
export function makeFlakes(count: number, seed = 1): Flake[] {
  const rnd = mulberry32(seed);
  return Array.from({ length: count }, (_, i) => {
    const duration = 8 + rnd() * 7.5;
    return {
      id: `flake-${seed}-${i}`,
      left: rnd() * 100,
      size: 2 + rnd() * 3,
      opacity: 0.35 + rnd() * 0.5,
      duration,
      // Negative delay so the screen starts full of snow.
      delay: -rnd() * duration,
      // Resting position (reduced motion): scattered over the screen height.
      rest: rnd() * 100,
    };
  });
}

export function Snowfall({ count, seed = 1 }: { count: number; seed?: number }) {
  const anim = useAnim();
  const flakes = useMemo(
    () => makeFlakes(isLowEnd() ? Math.ceil(count / 2) : count, seed),
    [count, seed],
  );
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {flakes.map((f) => (
        <span
          key={f.id}
          data-decor="flake"
          className={`absolute top-0 rounded-full bg-white ${anim('anim-snowfall')}`}
          style={{
            left: `${f.left.toFixed(2)}%`,
            width: f.size,
            height: f.size,
            opacity: f.opacity,
            transform: `translateY(${f.rest.toFixed(1)}vh)`,
            animationDuration: `${f.duration.toFixed(2)}s`,
            animationDelay: `${f.delay.toFixed(2)}s`,
          }}
        />
      ))}
    </div>
  );
}
