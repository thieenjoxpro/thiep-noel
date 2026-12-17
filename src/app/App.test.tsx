import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fakeBitmap } from '../test/fakes';
import { media } from '../test/setup';

// --- Mocks: MediaPipe, image decoding, canvas-heavy modules ---------------
const processPhoto = vi.fn();
vi.mock('../features/face/pipeline', () => ({ processPhoto: (...a: unknown[]) => processPhoto(...a) }));
vi.mock('../features/face/vision', () => ({ preloadModels: vi.fn(), prefetchModelFiles: vi.fn(), loadModels: vi.fn() }));
vi.mock('../lib/image/normalize', () => ({
  loadPhotoFile: vi.fn(async () => fakeBitmap(1000, 800)),
  captureVideoFrame: vi.fn(async () => fakeBitmap(1280, 720)),
}));
vi.mock('../features/face/composeFace', () => ({ composeFace: vi.fn(async () => fakeBitmap()) }));
const composeCard = vi.fn(async () => new Blob(['png'], { type: 'image/png' }));
const saveImage = vi.fn(async (_b: Blob, _before?: () => void) => 'downloaded');
const shareImage = vi.fn(async (_b: Blob, before?: () => void) => {
  before?.();
  return 'shared';
});
vi.mock('../features/export/compose', () => ({ composeCard: () => composeCard() }));
vi.mock('../features/export/saveShare', () => ({
  saveImage: (b: Blob, f?: () => void) => saveImage(b, f),
  shareImage: (b: Blob, f?: () => void) => shareImage(b, f),
}));

const { App } = await import('./App');
const { useFlow } = await import('./store');

beforeEach(() => {
  useFlow.getState().reset();
  useFlow.setState({ step: 'welcome' });
  window.history.replaceState(null, '');
  processPhoto.mockReset();
  saveImage.mockClear();
  shareImage.mockClear();
});

const pickFile = async (container: HTMLElement) => {
  const input = container.querySelector<HTMLInputElement>('input[type="file"]');
  if (!input) throw new Error('no file input');
  expect(input).toHaveAttribute('accept', 'image/*');
  expect(input).not.toHaveAttribute('capture');
  await userEvent.upload(input, new File(['x'], 'me.jpg', { type: 'image/jpeg' }));
};

describe('flow', () => {
  it('Welcome → "Tạo thiệp của bạn" → Photo screen', async () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Giáng sinh an lành' })).toBeInTheDocument();
    expect(screen.getByText('Ảnh chỉ xử lý trên máy bạn, không được lưu lại')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /Tạo thiệp của bạn/ }));
    expect(screen.getByRole('heading', { name: 'Chọn ảnh của bạn' })).toBeInTheDocument();
    expect(screen.getByText('Bước 1/3')).toBeInTheDocument();
    expect(screen.getByText('Không lưu ảnh')).toBeInTheDocument();
  });

  it('library photo with a detectable face → Crop with "Đã tìm thấy khuôn mặt"', async () => {
    processPhoto.mockResolvedValue({ mode: 'auto', cutout: fakeBitmap(), faceBox: { x: 1, y: 2, w: 3, h: 4 } });
    useFlow.setState({ step: 'photo' });
    const { container } = render(<App />);
    await pickFile(container);
    expect(await screen.findByText('Đã tìm thấy khuôn mặt')).toBeInTheDocument();
    expect(screen.getByText('Bước 2/3')).toBeInTheDocument();
    expect(useFlow.getState().source).toBeDefined();
  });

  it('detector finds no face → ManualCrop with "Chưa thấy khuôn mặt rõ"', async () => {
    processPhoto.mockResolvedValue({ mode: 'manual', error: 'no-face' });
    useFlow.setState({ step: 'photo' });
    const { container } = render(<App />);
    await pickFile(container);
    expect(await screen.findByText('Chưa thấy khuôn mặt rõ')).toBeInTheDocument();
    expect(screen.getByText('Kéo và phóng to để đặt khuôn mặt vào giữa vòng tròn.')).toBeInTheDocument();
  });

  it('shows the processing overlay while the pipeline runs', async () => {
    let finish: (v: unknown) => void = () => {};
    processPhoto.mockImplementation((_s: ImageBitmap, onStage: (s: string) => void) => {
      onStage('segment');
      return new Promise((r) => (finish = r));
    });
    useFlow.setState({ step: 'photo' });
    const { container } = render(<App />);
    await pickFile(container);
    expect(await screen.findByText('Đang tách nền…')).toBeInTheDocument();
    await act(async () => finish({ mode: 'manual', error: 'no-face' }));
    expect(await screen.findByText('Chưa thấy khuôn mặt rõ')).toBeInTheDocument();
  });

  it('camera permission denied → inline message, library still works', async () => {
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: { getUserMedia: vi.fn().mockRejectedValue(new DOMException('denied', 'NotAllowedError')) },
    });
    useFlow.setState({ step: 'photo' });
    render(<App />);
    await userEvent.click(screen.getByRole('button', { name: 'Chụp ảnh' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Không mở được camera. Bạn hãy chọn ảnh từ thư viện nhé.');
    expect(screen.getByRole('button', { name: 'Chọn từ thư viện' })).toBeEnabled();
    expect(useFlow.getState().error).toBe('camera-denied');
  });

  it('crop → "Đặt vào quả cầu" → globe; browser Back returns to crop', async () => {
    useFlow.setState({ step: 'crop', source: fakeBitmap(1000, 800), cutout: fakeBitmap() });
    render(<App />);
    expect(screen.getByLabelText('Phóng to')).toHaveValue('120');
    await userEvent.click(screen.getByRole('button', { name: 'Phóng to thêm' }));
    expect(useFlow.getState().zoom).toBeCloseTo(1.3);
    await userEvent.click(screen.getByRole('button', { name: /Đặt vào quả cầu/ }));
    expect(await screen.findByRole('heading', { name: 'Quả cầu của bạn' })).toBeInTheDocument();
    act(() => window.history.back());
    await waitFor(() => expect(screen.getByText('Đã tìm thấy khuôn mặt')).toBeInTheDocument());
  });

  it('Globe "Lưu ảnh" saves and shows the toast', async () => {
    useFlow.setState({ step: 'globe', face: fakeBitmap() });
    render(<App />);
    await userEvent.click(screen.getByRole('button', { name: 'Lưu ảnh' }));
    await waitFor(() => expect(saveImage).toHaveBeenCalledOnce());
    expect(await screen.findByRole('status')).toHaveTextContent('Đã lưu ảnh vào máy');
  });

  it('Globe "Chia sẻ" opens the share sheet with a toast', async () => {
    useFlow.setState({ step: 'globe', face: fakeBitmap() });
    render(<App />);
    await userEvent.click(screen.getByRole('button', { name: 'Chia sẻ' }));
    await waitFor(() => expect(shareImage).toHaveBeenCalledOnce());
    expect(screen.getByRole('status')).toHaveTextContent('Đang mở menu chia sẻ');
  });

  it('Globe "Làm lại" resets state, closes bitmaps and goes to Photo', async () => {
    const source = fakeBitmap(1000, 800);
    const cutout = fakeBitmap();
    const face = fakeBitmap();
    useFlow.setState({ step: 'globe', source, cutout, face, zoom: 1.7 });
    render(<App />);
    await userEvent.click(screen.getByRole('button', { name: 'Lắc tuyết' }));
    await userEvent.click(screen.getByRole('button', { name: 'Làm lại' }));
    expect(screen.getByRole('heading', { name: 'Chọn ảnh của bạn' })).toBeInTheDocument();
    expect(source.close).toHaveBeenCalled();
    expect(cutout.close).toHaveBeenCalled();
    expect(face.close).toHaveBeenCalled();
    const s = useFlow.getState();
    expect([s.source, s.cutout, s.face]).toEqual([undefined, undefined, undefined]);
    expect(s.zoom).toBe(1.2);
  });

  it('Back to a step whose images were released falls back to Photo', async () => {
    render(<App />);
    await userEvent.click(screen.getByRole('button', { name: /Tạo thiệp/ }));
    act(() => {
      window.history.pushState({ step: 'globe' }, '');
      window.history.pushState({ step: 'photo' }, '');
    });
    act(() => window.history.back());
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Chọn ảnh của bạn' })).toBeInTheDocument());
  });
});

describe('reduced motion', () => {
  const animated = (root: HTMLElement) =>
    Array.from(root.querySelectorAll<Element>('*')).filter((el) =>
      (el.getAttribute('class') ?? '').split(/\s+/).some((c) => c.startsWith('anim-')),
    );

  it.each(['welcome', 'photo', 'globe'] as const)('%s: decor animates normally', (step) => {
    useFlow.setState({ step });
    const { container } = render(<App />);
    expect(animated(container).length).toBeGreaterThan(0);
  });

  it.each(['welcome', 'photo', 'globe'] as const)('%s: no running animation with reduce', (step) => {
    media.reducedMotion = true;
    useFlow.setState({ step });
    const { container } = render(<App />);
    expect(animated(container)).toEqual([]);
    expect(container.querySelectorAll('[data-decor="flake"]').length).toBeGreaterThan(0);
  });
});
