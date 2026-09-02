'use client';
import { useEffect, useState } from 'react';

function formatClock(date: Date): string {
  return date.toLocaleTimeString('it-IT', {
    timeZone: 'Europe/Rome',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  });
}

// Orologio HH:MM:SS su fuso Europe/Rome. Render vuoto fino al mount per evitare mismatch di idratazione.
// Il primo aggiornamento passa da setTimeout(…, 0): niente setState sincrono nell'effetto (regola set-state-in-effect).
export default function LiveClock() {
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    const tick = () => setTime(formatClock(new Date()));
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, 1000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, []);

  if (!time) return <span className="font-mono text-xs tabular-nums w-[64px]" aria-hidden="true" />;

  return (
    <time className="font-mono text-xs tabular-nums text-fg" aria-label="Ora corrente">
      {time}
    </time>
  );
}
