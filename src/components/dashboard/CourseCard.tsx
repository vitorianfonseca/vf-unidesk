import { User, Calendar, Clock, MapPin, MoreVertical, Edit, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface CourseCardProps {
  name: string;
  code: string;
  professor?: string | null;
  room?: string | null;
  delay?: number;
  onEdit?: () => void;
  onDelete?: () => void;
}

export function CourseCard({ name, code, professor, room, delay = 0, onEdit, onDelete }: CourseCardProps) {
  const emptyText = "Por preencher";

  return (
    <Card
      className="group p-5 bg-card border-border/50 shadow-sm hover:shadow-xl hover:border-l-[3px] hover:border-l-primary hover:-translate-y-1.5 hover:bg-gradient-to-br hover:from-card hover:to-primary/[0.02] transition-all duration-300 ease-out cursor-pointer animate-fade-in"
      style={{ animationDelay: `${delay}ms`, animationFillMode: 'backwards' }}
    >
      <div className="flex items-start gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center flex-shrink-0">
          <span className="text-muted-foreground text-sm font-bold">{code.slice(0, 2)}</span>
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-foreground leading-snug line-clamp-2">
            {name}
          </h3>
        </div>
        {(onEdit || onDelete) && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild onClick={(e) => e.preventDefault()}>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {onEdit && (
                <DropdownMenuItem onClick={(e) => { e.preventDefault(); onEdit(); }}>
                  <Edit className="mr-2 h-4 w-4" />
                  Editar
                </DropdownMenuItem>
              )}
              {onEdit && onDelete && <DropdownMenuSeparator />}
              {onDelete && (
                <DropdownMenuItem onClick={(e) => { e.preventDefault(); onDelete(); }} className="text-destructive">
                  <Trash2 className="mr-2 h-4 w-4" />
                  Eliminar
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>

      <div className="space-y-2.5 text-sm">
        <div className="flex items-center gap-2.5 text-muted-foreground">
          <User className="h-4 w-4" strokeWidth={1.5} />
          <span className={!professor ? "italic opacity-60" : ""}>{professor || emptyText}</span>
        </div>
        <div className="flex items-center gap-2.5 text-muted-foreground">
          <Calendar className="h-4 w-4" strokeWidth={1.5} />
          <span className="italic opacity-60">{emptyText}</span>
        </div>
        <div className="flex items-center gap-2.5 text-muted-foreground">
          <Clock className="h-4 w-4" strokeWidth={1.5} />
          <span className="italic opacity-60">{emptyText}</span>
        </div>
        <div className="flex items-center gap-2.5 text-muted-foreground">
          <MapPin className="h-4 w-4" strokeWidth={1.5} />
          <span className={!room ? "italic opacity-60" : ""}>{room || emptyText}</span>
        </div>
      </div>
    </Card>
  );
}
