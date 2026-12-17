export interface MusicPlayer {
  /** Starts (or resumes) playback. Resolves false when the browser blocks audio until a tap. */
  play(): Promise<boolean>;
  stop(): void;
  /** Releases the audio resources. */
  dispose(): void;
}
