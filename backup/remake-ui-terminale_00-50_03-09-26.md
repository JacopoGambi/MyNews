# Remake UI — Stile Terminale Finanziario

**Data:** 3 settembre 2026, 00:50

## Cosa è stato fatto
- Nuovo design system in `globals.css`: palette quasi-nero + accent ambra, token `bg/surface/surface-2/border/fg/fg-muted/fg-dim/accent/positive/negative/skeleton`, utility `label-mono`, animazioni marquee/flash
- Font IBM Plex Sans + Mono via `next/font/google` (rimossi i `<link>` Google Fonts)
- Layout a due colonne: header + ticker tape sticky, feed notizie 8/12, pannello mercati 4/12 sticky con sparkline; mobile stack con card mercati in scroll orizzontale
- Feed notizie unificato (`NewsFeed`): hero + tabs filtro + lista; eliminata la duplicazione TopNews/NewsByCategory
- Nuovo endpoint `/api/market/sparklines` (Yahoo chart 15m + CoinGecko market_chart, cache 5 min) e hook `useSparklines`
- Flash prezzo al cambio (`usePriceFlash`), orologio live, stato borse MIL/NY
- Modale grafico restyled con riga stats Apertura/Min/Max
- Estratte `lib/format.ts` e `lib/marketSymbols.ts` (condivise tra route e componenti)
- Decisioni prese in corso d'opera: `formatPrice` sempre in locale it-IT; sparkline su finestra 24h dall'ultimo quote (non giorno di calendario); pannello mercati mobile+desktop entrambi renderizzati (nascosti via CSS) accettato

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

## Fix post-review finale
- Modale grafico renderizzata via `createPortal` su `document.body` (era intrappolata nello stacking context dell'aside sticky → finiva sotto la hero news)
- Timeout 8s sulle chiamate Yahoo `chart()` in `/api/market/sparklines`
- A11y: link immagine hero `aria-hidden`, marquee in pausa anche su `:focus-within`, `role="marquee"` sul ticker, placeholder fisso per MarketStatus pre-mount
- Nota build locale Windows: `npm run build` può richiedere `NEXT_TURBOPACK_EXPERIMENTAL_USE_SYSTEM_TLS_CERTS=1` per il download dei font Google (quirk TLS Turbopack); Vercel non ne ha bisogno
