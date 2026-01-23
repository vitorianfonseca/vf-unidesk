import { createContext, useContext, useEffect, useState, ReactNode } from 'react';

export type ColorTheme = 'default' | 'salute' | 'sky' | 'blush' | 'ruby' | 'violet';

interface ColorThemeContextType {
  colorTheme: ColorTheme;
  setColorTheme: (theme: ColorTheme) => void;
}

const ColorThemeContext = createContext<ColorThemeContextType | undefined>(undefined);

export const colorThemeOptions: { value: ColorTheme; label: string; color: string }[] = [
  { value: 'default', label: 'Lime', color: 'hsl(62, 91%, 47%)' },
  { value: 'salute', label: 'Salute', color: 'hsl(220, 18%, 21%)' },
  { value: 'sky', label: 'Sky', color: 'hsl(199, 95%, 78%)' },
  { value: 'blush', label: 'Blush', color: 'hsl(350, 90%, 85%)' },
  { value: 'ruby', label: 'Ruby', color: 'hsl(0, 72%, 51%)' },
  { value: 'violet', label: 'Violet', color: 'hsl(270, 70%, 60%)' },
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
    root.classList.remove('theme-default', 'theme-salute', 'theme-sky', 'theme-blush', 'theme-ruby', 'theme-violet');
    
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
