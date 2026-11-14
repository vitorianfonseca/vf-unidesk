import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';
import { Eye, EyeOff, Mail, Lock, User } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { z } from 'zod';
import { loginSchema, signupSchema } from '@/schemas/auth.schema';

type LoginFormData = z.infer<typeof loginSchema>;
type SignupFormData = z.infer<typeof signupSchema>;

const NETWORK_MESSAGE = 'Não foi possível ligar ao servidor. Verifica a ligação à internet e tenta outra vez.';

/** O Supabase devolve falhas de rede como erros "retryable" ou com a mensagem do fetch. */
function isNetworkError(error: { name?: string; message?: string; status?: number }): boolean {
  if (error.name === 'AuthRetryableFetchError') return true;
  if (error.status === 0) return true;
  return /failed to fetch|fetch failed|networkerror|load failed|network request failed/i.test(error.message ?? '');
}

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  // A ligação do email de recuperação traz `type=recovery` no endereço. Lê-se uma vez,
  // ao abrir, antes de o Supabase limpar o endereço.
  const [isRecovery, setIsRecovery] = useState(() => window.location.hash.includes('type=recovery'));
  const [newPassword, setNewPassword] = useState('');

  const { user, signIn, signUp, signInWithGoogle } = useAuth();
  const navigate = useNavigate();

  const loginForm = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const signupForm = useForm<SignupFormData>({
    resolver: zodResolver(signupSchema),
    defaultValues: { firstName: '', lastName: '', email: '', password: '' },
  });

  const currentForm = isLogin ? loginForm : signupForm;

  useEffect(() => {
    // Em recuperação a pessoa já vem com sessão; fica aqui até escolher a password nova.
    if (user && !isRecovery) {
      navigate('/');
    }
  }, [user, navigate, isRecovery]);

  const handleForgotPassword = async () => {
    const valid = await loginForm.trigger('email');
    if (!valid) {
      toast.error('Escreve o teu email primeiro, para sabermos para onde enviar a ligação.');
      return;
    }
    setLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(loginForm.getValues('email'), {
        redirectTo: `${window.location.origin}/auth`,
      });
      if (error) {
        toast.error(isNetworkError(error) ? NETWORK_MESSAGE : 'Não foi possível enviar o email de recuperação. Tenta outra vez.');
      } else {
        toast.success('Se existir uma conta com esse email, enviámos uma ligação para definires uma password nova.', { duration: 8000 });
      }
    } catch {
      toast.error(NETWORK_MESSAGE);
    } finally {
      setLoading(false);
    }
  };

  const handleSetNewPassword = async (event: React.FormEvent) => {
    event.preventDefault();
    if (newPassword.length < 6) {
      toast.error('Password deve ter pelo menos 6 caracteres');
      return;
    }
    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) {
        toast.error(isNetworkError(error) ? NETWORK_MESSAGE : 'Não foi possível guardar a password. Pede uma nova ligação de recuperação.');
      } else {
        toast.success('Password alterada.');
        setIsRecovery(false);
        navigate('/');
      }
    } catch {
      toast.error(NETWORK_MESSAGE);
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = currentForm.handleSubmit(async (data) => {
    setLoading(true);

    try {
      if (isLogin) {
        const loginData = data as LoginFormData;
        const { error } = await signIn(loginData.email, loginData.password);
        if (error) {
          if (isNetworkError(error)) {
            toast.error(NETWORK_MESSAGE, { duration: 6000 });
          } else if (error.message.includes('Invalid login credentials')) {
            toast.error('Email ou password incorretos');
          } else if (error.message.toLowerCase().includes('email not confirmed')) {
            toast.error('Confirma o teu email antes de entrar. Verifica a tua caixa de correio (e o spam).', { duration: 6000 });
          } else {
            toast.error(error.message);
          }
        } else {
          toast.success('Bem-vindo de volta!');
          navigate('/');
        }
      } else {
        const signupData = data as SignupFormData;
        const { error, session, isDuplicateEmail } = await signUp(signupData.email, signupData.password, signupData.firstName, signupData.lastName);
        if (error) {
          if (isNetworkError(error)) {
            toast.error(NETWORK_MESSAGE, { duration: 6000 });
          } else if (error.message.includes('already registered')) {
            toast.error('Este email já está registado');
          } else {
            toast.error(error.message);
          }
        } else if (isDuplicateEmail) {
          toast.error('Já existe uma conta com este email. Tenta entrar ou recupera a tua password.', { duration: 6000 });
        } else if (!session) {
          // Email confirmation required — session only starts after the user clicks the link
          toast.success('Conta criada! Verifica o teu email e clica no link de confirmação antes de entrar.', { duration: 8000 });
          setIsLogin(true);
        } else {
          toast.success('Conta criada com sucesso!');
          navigate('/onboarding');
        }
      }
    } catch (error) {
      toast.error('Ocorreu um erro. Tenta novamente.');
    } finally {
      setLoading(false);
    }
  });

  const handleGoogleSignIn = async () => {
    setLoading(true);
    const { error } = await signInWithGoogle();
    if (error) {
      toast.error('Erro ao entrar com Google');
    }
    setLoading(false);
  };

  return (
    <main className="min-h-screen bg-background flex items-center justify-center p-4 relative overflow-hidden">
      {/* Animated Gradient Mesh Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div 
          className="absolute w-[900px] h-[900px] -top-[300px] -right-[100px] rounded-full animate-float"
          style={{
            background: `radial-gradient(circle, hsl(62 91% 47% / 0.25) 0%, hsl(62 91% 47% / 0.08) 40%, transparent 70%)`,
          }}
        />
        <div 
          className="absolute w-[700px] h-[700px] -bottom-[200px] -left-[100px] rounded-full animate-float"
          style={{
            background: `radial-gradient(circle, hsl(62 91% 47% / 0.2) 0%, hsl(62 91% 47% / 0.05) 40%, transparent 70%)`,
            animationDelay: '-10s',
            animationDirection: 'reverse',
          }}
        />
        <div 
          className="absolute w-[500px] h-[500px] top-[20%] right-[10%] rounded-full animate-float"
          style={{
            background: `radial-gradient(circle, hsl(62 91% 47% / 0.15) 0%, transparent 60%)`,
            animationDelay: '-5s',
            animationDuration: '25s',
          }}
        />
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Logo */}
        <div className="text-center mb-8">
          <h1 className="t-script !text-[hsl(var(--ink))] text-[104px] leading-[0.8]">Unidesk</h1>
          <p className="text-muted-foreground">
            {isRecovery ? 'Escolhe uma password nova' : isLogin ? 'Entra na tua conta' : 'Cria a tua conta'}
          </p>
        </div>

        {isRecovery ? (
          <Card className="p-6 shadow-lg border-border/50">
            <form onSubmit={handleSetNewPassword} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="new-password">Password nova</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="new-password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    className="pl-10 pr-10"
                    autoFocus
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? 'A processar...' : 'Guardar password'}
              </Button>
            </form>
          </Card>
        ) : (
        <Card className="p-6 shadow-lg border-border/50">
          <form onSubmit={onSubmit} className="space-y-4">
            {!isLogin && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName">Nome</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="firstName"
                      placeholder="João"
                      className="pl-10"
                      {...signupForm.register('firstName')}
                    />
                  </div>
                  {signupForm.formState.errors.firstName && (
                    <p className="text-destructive text-sm">{signupForm.formState.errors.firstName.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Apelido</Label>
                  <Input
                    id="lastName"
                    placeholder="Silva"
                    {...signupForm.register('lastName')}
                  />
                  {signupForm.formState.errors.lastName && (
                    <p className="text-destructive text-sm">{signupForm.formState.errors.lastName.message}</p>
                  )}
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  placeholder="joao@universidade.pt"
                  className="pl-10"
                  {...(isLogin ? loginForm.register('email') : signupForm.register('email'))}
                />
              </div>
              {currentForm.formState.errors.email && (
                <p className="text-destructive text-sm">{currentForm.formState.errors.email.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  className="pl-10 pr-10"
                  {...(isLogin ? loginForm.register('password') : signupForm.register('password'))}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {currentForm.formState.errors.password && (
                <p className="text-destructive text-sm">{currentForm.formState.errors.password.message}</p>
              )}
            </div>

            {isLogin && (
              <div className="flex items-center justify-between gap-2">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="remember"
                  checked={rememberMe}
                  onCheckedChange={(checked) => setRememberMe(checked as boolean)}
                />
                <label
                  htmlFor="remember"
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  Lembrar-me
                </label>
              </div>
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  disabled={loading}
                  className="text-sm text-muted-foreground hover:text-foreground hover:underline transition-colors"
                >
                  Esqueceste-te da password?
                </button>
              </div>
            )}

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'A processar...' : isLogin ? 'Entrar' : 'Criar conta'}
            </Button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-2 text-muted-foreground">ou continua com</span>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={handleGoogleSignIn}
            disabled={loading}
          >
            <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24">
              <path
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                fill="#4285F4"
              />
              <path
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                fill="#34A853"
              />
              <path
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                fill="#FBBC05"
              />
              <path
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                fill="#EA4335"
              />
            </svg>
            Google
          </Button>

          <p className="text-center text-sm text-muted-foreground mt-6">
            {isLogin ? 'Ainda não tens conta?' : 'Já tens conta?'}{' '}
            <button
              type="button"
              onClick={() => setIsLogin(!isLogin)}
              className="text-foreground font-medium hover:underline"
            >
              {isLogin ? 'Criar conta' : 'Entrar'}
            </button>
          </p>
        </Card>
        )}
      </div>
    </main>
  );
}
