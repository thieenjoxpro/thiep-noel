import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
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

const { STORAGE_KEY } = await import('../features/bonus/quiz');
const { App } = await import('../app/App');
const { useFlow } = await import('../app/store');

beforeEach(() => {
  localStorage.clear();
  useFlow.getState().reset();
  useFlow.setState({ step: 'bonus', giftOpened: false });
  window.history.replaceState(null, '');
});

const answer = async (text: string) => {
  const input = screen.getByRole('textbox');
  await userEvent.clear(input);
  await userEvent.type(input, text);
  await userEvent.click(screen.getByRole('button', { name: /Trả lời/ }));
};

describe('bonus game', () => {
  it('starts the app when the answers are filled in', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Khoan đã!' })).toBeInTheDocument();
    expect(screen.getByText(/Nếu thất bại phần thưởng sẽ bị chia đôi với người trả lời đúng/)).toBeInTheDocument();
  });

  it('"Sống an phận" goes straight to the gift and is remembered', async () => {
    const { unmount } = render(<App />);
    await userEvent.click(screen.getByRole('button', { name: 'Sống an phận' }));
    expect(await screen.findByRole('heading', { name: 'Có quà cho bạn nè!' })).toBeInTheDocument();
    unmount();
    useFlow.setState({ step: 'bonus' });
    render(<App />);
    expect(await screen.findByRole('heading', { name: 'Có quà cho bạn nè!' })).toBeInTheDocument();
  });

  it('two right answers (any accents, any wording) win one more gift', async () => {
    render(<App />);
    await userEvent.click(screen.getByRole('button', { name: 'Chơi luôn' }));
    expect(screen.getByText('Câu 1/2')).toBeInTheDocument();
    await answer('Bà ngoại');
    expect(await screen.findByText('Chưa đúng rồi, còn 4 lượt.')).toBeInTheDocument();
    await answer('Anh THIỆN');
    expect(await screen.findByText('Câu 2/2')).toBeInTheDocument();
    expect(screen.getByText('Bạn có 5 lượt đoán.')).toBeInTheDocument();
    await answer('cái bình giữ nhiệt');
    expect(await screen.findByRole('heading', { name: 'Chính xác!' })).toBeInTheDocument();
    expect(screen.getByText('Chụp màn hình này gửi Thiện để nhận quà nhé!')).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}')).toEqual({ phase: 'won' });
    await userEvent.click(screen.getByRole('button', { name: /Mở quà thôi/ }));
    expect(screen.getByRole('heading', { name: 'Có quà cho bạn nè!' })).toBeInTheDocument();
  });

  it('five wrong guesses → the wheel picks a colleague to split with', async () => {
    media.reducedMotion = true;
    render(<App />);
    await userEvent.click(screen.getByRole('button', { name: 'Chơi luôn' }));
    await answer('thien');
    for (let i = 0; i < 5; i++) await answer(`sai ${i}`);
    expect(await screen.findByRole('heading', { name: 'Tiếc ghê!' })).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}')).toEqual({ phase: 'lost' });
    expect(screen.getByTestId('wheel').querySelectorAll('img')).toHaveLength(19);
    await userEvent.click(screen.getByRole('button', { name: 'Quay' }));
    expect(await screen.findByRole('heading', { name: 'Chia đôi nha!' })).toBeInTheDocument();
    expect(screen.getByAltText('Người được chọn')).toHaveAttribute('src', expect.stringMatching(/^\/team\/\d\d\.webp$/));
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as { phase: string; partner: number };
    expect(saved.phase).toBe('lost');
    expect(saved.partner).toBeGreaterThanOrEqual(0);
    expect(screen.queryByRole('button', { name: 'Quay' })).not.toBeInTheDocument();
  });

  it('reloading keeps the progress: no fresh tries', async () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ phase: 'quiz', question: 1, tries: 4 }));
    render(<App />);
    expect(screen.getByText('Câu 2/2')).toBeInTheDocument();
    expect(screen.getByText('Bạn có 1 lượt đoán.')).toBeInTheDocument();
    await answer('khong biet');
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Tiếc ghê!' })).toBeInTheDocument());
  });

  it('a finished wheel shows the same person again after reload', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ phase: 'lost', partner: 3 }));
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Chia đôi nha!' })).toBeInTheDocument();
    expect(screen.getByAltText('Người được chọn')).toHaveAttribute('src', '/team/03.webp');
  });
});
