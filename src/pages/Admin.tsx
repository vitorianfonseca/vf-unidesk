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
  Activity
} from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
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
  created_at: string;
  role?: 'admin' | 'user';
}

export default function Admin() {
  const { user } = useAuth();
  const { isAdmin, loading: roleLoading } = useRole();
  const { t, language } = useLanguage();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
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
          const updated = new Date(u.created_at);
          return updated.toDateString() === now.toDateString();
        }).length,
        newThisWeek: usersWithRoles.filter(u => new Date(u.created_at) > weekAgo).length,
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

  useEffect(() => {
    if (isAdmin) {
      fetchUsers();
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
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-foreground">
              {language === 'pt' ? 'Painel de Administração' : 'Admin Panel'}
            </h1>
            <p className="text-muted-foreground">
              {language === 'pt' ? 'Gere utilizadores e visualiza dados' : 'Manage users and view data'}
            </p>
          </div>
          <Badge variant="outline" className="gap-1.5">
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
          <TabsList>
            <TabsTrigger value="users" className="gap-2">
              <Users className="h-4 w-4" />
              {language === 'pt' ? 'Utilizadores' : 'Users'}
            </TabsTrigger>
            <TabsTrigger value="data" className="gap-2">
              <Database className="h-4 w-4" />
              {language === 'pt' ? 'Dados' : 'Data'}
            </TabsTrigger>
            <TabsTrigger value="analytics" className="gap-2">
              <BarChart3 className="h-4 w-4" />
              Analytics
            </TabsTrigger>
          </TabsList>

          {/* Users Tab */}
          <TabsContent value="users">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>{language === 'pt' ? 'Gestão de Utilizadores' : 'User Management'}</CardTitle>
                  <CardDescription>
                    {language === 'pt' ? 'Ver e gerir todos os utilizadores registados' : 'View and manage all registered users'}
                  </CardDescription>
                </div>
                <Button variant="outline" size="sm" onClick={fetchUsers} disabled={loading}>
                  <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                  {language === 'pt' ? 'Atualizar' : 'Refresh'}
                </Button>
              </CardHeader>
              <CardContent>
                <div className="rounded-lg border">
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
                            {new Date(userItem.created_at).toLocaleDateString(language === 'pt' ? 'pt-PT' : 'en-US')}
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
    </DashboardLayout>
  );
}
