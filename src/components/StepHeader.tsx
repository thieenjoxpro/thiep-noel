import type { StepNo } from './Progress';
import { ChevronLeftIcon } from './icons';
import { IconButton } from './IconButton';
import { Progress } from './Progress';

interface Props {
  step: StepNo;
  onBack(): void;
}

/** Back button + progress. Leaves ~84px on the right for the small swinging Santa. */
export function StepHeader({ step, onBack }: Props) {
  return (
    <div className="mr-[84px] flex items-center gap-3.5">
      <IconButton aria-label="Quay lại" onClick={onBack}>
        <ChevronLeftIcon />
      </IconButton>
      <Progress step={step} />
    </div>
  );
}
