import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../lib/random';
import { createParticles, isSettled, shakeParticles, stepParticles } from './particles';

const run = (ps: ReturnType<typeof createParticles>, seconds: number, seed = 3) => {
  const rng = mulberry32(seed);
  let t = 0;
  for (let i = 0; i < seconds * 60; i++) {
    t += 1 / 60;
    stepParticles(ps, 1 / 60, t, rng);
  }
};

describe('particles', () => {
  it('is deterministic with a seeded RNG', () => {
    const a = createParticles(50, mulberry32(1));
    const b = createParticles(50, mulberry32(1));
    shakeParticles(a, mulberry32(9));
    shakeParticles(b, mulberry32(9));
    run(a, 1);
    run(b, 1);
    expect(a).toEqual(b);
  });

  it('starts inside the circle and settled', () => {
    const ps = createParticles(200, mulberry32(4));
    for (const p of ps) expect(Math.hypot(p.x, p.y)).toBeLessThan(1);
    expect(isSettled(ps)).toBe(true);
  });

  it('shake adds upward and sideways velocity', () => {
    const ps = createParticles(200, mulberry32(5));
    shakeParticles(ps, mulberry32(6));
    expect(isSettled(ps)).toBe(false);
    expect(ps.every((p) => p.vy < 0)).toBe(true);
    expect(ps.some((p) => Math.abs(p.vx) > 0.5)).toBe(true);
  });

  it('settles back inside the circle in ~2.5s', () => {
    const ps = createParticles(200, mulberry32(7));
    shakeParticles(ps, mulberry32(8));
    run(ps, 0.5);
    for (const p of ps) expect(Math.hypot(p.x, p.y)).toBeLessThanOrEqual(1);
    run(ps, 2.5);
    expect(isSettled(ps)).toBe(true);
    for (const p of ps) expect(Math.hypot(p.x, p.y)).toBeLessThanOrEqual(1);
  });
});
