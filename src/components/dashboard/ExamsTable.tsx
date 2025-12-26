import { ArrowRight, GraduationCap, MoreHorizontal } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/hooks/useLanguage";

const exams = [
  {
    name: "Programação Orientada a Objetos",
    course: "POO201",
    date: "15 Jan, 2025",
    time: "10:00",
    location: "Pavilhão A",
    status: "scheduled",
  },
  {
    name: "Bases de Dados",
    course: "BD301",
    date: "22 Jan, 2025",
    time: "14:30",
    location: "Anfiteatro B",
    status: "scheduled",
  },
  {
    name: "Sistemas Operativos",
    course: "SO201",
    date: "10 Dez, 2024",
    time: "09:00",
    location: "Sala C1.02",
    status: "completed",
  },
  {
    name: "Redes de Computadores",
    course: "RC301",
    date: "05 Dez, 2024",
    time: "16:00",
    location: "Laboratório 2",
    status: "completed",
  },
];

export function ExamsTable() {
  const { t } = useLanguage();
  
  return (
    <section className="animate-fade-in" style={{ animationDelay: "300ms", animationFillMode: "backwards" }}>
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2.5">
          <GraduationCap className="h-5 w-5 text-muted-foreground" strokeWidth={1.5} />
          <h2 className="text-lg font-semibold text-foreground">{t('dashboard.examCalendar')}</h2>
        </div>
        <button className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors group">
          {t('dashboard.viewAllMasc')}
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </button>
      </div>

      <div className="rounded-xl border border-border/50 bg-card shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent border-border/50">
              <TableHead className="text-muted-foreground font-medium">{t('exams.name')}</TableHead>
              <TableHead className="text-muted-foreground font-medium">{t('exams.course')}</TableHead>
              <TableHead className="text-muted-foreground font-medium">{t('exams.date')}</TableHead>
              <TableHead className="text-muted-foreground font-medium">{t('exams.time')}</TableHead>
              <TableHead className="text-muted-foreground font-medium">{t('exams.location')}</TableHead>
              <TableHead className="text-muted-foreground font-medium">{t('exams.status')}</TableHead>
              <TableHead className="w-10"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {exams.map((exam) => (
              <TableRow key={`${exam.course}-${exam.date}`} className="border-border/50">
                <TableCell className="font-medium text-foreground">{exam.name}</TableCell>
                <TableCell className="text-muted-foreground">{exam.course}</TableCell>
                <TableCell className="text-muted-foreground">{exam.date}</TableCell>
                <TableCell className="text-muted-foreground">{exam.time}</TableCell>
                <TableCell className="text-muted-foreground">{exam.location}</TableCell>
                <TableCell>
                  <Badge
                    variant="secondary"
                    className={cn(
                      "font-medium text-xs",
                      exam.status === "completed"
                        ? "bg-success/20 text-success-foreground hover:bg-success/30"
                        : "bg-secondary text-foreground hover:bg-secondary/80"
                    )}
                  >
                    {exam.status === "completed" ? t('exams.completed') : t('exams.scheduled')}
                  </Badge>
                </TableCell>
                <TableCell>
                  <button className="p-1 rounded hover:bg-secondary transition-colors">
                    <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
                  </button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </section>
  );
}
