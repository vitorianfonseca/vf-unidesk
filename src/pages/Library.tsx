import { useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useLanguage } from '@/hooks/useLanguage';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BookOpen, FileText, Video, Link2, Search, ExternalLink, Star, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Resource {
  id: string;
  title: string;
  type: 'book' | 'pdf' | 'video' | 'link';
  subject: string;
  url?: string;
  favorite: boolean;
}

const resources: Resource[] = [
  { id: '1', title: 'Cálculo Vol. 1 - James Stewart', type: 'book', subject: 'AM1', favorite: true },
  { id: '2', title: 'Introduction to Algorithms', type: 'book', subject: 'P1', favorite: true },
  { id: '3', title: 'Resumo Integrais', type: 'pdf', subject: 'AM1', favorite: false },
  { id: '4', title: 'Python Crash Course', type: 'video', subject: 'P1', url: 'https://youtube.com', favorite: false },
  { id: '5', title: 'Khan Academy - Linear Algebra', type: 'link', subject: 'AL', url: 'https://khanacademy.org', favorite: true },
  { id: '6', title: 'Física Universitária - Sears', type: 'book', subject: 'F1', favorite: false },
];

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
  const [searchQuery, setSearchQuery] = useState('');
  const [items, setItems] = useState(resources);

  const toggleFavorite = (id: string) => {
    setItems(items.map(i => i.id === id ? { ...i, favorite: !i.favorite } : i));
  };

  const filtered = items.filter(i => 
    i.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    i.subject.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-foreground">
              {language === 'pt' ? 'Biblioteca' : 'Library'}
            </h1>
            <p className="text-muted-foreground">
              {language === 'pt' ? 'Recursos e materiais de estudo' : 'Study resources and materials'}
            </p>
          </div>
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

        <Tabs defaultValue="all">
          <TabsList>
            <TabsTrigger value="all">{language === 'pt' ? 'Todos' : 'All'}</TabsTrigger>
            <TabsTrigger value="favorites">{language === 'pt' ? 'Favoritos' : 'Favorites'}</TabsTrigger>
            <TabsTrigger value="books">{language === 'pt' ? 'Livros' : 'Books'}</TabsTrigger>
            <TabsTrigger value="videos">{language === 'pt' ? 'Vídeos' : 'Videos'}</TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="mt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map((resource) => {
                const Icon = getIcon(resource.type);
                return (
                  <Card key={resource.id} className="p-4 hover:shadow-md transition-all">
                    <div className="flex items-start gap-3">
                      <div className="p-2 rounded-lg bg-primary/10">
                        <Icon className="h-5 w-5 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold truncate">{resource.title}</h3>
                        <Badge variant="outline" className="mt-1">{resource.subject}</Badge>
                      </div>
                      <Button 
                        variant="ghost" 
                        size="icon"
                        onClick={() => toggleFavorite(resource.id)}
                      >
                        <Star className={cn("h-4 w-4", resource.favorite && "fill-warning text-warning")} />
                      </Button>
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
              })}
            </div>
          </TabsContent>

          <TabsContent value="favorites" className="mt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.filter(r => r.favorite).map((resource) => {
                const Icon = getIcon(resource.type);
                return (
                  <Card key={resource.id} className="p-4">
                    <div className="flex items-start gap-3">
                      <div className="p-2 rounded-lg bg-primary/10">
                        <Icon className="h-5 w-5 text-primary" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold">{resource.title}</h3>
                        <Badge variant="outline" className="mt-1">{resource.subject}</Badge>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          </TabsContent>

          <TabsContent value="books" className="mt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.filter(r => r.type === 'book').map((resource) => (
                <Card key={resource.id} className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <BookOpen className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold">{resource.title}</h3>
                      <Badge variant="outline" className="mt-1">{resource.subject}</Badge>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="videos" className="mt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.filter(r => r.type === 'video').map((resource) => (
                <Card key={resource.id} className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <Video className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold">{resource.title}</h3>
                      <Badge variant="outline" className="mt-1">{resource.subject}</Badge>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
