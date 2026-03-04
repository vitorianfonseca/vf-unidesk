import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { settingsSchema } from '@/schemas/settings.schema';
import type { z } from 'zod';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { useTheme } from '@/hooks/useTheme';
import { useColorTheme, colorThemeOptions, ColorTheme } from '@/hooks/useColorTheme';
import { useFontSize, fontSizeOptions } from '@/hooks/useFontSize';
import { useLanguage } from '@/hooks/useLanguage';
import { useInstitutions } from '@/hooks/use-institutions';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { AvatarUpload } from '@/components/settings/AvatarUpload';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import { User, Bell, Palette, Loader2, ArrowLeft, Bot, Eye, EyeOff, ExternalLink, GraduationCap } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Institution } from '@/services/institutions.service';
import { ColorPicker } from '@/components/ui/color-picker';
import { saveAISettings, getApiKey } from '@/lib/ai-settings';
import { supabase } from '@/integrations/supabase/client';

type SettingsFormData = z.infer<typeof settingsSchema>;

const courses = [
  'Engenharia Informática',
  'Engenharia Eletrotécnica',
  'Engenharia Mecânica',
  'Engenharia Civil',
  'Medicina',
  'Direito',
  'Economia',
  'Gestão',
  'Psicologia',
  'Arquitetura',
  'Design',
  'Outro',
];

export default function Settings() {
  const { user, signOut } = useAuth();
  const { profile, updateProfile, loading } = useProfile();
  const { theme, setTheme } = useTheme();
  const { colorTheme, setColorTheme, customColor, setCustomColor } = useColorTheme();
  const { fontSize, setFontSize } = useFontSize();
  const { language, setLanguage, t } = useLanguage();
  const { data: institutions, isLoading: loadingInstitutions } = useInstitutions();
  const navigate = useNavigate();
  const location = useLocation();
  const returnTo = (location.state as { returnTo?: string } | null)?.returnTo;
  const [saving, setSaving] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState('');
  const autoSaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const formInitializedRef = useRef(false);
  const updateProfileRef = useRef(updateProfile);
  updateProfileRef.current = updateProfile;

  // AI settings state (Claude only)
  const [aiApiKey, setAiApiKey] = useState('');
  const [savedAiApiKey, setSavedAiApiKey] = useState('');
  const [showApiKey, setShowApiKey] = useState(false);

  useEffect(() => {
    const loadKey = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      const meta = user?.user_metadata ?? {};
      const key = (meta['ai_api_key_claude'] as string | undefined) || getApiKey();
      setAiApiKey(key);
      setSavedAiApiKey(key);
    };
    loadKey();
  }, []);

  const aiHasUnsavedChanges = aiApiKey !== savedAiApiKey;

  const handleSaveApiKey = async () => {
    await saveAISettings(aiApiKey);
    setSavedAiApiKey(aiApiKey);
    toast.success('Chave API guardada');
  };

  // Group institutions by type
  const institutionsByType = institutions?.reduce((acc, inst) => {
    const type = inst.type || 'Outras';
    if (!acc[type]) acc[type] = [];
    acc[type].push(inst);
    return acc;
  }, {} as Record<string, Institution[]>);

  const form = useForm<SettingsFormData>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      university: '',
      course: '',
      academicYear: '',
      currentSemester: '',
      theme: 'light',
      language: 'pt',
      emailNotifications: true,
      pushNotifications: true,
    },
  });

  // Update form when profile loads — only once to avoid form.reset() → watch → auto-save → fetchProfile → form.reset() loop
  useEffect(() => {
    if (profile && !formInitializedRef.current) {
      formInitializedRef.current = true;
      setAvatarUrl(profile.avatar_url || '');
      form.reset({
        firstName: profile.first_name || '',
        lastName: profile.last_name || '',
        university: profile.university || '',
        course: profile.course || '',
        academicYear: profile.academic_year?.toString() || '',
        currentSemester: profile.current_semester?.toString() || '',
        theme: (profile.theme || theme) as 'light' | 'dark' | 'system',
        language: (profile.language || language) as 'pt' | 'en',
        emailNotifications: profile.email_notifications ?? true,
        pushNotifications: profile.push_notifications ?? true,
      });
    }
  }, [profile, form, theme, language]);

  // Auto-save profile whenever form values change (debounced 900ms)
  useEffect(() => {
    if (!profile) return;
    const subscription = form.watch(() => {
      if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current);
      autoSaveTimerRef.current = setTimeout(async () => {
        const data = form.getValues();
        setSaving(true);
        await updateProfileRef.current({
          first_name: data.firstName || null,
          last_name: data.lastName || null,
          university: data.university || null,
          course: data.course || null,
          academic_year: data.academicYear ? parseInt(data.academicYear) : null,
          current_semester: data.currentSemester ? parseInt(data.currentSemester) : null,
          theme: data.theme,
          language: data.language,
          email_notifications: data.emailNotifications,
          push_notifications: data.pushNotifications,
        });
        setSaving(false);
      }, 900);
    });
    return () => {
      subscription.unsubscribe();
      if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current);
    };
  }, [profile, form]);

  const handleAvatarUpload = async (url: string) => {
    setAvatarUrl(url);
    await updateProfile({ avatar_url: url });
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/auth');
  };

  const handleRedoOnboarding = async () => {
    await updateProfile({ onboarding_completed: false });
    navigate('/onboarding');
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-pulse text-muted-foreground">A carregar...</div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
        {returnTo && (
          <button
            onClick={() => navigate(returnTo)}
            className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors -mb-2"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Voltar às notas
          </button>
        )}
        <div>
          <h1 className="text-2xl font-bold text-foreground">{t('settings.title')}</h1>
          <p className="text-muted-foreground">{t('settings.subtitle')}</p>
        </div>

        {/* Profile Section */}
        <Card className="p-6 shadow-sm border-border/50">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-lg bg-secondary">
              <User className="h-5 w-5 text-foreground" />
            </div>
            <div>
              <h2 className="font-semibold text-foreground">{t('settings.profile')}</h2>
              <p className="text-sm text-muted-foreground">{t('settings.profileDesc')}</p>
            </div>
          </div>

          <div className="grid gap-6">
            {/* Avatar Upload */}
            <AvatarUpload
              currentAvatarUrl={avatarUrl || null}
              onUploadComplete={handleAvatarUpload}
            />

            <Separator />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>{t('settings.firstName')}</Label>
                <Input
                  {...form.register('firstName')}
                />
                {form.formState.errors.firstName && (
                  <p className="text-sm text-destructive">{form.formState.errors.firstName.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label>{t('settings.lastName')}</Label>
                <Input
                  {...form.register('lastName')}
                />
                {form.formState.errors.lastName && (
                  <p className="text-sm text-destructive">{form.formState.errors.lastName.message}</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Email</Label>
              <Input value={user?.email || ''} disabled className="bg-muted" />
            </div>

            <Separator className="my-2" />

            <div className="space-y-2">
              <Label>Instituição</Label>
              <Select
                value={form.watch('university')}
                onValueChange={(value) => form.setValue('university', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder={loadingInstitutions ? "A carregar..." : "Seleciona a tua instituição"} />
                </SelectTrigger>
                <SelectContent className="max-h-80">
                  {loadingInstitutions ? (
                    <div className="flex items-center justify-center py-4">
                      <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                    </div>
                  ) : (
                    institutionsByType && Object.entries(institutionsByType).map(([type, list]) => (
                      <div key={type}>
                        <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                          {type}
                        </div>
                        {list.map((inst) => (
                          <SelectItem key={inst.id} value={inst.name}>
                            <div className="flex items-center gap-2">
                              {inst.abbreviation && <span className="font-medium">{inst.abbreviation}</span>}
                              <span className={inst.abbreviation ? "opacity-60" : ""}>{inst.abbreviation ? `– ${inst.name}` : inst.name}</span>
                            </div>
                          </SelectItem>
                        ))}
                      </div>
                    ))
                  )}
                </SelectContent>
              </Select>
              {form.formState.errors.university && (
                <p className="text-sm text-destructive">{form.formState.errors.university.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label>Curso</Label>
              <Select
                value={form.watch('course')}
                onValueChange={(value) => form.setValue('course', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Seleciona" />
                </SelectTrigger>
                <SelectContent>
                  {courses.map((course) => (
                    <SelectItem key={course} value={course}>{course}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {form.formState.errors.course && (
                <p className="text-sm text-destructive">{form.formState.errors.course.message}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Ano</Label>
                <Select
                  value={form.watch('academicYear')}
                  onValueChange={(value) => form.setValue('academicYear', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Ano" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1º Ano</SelectItem>
                    <SelectItem value="2">2º Ano</SelectItem>
                    <SelectItem value="3">3º Ano</SelectItem>
                    <SelectItem value="4">4º Ano</SelectItem>
                    <SelectItem value="5">5º Ano</SelectItem>
                  </SelectContent>
                </Select>
                {form.formState.errors.academicYear && (
                  <p className="text-sm text-destructive">{form.formState.errors.academicYear.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label>Semestre</Label>
                <Select
                  value={form.watch('currentSemester')}
                  onValueChange={(value) => form.setValue('currentSemester', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Semestre" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1º Semestre</SelectItem>
                    <SelectItem value="2">2º Semestre</SelectItem>
                  </SelectContent>
                </Select>
                {form.formState.errors.currentSemester && (
                  <p className="text-sm text-destructive">{form.formState.errors.currentSemester.message}</p>
                )}
              </div>
            </div>
          </div>
        </Card>

        {/* Notifications Section */}
        <Card className="p-6 shadow-sm border-border/50">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-lg bg-secondary">
              <Bell className="h-5 w-5 text-foreground" />
            </div>
            <div>
              <h2 className="font-semibold text-foreground">Notificações</h2>
              <p className="text-sm text-muted-foreground">Controla as tuas notificações</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-foreground">Notificações por email</p>
                <p className="text-sm text-muted-foreground">Recebe atualizações por email</p>
              </div>
              <Switch
                checked={form.watch('emailNotifications')}
                onCheckedChange={(checked) => form.setValue('emailNotifications', checked)}
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-foreground">Notificações push</p>
                <p className="text-sm text-muted-foreground">Recebe notificações no browser</p>
              </div>
              <Switch
                checked={form.watch('pushNotifications')}
                onCheckedChange={(checked) => form.setValue('pushNotifications', checked)}
              />
            </div>
          </div>
        </Card>

        {/* Preferences Section */}
        <Card className="p-6 shadow-sm border-border/50">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-lg bg-secondary">
              <Palette className="h-5 w-5 text-foreground" />
            </div>
            <div>
              <h2 className="font-semibold text-foreground">Preferências</h2>
              <p className="text-sm text-muted-foreground">Personaliza a aparência</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>{t('settings.theme')}</Label>
              <Select
                value={form.watch('theme')}
                onValueChange={(value: 'light' | 'dark' | 'system') => {
                  form.setValue('theme', value);
                  setTheme(value);
                }}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="light">{t('settings.themeLight')}</SelectItem>
                  <SelectItem value="dark">{t('settings.themeDark')}</SelectItem>
                  <SelectItem value="system">{t('settings.themeSystem')}</SelectItem>
                </SelectContent>
              </Select>
              {form.formState.errors.theme && (
                <p className="text-sm text-destructive">{form.formState.errors.theme.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label>{t('settings.language')}</Label>
              <Select
                value={form.watch('language')}
                onValueChange={(value: 'pt' | 'en') => {
                  form.setValue('language', value);
                  setLanguage(value);
                }}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pt">Português</SelectItem>
                  <SelectItem value="en">English</SelectItem>
                </SelectContent>
              </Select>
              {form.formState.errors.language && (
                <p className="text-sm text-destructive">{form.formState.errors.language.message}</p>
              )}
            </div>
          </div>

          <Separator className="my-4" />

          {/* Font Size Selector */}
          <div className="space-y-3">
            <Label>{language === 'pt' ? 'Tamanho do texto' : 'Text size'}</Label>
            <div className="relative flex items-center h-11 rounded-full bg-muted/50 p-1">
              <div
                className="absolute h-9 rounded-full bg-background shadow-md transition-all duration-300 ease-out"
                style={{
                  width: `${100 / fontSizeOptions.length}%`,
                  left: `${(fontSizeOptions.findIndex(o => o.value === fontSize) * 100) / fontSizeOptions.length}%`,
                }}
              />
              {fontSizeOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() => setFontSize(option.value)}
                  className={cn(
                    "relative z-10 flex-1 h-9 flex items-center justify-center rounded-full transition-all duration-200 text-xs font-medium",
                    fontSize === option.value
                      ? "text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <Separator className="my-4" />

          {/* Color Theme Selector */}
          <div className="space-y-3">
            <Label>{language === 'pt' ? 'Cor do tema' : 'Theme color'}</Label>
            <div className="relative flex items-center h-12 rounded-full bg-muted/50 p-1 overflow-hidden">
              {/* Sliding indicator */}
              <div
                className="absolute h-10 rounded-full bg-background shadow-md transition-all duration-300 ease-out"
                style={{
                  width: `${100 / colorThemeOptions.length}%`,
                  left: `${(colorThemeOptions.findIndex(o => o.value === colorTheme) * 100) / colorThemeOptions.length}%`,
                }}
              />
              {colorThemeOptions.map((option) => {
                const dotColor = option.value === 'custom' ? customColor : option.color;
                return (
                  <button
                    key={option.value}
                    onClick={() => setColorTheme(option.value)}
                    className={cn(
                      "relative z-10 flex-1 h-10 flex items-center justify-center gap-2 rounded-full transition-all duration-200",
                      colorTheme === option.value
                        ? "text-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                    title={option.label}
                  >
                    <span
                      className={cn(
                        "w-5 h-5 rounded-full border-2 transition-transform shrink-0",
                        colorTheme === option.value ? "scale-110 border-foreground/30" : "border-transparent"
                      )}
                      style={{ backgroundColor: dotColor }}
                    />
                    <span className={cn(
                      "text-xs font-medium transition-opacity",
                      colorTheme === option.value ? "opacity-100" : "opacity-0 hidden sm:block sm:opacity-60"
                    )}>
                      {option.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Custom color picker — shown only when custom theme is active */}
            {colorTheme === 'custom' && (
              <div className="pt-1 animate-fade-in">
                <ColorPicker
                  value={customColor}
                  onChange={setCustomColor}
                />
              </div>
            )}
          </div>
        </Card>

        {/* AI Section */}
        <Card className="p-6 shadow-sm border-border/50">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-lg bg-secondary">
              <Bot className="h-5 w-5 text-foreground" />
            </div>
            <div>
              <h2 className="font-semibold text-foreground">Inteligência Artificial</h2>
              <p className="text-sm text-muted-foreground">Configura a chave API para o plano de estudos</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-3 p-3 rounded-lg border border-border bg-secondary/30">
              <div className="w-7 h-7 rounded-md bg-[#CC785C] flex items-center justify-center shrink-0">
                <span className="text-white text-xs font-bold">C</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground">Claude (Anthropic)</p>
                <p className="text-xs text-muted-foreground">Usado para gerar o plano de estudos</p>
              </div>
              <a
                href="https://console.anthropic.com/settings/keys"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-xs text-primary hover:underline shrink-0"
              >
                Obter chave <ExternalLink className="h-3 w-3" />
              </a>
            </div>

            <div className="space-y-2">
              <Label>Chave API (Anthropic)</Label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Input
                    type={showApiKey ? 'text' : 'password'}
                    value={aiApiKey}
                    onChange={(e) => setAiApiKey(e.target.value)}
                    placeholder="sk-ant-..."
                    className="pr-9 font-mono text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowApiKey(!showApiKey)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {showApiKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {aiHasUnsavedChanges && (
                  <Button type="button" variant="outline" onClick={handleSaveApiKey}>
                    Guardar
                  </Button>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                A chave é guardada na tua conta e sincronizada entre dispositivos. Nunca é partilhada com terceiros.
              </p>
            </div>
          </div>
        </Card>

        {/* Bottom row: auto-save indicator + redo onboarding */}
        <div className="flex items-center justify-between pt-2 pb-4">
          <p className="text-xs text-muted-foreground/50">
            {saving ? 'A guardar...' : 'Guardado automaticamente'}
          </p>
          <button
            onClick={handleRedoOnboarding}
            className="flex items-center gap-1.5 text-xs text-muted-foreground/60 hover:text-muted-foreground transition-colors"
          >
            <GraduationCap className="h-3.5 w-3.5" />
            Configuração inicial
          </button>
        </div>
      </div>
    </DashboardLayout>
  );
}
