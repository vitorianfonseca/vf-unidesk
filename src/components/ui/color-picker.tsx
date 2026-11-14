import { useState, useRef, useCallback, useEffect, useMemo } from 'react';
import { Pipette, ChevronDown } from 'lucide-react';
import { cn, getCssColorAsHex } from '@/lib/utils';

interface ColorPickerProps {
  value: string;
  onChange: (color: string) => void;
  presetColors?: string[];
}

function hsvToHex(h: number, s: number, v: number): string {
  const c = v * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = v - c;
  let r = 0, g = 0, b = 0;

  if (h < 60) { r = c; g = x; b = 0; }
  else if (h < 120) { r = x; g = c; b = 0; }
  else if (h < 180) { r = 0; g = c; b = x; }
  else if (h < 240) { r = 0; g = x; b = c; }
  else if (h < 300) { r = x; g = 0; b = c; }
  else { r = c; g = 0; b = x; }

  const toHex = (n: number) => Math.round((n + m) * 255).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function hexToHsv(hex: string): { h: number; s: number; v: number } {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return { h: 0, s: 0, v: 0.5 };

  const r = parseInt(result[1], 16) / 255;
  const g = parseInt(result[2], 16) / 255;
  const b = parseInt(result[3], 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;

  let h = 0;
  if (d !== 0) {
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
    else if (max === g) h = ((b - r) / d + 2) * 60;
    else h = ((r - g) / d + 4) * 60;
  }

  return {
    h,
    s: max === 0 ? 0 : d / max,
    v: max,
  };
}

export function ColorPicker({ value, onChange, presetColors }: ColorPickerProps) {
  // Sem repetições: a cor do tema e a das aulas são a mesma e geravam chaves duplicadas.
  const themePresets = useMemo(() => Array.from(new Set([
    getCssColorAsHex('--primary'),
    getCssColorAsHex('--event-delivery', '#3B82F6'),
    getCssColorAsHex('--event-personal', '#14B8A6'),
    getCssColorAsHex('--success', '#10B981'),
    getCssColorAsHex('--warning', '#F59E0B'),
    getCssColorAsHex('--event-other', '#D9A740'),
    getCssColorAsHex('--destructive', '#EF4444'),
    getCssColorAsHex('--event-exam', '#E07070'),
    getCssColorAsHex('--event-meeting', '#A855F7'),
    getCssColorAsHex('--event-class', '#6B7280'),
    getCssColorAsHex('--foreground', '#4B5563'),
    getCssColorAsHex('--muted-foreground', '#9CA3AF'),
  ])), []);

  const resolvedPresets = presetColors || themePresets;
  const initialHsv = hexToHsv(value || '#3B82F6');
  const [hue, setHue] = useState(initialHsv.h);
  const [saturation, setSaturation] = useState(initialHsv.s);
  const [brightness, setBrightness] = useState(initialHsv.v);
  const [isDraggingGradient, setIsDraggingGradient] = useState(false);
  const [isDraggingHue, setIsDraggingHue] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  const gradientRef = useRef<HTMLDivElement>(null);
  const hueRef = useRef<HTMLDivElement>(null);

  const syncFromHex = useCallback((hex: string) => {
    const hsv = hexToHsv(hex);
    setHue(hsv.h);
    setSaturation(hsv.s);
    setBrightness(hsv.v);
  }, []);

  const updateColor = useCallback((h: number, s: number, v: number) => {
    onChange(hsvToHex(h, s, v));
  }, [onChange]);

  const handleGradientInteraction = useCallback((clientX: number, clientY: number) => {
    if (!gradientRef.current) return;
    const rect = gradientRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const y = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
    setSaturation(x);
    setBrightness(1 - y);
    updateColor(hue, x, 1 - y);
  }, [hue, updateColor]);

  const handleHueInteraction = useCallback((clientX: number) => {
    if (!hueRef.current) return;
    const rect = hueRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const newHue = x * 360;
    setHue(newHue);
    updateColor(newHue, saturation, brightness);
  }, [saturation, brightness, updateColor]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDraggingGradient) {
        e.preventDefault();
        handleGradientInteraction(e.clientX, e.clientY);
      }
      if (isDraggingHue) {
        e.preventDefault();
        handleHueInteraction(e.clientX);
      }
    };

    const handleMouseUp = () => {
      setIsDraggingGradient(false);
      setIsDraggingHue(false);
    };

    if (isDraggingGradient || isDraggingHue) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDraggingGradient, isDraggingHue, handleGradientInteraction, handleHueInteraction]);

  const currentColor = hsvToHex(hue, saturation, brightness);
  const pureHueColor = hsvToHex(hue, 1, 1);

  return (
    <div className="space-y-3">
      {/* Compact: color swatch + hex input + presets */}
      <div className="flex items-center gap-2">
        <div
          className="w-8 h-8 rounded-full border border-border shadow-sm transition-colors duration-150 shrink-0"
          style={{ backgroundColor: currentColor }}
        />
        <input
          type="text"
          value={currentColor.toUpperCase()}
          onChange={(e) => {
            let val = e.target.value.trim();
            if (!val.startsWith('#')) val = '#' + val;
            if (/^#[0-9A-Fa-f]{6}$/.test(val)) {
              syncFromHex(val);
              onChange(val.toLowerCase());
            }
          }}
          className="w-[5.5rem] h-8 px-2 text-xs font-mono uppercase bg-secondary border border-border rounded-full outline-none focus:ring-1 focus:ring-ring transition-all"
          maxLength={7}
          spellCheck={false}
        />
        <button
          type="button"
          className="h-8 px-2 text-xs text-muted-foreground hover:text-foreground bg-secondary border border-border rounded-full transition-all duration-150 hover:bg-secondary/80 active:scale-95"
          onClick={() => navigator.clipboard.writeText(currentColor.toUpperCase())}
          title="Copiar cor"
        >
          Copiar
        </button>
        <button
          type="button"
          className={cn(
            "ml-auto h-8 px-2.5 flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground bg-secondary border border-border rounded-full transition-all duration-200 hover:bg-secondary/80 active:scale-95",
            isExpanded && "bg-primary/10 border-primary/30 text-foreground"
          )}
          onClick={() => setIsExpanded(!isExpanded)}
        >
          <Pipette className="h-3.5 w-3.5" />
          <ChevronDown className={cn("h-3 w-3 transition-transform duration-200", isExpanded && "rotate-180")} />
        </button>
      </div>

      {/* Preset colors - always visible */}
      <div className="flex flex-wrap gap-1.5">
        {resolvedPresets.map((color) => (
          <button
            key={color}
            type="button"
            className={cn(
              "w-6 h-6 rounded-full border-2 transition-all duration-200 hover:scale-110",
              value === color ? "border-foreground scale-110 shadow-sm" : "border-transparent"
            )}
            style={{ backgroundColor: color }}
            onClick={() => {
              syncFromHex(color);
              onChange(color);
            }}
          />
        ))}
      </div>

      {/* Expanded: gradient picker */}
      {isExpanded && (
        <div className="space-y-3 animate-fade-in" style={{ animationDuration: '0.2s' }}>
          {/* Saturation/Brightness gradient */}
          <div
            ref={gradientRef}
            className="relative w-full h-32 rounded-[18px] cursor-crosshair overflow-hidden shadow-inner"
            style={{
              background: `linear-gradient(to bottom, transparent, #000), linear-gradient(to right, #fff, ${pureHueColor})`,
            }}
            onMouseDown={(e) => {
              setIsDraggingGradient(true);
              handleGradientInteraction(e.clientX, e.clientY);
            }}
          >
            <div
              className="absolute w-4 h-4 rounded-full border-2 border-white shadow-md -translate-x-1/2 -translate-y-1/2 pointer-events-none"
              style={{
                left: `${saturation * 100}%`,
                top: `${(1 - brightness) * 100}%`,
                boxShadow: '0 0 0 1px rgba(0,0,0,0.3), 0 2px 4px rgba(0,0,0,0.2)',
              }}
            />
          </div>

          {/* Hue slider */}
          <div
            ref={hueRef}
            className="relative w-full h-3 rounded-full"
            style={{
              background: 'linear-gradient(to right, #ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #ff00ff, #ff0000)',
            }}
            onMouseDown={(e) => {
              setIsDraggingHue(true);
              handleHueInteraction(e.clientX);
            }}
          >
            <div
              className="absolute w-4 h-4 rounded-full border-2 border-white shadow-md -translate-x-1/2 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{
                left: `${(hue / 360) * 100}%`,
                backgroundColor: pureHueColor,
                boxShadow: '0 0 0 1px rgba(0,0,0,0.3), 0 2px 4px rgba(0,0,0,0.2)',
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
