import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useFlow } from '../app/store';
import { Button } from '../components/Button';
import { CheckIcon, DownloadIcon } from '../components/icons';
import { MusicButton } from '../components/MusicButton';
import { Toast } from '../components/Toast';
import { useCardSaver } from '../features/export/useCardSaver';
import { drawFortune, FORTUNES } from '../features/fortune/fortunes';
import { listenForShake, requestMotionPermission } from '../features/fortune/shake';
import { HattedFace } from '../features/team/Elf';
import { useBitmapUrl } from '../lib/image/useBitmapUrl';
import { useAnim } from '../lib/motion';
import { StepScreen } from './StepScreen';

export const SHAKE_MS = 1200;

const hasMotionPermissionApi = () =>
  typeof DeviceMotionEvent !== 'undefined' && 'requestPermission' in (DeviceMotionEvent as object);

function Tube() {
  const sticks = [
    [34, 14, 70],
    [46, 4, 80],
    [58, 18, 66],
    [78, 8, 76],
    [90, 20, 64],
  ] as const;
  return (
    <svg aria-hidden="true" viewBox="0 0 130 200" width="130" height="200" className="block">
      {sticks.map(([x, y, h]) => (
        <g key={x}>
          <rect x={x} y={y} width="6" height={h} rx="2" fill="#E8C98E" />
          <rect x={x} y={y} width="6" height="10" fill="#D4252F" />
        </g>
      ))}
      <path d="M22 64 H108 L102 192 H28 Z" fill="#B81D26" />
      <path d="M22 64 H108 L107 78 H23 Z" fill="#F2C14E" />
      <path d="M26 172 H104 L103 186 H27 Z" fill="#F2C14E" />
      <ellipse cx="65" cy="64" rx="43" ry="8" fill="#7A1218" />
      <circle cx="65" cy="124" r="26" fill="#F2C14E" />
      <circle cx="65" cy="124" r="21" fill="none" stroke="#B81D26" strokeWidth="2" />
      <text
        x="65"
        y="130"
        textAnchor="middle"
        fontSize="17"
        fontWeight="700"
        fill="#B81D26"
        fontFamily="'Be Vietnam Pro', system-ui, sans-serif"
      >
        LỘC
      </text>
    </svg>
  );
}

const TILES = [
  ['health', 'Sức khoẻ'],
  ['money', 'Tiền bạc'],
  ['work', 'Công việc'],
  ['joy', 'Niềm vui'],
] as const;

/** Step 4/4 "Lắc quẻ 2027": tap the tube (or shake the phone) to draw a fortune. */
export function Fortune() {
  const anim = useAnim();
  const go = useFlow((s) => s.go);
  const face = useFlow((s) => s.face) ?? null;
  const index = useFlow((s) => s.fortune);
  const faceUrl = useBitmapUrl(face);
  const [shaking, setShaking] = useState(false);
  const [saved, setSaved] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const hideToast = useCallback(() => setToast(null), []);
  const timer = useRef<number | undefined>(undefined);
  const motionAsked = useRef(false);
  const stopMotion = useRef<(() => void) | null>(null);
  const fortune = index === undefined ? undefined : FORTUNES[index];

  const save = useCardSaver(
    (cards) => (fortune ? cards.composeFortuneCard(face, fortune) : Promise.reject(new Error('no fortune'))),
    fortune !== undefined && !shaking,
    [face, fortune],
  );

  const shake = () => {
    if (shaking) return;
    setShaking(true);
    setSaved(false);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      useFlow.setState({ fortune: drawFortune(useFlow.getState().fortune) });
      setShaking(false);
    }, SHAKE_MS);
    // iOS: the motion permission prompt must come from a user gesture (first tap).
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
    return () => {
      stopMotion.current?.();
      stopMotion.current = null;
      window.clearTimeout(timer.current);
    };
  }, []);

  const onSave = async () => {
    const r = await save(() => setToast('Đang mở menu chia sẻ'));
    if (r === 'saved' || r === 'shared') {
      setSaved(true);
      if (r === 'saved') setToast('Đã lưu thiệp vào máy');
    } else if (r === 'failed') {
      setToast('Chưa lưu được thiệp, thử lại nhé');
    }
  };

  return (
    <StepScreen label="Bước 4: lắc quẻ" step={4}>
      <MusicButton className="absolute right-0 top-[72px] short:top-[64px]" />
      <h1 className="title-script mb-0.5 mt-[22px] text-[32px] leading-[1.3] short:mt-2 short:text-[28px]">Lắc quẻ 2027</h1>
      <p className={`m-0 text-[15px] leading-normal text-mist-200 short:text-sm ${fortune || shaking ? 'tiny:hidden' : ''}`}>
        Chạm vào ống quẻ hoặc lắc điện thoại để xin quẻ đầu năm.
      </p>

      <div className="relative mt-1.5 flex h-[140px] flex-none justify-center short:h-[110px] tiny:h-[92px]">
        {fortune && !shaking && (
          <div
            key={fortune.no}
            aria-hidden="true"
            className={`absolute left-[calc(50%+19px)] top-0 h-[100px] w-2.5 origin-bottom rotate-[24deg] rounded-[3px] bg-[#E8C98E] short:h-[80px] tiny:h-[64px] ${anim('anim-rise')}`}
          >
            <div className="h-[18px] rounded-t-[3px] bg-red-600" />
            <div className="mt-2 w-3 text-center text-[10px] font-bold text-[#7A1218] [writing-mode:vertical-rl]">{fortune.no}</div>
          </div>
        )}
        <button
          type="button"
          aria-label="Lắc ống quẻ"
          onClick={shake}
          className="rounded-2xl [-webkit-tap-highlight-color:transparent]"
        >
          <div className={`h-[140px] w-[130px] short:h-[110px] tiny:h-[92px] ${shaking ? anim('anim-tube-shake') : ''}`}>
            <div className="origin-top scale-[.7] short:scale-[.55] tiny:scale-[.46]">
              <Tube />
            </div>
          </div>
        </button>
      </div>

      <div aria-live="polite" className="flex min-h-0 flex-col">
        {shaking && (
          <p className="m-0 flex h-[200px] items-center justify-center text-lg font-bold text-gold-400">Đang lắc... lộc lộc lộc!</p>
        )}
        {!shaking && !fortune && (
          <p className="m-0 flex h-[120px] items-center justify-center text-base font-semibold text-gold-400">
            Chạm vào ống để xin quẻ nhé!
          </p>
        )}
        {!shaking && fortune && (
          <div
            key={fortune.no}
            className={`mt-2.5 rounded-[20px] bg-cream-50 px-4 py-3.5 text-[#1F2A37] shadow-[0_16px_40px_rgba(0,0,0,.35)] short:mt-1 short:py-2.5 ${anim('anim-card-in')}`}
          >
            <div className="flex items-center gap-3">
              <HattedFace src={faceUrl} size={56} border="3px solid #F2C14E" background="#F2D2B6" />
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold text-[#6B7785]">Quẻ của bạn</div>
                <div className="text-xl font-bold">Quẻ số {fortune.no}</div>
              </div>
              <div className="flex-none rounded-full bg-red-600 px-3 py-[5px] text-[13px] font-bold text-cream-50">{fortune.rank}</div>
            </div>
            <dl className="m-0 mt-3 grid grid-cols-2 gap-2 short:mt-2 short:gap-1.5">
              {TILES.map(([key, label]) => (
                <div key={key} className="rounded-xl bg-[#F4EBDB] px-2.5 py-2 short:py-1.5">
                  <dt className="text-xs font-semibold text-[#6B5A40]">{label}</dt>
                  <dd className="m-0 mt-0.5 text-sm font-semibold leading-[1.35] short:text-[13px]">{fortune[key]}</dd>
                </div>
              ))}
            </dl>
            <p className="balance mb-0 mt-2.5 text-center text-sm font-semibold leading-[1.45] text-red-700 short:mt-1.5">
              {fortune.wish}
            </p>
          </div>
        )}
      </div>

      <div className="min-h-2 flex-1" />

      <div className="relative flex flex-col gap-3 short:gap-2">
        <div className="absolute inset-x-0 -top-11">
          <Toast message={toast} onHide={hideToast} />
        </div>
        <Button
          icon={saved ? <CheckIcon size={22} /> : <DownloadIcon />}
          onClick={() => void onSave()}
          disabled={!fortune || shaking}
        >
          {saved ? 'Đã lưu thiệp vào máy' : 'Lưu thiệp và quẻ'}
        </Button>
        <div className="grid grid-cols-2 gap-3 short:gap-2">
          <Button variant="secondary" className="!h-[52px] !px-3 !text-base tiny:!h-[46px] tiny:!text-[15px]" onClick={shake}>
            Lắc lại
          </Button>
          <Button variant="secondary" className="!h-[52px] !px-3 !text-base tiny:!h-[46px] tiny:!text-[15px]" onClick={() => go('team')}>
            Xem cả phòng
          </Button>
        </div>
      </div>
    </StepScreen>
  );
}
