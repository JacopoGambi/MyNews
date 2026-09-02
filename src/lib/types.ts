export interface MarketItem {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  category: 'index' | 'commodity' | 'crypto' | 'currency';
}

export interface NewsItem {
  id: string;
  title: string;
  description: string;
  source: string;
  url: string;
  publishedAt: string;
  category: NewsCategory;
  impact: 'high' | 'medium' | 'low';
  imageUrl?: string;
}

export type NewsCategory = 'Mercati' | 'Geopolitica' | 'Banche Centrali' | 'Earnings' | 'Macro';

export interface ApiResponse<T> {
  data: T;
  isDemo: boolean;
  lastUpdated: string;
}

// Mappa simbolo interno → prezzi 1G ordinati cronologicamente (solo forma, nessuna valuta)
export type SparklineMap = Record<string, number[]>;
