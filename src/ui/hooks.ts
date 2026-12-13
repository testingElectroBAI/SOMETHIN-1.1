import { useEffect, useState } from 'react';

/** Re-renders the caller every `ms` while `enabled`, returning the current time. */
export function useNow(ms: number, enabled = true): number {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (!enabled) return;
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(id);
  }, [ms, enabled]);
  return enabled ? now : Date.now();
}
