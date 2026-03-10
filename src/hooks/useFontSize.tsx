import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from 'react';

export type FontSize = 'normal' | 'large';

interface FontSizeContextType {
  fontSize: FontSize;
  setFontSize: (size: FontSize) => void;
}

const FontSizeContext = createContext<FontSizeContextType | undefined>(undefined);

export const fontSizeOptions: { value: FontSize; label: string }[] = [
  { value: 'normal', label: 'Normal' },
  { value: 'large',  label: 'Grande' },
];

// Migrate old values from 3-option system
function migrateStoredValue(stored: string): FontSize {
  if (stored === 'compact') return 'normal';
  if (stored === 'normal') return 'large';
  if (stored === 'large') return 'large';
  return 'normal';
}

export function FontSizeProvider({ children }: { children: ReactNode }) {
  const [fontSize, setFontSizeState] = useState<FontSize>('normal');

  // Restore from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem('fontSize');
    if (stored) {
      setFontSizeState(migrateStoredValue(stored));
    }
  }, []);

  // Apply class to <html> whenever fontSize changes
  useEffect(() => {
    const html = document.documentElement;
    html.classList.remove('font-compact', 'font-normal', 'font-large');
    html.classList.add(`font-${fontSize}`);
    localStorage.setItem('fontSize', fontSize);
  }, [fontSize]);

  const setFontSize = useCallback((size: FontSize) => {
    setFontSizeState(size);
  }, []);

  return (
    <FontSizeContext.Provider value={{ fontSize, setFontSize }}>
      {children}
    </FontSizeContext.Provider>
  );
}

export function useFontSize() {
  const context = useContext(FontSizeContext);
  if (context === undefined) {
    throw new Error('useFontSize must be used within a FontSizeProvider');
  }
  return context;
}
