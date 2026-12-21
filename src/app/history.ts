import type { StoreApi, UseBoundStore } from 'zustand';
import type { FlowState, Step } from './store';

const STEPS: readonly Step[] = ['landing', 'bonus', 'welcome', 'photo', 'processing', 'crop', 'manualCrop', 'team', 'fortune'];

function isStep(v: unknown): v is Step {
  return typeof v === 'string' && (STEPS as readonly string[]).includes(v);
}

/**
 * Images live only in memory, so a history entry can outlive its data
 * (e.g. Back after "Làm lại"). Such steps fall back to the photo step.
 */
export function resolveStep(step: Step, s: Pick<FlowState, 'source' | 'cutout' | 'face'>): Step {
  if (step === 'processing') return 'photo';
  if (step === 'crop' && !(s.source && s.cutout)) return 'photo';
  if (step === 'manualCrop' && !s.source) return 'photo';
  if ((step === 'bonus' || step === 'welcome' || step === 'team' || step === 'fortune') && !s.face) return 'photo';
  return step;
}

/**
 * Mirrors `step` into browser history so the Back button walks back through the flow.
 * `processing` is an overlay on the photo step, so it never gets its own entry.
 * Returns a cleanup function.
 */
export function syncHistory(store: UseBoundStore<StoreApi<FlowState>>): () => void {
  let fromPop = false;
  window.history.replaceState({ step: store.getState().step }, '');

  const unsubscribe = store.subscribe((state, prev) => {
    if (state.step === prev.step || fromPop || state.step === 'processing') return;
    window.history.pushState({ step: state.step }, '');
  });

  const onPop = (e: PopStateEvent) => {
    const raw: unknown = (e.state as { step?: unknown } | null)?.step;
    const wanted: Step = isStep(raw) ? raw : 'landing';
    const step = resolveStep(wanted, store.getState());
    fromPop = true;
    store.getState().go(step);
    fromPop = false;
    if (step !== wanted) window.history.replaceState({ step }, '');
  };
  window.addEventListener('popstate', onPop);

  return () => {
    unsubscribe();
    window.removeEventListener('popstate', onPop);
  };
}
