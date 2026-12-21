import { type AnyContext2D, context2d, makeCanvas, toBlob } from '../../lib/image/canvas';
import { mulberry32 } from '../../lib/random';
import type { Fortune } from '../fortune/fortunes';
import { createParticles } from '../globe/particles';
import { createGlobeRenderer } from '../globe/renderer';
import { CREW, TEAM_SIZE, YOU } from '../team/crew';
import { CROWN_PATH, HAT_PATH } from '../team/shapes';
import { wrapLines } from './wrap';

/*
 * The two saved PNGs (1080×1350, 4:5 for social feeds): the team on the snow,
 * and the user's fortune. Drawn on a canvas in memory; the user's face is an
 * in-memory ImageBitmap and the result is a Blob, never uploaded (§2).
 */

export const CARD_W = 1080;
export const CARD_H = 1350;
const SANS = "'Be Vietnam Pro', system-ui, sans-serif";
const SCRIPT = 'Pacifico, cursive';
const FACE_FILL = '#F2D2B6';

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

/** Same-origin team photo (CSP img-src 'self'). A broken one is skipped, not fatal. */
async function loadImage(src: string): Promise<HTMLImageElement | null> {
  const img = new Image();
  img.src = src;
  try {
    await img.decode();
    return img;
  } catch {
    return null;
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

/** Round face with a border; `img` null draws the empty skin-tone disc. */
function drawFace(
  ctx: AnyContext2D,
  img: CanvasImageSource | null,
  cx: number,
  cy: number,
  r: number,
  border: number,
  borderColor: string,
) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = FACE_FILL;
  ctx.fill();
  ctx.clip();
  ctx.imageSmoothingQuality = 'high';
  if (img) ctx.drawImage(img, cx - r, cy - r, r * 2, r * 2);
  ctx.restore();
  ctx.lineWidth = border;
  ctx.strokeStyle = borderColor;
  ctx.beginPath();
  ctx.arc(cx, cy, r - border / 2, 0, Math.PI * 2);
  ctx.stroke();
}

/** Santa hat (120×72 design box) with its top-left at (x, y), `w` wide. */
function drawHat(ctx: AnyContext2D, x: number, y: number, w: number) {
  const k = w / 120;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(k, k);
  ctx.fillStyle = '#D4252F';
  ctx.fill(new Path2D(HAT_PATH));
  ctx.fillStyle = '#FFF8EC';
  ctx.beginPath();
  ctx.roundRect(2, 56, 116, 16, 8);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(106, 24, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function rect(ctx: AnyContext2D, x: number, y: number, w: number, h: number, color: string, r: number | number[] = 0) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

/** A crew member in its 70×118 box, at the current transform. */
function drawElf(ctx: AnyContext2D, face: HTMLImageElement | null) {
  rect(ctx, 24, 96, 7, 18, '#1E1E24', 3);
  rect(ctx, 39, 96, 7, 18, '#1E1E24', 3);
  rect(ctx, 15, 62, 40, 38, '#D4252F', [14, 14, 10, 10]);
  rect(ctx, 32, 64, 6, 34, '#FFF8EC');
  rect(ctx, 15, 84, 40, 6, '#1E1E24');
  drawFace(ctx, face, 35, 40, 28, 2.5, '#FFF8EC');
  drawHat(ctx, 5, -8, 62);
}

/** The user in its 92×150 box: gold ring, crown, "Bạn đây!" tag. */
function drawYou(ctx: AnyContext2D, face: ImageBitmap | null) {
  rect(ctx, 32, 124, 9, 22, '#1E1E24', 4);
  rect(ctx, 51, 124, 9, 22, '#1E1E24', 4);
  rect(ctx, 20, 82, 52, 48, '#D4252F', [18, 18, 12, 12]);
  rect(ctx, 43, 84, 7, 44, '#FFF8EC');
  rect(ctx, 20, 110, 52, 7, '#1E1E24');
  ctx.fillStyle = 'rgba(242,193,78,.3)';
  ctx.beginPath();
  ctx.arc(46, 52, 43, 0, Math.PI * 2);
  ctx.fill();
  drawFace(ctx, face, 46, 52, 38, 3, '#F2C14E');
  ctx.save();
  ctx.translate(18, -12);
  const crown = new Path2D(CROWN_PATH);
  ctx.fillStyle = '#F2C14E';
  ctx.fill(crown);
  ctx.strokeStyle = '#C99A2E';
  ctx.lineWidth = 2;
  ctx.lineJoin = 'round';
  ctx.stroke(crown);
  ctx.fillStyle = '#D4252F';
  ctx.beginPath();
  ctx.arc(28, 16, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.font = `700 12px ${SANS}`;
  const label = 'Bạn đây!';
  const w = ctx.measureText(label).width + 20;
  rect(ctx, 46 - w / 2, -40, w, 22, '#F2C14E', 11);
  ctx.fillStyle = '#0B1F33';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 46, -29);
}

function drawSnow(ctx: AnyContext2D, top: number) {
  ctx.fillStyle = '#E6EEF5';
  ctx.beginPath();
  ctx.ellipse(CARD_W / 2, top + 1250, 1600, 1250, 0, 0, Math.PI * 2);
  ctx.fill();
  const g = ctx.createRadialGradient(CARD_W / 2, top, 0, CARD_W / 2, top, 700);
  g.addColorStop(0, 'rgba(255,255,255,.9)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, top, CARD_W, CARD_H - top);
}

/** "Lưu ảnh cả đội": the whole team standing on the snow, the user in the middle. */
export async function composeTeamCard(face: ImageBitmap | null): Promise<Blob> {
  const [, photos] = await Promise.all([loadFonts(), Promise.all(CREW.map((m) => loadImage(m.src)))]);
  const canvas = makeCanvas(CARD_W, CARD_H);
  const ctx = context2d(canvas);
  drawSky(ctx, 1225);
  centerText(ctx, 'Cả phòng chào bạn!', 170, `400 92px ${SCRIPT}`, '#F2C14E', true);
  centerText(ctx, `Noel 2026 · ${TEAM_SIZE} chú lùn Noel`, 250, `600 40px ${SANS}`, '#D9E1E8');

  // The design's crowd area (390 wide), scaled up and centred.
  const S = 2.2;
  const ox = (CARD_W - 390 * S) / 2;
  const oy = 420;
  drawSnow(ctx, oy + 10 * S);

  const people = [
    ...CREW.map((m, i) => ({ z: m.z, draw: () => {
      // Scale about the bottom centre of the 70×118 box, as on screen.
      ctx.translate(ox + (m.x + 35 * (1 - m.k)) * S, oy + (m.y + 118 * (1 - m.k)) * S);
      ctx.scale(m.k * S, m.k * S);
      drawElf(ctx, photos[i] ?? null);
    } })),
    { z: YOU.z, draw: () => {
      ctx.translate(ox + YOU.x * S, oy + YOU.y * S);
      ctx.scale(S, S);
      drawYou(ctx, face);
    } },
  ].sort((a, b) => a.z - b.z);
  for (const p of people) {
    ctx.save();
    p.draw();
    ctx.restore();
  }
  return toBlob(canvas, 'image/png');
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
