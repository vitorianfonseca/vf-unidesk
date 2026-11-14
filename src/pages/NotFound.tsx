import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { ArrowLeft } from "lucide-react";
import { logger } from '@/lib/logger';

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    if (import.meta.env.DEV) {
      logger.error('404 Error: User attempted to access non-existent route', undefined, { pathname: location.pathname });
    }
  }, [location.pathname]);

  return (
    <main className="flex min-h-screen items-center bg-background px-6 md:px-16">
      <div>
        <p className="t-label mb-5">{location.pathname}</p>
        <h1 className="relative w-fit">
          <span className="rise"><span className="t-heavy block text-[clamp(64px,14vw,220px)]">Página</span></span>
          <span className="rise" data-d="1"><span className="t-thin block text-[clamp(64px,14vw,220px)]">perdida</span></span>
          <span aria-hidden className="t-script draw absolute bottom-[-0.1em] right-[-0.2em] z-[2] text-[clamp(96px,18vw,300px)]" style={{ rotate: '-7deg' }}>404</span>
        </h1>
        <p className="mt-10 max-w-sm text-[17px] leading-relaxed text-muted-foreground">
          Este endereço não existe. Pode ter mudado de sítio ou ter sido escrito com um erro.
        </p>
        <Link to="/" className="link-line mt-6 text-[15px]">
          <ArrowLeft className="h-4 w-4" />
          Voltar ao painel
        </Link>
      </div>
    </main>
  );
};

export default NotFound;
