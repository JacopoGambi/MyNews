'use client';
import { useState } from 'react';
import type { MarketItem } from '@/lib/types';
import { formatPrice, formatPercent } from '@/lib/format';
import { usePriceFlash } from '@/hooks/usePriceFlash';
import Sparkline from './Sparkline';
import MarketChartModal from './MarketChartModal';

interface MarketRowProps {
  item: MarketItem;
  sparkline?: number[];
  variant?: 'row' | 'card';
}

export default function MarketRow({ item, sparkline = [], variant = 'row' }: MarketRowProps) {
  const [open, setOpen] = useState(false);
  const flash = usePriceFlash(item.price);

  const positive = item.changePercent > 0;
  const neutral = item.changePercent === 0;
  const changeColor = neutral ? 'text-fg-muted' : positive ? 'text-positive' : 'text-negative';
  const flashClass = flash === 'up' ? 'flash-up' : flash === 'down' ? 'flash-down' : '';

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setOpen(true);
    }
  };

  const modal = open && <MarketChartModal item={item} onClose={() => setOpen(false)} />;

  // Variante card: scroll orizzontale su mobile
  if (variant === 'card') {
    return (
      <>
        <div
          role="button"
          tabIndex={0}
          onClick={() => setOpen(true)}
          onKeyDown={onKeyDown}
          aria-label={`${item.name}, apri grafico`}
          className={`snap-start shrink-0 w-[150px] rounded-md border border-border bg-surface p-3 cursor-pointer hover:bg-surface-2 hover:border-border-strong transition-colors ${flashClass}`}
        >
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-[13px] font-medium truncate">{item.name}</span>
            <span className="font-mono text-[10px] text-fg-dim">{item.symbol}</span>
          </div>
          <div className="my-2 h-6">
            <Sparkline points={sparkline} width={126} height={24} positive={neutral || positive} />
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-mono text-[13px] tabular-nums">{formatPrice(item.price, item.category)}</span>
            <span className={`font-mono text-xs tabular-nums ${changeColor}`}>{formatPercent(item.changePercent)}</span>
          </div>
        </div>
        {modal}
      </>
    );
  }

  // Variante riga: pannello desktop
  return (
    <>
      <div
        role="button"
        tabIndex={0}
        onClick={() => setOpen(true)}
        onKeyDown={onKeyDown}
        aria-label={`${item.name}, apri grafico`}
        className={`grid grid-cols-[1fr_72px_auto] items-center gap-3 px-3 py-2.5 cursor-pointer hover:bg-surface-2 transition-colors ${flashClass}`}
      >
        <div className="min-w-0">
          <p className="text-[13px] font-medium truncate">{item.name}</p>
          <p className="font-mono text-[10px] text-fg-dim">{item.symbol}</p>
        </div>
        <Sparkline points={sparkline} positive={neutral || positive} />
        <div className="text-right">
          <p className="font-mono text-[13px] tabular-nums">{formatPrice(item.price, item.category)}</p>
          <p className={`font-mono text-xs tabular-nums ${changeColor}`}>{formatPercent(item.changePercent)}</p>
        </div>
      </div>
      {modal}
    </>
  );
}
