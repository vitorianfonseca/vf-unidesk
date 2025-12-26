import { ArrowRight } from "lucide-react";
import { useProfile } from "@/hooks/useProfile";
import { useLanguage } from "@/hooks/useLanguage";

export function WelcomeHero() {
  const { profile, loading } = useProfile();
  const { t } = useLanguage();
  
  // Don't show default text while loading
  if (loading) {
    return (
      <section className="relative rounded-2xl overflow-hidden mb-8 h-[200px] bg-card animate-pulse" />
    );
  }
  
  const courseName = profile?.course || t('dashboard.yourCourse');
  const yearSemester = profile?.academic_year && profile?.current_semester
    ? `${profile.academic_year}º Ano • ${profile.current_semester}º Semestre`
    : null;

  return (
    <section
      className="relative rounded-2xl overflow-hidden mb-8 animate-fade-in"
      style={{ animationDelay: "0ms", animationFillMode: "backwards" }}
    >
      {/* CSS Gradient Background - themeable */}
      <div className="absolute inset-0">
        <div
          className="absolute inset-0"
          style={{
            background: `
              radial-gradient(ellipse 80% 100% at 70% 20%, hsl(var(--primary) / 0.35), transparent 60%),
              radial-gradient(ellipse 60% 80% at 40% 80%, hsl(var(--primary) / 0.15), transparent 50%),
              linear-gradient(135deg, hsl(var(--card)) 0%, hsl(var(--background)) 100%)
            `
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-card/80 via-card/50 to-transparent" />
      </div>

      {/* Content */}
      <div className="relative px-8 py-10">
        <p className="text-muted-foreground mb-1">
          {t('dashboard.welcome')}
        </p>
        <h1 className="text-2xl md:text-3xl font-semibold text-foreground mb-2">
          {courseName}
        </h1>
        {yearSemester && (
          <p className="text-sm text-muted-foreground mb-4">{yearSemester}</p>
        )}
        <p className="text-muted-foreground max-w-xl mb-6 leading-relaxed">
          {t('dashboard.progress')}
        </p>
        <button className="group inline-flex items-center gap-2 text-sm font-medium text-foreground transition-colors">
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
