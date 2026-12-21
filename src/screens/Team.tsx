import { useCallback, useState } from 'react';
import { useFlow } from '../app/store';
import { Button } from '../components/Button';
import { ArrowRightIcon, CheckIcon, DownloadIcon } from '../components/icons';
import { MusicButton } from '../components/MusicButton';
import { Screen } from '../components/Screen';
import { Toast } from '../components/Toast';
import { Garland } from '../decor/Garland';
import { Snowfall } from '../decor/Snowfall';
import { SwingingSanta } from '../decor/SwingingSanta';
import { useCardSaver } from '../features/export/useCardSaver';
import { TEAM_SIZE } from '../features/team/crew';
import { CrewBackdrop } from '../features/team/CrewBackdrop';
import { useBitmapUrl } from '../lib/image/useBitmapUrl';

/** "Cả phòng chạy Noel": the team running around on the snow, the user among them. */
export function Team() {
  const go = useFlow((s) => s.go);
  const face = useFlow((s) => s.face) ?? null;
  const faceUrl = useBitmapUrl(face);
  const [saved, setSaved] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const hideToast = useCallback(() => setToast(null), []);
  const save = useCardSaver((cards) => cards.composeTeamCard(face), true, [face]);

  const onSave = async () => {
    const r = await save(() => setToast('Đang mở menu chia sẻ'));
    if (r === 'saved' || r === 'shared') {
      setSaved(true);
      if (r === 'saved') setToast('Đã lưu ảnh vào máy');
    } else if (r === 'failed') {
      setToast('Chưa lưu được ảnh, thử lại nhé');
    }
  };

  return (
    <Screen label="Cả phòng chạy Noel">
      <Snowfall count={24} seed={4} />
      <Garland />
      <SwingingSanta size="sm" className="left-[300px] short:left-auto short:right-[26px]" />
      <MusicButton className="absolute right-6 top-[calc(132px+var(--safe-top))] short:top-[calc(110px+var(--safe-top))]" />

      <div className="relative z-10 mr-[72px] px-6 pt-[calc(60px+var(--safe-top))] short:pt-[calc(44px+var(--safe-top))]">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-[rgba(76,195,138,.16)] px-3 py-[5px] text-[13px] font-semibold text-success-300">
          <CheckIcon size={16} strokeWidth={2.6} />
          Bạn đã vào đội
        </div>
        <h1 className="title-script mb-1.5 mt-2.5 text-[32px] leading-[1.3] short:mt-1.5 short:text-[28px]">Cả phòng chào bạn!</h1>
        <p className="m-0 text-[15px] leading-normal text-mist-200 short:text-sm">
          Khuôn mặt bạn đã được cắt ra và nhập đoàn. {TEAM_SIZE} chú lùn Noel đang chạy tán loạn khắp màn hình, tìm xem bạn ở đâu nhé.
        </p>
      </div>

      <CrewBackdrop faceUrl={faceUrl} showYou top="26%" />

      <div className="flex-1" />

      <div className="relative z-40 flex flex-col gap-3 px-6 pb-[calc(28px+var(--safe-bottom))] short:gap-2.5 short:pb-[calc(16px+var(--safe-bottom))]">
        <div className="absolute inset-x-6 -top-11">
          <Toast message={toast} onHide={hideToast} />
        </div>
        <Button onClick={() => go('fortune')} iconAfter={<ArrowRightIcon size={20} />}>
          Lắc quẻ năm 2027
        </Button>
        <Button variant="dark" icon={saved ? <CheckIcon size={20} /> : <DownloadIcon size={20} />} onClick={() => void onSave()}>
          {saved ? 'Đã lưu ảnh cả đội' : 'Lưu ảnh cả đội'}
        </Button>
      </div>
    </Screen>
  );
}
