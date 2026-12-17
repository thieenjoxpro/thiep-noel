import { useMemo } from 'react';
import { mulberry32 } from '../lib/random';

/**
 * Static stand-in for the snow globe so step 3 can be laid out and reviewed.
 * TODO(M4): replace with the <SnowGlobe> canvas renderer (§8).
 */
export function GlobePlaceholder() {
  const flakes = useMemo(() => {
    const rnd = mulberry32(7);
    return Array.from({ length: 26 }, (_, i) => ({
      id: `g-${i}`,
      x: 30 + rnd() * 220,
      y: 30 + rnd() * 200,
      r: 1.5 + rnd() * 1.5,
    }));
  }, []);

  return (
    <svg viewBox="0 0 280 280" className="block h-full w-full" role="img" aria-label="Quả cầu tuyết">
      <defs>
        <radialGradient id="glass" cx="50%" cy="35%" r="75%">
          <stop offset="0" stopColor="#1C4670" />
          <stop offset="1" stopColor="#0F2A47" />
        </radialGradient>
        <clipPath id="globe-clip">
          <circle cx="140" cy="140" r="140" />
        </clipPath>
      </defs>
      <g clipPath="url(#globe-clip)">
        <rect width="280" height="280" fill="url(#glass)" />
        <ellipse cx="140" cy="280" rx="200" ry="90" fill="#E6EEF5" />
        <polygon points="30,222 52,160 74,222" fill="#1D6B46" />
        <polygon points="40,190 52,150 64,190" fill="#2A8A5C" />
        <polygon points="208,222 232,152 256,222" fill="#1D6B46" />
        <polygon points="218,188 232,142 246,188" fill="#2A8A5C" />
        <circle cx="52" cy="148" r="4" fill="#F2C14E" />
        <circle cx="232" cy="140" r="4" fill="#F2C14E" />
        <path d="M92 232 A48 48 0 0 1 188 232 V300 H92 Z" fill="#D4252F" />
        <rect x="136" y="192" width="8" height="90" fill="#FFF8EC" />
        <circle cx="140" cy="142" r="48" fill="#F2D2B6" />
        <text x="140" y="146" textAnchor="middle" fontSize="13" fontWeight="600" fill="#0B1F33">
          Mặt bạn
        </text>
        <g transform="translate(82 46) scale(.9667)">
          <path d="M10 64 Q50 -6 104 22 L108 34 Q80 34 110 64 Z" fill="#D4252F" />
          <rect x="2" y="56" width="116" height="16" rx="8" fill="#FFF8EC" />
          <circle cx="106" cy="24" r="9" fill="#FFF8EC" />
        </g>
        {flakes.map((f) => (
          <circle key={f.id} cx={f.x} cy={f.y} r={f.r} fill="#FFFFFF" opacity=".85" />
        ))}
        <ellipse cx="81" cy="50" rx="35" ry="20" fill="#FFFFFF" opacity=".16" transform="rotate(-30 81 50)" />
      </g>
    </svg>
  );
}
