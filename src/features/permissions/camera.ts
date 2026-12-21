export type Grant = 'granted' | 'denied' | 'unavailable';

/**
 * Asks for the camera now so the photo step opens instantly. The stream is
 * stopped at once: nothing is captured, recorded or kept (§2).
 */
export async function requestCamera(): Promise<Grant> {
  if (!navigator.mediaDevices?.getUserMedia) return 'unavailable';
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
    for (const track of stream.getTracks()) track.stop();
    return 'granted';
  } catch {
    return 'denied';
  }
}
