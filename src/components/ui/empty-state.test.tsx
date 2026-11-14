import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@/test/test-utils';
import userEvent from '@testing-library/user-event';
import { BookOpen } from 'lucide-react';
import { EmptyState } from './empty-state';

describe('EmptyState', () => {
  it('mostra o título e a descrição', () => {
    render(<EmptyState icon={BookOpen} title="Ainda sem cadeiras" description="Cria a primeira para começar." />);
    expect(screen.getByText('Ainda sem cadeiras')).toBeInTheDocument();
    expect(screen.getByText('Cria a primeira para começar.')).toBeInTheDocument();
  });

  it('chama a ação quando se carrega no botão', async () => {
    const onClick = vi.fn();
    render(<EmptyState title="Ainda sem cadeiras" action={{ label: 'Criar cadeira', onClick }} />);
    await userEvent.setup().click(screen.getByRole('button', { name: 'Criar cadeira' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('não mostra botão quando não há ação', () => {
    render(<EmptyState title="Nada por aqui" />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
