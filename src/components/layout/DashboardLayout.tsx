import { ReactNode, useState, useCallback, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { AppSidebar, SIDEBAR_DEFAULT_WIDTH, SIDEBAR_GAP } from "./AppSidebar";
import { AppHeader } from "./AppHeader";
import { SectionErrorBoundary } from "@/components/error";

interface DashboardLayoutProps {
  children: ReactNode;
}

const MOBILE_BREAKPOINT = 768;

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    const saved = localStorage.getItem("sidebarCollapsed");
    return saved === "true";
  });
  const [sidebarWidth, setSidebarWidth] = useState(() => {
    const saved = localStorage.getItem("sidebarWidth");
    return saved ? parseInt(saved, 10) : SIDEBAR_DEFAULT_WIDTH;
  });
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < MOBILE_BREAKPOINT);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const location = useLocation();

  // Listen for viewport changes
  useEffect(() => {
    const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`);
    const handler = (e: MediaQueryListEvent) => {
      setIsMobile(e.matches);
      if (!e.matches) setMobileSidebarOpen(false);
    };
    mql.addEventListener("change", handler);
    return () => mql.removeEventListener("change", handler);
  }, []);

  // Close mobile sidebar on navigation
  useEffect(() => {
    setMobileSidebarOpen(false);
  }, [location.pathname]);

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
      <div className="ambient" aria-hidden />
      <AppSidebar
        collapsed={sidebarCollapsed}
        onToggle={handleToggle}
        width={sidebarWidth}
        onWidthChange={handleWidthChange}
        isMobile={isMobile}
        mobileOpen={mobileSidebarOpen}
        onMobileOpenChange={setMobileSidebarOpen}
      />
      <div
        className="relative z-10 transition-[margin-left] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
        style={{ marginLeft: isMobile ? 0 : (sidebarCollapsed ? 64 : sidebarWidth) + SIDEBAR_GAP * 2 }}
      >
        <AppHeader onMenuClick={() => setMobileSidebarOpen(true)} />
        <main key={location.pathname} className="p-4 md:p-6 animate-fade-in">
          <SectionErrorBoundary sectionName="Conteúdo">
            {children}
          </SectionErrorBoundary>
        </main>
      </div>
    </div>
  );
}
