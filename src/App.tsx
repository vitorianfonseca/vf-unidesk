import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";
import { ThemeProvider } from "@/hooks/useTheme";
import { ColorThemeProvider } from "@/hooks/useColorTheme";
import { LanguageProvider, useLanguage } from "@/hooks/useLanguage";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import Onboarding from "./pages/Onboarding";
import Settings from "./pages/Settings";
import Schedule from "./pages/Schedule";
import Exams from "./pages/Exams";
import Assignments from "./pages/Assignments";
import Grades from "./pages/Grades";
import Subjects from "./pages/Subjects";
import SubjectDetail from "./pages/SubjectDetail";
import StudyPlan from "./pages/StudyPlan";
import Attendance from "./pages/Attendance";
import Library from "./pages/Library";
import LibrarySubject from "./pages/LibrarySubject";
import Admin from "./pages/Admin";
import NotFound from "./pages/NotFound";
import Diagnostic from "./pages/Diagnostic";
import { ErrorBoundary } from "./pages/ErrorBoundary";
import { PageErrorBoundary } from "@/components/error";

const queryClient = new QueryClient();

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const { profile, loading: profileLoading } = useProfile();
  const { t } = useLanguage();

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
  <Routes>
    <Route path="/auth" element={<PageErrorBoundary pageName="Autenticação"><Auth /></PageErrorBoundary>} />
    <Route path="/onboarding" element={<PageErrorBoundary pageName="Onboarding"><Onboarding /></PageErrorBoundary>} />
    <Route path="/" element={<ProtectedRoute><PageErrorBoundary pageName="Dashboard"><Index /></PageErrorBoundary></ProtectedRoute>} />
    <Route path="/horario" element={<ProtectedRoute><PageErrorBoundary pageName="Horário"><Schedule /></PageErrorBoundary></ProtectedRoute>} />
    <Route path="/exames" element={<ProtectedRoute><PageErrorBoundary pageName="Exames"><Exams /></PageErrorBoundary></ProtectedRoute>} />
    <Route path="/trabalhos" element={<ProtectedRoute><PageErrorBoundary pageName="Trabalhos"><Assignments /></PageErrorBoundary></ProtectedRoute>} />
    <Route path="/notas" element={<ProtectedRoute><PageErrorBoundary pageName="Notas"><Grades /></PageErrorBoundary></ProtectedRoute>} />
    <Route path="/cadeiras" element={<ProtectedRoute><PageErrorBoundary pageName="Cadeiras"><Subjects /></PageErrorBoundary></ProtectedRoute>} />
    <Route path="/cadeiras/:id" element={<ProtectedRoute><PageErrorBoundary pageName="Detalhe da Cadeira"><SubjectDetail /></PageErrorBoundary></ProtectedRoute>} />
    <Route path="/plano" element={<ProtectedRoute><PageErrorBoundary pageName="Plano de Estudos"><StudyPlan /></PageErrorBoundary></ProtectedRoute>} />
    <Route path="/presencas" element={<ProtectedRoute><PageErrorBoundary pageName="Presenças"><Attendance /></PageErrorBoundary></ProtectedRoute>} />
    <Route path="/biblioteca" element={<ProtectedRoute><PageErrorBoundary pageName="Biblioteca"><Library /></PageErrorBoundary></ProtectedRoute>} />
    <Route path="/biblioteca/:id" element={<ProtectedRoute><PageErrorBoundary pageName="Biblioteca - Cadeira"><LibrarySubject /></PageErrorBoundary></ProtectedRoute>} />
    <Route path="/definicoes" element={<ProtectedRoute><PageErrorBoundary pageName="Definições"><Settings /></PageErrorBoundary></ProtectedRoute>} />
    <Route path="/admin" element={<ProtectedRoute><PageErrorBoundary pageName="Admin"><Admin /></PageErrorBoundary></ProtectedRoute>} />
    <Route path="/diagnostic" element={<PageErrorBoundary pageName="Diagnóstico"><Diagnostic /></PageErrorBoundary>} />
    <Route path="*" element={<NotFound />} />
  </Routes>
);

const App = () => (
  <ErrorBoundary>
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <ColorThemeProvider>
          <TooltipProvider>
            <Toaster />
            <Sonner />
            <BrowserRouter>
              <AuthProvider>
                <LanguageProvider>
                  <AppRoutes />
                </LanguageProvider>
              </AuthProvider>
            </BrowserRouter>
          </TooltipProvider>
        </ColorThemeProvider>
      </ThemeProvider>
    </QueryClientProvider>
  </ErrorBoundary>
);

export default App;
