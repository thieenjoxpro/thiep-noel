import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';

type Modules = [typeof import('./cards'), typeof import('./saveShare')];
const loadModules = () => Promise.all([import('./cards'), import('./saveShare')]) as Promise<Modules>;

export type SaveResult = 'saved' | 'shared' | 'cancelled' | 'failed';

/**
 * Renders a card PNG ahead of time (whenever `deps` change), so a tap on "Lưu"
 * reaches navigator.share() quickly: iOS Safari rejects share() once the tap's
 * user activation has expired. Returns a save function for the button.
 */
export function useCardSaver(
  make: (cards: Modules[0]) => Promise<Blob>,
  ready: boolean,
  deps: readonly unknown[],
): (beforeShare?: () => void) => Promise<SaveResult> {
  const card = useRef<Promise<Blob> | null>(null);
  const makeRef = useRef(make);
  useLayoutEffect(() => {
    makeRef.current = make;
  });

  useEffect(() => {
    card.current = null;
    if (!ready) return;
    const p = loadModules().then(([cards]) => makeRef.current(cards));
    card.current = p;
    p.catch(() => {
      if (card.current === p) card.current = null;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- deps are the caller's inputs
  }, [ready, ...deps]);

  return useCallback(async (beforeShare?: () => void) => {
    try {
      const [cards, io] = await loadModules();
      card.current ??= makeRef.current(cards);
      const blob = await card.current;
      const outcome = await io.saveImage(blob, beforeShare);
      return outcome === 'downloaded' ? 'saved' : outcome;
    } catch {
      card.current = null;
      return 'failed';
    }
  }, []);
}
