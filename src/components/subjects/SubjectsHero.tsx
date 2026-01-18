import { BookOpen, FileText, FolderOpen } from "lucide-react";
import { useLanguage } from "@/hooks/useLanguage";

interface SubjectsHeroProps {
  subjectsCount: number;
}

export function SubjectsHero({ subjectsCount }: SubjectsHeroProps) {
  const { language } = useLanguage();

  return (
    <section
      className="relative rounded-2xl overflow-hidden mb-8 animate-fade-in"
      style={{ animationDelay: "0ms", animationFillMode: "backwards" }}
    >
      {/* CSS Gradient Background */}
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
      <div className="relative px-8 py-8">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-muted-foreground mb-1 text-sm">
              {language === 'pt' ? 'A tua biblioteca de estudo' : 'Your study library'}
            </p>
            <h1 className="text-2xl font-semibold text-foreground mb-3">
              {language === 'pt' ? 'Cadeiras' : 'Subjects'}
            </h1>
            <p className="text-muted-foreground max-w-lg text-sm leading-relaxed">
              {language === 'pt'
                ? 'Organiza as tuas notas, apontamentos e materiais de estudo. Cada cadeira é um espaço dedicado para manteres tudo arrumado.'
                : 'Organize your notes, materials and study resources. Each subject is a dedicated space to keep everything tidy.'}
            </p>
          </div>

          {/* Stats */}
          <div className="hidden md:flex items-center gap-6">
            <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-card/60 backdrop-blur-sm border border-border/50">
              <div className="w-10 h-10 rounded-lg bg-primary/15 flex items-center justify-center">
                <BookOpen className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-semibold text-foreground">{subjectsCount}</p>
                <p className="text-xs text-muted-foreground">
                  {language === 'pt'
                    ? (subjectsCount === 1 ? 'Cadeira' : 'Cadeiras')
                    : (subjectsCount === 1 ? 'Subject' : 'Subjects')}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick tips */}
        <div className="flex items-center gap-4 mt-5 text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <FolderOpen className="h-3.5 w-3.5" />
            <span>{language === 'pt' ? 'Cria pastas para organizar' : 'Create folders to organize'}</span>
          </div>
          <span className="text-border">•</span>
          <div className="flex items-center gap-1.5">
            <FileText className="h-3.5 w-3.5" />
            <span>{language === 'pt' ? 'Adiciona notas e apontamentos' : 'Add notes and materials'}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
