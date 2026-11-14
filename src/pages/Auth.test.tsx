import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@/test/test-utils';
import userEvent from '@testing-library/user-event';
import Auth from './Auth';

const signIn = vi.fn();
const resetPasswordForEmail = vi.fn();
const updateUser = vi.fn();
const toastError = vi.fn();
const toastSuccess = vi.fn();

vi.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({ user: null, signIn, signUp: vi.fn(), signInWithGoogle: vi.fn() }),
}));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: { auth: { resetPasswordForEmail: (...a: unknown[]) => resetPasswordForEmail(...a), updateUser: (...a: unknown[]) => updateUser(...a) } },
}));
vi.mock('sonner', () => ({ toast: { error: (...a: unknown[]) => toastError(...a), success: (...a: unknown[]) => toastSuccess(...a) } }));

// A caixa "Lembrar-me" (Radix) cria um ResizeObserver com `new`; o mock de
// src/test/setup.ts é uma função de seta e não pode ser construído.
class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
vi.stubGlobal('ResizeObserver', ResizeObserverStub);

describe('Auth', () => {
  beforeEach(() => {
    // Só os mocks deste ficheiro: limpar todos estragava os de src/test/setup.ts.
    [signIn, resetPasswordForEmail, updateUser, toastError, toastSuccess].forEach((mock) => mock.mockReset());
    window.location.hash = '';
  });

  it('diz que não conseguiu ligar ao servidor quando a rede falha', async () => {
    signIn.mockResolvedValue({ error: { name: 'AuthRetryableFetchError', message: 'Failed to fetch', status: 0 } });
    const user = userEvent.setup();
    render(<Auth />);
    await user.type(screen.getByLabelText('Email'), 'ana@exemplo.pt');
    await user.type(screen.getByLabelText('Password'), 'segredo123');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));
    await waitFor(() => expect(toastError).toHaveBeenCalled());
    expect(toastError.mock.calls[0][0]).toContain('Não foi possível ligar ao servidor');
  });

  it('pede o email antes de enviar a recuperação', async () => {
    render(<Auth />);
    await userEvent.setup().click(screen.getByRole('button', { name: 'Esqueceste-te da password?' }));
    await waitFor(() => expect(toastError).toHaveBeenCalled());
    expect(resetPasswordForEmail).not.toHaveBeenCalled();
  });

  it('envia a ligação de recuperação para o email escrito', async () => {
    resetPasswordForEmail.mockResolvedValue({ error: null });
    const user = userEvent.setup();
    render(<Auth />);
    await user.type(screen.getByLabelText('Email'), 'ana@exemplo.pt');
    await user.click(screen.getByRole('button', { name: 'Esqueceste-te da password?' }));
    await waitFor(() => expect(resetPasswordForEmail).toHaveBeenCalledWith('ana@exemplo.pt', expect.objectContaining({ redirectTo: expect.stringContaining('/auth') })));
    expect(toastSuccess).toHaveBeenCalled();
  });

  it('ao chegar pela ligação do email, deixa definir a password nova', async () => {
    window.location.hash = '#access_token=x&type=recovery';
    updateUser.mockResolvedValue({ error: null });
    const user = userEvent.setup();
    render(<Auth />);
    await user.type(screen.getByLabelText('Password nova'), 'novaSegura1');
    await user.click(screen.getByRole('button', { name: 'Guardar password' }));
    await waitFor(() => expect(updateUser).toHaveBeenCalledWith({ password: 'novaSegura1' }));
  });

  it('recusa uma password nova demasiado curta', async () => {
    window.location.hash = '#type=recovery';
    const user = userEvent.setup();
    render(<Auth />);
    await user.type(screen.getByLabelText('Password nova'), '123');
    await user.click(screen.getByRole('button', { name: 'Guardar password' }));
    expect(updateUser).not.toHaveBeenCalled();
  });
});
