/**
 * Snow inside the globe, in unit coordinates: the globe is the unit circle,
 * centre (0, 0), y pointing down. Pure functions; randomness comes from an
 * injected RNG so tests are deterministic.
 */
export type Rng = () => number;

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Radius in design px (1.5–3 at a 280px globe). */
  r: number;
  /** Terminal falling speed (units/s) when settled. */
  fall: number;
  phase: number;
}

/** Drag coefficient: shaken snow loses ~99% of its extra speed in 2.5s (e^-1.8·2.5). */
export const DRAG = 1.8;
export const SWAY = 0.035;
/** Top of the snow ground inside the globe, at its centre. */
export const GROUND_Y = 0.36;
const EDGE = 0.97;

/** Ground surface (wide ellipse) at x: particles below it are recycled to the top. */
export function groundAt(x: number): number {
  return GROUND_Y + 0.22 * x * x;
}

function randomInside(rng: Rng, maxY: (x: number) => number): { x: number; y: number } {
  for (;;) {
    const x = rng() * 2 - 1;
    const y = rng() * 2 - 1;
    if (x * x + y * y < EDGE * EDGE && y < maxY(x)) return { x, y };
  }
}

export function createParticles(n: number, rng: Rng): Particle[] {
  return Array.from({ length: n }, () => {
    const { x, y } = randomInside(rng, groundAt);
    const fall = 0.06 + rng() * 0.08;
    return { x, y, vx: 0, vy: fall, r: 1.5 + rng() * 1.5, fall, phase: rng() * Math.PI * 2 };
  });
}

/** Keeps a particle inside the glass, bouncing (damped) off the wall. */
function containInCircle(p: Particle): void {
  const d = Math.hypot(p.x, p.y);
  if (d <= EDGE) return;
  const nx = p.x / d;
  const ny = p.y / d;
  p.x = nx * EDGE;
  p.y = ny * EDGE;
  const outward = p.vx * nx + p.vy * ny;
  if (outward > 0) {
    p.vx -= 1.6 * outward * nx;
    p.vy -= 1.6 * outward * ny;
  }
}

/**
 * Advances the simulation. Gravity + linear drag: dv/dt = g − k·v, whose
 * terminal speed is each flake's gentle `fall`; a slight sine sway adds drift.
 * Mutates in place for speed (called every frame).
 */
export function stepParticles(ps: Particle[], dt: number, t: number, rng: Rng): void {
  const h = Math.min(dt, 0.05); // avoid big jumps after a paused tab
  const decay = Math.exp(-DRAG * h);
  for (const p of ps) {
    p.vx *= decay;
    p.vy = p.fall + (p.vy - p.fall) * decay;
    p.x += (p.vx + SWAY * Math.sin(t * 0.9 + p.phase)) * h;
    p.y += p.vy * h;
    containInCircle(p);
    const settled = Math.abs(p.vy - p.fall) < 0.05 && Math.abs(p.vx) < 0.05;
    if (settled && p.y > groundAt(p.x)) {
      // Recycle to the top of the glass.
      const x = (rng() * 2 - 1) * 0.8;
      p.x = x;
      p.y = -Math.sqrt(1 - x * x) * EDGE + 0.02;
      p.vx = 0;
      p.vy = p.fall;
    }
  }
}

/** Shake (§8): every flake gets an upward/sideways kick spread across the globe. */
export function shakeParticles(ps: Particle[], rng: Rng): void {
  for (const p of ps) {
    const { x, y } = randomInside(rng, () => 1);
    p.x = p.x * 0.4 + x * 0.6;
    p.y = p.y * 0.4 + y * 0.6;
    p.vx = (rng() * 2 - 1) * 1.6;
    p.vy = -(0.6 + rng() * 1.4);
  }
}

/** Reduced motion: no animation, just a fresh still scatter. */
export function scatterParticles(ps: Particle[], rng: Rng): void {
  for (const p of ps) {
    const { x, y } = randomInside(rng, groundAt);
    p.x = x;
    p.y = y;
    p.vx = 0;
    p.vy = p.fall;
  }
}

export function isSettled(ps: readonly Particle[]): boolean {
  return ps.every((p) => Math.abs(p.vx) < 0.05 && Math.abs(p.vy - p.fall) < 0.05);
}
