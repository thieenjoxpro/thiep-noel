import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { media } from '../test/setup';
import { App } from './App';
import { useFlow } from './store';

beforeEach(() => {
  useFlow.getState().reset();
  useFlow.setState({ step: 'welcome' });
  window.history.replaceState(null, '');
});

describe('navigation', () => {
  it('Welcome → "Tạo thiệp của bạn" → Photo screen', async () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Giáng sinh an lành' })).toBeInTheDocument();
    expect(screen.getByText('Ảnh chỉ xử lý trên máy bạn, không được lưu lại')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: /Tạo thiệp của bạn/ }));

    expect(screen.getByRole('heading', { name: 'Chọn ảnh của bạn' })).toBeInTheDocument();
    expect(screen.getByText('Bước 1/3')).toBeInTheDocument();
    expect(screen.getByText('Không lưu ảnh')).toBeInTheDocument();
  });

  it('browser Back returns to the previous step', async () => {
    render(<App />);
    await userEvent.click(screen.getByRole('button', { name: /Tạo thiệp của bạn/ }));
    await userEvent.click(screen.getByRole('button', { name: 'Chụp ảnh' }));
    expect(screen.getByRole('heading', { name: 'Căn chỉnh cho vừa' })).toBeInTheDocument();

    act(() => window.history.back());
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Chọn ảnh của bạn' })).toBeInTheDocument());

    await userEvent.click(screen.getByRole('button', { name: 'Quay lại' }));
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Giáng sinh an lành' })).toBeInTheDocument());
  });

  it('Globe "Làm lại" resets state and goes to Photo', async () => {
    useFlow.setState({ step: 'globe', zoom: 1.7 });
    render(<App />);
    await userEvent.click(screen.getByRole('button', { name: 'Lắc tuyết' }));
    await userEvent.click(screen.getByRole('button', { name: 'Làm lại' }));
    expect(screen.getByRole('heading', { name: 'Chọn ảnh của bạn' })).toBeInTheDocument();
    expect(useFlow.getState().zoom).toBe(1.2);
  });

  it('crop zoom slider is labelled and drives the store', async () => {
    useFlow.setState({ step: 'crop' });
    render(<App />);
    const slider = screen.getByLabelText('Phóng to');
    expect(slider).toHaveValue('120');
    await userEvent.click(screen.getByRole('button', { name: 'Phóng to thêm' }));
    expect(useFlow.getState().zoom).toBeCloseTo(1.3);
  });

  it('manual crop shows the amber badge copy', () => {
    useFlow.setState({ step: 'manualCrop' });
    render(<App />);
    expect(screen.getByText('Chưa thấy khuôn mặt rõ')).toBeInTheDocument();
    expect(screen.getByText('Kéo và phóng to để đặt khuôn mặt vào giữa vòng tròn.')).toBeInTheDocument();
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

  it.each(['welcome', 'photo', 'crop', 'globe'] as const)('%s: no running animation with reduce', (step) => {
    media.reducedMotion = true;
    useFlow.setState({ step });
    const { container } = render(<App />);
    expect(animated(container)).toEqual([]);
    // Decor is still there, in its resting pose.
    expect(container.querySelectorAll('[data-decor="flake"]').length).toBeGreaterThan(0);
  });
});
