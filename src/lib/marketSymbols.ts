import type { MarketItem } from './types';

export interface YahooSymbol {
  yahoo: string;
  symbol: string;
  name: string;
  category: MarketItem['category'];
  needsConversion: boolean; // true = prezzo in USD, convertire in EUR
}

// Simboli Yahoo Finance (indici, materie prime, valute)
export const YAHOO_SYMBOLS: YahooSymbol[] = [
  // Indici — quotati nella propria valuta
  { yahoo: '^GSPC', symbol: 'SPX', name: 'S&P 500', category: 'index', needsConversion: true },
  { yahoo: '^IXIC', symbol: 'IXIC', name: 'NASDAQ', category: 'index', needsConversion: true },
  { yahoo: 'FTSEMIB.MI', symbol: 'FTSEMIB', name: 'FTSE MIB', category: 'index', needsConversion: false }, // già in EUR
  { yahoo: '^GDAXI', symbol: 'GDAXI', name: 'DAX', category: 'index', needsConversion: false }, // già in EUR
  { yahoo: '^N225', symbol: 'N225', name: 'Nikkei 225', category: 'index', needsConversion: true }, // JPY, convertito via USD
  // Materie prime — quotate in USD
  { yahoo: 'GC=F', symbol: 'GC=F', name: 'Oro', category: 'commodity', needsConversion: true },
  { yahoo: 'CL=F', symbol: 'CL=F', name: 'Petrolio WTI', category: 'commodity', needsConversion: true },
  { yahoo: 'SI=F', symbol: 'SI=F', name: 'Argento', category: 'commodity', needsConversion: true },
  // Valute — rapporti, non convertire
  { yahoo: 'EURUSD=X', symbol: 'EURUSD', name: 'EUR/USD', category: 'currency', needsConversion: false },
  { yahoo: 'EURGBP=X', symbol: 'EURGBP', name: 'EUR/GBP', category: 'currency', needsConversion: false },
];

export interface CryptoId {
  id: string;
  symbol: string;
  name: string;
}

// Crypto — da CoinGecko direttamente in EUR
export const CRYPTO_IDS: CryptoId[] = [
  { id: 'bitcoin', symbol: 'BTC', name: 'Bitcoin' },
  { id: 'ethereum', symbol: 'ETH', name: 'Ethereum' },
];

export const CATEGORY_ORDER: MarketItem['category'][] = ['index', 'commodity', 'crypto', 'currency'];

export const CATEGORY_LABELS: Record<MarketItem['category'], string> = {
  index: 'Indici',
  commodity: 'Materie prime',
  crypto: 'Crypto',
  currency: 'Valute',
};
