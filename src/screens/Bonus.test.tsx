import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CREW } from '../features/team/crew';
import { fakeBitmap } from '../test/fakes';
import { media } from '../test/setup';

// Known answers for the test: "thien" and "giu nhiet" (SHA-256 of the normalised keywords).
vi.mock('../features/bonus/answers', () => ({
  QUESTIONS: [
    { id: 'owner', prompt: 'Món quà bạn đang cầm là của ai?', placeholder: 'Tên', keywords: ['c646ba5feefe17ab9fa629e09d8d05380be1c12ecbd7f0322838713747595ab7'] },
    { id: 'gift', prompt: 'Đoán xem trong hộp quà là gì?', placeholder: 'Quà', keywords: ['5d0ebab6c6afccaa5e874e9527a44e87c0f15d7f0b8808d56c80a393a11a3822'] },
  ],
  BONUS_READY: true,
}));
vi.mock('../features/face/vision', () => ({ preloadModels: vi.fn(), prefetchModelFiles: vi.fn(), loadModels: vi.fn() }));
vi.mock('../features/music/player', () => ({
  createMusicPlayer: () => ({ play: async () => true, stop: vi.fn(), dispose: vi.fn() }),
}));
const themePlay = vi.fn(async () => true);
const themeStop = vi.fn();
vi.mock('../features/music/theme', () => ({
  createThemePlayer: () => ({ play: () => themePlay(), stop: () => themeStop() }),
}));

const { STORAGE_KEY } = await import('../features/bonus/quiz');
const { App } = await import('../app/App');
const { useFlow } = await import('../app/store');

beforeEach(() => {
  localStorage.clear();
  useFlow.getState().reset();
  useFlow.setState({ step: 'bonus', giftOpened: false, face: fakeBitmap() });
  window.history.replaceState(null, '');
  themePlay.mockClear();
  themeStop.mockClear();
});

const saved = () => JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as Record<string, unknown>;
const answer = async (text: string, button: RegExp) => {
  const input = screen.getByRole('textbox');
  await userEvent.clear(input);
  await userEvent.type(input, text);
  await userEvent.click(screen.getByRole('button', { name: button }));
};
const guessOwner = (t: string) => answer(t, /Chốt đáp án/);
const guessGift = (t: string) => answer(t, /Gửi đáp án/);

describe('bonus game', () => {
  it('shows the offer after the photo is sent', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Khoan đã!' })).toBeInTheDocument();
    expect(screen.getByText(/Nếu thất bại phần thưởng sẽ bị chia đôi với người trả lời đúng/)).toBeInTheDocument();
  });

  it('"Sống an phận" goes straight to the gift and is remembered', async () => {
    const { unmount } = render(<App />);
    await userEvent.click(screen.getByRole('button', { name: 'Sống an phận' }));
    expect(await screen.findByRole('heading', { name: 'Thiệp Giáng sinh dành cho bạn!' })).toBeInTheDocument();
    unmount();
    useFlow.setState({ step: 'bonus' });
    render(<App />);
    expect(await screen.findByRole('heading', { name: 'Thiệp Giáng sinh dành cho bạn!' })).toBeInTheDocument();
  });

  it('the owner can only be guessed once and the quiz never says right or wrong', async () => {
    render(<App />);
    await userEvent.click(screen.getByRole('button', { name: 'Chơi luôn' }));
    expect(screen.getByText('Câu 1/2')).toBeInTheDocument();
    expect(screen.getByText(/Chỉ được đoán 1 lần/)).toBeInTheDocument();
    await guessOwner('Bà ngoại');
    expect(await screen.findByText('Câu 2/2')).toBeInTheDocument();
    expect(screen.getByText(/Mình chưa báo đúng sai/)).toBeInTheDocument();
    await guessGift('sai 1');
    expect(await screen.findByText('Đã ghi lại 1/5 đáp án. Thử thêm cái nữa nhé!')).toBeInTheDocument();
    expect(screen.queryByText(/Chưa đúng|Chính xác/)).not.toBeInTheDocument();
    expect(saved()).toEqual({ phase: 'gift', ownerOk: false, tries: 1, hit: false });
  });

  it('five guesses → "open the real gift"; Tiếp tục with both right → the honour screen and the theme', async () => {
    render(<App />);
    await userEvent.click(screen.getByRole('button', { name: 'Chơi luôn' }));
    await guessOwner('Anh THIỆN');
    for (const g of ['sai 1', 'sai 2', 'cái bình giữ nhiệt', 'sai 4', 'sai 5']) {
      await guessGift(g);
      await screen.findByRole('textbox').catch(() => undefined);
    }
    expect(await screen.findByRole('heading', { name: 'Đã chốt đáp án!' })).toBeInTheDocument();
    expect(screen.getByText('Giờ hãy mở quà ra xem!')).toBeInTheDocument();
    expect(saved()).toEqual({ phase: 'reveal', ownerOk: true, hit: true });
    await userEvent.click(screen.getByRole('button', { name: 'Tiếp tục' }));
    expect(await screen.findByRole('heading', { name: 'Vinh danh người chiến thắng' })).toBeInTheDocument();
    expect(screen.getByText('Hạng nhất')).toBeInTheDocument();
    expect(saved()).toEqual({ phase: 'won' });
    await waitFor(() => expect(themePlay).toHaveBeenCalledOnce());
    await userEvent.click(screen.getByRole('button', { name: 'Tiếp tục' }));
    expect(screen.getByRole('heading', { name: 'Thiệp Giáng sinh dành cho bạn!' })).toBeInTheDocument();
    expect(themeStop).toHaveBeenCalled();
  }, 20_000);

  it('the player can stop early and go open the gift', async () => {
    render(<App />);
    await userEvent.click(screen.getByRole('button', { name: 'Chơi luôn' }));
    await guessOwner('thien');
    expect(screen.queryByRole('button', { name: /Chốt rồi/ })).not.toBeInTheDocument();
    await guessGift('giữ nhiệt');
    await userEvent.click(await screen.findByRole('button', { name: /Chốt rồi, đi mở quà/ }));
    expect(saved()).toEqual({ phase: 'reveal', ownerOk: true, hit: true });
  });

  it('a wrong owner loses even with the right gift → the wheel picks a colleague', async () => {
    media.reducedMotion = true;
    render(<App />);
    await userEvent.click(screen.getByRole('button', { name: 'Chơi luôn' }));
    await guessOwner('Bà ngoại');
    await guessGift('giữ nhiệt');
    await userEvent.click(await screen.findByRole('button', { name: /Chốt rồi, đi mở quà/ }));
    await userEvent.click(screen.getByRole('button', { name: 'Tiếp tục' }));
    expect(await screen.findByRole('heading', { name: 'Tiếc ghê!' })).toBeInTheDocument();
    expect(saved()).toEqual({ phase: 'lost' });
    expect(screen.getByTestId('wheel').querySelectorAll('img')).toHaveLength(CREW.length);
    await userEvent.click(screen.getByRole('button', { name: 'Quay' }));
    expect(await screen.findByRole('heading', { name: 'Chia đôi nha!' })).toBeInTheDocument();
    expect(screen.getByAltText('Người được chọn')).toHaveAttribute('src', expect.stringMatching(/^\/team\/\d\d\.webp$/));
    const s = saved() as { phase: string; partner: number };
    expect(s.phase).toBe('lost');
    expect(s.partner).toBeGreaterThanOrEqual(0);
    expect(screen.queryByRole('button', { name: 'Quay' })).not.toBeInTheDocument();
    await act(async () => userEvent.click(screen.getByRole('button', { name: 'Tiếp tục' })));
    expect(screen.getByRole('heading', { name: 'Thiệp Giáng sinh dành cho bạn!' })).toBeInTheDocument();
  });

  it('reloading keeps the progress: no fresh tries', async () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ phase: 'gift', ownerOk: true, tries: 4, hit: false }));
    render(<App />);
    expect(screen.getByText('Câu 2/2')).toBeInTheDocument();
    await guessGift('khong biet');
    expect(await screen.findByRole('heading', { name: 'Đã chốt đáp án!' })).toBeInTheDocument();
  });

  it('a finished wheel shows the same person again after reload', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ phase: 'lost', partner: 3 }));
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Chia đôi nha!' })).toBeInTheDocument();
    expect(screen.getByAltText('Người được chọn')).toHaveAttribute('src', '/team/03.webp');
  });
});
