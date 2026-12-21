import { useState } from 'react';
import { useFlow } from '../app/store';
import { Button } from '../components/Button';
import { ArrowRightIcon, LockIcon } from '../components/icons';
import { Screen } from '../components/Screen';
import { Garland } from '../decor/Garland';
import { Moon } from '../decor/Moon';
import { Snowfall } from '../decor/Snowfall';
import { SwingingSanta } from '../decor/SwingingSanta';
import { requestMotionPermission } from '../features/fortune/shake';
import { useMusic } from '../features/music/musicStore';
import { type Grant, requestCamera } from '../features/permissions/camera';

type Key = 'sound' | 'motion' | 'camera';
type Result = Partial<Record<Key, Grant>>;

const ITEMS: ReadonlyArray<{ key: Key; icon: string; title: string; text: string; missed: string }> = [
  {
    key: 'sound',
    icon: '🔊',
    title: 'Âm thanh',
    text: 'Nhạc Giáng sinh và nhạc chiến thắng. Nhớ bật tiếng và chỉnh âm lượng đủ nghe nhé!',
    missed: 'Chưa bật được nhạc. Bạn vẫn chơi được, bật lại bằng nút nhạc trên màn hình.',
  },
  {
    key: 'motion',
    icon: '📳',
    title: 'Chuyển động',
    text: 'Lắc điện thoại để lắc quả cầu tuyết xin quẻ 2027.',
    missed: 'Không dùng được cảm biến. Bạn vẫn lắc bằng cách chạm vào quả cầu.',
  },
  {
    key: 'camera',
    icon: '📷',
    title: 'Camera',
    text: 'Chụp khuôn mặt tại chỗ. Ảnh không rời khỏi máy; không muốn thì chọn ảnh từ thư viện.',
    missed: 'Chưa mở được camera. Bạn vẫn chọn ảnh từ thư viện được.',
  },
];

/** Asks for sound, motion and camera up front, from one tap (browsers only allow audio and the iOS motion prompt after a gesture). */
export function Permissions() {
  const go = useFlow((s) => s.go);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Result | null>(null);

  const allow = async () => {
    if (busy) return;
    setBusy(true);
    // Both calls start inside this tap: the music needs the gesture, so does the iOS motion prompt.
    const music = useMusic.getState().start();
    const motion = requestMotionPermission();
    await music;
    const sound: Grant = useMusic.getState().on ? 'granted' : 'denied';
    const motionOk = await motion;
    const motionGrant: Grant = motionOk
      ? 'granted'
      : typeof DeviceMotionEvent === 'undefined'
        ? 'unavailable'
        : 'denied';
    const camera = await requestCamera();
    setResult({ sound, motion: motionGrant, camera });
    setBusy(false);
  };

  return (
    <Screen label="Cho phép các quyền">
      <Moon />
      <Snowfall count={22} seed={5} />
      <Garland />
      <SwingingSanta size="sm" className="left-[26px]" />
      <div className="relative z-10 flex flex-1 flex-col px-6 pb-[calc(28px+var(--safe-bottom))] pt-[calc(140px+var(--safe-top))] short:pb-[calc(16px+var(--safe-bottom))] short:pt-[calc(110px+var(--safe-top))]">
        <h1 className="title-script mb-1.5 mt-0 text-center text-[30px] leading-[1.3] short:text-[26px]">Bật các giác quan nào!</h1>
        <p className="balance m-0 text-center text-[15px] leading-[1.55] text-mist-200">
          Hãy cho phép các quyền sau để được trải nghiệm đa giác quan nhé.
        </p>

        <ul className="mb-0 mt-4 flex list-none flex-col gap-2.5 p-0 short:mt-2.5 short:gap-1.5">
          {ITEMS.map((it) => {
            const g = result?.[it.key];
            return (
              <li key={it.key} className="flex items-start gap-3 rounded-2xl bg-[rgba(255,248,236,.08)] px-3.5 py-3 short:py-2">
                <span aria-hidden="true" className="text-[26px] leading-none">
                  {it.icon}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-[15px] font-bold">
                    {it.title}
                    {g === 'granted' && <span className="text-[13px] font-semibold text-success-300">Đã bật ✓</span>}
                  </div>
                  <p className="m-0 mt-0.5 text-[13px] leading-snug text-mist-200">
                    {g && g !== 'granted' ? <span className="text-amber-300">{it.missed}</span> : it.text}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>

        {result?.sound === 'granted' && (
          <p role="status" className="balance mb-0 mt-3 text-center text-sm font-semibold text-gold-400">
            Nhạc đang phát. Hãy tăng âm lượng cho đủ nghe nhé!
          </p>
        )}

        <div className="min-h-4 flex-1" />
        <div className="flex flex-col gap-3 short:gap-2">
          {result ? (
            <Button onClick={() => go('photo')} iconAfter={<ArrowRightIcon size={20} />}>
              Tiếp tục
            </Button>
          ) : (
            <>
              <Button onClick={() => void allow()} disabled={busy}>
                {busy ? 'Đang xin phép…' : 'Cho phép và bắt đầu'}
              </Button>
              <Button variant="secondary" onClick={() => go('photo')} disabled={busy}>
                Để sau
              </Button>
            </>
          )}
          <p className="m-0 flex items-center justify-center gap-2 text-[13px] font-medium text-mist-200 tiny:hidden">
            <LockIcon size={16} />
            <span>Ảnh của bạn chỉ xử lý trên máy, không lưu lại</span>
          </p>
        </div>
      </div>
    </Screen>
  );
}
