import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@/test/test-utils';
import userEvent from '@testing-library/user-event';
import Auth from './Auth';

const signIn = vi.fn();
vi.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({ user: null, signIn, signUp: vi.fn(), signInWithGoogle: vi.fn() }),
}));

async function submitLogin() {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText('Email'), 'ana@exemplo.pt');
  await user.type(screen.getByLabelText('Password'), 'segredo123');
  await user.click(screen.getByRole('button', { name: 'Entrar' }));
}

describe('Auth', () => {
  beforeEach(() => signIn.mockReset());

  it('diz que não conseguiu ligar ao servidor quando a rede falha', async () => {
    signIn.mockResolvedValue({ error: { name: 'AuthRetryableFetchError', message: 'Failed to fetch', status: 0 } });
    render(<Auth />);
    await submitLogin();
    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível ligar ao servidor');
    // O botão volta a ficar disponível para tentar outra vez.
    await waitFor(() => expect(screen.getByRole('button', { name: 'Entrar' })).toBeEnabled());
  });

  it('não mostra o aviso de ligação quando as credenciais estão erradas', async () => {
    signIn.mockResolvedValue({ error: { name: 'AuthApiError', message: 'Invalid login credentials', status: 400 } });
    render(<Auth />);
    await submitLogin();
    await waitFor(() => expect(signIn).toHaveBeenCalled());
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('trata uma resposta sem estado HTTP como falha de ligação', async () => {
    signIn.mockResolvedValue({ error: { name: 'AuthUnknownError', message: 'fetch failed', status: 0 } });
    render(<Auth />);
    await submitLogin();
    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível ligar ao servidor');
  });

  it('já não mostra a caixa "Lembrar-me", que não fazia nada', () => {
    render(<Auth />);
    expect(screen.queryByText('Lembrar-me')).not.toBeInTheDocument();
  });
});
