'use client';
import { useState } from 'react';
import { useNews } from '@/hooks/useNews';
import type { NewsCategory } from '@/lib/types';
import NewsCard from './NewsCard';
import ErrorBanner from './ErrorBanner';
import { SkeletonNewsHero, SkeletonNewsRow } from './SkeletonCard';

type Tab = NewsCategory | 'all';

const TABS: Array<{ label: string; value: Tab }> = [
  { label: 'Tutti', value: 'all' },
  { label: 'Mercati', value: 'Mercati' },
  { label: 'Geopolitica', value: 'Geopolitica' },
  { label: 'Banche Centrali', value: 'Banche Centrali' },
  { label: 'Earnings', value: 'Earnings' },
  { label: 'Macro', value: 'Macro' },
];

export default function NewsFeed() {
  const [activeTab, setActiveTab] = useState<Tab>('all');
  const { news, isLoading, error } = useNews();

  const filtered = activeTab === 'all' ? news : news.filter((n) => n.category === activeTab);
  // Hero solo nella vista "Tutti"
  const hero = activeTab === 'all' ? filtered[0] : undefined;
  const rest = hero ? filtered.slice(1) : filtered;

  return (
    <section aria-labelledby="news-heading" className="animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
        <h2 id="news-heading" className="label-mono flex items-center gap-2">
          Notizie
          {!isLoading && (
            <span className="text-fg-dim tabular-nums normal-case tracking-normal">({filtered.length})</span>
          )}
        </h2>

        <div role="tablist" aria-label="Filtra per categoria" className="flex gap-1 overflow-x-auto scrollbar-hide -mx-4 px-4 sm:mx-0 sm:px-0">
          {TABS.map((tab) => {
            const active = activeTab === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.value)}
                className={`shrink-0 px-2.5 py-1.5 font-mono text-[11px] uppercase tracking-wider border-b-2 transition-colors ${
                  active
                    ? 'text-fg border-accent'
                    : 'text-fg-dim border-transparent hover:text-fg-muted'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {error && (
        <ErrorBanner className="mb-4">
          Notizie non disponibili — mostrate le ultime caricate
        </ErrorBanner>
      )}

      {isLoading ? (
        <div>
          <div className="pb-6 mb-2 border-b border-border">
            <SkeletonNewsHero />
          </div>
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="border-b border-border last:border-b-0">
              <SkeletonNewsRow />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <p className="py-16 text-center font-mono text-xs text-fg-dim">
          Nessuna notizia in questa categoria.
        </p>
      ) : (
        <div>
          {hero && (
            <div className="pb-6 mb-2 border-b border-border">
              <NewsCard news={hero} isHero />
            </div>
          )}
          {rest.map((item) => (
            <div key={item.id} className="border-b border-border last:border-b-0">
              <NewsCard news={item} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
