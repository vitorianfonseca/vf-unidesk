import type { PointerEvent } from 'react';

const MAX_DEG = 5;

/** Inclina um elemento com a classe `tilt` na direção do rato. Só rato; o toque fica quieto. */
export function useTilt() {
  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== 'mouse') return;
    const el = event.currentTarget;
    const rect = el.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    el.style.setProperty('--tilt-y', `${(x * MAX_DEG * 2).toFixed(2)}deg`);
    el.style.setProperty('--tilt-x', `${(-y * MAX_DEG * 2).toFixed(2)}deg`);
    el.style.setProperty('--tilt-lift', '-4px');
  };
  const onPointerLeave = (event: PointerEvent<HTMLElement>) => {
    const el = event.currentTarget;
    el.style.setProperty('--tilt-x', '0deg');
    el.style.setProperty('--tilt-y', '0deg');
    el.style.setProperty('--tilt-lift', '0px');
  };
  return { onPointerMove, onPointerLeave };
}
