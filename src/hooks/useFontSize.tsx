import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from 'react';

export type FontSize = 'compact' | 'normal' | 'large';

interface FontSizeContextType {
  fontSize: FontSize;
  setFontSize: (size: FontSize) => void;
}

const FontSizeContext = createContext<FontSizeContextType | undefined>(undefined);

export const fontSizeOptions: { value: FontSize; label: string }[] = [
  { value: 'compact', label: 'Compacto' },
  { value: 'normal',  label: 'Normal'   },
  { value: 'large',   label: 'Grande'   },
];

export function FontSizeProvider({ children }: { children: ReactNode }) {
  const [fontSize, setFontSizeState] = useState<FontSize>('normal');

  // Restore from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem('fontSize') as FontSize | null;
    if (stored && fontSizeOptions.some(o => o.value === stored)) {
      setFontSizeState(stored);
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
