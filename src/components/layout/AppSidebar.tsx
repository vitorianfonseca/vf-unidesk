import { NavLink, useLocation } from "react-router-dom";
import { useRef, useCallback } from "react";
import {
  LayoutDashboard,
  Calendar,
  FileText,
  ClipboardList,
  TrendingUp,
  BookOpen,
  GraduationCap,
  Settings,
  LogOut,
  ArrowLeft,
  ArrowRight,
  Shield,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/hooks/useLanguage";
import { useRole } from "@/hooks/useRole";
import { useAuth } from "@/hooks/useAuth";
import { Sheet, SheetContent } from "@/components/ui/sheet";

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
  /** When navContent is provided, show this title instead of "Unidesk" */
  pageTitle?: string;
  /** Extra content shown on the right side of the header (e.g. save indicator) */
  headerRight?: React.ReactNode;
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
  pageTitle,
  headerRight,
}: AppSidebarProps) {
  const location = useLocation();
  const { t } = useLanguage();
  const { isAdmin } = useRole();
  const { signOut } = useAuth();
  const isResizing = useRef(false);

  const academicItems = [
    { title: t('nav.courses'), url: "/cadeiras", icon: BookOpen },
    { title: t('nav.schedule'), url: "/horario", icon: Calendar },
    { title: t('nav.assignments'), url: "/trabalhos", icon: ClipboardList },
    { title: t('nav.exams'), url: "/exames", icon: FileText },
    { title: t('nav.grades'), url: "/notas", icon: TrendingUp },
    { title: t('nav.studyPlan'), url: "/plano", icon: GraduationCap },
  ];

  const settingsItems = [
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

  const NavItem = ({ item, index = 0 }: { item: typeof academicItems[0]; index?: number }) => (
    <NavLink
      to={item.url}
      className={cn(
        "group relative flex items-center py-2.5 text-[16px] rounded-xl transition-colors duration-150",
        !isMobile && collapsed ? "justify-center px-0" : "gap-3 px-3",
        isActive(item.url)
          ? "font-semibold text-foreground bg-card shadow-sm border-l-[3px] border-[var(--color-active-indicator)]"
          : "font-medium text-muted-foreground hover:text-foreground hover:bg-secondary/80"
      )}
      style={{ animationDelay: `${index * 30}ms` }}
      title={!isMobile && collapsed ? item.title : undefined}
    >
      <item.icon
        className={cn(
          "h-4 w-4 flex-shrink-0 transition-colors duration-150",
          !isMobile && collapsed && "mx-auto",
          isActive(item.url) ? "text-foreground" : "text-muted-foreground group-hover:text-foreground"
        )}
        strokeWidth={1.5}
      />
      {(isMobile || !collapsed) && (
        <span className="whitespace-nowrap">{item.title}</span>
      )}

    </NavLink>
  );

  // Computed here so sidebarContent (used by both mobile Sheet and desktop) can reference it
  const isEffectivelyCollapsed = collapsed;
  const sidebarWidth = isEffectivelyCollapsed ? (navContent ? 32 : 64) : width;

  // Shared sidebar content used by both desktop and mobile
  const sidebarContent = (
    <>
      {/* Logo and Toggle */}
      <div className={cn(
        "h-12 border-b border-sidebar-border flex items-center",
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
            <span className="text-[20px] font-semibold tracking-tight text-foreground whitespace-nowrap">
              Unidesk
            </span>
            <div className="flex-1" />
            {navContent && headerRight && (
              <div className="shrink-0 mr-1">{headerRight}</div>
            )}
            {!isMobile && (
              navContent ? (
                <button
                  onClick={onBack}
                  className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground/50 hover:text-foreground/75 px-2 py-1 rounded transition-colors shrink-0"
                >
                  ← Voltar
                </button>
              ) : (
                <Button
                  variant="ghost"
                  onClick={onToggle}
                  className="h-8 w-8 p-0 shrink-0 text-muted-foreground hover:text-foreground"
                >
                  <ArrowLeft className="h-4 w-4" />
                </Button>
              )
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
          {/* Main Navigation */}
          <nav className="flex-1 px-3 py-6 overflow-y-auto">
            {/* Dashboard */}
            <NavLink
              to="/"
              className={cn(
                "group relative flex items-center py-2.5 text-[16px] rounded-xl transition-colors duration-150 mb-6",
                !isMobile && collapsed ? "justify-center px-0" : "gap-3 px-3",
                isActive("/")
                  ? "font-semibold text-foreground bg-card shadow-sm border-l-[3px] border-[var(--color-active-indicator)]"
                  : "font-medium text-muted-foreground hover:text-foreground hover:bg-secondary/80"
              )}
              title={!isMobile && collapsed ? t('nav.dashboard') : undefined}
            >
              <LayoutDashboard
                className={cn(
                  "h-4 w-4 flex-shrink-0 transition-colors duration-150",
                  !isMobile && collapsed && "mx-auto",
                  isActive("/") ? "text-foreground" : "text-muted-foreground group-hover:text-foreground"
                )}
                strokeWidth={1.5}
              />
              {(isMobile || !collapsed) && (
                <span className="whitespace-nowrap">{t('nav.dashboard')}</span>
              )}
            </NavLink>

            {/* Academic Section */}
            <div className="mb-8">
              {(isMobile || !collapsed) && (
                <p className="px-3 mb-3 text-ui-xs font-semibold uppercase tracking-[0.07em] text-muted-foreground/70">
                  {t('nav.academic')}
                </p>
              )}
              <div className="space-y-1">
                {academicItems.map((item, index) => (
                  <NavItem key={item.title} item={item} index={index} />
                ))}
              </div>
            </div>

            {/* Settings Section */}
            <div>
              {(isMobile || !collapsed) && (
                <p className="px-3 mb-3 text-ui-xs font-semibold uppercase tracking-[0.07em] text-muted-foreground/70">
                  {t('nav.system')}
                </p>
              )}
              <div className="space-y-1">
                {settingsItems.map((item, index) => (
                  <NavItem key={item.title} item={item} index={index} />
                ))}
              </div>
            </div>
          </nav>

          {/* Logout */}
          <div className="p-3 border-t border-sidebar-border">
            <button
              onClick={signOut}
              className={cn(
                "group relative flex items-center py-2.5 text-[16px] font-medium text-muted-foreground hover:text-destructive transition-colors duration-150 w-full",
                !isMobile && collapsed ? "justify-center px-0" : "gap-3 px-3"
              )}
              title={!isMobile && collapsed ? "Sair" : undefined}
            >
              <LogOut className={cn("h-4 w-4 flex-shrink-0", !isMobile && collapsed && "mx-auto")} strokeWidth={1.5} />
              {(isMobile || !collapsed) && <span>Sair</span>}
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
          <span className="sr-only">Menu de navegacao</span>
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
          className="absolute right-0 top-0 bottom-0 w-1 cursor-col-resize hover:bg-primary/40 transition-colors"
          onMouseDown={handleMouseDown}
        />
      )}
    </aside>
  );
}

export { DEFAULT_WIDTH as SIDEBAR_DEFAULT_WIDTH, MIN_WIDTH as SIDEBAR_MIN_WIDTH, MAX_WIDTH as SIDEBAR_MAX_WIDTH };
