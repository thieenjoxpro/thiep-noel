import { useFlow } from '../app/store';
import { Bauble } from '../components/Bauble';
import { Button } from '../components/Button';
import { Chip } from '../components/Chip';
import { CameraIcon, GalleryIcon, LockIcon, PersonIcon, SunIcon } from '../components/icons';
import { StepScreen } from './StepScreen';

export function Photo() {
  const go = useFlow((s) => s.go);

  return (
    <StepScreen label="Bước 1: chọn ảnh" step={1}>
      <h1 className="mb-2 mt-[30px] text-[30px] font-bold leading-[1.25] short:mb-1 short:mt-3 short:text-[26px]">
        Chọn ảnh của bạn
      </h1>
      <p className="balance m-0 text-base leading-[1.55] text-mist-200">
        Khuôn mặt bạn sẽ được treo vào quả châu và đặt trong quả cầu tuyết.
      </p>

      <Bauble swaying className="mt-3.5 short:mt-1">
        <PersonIcon size={64} strokeWidth={1.6} className="opacity-70 short:h-11 short:w-11" />
        <span className="px-5 text-center text-sm text-mist-200 short:text-[13px]">Khuôn mặt sẽ hiện ở đây</span>
      </Bauble>

      <ul className="mt-[22px] flex list-none flex-wrap justify-center gap-2 p-0 short:mt-2.5 short:gap-1.5">
        <Chip icon={<SunIcon size={16} />}>Thẳng mặt, đủ sáng</Chip>
        <Chip icon={<PersonIcon size={16} />}>Chỉ một người</Chip>
        <Chip icon={<LockIcon size={16} />}>Không lưu ảnh</Chip>
      </ul>

      <div className="min-h-5 flex-1 short:min-h-3" />

      {/* TODO(M2): camera (getUserMedia) and <input type="file" accept="image/*">. */}
      <div className="flex flex-col gap-3">
        <Button icon={<CameraIcon />} onClick={() => go('crop')}>
          Chụp ảnh
        </Button>
        <Button variant="secondary" icon={<GalleryIcon className="text-gold-400" />} onClick={() => go('crop')}>
          Chọn từ thư viện
        </Button>
      </div>
    </StepScreen>
  );
}
