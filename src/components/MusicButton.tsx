import { useMusic } from '../features/music/musicStore';
import { MusicIcon, MusicOffIcon } from './icons';

/** Round on/off switch for the background music. */
export function MusicButton({ className = '' }: { className?: string }) {
  const on = useMusic((s) => s.on);
  const toggle = useMusic((s) => s.toggle);
  return (
    <button
      type="button"
      aria-label={on ? 'Tắt nhạc' : 'Bật nhạc'}
      aria-pressed={on}
      onClick={toggle}
      className={`z-30 flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-night-800/90 text-cream-50 shadow-[0_6px_16px_rgba(0,0,0,.3)] active:brightness-110 ${className}`}
    >
      {on ? <MusicIcon size={20} /> : <MusicOffIcon size={20} />}
    </button>
  );
}
