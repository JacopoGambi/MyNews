'use client';
import Image from 'next/image';
import { formatTime } from '@/lib/format';
import LiveClock from './LiveClock';
import MarketStatus from './MarketStatus';

interface HeaderProps {
  lastUpdated: string | null;
  isDemo: boolean;
}

export default function Header({ lastUpdated, isDemo }: HeaderProps) {
  return (
    <header className="bg-surface/90 backdrop-blur border-b border-border">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 h-[52px] flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 min-w-0">
          <Image src="/favicon.ico" alt="" width={24} height={24} />
          <div className="min-w-0">
            <h1 className="font-mono text-sm font-semibold tracking-[0.12em] leading-none">MY NEWS</h1>
            <p className="hidden sm:block text-[11px] text-fg-dim leading-none mt-1 truncate">
              by Jacopo Gambi — Decisioni informate, ogni giorno
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 sm:gap-4">
          <MarketStatus />
          <LiveClock />
          {lastUpdated && (
            <span className="hidden sm:flex items-center gap-1.5 font-mono text-[11px] text-fg-dim">
              <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" aria-hidden="true" />
              LIVE {formatTime(lastUpdated)}
            </span>
          )}
          {isDemo && (
            <span className="px-1.5 py-0.5 font-mono text-[10px] font-semibold rounded-sm bg-accent/15 text-accent border border-accent/30">
              DEMO
            </span>
          )}
        </div>
      </div>
    </header>
  );
}
