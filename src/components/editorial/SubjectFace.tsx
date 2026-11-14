interface SubjectFaceProps {
  index: number;
  short: string;
  name: string;
  professor?: string | null;
  stats?: { label: string; value: string }[];
}

/** A face de um cartão de cadeira: papel, linha fina, a sigla em serifa. Sem cores. */
export function SubjectFace({ index, short, name, professor, stats = [] }: SubjectFaceProps) {
  return (
    <span className="flex h-full w-full flex-col justify-between rounded-[22px] border border-[hsl(var(--ink)/0.16)] bg-card p-6 shadow-[0_40px_60px_-40px_hsl(var(--ink)/0.45)]">
      <span className="flex items-start justify-between">
        <span className="t-num text-[15px] !text-primary">{String(index + 1).padStart(2, '0')}</span>
        <span className="h-2 w-2 rounded-full bg-primary" />
      </span>
      <span className="block">
        <span className="t-thin block text-[72px]">{short}</span>
        <span className="mt-3 block text-[15px] font-medium leading-snug text-[hsl(var(--ink))]">{name}</span>
        <span className="mt-1 block text-[13px] text-muted-foreground">{professor || '—'}</span>
      </span>
      <span className="flex gap-6 border-t border-[hsl(var(--ink)/0.14)] pt-4">
        {stats.map((s) => (
          <span key={s.label} className="block">
            <span className="t-num block text-[26px]">{s.value}</span>
            <span className="block text-[12px] text-muted-foreground">{s.label}</span>
          </span>
        ))}
      </span>
    </span>
  );
}
