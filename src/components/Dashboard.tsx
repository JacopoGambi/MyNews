'use client';
import { useMarketData } from '@/hooks/useMarketData';
import { useNews } from '@/hooks/useNews';
import Header from './Header';
import TickerTape from './TickerTape';
import NewsFeed from './NewsFeed';
import MarketPanel from './MarketPanel';
import Footer from './Footer';

export default function Dashboard() {
  const { lastUpdated: marketUpdated, isDemo: marketDemo } = useMarketData();
  const { lastUpdated: newsUpdated, isDemo: newsDemo } = useNews();

  const lastUpdated = marketUpdated || newsUpdated;
  const isDemo = marketDemo && newsDemo;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header + ticker restano fissi insieme (52px + 36px = 88px; l'aside usa top-[104px] = 88px + 16px di respiro) */}
      <div className="sticky top-0 z-50">
        <Header lastUpdated={lastUpdated} isDemo={isDemo} />
        <TickerTape />
      </div>

      <main className="flex-1 w-full max-w-[1400px] mx-auto px-4 sm:px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6">
          {/* Su mobile i mercati stanno sopra le notizie; su desktop a destra */}
          <aside className="order-1 lg:order-2 lg:col-span-4">
            <div className="lg:sticky lg:top-[104px] lg:max-h-[calc(100vh-120px)] lg:overflow-y-auto">
              <MarketPanel />
            </div>
          </aside>
          <div className="order-2 lg:order-1 lg:col-span-8">
            <NewsFeed />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
