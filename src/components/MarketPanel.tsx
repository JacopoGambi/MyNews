'use client';
import { useMarketData } from '@/hooks/useMarketData';
import { useSparklines } from '@/hooks/useSparklines';
import { CATEGORY_ORDER, CATEGORY_LABELS } from '@/lib/marketSymbols';
import { formatTime } from '@/lib/format';
import MarketRow from './MarketRow';
import ErrorBanner from './ErrorBanner';
import { SkeletonMarketRow, SkeletonMarketCard } from './SkeletonCard';

export default function MarketPanel() {
  const { marketData, isLoading, error, lastUpdated } = useMarketData();
  const { sparklines } = useSparklines();

  return (
    <section aria-labelledby="market-heading" className="animate-fade-in">
      <div className="flex items-center justify-between mb-3">
        <h2 id="market-heading" className="label-mono">Mercati</h2>
        <span className="font-mono text-[11px] text-fg-dim tabular-nums">
          {[
            marketData.length > 0 && `${marketData.length} asset`,
            lastUpdated && `agg. ${formatTime(lastUpdated)}`,
          ].filter(Boolean).join(' · ')}
        </span>
      </div>

      {error && (
        <ErrorBanner className="mb-3">
          Dati di mercato non disponibili — mostrati ultimi valori
        </ErrorBanner>
      )}

      {/* Mobile / tablet: card in scroll orizzontale */}
      <div className="lg:hidden flex gap-3 overflow-x-auto snap-x snap-mandatory pb-2 scrollbar-hide -mx-4 px-4 sm:-mx-6 sm:px-6">
        {isLoading
          ? Array.from({ length: 6 }).map((_, i) => <SkeletonMarketCard key={i} />)
          : marketData.map((item) => (
              <MarketRow key={item.symbol} item={item} sparkline={sparklines[item.symbol]} variant="card" />
            ))}
      </div>

      {/* Desktop: pannello raggruppato per categoria */}
      <div className="hidden lg:block rounded-md border border-border bg-surface py-1">
        {isLoading
          ? Array.from({ length: 12 }).map((_, i) => <SkeletonMarketRow key={i} />)
          : CATEGORY_ORDER.map((cat) => {
              const items = marketData.filter((m) => m.category === cat);
              if (items.length === 0) return null;
              return (
                <div key={cat}>
                  <p className="label-mono px-3 pt-3 pb-2 border-b border-border">{CATEGORY_LABELS[cat]}</p>
                  {items.map((item) => (
                    <MarketRow key={item.symbol} item={item} sparkline={sparklines[item.symbol]} />
                  ))}
                </div>
              );
            })}
      </div>
    </section>
  );
}
