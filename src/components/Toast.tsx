import { useEffect } from 'react';
import { CheckIcon } from './icons';

export const TOAST_MS = 2400;

interface Props {
  message: string | null;
  onHide(): void;
}

/**
 * Dark pill with a green check. The `role="status"` region stays mounted so
 * screen readers announce each new message.
 */
export function Toast({ message, onHide }: Props) {
  useEffect(() => {
    if (!message) return;
    const t = window.setTimeout(onHide, TOAST_MS);
    return () => window.clearTimeout(t);
  }, [message, onHide]);

  return (
    <div role="status" aria-live="polite" className="flex h-[34px] justify-center">
      {message && (
        <div className="flex items-center gap-2 rounded-[17px] bg-night-900 px-4 text-sm font-semibold text-cream-50 shadow-lg">
          <CheckIcon size={16} className="text-success-300" />
          {message}
        </div>
      )}
    </div>
  );
}
