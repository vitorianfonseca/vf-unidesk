import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { subjectsService } from '@/services/subjects.service';
import { notesService } from '@/services/notes.service';
import type { Json } from '@/integrations/supabase/types';

interface DiagnosticStatus {
  auth: string;
  tables: string;
  error: string | null;
}

export default function Diagnostic() {
  const [status, setStatus] = useState<DiagnosticStatus>({
    auth: 'checking...',
    tables: 'checking...',
    error: null,
  });

  useEffect(() => {
    checkStatus();
  }, []);

  const checkStatus = async () => {
    try {
      // Check auth
      const { data: { user }, error: authError } = await supabase.auth.getUser();

      if (authError) {
        setStatus(prev => ({ ...prev, auth: 'Error: ' + authError.message }));
        return;
      }

      setStatus(prev => ({ ...prev, auth: user ? `Logged in as: ${user.email}` : 'Not logged in' }));

      // Check if subjects table exists
      const { error: tableError } = await supabase
        .from('subjects')
        .select('count')
        .limit(1);

      if (tableError) {
        setStatus(prev => ({
          ...prev,
          tables: 'Table does not exist or RLS blocking',
          error: tableError.message
        }));
      } else {
        setStatus(prev => ({ ...prev, tables: 'Subjects table exists!' }));
      }
    } catch (err) {
      // Safely extract message from unknown error
      let message = String(err);
      if (typeof err === 'object' && err !== null && 'message' in err) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        message = (err as any).message || message;
      }
      setStatus(prev => ({ ...prev, error: message }));
    }
  };

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-2xl mx-auto space-y-6">
        <h1 className="text-2xl font-bold">Diagnóstico do Sistema</h1>

        <div className="bg-card p-6 rounded-lg border space-y-4">
          <div>
            <h3 className="font-semibold mb-2">Autenticação:</h3>
            <p className="text-sm bg-muted p-3 rounded">{status.auth}</p>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Tabelas:</h3>
            <p className="text-sm bg-muted p-3 rounded">{status.tables}</p>
          </div>

          {status.error && (
            <div>
              <h3 className="font-semibold mb-2 text-destructive">Erro:</h3>
              <pre className="text-xs bg-destructive/10 p-3 rounded overflow-x-auto">
                {status.error}
              </pre>
            </div>
          )}

          <button
            onClick={checkStatus}
            className="w-full bg-primary text-primary-foreground px-4 py-2 rounded hover:bg-primary/90"
          >
            Verificar Novamente
          </button>
        </div>

        {/* Notes Migration Tool */}
        <NotesMigrationTool />

        <div className="bg-muted p-4 rounded-lg text-sm space-y-2">
          <h3 className="font-semibold">Próximos passos:</h3>
          <ol className="list-decimal list-inside space-y-1">
            <li>Se não estás autenticado, faz login primeiro</li>
            <li>Se as tabelas não existem, executa a migração SQL</li>
            <li>Ficheiro: <code className="bg-background px-2 py-0.5 rounded">supabase/migrations/20251226_subjects_system.sql</code></li>
          </ol>
        </div>
      </div>
    </div>
  );
}

function NotesMigrationTool() {
  const [subjectCode, setSubjectCode] = useState('');
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<{ total: number; fixed: number; skipped: number; error?: string } | null>(null);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const normalize = (content: any): any[] => {
    try {
      if (Array.isArray(content) && content.length > 0 && typeof content[0]?.type === 'string') return content;
      if (typeof content === 'string' && content.trim().length > 0) {
        return [{ type: 'paragraph', content: [{ type: 'text', text: content }] }];
      }
      if (content && typeof content === 'object') {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const obj = content as any;
        const maybe = obj.blocks || obj.content || obj.doc;
        if (Array.isArray(maybe) && maybe.length > 0 && typeof maybe[0]?.type === 'string') return maybe;
      }
      return [{ type: 'paragraph', content: [] }];
    } catch {
      return [{ type: 'paragraph', content: [] }];
    }
  };

  const run = async () => {
    setRunning(true);
    setResult(null);
    try {
      const subject = subjectCode ? await subjectsService.getByCode(subjectCode) : null;
      if (!subject) throw new Error('Código de cadeira inválido ou não encontrado');
      const notes = await notesService.getBySubject(subject.id);
      let fixed = 0;
      let skipped = 0;
      for (const n of notes) {
        const normalized = normalize(n.content);
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const isValidArray = Array.isArray(n.content) && typeof (n.content as any)[0]?.type === 'string';
        const same = JSON.stringify(normalized) === JSON.stringify(n.content);
        if (isValidArray && same) {
          skipped++;
          continue;
        }
        await notesService.updateContent(n.id, normalized as unknown as Json);
        fixed++;
      }
      setResult({ total: notes.length, fixed, skipped });
    } catch (e) {
      let errMsg = String(e);
      if (typeof e === 'object' && e !== null && 'message' in e) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        errMsg = (e as any).message || errMsg;
      }
      setResult({ total: 0, fixed: 0, skipped: 0, error: errMsg });
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="bg-card p-6 rounded-lg border space-y-4">
      <h2 className="text-lg font-semibold">Migração de Conteúdos das Notas</h2>
      <p className="text-sm text-muted-foreground">Converte conteúdos inválidos para o formato de blocos do editor.</p>
      <div className="flex gap-2">
        <input
          value={subjectCode}
          onChange={(e) => setSubjectCode(e.target.value)}
          placeholder="Código da cadeira (ex: AM1)"
          className="flex-1 border rounded px-3 py-2"
        />
        <button
          onClick={run}
          disabled={running || !subjectCode}
          className="bg-primary text-primary-foreground px-4 py-2 rounded hover:bg-primary/90 disabled:opacity-50"
        >
          {running ? 'A migrar…' : 'Migrar'}
        </button>
      </div>
      {result && (
        <div className="text-sm bg-muted p-3 rounded">
          {!result.error ? (
            <p>Processadas: {result.total} · Corrigidas: {result.fixed} · Válidas: {result.skipped}</p>
          ) : (
            <p className="text-destructive">Erro: {result.error}</p>
          )}
        </div>
      )}
    </div>
  );
}
