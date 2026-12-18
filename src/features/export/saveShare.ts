export const FILE_NAME = 'thiep-noel-2026.png';

export type Outcome = 'shared' | 'downloaded' | 'cancelled';

export function isIOS(nav: Pick<Navigator, 'userAgent' | 'maxTouchPoints'> = navigator): boolean {
  return /iPad|iPhone|iPod/.test(nav.userAgent) || (/Macintosh/.test(nav.userAgent) && nav.maxTouchPoints > 1);
}

function toFile(blob: Blob): File {
  return new File([blob], FILE_NAME, { type: blob.type || 'image/png' });
}

function canShareFile(file: File): boolean {
  try {
    return typeof navigator.share === 'function' && navigator.canShare?.({ files: [file] }) === true;
  } catch {
    return false;
  }
}

/** <a download> with an object URL that is revoked right after the click. */
export function download(blob: Blob): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = FILE_NAME;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

const isAbort = (e: unknown) => e instanceof DOMException && e.name === 'AbortError';

async function shareFile(file: File, data: ShareData, beforeShare?: () => void): Promise<Outcome> {
  beforeShare?.();
  try {
    await navigator.share({ ...data, files: [file] });
    return 'shared';
  } catch (e) {
    if (isAbort(e)) return 'cancelled';
    throw e;
  }
}

/**
 * "Lưu ảnh": on iOS the share sheet has "Lưu hình ảnh" (a download would open a
 * new tab instead of the Photos app); elsewhere a plain download.
 */
export async function saveImage(blob: Blob, beforeShare?: () => void): Promise<Outcome> {
  const file = toFile(blob);
  if (isIOS() && canShareFile(file)) {
    try {
      return await shareFile(file, {}, beforeShare);
    } catch {
      // NotAllowedError etc.: fall through to download.
    }
  }
  download(blob);
  return 'downloaded';
}

/** "Chia sẻ": Web Share with the file, falling back to download. */
export async function shareImage(blob: Blob, beforeShare?: () => void): Promise<Outcome> {
  const file = toFile(blob);
  if (canShareFile(file)) {
    try {
      return await shareFile(file, { title: 'Thiệp Noel 2026', text: 'Giáng sinh an lành!' }, beforeShare);
    } catch {
      // fall back below
    }
  }
  download(blob);
  return 'downloaded';
}
