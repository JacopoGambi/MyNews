'use client';
import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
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

  // Il portale su document.body evita che la modale resti intrappolata nello stacking context
  // creato dall'aside sticky (position: sticky genera un nuovo stacking context che copre lo z-index).
  if (typeof document === 'undefined') return null;

  return createPortal(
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
    </div>,
    document.body
  );
}
