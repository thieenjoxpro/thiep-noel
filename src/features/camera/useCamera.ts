import { useCallback, useEffect, useRef, useState } from 'react';
import { captureVideoFrame } from '../../lib/image/normalize';

export type CameraStatus = 'idle' | 'starting' | 'live' | 'error';

/**
 * Front camera preview + capture (§5.2). Tracks are stopped after capture, on
 * unmount and when the page is hidden, so the camera light never stays on.
 */
export function useCamera() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [status, setStatus] = useState<CameraStatus>('idle');

  const stop = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setStatus((s) => (s === 'error' ? s : 'idle'));
  }, []);

  /** Resolves false when the camera is denied, missing or blocked (in-app browsers). */
  const start = useCallback(async (): Promise<boolean> => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setStatus('error');
      return false;
    }
    setStatus('starting');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 1280 } },
        audio: false,
      });
      streamRef.current = stream;
      const v = videoRef.current;
      if (v) {
        v.srcObject = stream;
        await v.play().catch(() => {});
      }
      setStatus('live');
      return true;
    } catch {
      setStatus('error');
      return false;
    }
  }, []);

  const capture = useCallback(async (): Promise<ImageBitmap | null> => {
    const v = videoRef.current;
    if (!v || !v.videoWidth) return null;
    try {
      return await captureVideoFrame(v);
    } finally {
      stop();
    }
  }, [stop]);

  useEffect(() => {
    const onVis = () => {
      if (document.visibilityState === 'hidden') stop();
    };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    };
  }, [stop]);

  return { videoRef, status, start, stop, capture };
}
