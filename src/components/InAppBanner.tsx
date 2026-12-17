import { useState } from 'react';
import { detectInAppBrowser } from '../lib/device';

/**
 * In-app browsers (Zalo, Facebook, Messenger, Instagram, TikTok) often block the
 * camera. The library picker still works there, so this is only a hint (§10).
 */
export function InAppBanner() {
  const [inApp] = useState(() => (typeof navigator === 'undefined' ? null : detectInAppBrowser(navigator.userAgent)));
  const [dismissed, setDismissed] = useState(false);
  const [copied, setCopied] = useState(false);
  if (!inApp || dismissed) return null;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      role="region"
      aria-label="Gợi ý trình duyệt"
      className="absolute inset-x-3 top-[calc(12px+var(--safe-top))] z-40 flex items-center gap-2 rounded-2xl border border-[rgba(242,193,78,.5)] bg-night-900 py-1.5 pl-3.5 pr-1.5 text-[13px] leading-snug shadow-lg"
    >
      <p className="m-0 flex-1">Để dùng camera, hãy mở bằng Safari hoặc Chrome.</p>
      <button
        type="button"
        onClick={() => void copy()}
        className="h-11 flex-none rounded-full bg-gold-400 px-3 font-semibold text-night-900"
      >
        {copied ? 'Đã sao chép' : 'Sao chép link'}
      </button>
      <button
        type="button"
        aria-label="Đóng"
        onClick={() => setDismissed(true)}
        className="flex h-11 w-9 flex-none items-center justify-center text-mist-200"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>
    </div>
  );
}
