import React from 'react';
import * as Sentry from '@sentry/react';
import { logger } from '@/lib/logger';

interface Props {
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    logger.error('Error caught by boundary', error, { errorInfo });
    Sentry.captureException(error, { extra: { componentStack: errorInfo.componentStack } });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '2rem',
          fontFamily: 'system-ui, -apple-system, sans-serif'
        }}>
          <div style={{
            maxWidth: '600px',
            width: '100%',
            backgroundColor: '#fff',
            border: '1px solid #e5e7eb',
            borderRadius: '8px',
            padding: '2rem'
          }}>
            <h1 style={{
              fontSize: '1.5rem',
              fontWeight: 'bold',
              marginBottom: '1rem',
              color: '#dc2626'
            }}>
              Erro na Aplicação
            </h1>

            <p style={{ marginBottom: '1rem', color: '#6b7280' }}>
              A aplicação encontrou um erro. Isto provavelmente aconteceu porque:
            </p>

            <ol style={{
              marginLeft: '1.5rem',
              marginBottom: '1.5rem',
              color: '#374151'
            }}>
              <li>As tabelas da base de dados não foram criadas ainda</li>
              <li>Há um problema de autenticação</li>
              <li>Falta alguma configuração do Supabase</li>
            </ol>

            <div style={{
              backgroundColor: '#fef2f2',
              border: '1px solid #fecaca',
              borderRadius: '6px',
              padding: '1rem',
              marginBottom: '1.5rem'
            }}>
              <p style={{
                fontWeight: '600',
                marginBottom: '0.5rem',
                color: '#991b1b'
              }}>
                Erro técnico:
              </p>
              <pre style={{
                fontSize: '0.875rem',
                overflow: 'auto',
                color: '#7f1d1d',
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word'
              }}>
                {this.state.error?.message || 'Unknown error'}
              </pre>
            </div>

            <div style={{
              backgroundColor: '#f9fafb',
              borderRadius: '6px',
              padding: '1rem',
              marginBottom: '1rem'
            }}>
              <p style={{ fontWeight: '600', marginBottom: '0.5rem' }}>
                Para corrigir:
              </p>
              <ol style={{
                marginLeft: '1.5rem',
                fontSize: '0.875rem',
                color: '#374151'
              }}>
                <li>Abre o Supabase Dashboard</li>
                <li>Vai para SQL Editor</li>
                <li>Executa o ficheiro: <code style={{
                  backgroundColor: '#e5e7eb',
                  padding: '0.125rem 0.375rem',
                  borderRadius: '4px',
                  fontSize: '0.8125rem'
                }}>
                  supabase/migrations/20251226_subjects_system.sql
                </code></li>
                <li>Recarrega esta página</li>
              </ol>
            </div>

            <button
              onClick={() => window.location.reload()}
              style={{
                width: '100%',
                backgroundColor: '#2563eb',
                color: 'white',
                padding: '0.75rem',
                borderRadius: '6px',
                border: 'none',
                cursor: 'pointer',
                fontWeight: '500',
                fontSize: '0.875rem'
              }}
            >
              Recarregar Página
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
