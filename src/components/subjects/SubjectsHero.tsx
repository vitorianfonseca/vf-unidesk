import { useLanguage } from "@/hooks/useLanguage";

export function SubjectsHero() {
  const { language } = useLanguage();

  return (
    <section
      className="relative rounded-2xl overflow-hidden mb-6 animate-fade-in"
      style={{ animationDelay: "0ms", animationFillMode: "backwards" }}
    >
      {/* CSS Gradient Background - lighter for shorter banner */}
      <div className="absolute inset-0">
        <div
          className="absolute inset-0"
          style={{
            background: `
              radial-gradient(ellipse 100% 150% at 80% -20%, hsl(var(--primary) / 0.25), transparent 50%),
              radial-gradient(ellipse 80% 100% at 50% 120%, hsl(var(--primary) / 0.08), transparent 40%),
              linear-gradient(135deg, hsl(var(--card)) 0%, hsl(var(--background)) 100%)
            `
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-card/90 via-card/60 to-transparent" />
      </div>

      {/* Content */}
      <div className="relative px-4 sm:px-8 py-6 sm:py-8">
        <p className="text-muted-foreground mb-1 text-sm">
          {language === 'pt' ? 'A tua biblioteca de estudo' : 'Your study library'}
        </p>
        <h1 className="text-2xl font-semibold text-foreground mb-3">
          {language === 'pt' ? 'Cadeiras' : 'Subjects'}
        </h1>
        <p className="text-muted-foreground max-w-xl text-sm leading-relaxed">
          {language === 'pt'
            ? 'Organiza as tuas notas, apontamentos e materiais de estudo. Cada cadeira é um espaço dedicado para manteres tudo arrumado.'
            : 'Organize your notes, materials and study resources. Each subject is a dedicated space to keep everything tidy.'}
        </p>
      </div>
    </section>
  );
}
