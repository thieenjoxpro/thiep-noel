/** Pure alpha-mask helpers. Masks are Float32Array in [0, 1], row-major, w × h. */

export function smoothstep(e0: number, e1: number, v: number): number {
  const t = Math.min(1, Math.max(0, (v - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

/** Separable box blur, radius r (≈ a cheap Gaussian at this size). */
export function boxBlur(src: Float32Array, w: number, h: number, r: number): Float32Array {
  if (r <= 0) return src.slice();
  const tmp = new Float32Array(src.length);
  const out = new Float32Array(src.length);
  const pass = (from: Float32Array, to: Float32Array, horizontal: boolean) => {
    const lenA = horizontal ? h : w;
    const lenB = horizontal ? w : h;
    for (let a = 0; a < lenA; a++) {
      let sum = 0;
      let count = 0;
      const at = (b: number) => (horizontal ? a * w + b : b * w + a);
      for (let b = -r; b <= r; b++) {
        if (b >= 0 && b < lenB) {
          sum += from[at(b)] ?? 0;
          count++;
        }
      }
      for (let b = 0; b < lenB; b++) {
        to[at(b)] = sum / count;
        const out1 = b - r;
        const in1 = b + r + 1;
        if (out1 >= 0) {
          sum -= from[at(out1)] ?? 0;
          count--;
        }
        if (in1 < lenB) {
          sum += from[at(in1)] ?? 0;
          count++;
        }
      }
    }
  };
  pass(src, tmp, true);
  pass(tmp, out, false);
  return out;
}

/** §7.4: 2px blur, then a slight threshold curve smoothstep(0.35, 0.65, v). */
export function refineMask(conf: Float32Array, w: number, h: number, blur = 2): Float32Array {
  const m = boxBlur(conf, w, h, blur);
  for (let i = 0; i < m.length; i++) m[i] = smoothstep(0.35, 0.65, m[i] ?? 0);
  return m;
}

/**
 * Oval mask with a feathered edge (fallback + manual crop).
 * The oval is inscribed in the box with `rx = w·kx/2`, `ry = h·ky/2`;
 * alpha falls from 1 to 0 across `feather` pixels at the edge.
 */
export function ovalMask(w: number, h: number, feather = 12, kx = 0.82, ky = 0.96): Float32Array {
  const m = new Float32Array(w * h);
  const cx = w / 2;
  const cy = h / 2;
  const rx = (w * kx) / 2;
  const ry = (h * ky) / 2;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = (x + 0.5 - cx) / rx;
      const dy = (y + 0.5 - cy) / ry;
      // Approximate distance (px) from the ellipse edge, negative inside.
      const d = (Math.sqrt(dx * dx + dy * dy) - 1) * Math.min(rx, ry);
      m[y * w + x] = 1 - smoothstep(-feather, 0, d);
    }
  }
  return m;
}

/** Multiplies RGBA pixel alpha by the mask (same size). Mutates `rgba`. */
export function applyMask(rgba: Uint8ClampedArray, mask: Float32Array): void {
  for (let i = 0; i < mask.length; i++) {
    const a = 4 * i + 3;
    rgba[a] = Math.round((rgba[a] ?? 0) * (mask[i] ?? 0));
  }
}
