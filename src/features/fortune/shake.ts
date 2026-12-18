export const SHAKE_THRESHOLD = 15; // m/s², without gravity
export const SHAKE_DEBOUNCE_MS = 1000;
const G = 9.81;

export interface MotionSample {
  x: number | null;
  y: number | null;
  z: number | null;
}

/** Acceleration magnitude without gravity; falls back to the gravity-including reading minus g. */
export function shakeMagnitude(acc: MotionSample | null, withGravity: MotionSample | null): number {
  const mag = (s: MotionSample) => Math.hypot(s.x ?? 0, s.y ?? 0, s.z ?? 0);
  if (acc && acc.x !== null) return mag(acc);
  if (withGravity && withGravity.x !== null) return Math.abs(mag(withGravity) - G);
  return 0;
}

/** Returns a detector: true when a spike exceeds the threshold, at most once per debounce window. */
export function createShakeDetector(threshold = SHAKE_THRESHOLD, debounceMs = SHAKE_DEBOUNCE_MS) {
  let last = -Infinity;
  return (magnitude: number, now: number): boolean => {
    if (magnitude <= threshold || now - last < debounceMs) return false;
    last = now;
    return true;
  };
}

type PermissionFn = () => Promise<'granted' | 'denied'>;

/** iOS 13+ needs permission from a user gesture; elsewhere motion is just available. */
export async function requestMotionPermission(): Promise<boolean> {
  if (typeof DeviceMotionEvent === 'undefined') return false;
  const req = (DeviceMotionEvent as unknown as { requestPermission?: PermissionFn }).requestPermission;
  if (!req) return true;
  try {
    return (await req()) === 'granted';
  } catch {
    return false;
  }
}

/** Calls `onShake` on device-motion spikes. Returns an unsubscribe function. */
export function listenForShake(onShake: () => void): () => void {
  const detect = createShakeDetector();
  const handler = (e: DeviceMotionEvent) => {
    if (detect(shakeMagnitude(e.acceleration, e.accelerationIncludingGravity), performance.now())) onShake();
  };
  window.addEventListener('devicemotion', handler);
  return () => window.removeEventListener('devicemotion', handler);
}
