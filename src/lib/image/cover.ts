export interface SourceRect {
  sx: number;
  sy: number;
  sw: number;
  sh: number;
}

/**
 * The centred source rectangle that fills a `dw`×`dh` target without distortion
 * (CSS `object-fit: cover`): the source is cropped on its long side.
 */
export function coverRect(srcW: number, srcH: number, dw: number, dh: number): SourceRect {
  if (srcW <= 0 || srcH <= 0 || dw <= 0 || dh <= 0) return { sx: 0, sy: 0, sw: 0, sh: 0 };
  const scale = Math.max(dw / srcW, dh / srcH);
  const sw = dw / scale;
  const sh = dh / scale;
  return { sx: (srcW - sw) / 2, sy: (srcH - sh) / 2, sw, sh };
}
