# Remake UI "Terminale Finanziario" — Piano di implementazione

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Riscrivere tutta la UI di My News in stile terminale finanziario (ticker tape, pannello mercati sticky con sparkline, feed notizie unificato) senza toccare il layer dati esistente.

**Architecture:** Design token in `globals.css` (`@theme inline`), font via `next/font/google`. Componenti client riscritti uno per uno mantenendo `useMarketData`/`useNews` intatti. Un solo endpoint nuovo (`/api/market/sparklines`) con hook SWR dedicato, isolato da `/api/market`. I vecchi componenti restano funzionanti fino all'ultimo task grazie ad alias temporanei dei token.

**Tech Stack:** Next.js 16.1.6 (App Router), React 19, TypeScript 5, Tailwind CSS 4 (`@tailwindcss/postcss`), SWR 2, recharts 3, lucide-react, yahoo-finance2 3.

**Spec:** `docs/superpowers/specs/2026-09-02-ui-remake-terminal-design.md`

## Global Constraints

- Root progetto: `C:\Users\jacop\Desktop\MyNews`. Tutti i path sotto sono relativi a questa root.
- Non modificare `src/app/api/news/route.ts`, `src/app/api/market/history/route.ts`, `src/hooks/useMarketData.ts`, `src/hooks/useNews.ts`, `src/lib/mockData.ts`, `src/lib/api.ts`.
- `src/app/api/market/route.ts` cambia SOLO per importare le mappe simboli da `src/lib/marketSymbols.ts` (Task 2).
- Nessuna test suite nel progetto: la verifica di ogni task è `npx tsc --noEmit` + `npm run lint` verdi. Non introdurre framework di test.
- **Lint baseline (verificata):** `npm run lint` oggi riporta 2 errori pre-esistenti — `react-hooks/purity` in `NewsCard.tsx:43` (`Date.now()`) e `react-hooks/set-state-in-effect` in `MarketChartModal.tsx:63` (`fetchHistory(period)` chiama `setLoading` in modo sincrono) — più 3 warning (`no-img-element` ×2 in `NewsCard.tsx`, `no-unused-vars` `JUNK` in `api/news/route.ts:29`). "Lint verde" fino al Task 7 = nessun errore NUOVO oltre a quei 2. Task 8 elimina l'errore di `NewsCard`, Task 10 quello di `MarketChartModal`. Il warning in `api/news/route.ts` resta (file invariante, fuori scope).
- **Regole React Compiler attive come `error`** (eslint-plugin-react-hooks 7): `set-state-in-effect` (niente `setState` sincrono nel corpo di `useEffect` — usare `setTimeout`/`setInterval` callback), `purity` (niente `Date.now()`/`Math.random()` chiamati durante il render di un componente — metterli in `src/lib/*` e importarli), `set-state-in-render` (setState nel render solo condizionale, pattern "adjust state on prop change"). Il codice nei task rispetta già queste regole: non "semplificarlo" reintroducendo setState sincroni negli effetti.
- Solo dark mode. Nessun `shadow-*` su card/pannelli. Border radius 6px (`rounded-md`), 4px per badge (`rounded-sm`).
- Token colore (valori esatti dallo spec): bg `#0a0c10`, surface `#11141a`, surface-2 `#171b23`, border `rgba(255,255,255,0.07)`, border-strong `rgba(255,255,255,0.14)`, fg `#e8ebf0`, fg-muted `#8a94a6`, fg-dim `#7a8496`, accent `#f5b323`, positive `#1fd18a`, negative `#f0443f`, skeleton `#1c212b`.
- Nomi token Tailwind: `--color-fg*` (lo spec li chiama `--color-text*`; rinominati per evitare la classe `text-text`). Valori identici.
- Font: `IBM Plex Sans` 400/500/600/700 e `IBM Plex Mono` 400/500/600 via `next/font/google`, variabili `--font-plex-sans` / `--font-plex-mono`, `display: 'swap'`.
- Testi UI in italiano. Commenti nel codice in italiano (convenzione del repo).
- Commit dopo ogni task, messaggio in italiano, prefisso conventional (`feat:`, `refactor:`, `chore:`).
- Regola 1 di `CLAUDE.md`: al termine dell'intero lavoro creare `backup/<titolo>_HH-MM_DD-MM-YY.md` (Task 12).
- Non fare `git push` né deploy: solo l'utente decide.

---

## File Structure

**Nuovi:**
- `src/lib/format.ts` — formattazione prezzi/percentuali/date, condivisa da tutti i componenti
- `src/lib/marketSymbols.ts` — mappa simboli Yahoo/CoinGecko + ordine ed etichette categorie
- `src/app/api/market/sparklines/route.ts` — endpoint sparkline 1G
- `src/hooks/useSparklines.ts` — SWR su `/api/market/sparklines`
- `src/hooks/usePriceFlash.ts` — rileva cambio prezzo, ritorna `'up' | 'down' | null` per 800ms
- `src/components/Sparkline.tsx` — SVG puro
- `src/components/MarketRow.tsx` — riga (desktop) / card (mobile) singolo asset, apre modale
- `src/components/MarketPanel.tsx` — pannello mercati raggruppato per categoria
- `src/components/TickerTape.tsx` — nastro prezzi scorrevole
- `src/components/LiveClock.tsx` — orologio HH:MM:SS Europe/Rome
- `src/components/MarketStatus.tsx` — stato MIL/NY aperta/chiusa
- `src/components/ErrorBanner.tsx` — banner errore compatto
- `src/components/NewsFeed.tsx` — hero + tabs + lista (sostituisce TopNews + NewsByCategory)

**Modificati:**
- `src/app/globals.css` — token, utility, keyframes
- `src/app/layout.tsx` — next/font
- `src/lib/types.ts` — `SparklineMap`
- `src/app/api/market/route.ts` — solo import
- `src/components/Header.tsx`, `Footer.tsx`, `NewsCard.tsx`, `SkeletonCard.tsx`, `MarketChartModal.tsx`, `Dashboard.tsx` — riscritti

**Eliminati (Task 11):**
- `src/components/TopNews.tsx`, `NewsByCategory.tsx`, `MarketOverview.tsx`, `MarketCard.tsx`

---

### Task 1: Design token e font

**Files:**
- Modify: `src/app/globals.css`
- Modify: `src/app/layout.tsx`

**Interfaces:**
- Produces: classi Tailwind `bg-bg`, `bg-surface`, `bg-surface-2`, `border-border`, `border-border-strong`, `text-fg`, `text-fg-muted`, `text-fg-dim`, `text-accent`/`bg-accent`, `text-positive`/`bg-positive`, `text-negative`/`bg-negative`, `bg-skeleton`, `font-sans`, `font-mono`; utility `label-mono`; classi CSS `ticker-track`, `flash-up`, `flash-down`, `animate-fade-in`, `scrollbar-hide`.
- Alias temporanei per i vecchi componenti (rimossi in Task 11): `main-bg`, `card-bg`, `border-color`, `foreground`, `muted`.

- [ ] **Step 1: Sostituire `src/app/globals.css`**

```css
@import "tailwindcss";

@theme inline {
  /* Superfici */
  --color-bg: #0a0c10;
  --color-surface: #11141a;
  --color-surface-2: #171b23;
  --color-border: rgba(255, 255, 255, 0.07);
  --color-border-strong: rgba(255, 255, 255, 0.14);
  /* Testo */
  --color-fg: #e8ebf0;
  --color-fg-muted: #8a94a6;
  --color-fg-dim: #7a8496;
  /* Semantici */
  --color-accent: #f5b323;
  --color-positive: #1fd18a;
  --color-negative: #f0443f;
  --color-skeleton: #1c212b;

  /* ALIAS TEMPORANEI per i vecchi componenti — rimuovere in Task 11 */
  --color-main-bg: #0a0c10;
  --color-card-bg: #11141a;
  --color-border-color: rgba(255, 255, 255, 0.07);
  --color-foreground: #e8ebf0;
  --color-muted: #8a94a6;

  /* Font (variabili iniettate da next/font in layout.tsx) */
  --font-sans: var(--font-plex-sans), ui-sans-serif, system-ui, sans-serif;
  --font-mono: var(--font-plex-mono), ui-monospace, monospace;
}

/* Label sezione: mono, maiuscolo, tracking largo, colore dim */
@utility label-mono {
  font-family: var(--font-mono);
  font-size: 11px;
  line-height: 1;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--color-fg-dim);
}

body {
  background: var(--color-bg);
  color: var(--color-fg);
  font-family: var(--font-sans);
}

/* Focus visibile ovunque */
:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
}

/* Scrollbar */
::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}
::-webkit-scrollbar-track {
  background: transparent;
}
::-webkit-scrollbar-thumb {
  background: var(--color-border-strong);
  border-radius: 3px;
}

.scrollbar-hide::-webkit-scrollbar {
  display: none;
}
.scrollbar-hide {
  -ms-overflow-style: none;
  scrollbar-width: none;
}

/* Fade-in sezioni */
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: translateY(0); }
}
.animate-fade-in {
  animation: fadeIn 0.3s ease-out;
}

/* Ticker tape: il contenuto è duplicato, -50% = loop continuo */
@keyframes marquee {
  from { transform: translateX(0); }
  to { transform: translateX(-50%); }
}
.ticker-track {
  animation: marquee 60s linear infinite;
}
.ticker-track:hover {
  animation-play-state: paused;
}

/* Flash prezzo al cambio */
@keyframes flashUp {
  from { background-color: color-mix(in srgb, var(--color-positive) 18%, transparent); }
  to { background-color: transparent; }
}
@keyframes flashDown {
  from { background-color: color-mix(in srgb, var(--color-negative) 18%, transparent); }
  to { background-color: transparent; }
}
.flash-up {
  animation: flashUp 0.8s ease-out;
}
.flash-down {
  animation: flashDown 0.8s ease-out;
}

@media (prefers-reduced-motion: reduce) {
  .ticker-track,
  .flash-up,
  .flash-down,
  .animate-fade-in,
  .animate-pulse {
    animation: none !important;
  }
}
```

- [ ] **Step 2: Sostituire `src/app/layout.tsx`**

```tsx
import type { Metadata } from 'next';
import { IBM_Plex_Sans, IBM_Plex_Mono } from 'next/font/google';
import { Analytics } from '@vercel/analytics/next';
import './globals.css';

const plexSans = IBM_Plex_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-plex-sans',
  display: 'swap',
});

const plexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-plex-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'My News',
  description: 'Aggregatore di notizie finanziarie e geopolitiche per decisioni di portafoglio informate. Dati di mercato in tempo reale, notizie da fonti attendibili.',
  keywords: ['finanza', 'mercati', 'notizie', 'trading', 'investimenti', 'geopolitica', 'economia'],
  openGraph: {
    title: 'My News — Decisioni informate, ogni giorno',
    description: 'Aggregatore di notizie finanziarie e geopolitiche per decisioni di portafoglio.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="it" className={`${plexSans.variable} ${plexMono.variable} dark`}>
      <body className="antialiased bg-bg text-fg font-sans">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
```

- [ ] **Step 3: Verificare**

Run: `npx tsc --noEmit && npm run lint`
Expected: `tsc` pulito; lint mostra SOLO i 2 errori `react-hooks/purity` pre-esistenti in `NewsCard.tsx` (vedi Global Constraints) + warning `no-img-element`. Nessun errore nuovo.

- [ ] **Step 4: Commit**

```bash
git add src/app/globals.css src/app/layout.tsx
git commit -m "feat(ui): design token terminale + IBM Plex via next/font"
```

---

### Task 2: Libreria condivisa — formattazione, simboli, tipi

**Files:**
- Create: `src/lib/format.ts`
- Create: `src/lib/marketSymbols.ts`
- Modify: `src/lib/types.ts`
- Modify: `src/app/api/market/route.ts:12-39`

**Interfaces:**
- Produces:
  - `formatPrice(price: number, category: MarketItem['category']): string` — `€1.234,56`, valute a 4 decimali senza `€`
  - `formatPercent(value: number): string` — `+0.42%` / `-1.03%` / `0.00%`
  - `formatChange(value: number, category: MarketItem['category']): string` — `+12.34` (4 decimali per valute)
  - `formatTime(iso: string): string` — `14:32`
  - `formatDateTime(iso: string): string` — `2 settembre 2026, 14:32`
  - `timeAgo(iso: string): string` — `5 min fa` / `3 ore fa` / `2 giorni fa`
  - `YAHOO_SYMBOLS: YahooSymbol[]`, `CRYPTO_IDS: CryptoId[]`, `CATEGORY_ORDER: MarketItem['category'][]`, `CATEGORY_LABELS: Record<MarketItem['category'], string>`
  - `SparklineMap = Record<string, number[]>`

- [ ] **Step 1: Creare `src/lib/format.ts`**

```ts
import type { MarketItem } from './types';

type Category = MarketItem['category'];

// Prezzo in EUR con separatori italiani (€6.614,74); le valute sono rapporti a 4 decimali senza simbolo
export function formatPrice(price: number, category: Category): string {
  if (category === 'currency') return price.toFixed(4);
  return `€${price.toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function formatPercent(value: number): string {
  return `${value > 0 ? '+' : ''}${value.toFixed(2)}%`;
}

export function formatChange(value: number, category: Category): string {
  const digits = category === 'currency' ? 4 : 2;
  return `${value > 0 ? '+' : ''}${value.toFixed(digits)}`;
}

export function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });
}

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleDateString('it-IT', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.max(0, Math.floor(diff / 60000));
  if (mins < 60) return `${mins} min fa`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} ore fa`;
  return `${Math.floor(hours / 24)} giorni fa`;
}
```

- [ ] **Step 2: Creare `src/lib/marketSymbols.ts`**

```ts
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
  { yahoo: 'FTSEMIB.MI', symbol: 'FTSEMIB', name: 'FTSE MIB', category: 'index', needsConversion: false },
  { yahoo: '^GDAXI', symbol: 'GDAXI', name: 'DAX', category: 'index', needsConversion: false },
  { yahoo: '^N225', symbol: 'N225', name: 'Nikkei 225', category: 'index', needsConversion: true },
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
```

- [ ] **Step 3: Aggiungere `SparklineMap` in `src/lib/types.ts`**

Appendere in fondo al file:

```ts
// Mappa simbolo interno → prezzi 1G ordinati cronologicamente (solo forma, nessuna valuta)
export type SparklineMap = Record<string, number[]>;
```

- [ ] **Step 4: Sostituire le costanti locali in `src/app/api/market/route.ts`**

Eliminare l'intero blocco da `// Simboli Yahoo Finance (indici, materie prime, valute) — quotati in USD o valuta locale` fino alla chiusura `];` di `CRYPTO_IDS` (righe 12–39 del file attuale, entrambe le `const`). Al loro posto aggiungere l'import sotto gli import esistenti:

```ts
import { YAHOO_SYMBOLS, CRYPTO_IDS } from '@/lib/marketSymbols';
```

Il resto del file resta identico: usa già `YAHOO_SYMBOLS.map(...)`, `CRYPTO_IDS.map(...)`, `s.yahoo`, `s.symbol`, `s.needsConversion`, `c.id`, `c.symbol`, `c.name` con gli stessi nomi.

- [ ] **Step 5: Verificare**

Run: `npx tsc --noEmit && npm run lint`
Expected: nessun errore.

Run: `npm run dev` in un terminale separato, poi `curl -s localhost:3000/api/market | head -c 400`
Expected: JSON con `"data":[{"symbol":"SPX",...` — comportamento identico a prima.

- [ ] **Step 6: Commit**

```bash
git add src/lib/format.ts src/lib/marketSymbols.ts src/lib/types.ts src/app/api/market/route.ts
git commit -m "refactor: estrai formattazione e mappa simboli in lib condivisa"
```

---

### Task 3: Endpoint sparkline + hook

**Files:**
- Create: `src/app/api/market/sparklines/route.ts`
- Create: `src/hooks/useSparklines.ts`

**Interfaces:**
- Consumes: `YAHOO_SYMBOLS`, `CRYPTO_IDS` (Task 2), `SparklineMap` (Task 2)
- Produces:
  - `GET /api/market/sparklines` → `{ data: SparklineMap; lastUpdated: string }`
  - `useSparklines(): { sparklines: SparklineMap; isLoading: boolean }`

- [ ] **Step 1: Creare `src/app/api/market/sparklines/route.ts`**

```ts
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
  const result = await yahooFinance.chart(yahoo, { period1, interval: '15m' });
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
```

- [ ] **Step 2: Creare `src/hooks/useSparklines.ts`**

```ts
'use client';
import useSWR from 'swr';
import fetcher from '@/lib/api';
import type { SparklineMap } from '@/lib/types';

interface SparklinesResponse {
  data: SparklineMap;
  lastUpdated: string;
}

export function useSparklines() {
  const { data, isLoading } = useSWR<SparklinesResponse>(
    '/api/market/sparklines',
    fetcher,
    {
      refreshInterval: 300_000, // 5 minuti, allineato alla cache server
      revalidateOnFocus: false,
      errorRetryCount: 2,
      errorRetryInterval: 15000,
    }
  );

  return {
    sparklines: data?.data ?? {},
    isLoading,
  };
}
```

- [ ] **Step 3: Verificare**

Run: `npx tsc --noEmit && npm run lint`
Expected: nessun errore.

Con `npm run dev` attivo: `curl -s localhost:3000/api/market/sparklines | node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>{const j=JSON.parse(s);console.log(Object.keys(j.data).length,'simboli;',Object.entries(j.data).map(([k,v])=>k+':'+v.length).join(' '))})"`
Expected: `>= 10 simboli;` e ogni simbolo con `2..26` punti (es. `SPX:26 IXIC:26 ... BTC:26 ETH:26`). Se Yahoo è lento la prima chiamata può richiedere 5–10s.

- [ ] **Step 4: Commit**

```bash
git add src/app/api/market/sparklines/route.ts src/hooks/useSparklines.ts
git commit -m "feat(api): endpoint sparklines 1G + hook useSparklines"
```

---

### Task 4: Sparkline, flash prezzo, MarketRow, ErrorBanner

**Files:**
- Create: `src/components/Sparkline.tsx`
- Create: `src/hooks/usePriceFlash.ts`
- Create: `src/components/MarketRow.tsx`
- Create: `src/components/ErrorBanner.tsx`

**Interfaces:**
- Consumes: `formatPrice`, `formatPercent` (Task 2); `MarketChartModal({ item, onClose })` esistente
- Produces:
  - `<Sparkline points={number[]} width?={72} height?={24} positive={boolean} className?>` — ritorna `null` se `points.length < 2`
  - `usePriceFlash(price: number): 'up' | 'down' | null`
  - `<MarketRow item={MarketItem} sparkline?={number[]} variant?={'row' | 'card'} />`
  - `<ErrorBanner className?>{children}</ErrorBanner>`

- [ ] **Step 1: Creare `src/components/Sparkline.tsx`**

```tsx
'use client';
import { useId } from 'react';

interface SparklineProps {
  points: number[];
  width?: number;
  height?: number;
  positive: boolean;
  className?: string;
}

const PAD = 2;

export default function Sparkline({ points, width = 72, height = 24, positive, className }: SparklineProps) {
  // useId contiene caratteri non validi in url(#...): li rimuoviamo
  const gradientId = `spark-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;

  if (points.length < 2) return null;

  const min = Math.min(...points);
  const max = Math.max(...points);
  const range = max - min || 1;
  const innerW = width - PAD * 2;
  const innerH = height - PAD * 2;
  const stepX = innerW / (points.length - 1);

  const coords = points.map((p, i) => {
    const x = PAD + i * stepX;
    const y = PAD + (1 - (p - min) / range) * innerH;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });

  const line = coords.join(' ');
  const area = `${PAD},${height} ${line} ${(width - PAD).toFixed(1)},${height}`;
  const color = positive ? 'var(--color-positive)' : 'var(--color-negative)';

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={0.25} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
      <polygon points={area} fill={`url(#${gradientId})`} />
      <polyline
        points={line}
        fill="none"
        stroke={color}
        strokeWidth={1.5}
        strokeLinejoin="round"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
```

- [ ] **Step 2: Creare `src/hooks/usePriceFlash.ts`**

```ts
'use client';
import { useEffect, useState } from 'react';

export type Flash = 'up' | 'down' | null;

interface FlashState {
  price: number;
  flash: Flash;
}

// Ritorna 'up'/'down' per 800ms dopo un cambio di prezzo, poi null.
// Il confronto col prezzo precedente avviene nel render (pattern React "adjust state on prop change"):
// evita setState sincrono dentro useEffect, vietato dalla regola react-hooks/set-state-in-effect.
export function usePriceFlash(price: number): Flash {
  const [state, setState] = useState<FlashState>({ price, flash: null });

  if (state.price !== price) {
    setState({ price, flash: price > state.price ? 'up' : 'down' });
  }

  useEffect(() => {
    if (!state.flash) return;
    const timer = setTimeout(() => setState((s) => ({ ...s, flash: null })), 800);
    return () => clearTimeout(timer);
  }, [state.flash]);

  return state.price === price ? state.flash : null;
}
```

- [ ] **Step 3: Creare `src/components/ErrorBanner.tsx`**

```tsx
interface ErrorBannerProps {
  children: React.ReactNode;
  className?: string;
}

export default function ErrorBanner({ children, className = '' }: ErrorBannerProps) {
  return (
    <div
      role="alert"
      className={`rounded-md border border-negative/40 bg-negative/5 px-3 py-2 font-mono text-xs text-negative ${className}`}
    >
      {children}
    </div>
  );
}
```

- [ ] **Step 4: Creare `src/components/MarketRow.tsx`**

```tsx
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
```

- [ ] **Step 5: Verificare**

Run: `npx tsc --noEmit && npm run lint`
Expected: nessun errore.

- [ ] **Step 6: Commit**

```bash
git add src/components/Sparkline.tsx src/hooks/usePriceFlash.ts src/components/ErrorBanner.tsx src/components/MarketRow.tsx
git commit -m "feat(ui): Sparkline SVG, flash prezzo, MarketRow, ErrorBanner"
```

---

### Task 5: Skeleton + MarketPanel

**Files:**
- Modify: `src/components/SkeletonCard.tsx` (riscrittura completa)
- Create: `src/components/MarketPanel.tsx`

**Interfaces:**
- Consumes: `MarketRow` (Task 4), `useSparklines` (Task 3), `CATEGORY_ORDER`, `CATEGORY_LABELS`, `formatTime` (Task 2), `ErrorBanner` (Task 4)
- Produces:
  - `SkeletonMarketRow`, `SkeletonMarketCard`, `SkeletonNewsRow`, `SkeletonNewsHero`, `SkeletonTicker` (export nominati)
  - `<MarketPanel />`
- Nota: i vecchi `SkeletonMarketCard`/`SkeletonNewsCard` sono usati da `MarketOverview`, `TopNews`, `NewsByCategory`. `SkeletonNewsCard` viene mantenuto come alias di `SkeletonNewsRow` fino al Task 11.

- [ ] **Step 1: Sostituire `src/components/SkeletonCard.tsx`**

```tsx
'use client';

const bone = 'bg-skeleton rounded-sm';

export function SkeletonMarketRow() {
  return (
    <div className="grid grid-cols-[1fr_72px_auto] items-center gap-3 px-3 py-2.5 animate-pulse">
      <div>
        <div className={`h-3 w-24 ${bone} mb-1.5`} />
        <div className={`h-2 w-10 ${bone}`} />
      </div>
      <div className={`h-6 w-[72px] ${bone}`} />
      <div className="flex flex-col items-end">
        <div className={`h-3 w-16 ${bone} mb-1.5`} />
        <div className={`h-2 w-12 ${bone}`} />
      </div>
    </div>
  );
}

export function SkeletonMarketCard() {
  return (
    <div className="snap-start shrink-0 w-[150px] rounded-md border border-border bg-surface p-3 animate-pulse">
      <div className={`h-3 w-20 ${bone} mb-3`} />
      <div className={`h-6 w-full ${bone} mb-3`} />
      <div className={`h-3 w-16 ${bone}`} />
    </div>
  );
}

export function SkeletonNewsRow() {
  return (
    <div className="flex gap-4 py-4 animate-pulse">
      <div className="w-0.5 bg-skeleton rounded-full" />
      <div className="flex-1">
        <div className={`h-2.5 w-40 ${bone} mb-3`} />
        <div className={`h-4 w-3/4 ${bone} mb-2`} />
        <div className={`h-3 w-full ${bone} mb-1.5`} />
        <div className={`h-3 w-2/3 ${bone}`} />
      </div>
      <div className={`w-24 h-[72px] ${bone} shrink-0`} />
    </div>
  );
}

export function SkeletonNewsHero() {
  return (
    <div className="animate-pulse">
      <div className={`aspect-video w-full ${bone} mb-4`} />
      <div className={`h-7 w-5/6 ${bone} mb-3`} />
      <div className={`h-3.5 w-full ${bone} mb-1.5`} />
      <div className={`h-3.5 w-full ${bone} mb-1.5`} />
      <div className={`h-3.5 w-1/2 ${bone} mb-4`} />
      <div className={`h-2.5 w-48 ${bone}`} />
    </div>
  );
}

export function SkeletonTicker() {
  return (
    <div className="h-9 border-b border-border bg-surface flex items-center px-4">
      <div className={`h-3 w-full max-w-3xl ${bone} animate-pulse`} />
    </div>
  );
}

// ALIAS TEMPORANEO per TopNews/NewsByCategory — rimuovere in Task 11
export const SkeletonNewsCard = SkeletonNewsRow;
```

- [ ] **Step 2: Creare `src/components/MarketPanel.tsx`**

```tsx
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
          {marketData.length > 0 && `${marketData.length} asset`}
          {lastUpdated && ` · agg. ${formatTime(lastUpdated)}`}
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
```

- [ ] **Step 3: Verificare**

Run: `npx tsc --noEmit && npm run lint`
Expected: nessun errore. (`MarketOverview.tsx` importa ancora `SkeletonMarketCard`: esiste, ok.)

- [ ] **Step 4: Commit**

```bash
git add src/components/SkeletonCard.tsx src/components/MarketPanel.tsx
git commit -m "feat(ui): MarketPanel raggruppato con sparkline + nuovi skeleton"
```

---

### Task 6: TickerTape

**Files:**
- Create: `src/components/TickerTape.tsx`

**Interfaces:**
- Consumes: `useMarketData`, `formatPrice`, `formatPercent`, `SkeletonTicker` (Task 5), `MarketChartModal`
- Produces: `<TickerTape />`

- [ ] **Step 1: Creare `src/components/TickerTape.tsx`**

```tsx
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
      <div className="h-9 border-b border-border bg-surface overflow-hidden" aria-label="Prezzi di mercato">
        <div className="ticker-track flex w-max">
          {renderList(false)}
          {renderList(true)}
        </div>
      </div>
      {selected && <MarketChartModal item={selected} onClose={() => setSelected(null)} />}
    </>
  );
}
```

- [ ] **Step 2: Verificare**

Run: `npx tsc --noEmit && npm run lint`
Expected: nessun errore.

- [ ] **Step 3: Commit**

```bash
git add src/components/TickerTape.tsx
git commit -m "feat(ui): TickerTape scorrevole con apertura grafico"
```

---

### Task 7: LiveClock, MarketStatus, Header

**Files:**
- Create: `src/components/LiveClock.tsx`
- Create: `src/components/MarketStatus.tsx`
- Modify: `src/components/Header.tsx` (riscrittura completa)

**Interfaces:**
- Consumes: `formatTime` (Task 2)
- Produces: `<LiveClock />`, `<MarketStatus />`, `<Header lastUpdated={string | null} isDemo={boolean} />` (props invariate). `Header` NON è più sticky: lo diventa il wrapper in `Dashboard` (Task 10) insieme al ticker.

- [ ] **Step 1: Creare `src/components/LiveClock.tsx`**

```tsx
'use client';
import { useEffect, useState } from 'react';

function formatClock(date: Date): string {
  return date.toLocaleTimeString('it-IT', {
    timeZone: 'Europe/Rome',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  });
}

// Orologio HH:MM:SS su fuso Europe/Rome. Render vuoto fino al mount per evitare mismatch di idratazione.
// Il primo aggiornamento passa da setTimeout(…, 0): niente setState sincrono nell'effetto (regola set-state-in-effect).
export default function LiveClock() {
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    const tick = () => setTime(formatClock(new Date()));
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, 1000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, []);

  if (!time) return <span className="font-mono text-xs tabular-nums w-[64px]" aria-hidden="true" />;

  return (
    <time className="font-mono text-xs tabular-nums text-fg" aria-label="Ora corrente">
      {time}
    </time>
  );
}
```

- [ ] **Step 2: Creare `src/components/MarketStatus.tsx`**

```tsx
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

  if (!now) return null;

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
```

- [ ] **Step 3: Sostituire `src/components/Header.tsx`**

```tsx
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
```

- [ ] **Step 4: Verificare**

Run: `npx tsc --noEmit && npm run lint`
Expected: nessun errore.

- [ ] **Step 5: Commit**

```bash
git add src/components/LiveClock.tsx src/components/MarketStatus.tsx src/components/Header.tsx
git commit -m "feat(ui): Header terminale con orologio live e stato borse"
```

---

### Task 8: NewsCard

**Files:**
- Modify: `src/components/NewsCard.tsx` (riscrittura completa)

**Interfaces:**
- Consumes: `formatDateTime`, `timeAgo` (Task 2)
- Produces: `<NewsCard news={NewsItem} isHero?={boolean} />` (props invariate — `TopNews`/`NewsByCategory` continuano a funzionare fino al Task 11)

- [ ] **Step 1: Sostituire `src/components/NewsCard.tsx`**

```tsx
'use client';
import { useState } from 'react';
import { ArrowUpRight, TrendingUp, Globe, Landmark, BarChart3, PieChart } from 'lucide-react';
import type { NewsItem, NewsCategory } from '@/lib/types';
import { formatDateTime, timeAgo } from '@/lib/format';

type IconComponent = React.ComponentType<{ size?: number; className?: string }>;

const impactConfig = {
  high: { label: 'Impatto alto', bar: 'bg-negative', badge: 'border-negative/40 text-negative' },
  medium: { label: 'Impatto medio', bar: 'bg-accent', badge: 'border-accent/40 text-accent' },
  low: { label: 'Impatto basso', bar: 'bg-positive', badge: 'border-positive/40 text-positive' },
};

const categoryConfig: Record<NewsCategory, { text: string; gradient: string; Icon: IconComponent }> = {
  'Mercati':         { text: 'text-blue-400',    gradient: 'from-blue-950 to-blue-700',       Icon: TrendingUp },
  'Geopolitica':     { text: 'text-orange-400',  gradient: 'from-orange-950 to-orange-700',   Icon: Globe },
  'Banche Centrali': { text: 'text-purple-400',  gradient: 'from-purple-950 to-purple-700',   Icon: Landmark },
  'Earnings':        { text: 'text-emerald-400', gradient: 'from-emerald-950 to-emerald-700', Icon: BarChart3 },
  'Macro':           { text: 'text-cyan-400',    gradient: 'from-cyan-950 to-cyan-700',       Icon: PieChart },
};

interface NewsCardProps {
  news: NewsItem;
  isHero?: boolean;
}

export default function NewsCard({ news, isHero = false }: NewsCardProps) {
  const [imgError, setImgError] = useState(false);
  const impact = impactConfig[news.impact];
  const cat = categoryConfig[news.category] ?? categoryConfig['Mercati'];
  const hasUrl = Boolean(news.url && news.url !== '#');
  const showImage = Boolean(news.imageUrl) && !imgError;
  const linkProps = { href: news.url, target: '_blank', rel: 'noopener noreferrer' } as const;

  // ---------- HERO ----------
  if (isHero) {
    const media = showImage ? (
      <div className="relative aspect-video w-full rounded-md overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={news.imageUrl}
          alt=""
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
          onError={() => setImgError(true)}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-bg/90 via-bg/20 to-transparent" />
        <div className="absolute bottom-3 left-3 flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider">
          <span className={`flex items-center gap-1.5 px-2 py-1 rounded-sm bg-bg/70 backdrop-blur-sm ${cat.text}`}>
            <cat.Icon size={12} /> {news.category}
          </span>
          <span className={`px-2 py-1 rounded-sm border bg-bg/70 backdrop-blur-sm ${impact.badge}`}>
            {impact.label}
          </span>
        </div>
      </div>
    ) : (
      <div className={`relative h-40 w-full rounded-md overflow-hidden bg-gradient-to-br ${cat.gradient} flex items-center justify-center`}>
        <cat.Icon size={40} className="text-white/50" />
        <div className="absolute bottom-3 left-3 flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider">
          <span className="px-2 py-1 rounded-sm bg-bg/70 text-fg">{news.category}</span>
          <span className={`px-2 py-1 rounded-sm border bg-bg/70 ${impact.badge}`}>{impact.label}</span>
        </div>
      </div>
    );

    return (
      <article className="group">
        {hasUrl ? <a {...linkProps} className="block">{media}</a> : media}

        <h2 className="text-[28px] sm:text-[32px] font-bold leading-tight mt-4 mb-3">
          {hasUrl ? (
            <a {...linkProps} className="hover:text-accent transition-colors">{news.title}</a>
          ) : (
            news.title
          )}
        </h2>

        <p className="text-[15px] text-fg-muted leading-relaxed line-clamp-3 max-w-3xl">
          {news.description}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-fg-dim">
          <span className="text-fg-muted font-medium">{news.source}</span>
          <span aria-hidden="true">·</span>
          <span>{formatDateTime(news.publishedAt)}</span>
          <span aria-hidden="true">·</span>
          <span>{timeAgo(news.publishedAt)}</span>
          {hasUrl && (
            <a {...linkProps} className="ml-auto inline-flex items-center gap-1 text-accent hover:underline">
              Leggi <ArrowUpRight size={12} />
            </a>
          )}
        </div>
      </article>
    );
  }

  // ---------- STANDARD ----------
  const content = (
    <>
      <div className={`w-0.5 self-stretch rounded-full ${impact.bar}`} aria-hidden="true" />

      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[11px] uppercase tracking-wider mb-2">
          <span className={`flex items-center gap-1 ${cat.text}`}>
            <cat.Icon size={11} /> {news.category}
          </span>
          <span className="text-fg-dim" aria-hidden="true">·</span>
          <span className="text-fg-muted normal-case tracking-normal">{news.source}</span>
          <span className="text-fg-dim" aria-hidden="true">·</span>
          <span className="text-fg-dim normal-case tracking-normal">{timeAgo(news.publishedAt)}</span>
        </div>

        <h3 className="text-base font-semibold leading-snug mb-1.5 group-hover:text-accent transition-colors">
          {news.title}
        </h3>

        <p className="text-[13px] text-fg-muted leading-relaxed line-clamp-2">
          {news.description}
        </p>
      </div>

      <div className="shrink-0 w-24 h-[72px] rounded-md overflow-hidden ring-1 ring-border">
        {showImage ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={news.imageUrl}
            alt=""
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className={`w-full h-full bg-gradient-to-br ${cat.gradient} flex items-center justify-center`}>
            <cat.Icon size={22} className="text-white/50" />
          </div>
        )}
      </div>
    </>
  );

  return (
    <article className="group">
      {hasUrl ? (
        <a {...linkProps} className="flex gap-4 py-4 -mx-2 px-2 rounded-md hover:bg-surface transition-colors">
          {content}
        </a>
      ) : (
        <div className="flex gap-4 py-4">{content}</div>
      )}
    </article>
  );
}
```

- [ ] **Step 2: Verificare**

Run: `npx tsc --noEmit && npm run lint`
Expected: **zero errori, zero warning** — da qui in avanti. I 2 errori `purity` pre-esistenti spariscono perché `timeAgo` (con `Date.now()`) ora vive in `src/lib/format.ts` e viene solo importato. I due `eslint-disable-next-line` coprono `no-img-element` (la spec mantiene `<img>`; `next/image` è fuori scope).

- [ ] **Step 3: Commit**

```bash
git add src/components/NewsCard.tsx
git commit -m "feat(ui): NewsCard hero e standard in stile terminale"
```

---

### Task 9: NewsFeed

**Files:**
- Create: `src/components/NewsFeed.tsx`

**Interfaces:**
- Consumes: `useNews`, `NewsCard` (Task 8), `ErrorBanner` (Task 4), `SkeletonNewsRow`, `SkeletonNewsHero` (Task 5)
- Produces: `<NewsFeed />`

- [ ] **Step 1: Creare `src/components/NewsFeed.tsx`**

```tsx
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
```

- [ ] **Step 2: Verificare**

Run: `npx tsc --noEmit && npm run lint`
Expected: nessun errore.

- [ ] **Step 3: Commit**

```bash
git add src/components/NewsFeed.tsx
git commit -m "feat(ui): NewsFeed unificato con hero e tabs filtro"
```

---

### Task 10: MarketChartModal restyle, Footer, Dashboard

**Files:**
- Modify: `src/components/MarketChartModal.tsx` (riscrittura completa)
- Modify: `src/components/Footer.tsx` (riscrittura completa)
- Modify: `src/components/Dashboard.tsx` (riscrittura completa)

**Interfaces:**
- Consumes: `formatPrice`, `formatPercent`, `formatChange` (Task 2); `Header` (Task 7), `TickerTape` (Task 6), `NewsFeed` (Task 9), `MarketPanel` (Task 5)
- Produces: `<MarketChartModal item onClose />` (props invariate), `<Footer />`, `<Dashboard />`

- [ ] **Step 1: Sostituire `src/components/MarketChartModal.tsx`**

```tsx
'use client';
import { useState, useEffect, useRef } from 'react';
import { X, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import type { MarketItem } from '@/lib/types';
import { formatPrice, formatPercent, formatChange } from '@/lib/format';
import { CATEGORY_LABELS } from '@/lib/marketSymbols';

type Period = '1D' | '1W' | '1M' | '3M' | '1Y';

interface HistoryPoint {
  date: string;
  price: number;
}

interface MarketChartModalProps {
  item: MarketItem;
  onClose: () => void;
}

const PERIODS: Array<{ value: Period; label: string }> = [
  { value: '1D', label: '1G' },
  { value: '1W', label: '1S' },
  { value: '1M', label: '1M' },
  { value: '3M', label: '3M' },
  { value: '1Y', label: '1A' },
];

function formatDateLabel(iso: string, period: Period): string {
  const d = new Date(iso);
  if (period === '1D') return d.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });
  if (period === '1W') return d.toLocaleDateString('it-IT', { weekday: 'short', hour: '2-digit', minute: '2-digit' });
  if (period === '1M' || period === '3M') return d.toLocaleDateString('it-IT', { day: 'numeric', month: 'short' });
  return d.toLocaleDateString('it-IT', { month: 'short', year: '2-digit' });
}

export default function MarketChartModal({ item, onClose }: MarketChartModalProps) {
  const [period, setPeriod] = useState<Period>('1D');
  // Risultato taggato col periodo richiesto: `loading` = il risultato non corrisponde ancora al periodo attivo.
  // Nessun setState sincrono nell'effetto (regola react-hooks/set-state-in-effect): si aggiorna solo dopo l'await.
  const [result, setResult] = useState<{ period: Period; data: HistoryPoint[] } | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      let points: HistoryPoint[] = [];
      try {
        const res = await fetch(`/api/market/history?symbol=${encodeURIComponent(item.symbol)}&period=${period}`);
        const json = await res.json();
        points = json.data || [];
      } catch {
        points = [];
      }
      if (!cancelled) setResult({ period, data: points });
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [period, item.symbol]);

  const loading = result?.period !== period;
  const data = result?.data ?? [];

  // Focus iniziale sul bottone chiudi + Escape per chiudere
  useEffect(() => {
    closeRef.current?.focus();
    const handleKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const prices = data.map((d) => d.price);
  const firstPrice = prices[0] ?? item.price;
  const lastPrice = prices[prices.length - 1] ?? item.price;
  const periodChange = lastPrice - firstPrice;
  const periodChangePercent = firstPrice !== 0 ? (periodChange / firstPrice) * 100 : 0;
  const minPrice = prices.length ? Math.min(...prices) : 0;
  const maxPrice = prices.length ? Math.max(...prices) : 0;
  const padding = (maxPrice - minPrice) * 0.1 || maxPrice * 0.01;

  const positive = periodChangePercent > 0;
  const neutral = periodChangePercent === 0;
  const changeColor = neutral ? 'text-fg-muted' : positive ? 'text-positive' : 'text-negative';
  const chartColor = neutral ? 'var(--color-fg-dim)' : positive ? 'var(--color-positive)' : 'var(--color-negative)';
  const TrendIcon = neutral ? Minus : positive ? TrendingUp : TrendingDown;

  const stats: Array<{ label: string; value: string }> = [
    { label: 'Apertura', value: formatPrice(firstPrice, item.category) },
    { label: 'Min', value: formatPrice(minPrice, item.category) },
    { label: 'Max', value: formatPrice(maxPrice, item.category) },
  ];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-bg/70 backdrop-blur-sm" />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="chart-title"
        className="relative bg-surface border border-border rounded-md w-full max-w-2xl max-h-[90vh] overflow-auto animate-fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between p-5 pb-3">
          <div>
            <p className="label-mono mb-1.5">
              {CATEGORY_LABELS[item.category]} · {item.symbol}
            </p>
            <h3 id="chart-title" className="text-lg font-semibold">{item.name}</h3>
            <div className="flex items-baseline gap-3 mt-2">
              <span className="font-mono text-[28px] font-semibold tabular-nums leading-none">
                {formatPrice(item.price, item.category)}
              </span>
              <span className={`flex items-center gap-1 font-mono text-sm tabular-nums ${changeColor}`}>
                <TrendIcon size={14} />
                {formatPercent(periodChangePercent)}
                <span className="text-fg-dim text-xs">({formatChange(periodChange, item.category)})</span>
              </span>
            </div>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Chiudi"
            className="p-2 rounded-md text-fg-muted hover:text-fg hover:bg-surface-2 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Tabs periodo */}
        <div role="tablist" aria-label="Periodo" className="flex gap-1 px-5 mb-4 border-b border-border">
          {PERIODS.map((p) => {
            const active = period === p.value;
            return (
              <button
                key={p.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setPeriod(p.value)}
                className={`px-3 py-2 font-mono text-[11px] uppercase tracking-wider border-b-2 -mb-px transition-colors ${
                  active ? 'text-fg border-accent' : 'text-fg-dim border-transparent hover:text-fg-muted'
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>

        {/* Grafico */}
        <div className="px-5">
          <div className="h-64 sm:h-72">
            {loading ? (
              <div className="w-full h-full bg-skeleton/60 rounded-md animate-pulse" />
            ) : data.length === 0 ? (
              <div className="w-full h-full flex items-center justify-center font-mono text-xs text-fg-dim">
                Dati non disponibili per questo periodo
              </div>
            ) : (
              <ResponsiveContainer width="99%" height="100%" debounce={50}>
                <AreaChart data={data} margin={{ top: 5, right: 5, left: 5, bottom: 0 }}>
                  <defs>
                    <linearGradient id={`gradient-${item.symbol}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={chartColor} stopOpacity={0.25} />
                      <stop offset="95%" stopColor={chartColor} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} stroke="var(--color-border)" strokeDasharray="2 4" />
                  <XAxis
                    dataKey="date"
                    tickFormatter={(v) => formatDateLabel(v, period)}
                    tick={{ fill: 'var(--color-fg-dim)', fontSize: 11, fontFamily: 'var(--font-mono)' }}
                    axisLine={false}
                    tickLine={false}
                    interval="preserveStartEnd"
                  />
                  <YAxis
                    domain={[minPrice - padding, maxPrice + padding]}
                    tick={{ fill: 'var(--color-fg-dim)', fontSize: 11, fontFamily: 'var(--font-mono)' }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => (item.category === 'currency' ? v.toFixed(3) : v.toLocaleString('it-IT'))}
                    width={65}
                  />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (!active || !payload?.length) return null;
                      const point = payload[0].payload as HistoryPoint;
                      return (
                        <div className="bg-surface-2 border border-border rounded-md px-3 py-2">
                          <p className="font-mono text-[11px] text-fg-dim mb-1">
                            {new Date(point.date).toLocaleString('it-IT', {
                              day: 'numeric', month: 'short', year: 'numeric',
                              hour: '2-digit', minute: '2-digit',
                            })}
                          </p>
                          <p className="font-mono text-sm font-semibold tabular-nums">
                            {formatPrice(point.price, item.category)}
                          </p>
                        </div>
                      );
                    }}
                    cursor={{ stroke: 'var(--color-border-strong)', strokeDasharray: '4 4' }}
                  />
                  <Area
                    type="monotone"
                    dataKey="price"
                    stroke={chartColor}
                    strokeWidth={1.5}
                    fillOpacity={1}
                    fill={`url(#gradient-${item.symbol})`}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Stats periodo */}
        <div className="grid grid-cols-3 gap-px bg-border mx-5 mb-5 mt-4 rounded-md overflow-hidden border border-border">
          {stats.map((s) => (
            <div key={s.label} className="bg-surface px-3 py-2.5">
              <p className="label-mono mb-1">{s.label}</p>
              <p className="font-mono text-sm tabular-nums">{loading || data.length === 0 ? '—' : s.value}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Sostituire `src/components/Footer.tsx`**

```tsx
export default function Footer() {
  return (
    <footer className="border-t border-border bg-surface mt-12">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-6">
        <div className="grid grid-cols-1 md:grid-cols-[2fr_1fr] gap-6">
          <div>
            <h3 className="label-mono mb-2">Disclaimer</h3>
            <p className="text-xs text-fg-muted leading-relaxed">
              Le informazioni fornite da My News sono a scopo esclusivamente informativo e non costituiscono
              consulenza finanziaria, raccomandazione di investimento o sollecitazione all&apos;acquisto o vendita
              di strumenti finanziari. Ogni decisione di investimento deve essere presa in autonomia e sotto la
              propria responsabilit&agrave;.
            </p>
          </div>
          <div>
            <h3 className="label-mono mb-2">Fonti dati</h3>
            <ul className="text-xs text-fg-muted space-y-1">
              <li>Yahoo Finance — indici, materie prime, valute</li>
              <li>CoinGecko — criptovalute</li>
              <li>Feed RSS di testate italiane</li>
            </ul>
          </div>
        </div>
        <div className="mt-6 pt-4 border-t border-border">
          <p className="font-mono text-[11px] text-fg-dim">
            &copy; {new Date().getFullYear()} My News by Jacopo Gambi — Decisioni informate, ogni giorno
          </p>
        </div>
      </div>
    </footer>
  );
}
```

- [ ] **Step 3: Sostituire `src/components/Dashboard.tsx`**

```tsx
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
      {/* Header + ticker restano fissi insieme (52px + 36px = 88px) */}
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
```

- [ ] **Step 4: Verificare**

Run: `npx tsc --noEmit && npm run lint`
Expected: nessun errore.

Run: `npm run dev` → aprire `http://localhost:3000`
Expected: header + ticker fissi in alto, ticker scorre, pannello mercati a destra su desktop con sparkline, feed notizie con hero e tabs. Click su riga mercato o voce ticker → modale con stats.

- [ ] **Step 5: Commit**

```bash
git add src/components/MarketChartModal.tsx src/components/Footer.tsx src/components/Dashboard.tsx
git commit -m "feat(ui): compone nuovo layout a due colonne, modale e footer terminale"
```

---

### Task 11: Rimozione vecchi componenti e alias

**Files:**
- Delete: `src/components/TopNews.tsx`, `src/components/NewsByCategory.tsx`, `src/components/MarketOverview.tsx`, `src/components/MarketCard.tsx`
- Modify: `src/app/globals.css` (rimuovere alias)
- Modify: `src/components/SkeletonCard.tsx` (rimuovere alias)

- [ ] **Step 1: Eliminare i file**

```bash
git rm src/components/TopNews.tsx src/components/NewsByCategory.tsx src/components/MarketOverview.tsx src/components/MarketCard.tsx
```

- [ ] **Step 2: Rimuovere gli alias in `src/app/globals.css`**

Eliminare il blocco:

```css
  /* ALIAS TEMPORANEI per i vecchi componenti — rimuovere in Task 11 */
  --color-main-bg: #0a0c10;
  --color-card-bg: #11141a;
  --color-border-color: rgba(255, 255, 255, 0.07);
  --color-foreground: #e8ebf0;
  --color-muted: #8a94a6;
```

- [ ] **Step 3: Rimuovere l'alias in `src/components/SkeletonCard.tsx`**

Eliminare le due righe finali:

```tsx
// ALIAS TEMPORANEO per TopNews/NewsByCategory — rimuovere in Task 11
export const SkeletonNewsCard = SkeletonNewsRow;
```

- [ ] **Step 4: Verificare che non restino riferimenti**

Run: `grep -rn "main-bg\|card-bg\|border-color\|text-foreground\|text-muted\|bg-muted\|SkeletonNewsCard\|MarketOverview\|TopNews\|NewsByCategory\|MarketCard" src/`
Expected: nessun output. (Attenzione: `text-fg-muted` è corretto e NON deve comparire come match di `text-muted` — grep con `\b` se necessario: `grep -rnw "text-muted" src/`.)

- [ ] **Step 5: Verificare**

Run: `npx tsc --noEmit && npm run lint`
Expected: nessun errore.

- [ ] **Step 6: Commit**

```bash
git add -A src/
git commit -m "chore(ui): rimuove vecchi componenti e alias token"
```

---

### Task 12: Verifica finale, README, backup

**Files:**
- Modify: `README.md` (sezione Struttura Progetto)
- Create: `backup/remake-ui-terminale_HH-MM_DD-MM-YY.md` (ora e data reali al momento della scrittura)

- [ ] **Step 1: Build di produzione**

Run: `npm run build`
Expected: `✓ Compiled successfully`, route elencate includono `/api/market/sparklines`. Nessun errore di tipo o lint.

- [ ] **Step 2: Verifica endpoint e pagina**

Run: `npm run dev` (terminale separato), poi:

```bash
curl -s -o /dev/null -w "%{http_code}\n" localhost:3000/
curl -s localhost:3000/api/market/sparklines | node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>console.log(Object.keys(JSON.parse(s).data).length,'simboli'))"
```

Expected: `200` e `>= 10 simboli`.

- [ ] **Step 3: Controllo visivo (utente)**

Chiedere all'utente di aprire `http://localhost:3000` e verificare a 375px, 768px, 1440px:
- ticker scorre e si ferma on hover; click su voce apre modale
- desktop: pannello mercati a destra resta sticky durante lo scroll, sparkline visibili
- mobile: card mercati in scroll orizzontale con snap sopra le notizie
- tabs filtrano; con filtro categoria non c'è hero
- attendere ~45s: almeno un prezzo cambia e la riga lampeggia
- orologio avanza ogni secondo; stato MIL/NY coerente con l'orario

Non procedere al deploy senza ok esplicito.

- [ ] **Step 4: Aggiornare `README.md`**

Nella sezione `## Struttura Progetto` sostituire il blocco `src/` con:

```
src/
  app/
    api/market/            # API route dati di mercato (Yahoo Finance + CoinGecko)
    api/market/history/    # API route dati storici per il grafico modale
    api/market/sparklines/ # API route sparkline 1G per il pannello mercati
    api/news/              # API route notizie (RSS italiani)
    layout.tsx             # Root layout, font IBM Plex via next/font
    page.tsx               # Entry point
    globals.css            # Design token (@theme), utility, animazioni
  components/              # Header, TickerTape, MarketPanel, MarketRow, Sparkline,
                           # NewsFeed, NewsCard, MarketChartModal, Footer, skeleton
  hooks/                   # useMarketData, useNews, useSparklines, usePriceFlash
  lib/                     # types, format, marketSymbols, mockData, api
backup/                    # Backup delle task completate
docs/superpowers/          # Spec e piani di implementazione
```

Nella sezione `## Funzionalita` aggiungere dopo la riga "Market Overview":

```
- **Ticker tape e sparkline**: nastro prezzi scorrevole e mini-grafici dell'ultima sessione per ogni asset
```

- [ ] **Step 5: Creare il backup (Regola 1 di CLAUDE.md)**

File `backup/remake-ui-terminale_HH-MM_DD-MM-YY.md` con ora/data correnti nel nome, contenuto:

```markdown
# Remake UI — Stile Terminale Finanziario

**Data:** <data e ora reali>

## Cosa è stato fatto
- Nuovo design system in `globals.css`: palette quasi-nero + accent ambra, token `bg/surface/surface-2/border/fg/fg-muted/fg-dim/accent/positive/negative/skeleton`, utility `label-mono`, animazioni marquee/flash
- Font IBM Plex Sans + Mono via `next/font/google` (rimossi i `<link>` Google Fonts)
- Layout a due colonne: header + ticker tape sticky, feed notizie 8/12, pannello mercati 4/12 sticky con sparkline; mobile stack con card mercati in scroll orizzontale
- Feed notizie unificato (`NewsFeed`): hero + tabs filtro + lista; eliminata la duplicazione TopNews/NewsByCategory
- Nuovo endpoint `/api/market/sparklines` (Yahoo chart 15m + CoinGecko market_chart, cache 5 min) e hook `useSparklines`
- Flash prezzo al cambio (`usePriceFlash`), orologio live, stato borse MIL/NY
- Modale grafico restyled con riga stats Apertura/Min/Max
- Estratte `lib/format.ts` e `lib/marketSymbols.ts` (condivise tra route e componenti)

## File nuovi
`lib/format.ts`, `lib/marketSymbols.ts`, `api/market/sparklines/route.ts`, `hooks/useSparklines.ts`, `hooks/usePriceFlash.ts`, `components/Sparkline.tsx`, `MarketRow.tsx`, `MarketPanel.tsx`, `TickerTape.tsx`, `LiveClock.tsx`, `MarketStatus.tsx`, `ErrorBanner.tsx`, `NewsFeed.tsx`

## File eliminati
`TopNews.tsx`, `NewsByCategory.tsx`, `MarketOverview.tsx`, `MarketCard.tsx`

## Invarianti
`/api/market` (solo import cambiato), `/api/market/history`, `/api/news`, `useMarketData`, `useNews`, `mockData` intatti.

## Stato
Build ok, lint ok. Deploy: in attesa di ok utente.

## Riferimenti
- Spec: `docs/superpowers/specs/2026-09-02-ui-remake-terminal-design.md`
- Piano: `docs/superpowers/plans/2026-09-02-ui-remake-terminal.md`
```

- [ ] **Step 6: Commit**

```bash
git add README.md backup/
git commit -m "docs: README struttura aggiornata + backup remake UI"
```
