import { create } from 'zustand';
import { createMusicPlayer } from './player';
import type { MusicPlayer } from './types';

interface MusicState {
  /** Actually playing. */
  on: boolean;
  /** The user wants music (false once they switch it off). */
  wanted: boolean;
  /** Starts the music. Call it from a tap: browsers allow audio only after a user gesture. */
  start(): Promise<void>;
  toggle(): void;
}

let player: MusicPlayer | null = null;
let listening = false;

/**
 * App-wide background music: started when the gift opens (a tap), then it plays
 * across every step. Pauses while the tab is hidden. If the browser still blocks
 * it, it starts on the next tap anywhere, unless the user switched it off.
 */
export const useMusic = create<MusicState>()((set, get) => {
  const play = async () => {
    player ??= createMusicPlayer();
    const ok = await player.play();
    if (!get().wanted) {
      player.stop();
      return;
    }
    set({ on: ok });
    if (!ok) document.addEventListener('pointerdown', retry, { once: true, capture: true });
  };
  const retry = () => {
    if (get().wanted && !get().on) void play();
  };
  const listen = () => {
    if (listening || typeof document === 'undefined') return;
    listening = true;
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        player?.stop();
        set({ on: false });
      } else if (get().wanted) void play();
    });
  };

  return {
    on: false,
    wanted: false,
    start: async () => {
      listen();
      set({ wanted: true });
      await play();
    },
    toggle: () => {
      if (get().on) {
        set({ wanted: false, on: false });
        player?.stop();
      } else {
        void get().start();
      }
    },
  };
});
