import { useCallback, useEffect, useRef, useState } from 'react';
import { createMusicPlayer } from './player';
import type { MusicPlayer } from './types';

/**
 * Background music for a screen: tries to start on mount; if the browser wants a
 * user gesture first (iOS, first visit), it starts on the next tap anywhere,
 * unless the user switched it off. Pauses while the tab is hidden.
 */
export function useMusic() {
  const player = useRef<MusicPlayer | null>(null);
  const [on, setOn] = useState(false);
  /** The user's choice; false once they tap the music button off. */
  const wanted = useRef(true);

  const start = useCallback(async () => {
    const p = (player.current ??= createMusicPlayer());
    const ok = await p.play();
    // Unmounted (disposed) meanwhile: nothing to update.
    if (player.current !== p) return false;
    if (wanted.current) setOn(ok);
    else p.stop();
    return ok;
  }, []);

  useEffect(() => {
    let disposed = false;
    const onFirstTap = () => {
      if (wanted.current && !disposed) void start();
    };
    void start().then((ok) => {
      if (!ok && !disposed) document.addEventListener('pointerdown', onFirstTap, { once: true, capture: true });
    });
    const onVisibility = () => {
      if (document.hidden) player.current?.stop();
      else if (wanted.current) void start();
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      disposed = true;
      document.removeEventListener('pointerdown', onFirstTap, { capture: true });
      document.removeEventListener('visibilitychange', onVisibility);
      player.current?.dispose();
      player.current = null;
    };
  }, [start]);

  const toggle = useCallback(() => {
    if (on) {
      wanted.current = false;
      player.current?.stop();
      setOn(false);
    } else {
      wanted.current = true;
      void start();
    }
  }, [on, start]);

  return { on, toggle };
}
