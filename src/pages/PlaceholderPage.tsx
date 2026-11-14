import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useLocation } from "react-router-dom";
import { Construction } from "lucide-react";

const PlaceholderPage = () => {
  const location = useLocation();
  const pageName = location.pathname.slice(1).charAt(0).toUpperCase() + location.pathname.slice(2);

  return (
    <DashboardLayout>
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <div className="p-4 rounded-full bg-primary/10 mb-6">
          <Construction className="h-10 w-10 text-primary-ink" strokeWidth={1.5} />
        </div>
        <h1 className="text-2xl font-display font-semibold text-foreground mb-2">
          {pageName || "Página"}
        </h1>
        <p className="text-muted-foreground max-w-md">
          Esta página está em desenvolvimento. Em breve terá acesso a todas as funcionalidades.
        </p>
      </div>
    </DashboardLayout>
  );
};

export default PlaceholderPage;
