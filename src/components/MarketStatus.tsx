'use client';
import { useEffect, useState } from 'react';

interface Exchange {
  code: string;
  open: number; // minuti dalla mezzanotte, ora di Roma
  close: number;
}

// Orari regolari lun–ven in ora italiana. Festività non gestite (fuori scope).
const EXCHANGES: Exchange[] = [
  { code: 'MIL', open: 9 * 60, close: 17 * 60 + 30 },
  { code: 'NY', open: 15 * 60 + 30, close: 22 * 60 },
];

export function isExchangeOpen(exchange: Exchange, now: Date): boolean {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Rome',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '';

  const weekday = get('weekday');
  if (weekday === 'Sat' || weekday === 'Sun') return false;

  const minutes = parseInt(get('hour'), 10) * 60 + parseInt(get('minute'), 10);
  return minutes >= exchange.open && minutes < exchange.close;
}

export default function MarketStatus() {
  const [now, setNow] = useState<Date | null>(null);

  // Primo aggiornamento via setTimeout(…, 0): niente setState sincrono nell'effetto (regola set-state-in-effect)
  useEffect(() => {
    const tick = () => setNow(new Date());
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, 30_000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, []);

  if (!now) return <span className="hidden md:block w-[152px]" aria-hidden="true" />;

  return (
    <span className="hidden md:flex items-center gap-3 font-mono text-[11px]">
      {EXCHANGES.map((ex) => {
        const open = isExchangeOpen(ex, now);
        return (
          <span key={ex.code} className={open ? 'text-positive' : 'text-fg-dim'}>
            {ex.code} {open ? 'APERTA' : 'CHIUSA'}
          </span>
        );
      })}
    </span>
  );
}
