import { cn } from "@/lib/utils";

interface PageTitleProps {
  heavy: string;
  thin: string;
  script?: string;
  /** `lg` para páginas que abrem com o título; `md` quando divide a linha com uma barra de ferramentas. */
  size?: "md" | "lg";
  className?: string;
}

const SIZE = {
  md: { text: "text-[clamp(34px,4.6vw,68px)]", script: "text-[clamp(52px,6.4vw,96px)]" },
  lg: { text: "text-[clamp(44px,7.2vw,112px)]", script: "text-[clamp(64px,9.5vw,150px)]" },
};

/** O título das páginas: grotesca pesada e serifa fina empilhadas, com uma palavra a pincel por cima. */
export function PageTitle({ heavy, thin, script, size = "lg", className }: PageTitleProps) {
  const s = SIZE[size];
  return (
    <div className={cn("relative w-fit", className)}>
      <h1 className="relative z-[1]">
        <span className="rise"><span className={cn("t-heavy block", s.text)}>{heavy}</span></span>
        <span className="rise" data-d="1"><span className={cn("t-thin block", s.text)}>{thin}</span></span>
      </h1>
      {script && (
        <span aria-hidden className={cn("t-script draw absolute -bottom-[0.28em] left-[46%] z-[2] whitespace-nowrap", s.script)} style={{ rotate: '-6deg' }}>
          {script}
        </span>
      )}
    </div>
  );
}
