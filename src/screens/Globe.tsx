import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useFlow } from '../app/store';
import { Button } from '../components/Button';
import { BitmapCover } from '../components/BitmapCover';
import {
  ChevronLeftIcon,
  DownloadIcon,
  GalleryIcon,
  MusicIcon,
  MusicOffIcon,
  RedoIcon,
  ShareIcon,
  SnowflakeIcon,
} from '../components/icons';
import { IconButton } from '../components/IconButton';
import { Progress } from '../components/Progress';
import { Screen } from '../components/Screen';
import { Toast } from '../components/Toast';
import { Garland } from '../decor/Garland';
import { SnowGround } from '../decor/Hills';
import { RunningReindeer } from '../decor/RunningReindeer';
import { Snowfall } from '../decor/Snowfall';
import { SwingingSanta } from '../decor/SwingingSanta';
import { loadPhotoFile } from '../lib/image/normalize';
import { useBitmapUrl } from '../lib/image/useBitmapUrl';
import { useReducedMotion } from '../lib/motion';
import { useMusic } from '../features/music/useMusic';
import type { SnowGlobeHandle } from '../features/globe/SnowGlobe';
import { listenForShake, requestMotionPermission } from '../features/globe/shake';

// The renderer and the export are lazy chunks, off the welcome screen's critical path.
const SnowGlobe = lazy(() => import('../features/globe/SnowGlobe').then((m) => ({ default: m.SnowGlobe })));
type ExportModules = [typeof import('../features/export/compose'), typeof import('../features/export/saveShare')];
const loadExport = () =>
  Promise.all([import('../features/export/compose'), import('../features/export/saveShare')]) as Promise<ExportModules>;

const hasMotionPermissionApi = () =>
  typeof DeviceMotionEvent !== 'undefined' && 'requestPermission' in (DeviceMotionEvent as object);

const CREST = 'var(--globe-crest)';

export function Globe() {
  const go = useFlow((s) => s.go);
  const face = useFlow((s) => s.face) ?? null;
  const background = useFlow((s) => s.background) ?? null;
  const setBackground = useFlow((s) => s.setBackground);
  const faceUrl = useBitmapUrl(face);
  const music = useMusic();
  const bgInput = useRef<HTMLInputElement>(null);
  const reduced = useReducedMotion();
  const [toast, setToast] = useState<string | null>(null);
  const [wobble, setWobble] = useState(false);
  const hideToast = useCallback(() => setToast(null), []);
  const globeRef = useRef<SnowGlobeHandle>(null);
  const motionAsked = useRef(false);
  const stopMotion = useRef<(() => void) | null>(null);

  /*
   * The PNG is rendered ahead of time (initially and whenever the snow settles),
   * so a tap on "Lưu ảnh"/"Chia sẻ" reaches navigator.share() without a long
   * await. iOS Safari rejects share() once the tap's user activation has expired.
   */
  const card = useRef<Promise<Blob> | null>(null);
  const mods = useRef<ExportModules | null>(null);
  const prepare = useCallback(() => {
    const p = loadExport().then((m) => {
      mods.current = m;
      // Read the backdrop at render time, so a change made right before is included.
      return m[0].composeCard(face, globeRef.current?.snapshot() ?? [], useFlow.getState().background ?? null);
    });
    card.current = p;
    p.catch(() => {
      if (card.current === p) card.current = null;
    });
  }, [face]);

  const shake = () => {
    card.current = null;
    globeRef.current?.shake();
    if (!reduced) setWobble(true);
    // iOS: the motion permission prompt must come from a user gesture (first "Lắc" tap).
    if (!motionAsked.current && hasMotionPermissionApi()) {
      motionAsked.current = true;
      void requestMotionPermission().then((ok) => {
        if (ok && !stopMotion.current) stopMotion.current = listenForShake(() => shakeRef.current());
      });
    }
  };
  const shakeRef = useRef(shake);
  useLayoutEffect(() => {
    shakeRef.current = shake;
  });

  useEffect(() => {
    // Android & co.: no permission API, listen right away.
    if (!hasMotionPermissionApi() && typeof DeviceMotionEvent !== 'undefined') {
      stopMotion.current = listenForShake(() => shakeRef.current());
    }
    return () => stopMotion.current?.();
  }, []);

  const getCard = async (): Promise<[Blob, ExportModules[1]] | null> => {
    try {
      if (!card.current) prepare();
      const blob = await card.current;
      const m = mods.current ?? (await loadExport());
      return blob ? [blob, m[1]] : null;
    } catch {
      return null;
    }
  };

  const onBackgroundButton = () => {
    if (background) {
      setBackground(undefined);
      prepare();
      setToast('Đã bỏ ảnh nền');
    } else {
      bgInput.current?.click();
    }
  };

  const onBackgroundFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const runId = useFlow.getState().runId;
    try {
      const bmp = await loadPhotoFile(file);
      // The user left the globe ("Làm lại") meanwhile: drop it.
      if (useFlow.getState().runId !== runId) {
        bmp.close();
        return;
      }
      setBackground(bmp);
      prepare();
      setToast('Đã đổi ảnh nền');
    } catch {
      setToast('Không mở được ảnh này');
    }
  };

  const onSave = async () => {
    const got = await getCard();
    if (!got) return;
    const [blob, io] = got;
    const outcome = await io.saveImage(blob, () => setToast('Đang mở menu chia sẻ'));
    if (outcome === 'downloaded') setToast('Đã lưu ảnh vào máy');
  };

  const onShare = async () => {
    const got = await getCard();
    if (!got) return;
    const [blob, io] = got;
    const outcome = await io.shareImage(blob, () => setToast('Đang mở menu chia sẻ'));
    if (outcome === 'downloaded') setToast('Đã lưu ảnh vào máy');
  };

  return (
    <Screen label="Bước 3: quả cầu tuyết">
      {background && (
        <>
          <BitmapCover bitmap={background} />
          {/* Navy wash keeps the title and buttons legible on any photo. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-night-950/60 via-night-950/25 to-night-950/50"
          />
        </>
      )}
      <Snowfall count={30} seed={3} />
      <Garland />
      <SwingingSanta size="md" className="right-[18px]" faceUrl={faceUrl} />
      <SnowGround crest={CREST} />
      <RunningReindeer width={110} restX={30} crest={CREST} duration={15} faceUrl={faceUrl} />
      <RunningReindeer
        width={76}
        restX={230}
        delay={-7.5}
        opacity={0.85}
        crest={CREST}
        duration={15}
        faceUrl={faceUrl}
      />

      <div className="relative z-10 flex flex-1 flex-col px-6 pb-[calc(32px+var(--safe-bottom))] pt-[calc(60px+var(--safe-top))] short:pb-[calc(16px+var(--safe-bottom))] short:pt-[calc(40px+var(--safe-top))]">
        <div className="flex w-[250px] max-w-[calc(100%-84px)] items-center gap-3.5">
          <IconButton aria-label="Quay lại" onClick={() => window.history.back()}>
            <ChevronLeftIcon />
          </IconButton>
          <Progress step={3} />
        </div>
        <h1 className="title-script mb-0 mt-3.5 text-[30px] leading-[1.3] short:mt-2 short:text-[26px]">
          Quả cầu của bạn
        </h1>

        <div className="relative mx-auto mt-4 short:mt-2" style={{ width: 'var(--globe)' }}>
          <div
            className={`relative rounded-full ${wobble ? 'anim-wobble' : ''}`}
            style={{ width: 'var(--globe)', height: 'var(--globe)' }}
            onAnimationEnd={() => setWobble(false)}
          >
            <div className="absolute inset-0 rounded-full" style={{ boxShadow: '0 0 50px rgba(108,184,255,.18)' }}>
              <Suspense fallback={<div className="h-full w-full rounded-full bg-[#0F2A47]" />}>
                <SnowGlobe ref={globeRef} face={face} onSettled={prepare} />
              </Suspense>
            </div>
          </div>
          <svg
            aria-hidden="true"
            viewBox="0 0 300 64"
            className="relative left-1/2 -mt-4 block w-[calc(var(--globe)+20px)] -translate-x-1/2"
          >
            <path d="M40 6 H260 L284 60 H16 Z" fill="#8A5632" />
            <path d="M40 6 H260 L264 16 H36 Z" fill="#A66B40" />
            <rect x="92" y="24" width="116" height="24" rx="4" fill="#F2C14E" />
            <text
              x="150"
              y="41"
              textAnchor="middle"
              fontSize="13"
              fontWeight="700"
              fill="#0B1F33"
              fontFamily="'Be Vietnam Pro', system-ui, sans-serif"
            >
              NOEL 2026
            </text>
          </svg>
          <button
            type="button"
            aria-label={music.on ? 'Tắt nhạc' : 'Bật nhạc'}
            aria-pressed={music.on}
            onClick={music.toggle}
            className="absolute left-[-12px] top-[4px] flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-night-800/90 text-cream-50 shadow-[0_6px_16px_rgba(0,0,0,.3)] active:brightness-110"
          >
            {music.on ? <MusicIcon size={20} /> : <MusicOffIcon size={20} />}
          </button>
          <button
            type="button"
            aria-label={background ? 'Bỏ ảnh nền' : 'Chọn ảnh nền'}
            onClick={onBackgroundButton}
            className="absolute bottom-[56px] left-[-15px] flex h-[60px] w-[60px] flex-col items-center justify-center rounded-full border border-white/15 bg-night-800/90 text-[11px] font-bold text-cream-50 shadow-[0_8px_20px_rgba(0,0,0,.35)] active:brightness-110"
          >
            <GalleryIcon size={22} />
            <span aria-hidden="true">{background ? 'Bỏ nền' : 'Nền'}</span>
          </button>
          <input
            ref={bgInput}
            type="file"
            accept="image/*"
            className="sr-only"
            tabIndex={-1}
            aria-hidden="true"
            onChange={(e) => void onBackgroundFile(e)}
          />
          <button
            type="button"
            aria-label="Lắc tuyết"
            onClick={shake}
            className="absolute bottom-[56px] right-[-15px] flex h-[60px] w-[60px] flex-col items-center justify-center rounded-full bg-gold-400 text-[11px] font-bold text-night-900 shadow-[0_8px_20px_rgba(0,0,0,.35)] active:brightness-95"
          >
            <SnowflakeIcon size={22} strokeWidth={2.2} />
            <span aria-hidden="true">Lắc</span>
          </button>
        </div>

        <div className="min-h-[72px] flex-1 short:min-h-[56px]" />

        <Toast message={toast} onHide={hideToast} />

        <div className="mt-3 flex flex-col gap-3 short:mt-1.5 short:gap-2.5">
          <Button icon={<DownloadIcon />} onClick={() => void onSave()}>
            Lưu ảnh
          </Button>
          <div className="grid grid-cols-2 gap-3 short:gap-2.5">
            <Button variant="dark" icon={<ShareIcon size={20} />} onClick={() => void onShare()}>
              Chia sẻ
            </Button>
            <Button
              variant="dark"
              icon={<RedoIcon size={20} />}
              // go('photo') releases every image (reset + bitmap.close()).
              onClick={() => go('photo')}
            >
              Làm lại
            </Button>
          </div>
        </div>
      </div>
    </Screen>
  );
}
