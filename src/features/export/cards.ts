import { type AnyContext2D, context2d, makeCanvas, toBlob } from '../../lib/image/canvas';
import { mulberry32 } from '../../lib/random';
import type { Fortune } from '../fortune/fortunes';
import { createParticles } from '../globe/particles';
import { createGlobeRenderer } from '../globe/renderer';
import { wrapLines } from './wrap';

/*
 * The saved fortune PNG (1080×1350, 4:5 for social feeds). Drawn on a canvas in memory; the user's face is an
 * in-memory ImageBitmap and the result is a Blob, never uploaded (§2).
 */

export const CARD_W = 1080;
export const CARD_H = 1350;
const SANS = "'Be Vietnam Pro', system-ui, sans-serif";
const SCRIPT = 'Pacifico, cursive';

async function loadFonts() {
  try {
    await Promise.all([
      document.fonts.load(`400 80px ${SCRIPT}`),
      document.fonts.load(`700 40px ${SANS}`),
      document.fonts.load(`600 40px ${SANS}`),
    ]);
  } catch {
    // Fall back to system fonts.
  }
}

function drawSky(ctx: AnyContext2D, seed: number) {
  const g = ctx.createLinearGradient(0, 0, 0, CARD_H);
  g.addColorStop(0, '#06142A');
  g.addColorStop(0.55, '#0B1F33');
  g.addColorStop(1, '#143456');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CARD_W, CARD_H);
  const rnd = mulberry32(seed);
  ctx.fillStyle = '#FFFFFF';
  for (let i = 0; i < 70; i++) {
    ctx.globalAlpha = 0.3 + rnd() * 0.6;
    ctx.beginPath();
    ctx.arc(rnd() * CARD_W, rnd() * CARD_H, 1 + rnd() * 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function centerText(ctx: AnyContext2D, text: string, y: number, font: string, color: string, glow = false) {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  if (glow) {
    ctx.shadowColor = 'rgba(242,193,78,.35)';
    ctx.shadowBlur = 36;
  }
  ctx.fillText(text, CARD_W / 2, y);
  ctx.shadowBlur = 0;
}

function rect(ctx: AnyContext2D, x: number, y: number, w: number, h: number, color: string, r: number | number[] = 0) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

/** "Lưu thiệp và quẻ": the user's face in a Santa hat above the fortune card. */
export async function composeFortuneCard(face: ImageBitmap | null, f: Fortune): Promise<Blob> {
  await loadFonts();
  const canvas = makeCanvas(CARD_W, CARD_H);
  const ctx = context2d(canvas);
  drawSky(ctx, 2027);
  centerText(ctx, 'Lắc quẻ 2027', 160, `400 92px ${SCRIPT}`, '#F2C14E', true);

  // The snow globe with the user's face, as on screen.
  const globe = 300;
  createGlobeRenderer(globe, face).draw(ctx, createParticles(160, mulberry32(25)), (CARD_W - globe) / 2, 190);

  // Cream card.
  const x = 70;
  const w = CARD_W - 2 * x;
  const top = 520;
  rect(ctx, x, top, w, 770, '#FFF8EC', 48);

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#6B7785';
  ctx.font = `600 34px ${SANS}`;
  ctx.fillText('Quẻ của bạn', x + 56, top + 90);
  ctx.fillStyle = '#1F2A37';
  ctx.font = `700 64px ${SANS}`;
  ctx.fillText(`Quẻ số ${f.no}`, x + 56, top + 170);

  ctx.font = `700 36px ${SANS}`;
  const pillW = ctx.measureText(f.rank).width + 64;
  rect(ctx, x + w - 56 - pillW, top + 104, pillW, 76, '#D4252F', 38);
  ctx.fillStyle = '#FFF8EC';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(f.rank, x + w - 56 - pillW / 2, top + 143);

  const tiles: Array<[string, string]> = [
    ['Sức khoẻ', f.health],
    ['Tiền bạc', f.money],
    ['Công việc', f.work],
    ['Niềm vui', f.joy],
  ];
  const gap = 24;
  const tw = (w - 112 - gap) / 2;
  const th = 190;
  tiles.forEach(([label, value], i) => {
    const tx = x + 56 + (i % 2) * (tw + gap);
    const ty = top + 220 + Math.floor(i / 2) * (th + gap);
    rect(ctx, tx, ty, tw, th, '#F4EBDB', 30);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#6B5A40';
    ctx.font = `600 30px ${SANS}`;
    ctx.fillText(label, tx + 28, ty + 52);
    ctx.fillStyle = '#1F2A37';
    ctx.font = `600 34px ${SANS}`;
    wrapLines(value, tw - 56, (s) => ctx.measureText(s).width)
      .slice(0, 3)
      .forEach((line, j) => ctx.fillText(line, tx + 28, ty + 102 + j * 44));
  });

  ctx.fillStyle = '#B81D26';
  ctx.font = `600 38px ${SANS}`;
  ctx.textAlign = 'center';
  wrapLines(f.wish, w - 140, (s) => ctx.measureText(s).width)
    .slice(0, 2)
      .forEach((line, j) => ctx.fillText(line, CARD_W / 2, top + 690 + j * 48));

  centerText(ctx, 'Thiệp Noel 2026', CARD_H - 30, `600 30px ${SANS}`, 'rgba(255,248,236,.6)');
  return toBlob(canvas, 'image/png');
}
