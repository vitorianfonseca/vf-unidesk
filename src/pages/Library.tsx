import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { LibraryHero } from '@/components/library/LibraryHero';
import { useLanguage } from '@/hooks/useLanguage';
import { useSubjects } from '@/hooks/use-subjects';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { BookOpen, Search, ChevronRight, Plus, FolderOpen, Loader2 } from 'lucide-react';

export default function Library() {
  const { language } = useLanguage();
  const navigate = useNavigate();
  const { subjects = [], isLoading } = useSubjects();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredSubjects = subjects.filter(s =>
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.abbreviation.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (isLoading) {
    return (
      <DashboardLayout>
        <LibraryHero />
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <LibraryHero />
      <div className="space-y-4 animate-fade-in">
        {/* Info bar with count and actions */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span className="font-medium text-foreground">{subjects.length}</span>
            <span>{language === 'pt' ? (subjects.length === 1 ? 'cadeira' : 'cadeiras') : (subjects.length === 1 ? 'subject' : 'subjects')}</span>
            {searchQuery && (
              <>
                <span>•</span>
                <span>{filteredSubjects.length} {language === 'pt' ? 'resultados' : 'results'}</span>
              </>
            )}
          </div>
          <div className="flex items-center gap-2">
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

        {filteredSubjects.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredSubjects.map((subject, index) => (
              <Card
                key={subject.id}
                className="p-4 cursor-pointer hover:shadow-xl hover:border-l-[3px] hover:border-l-primary transition-all duration-300 ease-out hover:-translate-y-1.5 hover:bg-gradient-to-br hover:from-card hover:to-primary/[0.02] group animate-fade-in"
                style={{ animationDelay: `${index * 50}ms`, animationFillMode: 'backwards' }}
                onClick={() => navigate(`/biblioteca/${subject.id}`)}
              >
                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center font-bold text-sm bg-secondary text-muted-foreground transition-all duration-300 group-hover:scale-110 group-hover:bg-primary/20 group-hover:text-foreground">
                    <FolderOpen className="h-5 w-5" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold">{subject.name}</h3>
                    <p className="text-xs text-muted-foreground mt-1">
                      {subject.abbreviation}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <ChevronRight className="h-5 w-5 text-muted-foreground" />
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : subjects.length === 0 ? (
          <Card className="p-12 text-center">
            <BookOpen className="h-16 w-16 mx-auto text-muted-foreground/30 mb-4" />
            <h2 className="text-xl font-semibold mb-2">
              {language === 'pt' ? 'Ainda não tens cadeiras' : 'No subjects yet'}
            </h2>
            <p className="text-muted-foreground max-w-md mx-auto mb-6">
              {language === 'pt'
                ? 'Cria cadeiras primeiro para poderes organizar os teus recursos de estudo.'
                : 'Create subjects first to organize your study resources.'
              }
            </p>
            <Button onClick={() => navigate('/cadeiras')}>
              <Plus className="h-4 w-4 mr-2" />
              {language === 'pt' ? 'Ir para Cadeiras' : 'Go to Subjects'}
            </Button>
          </Card>
        ) : (
          <Card className="p-12 text-center">
            <Search className="h-16 w-16 mx-auto text-muted-foreground/30 mb-4" />
            <p className="text-muted-foreground mb-2">
              {language === 'pt' ? 'Nenhuma cadeira encontrada' : 'No subjects found'}
            </p>
            <p className="text-sm text-muted-foreground/70">
              {language === 'pt' ? 'Tenta outro termo de pesquisa' : 'Try a different search term'}
            </p>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
