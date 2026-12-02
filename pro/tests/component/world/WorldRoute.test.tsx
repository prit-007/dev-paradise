import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from '@/App';

vi.mock('@/world/scene/WorldCanvas', () => ({
  default: () => <canvas data-testid="world-canvas" />,
}));

describe('/world route', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    window.history.pushState({}, '', '/');
  });

  it('renders the world stub without throwing', async () => {
    window.history.pushState({}, '', '/world');
    render(<App />);
    expect(await screen.findByTestId('world-page', {}, { timeout: 10000 })).toBeInTheDocument();
    expect(await screen.findByTestId('world-canvas', {}, { timeout: 10000 })).toBeInTheDocument();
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
