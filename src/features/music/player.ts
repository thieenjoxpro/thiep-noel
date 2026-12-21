import { createSynthPlayer } from './synth';
import type { MusicPlayer } from './types';

/**
 * Self-hosted track to play instead of the synthesised placeholder, e.g.
 * '/audio/noel.mp3' (put the file in public/audio/). Served from our origin, so
 * the CSP (media-src 'self') allows it. null = the synthesised placeholder tune.
 */
export const MUSIC_URL: string | null = '/audio/noel.mp3';

function createFilePlayer(url: string): MusicPlayer {
  let audio: HTMLAudioElement | null = null;
  return {
    async play() {
      audio ??= Object.assign(new Audio(url), { loop: true, preload: 'auto', volume: 0.6 });
      try {
        await audio.play();
        return true;
      } catch {
        return false;
      }
    },
    stop() {
      audio?.pause();
    },
    dispose() {
      audio?.pause();
      audio?.removeAttribute('src');
      audio?.load();
      audio = null;
    },
  };
}

export const createMusicPlayer = (): MusicPlayer => (MUSIC_URL ? createFilePlayer(MUSIC_URL) : createSynthPlayer());
