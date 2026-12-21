import type { StepNo } from '../components/Progress';
import type { ReactNode } from 'react';
import { Screen } from '../components/Screen';
import { StepHeader } from '../components/StepHeader';
import { Garland } from '../decor/Garland';
import { Snowfall } from '../decor/Snowfall';
import { SwingingSanta } from '../decor/SwingingSanta';
import { CrewBackdrop } from '../features/team/CrewBackdrop';

interface Props {
  label: string;
  step: StepNo;
  children: ReactNode;
  santaSize?: 'sm' | 'md';
  /** Dimmed crew running loose in the background (after the photo is sent). */
  crowd?: boolean;
}

/** Shared frame for steps 1, 2 and 4: snow, garland, small Santa top-right, header. */
export function StepScreen({ label, step, children, santaSize = 'sm', crowd = false }: Props) {
  return (
    <Screen label={label}>
      <Snowfall count={28} seed={2} />
      <Garland />
      {crowd && <CrewBackdrop dim top="40%" />}
      <SwingingSanta size={santaSize} className="right-[26px]" />
      <div className="relative z-10 flex flex-1 flex-col px-6 pb-[calc(32px+var(--safe-bottom))] pt-[calc(60px+var(--safe-top))] short:pb-[calc(16px+var(--safe-bottom))] short:pt-[calc(40px+var(--safe-top))]">
        <StepHeader step={step} onBack={() => window.history.back()} />
        {children}
      </div>
    </Screen>
  );
}
