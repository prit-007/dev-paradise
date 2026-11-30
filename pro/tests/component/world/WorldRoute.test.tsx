import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from '@/App';

vi.mock('@react-three/fiber', () => ({
  Canvas: ({ children }: { children?: React.ReactNode }) => (
    <canvas data-testid="world-canvas">{children}</canvas>
  ),
}));

describe('/world route', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    window.history.pushState({}, '', '/');
  });

  it('renders the world stub without throwing', async () => {
    window.history.pushState({}, '', '/world');
    render(<App />);
    expect(await screen.findByTestId('world-page')).toBeInTheDocument();
    expect(await screen.findByTestId('world-canvas')).toBeInTheDocument();
  });

  it('leaves the existing routes unchanged', () => {
    window.history.pushState({}, '', '/about');
    render(<App />);
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
  });

  it('does not render the world stub on an existing route', () => {
    window.history.pushState({}, '', '/');
    render(<App />);
    expect(screen.queryByTestId('world-page')).not.toBeInTheDocument();
  });
});
