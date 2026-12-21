import { forwardRef, useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef } from 'react';
import { isLowEnd } from '../../lib/device';
import { useReducedMotion } from '../../lib/motion';
import { mulberry32 } from '../../lib/random';
import { createParticles, isSettled, type Particle, scatterParticles, shakeParticles, stepParticles } from './particles';
import { createGlobeRenderer, type GlobeRenderer } from './renderer';

export interface SnowGlobeHandle {
  shake(): void;
  /** Copy of the current particle positions (for the export). */
  snapshot(): Particle[];
}

interface Props {
  face: ImageBitmap | null;
  /** Called once the snow has settled after a shake (and once initially). */
  onSettled?(): void;
}

/**
 * Canvas snow globe (§8). Sized by the `--globe` CSS variable (280px by design),
 * backing store × min(dpr, 2). The loop pauses while the tab is hidden or the
 * canvas is off-screen; with reduced motion it draws single still frames.
 */
export const SnowGlobe = forwardRef<SnowGlobeHandle, Props>(function SnowGlobe({ face, onSettled }, ref) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();
  const rng = useMemo(() => mulberry32(2026), []);
  const particles = useMemo(() => createParticles(isLowEnd() ? 120 : 200, mulberry32(25)), []);
  const rendererRef = useRef<GlobeRenderer | null>(null);
  const drawRef = useRef<() => void>(() => {});
  const wakeRef = useRef<() => void>(() => {});
  const shakingRef = useRef(false);
  const settledCb = useRef(onSettled);
  useLayoutEffect(() => {
    settledCb.current = onSettled;
  }, [onSettled]);

  useImperativeHandle(
    ref,
    () => ({
      shake() {
        if (reduced) {
          scatterParticles(particles, rng);
          drawRef.current();
          settledCb.current?.();
          return;
        }
        shakeParticles(particles, rng);
        shakingRef.current = true;
        wakeRef.current();
      },
      snapshot: () => particles.map((p) => ({ ...p })),
    }),
    [particles, reduced, rng],
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const setup = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const px = Math.round(canvas.clientWidth * dpr) || 280;
      if (canvas.width !== px || !rendererRef.current) {
        canvas.width = px;
        canvas.height = px;
        rendererRef.current = createGlobeRenderer(px, face);
      }
    };
    const draw = () => {
      setup();
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      rendererRef.current?.draw(ctx, particles);
    };
    drawRef.current = draw;
    rendererRef.current = null;
    draw();
    settledCb.current?.();

    if (reduced) {
      wakeRef.current = draw;
      return;
    }

    let raf = 0;
    let last = performance.now();
    let t = 0;
    let visible = true;
    const frame = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      t += Math.min(dt, 0.05);
      stepParticles(particles, dt, t, rng);
      draw();
      if (shakingRef.current && isSettled(particles)) {
        shakingRef.current = false;
        settledCb.current?.();
      }
      raf = requestAnimationFrame(frame);
    };
    const run = () => {
      if (raf || !visible || document.visibilityState === 'hidden') return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const pause = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    wakeRef.current = run;

    const onVis = () => (document.visibilityState === 'hidden' ? pause() : run());
    document.addEventListener('visibilitychange', onVis);
    let io: IntersectionObserver | undefined;
    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(([entry]) => {
        visible = entry?.isIntersecting ?? true;
        if (visible) run();
        else pause();
      });
      io.observe(canvas);
    }
    const onResize = () => {
      rendererRef.current = null;
    };
    window.addEventListener('resize', onResize);
    run();

    return () => {
      pause();
      io?.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('resize', onResize);
    };
  }, [face, particles, reduced, rng]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label="Quả cầu tuyết với khuôn mặt của bạn"
      className="block h-full w-full rounded-full"
    />
  );
});
