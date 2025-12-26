import { useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useLanguage } from '@/hooks/useLanguage';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { Folder, FileText, Plus, Search, Upload, ChevronRight, BookOpen, StickyNote } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Subject {
  id: string;
  name: string;
  abbreviation: string;
  color: string;
  folders: { name: string; fileCount: number }[];
  notesCount: number;
}

const subjects: Subject[] = [
  { id: '1', name: 'Análise Matemática I', abbreviation: 'AM1', color: 'bg-neutral-accent', folders: [{ name: 'Teóricas', fileCount: 12 }, { name: 'Práticas', fileCount: 8 }, { name: 'Resumos', fileCount: 3 }], notesCount: 5 },
  { id: '2', name: 'Programação I', abbreviation: 'P1', color: 'bg-neutral-accent', folders: [{ name: 'Código', fileCount: 15 }, { name: 'Projetos', fileCount: 4 }], notesCount: 8 },
  { id: '3', name: 'Álgebra Linear', abbreviation: 'AL', color: 'bg-neutral-accent', folders: [{ name: 'Slides', fileCount: 10 }, { name: 'Exercícios', fileCount: 6 }], notesCount: 3 },
  { id: '4', name: 'Física I', abbreviation: 'F1', color: 'bg-neutral-accent', folders: [{ name: 'Laboratório', fileCount: 8 }, { name: 'Teoria', fileCount: 12 }], notesCount: 4 },
  { id: '5', name: 'Introdução à Computação', abbreviation: 'IC', color: 'bg-neutral-accent', folders: [{ name: 'Apresentações', fileCount: 6 }], notesCount: 2 },
];

export default function Subjects() {
  const { language } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);

  const filteredSubjects = subjects.filter(s => 
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.abbreviation.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-foreground">
              {language === 'pt' ? 'Cadeiras' : 'Subjects'}
            </h1>
            <p className="text-muted-foreground">
              {language === 'pt' ? 'Organiza notas, ficheiros e apontamentos' : 'Organize notes, files and materials'}
            </p>
          </div>
          <div className="flex gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder={language === 'pt' ? 'Pesquisar...' : 'Search...'}
                className="pl-9 w-64"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredSubjects.map((subject) => (
            <Card
              key={subject.id}
              className="p-4 cursor-pointer hover:shadow-md hover:border-l-[3px] hover:border-l-primary transition-all hover:-translate-y-0.5"
              onClick={() => setSelectedSubject(subject)}
            >
              <div className="flex items-start gap-3">
                <div className="w-12 h-12 rounded-xl bg-secondary flex items-center justify-center text-muted-foreground font-bold">
                  {subject.abbreviation.slice(0, 2)}
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold">{subject.name}</h3>
                  <div className="flex items-center gap-3 mt-2 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Folder className="h-3.5 w-3.5" />
                      {subject.folders.length}
                    </span>
                    <span className="flex items-center gap-1">
                      <FileText className="h-3.5 w-3.5" />
                      {subject.folders.reduce((acc, f) => acc + f.fileCount, 0)}
                    </span>
                    <span className="flex items-center gap-1">
                      <StickyNote className="h-3.5 w-3.5" />
                      {subject.notesCount}
                    </span>
                  </div>
                </div>
                <ChevronRight className="h-5 w-5 text-muted-foreground" />
              </div>
              
              <div className="mt-4 flex flex-wrap gap-2">
                {subject.folders.map((folder) => (
                  <Badge key={folder.name} variant="secondary" className="text-xs">
                    {folder.name} ({folder.fileCount})
                  </Badge>
                ))}
              </div>
            </Card>
          ))}
        </div>

        <Card className="p-8 text-center border-dashed">
          <Upload className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
          <p className="text-muted-foreground mb-4">
            {language === 'pt' ? 'Arrasta ficheiros para fazer upload ou' : 'Drag files to upload or'}
          </p>
          <Button variant="outline">
            <Plus className="h-4 w-4 mr-2" />
            {language === 'pt' ? 'Adicionar Ficheiros' : 'Add Files'}
          </Button>
        </Card>
      </div>
    </DashboardLayout>
  );
}
