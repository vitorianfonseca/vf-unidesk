import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  BookOpen,
  Calendar,
  ClipboardList,
  File,
  FileText,
  GraduationCap,
  LayoutDashboard,
  NotebookPen,
  Settings,
  TrendingUp,
} from "lucide-react";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { useSubjects } from "@/hooks/use-subjects";
import { useUpcomingExams } from "@/hooks/use-exams";
import { usePendingAssignments } from "@/hooks/use-assignments";
import { notesService } from "@/services/notes.service";
import { resourceFoldersService } from "@/services/resource-folders.service";
import { format } from "date-fns";
import { pt } from "date-fns/locale";

interface GlobalSearchProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const pages = [
  { name: "Dashboard", path: "/", icon: LayoutDashboard },
  { name: "Cadeiras", path: "/cadeiras", icon: BookOpen },
  { name: "Horario", path: "/horario", icon: Calendar },
  { name: "Trabalhos", path: "/trabalhos", icon: ClipboardList },
  { name: "Exames", path: "/exames", icon: FileText },
  { name: "Notas", path: "/notas", icon: TrendingUp },
  { name: "Plano de Estudos", path: "/plano", icon: GraduationCap },
  { name: "Definicoes", path: "/definicoes", icon: Settings },
];

export function GlobalSearch({ open, onOpenChange }: GlobalSearchProps) {
  const navigate = useNavigate();
  const { subjects } = useSubjects();
  const { data: upcomingExams } = useUpcomingExams();
  const { data: pendingAssignments } = usePendingAssignments();

  // Only fetch notes and files when the search dialog is open
  const { data: allNotes } = useQuery({
    queryKey: ["notes", "all"],
    queryFn: () => notesService.getAll(),
    enabled: open,
  });

  const { data: allFiles } = useQuery({
    queryKey: ["resource-files", "all"],
    queryFn: () => resourceFoldersService.getAllFiles(),
    enabled: open,
  });

  // Build a subject name lookup for display
  const subjectMap = new Map(
    (subjects ?? []).map((s) => [s.id, s.name])
  );

  // Cmd+K / Ctrl+K keyboard shortcut
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, [open, onOpenChange]);

  const handleSelect = (path: string) => {
    onOpenChange(false);
    navigate(path);
  };

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <CommandInput placeholder="Pesquisar cadeiras, notas, ficheiros, exames..." />
      <CommandList>
        <CommandEmpty>Sem resultados.</CommandEmpty>

        {/* Pages */}
        <CommandGroup heading="Paginas">
          {pages.map((page) => (
            <CommandItem
              key={page.path}
              value={page.name}
              onSelect={() => handleSelect(page.path)}
            >
              <page.icon className="mr-2 h-4 w-4" />
              {page.name}
            </CommandItem>
          ))}
        </CommandGroup>

        {/* Subjects */}
        {subjects && subjects.length > 0 && (
          <>
            <CommandSeparator />
            <CommandGroup heading="Cadeiras">
              {subjects.map((subject) => (
                <CommandItem
                  key={subject.id}
                  value={subject.name}
                  onSelect={() => handleSelect(`/cadeiras/${subject.id}`)}
                >
                  <BookOpen className="mr-2 h-4 w-4" />
                  <span>{subject.name}</span>
                  {subject.abbreviation && (
                    <span className="ml-2 text-xs text-muted-foreground">
                      {subject.abbreviation}
                    </span>
                  )}
                </CommandItem>
              ))}
            </CommandGroup>
          </>
        )}

        {/* Notes */}
        {allNotes && allNotes.length > 0 && (
          <>
            <CommandSeparator />
            <CommandGroup heading="Notas">
              {allNotes.map((note) => (
                <CommandItem
                  key={note.id}
                  value={`${note.title} nota`}
                  onSelect={() =>
                    handleSelect(
                      note.subject_id
                        ? `/cadeiras/${note.subject_id}`
                        : "/cadeiras"
                    )
                  }
                >
                  <NotebookPen className="mr-2 h-4 w-4" />
                  <span>{note.title}</span>
                  {note.subject_id && subjectMap.get(note.subject_id) && (
                    <span className="ml-auto text-xs text-muted-foreground">
                      {subjectMap.get(note.subject_id)}
                    </span>
                  )}
                </CommandItem>
              ))}
            </CommandGroup>
          </>
        )}

        {/* Resource Files */}
        {allFiles && allFiles.length > 0 && (
          <>
            <CommandSeparator />
            <CommandGroup heading="Ficheiros">
              {allFiles.map((file) => (
                <CommandItem
                  key={file.id}
                  value={`${file.name} ficheiro`}
                  onSelect={() => {
                    onOpenChange(false);
                    window.open(file.url, "_blank");
                  }}
                >
                  <File className="mr-2 h-4 w-4" />
                  <span>{file.name}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          </>
        )}

        {/* Exams */}
        {upcomingExams && upcomingExams.length > 0 && (
          <>
            <CommandSeparator />
            <CommandGroup heading="Exames Proximos">
              {upcomingExams.map((exam) => (
                <CommandItem
                  key={exam.id}
                  value={`${exam.title} exame`}
                  onSelect={() => handleSelect("/exames")}
                >
                  <FileText className="mr-2 h-4 w-4" />
                  <span>{exam.title}</span>
                  <span className="ml-auto text-xs text-muted-foreground">
                    {format(new Date(exam.date), "d MMM", { locale: pt })}
                  </span>
                </CommandItem>
              ))}
            </CommandGroup>
          </>
        )}

        {/* Assignments */}
        {pendingAssignments && pendingAssignments.length > 0 && (
          <>
            <CommandSeparator />
            <CommandGroup heading="Trabalhos Pendentes">
              {pendingAssignments.map((assignment) => (
                <CommandItem
                  key={assignment.id}
                  value={`${assignment.title} trabalho`}
                  onSelect={() => handleSelect("/trabalhos")}
                >
                  <ClipboardList className="mr-2 h-4 w-4" />
                  <span>{assignment.title}</span>
                  {assignment.due_date && (
                    <span className="ml-auto text-xs text-muted-foreground">
                      {format(new Date(assignment.due_date), "d MMM", { locale: pt })}
                    </span>
                  )}
                </CommandItem>
              ))}
            </CommandGroup>
          </>
        )}
      </CommandList>
    </CommandDialog>
  );
}
