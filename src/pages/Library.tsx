import { useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { LibraryHero } from '@/components/library/LibraryHero';
import { useLanguage } from '@/hooks/useLanguage';
import { useSubjects } from '@/hooks/use-subjects';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { BookOpen, FileText, Video, Link2, Search, ExternalLink, Star, Plus, Trash2, FolderOpen, GraduationCap } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Resource {
  id: string;
  title: string;
  type: 'book' | 'pdf' | 'video' | 'link';
  subject: string;
  url?: string;
  description?: string;
  favorite: boolean;
}

const getIcon = (type: string) => {
  switch (type) {
    case 'book': return BookOpen;
    case 'pdf': return FileText;
    case 'video': return Video;
    case 'link': return Link2;
    default: return FileText;
  }
};

export default function Library() {
  const { language } = useLanguage();
  const { data: subjects = [], isLoading: subjectsLoading } = useSubjects();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(null);
  const [items, setItems] = useState<Resource[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newResource, setNewResource] = useState<Partial<Resource>>({
    title: '',
    type: 'link',
    subject: '',
    url: '',
    description: '',
    favorite: false
  });

  // Get the selected subject name for display
  const selectedSubject = subjects.find(s => s.id === selectedSubjectId);

  const toggleFavorite = (id: string) => {
    setItems(items.map(i => i.id === id ? { ...i, favorite: !i.favorite } : i));
  };

  const deleteResource = (id: string) => {
    setItems(items.filter(i => i.id !== id));
  };

  const addResource = () => {
    if (!newResource.title || !newResource.subject) return;
    
    const resource: Resource = {
      id: Date.now().toString(),
      title: newResource.title || '',
      type: (newResource.type as Resource['type']) || 'link',
      subject: newResource.subject || '',
      url: newResource.url,
      description: newResource.description,
      favorite: false
    };
    
    setItems([...items, resource]);
    setNewResource({ title: '', type: 'link', subject: '', url: '', description: '', favorite: false });
    setIsDialogOpen(false);
  };

  const filtered = items.filter(i => {
    const matchesSearch = !searchQuery ||
      i.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      i.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      i.description?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesSubject = !selectedSubjectId || i.subject === selectedSubject?.abbreviation;

    return matchesSearch && matchesSubject;
  });

  const ResourceCard = ({ resource }: { resource: Resource }) => {
    const Icon = getIcon(resource.type);
    return (
      <Card className="p-4 hover:shadow-md transition-all group">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-lg bg-secondary">
            <Icon className="h-5 w-5 text-foreground" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold truncate">{resource.title}</h3>
            <Badge variant="outline" className="mt-1">{resource.subject}</Badge>
            {resource.description && (
              <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{resource.description}</p>
            )}
          </div>
          <div className="flex flex-col gap-1">
            <Button 
              variant="ghost" 
              size="icon"
              className="h-8 w-8"
              onClick={() => toggleFavorite(resource.id)}
            >
              <Star className={cn("h-4 w-4", resource.favorite && "fill-warning text-warning")} />
            </Button>
            <Button 
              variant="ghost" 
              size="icon"
              className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive"
              onClick={() => deleteResource(resource.id)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
        {resource.url && (
          <Button variant="outline" size="sm" className="w-full mt-3" asChild>
            <a href={resource.url} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="h-3.5 w-3.5 mr-2" />
              {language === 'pt' ? 'Abrir' : 'Open'}
            </a>
          </Button>
        )}
      </Card>
    );
  };

  return (
    <DashboardLayout>
      <LibraryHero />
      <div className="flex gap-6 animate-fade-in">
        {/* Subjects Sidebar */}
        <div className="w-56 shrink-0">
          <Card className="p-4 sticky top-4">
            <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
              <GraduationCap className="h-4 w-4" />
              {language === 'pt' ? 'Cadeiras' : 'Subjects'}
            </h3>
            {subjectsLoading ? (
              <p className="text-sm text-muted-foreground">{language === 'pt' ? 'A carregar...' : 'Loading...'}</p>
            ) : subjects.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                {language === 'pt' ? 'Sem cadeiras criadas' : 'No subjects created'}
              </p>
            ) : (
              <div className="space-y-1">
                <button
                  onClick={() => setSelectedSubjectId(null)}
                  className={cn(
                    "w-full text-left px-3 py-2 rounded-md text-sm transition-colors",
                    !selectedSubjectId
                      ? "bg-primary text-primary-foreground"
                      : "hover:bg-secondary text-muted-foreground hover:text-foreground"
                  )}
                >
                  <FolderOpen className="h-4 w-4 inline mr-2" />
                  {language === 'pt' ? 'Todos' : 'All'}
                </button>
                {subjects.map((subject) => (
                  <button
                    key={subject.id}
                    onClick={() => setSelectedSubjectId(subject.id)}
                    className={cn(
                      "w-full text-left px-3 py-2 rounded-md text-sm transition-colors truncate",
                      selectedSubjectId === subject.id
                        ? "bg-primary text-primary-foreground"
                        : "hover:bg-secondary text-muted-foreground hover:text-foreground"
                    )}
                    title={subject.name}
                  >
                    <span className="font-medium">{subject.abbreviation}</span>
                    <span className="ml-1 opacity-70">- {subject.name}</span>
                  </button>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Main Content */}
        <div className="flex-1 space-y-4">
          {/* Info bar with count and actions */}
          <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span className="font-medium text-foreground">{items.length}</span>
            <span>{language === 'pt' ? (items.length === 1 ? 'recurso' : 'recursos') : (items.length === 1 ? 'resource' : 'resources')}</span>
            {searchQuery && (
              <>
                <span>•</span>
                <span>{filtered.length} {language === 'pt' ? 'resultados' : 'results'}</span>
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
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  {language === 'pt' ? 'Adicionar' : 'Add'}
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{language === 'pt' ? 'Adicionar Recurso' : 'Add Resource'}</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label>{language === 'pt' ? 'Título' : 'Title'}</Label>
                    <Input 
                      value={newResource.title}
                      onChange={(e) => setNewResource({ ...newResource, title: e.target.value })}
                      placeholder={language === 'pt' ? 'Nome do recurso...' : 'Resource name...'}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>{language === 'pt' ? 'Tipo' : 'Type'}</Label>
                      <Select value={newResource.type} onValueChange={(v) => setNewResource({ ...newResource, type: v as Resource['type'] })}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="book">{language === 'pt' ? 'Livro' : 'Book'}</SelectItem>
                          <SelectItem value="pdf">PDF</SelectItem>
                          <SelectItem value="video">{language === 'pt' ? 'Vídeo' : 'Video'}</SelectItem>
                          <SelectItem value="link">Link</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>{language === 'pt' ? 'Cadeira' : 'Subject'}</Label>
                      <Select
                        value={newResource.subject}
                        onValueChange={(v) => setNewResource({ ...newResource, subject: v })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder={language === 'pt' ? 'Selecionar cadeira...' : 'Select subject...'} />
                        </SelectTrigger>
                        <SelectContent>
                          {subjects.map((subject) => (
                            <SelectItem key={subject.id} value={subject.abbreviation}>
                              {subject.abbreviation} - {subject.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>URL</Label>
                    <Input 
                      value={newResource.url}
                      onChange={(e) => setNewResource({ ...newResource, url: e.target.value })}
                      placeholder="https://..."
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>{language === 'pt' ? 'Descrição' : 'Description'}</Label>
                    <Textarea 
                      value={newResource.description}
                      onChange={(e) => setNewResource({ ...newResource, description: e.target.value })}
                      placeholder={language === 'pt' ? 'Breve descrição do recurso...' : 'Brief description...'}
                      rows={3}
                    />
                  </div>
                  <Button onClick={addResource} className="w-full">
                    {language === 'pt' ? 'Adicionar Recurso' : 'Add Resource'}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <Tabs defaultValue="all">
          <TabsList>
            <TabsTrigger value="all">{language === 'pt' ? 'Todos' : 'All'}</TabsTrigger>
            <TabsTrigger value="favorites">{language === 'pt' ? 'Favoritos' : 'Favorites'}</TabsTrigger>
            <TabsTrigger value="books">{language === 'pt' ? 'Livros' : 'Books'}</TabsTrigger>
            <TabsTrigger value="videos">{language === 'pt' ? 'Vídeos' : 'Videos'}</TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="mt-4">
            {filtered.length === 0 ? (
              <Card className="p-12 text-center">
                <BookOpen className="h-16 w-16 mx-auto text-muted-foreground/50 mb-6" />
                <h2 className="text-xl font-semibold mb-2">
                  {language === 'pt' ? 'A tua biblioteca está vazia' : 'Your library is empty'}
                </h2>
                <p className="text-muted-foreground max-w-md mx-auto mb-6">
                  {language === 'pt' 
                    ? 'Adiciona livros, PDFs, vídeos e links úteis para os teus estudos.'
                    : 'Add books, PDFs, videos and useful links for your studies.'
                  }
                </p>
                <Button onClick={() => setIsDialogOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  {language === 'pt' ? 'Adicionar Recurso' : 'Add Resource'}
                </Button>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filtered.map((resource) => (
                  <ResourceCard key={resource.id} resource={resource} />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="favorites" className="mt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.filter(r => r.favorite).map((resource) => (
                <ResourceCard key={resource.id} resource={resource} />
              ))}
            </div>
          </TabsContent>

          <TabsContent value="books" className="mt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.filter(r => r.type === 'book').map((resource) => (
                <ResourceCard key={resource.id} resource={resource} />
              ))}
            </div>
          </TabsContent>

          <TabsContent value="videos" className="mt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.filter(r => r.type === 'video' || r.type === 'link').map((resource) => (
                <ResourceCard key={resource.id} resource={resource} />
              ))}
            </div>
          </TabsContent>
        </Tabs>
        </div>
      </div>
    </DashboardLayout>
  );
}
