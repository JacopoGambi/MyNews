import { NextResponse } from 'next/server';
import YahooFinance from 'yahoo-finance2';
import { YAHOO_SYMBOLS, CRYPTO_IDS } from '@/lib/marketSymbols';
import type { SparklineMap } from '@/lib/types';

const yahooFinance = new YahooFinance({ suppressNotices: ['yahooSurvey'] });

// Le sparkline mostrano solo la forma dell'ultima sessione: cache lunga, nessuna conversione valuta
const CACHE_TTL = 300_000; // 5 minuti
const TARGET_POINTS = 26;

let cache: { data: SparklineMap; timestamp: number } | null = null;

export const dynamic = 'force-dynamic';
export const maxDuration = 30;

async function fetchWithTimeout<T>(fn: () => Promise<T>, timeoutMs: number): Promise<T> {
  return Promise.race([
    fn(),
    new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('Fetch timeout')), timeoutMs)
    ),
  ]);
}

interface Quote {
  date: Date | null;
  close: number | null;
}

// Campiona uniformemente a `target` punti
function sample(points: number[], target: number): number[] {
  if (points.length <= target) return points;
  const step = (points.length - 1) / (target - 1);
  return Array.from({ length: target }, (_, i) => points[Math.round(i * step)]);
}

// Ultima sessione di trading a 15 minuti (4 giorni indietro per coprire il weekend)
async function fetchYahooSparkline(yahoo: string): Promise<number[]> {
  const period1 = new Date(Date.now() - 4 * 24 * 60 * 60 * 1000);
  const result = await fetchWithTimeout(() => yahooFinance.chart(yahoo, { period1, interval: '15m' }), 8000);
  const quotes = ((result.quotes || []) as Quote[]).filter(
    (q): q is { date: Date; close: number } => q.close != null && q.date != null
  );
  if (quotes.length === 0) return [];
  // Finestra di 24h dall'ultimo quote: per gli indici equivale all'ultima sessione,
  // per futures e forex (quasi h24) evita il taglio a mezzanotte che lascerebbe 1-2 punti
  const windowStart = quotes[quotes.length - 1].date.getTime() - 24 * 60 * 60 * 1000;
  return quotes
    .filter((q) => q.date.getTime() >= windowStart)
    .map((q) => q.close);
}

// Ultime 24h da CoinGecko (circa 288 punti a 5 minuti)
async function fetchCryptoSparkline(id: string): Promise<number[]> {
  const res = await fetch(
    `https://api.coingecko.com/api/v3/coins/${id}/market_chart?vs_currency=eur&days=1`,
    { signal: AbortSignal.timeout(8000) }
  );
  if (!res.ok) return [];
  const json = (await res.json()) as { prices?: [number, number][] };
  return (json.prices ?? []).map((p) => p[1]);
}

function respond(data: SparklineMap, timestamp: number) {
  return NextResponse.json({ data, lastUpdated: new Date(timestamp).toISOString() });
}

export async function GET() {
  if (cache && Date.now() - cache.timestamp < CACHE_TTL) {
    return respond(cache.data, cache.timestamp);
  }

  const tasks = [
    ...YAHOO_SYMBOLS.map((s) => ({ symbol: s.symbol, run: () => fetchYahooSparkline(s.yahoo) })),
    ...CRYPTO_IDS.map((c) => ({ symbol: c.symbol, run: () => fetchCryptoSparkline(c.id) })),
  ];

  const results = await Promise.allSettled(tasks.map((t) => t.run()));

  const data: SparklineMap = {};
  results.forEach((r, i) => {
    if (r.status === 'fulfilled' && r.value.length >= 2) {
      data[tasks[i].symbol] = sample(r.value, TARGET_POINTS);
    } else if (r.status === 'rejected') {
      console.error(`Sparkline error for ${tasks[i].symbol}:`, r.reason);
    }
  });

  const now = Date.now();
  if (Object.keys(data).length > 0) {
    cache = { data, timestamp: now };
    return respond(data, now);
  }

  // Fallimento totale: ultima cache se esiste, altrimenti mappa vuota
  if (cache) return respond(cache.data, cache.timestamp);
  return respond({}, now);
}
