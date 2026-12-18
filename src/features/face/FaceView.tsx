import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { clampZoom } from '../../app/store';
import { clampOffset, type Offset, viewRect } from './cropMath';

interface Props {
  content: ImageBitmap;
  zoom: number;
  offset: Offset;
  /** Extra pan allowance (fraction of diameter): > 0 for a transparent cutout, 0 for a full photo. */
  slack: number;
  onChange(zoom: number, offset: Offset): void;
}

interface Pt {
  x: number;
  y: number;
}

/**
 * Bauble content: draws `content` with the zoom/pan transform (pixels are never
 * changed here) and handles one-finger drag + two-finger pinch via pointer events.
 */
export function FaceView({ content, zoom, offset, slack, onChange }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState(0);
  const pointers = useRef(new Map<number, Pt>());
  const latest = useRef({ zoom, offset });
  useLayoutEffect(() => {
    latest.current = { zoom, offset };
  }, [zoom, offset]);

  // Track the CSS size (it follows the --bauble variable).
  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return;
    const measure = () => setSize(el.clientWidth);
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c || !size) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const px = Math.round(size * dpr);
    if (c.width !== px) {
      c.width = px;
      c.height = px;
    }
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, px, px);
    ctx.imageSmoothingQuality = 'high';
    const r = viewRect({ w: content.width, h: content.height }, px, zoom, offset);
    ctx.drawImage(content, r.x, r.y, r.w, r.h);
  }, [content, zoom, offset, size]);

  const dims = { w: content.width, h: content.height };
  const commit = (z: number, o: Offset) => {
    const nz = clampZoom(z);
    onChange(nz, clampOffset(o, dims, nz, slack));
  };

  const onDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture?.(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
  };

  const onMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const map = pointers.current;
    const prev = map.get(e.pointerId);
    if (!prev || !size) return;
    const before = [...map.values()];
    map.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const after = [...map.values()];
    const { zoom: z, offset: o } = latest.current;

    if (after.length === 1) {
      commit(z, { x: o.x + (e.clientX - prev.x) / size, y: o.y + (e.clientY - prev.y) / size });
    } else if (after.length >= 2) {
      const [a0, b0] = before as [Pt, Pt];
      const [a1, b1] = after as [Pt, Pt];
      const d0 = Math.hypot(a0.x - b0.x, a0.y - b0.y) || 1;
      const d1 = Math.hypot(a1.x - b1.x, a1.y - b1.y);
      const mid = (p: Pt, q: Pt) => ({ x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 });
      const m0 = mid(a0, b0);
      const m1 = mid(a1, b1);
      commit(z * (d1 / d0), { x: o.x + (m1.x - m0.x) / size, y: o.y + (m1.y - m0.y) / size });
    }
  };

  const onUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    pointers.current.delete(e.pointerId);
  };

  return (
    <canvas
      ref={canvasRef}
      data-testid="face-view"
      aria-label="Ảnh khuôn mặt"
      role="img"
      className="absolute inset-0 h-full w-full cursor-grab touch-none select-none active:cursor-grabbing"
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      onWheel={(e) => commit(latest.current.zoom * (e.deltaY < 0 ? 1.06 : 1 / 1.06), latest.current.offset)}
    />
  );
}
