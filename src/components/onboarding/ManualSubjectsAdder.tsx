import { useState } from 'react';
import { Trash2, Plus, BookOpen, Loader2, Check } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export interface ManualSubject {
  name: string;
  abbreviation: string;
  code: string;
  id?: string;
}

interface ManualSubjectsAdderProps {
  subjects: ManualSubject[];
  onSubjectsChange: (subjects: ManualSubject[]) => void;
  loading?: boolean;
  savingId?: string | null;
}

// Gera abreviação automaticamente a partir do nome
function generateAbbreviation(name: string): string {
  const words = name.trim().split(/\s+/).filter(w => w.length > 2);
  if (words.length > 1) {
    return words.map(w => w[0]).join('').toUpperCase().slice(0, 4);
  }
  return name.trim().substring(0, 4).toUpperCase();
}

export function ManualSubjectsAdder({
  subjects,
  onSubjectsChange,
  loading,
  savingId
}: ManualSubjectsAdderProps) {
  const [name, setName] = useState('');
  const [isAdding, setIsAdding] = useState(subjects.length === 0);

  const handleAdd = () => {
    if (!name.trim()) return;

    const subject: ManualSubject = {
      name: name.trim(),
      abbreviation: generateAbbreviation(name),
      code: `UC${String(subjects.length + 1).padStart(4, '0')}`,
    };

    onSubjectsChange([...subjects, subject]);
    setName('');
    setIsAdding(false);
  };

  const handleRemove = (idx: number) => {
    onSubjectsChange(subjects.filter((_, i) => i !== idx));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && name.trim()) {
      e.preventDefault();
      handleAdd();
    }
  };

  return (
    <Card className="p-4 border-dashed">
      <div className="flex items-center gap-2 mb-4">
        <BookOpen className="h-4 w-4 text-muted-foreground" />
        <span className="text-sm font-medium">Cadeiras Manuais</span>
        <Badge variant="secondary" className="ml-auto">
          {subjects.length} {subjects.length === 1 ? 'cadeira' : 'cadeiras'}
        </Badge>
      </div>

      {/* Lista de cadeiras adicionadas */}
      {subjects.length > 0 && (
        <div className="space-y-2 mb-4">
          {subjects.map((s, idx) => (
            <div
              key={idx}
              className={cn(
                "flex items-center justify-between px-3 py-2 rounded-lg border bg-card transition-all",
                savingId === s.code && "border-primary/50 bg-primary/5"
              )}
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-md bg-primary/20 flex items-center justify-center">
                  <span className="text-xs font-bold text-foreground">
                    {s.abbreviation.slice(0, 2)}
                  </span>
                </div>
                <div>
                  <p className="text-sm font-medium">{s.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {s.abbreviation}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {savingId === s.code ? (
                  <Loader2 className="h-4 w-4 animate-spin text-primary" />
                ) : s.id ? (
                  <Check className="h-4 w-4 text-green-500" />
                ) : (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => handleRemove(idx)}
                    disabled={loading}
                  >
                    <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Formulário para adicionar nova cadeira */}
      {isAdding ? (
        <div className="space-y-3 p-3 rounded-lg border border-dashed bg-muted/30">
          <div>
            <Label className="text-xs">Nome da Cadeira</Label>
            <Input
              value={name}
              onChange={e => setName(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ex: Álgebra Linear"
              className="mt-1"
              autoFocus
            />
            {name.trim() && (
              <p className="text-xs text-muted-foreground mt-1.5">
                Abreviação: <span className="font-medium">{generateAbbreviation(name)}</span>
              </p>
            )}
          </div>
          <div className="flex gap-2 justify-end pt-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setIsAdding(false);
                setName('');
              }}
            >
              Cancelar
            </Button>
            <Button
              size="sm"
              onClick={handleAdd}
              disabled={!name.trim()}
            >
              <Plus className="h-3 w-3 mr-1" />
              Adicionar
            </Button>
          </div>
        </div>
      ) : (
        <Button
          variant="outline"
          className="w-full border-dashed"
          onClick={() => setIsAdding(true)}
          disabled={loading}
        >
          <Plus className="h-4 w-4 mr-2" />
          Adicionar Cadeira
        </Button>
      )}

      {subjects.length === 0 && !isAdding && (
        <p className="text-xs text-muted-foreground text-center mt-3">
          Adiciona as cadeiras que vais frequentar este semestre
        </p>
      )}
    </Card>
  );
}
