import { describe, it, expect } from 'vitest';
import { render, screen } from '@/test/test-utils';
import NotFound from './NotFound';

describe('NotFound page', () => {
  it('should render 404 heading', () => {
    render(<NotFound />);
    expect(screen.getByText('404')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Esta página não existe');
  });

  it('should render error message', () => {
    render(<NotFound />);
    expect(screen.getByText(/não leva a lado nenhum/i)).toBeInTheDocument();
  });

  it('should render link to home page', () => {
    render(<NotFound />);
    const homeLink = screen.getByRole('link', { name: /voltar ao início/i });
    expect(homeLink).toBeInTheDocument();
    expect(homeLink).toHaveAttribute('href', '/');
  });
});
