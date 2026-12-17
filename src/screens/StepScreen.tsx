import type { ReactNode } from 'react';
import { Screen } from '../components/Screen';
import { StepHeader } from '../components/StepHeader';
import { Garland } from '../decor/Garland';
import { Snowfall } from '../decor/Snowfall';
import { SwingingSanta } from '../decor/SwingingSanta';

interface Props {
  label: string;
  step: 1 | 2 | 3;
  children: ReactNode;
}

/** Shared frame for steps 1–2: snow, garland, small Santa top-right, header. */
export function StepScreen({ label, step, children }: Props) {
  return (
    <Screen label={label}>
      <Snowfall count={28} seed={2} />
      <Garland />
      <SwingingSanta size="sm" className="right-[26px]" />
      <div className="relative z-10 flex flex-1 flex-col px-6 pb-[calc(32px+var(--safe-bottom))] pt-[calc(60px+var(--safe-top))] short:pb-[calc(16px+var(--safe-bottom))] short:pt-[calc(40px+var(--safe-top))]">
        <StepHeader step={step} onBack={() => window.history.back()} />
        {children}
      </div>
    </Screen>
  );
}
