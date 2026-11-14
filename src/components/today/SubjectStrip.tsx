import { Link } from "react-router-dom";

import { subjectColor, subjectShortName } from "@/lib/subject-color";
import type { TodayCopy } from "./copy";

interface SubjectStripProps {
  copy: TodayCopy;
  subjects: { id: string; name: string; slug: string; abbreviation?: string | null; code?: string | null; color?: string | null }[];
}

/** Atalho para cada cadeira, com a sua cor. */
export function SubjectStrip({ copy, subjects }: SubjectStripProps) {
  if (subjects.length === 0) return null;
  return (
    <nav aria-label={copy.subjects} className="mt-8">
      <h2 className="section-label mb-3 font-sans tracking-normal">{copy.subjects}</h2>
      <ul className="flex flex-wrap gap-2">
        {subjects.map((subject) => (
          <li key={subject.id}>
            <Link
              to={`/cadeiras/${subject.slug}`}
              className="inline-flex h-9 items-center gap-2 rounded-full border border-border bg-card pl-2.5 pr-3.5 text-sm font-medium text-foreground transition-colors duration-150 hover:border-foreground/30"
            >
              <span
                aria-hidden
                className="flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[10px] font-bold text-white"
                style={{ background: subjectColor(subject) }}
              >
                {subjectShortName(subject)}
              </span>
              <span className="max-w-[220px] truncate">{subject.name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
