import { describe, it, expect, beforeEach } from 'vitest';
import { applyCustomColor, clearCustomColor, contrastRatio, readableInkOn } from './useColorTheme';

const INK = '#16170F';
const PAPER = '#FFFFFF';

function hslVarToHex(value: string): string {
  const [h, s, l] = value.replace(/%/g, '').split(/\s+/).map(Number);
  const a = (s / 100) * Math.min(l / 100, 1 - l / 100);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const c = l / 100 - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * c).toString(16).padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

describe('readableInkOn', () => {
  it('escolhe tinta sobre o marcador lima', () => {
    expect(readableInkOn('#D7EB3C')).toBe('ink');
  });

  it('escolhe papel sobre um azul escuro', () => {
    expect(readableInkOn('#1E3A8A')).toBe('paper');
  });

  it('escolhe tinta sobre amarelo, que a regra antiga por luminosidade HSL falhava', () => {
    expect(readableInkOn('#FACC15')).toBe('ink');
  });

  it('não rebenta com um valor inválido', () => {
    expect(readableInkOn('azul')).toBe('ink');
  });
});

describe('contrastRatio', () => {
  it('dá 21 entre preto e branco', () => {
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 0);
  });
});

describe('applyCustomColor', () => {
  beforeEach(() => {
    clearCustomColor();
  });

  it.each(['#1E3A8A', '#D7EB3C', '#FACC15', '#EC4899', '#0F766E', '#000000', '#FFFFFF'])(
    'deixa o texto legível sobre %s',
    (hex) => {
      applyCustomColor(hex);
      const style = document.documentElement.style;
      const primary = hslVarToHex(style.getPropertyValue('--primary'));
      const foreground = hslVarToHex(style.getPropertyValue('--primary-foreground'));
      expect(contrastRatio(primary, foreground)).toBeGreaterThanOrEqual(4.5);
    },
  );

  it('gera uma tinta de marca legível sobre a folha clara', () => {
    for (const hex of ['#FACC15', '#1E3A8A', '#EC4899', '#FFFFFF']) {
      applyCustomColor(hex);
      const ink = hslVarToHex(document.documentElement.style.getPropertyValue('--primary-ink-light'));
      expect(contrastRatio(ink, PAPER)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('gera uma tinta de marca legível sobre a folha escura', () => {
    for (const hex of ['#FACC15', '#1E3A8A', '#EC4899', '#000000']) {
      applyCustomColor(hex);
      const ink = hslVarToHex(document.documentElement.style.getPropertyValue('--primary-ink-dark'));
      expect(contrastRatio(ink, '#1C1D18')).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('clearCustomColor devolve o controlo à folha de estilos', () => {
    applyCustomColor('#1E3A8A');
    clearCustomColor();
    expect(document.documentElement.style.getPropertyValue('--primary')).toBe('');
    expect(document.documentElement.style.getPropertyValue('--primary-ink-light')).toBe('');
    expect(document.documentElement.style.getPropertyValue('--brand-h')).toBe('');
  });

  it('usa a tinta da casa quando o fundo é claro', () => {
    applyCustomColor('#D7EB3C');
    const fg = hslVarToHex(document.documentElement.style.getPropertyValue('--primary-foreground'));
    expect(contrastRatio(fg, INK)).toBeLessThan(1.3);
  });
});
