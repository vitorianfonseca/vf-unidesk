import { ArrowRight, BookOpen, Plus } from "lucide-react";
import { CourseCard } from "./CourseCard";
import { useLanguage } from "@/hooks/useLanguage";
import { useSubjects } from "@/hooks/use-subjects";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

export function CoursesSection() {
  const { t, language } = useLanguage();
  const { subjects, isLoading } = useSubjects();
  const navigate = useNavigate();
  
  // Get first 4 subjects to display
  const displaySubjects = subjects?.slice(0, 4) || [];
  
  return (
    <section className="mb-8 animate-fade-in" style={{ animationDelay: "150ms", animationFillMode: "backwards" }}>
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2.5">
          <BookOpen className="h-5 w-5 text-muted-foreground" strokeWidth={1.5} />
          <h2 className="text-lg font-semibold text-foreground">{t('dashboard.enrolledCourses')}</h2>
        </div>
        <a href="/cadeiras" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors group">
          {t('dashboard.viewAll')}
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </a>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 rounded-xl bg-muted/50 animate-pulse" />
          ))}
        </div>
      ) : displaySubjects.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 px-4 rounded-xl border border-border/50 bg-card">
          <BookOpen className="h-12 w-12 text-muted-foreground/50 mb-4" />
          <p className="text-muted-foreground text-center mb-4">
            {language === 'pt' ? 'Ainda não tens cadeiras adicionadas' : 'No courses added yet'}
          </p>
          <Button onClick={() => navigate('/cadeiras')} variant="outline" size="sm">
            <Plus className="h-4 w-4 mr-2" />
            {language === 'pt' ? 'Adicionar Cadeira' : 'Add Course'}
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {displaySubjects.map((subject, index) => (
            <a key={subject.id} href={`/cadeiras?code=${subject.id}`} style={{ textDecoration: 'none' }}>
              <CourseCard 
                name={subject.name}
                code={subject.abbreviation || subject.name.substring(0, 3).toUpperCase()}
                professor={subject.professor || ''}
                days=""
                time=""
                location=""
                delay={100 + index * 50} 
              />
            </a>
          ))}
        </div>
      )}
    </section>
  );
}
