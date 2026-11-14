import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from 'react';

export type ColorTheme = 'default' | 'custom';

interface ColorThemeContextType {
  colorTheme: ColorTheme;
  setColorTheme: (theme: ColorTheme) => void;
  customColor: string;
  setCustomColor: (hex: string) => void;
}

const ColorThemeContext = createContext<ColorThemeContextType | undefined>(undefined);

export const colorThemeOptions: { value: ColorTheme; label: string; color: string }[] = [
  { value: 'default', label: 'Lime', color: 'hsl(62, 91%, 47%)' },
  { value: 'custom', label: 'Custom', color: '' },
];

// --- helpers ---

function hexToHsl(hex: string): { h: number; s: number; l: number } {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return { h: 0, s: 0, l: 50 };

  const r = parseInt(result[1], 16) / 255;
  const g = parseInt(result[2], 16) / 255;
  const b = parseInt(result[3], 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0, s = 0;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
    else if (max === g) h = ((b - r) / d + 2) * 60;
    else h = ((r - g) / d + 4) * 60;
  }

  return {
    h: Math.round(h),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

/** Luminância relativa WCAG de uma cor `#rrggbb` (0 = preto, 1 = branco). */
function relativeLuminance(hex: string): number {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return 1;
  const [r, g, b] = [result[1], result[2], result[3]].map((part) => {
    const c = parseInt(part, 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

const CUSTOM_PROPS = [
  '--primary', '--primary-foreground',
  '--accent', '--accent-foreground',
  '--sidebar-primary', '--sidebar-primary-foreground',
  '--sidebar-accent', '--sidebar-ring', '--ring',
  '--color-active-indicator', '--color-primary-soft',
];

function applyCustomColor(hex: string) {
  const { h, s, l } = hexToHsl(hex);
  const root = document.documentElement;
  // Pela luminância real da cor: a luminosidade HSL punha letra branca sobre amarelo.
  const fg = relativeLuminance(hex) > 0.36 ? `${h} 50% 15%` : `0 0% 100%`;
  const accentL = Math.min(l + 8, 92);
  const sidebarAccentS = Math.max(s - 20, 15);
  const sidebarAccentL = Math.min(l + 32, 97);
  const ringL = Math.max(l - 8, 25);

  root.style.setProperty('--primary', `${h} ${s}% ${l}%`);
  root.style.setProperty('--primary-foreground', fg);
  root.style.setProperty('--accent', `${h} ${s}% ${accentL}%`);
  root.style.setProperty('--accent-foreground', fg);
  root.style.setProperty('--sidebar-primary', `${h} ${s}% ${l}%`);
  root.style.setProperty('--sidebar-primary-foreground', fg);
  root.style.setProperty('--sidebar-accent', `${h} ${sidebarAccentS}% ${sidebarAccentL}%`);
  root.style.setProperty('--sidebar-ring', `${h} ${s}% ${l}%`);
  root.style.setProperty('--ring', `${h} ${s}% ${ringL}%`);
  root.style.setProperty('--color-active-indicator', `hsl(${h} ${s}% ${l}%)`);
  root.style.setProperty('--color-primary-soft', `hsl(${h} ${s}% ${l}% / 0.08)`);
}

function clearCustomColor() {
  const root = document.documentElement;
  CUSTOM_PROPS.forEach(p => root.style.removeProperty(p));
}

// ---

export function ColorThemeProvider({ children }: { children: ReactNode }) {
  const [colorTheme, setColorThemeState] = useState<ColorTheme>('default');
  const [customColor, setCustomColorState] = useState<string>('#3B82F6');

  // Restore from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem('colorTheme') as ColorTheme | null;
    const storedCustom = localStorage.getItem('customColorHex');
    if (storedCustom) setCustomColorState(storedCustom);
    if (stored && colorThemeOptions.some(opt => opt.value === stored)) {
      setColorThemeState(stored);
    }
  }, []);

  // Apply theme class or custom CSS vars whenever theme/customColor changes
  useEffect(() => {
    const root = document.documentElement;
    const allClasses = colorThemeOptions
      .filter(o => o.value !== 'custom')
      .map(o => `theme-${o.value}`);

    root.classList.remove(...allClasses);

    if (colorTheme === 'custom') {
      applyCustomColor(customColor);
      root.classList.add('theme-default'); // base class fallback
    } else {
      clearCustomColor();
      root.classList.add(`theme-${colorTheme}`);
    }

    localStorage.setItem('colorTheme', colorTheme);
  }, [colorTheme, customColor]);

  const setColorTheme = useCallback((theme: ColorTheme) => {
    setColorThemeState(theme);
  }, []);

  const setCustomColor = useCallback((hex: string) => {
    setCustomColorState(hex);
    localStorage.setItem('customColorHex', hex);
    // If not already in custom mode, switch to it
    setColorThemeState('custom');
  }, []);

  return (
    <ColorThemeContext.Provider value={{ colorTheme, setColorTheme, customColor, setCustomColor }}>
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
