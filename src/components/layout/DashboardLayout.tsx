import { ReactNode, useState, useCallback } from "react";
import { useLocation } from "react-router-dom";
import { AppSidebar, SIDEBAR_DEFAULT_WIDTH } from "./AppSidebar";
import { AppHeader } from "./AppHeader";
import { SectionErrorBoundary } from "@/components/error";

interface DashboardLayoutProps {
  children: ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    const saved = localStorage.getItem("sidebarCollapsed");
    return saved === "true";
  });
  const [sidebarWidth, setSidebarWidth] = useState(() => {
    const saved = localStorage.getItem("sidebarWidth");
    return saved ? parseInt(saved, 10) : SIDEBAR_DEFAULT_WIDTH;
  });
  const location = useLocation();

  // Memoize handlers to prevent AppSidebar re-renders
  const handleToggle = useCallback(() => {
    const newValue = !sidebarCollapsed;
    localStorage.setItem("sidebarCollapsed", String(newValue));
    setSidebarCollapsed(newValue);
  }, [sidebarCollapsed]);

  const handleWidthChange = useCallback((w: number) => {
    setSidebarWidth(w);
    localStorage.setItem("sidebarWidth", String(w));
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <AppSidebar
        collapsed={sidebarCollapsed}
        onToggle={handleToggle}
        width={sidebarWidth}
        onWidthChange={handleWidthChange}
      />
      <div
        className="transition-all duration-300"
        style={{ marginLeft: sidebarCollapsed ? '64px' : `${sidebarWidth}px` }}
      >
        <AppHeader />
        <main key={location.pathname} className="p-6 animate-fade-in">
          <SectionErrorBoundary sectionName="Conteúdo">
            {children}
          </SectionErrorBoundary>
        </main>
      </div>
    </div>
  );
}
