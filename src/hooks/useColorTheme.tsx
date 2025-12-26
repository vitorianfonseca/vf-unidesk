import { createContext, useContext, useEffect, useState, ReactNode } from 'react';

export type ColorTheme = 'default' | 'salute' | 'carmine' | 'sage' | 'vista';

interface ColorThemeContextType {
  colorTheme: ColorTheme;
  setColorTheme: (theme: ColorTheme) => void;
}

const ColorThemeContext = createContext<ColorThemeContextType | undefined>(undefined);

export const colorThemeOptions: { value: ColorTheme; label: string; color: string }[] = [
  { value: 'default', label: 'Lime', color: 'hsl(62, 91%, 47%)' },
  { value: 'salute', label: 'Salute', color: 'hsl(220, 18%, 21%)' },
  { value: 'carmine', label: 'Carmine', color: 'hsl(347, 51%, 52%)' },
  { value: 'sage', label: 'Sage', color: 'hsl(90, 18%, 70%)' },
  { value: 'vista', label: 'Vista Blue', color: 'hsl(218, 54%, 66%)' },
];

export function ColorThemeProvider({ children }: { children: ReactNode }) {
  const [colorTheme, setColorTheme] = useState<ColorTheme>('default');

  useEffect(() => {
    const stored = localStorage.getItem('colorTheme') as ColorTheme | null;
    if (stored && colorThemeOptions.some(opt => opt.value === stored)) {
      setColorTheme(stored);
    }
  }, []);

  useEffect(() => {
    const root = window.document.documentElement;
    
    // Remove all theme classes
    root.classList.remove('theme-default', 'theme-salute', 'theme-carmine', 'theme-sage', 'theme-vista');
    
    // Add current theme class
    root.classList.add(`theme-${colorTheme}`);
    localStorage.setItem('colorTheme', colorTheme);
  }, [colorTheme]);

  return (
    <ColorThemeContext.Provider value={{ colorTheme, setColorTheme }}>
      {children}
    </ColorThemeContext.Provider>
  );
}

export function useColorTheme() {
  const context = useContext(ColorThemeContext);
  if (context === undefined) {
    throw new Error('useColorTheme must be used within a ColorThemeProvider');
  }
  return context;
}
