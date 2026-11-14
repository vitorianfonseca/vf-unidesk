import { ArrowUpRight, Plus } from "lucide-react";

import { PageTitle } from "@/components/editorial/PageTitle";

interface SubjectLandingProps {
  subjectName?: string;
  notes: { id: string; title: string }[];
  onOpenNote: (id: string) => void;
  onCreateNote?: () => void;
  onUploadResource?: () => void;
}

/** O que se vê ao abrir uma cadeira sem nota escolhida: o título, o que se pode fazer e as notas que já lá estão. */
export function SubjectLanding({ subjectName, notes, onOpenNote, onCreateNote, onUploadResource }: SubjectLandingProps) {
  const listed = notes.slice(0, 6);

  return (
    <div className="page-in mx-auto w-full max-w-[1100px] px-6 pb-16 pt-10 md:px-12 md:pt-14">
      {subjectName && <p className="t-label mb-5">{subjectName}</p>}
      <PageTitle heavy="Notas" thin="&Recursos" script="estudo" />

      <div className="mt-16 grid grid-cols-1 gap-x-14 gap-y-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <div>
          <p className="max-w-sm text-[17px] leading-relaxed text-[hsl(var(--ink))]">
            Escreve notas com texto formatado, código e equações. Guarda aqui também os PDFs e os slides da cadeira.
          </p>
          {(onCreateNote || onUploadResource) && (
            <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
              {onCreateNote && (
                <button type="button" className="link-line text-[15px]" onClick={onCreateNote}>
                  <Plus className="h-4 w-4" />Nova nota
                </button>
              )}
              {onUploadResource && (
                <button type="button" className="link-line text-[15px]" onClick={onUploadResource}>
                  <Plus className="h-4 w-4" />Adicionar recurso
                </button>
              )}
            </div>
          )}
        </div>

        <div>
          <div className="mb-1 flex items-center justify-between border-t hair pt-4">
            <h2 className="t-label">As tuas notas</h2>
            <span className="t-num text-[17px]">{notes.length}</span>
          </div>
          {listed.length === 0 ? (
            <p className="t-thin py-8 text-[30px] normal-case">Ainda sem notas.</p>
          ) : (
            <ul>
              {listed.map((n) => (
                <li key={n.id}>
                  <button
                    type="button"
                    onClick={() => onOpenNote(n.id)}
                    className="group flex w-full items-center gap-5 border-b hair py-4 text-left transition-[padding] duration-300 ease-out hover:pl-3"
                  >
                    <span className="min-w-0 flex-1 truncate text-[17px] font-medium text-[hsl(var(--ink))]">{n.title || 'Sem título'}</span>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[hsl(var(--ink))]" />
                  </button>
                </li>
              ))}
            </ul>
          )}
          {notes.length > listed.length && (
            <p className="mt-3 text-[13px] text-muted-foreground">E mais {notes.length - listed.length} na barra lateral.</p>
          )}
        </div>
      </div>
    </div>
  );
}
