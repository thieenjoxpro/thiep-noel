import {
  DEER,
  DEER_FACE,
  DEER_VIEWBOX,
  deerMarkup,
  FACE_FILL,
  type FaceSlot,
  SANTA,
  SANTA_FACE,
  SANTA_VIEWBOX,
  santaMarkup,
  svgDocument,
} from '../../decor/characters';
import { type AnyContext2D, context2d, makeCanvas, toBlob } from '../../lib/image/canvas';
import { coverRect } from '../../lib/image/cover';
import { mulberry32 } from '../../lib/random';
import type { Particle } from '../globe/particles';
import { createGlobeRenderer } from '../globe/renderer';

export const CARD_W = 1080;
export const CARD_H = 1350;
const GLOBE = 760;
const GLOBE_X = (CARD_W - GLOBE) / 2;
const GLOBE_Y = 300;

const BULBS: ReadonlyArray<readonly [number, number]> = [
  [39, 20], [78, 28], [117, 29], [156, 23], [195, 10], [234, 23], [273, 29], [312, 28], [351, 20],
];
const BULB_COLORS = ['#FF5A5F', '#F2C14E', '#4CC38A', '#6CB8FF'] as const;

function drawSky(ctx: AnyContext2D) {
  const g = ctx.createLinearGradient(0, 0, 0, CARD_H);
  g.addColorStop(0, '#06142A');
  g.addColorStop(0.55, '#0B1F33');
  g.addColorStop(1, '#143456');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  const rnd = mulberry32(1225);
  for (let i = 0; i < 70; i++) {
    ctx.globalAlpha = 0.3 + rnd() * 0.6;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(rnd() * CARD_W, 90 + rnd() * 1000, 1 + rnd() * 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

/** The user's backdrop photo, cropped to fill, under a navy wash so texts stay legible. */
function drawBackdrop(ctx: AnyContext2D, bg: ImageBitmap) {
  const r = coverRect(bg.width, bg.height, CARD_W, CARD_H);
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(bg, r.sx, r.sy, r.sw, r.sh, 0, 0, CARD_W, CARD_H);
  const g = ctx.createLinearGradient(0, 0, 0, CARD_H);
  g.addColorStop(0, 'rgba(6,20,42,.62)');
  g.addColorStop(0.35, 'rgba(6,20,42,.28)');
  g.addColorStop(1, 'rgba(6,20,42,.45)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CARD_W, CARD_H);
}

/** Decodes constant SVG markup (data: URL, allowed by the CSP's img-src). */
async function svgImage(inner: string, w: number, h: number): Promise<HTMLImageElement> {
  const img = new Image();
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgDocument(inner, w, h))}`;
  await img.decode();
  return img;
}

interface Character {
  below: HTMLImageElement;
  above: HTMLImageElement | null;
  view: { w: number; h: number };
  slot: FaceSlot;
}

async function loadCharacters(withFace: boolean): Promise<{ santa: Character; deer: Character }> {
  const [santaBelow, santaAbove, deerBelow, deerAbove] = await Promise.all([
    svgImage(santaMarkup(withFace), SANTA_VIEWBOX.w, SANTA_VIEWBOX.h),
    withFace ? svgImage(SANTA.faceTop, SANTA_VIEWBOX.w, SANTA_VIEWBOX.h) : null,
    svgImage(deerMarkup(withFace), DEER_VIEWBOX.w, DEER_VIEWBOX.h),
    withFace ? svgImage(DEER.faceTop, DEER_VIEWBOX.w, DEER_VIEWBOX.h) : null,
  ]);
  return {
    santa: { below: santaBelow, above: santaAbove, view: SANTA_VIEWBOX, slot: SANTA_FACE },
    deer: { below: deerBelow, above: deerAbove, view: DEER_VIEWBOX, slot: DEER_FACE },
  };
}

/** Draws a character `w` px wide at (x, y); the face (if any) goes between its layers. */
function drawCharacter(
  ctx: AnyContext2D,
  c: Character,
  face: ImageBitmap | null,
  x: number,
  y: number,
  w: number,
  mirror = false,
) {
  const k = w / c.view.w;
  ctx.save();
  ctx.translate(mirror ? x + w : x, y);
  ctx.scale(mirror ? -k : k, k);
  ctx.drawImage(c.below, 0, 0, c.view.w, c.view.h);
  if (face && c.above) {
    const { cx, cy, r } = c.slot;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = FACE_FILL;
    ctx.fill();
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(face, cx - r, cy - r, r * 2, r * 2);
    ctx.restore();
    ctx.drawImage(c.above, 0, 0, c.view.w, c.view.h);
  }
  ctx.restore();
}

/** Santa hanging on the right of the globe, a reindeer on the snow on each side. */
async function drawCharacters(ctx: AnyContext2D, face: ImageBitmap | null) {
  let chars: Awaited<ReturnType<typeof loadCharacters>>;
  try {
    chars = await loadCharacters(face !== null);
  } catch {
    return; // SVG decode unsupported: the card still has the globe.
  }
  // Clear of the title (ends ≈ x 890) and of the globe (its edge is ≈ x 910 at Santa's feet).
  const santaW = 190;
  const santaX = 880;
  const santaY = 330;
  ctx.strokeStyle = '#C9A36B';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(santaX + santaW / 2, 60);
  ctx.lineTo(santaX + santaW / 2, santaY + 4);
  ctx.stroke();
  drawCharacter(ctx, chars.santa, face, santaX, santaY, santaW);

  // Hooves sit at 90% of the deer's height, sunk a little into the snow (crest ≈ 1200).
  const deerW = 220;
  const deerH = (deerW * DEER_VIEWBOX.h) / DEER_VIEWBOX.w;
  const deerY = 1222 - deerH * 0.9;
  drawCharacter(ctx, chars.deer, face, -20, deerY, deerW);
  drawCharacter(ctx, chars.deer, face, 870, deerY, deerW, true);
}

function drawGarland(ctx: AnyContext2D) {
  const sx = CARD_W / 390;
  const sy = 2.2;
  ctx.strokeStyle = '#2E4A3A';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 6 * sy);
  ctx.quadraticCurveTo(97 * sx, 50 * sy, 195 * sx, 10 * sy);
  ctx.quadraticCurveTo(293 * sx, 50 * sy, 390 * sx, 6 * sy);
  ctx.stroke();
  BULBS.forEach(([x, y], i) => {
    const color = BULB_COLORS[i % BULB_COLORS.length] ?? '#F2C14E';
    const cx = x * sx;
    const cy = y * sy + 14;
    ctx.save();
    ctx.shadowColor = color;
    ctx.shadowBlur = 30;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 12, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#3B4B3F';
    ctx.fillRect(cx - 7, cy - 24, 14, 10);
  });
}

function drawGround(ctx: AnyContext2D) {
  ctx.fillStyle = '#E6EEF5';
  ctx.beginPath();
  ctx.ellipse(CARD_W / 2, 1200 + 900, 2400, 900, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawBase(ctx: AnyContext2D) {
  const k = 800 / 300;
  ctx.save();
  ctx.translate(CARD_W / 2 - 150 * k, GLOBE_Y + GLOBE - 42);
  ctx.scale(k, k);
  ctx.fillStyle = '#8A5632';
  ctx.beginPath();
  ctx.moveTo(40, 6);
  ctx.lineTo(260, 6);
  ctx.lineTo(284, 60);
  ctx.lineTo(16, 60);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#A66B40';
  ctx.beginPath();
  ctx.moveTo(40, 6);
  ctx.lineTo(260, 6);
  ctx.lineTo(264, 16);
  ctx.lineTo(36, 16);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#F2C14E';
  ctx.beginPath();
  ctx.roundRect(92, 24, 116, 24, 4);
  ctx.fill();
  ctx.fillStyle = '#0B1F33';
  ctx.font = '700 13px "Be Vietnam Pro", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('NOEL 2026', 150, 37);
  ctx.restore();
}

function drawTexts(ctx: AnyContext2D) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#F2C14E';
  ctx.shadowColor = 'rgba(242,193,78,.45)';
  ctx.shadowBlur = 40;
  ctx.font = '400 92px Pacifico, cursive';
  ctx.fillText('Giáng sinh an lành', CARD_W / 2, 250);
  ctx.restore();

  ctx.fillStyle = '#2A3F57';
  ctx.font = '600 30px "Be Vietnam Pro", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('noel.oxpro.site', CARD_W / 2, CARD_H - 48);
}

/** Fonts are loaded lazily by the stylesheet; make sure the glyphs we draw are ready. */
async function fontsReady(): Promise<void> {
  if (typeof document === 'undefined' || !document.fonts) return;
  await Promise.allSettled([
    document.fonts.load('400 92px Pacifico', 'Giáng sinh an lành'),
    document.fonts.load('700 13px "Be Vietnam Pro"', 'NOEL 2026'),
    document.fonts.load('600 30px "Be Vietnam Pro"', 'noel.oxpro.site'),
  ]);
  await document.fonts.ready;
}

/** Renders the 1080×1350 (4:5) card to a PNG blob (§9). Image data stays in memory. */
export async function composeCard(
  face: ImageBitmap | null,
  particles: readonly Particle[],
  background: ImageBitmap | null = null,
): Promise<Blob> {
  await fontsReady();
  const canvas = makeCanvas(CARD_W, CARD_H);
  const ctx = context2d(canvas);
  if (background) drawBackdrop(ctx, background);
  else drawSky(ctx);
  drawGarland(ctx);
  drawGround(ctx);
  drawTexts(ctx);
  // Shadow under the globe.
  ctx.fillStyle = 'rgba(0,0,0,.25)';
  ctx.beginPath();
  ctx.ellipse(CARD_W / 2, GLOBE_Y + GLOBE + 100, 420, 40, 0, 0, Math.PI * 2);
  ctx.fill();
  drawBase(ctx);
  await drawCharacters(ctx, face);
  createGlobeRenderer(GLOBE, face).draw(ctx, particles, GLOBE_X, GLOBE_Y);
  return toBlob(canvas, 'image/png');
}
