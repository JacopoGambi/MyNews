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
