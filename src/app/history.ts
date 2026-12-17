import type { StoreApi, UseBoundStore } from 'zustand';
import type { FlowState, Step } from './store';

const STEPS: readonly Step[] = ['welcome', 'photo', 'processing', 'crop', 'manualCrop', 'globe'];

function isStep(v: unknown): v is Step {
  return typeof v === 'string' && (STEPS as readonly string[]).includes(v);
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
    const step: Step = isStep(raw) ? raw : 'welcome';
    fromPop = true;
    store.getState().go(step);
    fromPop = false;
  };
  window.addEventListener('popstate', onPop);

  return () => {
    unsubscribe();
    window.removeEventListener('popstate', onPop);
  };
}
