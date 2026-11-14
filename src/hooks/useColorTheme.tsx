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
  { value: 'default', label: 'Lima', color: '#D7EB3C' },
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

function hslToHex(h: number, s: number, l: number): string {
  const a = (s / 100) * Math.min(l / 100, 1 - l / 100);
  const channel = (n: number) => {
    const k = (n + h / 30) % 12;
    const c = l / 100 - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * c).toString(16).padStart(2, '0');
  };
  return `#${channel(0)}${channel(8)}${channel(4)}`;
}

/** Luminância relativa WCAG 2.x de uma cor `#rrggbb`. */
function luminance(hex: string): number {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return 1;
  const [r, g, b] = [result[1], result[2], result[3]].map((part) => {
    const c = parseInt(part, 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Contraste WCAG entre duas cores `#rrggbb` (1 a 21). */
export function contrastRatio(a: string, b: string): number {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

// A tinta e o papel da casa (ver src/styles/tokens.css).
const INK_HEX = '#16170F';
const INK_HSL = '68 21% 7%';
const PAPER_HEX = '#FFFFFF';
const PAPER_HSL = '0 0% 100%';
const SHEET_LIGHT = '#FFFFFF';
const SHEET_DARK = '#1C1D18';
const AA = 4.5;

/**
 * Que cor de letra se lê melhor sobre `hex`: a tinta ou o papel.
 * Decide pelo contraste real, não pela luminosidade HSL — essa dizia que o
 * amarelo era "escuro" e punha-lhe letra branca.
 */
export function readableInkOn(hex: string): 'ink' | 'paper' {
  return contrastRatio(hex, INK_HEX) >= contrastRatio(hex, PAPER_HEX) ? 'ink' : 'paper';
}

/** Move a luminosidade de uma cor até passar AA contra `against`. */
function shadeUntilReadable(h: number, s: number, startL: number, step: number, against: string): string {
  let l = startL;
  while (l > 0 && l < 100 && contrastRatio(hslToHex(h, s, l), against) < AA) l += step;
  return `${h} ${s}% ${Math.max(0, Math.min(100, l))}%`;
}

const CUSTOM_PROPS = [
  '--primary', '--primary-foreground',
  '--primary-ink-light', '--primary-ink-dark',
  '--brand-h',
];

export function applyCustomColor(hex: string) {
  const { h, s, l: pickedL } = hexToHsl(hex);
  const root = document.documentElement;

  // Tons médios não chegam a AA nem com tinta nem com papel: afasta-se a cor
  // um pouco na direção que ajuda, em vez de deixar o texto ilegível.
  const ink = readableInkOn(hex);
  let l = pickedL;
  const against = ink === 'ink' ? INK_HEX : PAPER_HEX;
  const step = ink === 'ink' ? 1 : -1;
  while (l > 0 && l < 100 && contrastRatio(hslToHex(h, s, l), against) < AA) l += step;

  // Sem saturação o matiz é arbitrário: o realce fica neutro.
  const inkS = s < 8 ? 0 : Math.max(s, 45);

  root.style.setProperty('--primary', `${h} ${s}% ${l}%`);
  root.style.setProperty('--primary-foreground', ink === 'ink' ? INK_HSL : PAPER_HSL);
  root.style.setProperty('--primary-ink-light', shadeUntilReadable(h, inkS, Math.min(l, 40), -1, SHEET_LIGHT));
  root.style.setProperty('--primary-ink-dark', shadeUntilReadable(h, inkS, Math.max(l, 62), 1, SHEET_DARK));
  root.style.setProperty('--brand-h', String(h));
}

export function clearCustomColor() {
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
