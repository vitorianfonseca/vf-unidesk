import React from 'react';
import * as Sentry from '@sentry/react';
import { AlertCircle, RefreshCw, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

interface Props {
  children: React.ReactNode;
  pageName?: string;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class PageErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    if (import.meta.env.DEV) {
      console.error(`Page error in ${this.props.pageName || 'page'}:`, error, errorInfo);
    }
    Sentry.captureException(error, {
      extra: { pageName: this.props.pageName, componentStack: errorInfo.componentStack },
    });
  }

  handleReload = () => {
    window.location.reload();
  };

  handleGoHome = () => {
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[60vh] flex items-center justify-center p-6">
          <Card className="max-w-md w-full p-8 text-center border-destructive/30">
            <div className="mx-auto w-12 h-12 rounded-full bg-destructive/10 flex items-center justify-center mb-4">
              <AlertCircle className="h-6 w-6 text-destructive" />
            </div>

            <h2 className="text-xl font-semibold text-foreground mb-2">
              {this.props.pageName
                ? `Erro na página ${this.props.pageName}`
                : 'Ocorreu um erro nesta página'}
            </h2>

            <p className="text-muted-foreground mb-6">
              Não foi possível carregar esta página. Tenta recarregar ou voltar ao início.
            </p>

            {import.meta.env.DEV && this.state.error && (
              <div className="bg-muted rounded-lg p-4 mb-6 text-left">
                <p className="text-xs font-medium text-muted-foreground mb-1">
                  Detalhes do erro (apenas em desenvolvimento):
                </p>
                <pre className="text-xs overflow-auto max-h-32 text-destructive">
                  {this.state.error.message}
                  {this.state.error.stack && (
                    <>
                      {'\n\n'}
                      {this.state.error.stack}
                    </>
                  )}
                </pre>
              </div>
            )}

            <div className="flex gap-3 justify-center">
              <Button variant="outline" onClick={this.handleGoHome} className="gap-2">
                <Home className="h-4 w-4" />
                Ir para início
              </Button>
              <Button onClick={this.handleReload} className="gap-2">
                <RefreshCw className="h-4 w-4" />
                Recarregar
              </Button>
            </div>
          </Card>
        </div>
      );
    }

    return this.props.children;
  }
}
