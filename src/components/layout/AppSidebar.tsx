import { NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Calendar,
  FileText,
  ClipboardList,
  TrendingUp,
  BookOpen,
  GraduationCap,
  Users,
  Library,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Shield,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { useLanguage } from "@/hooks/useLanguage";
import { useRole } from "@/hooks/useRole";

interface AppSidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export function AppSidebar({ collapsed, onToggle }: AppSidebarProps) {
  const location = useLocation();
  const { t } = useLanguage();
  const { isAdmin } = useRole();

  const academicItems = [
    { title: t('nav.schedule'), url: "/horario", icon: Calendar },
    { title: t('nav.exams'), url: "/exames", icon: FileText },
    { title: t('nav.assignments'), url: "/trabalhos", icon: ClipboardList },
    { title: t('nav.grades'), url: "/notas", icon: TrendingUp },
    { title: t('nav.courses'), url: "/cadeiras", icon: BookOpen },
    { title: t('nav.studyPlan'), url: "/plano", icon: GraduationCap },
    { title: t('nav.library'), url: "/biblioteca", icon: Library },
  ];

  const settingsItems = [
    { title: t('nav.settings'), url: "/definicoes", icon: Settings },
    ...(isAdmin ? [{ title: t('nav.admin'), url: "/admin", icon: Shield }] : []),
  ];

  const isActive = (path: string) => location.pathname === path;

  const NavItem = ({ item, index = 0 }: { item: typeof academicItems[0]; index?: number }) => (
    <NavLink
      to={item.url}
      className={cn(
        "group relative flex items-center gap-3 px-3 py-3 text-sm font-medium rounded-xl transition-all duration-300 ease-out",
        collapsed && "justify-center px-2",
        isActive(item.url)
          ? "text-foreground bg-card shadow-sm border-l-[3px] border-primary"
          : "text-muted-foreground hover:text-foreground hover:bg-secondary/80 hover:translate-x-1"
      )}
      style={{ animationDelay: `${index * 30}ms` }}
      title={collapsed ? item.title : undefined}
    >
      <item.icon
        className={cn(
          "h-[18px] w-[18px] flex-shrink-0 transition-all duration-300",
          isActive(item.url) ? "text-foreground scale-110" : "text-muted-foreground group-hover:scale-110 group-hover:text-foreground"
        )}
        strokeWidth={1.5}
      />
      <span className={cn(
        "whitespace-nowrap overflow-hidden transition-all duration-300 ease-out",
        collapsed ? "w-0 opacity-0" : "w-auto opacity-100"
      )}>{item.title}</span>
      
      {/* Active indicator dot */}
      {isActive(item.url) && !collapsed && (
        <span className="absolute right-3 w-1.5 h-1.5 rounded-full bg-primary animate-pulse-soft" />
      )}
    </NavLink>
  );

  return (
    <aside 
      className={cn(
        "h-screen bg-sidebar border-r border-sidebar-border flex flex-col fixed left-0 top-0 transition-all duration-500 ease-out",
        collapsed ? "w-16" : "w-60"
      )}
    >
      {/* Logo and Toggle */}
      <div className="h-16 px-4 flex items-center justify-between border-b border-sidebar-border">
        <span className={cn(
          "text-xl font-bold tracking-tight text-foreground whitespace-nowrap overflow-hidden transition-all duration-500 ease-out",
          collapsed ? "w-0 opacity-0 scale-90" : "w-auto opacity-100 scale-100"
        )}>Unidesk</span>
        <button
          onClick={onToggle}
          className={cn(
            "p-2 rounded-xl border border-border text-muted-foreground hover:text-foreground hover:border-primary/30 hover:bg-primary/5 hover:scale-105 active:scale-95 transition-all duration-200",
            collapsed && "mx-auto"
          )}
        >
          {collapsed ? (
            <ChevronRight className="h-4 w-4 transition-transform duration-300" strokeWidth={1.5} />
          ) : (
            <ChevronLeft className="h-4 w-4 transition-transform duration-300" strokeWidth={1.5} />
          )}
        </button>
      </div>

      {/* Main Navigation */}
      <nav className="flex-1 px-3 py-6 overflow-y-auto">
        {/* Dashboard */}
        <NavLink
          to="/"
          className={cn(
            "group relative flex items-center gap-3 px-3 py-3 text-sm font-medium rounded-xl transition-all duration-300 ease-out mb-6",
            collapsed && "justify-center px-2",
            isActive("/")
              ? "text-foreground bg-card shadow-sm border-l-[3px] border-primary"
              : "text-muted-foreground hover:text-foreground hover:bg-secondary/80 hover:translate-x-1"
          )}
          title={collapsed ? t('nav.dashboard') : undefined}
        >
          <LayoutDashboard
            className={cn(
              "h-[18px] w-[18px] flex-shrink-0 transition-all duration-300",
              isActive("/") ? "text-foreground scale-110" : "text-muted-foreground group-hover:scale-110 group-hover:text-foreground"
            )}
            strokeWidth={1.5}
          />
          <span className={cn(
            "whitespace-nowrap overflow-hidden transition-all duration-300 ease-out",
            collapsed ? "w-0 opacity-0" : "w-auto opacity-100"
          )}>{t('nav.dashboard')}</span>
          
          {/* Active indicator dot */}
          {isActive("/") && !collapsed && (
            <span className="absolute right-3 w-1.5 h-1.5 rounded-full bg-primary animate-pulse-soft" />
          )}
        </NavLink>

        {/* Academic Section */}
        <div className="mb-8">
          {!collapsed && (
            <p className="px-3 mb-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/70">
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
          {!collapsed && (
            <p className="px-3 mb-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/70">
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
          className={cn(
            "group relative flex items-center gap-3 px-3 py-3 text-sm font-medium text-muted-foreground hover:text-destructive transition-colors duration-200 w-full",
            collapsed && "justify-center px-2"
          )}
          title={collapsed ? "Sair" : undefined}
        >
          <LogOut className="h-[18px] w-[18px] flex-shrink-0" strokeWidth={1.5} />
          {!collapsed && <span>Sair</span>}
          <span className="absolute bottom-1.5 left-3 right-3 h-[2px] bg-destructive rounded-full transition-all duration-300 ease-out origin-left scale-x-0 group-hover:scale-x-100" />
        </button>
      </div>
    </aside>
  );
}
