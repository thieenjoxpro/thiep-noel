import { useEffect } from 'react';
import { Bonus } from '../screens/Bonus';
import { Crop } from '../screens/Crop';
import { Fortune } from '../screens/Fortune';
import { Gift } from '../screens/Gift';
import { Landing } from '../screens/Landing';
import { ManualCrop } from '../screens/ManualCrop';
import { Permissions } from '../screens/Permissions';
import { Photo } from '../screens/Photo';
import { syncHistory } from './history';
import { useFlow } from './store';

export function App() {
  const step = useFlow((s) => s.step);

  useEffect(() => syncHistory(useFlow), []);

  return (
    // Desktop: a centred 430px "phone column" on the night background.
    <div className="relative mx-auto min-h-dvh w-full max-w-[430px] overflow-hidden shadow-[0_0_80px_rgba(0,0,0,.45)]">
      {step === 'landing' && <Landing />}
      {step === 'permissions' && <Permissions />}
      {step === 'bonus' && <Bonus />}
      {step === 'welcome' && <Gift />}
      {(step === 'photo' || step === 'processing') && <Photo />}
      {step === 'crop' && <Crop />}
      {step === 'manualCrop' && <ManualCrop />}
      {step === 'fortune' && <Fortune />}
    </div>
  );
}
