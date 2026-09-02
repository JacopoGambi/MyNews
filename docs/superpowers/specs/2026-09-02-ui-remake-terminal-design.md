# My News — Remake UI "Terminale Finanziario"

**Data:** 2 settembre 2026
**Stato:** approvato in brainstorming, in attesa di piano implementativo
**Sito:** https://mynews.space — repo locale `C:\Users\jacop\Desktop\MyNews`

## 1. Obiettivo

Riscrivere l'intera UI grafica di My News con identità visiva propria in stile
terminale finanziario (Bloomberg / TradingView), mantenendo intatti hook SWR,
API route esistenti e fonti dati. Risultato atteso: sito più autorevole, denso,
leggibile, con dati live percepiti come tali (ticker, sparkline, orologio).

## 2. Stato attuale (baseline)

- Next.js 16.1.6, React 19, Tailwind CSS 4, lucide-react, recharts, SWR
- Palette clone GitHub dark (`#0d1117`, `#161b22`, accent `#58a6ff`)
- Font Inter + JetBrains Mono caricati con `<link>` Google Fonts (layout shift)
- Layout: header sticky → griglia 12 market card → "Top Notizie" (hero + 5) →
  "Notizie per Categoria" (tabs + lista) → footer
- Problema strutturale: le due sezioni notizie mostrano le stesse ~10 notizie
  due volte
- Solo dark mode (light rimosso in passato su richiesta utente)

## 3. Decisioni prese

| Decisione | Scelta |
|-----------|--------|
| Identità visiva | Terminale finanziario |
| Struttura | Ticker tape + layout a due colonne (news 8/12, mercati 4/12 sticky) |
| Approccio | Riscrittura UI completa, layer dati intatto, un nuovo endpoint isolato per sparkline |
| Tema | Solo dark |
| Sezioni notizie | Fuse in un unico feed (hero + tabs filtro + lista) |
| Grafici sparkline | SVG inline custom, non recharts |

## 4. Design system

Tutti i token vivono in `src/app/globals.css` dentro `@theme inline` (Tailwind 4).

### 4.1 Colori

| Token | Valore | Uso |
|-------|--------|-----|
| `--color-bg` | `#0a0c10` | sfondo pagina |
| `--color-surface` | `#11141a` | pannelli, card, header, footer, modale |
| `--color-surface-2` | `#171b23` | hover, elementi elevati, tab attivo bg |
| `--color-border` | `rgba(255,255,255,0.07)` | hairline universale |
| `--color-border-strong` | `rgba(255,255,255,0.14)` | focus/hover bordo |
| `--color-text` | `#e8ebf0` | testo primario |
| `--color-text-muted` | `#8a94a6` | testo secondario |
| `--color-text-dim` | `#7a8496` | label, timestamp, meta (alzato da #5c6675 per contrasto AA 4.9:1) |
| `--color-accent` | `#f5b323` | ambra — stato attivo, focus ring, LIVE dot |
| `--color-positive` | `#1fd18a` | variazioni positive |
| `--color-negative` | `#f0443f` | variazioni negative |
| `--color-skeleton` | `#1c212b` | skeleton loader |

Colori categoria notizie (mantenuti, applicati come testo/bordo su sfondo scuro):
Mercati blu-400, Geopolitica orange-400, Banche Centrali purple-400,
Earnings emerald-400, Macro cyan-400.

Impatto notizia: alto `negative`, medio `accent`, basso `positive` (barra
laterale 2px + label mono).

Nessuna ombra (`shadow-*`) su card/pannelli: separazione solo tramite bordi
hairline e differenza di superficie.

### 4.2 Tipografia

- `IBM Plex Sans` (400/500/600/700) → UI, titoli notizie, corpo
- `IBM Plex Mono` (400/500/600) → prezzi, variazioni, ticker, simboli, label
  sezione, timestamp
- Caricamento via `next/font/google` in `layout.tsx`, variabili CSS
  `--font-sans` / `--font-mono`, `display: swap`. Rimuovere i `<link>` Google.
- Tutti i numeri finanziari con `font-variant-numeric: tabular-nums`
- Label sezione: mono, uppercase, 11px, `letter-spacing: 0.08em`, colore dim

### 4.3 Forma e spaziatura

- Border radius: 6px (`rounded-md`) ovunque; 4px per badge; 0 per ticker
- Gap base 12px; padding pannelli 16px; padding riga mercato 10px 12px
- Container max-width 1400px (`max-w-[1400px]`), padding orizzontale 16/24px
- Header altezza 52px; ticker altezza 36px

### 4.4 Motion

- Ticker: `@keyframes marquee` traslazione -50% su contenuto duplicato, durata
  ~60s lineare, `animation-play-state: paused` on hover
- Flash prezzo: quando `price` cambia rispetto al render precedente, la cella
  riceve classe `flash-up` / `flash-down` (sfondo positive/negative al 15% che
  decade in 800ms). Implementato in `usePriceFlash` col pattern React "adjust
  state on prop change" (setState condizionale nel render) + timeout in effetto:
  la regola lint `react-hooks/set-state-in-effect` vieta setState sincroni negli
  effetti.
- Fade-in sezioni al mount (`animate-fade-in` esistente, 300ms)
- Tutte le animazioni disabilitate sotto `@media (prefers-reduced-motion: reduce)`

## 5. Layout e componenti

### 5.1 Struttura pagina

```
Header (sticky, 52px)
TickerTape (36px, full-width, sotto header, sticky insieme all'header)
<main> max-w 1400
  Desktop lg+: grid 12 col, gap 24
    NewsFeed        col-span-8
    MarketPanel     col-span-4, sticky top-[100px], max-h calc(100vh-116px), overflow-y auto
  Mobile / md: stack verticale
    MarketPanel (variante orizzontale: card scroll-x con snap)
    NewsFeed
Footer
```

### 5.2 `Header.tsx`

- Sinistra: favicon 24px + wordmark `MY NEWS` (mono, 600, tracking 0.12em) +
  sottotitolo "by Jacopo Gambi — Decisioni informate, ogni giorno" (11px dim,
  nascosto sotto `sm`)
- Destra (mono 12px): orologio live `HH:MM:SS` Europe/Rome · `MarketStatus` ·
  dot LIVE ambra pulsante + "Agg. HH:MM" · badge `DEMO` ambra se `isDemo`
- Props invariate: `lastUpdated`, `isDemo`

### 5.3 `MarketStatus.tsx` (nuovo)

- Calcola client-side, aggiornato ogni 30s, in fuso `Europe/Rome`:
  - Borsa Italiana: lun–ven 09:00–17:30
  - NYSE: lun–ven 15:30–22:00
- Render: `MIL APERTA` / `MIL CHIUSA` · `NY APERTA` / `NY CHIUSA`, aperta in
  `positive`, chiusa in dim. Non gestisce festività (fuori scope, documentato).

### 5.4 `TickerTape.tsx` (nuovo)

- Legge `useMarketData()`. Ogni voce: `NOME  PREZZO  ±X.XX%` in mono 12px,
  separatore `│` dim. Colore variazione positive/negative.
- Contenuto duplicato due volte per loop continuo; `aria-hidden` sulla copia
- Click su voce → apre `MarketChartModal` per quell'asset
- Skeleton: barra grigia animata durante `isLoading`

### 5.5 `MarketPanel.tsx` (sostituisce `MarketOverview.tsx`)

- Header pannello: label `MERCATI` mono + a destra "12 asset · agg. HH:MM"
- Gruppi in ordine: `INDICI`, `MATERIE PRIME`, `CRYPTO`, `VALUTE`; intestazione
  gruppo = label mono dim con hairline sotto
- Ogni asset → `MarketRow`
- Errore market → banner compatto sopra i gruppi (vedi §7)
- Skeleton: 12 `SkeletonMarketRow`
- Variante mobile (`lg:hidden`): stessi dati come card 150px larghe in
  `flex overflow-x-auto snap-x`, ogni card = nome, sparkline, prezzo, variazione

### 5.6 `MarketRow.tsx` (sostituisce `MarketCard.tsx`)

- Grid 3 colonne: `[nome+simbolo] [sparkline 72×24] [prezzo / variazione]`
- Nome 13px sans 500; simbolo 10px mono dim sotto
- Prezzo mono 13px tabular; variazione mono 12px con segno e colore; flash on
  change
- Hover: `bg-surface-2`; click → `MarketChartModal`; `role="button"`,
  `tabIndex=0`, Enter/Space aprono modale
- Sparkline colorata come la variazione del giorno; se dati assenti → colonna vuota

### 5.7 `Sparkline.tsx` (nuovo)

- Props: `points: number[]`, `width=72`, `height=24`, `positive: boolean`
- SVG puro: `<polyline>` normalizzata su min/max con padding 2px, stroke 1.5,
  `vector-effect="non-scaling-stroke"`; area sotto con gradiente 0.25→0
- Se `points.length < 2` → `null`

### 5.8 `NewsFeed.tsx` (nuovo, fonde `TopNews` + `NewsByCategory`)

- Header sezione: label `NOTIZIE` + conteggio + tabs filtro a destra
  (`Tutti / Mercati / Geopolitica / Banche Centrali / Earnings / Macro`).
  Tabs: mono 11px uppercase, attivo = testo `text` + underline 2px accent;
  inattivo = dim. Scroll-x su mobile.
- Con filtro `Tutti`: prima notizia in variante hero, resto in lista
- Con filtro categoria: nessun hero, tutta lista
- Lista separata da hairline; padding verticale 16px per riga
- Empty state: "Nessuna notizia in questa categoria." mono dim centrato
- Skeleton: 1 hero + 4 righe

### 5.9 `NewsCard.tsx` (riscritto)

Variante **hero**:
- Immagine 16:9 `rounded-md` con overlay gradiente dal basso; in overlay:
  badge categoria (mono, colore categoria) + badge impatto
- Titolo 28–32px sans 700 `leading-tight`, hover → colore accent
- Descrizione 15px muted, max 3 righe (`line-clamp-3` nativo Tailwind)
- Meta mono 11px: `FONTE · data completa · "X ore fa"`; link "Leggi →" a destra
- Immagine e titolo sono `<a>` verso l'articolo; il resto della card no (evita
  `<a>` annidati con il link "Leggi →")
- Senza immagine → fallback gradiente categoria con icona, altezza ridotta 160px

Variante **standard**:
- Barra impatto 2px a sinistra (colori §4.1)
- Riga meta sopra il titolo: `CATEGORIA · FONTE · 2h` mono 11px
- Titolo 16px sans 600; descrizione 13px muted `line-clamp-2`
- Thumbnail 96×72 a destra `rounded-md` con `ring-1 ring-border`; fallback
  gradiente categoria
- Tutta la card è link esterno (`<a target=_blank rel=noopener>`) quando `url`
  valido; altrimenti `<article>` non cliccabile
- Rimuovere la definizione manuale di `.line-clamp-2` da `globals.css`

### 5.10 `MarketChartModal.tsx` (restyle)

- Stessa logica dati/periodi. Superficie `surface`, bordo hairline, radius 6
- Header: nome, simbolo mono, prezzo grande mono 28px, variazione periodo
- Riga stats sotto il grafico (mono 12px): `APERTURA`, `MIN`, `MAX` del periodo
  calcolati dai punti già caricati
- Tabs periodo stesso stile tabs feed (underline accent)
- Grafico recharts: stroke positive/negative, gradiente 0.25→0, griglia
  orizzontale hairline `strokeDasharray 2 4`
- `aria-modal`, focus sul bottone chiudi all'apertura, Escape chiude (già c'è)
- Renderizzata via `createPortal` su `document.body`: l'aside sticky crea uno
  stacking context, quindi una modale `fixed` renderizzata al suo interno
  finirebbe sotto la colonna notizie (bug emerso nel controllo visivo)

### 5.11 `SkeletonCard.tsx`

Esporta `SkeletonMarketRow`, `SkeletonNewsRow`, `SkeletonNewsHero`,
`SkeletonTicker`. Tutti su `--color-skeleton`, `animate-pulse`.

### 5.12 `Footer.tsx`

- Due righe compatte: 1) disclaimer 12px muted su una colonna larga +
  colonna "Fonti dati" (Yahoo Finance, CoinGecko, RSS italiani); 2) hairline +
  `© anno My News by Jacopo Gambi` mono 11px dim
- Superficie `surface`, bordo hairline superiore

### 5.13 `Dashboard.tsx`

Compone: `Header`, `TickerTape`, `<main>` con grid, `Footer`. Rimuove import di
`MarketOverview`, `TopNews`, `NewsByCategory`.

### 5.14 File eliminati

`TopNews.tsx`, `NewsByCategory.tsx`, `MarketOverview.tsx`, `MarketCard.tsx`.

## 6. Dati

### 6.1 Nuovo endpoint `GET /api/market/sparklines`

File: `src/app/api/market/sparklines/route.ts`

- Risposta: `{ data: Record<string, number[]>, lastUpdated: string }` — chiave =
  `symbol` interno (es. `SPX`, `BTC`), valore = prezzi ordinati cronologicamente
- Sorgenti:
  - 10 simboli Yahoo → `yahooFinance.chart(yahoo, { period1: now-1d, interval: '15m' })`,
    prendere `quotes[].close` filtrando `null`
  - BTC/ETH → CoinGecko `/coins/{id}/market_chart?vs_currency=eur&days=1`,
    campionare a ~26 punti
- Tutto in `Promise.allSettled`; simbolo fallito → chiave assente
- Cache in-memory 5 minuti (`CACHE_TTL = 300_000`); su errore totale ritorna
  ultima cache o `{ data: {} }`
- Riusa la mappa simboli: estrarre `YAHOO_SYMBOLS` e `CRYPTO_IDS` da
  `api/market/route.ts` in `src/lib/marketSymbols.ts` e importarla in entrambe
  le route (unica modifica a `api/market/route.ts`: l'import)
- `export const dynamic = 'force-dynamic'`, `maxDuration = 30`

### 6.2 Hook `useSparklines()`

File: `src/hooks/useSparklines.ts` — SWR su `/api/market/sparklines`,
`refreshInterval: 300_000`, `revalidateOnFocus: false`. Ritorna
`{ sparklines: Record<string, number[]>, isLoading }`.

### 6.3 Tipi

In `types.ts` aggiungere `export type SparklineMap = Record<string, number[]>;`

### 6.4 Invarianti

`/api/market`, `/api/market/history`, `/api/news`, `useMarketData`, `useNews`,
`mockData.ts` non cambiano (eccetto l'import in `api/market/route.ts`).

## 7. Gestione errori

| Caso | Comportamento |
|------|---------------|
| `/api/market` error | banner in `MarketPanel`: bordo hairline `negative`, testo mono 12px "Dati di mercato non disponibili — mostrati ultimi valori" |
| `/api/news` error | stesso banner in `NewsFeed` |
| sparkline mancante | colonna vuota, nessun messaggio |
| immagine notizia rotta | fallback gradiente categoria (logica `imgError` esistente) |
| nessuna notizia nel filtro | empty state §5.8 |
| `isDemo` | badge DEMO in header (esistente) |

## 8. Accessibilità

- Contrasto testo muted su surface ≥ 4.5:1 (verificare `#8a94a6` su `#11141a`)
- Tutti gli elementi cliccabili sono `<button>` o `<a>`, o hanno `role`,
  `tabIndex`, gestione tastiera
- Focus ring visibile: `outline 2px accent offset 2px`
- Ticker: `aria-hidden` sulla copia duplicata; `aria-label="Prezzi di mercato"`
  sul contenitore
- `prefers-reduced-motion` rispettato (§4.4)

## 9. Verifica

Nessuna test suite nel progetto; non se ne introduce una in questo lavoro.

1. `npx tsc --noEmit` senza errori
2. `npm run lint` senza errori
3. `npm run build` completato
4. `npm run dev` → `curl localhost:3000/api/market/sparklines` ritorna ≥ 10 chiavi
5. Controllo visivo utente a 375px, 768px, 1440px: ticker scorre, pannello
   sticky, sparkline visibili, modale apre da riga e da ticker, tabs filtrano,
   flash prezzo visibile dopo un refresh
6. Deploy su Vercel solo dopo ok esplicito dell'utente

## 10. Fuori scope

Light mode, nuove fonti dati, modifiche ai filtri/categorizzazione notizie, SEO,
gestione festività di borsa, test automatici, PWA.
