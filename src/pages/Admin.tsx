import { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useRole } from '@/hooks/useRole';
import { useLanguage } from '@/hooks/useLanguage';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Users,
  Database,
  BarChart3,
  Shield,
  Trash2,
  UserX,
  UserCheck,
  RefreshCw,
  TrendingUp,
  Activity,
  Bug,
  ChevronDown,
  ImageIcon,
} from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { toast } from 'sonner';
import { logger } from '@/lib/logger';

interface UserProfile {
  id: string;
  user_id: string;
  first_name: string | null;
  last_name: string | null;
  email?: string;
  university: string | null;
  course: string | null;
  created_at: string | null;
  role?: 'admin' | 'user';
}

type BugReportType = 'bug' | 'ui' | 'suggestion' | 'other';
type BugReportStatus = 'open' | 'in_progress' | 'resolved' | 'not_planned' | 'considering';

interface BugReport {
  id: string;
  user_id: string | null;
  type: BugReportType;
  description: string;
  page: string | null;
  status: BugReportStatus;
  image_url: string | null;
  image_urls: string[] | null;
  created_at: string | null;
}

// `bug_reports.type`/`status` are plain text columns in the database (no
// Postgres enum), so DB reads are validated against the known app-level
// values instead of blindly trusting the DB shape.
const BUG_REPORT_TYPES: readonly BugReportType[] = ['bug', 'ui', 'suggestion', 'other'];
const BUG_REPORT_STATUSES: readonly BugReportStatus[] = ['open', 'in_progress', 'resolved', 'not_planned', 'considering'];

function isBugReportType(value: string): value is BugReportType {
  return (BUG_REPORT_TYPES as readonly string[]).includes(value);
}

function isBugReportStatus(value: string): value is BugReportStatus {
  return (BUG_REPORT_STATUSES as readonly string[]).includes(value);
}

export default function Admin() {
  const { user } = useAuth();
  const { isAdmin, loading: roleLoading } = useRole();
  const { t, language } = useLanguage();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [bugReports, setBugReports] = useState<BugReport[]>([]);
  const [bugsLoading, setBugsLoading] = useState(false);
  const [previewImageUrl, setPreviewImageUrl] = useState<string | null>(null);
  const [showArchived, setShowArchived] = useState(false);
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeToday: 0,
    newThisWeek: 0,
    admins: 0
  });

  const fetchUsers = async () => {
    setLoading(true);
    try {
      // Fetch profiles
      const { data: profiles, error } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Fetch roles
      const { data: roles } = await supabase
        .from('user_roles')
        .select('user_id, role');

      const usersWithRoles = profiles?.map(profile => ({
        ...profile,
        role: roles?.find(r => r.user_id === profile.user_id)?.role || 'user'
      })) || [];

      setUsers(usersWithRoles);

      // Calculate stats
      const now = new Date();
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      
      setStats({
        totalUsers: usersWithRoles.length,
        activeToday: usersWithRoles.filter(u => {
          if (!u.created_at) return false;
          const updated = new Date(u.created_at);
          return updated.toDateString() === now.toDateString();
        }).length,
        newThisWeek: usersWithRoles.filter(u => !!u.created_at && new Date(u.created_at) > weekAgo).length,
        admins: usersWithRoles.filter(u => u.role === 'admin').length
      });
    } catch (error) {
      if (import.meta.env.DEV) {
        logger.error('Error fetching users', error);
      }
      toast.error(language === 'pt' ? 'Erro ao carregar utilizadores' : 'Error loading users');
    } finally {
      setLoading(false);
    }
  };

  const fetchBugReports = async () => {
    setBugsLoading(true);
    try {
      const { data, error } = await supabase
        .from('bug_reports')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      setBugReports((data || []).map(r => ({
        ...r,
        type: isBugReportType(r.type) ? r.type : 'other',
        status: isBugReportStatus(r.status) ? r.status : 'open',
      })));
    } catch (error) {
      if (import.meta.env.DEV) logger.error('Error fetching bug reports', error);
    } finally {
      setBugsLoading(false);
    }
  };

  const handleUpdateBugStatus = async (id: string, status: BugReport['status']) => {
    try {
      const { error } = await supabase
        .from('bug_reports')
        .update({ status })
        .eq('id', id);
      if (error) throw error;

      setBugReports(prev => prev.map(r => r.id === id ? { ...r, status } : r));

      // Notify the report author
      const notifyStatuses = ['resolved', 'in_progress', 'not_planned', 'considering'] as const;
      if (notifyStatuses.includes(status as typeof notifyStatuses[number])) {
        const report = bugReports.find(r => r.id === id);
        if (report?.user_id) {
          const notifMap: Record<string, { type: string; title: string; message: string }> = {
            resolved: {
              type: 'ticket_resolved',
              title: 'Report resolvido',
              message: 'O teu report foi marcado como resolvido. Obrigado pelo feedback!',
            },
            in_progress: {
              type: 'ticket_in_progress',
              title: 'Report em análise',
              message: 'O teu report está a ser analisado pela equipa.',
            },
            not_planned: {
              type: 'ticket_not_planned',
              title: 'Não planeado por agora',
              message: 'Obrigado pela sugestão! Não está nos planos imediatos, mas o teu feedback é sempre bem-vindo.',
            },
            considering: {
              type: 'ticket_considering',
              title: 'Em consideração',
              message: 'O teu report está em consideração. Podemos vir a implementar no futuro!',
            },
          };
          const notif = notifMap[status];
          if (notif) {
            try {
              await supabase.from('notifications').insert({
                user_id: report.user_id,
                ...notif,
                data: { ticket_id: id, ticket_type: report.type },
              });
            } catch (notifErr) {
              if (import.meta.env.DEV) logger.error('Error creating notification', notifErr);
            }
          }
        }
      }
    } catch (error) {
      if (import.meta.env.DEV) logger.error('Error updating bug status', error);
      toast.error(language === 'pt' ? 'Erro ao atualizar estado' : 'Error updating status');
    }
  };

  useEffect(() => {
    if (isAdmin) {
      fetchUsers();
      fetchBugReports();
    }
  }, [isAdmin]);

  const handleToggleRole = async (userId: string, currentRole: 'admin' | 'user') => {
    const newRole = currentRole === 'admin' ? 'user' : 'admin';
    
    try {
      const { error } = await supabase
        .from('user_roles')
        .update({ role: newRole })
        .eq('user_id', userId);

      if (error) throw error;

      toast.success(
        language === 'pt' 
          ? `Role alterado para ${newRole}` 
          : `Role changed to ${newRole}`
      );
      fetchUsers();
    } catch (error) {
      if (import.meta.env.DEV) {
        logger.error('Error updating role', error);
      }
      toast.error(language === 'pt' ? 'Erro ao alterar role' : 'Error changing role');
    }
  };

  const handleDeleteUser = async (userId: string) => {
    try {
      // Delete profile (cascade will handle user_roles)
      const { error } = await supabase
        .from('profiles')
        .delete()
        .eq('user_id', userId);

      if (error) throw error;

      toast.success(
        language === 'pt' 
          ? 'Utilizador eliminado com sucesso' 
          : 'User deleted successfully'
      );
      fetchUsers();
    } catch (error) {
      if (import.meta.env.DEV) {
        logger.error('Error deleting user', error);
      }
      toast.error(language === 'pt' ? 'Erro ao eliminar utilizador' : 'Error deleting user');
    }
  };

  if (roleLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-pulse text-muted-foreground">{t('common.loading')}</div>
        </div>
      </DashboardLayout>
    );
  }

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-semibold text-foreground">
              {language === 'pt' ? 'Painel de Administração' : 'Admin Panel'}
            </h1>
            <p className="text-muted-foreground text-sm">
              {language === 'pt' ? 'Gere utilizadores e visualiza dados' : 'Manage users and view data'}
            </p>
          </div>
          <Badge variant="outline" className="gap-1.5 shrink-0">
            <Shield className="h-3.5 w-3.5" />
            Admin
          </Badge>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">{language === 'pt' ? 'Utilizadores' : 'Users'}</span>
              <Users className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="text-2xl font-bold text-foreground mt-2">{stats.totalUsers}</div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">{language === 'pt' ? 'Novos' : 'New'}</span>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="text-2xl font-bold text-foreground mt-2">{stats.newThisWeek}</div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">{language === 'pt' ? 'Ativos' : 'Active'}</span>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="text-2xl font-bold text-foreground mt-2">{stats.activeToday}</div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Admins</span>
              <Shield className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="text-2xl font-bold text-foreground mt-2">{stats.admins}</div>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="users" className="space-y-4">
          <TabsList className="flex w-full sm:w-auto">
            <TabsTrigger value="users" className="gap-1.5 flex-1 sm:flex-none">
              <Users className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline">{language === 'pt' ? 'Utilizadores' : 'Users'}</span>
            </TabsTrigger>
            <TabsTrigger value="bugs" className="gap-1.5 flex-1 sm:flex-none">
              <Bug className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline">Bug Reports</span>
              {bugReports.filter(r => r.status === 'open').length > 0 && (
                <span className="bg-destructive text-destructive-foreground text-[10px] font-bold px-1.5 py-0.5 rounded-full leading-none">
                  {bugReports.filter(r => r.status === 'open').length}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger value="data" className="gap-1.5 flex-1 sm:flex-none">
              <Database className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline">{language === 'pt' ? 'Dados' : 'Data'}</span>
            </TabsTrigger>
            <TabsTrigger value="analytics" className="gap-1.5 flex-1 sm:flex-none">
              <BarChart3 className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline">Analytics</span>
            </TabsTrigger>
          </TabsList>

          {/* Users Tab */}
          <TabsContent value="users">
            <Card>
              <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="space-y-1">
                  <CardTitle>{language === 'pt' ? 'Gestão de Utilizadores' : 'User Management'}</CardTitle>
                  <CardDescription>
                    {language === 'pt' ? 'Ver e gerir todos os utilizadores registados' : 'View and manage all registered users'}
                  </CardDescription>
                </div>
                <Button variant="outline" size="sm" onClick={fetchUsers} disabled={loading} className="self-start sm:self-auto">
                  <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                  {language === 'pt' ? 'Atualizar' : 'Refresh'}
                </Button>
              </CardHeader>
              <CardContent>
                <div className="rounded-lg border overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>{language === 'pt' ? 'Nome' : 'Name'}</TableHead>
                        <TableHead>{language === 'pt' ? 'Universidade' : 'University'}</TableHead>
                        <TableHead>{language === 'pt' ? 'Curso' : 'Course'}</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead>{language === 'pt' ? 'Registado' : 'Registered'}</TableHead>
                        <TableHead className="text-right">{language === 'pt' ? 'Ações' : 'Actions'}</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {users.map((userItem) => (
                        <TableRow key={userItem.id}>
                          <TableCell className="font-medium">
                            {userItem.first_name || userItem.last_name 
                              ? `${userItem.first_name || ''} ${userItem.last_name || ''}`.trim()
                              : <span className="text-muted-foreground italic">-</span>
                            }
                          </TableCell>
                          <TableCell>{userItem.university || '-'}</TableCell>
                          <TableCell>{userItem.course || '-'}</TableCell>
                          <TableCell>
                            <Badge variant={userItem.role === 'admin' ? 'default' : 'secondary'}>
                              {userItem.role}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {userItem.created_at
                              ? new Date(userItem.created_at).toLocaleDateString(language === 'pt' ? 'pt-PT' : 'en-US')
                              : '-'}
                          </TableCell>
                          <TableCell className="text-right">
                            {/* Hide actions for current user */}
                            {userItem.user_id !== user?.id ? (
                              <div className="flex justify-end gap-2">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleToggleRole(userItem.user_id, userItem.role || 'user')}
                                  title={userItem.role === 'admin' ? 'Remove admin' : 'Make admin'}
                                >
                                  {userItem.role === 'admin' ? (
                                    <UserX className="h-4 w-4" />
                                  ) : (
                                    <UserCheck className="h-4 w-4" />
                                  )}
                                </Button>
                                <AlertDialog>
                                  <AlertDialogTrigger asChild>
                                    <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive">
                                      <Trash2 className="h-4 w-4" />
                                    </Button>
                                  </AlertDialogTrigger>
                                  <AlertDialogContent>
                                    <AlertDialogHeader>
                                      <AlertDialogTitle>
                                        {language === 'pt' ? 'Eliminar utilizador?' : 'Delete user?'}
                                      </AlertDialogTitle>
                                      <AlertDialogDescription>
                                        {language === 'pt' 
                                          ? 'Esta ação não pode ser revertida. O perfil do utilizador será eliminado permanentemente.'
                                          : 'This action cannot be undone. The user profile will be permanently deleted.'
                                        }
                                      </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                      <AlertDialogCancel>{language === 'pt' ? 'Cancelar' : 'Cancel'}</AlertDialogCancel>
                                      <AlertDialogAction
                                        onClick={() => handleDeleteUser(userItem.user_id)}
                                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                      >
                                        {language === 'pt' ? 'Eliminar' : 'Delete'}
                                      </AlertDialogAction>
                                    </AlertDialogFooter>
                                  </AlertDialogContent>
                                </AlertDialog>
                              </div>
                            ) : (
                              <span className="text-xs text-muted-foreground italic">
                                {language === 'pt' ? 'Tu' : 'You'}
                              </span>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Bug Reports Tab */}
          <TabsContent value="bugs">
            <Card>
              <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="space-y-1">
                  <CardTitle className="flex items-center gap-2">
                    <Bug className="h-4 w-4" />
                    Bug Reports
                  </CardTitle>
                  <CardDescription>
                    {language === 'pt' ? 'Reports enviados pelos utilizadores durante o beta' : 'Reports submitted by users during beta'}
                  </CardDescription>
                </div>
                <Button variant="outline" size="sm" onClick={fetchBugReports} disabled={bugsLoading} className="self-start sm:self-auto">
                  <RefreshCw className={`h-4 w-4 mr-2 ${bugsLoading ? 'animate-spin' : ''}`} />
                  {language === 'pt' ? 'Atualizar' : 'Refresh'}
                </Button>
              </CardHeader>
              <CardContent>
                {(() => {
                  const ARCHIVED_STATUSES = ['resolved', 'not_planned'];
                  const activeReports = bugReports.filter(r => !ARCHIVED_STATUSES.includes(r.status));
                  const archivedReports = bugReports.filter(r => ARCHIVED_STATUSES.includes(r.status));

                  const typeLabels: Record<string, string> = {
                    bug: 'Bug', ui: 'UI', suggestion: 'Sugestão', other: 'Outro'
                  };

                  const renderStatusBadge = (status: string) => {
                    if (status === 'in_progress') {
                      return (
                        <span className="inline-flex items-center text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-500 text-white">
                          Em curso
                        </span>
                      );
                    }
                    const cfg: Record<string, { label: string; cls: string }> = {
                      open: { label: 'Aberto', cls: 'bg-primary/10 text-primary border border-primary/30' },
                      considering: { label: 'Em consideração', cls: 'bg-violet-50 dark:bg-violet-900/20 text-violet-600 border border-violet-400/30' },
                      resolved: { label: 'Resolvido', cls: 'bg-muted/50 text-muted-foreground border border-muted-foreground/20' },
                      not_planned: { label: 'Não planeado', cls: 'bg-slate-50 dark:bg-slate-900/20 text-slate-500 border border-slate-300' },
                    };
                    const c = cfg[status] ?? { label: status, cls: 'bg-muted text-muted-foreground' };
                    return <span className={`inline-flex items-center text-[11px] font-medium px-2 py-0.5 rounded-full ${c.cls}`}>{c.label}</span>;
                  };

                  const renderReport = (report: BugReport) => {
                    const author = users.find(u => u.user_id === report.user_id);
                    const authorName = author
                      ? `${author.first_name || ''} ${author.last_name || ''}`.trim() || 'Utilizador'
                      : 'Desconhecido';
                    const imgs = (report.image_urls && report.image_urls.length > 0)
                      ? report.image_urls
                      : report.image_url ? [report.image_url] : [];
                    return (
                      <div key={report.id} className="p-4 space-y-2">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-2 flex-wrap">
                            <Badge variant="outline" className="text-[11px]">{typeLabels[report.type]}</Badge>
                            {renderStatusBadge(report.status)}
                            <span className="text-xs text-muted-foreground">{authorName}</span>
                            {report.page && (
                              <code className="text-[11px] bg-muted px-1.5 py-0.5 rounded text-muted-foreground">
                                {report.page}
                              </code>
                            )}
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <select
                              value={report.status}
                              onChange={(e) => handleUpdateBugStatus(report.id, e.target.value as BugReport['status'])}
                              className="text-[12px] bg-background border border-border rounded-md px-2 py-1 cursor-pointer focus:outline-none focus:ring-1 focus:ring-ring"
                            >
                              <option value="open">Aberto</option>
                              <option value="in_progress">Em curso</option>
                              <option value="resolved">Resolvido</option>
                              <option value="not_planned">Não planeado</option>
                              <option value="considering">Em consideração</option>
                            </select>
                            <ChevronDown className="h-3 w-3 text-muted-foreground -ml-5 pointer-events-none" />
                          </div>
                        </div>
                        <p className="text-sm text-foreground/80 leading-relaxed">{report.description}</p>
                        {imgs.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {imgs.map((url, i) => (
                              <button
                                key={i}
                                onClick={() => setPreviewImageUrl(url)}
                                className="flex items-center gap-1.5 text-xs text-primary hover:underline"
                              >
                                <ImageIcon className="h-3.5 w-3.5" />
                                {imgs.length > 1 ? `Ver imagem ${i + 1}` : 'Ver imagem'}
                              </button>
                            ))}
                          </div>
                        )}
                        <p className="text-[11px] text-muted-foreground">
                          {report.created_at
                            ? new Date(report.created_at).toLocaleString(language === 'pt' ? 'pt-PT' : 'en-US')
                            : '-'}
                        </p>
                      </div>
                    );
                  };

                  if (bugReports.length === 0) {
                    return (
                      <div className="text-center py-12 text-muted-foreground">
                        <Bug className="h-8 w-8 mx-auto mb-3 opacity-30" />
                        <p className="text-sm">{language === 'pt' ? 'Nenhum report ainda.' : 'No reports yet.'}</p>
                      </div>
                    );
                  }

                  return (
                    <div className="space-y-4">
                      {/* Active reports */}
                      {activeReports.length > 0 ? (
                        <div className="rounded-lg border divide-y">
                          {activeReports.map(renderReport)}
                        </div>
                      ) : (
                        <div className="text-center py-8 text-muted-foreground">
                          <p className="text-sm">Sem reports ativos.</p>
                        </div>
                      )}

                      {/* Archived toggle */}
                      {archivedReports.length > 0 && (
                        <div>
                          <button
                            onClick={() => setShowArchived(v => !v)}
                            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
                          >
                            <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${showArchived ? 'rotate-180' : ''}`} />
                            {language === 'pt'
                              ? `Arquivados (${archivedReports.length})`
                              : `Archived (${archivedReports.length})`}
                          </button>
                          {showArchived && (
                            <div className="rounded-lg border divide-y mt-3 opacity-70">
                              {archivedReports.map(renderReport)}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })()}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Data Tab */}
          <TabsContent value="data">
            <Card>
              <CardHeader>
                <CardTitle>{language === 'pt' ? 'Visualizador de Dados' : 'Data Viewer'}</CardTitle>
                <CardDescription>
                  {language === 'pt' ? 'Visualiza os dados da base de dados' : 'View database data'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-4 rounded-lg border bg-muted/50">
                    <h4 className="font-medium mb-2">profiles</h4>
                    <p className="text-sm text-muted-foreground mb-2">
                      {language === 'pt' ? 'Tabela de perfis de utilizadores' : 'User profiles table'}
                    </p>
                    <Badge variant="outline">{users.length} {language === 'pt' ? 'registos' : 'records'}</Badge>
                  </div>
                  <div className="p-4 rounded-lg border bg-muted/50">
                    <h4 className="font-medium mb-2">user_roles</h4>
                    <p className="text-sm text-muted-foreground mb-2">
                      {language === 'pt' ? 'Tabela de roles de utilizadores' : 'User roles table'}
                    </p>
                    <Badge variant="outline">{users.length} {language === 'pt' ? 'registos' : 'records'}</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics">
            <Card>
              <CardHeader>
                <CardTitle>Analytics</CardTitle>
                <CardDescription>
                  {language === 'pt' ? 'Estatísticas e métricas da aplicação' : 'Application statistics and metrics'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-lg border">
                    <h4 className="text-sm font-medium text-muted-foreground mb-1">
                      {language === 'pt' ? 'Taxa de Conclusão de Onboarding' : 'Onboarding Completion Rate'}
                    </h4>
                    <p className="text-2xl font-bold">
                      {users.length > 0 
                        ? Math.round((users.filter(u => u.course).length / users.length) * 100)
                        : 0
                      }%
                    </p>
                  </div>
                  <div className="p-4 rounded-lg border">
                    <h4 className="text-sm font-medium text-muted-foreground mb-1">
                      {language === 'pt' ? 'Universidades Representadas' : 'Universities Represented'}
                    </h4>
                    <p className="text-2xl font-bold">
                      {new Set(users.map(u => u.university).filter(Boolean)).size}
                    </p>
                  </div>
                  <div className="p-4 rounded-lg border">
                    <h4 className="text-sm font-medium text-muted-foreground mb-1">
                      {language === 'pt' ? 'Cursos Únicos' : 'Unique Courses'}
                    </h4>
                    <p className="text-2xl font-bold">
                      {new Set(users.map(u => u.course).filter(Boolean)).size}
                    </p>
                  </div>
                  <div className="p-4 rounded-lg border">
                    <h4 className="text-sm font-medium text-muted-foreground mb-1">
                      {language === 'pt' ? 'Utilizadores com Avatar' : 'Users with Avatar'}
                    </h4>
                    <p className="text-2xl font-bold">
                      {users.filter(u => u.course).length}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Image lightbox */}
      <Dialog open={!!previewImageUrl} onOpenChange={(open) => { if (!open) setPreviewImageUrl(null); }}>
        <DialogContent className="max-w-3xl p-2">
          {previewImageUrl && (
            <img
              src={previewImageUrl}
              alt="Anexo do report"
              className="w-full rounded-lg object-contain max-h-[80vh]"
            />
          )}
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
