import { lazy, Suspense, useEffect } from "react";
import ClickSpark from "@/components/ClickSpark";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import { academicEventsService } from "@/services/academic-events.service";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/hooks/useAuth";
import { syncAISettingsFromCloud } from "@/lib/ai-settings";
import { useProfile } from "@/hooks/useProfile";
import { ThemeProvider } from "@/hooks/useTheme";
import { ColorThemeProvider } from "@/hooks/useColorTheme";
import { FontSizeProvider } from "@/hooks/useFontSize";
import { LanguageProvider, useLanguage } from "@/hooks/useLanguage";
import { ErrorBoundary } from "./pages/ErrorBoundary";
import { PageErrorBoundary } from "@/components/error";
import { BugReportButton } from "@/components/feedback/BugReportButton";
import { Loader2 } from "lucide-react";

// Critical pages - loaded immediately
import Auth from "./pages/Auth";
import NotFound from "./pages/NotFound";

// Lazy loaded pages - loaded on demand
const Index = lazy(() => import("./pages/Index"));
const Onboarding = lazy(() => import("./pages/Onboarding"));
const Settings = lazy(() => import("./pages/Settings"));
const Schedule = lazy(() => import("./pages/Schedule"));
const Exams = lazy(() => import("./pages/Exams"));
const Assignments = lazy(() => import("./pages/Assignments"));
const Grades = lazy(() => import("./pages/Grades"));
const Subjects = lazy(() => import("./pages/Subjects"));
const SubjectDetail = lazy(() => import("./pages/SubjectDetail"));
const StudyPlan = lazy(() => import("./pages/StudyPlan"));
const Attendance = lazy(() => import("./pages/Attendance"));
const Admin = lazy(() => import("./pages/Admin"));
const Diagnostic = lazy(() => import("./pages/Diagnostic"));

// Silently prefetch all route chunks + key data queries after initial load
function RoutePrefetcher() {
  const queryClient = useQueryClient();

  useEffect(() => {
    const t1 = setTimeout(() => {
      import('./pages/Schedule');
      import('./pages/Exams');
      import('./pages/Assignments');
      import('./pages/Grades');
      import('./pages/Subjects');
      import('./pages/SubjectDetail');
      import('./pages/StudyPlan');
      import('./pages/Attendance');
      import('./pages/Settings');
      import('./pages/Index');
    }, 1500);

    // Prefetch schedule data so it's cached before the user navigates there
    const t2 = setTimeout(() => {
      queryClient.prefetchQuery({
        queryKey: ['academic-events'],
        queryFn: () => academicEventsService.getAll(),
      });
    }, 2000);

    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [queryClient]);
  return null;
}

// Loading fallback component
function PageLoader() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </div>
  );
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: Infinity,
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const { profile, loading: profileLoading } = useProfile();
  const { t } = useLanguage();

  // Sync AI settings from Supabase → localStorage once per login
  useEffect(() => {
    if (user?.id) syncAISettingsFromCloud();
  }, [user?.id]);

  if (loading || profileLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">{t('common.loading')}</div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  // Redirect to onboarding if not completed
  if (profile && !profile.onboarding_completed) {
    return <Navigate to="/onboarding" replace />;
  }

  return <>{children}</>;
}

const AppRoutes = () => (
  <Suspense fallback={<PageLoader />}>
    <RoutePrefetcher />
    <Routes>
      <Route path="/auth" element={<PageErrorBoundary pageName="Autenticação"><Auth /></PageErrorBoundary>} />
      <Route path="/onboarding" element={<PageErrorBoundary pageName="Onboarding"><Onboarding /></PageErrorBoundary>} />
      <Route path="/" element={<ProtectedRoute><PageErrorBoundary pageName="Dashboard"><Index /></PageErrorBoundary></ProtectedRoute>} />
      <Route path="/horario" element={<ProtectedRoute><PageErrorBoundary pageName="Horário"><Schedule /></PageErrorBoundary></ProtectedRoute>} />
      <Route path="/exames" element={<ProtectedRoute><PageErrorBoundary pageName="Exames"><Exams /></PageErrorBoundary></ProtectedRoute>} />
      <Route path="/trabalhos" element={<ProtectedRoute><PageErrorBoundary pageName="Trabalhos"><Assignments /></PageErrorBoundary></ProtectedRoute>} />
      <Route path="/notas" element={<ProtectedRoute><PageErrorBoundary pageName="Notas"><Grades /></PageErrorBoundary></ProtectedRoute>} />
      <Route path="/cadeiras" element={<ProtectedRoute><PageErrorBoundary pageName="Cadeiras"><Subjects /></PageErrorBoundary></ProtectedRoute>} />
      <Route path="/cadeiras/:slug" element={<ProtectedRoute><PageErrorBoundary pageName="Detalhe da Cadeira"><SubjectDetail /></PageErrorBoundary></ProtectedRoute>} />
      <Route path="/plano" element={<ProtectedRoute><PageErrorBoundary pageName="Plano de Estudos"><StudyPlan /></PageErrorBoundary></ProtectedRoute>} />
      <Route path="/presencas" element={<ProtectedRoute><PageErrorBoundary pageName="Presenças"><Attendance /></PageErrorBoundary></ProtectedRoute>} />
      <Route path="/definicoes" element={<ProtectedRoute><PageErrorBoundary pageName="Definições"><Settings /></PageErrorBoundary></ProtectedRoute>} />
      <Route path="/admin" element={<ProtectedRoute><PageErrorBoundary pageName="Admin"><Admin /></PageErrorBoundary></ProtectedRoute>} />
      <Route path="/diagnostic" element={<PageErrorBoundary pageName="Diagnóstico"><Diagnostic /></PageErrorBoundary>} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  </Suspense>
);

const App = () => (
  <ErrorBoundary>
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <ColorThemeProvider>
          <FontSizeProvider>
          <TooltipProvider>
            <Toaster />
            <Sonner />
            <BrowserRouter>
              <AuthProvider>
                <LanguageProvider>
                  <ClickSpark
                    sparkColor="hsl(var(--primary))"
                    sparkSize={8}
                    sparkRadius={18}
                    sparkCount={7}
                    duration={380}
                  >
                    <AppRoutes />
                    <BugReportButton />
                  </ClickSpark>
                </LanguageProvider>
              </AuthProvider>
            </BrowserRouter>
          </TooltipProvider>
          </FontSizeProvider>
        </ColorThemeProvider>
      </ThemeProvider>
    </QueryClientProvider>
  </ErrorBoundary>
);

export default App;
