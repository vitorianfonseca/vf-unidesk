import { User, Calendar, Clock, MapPin } from "lucide-react";
import { Card } from "@/components/ui/card";

interface CourseCardProps {
  name: string;
  code: string;
  professor: string;
  days: string;
  time: string;
  location: string;
  delay?: number;
}

export function CourseCard({ name, code, professor, days, time, location, delay = 0 }: CourseCardProps) {
  return (
    <Card
      className="group p-5 bg-card border-border/50 shadow-sm hover:shadow-xl hover:border-l-[3px] hover:border-l-primary hover:-translate-y-1.5 hover:bg-gradient-to-br hover:from-card hover:to-primary/[0.02] transition-all duration-300 ease-out cursor-pointer animate-fade-in"
      style={{ animationDelay: `${delay}ms`, animationFillMode: 'backwards' }}
    >
      <div className="flex items-start gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center flex-shrink-0">
          <span className="text-muted-foreground text-sm font-bold">{code.slice(0, 2)}</span>
        </div>
        <h3 className="font-semibold text-foreground leading-snug flex-1">
          {name} <span className="text-muted-foreground font-normal">— {code}</span>
        </h3>
      </div>
      
      <div className="space-y-2.5 text-sm">
        <div className="flex items-center gap-2.5 text-muted-foreground">
          <User className="h-4 w-4" strokeWidth={1.5} />
          <span>{professor}</span>
        </div>
        <div className="flex items-center gap-2.5 text-muted-foreground">
          <Calendar className="h-4 w-4" strokeWidth={1.5} />
          <span>{days}</span>
        </div>
        <div className="flex items-center gap-2.5 text-muted-foreground">
          <Clock className="h-4 w-4" strokeWidth={1.5} />
          <span>{time}</span>
        </div>
        <div className="flex items-center gap-2.5 text-muted-foreground">
          <MapPin className="h-4 w-4" strokeWidth={1.5} />
          <span>{location}</span>
        </div>
      </div>
    </Card>
  );
}
