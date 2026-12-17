import { useEffect } from 'react';
import { Crop } from '../screens/Crop';
import { Globe } from '../screens/Globe';
import { ManualCrop } from '../screens/ManualCrop';
import { Photo } from '../screens/Photo';
import { Welcome } from '../screens/Welcome';
import { syncHistory } from './history';
import { useFlow } from './store';

export function App() {
  const step = useFlow((s) => s.step);

  useEffect(() => syncHistory(useFlow), []);

  return (
    // Desktop: a centred 430px "phone column" on the night background.
    <div className="relative mx-auto min-h-dvh w-full max-w-[430px] overflow-hidden shadow-[0_0_80px_rgba(0,0,0,.45)]">
      {step === 'welcome' && <Welcome />}
      {/* TODO(M3): 'processing' renders the Processing overlay over Photo. */}
      {(step === 'photo' || step === 'processing') && <Photo />}
      {step === 'crop' && <Crop />}
      {step === 'manualCrop' && <ManualCrop />}
      {step === 'globe' && <Globe />}
    </div>
  );
}
