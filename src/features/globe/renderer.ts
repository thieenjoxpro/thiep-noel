import { type AnyCanvas, type AnyContext2D, context2d, makeCanvas } from '../../lib/image/canvas';
import type { Particle } from './particles';

/** All shapes are authored in a 280×280 design space (the on-screen globe) and scaled. */
const D = 280;

function drawPine(ctx: AnyContext2D, base: number[], top: number[], dot: [number, number]) {
  const poly = (pts: number[], fill: string) => {
    ctx.beginPath();
    for (let i = 0; i < pts.length; i += 2) {
      const x = pts[i] ?? 0;
      const y = pts[i + 1] ?? 0;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  };
  poly(base, '#1D6B46');
  poly(top, '#2A8A5C');
  ctx.beginPath();
  ctx.arc(dot[0], dot[1], 4, 0, Math.PI * 2);
  ctx.fillStyle = '#F2C14E';
  ctx.fill();
}

/** Layers 1–5: glass interior, snow ground + pines, body, face, Santa hat. */
function drawScene(ctx: AnyContext2D, face: CanvasImageSource | null) {
  const g = ctx.createRadialGradient(140, 98, 0, 140, 98, 210);
  g.addColorStop(0, '#1C4670');
  g.addColorStop(1, '#0F2A47');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, D, D);

  ctx.fillStyle = '#E6EEF5';
  ctx.beginPath();
  ctx.ellipse(140, 280, 200, 90, 0, 0, Math.PI * 2);
  ctx.fill();

  drawPine(ctx, [30, 222, 52, 160, 74, 222], [40, 190, 52, 150, 64, 190], [52, 148]);
  drawPine(ctx, [208, 222, 232, 152, 256, 222], [218, 188, 232, 142, 246, 188], [232, 140]);

  // Body: red rounded torso with a white centre stripe.
  ctx.fillStyle = '#D4252F';
  ctx.beginPath();
  ctx.moveTo(92, 300);
  ctx.lineTo(92, 232);
  ctx.arc(140, 232, 48, Math.PI, 0);
  ctx.lineTo(188, 300);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#FFF8EC';
  ctx.fillRect(136, 192, 8, 108);

  // Face (~112px), clipped to a circle. The cutout has alpha, so the body shows through.
  // Sized so the hat brim (y≈107) lands on the hairline of a default-zoom cutout.
  const fx = 140;
  const fy = 146;
  const fr = 56;
  ctx.save();
  ctx.beginPath();
  ctx.arc(fx, fy, fr, 0, Math.PI * 2);
  ctx.clip();
  if (face) ctx.drawImage(face, fx - fr, fy - fr, fr * 2, fr * 2);
  else {
    ctx.fillStyle = '#F2D2B6';
    ctx.fill();
  }
  ctx.restore();

  // Santa hat over the head (same shapes as the design), scaled to the face.
  ctx.save();
  ctx.translate(84, 40);
  ctx.scale(112 / 120, 112 / 120);
  ctx.fillStyle = '#D4252F';
  ctx.beginPath();
  ctx.moveTo(10, 64);
  ctx.quadraticCurveTo(50, -6, 104, 22);
  ctx.lineTo(108, 34);
  ctx.quadraticCurveTo(80, 34, 110, 64);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#FFF8EC';
  ctx.beginPath();
  ctx.roundRect(2, 56, 116, 16, 8);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(106, 24, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Layer 7: highlight + rim, drawn over the snow. */
function drawGlass(ctx: AnyContext2D) {
  ctx.save();
  ctx.translate(81, 50);
  ctx.rotate((-30 * Math.PI) / 180);
  ctx.fillStyle = 'rgba(255,255,255,.16)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 35, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,248,236,.6)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(140, 140, 138, 0, Math.PI * 2);
  ctx.stroke();
}

export interface GlobeRenderer {
  /** Draws the globe at (x, y) on `ctx`, `px` device pixels wide. */
  draw(ctx: AnyContext2D, particles: readonly Particle[], x?: number, y?: number): void;
  readonly px: number;
}

/**
 * Static layers are pre-rendered once into offscreen canvases; each frame only
 * blits them and draws the particles (clipped to the glass).
 */
export function createGlobeRenderer(px: number, face: CanvasImageSource | null): GlobeRenderer {
  const k = px / D;
  const layer = (paint: (c: AnyContext2D) => void): AnyCanvas => {
    const c = makeCanvas(px, px);
    const ctx = context2d(c);
    ctx.imageSmoothingQuality = 'high';
    ctx.scale(k, k);
    paint(ctx);
    return c;
  };
  const back = layer((ctx) => {
    ctx.beginPath();
    ctx.arc(140, 140, 140, 0, Math.PI * 2);
    ctx.clip();
    drawScene(ctx, face);
  });
  const front = layer(drawGlass);

  return {
    px,
    draw(ctx, particles, x = 0, y = 0) {
      ctx.drawImage(back, x, y);
      ctx.save();
      ctx.beginPath();
      ctx.arc(x + px / 2, y + px / 2, px / 2, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = 'rgba(255,255,255,.88)';
      const c = px / 2;
      for (const p of particles) {
        ctx.beginPath();
        ctx.arc(x + c + p.x * c, y + c + p.y * c, p.r * k, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      ctx.drawImage(front, x, y);
    },
  };
}
