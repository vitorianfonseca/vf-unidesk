import { ReactNode, useState } from "react";
import { useLocation } from "react-router-dom";
import { AppSidebar } from "./AppSidebar";
import { AppHeader } from "./AppHeader";
import { SectionErrorBoundary } from "@/components/error";
import { cn } from "@/lib/utils";

interface DashboardLayoutProps {
  children: ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    const saved = localStorage.getItem("sidebarCollapsed");
    return saved === "true";
  });
  const location = useLocation();

  return (
    <div className="min-h-screen bg-background">
      <AppSidebar 
        collapsed={sidebarCollapsed} 
        onToggle={() => {
          localStorage.setItem("sidebarCollapsed", String(!sidebarCollapsed));
          setSidebarCollapsed(!sidebarCollapsed);
        }} 
      />
      <div className={cn(
        "transition-all duration-300",
        sidebarCollapsed ? "ml-16" : "ml-60"
      )}>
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
