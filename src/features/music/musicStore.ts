import { create } from 'zustand';
import { createMusicPlayer } from './player';
import { createThemePlayer, type ThemePlayer } from './theme';
import type { MusicPlayer } from './types';

interface MusicState {
  /** Actually playing. */
  on: boolean;
  /** The user wants music (false once they switch it off). */
  wanted: boolean;
  /** Starts the music. Call it from a tap: browsers allow audio only after a user gesture. */
  start(): Promise<void>;
  toggle(): void;
  /** Plays the winner theme over the background music (which pauses meanwhile). False if unavailable. */
  playTheme(): Promise<boolean>;
  /** Stops the theme and brings the background music back if the user wants it. */
  stopTheme(): void;
}

let player: MusicPlayer | null = null;
let listening = false;
let theme: ThemePlayer | null = null;

/**
 * App-wide background music: started when the gift opens (a tap), then it plays
 * across every step. Pauses while the tab is hidden. If the browser still blocks
 * it, it starts on the next tap anywhere, unless the user switched it off.
 */
export const useMusic = create<MusicState>()((set, get) => {
  const play = async () => {
    if (theme) return; // the theme has the stage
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
    playTheme: async () => {
      theme?.stop();
      const t = createThemePlayer();
      if (!(await t.play())) {
        t.stop();
        return false;
      }
      theme = t;
      player?.stop();
      set({ on: false });
      return true;
    },
    stopTheme: () => {
      if (!theme) return;
      theme.stop();
      theme = null;
      if (get().wanted) void play();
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
