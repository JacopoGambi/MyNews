import type { MarketItem } from './types';

type Category = MarketItem['category'];

// Prezzo in EUR; le valute sono rapporti a 4 decimali senza simbolo
export function formatPrice(price: number, category: Category): string {
  if (category === 'currency') return price.toFixed(4);
  const formatted = price >= 10000
    ? price.toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : price.toFixed(2);
  return `€${formatted}`;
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
