/**
 * Short "winner" theme for the honour screen. The audio file is NOT in the
 * repository (it is copyrighted): drop your own licensed track at
 * public/audio/assemble.mp3 and it plays; without it the screen stays silent
 * and the background music carries on.
 */
export const THEME_URL = '/audio/assemble.mp3';

export interface ThemePlayer {
  /** Resolves false when there is no file or the browser blocks audio. */
  play(): Promise<boolean>;
  stop(): void;
}

export function createThemePlayer(url: string = THEME_URL): ThemePlayer {
  let audio: HTMLAudioElement | null = null;
  return {
    async play() {
      try {
        audio ??= Object.assign(new Audio(url), { preload: 'auto', volume: 0.85 });
        await audio.play();
        return true;
      } catch {
        return false;
      }
    },
    stop() {
      audio?.pause();
      audio?.removeAttribute('src');
      audio?.load();
      audio = null;
    },
  };
}
