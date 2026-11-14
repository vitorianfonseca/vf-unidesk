import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { MobileTabBar } from './MobileTabBar';

vi.mock('@/hooks/useLanguage', () => ({
  useLanguage: () => ({
    t: (key: string) =>
      ({
        'nav.dashboard': 'Hoje',
        'nav.courses': 'Cadeiras',
        'nav.schedule': 'Horário',
        'nav.tasksShort': 'Trabalhos',
        'nav.more': 'Mais',
      })[key] ?? key,
  }),
}));

const renderAt = (path: string, onMoreClick = vi.fn()) =>
  render(
    <MemoryRouter initialEntries={[path]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <MobileTabBar onMoreClick={onMoreClick} />
    </MemoryRouter>,
  );

describe('MobileTabBar', () => {
  it('marca a rota ativa com aria-current', () => {
    renderAt('/horario');
    expect(screen.getByRole('link', { name: 'Horário' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Hoje' })).not.toHaveAttribute('aria-current');
  });

  it('mantém Cadeiras ativa dentro do detalhe de uma cadeira', () => {
    renderAt('/cadeiras/pa');
    expect(screen.getByRole('link', { name: 'Cadeiras' })).toHaveAttribute('aria-current', 'page');
  });

  it('não marca Hoje como ativa noutras rotas', () => {
    renderAt('/cadeiras');
    expect(screen.getByRole('link', { name: 'Hoje' })).not.toHaveAttribute('aria-current');
  });

  it('abre o menu completo em Mais', async () => {
    const onMoreClick = vi.fn();
    renderAt('/', onMoreClick);
    await userEvent.setup().click(screen.getByRole('button', { name: 'Mais' }));
    expect(onMoreClick).toHaveBeenCalledTimes(1);
  });
});
