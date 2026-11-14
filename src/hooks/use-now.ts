import { useEffect, useState } from 'react';

/** A hora atual, atualizada de `intervalMs` em `intervalMs`, para contagens e "a decorrer". */
export function useNow(intervalMs = 30_000): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);
  return now;
}
