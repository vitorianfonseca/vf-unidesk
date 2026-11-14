import { NavLink, useLocation } from "react-router-dom";
import { useRef, useCallback } from "react";
import {
  Sun,
  Bug,
  Calendar,
  ClipboardList,
  TrendingUp,
  BookOpen,
  Settings,
  LogOut,
  ArrowLeft,
  ArrowRight,
  Shield,
  type LucideIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/hooks/useLanguage";
import { useRole } from "@/hooks/useRole";
import { useAuth } from "@/hooks/useAuth";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { REPORT_BUG_EVENT } from "@/components/feedback/report-bug-event";

type NavEntry = { title: string; url: string; icon: LucideIcon };

interface AppSidebarProps {
  collapsed: boolean;
  onToggle: () => void;
  width?: number;
  onWidthChange?: (width: number) => void;
  isMobile?: boolean;
  mobileOpen?: boolean;
  onMobileOpenChange?: (open: boolean) => void;
  /** When provided, replaces nav items with custom content (e.g. notes sidebar) */
  navContent?: React.ReactNode;
  /** Back handler used instead of toggle when navContent is provided */
  onBack?: () => void;
  /** Extra content shown on the right side of the header (e.g. save indicator) */
  headerRight?: React.ReactNode;
  /** Replaces the "Unidesk" wordmark in the header (e.g. a cadeira's abbreviation) */
  title?: string;
  /** Tooltip for the header title, when it is an abbreviation */
  titleTooltip?: string;
}

const MIN_WIDTH = 200;
const MAX_WIDTH = 320;
const DEFAULT_WIDTH = 240;

export function AppSidebar({
  collapsed,
  onToggle,
  width = DEFAULT_WIDTH,
  onWidthChange,
  isMobile = false,
  mobileOpen = false,
  onMobileOpenChange,
  navContent,
  onBack,
  headerRight,
  title,
  titleTooltip,
}: AppSidebarProps) {
  const location = useLocation();
  const { t } = useLanguage();
  const { isAdmin } = useRole();
  const { signOut } = useAuth();
  const isResizing = useRef(false);

  const academicItems: NavEntry[] = [
    { title: t('nav.courses'), url: "/cadeiras", icon: BookOpen },
    { title: t('nav.schedule'), url: "/horario", icon: Calendar },
    { title: t('nav.tasks'), url: "/trabalhos", icon: ClipboardList },
    { title: t('nav.grades'), url: "/notas", icon: TrendingUp },
  ];

  const settingsItems: NavEntry[] = [
    { title: t('nav.settings'), url: "/definicoes", icon: Settings },
    ...(isAdmin ? [{ title: t('nav.admin'), url: "/admin", icon: Shield }] : []),
  ];

  const isActive = (path: string) => location.pathname === path;

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (collapsed) return;
    e.preventDefault();
    isResizing.current = true;
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';

    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizing.current) return;
      const newWidth = Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, e.clientX));
      onWidthChange?.(newWidth);
    };

    const handleMouseUp = () => {
      isResizing.current = false;
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  }, [collapsed, onWidthChange]);

  const railMode = !isMobile && collapsed;

  const navItemClass = (active: boolean) =>
    cn(
      "group relative flex h-9 items-center rounded-md text-[14px] transition-colors duration-150",
      railMode ? "justify-center px-0" : "gap-3 px-3",
      active
        ? "bg-primary font-semibold text-primary-foreground"
        : "font-medium text-muted-foreground hover:bg-sidebar-accent hover:text-foreground",
    );

  const renderNavItem = (item: NavEntry) => {
    const active = isActive(item.url);
    return (
      <NavLink
        key={item.url}
        to={item.url}
        className={navItemClass(active)}
        title={railMode ? item.title : undefined}
        aria-current={active ? "page" : undefined}
      >
        <item.icon className="h-[18px] w-[18px] flex-shrink-0" strokeWidth={active ? 2 : 1.75} />
        {!railMode && <span className="truncate">{item.title}</span>}
      </NavLink>
    );
  };

  // Computed here so sidebarContent (used by both mobile Sheet and desktop) can reference it
  const isEffectivelyCollapsed = collapsed;
  const sidebarWidth = isEffectivelyCollapsed ? (navContent ? 32 : 64) : width;

  // Shared sidebar content used by both desktop and mobile
  const sidebarContent = (
    <>
      {/* Logo and Toggle */}
      <div className={cn(
        "h-14 border-b border-sidebar-border flex items-center",
        (!isMobile && isEffectivelyCollapsed) ? "justify-center px-2" : "pl-4 pr-2"
      )}>
        {(!isMobile && isEffectivelyCollapsed) ? (
          /* Collapsed: expand button centered */
          <Button
            variant="ghost"
            onClick={onToggle}
            className="h-8 w-8 p-0 shrink-0 text-muted-foreground hover:text-foreground"
          >
            <ArrowRight className="h-4 w-4" />
          </Button>
        ) : (
          <>
            <span
              title={titleTooltip}
              className="font-display text-[21px] font-semibold text-foreground whitespace-nowrap"
            >
              {title || 'Unidesk'}
            </span>
            <div className="flex-1" />
            {navContent && headerRight && (
              <div className="shrink-0 mr-1">{headerRight}</div>
            )}
            {!isMobile && (
              <Button
                variant="ghost"
                onClick={navContent ? onBack : onToggle}
                title={navContent ? 'Voltar' : undefined}
                className="h-8 w-8 p-0 shrink-0 text-muted-foreground hover:text-foreground"
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
            )}
          </>
        )}
      </div>

      {navContent ? (
        /* Subject mode: show custom content (notes sidebar) */
        <div className={cn(
          "flex-1 overflow-hidden flex flex-col min-h-0 transition-opacity duration-200",
          isEffectivelyCollapsed && "opacity-0 pointer-events-none"
        )}>
          {navContent}
        </div>
      ) : (
        <>
          <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Navegação principal">
            <div className="space-y-0.5">
              {renderNavItem({ title: t('nav.dashboard'), url: "/", icon: Sun })}
              {academicItems.map(renderNavItem)}
            </div>

            <div className="mt-6 border-t border-sidebar-border pt-4">
              <div className="space-y-0.5">{settingsItems.map(renderNavItem)}</div>
            </div>
          </nav>

          <div className="space-y-0.5 border-t border-sidebar-border p-3">
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent(REPORT_BUG_EVENT))}
              className={cn(navItemClass(false), "w-full")}
              title={railMode ? t('nav.reportBug') : undefined}
            >
              <Bug className="h-[18px] w-[18px] flex-shrink-0" strokeWidth={1.75} />
              {!railMode && <span>{t('nav.reportBug')}</span>}
            </button>
            <button
              type="button"
              onClick={signOut}
              className={cn(navItemClass(false), "w-full hover:text-destructive")}
              title={railMode ? t('nav.signOut') : undefined}
            >
              <LogOut className="h-[18px] w-[18px] flex-shrink-0" strokeWidth={1.75} />
              {!railMode && <span>{t('nav.signOut')}</span>}
            </button>
          </div>
        </>
      )}
    </>
  );

  // Mobile: Sheet overlay
  if (isMobile) {
    return (
      <Sheet open={mobileOpen} onOpenChange={onMobileOpenChange}>
        <SheetContent side="left" className="p-0 w-[260px] bg-sidebar border-sidebar-border" aria-describedby={undefined}>
          <span className="sr-only">Menu de navegação</span>
          <div className="h-full flex flex-col">
            {sidebarContent}
          </div>
        </SheetContent>
      </Sheet>
    );
  }

  // Desktop: Fixed sidebar
  return (
    <aside
      className="h-screen bg-sidebar border-r border-sidebar-border flex flex-col fixed left-0 top-0 transition-[width] duration-200 ease-out"
      style={{ width: sidebarWidth }}
    >
      {sidebarContent}

      {/* Resize Handle */}
      {!isEffectivelyCollapsed && (
        <div
          className="absolute right-0 top-0 bottom-0 w-1 cursor-col-resize hover:bg-foreground/15 transition-colors"
          onMouseDown={handleMouseDown}
        />
      )}
    </aside>
  );
}

export { DEFAULT_WIDTH as SIDEBAR_DEFAULT_WIDTH, MIN_WIDTH as SIDEBAR_MIN_WIDTH, MAX_WIDTH as SIDEBAR_MAX_WIDTH };
