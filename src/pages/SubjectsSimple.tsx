import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AlertCircle, Database } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export default function SubjectsSimple() {
  return (
    <DashboardLayout>
      <div className="p-8 space-y-6">
        <div>
          <h1 className="text-2xl font-semibold">Cadeiras</h1>
          <p className="text-muted-foreground">Sistema de gestão de cadeiras e notas</p>
        </div>

        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Configuração Necessária</AlertTitle>
          <AlertDescription>
            <div className="space-y-4 mt-2">
              <p>Para usar o sistema de cadeiras, precisas de executar a migração SQL primeiro.</p>

              <div className="bg-background/50 p-4 rounded-md space-y-2">
                <p className="font-semibold flex items-center gap-2">
                  <Database className="h-4 w-4" />
                  Passos para configurar:
                </p>
                <ol className="list-decimal list-inside space-y-2 text-sm">
                  <li>Abre o <a href="https://supabase.com/dashboard" target="_blank" rel="noopener" className="underline">Supabase Dashboard</a></li>
                  <li>Seleciona o teu projeto</li>
                  <li>Vai para <strong>SQL Editor</strong></li>
                  <li>Cria uma nova query</li>
                  <li>Copia o conteúdo do ficheiro: <code className="bg-muted px-2 py-0.5 rounded">supabase/migrations/20251226_subjects_system.sql</code></li>
                  <li>Cola e executa (RUN)</li>
                  <li>Recarrega esta página</li>
                </ol>
              </div>

              <div className="flex gap-2">
                <Button
                  onClick={() => window.location.reload()}
                  variant="outline"
                  size="sm"
                >
                  Recarregar página
                </Button>
                <Button
                  onClick={() => window.open('https://supabase.com/dashboard', '_blank')}
                  size="sm"
                >
                  Abrir Supabase
                </Button>
              </div>
            </div>
          </AlertDescription>
        </Alert>

        <Card className="p-6">
          <h3 className="font-semibold mb-2">Ficheiros importantes:</h3>
          <ul className="text-sm space-y-1 text-muted-foreground">
            <li>📄 <code>SETUP_INSTRUCTIONS.md</code> - Instruções detalhadas</li>
            <li>📄 <code>SUBJECTS_SYSTEM_README.md</code> - Documentação completa</li>
            <li>🗄️ <code>supabase/migrations/20251226_subjects_system.sql</code> - Migração SQL</li>
          </ul>
        </Card>
      </div>
    </DashboardLayout>
  );
}
