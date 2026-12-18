import { useEffect, useState } from 'react';
import { context2d, makeCanvas, toBlob } from './canvas';

/**
 * Object URL (blob:) of an in-memory bitmap, for use in SVG <image>. The URL is
 * revoked when the bitmap changes or the component unmounts (§2: image data stays
 * in memory, object URLs are released when leaving a step).
 */
export function useBitmapUrl(bitmap: ImageBitmap | null): string | null {
  // Keyed by bitmap, so a stale URL is never returned for a new bitmap.
  const [made, setMade] = useState<{ bitmap: ImageBitmap; url: string } | null>(null);

  useEffect(() => {
    if (!bitmap) return;
    let alive = true;
    let url: string | null = null;
    void (async () => {
      try {
        const canvas = makeCanvas(bitmap.width, bitmap.height);
        context2d(canvas).drawImage(bitmap, 0, 0);
        const blob = await toBlob(canvas, 'image/png');
        if (!alive) return;
        url = URL.createObjectURL(blob);
        setMade({ bitmap, url });
      } catch {
        // No canvas (old browser / tests): the decor keeps its drawn faces.
      }
    })();
    return () => {
      alive = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [bitmap]);

  return made && made.bitmap === bitmap ? made.url : null;
}
