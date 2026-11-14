import { ReactNode, useState, useCallback, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { AppSidebar, SIDEBAR_DEFAULT_WIDTH } from "./AppSidebar";
import { GlassRail, RAIL_SPACE } from "./GlassRail";
import { CursorDot } from "@/components/motion/CursorDot";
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
    <div className="min-h-screen overflow-x-clip bg-background">
      <CursorDot />
      {/* Computador: calha de vidro. Telemóvel: o menu deslizante de sempre. */}
      {isMobile ? (
        <AppSidebar
          collapsed={sidebarCollapsed}
          onToggle={handleToggle}
          width={sidebarWidth}
          onWidthChange={handleWidthChange}
          isMobile
          mobileOpen={mobileSidebarOpen}
          onMobileOpenChange={setMobileSidebarOpen}
        />
      ) : (
        <GlassRail />
      )}
      <div className="relative z-10" style={{ marginLeft: isMobile ? 0 : RAIL_SPACE }}>
        {isMobile && <AppHeader onMenuClick={() => setMobileSidebarOpen(true)} />}
        <main key={location.pathname} className="page-in mx-auto w-full max-w-[1440px] px-5 pb-16 pt-6 md:px-10 md:pt-9">
          <SectionErrorBoundary sectionName="Conteúdo">
            {children}
          </SectionErrorBoundary>
        </main>
      </div>
    </div>
  );
}
