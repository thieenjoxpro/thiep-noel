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
const png = () => new Blob(['png'], { type: 'image/png' });
const composeTeamCard = vi.fn(async (_face: ImageBitmap | null) => png());
const composeFortuneCard = vi.fn(async (_face: ImageBitmap | null, _f: unknown) => png());
const saveImage = vi.fn(async (_b: Blob, _before?: () => void) => 'downloaded');
vi.mock('../features/export/cards', () => ({
  composeTeamCard: (f: ImageBitmap | null) => composeTeamCard(f),
  composeFortuneCard: (f: ImageBitmap | null, x: unknown) => composeFortuneCard(f, x),
}));
vi.mock('../features/export/saveShare', () => ({
  saveImage: (b: Blob, f?: () => void) => saveImage(b, f),
}));
const play = vi.fn(async () => true);
vi.mock('../features/music/player', () => ({
  createMusicPlayer: () => ({ play: () => play(), stop: vi.fn(), dispose: vi.fn() }),
}));

const { App } = await import('./App');
const { useFlow } = await import('./store');

beforeEach(() => {
  useFlow.getState().reset();
  useFlow.setState({ step: 'landing', giftOpened: false, fortune: undefined });
  localStorage.clear();
  window.history.replaceState(null, '');
  processPhoto.mockReset();
  saveImage.mockClear();
  composeTeamCard.mockClear();
  composeFortuneCard.mockClear();
  play.mockClear();
});

const pickFile = async (container: HTMLElement) => {
  const input = container.querySelector<HTMLInputElement>('input[type="file"]');
  if (!input) throw new Error('no file input');
  expect(input).toHaveAttribute('accept', 'image/*');
  expect(input).not.toHaveAttribute('capture');
  await userEvent.upload(input, new File(['x'], 'me.jpg', { type: 'image/jpeg' }));
};

describe('flow', () => {
  it('landing → "Bắt đầu nào" starts the music and opens Photo', async () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: /Merry\s+Xmas!/ })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /Bắt đầu nào/ }));
    expect(play).toHaveBeenCalledOnce();
    expect(screen.getByRole('heading', { name: 'Gửi khuôn mặt của bạn' })).toBeInTheDocument();
    expect(screen.getByText('Bước 1/4')).toBeInTheDocument();
    expect(screen.getByText('Không lưu ảnh')).toBeInTheDocument();
  });

  it('gift opens after three taps, then "Vào gặp cả phòng" → Team', async () => {
    useFlow.setState({ step: 'welcome', face: fakeBitmap() });
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Có quà cho bạn nè!' })).toBeInTheDocument();
    const box = screen.getByRole('button', { name: 'Chạm để mở hộp quà' });
    expect(screen.getByText('Chạm vào hộp quà 3 lần để mở')).toBeInTheDocument();
    await userEvent.click(box);
    expect(screen.getByText('Hộp đang rung... chạm tiếp!')).toBeInTheDocument();
    await userEvent.click(box);
    expect(screen.getByText('Sắp bung rồi, chạm thêm lần nữa!')).toBeInTheDocument();
    await userEvent.click(box);
    expect(screen.getByRole('heading', { name: 'Ho ho ho!' })).toBeInTheDocument();
    expect(screen.getByText('Gửi người may mắn bốc trúng quà của mình,')).toBeInTheDocument();
    expect(screen.getByText('Ảnh của bạn chỉ xử lý trên máy, không lưu lại')).toBeInTheDocument();
    expect(await screen.findByRole('button', { name: 'Tắt nhạc' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /Vào gặp cả phòng/ }));
    expect(screen.getByRole('heading', { name: 'Cả phòng chào bạn!' })).toBeInTheDocument();
  });

  it('library photo with a detectable face → Crop with "Đã tìm thấy khuôn mặt"', async () => {
    processPhoto.mockResolvedValue({ mode: 'auto', cutout: fakeBitmap(), faceBox: { x: 1, y: 2, w: 3, h: 4 } });
    useFlow.setState({ step: 'photo' });
    const { container } = render(<App />);
    await pickFile(container);
    expect(await screen.findByText('Đã tìm thấy khuôn mặt')).toBeInTheDocument();
    expect(screen.getByText('Bước 2/4')).toBeInTheDocument();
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

  it('crop → "Nhập đoàn" → the quiz offer; browser Back returns to crop', async () => {
    useFlow.setState({ step: 'crop', source: fakeBitmap(1000, 800), cutout: fakeBitmap() });
    render(<App />);
    expect(screen.getByLabelText('Phóng to')).toHaveValue('120');
    await userEvent.click(screen.getByRole('button', { name: 'Phóng to thêm' }));
    expect(useFlow.getState().zoom).toBeCloseTo(1.3);
    await userEvent.click(screen.getByRole('button', { name: /Nhập đoàn/ }));
    expect(await screen.findByRole('heading', { name: 'Khoan đã!' })).toBeInTheDocument();
    expect(useFlow.getState().face).toBeDefined();
    act(() => window.history.back());
    await waitFor(() => expect(screen.getByText('Đã tìm thấy khuôn mặt')).toBeInTheDocument());
  });

  it('team shows every colleague photo from /team/', () => {
    useFlow.setState({ step: 'team', face: fakeBitmap() });
    const { container } = render(<App />);
    const srcs = Array.from(container.querySelectorAll('img')).map((i) => i.getAttribute('src'));
    expect(srcs.filter((s) => s?.startsWith('/team/'))).toHaveLength(19);
  });

  it('team "Lưu ảnh cả đội" saves the team card', async () => {
    const face = fakeBitmap();
    useFlow.setState({ step: 'team', face });
    render(<App />);
    await userEvent.click(screen.getByRole('button', { name: 'Lưu ảnh cả đội' }));
    await waitFor(() => expect(saveImage).toHaveBeenCalledOnce());
    expect(composeTeamCard).toHaveBeenCalledWith(face);
    expect(await screen.findByRole('button', { name: 'Đã lưu ảnh cả đội' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Đã lưu ảnh vào máy');
  });

  it('fortune: tap the tube → a fortune after the shake, never the same twice; save the card', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      useFlow.setState({ step: 'fortune', face: fakeBitmap() });
      render(<App />);
      expect(screen.getByText('Bước 4/4')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Lưu thiệp và quẻ/ })).toBeDisabled();
      await userEvent.click(screen.getByRole('button', { name: 'Lắc quả cầu tuyết' }));
      expect(screen.getByText('Đang lắc... lộc lộc lộc!')).toBeInTheDocument();
      await act(async () => vi.advanceTimersByTime(1200));
      const first = useFlow.getState().fortune;
      expect(first).toBeDefined();
      expect(screen.getByText(/^Quẻ số \d\d$/)).toBeInTheDocument();
      expect(screen.getByText('Sức khoẻ')).toBeInTheDocument();

      await userEvent.click(screen.getByRole('button', { name: 'Lắc lại' }));
      await act(async () => vi.advanceTimersByTime(1200));
      expect(useFlow.getState().fortune).not.toBe(first);

      await userEvent.click(screen.getByRole('button', { name: /Lưu thiệp và quẻ/ }));
      await waitFor(() => expect(saveImage).toHaveBeenCalledOnce());
      expect(composeFortuneCard).toHaveBeenCalled();
      expect(await screen.findByRole('button', { name: /Đã lưu thiệp vào máy/ })).toBeInTheDocument();

      await userEvent.click(screen.getByRole('button', { name: 'Xem cả phòng' }));
      expect(screen.getByRole('heading', { name: 'Cả phòng chào bạn!' })).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });

  it('going back to Photo releases every image', async () => {
    const source = fakeBitmap(1000, 800);
    const cutout = fakeBitmap();
    const face = fakeBitmap();
    useFlow.setState({ step: 'team', source, cutout, face, zoom: 1.7 });
    render(<App />);
    act(() => useFlow.getState().go('photo'));
    expect(screen.getByRole('heading', { name: 'Gửi khuôn mặt của bạn' })).toBeInTheDocument();
    expect(source.close).toHaveBeenCalled();
    expect(cutout.close).toHaveBeenCalled();
    expect(face.close).toHaveBeenCalled();
    const s = useFlow.getState();
    expect([s.source, s.cutout, s.face]).toEqual([undefined, undefined, undefined]);
    expect(s.zoom).toBe(1.2);
  });

  it('Back to a step whose images were released falls back to Photo', async () => {
    useFlow.setState({ step: 'photo' });
    render(<App />);
    act(() => {
      window.history.pushState({ step: 'team' }, '');
      window.history.pushState({ step: 'photo' }, '');
    });
    act(() => window.history.back());
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Gửi khuôn mặt của bạn' })).toBeInTheDocument());
  });
});

describe('reduced motion', () => {
  const animated = (root: HTMLElement) =>
    Array.from(root.querySelectorAll<Element>('*')).filter((el) =>
      (el.getAttribute('class') ?? '').split(/\s+/).some((c) => c.startsWith('anim-')),
    );
  const STEPS = ['landing', 'welcome', 'photo', 'team', 'fortune'] as const;
  const setup = (step: (typeof STEPS)[number]) =>
    useFlow.setState({ step, face: step === 'team' || step === 'fortune' ? fakeBitmap() : undefined, giftOpened: false });

  it.each(STEPS)('%s: decor animates normally', (step) => {
    setup(step);
    const { container } = render(<App />);
    expect(animated(container).length).toBeGreaterThan(0);
  });

  it.each(STEPS)('%s: no running animation with reduce', (step) => {
    media.reducedMotion = true;
    setup(step);
    const { container } = render(<App />);
    expect(animated(container)).toEqual([]);
    expect(container.querySelectorAll('[data-decor="flake"]').length).toBeGreaterThan(0);
  });
});
