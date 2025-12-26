import { ArrowRight, BookOpen } from "lucide-react";
import { CourseCard } from "./CourseCard";
import { useLanguage } from "@/hooks/useLanguage";

const courses = [
  {
    name: "Programação Orientada a Objetos",
    code: "POO201",
    professor: "Prof. Ana Martins",
    days: "Segunda e Quarta",
    time: "09:00 - 10:30",
    location: "Sala B2.01",
  },
  {
    name: "Bases de Dados",
    code: "BD301",
    professor: "Dr. João Silva",
    days: "Terça e Quinta",
    time: "14:00 - 15:30",
    location: "Laboratório 3",
  },
  {
    name: "Sistemas Operativos",
    code: "SO201",
    professor: "Prof. Carlos Santos",
    days: "Segunda e Sexta",
    time: "11:00 - 12:30",
    location: "Anfiteatro A",
  },
  {
    name: "Redes de Computadores",
    code: "RC301",
    professor: "Dra. Maria Costa",
    days: "Quarta",
    time: "16:00 - 18:00",
    location: "Laboratório 5",
  },
];

export function CoursesSection() {
  const { t } = useLanguage();
  
  return (
    <section className="mb-8 animate-fade-in" style={{ animationDelay: "150ms", animationFillMode: "backwards" }}>
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2.5">
          <BookOpen className="h-5 w-5 text-muted-foreground" strokeWidth={1.5} />
          <h2 className="text-lg font-semibold text-foreground">{t('dashboard.enrolledCourses')}</h2>
        </div>
        <button className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors group">
          {t('dashboard.viewAll')}
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {courses.map((course, index) => (
          <CourseCard key={course.code} {...course} delay={100 + index * 50} />
        ))}
      </div>
    </section>
  );
}
