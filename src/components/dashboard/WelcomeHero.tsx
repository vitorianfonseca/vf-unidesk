import { ArrowRight } from "lucide-react";
import { useProfile } from "@/hooks/useProfile";
import { useLanguage } from "@/hooks/useLanguage";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";

export function WelcomeHero() {
  const { profile, loading } = useProfile();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const courseName = profile?.course || t('dashboard.yourCourse');
  const yearSemester = profile?.academic_year && profile?.current_semester
    ? `${profile.academic_year}º Ano • ${profile.current_semester}º Semestre`
    : null;

  return (
    <section
      className="relative rounded-2xl overflow-hidden mb-8"
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty('--px', String((e.clientX - rect.left) / rect.width - 0.5));
        e.currentTarget.style.setProperty('--py', String((e.clientY - rect.top) / rect.height - 0.5));
      }}
      onPointerLeave={(e) => {
        e.currentTarget.style.setProperty('--px', '0');
        e.currentTarget.style.setProperty('--py', '0');
      }}
    >
      {/* CSS Gradient Background - themeable */}
      <div className="absolute inset-0">
        <div
          className="absolute inset-0"
          style={{
            background: `
              radial-gradient(ellipse 80% 100% at 70% 20%, hsl(var(--primary) / 0.5), transparent 60%),
              radial-gradient(ellipse 60% 80% at 40% 80%, hsl(var(--primary) / 0.15), transparent 50%),
              linear-gradient(135deg, hsl(var(--card)) 0%, hsl(var(--background)) 100%)
            `
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-card/85 via-card/40 to-transparent" />
      </div>

      {/* Wordmark sobre o gradiente. Segue o rato uns píxeis, para dar profundidade. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 right-6 hidden select-none items-center lg:flex xl:right-10"
      >
        <span
          className="wordmark reveal-up block whitespace-nowrap pr-4 text-[clamp(120px,15vw,250px)]"
          style={{ translate: 'calc(var(--px, 0) * -14px) calc(var(--py, 0) * -8px)', transition: 'translate 0.5s cubic-bezier(0.16, 1, 0.3, 1)' }}
        >
          Unidesk
        </span>
      </div>

      {/* Content - all fades in together when loaded */}
      <div className={cn(
        "relative px-4 sm:px-8 py-8 sm:py-10 transition-opacity duration-300",
        loading ? "opacity-0" : "opacity-100"
      )}>
        <p className="text-muted-foreground mb-1">
          {t('dashboard.welcome')}
        </p>
        <h1 className="text-2xl md:text-3xl font-semibold text-foreground mb-2">
          {courseName}
        </h1>
        {yearSemester && (
          <p className="text-sm text-muted-foreground mb-4">
            {yearSemester}
          </p>
        )}
        <p className="text-muted-foreground max-w-xl lg:max-w-sm mb-6 leading-relaxed">
          {t('dashboard.progress')}
        </p>
        <button
          type="button"
          onClick={() => navigate('/notas')}
          className="group inline-flex items-center gap-2 text-sm font-medium text-foreground transition-colors"
        >
          <span className="relative">
            {t('dashboard.viewStats')}
            <span className="absolute -bottom-0.5 left-0 h-[2px] bg-primary rounded-full transition-all duration-300 ease-out w-0 group-hover:w-full" />
          </span>
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </button>
      </div>
    </section>
  );
}
