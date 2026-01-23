import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useLanguage } from '@/hooks/useLanguage';
import { useSubject } from '@/hooks/use-subjects';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  BookOpen, FileText, Video, Link2, Search, ExternalLink, Star, Plus, Trash2,
  FolderPlus, Folder, ChevronLeft, ChevronRight, Loader2, MoreVertical, Edit
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

interface LibraryFolder {
  id: string;
  name: string;
  parentId: string | null;
}

interface LibraryResource {
  id: string;
  title: string;
  type: 'book' | 'pdf' | 'video' | 'link';
  url?: string;
  description?: string;
  favorite: boolean;
  folderId: string | null;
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

export default function LibrarySubject() {
  const { id: subjectId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { language } = useLanguage();
  const { data: subject, isLoading } = useSubject(subjectId || '');

  // Current folder navigation
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);

  // Local state for folders and resources (will be replaced with database later)
  const [folders, setFolders] = useState<LibraryFolder[]>([]);
  const [resources, setResources] = useState<LibraryResource[]>([]);

  // Search
  const [searchQuery, setSearchQuery] = useState('');

  // Dialog states
  const [isResourceDialogOpen, setIsResourceDialogOpen] = useState(false);
  const [isFolderDialogOpen, setIsFolderDialogOpen] = useState(false);
  const [editingResource, setEditingResource] = useState<LibraryResource | null>(null);

  // Form states
  const [newFolderName, setNewFolderName] = useState('');
  const [resourceForm, setResourceForm] = useState({
    title: '',
    type: 'link' as LibraryResource['type'],
    url: '',
    description: '',
  });

  // Get current folder and breadcrumb path
  const currentFolder = folders.find(f => f.id === currentFolderId);
  const getBreadcrumbPath = (): LibraryFolder[] => {
    const path: LibraryFolder[] = [];
    let folderId = currentFolderId;
    while (folderId) {
      const folder = folders.find(f => f.id === folderId);
      if (folder) {
        path.unshift(folder);
        folderId = folder.parentId;
      } else {
        break;
      }
    }
    return path;
  };

  // Filter folders and resources in current folder
  const currentFolders = folders.filter(f => f.parentId === currentFolderId);
  const currentResources = resources.filter(r => {
    const inCurrentFolder = r.folderId === currentFolderId;
    const matchesSearch = !searchQuery ||
      r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.description?.toLowerCase().includes(searchQuery.toLowerCase());
    return inCurrentFolder && matchesSearch;
  });

  // Folder handlers
  const createFolder = () => {
    if (!newFolderName.trim()) return;
    const newFolder: LibraryFolder = {
      id: `folder-${Date.now()}`,
      name: newFolderName.trim(),
      parentId: currentFolderId,
    };
    setFolders([...folders, newFolder]);
    setNewFolderName('');
    setIsFolderDialogOpen(false);
    toast.success(language === 'pt' ? 'Pasta criada' : 'Folder created');
  };

  const deleteFolder = (folderId: string) => {
    // Delete folder and all resources inside
    setFolders(folders.filter(f => f.id !== folderId && f.parentId !== folderId));
    setResources(resources.filter(r => r.folderId !== folderId));
    toast.success(language === 'pt' ? 'Pasta eliminada' : 'Folder deleted');
  };

  // Resource handlers
  const openNewResourceDialog = () => {
    setEditingResource(null);
    setResourceForm({ title: '', type: 'link', url: '', description: '' });
    setIsResourceDialogOpen(true);
  };

  const openEditResourceDialog = (resource: LibraryResource) => {
    setEditingResource(resource);
    setResourceForm({
      title: resource.title,
      type: resource.type,
      url: resource.url || '',
      description: resource.description || '',
    });
    setIsResourceDialogOpen(true);
  };

  const saveResource = () => {
    if (!resourceForm.title.trim()) return;

    if (editingResource) {
      setResources(resources.map(r =>
        r.id === editingResource.id
          ? { ...r, ...resourceForm }
          : r
      ));
      toast.success(language === 'pt' ? 'Recurso atualizado' : 'Resource updated');
    } else {
      const newResource: LibraryResource = {
        id: `resource-${Date.now()}`,
        ...resourceForm,
        favorite: false,
        folderId: currentFolderId,
      };
      setResources([...resources, newResource]);
      toast.success(language === 'pt' ? 'Recurso adicionado' : 'Resource added');
    }

    setIsResourceDialogOpen(false);
    setEditingResource(null);
    setResourceForm({ title: '', type: 'link', url: '', description: '' });
  };

  const deleteResource = (resourceId: string) => {
    setResources(resources.filter(r => r.id !== resourceId));
    toast.success(language === 'pt' ? 'Recurso eliminado' : 'Resource deleted');
  };

  const toggleFavorite = (resourceId: string) => {
    setResources(resources.map(r =>
      r.id === resourceId ? { ...r, favorite: !r.favorite } : r
    ));
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </DashboardLayout>
    );
  }

  if (!subject) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center h-64 gap-4">
          <p className="text-muted-foreground">
            {language === 'pt' ? 'Cadeira não encontrada' : 'Subject not found'}
          </p>
          <Button variant="outline" onClick={() => navigate('/biblioteca')}>
            <ChevronLeft className="h-4 w-4 mr-2" />
            {language === 'pt' ? 'Voltar' : 'Back'}
          </Button>
        </div>
      </DashboardLayout>
    );
  }

  const breadcrumbPath = getBreadcrumbPath();

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/biblioteca')}>
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-semibold">{subject.name}</h1>
            <p className="text-sm text-muted-foreground">{subject.abbreviation}</p>
          </div>
        </div>

        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm">
          <button
            onClick={() => setCurrentFolderId(null)}
            className={cn(
              "hover:text-foreground transition-colors",
              currentFolderId === null ? "text-foreground font-medium" : "text-muted-foreground"
            )}
          >
            {language === 'pt' ? 'Raiz' : 'Root'}
          </button>
          {breadcrumbPath.map((folder) => (
            <div key={folder.id} className="flex items-center gap-2">
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
              <button
                onClick={() => setCurrentFolderId(folder.id)}
                className={cn(
                  "hover:text-foreground transition-colors",
                  currentFolderId === folder.id ? "text-foreground font-medium" : "text-muted-foreground"
                )}
              >
                {folder.name}
              </button>
            </div>
          ))}
        </div>

        {/* Actions bar */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span className="font-medium text-foreground">{currentFolders.length}</span>
            <span>{language === 'pt' ? 'pastas' : 'folders'}</span>
            <span>•</span>
            <span className="font-medium text-foreground">{currentResources.length}</span>
            <span>{language === 'pt' ? 'recursos' : 'resources'}</span>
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
            <Button variant="outline" onClick={() => setIsFolderDialogOpen(true)}>
              <FolderPlus className="h-4 w-4 mr-2" />
              {language === 'pt' ? 'Nova Pasta' : 'New Folder'}
            </Button>
            <Button onClick={openNewResourceDialog}>
              <Plus className="h-4 w-4 mr-2" />
              {language === 'pt' ? 'Adicionar Recurso' : 'Add Resource'}
            </Button>
          </div>
        </div>

        {/* Content */}
        {currentFolders.length === 0 && currentResources.length === 0 ? (
          <Card className="p-12 text-center">
            <Folder className="h-16 w-16 mx-auto text-muted-foreground/30 mb-4" />
            <h2 className="text-xl font-semibold mb-2">
              {language === 'pt' ? 'Esta pasta está vazia' : 'This folder is empty'}
            </h2>
            <p className="text-muted-foreground max-w-md mx-auto mb-6">
              {language === 'pt'
                ? 'Cria pastas para organizar os teus recursos ou adiciona recursos diretamente.'
                : 'Create folders to organize your resources or add resources directly.'
              }
            </p>
            <div className="flex items-center justify-center gap-2">
              <Button variant="outline" onClick={() => setIsFolderDialogOpen(true)}>
                <FolderPlus className="h-4 w-4 mr-2" />
                {language === 'pt' ? 'Nova Pasta' : 'New Folder'}
              </Button>
              <Button onClick={openNewResourceDialog}>
                <Plus className="h-4 w-4 mr-2" />
                {language === 'pt' ? 'Adicionar Recurso' : 'Add Resource'}
              </Button>
            </div>
          </Card>
        ) : (
          <div className="space-y-4">
            {/* Folders */}
            {currentFolders.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                {currentFolders.map((folder) => (
                  <Card
                    key={folder.id}
                    className="p-3 cursor-pointer hover:shadow-md transition-all group"
                    onClick={() => setCurrentFolderId(folder.id)}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center">
                        <Folder className="h-5 w-5 text-muted-foreground" />
                      </div>
                      <span className="font-medium flex-1 truncate">{folder.name}</span>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteFolder(folder.id);
                            }}
                            className="text-destructive"
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            {language === 'pt' ? 'Eliminar' : 'Delete'}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </Card>
                ))}
              </div>
            )}

            {/* Resources */}
            {currentResources.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {currentResources.map((resource) => {
                  const Icon = getIcon(resource.type);
                  return (
                    <Card key={resource.id} className="p-4 hover:shadow-md transition-all group">
                      <div className="flex items-start gap-3">
                        <div className="p-2 rounded-lg bg-secondary">
                          <Icon className="h-5 w-5 text-foreground" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold truncate">{resource.title}</h3>
                          <Badge variant="outline" className="mt-1 text-xs">
                            {resource.type === 'book' && (language === 'pt' ? 'Livro' : 'Book')}
                            {resource.type === 'pdf' && 'PDF'}
                            {resource.type === 'video' && (language === 'pt' ? 'Vídeo' : 'Video')}
                            {resource.type === 'link' && 'Link'}
                          </Badge>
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
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                              >
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => openEditResourceDialog(resource)}>
                                <Edit className="mr-2 h-4 w-4" />
                                {language === 'pt' ? 'Editar' : 'Edit'}
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                onClick={() => deleteResource(resource.id)}
                                className="text-destructive"
                              >
                                <Trash2 className="mr-2 h-4 w-4" />
                                {language === 'pt' ? 'Eliminar' : 'Delete'}
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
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
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* New Folder Dialog */}
      <Dialog open={isFolderDialogOpen} onOpenChange={setIsFolderDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{language === 'pt' ? 'Nova Pasta' : 'New Folder'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label>{language === 'pt' ? 'Nome da pasta' : 'Folder name'}</Label>
              <Input
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                placeholder={language === 'pt' ? 'Ex: Capítulo 1' : 'e.g., Chapter 1'}
                onKeyDown={(e) => e.key === 'Enter' && createFolder()}
              />
            </div>
            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setIsFolderDialogOpen(false)}>
                {language === 'pt' ? 'Cancelar' : 'Cancel'}
              </Button>
              <Button onClick={createFolder}>
                {language === 'pt' ? 'Criar' : 'Create'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Resource Dialog */}
      <Dialog open={isResourceDialogOpen} onOpenChange={setIsResourceDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingResource
                ? (language === 'pt' ? 'Editar Recurso' : 'Edit Resource')
                : (language === 'pt' ? 'Adicionar Recurso' : 'Add Resource')
              }
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label>{language === 'pt' ? 'Título' : 'Title'}</Label>
              <Input
                value={resourceForm.title}
                onChange={(e) => setResourceForm({ ...resourceForm, title: e.target.value })}
                placeholder={language === 'pt' ? 'Nome do recurso...' : 'Resource name...'}
              />
            </div>
            <div className="space-y-2">
              <Label>{language === 'pt' ? 'Tipo' : 'Type'}</Label>
              <Select
                value={resourceForm.type}
                onValueChange={(v) => setResourceForm({ ...resourceForm, type: v as LibraryResource['type'] })}
              >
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
              <Label>URL</Label>
              <Input
                value={resourceForm.url}
                onChange={(e) => setResourceForm({ ...resourceForm, url: e.target.value })}
                placeholder="https://..."
              />
            </div>
            <div className="space-y-2">
              <Label>{language === 'pt' ? 'Descrição' : 'Description'}</Label>
              <Textarea
                value={resourceForm.description}
                onChange={(e) => setResourceForm({ ...resourceForm, description: e.target.value })}
                placeholder={language === 'pt' ? 'Breve descrição do recurso...' : 'Brief description...'}
                rows={3}
              />
            </div>
            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setIsResourceDialogOpen(false)}>
                {language === 'pt' ? 'Cancelar' : 'Cancel'}
              </Button>
              <Button onClick={saveResource}>
                {language === 'pt' ? 'Guardar' : 'Save'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
