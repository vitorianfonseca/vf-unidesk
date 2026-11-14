import { format } from "date-fns";
import { enGB, pt } from "date-fns/locale";
import type { ReactNode } from "react";

import type { ClassOccurrence, Deadline } from "@/lib/today";
import { isSameDay } from "date-fns";
import type { Lang, TodayCopy } from "./copy";

interface TodayHeaderProps {
  now: Date;
  lang: Lang;
  copy: TodayCopy;
  firstName?: string | null;
  next: (ClassOccurrence<{ title: string }> & { ongoing: boolean }) | null;
  hadClassesToday: boolean;
  deadlines: Deadline<unknown>[];
}

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** A frase do dia: o que está a acontecer agora e o que há para entregar, com os factos a marcador. */
export function TodayHeader({ now, lang, copy, firstName, next, hadClassesToday, deadlines }: TodayHeaderProps) {
  const locale = lang === 'pt' ? pt : enGB;
  const time = (date: Date) => format(date, 'HH:mm');

  let classLine: ReactNode;
  if (next && next.ongoing) {
    classLine = (
      <>
        {copy.inClassUntil} {next.event.title} {copy.until} <mark className="marker">{time(next.end)}</mark>.
      </>
    );
  } else if (next && isSameDay(next.start, now)) {
    classLine = (
      <>
        {copy.youHave} {next.event.title} {copy.at} <mark className="marker">{time(next.start)}</mark>.
      </>
    );
  } else if (next) {
    classLine = (
      <>
        {hadClassesToday ? copy.noMoreClassesToday : copy.noClassesToday} {copy.nextClassOn}{' '}
        {format(next.start, 'EEEE', { locale })} {copy.at} {time(next.start)}.
      </>
    );
  } else {
    classLine = copy.noClassesToday;
  }

  const overdue = deadlines.filter((d) => d.overdue).length;
  const dueLine: ReactNode =
    deadlines.length === 0 ? (
      copy.nothingDue
    ) : (
      <>
        <mark className="marker">{copy.deadlinesThisWeek(deadlines.length)}</mark>
        {overdue > 0 && <>, {copy.overdueCount(overdue)}</>}.
      </>
    );

  return (
    <header className="mb-8 sm:mb-10">
      <p className="text-sm text-muted-foreground">
        {capitalize(format(now, lang === 'pt' ? "EEEE, d 'de' MMMM" : 'EEEE, d MMMM', { locale }))}
      </p>
      <h1 className="mt-1 text-[32px] font-semibold leading-[1.08] sm:text-[44px]">
        {copy.greeting(now.getHours(), firstName)}
      </h1>
      <p className="font-display mt-3 max-w-2xl text-[19px] leading-[1.45] text-foreground sm:text-[22px]">
        {classLine} {dueLine}
      </p>
    </header>
  );
}
