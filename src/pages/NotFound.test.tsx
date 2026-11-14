import { describe, it, expect } from 'vitest';
import { render, screen } from '@/test/test-utils';
import NotFound from './NotFound';

describe('NotFound page', () => {
  it('should render 404 heading', () => {
    render(<NotFound />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('404');
  });

  it('should render error message', () => {
    render(<NotFound />);
    expect(screen.getByText(/este endereço não existe/i)).toBeInTheDocument();
  });

  it('should render link to home page', () => {
    render(<NotFound />);
    const homeLink = screen.getByRole('link', { name: /voltar ao painel/i });
    expect(homeLink).toBeInTheDocument();
    expect(homeLink).toHaveAttribute('href', '/');
  });
});
