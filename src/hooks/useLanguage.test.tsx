import { describe, it, expect } from 'vitest';
import { render, screen } from '@/test/test-utils';
import { LanguageProvider, useLanguage } from '@/hooks/useLanguage';

// Node 22+ expõe um `localStorage` global experimental que conflita com o do
// jsdom (requer --localstorage-file); mesmo mock usado em src/lib/logger.test.ts.
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => store[key] ?? null,
    setItem: (key: string, value: string) => {
      store[key] = value;
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    },
  };
})();
Object.defineProperty(globalThis, 'localStorage', { value: localStorageMock, writable: true });

function Probe() {
  const { t } = useLanguage();
  return <span data-testid="saida">{t('chave.que.nao.existe')}</span>;
}

describe('useLanguage', () => {
  it('devolve a própria chave quando não há tradução, em vez de rebentar', () => {
    render(
      <LanguageProvider>
        <Probe />
      </LanguageProvider>
    );

    expect(screen.getByTestId('saida')).toHaveTextContent('chave.que.nao.existe');
  });
});
