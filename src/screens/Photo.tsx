import { useEffect, useRef } from 'react';
import { useFlow } from '../app/store';
import { Bauble } from '../components/Bauble';
import { Button } from '../components/Button';
import { Chip } from '../components/Chip';
import { CameraIcon, GalleryIcon, LockIcon, PersonIcon, ShutterIcon, SunIcon } from '../components/icons';
import { useCamera } from '../features/camera/useCamera';
import { runPhoto } from '../features/face/runPhoto';
import { preloadModels } from '../features/face/vision';
import { loadPhotoFile } from '../lib/image/normalize';
import { Processing } from './Processing';
import { StepScreen } from './StepScreen';

export function Photo() {
  useEffect(() => preloadModels(), []);
  const step = useFlow((s) => s.step);
  const cameraError = useFlow((s) => s.error === 'camera-denied');
  const fileRef = useRef<HTMLInputElement>(null);
  const { videoRef, status, start, stop, capture } = useCamera();
  const live = status === 'live';

  const openCamera = async () => {
    useFlow.setState({ error: undefined });
    const ok = await start();
    if (!ok) useFlow.setState({ error: 'camera-denied' });
  };

  const shoot = () => void runPhoto(() => capture());

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // allow picking the same file again
    if (!file) return;
    stop();
    void runPhoto(() => loadPhotoFile(file));
  };

  return (
    <StepScreen label="Bước 1: chọn ảnh" step={1}>
      <h1 className="mb-2 mt-[30px] text-[30px] font-bold leading-[1.25] short:mb-1 short:mt-3 short:text-[26px]">
        Gửi khuôn mặt của bạn
      </h1>
      <p className="balance m-0 text-base leading-[1.55] text-mist-200">
        Mình cắt riêng khuôn mặt bạn ra để đặt vào quả cầu tuyết lắc quẻ 2027.
      </p>

      <Bauble swaying={!live} className="mt-3.5 short:mt-1">
        {/* Mirrored for the front camera; captured pixels are not mirrored. */}
        <video
          ref={videoRef}
          playsInline
          muted
          aria-label="Xem trước camera"
          className={`absolute inset-0 h-full w-full -scale-x-100 object-cover ${live ? '' : 'hidden'}`}
        />
        {!live && (
          <>
            <PersonIcon size={64} strokeWidth={1.6} className="opacity-70 short:h-11 short:w-11" />
            <span className="px-5 text-center text-sm text-mist-200 short:text-[13px]">Khuôn mặt sẽ hiện ở đây</span>
          </>
        )}
      </Bauble>

      <ul className="mt-[22px] flex list-none flex-wrap justify-center gap-2 p-0 short:mt-2.5 short:gap-1.5">
        <Chip icon={<SunIcon size={16} />}>Thẳng mặt, đủ sáng</Chip>
        <Chip icon={<PersonIcon size={16} />}>Chỉ một người</Chip>
        <Chip icon={<LockIcon size={16} />}>Không lưu ảnh</Chip>
      </ul>

      {cameraError && (
        <p role="alert" className="balance mx-auto mb-0 mt-3 max-w-[320px] text-center text-sm leading-snug text-amber-300">
          Không mở được camera. Bạn hãy chọn ảnh từ thư viện nhé.
        </p>
      )}

      <div className="min-h-5 flex-1 short:min-h-3" />

      {/* No `capture` attribute, so the OS offers the photo library. */}
      <input ref={fileRef} type="file" accept="image/*" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={onFile} />

      <div className="flex flex-col gap-3">
        {live ? (
          <>
            <Button icon={<ShutterIcon />} onClick={shoot}>
              Chụp
            </Button>
            <Button variant="secondary" onClick={stop}>
              Huỷ
            </Button>
          </>
        ) : (
          <>
            <Button icon={<CameraIcon />} onClick={() => void openCamera()} disabled={status === 'starting'}>
              Chụp ảnh
            </Button>
            <Button
              variant="secondary"
              icon={<GalleryIcon className="text-gold-400" />}
              onClick={() => fileRef.current?.click()}
            >
              Chọn từ thư viện
            </Button>
          </>
        )}
      </div>

      {step === 'processing' && <Processing />}
    </StepScreen>
  );
}
