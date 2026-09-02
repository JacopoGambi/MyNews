'use client';
import { useState } from 'react';
import { useMarketData } from '@/hooks/useMarketData';
import { formatPrice, formatPercent } from '@/lib/format';
import type { MarketItem } from '@/lib/types';
import MarketChartModal from './MarketChartModal';
import { SkeletonTicker } from './SkeletonCard';

export default function TickerTape() {
  const { marketData, isLoading } = useMarketData();
  const [selected, setSelected] = useState<MarketItem | null>(null);

  if (isLoading || marketData.length === 0) return <SkeletonTicker />;

  // La lista è renderizzata due volte: la copia è nascosta agli screen reader e non focusabile
  const renderList = (isCopy: boolean) => (
    <ul className="flex shrink-0 items-center" aria-hidden={isCopy || undefined}>
      {marketData.map((item) => {
        const positive = item.changePercent > 0;
        const neutral = item.changePercent === 0;
        const changeColor = neutral ? 'text-fg-dim' : positive ? 'text-positive' : 'text-negative';
        return (
          <li key={item.symbol} className="flex items-center">
            <button
              type="button"
              onClick={() => setSelected(item)}
              tabIndex={isCopy ? -1 : 0}
              className="flex items-center gap-2 px-4 h-9 font-mono text-xs whitespace-nowrap hover:bg-surface-2 transition-colors focus-visible:outline-none focus-visible:bg-surface-2"
            >
              <span className="text-fg-muted uppercase">{item.name}</span>
              <span className="tabular-nums">{formatPrice(item.price, item.category)}</span>
              <span className={`tabular-nums ${changeColor}`}>{formatPercent(item.changePercent)}</span>
            </button>
            <span className="text-border-strong select-none" aria-hidden="true">│</span>
          </li>
        );
      })}
    </ul>
  );

  return (
    <>
      <div className="h-9 border-b border-border bg-surface overflow-hidden" role="marquee" aria-label="Prezzi di mercato">
        <div className="ticker-track flex w-max">
          {renderList(false)}
          {renderList(true)}
        </div>
      </div>
      {selected && <MarketChartModal item={selected} onClose={() => setSelected(null)} />}
    </>
  );
}
