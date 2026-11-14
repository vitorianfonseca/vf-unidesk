import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useEffect } from "react";
import { logger } from '@/lib/logger';

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    // Um endereço errado não é um erro da app: fica como aviso.
    if (import.meta.env.DEV) {
      logger.warn('Rota inexistente', { pathname: location.pathname });
    }
  }, [location.pathname]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-6">
      <div className="max-w-md text-center">
        <p className="font-display text-[88px] font-semibold leading-none text-foreground">
          <mark className="marker">404</mark>
        </p>
        <h1 className="mt-6 text-[28px] font-semibold leading-tight">Esta página não existe</h1>
        <p className="mt-2 text-muted-foreground">
          O endereço <span className="break-all font-medium text-foreground">{location.pathname}</span> não leva a lado nenhum. Pode ter sido
          mudado ou escrito com um erro.
        </p>
        <Button asChild variant="primary" className="mt-6">
          <Link to="/">Voltar ao início</Link>
        </Button>
      </div>
    </main>
  );
};

export default NotFound;
