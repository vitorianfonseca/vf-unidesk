import { NavLink, useLocation } from "react-router-dom";
import { BookOpen, Calendar, ClipboardList, Menu, Sun, type LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { useLanguage } from "@/hooks/useLanguage";

interface MobileTabBarProps {
  /** Abre o menu completo (definições, reportar problema, sair). */
  onMoreClick: () => void;
}

type Tab = { key: string; url: string; icon: LucideIcon; matchPrefix?: boolean };

const TABS: Tab[] = [
  { key: 'nav.dashboard', url: '/', icon: Sun },
  { key: 'nav.courses', url: '/cadeiras', icon: BookOpen, matchPrefix: true },
  { key: 'nav.schedule', url: '/horario', icon: Calendar },
  { key: 'nav.tasksShort', url: '/trabalhos', icon: ClipboardList },
];

const itemClass = "flex min-w-0 flex-1 flex-col items-center gap-1 pb-1.5 pt-2 text-[11px] font-medium";

/** Navegação do telemóvel: quatro destinos e "Mais". Só aparece abaixo de 768 px. */
export function MobileTabBar({ onMoreClick }: MobileTabBarProps) {
  const { pathname } = useLocation();
  const { t } = useLanguage();

  return (
    <nav
      aria-label="Navegação principal"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <div className="flex">
        {TABS.map(({ key, url, icon: Icon, matchPrefix }) => {
          const active = matchPrefix ? pathname === url || pathname.startsWith(`${url}/`) : pathname === url;
          return (
            <NavLink
              key={url}
              to={url}
              aria-current={active ? "page" : undefined}
              className={cn(itemClass, active ? "text-foreground" : "text-muted-foreground")}
            >
              <span
                className={cn(
                  "flex h-7 w-12 items-center justify-center rounded-full transition-colors duration-150",
                  active && "bg-primary text-primary-foreground",
                )}
              >
                <Icon className="h-[18px] w-[18px]" strokeWidth={active ? 2 : 1.75} />
              </span>
              <span className="max-w-full truncate px-1">{t(key)}</span>
            </NavLink>
          );
        })}
        <button type="button" onClick={onMoreClick} className={cn(itemClass, "text-muted-foreground")}>
          <span className="flex h-7 w-12 items-center justify-center">
            <Menu className="h-[18px] w-[18px]" strokeWidth={1.75} />
          </span>
          <span>{t('nav.more')}</span>
        </button>
      </div>
    </nav>
  );
}
