import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@/test/test-utils';
import userEvent from '@testing-library/user-event';
import { AppSidebar } from './AppSidebar';

// Mock the hooks
vi.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({
    user: { id: '1', email: 'test@test.com' },
    session: null,
    loading: false,
    signUp: vi.fn(),
    signIn: vi.fn(),
    signInWithGoogle: vi.fn(),
    signOut: vi.fn(),
  }),
}));

vi.mock('@/hooks/useLanguage', () => ({
  useLanguage: () => ({
    t: (key: string) => {
      const translations: Record<string, string> = {
        'nav.dashboard': 'Dashboard',
        'nav.schedule': 'Horário',
        'nav.exams': 'Exames',
        'nav.assignments': 'Trabalhos',
        'nav.grades': 'Notas',
        'nav.courses': 'Cadeiras',
        'nav.library': 'Biblioteca',
        'nav.settings': 'Definições',
        'nav.admin': 'Admin',
        'nav.academic': 'Académico',
        'nav.system': 'Sistema',
        'nav.signOut': 'Sair',
        'nav.reportBug': 'Reportar um problema',
      };
      return translations[key] || key;
    },
  }),
}));

vi.mock('@/hooks/useRole', () => ({
  useRole: () => ({
    isAdmin: false,
  }),
}));

describe('AppSidebar component', () => {
  it('should render the sidebar with logo', () => {
    render(<AppSidebar collapsed={false} onToggle={() => {}} />);
    expect(screen.getByText('Unidesk')).toBeInTheDocument();
  });

  it('should keep showing the logo in subject mode, not the page title', () => {
    // O nome da cadeira já aparece no cabeçalho da página. Mostrá-lo também aqui
    // duplicava-o e, sem truncagem, transbordava a largura da barra lateral.
    render(
      <AppSidebar
        collapsed={false}
        onToggle={() => {}}
        navContent={<div>Custom nav</div>}
      />
    );

    expect(screen.getByText('Unidesk')).toBeInTheDocument();
  });

  it('should render navigation items', () => {
    render(<AppSidebar collapsed={false} onToggle={() => {}} />);

    expect(screen.getByText('Dashboard')).toBeInTheDocument();
    expect(screen.getByText('Horário')).toBeInTheDocument();
    expect(screen.getByText('Cadeiras')).toBeInTheDocument();
    expect(screen.getByText('Definições')).toBeInTheDocument();
  });

  it('should call onToggle when toggle button is clicked', async () => {
    const user = userEvent.setup();
    const handleToggle = vi.fn();

    render(<AppSidebar collapsed={false} onToggle={handleToggle} />);

    // Find the toggle button (it contains ChevronLeft icon when expanded)
    const toggleButtons = screen.getAllByRole('button');
    const toggleButton = toggleButtons.find(btn =>
      btn.querySelector('svg')
    );

    if (toggleButton) {
      await user.click(toggleButton);
      expect(handleToggle).toHaveBeenCalledTimes(1);
    }
  });

  it('should hide text labels when collapsed', () => {
    render(<AppSidebar collapsed={true} onToggle={() => {}} />);

    // When collapsed, text labels are conditionally not rendered
    expect(screen.queryByText('Dashboard')).not.toBeInTheDocument();
  });

  it('should show text labels when expanded', () => {
    render(<AppSidebar collapsed={false} onToggle={() => {}} />);

    expect(screen.getByText('Dashboard')).toBeInTheDocument();
  });

  it('should have correct navigation links', () => {
    render(<AppSidebar collapsed={false} onToggle={() => {}} />);

    expect(screen.getByRole('link', { name: /dashboard/i })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: /horário/i })).toHaveAttribute('href', '/horario');
    expect(screen.getByRole('link', { name: /definições/i })).toHaveAttribute('href', '/definicoes');
  });

  it('should render logout button', () => {
    render(<AppSidebar collapsed={false} onToggle={() => {}} />);
    expect(screen.getByText('Sair')).toBeInTheDocument();
  });
});
