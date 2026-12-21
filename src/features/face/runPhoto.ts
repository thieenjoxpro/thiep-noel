import { closeBitmaps, useFlow, ZOOM_DEFAULT } from '../../app/store';

/**
 * Photo → processing overlay → crop / manualCrop. The pipeline module (and
 * MediaPipe behind it) is loaded lazily. If the user leaves meanwhile
 * (runId changed), results are closed and dropped.
 */
export async function runPhoto(getBitmap: () => Promise<ImageBitmap | null>): Promise<void> {
  const flow = useFlow.getState();
  const runId = flow.runId;
  const stale = () => useFlow.getState().runId !== runId;
  useFlow.setState({ error: undefined, stage: 'load' });
  flow.go('processing');

  let source: ImageBitmap | null = null;
  try {
    source = await getBitmap();
  } catch {
    source = null;
  }
  if (!source || stale()) {
    closeBitmaps(source ?? undefined);
    if (!stale()) useFlow.getState().go('photo');
    return;
  }
  useFlow.setState({ source });

  const { processPhoto } = await import('./pipeline');
  const result = await processPhoto(source, (stage) => {
    if (!stale()) useFlow.setState({ stage });
  });
  if (stale()) {
    closeBitmaps(result.cutout);
    return;
  }
  useFlow.setState({
    faceBox: result.faceBox,
    cutout: result.cutout,
    error: result.error,
    zoom: ZOOM_DEFAULT,
    offset: { x: 0, y: 0 },
    stage: undefined,
  });
  useFlow.getState().go(result.mode === 'auto' ? 'crop' : 'manualCrop');
}
