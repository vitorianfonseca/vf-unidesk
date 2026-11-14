import { useState } from "react";
import { NavLink, useLocation, Link } from "react-router-dom";
import { BookOpen, Bug, Calendar, ClipboardList, LayoutGrid, LogOut, Moon, Search, Settings, Shield, Sun, TrendingUp, User, type LucideIcon } from "lucide-react";

import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/hooks/useLanguage";
import { useProfile } from "@/hooks/useProfile";
import { useRole } from "@/hooks/useRole";
import { useTheme } from "@/hooks/useTheme";
import { cn } from "@/lib/utils";
import { GlobalSearch } from "./GlobalSearch";
import { NotificationsDropdown } from "./NotificationsDropdown";

/** Largura da calha mais a folga à esquerda e à direita: é o espaço que o conteúdo tem de deixar. */
export const RAIL_SPACE = 104;

const ITEM = 44;
const GAP = 6;

function Tip({ label, hint, children }: { label: string; hint?: string; children: React.ReactElement }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent side="right" sideOffset={16} className="flex items-center gap-2 rounded-full border-white/60 bg-card/90 px-3 py-1.5 text-xs font-medium text-foreground shadow-lg backdrop-blur-md">
        {label}
        {hint && <kbd className="rounded border border-border bg-secondary px-1 text-[10px] text-muted-foreground">{hint}</kbd>}
      </TooltipContent>
    </Tooltip>
  );
}

/** A navegação do computador: uma calha de vidro flutuante, só com ícones. */
export function GlassRail() {
  const { pathname } = useLocation();
  const { t, language } = useLanguage();
  const { isAdmin } = useRole();
  const { user, signOut } = useAuth();
  const { profile } = useProfile();
  const { resolvedTheme, setTheme } = useTheme();
  const [searchOpen, setSearchOpen] = useState(false);
  const pt = language === 'pt';

  const items: { title: string; url: string; icon: LucideIcon; prefix?: boolean }[] = [
    { title: t('nav.dashboard'), url: "/", icon: LayoutGrid },
    { title: t('nav.courses'), url: "/cadeiras", icon: BookOpen, prefix: true },
    { title: t('nav.schedule'), url: "/horario", icon: Calendar },
    { title: t('nav.tasks'), url: "/trabalhos", icon: ClipboardList },
    { title: t('nav.grades'), url: "/notas", icon: TrendingUp },
  ];
  const isActive = (item: { url: string; prefix?: boolean }) =>
    item.prefix ? pathname === item.url || pathname.startsWith(`${item.url}/`) : pathname === item.url;
  const activeIndex = items.findIndex(isActive);

  const displayName = profile?.first_name ? `${profile.first_name} ${profile.last_name || ''}`.trim() : (pt ? 'Utilizador' : 'User');
  const initials = [profile?.first_name, profile?.last_name].map((part) => part?.trim()?.[0] ?? '').join('').toUpperCase();
  const avatarUrl = profile?.avatar_url || user?.user_metadata?.avatar_url || user?.user_metadata?.picture;
  const dark = resolvedTheme === 'dark';

  return (
    <TooltipProvider delayDuration={60}>
      <aside
        aria-label={pt ? 'Navegação principal' : 'Main navigation'}
        className="glass-sidebar fixed bottom-4 left-4 top-4 z-30 flex w-[68px] flex-col items-center rounded-full py-3"
      >
        <Tip label="Unidesk">
          <Link
            to="/"
            aria-label="Unidesk"
            className="mb-2 flex h-11 w-11 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-[0_6px_16px_-6px_hsl(var(--primary))] transition-transform duration-300 hover:rotate-[-8deg] hover:scale-105"
          >
            <span className="wordmark translate-y-[2px] text-[30px]">U</span>
          </Link>
        </Tip>

        <Tip label={pt ? 'Pesquisar' : 'Search'} hint="⌘K">
          <button type="button" className="rail-btn" aria-label={pt ? 'Pesquisar' : 'Search'} onClick={() => setSearchOpen(true)}>
            <Search className="h-[19px] w-[19px]" strokeWidth={1.75} />
          </button>
        </Tip>

        <span aria-hidden className="my-2 h-px w-6 bg-foreground/15" />

        <nav className="relative flex flex-col items-center" style={{ gap: GAP }}>
          {/* O indicador desliza de um destino para o outro. */}
          {activeIndex >= 0 && (
            <span
              aria-hidden
              className="absolute left-0 top-0 h-11 w-11 rounded-full bg-card shadow-[0_4px_14px_-4px_hsl(var(--ink)/0.3)] ring-1 ring-primary/50 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
              style={{ transform: `translateY(${activeIndex * (ITEM + GAP)}px)` }}
            />
          )}
          {items.map((item) => {
            const active = isActive(item);
            return (
              <Tip key={item.url} label={item.title}>
                <NavLink to={item.url} aria-label={item.title} aria-current={active ? 'page' : undefined} className={cn("rail-btn", active && "hover:bg-transparent")}>
                  <item.icon className="relative h-[19px] w-[19px]" strokeWidth={active ? 2.1 : 1.75} />
                </NavLink>
              </Tip>
            );
          })}
        </nav>

        <div className="mt-auto flex flex-col items-center" style={{ gap: GAP }}>
          <Tip label={pt ? 'Notificações' : 'Notifications'}>
            <span className="flex h-11 w-11 items-center justify-center [&_button]:rounded-full">
              <NotificationsDropdown />
            </span>
          </Tip>
          <Tip label={dark ? (pt ? 'Modo claro' : 'Light mode') : (pt ? 'Modo escuro' : 'Dark mode')}>
            <button type="button" className="rail-btn" aria-label={pt ? 'Mudar tema' : 'Toggle theme'} onClick={() => setTheme(dark ? 'light' : 'dark')}>
              {dark ? <Sun className="h-[19px] w-[19px]" strokeWidth={1.75} /> : <Moon className="h-[19px] w-[19px]" strokeWidth={1.75} />}
            </button>
          </Tip>
          <Tip label={t('nav.settings')}>
            <NavLink to="/definicoes" aria-label={t('nav.settings')} aria-current={pathname === '/definicoes' ? 'page' : undefined} className={cn("rail-btn", pathname === '/definicoes' && "bg-card shadow-sm ring-1 ring-primary/50")}>
              <Settings className="h-[19px] w-[19px]" strokeWidth={1.75} />
            </NavLink>
          </Tip>

          <span aria-hidden className="my-1 h-px w-6 bg-foreground/15" />

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button type="button" aria-label={displayName} className="relative h-11 w-11 overflow-hidden rounded-full ring-2 ring-white/70 transition-transform duration-300 hover:scale-105">
                {avatarUrl ? (
                  <img src={avatarUrl} alt="" className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                ) : (
                  <span className="flex h-full w-full items-center justify-center bg-[hsl(var(--ink))] text-[13px] font-semibold text-[hsl(var(--background))]">
                    {initials || <User className="h-4 w-4" />}
                  </span>
                )}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent side="right" align="end" sideOffset={16} className="w-56 rounded-2xl">
              <div className="px-3 py-2">
                <p className="text-sm font-semibold text-foreground">{displayName}</p>
                <p className="text-xs text-muted-foreground">{profile?.course || (pt ? 'Estudante' : 'Student')}</p>
              </div>
              <DropdownMenuSeparator />
              {isAdmin && (
                <DropdownMenuItem asChild>
                  <Link to="/admin"><Shield className="mr-2 h-4 w-4" />{t('nav.admin')}</Link>
                </DropdownMenuItem>
              )}
              <DropdownMenuItem onSelect={() => window.dispatchEvent(new CustomEvent('unidesk:report-bug'))}>
                <Bug className="mr-2 h-4 w-4" />{pt ? 'Reportar um problema' : 'Report a problem'}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={signOut} className="text-destructive focus:text-destructive">
                <LogOut className="mr-2 h-4 w-4" />{pt ? 'Terminar sessão' : 'Sign out'}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </aside>
      <GlobalSearch open={searchOpen} onOpenChange={setSearchOpen} />
    </TooltipProvider>
  );
}
